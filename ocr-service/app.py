"""All Math Solver - our own photo reader (OCR) service.

POST /ocr   body: the image bytes (Content-Type image/jpeg|png|webp) or multipart field "image"
            -> {"latex", "text", "combined", "confidence" (0-1), "ms", "kind"}
GET  /health -> {"ok": true}

Listens on 127.0.0.1:8866 only (see run.sh). CPU only. Reads at most 2 images at the same time:
two worker processes, each with its own copy of the models, loaded once at start-up.
  * PP-FormulaNet_plus-S: formula -> LaTeX
  * PP-OCRv5 (English): normal text / word problems, and a second opinion on the formula
"""
import asyncio
import difflib
import os
import re
import time
import multiprocessing as mp
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

MAX_BYTES = 5 * 1024 * 1024
TIMEOUT_S = 10.0
WORKERS = 2

os.environ.setdefault("PADDLE_PDX_DISABLE_MODEL_SOURCE_CHECK", "True")
os.environ.setdefault("OMP_NUM_THREADS", "2")

# ------------------------------------------------------------------ worker process
_fr = None
_ocr = None
_pool = None


def _load():
    """Runs once in each worker process."""
    global _fr, _ocr, _pool
    # die together with the service (a pm2 restart must not leave model copies behind)
    try:
        import ctypes, signal
        ctypes.CDLL("libc.so.6").prctl(1, signal.SIGTERM)  # PR_SET_PDEATHSIG
        if os.getppid() == 1:
            os._exit(0)
    except Exception:
        pass
    from paddleocr import FormulaRecognition, PaddleOCR
    _fr = FormulaRecognition(model_name="PP-FormulaNet_plus-S", device="cpu", cpu_threads=2)
    # oneDNN is off for the text models: Paddle 3.3 + oneDNN fails on PP-OCRv5 ("ConvertPirAttribute...")
    _ocr = PaddleOCR(lang="en", device="cpu", cpu_threads=2, enable_mkldnn=False,
                     use_doc_orientation_classify=False, use_doc_unwarping=False, use_textline_orientation=False,
                     text_detection_model_name="PP-OCRv5_mobile_det", text_recognition_model_name="en_PP-OCRv5_mobile_rec")
    _pool = ThreadPoolExecutor(max_workers=2)
    # warm-up so the first real photo is not slow
    import numpy as np
    blank = np.full((64, 256, 3), 255, dtype=np.uint8)
    try:
        _fr.predict(blank)
        _ocr.predict(blank)
    except Exception:
        pass


def _formula(img):
    try:
        r = _fr.predict(img)[0]
        return str(r.get("rec_formula") or "")
    except Exception:
        return ""


def _text(img):
    try:
        o = _ocr.predict(img)[0]
        boxes = o.get("rec_boxes")
        lines = []
        for i, (t, s) in enumerate(zip(o.get("rec_texts", []), o.get("rec_scores", []))):
            if not str(t).strip():
                continue
            top = float(boxes[i][1]) if boxes is not None and len(boxes) > i else i
            left = float(boxes[i][0]) if boxes is not None and len(boxes) > i else 0
            lines.append((top, left, str(t).strip(), float(s)))
        # top to bottom; pieces on the same row left to right
        lines.sort(key=lambda x: (round(x[0] / 20), x[1]))
        return lines
    except Exception:
        return []


def _read(data: bytes):
    """Both models at the same time on one photo."""
    import numpy as np
    import cv2
    arr = np.frombuffer(data, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        return {"error": "not an image"}
    h, w = img.shape[:2]
    k = min(1.0, 1600 / max(h, w))
    if k < 1:
        img = cv2.resize(img, (int(w * k), int(h * k)), interpolation=cv2.INTER_AREA)
    f1 = _pool.submit(_formula, img)
    f2 = _pool.submit(_text, img)
    return {"latex": f1.result(), "lines": f2.result()}


# ------------------------------------------------------------------ combining the two readings
MATH_WORDS = {"sin", "cos", "tan", "sec", "csc", "cot", "log", "ln", "lim", "exp", "sqrt", "mod", "max", "min", "gcd", "lcm", "det", "dx", "dy", "dt"}
INSTRUCTION = re.compile(r"^(solve|find|simplify|evaluate|factor(?:ise|ize)?|expand|differentiate|integrate|prove|calculate|compute|show that|determine)\b", re.I)


def _plain(s: str) -> str:
    """A rough plain form for comparing the two readers: no LaTeX commands, braces or spaces."""
    s = re.sub(r"\\begin\{[^}]*\}(\{[^}]*\})?|\\end\{[^}]*\}", "", s)
    s = re.sub(r"\\(?:left|right|mathrm|text|operatorname)", "", s)
    s = s.replace("\\\\", "").replace("\\", "")
    s = re.sub(r"[{}\s^_$]", "", s)
    return s.lower()


def _words(text: str):
    return [w for w in re.findall(r"[A-Za-z]{3,}", text) if w.lower() not in MATH_WORDS]


FUNCS = {"sin", "cos", "tan", "sec", "csc", "cot", "sinh", "cosh", "tanh", "log", "ln", "lim", "exp", "det", "max", "min", "gcd", "arcsin", "arccos", "arctan"}


def _balanced_prefix(t: str) -> str:
    """The longest start of t whose { } and ( ) close properly (cuts reader noise at the end)."""
    depth, best, pairs = [], 0, {"}": "{", ")": "(", "]": "["}
    i = 0
    while i < len(t):
        c = t[i]
        if c == "\\" and i + 1 < len(t) and t[i + 1] in "{}":
            i += 2
            if not depth:
                best = i
            continue
        if c in "{([":
            depth.append(c)
        elif c in pairs:
            if not depth or depth[-1] != pairs[c]:
                break
            depth.pop()
        i += 1
        if not depth:
            best = i
    return t[:best]


def _tidy_latex(t: str) -> str:
    # \operatorname{l o g} -> \log, \mathrm{d} x -> dx
    def op(m):
        name = m.group(1).replace(" ", "")
        return "\\" + name + " " if name in FUNCS else name
    t = re.sub(r"\\operatorname\*?\s*\{([a-z ]+)\}", op, t)
    t = re.sub(r"\\mathrm\s*\{\s*([a-zA-Z])\s*\}", r"\1", t)
    t = re.sub(r"(\\[a-zA-Z]+) (?=[\\{(^_]|\d)", r"\1", t)
    # spacing commands the reader adds
    t = re.sub(r"(?<!\\)\\(?:[,;:!]|quad|qquad|\s)", " ", t)
    # "x^2 d x" at the end of an integral -> dx
    t = re.sub(r"(?<![a-zA-Z\\])d\s+([a-z])\s*$", r"d\1", t.strip())
    # noise after the formula: keep the longest well-formed start
    t = t.strip()
    pre = _balanced_prefix(t).strip()
    if pre != t and len(pre) >= 0.5 * len(t):
        t = pre
    t = re.sub(r"\\(?:left|right)\s*\.", "", t)
    # a layout block the reader opened but never closed: drop the opening
    mo = re.match(r"\\begin\{(array|aligned|gathered|cases)\}(\{[lcr| ]*\})?", t)
    if mo and "\\end{" + mo.group(1) + "}" not in t:
        t = t[mo.end():].strip()
    # a system: \left\{\begin{cases}..\end{cases}\right.  /  array of equations -> "eq1, eq2"
    t = re.sub(r"\\left\\\{\s*(\\begin\{cases\})", r"\1", t)
    m = re.fullmatch(r"\s*\\begin\{(cases|array|aligned|gathered)\}(?:\{[lcr| ]*\})?(.*?)\\end\{\1\}\s*", t, re.S)
    if m:
        rows = [r.replace("&", "").strip() for r in re.split(r"\\\\", m.group(2))]
        rows = [re.sub(r"^\{(.*)\}$", r"\1", r).strip() for r in rows if r.strip()]
        t = ", ".join(rows)
    # a matrix in brackets -> pmatrix / bmatrix, cells without extra braces
    t = re.sub(r"\\left\(\s*\\begin\{matrix\}(.*?)\\end\{matrix\}\s*\\right\)", r"\\begin{pmatrix}\1\\end{pmatrix}", t, flags=re.S)
    t = re.sub(r"\\left\[\s*\\begin\{matrix\}(.*?)\\end\{matrix\}\s*\\right\]", r"\\begin{bmatrix}\1\\end{bmatrix}", t, flags=re.S)
    def cells(mm):
        body = re.sub(r"\{\s*([^{}]*?)\s*\}", r"\1", mm.group(2))
        body = re.sub(r"\s*\\\\\s*$", "", body.strip())
        return "\\begin{%s}%s\\end{%s}" % (mm.group(1), body, mm.group(1))
    t = re.sub(r"\\begin\{([pbvBV]?matrix)\}(.*?)\\end\{\1\}", cells, t, flags=re.S)
    # whole formula in one pair of braces
    while re.fullmatch(r"\{.*\}", t) and _balanced_prefix(t[1:-1]) == t[1:-1]:
        t = t[1:-1].strip()
    t = re.sub(r"\s*(,\s*)+$", "", t)
    return re.sub(r"\s{2,}", " ", t).strip()


def combine(latex: str, lines):
    text = " ".join(l[2] for l in lines).strip()
    scores = [l[3] for l in lines]
    weights = [max(1, len(l[2])) for l in lines]
    text_conf = (sum(s * w for s, w in zip(scores, weights)) / sum(weights)) if lines else 0.0
    latex = _tidy_latex(latex)
    words = _words(text)

    # a word problem: the sentence is the question
    if len(words) >= 3 and (len(words) >= 5 or not re.search(r"[=<>]", text)):
        return {"combined": text, "confidence": round(text_conf, 3), "kind": "text", "latex": latex, "text": text}

    if not latex:
        return {"combined": text, "confidence": round(text_conf * 0.8, 3), "kind": "text", "latex": "", "text": text}

    # how much the two readers agree on the maths
    a, b = _plain(latex), _plain(re.sub(r"^\s*" + INSTRUCTION.pattern[1:], "", text, flags=re.I))
    sim = difflib.SequenceMatcher(None, a, b).ratio() if a and b else 0.0
    conf = 0.45 * text_conf + 0.55 * sim if lines else 0.5
    # one reader alone, very sure of a short formula, still counts
    if not lines:
        conf = 0.5

    combined = latex
    m = INSTRUCTION.match(text)
    if m and not re.search(re.escape(m.group(1)), latex, re.I):
        combined = f"{m.group(1).capitalize()} {latex}"
    return {"combined": combined, "confidence": round(min(1.0, conf), 3), "kind": "formula", "latex": latex, "text": text}


# ------------------------------------------------------------------ web service
app = FastAPI(title="All Math Solver OCR", docs_url=None, redoc_url=None, openapi_url=None)
_executor = None
_gate = asyncio.Semaphore(WORKERS)


@app.on_event("startup")
async def startup():
    global _executor
    _executor = ProcessPoolExecutor(max_workers=WORKERS, mp_context=mp.get_context("spawn"), initializer=_load)
    # start both workers (and load their models) now, not on the first photo
    loop = asyncio.get_running_loop()
    await asyncio.gather(*[loop.run_in_executor(_executor, time.sleep, 0.1) for _ in range(WORKERS)])


@app.on_event("shutdown")
async def shutdown():
    if _executor is not None:
        _executor.shutdown(wait=False, cancel_futures=True)


@app.get("/health")
async def health():
    return {"ok": True}


@app.post("/ocr")
async def ocr(request: Request):
    t0 = time.time()
    ctype = request.headers.get("content-type", "")
    if ctype.startswith("multipart/"):
        form = await request.form()
        f = form.get("image")
        data = await f.read() if f is not None else b""
    else:
        data = await request.body()
    if not data:
        return JSONResponse({"error": "no image"}, status_code=400)
    if len(data) > MAX_BYTES:
        return JSONResponse({"error": "too large"}, status_code=413)
    loop = asyncio.get_running_loop()
    try:
        async with _gate:
            raw = await asyncio.wait_for(loop.run_in_executor(_executor, _read, data), timeout=TIMEOUT_S - (time.time() - t0))
    except asyncio.TimeoutError:
        return JSONResponse({"error": "timeout", "ms": int((time.time() - t0) * 1000)}, status_code=504)
    except Exception:
        return JSONResponse({"error": "failed", "ms": int((time.time() - t0) * 1000)}, status_code=500)
    if raw.get("error"):
        return JSONResponse({"error": raw["error"]}, status_code=400)
    out = combine(raw["latex"], raw["lines"])
    out["ms"] = int((time.time() - t0) * 1000)
    return out

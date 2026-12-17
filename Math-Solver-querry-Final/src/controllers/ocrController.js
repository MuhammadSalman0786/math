'use strict';
/* Photo questions: which reader reads each photo.
 *
 *   1. Our own OCR service (PaddleOCR, ~/ocr-service, 127.0.0.1:8866): free, reads 2 photos at a time.
 *   2. Mathpix (v3/text): only when MATHPIX_APP_ID and MATHPIX_APP_KEY are in the server's environment.
 *      Used when our service is busy, when its result is weak or the formula is complex, and when the
 *      user asks for "high accuracy". Capped per IP and per day; results cached by image hash.
 *   3. Tesseract (command line) when nothing better is available, then Tesseract.js in the browser.
 *
 * The user never gets an error: every reader has a timeout and a failure falls through to the next one.
 * Keys are read from the environment only; they are never logged or sent to the browser.
 */
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');

const LOCAL_URL = (process.env.OCR_LOCAL_URL || 'http://127.0.0.1:8866').replace(/\/$/, '');
const MATHPIX_URL = process.env.MATHPIX_API_URL || 'https://api.mathpix.com/v3/text'; // overridable for tests only
const LOCAL_SLOTS = 2;          // photos our service reads at the same time
const QUEUE_MAX = 10;           // photos allowed to wait for a free slot
const QUEUE_WAIT_MS = 8000;     // longest wait for a slot
const LOCAL_TIMEOUT_MS = 10000;
const MATHPIX_TIMEOUT_MS = 8000;
const TESSERACT_TIMEOUT_MS = 6000;
const TOTAL_MS = 15000;         // whole photo, every reader included
const HANG_RESET_MS = 20000;    // a slot is freed after this even if a request never finished
const DOWN_FOR_MS = 60000;      // circuit breaker for the local service
const MAX_BYTES = 5 * 1024 * 1024;
const MATHPIX_MAX_B64 = 2 * 1024 * 1024;
const PHOTOS_PER_HOUR = 60;
const MATHPIX_PER_IP_HOUR = 10;
const CACHE_MS = 24 * 3600 * 1000;

const FRIENDLY = "We couldn't read this photo clearly. Try cropping just the question, or better light, or type it in.";

const now = () => Date.now();
const mathpixKeys = () => {
  const id = (process.env.MATHPIX_APP_ID || '').trim(), key = (process.env.MATHPIX_APP_KEY || '').trim();
  return id && key ? { id, key } : null;
};
const dailyLimit = () => Math.max(0, parseInt(process.env.MATHPIX_DAILY_LIMIT, 10) || 300);

// ------------------------------------------------------------------ state
const state = {
  inFlight: 0,
  queue: [],                 // resolvers waiting for a local slot
  localDownUntil: 0,
  mathpixBadUntil: 0,        // wrong keys: Mathpix is left alone for a while
  mathpixDay: '', mathpixToday: 0,
};
const stats = {
  since: new Date().toISOString(), total: 0,
  local: 0, mathpixBusy: 0, mathpixComplex: 0, mathpixUser: 0, tesseract: 0, browser: 0, cache: 0, failed: 0,
  peakConcurrent: 0, current: 0, totalMs: 0,
};
const hits = new Map();       // ip -> [times] (all photos)
const mpHits = new Map();     // ip -> [times] (Mathpix calls)
const cache = new Map();      // sha256 -> { at, result }

function recent(map, ip, windowMs) {
  const list = (map.get(ip) || []).filter(t => now() - t < windowMs);
  map.set(ip, list);
  if (map.size > 5000) for (const [k, v] of map) if (!v.some(t => now() - t < windowMs)) map.delete(k);
  return list;
}

function mathpixState() {
  if (!mathpixKeys()) return 'off';
  if (now() < state.mathpixBadUntil) return 'paused';
  return 'on';
}
// may this IP use Mathpix now? (does not count the call)
function mathpixAllowed(ip) {
  if (mathpixState() !== 'on') return false;
  const day = new Date().toISOString().slice(0, 10);
  if (state.mathpixDay !== day) { state.mathpixDay = day; state.mathpixToday = 0; }
  if (state.mathpixToday >= dailyLimit()) return false;
  return recent(mpHits, ip, 3600 * 1000).length < MATHPIX_PER_IP_HOUR;
}
function countMathpix(ip) {
  state.mathpixToday++;
  recent(mpHits, ip, 3600 * 1000).push(now());
}

// ------------------------------------------------------------------ checks on what was read
let katex = null;
function katexOk(tex) {
  try {
    katex = katex || require('../vendor/katex.min.js');
    katex.renderToString(tex, { throwOnError: true, strict: 'ignore' });
    return true;
  } catch (e) {
    return false;
  }
}
function balanced(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const st = [];
  for (const c of s.replace(/\\[{}]/g, '')) {
    if ('([{'.includes(c)) st.push(c);
    else if (pairs[c]) { if (st.pop() !== pairs[c]) return false; }
  }
  return st.length === 0;
}
function garbage(s) {
  const t = s.replace(/\\[a-zA-Z]+|\s/g, '');
  if (t.length < 1) return true;
  const odd = (t.match(/[^\w+\-*/=^().,<>{}[\]|!'%:;°&]/g) || []).length;
  return odd / t.length > 0.25;
}
let solver = null;
function solverParses(q) {
  try {
    solver = solver || require('./solverController');
    const r = solver._solveExpression(q);
    return !!(r && r.answer && !/Try writing|Sorry|could not be solved|not supported|Unable to solve|Please type/i.test(r.answer));
  } catch (e) {
    return false;
  }
}
function tokens(tex) {
  return (String(tex).match(/\\[a-zA-Z]+|[A-Za-z0-9]|[^\sA-Za-z0-9]/g) || []).length;
}
function complex(tex) {
  return tokens(tex) > 60 || /\\begin\{(?:p|b|v|B|V)?matrix\}|\\begin\{(?:array|cases|aligned)\}/.test(tex) ||
    /\\int_|\\int\s*\\limits|\\oint/.test(tex) || /\\\\/.test(tex) || (tex.match(/=/g) || []).length > 1;
}
// is this local result good enough to show without asking Mathpix?
function goodLocal(r) {
  if (!r || !r.combined) return false;
  if ((r.confidence || 0) < 0.8) return false;
  if (garbage(r.combined) || !balanced(r.combined)) return false;
  if (r.latex && r.combined === r.latex && !katexOk(r.latex)) return false;
  return solverParses(r.combined);
}
// usable at all (a weaker result is still better than nothing)
function usable(text) {
  return !!(text && text.trim().length >= 2 && !garbage(text) && balanced(text) && hasMaths(text));
}
// something to solve: a number, an operator or a maths command ("Have a nice day" is not)
function hasMaths(text) {
  return /\d|[=+*/^<>√π∫]|\\(?:frac|sqrt|int|lim|sum|log|ln|sin|cos|tan|det|begin)|\b[a-z]\s*[-+=^]/i.test(text);
}

// ------------------------------------------------------------------ readers
async function fetchWithTimeout(url, opts, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

// a slot in our local service: 2 at a time; the slot is always given back (finally + safety timer)
function takeSlot() {
  state.inFlight++;
  stats.current = state.inFlight;
  stats.peakConcurrent = Math.max(stats.peakConcurrent, state.inFlight);
  let done = false;
  const release = () => {
    if (done) return;
    done = true;
    clearTimeout(safety);
    state.inFlight = Math.max(0, state.inFlight - 1);
    stats.current = state.inFlight;
    const next = state.queue.shift();
    if (next) next();
  };
  const safety = setTimeout(release, HANG_RESET_MS);
  if (safety.unref) safety.unref();
  return release;
}
// wait for a free slot (true) or give up (false)
function waitForSlot(ms) {
  if (state.queue.length >= QUEUE_MAX) return Promise.resolve(false);
  return new Promise((resolve) => {
    let settled = false;
    const go = () => { if (settled) return; settled = true; clearTimeout(t); resolve(true); };
    const t = setTimeout(() => {
      if (settled) return;
      settled = true;
      const i = state.queue.indexOf(go);
      if (i >= 0) state.queue.splice(i, 1);
      resolve(false);
    }, ms);
    state.queue.push(go);
  });
}

async function readLocal(buf, mime, ms) {
  const release = takeSlot();
  try {
    const r = await fetchWithTimeout(`${LOCAL_URL}/ocr`, { method: 'POST', headers: { 'Content-Type': mime }, body: buf }, Math.min(LOCAL_TIMEOUT_MS, ms));
    if (!r.ok) return null;
    const d = await r.json();
    return { latex: String(d.latex || ''), text: String(d.text || ''), combined: String(d.combined || '').trim(), confidence: Number(d.confidence) || 0, ms: d.ms };
  } catch (e) {
    // connection refused / reset: the service is down, skip it for a minute
    const code = e && (e.cause && e.cause.code || e.code);
    if (/ECONNREFUSED|ECONNRESET|EHOSTUNREACH|ENOTFOUND/.test(String(code))) state.localDownUntil = now() + DOWN_FOR_MS;
    return null;
  } finally {
    release();
  }
}

// Mathpix Markdown -> one line the solver reads: \( x^2 \) and \[ ... \] lose their delimiters
function fromMathpix(data) {
  let t = String(data.latex_styled || data.text || '');
  if (!data.latex_styled) {
    t = t.replace(/\\\[([\s\S]*?)\\\]/g, ' $1 ').replace(/\\\(([\s\S]*?)\\\)/g, ' $1 ').replace(/\$\$([\s\S]*?)\$\$/g, ' $1 ');
  }
  return tidyLatex(t);
}
// shared clean-up of LaTeX from any reader
function tidyLatex(t) {
  // matrices keep their rows (\\); everything else becomes one line
  const keep = [];
  t = String(t).replace(/\\begin\{([pbvBV]?matrix)\}[\s\S]*?\\end\{\1\}/g, (m) => { keep.push(m.replace(/\s*\\\\\s*$/, '').replace(/\s*\\\\\s*(?=\\end)/, '')); return `\u0000${keep.length - 1}\u0000`; });
  return t
    .replace(/\\begin\{(?:array|aligned|gathered|align\*?)\}(\{[^}]*\})?|\\end\{(?:array|aligned|gathered|align\*?)\}/g, '')
    .replace(/\s*\\\\\s*/g, ', ').replace(/&/g, '').replace(/\s*\n+\s*/g, ' ').replace(/\s{2,}/g, ' ').trim()
    .replace(/^(?:Q(?:uestion)?\s*)?\(?\d{1,2}[).]\s+/i, '')
    // readers space things out: "\lim _{x \rightarrow 0}", "x^{2} d x"
    .replace(/\s+([_^])/g, '$1').replace(/\\(?:rightarrow|longrightarrow)(?![a-zA-Z])/g, '\\to ')
    .replace(/(^|[^a-zA-Z\\])d\s+([a-z])(?=\s*(?:$|[,;=+)-]|\\[,;]|\\right|\\text))/g, '$1d$2')
    .replace(/\\(?:mathrm|operatorname)\s*\{\s*([a-zA-Z])\s*\}/g, '$1')
    .replace(/\u0000(\d+)\u0000/g, (m, i) => keep[+i])
    .trim();
}

async function readMathpix(dataUrl, ms) {
  const keys = mathpixKeys();
  if (!keys) return null;
  try {
    const r = await fetchWithTimeout(MATHPIX_URL, {
      method: 'POST',
      headers: { app_id: keys.id, app_key: keys.key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ src: dataUrl, formats: ['text', 'latex_styled'], rm_spaces: true })
    }, Math.min(MATHPIX_TIMEOUT_MS, ms));
    const data = await r.json().catch(() => ({}));
    if (r.status === 401 || r.status === 403) { state.mathpixBadUntil = now() + 10 * 60 * 1000; console.warn('[ocr] Mathpix refused the keys; paused for 10 minutes'); return null; }
    if (!r.ok || data.error) return null;
    const text = fromMathpix(data);
    return text ? { text, confidence: Number(data.confidence) || 0 } : null;
  } catch (e) {
    return null;
  }
}

function readTesseract(buf, ms) {
  return new Promise((resolve) => {
    if (ms < 500) return resolve(null);
    const file = path.join(os.tmpdir(), `ams-ocr-${crypto.randomBytes(8).toString('hex')}`);
    try { fs.writeFileSync(file, buf); } catch (e) { return resolve(null); }
    execFile('tesseract', [file, 'stdout', '--psm', '6', '-l', 'eng'], { timeout: Math.min(TESSERACT_TIMEOUT_MS, ms), maxBuffer: 1 << 20 }, (err, out) => {
      fs.unlink(file, () => {});
      if (err) return resolve(null);
      const t = tidyPlain(String(out || ''));
      resolve(t ? { text: t } : null);
    });
  });
}
function tidyPlain(t) {
  return t.replace(/[−–—]/g, '-').replace(/[×]/g, '*').replace(/÷/g, '/').replace(/[“”]/g, '"')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s*\n+\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

// ------------------------------------------------------------------ the route
async function read(req, res) {
  const started = now();
  const deadline = started + TOTAL_MS;
  const left = () => deadline - now();
  // Nginx sets X-Real-IP to the visitor's address; X-Forwarded-For can be typed in by anyone,
  // so it is not used for the limits
  const ip = String(req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress) || 'unknown').trim();
  const highAccuracy = mathpixState() === 'on';
  const reply = (engine, text, extra = {}) => {
    stats.totalMs += now() - started;
    if (engine === 'none') stats.failed++;
    else stats[engine] = (stats[engine] || 0) + 1;
    if (!text) return res.json({ success: false, friendly: true, tryBrowser: true, message: FRIENDLY, error: FRIENDLY, highAccuracy });
    return res.json({ success: true, text: text.slice(0, 2000), engine: engine.replace(/^mathpix.*/, 'mathpix'), highAccuracy, ...extra });
  };

  // checks on the request itself: a friendly message, never a code
  const m = String((req.body && req.body.image) || '').match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) return res.json({ success: false, friendly: true, message: 'Please choose a photo (JPG, PNG or WebP).', error: 'Please choose a photo (JPG, PNG or WebP).', highAccuracy });
  if (m[2].length * 0.75 > MAX_BYTES) return res.json({ success: false, friendly: true, message: 'This photo is too large. Please crop it closer to the question.', error: 'This photo is too large. Please crop it closer to the question.', highAccuracy });
  if (recent(hits, ip, 3600 * 1000).length >= PHOTOS_PER_HOUR) {
    return res.json({ success: false, friendly: true, tryBrowser: true, message: 'You have sent a lot of photos. Please wait a little, or type the question.', error: 'You have sent a lot of photos. Please wait a little, or type the question.', highAccuracy });
  }
  recent(hits, ip, 3600 * 1000).push(now());
  stats.total++;

  const buf = Buffer.from(m[2], 'base64');
  const mime = m[1];
  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  const force = !!(req.body && req.body.highAccuracy);

  // the same photo again: the answer we already have (never pay Mathpix twice for it)
  const hit = cache.get(hash);
  if (hit && now() - hit.at < CACHE_MS && (!force || hit.result.engine === 'mathpix')) {
    stats.cache++;
    return res.json({ ...hit.result, highAccuracy, cached: true });
  }
  const remember = (engine, text) => {
    if (cache.size > 2000) cache.delete(cache.keys().next().value);
    cache.set(hash, { at: now(), result: { success: true, text, engine } });
  };
  const viaMathpix = async (bucket) => {
    if (!mathpixAllowed(ip) || m[2].length > MATHPIX_MAX_B64 || left() < 1000) return null;
    countMathpix(ip);
    const r = await readMathpix(req.body.image, left());
    if (r && usable(r.text)) { remember('mathpix', r.text); reply(bucket, r.text); return true; }
    return null;
  };

  try {
    // "Read again with high accuracy"
    if (force && await viaMathpix('mathpixUser')) return;

    // 1. our own service, or Mathpix / the queue when it is busy
    let local = null;
    const localUp = now() >= state.localDownUntil;
    if (localUp) {
      if (state.inFlight < LOCAL_SLOTS) {
        local = await readLocal(buf, mime, left());
      } else if (await viaMathpix('mathpixBusy')) {
        return;
      } else if (await waitForSlot(Math.min(QUEUE_WAIT_MS, left() - 3000))) {
        local = await readLocal(buf, mime, left());
      }
    }

    // 2. good enough? otherwise a better reader
    if (local && goodLocal(local) && !(complex(local.combined) && local.confidence < 0.9)) {
      remember('local', local.combined);
      return reply('local', local.combined, { confidence: local.confidence });
    }
    if (local && local.combined && await viaMathpix('mathpixComplex')) return;
    if (!local && localUp && await viaMathpix('mathpixComplex')) return;
    if (!localUp && await viaMathpix('mathpixBusy')) return;

    // 3. the best we have: a usable local reading, then Tesseract, then the browser's reader
    if (local && usable(local.combined)) return reply('local', local.combined, { confidence: local.confidence, check: true });
    const t = await readTesseract(buf, left());
    if (t && usable(t.text)) return reply('tesseract', t.text, { check: true });
    stats.browser++;
    return reply('none', '');
  } catch (e) {
    console.warn('[ocr] unexpected:', e && e.message);
    return reply('none', '');
  }
}

function config(req, res) {
  res.json({
    highAccuracy: mathpixState() === 'on',
    mathpix: mathpixState(),            // on | off | paused (keys refused)
    local: now() < state.localDownUntil ? 'down' : 'up',
    busy: state.inFlight >= LOCAL_SLOTS,
    tesseract: true,
  });
}

function statsView(req, res) {
  const s = { ...stats, averageMs: stats.total ? Math.round(stats.totalMs / stats.total) : 0, mathpixToday: state.mathpixToday, mathpixDailyLimit: dailyLimit(), mathpixStatus: mathpixState(), localService: now() < state.localDownUntil ? 'down' : 'up', queued: state.queue.length };
  delete s.totalMs;
  res.json({ success: true, stats: s });
}

module.exports = { read, config, statsView, _fromMathpix: fromMathpix, _tidyLatex: tidyLatex, _goodLocal: goodLocal, _complex: complex, _state: state, _stats: stats };

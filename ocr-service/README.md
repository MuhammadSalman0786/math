# All Math Solver – own OCR service (photo questions)

A small Python service on the same VPS that reads maths from a photo. Free, CPU only.

* **PP-FormulaNet_plus-S** – formula → LaTeX
* **PP-OCRv5 English** – normal text / word problems, and a second opinion on the formula
* Listens on **127.0.0.1:8866 only** (not reachable from the internet), 2 photos at a time, 5 MB max, 10 s timeout
* `POST /ocr` (image bytes) → `{latex, text, combined, confidence, ms}` · `GET /health` → `{ok: true}`

The website (`src/controllers/ocrController.js`) decides per photo: this service → Mathpix (only if keys are set:
busy / weak / complex / "high accuracy") → Tesseract → the browser's Tesseract.js.

## Install (once)
```bash
sudo apt install -y python3.12-venv tesseract-ocr tesseract-ocr-eng
mkdir -p ~/ocr-service && cp app.py run.sh requirements.txt ~/ocr-service/ && cd ~/ocr-service
python3 -m venv venv && venv/bin/pip install -r requirements.txt   # tokenizers must stay 0.21.x
sudo pm2 start ~/ocr-service/run.sh --name ocr-service --uid $USER --gid $USER --interpreter bash --max-memory-restart 3500M
sudo pm2 save
```
Models (~250 MB) download on first start to `~/.paddlex/official_models`. RAM: about 2 GB (two workers).

Notes: the text models run with oneDNN off (Paddle 3.3 + oneDNN fails on PP-OCRv5); workers exit with the
service, so `pm2 restart` never leaves copies of the models behind.

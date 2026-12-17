#!/bin/bash
# starts the OCR service on 127.0.0.1:8866 (never public); pm2 runs this
cd "$(dirname "$0")"
export HOME=/home/alizakhan
export PADDLE_PDX_DISABLE_MODEL_SOURCE_CHECK=True OMP_NUM_THREADS=2
exec ./venv/bin/uvicorn app:app --host 127.0.0.1 --port 8866 --workers 1 --no-access-log --timeout-keep-alive 5

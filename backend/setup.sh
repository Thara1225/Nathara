#!/usr/bin/env bash
set -euo pipefail

BACKEND_DIR="$(cd -- "$(dirname -- "$0")" && pwd)"
MODEL_DIR="$BACKEND_DIR/vendor/fashn-vton-1.5"
PYTHON_BIN="${PYTHON_BIN:-python3.12}"

if ! command -v "$PYTHON_BIN" >/dev/null 2>&1; then
  echo "Python 3.12 is required. Install it or set PYTHON_BIN to a Python 3.10-3.12 executable." >&2
  exit 1
fi

"$PYTHON_BIN" -m venv "$BACKEND_DIR/.venv"
"$BACKEND_DIR/.venv/bin/python" -m pip install --upgrade pip
"$BACKEND_DIR/.venv/bin/python" -m pip install -r "$BACKEND_DIR/requirements.txt"

if [ ! -d "$MODEL_DIR/.git" ]; then
  git clone --depth 1 https://github.com/fashn-AI/fashn-vton-1.5.git "$MODEL_DIR"
fi

"$BACKEND_DIR/.venv/bin/python" -m pip install --no-deps -e "$MODEL_DIR"
"$BACKEND_DIR/.venv/bin/python" "$MODEL_DIR/scripts/download_weights.py" --weights-dir "$BACKEND_DIR/weights"

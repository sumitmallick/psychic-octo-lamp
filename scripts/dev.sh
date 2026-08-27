#!/usr/bin/env bash
# Runs the backend (FastAPI, :8000) and frontend (Vite, :5173) dev servers
# together. Ctrl+C stops both.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cleanup() {
  echo
  echo "Stopping dev servers..."
  kill 0
}
trap cleanup EXIT INT TERM

echo "Backend  -> http://localhost:8000 (docs at /docs)"
(cd "$ROOT_DIR/backend" && uv run uvicorn app.main:app --reload --port 8000) &

echo "Frontend -> http://localhost:5173"
(cd "$ROOT_DIR/frontend" && npm run dev -- --port 5173) &

wait

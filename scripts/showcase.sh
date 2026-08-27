#!/usr/bin/env bash
# Builds the frontend, runs the backend as a single process serving both the
# API and the built frontend (no CORS needed), then opens an ngrok tunnel to
# it so the app can be shared for a quick local showcase. Ctrl+C stops both
# the backend and the tunnel.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if ! command -v ngrok >/dev/null 2>&1; then
  echo "ngrok is not installed or not on PATH. See https://ngrok.com/download" >&2
  exit 1
fi

echo "Building frontend for production..."
(cd "$ROOT_DIR/frontend" && npm run build)

cleanup() {
  echo
  echo "Stopping backend..."
  kill 0
}
trap cleanup EXIT INT TERM

echo "Starting backend (API + static frontend) -> http://localhost:8000"
(cd "$ROOT_DIR/backend" && uv run uvicorn app.main:app --port 8000) &

echo "Waiting for backend to become healthy..."
until curl -sf http://localhost:8000/api/health >/dev/null 2>&1; do
  sleep 0.5
done

echo "Opening ngrok tunnel to http://localhost:8000 ..."
ngrok http 8000

#!/bin/bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"
LOG_FILE="/tmp/chain-monitor-preview.log"

cd "$ROOT_DIR"

if [ ! -d "$ROOT_DIR/node_modules" ]; then
  echo "Installing dependencies..."
  npm install
fi

echo "Building preview bundle..."
npm run build >/dev/null

choose_port() {
  for port in 4310 4311 4312 4313 4314 4315 4316 4317; do
    if ! lsof -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then
      echo "$port"
      return 0
    fi
  done
  return 1
}

PORT="$(choose_port)"

if [ -z "${PORT:-}" ]; then
  echo "No available preview port found."
  exit 1
fi

URL="http://localhost:$PORT/"

echo "Starting local preview on $URL"
echo "Keep this window open. Press Ctrl+C to stop the preview server."
echo

(
  sleep 1
  open "$URL"
) &

exec python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$DIST_DIR" 2>&1 | tee "$LOG_FILE"

#!/usr/bin/env bash
set -euo pipefail

# Usage:
#   ./scripts/run-js.sh traverse         # samples/js/traverse_demo.js -> out/trace-js-traverse.json + out/preview-js-traverse.html
#   ./scripts/run-js.sh reference        # samples/js/reference_demo.js
# Requires: Node.js 18+ (Node 22 recommended; uses the built-in inspector over WebSocket).
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NAME="${1:-traverse}"
OUT="$ROOT/out"
SOURCE="$ROOT/samples/js/${NAME}_demo.js"
TRACE="$OUT/trace-js-${NAME}.json"
PREVIEW="$OUT/preview-js-${NAME}.html"

if [ ! -f "$SOURCE" ]; then
  echo "js sample not found: $SOURCE" >&2
  exit 1
fi

node "$ROOT/adapters/js/memviz_js_adapter.mjs" \
  --source "$SOURCE" \
  --out "$TRACE" \
  --max-steps "${MAX_STEPS:-400}" \
  --timeout "${JS_TIMEOUT:-12}"

node "$ROOT/viewer/build-preview.mjs" "$TRACE" "$PREVIEW"

echo "trace:   $TRACE"
echo "preview: $PREVIEW"

#!/usr/bin/env bash
set -euo pipefail

# Usage:
#   ./scripts/run-c.sh traverse          # samples/c/traverse_demo.c -> out/trace-c-traverse.json + out/preview-c-traverse.html
#   ./scripts/run-c.sh reference         # samples/c/reference_demo.c
# Requires: a C compiler (cc/clang) and LLDB with Python scripting support.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NAME="${1:-traverse}"
OUT="$ROOT/out"
SOURCE="$ROOT/samples/c/${NAME}_demo.c"
TRACE="$OUT/trace-c-${NAME}.json"
PREVIEW="$OUT/preview-c-${NAME}.html"

if [ ! -f "$SOURCE" ]; then
  echo "c sample not found: $SOURCE" >&2
  exit 1
fi

python3 "$ROOT/adapters/c/memviz_c_adapter.py" \
  --source "$SOURCE" \
  --out "$TRACE" \
  --max-steps "${MAX_STEPS:-400}" \
  --timeout "${C_TIMEOUT:-20}"

node "$ROOT/viewer/build-preview.mjs" "$TRACE" "$PREVIEW"

echo "trace:   $TRACE"
echo "preview: $PREVIEW"

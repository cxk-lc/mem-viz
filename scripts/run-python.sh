#!/usr/bin/env bash
set -euo pipefail

# Usage:
#   ./scripts/run-python.sh traverse            # samples/python/traverse_demo.py -> out/trace-py-traverse.json + out/preview-py-traverse.html
#   ./scripts/run-python.sh recursion           # samples/python/recursion_demo.py
#   ./scripts/run-python.sh reference           # samples/python/reference_demo.py
#   ./scripts/run-python.sh closure             # samples/python/closure_demo.py
#   ./scripts/run-python.sh class               # samples/python/class_demo.py
#   MAX_STEPS=400 ./scripts/run-python.sh traverse
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NAME="${1:-traverse}"
OUT="$ROOT/out"
SOURCE="$ROOT/samples/python/${NAME}_demo.py"
TRACE="$OUT/trace-py-${NAME}.json"
PREVIEW="$OUT/preview-py-${NAME}.html"

if [ ! -f "$SOURCE" ]; then
  echo "python sample not found: $SOURCE" >&2
  exit 1
fi

python3 "$ROOT/adapters/python/memviz_py_adapter.py" \
  --source "$SOURCE" \
  --out "$TRACE" \
  --max-steps "${MAX_STEPS:-400}" \
  --timeout "${TIMEOUT:-10}"

node "$ROOT/viewer/build-preview.mjs" "$TRACE" "$PREVIEW"

echo "trace:   $TRACE"
echo "preview: $PREVIEW"

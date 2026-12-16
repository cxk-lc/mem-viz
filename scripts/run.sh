#!/usr/bin/env bash
set -euo pipefail

# Usage:
#   ./scripts/run.sh                       # ReferenceDemo -> out/trace.json + out/preview.html
#   ./scripts/run.sh ArrayDemo             # -> out/trace-ArrayDemo.json + out/preview-array.html
#   JVM_ARGS="-XX:-UseCompressedOops" ./scripts/run.sh SizeDemo nooops
#                                          # -> out/trace-SizeDemo-nooops.json + out/preview-size-nooops.html
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SAMPLE="${1:-ReferenceDemo}"
VARIANT="${2:-}"
OUT="$ROOT/out"

SLUG="$(printf '%s' "$SAMPLE" | tr '[:upper:]' '[:lower:]')"
SLUG="${SLUG%demo}"
TRACE_BASE=""
PREVIEW_BASE=""
if [ "$SAMPLE" != "ReferenceDemo" ] || [ -n "$VARIANT" ]; then
  TRACE_BASE="-${SAMPLE}"
  PREVIEW_BASE="-${SLUG}"
  if [ -n "$VARIANT" ]; then
    TRACE_BASE="${TRACE_BASE}-${VARIANT}"
    PREVIEW_BASE="${PREVIEW_BASE}-${VARIANT}"
  fi
fi
TRACE="$OUT/trace${TRACE_BASE}.json"
PREVIEW="$OUT/preview${PREVIEW_BASE}.html"

mkdir -p "$OUT/adapter-classes"
javac --add-modules jdk.jdi -encoding UTF-8 -d "$OUT/adapter-classes" $(find "$ROOT/adapters/java/src" -name '*.java')

EXTRA=()
if [ -n "${JVM_ARGS:-}" ]; then EXTRA+=(--jvm-args "$JVM_ARGS"); fi

RUN=(java --add-modules jdk.jdi -cp "$OUT/adapter-classes" memviz.Tracer \
  --source "$ROOT/samples/$SAMPLE.java" \
  --out "$TRACE" \
  --max-steps "${MAX_STEPS:-400}" \
  ${EXTRA[@]+"${EXTRA[@]}"})
if command -v timeout >/dev/null 2>&1; then
  timeout "${TRACE_TIMEOUT:-30}" "${RUN[@]}"
else
  "${RUN[@]}"
fi

node "$ROOT/viewer/build-preview.mjs" "$TRACE" "$PREVIEW"

echo "trace:   $TRACE"
echo "preview: $PREVIEW"

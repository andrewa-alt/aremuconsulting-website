#!/usr/bin/env bash
set -uo pipefail

readonly GATE_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly SITE_DIR="$(realpath "${SITE_DIR:-${1:-}}" 2>/dev/null || true)"
readonly PORT="${PORT:-4173}"
readonly BASE_URL="${BASE_URL:-http://127.0.0.1:${PORT}}"
readonly PAGES_FILE="${QUALITY_PAGES:-$GATE_ROOT/config/pages.json}"
readonly BASELINE_FILE="${ACCESSIBILITY_BASELINE:-$GATE_ROOT/config/accessibility-baseline.json}"
readonly OUTPUT_DIR="${OUTPUT_DIR:-$GATE_ROOT/reports/$(date -u +%Y%m%dT%H%M%SZ)}"
readonly BASELINE_MODE="${BASELINE_MODE:-0}"
readonly HTML_SCOPE="${HTML_SCOPE:-recursive}"
readonly LYCHEE_CONFIG="${LYCHEE_CONFIG:-$GATE_ROOT/config/lychee.toml}"
readonly PLAYWRIGHT_BROWSERS_PATH="${PLAYWRIGHT_BROWSERS_PATH:-$GATE_ROOT/playwright/node_modules/playwright-core/.local-browsers}"
export BASE_URL QUALITY_PAGES="$PAGES_FILE" PLAYWRIGHT_BROWSERS_PATH

if [[ -z "$SITE_DIR" || ! -d "$SITE_DIR" ]]; then
  echo 'Usage: SITE_DIR=/absolute/path/to/built-site ./run-quality-gates.sh' >&2
  exit 2
fi

mkdir -p "$OUTPUT_DIR"
status=0
server_pid=''

cleanup() {
  if [[ -n "$server_pid" ]]; then kill "$server_pid" 2>/dev/null || true; fi
}
trap cleanup EXIT

record_step() {
  local name="$1"
  shift
  echo "==> $name"
  "$@"
  local step_status=$?
  printf '%s\t%s\n' "$name" "$step_status" >> "$OUTPUT_DIR/status.tsv"
  if [[ $step_status -ne 0 ]]; then status=1; fi
  return 0
}

python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$SITE_DIR" \
  >"$OUTPUT_DIR/server.log" 2>&1 &
server_pid=$!

for _ in {1..50}; do
  if curl --fail --silent "$BASE_URL/" >/dev/null; then break; fi
  sleep 0.1
done
if ! curl --fail --silent "$BASE_URL/" >/dev/null; then
  echo "Local server did not start; see $OUTPUT_DIR/server.log" >&2
  exit 2
fi

if [[ "$HTML_SCOPE" == 'root' ]]; then
  mapfile -d '' html_files < <(find "$SITE_DIR" -maxdepth 1 -type f -name '*.html' -print0)
else
  mapfile -d '' html_files < <(find "$SITE_DIR" -type f -name '*.html' -print0)
fi
if [[ ${#html_files[@]} -eq 0 ]]; then
  echo "No HTML files found in $SITE_DIR" >&2
  exit 2
fi

record_step html-validate "$GATE_ROOT/node_modules/.bin/html-validate" \
  --config "$GATE_ROOT/config/htmlvalidate.json" \
  --formatter "stylish=$OUTPUT_DIR/htmlvalidate.txt,json=$OUTPUT_DIR/htmlvalidate.json" \
  "${html_files[@]}"

record_step lychee "$GATE_ROOT/tools/bin/lychee" \
  --config "$LYCHEE_CONFIG" \
  --root-dir "$SITE_DIR" \
  --base-url "file://$SITE_DIR/" \
  --format json \
  --output "$OUTPUT_DIR/lychee.json" \
  "${html_files[@]}"

accessibility_args=(
  "$GATE_ROOT/scripts/accessibility.mjs"
  --base-url "$BASE_URL"
  --pages "$PAGES_FILE"
  --baseline "$BASELINE_FILE"
  --output "$OUTPUT_DIR/accessibility.json"
)
if [[ "$BASELINE_MODE" == '1' ]]; then accessibility_args+=(--update-baseline); fi
record_step accessibility node "${accessibility_args[@]}"

rm -rf "$GATE_ROOT/.lighthouseci"
export LHCI_OUTPUT_DIR="$OUTPUT_DIR/lighthouse"
record_step lighthouse-collect "$GATE_ROOT/node_modules/.bin/lhci" collect \
  --config "$GATE_ROOT/lighthouserc.cjs"
if compgen -G "$GATE_ROOT/.lighthouseci/lhr-*.json" >/dev/null; then
  node "$GATE_ROOT/scripts/lighthouse-summary.mjs" \
    "$GATE_ROOT/.lighthouseci" "$OUTPUT_DIR/lighthouse-summary.json" \
    | tee "$OUTPUT_DIR/lighthouse-summary.txt"
  record_step lighthouse-assert "$GATE_ROOT/node_modules/.bin/lhci" assert \
    --config "$GATE_ROOT/lighthouserc.cjs"
fi

if [[ "$BASELINE_MODE" == '1' ]]; then
  echo "Baseline mode: findings are informational. Reports: $OUTPUT_DIR"
  exit 0
fi

echo "Reports: $OUTPUT_DIR"
exit "$status"

#!/usr/bin/env bash
set -euo pipefail

readonly VERSION='0.24.2'
readonly ARCHIVE='lychee-x86_64-unknown-linux-gnu.tar.gz'
readonly EXPECTED_SHA256='1f4e0ef7f6554a6ed33dd7ac144fb2e1bbed98598e7af973042fc5cd43951c9a'
readonly SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly GATE_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
readonly DESTINATION="$GATE_ROOT/tools/bin/lychee"

if [[ "$(uname -s)" != 'Linux' || "$(uname -m)" != 'x86_64' ]]; then
  echo 'bootstrap-lychee.sh currently supports Linux x86_64 only.' >&2
  exit 2
fi

if [[ -x "$DESTINATION" ]] && [[ "$($DESTINATION --version)" == "lychee ${VERSION}" ]]; then
  exit 0
fi

download_dir="$(mktemp -d /tmp/quality-gates-lychee.XXXXXX)"
trap 'rm -rf "$download_dir"' EXIT
url="https://github.com/lycheeverse/lychee/releases/download/lychee-v${VERSION}/${ARCHIVE}"
curl --fail --location --silent --show-error "$url" --output "$download_dir/$ARCHIVE"
echo "$EXPECTED_SHA256  $download_dir/$ARCHIVE" | sha256sum --check --status
tar -xzf "$download_dir/$ARCHIVE" -C "$download_dir"
install -d -m 0755 "$GATE_ROOT/tools/bin"
install -m 0755 "$download_dir/${ARCHIVE%.tar.gz}/lychee" "$DESTINATION"

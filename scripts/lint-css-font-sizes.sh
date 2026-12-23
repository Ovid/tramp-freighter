#!/usr/bin/env bash
# @fileoverview Lint: forbid hardcoded pixel font-sizes in CSS.
# All font-size declarations must use var(--font-size-*) variables so that
# mobile overrides in variables.css apply consistently.
#
# Allowed exceptions:
#   - 24px and above (large display/title sizes already readable on mobile)
#   - css/variables.css (where the variables themselves are defined)
#
# Usage: lint-css-font-sizes.sh [dir...]   (default: css src)

set -euo pipefail

# Paths are relative to the repo root; from anywhere else the scan would
# find nothing and pass.
cd "$(dirname "$0")/.."

dirs=("$@")
if [ ${#dirs[@]} -eq 0 ]; then dirs=(css src); fi
for dir in "${dirs[@]}"; do
  if [ ! -d "$dir" ]; then
    echo "lint-css-font-sizes: no such directory: $dir" >&2
    exit 2
  fi
done

violations=$(
  grep -rn 'font-size:[[:space:]]*[0-9]*px' "${dirs[@]}" \
    --include='*.css' \
    | grep -v 'css/variables.css' \
    | grep -vE 'font-size:[[:space:]]*(2[4-9]|[3-9][0-9]|[0-9]{3,})px' \
  || true
)

if [ -n "$violations" ]; then
  echo ""
  echo "ERROR: Hardcoded pixel font-sizes found in CSS files."
  echo ""
  echo "Use a --font-size-* variable from css/variables.css instead:"
  echo "  --font-size-small    (desktop 11px, mobile 14px)"
  echo "  --font-size-normal   (desktop 12px, mobile 16px)"
  echo "  --font-size-medium   (desktop 13px, mobile 17px)"
  echo "  --font-size-large    (desktop 14px, mobile 18px)"
  echo "  --font-size-xlarge   (desktop 16px, mobile 20px)"
  echo "  --font-size-xxlarge  (desktop 18px, mobile 22px)"
  echo "  --font-size-title    (desktop 22px, mobile 26px)"
  echo ""
  echo "Violations:"
  echo "$violations"
  echo ""
  exit 1
fi

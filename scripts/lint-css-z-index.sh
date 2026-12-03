#!/usr/bin/env bash
# Lint: forbid raw z-index values in CSS.
# Every z-index above 1 must name a --z-* variable from css/variables.css,
# so the whole stacking order can be read in one place. 0 and 1 stay
# allowed: they only order siblings inside a stacking context.

set -euo pipefail

violations=$(
  grep -rn 'z-index:' css/ src/ --include='*.css' \
    | grep -v 'var(--z-' \
    | grep -vE 'z-index:[[:space:]]*[01];' \
  || true
)

if [ -n "$violations" ]; then
  echo ""
  echo "ERROR: Raw z-index values found in CSS files."
  echo ""
  echo "Add a --z-* variable to the :root block in css/variables.css and use"
  echo "it here. Only 0 and 1 may be written directly."
  echo ""
  echo "Violations:"
  echo "$violations"
  echo ""
  exit 1
fi

#!/usr/bin/env bash
# @fileoverview Lint: forbid raw z-index values in CSS.
# Every z-index that creates a layer must name a --z-* variable from
# css/variables.css, so the whole stacking order can be read in one place.
# 0, 1, -1 and auto stay allowed: they only order siblings inside a
# stacking context. calc(var(--z-name) + N) is allowed for "just above X".
#
# Usage: lint-css-z-index.sh [dir...]   (default: css src)

set -euo pipefail

# Paths are relative to the repo root; from anywhere else the scan would
# find nothing and pass.
cd "$(dirname "$0")/.."

dirs=("$@")
if [ ${#dirs[@]} -eq 0 ]; then dirs=(css src); fi
for dir in "${dirs[@]}"; do
  if [ ! -d "$dir" ]; then
    echo "lint-css-z-index: no such directory: $dir" >&2
    exit 2
  fi
done

# An undefined variable is invalid at computed-value time, so the element
# silently falls back to z-index: auto.
defined=$(grep -oE -- '--z-[a-z0-9-]+[[:space:]]*:' css/variables.css \
  | sed -E 's/[[:space:]]*:$//' | sort -u | tr '\n' ' ')

# Checks each declaration, not each line, so a comment or a second rule on
# the same line cannot hide a raw value.
violations=$(find "${dirs[@]}" -type f -name '*.css' -exec awk -v defined="$defined" '
  BEGIN { n = split(defined, names, " "); for (i = 1; i <= n; i++) ok[names[i]] = 1 }
  {
    rest = tolower($0)
    while (match(rest, /z-index[ \t]*:[^;}]*/)) {
      decl = substr(rest, RSTART, RLENGTH)
      rest = substr(rest, RSTART + RLENGTH)
      val = decl
      sub(/^[^:]*:[ \t]*/, "", val)
      sub(/[ \t]*(![ \t]*important)?[ \t]*$/, "", val)
      problem = ""
      if (val ~ /^(-?[01]|auto)$/) {
        problem = ""
      } else if (val ~ /^var\(--z-[a-z0-9-]+\)$/ || val ~ /^calc\(var\(--z-[a-z0-9-]+\)[ \t]*[-+][ \t]*[0-9]+\)$/) {
        name = val
        sub(/^(calc\()?var\(/, "", name)
        sub(/\).*$/, "", name)
        if (!(name in ok)) problem = "undefined variable " name
      } else {
        problem = "raw value"
      }
      if (problem != "") print FILENAME ":" FNR ": " problem ": " decl
    }
  }' {} +)

if [ -n "$violations" ]; then
  echo ""
  echo "ERROR: Raw or undefined z-index values found in CSS files."
  echo ""
  echo "Add a --z-* variable to the :root block in css/variables.css and use"
  echo "it here. Only 0, 1, -1 and auto may be written directly."
  echo ""
  echo "Violations:"
  echo "$violations"
  echo ""
  exit 1
fi

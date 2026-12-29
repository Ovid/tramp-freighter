#!/usr/bin/env bash
# @fileoverview Rebuilds the tiles and every station from nothing. Needs Blender, and cwebp (brew install webp).
set -euo pipefail
cd "$(dirname "$0")"
BLENDER=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
STATIONS="0 7 32 5"
# Before the old build is deleted. kit.py looks for cwebp in the same two places
command -v "$BLENDER" >/dev/null || { echo "Blender is missing: set BLENDER to its path" >&2; exit 1; }
command -v cwebp >/dev/null || [ -x /opt/homebrew/bin/cwebp ] || { echo "cwebp is missing: brew install webp" >&2; exit 1; }
rm -rf viewer/data build/*.ppm
mkdir -p viewer/data build

run() {
  local log="build/$1.log"
  shift
  if ! "$BLENDER" -b --python-exit-code 1 -P "$@" > "$log" 2>&1; then
    cat "$log"
    return 1
  fi
  grep -E "^(TILE|STATION|  parts)" "$log"
}

# ponytail: every station at once, which suits these four. Cap the jobs when there are many more
pids=()
# Stops each job's Blender too, which is a child of the job. "set -m" would also do it, but in macOS's bash 3.2, "bash build.sh &" then closes the terminal
trap 'for p in "${pids[@]}"; do kill -TERM $(pgrep -P "$p") "$p" 2>/dev/null || true; done; exit 130' INT TERM HUP
run tiles kit.py -- tiles &
pids+=($!)
for id in $STATIONS; do
  run "station_$id" "station_$id.py" &
  pids+=($!)
done
failed=0
for pid in "${pids[@]}"; do wait "$pid" || failed=1; done
wc -c viewer/data/*
exit "$failed"

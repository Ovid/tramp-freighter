#!/usr/bin/env bash
# @fileoverview Rebuilds the tiles and every station from nothing. Needs Blender, and cwebp (brew install webp).
set -euo pipefail
cd "$(dirname "$0")"
BLENDER=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
JOBS=${JOBS:-5} # Blenders at once. Each starts a thread for every core, so run() gives them the lowest priority, and other work goes first
[[ $JOBS =~ ^[1-9][0-9]*$ ]] || { echo "JOBS must be a whole number above 0" >&2; exit 1; }
# Before the old build is deleted. kit.py looks for cwebp in the same two places
command -v "$BLENDER" >/dev/null || { echo "Blender is missing: set BLENDER to its path" >&2; exit 1; }
command -v cwebp >/dev/null || [ -x /opt/homebrew/bin/cwebp ] || { echo "cwebp is missing: brew install webp" >&2; exit 1; }
# The game ships this folder, so a build that fails leaves git to restore it
MODELS=../../public/stations
rm -rf "$MODELS" build/*.ppm
mkdir -p "$MODELS" build

run() {
  local log="build/$1.log"
  shift
  if ! nice -n 19 "$BLENDER" -b --python-exit-code 1 -P "$@" > "$log" 2>&1; then
    cat "$log"
    return 1
  fi
  grep -E "^(TILE|STATION|  parts)" "$log"
}

pids=()
# Stops each job's Blender too, which is a child of the job. "set -m" would also do it, but in macOS's bash 3.2, "bash build.sh &" then closes the terminal
trap 'for p in "${pids[@]}"; do kill -TERM $(pgrep -P "$p") "$p" 2>/dev/null || true; done; exit 130' INT TERM HUP
run tiles kit.py -- tiles &
pids+=($!)
for f in station_*.py; do
  id=${f#station_}
  id=${id%.py}
  while [ "$(jobs -rp | wc -l)" -ge "$JOBS" ]; do sleep 0.3; done
  run "station_$id" "station_$id.py" &
  pids+=($!)
done
failed=0
for pid in "${pids[@]}"; do wait "$pid" || failed=1; done
wc -c "$MODELS"/* | tail -1
node ids.mjs || failed=1
exit "$failed"

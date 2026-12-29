#!/usr/bin/env bash
# @fileoverview Rebuilds one station and takes its pictures: bash one.sh ID ROUND
set -euo pipefail
set -m # each step gets a process group of its own, so that an interrupted build can stop its Blender too
[ $# -eq 2 ] || { echo "usage: bash one.sh ID ROUND" >&2; exit 2; }
cd "$(dirname "$0")"
BLENDER=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
trap 'kill -TERM -- "-$pid" 2>/dev/null || true; exit 130' INT TERM HUP
step() {
  "$@" &
  pid=$!
  wait "$pid"
}
mkdir -p build
# As in build.sh. All of Blender's output is kept, and shown if it fails, because a crash prints nothing that a filter would expect
run() {
  local log="build/$1.log"
  shift
  if ! "$BLENDER" -b --python-exit-code 1 -P "$@" > "$log" 2>&1; then
    cat "$log"
    return 1
  fi
  grep -E "^(TILE|STATION|  parts)" "$log"
}
for tile in hull rock dust; do
  [ -f "viewer/data/tile_$tile.webp" ] || { step run tiles kit.py -- tiles; break; }
done
step run "station_$1" "station_$1.py"
step node shots.mjs "$2" "$1"

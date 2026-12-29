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
tiles() { "$BLENDER" -b --python-exit-code 1 -P kit.py -- tiles | grep TILE; }
station() { "$BLENDER" -b --python-exit-code 1 -P "station_$1.py" 2>&1 | grep -E "STATION|parts:|Error|error|line"; }
for tile in hull rock dust; do
  [ -f "viewer/data/tile_$tile.webp" ] || { step tiles; break; }
done
step station "$1"
step node shots.mjs "$2" "$1"

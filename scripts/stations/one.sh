#!/usr/bin/env bash
# @fileoverview Rebuilds one station and takes its pictures: bash one.sh ID ROUND
set -euo pipefail
[ $# -eq 2 ] || { echo "usage: bash one.sh ID ROUND" >&2; exit 2; }
cd "$(dirname "$0")"
BLENDER=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
for tile in hull rock dust; do
  [ -f "viewer/data/tile_$tile.webp" ] || { "$BLENDER" -b --python-exit-code 1 -P kit.py -- tiles | grep TILE; break; }
done
"$BLENDER" -b --python-exit-code 1 -P "station_$1.py" 2>&1 | grep -E "STATION|parts:|Error|error|line"
node shots.mjs "$2" "$1"

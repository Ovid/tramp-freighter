#!/usr/bin/env bash
# @fileoverview Rebuilds one station and takes its pictures: bash one.sh ID ROUND
set -euo pipefail
cd "$(dirname "$0")"
BLENDER=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
mkdir -p build
"$BLENDER" -b --python-exit-code 1 -P "station_$1.py" 2>&1 | grep -E "STATION|parts:|Error|error|line"
node shots.mjs "$2" "$1"

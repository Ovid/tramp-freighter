#!/usr/bin/env bash
# @fileoverview Rebuilds everything, then measures it, checks it, and takes the pictures. Stops at the first failure.
set -euo pipefail
cd "$(dirname "$0")"
# A signal sent to this script alone would leave the step that is running behind, so pass it on
trap 'kill -TERM "$pid" 2>/dev/null || true; wait "$pid" || true; exit 130' INT TERM HUP
step() {
  "$@" &
  pid=$!
  wait "$pid"
}
step bash build.sh
# One at a time, because the frame times are wrong if anything else is using the GPU
step node measure.mjs --fps
step node check.mjs
step node switches.mjs
step node shots.mjs final
step node sheet.mjs

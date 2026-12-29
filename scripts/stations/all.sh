#!/usr/bin/env bash
# @fileoverview Rebuilds everything, then measures it, checks it, and takes the pictures. Stops at the first failure.
set -euo pipefail
cd "$(dirname "$0")"
bash build.sh
# One at a time, because the frame times are wrong if anything else is using the GPU
node measure.mjs --fps
node check.mjs
node switches.mjs
node shots.mjs final
node sheet.mjs

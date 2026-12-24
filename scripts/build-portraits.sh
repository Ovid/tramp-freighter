#!/usr/bin/env bash
# @fileoverview Regenerate shipped portrait WebPs from the source PNGs in images/.
# Re-run only when art is added or replaced; both trees are committed so
# builds and CI never need cwebp. Requires: brew install webp
set -euo pipefail

src=images
out=public/portraits
size=384
quality=80

for png in "$src"/*/*.png; do
  rel=${png#"$src"/}
  dest="$out/${rel%.png}.webp"
  mkdir -p "$(dirname "$dest")"
  # Key art is 16:9 and shown full-screen; a height of 0 keeps its aspect
  # Station, service and star banners crop to a wide strip of the square art
  case $rel in
    keyart/*) dims=(1280 0) ;;
    scene/station_* | scene/service_* | scene/event_* | star/*) dims=(768 768) ;;
    *) dims=("$size" "$size") ;;
  esac
  cwebp -quiet -q "$quality" -resize "${dims[@]}" "$png" -o "$dest"
done

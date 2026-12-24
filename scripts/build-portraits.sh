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
  # A height of 0 keeps key art's 16:9 aspect. Banners crop a wide strip from
  # square art, and the docked screen shows its art large, so both need more
  # pixels than a portrait.
  case $rel in
    keyart/*) dims=(1280 0) ;;
    scene/station_* | scene/service_* | scene/event_* | star/*) dims=(768 768) ;;
    *) dims=("$size" "$size") ;;
  esac
  cwebp -quiet -q "$quality" -resize "${dims[@]}" "$png" -o "$dest"
done

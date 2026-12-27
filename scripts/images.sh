#!/bin/bash
# 共有カードとアイコンを public/images/ に作り直す。
set -euo pipefail
cd "$(dirname "$0")/.."
shoot() {
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --hide-scrollbars \
    --user-data-dir="$profile" --window-size="$2" --screenshot="$PWD/public/images/$1" "file://$PWD/scripts/images.html#$3" 2>/dev/null
}
profile=$(mktemp -d)
trap 'rm -rf "$profile"' EXIT
shoot card.png 1200,630 card
shoot icon-512.png 512,512 icon
for size in 180 192; do sips -z $size $size public/images/icon-512.png --out public/images/icon-$size.png >/dev/null; done

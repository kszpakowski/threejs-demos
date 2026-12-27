#!/bin/sh
set -eu
cd photo-walk/west-007
for a in north ne east se south sw west nw up down; do
  echo "$a"
  ffmpeg -i pass-0/diagnostics/control-$a.jpg -i "$1/diagnostics/control-$a.jpg" -lavfi ssim -f null - 2>&1 | grep 'SSIM Y'
done

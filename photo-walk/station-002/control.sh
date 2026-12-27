#!/bin/sh
set -eu
root=photo-walk/station-002
for dir in north east south west up down; do
  f=360/paths/west-descent/017-forward-1015/$dir.jpg
  echo "$dir"
  ffmpeg -i "$root/pass-0/$f" -i "$root/$1/$f" -lavfi ssim -f null - 2>&1 | grep 'SSIM Y'
done

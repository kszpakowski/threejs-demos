#!/bin/sh
set -eu
root=photo-walk/west-017
for dir in north east south west up down; do
  f=360/paths/bridge/004-forward-1200/$dir.jpg
  echo "$dir"
  ffmpeg -i "$root/$1/$f" -i "$root/$2/$f" -lavfi ssim -f null - 2>&1 | grep 'SSIM Y'
done

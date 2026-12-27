#!/bin/sh
set -eu
root=photo-walk/west-017
ffmpeg -v error -y -framerate 24 -i "$root/$1/motion/%d.jpg" -framerate 24 -i "$root/$2/motion/%d.jpg" -filter_complex hstack=inputs=2 -pix_fmt yuv420p -c:v libx264 -crf 16 -movflags +faststart "$root/$2/pool-pair.mp4"

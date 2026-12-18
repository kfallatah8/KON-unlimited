#!/bin/sh
# Morph frames (/tmp/mo/f00..f39, 1280x720) -> public/hero/morph.webm|mp4 + poster; 4K end still -> desk-*.avif|webp
set -e
D=${1:-public/hero}
# hold the raw coal for half a second, interpolate 14 -> 30 fps, ease the last frame so the hand-over to the still is invisible
F="tpad=start_mode=clone:start_duration=0.5:stop_mode=clone:stop_duration=0.4,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1"
ffmpeg -y -loglevel error -framerate 14 -i /tmp/mo/f%02d.png -vf "$F,format=yuv420p" -c:v libvpx-vp9 -b:v 0 -crf 32 -row-mt 1 -deadline good -an $D/morph.webm
ffmpeg -y -loglevel error -framerate 14 -i /tmp/mo/f%02d.png -vf "$F,format=yuv420p" -c:v libx264 -preset slow -crf 22 -profile:v high -movflags +faststart -an $D/morph.mp4
python3 -c "
from PIL import Image; Image.open('/tmp/mo/f00.png').convert('RGB').save('$D/morph-poster.webp', quality=80, method=6)"
ls -la $D/morph*

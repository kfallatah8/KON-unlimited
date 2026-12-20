#!/bin/sh
# Coal flows onto the diamond: 130 frames (6.5 s at 20 fps, 1280x720, 20 samples + denoise) in /tmp/m22.
# The 4K end still (same pose) only needs rendering once: MT=1 ... end-desk.png 3840 2160 128 morph
P=/tmp/bvenv/bin/python; mkdir -p /tmp/m22
for i in $(seq 0 129); do
  f=$(printf %03d $i)
  [ -f /tmp/m22/f$f.png ] || MT=$(python3 -c "print($i/129)") $P scene.py /tmp/m22/f$f.png 1280 720 20 morph
done
echo DONE

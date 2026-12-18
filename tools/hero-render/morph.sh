#!/bin/sh
# Coal reforms onto the diamond: 40 frames (1280x720), then the 4K end still (phones use the same 16:9 frame, cropped by CSS). ~70 min on 4 CPU cores.
P=/tmp/bvenv/bin/python
for i in $(seq 0 39); do
  f=$(printf %02d $i)
  [ -f /tmp/mo/f$f.png ] || MT=$(python3 -c "print($i/39)") $P scene.py /tmp/mo/f$f.png 1280 720 32 morph
done
MT=1 $P scene.py /tmp/mo/end-desk.png 3840 2160 128 morph
echo DONE

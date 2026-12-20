#!/bin/sh
# Round 26: interactive diamond. 36 frames turn the stone 45 degrees about its own axis
# (the cut is 8-fold, so frame 36 = frame 0 and the turn loops forever). Crop of the 2560x1440 still.
P=/tmp/bvenv/bin/python; mkdir -p /tmp/sp
for i in $(seq 0 35); do
  f=$(printf %02d $i)
  [ -f /tmp/sp/s$f.png ] || MT=1 SPIN=$(python3 -c "print($i*45/36)") BORDER=0.35,0.65,0.37,0.72 $P scene.py /tmp/sp/s$f.png 2560 1440 48 morph
done
echo DONE

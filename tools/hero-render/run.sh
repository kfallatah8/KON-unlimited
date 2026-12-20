#!/bin/sh
# Final renders for the site (CPU, ~40 min on 4 cores). Output goes to /tmp/hr, then encode.mjs.
P=/tmp/bvenv/bin/python
$P scene.py /tmp/hr/desk.png 3840 2160 128 desk
$P scene.py /tmp/hr/phone.png 1440 2560 128 phone
$P scene.py /tmp/hr/rough.png 1200 1200 96 rough
$P scene.py /tmp/hr/half.png 1200 1200 96 half
$P scene.py /tmp/hr/cut.png 1200 1200 128 cut

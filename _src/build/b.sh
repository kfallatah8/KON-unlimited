#!/bin/sh
# bundle the mirror engine: sh b.sh [out]
cd /home/user/mirah/build && NODE_PATH=/home/user/mirah/build/node_modules npx esbuild ../src/engine/main.js --bundle --format=esm --external:./vendor/vision_bundle.mjs --outfile=../site/${1:-engine7.js} ${2}

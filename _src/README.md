# مِرآة كُن v7 (kon-mirah)

Static site. `/` landing · `try.html` mirror (engine7.js, real-time 3D) · `studio.html` brand studio (studio.js) · `plan/` and `numbers/` locked (code 8888).

## Engine v7
- Sources: `_src/src/engine/` (main.js mirror page, stage.js render passes, mats.js metals and stones, jewel.js piece loading and chains, fit.js placement, track.js MediaPipe tracking, studio.js studio light, canon.js head model points, viewer.js landing 3D stage).
- Build (three 0.170.0 + esbuild, see `_src/build/package.json`):
  - mirror: `sh build/b.sh engine7.js --minify` → `site/engine7.js`
  - landing viewer: `npx esbuild ../src/engine/viewer.js --bundle --format=esm --minify --outfile=../site/viewer.js`
- Pieces: `pieces.js` lists ten demo pieces, each a real-size GLB in `g/` (exported from Blender by `_src/glb_export.py`), thumbnails in `g/t/` (rendered by `_src/vthumb.mjs`).
- `vendor/` = MediaPipe tasks-vision 0.10.22-rc + face, hand, pose, hair and selfie segmenter models, MagicTouch for the studio.
- `window.__mirah` carries test hooks (toggle, photo, seek, capture, busy, dust, ...).

## v6 backup
`try6.html` + `engine.js` + `pieces6.js` + `s/` = the previous sprite mirror, unlinked.

## Team pages
- plan source `_src/src/plan.html`, numbers source `_src/src/numbers.html`; lock with `python3 -I _src/lock.py <src> <out> <key>` (keys kon-mirah-plan, kon-mirah-numbers; code 8888).

## Tests (playwright-core + /usr/bin/google-chrome, serve site on :8765)
Launch Chrome with `--enable-unsafe-swiftshader --ignore-gpu-blocklist --use-gl=angle --use-angle=swiftshader` or WebGL fails headless.
- `t7.mjs` pieces on a film frame · `states.mjs` empty, loading and failure screens · `cam.mjs` real camera path with a fake-camera film · `land7.mjs` / `land27.mjs` landing captures · `vact.mjs` landing viewer · `stud.mjs` studio states · `shots.mjs` page screenshots.
- Not tested on a real phone or webcam.

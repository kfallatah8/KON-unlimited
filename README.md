# عيان من كُن (kon-ayan)
Arabic web AR platform: image tracking (MindAR, MIT), face (MindAR + MediaPipe), place-in-room (model-viewer, Quick Look / Scene Viewer).
- public/ is prebuilt. To rebuild: copy tools/package.dev.json to a work dir as package.json with tools/src, tools/scripts; `npm i --legacy-peer-deps --ignore-scripts`; add assets/face_landmarker.task; `node scripts/build.mjs`; copy public/ back.
- api/router.js + lib/ = API (Vercel Blob store kon-ayan-store). Env: ADMIN_HASH, DATA_KEY, PUBLIC_URL, BLOB_READ_WRITE_TOKEN. Keys are never in this repo.
- Local: AYAN_LOCAL=1 node tools/scripts/dev.mjs
- Revamp 2026-12-31: one flagship landing at / from tools/src/landing.html + landing.css + scene.css + landing.js (build writes public/index.html, public/landing.css, public/l.js); /solution redirects to /. Brand tokens live in public/base.css (not built, edit in place): KON dark royal teal #04262a, gold #dcc694, cream #efe7d6, IBM Plex Sans Arabic. Site copy is formal-friendly Arabic, no commas, full stops or diacritics except «كُن».

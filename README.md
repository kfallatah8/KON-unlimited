# عيان من كُن (kon-ayan)
Arabic web AR platform: image tracking (MindAR, MIT), face (MindAR + MediaPipe), place-in-room (model-viewer, Quick Look / Scene Viewer).
- public/ is prebuilt. To rebuild: copy tools/package.dev.json to a work dir as package.json with tools/src, tools/scripts; `npm i --legacy-peer-deps --ignore-scripts`; add assets/face_landmarker.task; `node scripts/build.mjs`; copy public/ back.
- api/router.js + lib/ = API (Vercel Blob store kon-ayan-store). Env: ADMIN_HASH, DATA_KEY, PUBLIC_URL, BLOB_READ_WRITE_TOKEN. Keys are never in this repo.
- Local: AYAN_LOCAL=1 node tools/scripts/dev.mjs

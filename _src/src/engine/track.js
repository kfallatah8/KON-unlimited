// The trackers (MediaPipe, on the device): face, hand, shoulders, hair and the outline of the person.
// Nothing leaves the phone. Each model loads only when a piece needs it.
const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const MODEL = {
  face: './vendor/face_landmarker.task', hand: './vendor/hand_landmarker.task', pose: './vendor/pose_landmarker_lite.task',
  hair: './vendor/hair_segmenter.tflite', person: './vendor/selfie_segmenter.tflite',
};
const SIZE = { wasm: 9.6e6, face: 3.8e6, hand: 7.9e6, pose: 5.8e6, hair: 0.8e6, person: 0.25e6 };
let vision = null, files = null;
export const T = {};                 // ready trackers by name
const P = {}, bufs = {}, got = {}, tot = {};
let onProg = () => {};
export const onProgress = (f) => { onProg = f; };
const prog = () => { let a = 0, b = 0; for (const k in tot) { a += got[k] || 0; b += tot[k]; } onProg(b ? a / b : 0); };

async function fetchBuf(url, key) {
  tot[key] = SIZE[key] || 1e6; got[key] = 0;
  const res = await fetch(url); if (!res.ok) throw new Error('fetch ' + url);
  const len = +res.headers.get('content-length'); if (len) tot[key] = len;
  if (!res.body || !res.body.getReader) { const b = new Uint8Array(await res.arrayBuffer()); got[key] = tot[key]; prog(); return b; }
  const rd = res.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; got[key] = Math.min(n, tot[key]); prog(); }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } got[key] = tot[key]; prog(); return out;
}
export const wasmBuf = () => bufs.wasm || (bufs.wasm = fetchBuf('./vendor/wasm/vision_wasm_internal.wasm', 'wasm'));
export const modelBuf = (k) => bufs[k] || (bufs[k] = fetchBuf(MODEL[k], k));

async function make(k, delegate) {
  const base = { baseOptions: { modelAssetBuffer: await modelBuf(k), delegate }, runningMode: 'VIDEO' };
  if (k === 'face') return vision.FaceLandmarker.createFromOptions(files, { ...base, numFaces: 1, minFaceDetectionConfidence: .5, minFacePresenceConfidence: .5, minTrackingConfidence: .5 });
  if (k === 'hand') return vision.HandLandmarker.createFromOptions(files, { ...base, numHands: 1, minHandDetectionConfidence: .5, minHandPresenceConfidence: .5, minTrackingConfidence: .5 });
  if (k === 'pose') return vision.PoseLandmarker.createFromOptions(files, { ...base, numPoses: 1, minPoseDetectionConfidence: .5, minPosePresenceConfidence: .5, minTrackingConfidence: .5 });
  return vision.ImageSegmenter.createFromOptions(files, { ...base, outputCategoryMask: false, outputConfidenceMasks: true });
}
export function ensure(k) {
  return P[k] || (P[k] = (async () => {
    if (!vision) vision = await import('./vendor/vision_bundle.mjs');
    await wasmBuf();
    if (!files) files = await vision.FilesetResolver.forVisionTasks(new URL('./vendor/wasm', location.href).href);
    let l; if (IS_IOS) l = await make(k, 'CPU'); else { try { l = await make(k, 'GPU'); } catch (e) { l = await make(k, 'CPU'); } }
    T[k] = l; return l;
  })().catch((e) => { P[k] = null; throw e; }));
}

// a segmenter's answer as plain numbers (the last mask is the class we want: hair, or the person)
export function segment(k, src, t) {
  const s = T[k]; if (!s) return null; let out = null;
  try {
    s.segmentForVideo(src, t, (r) => {
      const m = r.confidenceMasks[r.confidenceMasks.length - 1];
      out = { data: new Float32Array(m.getAsFloat32Array()), w: m.width, h: m.height };
    });
  } catch (e) { return null; }
  return out;
}
export { IS_IOS };

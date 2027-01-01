// مِرآة كُن engine v6
// Two kinds of pieces, one mirror:
//  - model pieces: rendered from a real-size 3D model, one sprite per viewing angle. The piece turns with the head
//    and the hand, the finger hides the back of the band, and the shadow it casts on the skin is the real one.
//  - photo pieces: any flat product photo cut out in the studio, placed by real size in mm.
// Everything runs on the device (MediaPipe landmarks). All geometry is solved in source pixels, so the same
// draw list paints the live screen and the high-resolution photo.
const $ = (s) => document.querySelector(s);
const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const q = new URLSearchParams(location.search);
const DEBUG = q.has('debug');

// ---------- catalogue ----------
const SLOT = { earrings: 'ear', necklace: 'neck', ring: 'finger', bracelet: 'wrist' };
const NEEDS = { ear: 'face', neck: 'face', finger: 'hand', wrist: 'hand' };
const CAT_NAME = { all: 'الكل', earrings: 'حلق', necklace: 'عقد', ring: 'خاتم', bracelet: 'سوار', set: 'طقم' };
let PIECES = (window.MIRAH_PIECES || []).map((p) => ({ ...p }));
const chosen = {};            // slot -> piece
const bank = {};              // src -> { v: HTMLImageElement | null }
function pic(src) {
  if (!src) return null;
  let e = bank[src];
  if (!e) { e = bank[src] = { v: null }; const i = new Image(); i.decoding = 'async'; i.onload = () => { e.v = i; dirty = true; }; i.src = src; }
  return e.v;
}
const srcsOf = (p) => [...(p.img || []), ...(p.views || []).flatMap((v) => [v.src, v.sh]), p.chain && p.chain.src, p.pendant && p.pendant.src].filter(Boolean);
const tune = JSON.parse(localStorage.getItem('mirah.tune') || '{}');   // per-slot fine tuning {dy, k}
const saveTune = () => localStorage.setItem('mirah.tune', JSON.stringify(tune));

async function customPieces() {
  try {
    const db = await new Promise((ok, no) => { const r = indexedDB.open('mirah', 1); r.onupgradeneeded = () => r.result.createObjectStore('pieces', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = no; });
    const all = await new Promise((ok) => { const r = db.transaction('pieces').objectStore('pieces').getAll(); r.onsuccess = () => ok(r.result || []); r.onerror = () => ok([]); });
    return all.map((p) => ({ ...p, custom: true }));
  } catch (e) { return []; }
}
async function sharedPiece(id) {
  try { const r = await fetch('./api/piece?id=' + encodeURIComponent(id)); if (!r.ok) return null; const p = await r.json(); return { ...p, id: 's-' + id, custom: true, shared: true }; }
  catch (e) { return null; }
}

// ---------- UI: categories and rail ----------
let cat = 'all';
function renderCats() {
  const cats = ['all', 'earrings', 'necklace', 'ring', 'bracelet', 'set'];
  $('#cats').innerHTML = cats.map((c) => `<button class="cat" data-c="${c}" aria-pressed="${c === cat}">${CAT_NAME[c]}</button>`).join('');
}
function renderRail() {
  let list = PIECES;
  if (cat === 'set') list = PIECES.filter((p) => p.type === 'earrings' || p.type === 'necklace');
  else if (cat !== 'all') list = PIECES.filter((p) => p.type === cat);
  $('#rail').innerHTML = list.map((p) => `<button class="pc" data-id="${p.id}" aria-pressed="${chosen[SLOT[p.type]] === p}"><div class="im"><img src="${p.thumb || p.img[0]}" alt="" loading="lazy"></div><span>${p.name}</span></button>`).join('');
}
$('#cats').addEventListener('click', (e) => { const b = e.target.closest('.cat'); if (!b) return; cat = b.dataset.c; renderCats(); renderRail(); });
$('#rail').addEventListener('click', (e) => { const b = e.target.closest('.pc'); if (b) toggle(PIECES.find((p) => p.id === b.dataset.id)); });
function toggle(p) {
  if (!p) return;
  const s = SLOT[p.type];
  if (chosen[s] === p) delete chosen[s];
  else {
    chosen[s] = p; srcsOf(p).forEach(pic);
    // a set is one face or one hand at a time: keep the tracker light on phones
    for (const k of Object.keys(chosen)) if (NEEDS[k] !== NEEDS[s] && cat !== 'all') delete chosen[k];
    ensureModel(NEEDS[s]).catch(fail);
    if (NEEDS[s] === 'face' && started) ensureHair();
  }
  const list = Object.values(chosen);
  $('#now').textContent = list.length ? list.map((x) => x.name).join(' · ') : 'اختاري قطعة';
  const info = $('#info'); if (info) info.textContent = list.length === 1 ? (list[0].metal || '') : '';
  $('#tune').hidden = !list.length;
  renderRail(); hintFor(); dirty = true;
  if (mode === 'photo') detectStill();
}

// ---------- tracker (MediaPipe, on device) ----------
let vision = null, files = null;
const lm = {}, lmP = {};
const MODEL = { face: './vendor/face_landmarker.task', hand: './vendor/hand_landmarker.task' };
const got = [0, 0, 0], tot = [9.6e6, 3.8e6, 7.9e6];
const prog = () => { $('#prog').style.width = Math.round(100 * got.reduce((a, b) => a + b) / tot.reduce((a, b) => a + b)) + '%'; };
async function fetchBuf(url, i) {
  const res = await fetch(url); if (!res.ok) throw new Error('fetch ' + url);
  const len = +res.headers.get('content-length'); if (len) tot[i] = len;
  if (!res.body || !res.body.getReader) { const b = new Uint8Array(await res.arrayBuffer()); got[i] = tot[i]; prog(); return b; }
  const rd = res.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; got[i] = Math.min(n, tot[i]); prog(); }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } got[i] = tot[i]; prog(); return out;
}
const bufs = {};
const engineBuf = () => bufs.e || (bufs.e = fetchBuf('./vendor/wasm/vision_wasm_internal.wasm', 0));
const modelBuf = (k) => bufs[k] || (bufs[k] = fetchBuf(MODEL[k], k === 'face' ? 1 : 2));
async function make(k, delegate) {
  const o = { baseOptions: { modelAssetBuffer: await modelBuf(k), delegate }, runningMode: 'VIDEO' };
  if (k === 'hand') return vision.HandLandmarker.createFromOptions(files, { ...o, numHands: 1, minHandDetectionConfidence: .5, minHandPresenceConfidence: .5, minTrackingConfidence: .5 });
  return vision.FaceLandmarker.createFromOptions(files, { ...o, numFaces: 1, minFaceDetectionConfidence: .5, minFacePresenceConfidence: .5, minTrackingConfidence: .5 });
}
function ensureModel(k) {
  return lmP[k] || (lmP[k] = (async () => {
    if (!vision) vision = await import('./vendor/vision_bundle.mjs');
    await engineBuf();
    if (!files) files = await vision.FilesetResolver.forVisionTasks(new URL('./vendor/wasm', location.href).href);
    let l; if (IS_IOS) l = await make(k, 'CPU'); else { try { l = await make(k, 'GPU'); } catch (e) { l = await make(k, 'CPU'); } }
    lm[k] = l; $('#st').textContent = 'المرآة جاهزة'; return l;
  })().catch((e) => { lmP[k] = null; throw e; }));
}

// ---------- hair: what falls in front of the ear and the chain ----------
let hair = null, hairP = null, hairOK = false, hairF = null, hairW = 0, hairH = 0;
const cover = {};
const hairCv = document.createElement('canvas'), hctx = hairCv.getContext('2d');
function ensureHair() {
  return hairP || (hairP = (async () => {
    await ensureModel('face');
    const buf = new Uint8Array(await (await fetch('./vendor/hair_segmenter.tflite')).arrayBuffer());
    const mk = (delegate) => vision.ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetBuffer: buf, delegate }, runningMode: 'VIDEO', outputCategoryMask: false, outputConfidenceMasks: true });
    if (IS_IOS) hair = await mk('CPU'); else { try { hair = await mk('GPU'); } catch (e) { hair = await mk('CPU'); } }
  })().catch((e) => { if (DEBUG) console.warn('hair', e); }));
}
function readHair(src, t) {
  if (!hair) return;
  try {
    hair.segmentForVideo(src, t, (r) => {
      const m = r.confidenceMasks[r.confidenceMasks.length - 1], w = m.width, h = m.height, f = m.getAsFloat32Array();
      if (hairCv.width !== w || hairCv.height !== h) { hairCv.width = w; hairCv.height = h; }
      const id = hctx.createImageData(w, h), d = id.data;
      for (let i = 0; i < f.length; i++) d[i * 4 + 3] = Math.max(0, Math.min(1, (f[i] - .4) / .25)) * 255;
      hctx.putImageData(id, 0, 0); hairF = new Float32Array(f); hairW = w; hairH = h; hairOK = true; dirty = true;
    });
  } catch (e) { if (DEBUG) console.warn('hair', e); }
}
// how much hair lies over a point of the picture (0 to 1)
function hairAt(x, y) {
  if (!hairOK || !hairF) return 0;
  const i = Math.round(x / srcW * (hairW - 1)), j = Math.round(y / srcH * (hairH - 1));
  if (i < 0 || j < 0 || i >= hairW || j >= hairH) return 0;
  return hairF[j * hairW + i];
}

// ---------- small maths ----------
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: (a.z || 0) - (b.z || 0) });
const add = (a, b, k = 1) => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: (a.z || 0) + (b.z || 0) * k });
const dot = (a, b) => a.x * b.x + a.y * b.y + (a.z || 0) * (b.z || 0);
const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const len = (a) => Math.hypot(a.x, a.y, a.z || 0);
const norm = (a) => { const l = len(a) || 1; return { x: a.x / l, y: a.y / l, z: (a.z || 0) / l }; };
const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: (a.z || 0) + ((b.z || 0) - (a.z || 0)) * t });
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const DEG = 180 / Math.PI;

// ---------- smoothing (One Euro) ----------
class OneEuro {
  constructor(minCut = 1.6, beta = 0.04) { this.mc = minCut; this.b = beta; this.x = null; this.dx = 0; this.t = 0; }
  f(x, t) {
    if (this.x === null) { this.x = x; this.t = t; return x; }
    const dt = Math.max(1e-3, (t - this.t) / 1000); this.t = t;
    const a = (c) => 1 / (1 + 1 / (2 * Math.PI * c * dt));
    const dx = (x - this.x) / dt; this.dx += a(1) * (dx - this.dx);
    this.x += a(this.mc + this.b * Math.abs(this.dx)) * (x - this.x); return this.x;
  }
}
const filt = {};
const F = (key, v, t, mc, beta) => (filt[key] || (filt[key] = new OneEuro(mc, beta))).f(v, t);
const resetFilt = () => { for (const k in filt) delete filt[k]; for (const k in held) delete held[k]; };

// ---------- stage ----------
const cv = $('#cv'), ctx = cv.getContext('2d');
const video = $('#vid');
let W = 1, H = 1, DPR = 1, srcW = 1280, srcH = 720, sc = 1, ox = 0, oy = 0;
let mode = 'idle', facing = 'user', still = null, dirty = true, hide = false;
const mirror = () => mode === 'live' && facing === 'user';
function layout() {
  DPR = Math.min(2, devicePixelRatio || 1);
  W = innerWidth; H = innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  sc = mode === 'photo' ? Math.min(W / srcW, (H - 150) / srcH) : Math.max(W / srcW, H / srcH);
  ox = (W - srcW * sc) / 2; oy = mode === 'photo' ? Math.max(70, (H - 230 - srcH * sc) / 2 + 60) : (H - srcH * sc) / 2;
  dirty = true;
}
addEventListener('resize', layout);
// source px -> canvas px
const stageM = () => { const k = sc * DPR; return mirror() ? [-k, 0, 0, k, (W - ox) * DPR, oy * DPR] : [k, 0, 0, k, ox * DPR, oy * DPR]; };

// ---------- the light in the room ----------
const env = document.createElement('canvas'); env.width = env.height = 16; const ectx = env.getContext('2d', { willReadFrequently: true });
const light = { L: .5, r: 1, g: 1, b: 1, dx: 0, at: -1e9 };
function readLight(src, t) {
  if (t - light.at < 240) return; light.at = t;
  try {
    ectx.drawImage(src, 0, 0, 16, 16); const d = ectx.getImageData(0, 0, 16, 16).data;
    let r = 0, g = 0, b = 0, lf = 0, rt = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; const l = d[i] + d[i + 1] + d[i + 2]; if (((i / 4) % 16) < 8) lf += l; else rt += l; }
    const n = d.length / 4; r /= n; g /= n; b /= n;
    const L = (0.299 * r + 0.587 * g + 0.114 * b) / 255, m = Math.max(r, g, b) || 1;
    light.L += (L - light.L) * .4; light.r = r / m; light.g = g / m; light.b = b / m;
    light.dx += (((rt - lf) / ((rt + lf) || 1)) * 2.5 - light.dx) * .4;   // > 0: the light comes from the right of the frame
  } catch (e) {}
}
// one working canvas: the sprite re-lit to match the room
const tmp = document.createElement('canvas'), tctx = tmp.getContext('2d');
function lit(img, pw, ph, glint, flip) {
  pw = Math.max(2, Math.min(1800, Math.ceil(pw))); ph = Math.max(2, Math.min(1800, Math.ceil(ph)));
  if (tmp.width < pw || tmp.height < ph) { tmp.width = Math.max(pw, tmp.width); tmp.height = Math.max(ph, tmp.height); }
  const c = tctx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, pw + 2, ph + 2);
  const put = () => { if (flip) { c.save(); c.translate(pw, 0); c.scale(-1, 1); c.drawImage(img, 0, 0, pw, ph); c.restore(); } else c.drawImage(img, 0, 0, pw, ph); };
  put();
  // the room reflected in the metal
  c.globalCompositeOperation = 'soft-light'; c.globalAlpha = .42; c.imageSmoothingEnabled = true; c.drawImage(env, 2, 2, 12, 12, 0, 0, pw, ph);
  // exposure and the colour of the light
  c.globalCompositeOperation = 'source-atop';
  const gain = Math.min(1, Math.max(.58, .5 + light.L * 1.15));
  if (gain < 1) { c.globalAlpha = 1 - gain; c.fillStyle = '#0a0603'; c.fillRect(0, 0, pw, ph); }
  c.globalAlpha = .09; c.fillStyle = `rgb(${Math.round(255 * light.r)},${Math.round(255 * light.g)},${Math.round(255 * light.b)})`; c.fillRect(0, 0, pw, ph);
  // a band of light that travels across the metal as the wearer moves
  const gx = pw * (.5 + .7 * Math.sin(glint)), gw = Math.max(pw, ph) * .22;
  const gr = c.createLinearGradient(gx - gw, 0, gx + gw, ph * .35);
  gr.addColorStop(0, 'rgba(255,250,240,0)'); gr.addColorStop(.5, `rgba(255,250,240,${.16 + .22 * light.L})`); gr.addColorStop(1, 'rgba(255,250,240,0)');
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1; c.fillStyle = gr; c.fillRect(0, 0, pw, ph);
  c.globalCompositeOperation = 'destination-in'; put();
  c.globalCompositeOperation = 'source-over';
  return { c: tmp, pw, ph };
}

// ---------- drawing ----------
let oval = null;    // face outline in source px (the chin and cheek sit in front of what is behind them)
function clipOutFace(c) {
  if (!oval) return;
  c.beginPath(); c.rect(-srcW, -srcH, srcW * 3, srcH * 3);
  oval.forEach((p, j) => (j ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.closePath(); c.clip('evenodd');
}
function star(c, x, y, r, a) {
  if (a < .03) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.25, `rgba(255,250,235,${a * .35})`); g.addColorStop(1, 'rgba(255,250,235,0)');
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  c.strokeStyle = `rgba(255,255,255,${a * .9})`; c.lineWidth = Math.max(.35, r * .07);
  c.beginPath(); c.moveTo(x - r * 1.5, y); c.lineTo(x + r * 1.5, y); c.moveTo(x, y - r * 1.5); c.lineTo(x, y + r * 1.5); c.stroke();
}
// o: { img, sh, x, y, w, h, rot, ax, ay, flip, alpha, glint, clipFace, clip, soft, sp, mm, phase }
function drawSprite(c, k, o, flipX) {
  if (!o.img) return;
  const L = lit(o.img, o.w * k, o.h * k, o.glint, o.flip);
  c.save();
  if (o.clipFace) clipOutFace(c);
  c.translate(o.x, o.y); c.rotate(o.rot);
  const x0 = -(o.flip ? 1 - o.ax : o.ax) * o.w, y0 = -o.ay * o.h;
  if (o.clip) { c.beginPath(); c.rect(x0 - 4, y0 - 4, o.w + 8, o.h + 8); for (const r of o.clip) c.rect(x0 + r[0] * o.w, y0 + r[1] * o.h, r[2] * o.w, r[3] * o.h); c.clip('evenodd'); }
  if (o.sh) {
    c.globalAlpha = (o.alpha ?? 1) * (.42 + .3 * light.L);
    if (o.flip) { c.save(); c.scale(-1, 1); c.drawImage(o.sh, -(x0 + o.w), y0, o.w, o.h); c.restore(); } else c.drawImage(o.sh, x0, y0, o.w, o.h);
  } else if (o.soft) {
    c.shadowColor = 'rgba(24,12,4,.42)'; c.shadowBlur = o.soft * k;
    c.shadowOffsetX = -light.dx * o.soft * k * .5 * (flipX ? -1 : 1); c.shadowOffsetY = o.soft * k * .45;
  }
  c.globalAlpha = o.alpha ?? 1;
  c.drawImage(L.c, 0, 0, L.pw, L.ph, x0, y0, o.w, o.h);
  c.shadowColor = 'transparent';
  if (o.sp && o.mm) {
    c.globalCompositeOperation = 'lighter';
    o.sp.forEach((s, i) => {
      const tw = Math.sin(o.phase * (5 + i * 1.7) + i * 2.1 + now / (1500 + i * 370));
      const a = Math.pow(Math.max(0, tw), 10) * (.5 + .5 * light.L) * (o.alpha ?? 1);
      star(c, x0 + (o.flip ? 1 - s[0] : s[0]) * o.w, y0 + s[1] * o.h, o.mm * (1.5 + (i % 3) * .5), a);
    });
  }
  c.restore();
}
// a necklace cut from one photo ends where the photo ends: let both ends fade so they read as going round the neck
const faded = {};
function endsFaded(im, key) {
  let c = faded[key];
  if (!c) {
    c = faded[key] = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const g = x.createLinearGradient(0, 0, c.width, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.17, '#000'); g.addColorStop(.83, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  }
  return c;
}
// nearest rendered view, with a little hysteresis so it does not flicker between two
const held = {};
function pickView(views, a, key) {
  let best = views[0], bd = 1e9;
  for (const v of views) { const d = Math.abs(v.a - a); if (d < bd) { bd = d; best = v; } }
  const h = held[key];
  if (h && h !== best && views.includes(h) && Math.abs(h.a - a) < bd + 2.5) best = h;
  held[key] = best; return best;
}

// ---------- pendulum (drops swing with the head) ----------
const swing = {};
function pend(key, x, dt) {
  const s = swing[key] || (swing[key] = { a: 0, v: 0, px: null, vx: 0 });
  if (s.px === null) { s.px = x; return 0; }
  const vx = (x - s.px) / dt; s.px = x; const acc = (vx - s.vx) / dt; s.vx = vx;
  s.v += (-40 * s.a - 5.2 * s.v - acc * .0016) * dt; s.a += s.v * dt; s.a = Math.max(-.55, Math.min(.55, s.a)); return s.a;
}

// ---------- measuring the real finger and wrist in the picture ----------
const PN = 96, probe = document.createElement('canvas'); probe.width = PN; probe.height = 6; const pctx = probe.getContext('2d', { willReadFrequently: true });
function measureLimb(src, c0, v, u, expW) {
  // read a thin strip across the limb and find, on each side, the sharpest step away from the skin colour
  const N = PN, span = expW * 2.4, thick = expW * .3;
  try {
    pctx.setTransform(v.x * N / span, u.x * 6 / thick, v.y * N / span, u.y * 6 / thick, N / 2 - (c0.x * v.x + c0.y * v.y) * N / span, 3 - (c0.x * u.x + c0.y * u.y) * 6 / thick);
    pctx.drawImage(src, 0, 0, srcW, srcH);
    const d = pctx.getImageData(0, 0, N, 6).data, col = [];
    for (let i = 0; i < N; i++) { let r = 0, g = 0, b = 0; for (let j = 0; j < 6; j++) { const o = (j * N + i) * 4; r += d[o]; g += d[o + 1]; b += d[o + 2]; } col.push([r / 6, g / 6, b / 6]); }
    const mid = [0, 0, 0]; let n = 0;
    for (let i = Math.round(N * .4); i < Math.round(N * .6); i++) { mid[0] += col[i][0]; mid[1] += col[i][1]; mid[2] += col[i][2]; n++; }
    mid[0] /= n; mid[1] /= n; mid[2] /= n;
    const dist = col.map((p) => Math.hypot((p[0] - mid[0]) * .9, (p[1] - mid[1]) * 1.2, (p[2] - mid[2]) * .9));
    const perPx = N / span, lo = Math.round(expW * .3 * perPx), hi = Math.min(N / 2 - 3, Math.round(expW * .78 * perPx));
    const side = (dir) => {
      let best = 0, at = -1;
      for (let k = lo; k <= hi; k++) { const i = N / 2 + dir * k, g = dist[i + dir * 2] - dist[i - dir]; if (g > best) { best = g; at = i; } }
      if (best < 16) return null;
      // sub-sample: weight the three steps around the peak
      const g0 = Math.max(0, dist[at + dir] - dist[at - dir * 2]), g1 = best, g2 = Math.max(0, dist[at + dir * 3] - dist[at]);
      return at + dir * (.5 + (g2 - g0) / ((g0 + g1 + g2) || 1));
    };
    const l = side(-1), r = side(1);
    if (DEBUG) dbg.probe = { l, r, exp: Math.round(expW) };
    if (l === null || r === null) return null;
    const w = (r - l) / perPx, off = ((r + l) / 2 - N / 2) / perPx;
    if (w < expW * .66 || w > expW * 1.45 || Math.abs(off) > expW * .3) return null;
    return { w, off };
  } catch (e) { return null; }
}

// ---------- placement ----------
const list = [];   // draw list for this frame: (c, k, flipX) => void
let now = 0;
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const dbg = {};
function solveFace(f, t, dt) {
  const p = (i) => ({ x: f[i].x * srcW, y: f[i].y * srcH, z: f[i].z * srcW });
  const A = p(234), B = p(454), chin = p(152), top = p(10), nose = p(1);
  // head axes in the picture: X across the face, Y down the face, Fw out of the face
  const X = norm(sub(B, A)); const yr = sub(chin, top); const Y = norm(add(yr, X, -dot(yr, X)));
  let Fw = cross(Y, X); if (dot(sub(nose, mix(A, B, .5)), Fw) < 0) Fw = { x: -Fw.x, y: -Fw.y, z: -Fw.z };
  const yaw = F('yaw', Math.atan2(Fw.x, -Fw.z) * DEG, t, 1.2, .02);   // > 0: the face turns toward the right of the frame
  const roll = Math.atan2(X.y, X.x);
  const mm = F('fmm', len(sub(B, A)) / 136, t, 1, .01);                // px per mm
  oval = OVAL.map(p);
  const glint = (nose.x / srcW) * 6 + (nose.y / srcH) * 3 + yaw * .05;
  dbg.yaw = yaw; dbg.mm = mm;
  const ear = chosen.ear, neck = chosen.neck;
  const put = (fn) => { fn.face = true; list.push(fn); };

  if (neck) {
    const tn = tune.neck || {}; const k = tn.k || 1;
    const M = mix(A, B, .5);
    // the neck follows the shoulders more than the tilt of the head
    const dn = norm({ x: Y.x * .4, y: Y.y * .4 + .6, z: 0 }); const rt = { x: dn.y, y: -dn.x };
    const cx = F('ncx', M.x, t, 1.1, .02), cy = F('ncy', M.y, t, 1.1, .02);
    const at = (dy, dx = 0) => ({ x: cx + dn.x * dy * mm + rt.x * dx * mm, y: cy + dn.y * dy * mm + rt.y * dx * mm });
    const L = neck.len || neck.mm || 420;
    const hw = 55 * k, ys = 150 + (tn.dy || 0) * 100, yb = 182 + (L - 400) * .5 + (tn.dy || 0) * 100;
    if (neck.chain) {
      const chain = pic(neck.chain.src), pen = pic(neck.pendant.src), pv = neck.pendant;
      const gap = neck.mode === 'inline' ? pv.mm * .4 : 0;
      const sw = pend('neck', cx / mm, dt) * .5;
      const bot = at(yb), v = neck.mode === 'inline' ? .06 : .2;
      const half = (s) => {           // cubic from the pendant up to the side of the neck
        const p0 = at(yb, s * gap), p3 = at(ys, s * hw);
        const p1 = at(yb - (yb - ys) * v, s * (gap + hw * .5)), p2 = at(ys + (yb - ys) * .5, s * hw * .86);
        const pts = []; for (let i = 0; i <= 28; i++) { const u = i / 28, w = 1 - u; pts.push({ x: w * w * w * p0.x + 3 * w * w * u * p1.x + 3 * w * u * u * p2.x + u * u * u * p3.x, y: w * w * w * p0.y + 3 * w * w * u * p1.y + 3 * w * u * u * p2.y + u * u * u * p3.y }); }
        return pts;
      };
      const halves = [half(-1), half(1)];
      put((c, kk, flipX) => {
        if (!chain) return;
        c.save(); clipOutFace(c);
        const tw = neck.chain.mm * mm, th = neck.chain.h * mm;
        // one soft shadow under the whole chain
        c.save(); c.lineCap = 'round'; c.lineWidth = th * .55; c.strokeStyle = `rgba(30,14,4,${.2 + .14 * light.L})`;
        for (const pts of halves) { c.beginPath(); pts.forEach((q2, i) => { const a = sstep(0, .2, 1 - i / 28); if (a > .05) (i ? c.lineTo(q2.x - light.dx * th * .3, q2.y + th * .5) : c.moveTo(q2.x - light.dx * th * .3, q2.y + th * .5)); }); c.stroke(); }
        c.restore();
        const Lt = lit(chain, tw * kk * 2, th * kk * 2, glint, false);
        // keep a private copy: the working canvas is reused by the pendant
        const tile = lit.tile || (lit.tile = document.createElement('canvas')); tile.width = Lt.pw; tile.height = Lt.ph; tile.getContext('2d').drawImage(Lt.c, 0, 0, Lt.pw, Lt.ph, 0, 0, Lt.pw, Lt.ph);
        for (const pts of halves) {
          let acc = 0, next = tw * .5;
          for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1], b = pts[i], seg = Math.hypot(b.x - a.x, b.y - a.y);
            while (next <= acc + seg) {
              const u = (next - acc) / seg, x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u;
              const fade = sstep(0, .18, 1 - (i - 1 + u) / 28);
              c.save(); c.translate(x, y); c.rotate(Math.atan2(b.y - a.y, b.x - a.x)); c.globalAlpha = fade;
              c.drawImage(tile, -tw / 2 - .3, -th / 2, tw + .6, th); c.restore();
              next += tw * .985;
            }
            acc += seg;
          }
        }
        c.restore();
        if (pen) {
          const w = pv.mm * mm, h = w * pv.r;
          drawSprite(c, kk, { img: pen, x: bot.x, y: bot.y, w, h, rot: neck.mode === 'inline' ? Math.atan2(dn.x, dn.y) * -1 : sw, ax: pv.ax, ay: pv.ay, glint: glint + .8, clipFace: true, soft: 1.6 * mm, sp: pv.sp, mm, phase: glint }, flipX);
        }
      });
    } else {
      const raw = pic(neck.img[0]), im = raw && endsFaded(raw, neck.img[0]);
      const w = hw * 2 * 1.14 * mm, topP = at(ys - 8);
      put((c, kk, flipX) => { if (im) drawSprite(c, kk, { img: im, x: topP.x, y: topP.y, w, h: w * im.height / im.width, rot: Math.atan2(-dn.x, dn.y), ax: .5, ay: .04, glint, clipFace: true, soft: 2 * mm }, flipX); });
    }
  }

  if (ear) {
    const tn = tune.ear || {}; const k = tn.k || 1;
    let hidden = 0;
    for (const side of [-1, 1]) {
      const E = side < 0 ? A : B, key = side < 0 ? 'e0' : 'e1';
      const ang = side < 0 ? yaw : -yaw;                 // how far this ear is turned toward the camera
      const vis = sstep(-24, -9, ang); if (vis <= .02) continue;   // the far earring hides behind the cheek as the head turns
      // the piercing: below the ear landmark, a little behind the edge of the face
      const lobe = add(add(add(E, Y, (27 + (tn.dy || 0) * 100) * mm), X, side * 3 * mm), Fw, -13 * mm);
      const x = F(key + 'x', lobe.x, t), y = F(key + 'y', lobe.y, t);
      const hang = ear.mode !== 'stud';
      const a = hang ? pend(key, x / mm, dt) : 0;
      // is the lobe itself under hair? then hair passes in front of the earring, otherwise the earring is in front
      const up = add(lobe, Y, -7 * mm), hv = (hairAt(lobe.x, lobe.y) + hairAt(up.x, up.y)) / 2;
      cover[key] = (cover[key] ?? hv) * .7 + hv * .3;
      const under = cover[key] > .5; if (under) hidden++;
      const place = (fn) => { if (under) put(fn); else list.push(fn); };
      const g = glint + (side > 0 ? 1.3 : 0);
      if (ear.views) {
        const v = pickView(ear.views, ang, key);
        place((c, kk, flipX) => drawSprite(c, kk, { img: pic(v.src), x, y, w: v.mm * mm * k, h: v.mm * mm * k * v.r, rot: hang ? a : roll, ax: v.ax, ay: v.ay, flip: side > 0, alpha: vis, glint: g, clipFace: ang < -6, soft: 1.8 * mm, sp: v.sp, mm, phase: g }, flipX));
      } else {
        const im = pic(side < 0 ? ear.img[0] : (ear.img[1] || ear.img[0])); if (!im) continue;
        const w = ear.mm * mm * k, h = w * im.naturalHeight / im.naturalWidth;
        // a wide photo of a hoop or drop lying flat: turn it to hang from the lobe
        const wide = hang && im.naturalWidth / im.naturalHeight > 1.25;
        place((c, kk, flipX) => drawSprite(c, kk, { img: im, x, y, w, h, rot: (hang ? a : roll) + (wide ? Math.PI / 2 : 0), ax: wide ? .03 : .5, ay: wide ? .5 : (hang ? .04 : .5), alpha: vis, glint: g, clipFace: ang < -6, soft: 1.8 * mm }, flipX));
      }
    }
    earsHidden = hidden >= 2 || (hidden === 1 && Math.abs(yaw) > 12);
  }
}

function solveHand(hd, label, t) {
  const p = (i) => ({ x: hd[i].x * srcW, y: hd[i].y * srcH, z: hd[i].z * srcW });
  const w0 = p(0), m5 = p(5), m9 = p(9), m13 = p(13), m14 = p(14), m17 = p(17);
  const mm = F('hmm', Math.max(len(sub(m5, m17)) / 60, len(sub(w0, m9)) / 92), t, 1, .01);
  // the normal that points out of the back of the hand (checked on photos: the tracker's label is the real hand when it is fed the unmirrored frame)
  let n = norm(cross(sub(m5, w0), sub(m17, w0))); if (label === 'Right') n = { x: -n.x, y: -n.y, z: -n.z };
  const glint = (m9.x / srcW) * 7 + (m9.y / srcH) * 3;
  const src = mode === 'photo' ? still : video;
  const ring = chosen.finger, br = chosen.wrist;
  const onLimb = (slot, piece, c0, u3, expMm, photoDraw) => {
    const ul = Math.hypot(u3.x, u3.y) || 1, u = { x: u3.x / ul, y: u3.y / ul }, v = { x: -u.y, y: u.x };
    const th = Math.atan2(u.y, u.x);
    let a = Math.atan2(n.x * v.x + n.y * v.y, -n.z) * DEG;        // roll of the limb: 0 = back of the hand to the camera
    a = F(slot + 'a', a, t, 1, .015);
    const tn = tune[slot] || {}; const k = tn.k || 1;
    let vw = null, expW = expMm * mm;
    if (piece.views) { vw = pickView(piece.views, Math.abs(a) > 100 ? 180 : Math.max(-60, Math.min(60, a)), slot); expW = vw.limb * mm * (expMm / (slot === 'finger' ? 17.2 : 55)); }
    const fit = measureLimb(src, c0, v, u, expW);
    const fw = F(slot + 'w', fit ? fit.w : expW, t, .8, .01), off = F(slot + 'o', fit ? fit.off : 0, t, .8, .01);
    const x = F(slot + 'x', c0.x + v.x * off, t), y = F(slot + 'y', c0.y + v.y * off, t), rot = F(slot + 'r', unwrap(slot, th), t, 1.4, .03);
    dbg[slot] = { a: Math.round(a), fit: !!fit, fw: Math.round(fw), label };
    if (vw) {
      const s = fw / vw.limb * k;          // px per mm of this piece, fitted to the real limb
      list.push((c, kk, flipX) => drawSprite(c, kk, { img: pic(vw.src), sh: pic(vw.sh), x, y, w: vw.mm * s, h: vw.mm * s * vw.r, rot, ax: vw.ax, ay: vw.ay, glint, sp: vw.sp, mm: s, phase: glint + a * .06 }, flipX));
    } else photoDraw(x, y, rot, fw, k);
  };
  if (ring) {
    const tn = tune.finger || {};
    onLimb('finger', ring, mix(m13, m14, .58 + (tn.dy || 0)), sub(m14, m13), 17.2, (x, y, rot, fw, k) => {
      const im = pic(ring.img[0]); if (!im) return;
      const w = fw * 1.3 * k, h = w * im.naturalHeight / im.naturalWidth * .62;
      // hide the back of the band where the finger passes through it
      list.push((c, kk, flipX) => drawSprite(c, kk, { img: im, x, y, w, h, rot: rot + Math.PI / 2, ax: .5, ay: .66, glint, clip: [[.2, .34, .6, .36]], soft: 1.2 * mm }, flipX));
    });
  }
  if (br) {
    const tn = tune.wrist || {};
    const d = norm({ x: m9.x - w0.x, y: m9.y - w0.y, z: 0 });
    onLimb('wrist', br, add(w0, d, (-30 + (tn.dy || 0) * 100) * mm), d, 55, (x, y, rot, fw, k) => {
      const im = pic(br.img[0]); if (!im) return;
      const w = fw * 1.18 * k, h = w * im.naturalHeight / im.naturalWidth * .55;
      list.push((c, kk, flipX) => drawSprite(c, kk, { img: im, x, y, w, h, rot: rot + Math.PI / 2, ax: .5, ay: .5, glint, clip: [[.1, 0, .8, .5]], soft: 2 * mm }, flipX));
    });
  }
}
const lastAng = {};
function unwrap(key, a) { const p = lastAng[key]; if (p !== undefined) { while (a - p > Math.PI) a -= 2 * Math.PI; while (a - p < -Math.PI) a += 2 * Math.PI; } lastAng[key] = a; return a; }

// ---------- paint ----------
const layer = document.createElement('canvas'), lctx = layer.getContext('2d');
function paint(c, M, k, bare) {
  const src = mode === 'photo' ? still : video;
  c.setTransform(M[0], M[1], M[2], M[3], M[4], M[5]);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(src, 0, 0, srcW, srcH);
  if (!bare) {
    const run = (x, d) => { try { d(x, k, M[0] < 0); } catch (e) { if (DEBUG) console.warn(e); } };
    const facial = list.filter((d) => d.face);
    if (facial.length && hairOK) {
      // face pieces go on their own layer so that hair can pass in front of them
      const W2 = c.canvas.width, H2 = c.canvas.height;
      if (layer.width !== W2 || layer.height !== H2) { layer.width = W2; layer.height = H2; }
      lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, W2, H2);
      lctx.setTransform(M[0], M[1], M[2], M[3], M[4], M[5]); lctx.imageSmoothingQuality = 'high';
      for (const d of facial) run(lctx, d);
      lctx.globalCompositeOperation = 'destination-out'; lctx.drawImage(hairCv, 0, 0, srcW, srcH); lctx.globalCompositeOperation = 'source-over';
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(layer, 0, 0); c.setTransform(M[0], M[1], M[2], M[3], M[4], M[5]);
    } else for (const d of facial) run(c, d);
    for (const d of list) if (!d.face) run(c, d);
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
}

// ---------- main loop ----------
const det = document.createElement('canvas'), dctx = det.getContext('2d');
function detSrc(src, max) {
  const s = Math.min(1, max / Math.max(srcW, srcH)); const w = Math.round(srcW * s), h = Math.round(srcH * s);
  if (det.width !== w || det.height !== h) { det.width = w; det.height = h; }
  dctx.drawImage(src, 0, 0, w, h); return det;
}
let last = 0, frame = 0, lastFace = null, lastHand = null, handLabel = 'Right', seenAt = 0;
const needs = () => new Set(Object.keys(chosen).map((k) => NEEDS[k]));
function readHand(r) { lastHand = r.landmarks && r.landmarks[0] || null; const h = r.handedness || r.handednesses; if (lastHand && h && h[0] && h[0][0]) handLabel = h[0][0].categoryName; }
function tick(ts) {
  const t = ts || performance.now(); const dt = Math.min(.05, Math.max(.008, (t - last) / 1000)); last = t; frame++; now = t;
  const src = mode === 'photo' ? still : video;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#021214'; ctx.fillRect(0, 0, cv.width, cv.height);
  if (src && (mode === 'photo' || video.readyState >= 2)) {
    if (mode === 'live' && video.videoWidth && (video.videoWidth !== srcW || video.videoHeight !== srcH)) { srcW = video.videoWidth; srcH = video.videoHeight; layout(); }
    readLight(src, t);
    const n = needs(); const both = n.has('face') && n.has('hand');
    try {
      if (mode === 'live') {
        const d = (n.has('face') && lm.face) || (n.has('hand') && lm.hand) ? detSrc(video, 640) : null;
        if (d && n.has('face') && lm.face && (!both || frame % 2 === 0)) { const r = lm.face.detectForVideo(d, t); lastFace = r.faceLandmarks && r.faceLandmarks[0] || null; if (lastFace) seenAt = t; }
        if (d && n.has('hand') && lm.hand && (!both || frame % 2 === 1)) { readHand(lm.hand.detectForVideo(d, t)); if (lastHand) seenAt = t; }
        if (d && n.has('face') && hair && lastFace && frame % 4 === 1) readHair(d, t);
      }
    } catch (e) { if (DEBUG) console.warn(e); }
    list.length = 0; oval = null;
    if (lastFace && n.has('face')) solveFace(lastFace, t, dt);
    if (lastHand && n.has('hand')) solveHand(lastHand, handLabel, t);
    paint(ctx, stageM(), sc * DPR, hide);
    if (mode === 'live' && t - seenAt > 1400) { lastFace = lastHand = null; resetFilt(); }
    hintFor(t);
    if (DEBUG) { ctx.fillStyle = '#fff'; ctx.font = '22px monospace'; ctx.fillText(JSON.stringify(dbg), 20, cv.height / 2); }
  }
  if (mode === 'live' && 'requestVideoFrameCallback' in video) video.requestVideoFrameCallback(() => tick(performance.now()));
  else requestAnimationFrame(tick);
}
let hintAt = 0, tipAt = 0, earsHidden = false;
function hintFor(t = performance.now()) {
  if (t - hintAt < 500) return; hintAt = t;
  const n = needs(); let h = '';
  if (!n.size) h = 'اختاري قطعة من الأسفل';
  else if (n.has('hand') && !lm.hand || n.has('face') && !lm.face) h = 'لحظة ونجهز المرآة';
  else if (n.has('face') && !lastFace) h = chosen.ear ? 'قربي وجهك وأظهري الأذن' : 'أظهري الوجه والرقبة';
  else if (n.has('hand') && !lastHand) h = 'أظهري ظهر يدك والأصابع متباعدة';
  else if (chosen.ear && earsHidden) h = 'ارفعي شعرك عن أذنك ليظهر الحلق';
  else if (!tipAt) tipAt = t;
  if (!h && tipAt && t - tipAt < 5200) h = 'اضغطي مطولا على الصورة لتري الفرق';
  $('#hint').textContent = h;
}

// ---------- camera ----------
function fail(e) { $('#err-t').textContent = (e && e.name === 'NotAllowedError') ? 'اسمحي للكاميرا من إعدادات المتصفح ثم أعيدي المحاولة أو جربي على صورة' : 'تعذر التشغيل هنا جربي على صورة من جهازك'; $('#err').classList.add('on'); setTimeout(() => $('#err').classList.remove('on'), 5000); if (DEBUG) console.error(e); }
async function getStream() {
  const hd = { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 } };
  try { return await navigator.mediaDevices.getUserMedia({ audio: false, video: hd }); }
  catch (e) { if (e && e.name === 'NotAllowedError') throw e; return navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing } }); }
}
async function startCamera() {
  if (video.srcObject) video.srcObject.getTracks().forEach((t) => t.stop());
  video.srcObject = await getStream(); video.muted = true; video.play().catch(() => {});
  mode = 'live'; still = null; hairOK = false; lastFace = lastHand = null; resetFilt(); layout();
  document.body.dataset.mode = 'live';
}
let started = false;
async function begin(photo) {
  if (!started) { started = true; tick(); }
  $('#gate').style.display = 'none';
  const n = needs(); (n.size ? [...n] : ['face']).forEach((k) => ensureModel(k).catch(fail));
  if (n.has('face')) ensureHair();
  if (photo) { $('#file').click(); return; }
  try { video.muted = true; video.play().catch(() => {}); await startCamera(); } catch (e) { fail(e); }
}
$('#b-start').addEventListener('click', () => begin(false));
$('#b-start-photo').addEventListener('click', () => begin(true));
$('#b-flip').addEventListener('click', () => { facing = facing === 'user' ? 'environment' : 'user'; startCamera().catch(fail); });
$('#b-photo').addEventListener('click', () => $('#file').click());
$('#file').addEventListener('change', async (e) => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  const im = new Image(); im.src = URL.createObjectURL(f); await im.decode();
  if (video.srcObject) video.srcObject.getTracks().forEach((t) => t.stop()); video.srcObject = null;
  still = im; hairOK = false; srcW = im.naturalWidth; srcH = im.naturalHeight; mode = 'photo'; document.body.dataset.mode = 'photo'; layout(); resetFilt();
  if (!started) { started = true; tick(); }
  await detectStill();
});
async function detectStill() {
  const n = needs(); lastFace = lastHand = null; resetFilt();
  for (const k of (n.size ? n : new Set(['face']))) {
    try {
      const l = await ensureModel(k); const d = detSrc(still, 1280);
      // a still is read three times so the tracker settles on it
      for (let i = 0; i < 3; i++) {
        const r = l.detectForVideo(d, performance.now() + i * 40);
        if (k === 'face') lastFace = r.faceLandmarks && r.faceLandmarks[0] || null; else readHand(r);
      }
    } catch (e) { fail(e); }
  }
  if (lastFace && (chosen.ear || chosen.neck)) { await ensureHair(); readHair(detSrc(still, 1024), performance.now() + 400); }
  seenAt = performance.now() + 1e9;
}

// ---------- hold to compare ----------
const holdOn = () => { if (Object.keys(chosen).length) { hide = true; document.body.classList.add('bare'); } };
const holdOff = () => { hide = false; document.body.classList.remove('bare'); };
cv.addEventListener('pointerdown', holdOn); addEventListener('pointerup', holdOff); addEventListener('pointercancel', holdOff);
cv.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------- fine tune ----------
$('#tune').addEventListener('click', (e) => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  for (const s of Object.keys(chosen)) {
    const o = tune[s] || (tune[s] = { dy: 0, k: 1 });
    if (b.dataset.t === 'up') o.dy -= .03; if (b.dataset.t === 'down') o.dy += .03;
    if (b.dataset.t === 'big') o.k = Math.min(1.6, o.k * 1.06); if (b.dataset.t === 'small') o.k = Math.max(.6, o.k / 1.06);
    if (b.dataset.t === 'reset') delete tune[s];
  }
  saveTune(); dirty = true;
});

// ---------- the photo: the same scene painted again at full resolution ----------
let lastBlob = null;
function capture(o = {}) {
  const live = mode === 'live';
  const s = live ? Math.min(2, 3840 / Math.max(srcW, srcH)) : Math.min(1, 4096 / Math.max(srcW, srcH));
  const c = document.createElement('canvas'); c.width = Math.round(srcW * s); c.height = Math.round(srcH * s);
  const x = c.getContext('2d');
  paint(x, mirror() ? [-s, 0, 0, s, c.width, 0] : [s, 0, 0, s, 0, 0], s, !!o.bare);
  if (o.plain) return new Promise((ok) => c.toBlob((b) => ok({ b, w: c.width, h: c.height }), 'image/jpeg', .94));
  // a quiet signature: the pieces and the mirror
  const names = Object.values(chosen).map((p) => p.name).join(' · ');
  const u = Math.max(c.width, c.height) / 100;
  const g = x.createLinearGradient(0, c.height - u * 9, 0, c.height); g.addColorStop(0, 'rgba(2,18,20,0)'); g.addColorStop(1, 'rgba(2,18,20,.62)');
  x.fillStyle = g; x.fillRect(0, c.height - u * 9, c.width, u * 9);
  x.direction = 'rtl'; x.textBaseline = 'alphabetic';
  x.fillStyle = '#f2ecdd'; x.font = `600 ${u * 2.1}px "Noto Naskh Arabic", serif`; x.textAlign = 'right'; x.fillText(names, c.width - u * 2.4, c.height - u * 2.4);
  x.fillStyle = '#e6d09c'; x.font = `500 ${u * 1.5}px "IBM Plex Sans Arabic", sans-serif`; x.textAlign = 'left'; x.fillText('مِرآة كُن', u * 2.4, c.height - u * 2.4);
  return new Promise((ok) => c.toBlob((b) => ok({ b, w: c.width, h: c.height }), 'image/jpeg', .94));
}
$('#b-shot').addEventListener('click', async () => {
  document.body.classList.add('flash'); setTimeout(() => document.body.classList.remove('flash'), 260);
  const r = await capture(); lastBlob = r.b;
  $('#shot-img').src = URL.createObjectURL(r.b);
  const res = $('#shot-res'); if (res) res.textContent = `${r.w} × ${r.h}`;
  $('#sheet').classList.add('on');
});
$('#b-close').addEventListener('click', () => $('#sheet').classList.remove('on'));
const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(lastBlob); a.download = 'mirah.jpg'; a.click(); };
$('#b-share').addEventListener('click', async () => {
  if (!lastBlob) return;
  const file = new File([lastBlob], 'mirah.jpg', { type: 'image/jpeg' });
  const names = Object.values(chosen).map((x) => x.name).join(' و ');
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text: names ? `جربت ${names}` : '' }); } catch (e) {} }
  else download();
});
const bs = $('#b-save'); if (bs) bs.addEventListener('click', () => lastBlob && download());

// ---------- boot ----------
(async () => {
  const mine = await customPieces();
  const sid = q.get('s'); const shared = sid ? await sharedPiece(sid) : null;
  PIECES = [...(shared ? [shared] : []), ...mine, ...PIECES];
  for (const p of PIECES) pic(p.thumb);
  const want = shared ? shared.id : (q.get('custom') || q.get('p'));
  renderCats(); renderRail();
  const first = PIECES.find((p) => p.id === want) || PIECES.find((p) => p.type === (q.get('type') || 'earrings'));
  if (first) toggle(first);
  if (shared) { const b = $('#gate-brand'); if (b && shared.brand) b.textContent = shared.brand; const h = $('#gate-h'); if (h) h.textContent = `جربي ${shared.name} قبل أن تصل`; }
  layout();
  // download the engine in the background while she reads the first screen (no CPU work yet)
  engineBuf().catch(() => {}); modelBuf(first && NEEDS[SLOT[first.type]] || 'face').catch(() => {});
  window.__mirah = { chosen, list, dbg, light, hairCv, get hairOK() { return hairOK; }, get face() { return lastFace; }, get hand() { return lastHand; }, ensureModel, detectStill, capture, toggle: (id) => toggle(PIECES.find((p) => p.id === id)) };
})();

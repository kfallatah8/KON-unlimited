// مِرآة كُن engine v5 — any flat photo of a piece becomes a live try-on.
// 2D-first: a clean cut-out + real size in mm + body landmarks (MediaPipe, on device) + light matching,
// moving glint, contact shadow, pendulum swing, face and finger occlusion. No upload, no server.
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
const imgs = {};              // src -> HTMLImageElement
const loadImg = (src) => imgs[src] || (imgs[src] = new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src; }));
const tune = JSON.parse(localStorage.getItem('mirah.tune') || '{}');   // per-slot fine tuning {dy, k}
const saveTune = () => localStorage.setItem('mirah.tune', JSON.stringify(tune));

async function customPieces() {
  try {
    const db = await new Promise((ok, no) => { const r = indexedDB.open('mirah', 1); r.onupgradeneeded = () => r.result.createObjectStore('pieces', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = no; });
    const all = await new Promise((ok) => { const r = db.transaction('pieces').objectStore('pieces').getAll(); r.onsuccess = () => ok(r.result || []); r.onerror = () => ok([]); });
    return all.map((p) => ({ ...p, custom: true }));
  } catch (e) { return []; }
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
    chosen[s] = p; p.img.forEach(loadImg);
    // a set is one face or one hand at a time: keep the tracker light on phones
    for (const k of Object.keys(chosen)) if (NEEDS[k] !== NEEDS[s] && cat !== 'all') delete chosen[k];
    ensureModel(NEEDS[s]).catch(fail);
  }
  const names = Object.values(chosen).map((x) => x.name);
  $('#now').textContent = names.length ? names.join(' · ') : 'اختاري قطعة';
  $('#tune').hidden = !names.length;
  renderRail(); hintFor();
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
const filt = {}; const F = (key, v, t) => (filt[key] || (filt[key] = new OneEuro())).f(v, t);
const resetFilt = () => { for (const k in filt) delete filt[k]; };

// ---------- stage ----------
const cv = $('#cv'), ctx = cv.getContext('2d');
const video = $('#vid');
let W = 1, H = 1, DPR = 1, srcW = 1280, srcH = 720, sc = 1, ox = 0, oy = 0;
let mode = 'idle', facing = 'user', still = null;   // still = HTMLImageElement in photo mode
const mirror = () => mode === 'live' && facing === 'user';
function layout() {
  DPR = Math.min(2, devicePixelRatio || 1);
  W = innerWidth; H = innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  sc = mode === 'photo' ? Math.min(W / srcW, (H - 150) / srcH) : Math.max(W / srcW, H / srcH);
  ox = (W - srcW * sc) / 2; oy = mode === 'photo' ? Math.max(70, (H - 230 - srcH * sc) / 2 + 60) : (H - srcH * sc) / 2;
}
addEventListener('resize', layout);
// normalized landmark -> stage px
const P = (p) => { let x = ox + p.x * srcW * sc; const y = oy + p.y * srcH * sc; if (mirror()) x = W - x; return { x, y, z: (p.z || 0) * srcW * sc }; };
const d2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const d3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });

// ---------- light reading ----------
const probe = document.createElement('canvas'); probe.width = probe.height = 16; const pctx = probe.getContext('2d', { willReadFrequently: true });
const light = { L: .5, r: 1, g: 1, b: 1, at: 0 };
function readLight(src, t) {
  if (t - light.at < 300) return; light.at = t;
  try {
    pctx.drawImage(src, 0, 0, 16, 16); const d = pctx.getImageData(0, 0, 16, 16).data;
    let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4; r /= n; g /= n; b /= n;
    const L = (0.299 * r + 0.587 * g + 0.114 * b) / 255, m = (r + g + b) / 3 || 1;
    light.L += (L - light.L) * .5; light.r = r / m; light.g = g / m; light.b = b / m;
  } catch (e) {}
}
// one offscreen canvas per drawn piece, lit to match the room
const tmp = document.createElement('canvas'), tctx = tmp.getContext('2d');
function litPiece(img, w, h, glint) {
  const pw = Math.max(2, Math.ceil(w * DPR)), ph = Math.max(2, Math.ceil(h * DPR));
  if (tmp.width < pw || tmp.height < ph) { tmp.width = Math.max(pw, tmp.width); tmp.height = Math.max(ph, tmp.height); }
  tctx.globalCompositeOperation = 'source-over'; tctx.clearRect(0, 0, tmp.width, tmp.height);
  tctx.drawImage(img, 0, 0, pw, ph);
  tctx.globalCompositeOperation = 'source-atop';
  const gain = Math.min(1.2, Math.max(.55, .45 + light.L * 1.1));
  if (gain < 1) { tctx.fillStyle = `rgba(0,0,0,${(1 - gain) * .9})`; tctx.fillRect(0, 0, pw, ph); }
  else { tctx.fillStyle = `rgba(255,248,235,${(gain - 1) * .5})`; tctx.fillRect(0, 0, pw, ph); }
  const tint = `rgba(${Math.round(128 * light.r)},${Math.round(128 * light.g)},${Math.round(128 * light.b)},.10)`;
  tctx.fillStyle = tint; tctx.fillRect(0, 0, pw, ph);
  // glint: a small highlight that slides across the metal as the wearer moves
  const gx = pw * (.5 + .45 * Math.sin(glint)), gy = ph * (.35 + .2 * Math.cos(glint * .7));
  const gr = tctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(pw, ph) * .28);
  gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  tctx.globalCompositeOperation = 'lighter'; tctx.globalAlpha = .9; tctx.fillStyle = gr; tctx.fillRect(0, 0, pw, ph);
  tctx.globalAlpha = 1; tctx.globalCompositeOperation = 'destination-in'; tctx.drawImage(img, 0, 0, pw, ph);
  tctx.globalCompositeOperation = 'source-over';
  return { c: tmp, pw, ph };
}
function drawPiece(img, cx, cy, w, h, ang, ax, ay, glint, opts = {}) {
  // (ax, ay) = anchor inside the piece as a fraction of its box
  const L = litPiece(img, w, h, glint);
  ctx.save(); ctx.translate(cx * DPR, cy * DPR); ctx.rotate(ang);
  if (opts.clip) { ctx.beginPath(); ctx.rect(-ax * w * DPR - 4, -ay * h * DPR - 4, w * DPR + 8, h * DPR + 8); for (const r of opts.clip) ctx.rect((r[0] - ax) * w * DPR, (r[1] - ay) * h * DPR, r[2] * w * DPR, r[3] * h * DPR); ctx.clip('evenodd'); }
  ctx.shadowColor = 'rgba(0,0,0,.38)'; ctx.shadowBlur = 7 * DPR; ctx.shadowOffsetY = 3 * DPR;
  ctx.globalAlpha = opts.alpha ?? 1;
  ctx.drawImage(L.c, 0, 0, L.pw, L.ph, -ax * w * DPR, -ay * h * DPR, w * DPR, h * DPR);
  ctx.restore();
}

// ---------- pendulum (earring drops swing with the head) ----------
const swing = { ear0: { a: 0, v: 0, px: null }, ear1: { a: 0, v: 0, px: null } };
function pend(s, x, dt) {
  if (s.px === null) { s.px = x; return 0; }
  const vx = (x - s.px) / dt; s.px = x; const acc = (vx - (s.vx || 0)) / dt; s.vx = vx;
  s.v += (-38 * s.a - 5.5 * s.v - acc * .0009) * dt; s.a += s.v * dt; s.a = Math.max(-.6, Math.min(.6, s.a)); return s.a;
}

// ---------- placement per slot ----------
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
function drawFace(f, t, dt) {
  const p = (i) => P(f[i]);
  const R = p(234), Lf = p(454), chin = p(152), top = p(10), nose = p(1);
  const faceW = d3(R, Lf);                         // ~140 mm across the cheekbones
  const mm = F('fmm', faceW / 140, t);
  const roll = Math.atan2(Lf.y - R.y, Lf.x - R.x) + (mirror() ? 0 : 0);
  const yawT = (nose.x - R.x) / ((Lf.x - R.x) || 1);  // 0.5 = facing the camera
  const glint = (nose.x / W) * 5 + (nose.y / H) * 3;
  const ear = chosen.ear, neck = chosen.neck;
  if (neck) {
    const n = neck, img = imgs[n.img[0]] && imgs[n.img[0]].v;
    if (img) {
      const down = { x: chin.x - top.x, y: chin.y - top.y }; const fl = Math.hypot(down.x, down.y) || 1;
      const tn = tune.neck || {}; const k = tn.k || 1;
      const cx = F('nx', chin.x + down.x * (.36 + (tn.dy || 0)), t), cy = F('ny', chin.y + down.y * (.36 + (tn.dy || 0)), t);
      const w = F('nw', faceW * 1.02 * k, t), h = w * img.naturalHeight / img.naturalWidth;
      ctx.save();
      // the chin and face always sit in front of the chain
      ctx.beginPath(); ctx.rect(0, 0, cv.width, cv.height);
      OVAL.forEach((i, j) => { const q = p(i); j ? ctx.lineTo(q.x * DPR, q.y * DPR) : ctx.moveTo(q.x * DPR, q.y * DPR); }); ctx.closePath(); ctx.clip('evenodd');
      drawPiece(img, cx, cy, w, h, roll, .5, .12, glint);
      ctx.restore();
    }
  }
  if (ear) {
    const tn = tune.ear || {}; const k = tn.k || 1;
    const sides = [
      { key: 'ear0', A: R, J: p(132), out: { x: R.x - Lf.x, y: R.y - Lf.y }, vis: Math.min(1, Math.max(0, (yawT - .24) / .12)), img: ear.img[0] },
      { key: 'ear1', A: Lf, J: p(361), out: { x: Lf.x - R.x, y: Lf.y - R.y }, vis: Math.min(1, Math.max(0, (.76 - yawT) / .12)), img: ear.img[1] || ear.img[0] }
    ];
    for (const s of sides) {
      const im = imgs[s.img] && imgs[s.img].v; if (!im || s.vis <= 0.02) continue;
      const lobe = lerp(s.A, s.J, .42 + (tn.dy || 0));
      const ol = Math.hypot(s.out.x, s.out.y) || 1;
      const x = F(s.key + 'x', lobe.x + s.out.x / ol * faceW * .065, t), y = F(s.key + 'y', lobe.y + s.out.y / ol * faceW * .065, t);
      const w = ear.mm * mm * k, h = w * im.naturalHeight / im.naturalWidth;
      const a = ear.mode === 'drop' ? pend(swing[s.key], x, dt) : 0;
      const g = glint + (s.key === 'ear1' ? 1.3 : 0);
      // a wide photo of a hoop or drop lying flat: turn it to hang from the lobe
      if (ear.mode === 'drop' && im.naturalWidth / im.naturalHeight > 1.25) drawPiece(im, x, y, w, h, roll + a + Math.PI / 2, .03, .5, g, { alpha: s.vis });
      else drawPiece(im, x, y, w, h, roll + a, .5, ear.mode === 'drop' ? .04 : .5, g, { alpha: s.vis });
    }
  }
}
function drawHand(hd, t) {
  const p = (i) => P(hd[i]);
  const w0 = p(0), m5 = p(5), m9 = p(9), m13 = p(13), m14 = p(14), m17 = p(17);
  const mm = F('hmm', Math.max(d2(m5, m17) / 68, d2(w0, m9) / 96), t);
  const glint = (m9.x / W) * 6 + (m9.y / H) * 2;
  const ring = chosen.finger, br = chosen.wrist;
  if (ring) {
    const im = imgs[ring.img[0]] && imgs[ring.img[0]].v;
    if (im) {
      const tn = tune.finger || {}; const k = tn.k || 1;
      const c = lerp(m13, m14, .42 + (tn.dy || 0));
      const ang = Math.atan2(m14.y - m13.y, m14.x - m13.x) + Math.PI / 2;
      const x = F('rx', c.x, t), y = F('ry', c.y, t), a = F('ra', ang, t);
      const w = ring.mm * mm * 1.08 * k, h = w * im.naturalHeight / im.naturalWidth * .62;
      // hide the back of the band where the finger passes through it
      drawPiece(im, x, y, w, h, a, .5, .66, glint, { clip: [[.2, .34, .6, .36]] });
    }
  }
  if (br) {
    const im = imgs[br.img[0]] && imgs[br.img[0]].v;
    if (im) {
      const tn = tune.wrist || {}; const k = tn.k || 1;
      const dir = { x: m9.x - w0.x, y: m9.y - w0.y }; const dl = Math.hypot(dir.x, dir.y) || 1;
      const off = (-.12 + (tn.dy || 0)) * dl;
      const x = F('bx', w0.x + dir.x / dl * off, t), y = F('by', w0.y + dir.y / dl * off, t);
      const a = F('ba', Math.atan2(dir.y, dir.x) + Math.PI / 2, t);
      const w = br.mm * mm * 1.02 * k, h = w * im.naturalHeight / im.naturalWidth * .55;
      drawPiece(im, x, y, w, h, a, .5, .5, glint, { clip: [[.1, 0, .8, .5]] });
    }
  }
}

// ---------- main loop ----------
let last = 0, frame = 0, lastFace = null, lastHand = null, seenAt = 0;
function needs() { const n = new Set(Object.keys(chosen).map((k) => NEEDS[k])); return n; }
function tick(now) {
  const t = now || performance.now(); const dt = Math.min(.05, Math.max(.008, (t - last) / 1000)); last = t; frame++;
  const src = mode === 'photo' ? still : video;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#021214'; ctx.fillRect(0, 0, cv.width, cv.height);
  if (src && (mode === 'photo' || video.readyState >= 2)) {
    if (mode === 'live' && (video.videoWidth !== srcW || video.videoHeight !== srcH)) { srcW = video.videoWidth; srcH = video.videoHeight; layout(); }
    ctx.save();
    if (mirror()) { ctx.translate(cv.width, 0); ctx.scale(-1, 1); }
    const dx = mirror() ? (W - ox - srcW * sc) : ox;
    ctx.drawImage(src, dx * DPR, oy * DPR, srcW * sc * DPR, srcH * sc * DPR);
    ctx.restore();
    readLight(src, t);
    const n = needs();
    const both = n.has('face') && n.has('hand');
    try {
      if (mode === 'live') {
        if (n.has('face') && lm.face && (!both || frame % 2 === 0)) { const r = lm.face.detectForVideo(video, t); lastFace = r.faceLandmarks && r.faceLandmarks[0] || null; if (lastFace) seenAt = t; }
        if (n.has('hand') && lm.hand && (!both || frame % 2 === 1)) { const r = lm.hand.detectForVideo(video, t); lastHand = r.landmarks && r.landmarks[0] || null; if (lastHand) seenAt = t; }
      }
    } catch (e) { if (DEBUG) console.warn(e); }
    if (lastFace && n.has('face')) drawFace(lastFace, t, dt);
    if (lastHand && n.has('hand')) drawHand(lastHand, t);
    if (mode === 'live' && t - seenAt > 1400) { lastFace = lastHand = null; resetFilt(); }
    hintFor(t);
  }
  if (mode === 'live' && 'requestVideoFrameCallback' in video) video.requestVideoFrameCallback((n2) => tick(performance.now()));
  else requestAnimationFrame(tick);
}
let hintAt = 0;
function hintFor(t = performance.now()) {
  if (t - hintAt < 500) return; hintAt = t;
  const n = needs(); let h = '';
  if (!n.size) h = 'اختاري قطعة من الأسفل';
  else if (n.has('hand') && !lm.hand || n.has('face') && !lm.face) h = 'لحظة ونجهّز المرآة';
  else if (n.has('face') && !lastFace) h = chosen.ear ? 'قرّبي وجهك وأظهري الأذن' : 'أظهري الوجه والرقبة';
  else if (n.has('hand') && !lastHand) h = 'أظهري ظهر يدك والأصابع مفرودة';
  $('#hint').textContent = h;
}

// ---------- camera ----------
function fail(e) { $('#err-t').textContent = (e && e.name === 'NotAllowedError') ? 'اسمحي للكاميرا من إعدادات المتصفح ثم أعيدي المحاولة أو جرّبي على صورة' : 'تعذر التشغيل هنا جرّبي على صورة من جهازك'; $('#err').classList.add('on'); setTimeout(() => $('#err').classList.remove('on'), 5000); if (DEBUG) console.error(e); }
async function getStream() {
  const v = IS_IOS ? { facingMode: facing } : { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } };
  try { return await navigator.mediaDevices.getUserMedia({ audio: false, video: v }); }
  catch (e) { if (e && e.name === 'NotAllowedError') throw e; return navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing } }); }
}
async function startCamera() {
  if (video.srcObject) video.srcObject.getTracks().forEach((t) => t.stop());
  video.srcObject = await getStream(); video.muted = true; video.play().catch(() => {});
  mode = 'live'; still = null; lastFace = lastHand = null; resetFilt(); layout();
}
let started = false;
async function begin(photo) {
  if (!started) { started = true; tick(); }
  $('#gate').style.display = 'none';
  const n = needs(); (n.size ? [...n] : ['face']).forEach((k) => ensureModel(k).catch(fail));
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
  still = im; srcW = im.naturalWidth; srcH = im.naturalHeight; mode = 'photo'; layout(); resetFilt();
  if (!started) { started = true; tick(); }
  await detectStill();
});
async function detectStill() {
  const n = needs(); lastFace = lastHand = null;
  for (const k of (n.size ? n : new Set(['face']))) {
    try {
      const l = await ensureModel(k); const ts = performance.now();
      if (k === 'face') { const r = l.detectForVideo(still, ts); lastFace = r.faceLandmarks && r.faceLandmarks[0] || null; }
      else { const r = l.detectForVideo(still, ts); lastHand = r.landmarks && r.landmarks[0] || null; }
    } catch (e) { fail(e); }
  }
  seenAt = performance.now() + 1e9;
}

// ---------- fine tune ----------
$('#tune').addEventListener('click', (e) => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  for (const s of Object.keys(chosen)) {
    const o = tune[s] || (tune[s] = { dy: 0, k: 1 });
    if (b.dataset.t === 'up') o.dy -= .03; if (b.dataset.t === 'down') o.dy += .03;
    if (b.dataset.t === 'big') o.k = Math.min(1.6, o.k * 1.06); if (b.dataset.t === 'small') o.k = Math.max(.6, o.k / 1.06);
  }
  saveTune(); if (mode === 'photo') seenAt = performance.now() + 1e9;
});

// ---------- capture + share ----------
let lastBlob = null;
$('#b-shot').addEventListener('click', () => {
  cv.toBlob((b) => { lastBlob = b; $('#shot-img').src = URL.createObjectURL(b); $('#sheet').classList.add('on'); }, 'image/jpeg', .92);
});
$('#b-close').addEventListener('click', () => $('#sheet').classList.remove('on'));
$('#b-share').addEventListener('click', async () => {
  if (!lastBlob) return;
  const file = new File([lastBlob], 'mirah.jpg', { type: 'image/jpeg' });
  const names = Object.values(chosen).map((x) => x.name).join(' و ');
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text: names ? `جربت ${names}` : '' }); } catch (e) {} }
  else { const a = document.createElement('a'); a.href = URL.createObjectURL(lastBlob); a.download = 'mirah.jpg'; a.click(); }
});

// ---------- boot ----------
(async () => {
  const mine = await customPieces();
  PIECES = [...mine, ...PIECES];
  for (const p of PIECES) p.img.forEach((s) => loadImg(s).then((i) => { imgs[s].v = i; }).catch(() => {}));
  const want = q.get('custom') || q.get('p');
  renderCats(); renderRail();
  const first = PIECES.find((p) => p.id === want) || PIECES.find((p) => p.type === (q.get('type') || 'earrings'));
  if (first) toggle(first);
  layout();
  // download the engine in the background while she reads the first screen (no CPU work yet)
  engineBuf().catch(() => {}); modelBuf(first && NEEDS[SLOT[first.type]] || 'face').catch(() => {});
  window.__mirah = { chosen, get face() { return lastFace; }, get hand() { return lastHand; }, ensureModel, detectStill };
})();

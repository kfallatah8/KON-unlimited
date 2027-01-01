// «مرآة كُن» v7. Real 3D pieces on the live picture: the head is fitted as a solid, the shoulders carry
// the necklace, the finger and the wrist carry the ring and the bracelet, and whatever is in front
// (cheek, chin, neck, finger, hair) really hides what is behind it. Everything runs on the device.
import * as THREE from 'three';
import { Stage } from './stage.js';
import { fitHead, place, resetFit } from './fit.js';
import { loadPiece, makeChain, layChain } from './jewel.js';
import { T, ensure, segment, wasmBuf, modelBuf, onProgress, IS_IOS } from './track.js';

const $ = (s) => document.querySelector(s);
const q = new URLSearchParams(location.search);
const DEBUG = q.has('debug');
const MOBILE = IS_IOS || /Android/i.test(navigator.userAgent);
const SLOT = { earrings: 'ear', necklace: 'neck', ring: 'finger', bracelet: 'wrist' };
const NEEDS = { ear: 'face', neck: 'face', finger: 'hand', wrist: 'hand' };
const CAT_NAME = { all: 'الكل', earrings: 'حلق', necklace: 'عقد', ring: 'خاتم', bracelet: 'سوار', set: 'طقم' };
// True size. The iris is 11.7 mm across on nearly everyone, so it gives the centimetre; measured on 14 faces it comes to
// 1.06 to 1.25 times the head model's unit (median 1.16), so each face is read for itself and 1.16 is only where it starts.
let rho = 1.16, rhoN = 0;
function irisScale(f, s, yaw) {
  if (f.length < 478 || Math.abs(yaw) > .45) return;
  const d = (a, b) => Math.hypot((f[a].x - f[b].x) * W, (f[a].y - f[b].y) * H);
  const v = Math.max(d(469, 471), d(474, 476)) / Math.cos(yaw) / 1.17 / s;
  if (v > .98 && v < 1.36) { rhoN++; rho += (v - rho) * (rhoN < 5 ? 1 / rhoN : .04); }
}
const DEG = 180 / Math.PI;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

let PIECES = (window.MIRAH_PIECES || []).map((p) => ({ ...p }));
const chosen = {};            // slot -> piece
const worn = {};              // slot -> what is in the scene for it
const tune = JSON.parse(localStorage.getItem('mirah.tune7') || '{}');
const saveTune = () => localStorage.setItem('mirah.tune7', JSON.stringify(tune));
const dbg = {};

// ---------- the brand's own pieces (saved on this device by the studio) ----------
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
const pendS = {};
const resetFilt = () => { for (const k in filt) delete filt[k]; for (const k in pendS) delete pendS[k]; for (const k in earVis) delete earVis[k]; resetFit(); head = null; faceEMA = null; rhoN = 0; };

// ---------- stage ----------
const cv = $('#cv'), video = $('#vid');
let stage = null;
try { stage = new Stage(cv); } catch (e) { console.error(e); }
let W = 1280, H = 720, sc = 1, quality = 1;
let mode = 'idle', facing = 'user', still = null, hide = false, fileVideo = false;
const mirror = () => mode === 'live' && facing === 'user' && !fileVideo;
const srcEl = () => (mode === 'photo' ? still : video);

// ---------- framing: the picture places itself so that what she tries sits in the free part of the screen ----------
const view = { sc: 1, ox: 0, oy: 0, tf: '' }; let goal = null, goalAt = 0, snap = true; const autoFrame = !q.has('noframe');
function freeArea() {
  const vw = innerWidth, vh = innerHeight, box = (sel) => { const e = $(sel); if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return r.height > 0 ? r : null; };
  const tray = box('.tray'), top = box('.top'), tn = box('#tune');
  const y0 = Math.max(top ? top.bottom * .8 : 0, tn ? tn.bottom : 0) + 6;
  // a drawer at the side (wide screens) leaves the whole height; a tray at the bottom leaves what is above it
  if (tray && tray.height > vh * .7) { const right = tray.left > vw / 2, x0 = right ? 0 : tray.right, x1 = right ? tray.left : vw; return { x0, y0, x1, y1: vh - 16, vx0: x0, vx1: x1, vy1: vh }; }
  // the picker hides what is under it, so the picture only has to reach a little below its top edge
  return { x0: 0, y0, x1: vw, y1: Math.max(y0 + 120, tray ? tray.top + 12 : vh), vx0: 0, vx1: vw, vy1: tray ? Math.min(vh, Math.max(y0 + 160, tray.top + 44)) : vh };
}
// the part of the picture that matters now (source pixels, y down), or nothing
function roi() {
  const n = needs(); let a = null;
  const add = (x0, y0, x1, y1) => { a = a ? [Math.min(a[0], x0), Math.min(a[1], y0), Math.max(a[2], x1), Math.max(a[3], y1)] : [x0, y0, x1, y1]; };
  const box = (lm, idx) => { let x0 = 1, y0 = 1, x1 = 0, y1 = 0; for (const i of idx) { const p = lm[i]; if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y; } return [x0 * W, y0 * H, x1 * W, y1 * H]; };
  if (n.has('face') && lastFace && head) {
    const b = box(lastFace, OVAL), cm = head.cm;
    add(b[0] - 4.5 * cm, b[1] - 6 * cm, b[2] + 4.5 * cm, b[3] + 4 * cm);
    const p = chosen.neck && anchors.neck && anchors.neck[0]; if (p) add(p[0] - 9 * cm, p[1] - 6 * cm, p[0] + 9 * cm, p[1] + 5 * cm);
  }
  if (n.has('hand') && lastHand) {
    const b = box(lastHand, HAND_ALL), cm = handCm;
    add(b[0] - 3 * cm, b[1] - 3 * cm, b[2] + 3 * cm, b[3] + 3 * cm);
    const p = chosen.wrist && anchors.wrist && anchors.wrist[0]; if (p) add(p[0] - 6 * cm, p[1] - 6 * cm, p[0] + 6 * cm, p[1] + 6 * cm);
  }
  return a && [Math.max(0, a[0]), Math.max(0, a[1]), Math.min(W, a[2]), Math.min(H, a[3])];
}
const HAND_ALL = Array.from({ length: 21 }, (_, i) => i);
function aim() {
  const vw = innerWidth, vh = innerHeight, f = freeArea(), fw = f.x1 - f.x0, fh = f.y1 - f.y0;
  const vx = f.vx1 - f.vx0, cover = Math.max(vx / W, f.vy1 / H), contain = Math.min(fw / W, fh / H);
  const r = autoFrame ? roi() : null; let z, cx = W / 2, cy = H / 2;
  const want = r ? Math.min(fw / Math.max(8, r[2] - r[0]), fh / Math.max(8, r[3] - r[1])) : 0;
  // a photo may be shown whole or closer; the camera always fills the screen and only comes a little closer
  if (mode === 'photo') z = r ? clamp(want, contain, Math.max(cover, contain) * 2.2) : contain;
  else z = r ? clamp(want, cover, cover * 1.5) : cover;
  if (r) { cx = (r[0] + r[2]) / 2; cy = (r[1] + r[3]) / 2; }
  const mx = mirror() ? W - cx : cx;
  // never past the edge of the picture when it can fill the screen; a smaller picture sits in the free part
  const fit = (o, size, v0, v1, f0, f1) => size >= v1 - v0 ? clamp(o, v1 - size, v0) : (size >= f1 - f0 ? clamp(o, f1 - size, f0) : (f0 + f1 - size) / 2);
  return { sc: z, ox: fit((f.x0 + f.x1) / 2 - mx * z, W * z, f.vx0, f.vx1, f.x0, f.x1), oy: fit((f.y0 + f.y1) / 2 - cy * z, H * z, 0, f.vy1, f.y0, f.y1) };
}
function frameView(t, dt) {
  if (snap || !goal || t - goalAt > (mode === 'photo' ? 120 : 260)) {
    goalAt = t; const g = aim();
    // on the camera the frame only moves when she really moved: small motions of the head leave it still
    const far = !goal || Math.abs(g.sc / goal.sc - 1) > .07 || Math.hypot(g.ox - goal.ox, g.oy - goal.oy) > .07 * Math.min(innerWidth, innerHeight);
    if (snap || mode === 'photo' || far) goal = g;
  }
  const a = snap ? 1 : 1 - Math.exp(-dt / (mode === 'photo' ? .2 : .36)); snap = false;
  view.sc += (goal.sc - view.sc) * a; view.ox += (goal.ox - view.ox) * a; view.oy += (goal.oy - view.oy) * a; sc = view.sc;
  const n = (v, d = 2) => v.toFixed(d);
  const tf = mirror() ? `translate(${n(view.ox + W * view.sc)}px,${n(view.oy)}px) scale(${n(-view.sc, 5)},${n(view.sc, 5)})` : `translate(${n(view.ox)}px,${n(view.oy)}px) scale(${n(view.sc, 5)})`;
  if (tf !== view.tf) { view.tf = tf; cv.style.transform = tf; }
  // draw at what the screen shows; the buffers are rebuilt only when the zoom really changes
  const k = viewK(goal.sc); if (!stage.rt || W !== stage.W || H !== stage.H || Math.abs(k / stage.k - 1) > .12) stage.size(W, H, k);
}
function layout() {
  Object.assign(cv.style, { left: '0', top: '0', right: 'auto', bottom: 'auto', width: W + 'px', height: H + 'px', transformOrigin: '0 0' });
  snap = true; if (stage) frameView(performance.now(), .016);
}
// how many canvas pixels per source pixel: what the screen can show, within what the device draws smoothly
function viewK(z = goal ? goal.sc : 1) {
  const want = z * Math.min(MOBILE ? 2.5 : 2, devicePixelRatio || 1), cap = (MOBILE ? 1600 : 2200) / Math.max(W, H);
  return Math.max(0.35, Math.min(want, cap, 2) * quality);
}
addEventListener('resize', layout);

// ---------- the light in the room ----------
const envC = document.createElement('canvas'); envC.width = envC.height = 16; const ectx = envC.getContext('2d', { willReadFrequently: true });
const light = { L: .5, r: 1, g: 1, b: 1, dx: 0, at: -1e9 };
function readLight(src, t) {
  if (t - light.at < 240) return; light.at = t;
  try {
    // the light that falls on her, not on the wall behind: read around the face or the hand when one is tracked
    const lm = lastFace || lastHand; let x0 = 0, y0 = 0, w = W, h = H;
    if (lm) {
      let a = 1, b = 1, c = 0, d = 0; for (const p of lm) { if (p.x < a) a = p.x; if (p.x > c) c = p.x; if (p.y < b) b = p.y; if (p.y > d) d = p.y; }
      const mx = (c - a) * .3, my = (d - b) * .3; a = clamp(a - mx, 0, 1); c = clamp(c + mx, 0, 1); b = clamp(b - my, 0, 1); d = clamp(d + my, 0, 1);
      if (c - a > .02 && d - b > .02) { x0 = a * W; y0 = b * H; w = (c - a) * W; h = (d - b) * H; }
    }
    ectx.drawImage(src, x0, y0, w, h, 0, 0, 16, 16); const px = ectx.getImageData(0, 0, 16, 16).data;
    let r = 0, g = 0, bl = 0, lf = 0, rt = 0;
    for (let i = 0; i < px.length; i += 4) { r += px[i]; g += px[i + 1]; bl += px[i + 2]; const l = px[i] + px[i + 1] + px[i + 2]; if (((i / 4) % 16) < 8) lf += l; else rt += l; }
    const n = px.length / 4; r /= n; g /= n; bl /= n;
    const L = (0.299 * r + 0.587 * g + 0.114 * bl) / 255, mxc = Math.max(r, g, bl) || 1;
    const k = light.seen ? .4 : 1; light.seen = true;
    light.L += (L - light.L) * k; light.r = r / mxc; light.g = g / mxc; light.b = bl / mxc;
    light.dx += (((rt - lf) / ((rt + lf) || 1)) * 2.5 - light.dx) * k;   // > 0: the light comes from the right of the frame
    stage.light(light.L, [light.r, light.g, light.b], light.dx);
  } catch (e) {}
}

// ---------- head ----------
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
let faceOcc = null;
let head = null, faceEMA = null, lastFace = null, lastHand = null, handLabel = 'Right', lastPose = null;
let hairM = null, personM = null;
const occ = {};
function mkOcc() {
  const m = stage.occMat;
  occ.skull = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), m);
  occ.neck = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 24, 1, true), m);
  occ.lobe = { '-1': new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), m), 1: new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), m) };
  for (const o of [occ.skull, occ.neck, occ.lobe[-1], occ.lobe[1]]) { o.matrixAutoUpdate = false; o.frustumCulled = false; o.visible = false; o.renderOrder = -10; stage.occ.face.add(o); }
  const cyl = () => { const g = new THREE.CylinderGeometry(1, 1, 1, 20, 1, false); g.rotateZ(Math.PI / 2); return g; };   // axis along x
  occ.fingers = [0, 1, 2].map(() => new THREE.Mesh(cyl(), m)); occ.wrist = new THREE.Mesh(cyl(), m);
  for (const o of [...occ.fingers, occ.wrist]) { o.matrixAutoUpdate = false; o.frustumCulled = false; o.visible = false; o.renderOrder = -10; stage.occ.hand.add(o); }
}
const setBasis = (o, X, Y, Z, P) => { o.matrix.set(X[0], Y[0], Z[0], P[0], X[1], Y[1], Z[1], P[1], X[2], Y[2], Z[2], P[2], 0, 0, 0, 1); o.matrixWorldNeedsUpdate = true; };
const mul = (v, k) => [v[0] * k, v[1] * k, v[2] * k];
const addv = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const subv = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dotv = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crossv = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lenv = (a) => Math.hypot(a[0], a[1], a[2]);
const normv = (a) => { const l = lenv(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const rotZ = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; };

function solveHead(f, t) {
  const pt = (i) => [f[i].x * W, -f[i].y * H, -f[i].z * W];
  const h = fitHead(pt);
  let qq = h.q; if (head && head.q[0] * qq[0] + head.q[1] * qq[1] + head.q[2] * qq[2] + head.q[3] * qq[3] < 0) qq = qq.map((v) => -v);
  qq = qq.map((v, i) => F('hq' + i, v, t, 1.5, 4)); const l = Math.hypot(...qq) || 1; const [w, x, y, z] = qq.map((v) => v / l);
  const R = [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
  const s = F('hs', h.s, t, 1, .02);
  const tt = [F('hx', h.t[0], t, 1.8, .05), F('hy', h.t[1], t, 1.8, .05), F('hz', h.t[2], t, 1.2, .03)];
  const yaw = Math.atan2(R[2], R[8]); irisScale(f, s, yaw);
  head = { R, s, t: tt, q: [w, x, y, z], cm: s * rho, yaw, pitch: Math.asin(clamp(-R[5], -1, 1)), X: [R[0], R[3], R[6]], Y: [R[1], R[4], R[7]], Z: [R[2], R[5], R[8]] };
  // the face itself hides what goes behind it
  if (!faceEMA) faceEMA = new Float32Array(468 * 3);
  const a = faceEMA.seen ? .55 : 1; faceEMA.seen = true;
  for (let i = 0; i < 468; i++) { const p = pt(i); faceEMA[i * 3] += (p[0] - faceEMA[i * 3]) * a; faceEMA[i * 3 + 1] += (p[1] - faceEMA[i * 3 + 1]) * a; faceEMA[i * 3 + 2] += (p[2] - faceEMA[i * 3 + 2]) * a; }
  // the tracked outline runs a hair inside the real one: the occluder's rim is let out to the true edge of the cheek
  if (!faceOcc) faceOcc = new Float32Array(468 * 3);
  faceOcc.set(faceEMA); const fc = place(head, [0, -1, 0]);
  for (const i of OVAL) { const dx = faceEMA[i * 3] - fc[0], dy = faceEMA[i * 3 + 1] - fc[1], l = Math.hypot(dx, dy) || 1; faceOcc[i * 3] += dx / l * .2 * s; faceOcc[i * 3 + 1] += dy / l * .2 * s; }
  stage.setFace(faceOcc);
  // the skull behind it
  const c = place(head, [0, 3.0, -6.5]);
  setBasis(occ.skull, mul(head.X, 7.6 * s), mul(head.Y, 9.8 * s), mul(head.Z, 8.6 * s), c); occ.skull.visible = true;
  const nose = place(head, [0, 0, 6]);
  stage.bgU.uFace.value.set(nose[0] / W, 1 + nose[1] / H); stage.bgU.uFaceR.value = 8 * s / H;
  stage.cm = head.cm;
  dbg.yaw = Math.round(head.yaw * DEG); dbg.cm = +head.cm.toFixed(1); dbg.rho = +rho.toFixed(3);
}

// what hangs swings: a small pendulum carried by its anchor (centimetres, in the plane of the picture)
let rawDt = .016;      // the real time since the last frame (dt itself never passes 50 ms)
function swing(key, ax, ay, L, dt) {
  let s = pendS[key];
  if (!s || Math.hypot(ax - s.ax, ay - s.ay) > 9) s = pendS[key] = { x: ax + (s && s.kick || 0), y: ay - L, px: ax, py: ay - L, ax, ay };
  const n = 4, h = Math.min(dt, .05) / n, G = 520;
  // on a slow frame only the first 50 ms of the head's move swings the piece; the rest carries it along, so a slow phone does not throw it about
  if (rawDt > .05) { const f = 1 - .05 / rawDt, tx = (ax - s.ax) * f, ty = (ay - s.ay) * f; s.x += tx; s.px += tx; s.y += ty; s.py += ty; s.ax += tx; s.ay += ty; }
  for (let i = 0; i < n; i++) {
    const u = (i + 1) / n, cx = s.ax + (ax - s.ax) * u, cy = s.ay + (ay - s.ay) * u;
    const vx = (s.x - s.px) * .965, vy = (s.y - s.py) * .965;
    s.px = s.x; s.py = s.y; s.x += vx; s.y += vy - G * h * h;
    const dx = s.x - cx, dy = s.y - cy, l = Math.hypot(dx, dy) || 1; s.x = cx + dx / l * L; s.y = cy + dy / l * L;
  }
  s.ax = ax; s.ay = ay;
  return clamp(Math.atan2(s.x - ax, -(s.y - ay)), -.6, .6);
}
const kick = (key, d) => { const s = pendS[key]; if (s) { s.px = s.x - d; } };

// how much hair lies over a point of the picture (0 to 1); x, y in source pixels from the top left
const maskAt = (m, x, y) => { if (!m) return 0; const i = Math.round(x / W * (m.w - 1)), j = Math.round(y / H * (m.h - 1)); return (i < 0 || j < 0 || i >= m.w || j >= m.h) ? 0 : m.data[j * m.w + i]; };

// the first moments of a piece: it settles into place with a breath of gold dust
function pop(o, t) { const a = (t - o.born) / 1000; return a > 1.6 ? 1 : 1 - Math.exp(-a * 8) * Math.cos(a * 13); }
let noDust = false;
function puff(x, y, cm, n, r = 1) {
  stage.sweep = 1;                                             // the light passes once over the piece as it settles
  // a breath of fine gold over the whole piece, gone within a second
  if (!noDust) stage.spawn(x, y, n, cm * .9, cm * .1, .85, .1, .12, cm * r);
}
function dust(o, x, y, cm, n = 16, r = 1) { if (o.dusted) return; o.dusted = true; puff(x, y, cm, n, r); }
function glints(o, node, t, cm, facing = 1) {
  // now and then a stone answers the light (only one that looks at her)
  const st = node.userData.stones; if (!st || !st.length || t < (o.nextGlint || 0) || facing < .35) return;
  o.nextGlint = t + 260 + Math.random() * 900;
  const s = st[(Math.random() * st.length) | 0]; _v.set(s[0], s[1], s[2]).applyMatrix4(node.matrix);
  stage.spawn(_v.x, _v.y, 1, 0, cm * (.07 + Math.random() * .09), .5, 1, 0);
}
const _v = new THREE.Vector3();

// ---------- a photo of a piece (from the brand's studio) as a lit card in the scene ----------
const PH_V = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const PH_F = `uniform sampler2D map; uniform vec4 uClip; uniform vec3 uGain; uniform float uFade; varying vec2 vUv;
void main() { vec4 c = texture2D(map, vUv); vec2 p = vec2(vUv.x, 1.0 - vUv.y);
  if (uClip.z > 0.0) { vec2 d = min(p - uClip.xy, uClip.xy + uClip.zw - p); c.a *= 1.0 - smoothstep(0.0, 0.03, min(d.x, d.y)); }
  if (uFade > 0.0) c.a *= smoothstep(0.0, uFade, p.x) * smoothstep(0.0, uFade, 1.0 - p.x);
  if (c.a < 0.02) discard; gl_FragColor = vec4(c.rgb * uGain, c.a);
  #include <colorspace_fragment>
}`;
const cardGeo = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, -1, 0, 0, -1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 2, 1, 0, 3, 2]); return g; })();
function card(src, clip, fade = 0) {
  return new Promise((ok) => {
    const im = new Image(); im.onload = () => {
      const tx = new THREE.Texture(im); tx.colorSpace = THREE.SRGBColorSpace; tx.needsUpdate = true; tx.anisotropy = 4;
      const m = new THREE.Mesh(cardGeo, new THREE.ShaderMaterial({ vertexShader: PH_V, fragmentShader: PH_F, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: { map: { value: tx }, uClip: { value: new THREE.Vector4(...(clip || [0, 0, 0, 0])) }, uGain: { value: new THREE.Vector3(1, 1, 1) }, uFade: { value: fade } } }));
      m.matrixAutoUpdate = false; m.frustumCulled = false; m.userData.ar = im.naturalHeight / im.naturalWidth; ok(m);
    }; im.onerror = () => ok(null); im.src = src;
  });
}
// place a card: anchor point P (scene), canvas rotation r (image sense), size w × h, anchor fractions ax, ay
function setCard(m, P, r, w, h, ax, ay) {
  const er = [Math.cos(r), -Math.sin(r), 0], ed = [-Math.sin(r), -Math.cos(r), 0];
  const o = addv(addv(P, er, -ax * w), ed, -ay * h);
  setBasis(m, mul(er, w), mul(ed, -h), [0, 0, 1], o);
  const g = clamp(.62 + .7 * light.L, .6, 1.25); m.material.uniforms.uGain.value.set(g * lerp(1, light.r, .5), g * lerp(1, light.g, .5), g * lerp(1, light.b, .5));
}

// ---------- putting a piece on, taking it off ----------
function unwear(slot) {
  const o = worn[slot]; if (!o) return;
  for (const n of o.nodes) if (n && n.parent) n.parent.remove(n);
  delete worn[slot];
}
async function wear(slot, p) {
  unwear(slot);
  const o = worn[slot] = { p, nodes: [], ready: false, born: 0 };
  const g = p.g || null;
  try {
    if (slot === 'ear') {
      if (g) { o.L = await loadPiece(g.glb); o.R = await loadPiece(g.glb); }
      else { o.L = await card(p.img[0]); o.R = await card(p.img[1] || p.img[0]); o.card = true; }
    } else if (slot === 'neck') {
      if (g) { o.pend = await loadPiece(g.glb); o.chains = [makeChain(220), makeChain(220)]; }
      else { o.pend = await card(p.img[0], null, .1); o.card = true; }
    } else if (slot === 'finger') {
      if (g) o.ring = await loadPiece(g.glb); else { o.ring = await card(p.img[0], [.2, .34, .6, .36]); o.card = true; }
    } else if (slot === 'wrist') {
      if (g) o.band = await loadPiece(g.glb); else { o.band = await card(p.img[0], [.1, 0, .8, .5]); o.card = true; }
    }
  } catch (e) { if (DEBUG) console.warn(e); }
  if (worn[slot] !== o) return;      // she chose another piece meanwhile
  o.nodes = [o.L, o.R, o.pend, ...(o.chains || []), o.ring, o.band].filter(Boolean);
  if (!o.nodes.length) { delete worn[slot]; if (chosen[slot] === p) { delete chosen[slot]; shown(); } toast('تعذر تحميل هذه القطعة حاولي مرة أخرى'); return; }
  for (const n of o.nodes) { n.matrixAutoUpdate = false; n.frustumCulled = false; n.traverse((c) => { c.frustumCulled = false; }); n.visible = false; }
  const layer = slot === 'neck' ? 'neck' : (NEEDS[slot] === 'hand' ? 'hand' : 'over');
  for (const n of o.nodes) stage.layers[layer].add(n);
  o.ready = true; o.born = performance.now(); o.dusted = false;
}

// ---------- ears ----------
let earsHidden = false;
const cover = {}, earVis = {};
const anchors = {};          // slot -> [x, y] in source pixels (for dragging)
function solveEars(t, dt) {
  const o = worn.ear; if (!o || !o.ready) return;
  const p = o.p, g = p.g || {}, tn = tune.ear || {}, k = tn.k || 1, h = head, cm = h.cm;
  const hang = g.glb ? !!g.hang : p.mode !== 'stud';
  let hidden = 0, puffed = false; const pp = pop(o, t), earPts = []; anchors.ear = earPts;
  for (const sg of [-1, 1]) {
    const node = sg < 0 ? o.L : o.R, key = 'e' + sg; if (!node) continue;
    const toCam = -sg * h.yaw;                               // how far this ear is turned toward the camera
    const near = sstep(.55, 1.05, toCam);
    // the piercing on the lobe (measured on footage); past a three-quarter turn the tracker under-reads the turn, so the point goes back
    const lobe = [sg * (lerp(7.45, 7.25, near) + (tn.x || 0)), -2.3 + (tn.y || 0), lerp(-3.2, -5.0, near)];
    const P = place(h, lobe);
    if (toCam < 0) P[2] -= sstep(0, .25, -toCam) * 2.4 * cm;      // the far ear sits behind the rim of the cheek (depth only: the picture does not move)
    const lo = occ.lobe[sg];
    // the ear on the far side: her outline says whether it still shows beyond the cheek
    let see = toCam > -.46 ? 1 : 0;
    if (see && toCam < -.06) {
      if (personM) { const ol = Math.hypot(h.X[0], h.X[1]) || 1, ex = sg * h.X[0] / ol, ey = sg * h.X[1] / ol; see = maskAt(personM, P[0] + ex * .75 * cm, -(P[1] + ey * .75 * cm)) > .5 ? 1 : 0; }
      else see = toCam > -.2 ? 1 : 0;
    }
    earVis[key] = (earVis[key] ?? see) * .6 + see * .4;
    if (earVis[key] < .5) { node.visible = false; lo.visible = false; continue; }   // gone behind the face
    node.visible = true;
    // is the lobe under hair? then the hair passes in front of the piece
    const hv = (maskAt(hairM, P[0], -P[1]) + maskAt(hairM, P[0], -P[1] - .7 * cm)) / 2;
    cover[key] = (cover[key] ?? hv) * .7 + hv * .3;
    const under = cover[key] > .5; if (under) hidden++;
    const want = stage.layers[under ? 'under' : 'over']; if (node.parent !== want) want.add(node);
    const a = hang ? swing(key, P[0] / cm, P[1] / cm, g.L || 1.6, dt) : 0;
    earPts.push([P[0], -P[1], sg]);
    const fall = (1 - Math.min(1, (t - o.born) / 260)) * 1.1 * cm;
    const Pd = [P[0], P[1] + fall, P[2]];
    if (o.card) {
      const w = (p.mm || 22) / 10 * cm * k * pp, hh = w * node.userData.ar, wide = hang && node.userData.ar < .8;
      setCard(node, [Pd[0], Pd[1], Pd[2] + .3 * cm], (hang ? -a : -Math.atan2(h.X[1], h.X[0])) + (wide ? Math.PI / 2 : 0), w, hh, wide ? .03 : .5, wide ? .5 : (hang ? .04 : .5));
    } else {
      let X, Y, Z;
      if (hang) {           // hangs true to gravity, turns with the head
        const ps = h.yaw + sg * (g.toe || 0);
        X = rotZ([Math.cos(ps), 0, -Math.sin(ps)], a); Y = rotZ([0, 1, 0], a); Z = rotZ([Math.sin(ps), 0, Math.cos(ps)], a);
      } else {              // sits on the lobe, turned out with it
        const c = Math.cos(sg * (g.toe || 0)), s = Math.sin(sg * (g.toe || 0));
        X = addv(mul(h.X, c), h.Z, -s); Y = h.Y; Z = addv(mul(h.X, s), h.Z, c);
      }
      const S = cm * k * pp;
      setBasis(node, mul(X, -sg * S), mul(Y, S), mul(Z, S), Pd);
      glints(o, node, t, cm, under ? 0 : 1);
    }
    // the lobe itself: the wire passes through it
    lo.visible = hang && !o.card;
    if (lo.visible) { const c = place(h, [lobe[0] - sg * .12, lobe[1] + .34, lobe[2] - .12]); setBasis(lo, [.36 * h.s, 0, 0], [0, .36 * h.s, 0], [0, 0, .36 * h.s], c); }
    if (!o.dusted && !under) { const r = hang ? (g.L || 1.6) * .6 : .5; puff(P[0], P[1] - (hang ? r * cm : 0), cm, 10, r); puffed = true; }
  }
  if (puffed) o.dusted = true;
  earsHidden = hidden >= 2 || (hidden === 1 && Math.abs(h.yaw) > .2);
}

// ---------- neck ----------
// the base of the neck from the shoulders (or, without them, from the chin), in source pixels, y up
function torso(t) {
  const h = head, cm = h ? h.cm : 24;
  let N, U, D = 0, ok = false;
  const ps = lastPose;
  if (ps && ps[11] && ps[12] && (ps[11].visibility ?? 1) > .35 && (ps[12].visibility ?? 1) > .35) {
    const A = [ps[12].x * W, -ps[12].y * H], B = [ps[11].x * W, -ps[11].y * H];
    D = Math.hypot(B[0] - A[0], B[1] - A[1]);
    if (D > 4.7 * cm && B[0] > A[0]) {
      U = [(B[0] - A[0]) / D, (B[1] - A[1]) / D]; const V = [-U[1], U[0]];
      const up = .5 * .11 * D + .5 * 2.3 * cm;
      N = [(A[0] + B[0]) / 2 + V[0] * up, (A[1] + B[1]) / 2 + V[1] * up]; ok = true;
    }
  }
  if (h) {
    const chin = [faceEMA[152 * 3], faceEMA[152 * 3 + 1]];
    if (!ok) {              // no shoulders in the picture: below the chin, leaning a little with the head
      const dn = normv([-h.Y[0] * .35, -h.Y[1] * .35 - .65, 0]); U = [-dn[1], dn[0]]; if (U[0] < 0) U = [-U[0], -U[1]];
      const c = place(h, [0, -4, 0]); N = [c[0] + dn[0] * 10.4 * cm, c[1] + dn[1] * 10.4 * cm];
    } else {                // the notch never climbs into the chin
      const V = [-U[1], U[0]], gap = (chin[0] - N[0]) * V[0] + (chin[1] - N[1]) * V[1];
      if (gap < 1.8 * cm) { N[0] -= V[0] * (1.8 * cm - gap); N[1] -= V[1] * (1.8 * cm - gap); }
    }
  }
  if (!N) return null;
  const ang = F('tu', Math.atan2(U[1], U[0]), t, 1, .5);
  return { N: [F('tnx', N[0], t, 1.3, .03), F('tny', N[1], t, 1.3, .03)], U: [Math.cos(ang), Math.sin(ang)], V: [-Math.sin(ang), Math.cos(ang)], cm, z: h ? h.t[2] : 0, pose: ok };
}
// where the neck ends on each side, read from her outline (centimetres from the middle), or a usual neck
function neckHalf(tr, t) {
  const def = 5.2; if (!personM) return [def, def];
  const c = addv([tr.N[0], tr.N[1], 0], [tr.V[0], tr.V[1], 0], 2.5 * tr.cm), out = [];
  for (const sg of [-1, 1]) {
    let w = 0;
    for (let d = 2.5; d <= 8; d += .2) {
      const x = c[0] + sg * tr.U[0] * d * tr.cm, y = c[1] + sg * tr.U[1] * d * tr.cm;
      if (maskAt(personM, x, -y) < .5 || maskAt(hairM, x, -y) > .55) { w = d; break; }
    }
    out.push(F('nh' + sg, w ? clamp(w, 4.2, 6.6) : def, t, .6, .01));
  }
  return out;
}
const _pts = [[], []];
function solveNeck(t, dt) {
  const o = worn.neck; if (!o || !o.ready) return;
  const tr = torso(t); if (!tr) { for (const n of o.nodes) n.visible = false; return; }
  const p = o.p, g = p.g || {}, tn = tune.neck || {}, k = tn.k || 1, cm = tr.cm;
  const U3 = [tr.U[0], tr.U[1], 0], V3 = [tr.V[0], tr.V[1], 0], Z3 = [0, 0, 1];
  const N = [tr.N[0], tr.N[1], tr.z];
  const at = (u, v, w) => [N[0] + (U3[0] * u + V3[0] * v) * cm, N[1] + (U3[1] * u + V3[1] * v) * cm, N[2] + w * cm];
  const L = (p.len || 420) / 10, d = clamp(1.0 + (L - 38) * .55 + (tn.d || 0), .5, 16);
  const [hwL, hwR] = neckHalf(tr, t), hs = 1.5, pp = pop(o, t);
  anchors.neck = [[N[0] - V3[0] * d * cm, -(N[1] - V3[1] * d * cm), 0]];
  // the neck itself, to hide the chain as it goes round
  const topN = head ? place(head, [0, -4.5, -5.2]) : at(0, 9, -5), botN = at(0, -1, -5.6), ax = subv(botN, topN), al = lenv(ax) || 1, ay = mul(ax, 1 / al);
  const axX = normv(crossv(ay, Z3)), axZ = crossv(axX, ay), rad = (hwL + hwR) / 2 * cm * .985;
  setBasis(occ.neck, mul(axX, rad), mul(ay, al), mul(axZ, rad * .92), addv(topN, ax, .5)); occ.neck.visible = true;
  stage.clipNeck = !!personM;
  const a = swing('neck', N[0] / cm, N[1] / cm, 2.2, dt) * .6;
  const shift = Math.sin(a) * Math.min(d, 4) * .45, B = at(shift, -d, .5 + .1 * d);
  if (o.card) {
    const w = (hwL + hwR) * 1.14 * cm * k * pp, node = o.pend; node.visible = true;
    const P0 = at(0, hs - .8, .4), rr = -Math.atan2(U3[1], U3[0]), hh = w * node.userData.ar;
    setCard(node, P0, rr, w, hh, .5, .04);
    dust(o, P0[0] - Math.sin(rr) * .46 * hh, P0[1] - Math.cos(rr) * .46 * hh, cm, 16, 1.3); return;
  }
  // the chain: from the pendant up each side to where the neck meets the shoulder, then round behind
  const gap = (g.inline || 0) * k, pw = g.inline ? 2.3 : 1.8;
  o.chains.forEach((ch, i) => {
    const sg = i ? 1 : -1, hw = sg < 0 ? hwL : hwR, pts = _pts[i]; pts.length = 0;
    const put = (P) => pts.push(new THREE.Vector3(P[0], P[1], P[2]));
    for (let j = 0; j <= 30; j++) {
      const f = j / 30, u = gap + (hw - gap) * f, v = -d + (hs + d) * Math.pow(f, pw);
      put(at(sg * u + shift * Math.pow(1 - f, 1.5), v, lerp(.5 + .1 * d, -2.6, f * f)));
    }
    // round behind the neck: straight back first (nothing moves in the picture), then inward where the neck hides it
    put(at(sg * hw, hs + .1, -4.4)); put(at(sg * hw * .88, hs + .45, -6.4)); put(at(sg * hw * .55, hs + .9, -8.2)); put(at(0, hs + 1.1, -9));
    layChain(ch, pts, (g.link || .16) * cm * Math.max(1, k * .9)); ch.visible = true;
    ch.matrix.identity(); ch.matrixWorldNeedsUpdate = true;
  });
  const node = o.pend; node.visible = true;
  const S = cm * k * pp, tilt = -.16;
  const sa = g.inline ? 0 : a * .7, Y = rotZ(normv([V3[0], V3[1], -Math.sin(tilt)]), sa), X = rotZ(U3, sa), Z = crossv(X, Y);
  setBasis(node, mul(X, S), mul(Y, S), mul(Z, S), [B[0], B[1], B[2] + .15 * cm]);
  const clear = maskAt(hairM, B[0], -B[1]) < .5;        // hair over the pendant: no sparkle through it
  glints(o, node, t, cm, clear ? 1 : 0); if (clear) dust(o, B[0], B[1], cm, 16, 1.3);
}

// ---------- hand ----------
let handCm = 24, bend = 0;
const PN = 96, probe = document.createElement('canvas'); probe.width = PN; probe.height = 6; const pctx = probe.getContext('2d', { willReadFrequently: true });
// read a thin strip across the limb and find, on each side, the sharpest step away from the skin colour (image pixels, y down)
function measureLimb(src, c0, v, u, expW, reach = .78, wmax = 1.45) {
  // reach: how far from the middle an edge may lie (a finger has neighbours close by; a wrist seen near the lens can be much wider)
  const N = PN, span = expW * (2 * reach + .85), thick = expW * .3;
  try {
    pctx.setTransform(v.x * N / span, u.x * 6 / thick, v.y * N / span, u.y * 6 / thick, N / 2 - (c0.x * v.x + c0.y * v.y) * N / span, 3 - (c0.x * u.x + c0.y * u.y) * 6 / thick);
    pctx.drawImage(src, 0, 0, W, H);
    const d = pctx.getImageData(0, 0, N, 6).data, col = [];
    for (let i = 0; i < N; i++) { let r = 0, g = 0, b = 0; for (let j = 0; j < 6; j++) { const o = (j * N + i) * 4; r += d[o]; g += d[o + 1]; b += d[o + 2]; } col.push([r / 6, g / 6, b / 6]); }
    const mid = [0, 0, 0]; let n = 0;
    for (let i = Math.round(N * .4); i < Math.round(N * .6); i++) { mid[0] += col[i][0]; mid[1] += col[i][1]; mid[2] += col[i][2]; n++; }
    mid[0] /= n; mid[1] /= n; mid[2] /= n;
    const dist = col.map((p) => Math.hypot((p[0] - mid[0]) * .9, (p[1] - mid[1]) * 1.2, (p[2] - mid[2]) * .9));
    const perPx = N / span, lo = Math.round(expW * .3 * perPx), hi = Math.min(N / 2 - 3, Math.round(expW * reach * perPx));
    const side = (dir) => {
      let best = 0, at = -1;
      for (let k = lo; k <= hi; k++) { const i = N / 2 + dir * k, g = dist[i + dir * 2] - dist[i - dir]; if (g > best) { best = g; at = i; } }
      if (best < 16) return null;
      const g0 = Math.max(0, dist[at + dir] - dist[at - dir * 2]), g1 = best, g2 = Math.max(0, dist[at + dir * 3] - dist[at]);
      return at + dir * (.5 + (g2 - g0) / ((g0 + g1 + g2) || 1));
    };
    const l = side(-1), r = side(1);
    if (l === null || r === null) return null;
    const w = (r - l) / perPx, off = ((r + l) / 2 - N / 2) / perPx;
    if (w < expW * .66 || w > expW * wmax || Math.abs(off) > expW * .3) return null;
    return { w, off };
  } catch (e) { return null; }
}
function solveHand(hd, label, t) {
  const p = (i) => ({ x: hd[i].x * W, y: hd[i].y * H, z: hd[i].z * W });
  const S3 = (a) => [a.x, -a.y, -(a.z || 0)];                 // picture → scene
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: (a.z || 0) - (b.z || 0) });
  const mix = (a, b, f) => ({ x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), z: lerp(a.z || 0, b.z || 0, f) });
  const len = (a) => Math.hypot(a.x, a.y, a.z || 0);
  const w0 = p(0), m5 = p(5), m9 = p(9), m13 = p(13), m14 = p(14), m17 = p(17);
  const mm = F('hmm', Math.max(len(sub(m5, m17)) / 60, len(sub(w0, m9)) / 92), t, 1, .01), cm = mm * 10;
  handCm = cm; if (!head) { stage.cm = cm; const c = mix(w0, m9, .5); stage.bgU.uFace.value.set(c.x / W, 1 - c.y / H); stage.bgU.uFaceR.value = 6.5 * cm / H; }
  // the normal out of the back of the hand (on the unmirrored frame the tracker's label is the real hand)
  let n = normv(crossv(S3(sub(m5, w0)), S3(sub(m17, w0)))); if (label === 'Right') n = mul(n, -1);
  const src = srcEl();
  const frame = (slot, c0, ax3, expCm, reach, wmax) => {
    // c0: centre on the picture; ax3: the limb's direction in the scene
    const X = normv(ax3), ul = Math.hypot(X[0], X[1]) || 1, u = { x: X[0] / ul, y: -X[1] / ul }, v = { x: -u.y, y: u.x };
    const fit = measureLimb(src, c0, v, u, expCm * cm, reach, wmax);
    const fw = F(slot + 'w', fit ? fit.w : expCm * cm, t, .8, .01), off = F(slot + 'o', fit ? fit.off : 0, t, .8, .01);
    const P = [F(slot + 'x', c0.x + v.x * off, t), -F(slot + 'y', c0.y + v.y * off, t), -(c0.z || 0)];
    const Xs = [F(slot + 'X0', X[0], t, 1.2, 1), F(slot + 'X1', X[1], t, 1.2, 1), F(slot + 'X2', X[2], t, .8, .6)];
    const ns = [F(slot + 'n0', n[0], t, 1, 1), F(slot + 'n1', n[1], t, 1, 1), F(slot + 'n2', n[2], t, 1, 1)];
    const Xn = normv(Xs), Y = normv(addv(ns, Xn, -dotv(ns, Xn))), Z = crossv(Xn, Y);
    dbg[slot] = { fit: !!fit, fw: Math.round(fw), label, back: +Y[2].toFixed(2) };
    return { P, X: Xn, Y, Z, fw, u, v };
  };
  const fin = worn.finger, br = worn.wrist;
  for (const f of occ.fingers) f.visible = false; occ.wrist.visible = false;
  if (fin && fin.ready) {
    const tn = tune.finger || {}, k = tn.k || 1, g = fin.p.g || {}, limb = g.limb || 1.72, pp = pop(fin, t);
    const c0 = mix(m13, m14, clamp(.55 + (tn.u || 0), .2, .95));
    const fr = frame('finger', c0, S3(sub(m14, m13)), limb);
    const node = fin.ring; node.visible = true; anchors.finger = [[fr.P[0], -fr.P[1], 0]];
    if (fin.card) {
      const w = fr.fw * 1.3 * k * pp, hh = w * node.userData.ar * .62;
      setCard(node, fr.P, Math.atan2(fr.u.y, fr.u.x) + Math.PI / 2, w, hh, .5, .66);
    } else {
      const S = fr.fw / limb * k * pp;
      setBasis(node, mul(fr.X, S), mul(fr.Y, S), mul(fr.Z, S), fr.P); glints(fin, node, t, cm, fr.Y[2]);
      // the finger it sits on, and its neighbours, hide the far side of the band
      const r = fr.fw / 2 * .955;
      setBasis(occ.fingers[0], mul(fr.X, 5 * cm), mul(fr.Y, r), mul(fr.Z, r), fr.P); occ.fingers[0].visible = true;
      [[9, 10, 1.06], [17, 18, .86]].forEach(([a, b, kk], i) => {
        const A = p(a), Bq = p(b), c = S3(mix(A, Bq, .5)), X = normv(S3(sub(Bq, A))), Y = normv(addv(fr.Y, X, -dotv(fr.Y, X))), Z = crossv(X, Y);
        setBasis(occ.fingers[i + 1], mul(X, len(sub(Bq, A)) * 1.1), mul(Y, r * kk), mul(Z, r * kk), c); occ.fingers[i + 1].visible = true;
      });
    }
    dust(fin, fr.P[0], fr.P[1], cm, 12, .9);
  }
  if (br && br.ready) {
    const tn = tune.wrist || {}, k = tn.k || 1, g = br.p.g || {}, limb = g.limb || 5.5, pp = pop(br, t);
    const dl = Math.hypot(m9.x - w0.x, m9.y - w0.y) || 1, d0 = { x: (m9.x - w0.x) / dl, y: (m9.y - w0.y) / dl };
    // the forearm rarely continues the hand in a straight line: two strips across it give its true direction
    br.n = (br.n || 0) + 1;
    if (br.n % 3 === 1) {
      const v0 = { x: -d0.y, y: d0.x }, at = (k) => ({ x: w0.x + d0.x * k * cm, y: w0.y + d0.y * k * cm });
      const f1 = measureLimb(src, at(-2), v0, d0, limb * cm, 1.2, 2.1), f2 = measureLimb(src, at(-6), v0, d0, limb * cm * 1.08, 1.2, 2.1);
      if (f1 && f2) bend += (clamp(Math.atan2(f1.off - f2.off, 4 * cm), -.5, .5) - bend) * (br.n === 1 ? 1 : .3);
      else bend *= .9;
    }
    const cb = Math.cos(bend), sb = Math.sin(bend), d = { x: d0.x * cb - d0.y * sb, y: d0.y * cb + d0.x * sb };
    // the band sits just behind the wrist bone; the arm leans toward the camera about as the hand does
    const back = (-2.2 + (tn.u || 0)) * cm, c0 = { x: w0.x + d.x * back, y: w0.y + d.y * back, z: w0.z };
    const fr = frame('wrist', c0, [d.x, -d.y, -(m9.z - w0.z) / dl * .6], limb, 1.2, 2.1);
    const node = br.band; node.visible = true; anchors.wrist = [[fr.P[0], -fr.P[1], 0]];
    if (br.card) {
      const w = fr.fw * 1.18 * k * pp, hh = w * node.userData.ar * .55;
      setCard(node, fr.P, Math.atan2(fr.u.y, fr.u.x) + Math.PI / 2, w, hh, .5, .5);
    } else {
      const S = fr.fw / limb * k * pp, lean = (g.lean || 0) / DEG, c = Math.cos(lean), s = Math.sin(lean);
      // a worn bracelet leans a little: its top slides toward the hand
      const X = addv(mul(fr.X, c), fr.Y, s), Y = addv(mul(fr.Y, c), fr.X, -s);
      setBasis(node, mul(X, S), mul(Y, S), mul(fr.Z, S), fr.P); glints(br, node, t, cm);
      const sw = fr.fw / limb;
      setBasis(occ.wrist, mul(fr.X, 11 * cm), mul(fr.Y, 1.95 * sw * .97), mul(fr.Z, 2.75 * sw * .97), fr.P); occ.wrist.visible = true;
    }
    dust(br, fr.P[0], fr.P[1], cm, 16, 2.6);
  }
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
const needs = () => new Set(Object.keys(chosen).map((k) => NEEDS[k]));
function loadFor(s) {
  const l = [ensure(NEEDS[s])];
  if (NEEDS[s] === 'face' && started) l.push(ensure('hair').catch(() => {}), ensure('person').catch(() => {}));
  if (s === 'neck' && started) l.push(ensure('pose').catch(() => {}));
  return Promise.all(l);
}
function toggle(p) {
  if (!p || !stage) return;
  const s = SLOT[p.type];
  if (chosen[s] === p) { delete chosen[s]; unwear(s); }
  else {
    chosen[s] = p;
    // a set is one face or one hand at a time: keep the tracker light on phones
    for (const k of Object.keys(chosen)) if (NEEDS[k] !== NEEDS[s] && cat !== 'all') { delete chosen[k]; unwear(k); }
    wear(s, p);
    loadFor(s).then(() => { $('#st').textContent = 'المرآة جاهزة'; if (mode === 'photo') detectStill(); }).catch(fail);
  }
  shown();
  if (mode === 'photo') detectStill();
}
// what is on her now, written at the top
function shown() {
  const list = Object.values(chosen);
  $('#now').textContent = list.length ? list.map((x) => x.name).join(' · ') : 'اختاري قطعة';
  const info = $('#info'); if (info) info.textContent = list.length === 1 ? (list[0].metal || '') : '';
  $('#tune').hidden = !list.length;
  renderRail(); hintFor(); goalAt = 0;
}

// ---------- loop ----------
const det = document.createElement('canvas'), dctx = det.getContext('2d', { willReadFrequently: false });
function detSrc(src, max) {
  const s = Math.min(1, max / Math.max(W, H)); const w = Math.round(W * s), h = Math.round(H * s);
  if (det.width !== w || det.height !== h) { det.width = w; det.height = h; }
  dctx.drawImage(src, 0, 0, w, h); return det;
}
let clock = 0; const stamp = () => (clock = Math.max(performance.now(), clock + 1));
function readHand(r) { lastHand = r.landmarks && r.landmarks[0] || null; const h = r.handedness || r.handednesses; if (lastHand && h && h[0] && h[0][0]) handLabel = h[0][0].categoryName; }
function readMasks(d, which) {
  for (const k of which) { if (!T[k]) continue; const m = segment(k, d, stamp()); if (!m) continue; if (k === 'hair') hairM = m; else personM = m; stage.mask(k, m.data, m.w, m.h); }
}
let last = 0, frame = 0, seenAt = 0, slow = 0, started = false, atmoOn = true;
function track(t) {
  const n = needs(), both = n.has('face') && n.has('hand');
  const use = (n.has('face') && T.face) || (n.has('hand') && T.hand);
  if (!use) return;
  const d = detSrc(video, 640);
  if (n.has('face') && T.face && (!both || frame % 2 === 0)) { const r = T.face.detectForVideo(d, stamp()); lastFace = r.faceLandmarks && r.faceLandmarks[0] || null; if (lastFace) seenAt = t; }
  if (n.has('hand') && T.hand && (!both || frame % 2 === 1)) { readHand(T.hand.detectForVideo(d, stamp())); if (lastHand) seenAt = t; }
  if (chosen.neck && T.pose && frame % 3 === 0) { const r = T.pose.detectForVideo(d, stamp()); lastPose = r.landmarks && r.landmarks[0] || null; }
  const every = MOBILE ? 6 : 4;
  if (n.has('face') && lastFace) { if (frame % every === 1) readMasks(d, ['hair']); if (frame % every === 3) readMasks(d, ['person']); }
}
function solve(t, dt) {
  const n = needs();
  for (const k in worn) if (NEEDS[k] === 'face' && !(lastFace && n.has('face'))) for (const nd of worn[k].nodes) nd.visible = false;
  for (const k in worn) if (NEEDS[k] === 'hand' && !(lastHand && n.has('hand'))) for (const nd of worn[k].nodes) nd.visible = false;
  occ.neck.visible = false; occ.lobe[-1].visible = occ.lobe[1].visible = false;
  if (lastFace && n.has('face')) { solveHead(lastFace, t); solveEars(t, dt); solveNeck(t, dt); }
  else { stage.faceMesh.visible = false; occ.skull.visible = false; }
  if (lastHand && n.has('hand')) solveHand(lastHand, handLabel, t);
  else { for (const f of occ.fingers) f.visible = false; occ.wrist.visible = false; }
}
function tick() {
  const t = performance.now(); rawDt = clamp((t - last) / 1000, .008, .6); const dt = Math.min(rawDt, .05); last = t; frame++;   // one clock everywhere (a piece's birth is stamped with the same one)
  const src = srcEl();
  if (src && (mode === 'photo' || video.readyState >= 2)) {
    if (mode === 'live' && video.videoWidth && (video.videoWidth !== W || video.videoHeight !== H)) { W = video.videoWidth; H = video.videoHeight; layout(); }
    readLight(src, t);
    try { if (mode === 'live' && !video.paused) track(t); } catch (e) { if (DEBUG) console.warn(e); }
    try { solve(t, dt); } catch (e) { if (DEBUG) console.warn(e); }
    const nd = needs(), onFace = lastFace && nd.has('face'), onHand = !onFace && lastHand && nd.has('hand');
    stage.bgU.uHasPerson.value = onFace && personM ? 1 : 0;
    const want = !atmoOn ? 0 : onFace ? (personM ? .85 : .5) : onHand ? .55 : 0;
    stage.atmo += (want - stage.atmo) * Math.min(1, dt * 3); stage.motes += ((atmoOn && onFace && personM ? 1 : 0) - stage.motes) * Math.min(1, dt * 1.5);
    frameView(t, dt);
    stage.time += dt; stage.stepParts(dt);
    const t0 = performance.now();
    stage.render({ bare: hide });
    // if the device cannot keep up, draw a little smaller rather than stutter
    if (mode === 'live') { const cost = performance.now() - t0 + (dt > .045 ? 12 : 0); slow = slow * .95 + cost * .05; if (slow > 26 && quality > .5 && frame % 45 === 0) { quality *= .82; slow = 12; } }
    if (mode === 'live' && t - seenAt > 1400 && (lastFace || lastHand)) { lastFace = lastHand = lastPose = null; resetFilt(); }
    hintFor(t);
    if (DEBUG) $('#hint').textContent = JSON.stringify(dbg);
  }
  requestAnimationFrame(tick);
}
let hintAt = 0, tipAt = 0;
function hintFor(t = performance.now()) {
  if (t - hintAt < 500) return; hintAt = t;
  const n = needs(); let h = '';
  if (!n.size) h = 'اختاري قطعة من الأسفل';
  else if (n.has('hand') && !T.hand || n.has('face') && !T.face || busy > 0) h = 'لحظة ونجهز المرآة';
  else if (mode === 'idle') h = '';
  else if (n.has('face') && !lastFace) h = mode === 'photo' ? 'لم نجد وجها واضحا في هذه الصورة جربي صورة أخرى' : (chosen.ear ? 'قربي وجهك وأظهري الأذن' : 'أظهري الوجه والرقبة');
  else if (n.has('hand') && !lastHand) h = mode === 'photo' ? 'لم نجد يدا واضحة في هذه الصورة جربي صورة أخرى' : 'أظهري ظهر يدك والأصابع متباعدة';
  else if (chosen.ear && earsHidden) h = 'ارفعي شعرك عن أذنك ليظهر الحلق';
  else if (mode === 'live' && chosen.neck && anchors.neck && anchors.neck[0] && (anchors.neck[0][1] > H - 4 || view.oy + anchors.neck[0][1] * view.sc > freeArea().y1 - 6)) h = 'أبعدي الجوال قليلا ليظهر العقد';
  else if (!tipAt) tipAt = t;
  if (!h && tipAt && t - tipAt < 5200) h = 'اسحبي القطعة لتضبطي مكانها';
  else if (!h && tipAt && t - tipAt < 10400) h = 'اضغطي مطولا على الصورة لتري الفرق';
  $('#hint').textContent = h;
}

// ---------- camera ----------
function toast(msg) { $('#err-t').textContent = msg; $('#err').classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => $('#err').classList.remove('on'), 5000); }
// nothing on the screen yet: say what happened and leave two ways forward, for as long as she needs
function fail(e) {
  const denied = e && e.name === 'NotAllowedError', none = e && (e.name === 'NotFoundError' || e.name === 'OverconstrainedError');
  const msg = denied ? 'الكاميرا غير مسموحة لهذه الصفحة اسمحي بها من إعدادات المتصفح ثم حاولي مرة أخرى' : none ? 'لم نجد كاميرا في هذا الجهاز' : 'تعذر تشغيل المرآة هنا';
  const st = $('#state');
  if (st && mode === 'idle') { $('#state-t').textContent = msg; st.hidden = false; } else toast(msg + ' جربي على صورة من جهازك');
  if (DEBUG) console.error(e);
}
const clearState = () => { const st = $('#state'); if (st) st.hidden = true; };
async function getStream() {
  const hd = { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 } };
  try { return await navigator.mediaDevices.getUserMedia({ audio: false, video: hd }); }
  catch (e) { if (e && e.name === 'NotAllowedError') throw e; return navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing } }); }
}
function fresh() { lastFace = lastHand = lastPose = null; hairM = personM = null; stage.clearMasks(); resetFilt(); light.seen = false; light.at = -1e9; }
async function startCamera() {
  if (video.srcObject) video.srcObject.getTracks().forEach((t) => t.stop());
  video.srcObject = await getStream(); video.muted = true; video.play().catch(() => {});
  mode = 'live'; still = null; fileVideo = false; fresh(); stage.setSource(video, true); layout();
  document.body.dataset.mode = 'live'; clearState(); acts();
  try { const d = await navigator.mediaDevices.enumerateDevices(); cams = d.filter((x) => x.kind === 'videoinput').length || 1; acts(); } catch (e) {}
}
async function startFile(url) {       // a video file instead of the camera (for testing the mirror on footage)
  const blob = await (await fetch(url)).blob(); video.srcObject = null; video.src = URL.createObjectURL(blob); video.loop = true; video.muted = true;
  await new Promise((ok) => { video.onloadeddata = ok; });
  mode = 'live'; fileVideo = true; still = null; fresh(); W = video.videoWidth; H = video.videoHeight; stage.setSource(video, true); layout(); document.body.dataset.mode = 'live'; clearState(); acts();
  if (!q.has('paused')) video.play().catch(() => {});
}
async function begin(photo) {
  if (!stage) { fail(); return; }
  if (!started) { started = true; requestAnimationFrame(tick); }
  $('#gate').style.display = 'none';
  const n = Object.keys(chosen); (n.length ? n : ['ear']).forEach((s) => loadFor(s).catch(fail));
  if (photo) { $('#file').click(); return; }
  try { if (q.get('video')) await startFile(q.get('video')); else { video.muted = true; video.play().catch(() => {}); await startCamera(); } } catch (e) { fail(e); }
}
$('#b-start').addEventListener('click', () => begin(false));
$('#b-start-photo').addEventListener('click', () => begin(true));
// the two side buttons always say where they lead
let cams = 2;
function acts() {
  const set = (id, txt) => { const b = $(id), svg = b.querySelector('svg'); b.textContent = txt; if (svg) b.prepend(svg); };
  set('#b-photo', mode === 'photo' ? 'صورة أخرى' : 'على صورة');
  set('#b-flip', mode === 'photo' ? 'الكاميرا' : facing === 'user' ? 'الكاميرا الخلفية' : 'الكاميرا الأمامية');
  $('#b-flip').hidden = mode === 'live' && (cams < 2 || fileVideo);
}
$('#b-flip').addEventListener('click', () => {
  if (mode === 'photo') { startCamera().catch(fail); return; }
  const back = () => { facing = facing === 'user' ? 'environment' : 'user'; };
  back(); startCamera().catch(() => { back(); toast('تعذر تشغيل هذه الكاميرا'); startCamera().catch(fail); });
});
$('#b-photo').addEventListener('click', () => $('#file').click());
async function usePhoto(im) {
  if (video.srcObject) video.srcObject.getTracks().forEach((t) => t.stop()); video.srcObject = null;
  still = im; W = im.naturalWidth; H = im.naturalHeight; mode = 'photo'; fileVideo = false; document.body.dataset.mode = 'photo';
  fresh(); stage.setSource(im, false); layout(); clearState(); acts();
  if (!started) { started = true; requestAnimationFrame(tick); }
  await detectStill();
}
$('#file').addEventListener('change', async (e) => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  try { const im = new Image(); im.src = URL.createObjectURL(f); await im.decode(); await usePhoto(im); }
  catch (er) { toast('تعذر فتح هذه الصورة جربي صورة أخرى'); }
  e.target.value = '';
});
{ const b = $('#b-retry'); if (b) b.addEventListener('click', () => { clearState(); begin(false); }); const c = $('#b-state-photo'); if (c) c.addEventListener('click', () => $('#file').click()); }
// one picture, read until the trackers settle on it (a photo, or a paused frame of a film)
let stillRun = 0, busy = 0;
async function detectStill() { busy++; try { await readStill(); } finally { busy--; } }
async function readStill() {
  const run = ++stillRun, src = srcEl(); if (!src) return;
  const n = needs(); lastFace = lastHand = lastPose = null; resetFilt();
  for (const k of (n.size ? n : new Set(['face']))) {
    try {
      const l = await ensure(k); if (run !== stillRun) return; const d = detSrc(src, 1280);
      for (let i = 0; i < 3; i++) { const r = l.detectForVideo(d, stamp() + 30); clock += 30; if (k === 'face') lastFace = r.faceLandmarks && r.faceLandmarks[0] || null; else readHand(r); }
    } catch (e) { fail(e); }
  }
  if (lastFace) {
    try { await ensure('hair'); if (run !== stillRun) return; readMasks(detSrc(src, 1024), ['hair']); } catch (e) {}
    { try { await ensure('person'); if (run !== stillRun) return; readMasks(detSrc(src, 1024), ['person']); } catch (e) {} }
    if (chosen.neck) { try { const l = await ensure('pose'); if (run !== stillRun) return; const d = detSrc(src, 1024); for (let i = 0; i < 3; i++) { const r = l.detectForVideo(d, stamp() + 30); clock += 30; lastPose = r.landmarks && r.landmarks[0] || null; } } catch (e) {} }
  }
  for (const k in worn) { worn[k].born = performance.now(); worn[k].dusted = false; }
  seenAt = performance.now() + 1e9;
}

// ---------- touch: drag a piece to where it sits on you, hold to compare ----------
const toSrc = (e) => { const r = cv.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * W; if (mirror()) x = W - x; return [x, (e.clientY - r.top) / r.height * H]; };
let grab = null, holdT = 0, pinch = null; const touches = new Map();
const nearest = (x, y, lim) => { let best = null, side = 1, bd = lim; for (const s of Object.keys(chosen)) for (const a of anchors[s] || []) { const d = Math.hypot(a[0] - x, a[1] - y); if (d < bd) { bd = d; best = s; side = a[2] || 1; } } return [best, side]; };
const sizeBy = (s, f) => { if (!s) return; const o = tune[s] || (tune[s] = {}); o.k = clamp((o.k || 1) * f, .6, 1.6); };
const holdOff = () => { hide = false; document.body.classList.remove('bare'); clearTimeout(holdT); };
cv.addEventListener('pointerdown', (e) => {
  const [x, y] = toSrc(e), cm = stage.cm, [best, side] = nearest(x, y, 9 * cm);
  touches.set(e.pointerId, [e.clientX, e.clientY]);
  if (touches.size === 2) {        // two fingers: open or close them to size the piece
    const [a, b] = [...touches.values()], keys = Object.keys(chosen);
    const s = (grab && grab.s) || best || keys[0]; clearTimeout(holdT); holdOff();
    pinch = s ? { s, d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, k: (tune[s] && tune[s].k) || 1 } : null; grab = null; return;
  }
  grab = { s: best, x, y, moved: false, side };
  clearTimeout(holdT); holdT = setTimeout(() => { if (grab && !grab.moved && Object.keys(chosen).length) { hide = true; document.body.classList.add('bare'); } }, 380);
  try { cv.setPointerCapture(e.pointerId); } catch (er) {}
});
cv.addEventListener('pointermove', (e) => {
  if (touches.has(e.pointerId)) touches.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinch && touches.size >= 2) { const [a, b] = [...touches.values()], o = tune[pinch.s] || (tune[pinch.s] = {}); o.k = clamp(pinch.k * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d, .6, 1.6); return; }
  if (!grab || hide) return;
  const [x, y] = toSrc(e), dx = x - grab.x, dy = y - grab.y;
  if (!grab.moved && Math.hypot(dx, dy) * sc < 9) return;
  grab.moved = true; clearTimeout(holdT); if (!grab.s) return;
  grab.x = x; grab.y = y; const s = grab.s, o = tune[s] || (tune[s] = {}), cm = stage.cm;
  if (s === 'ear' && head) {       // on the head's own axes, the same for both ears
    const d = [dx, -dy, 0], lx = dotv(d, head.X) / head.s, ly = dotv(d, head.Y) / head.s;
    o.x = clamp((o.x || 0) + lx * grab.side, -1.6, 1.6); o.y = clamp((o.y || 0) + ly, -2.4, 2.4);
  } else if (s === 'neck') o.d = clamp((o.d || 0) + dy / cm, -6, 12);
  else if (s === 'finger' && lastHand) { const a = lastHand[13], b = lastHand[14], ux = (b.x - a.x) * W, uy = (b.y - a.y) * H, l2 = ux * ux + uy * uy || 1; o.u = clamp((o.u || 0) + (dx * ux + dy * uy) / l2, -.35, .4); }
  else if (s === 'wrist' && lastHand) { const a = lastHand[0], b = lastHand[9], ux = (b.x - a.x) * W, uy = (b.y - a.y) * H, l = Math.hypot(ux, uy) || 1; o.u = clamp((o.u || 0) + (dx * ux + dy * uy) / l / cm, -4, 3); }
});
const drop = (e) => { if (e) touches.delete(e.pointerId); if (pinch && touches.size < 2) { pinch = null; saveTune(); } if (grab && grab.moved && grab.s) { saveTune(); tipAt = tipAt || 1; } grab = null; holdOff(); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
cv.addEventListener('wheel', (e) => { e.preventDefault(); const [x, y] = toSrc(e), [s] = nearest(x, y, 1e9); sizeBy(s, e.deltaY < 0 ? 1.04 : 1 / 1.04); clearTimeout(sizeBy.t); sizeBy.t = setTimeout(saveTune, 400); }, { passive: false });
// the same from the keyboard: arrows move what is worn, plus and minus size it
addEventListener('keydown', (e) => {
  if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !Object.keys(chosen).length) return;
  const k = { ArrowUp: 'up', ArrowDown: 'down', '+': 'big', '=': 'big', '-': 'small', _: 'small' }[e.key]; if (!k) return;
  e.preventDefault(); nudge(k);
});
cv.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------- fine tune buttons ----------
$('#tune').addEventListener('click', (e) => {
  const b = e.target.closest('[data-t]'); if (!b) return; const k = b.dataset.t;
  if (k === 'light') { atmoOn = !atmoOn; b.setAttribute('aria-pressed', atmoOn); return; }
  nudge(k);
});
function nudge(k) {
  for (const s of Object.keys(chosen)) {
    const o = tune[s] || (tune[s] = {}); const dir = k === 'up' ? 1 : k === 'down' ? -1 : 0;
    if (dir) { if (s === 'ear') o.y = clamp((o.y || 0) + dir * .15, -2.4, 2.4); else if (s === 'neck') o.d = clamp((o.d || 0) - dir * .3, -6, 12); else if (s === 'finger') o.u = clamp((o.u || 0) - dir * .04, -.35, .4); else o.u = clamp((o.u || 0) - dir * .25, -4, 3); }
    if (k === 'big') o.k = Math.min(1.6, (o.k || 1) * 1.06); if (k === 'small') o.k = Math.max(.6, (o.k || 1) / 1.06);
    if (k === 'reset') delete tune[s];
  }
  saveTune();
}

// ---------- the photo: the same scene drawn again at full resolution ----------
let lastBlob = null;
function capture(o = {}) {
  const long = Math.max(W, H), live = mode === 'live';
  let s = live ? Math.min(2, 3840 / long) : Math.min(4096 / long, Math.max(1, 2160 / long));
  // a phone that once failed to draw this large is not asked again
  if (MOBILE) { if (localStorage.getItem('mirah.cap') === 'trying') s = Math.min(s, 1920 / long); else localStorage.setItem('mirah.cap', 'trying'); }
  const k0 = stage.k; let c = null;
  try {
    stage.size(W, H, s); stage.render({ bare: !!o.bare });
    const gl = stage.r.getContext(), bw = gl.drawingBufferWidth, bh = gl.drawingBufferHeight;
    c = document.createElement('canvas'); c.width = bw; c.height = bh; const x = c.getContext('2d');
    if (mirror()) { x.translate(bw, 0); x.scale(-1, 1); }
    x.drawImage(cv, 0, 0, bw, bh); x.setTransform(1, 0, 0, 1, 0, 0);
    if (!o.plain) {        // a quiet signature: the pieces and the mirror
      const names = Object.values(chosen).map((p) => p.name).join(' · '), u = Math.max(bw, bh) / 100;
      const g = x.createLinearGradient(0, bh - u * 9, 0, bh); g.addColorStop(0, 'rgba(2,18,20,0)'); g.addColorStop(1, 'rgba(2,18,20,.62)');
      x.fillStyle = g; x.fillRect(0, bh - u * 9, bw, u * 9); x.direction = 'rtl'; x.textBaseline = 'alphabetic';
      x.fillStyle = '#f2ecdd'; x.font = `600 ${u * 2.1}px "Noto Naskh Arabic", serif`; x.textAlign = 'right'; x.fillText(names, bw - u * 2.4, bh - u * 2.4);
      x.fillStyle = '#e6d09c'; x.font = `500 ${u * 1.5}px "IBM Plex Sans Arabic", sans-serif`; x.textAlign = 'left'; x.fillText('مِرآة كُن', u * 2.4, bh - u * 2.4);
    }
  } finally { stage.size(W, H, k0 || viewK()); stage.render({ bare: hide }); }
  if (!c) return Promise.resolve(null);
  if (MOBILE) localStorage.setItem('mirah.cap', 'ok');
  return new Promise((ok) => c.toBlob((b) => ok({ b, w: c.width, h: c.height }), 'image/jpeg', .94));
}
$('#b-shot').addEventListener('click', async () => {
  document.body.classList.add('flash'); setTimeout(() => document.body.classList.remove('flash'), 260);
  let r = null; try { r = await capture(); } catch (e) { if (DEBUG) console.warn(e); }
  if (!r || !r.b) { toast('تعذر حفظ الصورة حاولي مرة أخرى'); return; }
  lastBlob = r.b;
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
  if (!stage) { $('#st').textContent = 'هذا المتصفح لا يدعم المرآة جربي متصفحا أحدث'; return; }
  mkOcc();
  onProgress((f) => { const w = Math.round(100 * f) + '%'; $('#prog').style.width = w; const l = $('#load'); if (l) { $('#load-i').style.width = w; l.classList.toggle('on', f < 1 && started); } });
  const mine = await customPieces();
  const sid = q.get('s'); const shared = sid ? await sharedPiece(sid) : null;
  PIECES = [...(shared ? [shared] : []), ...mine, ...PIECES];
  const want = shared ? shared.id : (q.get('custom') || q.get('p'));
  renderCats(); renderRail();
  const first = PIECES.find((p) => p.id === want) || PIECES.find((p) => p.type === (q.get('type') || 'earrings'));
  if (first) toggle(first);
  if (shared) { const b = $('#gate-brand'); if (b && shared.brand) b.textContent = shared.brand; const h = $('#gate-h'); if (h) h.textContent = `جربي ${shared.name} قبل أن تصل`; }
  layout();
  // download the engine in the background while she reads the first screen (no CPU work yet)
  wasmBuf().catch(() => {}); modelBuf(first && NEEDS[SLOT[first.type]] || 'face').catch(() => {});
  window.__mirah = {
    chosen, worn, dbg, light, stage, tune, anchors, T, get head() { return head; }, get face() { return lastFace; }, get hand() { return lastHand; }, get pose() { return lastPose; }, get hair() { return hairM; }, get person() { return personM; }, get busy() { return busy > 0; },
    ensure, detectStill, capture, usePhoto, toggle: (id) => toggle(PIECES.find((p) => p.id === id)),
    async photo(url) { const im = new Image(); im.crossOrigin = 'anonymous'; im.src = url; await im.decode(); $('#gate').style.display = 'none'; await usePhoto(im); },
    async seek(sec) { video.pause(); await new Promise((ok) => { video.onseeked = ok; video.currentTime = sec; }); await new Promise((ok) => setTimeout(ok, 200)); mode = 'photo'; still = video; stage.video.needsUpdate = true; await detectStill(); },
    set atmo(v) { atmoOn = !!v; }, set quality(v) { quality = v; layout(); }, set bare(v) { hide = !!v; }, set dust(v) { noDust = !v; },
  };
})();

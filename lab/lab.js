// «معمل المِرآة» — shop photos in, real-scale 3D piece out (try-on, Snapchat, store).
// Two engines:
//   1) parametric: reads the piece's shape from the front photo (computer vision, on this device, free, instant)
//      and builds an exact family model (hoops, cuffs, bangles, rings) at its true size in mm.
//   2) AI: sends 1-5 photos to fal.ai (Rodin v2 or Hunyuan) through our server relay, loads the mesh,
//      then normalises it to the try-on frame and real size.
// Output frame (shared with the try-on page, units = metres):
//   earrings: X forward, Y up, Z out of the ear, origin = lobe (hang point at the top)
//   bracelet: ring axis Z, opening on -Y (palm side), origin = centre
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { USDZExporter } from 'three/addons/exporters/USDZExporter.js';
import { buildCTube, metalMaterial, METALS } from '../ciro.js';

const $ = (s) => document.querySelector(s);
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const t0 = performance.now();
function log(m) { const el = $('#log'); el.textContent += ((performance.now() - t0) / 1000).toFixed(1) + 's  ' + m + '\n'; el.scrollTop = 1e9; }
const TYPE_AR = { earrings: 'أقراط', bracelet: 'سوار', ring: 'خاتم', pendant: 'قلادة / تعليقة' };
const ANCHOR = { earrings: 'ears', bracelet: 'wrist' };   // ring + pendant: export only for now

/* ---------------- gate ---------------- */
let PASS = localStorage.getItem('mirror-lab-pass') || '';
async function checkPass(p) {
  if (LOCAL) return true;
  const r = await fetch('/api/to3d', { headers: { 'x-lab-pass': p } });
  return r.status !== 401;            // 400 (no id) or 503 (no key yet) both mean the code is right
}
async function enter(p) {
  $('#enter').disabled = true;
  try {
    if (await checkPass(p)) { PASS = p; localStorage.setItem('mirror-lab-pass', p); $('#gate').style.display = 'none'; return true; }
    $('#pass').value = ''; $('#pass').placeholder = 'الرمز غير صحيح';
  } catch (e) { $('#pass').placeholder = 'تعذّر الاتصال، حاولي مجدداً'; }
  finally { $('#enter').disabled = false; }
  return false;
}
$('#enter').addEventListener('click', () => enter($('#pass').value.trim()));
$('#pass').addEventListener('keydown', (e) => { if (e.key === 'Enter') enter($('#pass').value.trim()); });
if (PASS || LOCAL) enter(PASS);

/* ---------------- viewer ---------------- */
const canvas = $('#view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
const cam = new THREE.PerspectiveCamera(30, 1, 0.001, 10);
cam.position.set(0.06, 0.04, 0.16);
const controls = new OrbitControls(cam, canvas);
controls.enableDamping = true;
const key = new THREE.DirectionalLight(0xfff1dc, 1.6); key.position.set(0.2, 0.4, 0.3); scene.add(key);

// guides: a wrist (for cuffs) and an ear lobe marker (for earrings), real size
const guideMat = new THREE.MeshBasicMaterial({ color: 0xc9a27a, transparent: true, opacity: 0.18, depthWrite: false });
const guides = {
  wrist: (() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.09, 48, 1, true), guideMat); m.scale.set(0.027, 1, 0.021); m.rotation.x = Math.PI / 2; return m; })(),
  ears: (() => {
    const g = new THREE.Group();
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.006, 24, 16), guideMat); g.add(lobe);
    const ear = new THREE.Mesh(new THREE.CircleGeometry(1, 40), guideMat); ear.scale.set(0.018, 0.032, 1); ear.position.set(0, 0.024, -0.002); g.add(ear);
    return g;
  })(),
};
let guideOn = false;
scene.add(guides.wrist, guides.ears);

// export root > fit (position + scale) > rot (orientation) > raw mesh
const root = new THREE.Group(); scene.add(root);
const fit = new THREE.Group(); root.add(fit);
const rot = new THREE.Group(); fit.add(rot);
let raw = null, rawIsAI = false, rawMaterials = null, metalized = false;

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight || 520;
  renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(canvas); resize();
(function loop() { requestAnimationFrame(loop); controls.update(); renderer.render(scene, cam); })();

/* ---------------- state ---------------- */
const imgs = [];          // { file, url, data (jpeg dataURL ≤1024 px) }
let readout = null;       // last computer-vision reading
const typeSel = $('#type'), metalSel = $('#metal'), mmIn = $('#mm');
const type = () => typeSel.value;
const anchorOf = () => ANCHOR[type()] || null;

function setButtons() {
  const has = imgs.length > 0;
  $('#analyze').disabled = !has;
  $('#build-param').disabled = !readout || !readout.ring;
  $('#build-ai').disabled = !has; $('#build-draft').disabled = !has;
  const built = !!raw;
  $('#dl-glb').disabled = !built; $('#dl-usdz').disabled = !built;
  $('#try').disabled = !built || !anchorOf();
  $('#try').textContent = built && !anchorOf() ? 'التجربة لهذا النوع قريباً (صدّري الملف)' : 'جرّبيها لبساً الآن';
}

/* ---------------- photos ---------------- */
function toJpeg(file, max = 1024) {
  return new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => {
      const s = Math.min(1, max / Math.max(im.width, im.height));
      const c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      ok({ data: c.toDataURL('image/jpeg', 0.88), img: im });
    };
    im.onerror = no; im.src = URL.createObjectURL(file);
  });
}
async function addFiles(list) {
  for (const f of list) {
    if (!f.type.startsWith('image/') || imgs.length >= 5) continue;
    const { data, img } = await toJpeg(f);
    imgs.push({ file: f, data, img });
  }
  drawThumbs(); setButtons();
  if (imgs.length && !readout) analyze();
}
function drawThumbs() {
  const t = $('#thumbs'); t.innerHTML = '';
  imgs.forEach((x, i) => {
    const im = document.createElement('img'); im.src = x.data; im.title = i === 0 ? 'الصورة الأساسية (اضغطي لحذفها)' : 'اضغطي لحذفها';
    if (i === 0) im.style.outline = '2px solid var(--gold)';
    im.addEventListener('click', () => { imgs.splice(i, 1); readout = null; drawThumbs(); setButtons(); });
    t.appendChild(im);
  });
}
const drop = $('#drop'), files = $('#files');
drop.addEventListener('click', () => files.click());
files.addEventListener('change', () => { addFiles([...files.files]); files.value = ''; });
['dragenter', 'dragover'].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (ev) => addFiles([...ev.dataTransfer.files]));

/* ---------------- computer vision: read the piece from the front photo ---------------- */
function otsu(vals) {
  const hist = new Array(256).fill(0); vals.forEach((v) => hist[Math.min(255, v | 0)]++);
  const n = vals.length; let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sB = 0, wB = 0, best = 0, th = 30;
  for (let i = 0; i < 256; i++) {
    wB += hist[i]; if (!wB) continue; const wF = n - wB; if (!wF) break;
    sB += i * hist[i]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) ** 2;
    if (v > best) { best = v; th = i; }
  }
  return th;
}
function rgb2hsv(r, g, b) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0; if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  return [h, mx ? d / mx : 0, mx];
}
function analyze() {
  const im = imgs[0].img; const S = 420;
  const s = S / Math.max(im.width, im.height), W = Math.round(im.width * s), H = Math.round(im.height * s);
  const c = $('#photo'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, 0, 0, W, H);
  const px = g.getImageData(0, 0, W, H).data;
  // background = median colour of the border
  const br = [], bg_ = [], bb = [];
  for (let x = 0; x < W; x++) for (const y of [0, 1, H - 2, H - 1]) { const i = (y * W + x) * 4; br.push(px[i]); bg_.push(px[i + 1]); bb.push(px[i + 2]); }
  for (let y = 0; y < H; y++) for (const x of [0, 1, W - 2, W - 1]) { const i = (y * W + x) * 4; br.push(px[i]); bg_.push(px[i + 1]); bb.push(px[i + 2]); }
  const med = (a) => a.sort((p, q) => p - q)[a.length >> 1];
  const bg = [med(br), med(bg_), med(bb)];
  const dist = new Float32Array(W * H), vals = [];
  for (let i = 0; i < W * H; i++) { const d = Math.hypot(px[i * 4] - bg[0], px[i * 4 + 1] - bg[1], px[i * 4 + 2] - bg[2]); dist[i] = d; vals.push(Math.min(255, d)); }
  const th = Math.max(18, otsu(vals) * 0.8);
  let mask = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) mask[i] = dist[i] > th ? 1 : 0;
  // close small holes (highlights that match the background): one dilate + one erode
  const morph = (m, dil) => { const o = new Uint8Array(W * H); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; let a = dil ? 0 : 1; for (const d of [0, -1, 1, -W, W]) { if (dil) a |= m[i + d]; else a &= m[i + d]; } o[i] = a; } return o; };
  mask = morph(morph(mask, true), false);
  // largest connected component
  const lab = new Int32Array(W * H); let best = 0, bestN = 0, id = 0; const q = new Int32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    if (!mask[i] || lab[i]) continue; id++; let h = 0, t = 0; q[t++] = i; lab[i] = id; let n = 0;
    while (h < t) { const j = q[h++]; n++; const x = j % W; for (const k of [j - 1, j + 1, j - W, j + W]) { if (k < 0 || k >= W * H) continue; if ((k === j - 1 && x === 0) || (k === j + 1 && x === W - 1)) continue; if (mask[k] && !lab[k]) { lab[k] = id; q[t++] = k; } } }
    if (n > bestN) { bestN = n; best = id; }
  }
  if (!best || bestN < W * H * 0.01) { readout = null; $('#read').innerHTML = '<span class="bad">ما قدرت أفصل القطعة عن الخلفية.</span> صوّريها على خلفية فاتحة سادة، أو استخدمي بناء الذكاء الاصطناعي.'; setButtons(); return; }
  let x0 = W, y0 = H, x1 = 0, y1 = 0, cr = 0, cg = 0, cb = 0, cn = 0; const H6 = [0, 0, 0];
  for (let i = 0; i < W * H; i++) if (lab[i] === best) {
    const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    const r = px[i * 4], gg = px[i * 4 + 1], b = px[i * 4 + 2]; const [hh, ss, vv] = rgb2hsv(r, gg, b);
    if (vv > 0.18 && vv < 0.97) { cr += r; cg += gg; cb += b; cn++; }
    if (vv > 0.2 && vv < 0.97) { if (ss < 0.16) H6[2]++; else if (hh < 22 || hh > 340) H6[1]++; else if (hh < 60) H6[0]++; else H6[2]++; }
  }
  const metal = H6[0] >= H6[1] && H6[0] >= H6[2] ? 'gold' : H6[1] > H6[2] ? 'rose' : 'white';
  // polar profile from the box centre
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 2;
  const N = 180, inner = new Float32Array(N), outer = new Float32Array(N), hit = new Uint8Array(N);
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2, dx = Math.cos(a), dy = -Math.sin(a);   // y up
    let first = -1, last = -1;
    for (let r = 0; r < R; r += 0.5) { const x = Math.round(cx + dx * r), y = Math.round(cy + dy * r); if (x < 0 || y < 0 || x >= W || y >= H) break; if (lab[y * W + x] === best) { if (first < 0) first = r; last = r; } }
    if (first >= 0) { hit[k] = 1; inner[k] = first; outer[k] = last; }
  }
  const hitAngles = [...hit].filter(Boolean).length;
  const meanIn = inner.reduce((s, v, k) => s + (hit[k] ? v : 0), 0) / Math.max(1, hitAngles);
  const meanOut = outer.reduce((s, v, k) => s + (hit[k] ? v : 0), 0) / Math.max(1, hitAngles);
  const isRing = meanIn > meanOut * 0.25 && hitAngles > N * 0.45;
  // the opening: longest run of empty angles (wraps round)
  let gapRun = 0, gapMid = 0;
  for (let k = 0; k < N; k++) { if (hit[k]) continue; let n = 0; while (n < N && !hit[(k + n) % N]) n++; if (n > gapRun) { gapRun = n; gapMid = k + n / 2; } if (n >= N) break; }
  const gapRay = gapRun < 4 ? 0 : (gapRun / N) * 360;   // empty rays (corrected below for the end caps)
  const gapAtDeg = ((gapMid / N) * 360) % 360;
  // centre-line semi-axes and tube radius (px), from rays near horizontal / vertical
  const near = (deg) => { let s = 0, n = 0; for (let k = 0; k < N; k++) { const a = (k / N) * 360; const d = Math.min(Math.abs(a - deg), 360 - Math.abs(a - deg)); if (d < 25 && hit[k]) { s += (inner[k] + outer[k]) / 2; n++; } } return n ? s / n : null; };
  const ax = [near(0), near(180)].filter((v) => v != null), ay = [near(90), near(270)].filter((v) => v != null);
  const mid = (meanIn + meanOut) / 2;
  const aPx = ax.length ? ax.reduce((p, q2) => p + q2) / ax.length : mid, bPx = ay.length ? ay.reduce((p, q2) => p + q2) / ay.length : mid;
  const rPx = Math.max(1, (meanOut - meanIn) / 2);
  // the model's end caps bulge 0.37 r past the cut: widen the centre-line opening so the VISIBLE gap matches the photo
  const gapDeg = gapRay ? Math.min(300, gapRay + 2 * THREE.MathUtils.radToDeg(Math.atan((0.37 * rPx) / Math.max(1, (meanIn + meanOut) / 2)))) : 0;
  const bigPx = Math.max(x1 - x0, y1 - y0);
  const mm = parseFloat(mmIn.value) || 31, mmPerPx = mm / bigPx;
  const outerMM = bigPx * mmPerPx;
  let guess = 'pendant';
  if (isRing) guess = outerMM <= 26 && !gapDeg ? 'ring' : outerMM < 48 ? 'earrings' : 'bracelet';
  // confidence: background separation + how round/clean the profile is
  const sep = Math.min(1, th / 60), clean = isRing ? Math.min(1, hitAngles / (N - gapRun + 1)) : 0.4;
  const conf = Math.round(100 * (0.5 * sep + 0.5 * clean));
  readout = { ring: isRing, gapDeg, gapAtDeg, aPx, bPx, rPx, bigPx, metal, guess, conf, box: [x0, y0, x1, y1], cx, cy };
  // overlay: piece tinted, fitted centre-line, opening wedge
  const ov = g.getImageData(0, 0, W, H);
  for (let i = 0; i < W * H; i++) if (lab[i] === best) { ov.data[i * 4] = ov.data[i * 4] * 0.6 + 185 * 0.4; ov.data[i * 4 + 1] = ov.data[i * 4 + 1] * 0.6 + 138 * 0.4; ov.data[i * 4 + 2] *= 0.6; }
  g.putImageData(ov, 0, 0);
  g.strokeStyle = '#121110'; g.lineWidth = 1.5; g.setLineDash([4, 3]);
  if (isRing) { g.beginPath(); g.ellipse(cx, cy, aPx, bPx, 0, 0, Math.PI * 2); g.stroke(); }
  if (gapDeg) { g.setLineDash([]); g.strokeStyle = '#a23b2a'; g.lineWidth = 2; const a = -gapAtDeg * Math.PI / 180; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); }
  $('#cmp').hidden = false;
  typeSel.value = guess; metalSel.value = metal;
  const tubeMM = (rPx * 2 * mmPerPx).toFixed(1);
  $('#read').innerHTML = isRing
    ? `النوع: <b>${TYPE_AR[guess]}</b> · المعدن: <b>${METALS[metal].label}</b><br>الشكل: حلقة ${gapDeg ? `مفتوحة بفتحة <b>${Math.round(gapDeg)}°</b>` : '<b>مغلقة</b>'} · سماكة الأنبوب <b>${tubeMM} مم</b> · العرض <b>${outerMM.toFixed(1)} مم</b><br>الثقة: <b class="${conf > 65 ? 'ok' : 'bad'}">${conf}%</b>${conf > 65 ? ' · القالب الدقيق جاهز' : ' · الخلفية أو الزاوية تحتاج صورة أوضح'}<br><small>القياس الحقيقي من الحقل «أكبر بُعد خارجي». عدّليه وأعيدي القراءة إذا تغيّر.</small>`
    : `النوع المتوقع: <b>${TYPE_AR[guess]}</b> · المعدن: <b>${METALS[metal].label}</b><br>هذا الشكل ليس من عائلة الحلقات، فالقالب الفوري لا يناسبه. استخدمي <b>مجسم الذكاء الاصطناعي</b> مع ٢ إلى ٥ صور من زوايا مختلفة.`;
  log(`read: ${guess} ${metal} ring=${isRing} gap=${Math.round(gapDeg)}°@${Math.round(gapAtDeg)}° a=${aPx.toFixed(1)} b=${bPx.toFixed(1)} r=${rPx.toFixed(1)}px th=${th.toFixed(0)} conf=${conf}`);
  setButtons();
}
$('#analyze').addEventListener('click', () => imgs.length && analyze());
mmIn.addEventListener('change', () => imgs.length && analyze());

/* ---------------- place a model in the try-on frame ---------------- */
function setRaw(obj, ai) {
  if (raw) rot.remove(raw);
  raw = obj; rawIsAI = ai; metalized = false; rot.quaternion.identity(); rot.add(raw);
  rawMaterials = new Map(); raw.traverse((o) => { if (o.isMesh) rawMaterials.set(o, o.material); });
  normalize(); frame(); setButtons();
}
function normalize() {
  const mm = parseFloat(mmIn.value) || 31;
  fit.position.set(0, 0, 0); fit.scale.setScalar(1); root.updateMatrixWorld(true);
  let box = new THREE.Box3().setFromObject(fit);
  if (rawIsAI) {                                  // AI meshes come in arbitrary units: scale the largest side to the real size
    const sz = box.getSize(new THREE.Vector3()); fit.scale.setScalar((mm / 1000) / Math.max(sz.x, sz.y, sz.z));
    root.updateMatrixWorld(true); box = new THREE.Box3().setFromObject(fit);
  }
  const c = box.getCenter(new THREE.Vector3());
  const pivot = type() === 'earrings' || type() === 'pendant' ? new THREE.Vector3(c.x, box.max.y, c.z) : c;   // hang point at the top
  if (!rawIsAI && type() === 'earrings') pivot.set(0, 0, 0);                        // parametric earring already hangs from its lobe point
  fit.position.sub(pivot);
  root.updateMatrixWorld(true);
  const s = new THREE.Box3().setFromObject(fit).getSize(new THREE.Vector3()).multiplyScalar(1000);
  log(`size: ${s.x.toFixed(1)} × ${s.y.toFixed(1)} × ${s.z.toFixed(1)} mm`);
  showGuide();
}
function frame() {
  const box = new THREE.Box3().setFromObject(root), c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() || 0.03;
  controls.target.copy(c); cam.near = r / 50; cam.far = r * 50; cam.updateProjectionMatrix();
  cam.position.copy(c).add(new THREE.Vector3(0.35, 0.25, 1).normalize().multiplyScalar(r * 3.2));
}
function showGuide() {
  const a = anchorOf();
  guides.wrist.visible = guideOn && a === 'wrist';
  guides.ears.visible = guideOn && a === 'ears';
}
$('#guide').addEventListener('click', () => { guideOn = !guideOn; showGuide(); });
document.querySelectorAll('[data-rot]').forEach((b) => b.addEventListener('click', () => {
  if (!raw) return;
  const ax = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) }[b.dataset.rot];
  rot.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, Math.PI / 2));
  normalize(); frame();
}));
$('#metalize').addEventListener('click', () => {
  if (!raw) return;
  metalized = !metalized;
  const m = metalMaterial(metalSel.value);
  raw.traverse((o) => { if (o.isMesh) o.material = metalized ? m : rawMaterials.get(o); });
  $('#metalize').textContent = metalized ? 'خامة الصورة الأصلية' : 'خامة معدن مصقول';
});
metalSel.addEventListener('change', () => { if (raw && (!rawIsAI || metalized)) { const m = metalMaterial(metalSel.value); raw.traverse((o) => { if (o.isMesh) o.material = m; }); } });
typeSel.addEventListener('change', () => { if (raw) { normalize(); frame(); } setButtons(); });

/* ---------------- engine 1: parametric (instant, free) ---------------- */
$('#build-param').addEventListener('click', () => {
  const R = readout; if (!R || !R.ring) return;
  const mm = parseFloat(mmIn.value) || 31, m = (mm / 1000) / R.bigPx;      // metres per pixel
  const t = type();
  const spec = { a: R.aPx * m, b: R.bPx * m, r: R.rPx * m, gapDeg: R.gapDeg, gapAtDeg: R.gapAtDeg, name: ($('#name').value || TYPE_AR[t]) };
  if (t === 'bracelet') spec.gapAtDeg = -90;          // opening on the palm side
  if (t === 'ring') spec.gapDeg = 0;
  if (t === 'earrings') { spec.post = 0.0105; if (!spec.gapDeg) spec.gapAtDeg = 90; }
  const mat = metalMaterial(metalSel.value);
  const g = buildCTube(mat, spec, { radial: 48, tubular: 200 });
  setRaw(g, false);
  if (t === 'earrings' && !spec.gapDeg) log('closed hoop: post placed at the top');
  $('#pb').style.width = '100%'; setTimeout(() => ($('#pb').style.width = '0'), 900);
  log(`parametric ${t}: a=${(spec.a * 1000).toFixed(1)} b=${(spec.b * 1000).toFixed(1)} tube=${(spec.r * 2000).toFixed(1)} mm gap=${Math.round(spec.gapDeg)}°`);
});

/* ---------------- engine 2: AI via fal.ai (server relay keeps the key) ---------------- */
const loader = new GLTFLoader();
async function api(path, opts = {}) {
  const r = await fetch('/api/to3d' + path, { ...opts, headers: { 'x-lab-pass': PASS, ...(opts.body ? { 'Content-Type': 'application/json' } : {}), ...(opts.headers || {}) } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.message || j.error || ('HTTP ' + r.status)), { status: r.status, body: j });
  return j;
}
async function fetchGlb(url) {
  try { const r = await fetch(url, { mode: 'cors' }); if (r.ok) return await r.arrayBuffer(); } catch (e) { /* fall back to the relay */ }
  const r = await fetch('/api/to3d?file=' + encodeURIComponent(url), { headers: { 'x-lab-pass': PASS } });
  if (!r.ok) throw new Error('download ' + r.status);
  return r.arrayBuffer();
}
let busy = false;
async function buildAI(engine) {
  if (busy || !imgs.length) return; busy = true;
  const btns = ['#build-ai', '#build-draft', '#build-param'].map($); btns.forEach((b) => (b.disabled = true));
  const pb = $('#pb'); let pct = 4; pb.style.width = pct + '%';
  const tick = setInterval(() => { pct = Math.min(92, pct + (92 - pct) * 0.035); pb.style.width = pct + '%'; }, 1000);
  try {
    log(`${engine}: sending ${engine === 'rodin' ? Math.min(5, imgs.length) : 1} photo(s)…`);
    const { id } = await api('', { method: 'POST', body: JSON.stringify({ engine, images: imgs.map((x) => x.data) }) });
    log(`${engine}: queued ${id}`);
    let res, t1 = performance.now();
    for (;;) {
      await new Promise((r) => setTimeout(r, 3500));
      res = await api(`?id=${encodeURIComponent(id)}&engine=${engine}`);
      if (res.status === 'COMPLETED' || res.status === 'FAILED') break;
      if (performance.now() - t1 > 8 * 60e3) throw new Error('timeout (8 min)');
      $('#eng').textContent = `${engine} · ${res.status === 'IN_QUEUE' ? 'في الانتظار' + (res.queue != null ? ' #' + res.queue : '') : 'يبني المجسم'} · ${Math.round((performance.now() - t1) / 1000)}s`;
    }
    if (res.status === 'FAILED' || !res.glb) throw new Error('engine failed: ' + JSON.stringify(res.error || res.raw || {}).slice(0, 300));
    log(`${engine}: done in ${Math.round((performance.now() - t1) / 1000)} s, loading mesh`);
    const buf = await fetchGlb(res.glb);
    const gltf = await loader.parseAsync(buf, '');
    let tris = 0; gltf.scene.traverse((o) => { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
    log(`${engine}: ${(buf.byteLength / 1e6).toFixed(1)} MB, ${Math.round(tris / 1000)}k triangles`);
    setRaw(gltf.scene, true);
    pb.style.width = '100%';
    $('#eng').textContent = 'كُن';
  } catch (e) {
    const msg = e.status === 503 ? 'مفتاح fal.ai غير مضاف بعد في إعدادات Vercel (FAL_KEY).' : e.status === 401 ? 'رمز المعمل غير صحيح.' : String(e.message || e);
    log('error: ' + msg + (e.body ? ' ' + JSON.stringify(e.body).slice(0, 300) : ''));
    $('#read').insertAdjacentHTML('beforeend', `<br><span class="bad">تعذّر البناء: ${msg.replace(/[<>&]/g, '')}</span>`);
    pb.style.width = '0';
  } finally {
    clearInterval(tick); busy = false; setTimeout(() => ($('#pb').style.width = '0'), 1500); setButtons();
  }
}
$('#build-ai').addEventListener('click', () => buildAI('rodin'));
$('#build-draft').addEventListener('click', () => buildAI('hunyuan'));

/* ---------------- delivery: GLB, USDZ, try-on hand-off ---------------- */
const fileName = () => (($('#name').value || 'kon-piece').trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'kon-piece');
function save(buf, name, typeStr) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([buf], { type: typeStr })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
function exportRoot() {
  // export a clean copy: root at identity, named for Snapchat Lens Studio / store
  const g = new THREE.Group(); g.name = fileName(); g.add(fit.clone(true)); g.updateMatrixWorld(true); return g;
}
async function glb() { return new GLTFExporter().parseAsync(exportRoot(), { binary: true, onlyVisible: true }); }
async function usdz() { return new USDZExporter().parseAsync(exportRoot(), { quickLookCompatible: true }); }
$('#dl-glb').addEventListener('click', async () => { try { const b = await glb(); save(b, fileName() + '.glb', 'model/gltf-binary'); log(`GLB ${(b.byteLength / 1e6).toFixed(2)} MB`); } catch (e) { log('GLB error: ' + e.message); } });
$('#dl-usdz').addEventListener('click', async () => { try { const b = await usdz(); save(b, fileName() + '.usdz', 'model/vnd.usdz+zip'); log(`USDZ ${(b.byteLength / 1e6).toFixed(2)} MB`); } catch (e) { log('USDZ error: ' + e.message); } });

function idb() {
  return new Promise((ok, no) => { const r = indexedDB.open('kon-mirror', 1); r.onupgradeneeded = () => r.result.createObjectStore('pieces'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
}
$('#try').addEventListener('click', async () => {
  const anchor = anchorOf(); if (!raw || !anchor) return;
  const win = window.open('about:blank', '_blank');          // open inside the click so the browser allows it
  try {
    const [g, u] = await Promise.all([glb(), usdz().catch(() => null)]);
    const rec = { glb: g, usdz: u, anchor, type: type(), name: $('#name').value || 'قطعة من المعمل', price: $('#price').value || '', metal: metalSel.value, at: Date.now() };
    const db = await idb();
    await new Promise((ok, no) => { const tx = db.transaction('pieces', 'readwrite'); tx.objectStore('pieces').put(rec, 'last'); tx.oncomplete = ok; tx.onerror = () => no(tx.error); });
    const url = new URL('../?custom=1', location.href).href;
    if (win) win.location.href = url; else location.href = url;
    log('sent to try-on');
  } catch (e) { if (win) win.close(); log('try-on hand-off error: ' + e.message); }
});

// test hook
window.__lab = { addFiles, analyze: () => analyze(), readout: () => readout, root, setType: (t) => { typeSel.value = t; typeSel.dispatchEvent(new Event('change')); } };
setButtons();

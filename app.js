import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildCiro, buildCiroEarring, goldMaterial, CIRO, CIRO_EAR } from './ciro.js';

// ---------------- catalogue: each piece knows its body anchor ----------------
const PRODUCTS = {
  bracelet: { id: 'bracelet', anchor: 'wrist', name: 'The Ciro', kind: { ar: 'سوار', en: 'Bracelet' }, price: '٢٬٤٥٠ ر.س', sizes: true,
              line: { ar: 'سوار مفتوح صلب. شوفيه على معصمك قبل لا تطلبينه.', en: 'A solid open cuff. See it on your wrist before you order.' },
              cta: { ar: 'جرّبيه على معصمك الآن', en: 'Try it on your wrist' }, glb: './ciro.glb', usdz: './ciro.usdz' },
  earrings: { id: 'earrings', anchor: 'ears', name: 'The Ciro', kind: { ar: 'أقراط', en: 'Earrings' }, price: '١٬٩٥٠ ر.س', sizes: false,
              line: { ar: 'أقراط ممتلئة مستوحاة من مشبك حقيبة Valérie. شوفيها على أذنك الحين.', en: 'Chunky hoops inspired by the Valérie bag clasp. See them on you now.' },
              cta: { ar: 'جرّبيها على أذنك الآن', en: 'Try them on now' }, glb: './ciro-earrings.glb', usdz: './ciro-earrings.usdz' },
};
const CUSTOM = new URLSearchParams(location.search).has('custom');
// a piece made in the lab (lab/): the mesh comes from IndexedDB on this device
const CUSTOM_INFO = { a: CIRO.a, r: CIRO.r };
let customProto = null;
function customClone(k = 1) { const g = customProto.clone(true); g.scale.setScalar(k); return g; }
let PROD = PRODUCTS[new URLSearchParams(location.search).get('p') === 'earrings' ? 'earrings' : 'bracelet'];

const $ = (s) => document.querySelector(s);
const IS_IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// any failure is shown on screen instead of leaving a spinner forever
function showErr(e) {
  console.warn(e);
  const el = document.querySelector('#status'); if (!el) return;
  el.textContent = (lang === 'ar' ? 'تعذّر التشغيل على هذا الجهاز: ' : 'Could not start on this device: ') + ((e && (e.message || e.name)) || e);
  el.classList.add('on');
}
addEventListener('unhandledrejection', (ev) => { if (document.body.classList.contains('trying')) showErr(ev.reason); });
const lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ar';
const HINT = () => (PROD.anchor === 'ears'
  ? (lang === 'ar' ? 'وجّهي الكاميرا لوجهك، ولفّي رأسك قليلاً لتشوفي القرط' : 'Face the camera and turn your head a little to see the earring')
  : (lang === 'ar' ? 'وجّهي الكاميرا إلى معصمك، وراحة اليد مفتوحة' : 'Point the camera at your wrist, hand open'));
const T = {
  ar: {
    hint: 'وجّهي الكاميرا إلى معصمك، وراحة اليد مفتوحة',
    load: 'نجهّز التجربة…',
    denied: 'نحتاج إذن الكاميرا لتجربة السوار. التجربة تتم على جهازك فقط ولا تُرفع أي صورة.',
    saved: 'حُفظت الصورة',
    photoHint: 'اختاري صورة واضحة لمعصمك ويدك',
    nohand: 'ما ظهرت اليد بوضوح. جرّبي صورة أقرب للمعصم مع أصابع ظاهرة.',
  },
  en: {
    hint: 'Point the camera at your wrist, hand open',
    load: 'Preparing the try-on…',
    denied: 'Camera access is needed to try the bracelet. Everything runs on your device; no image is uploaded.',
    saved: 'Photo saved',
    photoHint: 'Pick a clear photo of your wrist and hand',
    nohand: 'We could not see the hand clearly. Try a closer photo with fingers visible.',
  },
}[lang];

/* ---------------- shared look ---------------- */
function makeRenderer(canvas, alpha, maxDpr = 2) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, maxDpr));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  return r;
}
function envFor(renderer) {
  // jeweller's studio: warm dark room + a few large softboxes = deep, contrasted gold
  const pm = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ color: 0x6e5c47, side: THREE.BackSide }));
  env.add(room);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: 0xd9cdb8 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -3; env.add(floor);
  const box = (w, h, x, y, z, c, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  box(9, 5, 0, 7, 1, 0xfff4e2, 4);      // overhead softbox
  box(2.5, 6, -7, 1, 3, 0xffffff, 4);   // left strip
  box(2.5, 6, 7, 1, -2, 0xffe7c4, 3);   // warm right strip
  box(4, 2, 0, 1, -8, 0xffffff, 2.2);   // back
  box(3, 1.2, 2, -1, 8, 0xfff0dc, 1.6); // front fill
  const t = pm.fromScene(env, 0.02).texture;
  pm.dispose();
  return t;
}

/* ---------------- 360 studio ---------------- */
const studio = (() => {
  const canvas = $('#studio');
  const renderer = makeRenderer(canvas, true);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.environment = envFor(renderer);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 5);
  cam.position.set(0.0, 0.11, 0.25);
  const mat = goldMaterial();
  let piece = buildCiro(mat);
  piece.rotation.x = -Math.PI / 2 + 0.0;
  const holder = new THREE.Group();
  holder.add(piece);
  holder.position.y = 0.0;
  scene.add(holder);
  piece.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  // lay it flat like the product shot, slightly lifted
  piece.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  piece.position.y = CIRO.r;

  const sun = new THREE.DirectionalLight(0xfff1dc, 2.2);
  sun.position.set(0.12, 0.3, 0.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 8;
  sun.shadow.camera.near = 0.05; sun.shadow.camera.far = 1;
  Object.assign(sun.shadow.camera, { left: -0.08, right: 0.08, top: 0.08, bottom: -0.08 });
  scene.add(sun);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(0.4, 64), new THREE.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const controls = new OrbitControls(cam, canvas);
  controls.target.set(0, 0.004, 0);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 0.12; controls.maxDistance = 0.4;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.autoRotate = true; controls.autoRotateSpeed = 1.1;
  controls.addEventListener('start', () => (controls.autoRotate = false));

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    const k = 1;
    controls.target.set(0, PROD.anchor === 'ears' ? 0.016 : 0.004, 0);
    cam.position.setLength((w < h ? 0.26 : 0.22) * k);
    controls.minDistance = 0.12 * k; controls.maxDistance = 0.4 * k;
  }
  function pair() {
    // two earrings standing on the table, hoops facing the viewer, like the product shot
    const g = new THREE.Group();
    for (const sx of [-1, 1]) {
      const e = customProto ? customClone() : buildCiroEarring(mat); const w = new THREE.Group(); w.add(e);
      e.position.y += customProto ? -new THREE.Box3().setFromObject(e).min.y + 0.0002 : CIRO_EAR.R + CIRO_EAR.r + 0.0002;   // lowest point on the table
      w.rotation.y = sx * 0.35 + (sx < 0 ? Math.PI : 0); w.position.x = sx * 0.021; g.add(w);
    }
    return g;
  }
  function show(next) {
    holder.remove(piece); piece = next;
    if (PROD.anchor === 'wrist') { piece.rotation.set(-Math.PI / 2, 0, Math.PI / 2); piece.position.y = customProto ? CUSTOM_INFO.r : CIRO.r; }
    piece.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    holder.add(piece);
  }
  addEventListener('resize', size); size();
  let running = true;
  (function loop() { requestAnimationFrame(loop); if (!running) return; controls.update(); renderer.render(scene, cam); })();
  return {
    pause: (p) => (running = !p),
    setSize(k) { if (PROD.id === 'bracelet') show(buildCiro(mat, { scale: k })); },
    setProduct() { show(PROD.anchor === 'wrist' ? (customProto ? customClone() : buildCiro(mat)) : pair()); size(); },
  };
})();

/* ---------------- one-euro filter (smooth when still, quick when moving) ---------------- */
class OneEuro {
  constructor(minCut = 1.2, beta = 0.02, dCut = 1.0) { Object.assign(this, { minCut, beta, dCut, x: null, dx: 0, t: 0 }); }
  a(cut, dt) { const tau = 1 / (2 * Math.PI * cut); return 1 / (1 + tau / dt); }
  f(v, t) {
    if (this.x === null) { this.x = v; this.t = t; return v; }
    const dt = Math.max(1e-3, (t - this.t) / 1000); this.t = t;
    const d = (v - this.x) / dt;
    this.dx += this.a(this.dCut, dt) * (d - this.dx);
    const cut = this.minCut + this.beta * Math.abs(this.dx);
    this.x += this.a(cut, dt) * (v - this.x);
    return this.x;
  }
  reset() { this.x = null; this.dx = 0; }
}
class V3F {
  constructor(...a) { this.f = [new OneEuro(...a), new OneEuro(...a), new OneEuro(...a)]; }
  f3(v, t) { return new THREE.Vector3(this.f[0].f(v.x, t), this.f[1].f(v.y, t), this.f[2].f(v.z, t)); }
  reset() { this.f.forEach((x) => x.reset()); }
}

/* ---------------- live try-on ---------------- */
const tryon = (() => {
  const stage = $('#stage');
  const video = $('#cam');
  const still = $('#still');
  const canvas = $('#ar');
  const renderer = makeRenderer(canvas, true, 1.5);
  const scene = new THREE.Scene();
  scene.environment = envFor(renderer);
  const FOV = 52;
  const cam = new THREE.PerspectiveCamera(FOV, 1, 0.005, 5);
  const mat = goldMaterial();
  mat.clearcoat = 0;
  let sizeK = 1;
  // geometry cache: sizes are built once, then swapped instantly (no rebuild while tracking)
  const geo = new Map();
  const pieceFor = (k) => {
    const key = Math.round(k * 25) / 25;
    if (!geo.has(key)) {
      let g;
      if (customProto) {             // lab piece: scale the mesh, read its tube from the bounding box
        g = new THREE.Group(); g.add(customClone(key));
        const s = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()).multiplyScalar(0.5);
        const r = Math.max(0.0015, s.z); g.userData = { a: Math.max(r * 1.5, s.x - r), b: Math.max(r * 1.5, s.y - r), r };
      } else g = buildCiro(mat, { scale: key, tubular: 150, radial: 40 });
      g.userData.k = key; geo.set(key, g);
    }
    return geo.get(key);
  };
  const rig = new THREE.Group();          // follows the wrist
  scene.add(rig);
  let piece = pieceFor(1);
  rig.add(piece);
  // occluder: an invisible forearm that hides the back half of the cuff
  const occMat = new THREE.MeshBasicMaterial({ colorWrite: false });
  const occ = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 48, 1, false), occMat);
  occ.renderOrder = -1;
  rig.add(occ);
  // soft contact shade on the skin just inside the cuff
  const shadeTex = (() => {
    const c = document.createElement('canvas'); c.width = 8; c.height = 64;
    const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(40,22,8,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 8, 64); const t = new THREE.CanvasTexture(c); return t;
  })();
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 64, 1, true),
    new THREE.MeshBasicMaterial({ map: shadeTex, transparent: true, depthWrite: false, opacity: 0.45 }));
  rig.add(shade);

  // earrings: one anchor per ear, plus an invisible head + neck that hide the far earring
  const ears = [0, 1].map(() => { const g = new THREE.Group(); g.add(buildCiroEarring(mat, { tubular: 90, radial: 32 })); scene.add(g); g.visible = false; return g; });
  const head = new THREE.Group(); scene.add(head); head.visible = false;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), occMat); skull.renderOrder = -1; skull.scale.set(0.074, 0.105, 0.098); skull.position.set(0, 0.012, -0.045); head.add(skull);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 32), occMat); neck.renderOrder = -1; neck.scale.set(0.052, 0.2, 0.05); neck.position.set(0, -0.13, -0.05); head.add(neck);

  function fitPiece(wristHalfW, wristHalfD) {
    // the cuff opens and closes a little to sit on the wrist; size buttons nudge it
    const base = customProto ? CUSTOM_INFO : CIRO;
    const k = THREE.MathUtils.clamp(((wristHalfW + base.r * 1.05) / base.a) * sizeK, 0.8, 1.35);
    if (Math.abs(k - (piece.userData.k || 0)) > 0.035) {
      const next = pieceFor(k);
      if (next !== piece) { rig.remove(piece); piece = next; rig.add(piece); }
    }
    const { a, b, r } = piece.userData;
    occ.scale.set(a - r * 1.08, 0.22, b - r * 1.08);
    occ.rotation.x = Math.PI / 2;
    occ.position.set(0, 0, 0.05);     // from the palm, through the wrist, toward the elbow
    shade.scale.set(a - r * 0.92, r * 3.2, b - r * 0.92);
    shade.rotation.x = Math.PI / 2;
  }

  let landmarker = null, running = false, facing = 'user', mode = 'live';
  const fPx = new OneEuro(2.2, 0.012), fPy = new OneEuro(2.2, 0.012), fD = new OneEuro(1.2, 1.5);
  const fZ = new V3F(2.5, 6.0), fX = new V3F(2.5, 6.0);
  const fPos = { reset() { fPx.reset(); fPy.reset(); fD.reset(); } };
  const fW = new OneEuro(0.6, 0.0);
  let lost = 99, visible = 0;

  // download progress (model ~5.9 MB + engine ~2.8 MB compressed), shown on the button and the stage
  const prog = [0, 0], total = [7.8e6, 10.1e6];
  function showProgress() {
    const pct = Math.min(99, Math.round(((prog[0] + prog[1]) / (total[0] + total[1])) * 100));
    const el = $('#status');
    if (el.classList.contains('on')) el.innerHTML = `${T.load}<div class="pbar"><i style="width:${pct}%"></i></div>`;
    $('#btn-try').style.setProperty('--p', pct + '%');
  }
  async function fetchWithProgress(url, i) {
    const res = await fetch(url);
    const len = +res.headers.get('content-length') || 0;
    if (len) total[i] = len;
    if (!res.body || !res.body.getReader) { const b = new Uint8Array(await res.arrayBuffer()); prog[i] = total[i]; showProgress(); return b; }
    const reader = res.body.getReader(); const parts = []; let got = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; prog[i] = Math.min(got, total[i]); showProgress(); }
    const out = new Uint8Array(got); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
    prog[i] = total[i]; showProgress();
    return out;
  }
  const MODELS = { wrist: './vendor/hand_landmarker.task', ears: './vendor/face_landmarker.task' };
  const SIZE = { wrist: 7.8e6, ears: 3.76e6 };
  const bufs = {}, lmk = {}, lmkP = {};
  let vision = null, files = null, detectErrors = 0, switching = false;
  const engineBuf = () => bufs.engine || (bufs.engine = fetchWithProgress('./vendor/wasm/vision_wasm_internal.wasm', 1).catch((e) => { bufs.engine = null; throw e; }));
  const modelBuf = (a) => bufs[a] || (bufs[a] = (total[0] = SIZE[a], prog[0] = 0, fetchWithProgress(MODELS[a], 0)).catch((e) => { bufs[a] = null; throw e; }));
  function prefetch(a) { engineBuf().catch(() => {}); modelBuf(a).catch(() => {}); }   // download only, no CPU work
  async function make(a, delegate, runningMode) {
    const opt = { baseOptions: { modelAssetBuffer: await modelBuf(a), delegate }, runningMode };
    if (a === 'wrist') return vision.HandLandmarker.createFromOptions(files, { ...opt, numHands: 1, minHandDetectionConfidence: 0.5, minHandPresenceConfidence: 0.5, minTrackingConfidence: 0.5 });
    return vision.FaceLandmarker.createFromOptions(files, { ...opt, numFaces: 1, minFaceDetectionConfidence: 0.5, minFacePresenceConfidence: 0.5, minTrackingConfidence: 0.5 });
  }
  function ensureModel(a = PROD.anchor) {
    return lmkP[a] || (lmkP[a] = (async () => {
      if (!vision) vision = await import('./vendor/vision_bundle.mjs');
      await engineBuf();
      if (!files) files = await vision.FilesetResolver.forVisionTasks(new URL('./vendor/wasm', location.href).href);
      // iPhone/iPad: WebKit's GPU path for the tracker is unreliable; the CPU path is solid
      let l;
      if (IS_IOS) l = await make(a, 'CPU', 'VIDEO');
      else { try { l = await make(a, 'GPU', 'VIDEO'); } catch (e) { l = await make(a, 'CPU', 'VIDEO'); } }
      lmk[a] = l; if (a === PROD.anchor) landmarker = l;
      document.body.classList.add('ready');
      return l;
    })().catch((e) => { lmkP[a] = null; throw e; }));
  }
  const remake = () => make(PROD.anchor, 'CPU', 'VIDEO').then((l) => (lmk[PROD.anchor] = l));

  // layout: map source pixels -> stage pixels (object-fit: cover)
  let srcW = 1280, srcH = 720, W = 1, H = 1, sc = 1, ox = 0, oy = 0;
  function layout() {
    W = stage.clientWidth; H = stage.clientHeight;
    sc = mode === 'photo' ? Math.min(W / srcW, H / srcH) : Math.max(W / srcW, H / srcH);
    ox = (W - srcW * sc) / 2; oy = (H - srcH * sc) / 2;
    renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.fov = FOV; cam.updateProjectionMatrix();
  }
  addEventListener('resize', layout);

  const tmp = new THREE.Vector3();
  function toWorld(px, py, depth) {
    // pixel -> point on the camera ray at a given depth (metres)
    const ndc = new THREE.Vector3((px / W) * 2 - 1, -(py / H) * 2 + 1, 0.5).unproject(cam);
    const dir = ndc.sub(cam.position).normalize();
    return cam.position.clone().add(dir.multiplyScalar(depth / dir.dot(new THREE.Vector3(0, 0, -1))));
  }
  const wv = (p) => new THREE.Vector3(p.x, -p.y, -p.z);   // MediaPipe world -> three

  function solve(res, t) {
    if (!res || !res.landmarks || !res.landmarks.length) { lost++; return false; }
    const L = res.landmarks[0], Wd = res.worldLandmarks[0];
    const hand = (res.handedness?.[0]?.[0]?.categoryName) || (res.handednesses?.[0]?.[0]?.categoryName) || 'Left';
    // frames are not mirrored, so MediaPipe's label is swapped: "Left" = a right hand
    const isRight = hand === 'Left';
    const px = (i) => new THREE.Vector2(ox + L[i].x * srcW * sc, oy + L[i].y * srcH * sc);
    // scale: compare on-screen length with real (metric) length of the same palm segments
    let sp = 0, sw = 0;
    for (const [i, j] of [[0, 5], [0, 17], [5, 17], [0, 9], [5, 9], [9, 17]]) {
      sp += px(i).distanceTo(px(j));
      sw += Math.hypot(Wd[i].x - Wd[j].x, Wd[i].y - Wd[j].y);
    }
    if (sw < 1e-4) return false;
    const focal = (H / 2) / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const depth = fD.f(THREE.MathUtils.clamp(focal * sw / sp, 0.12, 1.6), t);

    const w0 = wv(Wd[0]), w5 = wv(Wd[5]), w9 = wv(Wd[9]), w17 = wv(Wd[17]);
    let fwd = w0.clone().sub(w9).normalize();               // toward the elbow
    let across = w17.clone().sub(w5).normalize();            // index -> pinky
    fwd = fZ.f3(fwd, t).normalize();
    across = fX.f3(across, t).normalize();
    const X = across.sub(fwd.clone().multiplyScalar(across.dot(fwd))).normalize();
    const Z = fwd;
    let Y = new THREE.Vector3().crossVectors(Z, X);
    let palm = new THREE.Vector3().crossVectors(w5.clone().sub(w0), w17.clone().sub(w0)).normalize();
    if (!isRight) palm.negate();
    // the opening sits on -Y: turn it to face the palm (inner wrist), like the cuff is worn
    let Xf = X.clone();
    if (Y.dot(palm) > 0) { Xf.negate(); Y.negate(); }
    const m = new THREE.Matrix4().makeBasis(Xf, Y, Z);

    // wrist width from the palm: index-to-pinky knuckles ~ 1.25x the wrist width
    const palmW = w5.distanceTo(w17);
    const half = fW.f(THREE.MathUtils.clamp(palmW * 0.34, 0.02, 0.034), t);

    // position: the wrist landmark, slid a little toward the elbow (where a cuff rests)
    const p0 = px(0);
    let pos = toWorld(fPx.f(p0.x, t), fPy.f(p0.y, t), depth);
    pos.add(Z.clone().multiplyScalar(0.009));
    pos.add(Y.clone().multiplyScalar(palm.dot(Y) > 0 ? 0.003 : -0.003));

    rig.position.copy(pos);
    rig.quaternion.setFromRotationMatrix(m);
    fitPiece(half, half * 0.78);
    lost = 0;
    return true;
  }

  // ---- ears: face landmarks -> head frame -> lobe anchors ----
  const fE = [[new OneEuro(2.0, 0.01), new OneEuro(2.0, 0.01)], [new OneEuro(2.0, 0.01), new OneEuro(2.0, 0.01)]];
  const fFD = new OneEuro(1.0, 1.5), fUp = new V3F(2.5, 6.0), fLat = new V3F(2.5, 6.0);
  const FACE_W = 0.142;            // metres between the face-edge points 234 and 454 (adult average)
  function solveFace(res, t) {
    const F = res && (res.faceLandmarks || [])[0];
    if (!F) { lost++; return false; }
    const P = (i) => new THREE.Vector3(F[i].x * srcW, -F[i].y * srcH, -F[i].z * srcW);
    const a = P(234), b = P(454);
    let lat = b.clone().sub(a); const wpx = lat.length(); lat.normalize();     // towards the subject's left
    let up = P(10).sub(P(152)).normalize();
    lat = fLat.f3(lat, t).normalize(); up = fUp.f3(up, t);
    up.sub(lat.clone().multiplyScalar(up.dot(lat))).normalize();
    const fwd = new THREE.Vector3().crossVectors(lat, up).normalize();        // out of the face
    const mpp = FACE_W / wpx;                                                   // metres per source pixel
    const focal = (H / 2) / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const depth = fFD.f(THREE.MathUtils.clamp(focal * FACE_W / (wpx * sc), 0.15, 1.5), t);
    const zMid = (F[234].z + F[454].z) / 2;
    const rot = new THREE.Matrix4().makeBasis(fwd, up, new THREE.Vector3().crossVectors(fwd, up));
    [234, 454].forEach((i, k) => {
      const sx = fE[k][0].f(ox + F[i].x * srcW * sc, t), sy = fE[k][1].f(oy + F[i].y * srcH * sc, t);
      const p = toWorld(sx, sy, depth + (F[i].z - zMid) * srcW * mpp);
      const out = k === 0 ? -1 : 1;
      // from the face-edge point to the lobe: down, a little back, a little out
      p.add(up.clone().multiplyScalar(-0.027)).add(fwd.clone().multiplyScalar(-0.012)).add(lat.clone().multiplyScalar(out * 0.006));
      ears[k].position.copy(p); ears[k].quaternion.setFromRotationMatrix(rot);
    });
    const mid = toWorld(ox + (F[234].x + F[454].x) / 2 * srcW * sc, oy + (F[234].y + F[454].y) / 2 * srcH * sc, depth);
    head.position.copy(mid); head.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(lat, up, fwd));
    lost = 0;
    return true;
  }
  const solveAny = (res, t) => (PROD.anchor === 'ears' ? solveFace(res, t) : solve(res, t));
  function showAnchors(v) {
    rig.visible = v && PROD.anchor === 'wrist';
    ears.forEach((e) => (e.visible = v && PROD.anchor === 'ears')); head.visible = PROD.anchor === 'ears';
  }

  // light estimate from the camera picture: exposure + warmth follow the room
  const lc = document.createElement('canvas'); lc.width = lc.height = 12;
  const lg = lc.getContext('2d', { willReadFrequently: true });
  let lastLight = 0;
  function estimateLight(src, t) {
    if (t - lastLight < 400) return; lastLight = t;
    try {
      lg.drawImage(src, 0, 0, 12, 12);
      const d = lg.getImageData(0, 0, 12, 12).data; let r = 0, g = 0, b = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
      const n = d.length / 4; r /= n * 255; g /= n * 255; b /= n * 255;
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      renderer.toneMappingExposure = THREE.MathUtils.clamp(0.55 + lum * 1.25, 0.6, 1.5);
      mat.color.setRGB(1.0, 0.71 + (g - r) * 0.08, 0.32 + (b - r) * 0.2);
    } catch (e) {}
  }

  let lastVideoTime = -1, raf = 0;
  const useRVFC = 'requestVideoFrameCallback' in HTMLVideoElement.prototype;
  function detect(t) {
    landmarker = lmk[PROD.anchor] || null;
    if (!landmarker || video.readyState < 2 || video.currentTime === lastVideoTime) return;
    lastVideoTime = video.currentTime;
    let res = null;
    try { res = landmarker.detectForVideo(video, t); detectErrors = 0; }
    catch (e) {
      // if the GPU path fails on this device, switch to the CPU path once instead of failing silently
      if (++detectErrors > 3 && remake && !switching) {
        switching = true; console.warn('tracker: switching to CPU', e);
        const old = landmarker; landmarker = null; lmk[PROD.anchor] = null;
        remake().then(() => { try { old.close(); } catch (_) {} }, (err) => showErr(err)).finally(() => { switching = false; detectErrors = 0; });
      }
    }
    solveAny(res, t);
    estimateLight(video, t);
  }
  function onVideoFrame(now) {
    if (running && mode === 'live') detect(performance.now());
    if (video.srcObject) video.requestVideoFrameCallback(onVideoFrame);
  }
  function frame() {
    raf = requestAnimationFrame(frame);
    if (!running) return;
    const t = performance.now();
    if (mode === 'live' && !useRVFC) detect(t);
    const show = lost < 6;
    visible += ((show ? 1 : 0) - visible) * 0.25;
    showAnchors(visible > 0.03);
    mat.opacity = 1;
    $('#hint').classList.toggle('on', !show);
    renderer.render(scene, cam);
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function getStream() {
    // iPhone: no frame-rate constraint (it can make Safari pick a format that shows a black picture)
    // iPhone: exactly what the working camera test page asks for (facing only), nothing else
    const v = IS_IOS ? { facingMode: facing }
                     : { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 60, max: 60 } };
    try { return await navigator.mediaDevices.getUserMedia({ audio: false, video: v }); }
    catch (e) { if (e && e.name === 'NotAllowedError') throw e; return navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing } }); }
  }
  function framesFlowing(ms) {
    // resolves true once the video has real frames, false after ms (never hangs)
    return new Promise((ok) => {
      if (video.readyState >= 2 && video.videoWidth) return ok(true);
      const done = () => { cleanup(); ok(video.videoWidth > 0); };
      const cleanup = () => { clearTimeout(tm); video.removeEventListener('loadeddata', done); video.removeEventListener('playing', done); };
      const tm = setTimeout(() => { cleanup(); ok(video.readyState >= 2 && video.videoWidth > 0); }, ms);
      video.addEventListener('loadeddata', done); video.addEventListener('playing', done);
    });
  }
  if (/[?&]debug/.test(location.search)) {
    const pre = document.createElement('pre'); pre.style.cssText = 'position:fixed;left:0;right:0;bottom:0;max-height:40vh;overflow:auto;z-index:99;background:rgba(0,0,0,.8);color:#9f9;font:11px/1.35 monospace;padding:8px;margin:0;direction:ltr;text-align:left';
    document.body.appendChild(pre); const t0 = performance.now();
    window.__dbg = (m) => { pre.textContent += ((performance.now() - t0) / 1000).toFixed(1) + 's ' + m + '\n'; pre.scrollTop = 1e9; };
    ['loadedmetadata', 'loadeddata', 'playing', 'pause', 'suspend', 'waiting', 'emptied'].forEach((e) => video.addEventListener(e, () => window.__dbg('video ' + e + ' ' + video.videoWidth + 'x' + video.videoHeight + ' rs' + video.readyState)));
  }
  const dbg = (m) => { if (window.__dbg) window.__dbg(m); };
  video.addEventListener('click', () => { video.play().catch(() => {}); });
  async function startCamera() {
    if (video.srcObject) video.srcObject.getTracks().forEach((t) => t.stop());
    video.muted = true; video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.setAttribute('autoplay', '');
    const stream = await getStream();
    const tr0 = stream.getVideoTracks()[0];
    dbg('track ' + (tr0 && tr0.label) + ' ' + (tr0 && tr0.readyState) + (tr0 && tr0.muted ? '/muted' : '') + ' ' + JSON.stringify(tr0 && tr0.getSettings ? tr0.getSettings() : {}) + ' stage ' + stage.offsetWidth + 'x' + stage.offsetHeight + ' video ' + video.offsetWidth + 'x' + video.offsetHeight);
    video.srcObject = stream;
    video.play().then(() => dbg('play ok'), (e) => dbg('play rejected ' + e.name));   // not awaited: on iPhone it can stay pending
    if (!(await framesFlowing(2500))) {
      // iPhone in Low Power Mode: video only plays from a real tap (click/touchend, not touchstart)
      const st = $('#status');
      let ok = false;
      for (let round = 0; round < 3 && !ok; round++) {
        st.textContent = lang === 'ar' ? 'اضغطي هنا لتشغيل الكاميرا' : 'Tap here to start the camera';
        st.classList.add('on', 'tap');
        await new Promise((go) => {
          const h = () => {
            stage.removeEventListener('click', h); stage.removeEventListener('touchend', h);
            video.muted = true; video.play().catch(() => {});      // inside the tap: allowed even in Low Power Mode
            go();
          };
          stage.addEventListener('click', h); stage.addEventListener('touchend', h);
        });
        st.classList.remove('tap'); st.textContent = T.load;
        const tr = video.srcObject && video.srcObject.getVideoTracks()[0];
        if (!tr || tr.readyState === 'ended') {           // camera was stopped by the system: reopen it
          video.srcObject = await getStream(); video.play().catch(() => {});
        }
        ok = await framesFlowing(4000);
      }
      if (!ok) {
        const tr = video.srcObject && video.srcObject.getVideoTracks()[0];
        const diag = `[${tr ? tr.readyState + (tr.muted ? '/muted' : '') : 'no-track'} · v${video.readyState}${video.paused ? '/paused' : ''}]`;
        throw new Error((lang === 'ar' ? 'الكاميرا ما أعطت صورة. جرّبي إيقاف وضع توفير الطاقة ثم أعيدي فتح الصفحة ' : 'the camera gave no picture. Turn off Low Power Mode and reopen the page ') + diag);
      }
    }
    if (useRVFC) video.requestVideoFrameCallback(onVideoFrame);
    srcW = video.videoWidth || 1280; srcH = video.videoHeight || 720;
    stage.classList.toggle('mirror', facing === 'user');
    [fPos, fZ, fX].forEach((f) => f.reset()); fW.reset();
    layout();
  }

  async function open() {
    document.body.classList.add('trying');              // show the stage FIRST: iPhone will not play a video that is display:none
    void video.offsetWidth;                                // force layout so the video is in the render tree inside this tap
    try { video.muted = true; video.play().catch(() => {}); } catch (e) {}   // still inside the tap: unlocks playback
    studio.pause(true);
    $('#status').textContent = T.load; $('#status').classList.add('on');
    mode = 'live'; still.hidden = true; video.hidden = false;
    try {
      facing = PROD.anchor === 'ears' ? 'user' : (/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) ? 'environment' : 'user');
      $('#hint span').textContent = HINT();
      if (!lmk[PROD.anchor]) { prefetch(PROD.anchor); showProgress(); }   // download runs while the camera opens
      await startCamera();             // camera first: nothing heavy runs until the picture is live
      running = true;
      if (!raf) frame();
      if (!lmk[PROD.anchor]) { $('#status').classList.add('on'); showProgress(); await ensureModel(); }
      $('#status').classList.remove('on');
    } catch (e) {
      if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) { console.warn(e); $('#status').textContent = T.denied; $('#status').classList.add('on'); }
      else showErr(e);
    }
  }
  function close() {
    running = false;
    if (video.srcObject) video.srcObject.getTracks().forEach((t) => t.stop());
    video.srcObject = null;
    document.body.classList.remove('trying');
    studio.pause(false);
  }
  async function flip() { try { video.play().catch(() => {}); } catch (e) {} facing = facing === 'user' ? 'environment' : 'user'; mode = 'live'; still.hidden = true; video.hidden = false; await startCamera(); }

  // photo mode: try it on a picture of your wrist (no camera needed)
  async function photo(file) {
    document.body.classList.add('trying');
    studio.pause(true);
    $('#status').textContent = T.load; $('#status').classList.add('on');
    let l; try { if (!lmk[PROD.anchor]) showProgress(); l = await ensureModel(); } catch (e) { showErr(e); return; }
    const img = new Image();
    img.src = URL.createObjectURL(file);
    await img.decode();
    if (video.srcObject) video.srcObject.getTracks().forEach((t) => t.stop());
    mode = 'photo'; video.hidden = true; still.hidden = false; still.src = img.src;
    stage.classList.remove('mirror');
    srcW = img.naturalWidth; srcH = img.naturalHeight; layout();
    await l.setOptions({ runningMode: 'IMAGE' });
    const res = l.detect(img);
    await l.setOptions({ runningMode: 'VIDEO' });
    [fPos, fZ, fX].forEach((f) => f.reset()); fW.reset();
    lastLight = 0; estimateLight(img, 1e9);
    [fFD, fUp, fLat].forEach((f) => f.reset()); fE.flat().forEach((f) => f.reset());
    const ok = solveAny(res, performance.now());
    $('#status').textContent = ok ? '' : T.nohand;
    $('#status').classList.toggle('on', !ok);
    visible = ok ? 1 : 0;
    running = true;
    if (!raf) frame();
  }

  function snapshot() {
    const c = document.createElement('canvas');
    c.width = canvas.width; c.height = canvas.height;
    const g = c.getContext('2d');
    const k = c.width / W;
    g.save();
    if (stage.classList.contains('mirror')) { g.translate(c.width, 0); g.scale(-1, 1); }
    const src = mode === 'photo' ? still : video;
    g.drawImage(src, ox * k, oy * k, srcW * sc * k, srcH * sc * k);
    g.drawImage(canvas, 0, 0);
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.85)';
    g.font = `${Math.round(13 * k)}px system-ui, sans-serif`;
    g.fillText((PROD.id === 'custom' ? PROD.name.toUpperCase() : 'THE CIRO') + ' · virtual try-on concept by KON', 16 * k, c.height - 18 * k);
    c.toBlob(async (blob) => {
      const file = new File([blob], 'the-ciro-tryon.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file] }); return; } catch (e) {}
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
      toast(T.saved);
    }, 'image/png');
  }
  function setSize(k) { sizeK = k; piece.userData.k = 0; }
  function useCustom() {
    geo.clear(); rig.remove(piece); piece = pieceFor(1); rig.add(piece);
    ears.forEach((g) => { g.clear(); g.add(customClone()); });
  }
  function setProduct() { lost = 99; visible = 0; if (running && video.srcObject) { facing = PROD.anchor === 'ears' ? 'user' : facing; } prefetch(PROD.anchor); }
  // test hook: window.__tryon.detectUrl(url)
  window.__tryon = { photoFromUrl: async (u) => photo(await (await fetch(u)).blob()) };
  // warm the tracker up quietly so the try-on button opens instantly
  // warm-up = download only (no CPU/GPU work on the phone until the camera is live)
  const warm = () => prefetch(PROD.anchor);
  setTimeout(warm, 300);
  return { open, close, flip, photo, snapshot, setSize, setProduct, useCustom };
})();

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 1800); }

/* ---------------- wiring ---------------- */
function applyProduct(id) {
  PROD = PRODUCTS[id];
  document.body.classList.toggle('p-earrings', PROD.anchor === 'ears');
  document.body.classList.toggle('p-custom', id === 'custom');
  document.querySelectorAll('[data-prod]').forEach((b) => b.classList.toggle('sel', b.dataset.prod === id));
  $('#price').textContent = PROD.price; $('#line').textContent = PROD.line[lang]; $('#cta').textContent = PROD.cta[lang];
  document.title = `${PROD.name} ${PROD.kind.en} · تجربة افتراضية · تصوّر من كُن`;
  if (id === 'custom') { document.querySelectorAll('.brand,.chip').forEach((el) => (el.textContent = el.classList.contains('brand') ? 'KON MIRROR LAB' : PROD.name)); const h = document.querySelector('h1'); if (h) h.textContent = PROD.name; }
  const mv = $('#room model-viewer'); if (mv) { mv.setAttribute('src', PROD.glb); if (PROD.usdz) mv.setAttribute('ios-src', PROD.usdz); else mv.removeAttribute('ios-src'); }
  studio.setProduct(); tryon.setProduct();
  if (id === 'custom') return;
  const u = new URL(location.href); if (id === 'earrings') u.searchParams.set('p', 'earrings'); else u.searchParams.delete('p'); history.replaceState(null, '', u);
}
document.querySelectorAll('[data-prod]').forEach((b) => b.addEventListener('click', () => applyProduct(b.dataset.prod)));
applyProduct(PROD.id);
async function loadCustom() {
  const db = await new Promise((ok, no) => { const r = indexedDB.open('kon-mirror', 1); r.onupgradeneeded = () => r.result.createObjectStore('pieces'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const rec = await new Promise((ok, no) => { const q = db.transaction('pieces').objectStore('pieces').get('last'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
  if (!rec) { toast(lang === 'ar' ? 'ما فيه قطعة من المعمل على هذا الجهاز' : 'No lab piece on this device'); return; }
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const gltf = await new GLTFLoader().parseAsync(rec.glb, '');
  customProto = gltf.scene;
  const s = new THREE.Box3().setFromObject(customProto).getSize(new THREE.Vector3()).multiplyScalar(0.5);
  CUSTOM_INFO.r = Math.max(0.0015, s.z); CUSTOM_INFO.a = Math.max(CUSTOM_INFO.r * 1.5, s.x - CUSTOM_INFO.r);
  const ears = rec.anchor === 'ears';
  PRODUCTS.custom = { id: 'custom', anchor: rec.anchor, name: rec.name, kind: { ar: ears ? 'أقراط' : 'سوار', en: ears ? 'Earrings' : 'Bracelet' }, price: rec.price || '', sizes: false,
    line: { ar: 'قطعة بُنيت في معمل المِرآة من صور المتجر. جرّبيها الآن.', en: 'Built in the Mirror Lab from shop photos. Try it on now.' },
    cta: ears ? PRODUCTS.earrings.cta : PRODUCTS.bracelet.cta,
    glb: URL.createObjectURL(new Blob([rec.glb], { type: 'model/gltf-binary' })),
    usdz: rec.usdz ? URL.createObjectURL(new Blob([rec.usdz], { type: 'model/vnd.usdz+zip' })) : null };
  tryon.useCustom();
  applyProduct('custom');
}
if (CUSTOM) loadCustom().catch(showErr);
$('#btn-try').addEventListener('click', () => tryon.open());
$('#btn-close').addEventListener('click', () => tryon.close());
$('#btn-flip').addEventListener('click', () => tryon.flip());
$('#btn-shot').addEventListener('click', () => tryon.snapshot());
$('#btn-photo').addEventListener('click', () => $('#file').click());
$('#btn-photo2').addEventListener('click', () => $('#file').click());
$('#file').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) tryon.photo(f); e.target.value = ''; });
document.querySelectorAll('[data-size]').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('[data-size]').forEach((x) => x.classList.toggle('sel', x.dataset.size === b.dataset.size));
  const k = CIRO.sizes[b.dataset.size];
  studio.setSize(k); tryon.setSize(k);
}));
const isMobile = IS_IOS || /Android|Mobile/i.test(navigator.userAgent);
const IS_ANDROID = /Android/i.test(navigator.userAgent);
const QUICK_LOOK = (() => { try { return document.createElement('a').relList.supports('ar'); } catch (e) { return false; } })();
let mvReady = null;
function loadViewer() {
  return mvReady || (mvReady = new Promise((ok, no) => {
    if (customElements.get('model-viewer')) return ok();
    const s = document.createElement('script'); s.type = 'module'; s.src = './vendor/model-viewer.min.js';
    s.onload = () => customElements.whenDefined('model-viewer').then(ok); s.onerror = no; document.head.appendChild(s);
  }));
}
const abs = (f) => new URL(f, location.href).href.split('#')[0];
function show3D() {
  const dlg = $('#room');
  dlg.classList.toggle('desk', !isMobile);
  if (!isMobile && window.qrcode && PROD.id !== 'custom' && $('#qr').dataset.done !== PROD.id) {
    const q = qrcode(0, 'M'); q.addData(location.origin + location.pathname + (PROD.id === 'earrings' ? '?p=earrings' : '') + '#room'); q.make();
    $('#qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); $('#qr').dataset.done = PROD.id;
  }
  if (!dlg.open) dlg.showModal();
  loadViewer();
}
$('#btn-room').addEventListener('click', () => {
  // iPhone / iPad: open Apple's AR Quick Look directly, inside the tap (no 3D library needed)
  if (IS_IOS && QUICK_LOOK && PROD.usdz) {
    const a = document.createElement('a');
    a.rel = 'ar'; a.href = abs(PROD.usdz) + '#allowsContentScaling=0';
    a.appendChild(document.createElement('img'));
    document.body.appendChild(a); a.click(); a.remove();
    return;
  }
  // Android: Google Scene Viewer (ARCore), falls back to the 3D view on this page
  if (IS_ANDROID) {
    const glb = abs(PROD.glb);
    const back = location.origin + location.pathname + '#view3d';
    location.href = 'intent://arvr.google.com/scene-viewer/1.0?file=' + encodeURIComponent(glb) +
      '&mode=ar_preferred&resizable=false&title=' + encodeURIComponent('The Ciro ' + PROD.kind.en) +
      '#Intent;scheme=https;package=com.google.ar.core;action=android.intent.action.VIEW;S.browser_fallback_url=' + encodeURIComponent(back) + ';end;';
    return;
  }
  show3D();   // desktop: 3D piece + QR to open AR on the phone
});
if (location.hash === '#view3d') setTimeout(show3D, 300);
if (location.hash === '#room' && isMobile) { setTimeout(() => toast(lang === 'ar' ? 'اضغطي «شوفيه في مكانك»' : 'Tap “See it in your space”'), 800); }
$('#room-close').addEventListener('click', () => $('#room').close());
if (new URLSearchParams(location.search).get('test')) tryon.photo && window.__tryon.photoFromUrl(new URLSearchParams(location.search).get('test'));

/* أطلس كُن · عدة الواقعية لمعرض البلازا: سيارات مشكّلة، نخيل بسعف حقيقي الشكل، دواخل المحلات خلف الزجاج، شجيرات، أسطح، مبانٍ محيطة، ومؤثرات الإضاءة.
   كل شيء يُرسم على الجهاز (بدون تنزيل نماذج)، ومجمّع في InstancedMesh حتى يبقى خفيفاً على الجوال. */
import * as THREE from 'three';

const rnd = s => { let x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V1 = new THREE.Vector3(), S1 = new THREE.Vector3(), E = new THREE.Euler();
const mat = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => M4.compose(V1.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S1.set(sx, sy, sz)).clone();
function inst(geo, material, mats, o = {}) { const m = new THREE.InstancedMesh(geo, material, mats.length); mats.forEach((x, i) => m.setMatrixAt(i, x)); if (o.colors) o.colors.forEach((c, i) => m.setColorAt(i, c)); m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; return m; }

/* ---------- cars ---------- */
function carGeos() {
  const side = (pts, depth, bevel) => { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; p.length === 4 ? s.quadraticCurveTo(p[0], p[1], p[2], p[3]) : s.lineTo(p[0], p[1]); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 12 }); g.translate(0, 0, -depth / 2); g.rotateY(-Math.PI / 2); return g; }; // length ends up along z, width along x
  const body = side([[-2.02, 0.34], [-2.16, 0.36, -2.16, 0.56], [-2.14, 0.8, -1.9, 0.84], [-1.0, 0.92, -0.86, 0.95], [1.5, 0.98], [1.95, 0.96, 2.1, 0.86], [2.2, 0.6, 2.14, 0.4], [2.1, 0.33, 1.96, 0.33], [1.78, 0.33], [1.74, 0.6, 1.4, 0.62], [1.06, 0.6, 1.02, 0.33], [-0.98, 0.33], [-1.02, 0.6, -1.36, 0.62], [-1.7, 0.6, -1.74, 0.33]], 1.42, 0.17);
  const cabin = side([[-0.92, 0.93], [-0.42, 1.36, -0.3, 1.38], [0.86, 1.4], [1.02, 1.4, 1.12, 1.32], [1.58, 0.96]], 1.2, 0.15);
  const roof = side([[-0.36, 1.375], [-0.3, 1.43, -0.2, 1.44], [0.82, 1.455], [0.98, 1.45, 1.06, 1.385]], 1.02, 0.14);
  const wheel = new THREE.CylinderGeometry(0.335, 0.335, 0.24, 20); wheel.rotateZ(Math.PI / 2);
  const hub = new THREE.CylinderGeometry(0.2, 0.2, 0.25, 12); hub.rotateZ(Math.PI / 2);
  return { body, cabin, roof, wheel, hub, lamp: new THREE.BoxGeometry(0.36, 0.07, 0.05), plate: new THREE.BoxGeometry(0.5, 0.13, 0.03) };
}
export function cars(list) { // list: [x, z, rotY, colorHex, scale]
  const G = carGeos(), g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.32, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.25 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x0b1215, roughness: 0.04, metalness: 0.9, envMapIntensity: 1.8 });
  const tyre = new THREE.MeshStandardMaterial({ color: 0x141516, roughness: 0.9 }), alloy = new THREE.MeshStandardMaterial({ color: 0xb9bec2, roughness: 0.3, metalness: 0.9 });
  const head = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, emissive: 0xfff3d6, emissiveIntensity: 0.15, roughness: 0.2 }), tail = new THREE.MeshStandardMaterial({ color: 0x7a0f12, emissive: 0xff1a1a, emissiveIntensity: 0.25, roughness: 0.3 }), plate = new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.6 });
  const B = [], C = [], W = [], H = [], T = [], PL = [], cols = [];
  list.forEach(([x, z, ry, col, sc = 1, tall = 1]) => {
    const base = mat(x, 0, z, ry, sc, sc * tall, sc); B.push(base); C.push(base); cols.push(new THREE.Color(col));
    const loc = (lx, ly, lz) => { const v = new THREE.Vector3(lx * sc, ly * sc, lz * sc).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); return [x + v.x, v.y, z + v.z]; };
    [[-0.84, -1.38], [0.84, -1.38], [-0.84, 1.4], [0.84, 1.4]].forEach(p => { const q = loc(p[0], 0.335, p[1]); W.push(mat(q[0], q[1], q[2], ry, sc, sc, sc)); });
    [-0.58, 0.58].forEach(lx => { let q = loc(lx, 0.72 * tall, -2.2); H.push(mat(q[0], q[1], q[2], ry, sc, sc, sc)); q = loc(lx, 0.8 * tall, 2.24); T.push(mat(q[0], q[1], q[2], ry, sc, sc, sc)); });
    const q = loc(0, 0.5, 2.27); PL.push(mat(q[0], q[1], q[2], ry, sc, sc, sc));
  });
  g.add(inst(G.body, paint, B, { colors: cols }), inst(G.roof, paint, B, { colors: cols }), inst(G.cabin, glass, C), inst(G.wheel, tyre, W), inst(G.hub, alloy, W, { cast: false }), inst(G.lamp, head, H, { cast: false }), inst(G.lamp, tail, T, { cast: false }), inst(G.plate, plate, PL, { cast: false }));
  g.userData = { head, tail }; return g;
}

/* ---------- palms ---------- */
function frondTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const g = c.getContext('2d'); g.clearRect(0, 0, 256, 1024); g.lineCap = 'round';
  for (let i = 0; i < 74; i++) { const t = i / 73, y = 1004 - t * 968, len = (0.28 + 0.72 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.82)) * 118, sh = 26 + rnd(i) * 22;
    for (const s of [-1, 1]) { const k = 0.82 + rnd(i * 3 + s) * 0.3; g.strokeStyle = `hsl(${92 + rnd(i + s) * 22},${44 + rnd(i * 2) * 16}%,${sh * (s < 0 ? 0.92 : 1.05)}%)`; g.lineWidth = 6.5 - t * 3; g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * len * 0.5 * k, y - 26, 128 + s * len * k, y - 16 - t * 40); g.stroke(); } }
  g.strokeStyle = '#8c8a3c'; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 1024); g.lineTo(128, 40); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function trunkTex() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#6f5a43'; g.fillRect(0, 0, 128, 512);
  for (let r = 0; r < 32; r++) for (let k = 0; k < 6; k++) { const x = (k + (r % 2) * 0.5) * 128 / 6, y = r * 16; g.fillStyle = `hsl(${28 + rnd(r * 7 + k) * 10},${22 + rnd(r + k) * 12}%,${24 + rnd(r * 3 + k * 5) * 18}%)`; g.beginPath(); g.moveTo(x, y + 16); g.lineTo(x + 11, y + 1); g.lineTo(x + 22, y + 16); g.closePath(); g.fill(); g.fillRect(x - 128, y + 16, 0, 0); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 3); return t;
}
export function palms(list) { // list: [x, z, height]
  const g = new THREE.Group(), ft = frondTex();
  const fm = new THREE.MeshStandardMaterial({ map: ft, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.75 }), dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: ft, alphaTest: 0.42 });
  const fg = new THREE.PlaneGeometry(1.5, 4.4, 4, 12); fg.translate(0, 2.2, 0); const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = y / 4.4; p.setZ(i, -Math.abs(x) * 0.42 - t * t * 1.9); p.setY(i, y - t * t * 0.55); } fg.computeVertexNormals();
  const tm = new THREE.MeshStandardMaterial({ map: trunkTex(), roughness: 1 }), tg = new THREE.CylinderGeometry(0.17, 0.3, 1, 10, 14); tg.translate(0, 0.5, 0); const tp = tg.attributes.position; for (let i = 0; i < tp.count; i++) { const y = tp.getY(i), k = 1 + 0.07 * Math.sin(y * 62) + (y < 0.08 ? (0.08 - y) * 5 : 0); tp.setX(i, tp.getX(i) * k + 0.5 * y * y * 0.6); tp.setZ(i, tp.getZ(i) * k); } tg.computeVertexNormals();
  const crown = new THREE.SphereGeometry(0.42, 10, 8), cm = new THREE.MeshStandardMaterial({ color: 0x6d5a3a, roughness: 1 });
  const F = [], T = [], C = [];
  list.forEach(([x, z, h], n) => { const ry = rnd(n + 1) * 6.28, lean = 0.3 * h * 0.6 / 1; T.push(mat(x, 0, z, ry, 1, h, 1)); const top = new THREE.Vector3(0.3 * h / h * 0.3 * h * 0 + 0.3, 0, 0); // crown offset follows the trunk bend (0.3 m at full height)
    top.applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); const cx = x + top.x, cz = z + top.z; C.push(mat(cx, h + 0.05, cz, 0, 1, 1.25, 1));
    for (let i = 0; i < 22; i++) { const ring = i < 9 ? 0 : i < 17 ? 1 : 2, a = i * 2.399 + rnd(n * 31 + i), pitch = [0.5, 1.05, 1.7][ring] + (rnd(n * 17 + i) - 0.5) * 0.3, s = [0.82, 1, 0.9][ring] * (0.9 + rnd(i + n) * 0.25) * (h / 7.2); F.push(mat(cx, h + 0.15, cz, a, s, s, s, pitch)); } });
  const fr = inst(fg, fm, F); fr.customDepthMaterial = dm; g.add(inst(tg, tm, T), inst(crown, cm, C), fr); return g;
}

/* ---------- shrubs and planters ---------- */
export function shrubs(list) { // [x, y, z, size]
  const geo = new THREE.SphereGeometry(1, 14, 10), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.16 * Math.sin(x * 5.1 + y * 3.3) * Math.cos(z * 4.7 + y * 2.1) + 0.08 * Math.sin(x * 11 + z * 9); p.setXYZ(i, x * k, y * k * 0.8, z * k); } geo.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  return inst(geo, m, list.map((s, i) => mat(s[0], s[1], s[2], rnd(i) * 6, s[3], s[3] * (0.8 + rnd(i * 3) * 0.3), s[3])), { colors: list.map((s, i) => new THREE.Color().setHSL(0.27 + rnd(i * 5) * 0.06, 0.42, 0.2 + rnd(i * 9) * 0.1)) });
}

/* ---------- what you see through the glass ---------- */
const INC = {};
export function interiorTex(kind) { // fnb | retail | office | clinic | empty
  if (INC[kind]) return INC[kind];
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), W = 1024, H = 512;
  const wall = { fnb: ['#5b4633', '#2c2119'], retail: ['#e9e4da', '#b9b2a4'], office: ['#d9dcdc', '#9aa3a6'], clinic: ['#e6eeee', '#a9bcbc'], empty: ['#8d8a84', '#5b5955'] }[kind];
  let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, wall[0]); gr.addColorStop(1, wall[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const glow = (x, y, r, col) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  if (kind === 'empty') { g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; for (let x = 0; x < W; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, H - 40, W, 40); glow(W / 2, 60, 300, 'rgba(255,255,255,.18)'); }
  else if (kind === 'fnb') { for (let i = 0; i < 6; i++) { const x = 90 + i * 170; g.strokeStyle = '#1a1410'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 110); g.stroke(); glow(x, 130, 120, 'rgba(255,196,120,.85)'); g.fillStyle = '#f7d9a0'; g.beginPath(); g.arc(x, 122, 13, 0, 7); g.fill(); }
    g.fillStyle = '#20312c'; g.fillRect(40, 190, 420, 120); g.fillStyle = '#e9dcc1'; g.font = '600 30px sans-serif'; for (let i = 0; i < 4; i++) g.fillRect(70, 212 + i * 22, 180 + rnd(i) * 160, 6);
    g.fillStyle = '#3a2a1c'; g.fillRect(520, 330, 470, 150); g.fillStyle = '#c9a877'; g.fillRect(520, 322, 470, 14); for (let i = 0; i < 7; i++) { g.fillStyle = ['#b5522f', '#e3c27a', '#6d8b52', '#d9d2c2'][i % 4]; g.fillRect(540 + i * 62, 288, 38, 34); }
    for (let i = 0; i < 4; i++) { const x = 70 + i * 110; g.fillStyle = '#1b1512'; g.fillRect(x, 400, 70, 8); g.fillRect(x + 30, 408, 10, 70); g.fillRect(x - 26, 430, 22, 50); g.fillRect(x + 74, 430, 22, 50); } }
  else if (kind === 'retail') { for (let i = 0; i < 9; i++) glow(60 + i * 115, 20, 110, 'rgba(255,255,255,.75)');
    for (let s = 0; s < 4; s++) { const x0 = 30 + s * 250; g.fillStyle = '#f7f5f0'; g.fillRect(x0, 110, 215, 330); for (let r = 0; r < 5; r++) { const y = 130 + r * 62; g.fillStyle = '#b8b0a0'; g.fillRect(x0, y + 46, 215, 6); for (let k = 0; k < 9; k++) { g.fillStyle = `hsl(${rnd(s * 50 + r * 9 + k) * 360},${38 + rnd(k + r) * 30}%,${42 + rnd(k * 3 + s) * 28}%)`; const hh = 22 + rnd(k + r * 4 + s) * 22; g.fillRect(x0 + 8 + k * 23, y + 46 - hh, 18, hh); } } }
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, H - 60, W, 60); }
  else if (kind === 'office') { for (let i = 0; i < 5; i++) { g.fillStyle = '#f8fbfb'; g.fillRect(80 + i * 200, 26, 120, 12); glow(140 + i * 200, 36, 130, 'rgba(240,250,255,.55)'); }
    g.fillStyle = '#2d4a4a'; g.fillRect(0, 120, 300, 250); g.fillStyle = '#d6c08f'; g.fillRect(90, 220, 120, 10); g.fillRect(110, 245, 80, 6);
    for (let i = 0; i < 4; i++) { const x = 360 + i * 165; g.fillStyle = '#6a7478'; g.fillRect(x, 360, 130, 10); g.fillRect(x + 8, 370, 8, 110); g.fillRect(x + 114, 370, 8, 110); g.fillStyle = '#12181b'; g.fillRect(x + 34, 300, 62, 44); g.fillStyle = '#5fd0e0'; g.fillRect(x + 38, 304, 54, 36); g.fillStyle = '#12181b'; g.fillRect(x + 60, 344, 10, 16); }
    g.fillStyle = '#4c7a3c'; g.beginPath(); g.ellipse(330, 380, 26, 60, 0, 0, 7); g.fill(); }
  else { for (let i = 0; i < 5; i++) { g.fillStyle = '#fff'; g.fillRect(80 + i * 200, 22, 120, 12); glow(140 + i * 200, 34, 140, 'rgba(255,255,255,.6)'); }
    g.fillStyle = '#ffffff'; g.fillRect(60, 300, 420, 180); g.fillStyle = '#9fd0c8'; g.fillRect(60, 292, 420, 12); g.fillStyle = '#2f8f86'; g.fillRect(230, 150, 26, 90); g.fillRect(198, 182, 90, 26);
    for (let i = 0; i < 4; i++) { g.fillStyle = '#7fa6b3'; g.fillRect(560 + i * 108, 380, 84, 60); g.fillRect(560 + i * 108, 330, 84, 44); g.fillStyle = '#4c5d63'; g.fillRect(566 + i * 108, 440, 8, 40); g.fillRect(630 + i * 108, 440, 8, 40); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (INC[kind] = t);
}

/* ---------- surrounding city so the plaza does not float in an empty desert ---------- */
function facadeTex(seed, warm) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = warm ? '#d9cdb8' : '#cfd0cc'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const lit = rnd(seed + x * 13 + y * 7) > 0.72; g.fillStyle = lit ? '#f2d9a2' : `hsl(200,${14 + rnd(x + y * seed) * 12}%,${20 + rnd(x * 3 + y + seed) * 16}%)`; g.fillRect(x * 64 + 12, y * 64 + 14, 40, 34); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x * 64 + 12, y * 64 + 48, 40, 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
export function city() {
  const g = new THREE.Group(), T = [facadeTex(3, true), facadeTex(11, false), facadeTex(23, true)];
  const B = [[-95, 62, 30, 16, 22], [-55, 66, 26, 12, 20], [-18, 64, 34, 20, 24], [28, 68, 30, 14, 22], [70, 62, 28, 18, 26], [112, 66, 30, 12, 20], [-140, 60, 34, 14, 26], [-98, -18, 26, 14, 40], [-104, 30, 24, 10, 24], [100, -20, 30, 16, 36], [104, 28, 24, 12, 26], [-70, -78, 40, 14, 24], [-10, -82, 46, 18, 26], [52, -80, 36, 12, 24], [110, -76, 34, 22, 28], [-150, -60, 40, 18, 30], [160, 10, 30, 26, 30], [-170, 10, 30, 22, 30]];
  B.forEach((b, i) => { const t = T[i % 3].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(b[2] / 9)), Math.max(1, Math.round(b[3] / 3.6)) / 8 * 1); t.repeat.y = Math.max(1, Math.round(b[3] / 3.6)) / 8; const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); const top = new THREE.MeshStandardMaterial({ color: 0xbdb7ab, roughness: 1 });
    const bx = new THREE.Mesh(new THREE.BoxGeometry(b[2], b[3], b[4]), [m, m, top, top, m, m]); bx.position.set(b[0], b[3] / 2, b[1]); bx.castShadow = true; bx.receiveShadow = true; g.add(bx); });
  return g;
}

/* ---------- roof kit: AC units ---------- */
export function roofUnits(list) { // [x, y, z, ry]
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xd8dad8, roughness: 0.55, metalness: 0.4 }), d = new THREE.MeshStandardMaterial({ color: 0x2a2f31, roughness: 0.6 });
  const fan = new THREE.CylinderGeometry(0.42, 0.42, 0.06, 16);
  g.add(inst(new THREE.BoxGeometry(1.5, 0.95, 1.1), m, list.map(s => mat(s[0], s[1] + 0.55, s[2], s[3]))), inst(fan, d, list.map(s => mat(s[0], s[1] + 1.04, s[2], s[3])), { cast: false }), inst(new THREE.BoxGeometry(1.7, 0.1, 1.3), d, list.map(s => mat(s[0], s[1] + 0.05, s[2], s[3])), { cast: false }));
  return g;
}
export { inst, mat, rnd };

/* ---------- cinematic finish: ambient occlusion + soft glow, with a plain fallback ---------- */
export async function fx(renderer, scene, camera, w, h, mob) {
  const P = './vendor/three/postprocessing/', [EC, RP, UB, OP, GT] = await Promise.all([import(P + 'EffectComposer.js'), import(P + 'RenderPass.js'), import(P + 'UnrealBloomPass.js'), import(P + 'OutputPass.js'), import(P + 'GTAOPass.js')]);
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: mob ? 2 : 4 }), c = new EC.EffectComposer(renderer, rt), rp = new RP.RenderPass(scene, camera); c.addPass(rp);
  const gt = new GT.GTAOPass(scene, camera, w, h); gt.blendIntensity = 1; gt.updateGtaoMaterial({ radius: 1.6, distanceExponent: 1.2, thickness: 1.4, scale: 1.2, samples: mob ? 8 : 14, screenSpaceRadius: false }); c.addPass(gt);
  const bl = new UB.UnrealBloomPass(new THREE.Vector2(w, h), 0.14, 0.6, 0.92); c.addPass(bl); c.addPass(new OP.OutputPass());
  return { c, bl, gt, ao(on) { gt.enabled = on; }, size(w, h, pr) { c.setPixelRatio(pr); c.setSize(w, h); }, render(sc, inside) { rp.scene = sc; gt.scene = sc; c.render(); }, dispose() { c.dispose(); rt.dispose(); gt.dispose && gt.dispose(); bl.dispose(); } };
}

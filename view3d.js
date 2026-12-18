/* أطلس كُن — المعاينة الواقعية: يحوّل أي قطعة أو كروكي إلى مشهد ثلاثي الأبعاد واقعي (فيلا، سور، حوش، شارع، شمس وظلال حقيقية) مع تصدير صورة 4K
   كل شيء يُبنى إجرائياً على الجهاز من أبعاد الأرض والارتدادات ونسبة البناء. لا نماذج جاهزة ولا خوادم. */
import * as THREE from 'three';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { Sky } from './vendor/three/Sky.js';

const rad = Math.PI / 180, MOB = () => matchMedia('(max-width:820px)').matches;
let V = null; // live viewer state
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- small helpers ---------- */
const areaS = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
const inside = (pt, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

/* ---------- procedural textures ---------- */
function canvasTex(size, draw, rep) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.repeat.set(rep[0], rep[1]); return t; }
function noise(g, s, base, amp, n, r) { g.fillStyle = base; g.fillRect(0, 0, s, s); const R = rng(r || 7); for (let i = 0; i < n; i++) { const v = Math.floor(128 + (R() - 0.5) * amp); g.fillStyle = `rgba(${v},${v},${v},${0.05 + R() * 0.08})`; const w = 1 + R() * 3; g.fillRect(R() * s, R() * s, w, w); } }
/* photographed materials (Poly Haven, CC0, see tex/CREDITS.txt). They load once in the background; every TEX.* falls back to the drawn texture until its photo is in. */
const PH = {}, PHN = {}, PHV = new URL(import.meta.url).searchParams.get('v') || '1';
const photo = (k, rep) => { const s = PH[k]; if (!s) return null; const t = s.clone(); t.needsUpdate = true; if (rep) t.repeat.set(rep[0], rep[1]); return t; };
const photoN = (k, rep) => { const s = PHN[k]; if (!s) return null; const t = s.clone(); t.needsUpdate = true; if (rep) t.repeat.set(rep[0], rep[1]); return t; };
export const photos = PH;
export const ready = (() => {
  const mob = MOB(), L = new THREE.TextureLoader(), base = new URL('./tex/', import.meta.url).href;
  const one = (k, n) => new Promise(res => L.load(base + k + (n ? '_n' : mob ? '-s' : '') + '.jpg?v=' + PHV, t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (!n) t.colorSpace = THREE.SRGBColorSpace; (n ? PHN : PH)[k] = t; res(1); }, undefined, () => res(0)));
  const all = Promise.all(['asphalt', 'paver', 'sand', 'grass', 'plaster', 'stone', 'wood', 'roof', 'oak', 'ash'].map(k => one(k)).concat(mob ? [] : ['asphalt', 'paver', 'sand', 'plaster', 'stone'].map(k => one(k, 1))));
  let late = false; all.then(() => { if (late && V && !V.in) { rebuild(false); if (V.ground) { const t = photo('sand', [120, 120]); if (t) { V.ground.material.map.dispose(); V.ground.material.map = t; V.ground.material.needsUpdate = true; } } } });
  return Promise.race([all, new Promise(r => setTimeout(() => { late = true; r(0); }, 3500))]);
})();
const TEX0 = {
  sand: () => canvasTex(512, (g, s) => { noise(g, s, '#c9a878', 120, 9000, 3); const R = rng(11); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(150,118,78,${0.05 + R() * 0.06})`; g.lineWidth = 2 + R() * 5; g.beginPath(); const y = R() * s; g.moveTo(0, y); g.bezierCurveTo(s * 0.3, y + 20 * (R() - 0.5), s * 0.6, y + 30 * (R() - 0.5), s, y + 20 * (R() - 0.5)); g.stroke(); } }, [60, 60]),
  asphalt: () => canvasTex(256, (g, s) => noise(g, s, '#2c2f33', 160, 7000, 5), [10, 40]),
  paver: () => canvasTex(256, (g, s) => { noise(g, s, '#b9b2a6', 90, 3000, 9); g.strokeStyle = 'rgba(70,64,58,.55)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * s / 4); g.lineTo(s, i * s / 4); g.stroke(); for (let j = 0; j <= 4; j++) { const x = j * s / 4 + (i % 2 ? s / 8 : 0); g.beginPath(); g.moveTo(x, i * s / 4); g.lineTo(x, (i + 1) * s / 4); g.stroke(); } } }),
  stone: tint => canvasTex(512, (g, s) => { g.fillStyle = '#3a3228'; g.fillRect(0, 0, s, s); const R = rng(21); let y = 0; while (y < s) { const h = 22 + R() * 26; let x = -R() * 60; while (x < s) { const w = 60 + R() * 130, v = 0.78 + R() * 0.3; g.fillStyle = `rgb(${Math.round(tint[0] * v)},${Math.round(tint[1] * v)},${Math.round(tint[2] * v)})`; g.fillRect(x + 2, y + 2, w - 4, h - 4); x += w; } y += h; } noise2(g, s); }),
  wood: () => canvasTex(256, (g, s) => { const R = rng(31); for (let x = 0; x < s; x += 32) { const v = 0.8 + R() * 0.35; g.fillStyle = `rgb(${Math.round(122 * v)},${Math.round(82 * v)},${Math.round(50 * v)})`; g.fillRect(x, 0, 30, s); g.fillStyle = '#2a1c12'; g.fillRect(x + 30, 0, 2, s); for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(60,36,20,${0.1 + R() * 0.15})`; g.beginPath(); const xx = x + R() * 30; g.moveTo(xx, 0); g.lineTo(xx + (R() - 0.5) * 6, s); g.stroke(); } } }),
  plaster: () => canvasTex(256, (g, s) => noise(g, s, '#ffffff', 60, 5000, 13), [3, 3]),
  grass: () => canvasTex(256, (g, s) => { g.fillStyle = '#4f7d3a'; g.fillRect(0, 0, s, s); const R = rng(41); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${40 + R() * 70},${95 + R() * 80},${30 + R() * 40},.5)`; g.fillRect(R() * s, R() * s, 1.5, 3); } }, [6, 6]),
};
const TEX = {
  sand: () => photo('sand', [120, 120]) || TEX0.sand(), asphalt: () => photo('asphalt', [20, 80]) || TEX0.asphalt(), paver: () => photo('paver', [1.25, 1.25]) || TEX0.paver(),
  stone: tint => photo('stone') || TEX0.stone(tint), wood: () => photo('wood') || TEX0.wood(), plaster: () => photo('plaster') || TEX0.plaster(), grass: () => photo('grass', [6, 6]) || TEX0.grass(),
};
// box faces mapped in metres (one tile = s metres) so photographed plaster keeps its real grain on walls of any size
function wuv(geo, w, h, d, s) { const uv = geo.attributes.uv, f = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const k = f[i >> 2]; uv.setXY(i, uv.getX(i) * k[0] / s, uv.getY(i) * k[1] / s); } }
function plasterOn(m, s = 2.6) { const t = photo('plaster'); if (!t) return m; m.map = t; m.roughnessMap = null; const n = photoN('plaster'); if (n) { m.normalMap = n; m.normalScale = new THREE.Vector2(0.55, 0.55); } m.userData.wuv = s; return m; }
function noise2(g, s) { const R = rng(99); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${R() > 0.5 ? 255 : 0},${R() > 0.5 ? 255 : 0},${R() > 0.5 ? 255 : 0},.035)`; g.fillRect(R() * s, R() * s, 2, 2); } }

const STYLES = {
  white: { name: 'مودرن أبيض', wall: 0xf2efe8, accent: 0x2b2f33, stone: [176, 160, 136], fence: 0xe9e4da, frame: 0x1c1f22 },
  warm: { name: 'حجري دافئ', wall: 0xe6d6ba, accent: 0x7a5a3c, stone: [196, 166, 120], fence: 0xdcc9a6, frame: 0x3a2c20 },
  dark: { name: 'داكن فاخر', wall: 0x3b3e42, accent: 0xc9a86a, stone: [92, 88, 84], fence: 0x34373b, frame: 0x101214 },
};

/* ---------- scene pieces ---------- */
function mats(st) {
  const hasP = !!PH.plaster, pl = hasP ? null : TEX.plaster(), wood = TEX.wood();
  const stone = TEX.stone(st.stone), sn = PH.stone ? photoN('stone') : null, sk = PH.stone ? new THREE.Color(st.stone[0] / 176, st.stone[1] / 158, st.stone[2] / 134) : new THREE.Color(1, 1, 1), rf = photo('roof');
  return {
    wall: plasterOn(new THREE.MeshStandardMaterial({ color: st.wall, roughness: 0.92, roughnessMap: pl })),
    accent: new THREE.MeshStandardMaterial({ color: st.accent, roughness: 0.6, metalness: st === STYLES.dark ? 0.55 : 0.1 }),
    stone: new THREE.MeshStandardMaterial(sn ? { map: stone, color: sk, roughness: 0.95, normalMap: sn, normalScale: new THREE.Vector2(1.2, 1.2) } : { map: stone, color: sk, roughness: 0.95, bumpMap: PH.stone ? null : stone, bumpScale: 0.6 }),
    wood: new THREE.MeshStandardMaterial({ map: wood, roughness: 0.7 }),
    frame: new THREE.MeshStandardMaterial({ color: st.frame, roughness: 0.45, metalness: 0.6 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x5c7887, roughness: 0.05, metalness: 0.9, envMapIntensity: 2.6, emissive: 0xffc27a, emissiveIntensity: 0 }),
    fence: plasterOn(new THREE.MeshStandardMaterial({ color: st.fence, roughness: 0.95, roughnessMap: pl })),
    roof: (() => { const m = new THREE.MeshStandardMaterial({ color: 0x8f8a80, roughness: 1, map: rf }); if (rf) m.userData.wuv = 3; return m; })(),
    metal: new THREE.MeshStandardMaterial({ color: 0x2a2d30, roughness: 0.4, metalness: 0.8 }),
    lamp: new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffd9a0, emissiveIntensity: 0 }),
  };
}
function box(parent, w, h, d, x, y, z, mat, sh = true) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); if (mat.userData.wuv) wuv(m.geometry, w, h, d, mat.userData.wuv); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; parent.add(m); return m; }
let LITE = false; // plan scene: lighter windows so hundreds of houses stay smooth
function tiled(mat, u, v) { const k = mat.uuid + '|' + u.toFixed(1) + '|' + v.toFixed(1); if (tiled.c && tiled.c.has(k)) return tiled.c.get(k); const m = mat.clone(); if (tiled.c) tiled.c.set(k, m); m.map = mat.map.clone(); m.map.needsUpdate = true; m.map.repeat.set(u, v); if (mat.bumpMap) m.bumpMap = m.map; if (mat.normalMap) { m.normalMap = mat.normalMap.clone(); m.normalMap.needsUpdate = true; m.normalMap.repeat.set(u, v); } return m; }
// a window on a wall face. side: 'f' front(+z) 'b' back(-z) 'l' left(-x) 'r' right(+x). (a = position along the wall, y = sill height)
function win(g, M, side, a, y, w, h, off, D2, W2) {
  const t = 0.07, grp = new THREE.Group(); const gl = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), M.glass); gl.position.y = h / 2; grp.add(gl);
  if (LITE) { const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.06), M.frame); b.position.set(0, h / 2, -0.03); grp.add(b); } else [[w + t * 2, t, 0, h + t / 2], [w + t * 2, t, 0, -t / 2], [t, h, -w / 2 - t / 2, h / 2], [t, h, w / 2 + t / 2, h / 2]].forEach(f => { const b = new THREE.Mesh(new THREE.BoxGeometry(f[0], f[1], 0.12), M.frame); b.position.set(f[2], f[3], 0); b.castShadow = true; grp.add(b); });
  if (w > 2.4 && !LITE) { const n = Math.round(w / 1.4); for (let i = 1; i < n; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.045, h, 0.09), M.frame); b.position.set(-w / 2 + i * w / n, h / 2, 0); grp.add(b); } }
  if (side === 'f') grp.position.set(a, y, D2 + off); else if (side === 'b') { grp.position.set(a, y, -D2 - off); grp.rotation.y = Math.PI; } else if (side === 'l') { grp.position.set(-W2 - off, y, a); grp.rotation.y = -Math.PI / 2; } else { grp.position.set(W2 + off, y, a); grp.rotation.y = Math.PI / 2; }
  g.add(grp); return grp;
}
function parapet(g, M, w, d, x, y, z, hh = 0.9) { const t = 0.18; box(g, w, hh, t, x, y + hh / 2, z + d / 2 - t / 2, M.wall); box(g, w, hh, t, x, y + hh / 2, z - d / 2 + t / 2, M.wall); box(g, t, hh, d, x - w / 2 + t / 2, y + hh / 2, z, M.wall); box(g, t, hh, d, x + w / 2 - t / 2, y + hh / 2, z, M.wall); box(g, w - 0.4, 0.05, d - 0.4, x, y + 0.17, z, M.roof, false); }

function villa(M, W, D, level) { // local frame: x along the frontage, +z toward the street, origin at footprint centre on the ground
  const g = new THREE.Group(), H1 = 3.7, H2 = 3.5, W2 = W / 2, D2 = D / 2;
  box(g, W, H1, D, 0, H1 / 2, 0, M.wall);
  box(g, W + 0.5, 0.22, D + 0.5, 0, H1 + 0.02, 0, M.accent); // floor band
  const two = level >= 2, bw = W * 0.6, cw = W - bw, bx = -W2 + bw / 2, cx = W2 - cw / 2, cset = Math.min(2.6, D * 0.18);
  let top = H1;
  if (two) {
    box(g, bw, H2, D, bx, H1 + H2 / 2, 0, M.wall); parapet(g, M, bw, D, bx, H1 + H2, 0);
    box(g, cw, H2, D - cset, cx, H1 + H2 / 2, -cset / 2, M.wall); parapet(g, M, cw, D - cset, cx, H1 + H2, -cset / 2);
    // terrace with glass railing over the entrance
    const rail = box(g, cw - 0.3, 1.0, 0.04, cx, H1 + 0.75, D2 - 0.12, M.glass, false); rail.material = M.glass; box(g, cw - 0.3, 0.05, 0.08, cx, H1 + 1.27, D2 - 0.12, M.frame);
    // framed feature window (projecting box frame)
    const fw = bw * 0.72, fh = H2 - 0.9, fz = D2 + 0.45, fy = H1 + 0.45;
    box(g, fw + 0.5, 0.22, 0.9, bx, fy + fh + 0.11, fz, M.accent); box(g, fw + 0.5, 0.22, 0.9, bx, fy - 0.11, fz, M.accent); box(g, 0.22, fh + 0.44, 0.9, bx - fw / 2 - 0.14, fy + fh / 2, fz, M.accent); box(g, 0.22, fh + 0.44, 0.9, bx + fw / 2 + 0.14, fy + fh / 2, fz, M.accent);
    win(g, M, 'f', bx, fy, fw, fh, 0.03, D2, W2);
    win(g, M, 'f', cx, H1 + 0.2, cw * 0.62, 2.5, 0.03, D2 - cset, W2);
    top = H1 + H2;
  } else parapet(g, M, W, D, 0, H1, 0);
  // stone feature wall between the two volumes, rising above the roof
  const sh = top + 1.3; box(g, 2.0, sh, 0.5, bx + bw / 2 - 0.2, sh / 2, D2 + 0.12, tiled(M.stone, 1.2, sh / 2.2));
  // ground floor: living room glazing, entrance with canopy and wood door
  win(g, M, 'f', bx - 0.6, 0.35, Math.max(2.4, bw * 0.62), 2.6, 0.03, D2, W2);
  const dx = cx + 0.2; box(g, 1.3, 2.7, 0.1, dx, 1.35, D2 + 0.06, tiled(M.wood, 0.6, 1)); box(g, 0.05, 0.5, 0.06, dx + 0.45, 1.2, D2 + 0.14, M.frame);
  win(g, M, 'f', dx - 1.15, 0.2, 0.5, 2.5, 0.03, D2, W2);
  box(g, cw + 0.4, 0.2, 2.2, cx, 3.0, D2 + 1.0, M.accent); box(g, 0.14, 3.0, 0.14, cx + cw / 2 - 0.1, 1.5, D2 + 1.9, M.frame);
  box(g, cw - 0.4, 0.16, 1.6, cx, 0.08, D2 + 0.8, M.roof); box(g, cw - 0.4, 0.16, 0.5, cx, 0.02, D2 + 1.75, M.roof);
  // side and back windows on every floor
  const floors = two ? [0.9, H1 + 0.9] : [0.9];
  floors.forEach((y, fi) => {
    const n = Math.max(2, Math.floor(D / 4.2)); for (let i = 0; i < n; i++) { const a = -D2 + (i + 0.5) * D / n; win(g, M, 'l', a, y, 0.9, 2.0, 0.03, D2, W2); if (!(fi === 1 && a > D2 - cset - 0.6)) win(g, M, 'r', a, y, 0.9, 2.0, 0.03, D2, W2); }
    const nb = Math.max(2, Math.floor(W / 4)); for (let i = 0; i < nb; i++) win(g, M, 'b', -W2 + (i + 0.5) * W / nb, y, 1.4, 1.7, 0.03, D2, W2);
  });
  if (level >= 3) { // roof annex with a pergola terrace
    const aw = bw * 0.7, ad = D * 0.42; box(g, aw, 3.0, ad, bx, top + 1.5, -D2 + ad / 2 + 0.6, M.wall); box(g, aw + 0.4, 0.18, ad + 0.4, bx, top + 3.05, -D2 + ad / 2 + 0.6, M.accent);
    win(g, M, 'f', bx, top + 0.3, aw * 0.6, 2.3, 0.03, -D2 + ad + 0.6, W2);
    const pz = -D2 + ad + 0.6 + 1.6; for (let i = 0; i < 7; i++) box(g, 0.08, 0.14, 3.0, bx - aw / 2 + 0.3 + i * (aw - 0.6) / 6, top + 2.75, pz, M.wood); box(g, 0.1, 2.7, 0.1, bx - aw / 2 + 0.3, top + 1.35, pz + 1.4, M.frame); box(g, 0.1, 2.7, 0.1, bx + aw / 2 - 0.3, top + 1.35, pz + 1.4, M.frame);
    top += 3.1;
  }
  // water tank + AC units on the roof (small honest details)
  box(g, 1.4, 1.1, 1.4, cx, (two ? H1 + H2 : H1) + 0.6, -D2 + 1.6, M.roof); box(g, 0.9, 0.7, 0.4, cx - 1.6, (two ? H1 + H2 : H1) + 0.4, -D2 + 1.2, M.metal);
  g.userData.top = top; return g;
}
function tower(M, W, D, n) { // commercial / mixed-use block: glazed retail podium + ribbon windows
  const g = new THREE.Group(), H0 = 4.6, Hf = 3.6, W2 = W / 2, D2 = D / 2;
  box(g, W, H0, D, 0, H0 / 2, 0, M.wall); const bays = Math.max(2, Math.round(W / 5));
  for (let i = 0; i < bays; i++) win(g, M, 'f', -W2 + (i + 0.5) * W / bays, 0.25, W / bays - 0.7, 3.3, 0.03, D2, W2);
  box(g, W + 0.6, 0.25, 2.2, 0, H0 - 0.5, D2 + 1.0, M.accent); box(g, W * 0.5, 0.8, 0.12, 0, H0 + 0.1, D2 + 0.1, M.frame);
  for (let f = 0; f < n - 1; f++) { const y = H0 + f * Hf; box(g, W, Hf, D, 0, y + Hf / 2, 0, M.wall); box(g, W + 0.3, 0.2, D + 0.3, 0, y + 0.02, 0, M.accent);
    win(g, M, 'f', 0, y + 0.9, W - 1.4, 2.0, 0.03, D2, W2); win(g, M, 'b', 0, y + 0.9, W - 1.4, 2.0, 0.03, D2, W2); win(g, M, 'l', 0, y + 0.9, D - 1.6, 2.0, 0.03, D2, W2); win(g, M, 'r', 0, y + 0.9, D - 1.6, 2.0, 0.03, D2, W2);
    const fins = Math.round(W / 2.2); for (let i = 0; i <= fins; i++) box(g, 0.1, Hf - 0.4, 0.5, -W2 + 0.7 + i * (W - 1.4) / fins, y + Hf / 2 + 0.1, D2 + 0.25, M.accent); }
  const top = H0 + (n - 1) * Hf; parapet(g, M, W, D, 0, top, 0, 1.1); box(g, 3, 2.6, 3, W2 - 2.4, top + 1.3, -D2 + 2.4, M.wall); g.userData.top = top + 1; return g;
}
/* ---------- individual designs: every plot gets its own architecture (4 villa designs, 3 tower designs, each mirrored or not, in 5 finishes) ---------- */
export const VILLAS = ['معاصر', 'مودرن بارز', 'كلاسيكي', 'نجدي حديث'], TOWERS = ['واجهة شريطية', 'سكني بشرفات', 'زجاجي'];
function sideWins(g, M, W, D, ys, ww = 0.9, wh = 2.0) { const W2 = W / 2, D2 = D / 2; ys.forEach(y => { const n = Math.max(2, Math.floor(D / 4.2)); for (let i = 0; i < n; i++) { const a = -D2 + (i + 0.5) * D / n; win(g, M, 'l', a, y, ww, wh, 0.03, D2, W2); win(g, M, 'r', a, y, ww, wh, 0.03, D2, W2); } const nb = Math.max(2, Math.floor(W / 4)); for (let i = 0; i < nb; i++) win(g, M, 'b', -W2 + (i + 0.5) * W / nb, y, 1.4, wh - 0.3, 0.03, D2, W2); }); }
function villaB(M, W, D, level) { // upper floor floats over a recessed glass ground floor, with a timber screen
  const g = new THREE.Group(), H1 = 3.6, H2 = 3.6, W2 = W / 2, D2 = D / 2, two = level >= 2, rs = 1.5, gd = D - rs, zf = D2 - rs, gg = new THREE.Group(); gg.position.z = -rs / 2; g.add(gg); let top;
  box(g, W - 0.9, H1, gd, 0, H1 / 2, -rs / 2, M.wall);
  win(g, M, 'f', -W * 0.17, 0.15, W * 0.5, 3.0, 0.03, zf, W2); box(g, 1.4, 2.9, 0.1, W * 0.27, 1.45, zf + 0.06, tiled(M.wood, 0.6, 1)); box(g, 0.05, 0.9, 0.06, W * 0.27 - 0.5, 1.3, zf + 0.14, M.frame);
  box(g, W * 0.5, 0.14, rs + 1.2, -W * 0.17, 0.07, zf + rs / 2 + 0.2, M.roof); box(g, 0.5, H1 + (two ? H2 : 0) + 1.1, D * 0.55, W2 - 0.2, (H1 + (two ? H2 : 0) + 1.1) / 2, -D * 0.1, tiled(M.stone, D * 0.2, (H1 + H2) / 2.4));
  if (two) {
    box(g, W, H2, D, 0, H1 + H2 / 2, 0, M.wall); box(g, W + 0.25, 0.26, D + 0.25, 0, H1 + 0.03, 0, M.accent); box(g, W + 0.25, 0.2, D + 0.25, 0, H1 + H2 - 0.02, 0, M.accent);
    const fw = W * 0.5, fx = -W * 0.2; win(g, M, 'f', fx, H1 + 0.55, fw, 2.5, 0.03, D2, W2); box(g, fw + 0.5, 0.16, 0.7, fx, H1 + 0.45, D2 + 0.35, M.accent); box(g, fw + 0.4, 1.0, 0.04, fx, H1 + 1.0, D2 + 0.68, M.glass, false);
    const s0 = W * 0.14, sw = W * 0.3, n = Math.max(6, Math.round(sw / 0.26)); for (let i = 0; i <= n; i++) box(g, 0.08, H2 - 0.6, 0.14, s0 + i * sw / n, H1 + H2 / 2, D2 + 0.12, M.wood); win(g, M, 'f', s0 + sw / 2, H1 + 0.7, sw - 0.5, 2.1, 0.0, D2, W2);
    box(g, 0.16, H1, 0.16, -W2 + 0.35, H1 / 2, D2 - 0.3, M.frame); box(g, 0.16, H1, 0.16, W * 0.1, H1 / 2, D2 - 0.3, M.frame); parapet(g, M, W, D, 0, H1 + H2, 0, 0.55); top = H1 + H2; sideWins(g, M, W, D, [H1 + 0.9]); sideWins(gg, M, W - 0.9, gd, [0.9], 0.8, 1.9);
  } else { box(g, W + 1.4, 0.3, D + 1.2, 0, H1 + 0.15, 0.3, M.accent); parapet(g, M, W - 0.9, gd, 0, H1 + 0.3, -rs / 2, 0.45); top = H1 + 0.3; sideWins(gg, M, W - 0.9, gd, [0.9]); }
  if (level >= 3) { const aw = W * 0.5, ad = D * 0.4; box(g, aw, 2.9, ad, -W * 0.18, top + 1.45, -D2 + ad / 2 + 0.8, M.glass); box(g, aw + 1.6, 0.2, ad + 2.6, -W * 0.18, top + 3.0, -D2 + ad / 2 + 1.6, M.accent); box(g, 0.12, 2.9, 0.12, -W * 0.18 + aw / 2 + 0.6, top + 1.45, -D2 + ad + 2.6, M.frame); box(g, 0.12, 2.9, 0.12, -W * 0.18 - aw / 2 - 0.6, top + 1.45, -D2 + ad + 2.6, M.frame); top += 3.1; }
  g.userData.top = top; return g;
}
function villaC(M, W, D, level) { // classic palace front: column portico, tall framed windows, cornice
  const g = new THREE.Group(), H1 = 3.9, H2 = 3.7, W2 = W / 2, D2 = D / 2, two = level >= 2, H = two ? H1 + H2 : H1, pw = Math.min(W * 0.42, 7), pd = 2.3;
  box(g, W, H, D, 0, H / 2, 0, M.wall); box(g, W + 0.2, 0.7, D + 0.2, 0, 0.35, 0, M.fence); box(g, W + 0.7, 0.34, D + 0.7, 0, H + 0.05, 0, M.accent); box(g, W + 0.4, 0.16, D + 0.4, 0, H - 0.3, 0, M.wall); if (two) box(g, W + 0.3, 0.2, D + 0.3, 0, H1, 0, M.accent);
  const cg = villaC.cg || (villaC.cg = new THREE.CylinderGeometry(0.26, 0.3, 1, 12)); [-pw / 2, -pw / 6, pw / 6, pw / 2].forEach(x => { const c = new THREE.Mesh(cg, M.wall); c.scale.y = H - 0.9; c.position.set(x, (H - 0.9) / 2 + 0.2, D2 + pd - 0.35); c.castShadow = true; g.add(c); box(g, 0.75, 0.24, 0.75, x, 0.3, D2 + pd - 0.35, M.accent); box(g, 0.72, 0.22, 0.72, x, H - 0.6, D2 + pd - 0.35, M.accent); });
  box(g, pw + 1.0, 0.62, pd + 0.4, 0, H - 0.2, D2 + pd / 2, M.wall); box(g, pw + 1.4, 0.2, pd + 0.8, 0, H + 0.2, D2 + pd / 2, M.accent); box(g, pw + 0.8, 0.2, pd + 0.3, 0, 0.1, D2 + pd / 2, M.roof); box(g, pw + 1.6, 0.1, pd + 1.1, 0, 0.05, D2 + pd / 2 + 0.2, M.roof);
  box(g, 2.1, 3.0, 0.12, 0, 1.7, D2 + 0.07, tiled(M.wood, 1, 1)); box(g, 0.05, 3.0, 0.14, 0, 1.7, D2 + 0.08, M.frame); box(g, 2.6, 0.28, 0.3, 0, 3.36, D2 + 0.12, M.accent);
  const fx = (W2 + pw / 2) / 2 + 0.1, ys = two ? [0.75, H1 + 0.6] : [0.75]; ys.forEach(y => [-fx, fx].forEach(x => { win(g, M, 'f', x, y, 1.35, 2.45, 0.03, D2, W2); box(g, 1.85, 0.16, 0.26, x, y - 0.1, D2 + 0.1, M.accent); box(g, 1.85, 0.24, 0.3, x, y + 2.6, D2 + 0.12, M.accent); }));
  if (two) { win(g, M, 'f', 0, H1 + 0.35, 2.3, 2.7, 0.03, D2, W2); box(g, pw - 0.2, 0.16, pd - 0.4, 0, H1 + 0.08, D2 + pd / 2 - 0.25, M.roof); box(g, pw - 0.5, 0.95, 0.1, 0, H1 + 0.6, D2 + pd - 0.75, M.fence); }
  [-1, 1].forEach(s => box(g, 0.55, H - 0.3, 0.55, s * (W2 - 0.1), (H - 0.3) / 2, D2 - 0.1, tiled(M.stone, 0.4, H / 2.4)));
  parapet(g, M, W, D, 0, H + 0.2, 0, 0.7); let top = H + 0.2; sideWins(g, M, W, D, two ? [0.9, H1 + 0.8] : [0.9], 1.0, 2.2);
  if (level >= 3) { const r = Math.min(W, D) * 0.2; box(g, r * 2.4, 2.6, r * 2.4, 0, top + 1.3, 0, M.wall); box(g, r * 2.4 + 0.4, 0.2, r * 2.4 + 0.4, 0, top + 2.65, 0, M.accent); const dm = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), M.wall); dm.position.y = top + 2.7; dm.castShadow = true; g.add(dm); win(g, M, 'f', 0, top + 0.4, r * 1.3, 1.8, 0.03, r * 1.2, r * 1.2); top += 2.7 + r; }
  g.userData.top = top; return g;
}
function villaD(M, W, D, level) { // modern Najdi: stepped volumes, corner tower, crenellated parapets, slit windows with shutters
  const g = new THREE.Group(), H1 = 3.8, H2 = 3.4, W2 = W / 2, D2 = D / 2, two = level >= 2, uw = W * 0.64, ux = -W2 + uw / 2, sb = Math.min(2.2, D * 0.16), tw = Math.min(3.6, W * 0.26), tx = W2 - tw / 2;
  const cren = (w, x, y, z) => { const n = Math.max(3, Math.round(w / 0.85)); for (let i = 0; i < n; i++) box(g, 0.36, 0.42, 0.2, x - w / 2 + (i + 0.5) * w / n, y + 0.21, z, M.wall, false); };
  const slit = (x, y, zf) => { win(g, M, 'f', x, y, 0.75, 2.1, 0.03, zf, W2); [-1, 1].forEach(s => box(g, 0.36, 2.1, 0.06, x + s * 0.62, y + 1.05, zf + 0.05, M.wood)); for (let i = -1; i <= 1; i++) { const t = box(g, 0.16, 0.16, 0.05, x + i * 0.32, y + 2.55, zf + 0.02, M.frame, false); t.rotation.z = Math.PI / 4; } };
  box(g, W, H1, D, 0, H1 / 2, 0, M.wall); box(g, W + 0.08, 0.14, D + 0.08, 0, H1 - 0.55, 0, M.accent); let top = H1;
  if (two) { const ud = D - sb; box(g, uw, H2, ud, ux, H1 + H2 / 2, -sb / 2, M.wall); box(g, uw + 0.08, 0.14, ud + 0.08, ux, H1 + H2 - 0.55, -sb / 2, M.accent); parapet(g, M, uw, ud, ux, H1 + H2, -sb / 2, 0.6); cren(uw, ux, H1 + H2 + 0.6, D2 - sb - 0.1); parapet(g, M, W - uw, D, W2 - (W - uw) / 2, H1, 0, 0.9); const k = Math.max(2, Math.floor(uw / 2.6)); for (let i = 0; i < k; i++) slit(ux - uw / 2 + (i + 0.5) * uw / k, H1 + 0.7, D2 - sb); box(g, uw - 0.4, 0.9, 0.16, ux, H1 + 0.45, D2 - 0.1, M.wall); cren(uw - 0.4, ux, H1 + 0.9, D2 - 0.1); top = H1 + H2; }
  else { parapet(g, M, W, D, 0, H1, 0, 0.8); cren(W, 0, H1 + 0.8, D2 - 0.1); }
  const th = top + 2.4; box(g, tw, th, tw, tx, th / 2, D2 - tw / 2 + 0.35, M.wall); box(g, tw + 0.08, 0.14, tw + 0.08, tx, th - 0.7, D2 - tw / 2 + 0.35, M.accent); cren(tw, tx, th, D2 + 0.25); for (let j = 0; j < 3; j++) for (let i = -1; i <= 1; i++) { const t = box(g, 0.2, 0.2, 0.05, tx + i * 0.5, th - 1.6 - j * 0.55, D2 + 0.37, M.frame, false); t.rotation.z = Math.PI / 4; } win(g, M, 'f', tx, 4.4, 0.6, Math.max(1.6, top - 5.6), 0.03, D2 + 0.35, W2);
  box(g, 1.9, 2.9, 0.12, tx, 1.45, D2 + 0.42, tiled(M.wood, 1, 1)); [-1, 1].forEach(s => box(g, 0.4, 3.3, 0.3, tx + s * 1.2, 1.65, D2 + 0.45, tiled(M.stone, 0.3, 1.4))); box(g, 2.9, 0.4, 0.34, tx, 3.3, D2 + 0.45, tiled(M.stone, 1.2, 0.2)); box(g, tw + 0.6, 0.16, 1.4, tx, 0.08, D2 + 1.0, M.roof);
  const k0 = Math.max(2, Math.floor((W - tw) / 2.8)); for (let i = 0; i < k0; i++) slit(-W2 + (i + 0.5) * (W - tw) / k0, 0.7, D2);
  sideWins(g, M, W, D, [0.9], 0.75, 1.9); if (two) sideWins(g, M, uw, D - sb, [H1 + 0.9], 0.75, 1.9); g.userData.top = th; return g;
}
function towerB(M, W, D, n) { // apartments over shops: balconies with glass rails, stone core
  const g = new THREE.Group(), H0 = 4.4, Hf = 3.3, W2 = W / 2, D2 = D / 2, top = H0 + (n - 1) * Hf, bays = Math.max(3, Math.round(W / 4.6)), bw = W / bays;
  box(g, W, H0, D, 0, H0 / 2, 0, M.wall); for (let i = 0; i < bays; i++) win(g, M, 'f', -W2 + (i + 0.5) * bw, 0.25, bw - 0.7, 3.2, 0.03, D2, W2); box(g, W + 0.5, 0.22, 2.0, 0, H0 - 0.45, D2 + 0.9, M.accent);
  box(g, W, top - H0, D, 0, (top + H0) / 2, 0, M.wall); const mid = Math.floor(bays / 2);
  for (let f = 0; f < n - 1; f++) { const y = H0 + f * Hf; for (let i = 0; i < bays; i++) { const x = -W2 + (i + 0.5) * bw; if (i === mid) continue; if ((i + f) % 2 === 0) { box(g, bw - 0.5, 0.16, 1.5, x, y + 0.08, D2 + 0.75, M.roof); box(g, bw - 0.5, 1.0, 0.04, x, y + 0.66, D2 + 1.47, M.glass, false); box(g, bw - 0.5, 0.05, 0.08, x, y + 1.18, D2 + 1.47, M.frame, false); win(g, M, 'f', x, y + 0.2, bw - 1.4, 2.4, 0.03, D2, W2); } else win(g, M, 'f', x, y + 0.95, bw - 1.8, 1.6, 0.03, D2, W2); }
    win(g, M, 'b', 0, y + 0.95, W - 2, 1.5, 0.03, D2, W2); const ns = Math.max(2, Math.floor(D / 5)); for (let i = 0; i < ns; i++) { const a = -D2 + (i + 0.5) * D / ns; win(g, M, 'l', a, y + 0.95, 1.4, 1.6, 0.03, D2, W2); win(g, M, 'r', a, y + 0.95, 1.4, 1.6, 0.03, D2, W2); } }
  const cx = -W2 + (mid + 0.5) * bw; box(g, bw - 0.6, top + 1.8 - H0, 0.6, cx, (top + 1.8 + H0) / 2, D2 + 0.2, tiled(M.stone, 1.2, (top - H0) / 2.4)); for (let f = 0; f < n - 1; f++) box(g, 0.5, 1.9, 0.08, cx, H0 + f * Hf + 1.6, D2 + 0.52, M.glass, false);
  parapet(g, M, W, D, 0, top, 0, 1.0); box(g, 3.2, 2.6, 3.2, W2 - 2.6, top + 1.3, -D2 + 2.6, M.wall); box(g, 2, 1.4, 2, -W2 + 2.4, top + 0.8, -D2 + 2.2, M.roof); g.userData.top = top + 1.8; return g;
}
function towerC(M, W, D, n) { // glass office block: curtain wall between floor slabs, clad core, floating crown
  const g = new THREE.Group(), H0 = 5.0, Hf = 3.7, W2 = W / 2, D2 = D / 2, top = H0 + (n - 1) * Hf, cw = Math.max(3.4, W * 0.2), gx = cw / 2, gw = W - cw;
  box(g, cw, top + 2.2, D, -W2 + cw / 2, (top + 2.2) / 2, 0, M.wall); for (let f = 0; f < n; f++) win(g, M, 'f', -W2 + cw / 2, (f ? H0 + (f - 1) * Hf : 0) + 1.0, 0.7, 2.2, 0.03, D2, W2); box(g, 0.5, top + 2.2, 0.5, -W2 + cw + 0.05, (top + 2.2) / 2, D2 + 0.05, tiled(M.stone, 0.4, top / 2.4));
  box(g, gw - 0.3, top, D - 0.5, gx, top / 2, 0, M.glass); box(g, gw + 0.2, 0.3, D + 0.2, gx, H0 - 0.15, 0, M.accent); for (let f = 1; f < n; f++) box(g, gw + 0.1, 0.28, D + 0.1, gx, H0 + f * Hf - 0.14, 0, M.accent);
  const fins = Math.max(3, Math.round(gw / 2.8)); for (let i = 0; i <= fins; i++) box(g, 0.1, top - H0, 0.34, gx - gw / 2 + 0.2 + i * (gw - 0.4) / fins, (top + H0) / 2, D2 - 0.1, M.frame); [-1, 1].forEach(s => box(g, 0.5, H0, 0.5, gx + s * (gw / 2 - 0.2), H0 / 2, D2 - 0.1, M.wall)); box(g, gw + 1.0, 0.22, 2.4, gx, H0 - 0.6, D2 + 1.1, M.accent);
  box(g, gw + 1.4, 0.24, D + 1.4, gx, top + 1.3, 0, M.accent); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(c => box(g, 0.16, 1.3, 0.16, gx + c[0] * (gw / 2 - 0.5), top + 0.65, c[1] * (D2 - 0.6), M.frame)); box(g, gw - 0.3, 0.06, D - 0.5, gx, top + 0.03, 0, M.roof, false); g.userData.top = top + 2.2; return g;
}
function mkHouse(M, W, D, level, des = 0, flip = false) { const g = [villa, villaB, villaC, villaD][des % 4](M, W, D, level); if (flip) g.scale.x = -1; return g; }
function mkBlock(M, W, D, n, des = 0, flip = false) { const g = [tower, towerB, towerC][des % 3](M, W, D, n); if (flip) g.scale.x = -1; return g; }
function palm(h, R) {
  const g = new THREE.Group(), tm = palm.tm || (palm.tm = new THREE.MeshStandardMaterial({ color: 0x6d5a45, roughness: 1 })), fm = palm.fm || (palm.fm = new THREE.MeshStandardMaterial({ color: 0x3f6d34, roughness: 0.8, side: THREE.DoubleSide }));
  const segs = 7, lean = (R() - 0.5) * 0.9; for (let i = 0; i < segs; i++) { const t = i / segs, m = new THREE.Mesh(new THREE.CylinderGeometry(0.2 - t * 0.05, 0.24 - t * 0.05, h / segs + 0.05, 7), tm); m.position.set(lean * t * t, (i + 0.5) * h / segs, 0); m.castShadow = true; g.add(m); }
  const crown = new THREE.Group(); crown.position.set(lean, h, 0); const fg = palm.fg || (palm.fg = (() => { const geo = new THREE.PlaneGeometry(0.75, 3.4, 1, 6); geo.translate(0, 1.7, 0); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, -Math.pow(y / 3.4, 2) * 1.7); p.setX(i, p.getX(i) * (1 - y / 3.4 * 0.85)); } geo.computeVertexNormals(); return geo; })());
  for (let i = 0; i < 15; i++) { const f = new THREE.Mesh(fg, fm); f.rotation.order = 'YXZ'; f.rotation.y = i / 15 * Math.PI * 2 + R() * 0.3; f.rotation.x = 0.55 + (i % 3) * 0.32 + R() * 0.15; f.castShadow = true; crown.add(f); }
  g.add(crown); return g;
}
function tree(R) { const g = new THREE.Group(), lm = tree.lm || (tree.lm = new THREE.MeshStandardMaterial({ color: 0x46703a, roughness: 0.9 })), tm = palm.tm || new THREE.MeshStandardMaterial({ color: 0x6d5a45 }); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 1.6, 6), tm); t.position.y = 0.8; t.castShadow = true; g.add(t); for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7 + R() * 0.45, 1), lm); s.position.set((R() - 0.5) * 1.1, 2 + R() * 0.9, (R() - 0.5) * 1.1); s.castShadow = true; g.add(s); } return g; }
function car(color) {
  const g = new THREE.Group(), body = new THREE.MeshStandardMaterial({ color, roughness: 0.25, metalness: 0.7 }), gl = new THREE.MeshStandardMaterial({ color: 0x10161a, roughness: 0.05, metalness: 0.9 }), ty = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
  box(g, 1.85, 0.6, 4.6, 0, 0.62, 0, body); box(g, 1.7, 0.55, 2.5, 0, 1.18, -0.25, gl); box(g, 1.72, 0.06, 2.3, 0, 1.47, -0.25, body);
  [[-0.92, 1.45], [0.92, 1.45], [-0.92, -1.45], [0.92, -1.45]].forEach(p => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14), ty); w.rotation.z = Math.PI / 2; w.position.set(p[0], 0.34, p[1]); w.castShadow = true; g.add(w); });
  return g;
}
function label(text) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 256; c.height = 96; g.fillStyle = 'rgba(6,30,32,.86)'; g.beginPath(); g.roundRect(8, 14, 240, 68, 22); g.fill(); g.strokeStyle = 'rgba(95,227,210,.9)'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#eafffb'; g.font = '600 40px "IBM Plex Sans Arabic", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(text, 128, 50); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(3.4, 1.28, 1); s.renderOrder = 10; return s; }

/* ---------- layout from the plot ---------- */
function layout(spec) {
  let ring = spec.ring.map(p => [p[0], p[1]]); if (areaS(ring) < 0) ring.reverse();
  const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length, cy = ring.reduce((s, p) => s + p[1], 0) / ring.length; ring = ring.map(p => [p[0] - cx, p[1] - cy]);
  let bi = 0, bl = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > bl) { bl = l; bi = i; } });
  const a0 = ring[bi], a1 = ring[(bi + 1) % ring.length], th = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]), c = Math.cos(-th), s = Math.sin(-th);
  const rot = ring.map(p => [p[0] * c - p[1] * s, p[0] * s + p[1] * c]); const xs = rot.map(p => p[0]), ys = rot.map(p => p[1]);
  const bb = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  // which side of that box faces the street? compare each outward normal with the requested compass direction
  const fa = (spec.front == null ? 180 : spec.front) * rad, want = [Math.sin(fa), Math.cos(fa)];
  const back = (x, y) => [x * Math.cos(th) - y * Math.sin(th), x * Math.sin(th) + y * Math.cos(th)]; // rotated frame → plot frame
  const sides = [['x1', [1, 0]], ['x0', [-1, 0]], ['y1', [0, 1]], ['y0', [0, -1]]].map(([k, n]) => { const w = back(n[0], n[1]); return { k, n, w, sc: w[0] * want[0] + w[1] * want[1] }; }).sort((u, v) => v.sc - u.sc);
  const F = sides[0], sb = spec.setbacks || { front: 4, side: 2, back: 2 };
  const along = F.n[0] !== 0 ? 'y' : 'x'; // frontage runs along this axis of the rotated frame
  const r = { ...bb };
  if (F.k === 'x1') { r.x1 -= sb.front; r.x0 += sb.back; } else if (F.k === 'x0') { r.x0 += sb.front; r.x1 -= sb.back; } else if (F.k === 'y1') { r.y1 -= sb.front; r.y0 += sb.back; } else { r.y0 += sb.front; r.y1 -= sb.back; }
  if (along === 'y') { r.y0 += sb.side; r.y1 -= sb.side; } else { r.x0 += sb.side; r.x1 -= sb.side; }
  // keep the footprint inside odd-shaped plots, then respect the allowed coverage
  for (let i = 0; i < 14; i++) { const cs = [[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]]; if (cs.every(p => inside(p, rot))) break; const mx = (r.x0 + r.x1) / 2, my = (r.y0 + r.y1) / 2; r.x0 = mx + (r.x0 - mx) * 0.94; r.x1 = mx + (r.x1 - mx) * 0.94; r.y0 = my + (r.y0 - my) * 0.94; r.y1 = my + (r.y1 - my) * 0.94; }
  const A = Math.abs(areaS(ring)), cov = (spec.coverage || 60) / 100; let fw = along === 'y' ? r.y1 - r.y0 : r.x1 - r.x0, fd = along === 'y' ? r.x1 - r.x0 : r.y1 - r.y0;
  if (fw * fd > A * cov) { const nd = A * cov / fw, cut = fd - nd; fd = nd; if (F.k === 'x1') r.x0 += cut; else if (F.k === 'x0') r.x1 -= cut; else if (F.k === 'y1') r.y0 += cut; else r.y1 -= cut; }
  const fc = back((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2);
  const pw = along === 'y' ? bb.y1 - bb.y0 : bb.x1 - bb.x0, pd = along === 'y' ? bb.x1 - bb.x0 : bb.y1 - bb.y0, pc = back((bb.x0 + bb.x1) / 2, (bb.y0 + bb.y1) / 2);
  return { ring, area: A, f: F.w, fw: Math.max(5, fw), fd: Math.max(5, fd), fc, pw, pd, pc };
}
const w2t = (e, n, y = 0) => new THREE.Vector3(e, y, -n); // plot metres (east, north) → three

function build(spec, styleKey, level, design = 0) {
  const st = STYLES[styleKey], M = mats(st), L = layout(spec), root = new THREE.Group(), R = rng(Math.round(L.area * 7) + 3);
  const yaw = Math.atan2(L.f[0], -L.f[1]); // local +z → street direction
  const frame = new THREE.Group(); frame.rotation.y = yaw; root.add(frame); // plot frame: x along frontage, +z to the street, origin = plot box centre
  const pcz = w2t(L.pc[0], L.pc[1]); frame.position.copy(pcz);
  const toLocal = (e, n) => { const v = w2t(e, n).sub(pcz).applyAxisAngle(new THREE.Vector3(0, 1, 0), -yaw); return v; };
  // ground inside the plot: paving + a lawn
  const shape = new THREE.Shape(L.ring.map(p => new THREE.Vector2(p[0], p[1]))); const yardG = new THREE.ShapeGeometry(shape); yardG.rotateX(-Math.PI / 2);
  { const uv = yardG.attributes.uv, pos = yardG.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 2.4, pos.getZ(i) / 2.4); }
  const yard = new THREE.Mesh(yardG, new THREE.MeshStandardMaterial({ map: TEX.paver(), roughness: 0.9, normalMap: photoN('paver', [1.25, 1.25]) })); yard.position.y = 0.04; yard.receiveShadow = true; root.add(yard);
  // boundary wall along the real plot edges, with a car gate + door on the street edge
  const walls = new THREE.Group(); root.add(walls); let frontEdge = -1, best = -2;
  L.ring.forEach((p, i) => { const q = L.ring[(i + 1) % L.ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); const n = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l], sc = n[0] * L.f[0] + n[1] * L.f[1] + l * 0.002; if (sc > best) { best = sc; frontEdge = i; } });
  const WH = spec.kind === 'com' ? 0 : 3.0;
  L.ring.forEach((p, i) => {
    if (!WH) return; const q = L.ring[(i + 1) % L.ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const seg = (t0, t1, h, mat, y0 = 0, th = 0.22) => { const a = w2t(p[0] + (q[0] - p[0]) * t0, p[1] + (q[1] - p[1]) * t0), b = w2t(p[0] + (q[0] - p[0]) * t1, p[1] + (q[1] - p[1]) * t1), m = box(walls, a.distanceTo(b), h, th, (a.x + b.x) / 2, y0 + h / 2, (a.z + b.z) / 2, mat); m.rotation.y = ang; return m; };
    if (i !== frontEdge) { seg(0, 1, WH, M.fence); return; }
    const gw = Math.min(4.6, l * 0.3) / l, dw = 1.3 / l, g0 = 0.1, d0 = Math.min(0.86, 0.62);
    seg(0, g0, WH, M.fence); seg(g0 + gw, d0, WH, M.fence); seg(d0 + dw, 1, WH, M.fence);
    seg(g0, g0 + gw, 2.5, tiled(M.wood, 4, 1), 0.08, 0.08); seg(d0, d0 + dw, 2.5, tiled(M.wood, 1, 1), 0.08, 0.08); seg(g0, g0 + gw, 0.3, M.accent, 2.7, 0.5); seg(d0, d0 + dw, 0.3, M.accent, 2.7, 0.5);
    [g0, g0 + gw, d0, d0 + dw].forEach(t => { const a = w2t(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t); box(walls, 0.5, WH + 0.25, 0.5, a.x, (WH + 0.25) / 2, a.z, tiled(M.stone, 0.4, 1.4)).rotation.y = ang; const lp = box(walls, 0.3, 0.16, 0.3, a.x, WH + 0.36, a.z, M.lamp, false); lp.rotation.y = ang; });
    walls.userData.gate = (g0 + gw / 2); walls.userData.edge = [p, q];
  });
  // the building
  const n = spec.floors || 2, isCom = spec.kind === 'com' || n >= 3.5; const house = isCom ? mkBlock(M, L.fw, L.fd, Math.max(3, Math.round(n)), design) : mkHouse(M, L.fw, L.fd, level, design);
  const hc = w2t(L.fc[0], L.fc[1]); house.position.copy(hc); house.rotation.y = yaw; root.add(house);
  // yard life: lawn, palms, trees, car under a pergola
  const green = new THREE.Group(); root.add(green); const hl = toLocal(L.fc[0], L.fc[1]);
  const frontGap = L.pd / 2 - (hl.z + L.fd / 2), sideGapL = (hl.x - L.fw / 2) + L.pw / 2;
  const put = (obj, lx, lz, ry = 0) => { const v = new THREE.Vector3(lx, 0, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).add(pcz); if (!inside([v.x, -v.z], L.ring)) return null; obj.position.copy(v); obj.rotation.y = yaw + ry; green.add(obj); return obj; };
  if (!isCom) {
    if (frontGap > 2.6) { const lw = Math.max(2, L.fw * 0.5), ld = Math.max(1.4, frontGap - 1.6); const lawn = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.08, ld), new THREE.MeshStandardMaterial({ map: TEX.grass(), roughness: 1 })); lawn.receiveShadow = true; put(lawn, hl.x - L.fw * 0.2, hl.z + L.fd / 2 + 0.8 + ld / 2); if (lawn.parent) lawn.position.y = 0.06;
      put(palm(5.2 + R() * 1.5, R), hl.x - L.fw * 0.36, hl.z + L.fd / 2 + frontGap * 0.55); put(palm(4.4 + R() * 1.2, R), hl.x - L.fw * 0.05, hl.z + L.fd / 2 + frontGap * 0.62); put(tree(R), hl.x - L.fw * 0.2, hl.z + L.fd / 2 + frontGap * 0.4); }
    if (frontGap > 4.4) { const px = hl.x + L.fw * 0.3, pz = hl.z + L.fd / 2 + frontGap / 2 + 0.3, pg = new THREE.Group(); for (let i = 0; i < 8; i++) box(pg, 3.2, 0.1, 0.12, 0, 2.5, -2.1 + i * 0.6, M.wood); [[-1.5, -2.2], [1.5, -2.2], [-1.5, 2.2], [1.5, 2.2]].forEach(q => box(pg, 0.1, 2.5, 0.1, q[0], 1.25, q[1], M.frame)); put(pg, px, pz); put(car(st === STYLES.dark ? 0xd8d8d8 : 0x1f2a36), px, pz); }
    for (let i = 0; i < 3; i++) put(tree(R), -L.pw / 2 + 1.2, -L.pd / 2 + 2 + i * (L.pd - 4) / 2.4); put(palm(5 + R(), R), L.pw / 2 - 1.3, -L.pd / 2 + 1.6);
  }
  // street, sidewalk, lights, neighbours (massing only, so the eye stays on this plot)
  const ctx = new THREE.Group(); frame.add(ctx); const sw = spec.streetW || 15, z0 = L.pd / 2, len = L.pw + 150;
  const side1 = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, 2.4), new THREE.MeshStandardMaterial({ map: TEX.paver(), roughness: 0.9 })); side1.material.map.repeat.set(len / 2.4, 1); side1.position.set(0, 0.08, z0 + 1.2); side1.receiveShadow = true; ctx.add(side1);
  const asp = new THREE.Mesh(new THREE.BoxGeometry(len, 0.04, sw), new THREE.MeshStandardMaterial({ map: TEX.asphalt(), roughness: 0.95, normalMap: photoN('asphalt') })); { const k = PH.asphalt ? 4 : 6, am = asp.material; am.map.repeat.set(len / k, sw / k); if (am.normalMap) { am.normalMap.repeat.copy(am.map.repeat); am.normalScale.set(0.7, 0.7); } } asp.position.set(0, 0.02, z0 + 2.4 + sw / 2); asp.receiveShadow = true; ctx.add(asp);
  const side2 = side1.clone(); side2.position.z = z0 + 2.4 + sw + 1.2; ctx.add(side2);
  const lm = new THREE.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 0.8 }); for (let x = -len / 2; x < len / 2; x += 9) { const d = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.01, 0.16), lm); d.position.set(x, 0.045, z0 + 2.4 + sw / 2); ctx.add(d); }
  const lights = []; [-L.pw / 2 - 6, L.pw / 2 + 6].forEach(x => { box(ctx, 0.14, 7, 0.14, x, 3.5, z0 + 2.0, M.metal); box(ctx, 0.12, 0.1, 1.8, x, 7, z0 + 2.8, M.metal); const b = box(ctx, 0.36, 0.1, 0.7, x, 6.92, z0 + 3.5, M.lamp, false); const pl = new THREE.PointLight(0xffd9a0, 0, 38, 1.6); pl.position.set(x, 6.7, z0 + 3.5); ctx.add(pl); lights.push(pl); });
  for (let x = -len / 2 + 6; x < len / 2; x += 12) { if (Math.abs(x) < L.pw / 2 + 9) continue; const p = palm(5.5 + R() * 2, R); p.position.set(x + R() * 2, 0, z0 + 2.4 + sw + 1.2); ctx.add(p); }
  const nm = [0xe9e2d4, 0xd9cdb8, 0xcfc6b8, 0xe4dccb].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 })), ng = new THREE.MeshStandardMaterial({ color: 0x6d8794, roughness: 0.08, metalness: 0.9, envMapIntensity: 2.2 });
  const Mn = mats(PSTY[3]); Mn.glass.dispose(); Mn.lamp.dispose(); Mn.glass = M.glass; Mn.lamp = M.lamp; Mn.roof.color.set(0xd6d1c6); const nbT = new THREE.Group(), nbPad = new THREE.MeshStandardMaterial({ map: TEX.paver(), roughness: 0.9 }), keepC = tiled.c; tiled.c = new Map(); nbPad.map.repeat.set(8, 12);
  const neighbour = (x, z, w, d, flip) => { const g = new THREE.Group(), fw = Math.max(6, w - 3.4), fd = Math.max(6, Math.min(d * 0.6, d - 7.5)), lr = R(), lv = lr < 0.2 ? 1 : lr < 0.7 ? 2 : 3; LITE = true; const h = mkHouse(Mn, fw, fd, lv, Math.floor(R() * 4), R() > 0.5); roofKit(h, Mn, fw, fd, lv, R, null); LITE = false; h.position.z = Math.min(d / 2 - 4.4 - fd / 2, d / 2 - fd / 2 - 1); g.add(h);
    box(g, w - 0.3, 0.06, d - 0.3, 0, 0.03, 0, nbPad, false); const gw = Math.min(4.4, w * 0.3); box(g, (w - gw) / 2 - 0.6, 3, 0.2, -w / 4 - gw / 4 - 0.3, 1.5, d / 2 - 0.12, Mn.fence); box(g, (w - gw) / 2 - 0.6, 3, 0.2, w / 4 + gw / 4 + 0.3, 1.5, d / 2 - 0.12, Mn.fence); box(g, gw + 1.2, 2.5, 0.08, 0, 1.3, d / 2 - 0.12, tiled(Mn.wood, 4, 1)); box(g, w, 3, 0.2, 0, 1.5, -d / 2 + 0.12, Mn.fence); box(g, 0.2, 3, d, -w / 2 + 0.12, 1.5, 0, Mn.fence); box(g, 0.2, 3, d, w / 2 - 0.12, 1.5, 0, Mn.fence);
    g.position.set(x, 0, z); if (flip) g.rotation.y = Math.PI; nbT.add(g); };
  const str = spec.streets || []; const isStreet = dir => str.some(a => { const v = [Math.sin(a * rad), Math.cos(a * rad)], w = new THREE.Vector3(v[0], 0, -v[1]).applyAxisAngle(new THREE.Vector3(0, 1, 0), -yaw); return w.x * dir[0] + w.z * dir[1] > 0.7; });
  if (!isStreet([-1, 0])) for (let i = 1; i <= 2; i++) neighbour(-i * (L.pw + 0.3), 0, L.pw, L.pd);
  if (!isStreet([1, 0])) for (let i = 1; i <= 2; i++) neighbour(i * (L.pw + 0.3), 0, L.pw, L.pd);
  if (!isStreet([0, -1])) for (let i = -2; i <= 2; i++) neighbour(i * (L.pw + 0.3), -(L.pd + 0.3), L.pw, L.pd, true);
  for (let i = -4; i <= 4; i++) if (Math.abs(i) >= 3) neighbour(i * (L.pw + 0.3), z0 + 4.8 + sw + L.pd / 2, L.pw, L.pd, true);
  ctx.add(mergeGroup(nbT)); const extra = [...tiled.c.values(), nbPad]; tiled.c = keepC;
  { const park = new THREE.Mesh(new THREE.BoxGeometry((L.pw + 0.3) * 5 - 2, 0.1, L.pd), new THREE.MeshStandardMaterial({ map: TEX.grass(), roughness: 1 })); park.material.map.repeat.set(30, 10); park.position.set(0, 0.05, z0 + 4.8 + sw + L.pd / 2); park.receiveShadow = true; ctx.add(park); for (let i = 0; i < 9; i++) { const t = i % 3 ? tree(R) : palm(5 + R() * 2, R); t.position.set((R() - 0.5) * L.pw * 4.4, 0, z0 + 8 + sw + R() * (L.pd - 6)); t.scale.setScalar(1.2 + R() * 0.5); ctx.add(t); } }
  // dimension labels on every plot edge
  const dims = new THREE.Group(); root.add(dims); L.ring.forEach((p, i) => { const q = L.ring[(i + 1) % L.ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 2) return; const s = label(l.toFixed(1) + ' م'); const v = w2t((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 4.4); s.position.copy(v); dims.add(s); });
  return { root, M, Ms: [M, Mn], extra, L, house, walls, green, dims, lights, yaw, pcz, top: house.userData.top || 8 };
}

/* ---------- v11: roof life, clouds ---------- */
function roofKit(g, M, W, D, level, R, sol) { // what a lived-in Saudi roof carries: AC units, a dish, sometimes solar panels
  const y = (level >= 2 ? 7.2 : 3.7) + 0.2, x = W / 2 - W * 0.2, zs = -D / 2 + 3.4, ze = D / 2 - Math.min(2.6, D * 0.18) - 1.4; if (ze - zs < 2) return;
  const n = 1 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { box(g, 0.95, 0.75, 0.42, x - W * 0.12 + i * 1.25, y + 0.42, zs + 0.2, M.metal); }
  if (R() > 0.45) { const d = new THREE.Mesh(roofKit.dg || (roofKit.dg = new THREE.SphereGeometry(0.5, 10, 5, 0, Math.PI * 2, 0, 1.1)), M.roof); d.rotation.set(-2.2, R() * 2, 0); d.position.set(x + W * 0.1, y + 0.9, zs + 1.6); g.add(d); box(g, 0.06, 0.9, 0.06, x + W * 0.1, y + 0.45, zs + 1.6, M.metal, false); }
  if (sol && R() > 0.62 && ze - zs > 4.5) { const pg = new THREE.Group(); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) box(pg, 1.02, 0.04, 1.66, (i - 1) * 1.08, 0, (j - 0.5) * 1.72, sol, false); box(pg, 3.3, 0.5, 0.08, 0, -0.3, -1.6, M.metal, false); pg.rotation.x = 0.3; pg.position.set(x - 0.2, y + 0.75, (zs + ze) / 2 + 1.2); g.add(pg); }
}
function clouds(far) { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), R = rng(77); for (let i = 0; i < 26; i++) { const x = 40 + R() * 176, y = 44 + R() * 44, r = 18 + R() * 30, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.34)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, opacity: 0.9 }), G = new THREE.Group(), k = far ? 1 : 0.34; for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2 + R() * 0.4, d = (2600 + R() * 3800) * k, sp = new THREE.Sprite(m), w = (1500 + R() * 1900) * k; sp.scale.set(w, w * (0.3 + R() * 0.14), 1); sp.position.set(Math.sin(a) * d, (620 + R() * 700) * k, Math.cos(a) * d); G.add(sp); } G.userData.m = m; return G; }

/* ---------- the whole plan as one living scene (v10) ---------- */
const PSTY = [STYLES.white, STYLES.warm, { wall: 0xd9ccb4, accent: 0x4a4038, stone: [168, 148, 122], fence: 0xd3c6ad, frame: 0x2a2622 }, { wall: 0xece4d6, accent: 0x8a6a48, stone: [150, 140, 128], fence: 0xe2d9c8, frame: 0x24282b }, STYLES.dark];
const hashS = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
// bake a group of many small meshes into one mesh per material (a few dozen draw calls for the whole neighbourhood)
function mergeGroup(group) {
  group.updateMatrixWorld(true); const by = new Map();
  group.traverse(o => { if (!o.isMesh) return; let e = by.get(o.material); if (!e) by.set(o.material, e = { p: [], n: [], u: [], len: 0, cast: false });
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld); if (o.matrixWorld.determinant() < 0) ['position', 'normal', 'uv'].forEach(k => { const a = g.attributes[k].array, n = g.attributes[k].itemSize; for (let i = 0; i + 3 * n <= a.length; i += 3 * n) for (let j = 0; j < n; j++) { const t = a[i + n + j]; a[i + n + j] = a[i + 2 * n + j]; a[i + 2 * n + j] = t; } }); e.p.push(g.attributes.position.array); e.n.push(g.attributes.normal.array); e.u.push(g.attributes.uv.array); e.len += g.attributes.position.count; if (o.castShadow) e.cast = true; });
  const out = new THREE.Group();
  by.forEach((e, mat) => { const P = new Float32Array(e.len * 3), N = new Float32Array(e.len * 3), U = new Float32Array(e.len * 2); let a = 0, b = 0; e.p.forEach((x, i) => { P.set(x, a); N.set(e.n[i], a); U.set(e.u[i], b); a += x.length; b += e.u[i].length; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); const m = new THREE.Mesh(g, mat); m.castShadow = e.cast; m.receiveShadow = true; out.add(m); });
  return out;
}
function flat(g, ring, y, mat, uvS = 6) { const geo = new THREE.ShapeGeometry(new THREE.Shape(ring.map(p => new THREE.Vector2(p[0], p[1])))); geo.rotateX(-Math.PI / 2); const uv = geo.attributes.uv, pos = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / uvS, pos.getZ(i) / uvS); const m = new THREE.Mesh(geo, mat); m.position.y = y; m.castShadow = false; g.add(m); return m; }
function obb(ring) { const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length, cy = ring.reduce((s, p) => s + p[1], 0) / ring.length; let bl = 0, th = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > bl) { bl = l; th = Math.atan2(q[1] - p[1], q[0] - p[0]); } }); const c = Math.cos(-th), s = Math.sin(-th), xs = [], ys = []; ring.forEach(p => { xs.push((p[0] - cx) * c - (p[1] - cy) * s); ys.push((p[0] - cx) * s + (p[1] - cy) * c); }); return { c: [cx, cy], th, w: Math.max(...xs) - Math.min(...xs), d: Math.max(...ys) - Math.min(...ys) }; }
function label2(text, gold) { const c = document.createElement('canvas'), g = c.getContext('2d'), F = '600 44px "IBM Plex Sans Arabic", system-ui, sans-serif'; g.font = F; const w = Math.ceil(g.measureText(text).width) + 64; c.width = w; c.height = 92; g.font = F; g.fillStyle = gold ? 'rgba(40,30,8,.88)' : 'rgba(6,30,32,.84)'; g.beginPath(); g.roundRect(4, 6, w - 8, 80, 26); g.fill(); g.strokeStyle = gold ? 'rgba(232,206,140,.95)' : 'rgba(95,227,210,.85)'; g.lineWidth = 3; g.stroke(); g.fillStyle = gold ? '#fff3cf' : '#eafffb'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(text, w / 2, 48); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, sizeAttenuation: false })); const k = gold ? 0.05 : 0.04; s.scale.set(k * w / 92, k, 1); s.renderOrder = 12; return s; }
function kit() { // shared materials + low-poly geometry for everything that repeats hundreds of times
  const off = (m, l) => { m.polygonOffset = true; m.polygonOffsetFactor = -l; m.polygonOffsetUnits = -l * 6; return m; }, S = (c, r = 0.9, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
  const paver = TEX.paver(), asph = TEX.asphalt(), sand = TEX.sand(), grass = TEX.grass(), ak = PH.asphalt ? 1.5 : 1, pn = photoN('paver', [1, 1]), an = photoN('asphalt', [ak, ak]), sn = photoN('sand', [0.6, 0.6]); asph.repeat.set(ak, ak); sand.repeat.set(PH.sand ? 0.6 : 1, PH.sand ? 0.6 : 1);
  const m = { base: off(S(0xcfc8ba, 0.95, { map: paver }), 1), road: off(S(0xffffff, 0.95, { map: asph, normalMap: an, normalScale: new THREE.Vector2(0.7, 0.7) }), 2), yard: off(S(0xffffff, 0.9, { map: paver.clone(), normalMap: pn }), 3), soil: off(S(PH.sand ? 0xf3e6cf : 0xd8c39c, 1, { map: sand, normalMap: sn }), 3), grass: off(S(0xffffff, 1, { map: grass }), 3), plaza: off(S(0xe6dcc8, 0.9, { map: paver.clone() }), 3),
    line: off(S(0xf1ede2, 0.8), 4), edge: S(0xf3ead8, 0.9), curb: S(0xbdb7aa, 0.95), walk: S(0xc9c2b4, 0.95), trunk: S(0x6d5a45, 1), frond: S(0x3f6d34, 0.8, { side: THREE.DoubleSide }), leaf: S(0x46703a, 0.9), leaf2: S(0x5b7f3e, 0.9), metal: S(0x34383c, 0.45, { metalness: 0.7 }),
    mwall: plasterOn(S(0xf2eadb, 0.9)), mtrim: S(0xd9c9a4, 0.8), dome: S(0xf6f1e4, 0.5), gold: S(0xd9b25a, 0.3, { metalness: 0.9 }), wood: S(0x7a5636, 0.75), swall: plasterOn(S(0xe9e1cf, 0.92)), sacc: S(0x1f8a86, 0.7), court: S(0x2f7d5b, 0.85), court2: S(0x2c6da0, 0.85), flag: S(0x0b6b3a, 0.7, { side: THREE.DoubleSide }), bus: S(0xe8b21e, 0.5), track: S(0xb5654a, 0.95), water: S(0x4aa7c9, 0.15, { metalness: 0.4, emissive: 0x0d3c50, emissiveIntensity: 0.5 }), play1: S(0xd6483e, 0.5), play2: S(0x2f7fd0, 0.5), play3: S(0xf0c23a, 0.5), shade: S(0xefe6d2, 0.8, { side: THREE.DoubleSide }),
    carGlass: S(0x10161a, 0.08, { metalness: 0.9 }), tyre: S(0x121212, 0.9) };
  m.yard.map.needsUpdate = m.plaza.map.needsUpdate = true; m.yard.map.repeat.set(1, 1); m.plaza.map.repeat.set(1, 1); paver.repeat.set(1, 1); grass.repeat.set(1, 1);
  const cars = [0xf2f2ef, 0xcfd2d4, 0x1c2430, 0x6b6f73, 0x7a1f1f, 0xe9e4d8].map(c => S(c, 0.25, { metalness: 0.7 }));
  const trunkG = new THREE.CylinderGeometry(0.13, 0.21, 1, 6); trunkG.translate(0, 0.5, 0);
  const frondG = new THREE.PlaneGeometry(0.95, 3.4, 1, 3); frondG.translate(0, 1.7, 0); { const p = frondG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, -Math.pow(y / 3.4, 2) * 1.7); p.setX(i, p.getX(i) * (1 - y / 3.4 * 0.85)); } frondG.computeVertexNormals(); }
  const blobG = new THREE.IcosahedronGeometry(1, 0), blobG2 = (() => { const g = new THREE.SphereGeometry(1, 11, 8), p = g.attributes.position, R = rng(5); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.16 * Math.sin(x * 7 + y * 5) * Math.cos(z * 6 + x * 3) + 0.07 * Math.sin(y * 13 + z * 11); p.setXYZ(i, x * k, y * k * 0.92, z * k); } g.computeVertexNormals(); return g; })(), stemG = new THREE.CylinderGeometry(0.1, 0.15, 1.7, 5); stemG.translate(0, 0.85, 0);
  const discG = new THREE.CylinderGeometry(1, 1, 0.08, 16); discG.rotateX(Math.PI / 2);
  m.solar = S(0x16243c, 0.25, { metalness: 0.75 }); m.head = new THREE.MeshBasicMaterial({ color: 0xfff3cf }); m.tail = new THREE.MeshBasicMaterial({ color: 0xc8261c });
  return { m, cars, trunkG, frondG, blobG, blobG2, stemG, discG };
}
function palmL(h, R, K) { const g = new THREE.Group(), rz = (R() - 0.5) * 0.16, t = new THREE.Mesh(K.trunkG, K.m.trunk); t.scale.set(1, h, 1); t.rotation.z = rz; t.castShadow = true; g.add(t); const cr = new THREE.Group(); cr.position.set(-Math.sin(rz) * h, Math.cos(rz) * h, 0); for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(K.frondG, K.m.frond); f.rotation.order = 'YXZ'; f.rotation.y = i / 9 * Math.PI * 2 + R() * 0.4; f.rotation.x = 0.6 + (i % 3) * 0.33 + R() * 0.15; f.castShadow = true; cr.add(f); } g.add(cr); return g; }
function treeL(R, K, sc = 1) { const g = new THREE.Group(), t = new THREE.Mesh(K.stemG, K.m.trunk); t.castShadow = true; g.add(t); const lm = R() > 0.5 ? K.m.leaf : K.m.leaf2; const big = sc >= 1.4; for (let i = 0; i < (big ? 4 : 3); i++) { const s = new THREE.Mesh(big ? K.blobG2 : K.blobG, lm), r = 0.85 + R() * 0.5; s.scale.set(r, r * 0.86, r); s.position.set((R() - 0.5) * 1.1, 2.1 + R() * 0.8, (R() - 0.5) * 1.1); s.rotation.y = R() * 3; s.castShadow = true; g.add(s); } g.scale.setScalar(sc); return g; }
function carL(K, R) { const g = new THREE.Group(), body = K.cars[Math.floor(R() * K.cars.length)]; box(g, 1.85, 0.62, 4.5, 0, 0.62, 0, body); box(g, 1.68, 0.52, 2.4, 0, 1.17, -0.2, K.m.carGlass); box(g, 1.7, 0.06, 2.2, 0, 1.45, -0.2, body); [[-0.84, 1.4], [0.84, 1.4], [-0.84, -1.4], [0.84, -1.4]].forEach(p => box(g, 0.24, 0.66, 0.66, p[0], 0.33, p[1], K.m.tyre, false)); return g; }
function lampPost(g, K, lampM, x, z, ry, h = 8, two = false) { const p = new THREE.Group(); box(p, 0.16, h, 0.16, 0, h / 2, 0, K.m.metal); (two ? [-1, 1] : [1]).forEach(s => { box(p, 0.1, 0.1, 2.0, 0, h, s * 1.0, K.m.metal, false); box(p, 0.34, 0.1, 0.72, 0, h - 0.08, s * 1.8, lampM, false); }); p.position.set(x, 0, z); p.rotation.y = ry; g.add(p); return p; }
function qibla(lat, lng) { const f = lat * rad, dl = (39.8262 - lng) * rad, fm = 21.4225 * rad; return (Math.atan2(Math.sin(dl), Math.cos(f) * Math.tan(fm) - Math.sin(f) * Math.cos(dl)) / rad + 360) % 360; }
function mosque(g, w, d, th, q, K, M0, R, big) {
  const s = Math.max(0.5, Math.min(1.05, Math.min(w, d) / 72)), m = K.m, hall = new THREE.Group(); hall.rotation.y = -q * rad - th; g.add(hall); // the prayer hall turns to the real qibla; the land keeps the plan's lines
  const HW = 30 * s, HD = 24 * s, HH = 9 * s;
  box(hall, HW, HH, HD, 0, HH / 2, 0, m.mwall); box(hall, HW + 0.7, 0.5, HD + 0.7, 0, HH + 0.05, 0, m.mtrim); box(hall, HW + 0.3, 0.9, HD + 0.3, 0, 0.45, 0, m.mtrim);
  const arch = (side, a, door) => { const grp = new THREE.Group(), ww = (door ? 2.6 : 1.3) * s, hh = (door ? 4.4 : 4.0) * s, mat = door ? m.wood : M0.glass; const gl = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, 0.1), mat); gl.position.y = hh / 2; grp.add(gl); const tp = new THREE.Mesh(K.discG, mat); tp.scale.set(ww / 2, ww / 2, 1.2); tp.position.y = hh; grp.add(tp);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.4 * s, hh, 0.08), m.mtrim); b1.position.set(0, hh / 2, -0.04); grp.add(b1); const b2 = new THREE.Mesh(K.discG, m.mtrim); b2.scale.set(ww / 2 + 0.2 * s, ww / 2 + 0.2 * s, 1); b2.position.set(0, hh, -0.04); grp.add(b2); const y0 = door ? 0.1 : 2.3 * s;
    if (side === 'f') grp.position.set(a, y0, HD / 2 + 0.06); else if (side === 'b') { grp.position.set(a, y0, -HD / 2 - 0.06); grp.rotation.y = Math.PI; } else if (side === 'l') { grp.position.set(-HW / 2 - 0.06, y0, a); grp.rotation.y = -Math.PI / 2; } else { grp.position.set(HW / 2 + 0.06, y0, a); grp.rotation.y = Math.PI / 2; } hall.add(grp); };
  const nf = 8; for (let i = 0; i < nf; i++) { const a = -HW / 2 + (i + 0.5) * HW / nf; if (i !== 3 && i !== 4) arch('f', a); arch('b', a + (Math.abs(a) < 3 * s ? (a < 0 ? -1.2 * s : 1.2 * s) : 0)); } arch('f', 0, true);
  const ns = 6; for (let i = 0; i < ns; i++) { const a = -HD / 2 + (i + 0.5) * HD / ns; arch('l', a); arch('r', a); }
  // entrance arcade
  const pz = HD / 2 + 4.2 * s, pw = HW * 0.82; for (let i = 0; i <= 8; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.34 * s, 0.38 * s, 5.2 * s, 10), m.mwall); c.position.set(-pw / 2 + i * pw / 8, 2.6 * s, pz); c.castShadow = true; hall.add(c); box(hall, 0.9 * s, 0.25 * s, 0.9 * s, -pw / 2 + i * pw / 8, 5.3 * s, pz, m.mtrim); }
  box(hall, pw + 1, 0.9 * s, 0.9 * s, 0, 5.85 * s, pz, m.mwall); box(hall, pw + 1.2, 0.3 * s, 5.2 * s, 0, 6.45 * s, HD / 2 + 2.3 * s, m.mtrim);
  // central dome on a drum, four small domes, mihrab
  const fin = (x, y, z, k) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * k, 0.12 * k, 2.0 * k, 6), m.gold); c.position.set(x, y + 1.0 * k, z); hall.add(c); const b = new THREE.Mesh(new THREE.SphereGeometry(0.36 * k, 10, 8), m.gold); b.position.set(x, y + 1.2 * k, z); hall.add(b); const t = new THREE.Mesh(new THREE.TorusGeometry(0.55 * k, 0.09 * k, 6, 18, 4.5), m.gold); t.rotation.z = -Math.PI / 2 - 2.25 + Math.PI; t.position.set(x, y + 2.5 * k, z); hall.add(t); };
  const dome = (x, y, z, r, drum) => { const dr = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.03, r * 1.06, drum, 24), m.mwall); dr.position.set(x, y + drum / 2, z); dr.castShadow = true; hall.add(dr); const tr = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.1, r * 1.1, 0.3 * s, 24), m.mtrim); tr.position.set(x, y + drum, z); hall.add(tr); const dm = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), m.dome); dm.scale.y = 1.1; dm.position.set(x, y + drum, z); dm.castShadow = true; hall.add(dm); fin(x, y + drum + r * 1.1 - 0.2, z, Math.max(0.5, r / 6.2) * s); };
  dome(0, HH, -1 * s, 6.2 * s, 2.4 * s); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, wv = new THREE.Mesh(new THREE.BoxGeometry(0.7 * s, 1.3 * s, 0.1), M0.glass); wv.position.set(Math.sin(a) * 6.56 * s, HH + 1.3 * s, -1 * s + Math.cos(a) * 6.56 * s); wv.rotation.y = a; hall.add(wv); }
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(c => dome(c[0] * (HW / 2 - 2.6 * s), HH, c[1] * (HD / 2 - 2.6 * s), 1.9 * s, 0.9 * s));
  box(hall, 3.6 * s, 6.2 * s, 1.5 * s, 0, 3.1 * s, -HD / 2 - 0.7 * s, m.mwall); { const hd = new THREE.Mesh(new THREE.SphereGeometry(1.8 * s, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), m.dome); hd.position.set(0, 6.2 * s, -HD / 2 - 0.7 * s); hd.scale.z = 0.5; hall.add(hd); }
  const minaret = (x, z) => { const b = 3.6 * s; box(hall, b, 11 * s, b, x, 5.5 * s, z, m.mwall); box(hall, b + 0.3, 0.5 * s, b + 0.3, x, 0.25 * s, z, m.mtrim); box(hall, b + 1.3 * s, 0.45 * s, b + 1.3 * s, x, 11.2 * s, z, m.mtrim); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(c => box(hall, 0.22 * s, 0.22 * s, 0.22 * s, x + c[0] * (b / 2 + 0.5 * s), 11.6 * s, z + c[1] * (b / 2 + 0.5 * s), M0.lamp, false));
    const cyl = (r0, r1, h, y, mat) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 8), mat); c.position.set(x, y + h / 2, z); c.castShadow = true; hall.add(c); return c; };
    cyl(1.35 * s, 1.55 * s, 11 * s, 11.4 * s, m.mwall); cyl(2.2 * s, 1.6 * s, 0.7 * s, 22.4 * s, m.mtrim); cyl(2.25 * s, 2.25 * s, 0.12 * s, 23.1 * s, M0.lamp); cyl(1.0 * s, 1.15 * s, 5.2 * s, 23.2 * s, m.mwall); cyl(1.3 * s, 1.05 * s, 0.4 * s, 28.4 * s, m.mtrim);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.25 * s, 3.6 * s, 8), m.dome); cone.position.set(x, 28.8 * s + 1.8 * s, z); cone.castShadow = true; hall.add(cone); fin(x, 32.2 * s, z, 0.55 * s); };
  minaret(HW / 2 + 2.0 * s, HD / 2 + 1.0 * s); if (big) minaret(-HW / 2 - 2.0 * s, HD / 2 + 1.0 * s);
  // forecourt: palms on the land's edges, a few parked cars along the long side
  const n = Math.round((w - 8) / 9); for (let i = 0; i <= n; i++) { const x = -w / 2 + 4 + i * (w - 8) / n; [-1, 1].forEach(sd => { const p = palmL(6 + R() * 2.5, R, K); p.position.set(x, 0, sd * (d / 2 - 2.6)); p.rotation.y = R() * 6; g.add(p); }); }
  const k = Math.round((d - 16) / 10); for (let i = 1; i < k; i++) [-1, 1].forEach(sd => { const p = palmL(6 + R() * 2, R, K); p.position.set(sd * (w / 2 - 2.6), 0, -d / 2 + 8 + i * (d - 16) / k); g.add(p); });
  const pk = Math.floor((w - 22) / 2.9); for (let i = 0; i < pk; i++) { const x = -w / 2 + 11 + i * 2.9 + 1.45; box(g, 0.1, 0.02, 4.8, x - 1.45, 0.13, d / 2 - 8.2, m.line, false); if (R() > 0.45) { const c = carL(K, R); c.position.set(x, 0.05, d / 2 - 8.2 + (R() - 0.5) * 0.4); c.rotation.y = R() > 0.5 ? 0 : Math.PI; g.add(c); } }
  return { h: 34 * s, front: new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), -q * rad) };
}
function school(g, w, d, K, M0, R) {
  const m = K.m, H = 7.6, bw = w * 0.62, zb = -d / 2 + 11, run = Math.min(d * 0.34, 30), glass = (grp, len, x, y, z, ry) => { const b = box(grp, len, 1.5, 0.08, x, y, z, M0.glass, false); b.rotation.y = ry; };
  const block = (bwid, bdep, x, z) => { box(g, bwid, H, bdep, x, H / 2, z, m.swall); box(g, bwid + 0.4, 0.5, bdep + 0.4, x, H + 0.1, z, m.sacc); box(g, bwid + 0.2, 0.25, bdep + 0.2, x, 3.75, z, m.mtrim); [1.9, 5.6].forEach(y => { glass(g, bwid - 2.4, x, y, z + bdep / 2 + 0.03, 0); glass(g, bwid - 2.4, x, y, z - bdep / 2 - 0.03, 0); glass(g, bdep - 2.4, x - bwid / 2 - 0.03, y, z, Math.PI / 2); glass(g, bdep - 2.4, x + bwid / 2 + 0.03, y, z, Math.PI / 2); }); box(g, 3, 2.2, 3, x + bwid / 2 - 3, H + 1.1, z - bdep / 2 + 3, m.swall); };
  block(bw, 12, 0, zb); block(11, run, -bw / 2 + 5.5, zb + 6 + run / 2); block(11, run, bw / 2 - 5.5, zb + 6 + run / 2);
  box(g, 9, 0.3, 4, 0, 3.6, zb + 8, m.sacc); box(g, 0.25, 3.6, 0.25, -4, 1.8, zb + 9.7, m.metal); box(g, 0.25, 3.6, 0.25, 4, 1.8, zb + 9.7, m.metal);
  // shaded assembly yard between the wings
  const sy = zb + 6 + run * 0.55, sw2 = bw - 26; box(g, sw2, 0.08, run * 0.6, 0, 5.2, sy, m.shade, true); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(c => box(g, 0.2, 5.2, 0.2, c[0] * (sw2 / 2 - 0.4), 2.6, sy + c[1] * (run * 0.3 - 0.4), m.metal));
  // courts
  const cz = d / 2 - 15, court = (x, mat, cw, cd) => { box(g, cw, 0.04, cd, x, 0.14, cz, mat, false); [[cw, 0.1, 0, -cd / 2], [cw, 0.1, 0, cd / 2], [0.1, cd, -cw / 2, 0], [0.1, cd, cw / 2, 0], [0.1, cd, 0, 0]].forEach(l => box(g, l[0], 0.02, l[1], x + l[2], 0.17, cz + l[3], m.line, false)); [-1, 1].forEach(sd => { box(g, 0.12, 3.2, 0.12, x + sd * (cw / 2 + 0.4), 1.6, cz, m.metal); box(g, 0.1, 1.0, 1.6, x + sd * (cw / 2 - 0.2), 3.1, cz, m.edge); }); };
  court(-w / 2 + 22, m.court, 28, 15); if (w > 90) court(w / 2 - 20, m.court2, 24, 13);
  // boundary wall, gate, flag, buses, trees
  const WH = 2.4; box(g, w, WH, 0.25, 0, WH / 2, -d / 2 + 0.2, m.swall); box(g, 0.25, WH, d, -w / 2 + 0.2, WH / 2, 0, m.swall); box(g, 0.25, WH, d, w / 2 - 0.2, WH / 2, 0, m.swall); box(g, w / 2 - 5, WH, 0.25, -w / 4 - 2.5, WH / 2, d / 2 - 0.2, m.swall); box(g, w / 2 - 5, WH, 0.25, w / 4 + 2.5, WH / 2, d / 2 - 0.2, m.swall); box(g, 11, 0.6, 1.2, 0, 4.4, d / 2 - 0.2, m.sacc); box(g, 0.6, 4.4, 0.8, -5.2, 2.2, d / 2 - 0.2, m.swall); box(g, 0.6, 4.4, 0.8, 5.2, 2.2, d / 2 - 0.2, m.swall);
  { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 11, 6), m.metal); p.position.set(8, 5.5, d / 2 - 5); p.castShadow = true; g.add(p); box(g, 2.1, 1.35, 0.04, 9.1, 10.2, d / 2 - 5, m.flag); }
  for (let i = 0; i < 2; i++) { const b = new THREE.Group(); box(b, 2.5, 2.7, 9.4, 0, 1.75, 0, m.bus); box(b, 2.54, 0.9, 8.4, 0, 2.25, -0.2, m.carGlass, false); [[-1.1, 3], [1.1, 3], [-1.1, -3], [1.1, -3]].forEach(q => box(b, 0.3, 0.9, 0.9, q[0], 0.45, q[1], m.tyre, false)); b.position.set(-16 - i * 4.2, 0, d / 2 - 9); g.add(b); }
  const nt = Math.round(d / 13); for (let i = 0; i < nt; i++) [-1, 1].forEach(sd => { const t = treeL(R, K, 1.5 + R() * 0.5); t.position.set(sd * (w / 2 - 2.6), 0, -d / 2 + 5 + i * (d - 10) / Math.max(1, nt - 1)); g.add(t); });
  return { h: 14 };
}
function park(g, w, d, K, lampM, R) {
  const m = K.m, r0 = Math.min(7.5, Math.min(w, d) * 0.13);
  box(g, w - 4, 0.05, 2.6, 0, 0.16, 0, m.walk, false); box(g, 2.6, 0.05, d - 4, 0, 0.16, 0, m.walk, false);
  [[w - 7, 2, 0, -d / 2 + 3.5], [w - 7, 2, 0, d / 2 - 3.5], [2, d - 7, -w / 2 + 3.5, 0], [2, d - 7, w / 2 - 3.5, 0]].forEach(t => box(g, t[0], 0.05, t[1], t[2], 0.155, t[3], m.track, false));
  const cyl = (r, r2, h, y, mat, x = 0, z = 0, seg = 28) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, seg), mat); c.position.set(x, y + h / 2, z); c.castShadow = h > 0.3; c.receiveShadow = true; g.add(c); return c; };
  cyl(r0, r0, 0.08, 0.14, m.walk); cyl(r0 * 0.44, r0 * 0.47, 0.55, 0.2, m.mtrim); cyl(r0 * 0.4, r0 * 0.4, 0.06, 0.66, m.water); cyl(r0 * 0.12, r0 * 0.16, 1.3, 0.2, m.mtrim, 0, 0, 12); cyl(r0 * 0.2, r0 * 0.1, 0.16, 1.5, m.mtrim, 0, 0, 12); cyl(0.05, 0.12, 1.2, 1.66, m.water, 0, 0, 8);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.39, b = new THREE.Group(); box(b, 1.9, 0.08, 0.5, 0, 0.5, 0, m.wood); box(b, 1.9, 0.5, 0.07, 0, 0.8, -0.24, m.wood); box(b, 0.08, 0.5, 0.5, -0.85, 0.25, 0, m.metal); box(b, 0.08, 0.5, 0.5, 0.85, 0.25, 0, m.metal); b.position.set(Math.sin(a) * (r0 - 0.9), 0.1, Math.cos(a) * (r0 - 0.9)); b.rotation.y = a + Math.PI; g.add(b); }
  // playground + shaded seating
  const px = w * 0.27, pz = d * 0.25; cyl(6.2, 6.2, 0.06, 0.14, m.soil, px, pz); { const s = new THREE.Group(); [[-2, 0.5], [2, 0.5], [-2, -0.5], [2, -0.5]].forEach(q => { const l = box(s, 0.1, 2.7, 0.1, q[0], 1.3, q[1] * 1.6, m.play1); l.rotation.x = -q[1] * 0.5; }); box(s, 4.2, 0.12, 0.12, 0, 2.55, 0, m.play1); [-1, 0.6].forEach(x => { box(s, 0.03, 1.8, 0.03, x - 0.25, 1.6, 0, m.metal, false); box(s, 0.03, 1.8, 0.03, x + 0.25, 1.6, 0, m.metal, false); box(s, 0.6, 0.06, 0.3, x, 0.7, 0, m.play3); }); s.position.set(px - 1.5, 0.15, pz - 2.2); g.add(s);
    const sl = new THREE.Group(); box(sl, 1.5, 0.12, 1.5, 0, 2, 0, m.play3); [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].forEach(q => box(sl, 0.1, 2, 0.1, q[0], 1, q[1], m.play2)); const ch = box(sl, 0.9, 0.08, 3.6, 0, 1.05, 2.3, m.play2); ch.rotation.x = 0.56; box(sl, 1.7, 0.1, 1.7, 0, 3.3, 0, m.play1); [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].forEach(q => box(sl, 0.06, 1.3, 0.06, q[0], 2.65, q[1], m.play2)); sl.position.set(px + 1.8, 0.15, pz + 1); sl.rotation.y = 0.5; g.add(sl); }
  { const pg = new THREE.Group(); for (let i = 0; i < 9; i++) box(pg, 0.12, 0.12, 4.6, -2.8 + i * 0.7, 2.75, 0, m.wood); box(pg, 6, 0.14, 0.14, 0, 2.62, -2, m.wood); box(pg, 6, 0.14, 0.14, 0, 2.62, 2, m.wood); [[-2.8, -2], [2.8, -2], [-2.8, 2], [2.8, 2]].forEach(q => box(pg, 0.16, 2.6, 0.16, q[0], 1.3, q[1], m.wood)); box(pg, 3.4, 0.08, 1.1, 0, 0.75, 0, m.wood); pg.position.set(-w * 0.27, 0.15, -d * 0.25); g.add(pg); }
  const nearPath = (x, z) => Math.abs(x) < 3 || Math.abs(z) < 3 || Math.hypot(x, z) < r0 + 2.5 || Math.hypot(x - px, z - pz) < 8 || Math.hypot(x + w * 0.27, z + d * 0.25) < 5.5 || Math.abs(x) > w / 2 - 5.2 || Math.abs(z) > d / 2 - 5.2;
  const nt = Math.round(w * d / 115); for (let i = 0, k = 0; i < nt * 4 && k < nt; i++) { const x = (R() - 0.5) * (w - 6), z = (R() - 0.5) * (d - 6); if (nearPath(x, z)) continue; k++; const t = R() > 0.3 ? treeL(R, K, 1.5 + R() * 0.9) : palmL(5 + R() * 3, R, K); t.position.set(x, 0.1, z); t.rotation.y = R() * 6; g.add(t); }
  for (let x = -w / 2 + 9; x < w / 2 - 6; x += 9) { if (Math.abs(x) < r0 + 3) continue; [-1, 1].forEach(sd => { const p = palmL(6 + R() * 2, R, K); p.position.set(x, 0.1, sd * 2.6); g.add(p); }); }
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(c => lampPost(g, K, lampM, c[0] * (r0 + 1.2) * 0.72, c[1] * (r0 + 1.2) * 0.72, 0, 4.6, true));
  return { h: 9 };
}
function terrain(hx, hz, roadZ) {
  const S = 7600, N = MOB() ? 100 : 152, geo = new THREE.PlaneGeometry(S, S, N, N); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position, col = new Float32Array(p.count * 3), sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(Math.max(0, Math.abs(x) - hx - 150), Math.max(0, Math.abs(z) - hz - 150)), t = sm(0, 1100, d), rd = 1 - (1 - sm(95, 330, Math.abs(z - roadZ))) * (1 - sm(1300, 2100, Math.abs(x)));
    const n1 = Math.sin(x * 0.0031 + 1.3) * Math.cos(z * 0.0027 - 0.6), n2 = Math.sin(x * 0.009 + z * 0.007), n3 = Math.sin(x * 0.021 - z * 0.017 + 2);
    let h = t * rd * (22 * n1 + 8 * n2 + 2.5 * n3 + 12) + t * rd * 240 * sm(500, 3300, x) * (0.55 + 0.45 * Math.sin(z * 0.0017 + x * 0.0006)) * (0.75 + 0.25 * n2) + t * t * rd * 90 * Math.max(0, Math.sin(x * 0.0008 + 2.2) * Math.cos(z * 0.00095 + 0.4)); h = Math.max(-5, h); p.setY(i, h);
    const c = 0.9 + 0.07 * n2 + 0.05 * n3 - 0.2 * sm(30, 230, h); col[i * 3] = c; col[i * 3 + 1] = c * 0.965; col[i * 3 + 2] = c * 0.9; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const tk = PH.sand ? 43 : 13, tex = TEX.sand(); tex.repeat.set(S / tk, S / tk); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 1, vertexColors: true, normalMap: photoN('sand', [S / tk, S / tk]) })); m.receiveShadow = true; return m;
}
function buildPlan(spec, mode) {
  LITE = true; tiled.c = new Map();
  const Ms = PSTY.map(mats); [0xd6d1c6, 0xcbbfa9, 0xbdb6a8, 0xe3dfd5, 0x74777a].forEach((c, i) => Ms[i].roof.color.set(c)); Ms.forEach((M, i) => { if (i) { M.glass.dispose(); M.lamp.dispose(); M.glass = Ms[0].glass; M.lamp = Ms[0].lamp; } }); const M0 = Ms[0], K = kit(), m = K.m, up = new THREE.Vector3(0, 1, 0);
  const root = new THREE.Group(), T = { flat: new THREE.Group(), fix: new THREE.Group(), walls: new THREE.Group(), house: new THREE.Group(), green: new THREE.Group() }, tags = new THREE.Group(), stTags = new THREE.Group(), lights = [], spots = {}; tags.add(stTags);
  const bx = spec.boundary.map(p => p[0]), by = spec.boundary.map(p => p[1]), hx = (Math.max(...bx) - Math.min(...bx)) / 2, hz = (Math.max(...by) - Math.min(...by)) / 2, radius = Math.hypot(hx, hz);
  flat(T.flat, spec.boundary, 0.03, m.base, 2.4);
  // streets: asphalt, sidewalks, lane marks, medians with palms, lamp posts
  const ST = spec.streets, main = ST.slice().sort((a, b) => b.w - a.w)[0]; let roadZ = 0;
  ST.forEach((S, si) => { flat(T.flat, S.ring, 0.06, m.road, 6); const r = S.ring, L0 = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), L1 = Math.hypot(r[2][0] - r[1][0], r[2][1] - r[1][1]), mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; let a, b, gw; if (L0 >= L1) { a = mid(r[0], r[3]); b = mid(r[1], r[2]); gw = L1; } else { a = mid(r[0], r[1]); b = mid(r[3], r[2]); gw = L0; }
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, nx = -uy, ny = ux, ang = Math.atan2(uy, ux), pt = (t, o) => [a[0] + ux * t + nx * o, a[1] + uy * t + ny * o], free = (t, o) => { const q = pt(t, o); return !ST.some(O => O !== S && inside(q, O.ring)); };
    const piece = (grp, t, o, l, h, wd, y, mat, sh = false) => { const q = pt(t, o), v = w2t(q[0], q[1]), bm = box(grp, l, h, wd, v.x, y + h / 2, v.z, mat, sh); bm.rotation.y = ang; return bm; };
    S.a = a; S.b = b; S.len = len; S.u = [ux, uy]; S.gw = gw; if (S === main) roadZ = -(a[1] + b[1]) / 2;
    const sw = S.w >= 30 ? 2.6 : 1.8; for (let t = 0; t < len; t += 6) { const l = Math.min(6, len - t), tc = t + l / 2; [-1, 1].forEach(sd => { if (free(tc, sd * (gw / 2 - sw / 2)) && free(tc, sd * (gw / 2 + 3))) { piece(T.fix, tc, sd * (gw / 2 - sw / 2), l + 0.02, 0.16, sw, 0.06, m.walk); piece(T.fix, tc, sd * (gw / 2 - sw - 0.1), l + 0.02, 0.2, 0.2, 0.06, m.curb); } }); }
    if (S.w >= 30) { for (let t = 0; t < len; t += 8) { const l = Math.min(8, len - t), tc = t + l / 2; if (!free(tc, 0)) continue; piece(T.fix, tc, 0, l + 0.02, 0.24, 2.2, 0.06, m.curb); piece(T.flat, tc, 0, l, 0.02, 1.5, 0.3, m.grass); }
      for (let t = 9; t < len - 4; t += 15) { if (!free(t, 0)) continue; const q = pt(t, 0), v = w2t(q[0], q[1]), R = rng(si * 977 + Math.round(t)); if (Math.round(t / 15) % 3 === 1) lampPost(T.green, K, M0.lamp, v.x, v.z, ang, 10, true); else { const p = palmL(7 + R() * 2.5, R, K); p.position.set(v.x, 0.25, v.z); p.rotation.y = R() * 6; T.green.add(p); } }
      const lo = (gw / 2 - sw - 1.1) / 2 + 1.1; for (let t = 2; t < len; t += 9) [-1, 1].forEach(sd => { if (free(t + 1.8, sd * lo)) piece(T.flat, t + 1.8, sd * lo, 3.6, 0.02, 0.16, 0.085, m.line); });
    } else { for (let t = 2; t < len; t += 9) if (free(t + 1.8, 0)) piece(T.flat, t + 1.8, 0, 3.6, 0.02, 0.15, 0.085, m.line);
      const step = S.w >= 20 ? 38 : 46; for (let t = 14, k = 0; t < len - 6; t += step, k++) { const sd = k % 2 ? -1 : 1, o = sd * (gw / 2 - 0.7); if (!free(t, o) || !free(t, sd * (gw / 2 + 3))) continue; const q = pt(t, o), v = w2t(q[0], q[1]); lampPost(T.green, K, M0.lamp, v.x, v.z, ang + (sd > 0 ? Math.PI : 0), 7.5); } }
    if (S === main || S.w >= 30) spots.street = spots.street || S;
    { let tt = len * (0.5 + ((si % 3) - 1) * 0.17); for (let k = 0; k < 6 && !free(tt, 0); k++) tt += 9; const q = pt(tt, 0), v = w2t(q[0], q[1]), tg = label2('عرض ' + Math.round(gw) + ' م'); tg.position.set(v.x, 5, v.z); tg.scale.multiplyScalar(0.8); stTags.add(tg); } });
  // the main road carries on across the desert in both directions
  if (main) { const horiz = Math.abs(main.u[0]) > 0.7; if (horiz) { [-1, 1].forEach(sd => { const x0 = sd * hx, x1 = sd * (hx + 1250), ring = [[Math.min(x0, x1), -roadZ - main.gw / 2], [Math.max(x0, x1), -roadZ - main.gw / 2], [Math.max(x0, x1), -roadZ + main.gw / 2], [Math.min(x0, x1), -roadZ + main.gw / 2]]; flat(T.flat, ring, 0.07, m.road, 6); for (let x = Math.min(x0, x1) + 4; x < Math.max(x0, x1); x += 12) box(T.flat, 4, 0.02, 0.2, x, 0.1, roadZ, m.line, false); }); } }
  // plots: yard, boundary wall with a gate, the house, palms, a car
  const full = mode === 'full';
  spec.plots.forEach(P => { const h = hashS(P.id), R = rng(h), c = P.c || (P.c = [P.ring.reduce((s, p) => s + p[0], 0) / P.ring.length, P.ring.reduce((s, p) => s + p[1], 0) / P.ring.length]), L = P.L || (P.L = layout(P)), built = full || P.status === 'sold', com = P.kind === 'com' || (P.floors || 2) >= 3.5;
    const sr = R(), M = Ms[sr < 0.3 ? 0 : sr < 0.56 ? 1 : sr < 0.78 ? 2 : sr < 0.94 ? 3 : 4], lr = R(), lvl = lr < 0.12 ? 1 : lr < 0.68 ? 2 : 3, yaw = Math.atan2(L.f[0], -L.f[1]), at = (e, n, y = 0) => w2t(c[0] + e, c[1] + n, y);
    P.yaw = yaw; flat(T.flat, P.ring, 0.09, built ? m.yard : m.soil, built ? 2.4 : 9);
    const edges = fn => L.ring.forEach((p, i) => { const q = L.ring[(i + 1) % L.ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > 0.5) fn(p, q, l, i, Math.atan2(q[1] - p[1], q[0] - p[0]), -(q[1] - p[1]) / l, (q[0] - p[0]) / l); });
    if (!built && P.status !== 'reserved') { edges((p, q, l, i, ang, nx, ny) => { const v = at((p[0] + q[0]) / 2 + nx * 0.16, (p[1] + q[1]) / 2 + ny * 0.16); box(T.fix, l - 0.3, 0.07, 0.14, v.x, 0.125, v.z, m.edge, false).rotation.y = ang; }); return; }
    if (!com) { let fe = 0, best = -9; edges((p, q, l, i) => { const sc = ((q[1] - p[1]) * L.f[0] - (q[0] - p[0]) * L.f[1]) / l + l * 0.002; if (sc > best) { best = sc; fe = i; } });
      edges((p, q, l, i, ang, nx, ny) => { const seg = (t0, t1, hh, mat, y0 = 0, th = 0.2) => { const A = at(p[0] + (q[0] - p[0]) * t0 + nx * 0.14, p[1] + (q[1] - p[1]) * t0 + ny * 0.14), B = at(p[0] + (q[0] - p[0]) * t1 + nx * 0.14, p[1] + (q[1] - p[1]) * t1 + ny * 0.14); box(T.walls, A.distanceTo(B), hh, th, (A.x + B.x) / 2, y0 + hh / 2, (A.z + B.z) / 2, mat).rotation.y = ang; };
        if (i !== fe) { seg(0, 1, 2.8, M.fence); return; } const gw = Math.min(4.6, l * 0.3) / l, dw = 1.3 / l, g0 = 0.1, d0 = 0.62; seg(0, g0, 2.8, M.fence); seg(g0 + gw, d0, 2.8, M.fence); seg(d0 + dw, 1, 2.8, M.fence);
        if (built) { seg(g0, g0 + gw, 2.4, tiled(M.wood, 4, 1), 0.06, 0.08); seg(d0, d0 + dw, 2.4, tiled(M.wood, 1, 1), 0.06, 0.08); seg(g0, g0 + gw, 0.28, M.accent, 2.6, 0.45); [g0, g0 + gw, d0, d0 + dw].forEach((t, k) => { const A = at(p[0] + (q[0] - p[0]) * t + nx * 0.14, p[1] + (q[1] - p[1]) * t + ny * 0.14); box(T.walls, 0.46, 3.05, 0.46, A.x, 1.52, A.z, tiled(M.stone, 0.4, 1.4)).rotation.y = ang; if (k < 2) box(T.walls, 0.28, 0.15, 0.28, A.x, 3.13, A.z, M.lamp, false).rotation.y = ang; }); } }); }
    if (!built) return;
    const des = (h >>> 7) % (com ? 3 : 4), flip = !!((h >>> 11) & 1); P.des = des; P.flip = flip; const hs = com ? mkBlock(M, L.fw, L.fd, Math.max(3, Math.round(P.floors || 3)), des, flip) : mkHouse(M, L.fw, L.fd, lvl, des, flip); if (!com) roofKit(hs, M, L.fw, L.fd, lvl, R, m.solar); hs.position.copy(at(L.fc[0], L.fc[1])); hs.rotation.y = yaw; T.house.add(hs); P.top = hs.userData.top || 8;
    const pc = at(L.pc[0], L.pc[1]), hl = at(L.fc[0], L.fc[1]).sub(pc).applyAxisAngle(up, -yaw), gap = L.pd / 2 - (hl.z + L.fd / 2);
    const put = (o, lx, lz, ry = 0, y = 0.1) => { const v = new THREE.Vector3(lx, 0, lz).applyAxisAngle(up, yaw).add(pc); if (!inside([v.x - c[0], -v.z - c[1]], L.ring)) return; o.position.set(v.x, y, v.z); o.rotation.y = yaw + ry; T.green.add(o); };
    if (com) { const n = Math.floor((L.pw - 4) / 2.9); if (gap > 5.5) for (let i = 0; i < n; i++) if (R() > 0.5) put(carL(K, R), -L.pw / 2 + 3.4 + i * 2.9, L.pd / 2 - 3.2, R() > 0.5 ? 0 : Math.PI); return; }
    if (gap > 2.6) { const lw = Math.max(2, L.fw * 0.46), ld = Math.max(1.4, gap - 1.7), lawn = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.08, ld), m.leaf2); put(lawn, hl.x - L.fw * 0.22, hl.z + L.fd / 2 + 0.8 + ld / 2, 0, 0.13); put(palmL(4.6 + R() * 2, R, K), hl.x - L.fw * 0.34, hl.z + L.fd / 2 + gap * 0.55, R() * 6); if (R() > 0.45) put(treeL(R, K), hl.x - L.fw * 0.1, hl.z + L.fd / 2 + gap * 0.5); }
    if (gap > 4.4 && R() > 0.25) put(carL(K, R), hl.x + L.fw * 0.3, hl.z + L.fd / 2 + gap / 2 + 0.2);
    put(treeL(R, K, 1.1), -L.pw / 2 + 1.3, -L.pd / 2 + 1.5); if (R() > 0.5) put(palmL(5 + R() * 1.5, R, K), L.pw / 2 - 1.4, -L.pd / 2 + 1.5); });
  // services: mosque turned to the qibla, school, parks
  const q = qibla(spec.lat || 21.94, spec.lng || 39.2); let mi = 0, pi = 0;
  spec.services.forEach((S, i) => { const o = obb(S.ring), R = rng(hashS(S.name + i)), g = new THREE.Group(), v = w2t(o.c[0], o.c[1]); g.position.copy(v); g.rotation.y = o.th; let info, grp = T.house, key = S.type;
    if (S.type === 'mosque') { flat(T.flat, S.ring, 0.09, m.plaza, 3); const big = o.w * o.d > 3500; info = mosque(g, o.w, o.d, o.th, q, K, M0, R, big); if (!spots.mosque || big) spots.mosque = { v, front: info.front, h: info.h }; key = 'mosque' + (mi++); const pl = new THREE.PointLight(0xffd9a0, 0, 110, 1.5); pl.position.set(v.x + info.front.x * 26, 9, v.z + info.front.z * 26); root.add(pl); lights.push(pl); }
    else if (S.type === 'school') { flat(T.flat, S.ring, 0.09, m.plaza, 3); info = school(g, o.w, o.d, K, M0, R); spots.school = { v }; }
    else { flat(T.flat, S.ring, 0.09, m.plaza, 3); const c = Math.cos(o.th), s = Math.sin(o.th), ins = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(k => { const x = k[0] * (o.w / 2 - 1.6), y = k[1] * (o.d / 2 - 1.6); return [o.c[0] + x * c - y * s, o.c[1] + x * s + y * c]; }); flat(T.flat, ins, 0.12, m.grass, 5); info = park(g, o.w, o.d, K, M0.lamp, R); if (!spots.park || o.w * o.d > spots.park.a) spots.park = { v, a: o.w * o.d }; key = 'park' + (pi++); if (pi === 1) { const pl = new THREE.PointLight(0xffd9a0, 0, 90, 1.5); pl.position.set(v.x, 7, v.z); root.add(pl); lights.push(pl); } }
    grp.add(g); const tg = label2(S.name); tg.position.set(v.x, info.h + 6, v.z); tags.add(tg); });
  if (main) [-0.3, 0.3].forEach(k => { const pl = new THREE.PointLight(0xffd9a0, 0, 120, 1.5); pl.position.set(k * hx * 2, 11, roadZ); root.add(pl); lights.push(pl); });
  // bake
  const out = {}; Object.keys(T).forEach(k => { out[k] = mergeGroup(T[k]); root.add(out[k]); }); out.flat.children.forEach(c => { c.castShadow = false; }); out.fix.children.forEach(c => { c.castShadow = false; });
  const land = terrain(hx, hz, roadZ); root.add(land); root.add(tags);
  // sales layer: what is still available, drawn over everything like a map tint
  const ov = new THREE.Group(), om = { available: new THREE.MeshBasicMaterial({ color: 0x35e0c8, transparent: true, opacity: 0.42, depthTest: false }), reserved: new THREE.MeshBasicMaterial({ color: 0xf2b441, transparent: true, opacity: 0.42, depthTest: false }) }; { const tmp = new THREE.Group(); spec.plots.forEach(P => { if (om[P.status]) flat(tmp, P.ring, 0.5, om[P.status], 6); }); const mg = mergeGroup(tmp); mg.children.forEach(c => { c.renderOrder = 6; c.receiveShadow = false; }); ov.add(mg); } ov.visible = false; root.add(ov);
  const focusG = new THREE.Group(); root.add(focusG); const fm = new THREE.MeshBasicMaterial({ color: 0xf0cf7a }), fp = new THREE.MeshBasicMaterial({ color: 0xf0cf7a, transparent: true, opacity: 0.3, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -30 });
  const B = { plan: true, stTags, root, M: M0, Ms, extra: [...tiled.c.values(), ...Object.values(m), ...K.cars, om.available, om.reserved, fm, fp, land.material], L: { pw: hx * 2, pd: hz * 2, fw: 14, fd: 12, area: hx * hz * 4 }, house: out.house, walls: out.walls, green: out.green, dims: new THREE.Group(), tags, lights, yaw: 0, pcz: new THREE.Vector3(), top: 12, rad: radius, hx, hz, spots, ov, focus: null, mode,
    pick(e, n) { return spec.plots.find(P => inside([e, n], P.ring)) || null; },
    dimTags(on) { if (on && !B.dmG) { B.dmG = new THREE.Group(); spec.plots.forEach(P => { if (!P.dm || !P.c) return; const v = w2t(P.c[0], P.c[1]), tg = label2(P.dm, true); const hgt = P.kind === 'com' ? 4.6 : 3.1; tg.position.set(v.x, P.kind === 'com' ? 22 : 12, v.z); tg.material.sizeAttenuation = true; tg.material.needsUpdate = true; tg.scale.set(hgt * tg.scale.x / tg.scale.y, hgt, 1); B.dmG.add(tg); }); tags.add(B.dmG); } if (B.dmG) B.dmG.visible = !!on; },
    setFocus(id) { focusG.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); focusG.clear(); const P = spec.plots.find(p => p.id === id); B.focus = P || null; if (!P) return null;
      P.ring.forEach((p, i) => { const r = P.ring[(i + 1) % P.ring.length], l = Math.hypot(r[0] - p[0], r[1] - p[1]), b = new THREE.Mesh(new THREE.BoxGeometry(l + 0.5, 0.5, 0.5), fm); b.position.copy(w2t((p[0] + r[0]) / 2, (p[1] + r[1]) / 2, built(P) && P.kind !== 'com' ? 3.05 : 0.45)); b.rotation.y = Math.atan2(r[1] - p[1], r[0] - p[0]); focusG.add(b); });
      flat(focusG, P.ring, 0.16, fp, 6); const tg = label2('قطعة ' + P.id, true); tg.position.copy(w2t(P.c[0], P.c[1], (built(P) ? (P.top || 9) : 2) + 7)); focusG.add(tg); return P; } };
  function built(P) { return full || P.status === 'sold'; }
  // moving cars: right-hand traffic on every street, faster on the boulevard
  { const TG = new THREE.Group(), R = rng(4242), nC = MOB() ? 10 : 20, cars = []; root.add(TG); for (let i = 0; i < nC; i++) { const S = main && i < nC * 0.4 ? main : ST[Math.floor(R() * ST.length)], dir = R() > 0.5 ? 1 : -1, sw = S.w >= 30 ? 2.6 : 1.8, lane = S.w >= 30 ? (S.gw / 2 - sw - 1.1) / 2 + 1.1 + (R() > 0.5 ? 1.9 : -1.9) : Math.max(1.7, (S.gw / 2 - sw) / 2), tmp = carL(K, R);
      [-0.62, 0.62].forEach(x => { box(tmp, 0.34, 0.14, 0.06, x, 0.74, 2.26, m.head, false); box(tmp, 0.34, 0.12, 0.06, x, 0.76, -2.26, m.tail, false); }); const o = mergeGroup(tmp), ext = S === main && Math.abs(S.u[0]) > 0.7 ? 900 : 0; TG.add(o); cars.push({ o, S, t: -ext + R() * (S.len + ext * 2), lo: -ext, hi: S.len + ext, dir, v: (S.w >= 30 ? 13 : 6.5) * (0.8 + R() * 0.4), off: -dir * lane }); }
    B.step = dt => { cars.forEach(c => { c.t += c.v * dt; if (c.t > c.hi) c.t = c.lo; const S = c.S, t = c.dir > 0 ? c.t : S.len - c.t; c.o.position.set(S.a[0] + S.u[0] * t - S.u[1] * c.off, 0.07, -(S.a[1] + S.u[1] * t + S.u[0] * c.off)); c.o.rotation.y = Math.atan2(S.u[0] * c.dir, -S.u[1] * c.dir); }); }; B.step(0); B.cars = TG; }
  LITE = false; tiled.c = null; return B;
}

/* ---------- film-grade finish: ground-truth ambient occlusion + glow (three.js post-processing, MIT) ---------- */
async function initFx() {
  try { const P = './vendor/three/postprocessing/', mob = MOB(), [EC, RP, UB, OP, GT] = await Promise.all([import(P + 'EffectComposer.js'), import(P + 'RenderPass.js'), import(P + 'UnrealBloomPass.js'), import(P + 'OutputPass.js'), mob ? null : import(P + 'GTAOPass.js')]); if (!V || V.fx) return;
    const w = V.el.clientWidth, h = V.el.clientHeight, rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: mob ? 2 : 4 }), c = new EC.EffectComposer(V.renderer, rt), rp = new RP.RenderPass(V.scene, V.camera); c.addPass(rp);
    let gt = null; if (GT) { gt = new GT.GTAOPass(V.scene, V.camera, w, h); gt.blendIntensity = 0.9; c.addPass(gt); }
    const bl = new UB.UnrealBloomPass(new THREE.Vector2(w, h), 0.16, 0.6, 0.94); c.addPass(bl); c.addPass(new OP.OutputPass()); let mode = '';
    V.fx = { c, bl, gt, render(sc) { const m = V.in ? 'in' : V.b.plan ? 'plan' : 'plot'; rp.scene = sc; if (gt) { gt.scene = sc; if (m !== mode) gt.updateGtaoMaterial({ radius: m === 'in' ? 0.55 : m === 'plan' ? 2.6 : 1.5, distanceExponent: 1.2, thickness: 1.4, scale: 1.15, samples: 12, screenSpaceRadius: false }); } mode = m; c.render(); }, dispose() { c.dispose(); rt.dispose(); gt && gt.dispose && gt.dispose(); bl.dispose(); } };
    size(); V.dirty = true;
  } catch (e) { console.warn('fx off', e); }
}
const draw = sc => { if (V.fx && !V.noFx) { try { V.fx.render(sc); return; } catch (e) { console.warn('fx failed', e); V.noFx = true; } } V.renderer.render(sc, V.camera); };

/* ---------- sun ---------- */
function sunPos(day, hour, lat, lng) { const n = Math.floor((day - Date.UTC(day.getUTCFullYear(), 0, 0)) / 864e5), g = 2 * Math.PI / 365 * (n - 1 + (hour - 3 - 12) / 24); const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g)); const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g); const tst = (hour - 3) * 60 + eq + 4 * lng, ha = (tst / 4 - 180) * rad, la = lat * rad; const cz = Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha), alt = 90 - Math.acos(Math.max(-1, Math.min(1, cz))) / rad; let az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(la) - Math.tan(dec) * Math.cos(la)) / rad + 180; return { az: (az + 360) % 360, alt }; }
/* ---------- photographed skies (Poly Haven, CC0): picked by sun height and live cloud cover, turned so the photographed sun sits on the real azimuth ---------- */
const SKY = { noon: [.6, [183, 195, 206], 1.5, .95], day: [.5986, [191, 201, 210], 1.5, .95], late: [.5986, [186, 188, 186], 1.5, .9], sunset: [.6042, [198, 188, 169], 1.45, .8], dusk: [.5778, [147, 129, 145], 1.1, .16], night: [.6139, [142, 146, 137], .16, .03], cloudy: [.5931, [155, 160, 174], 1.5, .95], overcast: [.5875, [126, 130, 138], 1.5, .95] }, SKYT = {};
const skyPick = (alt, c) => alt < -6 ? 'night' : alt < 0 ? 'dusk' : alt < 9 ? 'sunset' : c > 75 ? 'overcast' : alt < 30 ? 'late' : c >= 25 ? 'cloudy' : alt < 46 ? 'day' : 'noon';
function skyLoad(n) { if (SKYT[n]) return; SKYT[n] = 1; new THREE.TextureLoader().load(new URL('./sky/' + n + (MOB() ? '-s' : '') + '.jpg?v=' + PHV, import.meta.url).href, t => { t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; SKYT[n] = t; if (V) applySun(true); }, undefined, () => { SKYT[n] = 2; }); }
function skyApply(p, night) {
  const want = skyPick(p.alt, V.wx == null ? 10 : V.wx); if (!SKYT[want]) skyLoad(want);
  const cur = SKYT[want] && SKYT[want].isTexture ? want : V.skyN; if (!cur) return false;
  const S = SKY[cur], t = SKYT[cur], sc = V.scene;
  if (sc.background !== t) { sc.background = t; V.sky.visible = false; const rt = V.pmrem.fromEquirectangular(t); if (V.envRT) V.envRT.dispose(); V.envRT = rt; sc.environment = rt.texture; }
  sc.backgroundRotation.y = sc.environmentRotation.y = (S[0] - .5) * 2 * Math.PI - Math.atan2(V.sunDir.z, V.sunDir.x);
  sc.backgroundIntensity = S[2]; sc.environmentIntensity = S[3]; sc.fog.color.setRGB(S[1][0] / 255, S[1][1] / 255, S[1][2] / 255, THREE.SRGBColorSpace).multiplyScalar(S[2]);
  if (!V.disc) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.07, 'rgba(255,250,235,.95)'); gr.addColorStop(.16, 'rgba(255,236,200,.32)'); gr.addColorStop(.45, 'rgba(255,225,180,.08)'); gr.addColorStop(1, 'rgba(255,220,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; V.disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); V.disc.renderOrder = -1; sc.add(V.disc); }
  const far = V.b && V.b.plan ? 20000 : 2000, cl = V.wx == null ? 10 : V.wx; V.disc.visible = !night && p.alt > -1 && cur !== 'overcast'; V.disc.position.copy(V.sunDir).multiplyScalar(far); V.disc.scale.setScalar(far * .42); V.disc.material.color.copy(V.sun.color).multiplyScalar(2.2 * (1 - Math.min(.7, cl / 110)));
  if (V.cl) V.cl.visible = cur === 'noon' || cur === 'day'; V.skyN = cur; return true;
}
function applySun(full) {
  const d = new Date(), day = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), p = sunPos(day, V.hour, V.spec.lat || 21.9, V.spec.lng || 39.2), night = p.alt < -1;
  const alt = Math.max(p.alt, 2), dir = new THREE.Vector3(Math.sin(p.az * rad) * Math.cos(alt * rad), Math.sin(alt * rad), -Math.cos(p.az * rad) * Math.cos(alt * rad));
  V.sun.position.copy(dir).multiplyScalar(140); V.sun.target.position.set(0, 0, 0); V.sunDir = dir.clone();
  const k = Math.max(0, Math.min(1, p.alt / 30)); V.sun.color.setRGB(1, 0.72 + 0.26 * k, 0.5 + 0.46 * k);
  V.sun.intensity = night ? 0.3 : 2.6 + 3.6 * Math.sin(alt * rad); if (night) { V.sun.color.set(0x8fa8e0); V.sun.position.set(-60, 90, 40); V.sunDir = V.sun.position.clone().normalize(); } if (V.b.plan) fitShadow(true);
  V.hemi.intensity = night ? 0.16 : 0.18 + 0.22 * k;
  const u = V.sky.material.uniforms; u.sunPosition.value.copy(night ? new THREE.Vector3(0, -1, 0) : dir); u.turbidity.value = 6 - 3 * k; u.rayleigh.value = night ? 0.2 : 3.2 - 1.3 * k;
  V.renderer.toneMappingExposure = night ? 0.55 : 0.5 + 0.14 * k;
  const glow = night ? 1.6 : p.alt < 8 ? 0.9 * (1 - p.alt / 8) : 0; V.b.M.glass.emissiveIntensity = glow; V.b.M.lamp.emissiveIntensity = night ? 3 : glow * 2; V.b.lights.forEach(l => l.intensity = night ? 85 : glow * 60);
  if (V.cl) { const cm = V.cl.userData.m; night ? cm.color.setRGB(0.15, 0.18, 0.25) : cm.color.setRGB(1, 0.84 + 0.16 * k, 0.7 + 0.3 * k); cm.opacity = night ? 0.5 : 0.9; }
  if (V.fx) { V.fx.bl.strength = night ? 0.3 : 0.16 + glow * 0.2; V.fx.bl.threshold = night ? 0.8 : 0.94; }
  V.scene.fog.color.set(night ? 0x0a1220 : new THREE.Color().setRGB(0.78 + 0.1 * k, 0.74 + 0.12 * k, 0.68 + 0.2 * k).getHex());
  const cf = night || V.wx == null ? 0 : Math.max(0, Math.min(1, (V.wx - 40) / 50)); if (cf) { V.sun.intensity *= 1 - .68 * cf; V.hemi.intensity += .3 * cf; }
  if (skyApply(p, night)) { } else if (full) { V.skyScene.add(V.sky); const rt = V.pmrem.fromScene(V.skyScene, 0.02, 0.1, 6000); V.scene.add(V.sky); if (V.envRT) V.envRT.dispose(); V.envRT = rt; V.scene.environment = rt.texture; V.scene.environmentIntensity = night ? 0.12 : 0.42; }
  const hh = Math.floor(V.hour), mm = Math.round((V.hour - hh) * 60), el = V.el.querySelector('#v3Clock'); if (el) el.textContent = `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'ص' : 'م'}`;
  V.dirty = true;
}

/* ---------- camera ---------- */
function fitShadow(force) { // plan scene: the shadow map follows what the camera is looking at, so close views stay crisp
  const t = V.controls.target, d = V.camera.position.distanceTo(t), half = Math.max(60, Math.min(V.b.rad * 1.08, d * 0.8)), s = V.fs || (V.fs = { h: 0, x: 1e9, z: 1e9 });
  if (!force && Math.abs(half - s.h) < s.h * 0.12 && Math.hypot(t.x - s.x, t.z - s.z) < s.h * 0.16) return;
  s.h = half; s.x = t.x; s.z = t.z; const c = V.sun.shadow.camera; c.left = c.bottom = -half; c.right = c.top = half; c.near = half * 0.5; c.far = half * 7; c.updateProjectionMatrix(); V.sun.target.position.set(t.x, 0, t.z); V.sun.position.set(t.x, 0, t.z).addScaledVector(V.sunDir, half * 3.5); V.sun.shadow.normalBias = Math.min(0.2, 0.05 * half / 75); V.dirty = true;
}
function planShot(name) {
  const b = V.b, r = b.rad, port = V.el.clientHeight > V.el.clientWidth, far = port ? 1.5 : 1, v = (x, y, z) => new THREE.Vector3(x, y, z), sp = b.spots, up = v(0, 1, 0);
  if (name === 'top') return port ? [v(0.5, r * 2.3, 0), v(0, 0, 0)] : [v(0, r * 2.05, 0.5), v(0, 0, 0)];
  if (name === 'mosque' && sp.mosque) { const m = sp.mosque, side = m.front.clone().applyAxisAngle(up, Math.PI / 2); return [m.v.clone().addScaledVector(m.front, 78 * far).addScaledVector(side, 34).setY(24), m.v.clone().setY(11)]; }
  if (name === 'park' && sp.park) return [sp.park.v.clone().add(v(46 * far, 26, 64 * far)), sp.park.v.clone().setY(2)];
  if (name === 'street' && sp.street) { const S = sp.street, c = w2t((S.a[0] + S.b[0]) / 2, (S.a[1] + S.b[1]) / 2), u = v(S.u[0], 0, -S.u[1]), n = v(-S.u[1], 0, -S.u[0]); return [c.clone().addScaledVector(u, -S.len * 0.3).addScaledVector(n, -S.gw * 0.22).setY(7), c.clone().addScaledVector(u, S.len * 0.08).addScaledVector(n, S.gw * 0.3).setY(4)]; }
  if (name === 'focus' && b.focus) { const P = b.focus, c = w2t(P.c[0], P.c[1]), f = v(0, 0, 1).applyAxisAngle(up, P.yaw || 0), s = v(1, 0, 0).applyAxisAngle(up, P.yaw || 0), k = Math.max(P.L.pw, P.L.pd); return [c.clone().addScaledVector(f, (k * 1.5 + 22) * far).addScaledVector(s, k * 0.8).setY((k * 0.9 + 14) * (port ? 1.9 : 1)), c.clone().setY(3)]; }
  return port ? [v(r * 1.3, r * 0.66, r * 0.34), v(0, 0, 0)] : [v(-r * 0.5, r * 0.52, r * 1.0), v(0, 0, -r * 0.06)];
}
function shot(name) {
  if (V.b.plan) return planShot(name);
  const L = V.b.L, r = Math.max(L.pw, L.pd), up = new THREE.Vector3(0, 1, 0), f = new THREE.Vector3(0, 0, 1).applyAxisAngle(up, V.b.yaw), s = new THREE.Vector3(1, 0, 0).applyAxisAngle(up, V.b.yaw), c = V.b.pcz.clone(), port = V.el.clientHeight > V.el.clientWidth, far = port ? 1.55 : 1;
  const P = { front: [c.clone().addScaledVector(f, r * 1.25 * far + 8).addScaledVector(s, -r * 0.35).setY(3.2 + r * 0.06), c.clone().setY(V.b.top * 0.42)],
    hero: [c.clone().addScaledVector(f, r * 1.0 * far + 9).addScaledVector(s, r * 0.5 * far).setY(r * 0.72 + 7), c.clone().setY(V.b.top * 0.35)],
    top: [c.clone().addScaledVector(f, 0.01).setY(r * 2.1 * far + 14), c.clone()],
    yard: [c.clone().addScaledVector(f, L.pd / 2 + 3.4 + (V.spec.streetW || 15) * far + (port ? 6 : 0)).addScaledVector(s, L.pw * 0.22).setY(1.7), c.clone().setY(V.b.top * 0.5)],
    back: [c.clone().addScaledVector(f, -r * 1.2 * far - 8).addScaledVector(s, -r * 0.7).setY(r * 0.55 + 6), c.clone().setY(V.b.top * 0.4)] };
  return P[name] || P.hero;
}
function flyTo(name, ms = 1400, keep) { const [p, t] = shot(name); V.tw = { p0: V.camera.position.clone(), t0: V.controls.target.clone(), p1: p, t1: t, s: performance.now(), ms, arc: V.b.plan ? Math.min(110, V.camera.position.distanceTo(p) * 0.14) : 0 }; V.view = name; V.el.querySelectorAll('[data-v3v]').forEach(b => b.classList.toggle('on', b.dataset.v3v === name)); if (!keep) stopTour(); }
function stopTour() { if (V && (V.controls.autoRotate || V.ptour)) { V.controls.autoRotate = false; V.ptour = null; const b = V.el.querySelector('#v3Tour'); b && b.classList.remove('on'); } }

/* ---------- lifecycle ---------- */
function rebuild(animate) {
  if (V.b) { V.scene.remove(V.b.root); V.b.root.traverse(o => { if (o.geometry && o.geometry !== palm.fg) o.geometry.dispose(); }); (V.b.Ms || [V.b.M]).forEach(M => Object.values(M).forEach(m => { ['map', 'bumpMap', 'roughnessMap', 'normalMap'].forEach(k => m[k] && m[k].dispose()); m.dispose(); })); (V.b.extra || []).forEach(m => { m.map && m.map.dispose(); m.normalMap && m.normalMap.dispose(); m.dispose(); }); }
  V.b = V.spec.plan ? buildPlan(V.spec, V.pmode) : build(V.spec, V.style, V.level, V.design); if (V.b.plan) { V.b.ov.visible = !!V.showAvail; V.b.stTags.visible = V.showSt !== false; V.b.dimTags(V.showDm); V.b.setFocus(V.focusId); } V.scene.add(V.b.root); V.b.dims.visible = V.showDims;
  if (animate) { V.grow = performance.now(); [V.b.walls, V.b.house, V.b.green].forEach(g => g.scale.y = 0.001); }
  applySun(false); V.dirty = true;
}
function loop(t) {
  if (!V) return; V.raf = requestAnimationFrame(loop);
  if (V.grow) { const e = (t - V.grow) / 1000; const sy = (d, len) => Math.max(0.001, ease(Math.max(0, Math.min(1, (e - d) / len)))); V.b.walls.scale.y = sy(0.5, 0.8); V.b.house.scale.y = sy(1.0, 1.2); V.b.green.scale.y = sy(1.9, 0.7); V.dirty = true; if (e > 2.8) V.grow = 0; }
  if (V.tw) { const k = Math.min(1, (t - V.tw.s) / V.tw.ms), e = ease(k); V.camera.position.lerpVectors(V.tw.p0, V.tw.p1, e); if (V.tw.arc) V.camera.position.y += Math.sin(Math.PI * e) * V.tw.arc; V.controls.target.lerpVectors(V.tw.t0, V.tw.t1, e); if (k >= 1) { V.tw = null; if (V.ptour) V.ptour.next = t + 2600; } V.dirty = true; }
  if (V.ptour && !V.tw && t > V.ptour.next) { const q = V.ptour; q.i = (q.i + 1) % q.seq.length; flyTo(q.seq[q.i], 6200, true); }
  if (V.play) { V.hour += 0.03; if (V.hour > 19.6) V.hour = 5.2; const r = V.el.querySelector('#v3Time'); r && (r.value = V.hour); applySun(Math.round(V.hour * 100) % 24 === 0); }
  if (V.b.plan && !V.in) { const dt = Math.min(0.05, (t - (V.lt || t)) / 1000); V.lt = t; V.b.cars.visible = !!V.traffic; if (V.traffic) { V.b.step(dt); V.dirty = true; } }
  if (V.in) V.in.update(t);
  if (V.controls.enabled && (V.controls.update() || V.controls.autoRotate)) V.dirty = true;
  if (V.dirty) { V.dirty = false; if (V.b.plan && !V.in) fitShadow(false); draw(V.in ? V.in.scene : V.scene); govern(t); } else V.gt = 0;
}
// quality governor: when frames run slow on this device, step the cost down (resolution, then ambient occlusion, then bloom) so movement stays smooth. 4K photos are not affected.
function govern(t) {
  const d = V.gt ? t - V.gt : 0; V.gt = t; if (!d || d > 250 || V.grow || (V.q || 0) >= 3 || t - (V.t0 || (V.t0 = t)) < 2500) return;
  V.ge = V.ge ? V.ge * 0.9 + d * 0.1 : d; V.gn = (V.gn || 0) + 1; if (V.gn < 45 || V.ge < 30) return;
  V.q = (V.q || 0) + 1; V.gn = 0; V.ge = 0; if (V.fx) { if (V.q >= 2 && V.fx.gt) V.fx.gt.enabled = false; if (V.q >= 3) V.fx.bl.enabled = false; } size();
}
function size() { if (!V) return; const w = V.el.clientWidth, h = V.el.clientHeight; V.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, [1.5, 1.25, 1.25, 1][V.q || 0])); V.renderer.setSize(w, h, false); V.camera.aspect = w / h; V.camera.fov = w < h ? 58 : 42; V.camera.updateProjectionMatrix(); if (V.fx) { V.fx.c.setPixelRatio(V.renderer.getPixelRatio()); V.fx.c.setSize(w, h); } if (V.in) V.in.setFov(); V.dirty = true; }
async function snap() {
  const btn = V.el.querySelector('#v3Shot'); btn.disabled = true; btn.textContent = 'نجهّز الصورة…'; await new Promise(r => setTimeout(r, 60));
  const r = V.renderer, old = r.getPixelRatio(), w0 = V.el.clientWidth, h0 = V.el.clientHeight, port = h0 > w0; let done = null, res = '';
  for (const [w, h] of port ? [[2160, 3840], [1440, 2560], [1080, 1920]] : [[3840, 2160], [2560, 1440], [1920, 1080]]) {
    try { const max = r.capabilities.maxTextureSize; if (Math.max(w, h) > max) continue; r.setPixelRatio(1); r.setSize(w, h, false); V.camera.aspect = w / h; V.camera.updateProjectionMatrix(); const d = V.b.dims.visible; V.b.dims.visible = false; if (V.fx) { V.fx.c.setPixelRatio(1); V.fx.c.setSize(w, h); } draw(V.in ? V.in.scene : V.scene); V.b.dims.visible = d;
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); try { g.filter = 'saturate(1.12) contrast(1.05)'; } catch (e) { /* older Safari: plain colours */ } g.drawImage(r.domElement, 0, 0); g.filter = 'none'; { const vg = g.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.42, w / 2, h * 0.45, Math.max(w, h) * 0.72); vg.addColorStop(0, 'rgba(4,14,16,0)'); vg.addColorStop(1, 'rgba(4,14,16,.3)'); g.fillStyle = vg; g.fillRect(0, 0, w, h); } if (r.getContext().isContextLost()) continue;
      const px = g.getImageData(w >> 1, h >> 1, 1, 1).data; if (px[3] === 0) continue;
      const u = h / 2160 * (port ? 0.6 : 1); g.fillStyle = 'rgba(4,22,24,.62)'; g.fillRect(0, h - 150 * u, w, 150 * u); g.fillStyle = '#fff'; g.textAlign = 'right'; g.direction = 'rtl'; g.font = `700 ${58 * u}px "Readex Pro","IBM Plex Sans Arabic",system-ui,sans-serif`; g.fillText(V.spec.title, w - 60 * u, h - 82 * u); g.font = `400 ${36 * u}px "IBM Plex Sans Arabic",system-ui,sans-serif`; g.fillStyle = '#bfeee6'; g.fillText(V.in ? 'تصميم داخلي ' + V.inName() : (V.spec.sub || ''), w - 60 * u, h - 34 * u); g.textAlign = 'left'; g.fillStyle = '#D6C08F'; g.font = `600 ${40 * u}px "Readex Pro",system-ui,sans-serif`; g.fillText('أطلس كُن', 60 * u, h - 82 * u); g.font = `400 ${26 * u}px system-ui,sans-serif`; g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText('تصوّر استرشادي', 60 * u, h - 38 * u);
      done = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.93)); res = `${w}×${h}`; if (done) break; } catch (e) { /* try the next size */ }
  }
  r.setPixelRatio(old); size(); draw(V.in ? V.in.scene : V.scene);
  btn.disabled = false; btn.textContent = 'صورة 4K';
  if (!done) { V.toast('تعذر تجهيز الصورة على هذا الجهاز'); return; }
  const file = new File([done], `atlas-${(V.spec.file || 'plot')}.jpg`, { type: 'image/jpeg' });
  if (MOB() && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: V.spec.title }); return; } catch (e) { /* fall back to download */ } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(done); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); V.toast(`نزّلنا الصورة بدقة ${res}`);
  V.lastShot = res;
}
export function close() { if (!V) return; if (V.in) { V.in.dispose(); V.in = null; } if (V.fx) { V.fx.dispose(); V.fx = null; } cancelAnimationFrame(V.raf); removeEventListener('resize', size); removeEventListener('keydown', V.key); removeEventListener('atlas:wx', V.wxh); V.controls.dispose(); V.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { ['map', 'bumpMap', 'roughnessMap'].forEach(k => m[k] && m[k].dispose()); m.dispose(); }); }); palm.fg = palm.tm = palm.fm = tree.lm = null; if (V.envRT) V.envRT.dispose(); V.pmrem.dispose(); V.renderer.dispose(); V.renderer.forceContextLoss(); V.el.hidden = true; V.el.innerHTML = ''; document.body.classList.remove('v3d-on'); V = null; }

export function open(spec, api = {}) {
  if (V) close();
  const el = document.getElementById('v3d'); el.hidden = false; document.body.classList.add('v3d-on');
  const isCom = spec.kind === 'com' || (spec.floors || 2) >= 3.5, isPlan = !!spec.plan;
  const views = isPlan ? [['hero', 'المنظور'], ['top', 'علوي'], ['street', 'الطريق الرئيسي'], ['mosque', 'الجامع'], ['park', 'الحديقة'], ['focus', 'القطعة']] : [['hero', 'المنظور'], ['front', 'الواجهة'], ['yard', 'من الشارع'], ['top', 'علوي'], ['back', 'الخلف']];
  el.innerHTML = `<canvas id="v3Canvas"></canvas><div class="v3-vig"></div>
    <div class="v3-top"><div class="v3-ttl glass"><b>${esc(spec.title)}</b><span>${esc(spec.sub)}</span><span class="v3-wx" id="v3Wx">${window.Wx && window.Wx.line ? esc(window.Wx.line()) : ''}</span></div><button class="v3-x glass" id="v3X" aria-label="إغلاق">✕</button></div>
    <div class="v3-views glass">${views.map(v => `<button data-v3v="${v[0]}">${v[1]}</button>`).join('')}<button id="v3Tour">${isPlan ? 'جولة سينمائية' : 'جولة'}</button>${isCom || isPlan ? '' : '<button id="v3In" class="v3-inbtn">من الداخل</button>'}${!isPlan && api.scene && spec.pid ? '<button id="v3Scene" class="v3-inbtn">الحي كاملاً</button>' : ''}</div>
    <div class="v3-in glass" hidden><div class="v3-row"><span class="v3-l">الديكور</span><div class="chips" id="v3InStyles"></div></div><div class="v3-row"><span class="v3-l">الغرف</span><div class="chips" id="v3InRooms"></div></div>
      <div class="v3-row v3-act"><button class="btn p s" id="v3InTour">▶ جولة داخلية</button><button class="chip" id="v3InDoll">مقطع علوي</button><button class="chip" id="v3InShot">صورة 4K</button><button class="chip" id="v3InOut">الخارج</button></div>
      <p class="v3-note">اسحب للنظر حولك، واضغط على الأرضية للمشي. توزيع وأثاث استرشادي يوضح الإمكانية، وليس تصميماً معتمداً.</p></div><div class="v3-fade"></div>
    <div class="v3-bar glass">
      <div class="v3-row"><span class="v3-l">الوقت</span><b id="v3Clock"></b><input type="range" id="v3Time" min="5" max="20.5" step="0.1" aria-label="الوقت"><button class="chip" id="v3Play">يوم كامل</button></div>
      ${isPlan ? `<div class="v3-row"><span class="v3-l">المشهد</span><div class="chips"><button class="chip" data-v3m="full">بعد اكتمال البناء</button><button class="chip" data-v3m="now">الوضع الحالي</button><button class="chip" id="v3Avail">المتاح للبيع</button><button class="chip" id="v3Traf">حركة السيارات</button><button class="chip" id="v3StW">عرض الشوارع</button><button class="chip" id="v3Dm">الأبعاد والمساحات</button></div></div><div class="v3-card" id="v3Card"></div>` : `<div class="v3-row"><span class="v3-l">الطراز</span><div class="chips">${Object.entries(STYLES).map(([k, s]) => `<button class="chip" data-v3s="${k}">${s.name}</button>`).join('')}</div></div><div class="v3-row"><span class="v3-l">التصميم</span><div class="chips">${(isCom ? TOWERS : VILLAS).map((n, i) => `<button class="chip" data-v3g="${i}">${n}</button>`).join('')}</div></div>`}
      ${isCom || isPlan ? '' : `<div class="v3-row"><span class="v3-l">البناء</span><div class="chips">${[[1, 'دور واحد'], [2, 'دورين'], [3, 'دورين وملحق']].map(v => `<button class="chip" data-v3l="${v[0]}">${v[1]}</button>`).join('')}</div></div>`}
      <div class="v3-row v3-act"><button class="chip" id="v3Dims"${isPlan ? ' hidden' : ''}>الأبعاد</button><button class="btn p s" id="v3Shot">صورة 4K</button></div>
      <p class="v3-note">${isPlan ? 'القطع والشوارع والخدمات بمواقعها وأبعادها من بيانات المخطط، والجامع باتجاه القبلة. المباني تصوّر استرشادي لشكل الحي، وليست تصاميم معتمدة.' : 'تصوّر استرشادي مبني على أبعاد الأرض والارتدادات ونسبة البناء. ليس تصميماً معمارياً معتمداً.'}</p>
    </div><button class="v3-tg glass" id="v3Tg" aria-label="إظهار أو إخفاء التحكم">⚙</button>`;
  const canvas = el.querySelector('#v3Canvas'), mob = MOB(); el.classList.toggle('v3-min', innerWidth < 1000);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd9cfc0, 160, 620);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.3, 3000);
  const sky = new Sky(); sky.scale.setScalar(2400); sky.material.uniforms.mieCoefficient.value = 0.004; sky.material.uniforms.mieDirectionalG.value = 0.82; scene.add(sky);
  const hemi = new THREE.HemisphereLight(0xcfe3ff, 0xb39a78, 0.7); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.setScalar(mob ? 2048 : 4096); const sc = sun.shadow.camera; sc.left = sc.bottom = -75; sc.right = sc.top = 75; sc.near = 10; sc.far = 320; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.05; scene.add(sun); scene.add(sun.target);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(900, 48), new THREE.MeshStandardMaterial({ map: TEX.sand(), roughness: 1, normalMap: photoN('sand', [120, 120]) })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.material.map.repeat.set(120, 120); scene.add(ground);
  const controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = 0.07; controls.maxPolarAngle = Math.PI / 2 - 0.03; controls.minDistance = 4; controls.maxDistance = 260; controls.autoRotateSpeed = 0.9; controls.zoomSpeed = 0.9; controls.addEventListener('start', () => { V.tw = null; if (V.ptour) stopTour(); });
  const d = new Date(); let hour = Math.round(((d.getUTCHours() + 3) % 24 + d.getUTCMinutes() / 60) * 10) / 10; if (hour < 6.5 || hour > 17.6) hour = 16.4; // open in flattering afternoon light when it is dark outside
  V = { el, spec, renderer, scene, camera, sky, skyScene: (() => { const s = new THREE.Scene(), f = new THREE.Mesh(new THREE.CircleGeometry(2300, 24), new THREE.MeshBasicMaterial({ color: 0xb89a70 })); f.rotation.x = -Math.PI / 2; f.position.y = -2; s.add(f); return s; })(), hemi, sun, controls, pmrem: new THREE.PMREMGenerator(renderer), hour, style: spec.style || 'white', level: Math.min(3, Math.max(1, Math.round(spec.level || ((spec.floors || 2) > 2.2 ? 3 : 2)))), showDims: false, dirty: true, toast: api.toast || (() => {}), b: null, ground, pmode: 'full', focusId: spec.focus || null, showAvail: false, showSt: true, showDm: !!(window.Dims && window.Dims.on), design: spec.pid != null ? (hashS(spec.pid) >>> 7) % (isCom ? 3 : 4) : 0 };
  V.wx = window.Wx && window.Wx.cloud ? window.Wx.cloud() : null; V.wxh = () => { if (!V) return; V.wx = window.Wx.cloud(); applySun(true); const w = V.el.querySelector('#v3Wx'); if (w) w.textContent = window.Wx.line(); }; addEventListener('atlas:wx', V.wxh);
  V.photo = photo; V.cl = clouds(isPlan); scene.add(V.cl); V.traffic = isPlan && !mob;
  if (isPlan) { ground.visible = false; camera.near = 1; camera.far = 40000; sky.scale.setScalar(30000); scene.fog.near = 520; scene.fog.far = 5400; controls.minDistance = 8; }
  if (/[?&]dbg\b/.test(location.search)) window.__v3 = V;
  size(); rebuild(true); applySun(true); if (isPlan) controls.maxDistance = V.b.rad * 4;
  const [p0, t0] = shot('top'); camera.position.copy(p0); controls.target.copy(t0); flyTo(isPlan && V.b.focus ? 'focus' : 'hero', isPlan ? 4200 : 3000);
  const mark = () => { el.querySelectorAll('[data-v3s]').forEach(b => b.classList.toggle('on', b.dataset.v3s === V.style)); el.querySelectorAll('[data-v3l]').forEach(b => b.classList.toggle('on', +b.dataset.v3l === V.level)); el.querySelectorAll('[data-v3g]').forEach(b => b.classList.toggle('on', +b.dataset.v3g === V.design)); el.querySelector('#v3Dims').classList.toggle('on', V.showDims); el.querySelector('#v3Play').classList.toggle('on', !!V.play); };
  el.querySelector('#v3Time').value = V.hour; mark();
  el.querySelector('#v3X').onclick = close;
  el.querySelectorAll('[data-v3v]').forEach(b => b.onclick = () => flyTo(b.dataset.v3v));
  if (isPlan) {
    const card = el.querySelector('#v3Card'), showCard = () => { const P = V.b.focus; card.innerHTML = P ? `<div><b>قطعة ${esc(P.id)}</b><span>${esc(P.t || '')}</span></div>${api.plot ? '<button class="btn p s" id="v3Go">معاينة القطعة 4K</button>' : ''}` : '<span class="v3-hint">اضغط على أي قطعة في المشهد لمعرفة تفاصيلها ومعاينتها.</span>'; const go = card.querySelector('#v3Go'); if (go) go.onclick = () => api.plot(P.id); el.querySelector('[data-v3v=focus]').hidden = !P; };
    const markP = () => { el.querySelector('#v3Dm').classList.toggle('on', !!V.showDm); el.querySelectorAll('[data-v3m]').forEach(b => b.classList.toggle('on', b.dataset.v3m === V.pmode)); el.querySelector('#v3Avail').classList.toggle('on', V.showAvail); el.querySelector('#v3Traf').classList.toggle('on', V.traffic); el.querySelector('#v3StW').classList.toggle('on', V.showSt); };
    el.querySelector('#v3Dm').onclick = e => { V.showDm = !V.showDm; V.b.dimTags(V.showDm); V.dirty = true; markP(); };
    el.querySelector('#v3StW').onclick = () => { V.showSt = !V.showSt; V.b.stTags.visible = V.showSt; V.dirty = true; markP(); };
    el.querySelector('#v3Traf').onclick = () => { V.traffic = !V.traffic; V.dirty = true; markP(); };
    el.querySelectorAll('[data-v3m]').forEach(b => b.onclick = () => { if (V.pmode === b.dataset.v3m) return; V.pmode = b.dataset.v3m; rebuild(false); V.b.house.scale.y = 0.001; V.b.walls.scale.y = 0.001; V.b.green.scale.y = 0.001; V.grow = performance.now() - 300; markP(); });
    el.querySelector('#v3Avail').onclick = () => { V.showAvail = !V.showAvail; V.b.ov.visible = V.showAvail; V.dirty = true; markP(); if (V.showAvail) flyTo('top'); };
    let dn = null; canvas.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; });
    canvas.addEventListener('pointerup', e => { if (!dn || !V || !V.b.plan || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 7 || performance.now() - dn[2] > 450) return; const rc = canvas.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - rc.left) / rc.width * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1), camera); const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3()); if (!hit) return; const P = V.b.pick(hit.x, -hit.z); if (!P) return; V.focusId = P.id; V.b.setFocus(P.id); showCard(); V.dirty = true; if (el.classList.contains('v3-min') && innerWidth >= 1000) el.classList.remove('v3-min'); });
    V.showCard = showCard; showCard(); markP();
  }
  const sceneBtn = el.querySelector('#v3Scene'); if (sceneBtn) sceneBtn.onclick = () => api.scene(spec.pid);
  el.querySelector('#v3Tour').onclick = e => { if (isPlan) { if (V.ptour) { stopTour(); return; } stopTour(); V.ptour = { i: 0, seq: ['hero', 'street', 'mosque', 'park'].concat(V.b.focus ? ['focus'] : []).concat(['top']), next: 0 }; e.target.classList.add('on'); flyTo('hero', 2200, true); return; } const on = !controls.autoRotate; if (on) flyTo('hero', 900); setTimeout(() => { controls.autoRotate = on; e.target.classList.toggle('on', on); }, on ? 950 : 0); };
  let envT = 0; el.querySelector('#v3Time').oninput = e => { V.hour = +e.target.value; V.play = false; mark(); const now = performance.now(); applySun(now - envT > 160); if (now - envT > 160) envT = now; }; el.querySelector('#v3Time').onchange = () => applySun(true);
  el.querySelector('#v3Play').onclick = () => { V.play = !V.play; if (!V.play) applySun(true); mark(); };
  el.querySelectorAll('[data-v3s]').forEach(b => b.onclick = () => { V.style = b.dataset.v3s; rebuild(false); mark(); });
  el.querySelectorAll('[data-v3g]').forEach(b => b.onclick = () => { V.design = +b.dataset.v3g; rebuild(false); V.b.house.scale.y = 0.001; V.grow = performance.now() - 1000; mark(); });
  el.querySelectorAll('[data-v3l]').forEach(b => b.onclick = () => { V.level = +b.dataset.v3l; rebuild(false); V.b.house.scale.y = 0.001; V.grow = performance.now() - 1000; mark(); });
  el.querySelector('#v3Dims').onclick = () => { V.showDims = !V.showDims; V.b.dims.visible = V.showDims; V.dirty = true; mark(); if (V.showDims) flyTo('top'); };
  el.querySelector('#v3Shot').onclick = snap;
  el.querySelector('#v3Tg').onclick = () => el.classList.toggle('v3-min');
  const inBtn = el.querySelector('#v3In'); if (inBtn) {
    const box = el.querySelector('.v3-in'), q = s => el.querySelector(s); let mod = null;
    const markIn = () => { if (!V.in) return; box.querySelectorAll('[data-ins]').forEach(b => b.classList.toggle('on', b.dataset.ins === V.in.style)); box.querySelectorAll('[data-inr]').forEach(b => b.classList.toggle('on', b.dataset.inr === V.in.room && V.in.mode !== 'doll')); q('#v3InDoll').classList.toggle('on', V.in.mode === 'doll'); q('#v3InTour').textContent = V.in.tour ? '❚❚ إيقاف الجولة' : '▶ جولة داخلية'; };
    const leave = () => { if (!V.in) return; V.in.dispose(); V.in = null; box.hidden = true; el.classList.remove('v3-inside'); size(); applySun(false); const [p, t] = shot('front'); camera.position.copy(p); controls.target.copy(t); camera.up.set(0, 1, 0); camera.lookAt(t); flyTo('hero', 1600); };
    inBtn.onclick = async () => { if (V.in) return; inBtn.textContent = 'نجهّز الداخل…'; try { mod = mod || await import('./interior.js?v=' + (new URL(import.meta.url).searchParams.get('v') || '1')); } catch (e) { inBtn.textContent = 'من الداخل'; V.toast('تعذر تحميل المعاينة الداخلية'); return; } inBtn.textContent = 'من الداخل'; if (!V || V.in) return; stopTour(); V.play = false;
      q('#v3InStyles').innerHTML = Object.entries(mod.ISTYLES).map(([k, s]) => `<button class="chip" data-ins="${k}">${s.name}</button>`).join(''); q('#v3InRooms').innerHTML = mod.ROOMS.map(r => `<button class="chip" data-inr="${r[0]}">${r[1]}</button>`).join('');
      const names = Object.fromEntries(Object.entries(mod.ISTYLES).map(([k, s]) => [k, s.name])); V.inName = () => names[V.in.style];
      V.in = mod.enter(V, { fw: V.b.L.fw, fd: V.b.L.fd, seed: Math.round(V.b.L.area), style: V.inStyle || ({ white: 'modern', warm: 'boho', dark: 'classic' })[V.style], mobile: MOB(), toast: V.toast, onRoom: markIn, onTour: markIn, onMode: markIn });
      box.hidden = false; el.classList.add('v3-inside'); el.classList.remove('v3-min'); V.dirty = true; V.in.startTour(); markIn();
      box.querySelectorAll('[data-ins]').forEach(b => b.onclick = () => { V.inStyle = b.dataset.ins; V.in.setStyle(b.dataset.ins); markIn(); });
      box.querySelectorAll('[data-inr]').forEach(b => b.onclick = () => { V.in.goRoom(b.dataset.inr); markIn(); }); };
    q('#v3InTour').onclick = () => { if (!V.in) return; V.in.tour ? V.in.stopTour() : V.in.startTour(); markIn(); };
    q('#v3InDoll').onclick = () => { if (!V.in) return; V.in.mode === 'doll' ? V.in.goRoom(V.in.room === 'hall' ? 'living' : V.in.room || 'living', true) : V.in.doll(true); markIn(); };
    q('#v3InShot').onclick = snap; q('#v3InOut').onclick = leave;
  }
  V.key = e => { if (e.key === 'Escape') close(); }; addEventListener('keydown', V.key); addEventListener('resize', size);
  V.raf = requestAnimationFrame(loop); initFx();
  return V;
}
export const debug = () => V;

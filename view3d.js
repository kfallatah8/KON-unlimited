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
const TEX = {
  sand: () => canvasTex(512, (g, s) => { noise(g, s, '#c9a878', 120, 9000, 3); const R = rng(11); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(150,118,78,${0.05 + R() * 0.06})`; g.lineWidth = 2 + R() * 5; g.beginPath(); const y = R() * s; g.moveTo(0, y); g.bezierCurveTo(s * 0.3, y + 20 * (R() - 0.5), s * 0.6, y + 30 * (R() - 0.5), s, y + 20 * (R() - 0.5)); g.stroke(); } }, [60, 60]),
  asphalt: () => canvasTex(256, (g, s) => noise(g, s, '#2c2f33', 160, 7000, 5), [10, 40]),
  paver: () => canvasTex(256, (g, s) => { noise(g, s, '#b9b2a6', 90, 3000, 9); g.strokeStyle = 'rgba(70,64,58,.55)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * s / 4); g.lineTo(s, i * s / 4); g.stroke(); for (let j = 0; j <= 4; j++) { const x = j * s / 4 + (i % 2 ? s / 8 : 0); g.beginPath(); g.moveTo(x, i * s / 4); g.lineTo(x, (i + 1) * s / 4); g.stroke(); } } }),
  stone: tint => canvasTex(512, (g, s) => { g.fillStyle = '#3a3228'; g.fillRect(0, 0, s, s); const R = rng(21); let y = 0; while (y < s) { const h = 22 + R() * 26; let x = -R() * 60; while (x < s) { const w = 60 + R() * 130, v = 0.78 + R() * 0.3; g.fillStyle = `rgb(${Math.round(tint[0] * v)},${Math.round(tint[1] * v)},${Math.round(tint[2] * v)})`; g.fillRect(x + 2, y + 2, w - 4, h - 4); x += w; } y += h; } noise2(g, s); }),
  wood: () => canvasTex(256, (g, s) => { const R = rng(31); for (let x = 0; x < s; x += 32) { const v = 0.8 + R() * 0.35; g.fillStyle = `rgb(${Math.round(122 * v)},${Math.round(82 * v)},${Math.round(50 * v)})`; g.fillRect(x, 0, 30, s); g.fillStyle = '#2a1c12'; g.fillRect(x + 30, 0, 2, s); for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(60,36,20,${0.1 + R() * 0.15})`; g.beginPath(); const xx = x + R() * 30; g.moveTo(xx, 0); g.lineTo(xx + (R() - 0.5) * 6, s); g.stroke(); } } }),
  plaster: () => canvasTex(256, (g, s) => noise(g, s, '#ffffff', 60, 5000, 13), [3, 3]),
  grass: () => canvasTex(256, (g, s) => { g.fillStyle = '#4f7d3a'; g.fillRect(0, 0, s, s); const R = rng(41); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${40 + R() * 70},${95 + R() * 80},${30 + R() * 40},.5)`; g.fillRect(R() * s, R() * s, 1.5, 3); } }, [6, 6]),
};
function noise2(g, s) { const R = rng(99); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${R() > 0.5 ? 255 : 0},${R() > 0.5 ? 255 : 0},${R() > 0.5 ? 255 : 0},.035)`; g.fillRect(R() * s, R() * s, 2, 2); } }

const STYLES = {
  white: { name: 'مودرن أبيض', wall: 0xf2efe8, accent: 0x2b2f33, stone: [176, 160, 136], fence: 0xe9e4da, frame: 0x1c1f22 },
  warm: { name: 'حجري دافئ', wall: 0xe6d6ba, accent: 0x7a5a3c, stone: [196, 166, 120], fence: 0xdcc9a6, frame: 0x3a2c20 },
  dark: { name: 'داكن فاخر', wall: 0x3b3e42, accent: 0xc9a86a, stone: [92, 88, 84], fence: 0x34373b, frame: 0x101214 },
};

/* ---------- scene pieces ---------- */
function mats(st) {
  const pl = TEX.plaster(), wood = TEX.wood();
  const stone = TEX.stone(st.stone);
  return {
    wall: new THREE.MeshStandardMaterial({ color: st.wall, roughness: 0.92, roughnessMap: pl }),
    accent: new THREE.MeshStandardMaterial({ color: st.accent, roughness: 0.6, metalness: st === STYLES.dark ? 0.55 : 0.1 }),
    stone: new THREE.MeshStandardMaterial({ map: stone, roughness: 0.95, bumpMap: stone, bumpScale: 0.6 }),
    wood: new THREE.MeshStandardMaterial({ map: wood, roughness: 0.7 }),
    frame: new THREE.MeshStandardMaterial({ color: st.frame, roughness: 0.45, metalness: 0.6 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x5c7887, roughness: 0.05, metalness: 0.9, envMapIntensity: 2.6, emissive: 0xffc27a, emissiveIntensity: 0 }),
    fence: new THREE.MeshStandardMaterial({ color: st.fence, roughness: 0.95, roughnessMap: pl }),
    roof: new THREE.MeshStandardMaterial({ color: 0x8f8a80, roughness: 1 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x2a2d30, roughness: 0.4, metalness: 0.8 }),
    lamp: new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffd9a0, emissiveIntensity: 0 }),
  };
}
function box(parent, w, h, d, x, y, z, mat, sh = true) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; parent.add(m); return m; }
function tiled(mat, u, v) { const m = mat.clone(); m.map = mat.map.clone(); m.map.repeat.set(u, v); if (mat.bumpMap) m.bumpMap = m.map; return m; }
// a window on a wall face. side: 'f' front(+z) 'b' back(-z) 'l' left(-x) 'r' right(+x). (a = position along the wall, y = sill height)
function win(g, M, side, a, y, w, h, off, D2, W2) {
  const t = 0.07, grp = new THREE.Group(); const gl = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), M.glass); gl.position.y = h / 2; grp.add(gl);
  [[w + t * 2, t, 0, h + t / 2], [w + t * 2, t, 0, -t / 2], [t, h, -w / 2 - t / 2, h / 2], [t, h, w / 2 + t / 2, h / 2]].forEach(f => { const b = new THREE.Mesh(new THREE.BoxGeometry(f[0], f[1], 0.12), M.frame); b.position.set(f[2], f[3], 0); b.castShadow = true; grp.add(b); });
  if (w > 2.4) { const n = Math.round(w / 1.4); for (let i = 1; i < n; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.045, h, 0.09), M.frame); b.position.set(-w / 2 + i * w / n, h / 2, 0); grp.add(b); } }
  if (side === 'f') grp.position.set(a, y, D2 + off); else if (side === 'b') { grp.position.set(a, y, -D2 - off); grp.rotation.y = Math.PI; } else if (side === 'l') { grp.position.set(-W2 - off, y, a); grp.rotation.y = -Math.PI / 2; } else { grp.position.set(W2 + off, y, a); grp.rotation.y = Math.PI / 2; }
  g.add(grp); return grp;
}
function parapet(g, M, w, d, x, y, z, hh = 0.9) { const t = 0.18; box(g, w, hh, t, x, y + hh / 2, z + d / 2 - t / 2, M.wall); box(g, w, hh, t, x, y + hh / 2, z - d / 2 + t / 2, M.wall); box(g, t, hh, d, x - w / 2 + t / 2, y + hh / 2, z, M.wall); box(g, t, hh, d, x + w / 2 - t / 2, y + hh / 2, z, M.wall); box(g, w - 0.4, 0.05, d - 0.4, x, y + 0.03, z, M.roof, false); }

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

function build(spec, styleKey, level) {
  const st = STYLES[styleKey], M = mats(st), L = layout(spec), root = new THREE.Group(), R = rng(Math.round(L.area * 7) + 3);
  const yaw = Math.atan2(L.f[0], -L.f[1]); // local +z → street direction
  const frame = new THREE.Group(); frame.rotation.y = yaw; root.add(frame); // plot frame: x along frontage, +z to the street, origin = plot box centre
  const pcz = w2t(L.pc[0], L.pc[1]); frame.position.copy(pcz);
  const toLocal = (e, n) => { const v = w2t(e, n).sub(pcz).applyAxisAngle(new THREE.Vector3(0, 1, 0), -yaw); return v; };
  // ground inside the plot: paving + a lawn
  const shape = new THREE.Shape(L.ring.map(p => new THREE.Vector2(p[0], p[1]))); const yardG = new THREE.ShapeGeometry(shape); yardG.rotateX(-Math.PI / 2);
  { const uv = yardG.attributes.uv, pos = yardG.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 2.4, pos.getZ(i) / 2.4); }
  const yard = new THREE.Mesh(yardG, new THREE.MeshStandardMaterial({ map: TEX.paver(), roughness: 0.9 })); yard.position.y = 0.04; yard.receiveShadow = true; root.add(yard);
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
  const n = spec.floors || 2, isCom = spec.kind === 'com' || n >= 3.5; const house = isCom ? tower(M, L.fw, L.fd, Math.max(3, Math.round(n))) : villa(M, L.fw, L.fd, level);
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
  const asp = new THREE.Mesh(new THREE.BoxGeometry(len, 0.04, sw), new THREE.MeshStandardMaterial({ map: TEX.asphalt(), roughness: 0.95 })); asp.material.map.repeat.set(len / 6, sw / 6); asp.position.set(0, 0.02, z0 + 2.4 + sw / 2); asp.receiveShadow = true; ctx.add(asp);
  const side2 = side1.clone(); side2.position.z = z0 + 2.4 + sw + 1.2; ctx.add(side2);
  const lm = new THREE.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 0.8 }); for (let x = -len / 2; x < len / 2; x += 9) { const d = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.01, 0.16), lm); d.position.set(x, 0.045, z0 + 2.4 + sw / 2); ctx.add(d); }
  const lights = []; [-L.pw / 2 - 6, L.pw / 2 + 6].forEach(x => { box(ctx, 0.14, 7, 0.14, x, 3.5, z0 + 2.0, M.metal); box(ctx, 0.12, 0.1, 1.8, x, 7, z0 + 2.8, M.metal); const b = box(ctx, 0.36, 0.1, 0.7, x, 6.92, z0 + 3.5, M.lamp, false); const pl = new THREE.PointLight(0xffd9a0, 0, 38, 1.6); pl.position.set(x, 6.7, z0 + 3.5); ctx.add(pl); lights.push(pl); });
  for (let x = -len / 2 + 6; x < len / 2; x += 12) { if (Math.abs(x) < L.pw / 2 + 9) continue; const p = palm(5.5 + R() * 2, R); p.position.set(x + R() * 2, 0, z0 + 2.4 + sw + 1.2); ctx.add(p); }
  const nm = [0xe9e2d4, 0xd9cdb8, 0xcfc6b8, 0xe4dccb].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 })), ng = new THREE.MeshStandardMaterial({ color: 0x6d8794, roughness: 0.08, metalness: 0.9, envMapIntensity: 2.2 });
  const neighbour = (x, z, w, d, flip) => { const g = new THREE.Group(), m = nm[Math.floor(R() * nm.length)], h = 7.2 + R() * 1.2; box(g, w * 0.72, h, d * 0.62, 0, h / 2, 0, m); box(g, w * 0.4, 3, d * 0.3, w * 0.1, h + 1.5, -d * 0.1, m); for (let i = 0; i < 3; i++) { box(g, 1.1, 1.6, 0.06, -w * 0.22 + i * w * 0.22, 5.2, d * 0.31 + 0.02, ng, false); box(g, 1.1, 1.9, 0.06, -w * 0.22 + i * w * 0.22, 1.5, d * 0.31 + 0.02, ng, false); }
    box(g, w, 3, 0.2, 0, 1.5, d / 2, m); box(g, w, 3, 0.2, 0, 1.5, -d / 2, m); box(g, 0.2, 3, d, -w / 2, 1.5, 0, m); box(g, 0.2, 3, d, w / 2, 1.5, 0, m); g.position.set(x, 0, z); if (flip) g.rotation.y = Math.PI; ctx.add(g); };
  const str = spec.streets || []; const isStreet = dir => str.some(a => { const v = [Math.sin(a * rad), Math.cos(a * rad)], w = new THREE.Vector3(v[0], 0, -v[1]).applyAxisAngle(new THREE.Vector3(0, 1, 0), -yaw); return w.x * dir[0] + w.z * dir[1] > 0.7; });
  if (!isStreet([-1, 0])) for (let i = 1; i <= 2; i++) neighbour(-i * (L.pw + 0.3), 0, L.pw, L.pd);
  if (!isStreet([1, 0])) for (let i = 1; i <= 2; i++) neighbour(i * (L.pw + 0.3), 0, L.pw, L.pd);
  if (!isStreet([0, -1])) for (let i = -2; i <= 2; i++) neighbour(i * (L.pw + 0.3), -(L.pd + 0.3), L.pw, L.pd, true);
  for (let i = -4; i <= 4; i++) if (Math.abs(i) >= 3) neighbour(i * (L.pw + 0.3), z0 + 4.8 + sw + L.pd / 2, L.pw, L.pd, true);
  { const park = new THREE.Mesh(new THREE.BoxGeometry((L.pw + 0.3) * 5 - 2, 0.1, L.pd), new THREE.MeshStandardMaterial({ map: TEX.grass(), roughness: 1 })); park.material.map.repeat.set(30, 10); park.position.set(0, 0.05, z0 + 4.8 + sw + L.pd / 2); park.receiveShadow = true; ctx.add(park); for (let i = 0; i < 9; i++) { const t = i % 3 ? tree(R) : palm(5 + R() * 2, R); t.position.set((R() - 0.5) * L.pw * 4.4, 0, z0 + 8 + sw + R() * (L.pd - 6)); t.scale.setScalar(1.2 + R() * 0.5); ctx.add(t); } }
  // dimension labels on every plot edge
  const dims = new THREE.Group(); root.add(dims); L.ring.forEach((p, i) => { const q = L.ring[(i + 1) % L.ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 2) return; const s = label(l.toFixed(1) + ' م'); const v = w2t((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 4.4); s.position.copy(v); dims.add(s); });
  return { root, M, L, house, walls, green, dims, lights, yaw, pcz, top: house.userData.top || 8 };
}

/* ---------- sun ---------- */
function sunPos(day, hour, lat, lng) { const n = Math.floor((day - Date.UTC(day.getUTCFullYear(), 0, 0)) / 864e5), g = 2 * Math.PI / 365 * (n - 1 + (hour - 3 - 12) / 24); const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g)); const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g); const tst = (hour - 3) * 60 + eq + 4 * lng, ha = (tst / 4 - 180) * rad, la = lat * rad; const cz = Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha), alt = 90 - Math.acos(Math.max(-1, Math.min(1, cz))) / rad; let az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(la) - Math.tan(dec) * Math.cos(la)) / rad + 180; return { az: (az + 360) % 360, alt }; }
function applySun(full) {
  const d = new Date(), day = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), p = sunPos(day, V.hour, V.spec.lat || 21.9, V.spec.lng || 39.2), night = p.alt < -1;
  const alt = Math.max(p.alt, 2), dir = new THREE.Vector3(Math.sin(p.az * rad) * Math.cos(alt * rad), Math.sin(alt * rad), -Math.cos(p.az * rad) * Math.cos(alt * rad));
  V.sun.position.copy(dir).multiplyScalar(140); V.sun.target.position.set(0, 0, 0);
  const k = Math.max(0, Math.min(1, p.alt / 30)); V.sun.color.setRGB(1, 0.72 + 0.26 * k, 0.5 + 0.46 * k);
  V.sun.intensity = night ? 0.3 : 2.6 + 3.6 * Math.sin(alt * rad); if (night) { V.sun.color.set(0x8fa8e0); V.sun.position.set(-60, 90, 40); }
  V.hemi.intensity = night ? 0.16 : 0.18 + 0.22 * k;
  const u = V.sky.material.uniforms; u.sunPosition.value.copy(night ? new THREE.Vector3(0, -1, 0) : dir); u.turbidity.value = 6 - 3 * k; u.rayleigh.value = night ? 0.2 : 3.2 - 1.3 * k;
  V.renderer.toneMappingExposure = night ? 0.55 : 0.5 + 0.14 * k;
  const glow = night ? 1.6 : p.alt < 8 ? 0.9 * (1 - p.alt / 8) : 0; V.b.M.glass.emissiveIntensity = glow; V.b.M.lamp.emissiveIntensity = night ? 3 : glow * 2; V.b.lights.forEach(l => l.intensity = night ? 260 : glow * 120);
  V.scene.fog.color.set(night ? 0x0a1220 : new THREE.Color().setRGB(0.78 + 0.1 * k, 0.74 + 0.12 * k, 0.68 + 0.2 * k).getHex());
  if (full) { V.skyScene.add(V.sky); const rt = V.pmrem.fromScene(V.skyScene, 0.02, 0.1, 6000); V.scene.add(V.sky); if (V.envRT) V.envRT.dispose(); V.envRT = rt; V.scene.environment = rt.texture; V.scene.environmentIntensity = night ? 0.12 : 0.42; }
  const hh = Math.floor(V.hour), mm = Math.round((V.hour - hh) * 60), el = V.el.querySelector('#v3Clock'); if (el) el.textContent = `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'ص' : 'م'}`;
  V.dirty = true;
}

/* ---------- camera ---------- */
function shot(name) {
  const L = V.b.L, r = Math.max(L.pw, L.pd), up = new THREE.Vector3(0, 1, 0), f = new THREE.Vector3(0, 0, 1).applyAxisAngle(up, V.b.yaw), s = new THREE.Vector3(1, 0, 0).applyAxisAngle(up, V.b.yaw), c = V.b.pcz.clone(), port = V.el.clientHeight > V.el.clientWidth, far = port ? 1.55 : 1;
  const P = { front: [c.clone().addScaledVector(f, r * 1.25 * far + 8).addScaledVector(s, -r * 0.35).setY(3.2 + r * 0.06), c.clone().setY(V.b.top * 0.42)],
    hero: [c.clone().addScaledVector(f, r * 1.0 * far + 9).addScaledVector(s, r * 0.5 * far).setY(r * 0.72 + 7), c.clone().setY(V.b.top * 0.35)],
    top: [c.clone().addScaledVector(f, 0.01).setY(r * 2.1 * far + 14), c.clone()],
    yard: [c.clone().addScaledVector(f, L.pd / 2 + 3.4 + (V.spec.streetW || 15) * far + (port ? 6 : 0)).addScaledVector(s, L.pw * 0.22).setY(1.7), c.clone().setY(V.b.top * 0.5)],
    back: [c.clone().addScaledVector(f, -r * 1.2 * far - 8).addScaledVector(s, -r * 0.7).setY(r * 0.55 + 6), c.clone().setY(V.b.top * 0.4)] };
  return P[name] || P.hero;
}
function flyTo(name, ms = 1400) { const [p, t] = shot(name); V.tw = { p0: V.camera.position.clone(), t0: V.controls.target.clone(), p1: p, t1: t, s: performance.now(), ms }; V.view = name; V.el.querySelectorAll('[data-v3v]').forEach(b => b.classList.toggle('on', b.dataset.v3v === name)); stopTour(); }
function stopTour() { if (V && V.controls.autoRotate) { V.controls.autoRotate = false; const b = V.el.querySelector('#v3Tour'); b && b.classList.remove('on'); } }

/* ---------- lifecycle ---------- */
function rebuild(animate) {
  if (V.b) { V.scene.remove(V.b.root); V.b.root.traverse(o => { if (o.geometry && o.geometry !== palm.fg) o.geometry.dispose(); }); Object.values(V.b.M).forEach(m => { ['map', 'bumpMap', 'roughnessMap'].forEach(k => m[k] && m[k].dispose()); m.dispose(); }); }
  V.b = build(V.spec, V.style, V.level); V.scene.add(V.b.root); V.b.dims.visible = V.showDims;
  if (animate) { V.grow = performance.now(); [V.b.walls, V.b.house, V.b.green].forEach(g => g.scale.y = 0.001); }
  applySun(false); V.dirty = true;
}
function loop(t) {
  if (!V) return; V.raf = requestAnimationFrame(loop);
  if (V.grow) { const e = (t - V.grow) / 1000; const sy = (d, len) => Math.max(0.001, ease(Math.max(0, Math.min(1, (e - d) / len)))); V.b.walls.scale.y = sy(0.5, 0.8); V.b.house.scale.y = sy(1.0, 1.2); V.b.green.scale.y = sy(1.9, 0.7); V.dirty = true; if (e > 2.8) V.grow = 0; }
  if (V.tw) { const k = Math.min(1, (t - V.tw.s) / V.tw.ms), e = ease(k); V.camera.position.lerpVectors(V.tw.p0, V.tw.p1, e); V.controls.target.lerpVectors(V.tw.t0, V.tw.t1, e); if (k >= 1) V.tw = null; V.dirty = true; }
  if (V.play) { V.hour += 0.03; if (V.hour > 19.6) V.hour = 5.2; const r = V.el.querySelector('#v3Time'); r && (r.value = V.hour); applySun(Math.round(V.hour * 100) % 24 === 0); }
  if (V.in) V.in.update(t);
  if (V.controls.enabled && (V.controls.update() || V.controls.autoRotate)) V.dirty = true;
  if (V.dirty) { V.dirty = false; V.renderer.render(V.in ? V.in.scene : V.scene, V.camera); }
}
function size() { if (!V) return; const w = V.el.clientWidth, h = V.el.clientHeight; V.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, MOB() ? 2 : 2)); V.renderer.setSize(w, h, false); V.camera.aspect = w / h; V.camera.fov = w < h ? 58 : 42; V.camera.updateProjectionMatrix(); if (V.in) V.in.setFov(); V.dirty = true; }
async function snap() {
  const btn = V.el.querySelector('#v3Shot'); btn.disabled = true; btn.textContent = 'نجهّز الصورة…'; await new Promise(r => setTimeout(r, 60));
  const r = V.renderer, old = r.getPixelRatio(), w0 = V.el.clientWidth, h0 = V.el.clientHeight, port = h0 > w0; let done = null, res = '';
  for (const [w, h] of port ? [[2160, 3840], [1440, 2560], [1080, 1920]] : [[3840, 2160], [2560, 1440], [1920, 1080]]) {
    try { const max = r.capabilities.maxTextureSize; if (Math.max(w, h) > max) continue; r.setPixelRatio(1); r.setSize(w, h, false); V.camera.aspect = w / h; V.camera.updateProjectionMatrix(); const d = V.b.dims.visible; V.b.dims.visible = false; r.render(V.in ? V.in.scene : V.scene, V.camera); V.b.dims.visible = d;
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(r.domElement, 0, 0); if (r.getContext().isContextLost()) continue;
      const px = g.getImageData(w >> 1, h >> 1, 1, 1).data; if (px[3] === 0) continue;
      const u = h / 2160 * (port ? 0.6 : 1); g.fillStyle = 'rgba(4,22,24,.62)'; g.fillRect(0, h - 150 * u, w, 150 * u); g.fillStyle = '#fff'; g.textAlign = 'right'; g.direction = 'rtl'; g.font = `700 ${58 * u}px "Readex Pro","IBM Plex Sans Arabic",system-ui,sans-serif`; g.fillText(V.spec.title, w - 60 * u, h - 82 * u); g.font = `400 ${36 * u}px "IBM Plex Sans Arabic",system-ui,sans-serif`; g.fillStyle = '#bfeee6'; g.fillText(V.in ? 'تصميم داخلي ' + V.inName() : (V.spec.sub || ''), w - 60 * u, h - 34 * u); g.textAlign = 'left'; g.fillStyle = '#D6C08F'; g.font = `600 ${40 * u}px "Readex Pro",system-ui,sans-serif`; g.fillText('أطلس كُن', 60 * u, h - 82 * u); g.font = `400 ${26 * u}px system-ui,sans-serif`; g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText('تصوّر استرشادي', 60 * u, h - 38 * u);
      done = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.93)); res = `${w}×${h}`; if (done) break; } catch (e) { /* try the next size */ }
  }
  r.setPixelRatio(old); size(); V.renderer.render(V.in ? V.in.scene : V.scene, V.camera);
  btn.disabled = false; btn.textContent = 'صورة 4K';
  if (!done) { V.toast('تعذر تجهيز الصورة على هذا الجهاز'); return; }
  const file = new File([done], `atlas-${(V.spec.file || 'plot')}.jpg`, { type: 'image/jpeg' });
  if (MOB() && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: V.spec.title }); return; } catch (e) { /* fall back to download */ } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(done); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); V.toast(`نزّلنا الصورة بدقة ${res}`);
  V.lastShot = res;
}
export function close() { if (!V) return; if (V.in) { V.in.dispose(); V.in = null; } cancelAnimationFrame(V.raf); removeEventListener('resize', size); removeEventListener('keydown', V.key); V.controls.dispose(); V.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { ['map', 'bumpMap', 'roughnessMap'].forEach(k => m[k] && m[k].dispose()); m.dispose(); }); }); palm.fg = palm.tm = palm.fm = tree.lm = null; if (V.envRT) V.envRT.dispose(); V.pmrem.dispose(); V.renderer.dispose(); V.renderer.forceContextLoss(); V.el.hidden = true; V.el.innerHTML = ''; document.body.classList.remove('v3d-on'); V = null; }

export function open(spec, api = {}) {
  if (V) close();
  const el = document.getElementById('v3d'); el.hidden = false; document.body.classList.add('v3d-on');
  const isCom = spec.kind === 'com' || (spec.floors || 2) >= 3.5;
  el.innerHTML = `<canvas id="v3Canvas"></canvas>
    <div class="v3-top"><div class="v3-ttl glass"><b>${esc(spec.title)}</b><span>${esc(spec.sub)}</span></div><button class="v3-x glass" id="v3X" aria-label="إغلاق">✕</button></div>
    <div class="v3-views glass">${[['hero', 'المنظور'], ['front', 'الواجهة'], ['yard', 'من الشارع'], ['top', 'علوي'], ['back', 'الخلف']].map(v => `<button data-v3v="${v[0]}">${v[1]}</button>`).join('')}<button id="v3Tour">جولة</button>${isCom ? '' : '<button id="v3In" class="v3-inbtn">من الداخل</button>'}</div>
    <div class="v3-in glass" hidden><div class="v3-row"><span class="v3-l">الديكور</span><div class="chips" id="v3InStyles"></div></div><div class="v3-row"><span class="v3-l">الغرف</span><div class="chips" id="v3InRooms"></div></div>
      <div class="v3-row v3-act"><button class="btn p s" id="v3InTour">▶ جولة داخلية</button><button class="chip" id="v3InDoll">مقطع علوي</button><button class="chip" id="v3InShot">صورة 4K</button><button class="chip" id="v3InOut">الخارج</button></div>
      <p class="v3-note">اسحب للنظر حولك، واضغط على الأرضية للمشي. توزيع وأثاث استرشادي يوضح الإمكانية، وليس تصميماً معتمداً.</p></div><div class="v3-fade"></div>
    <div class="v3-bar glass">
      <div class="v3-row"><span class="v3-l">الوقت</span><b id="v3Clock"></b><input type="range" id="v3Time" min="5" max="20.5" step="0.1" aria-label="الوقت"><button class="chip" id="v3Play">يوم كامل</button></div>
      <div class="v3-row"><span class="v3-l">الطراز</span><div class="chips">${Object.entries(STYLES).map(([k, s]) => `<button class="chip" data-v3s="${k}">${s.name}</button>`).join('')}</div></div>
      ${isCom ? '' : `<div class="v3-row"><span class="v3-l">البناء</span><div class="chips">${[[1, 'دور واحد'], [2, 'دورين'], [3, 'دورين وملحق']].map(v => `<button class="chip" data-v3l="${v[0]}">${v[1]}</button>`).join('')}</div></div>`}
      <div class="v3-row v3-act"><button class="chip" id="v3Dims">الأبعاد</button><button class="btn p s" id="v3Shot">صورة 4K</button></div>
      <p class="v3-note">تصوّر استرشادي مبني على أبعاد الأرض والارتدادات ونسبة البناء. ليس تصميماً معمارياً معتمداً.</p>
    </div><button class="v3-tg glass" id="v3Tg" aria-label="إظهار أو إخفاء التحكم">⚙</button>`;
  const canvas = el.querySelector('#v3Canvas'), mob = MOB(); el.classList.toggle('v3-min', innerWidth < 1000);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd9cfc0, 160, 620);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.3, 3000);
  const sky = new Sky(); sky.scale.setScalar(2400); sky.material.uniforms.mieCoefficient.value = 0.004; sky.material.uniforms.mieDirectionalG.value = 0.82; scene.add(sky);
  const hemi = new THREE.HemisphereLight(0xcfe3ff, 0xb39a78, 0.7); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.setScalar(mob ? 2048 : 4096); const sc = sun.shadow.camera; sc.left = sc.bottom = -75; sc.right = sc.top = 75; sc.near = 10; sc.far = 320; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.05; scene.add(sun); scene.add(sun.target);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(900, 48), new THREE.MeshStandardMaterial({ map: TEX.sand(), roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.material.map.repeat.set(140, 140); scene.add(ground);
  const controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = 0.07; controls.maxPolarAngle = Math.PI / 2 - 0.03; controls.minDistance = 4; controls.maxDistance = 260; controls.autoRotateSpeed = 0.9; controls.zoomSpeed = 0.9; controls.addEventListener('start', () => { V.tw = null; });
  const d = new Date(); let hour = Math.round(((d.getUTCHours() + 3) % 24 + d.getUTCMinutes() / 60) * 10) / 10; if (hour < 6.5 || hour > 17.6) hour = 16.4; // open in flattering afternoon light when it is dark outside
  V = { el, spec, renderer, scene, camera, sky, skyScene: (() => { const s = new THREE.Scene(), f = new THREE.Mesh(new THREE.CircleGeometry(2300, 24), new THREE.MeshBasicMaterial({ color: 0xb89a70 })); f.rotation.x = -Math.PI / 2; f.position.y = -2; s.add(f); return s; })(), hemi, sun, controls, pmrem: new THREE.PMREMGenerator(renderer), hour, style: spec.style || 'white', level: Math.min(3, Math.max(1, Math.round(spec.level || ((spec.floors || 2) > 2.2 ? 3 : 2)))), showDims: false, dirty: true, toast: api.toast || (() => {}), b: null };
  size(); rebuild(true); applySun(true);
  const [p0, t0] = shot('top'); camera.position.copy(p0); controls.target.copy(t0); flyTo('hero', 3000);
  const mark = () => { el.querySelectorAll('[data-v3s]').forEach(b => b.classList.toggle('on', b.dataset.v3s === V.style)); el.querySelectorAll('[data-v3l]').forEach(b => b.classList.toggle('on', +b.dataset.v3l === V.level)); el.querySelector('#v3Dims').classList.toggle('on', V.showDims); el.querySelector('#v3Play').classList.toggle('on', !!V.play); };
  el.querySelector('#v3Time').value = V.hour; mark();
  el.querySelector('#v3X').onclick = close;
  el.querySelectorAll('[data-v3v]').forEach(b => b.onclick = () => flyTo(b.dataset.v3v));
  el.querySelector('#v3Tour').onclick = e => { const on = !controls.autoRotate; if (on) flyTo('hero', 900); setTimeout(() => { controls.autoRotate = on; e.target.classList.toggle('on', on); }, on ? 950 : 0); };
  let envT = 0; el.querySelector('#v3Time').oninput = e => { V.hour = +e.target.value; V.play = false; mark(); const now = performance.now(); applySun(now - envT > 160); if (now - envT > 160) envT = now; }; el.querySelector('#v3Time').onchange = () => applySun(true);
  el.querySelector('#v3Play').onclick = () => { V.play = !V.play; if (!V.play) applySun(true); mark(); };
  el.querySelectorAll('[data-v3s]').forEach(b => b.onclick = () => { V.style = b.dataset.v3s; rebuild(false); mark(); });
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
  V.raf = requestAnimationFrame(loop);
  return V;
}
export const debug = () => V;

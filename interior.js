/* أطلس كُن — المعاينة من الداخل: توزيع داخلي استرشادي للفيلا (مجلس، طعام، مطبخ، صالة، غرفة نوم، حمام) مؤثث بالكامل
   بثلاثة طرز (بوهيمي، كلاسيكي، مودرن) مع جولة داخلية متصلة ومشي حر ومقطع علوي. كل شيء يُبنى إجرائياً على الجهاز. */
import * as THREE from 'three';

const H = 3.2, T = 0.18, EYE = 1.55, PI = Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const hex = c => '#' + c.toString(16).padStart(6, '0');
function ctex(w, h, draw, rx = 1, ry = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }

export const ISTYLES = {
  boho: { name: 'بوهيمي', wall: 0xf4eadb, accent: 0xc27a52, floor: 'oak', fab: [0xe3d3b8, 0xb5623a, 0xc9992f, 0x6d7d4c], wood: 0xb48552, dark: 0x7a5533, metal: 0xa9813f, curtain: 0xf3e8d4, counter: 0xd9c3a0, cab: 0x7f8f6a, plants: 1 },
  classic: { name: 'كلاسيكي', wall: 0xefe5d2, accent: 0x263a52, floor: 'marble', fab: [0xe9dec9, 0x1f3550, 0x74202e, 0xb8944c], wood: 0x4a2e1e, dark: 0x2e1c12, metal: 0xc9a558, curtain: 0x6b2733, counter: 0xf2efe9, cab: 0xf0e9dc, plants: 0.5 },
  modern: { name: 'مودرن', wall: 0xf3f2ef, accent: 0x474e53, floor: 'ash', fab: [0xc4c6c7, 0x3a4044, 0x1d7f78, 0xece8e1], wood: 0xcbb898, dark: 0x202326, metal: 0x191b1d, curtain: 0xe9e8e4, counter: 0xf5f5f3, cab: 0x2c3135, plants: 0.7 },
};
export const ROOMS = [['majlis', 'المجلس'], ['dining', 'الطعام'], ['kitchen', 'المطبخ'], ['living', 'الصالة'], ['bed', 'غرفة النوم'], ['bath', 'الحمام']];

/* ---------- textures ---------- */
function planks(base, vary, n, seed) {
  return ctex(1024, 1024, (g, w, h) => { const R = rng(seed), ph = h / n; for (let r = 0; r < n; r++) { let x = -R() * 300; while (x < w) { const len = 260 + R() * 320, v = (R() - 0.5) * vary; g.fillStyle = `rgb(${base[0] + v | 0},${base[1] + v | 0},${base[2] + v * 0.8 | 0})`; g.fillRect(x, r * ph, len, ph); g.strokeStyle = 'rgba(0,0,0,.05)'; for (let k = 0; k < 7; k++) { const y = r * ph + R() * ph; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + len * 0.3, y + (R() - 0.5) * 6, x + len * 0.7, y + (R() - 0.5) * 6, x + len, y); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + len - 1.5, r * ph, 1.5, ph); x += len; } g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, r * ph, w, 1.5); } });
}
function marble(seed, tiles = 2, tone = [244, 241, 235]) {
  return ctex(1024, 1024, (g, w, h) => { const R = rng(seed); g.fillStyle = `rgb(${tone})`; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(${120 + R() * 40 | 0},${118 + R() * 30 | 0},${112 + R() * 30 | 0},${0.05 + R() * 0.16})`; g.lineWidth = 0.6 + R() * 3; let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (R() - 0.3) * 260; y += (R() - 0.5) * 200; g.lineTo(x, y); } g.stroke(); } if (tiles) { g.strokeStyle = 'rgba(90,84,74,.35)'; g.lineWidth = 2; for (let i = 0; i <= tiles; i++) { g.beginPath(); g.moveTo(i * w / tiles, 0); g.lineTo(i * w / tiles, h); g.moveTo(0, i * h / tiles); g.lineTo(w, i * h / tiles); g.stroke(); } } });
}
function weave(color, seed) { const c = new THREE.Color(color); return ctex(256, 256, (g, w, h) => { const R = rng(seed); g.fillStyle = '#' + c.getHexString(); g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(${R() > 0.5 ? 255 : 0},${R() > 0.5 ? 255 : 0},${R() > 0.5 ? 255 : 0},.05)`; g.fillRect(R() * w, R() * h, 1 + R() * 3, 1); g.fillRect(R() * w, R() * h, 1, 1 + R() * 3); } }, 3, 3); }
function rattan() { return ctex(256, 256, (g, w, h) => { g.fillStyle = '#c9a36a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,60,25,.55)'; g.lineWidth = 3; for (let i = -h; i < w + h; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.moveTo(i + h, 0); g.lineTo(i, h); g.stroke(); } }, 4, 4); }
function rugTex(k, P, seed) {
  return ctex(1024, 640, (g, w, h) => { const R = rng(seed), c = P.map(hex);
    if (k === 'boho') { g.fillStyle = '#efe2cb'; g.fillRect(0, 0, w, h); const bands = 9; for (let i = 0; i < bands; i++) { const y = i * h / bands, bh = h / bands; g.fillStyle = [c[1], '#efe2cb', c[2], '#efe2cb', c[3], '#2f4a52'][i % 6]; g.globalAlpha = 0.9; g.fillRect(0, y + bh * 0.2, w, bh * 0.6); g.globalAlpha = 1; g.fillStyle = '#3a2a1e'; for (let x = 0; x < w; x += 46) { g.beginPath(); g.moveTo(x, y + bh / 2); g.lineTo(x + 23, y + bh * 0.25); g.lineTo(x + 46, y + bh / 2); g.lineTo(x + 23, y + bh * 0.75); g.closePath(); if (i % 2) g.fill(); else { g.strokeStyle = '#3a2a1e'; g.lineWidth = 3; g.stroke(); } } } g.fillStyle = '#efe2cb'; for (let x = 0; x < w; x += 10) { g.fillRect(x, 0, 4, 14); g.fillRect(x, h - 14, 4, 14); } }
    else if (k === 'classic') { g.fillStyle = c[1]; g.fillRect(0, 0, w, h); g.strokeStyle = c[3]; g.lineWidth = 10; g.strokeRect(26, 26, w - 52, h - 52); g.lineWidth = 3; g.strokeRect(54, 54, w - 108, h - 108); g.fillStyle = c[2]; g.fillRect(70, 70, w - 140, h - 140); g.strokeStyle = c[3]; g.fillStyle = c[1]; g.beginPath(); g.ellipse(w / 2, h / 2, 210, 130, 0, 0, 6.3); g.fill(); g.lineWidth = 5; g.stroke(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; g.beginPath(); g.ellipse(w / 2 + Math.cos(a) * 150, h / 2 + Math.sin(a) * 90, 26, 12, a, 0, 6.3); g.stroke(); } g.fillStyle = c[3]; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(90 + R() * (w - 180), 90 + R() * (h - 180), 3 + R() * 3, 0, 6.3); g.fill(); } }
    else { g.fillStyle = '#d9d8d4'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(40,44,48,.5)'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { g.beginPath(); const y = 40 + i * (h - 80) / 11; g.moveTo(40 + R() * 200, y); g.lineTo(w - 40 - R() * 200, y + (R() - 0.5) * 30); g.stroke(); } g.fillStyle = hex(P[2]); g.globalAlpha = 0.5; g.fillRect(w * 0.62, 0, w * 0.1, h); g.globalAlpha = 1; }
    const im = g.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const n = (R() - 0.5) * 22; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(im, 0, 0); });
}
function artTex(k, P, seed) {
  return ctex(512, 640, (g, w, h) => { const R = rng(seed), c = P.map(hex); g.fillStyle = k === 'modern' ? '#f1efe9' : '#efe6d4'; g.fillRect(0, 0, w, h);
    if (k === 'boho') { for (let i = 0; i < 4; i++) { g.fillStyle = [c[1], c[2], c[3], '#2f4a52'][i]; g.beginPath(); g.arc(w / 2, h * 0.72, 210 - i * 46, PI, 0); g.fill(); } g.fillStyle = c[2]; g.beginPath(); g.arc(w * 0.68, h * 0.22, 54, 0, 6.3); g.fill(); }
    else if (k === 'classic') { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fb3c4'); gr.addColorStop(0.55, '#d8cfb6'); gr.addColorStop(1, '#5d6a4a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(60,72,50,.8)'; g.beginPath(); g.moveTo(0, h * 0.62); for (let x = 0; x <= w; x += 40) g.lineTo(x, h * (0.5 + R() * 0.14)); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.fillStyle = 'rgba(245,235,200,.7)'; g.beginPath(); g.arc(w * 0.7, h * 0.26, 40, 0, 6.3); g.fill(); }
    else { g.fillStyle = c[1]; g.fillRect(w * 0.12, h * 0.12, w * 0.5, h * 0.5); g.fillStyle = c[2]; g.beginPath(); g.arc(w * 0.62, h * 0.62, 130, 0, 6.3); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.1, h * 0.86); g.lineTo(w * 0.9, h * 0.8); g.stroke(); } }, 1, 1);
}

/* ---------- primitives ---------- */
const std = (color, rough = 0.8, metal = 0, map) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, map: map || null });
function B(g, w, h, d, x, y, z, m, sh = true) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; g.add(o); return o; }
function RB(g, w, h, d, x, y, z, m, r = 0.05) { // soft-edged block, centred
  r = Math.min(r, w / 2 - 0.004, d / 2 - 0.004, h / 2 - 0.004); const a = w / 2 - r, b = d / 2 - r, s = new THREE.Shape(); s.moveTo(-a, -b - r); s.lineTo(a, -b - r); s.quadraticCurveTo(a + r, -b - r, a + r, -b); s.lineTo(a + r, b); s.quadraticCurveTo(a + r, b + r, a, b + r); s.lineTo(-a, b + r); s.quadraticCurveTo(-a - r, b + r, -a - r, b); s.lineTo(-a - r, -b); s.quadraticCurveTo(-a - r, -b - r, -a, -b - r);
  const geo = new THREE.ExtrudeGeometry(s, { depth: h - 2 * r, bevelEnabled: true, bevelSize: r * 0.9, bevelThickness: r, bevelSegments: 3, curveSegments: 5, bevelOffset: -r * 0.9 }); geo.rotateX(-PI / 2); geo.translate(0, -h / 2 + r, 0);
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o;
}
function C(g, r1, r2, h, x, y, z, m, seg = 20, sh = true) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; g.add(o); return o; }
function S(g, r, x, y, z, m, sx = 1, sy = 1, sz = 1) { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; g.add(o); return o; }
const G = () => new THREE.Group();

/* ---------- build ---------- */
function build(styleKey, fw, fd, seed) {
  const st = ISTYLES[styleKey], R = rng(seed), root = G(), ceil = G(), blockers = [], mats = [];
  const keep = m => (mats.push(m), m);
  const W = clamp(fw, 12.5, 17), D = clamp(fd, 10.5, 15);
  const x0 = -W / 2, x1 = W / 2, zF = D / 2, zB = -D / 2, zM = zF - 0.42 * D, xa = x0 + 0.42 * W, xb = xa + 0.16 * W, xc = x0 + 0.64 * W, kx = x0 + 0.38 * (xc - x0), zb2 = zB + Math.max(2.0, 0.3 * (zM - zB));
  const hx = (xa + xb) / 2, mz = (zM + zF) / 2, mx = (xb + x1) / 2, dx = x0 + (xa - x0) * 0.42, ox = xa - 1.1, zc = (zB + zM) / 2 - 0.3, bdz = zM - 0.65, bz = (zb2 + bdz - 0.6) / 2, btx = x1 - 0.75;
  /* materials */
  const M = {
    wall: keep(std(st.wall, 0.94)), accent: keep(std(st.accent, 0.9)), base: keep(std(styleKey === 'modern' ? 0xfafafa : styleKey === 'classic' ? 0xfbf6ea : 0xe9dcc6, 0.6)), ceil: keep(new THREE.MeshStandardMaterial({ color: 0xfbfaf7, roughness: 1, emissive: 0xfff8ee, emissiveIntensity: 0.16 })),
    wood: keep(std(st.wood, 0.55)), dark: keep(std(st.dark, 0.5, styleKey === 'modern' ? 0.3 : 0)), metal: keep(std(st.metal, 0.32, 0.9)), white: keep(std(0xf6f4ef, 0.35)), black: keep(std(0x121416, 0.35, 0.4)),
    glass: keep(new THREE.MeshPhysicalMaterial({ color: 0xcfe6f0, roughness: 0.02, metalness: 0, transparent: true, opacity: 0.14, envMapIntensity: 1.6 })),
    mirror: keep(std(0xdfe6e8, 0.04, 1)), steel: keep(std(0xb9bec2, 0.3, 0.9)), leaf: keep(std(0x3f6e3c, 0.8)), leaf2: keep(std(0x5a8a46, 0.8)), pot: keep(std(styleKey === 'boho' ? 0xb9683f : styleKey === 'classic' ? 0xf1ece0 : 0x25282b, 0.7)),
    glow: keep(new THREE.MeshStandardMaterial({ color: 0xfff3dc, emissive: 0xffdca8, emissiveIntensity: 2.4 })), shade: keep(new THREE.MeshStandardMaterial({ color: 0xf7ecd6, emissive: 0xffd9a0, emissiveIntensity: 0.9, roughness: 0.9, side: THREE.DoubleSide })),
    rattan: keep(std(0xffffff, 0.8, 0, rattan())), counter: keep(std(0xffffff, 0.25, 0, st.counter === 0xd9c3a0 ? planks([200, 170, 128], 16, 6, 5) : marble(31, 0))), cab: keep(std(st.cab, 0.5)),
    tile: keep(std(0xffffff, 0.3, 0, marble(77, 4, styleKey === 'modern' ? [226, 228, 228] : [240, 236, 228]))), screen: keep(std(0x05070a, 0.08, 0.6)), curtain: keep(std(st.curtain, 0.95)), sheer: keep(new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, roughness: 1, side: THREE.DoubleSide })),
  };
  const F = st.fab.map((c, i) => keep(std(0xffffff, 0.96, 0, weave(c, 11 + i))));
  const fph = st.floor === 'marble' || !PHO ? null : PHO(st.floor === 'oak' ? 'oak' : 'ash'), floorMap = fph || (st.floor === 'marble' ? marble(9, 2) : st.floor === 'oak' ? planks([196, 158, 112], 26, 10, 3) : planks([214, 200, 178], 14, 7, 4));
  const floorM = keep(std(st.floor === 'marble' ? 0xefe7d8 : 0xffffff, st.floor === 'marble' ? 0.3 : 0.5, 0, floorMap)); floorMap.repeat.set(W / (st.floor === 'marble' ? 1.6 : fph ? 2 : 2.6), D / (st.floor === 'marble' ? 1.6 : fph ? 2 : 2.6));
  /* shell */
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorM); fl.rotation.x = -PI / 2; fl.receiveShadow = true; fl.name = 'floor'; root.add(fl);
  const bfl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - xc - T, zb2 - zB - T), M.tile); M.tile.map.repeat.set(3, 1.6); bfl.rotation.x = -PI / 2; bfl.position.set((xc + x1) / 2, 0.006, (zB + zb2) / 2); bfl.receiveShadow = true; root.add(bfl);
  B(ceil, W + T, 0.2, D + T, 0, H + 0.1, 0, M.ceil); root.add(ceil);
  const out = G(); root.add(out); { const gm = keep(std(0xcbb894, 1)), lawn = keep(std(0x6f9554, 1)), fence = keep(std(0xe6dcc8, 0.95)); const gr = new THREE.Mesh(new THREE.CircleGeometry(90, 40), gm); gr.rotation.x = -PI / 2; gr.position.y = -0.03; gr.receiveShadow = true; out.add(gr); const lw = new THREE.Mesh(new THREE.PlaneGeometry(W + 9, D + 11), lawn); lw.rotation.x = -PI / 2; lw.position.y = -0.02; lw.receiveShadow = true; out.add(lw);
    const ex = W / 2 + 5, ez = D / 2 + 6; B(out, 2 * ex, 2.8, 0.2, 0, 1.4, -ez, fence); B(out, 0.2, 2.8, 2 * ez, -ex, 1.4, 0, fence); B(out, 0.2, 2.8, 2 * ez, ex, 1.4, 0, fence); B(out, ex - 2, 2.8, 0.2, -ex / 2 - 1, 1.4, ez, fence); B(out, ex - 2, 2.8, 0.2, ex / 2 + 1, 1.4, ez, fence);
    B(out, xb - xa + 1.6, 0.12, 2.2, hx, 0.02, zF + 1.1, keep(std(0xbdb3a2, 0.8)));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, px = Math.cos(a) * (ex - 1.2), pz = Math.sin(a) * (ez - 1.2), t = G(); if (Math.abs(px) < 3.5 && pz > 0) continue; C(t, 0.12, 0.16, 2.2, 0, 1.1, 0, M.dark, 8); S(t, 1.25 + R() * 0.5, 0, 3 + R() * 0.4, 0, i % 2 ? M.leaf : M.leaf2, 1, 0.85, 1); t.position.set(px, 0, pz); out.add(t); } }
  /* walls with openings */
  const walls = G(); root.add(walls);
  function piece(hz, ax, az, dir, c0, c1, y0, y1, m) { if (c1 - c0 < 0.02 || y1 - y0 < 0.02) return; const mid = (c0 + c1) / 2, len = c1 - c0, px = hz ? ax + dir * mid : ax, pz = hz ? az : az + dir * mid; B(walls, hz ? len : T, y1 - y0, hz ? T : len, px, (y0 + y1) / 2, pz, m);
    if (y0 === 0) B(walls, hz ? len : T + 0.03, 0.1, hz ? T + 0.03 : len, px, 0.05, pz, M.base, false);
    if (y1 === H && styleKey === 'classic') B(walls, hz ? len : T + 0.1, 0.1, hz ? T + 0.1 : len, px, H - 0.05, pz, M.base, false);
    if (y0 < 1.2) blockers.push(hz ? [px - len / 2 - 0.05, px + len / 2 + 0.05, pz - 0.28, pz + 0.28] : [px - 0.28, px + 0.28, pz - len / 2 - 0.05, pz + len / 2 + 0.05]); }
  function pleats(hz, px, pz, len, m, hh = 2.55) { const n = Math.max(3, Math.round(len / 0.085)); for (let i = 0; i < n; i++) { const o = (i + 0.5) / n * len - len / 2; C(walls, 0.05, 0.055, hh, hz ? px + o : px, hh / 2 + 0.04, hz ? pz : pz + o, m, 7); } }
  function wall(ax, az, bx, bz, ops = [], m = M.wall, inward = 0) {
    const hz = az === bz, len = hz ? Math.abs(bx - ax) : Math.abs(bz - az), dir = Math.sign(hz ? bx - ax : bz - az); let c = 0;
    ops.slice().sort((p, q) => p.at - q.at).forEach(o => { const a = o.at - o.w / 2, b = o.at + o.w / 2, cx = hz ? ax + dir * o.at : ax, cz = hz ? az : az + dir * o.at; piece(hz, ax, az, dir, c, a, 0, H, m); c = b;
      if (o.type === 'win') { const s = o.sill == null ? 0.9 : o.sill, top = s + (o.h || 1.5); piece(hz, ax, az, dir, a, b, 0, s, m); piece(hz, ax, az, dir, a, b, top, H, m); const gl = B(walls, hz ? o.w : 0.02, top - s, hz ? 0.02 : o.w, cx, (s + top) / 2, cz, M.glass, false); gl.receiveShadow = false; if (s < 0.3) blockers.push(hz ? [cx - o.w / 2, cx + o.w / 2, cz - 0.28, cz + 0.28] : [cx - 0.28, cx + 0.28, cz - o.w / 2, cz + o.w / 2]);
        const fm = styleKey === 'classic' ? M.white : M.black, ft = 0.05; [[0, s + ft / 2, o.w, ft], [0, top - ft / 2, o.w, ft], [-o.w / 2 + ft / 2, (s + top) / 2, ft, top - s], [o.w / 2 - ft / 2, (s + top) / 2, ft, top - s], [0, (s + top) / 2, ft * 0.8, top - s]].concat(o.w > 2.6 ? [[-o.w / 4, (s + top) / 2, ft * 0.8, top - s], [o.w / 4, (s + top) / 2, ft * 0.8, top - s]] : []).forEach(([u, y, ww, hh]) => B(walls, hz ? ww : 0.07, hh, hz ? 0.07 : ww, hz ? cx + u : cx, y, hz ? cz : cz + u, fm, false));
        if (inward && o.curtain !== false) { const off = inward * 0.2, px = hz ? cx : cx + off, pz = hz ? cz + off : cz, pw = Math.min(0.55, o.w * 0.22); C(walls, 0.016, 0.016, o.w + 0.7, px, 2.66, pz, M.metal, 8, false).rotation[hz ? 'z' : 'x'] = PI / 2; [-1, 1].forEach(sd => pleats(hz, hz ? px + sd * (o.w / 2 + 0.1 - pw / 2) : px, hz ? pz : pz + sd * (o.w / 2 + 0.1 - pw / 2), pw, M.curtain));
          const sh = new THREE.Mesh(new THREE.PlaneGeometry(o.w, 2.5), M.sheer); sh.position.set(hz ? cx : cx + inward * 0.13, 1.33, hz ? cz + inward * 0.13 : cz); if (!hz) sh.rotation.y = PI / 2; if (o.sheer) walls.add(sh); } }
      else { const top = o.h || (o.type === 'door' ? 2.15 : 2.5); piece(hz, ax, az, dir, a, b, top, H, m); const fm = styleKey === 'modern' ? M.black : M.dark, ft = 0.06, dp = T + 0.05; [[-o.w / 2 - ft / 2 + 0.01], [o.w / 2 + ft / 2 - 0.01]].forEach(([u]) => B(walls, hz ? ft : dp, top, hz ? dp : ft, hz ? cx + u : cx, top / 2, hz ? cz : cz + u, fm, false)); B(walls, hz ? o.w + 0.1 : dp, ft, hz ? dp : o.w + 0.1, cx, top + ft / 2 - 0.01, cz, fm, false);
        if (o.type === 'door' && o.leaf !== false) { const leaf = G(), sw = o.swing || 1, hg = (o.hinge || 1); const lf = RB(leaf, o.w - 0.06, top - 0.04, 0.045, (o.w - 0.06) / 2, top / 2, 0, o.front ? M.dark : M.wood, 0.012); lf.castShadow = false; B(leaf, 0.14, 0.03, 0.08, o.w - 0.2, 1.02, 0, M.metal, false);
          if (hz) { leaf.position.set(cx - hg * (o.w / 2 - 0.03), 0, cz); leaf.rotation.y = hg > 0 ? sw * 1.62 : PI - sw * 1.62; } else { leaf.position.set(cx, 0, cz - hg * (o.w / 2 - 0.03)); leaf.rotation.y = hg > 0 ? -PI / 2 + sw * 1.62 : PI / 2 - sw * 1.62; } walls.add(leaf); } } });
    piece(hz, ax, az, dir, c, len, 0, H, m);
  }
  const e = T / 2;
  wall(x0 - e, zF, x1 + e, zF, [{ at: dx - x0 + e, w: 2.2, type: 'win', sill: 0.75, h: 1.75, sheer: 1 }, { at: hx - x0 + e, w: 1.15, type: 'door', h: 2.3, front: 1, swing: -1 }, { at: mx - x0 + e, w: 2.4, type: 'win', sill: 0.95, h: 1.5, sheer: 1 }], M.wall, -1);
  wall(x0 - e, zB, x1 + e, zB, [{ at: (x0 + kx) / 2 - x0 + e + 0.3, w: 1.3, type: 'win', sill: 1.12, h: 0.95, curtain: false }, { at: (kx + 0.5 + xc) / 2 - x0 + e, w: Math.min(3.6, xc - kx - 1.5), type: 'win', sill: 0.04, h: 2.5, sheer: 1 }, { at: xc + 2.2 - x0 + e, w: 0.8, type: 'win', sill: 1.75, h: 0.6, curtain: false }], M.wall, 1);
  wall(x0, zB, x0, zF, [{ at: (zM - 1.0 - zB) / 2 + 0.5, w: 1.6, type: 'win', sill: 1.12, h: 0.95, curtain: false }, { at: mz - zB, w: 1.8, type: 'win', sill: 0.75, h: 1.75 }], M.wall, 1);
  wall(x1, zB, x1, zF, [{ at: (zb2 + 0.6 + zM) / 2 - zB, w: 1.7, type: 'win', sill: 0.85, h: 1.65, sheer: 1 }, { at: mz - zB + 0.2, w: 1.5, type: 'win', sill: 0.95, h: 1.5 }], M.wall, -1);
  wall(x0, zM, xa, zM, [{ at: ox - x0, w: 1.3, type: 'open', h: 2.45 }]); wall(xb, zM, x1, zM, [], M.wall);
  wall(xa, zM, xa, zF, [{ at: mz - zM, w: 1.5, type: 'open', h: 2.5 }]); wall(xb, zM, xb, zF, [{ at: mz - zM, w: 1.5, type: 'open', h: 2.5 }]);
  wall(xc, zB, xc, zM, [{ at: bdz - zB, w: 0.9, type: 'door', hinge: -1, swing: 1 }], M.wall);
  wall(xc, zb2, x1, zb2, [{ at: btx - xc, w: 0.8, type: 'door', leaf: false }]);
  // accent wall panels (paint) behind TV and majlis
  B(walls, 0.02, H - 0.2, bdz - 0.6 - zB - 0.3, xc - e - 0.012, H / 2, (zB + bdz - 0.6) / 2, M.accent, false); B(walls, x1 - xb - 0.3, H - 0.2, 0.02, mx, H / 2, zM + e + 0.012, M.accent, false);
  if (styleKey === 'classic') [[x0 + e + 0.012, mz, 0, zF - zM - 0.6], [x1 - e - 0.012, zc, 0, 2.2]].forEach(([px, pz, , len]) => { for (let i = 0; i < 3; i++) { const o = (i - 1) * len / 3.2; if (Math.abs(o) < 0.1 && px < 0) continue; [[0, 0.62, 0.02, len / 3.6], [0, 0.2, 0.02, len / 3.6]].forEach(([, y]) => B(walls, 0.012, 0.03, len / 3.6, px, y, pz + o, M.base, false)); } });
  /* lights & ceiling details */
  const lights = [], spot = (x, z) => { const d = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), M.glow); d.rotation.x = PI / 2; d.position.set(x, H - 0.004, z); ceil.add(d); };
  const lamp = (x, z, i = 13, y = 2.2, col = 0xffe3bd) => { const l = new THREE.PointLight(col, i, 10, 2); l.position.set(x, y, z); root.add(l); lights.push(l); };
  [[dx, mz], [mx, mz], [hx, mz, 7], [(x0 + kx) / 2 + 0.3, zc + 0.3], [(kx + xc) / 2 + 0.2, zc], [(xc + x1) / 2 + 0.2, bz + 0.3, 13], [(xc + x1) / 2, (zB + zb2) / 2, 7, 2.2, 0xfff4e6]].forEach(a => lamp(...a));
  for (let x = x0 + 1.3; x < x1 - 0.8; x += 2.1) for (let z = zB + 1.2; z < zF - 0.8; z += 2.2) spot(x, z);

  /* ---------- furniture ---------- */
  // soft contact shadow under every piece of furniture: grounds it on the floor (the sun alone cannot reach deep rooms)
  const csM = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, 'rgba(18,12,6,.5)'); gr.addColorStop(0.55, 'rgba(18,12,6,.26)'); gr.addColorStop(1, 'rgba(18,12,6,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const m = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }); return keep(m); })(), _bb = new THREE.Box3();
  const put = (g, x, z, ry = 0) => { g.position.set(x, 0, z); g.rotation.y = ry; root.add(g); g.updateMatrixWorld(true); _bb.setFromObject(g); const sx = _bb.max.x - _bb.min.x, sz = _bb.max.z - _bb.min.z; if (_bb.min.y < 0.3 && sx * sz > 0.08 && sx * sz < 16 && isFinite(sx)) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(sx * 1.28 + 0.25, sz * 1.28 + 0.25), csM); sh.rotation.x = -PI / 2; sh.position.set((_bb.min.x + _bb.max.x) / 2, 0.034, (_bb.min.z + _bb.max.z) / 2); sh.renderOrder = 2; root.add(sh); } return g; };
  function sofa(w, fi = 0, low = false) { const g = G(), fm = F[fi], n = Math.max(1, Math.round(w / 0.78)), sw = (w - 0.36) / n;
    if (styleKey === 'boho') B(g, w, 0.1, 0.92, 0, 0.19, 0, M.wood); RB(g, w, 0.26, 0.92, 0, 0.34, 0, styleKey === 'boho' ? fm : fm, 0.05); RB(g, w, 0.62, 0.2, 0, 0.56, -0.36, fm, 0.07);
    [-1, 1].forEach(s => { if (styleKey === 'classic') { RB(g, 0.2, 0.42, 0.92, s * (w / 2 - 0.1), 0.52, 0, fm, 0.08); const c = C(g, 0.11, 0.11, 0.92, s * (w / 2 - 0.1), 0.76, 0, fm, 14); c.rotation.x = PI / 2; } else RB(g, 0.18, low ? 0.3 : 0.44, 0.92, s * (w / 2 - 0.09), 0.5, 0, fm, 0.06); });
    for (let i = 0; i < n; i++) { const x = -w / 2 + 0.18 + sw * (i + 0.5); RB(g, sw - 0.02, 0.17, 0.68, x, 0.55, 0.1, fm, 0.07); const b = RB(g, sw - 0.03, 0.42, 0.17, x, 0.84, -0.22, fm, 0.075); b.rotation.x = -0.14; }
    [[-w / 2 + 0.34, 1], [w / 2 - 0.34, 2], [w / 2 - 0.62, 3]].slice(0, w > 1.6 ? 3 : 1).forEach(([x, k], i) => { const p = RB(g, 0.42, 0.4, 0.13, x, 0.82, -0.04 + i * 0.03, F[k], 0.06); p.rotation.set(-0.3, (i - 1) * 0.25, (i - 1) * 0.08); });
    const lm = styleKey === 'boho' ? M.wood : styleKey === 'classic' ? M.metal : M.black; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => C(g, 0.025, 0.02, 0.2, a * (w / 2 - 0.1), 0.1, b * 0.38, lm, 8));
    if (styleKey === 'classic') B(g, w - 0.04, 0.03, 0.94, 0, 0.215, 0, M.metal, false); if (styleKey === 'boho') { const t = RB(g, 0.5, 0.05, 0.98, -w / 2 + 0.28, 0.67, 0.02, F[1], 0.02); t.rotation.z = 0.05; }
    return g; }
  function pouf(fi) { const g = G(); const p = RB(g, 0.56, 0.36, 0.56, 0, 0.18, 0, F[fi], 0.14); p.rotation.y = 0.3; return g; }
  function vase(g, x, y, z, tall = 0.26) { C(g, 0.05, 0.075, tall, x, y + tall / 2, z, styleKey === 'modern' ? M.black : styleKey === 'classic' ? M.metal : M.pot, 14); for (let i = 0; i < 5; i++) { const s = C(g, 0.004, 0.004, 0.34, x + (R() - 0.5) * 0.1, y + tall + 0.14, z + (R() - 0.5) * 0.1, M.leaf, 5, false); s.rotation.set((R() - 0.5) * 0.5, 0, (R() - 0.5) * 0.5); S(g, 0.03, s.position.x + s.rotation.z * -0.16, y + tall + 0.3, s.position.z + s.rotation.x * 0.16, i % 2 ? F[1] : F[2]); } }
  function books(g, x, y, z, n = 3) { for (let i = 0; i < n; i++) { const b = B(g, 0.26 - i * 0.03, 0.035, 0.19 - i * 0.02, x, y + 0.018 + i * 0.036, z, F[(i + 1) % 4], false); b.rotation.y = i * 0.2; } }
  function coffee(g0) { const g = g0 || G();
    if (styleKey === 'boho') { C(g, 0.52, 0.52, 0.05, 0, 0.4, 0, M.wood, 28); C(g, 0.4, 0.4, 0.03, 0, 0.16, 0, M.rattan, 24); for (let i = 0; i < 3; i++) C(g, 0.022, 0.022, 0.4, Math.cos(i * 2.094) * 0.42, 0.2, Math.sin(i * 2.094) * 0.42, M.wood, 8); }
    else if (styleKey === 'classic') { RB(g, 1.25, 0.05, 0.7, 0, 0.44, 0, M.counter, 0.012); B(g, 1.17, 0.03, 0.62, 0, 0.4, 0, M.metal, false); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B(g, 0.035, 0.4, 0.035, a * 0.56, 0.2, b * 0.29, M.metal)); B(g, 1.1, 0.02, 0.56, 0, 0.1, 0, M.metal, false); }
    else { C(g, 0.48, 0.48, 0.035, -0.12, 0.38, 0, M.black, 30); C(g, 0.03, 0.2, 0.36, -0.12, 0.19, 0, M.black, 16); C(g, 0.3, 0.3, 0.03, 0.42, 0.28, 0.18, M.counter, 26); C(g, 0.02, 0.14, 0.27, 0.42, 0.14, 0.18, M.black, 14); }
    const ty = styleKey === 'classic' ? 0.465 : styleKey === 'boho' ? 0.425 : 0.4; books(g, -0.2, ty, 0.08); vase(g, 0.14, ty, -0.1, 0.2); return g; }
  function rug(w, d, x, z, k, ry = 0, seed = 5) { const m = keep(std(0xffffff, 1, 0, rugTex(styleKey, st.fab, seed))), o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.rotation.x = -PI / 2; o.rotation.z = ry; o.position.set(x, 0.012, z); o.receiveShadow = true; root.add(o); }
  function plant(h = 1.5, kind = 0) { const g = G(); C(g, 0.2, 0.15, 0.36, 0, 0.18, 0, M.pot, 16); C(g, 0.18, 0.18, 0.02, 0, 0.35, 0, M.dark, 14, false);
    if (kind === 0) { C(g, 0.022, 0.03, h - 0.5, 0, 0.36 + (h - 0.5) / 2, 0, M.dark, 6); const n = 13; for (let i = 0; i < n; i++) { const a = i * 2.4, y = 0.75 + (i / n) * (h - 0.8), r = 0.16 + R() * 0.2, l = S(g, 0.17, Math.cos(a) * r, y, Math.sin(a) * r, i % 3 ? M.leaf : M.leaf2, 1, 0.12, 0.62); l.rotation.set(0.5 * Math.sin(a), -a, 0.55); } }
    else { for (let i = 0; i < 11; i++) { const a = i * 0.571 * 2, l = S(g, 0.5, 0, 0, 0, i % 2 ? M.leaf : M.leaf2, 0.09, 1, 0.012 * 9); const tilt = 0.25 + R() * 0.55; l.scale.set(0.11, h * 0.62, 0.02); l.position.set(Math.sin(a) * Math.sin(tilt) * h * 0.3, 0.36 + Math.cos(tilt) * h * 0.3, Math.cos(a) * Math.sin(tilt) * h * 0.3); l.rotation.set(tilt * Math.cos(a), 0, -tilt * Math.sin(a)); } }
    return g; }
  function art(w, h, seed) { const g = G(), m = keep(std(0xffffff, 0.9, 0, artTex(styleKey, st.fab, seed))); B(g, w + 0.07, h + 0.07, 0.03, 0, 0, 0, styleKey === 'classic' ? M.metal : styleKey === 'modern' ? M.black : M.wood, false); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.z = 0.017; g.add(p); return g; }
  const hang = (g, x, y, z, ry) => { g.position.set(x, y, z); g.rotation.y = ry; root.add(g); };
  function floorLamp() { const g = G(); C(g, 0.16, 0.17, 0.025, 0, 0.012, 0, M.metal, 20); C(g, 0.012, 0.012, 1.5, 0, 0.76, 0, M.metal, 8); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.3, 22, 1, true), M.shade); s.position.y = 1.56; g.add(s); S(g, 0.05, 0, 1.52, 0, M.glow); return g; }
  function tableLamp(g, x, y, z) { C(g, 0.06, 0.08, 0.22, x, y + 0.11, z, styleKey === 'classic' ? M.metal : M.pot, 14); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.2, 18, 1, true), M.shade); s.position.set(x, y + 0.31, z); g.add(s); }
  function pendant(x, z, y = 2.1, big = 1) { const g = G(); C(g, 0.006, 0.006, H - y, 0, (H - y) / 2, 0, M.black, 5, false);
    if (styleKey === 'boho') { const d = new THREE.Mesh(new THREE.SphereGeometry(0.34 * big, 20, 12, 0, 6.3, 0, PI * 0.55), keep(new THREE.MeshStandardMaterial({ map: M.rattan.map, side: THREE.DoubleSide, roughness: 0.9, emissive: 0x6b4a1c, emissiveIntensity: 0.35 }))); d.position.y = -0.1; g.add(d); S(g, 0.06, 0, -0.06, 0, M.glow); }
    else if (styleKey === 'classic') { C(g, 0.05, 0.03, 0.3, 0, -0.1, 0, M.metal, 12); const n = 8; for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = 0.42 * big; const arm = C(g, 0.012, 0.012, r, Math.cos(a) * r / 2, -0.22, Math.sin(a) * r / 2, M.metal, 6, false); arm.rotation.set(0, -a, PI / 2); C(g, 0.018, 0.018, 0.1, Math.cos(a) * r, -0.15, Math.sin(a) * r, M.white, 8, false); S(g, 0.028, Math.cos(a) * r, -0.08, Math.sin(a) * r, M.glow, 1, 1.5, 1); S(g, 0.022, Math.cos(a) * r * 0.8, -0.34, Math.sin(a) * r * 0.8, M.glass); } S(g, 0.06, 0, -0.3, 0, M.metal); }
    else { [-0.32, 0, 0.32].forEach((o, i) => { C(g, 0.004, 0.004, 0.3 + i * 0.12, o * big, -0.15 - i * 0.06, 0, M.black, 5, false); S(g, 0.085, o * big, -0.36 - i * 0.12, 0, M.glow); }); B(g, 0.9 * big, 0.02, 0.05, 0, 0, 0, M.black, false); }
    g.position.set(x, y, z); root.add(g); }
  function chair(fi = 0) { const g = G(), lm = styleKey === 'modern' ? M.black : styleKey === 'classic' ? M.dark : M.wood; RB(g, 0.46, 0.07, 0.46, 0, 0.47, 0, F[fi], 0.03); const bk = RB(g, 0.44, styleKey === 'classic' ? 0.62 : 0.4, 0.05, 0, styleKey === 'classic' ? 0.82 : 0.74, -0.22, styleKey === 'boho' ? M.rattan : F[fi], 0.025); bk.rotation.x = -0.1; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const l = C(g, 0.018, 0.014, 0.45, a * 0.19, 0.225, b * 0.19, lm, 7); l.rotation.set(b * 0.05, 0, -a * 0.05); }); B(g, 0.03, 0.34, 0.03, -0.2, 0.62, -0.215, lm, false); B(g, 0.03, 0.34, 0.03, 0.2, 0.62, -0.215, lm, false); return g; }
  function stool() { const g = G(); C(g, 0.17, 0.17, 0.05, 0, 0.68, 0, styleKey === 'boho' ? M.rattan : F[1], 18); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.78, l = C(g, 0.014, 0.014, 0.68, Math.cos(a) * 0.15, 0.34, Math.sin(a) * 0.15, styleKey === 'boho' ? M.wood : M.metal, 6); l.rotation.set(Math.sin(a) * 0.1, 0, -Math.cos(a) * 0.1); } const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.008, 6, 20), M.metal); ring.rotation.x = PI / 2; ring.position.y = 0.24; g.add(ring); return g; }

  /* dining */
  { const g = G(), tl = 2.1, tw = 1.0; if (styleKey === 'classic') { RB(g, tl, 0.06, tw, 0, 0.75, 0, M.dark, 0.02); B(g, tl - 0.1, 0.02, tw - 0.1, 0, 0.71, 0, M.metal, false); [-0.6, 0.6].forEach(x => { C(g, 0.09, 0.16, 0.66, x, 0.36, 0, M.dark, 14); C(g, 0.3, 0.32, 0.04, x, 0.02, 0, M.dark, 18); }); } else if (styleKey === 'boho') { RB(g, tl, 0.06, tw, 0, 0.75, 0, M.wood, 0.02); [-0.8, 0.8].forEach(x => { [-1, 1].forEach(s => { const l = B(g, 0.07, 0.76, 0.07, x, 0.36, s * 0.26, M.wood); l.rotation.x = s * 0.33; }); }); B(g, 1.6, 0.05, 0.06, 0, 0.28, 0, M.wood); } else { RB(g, tl, 0.04, tw, 0, 0.75, 0, M.counter, 0.01); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B(g, 0.05, 0.73, 0.05, a * (tl / 2 - 0.1), 0.365, b * (tw / 2 - 0.1), M.black)); }
    B(g, tl * 0.82, 0.006, 0.3, 0, 0.785, 0, F[1], false); vase(g, 0, 0.79, 0, 0.3); [-0.7, 0, 0.7].forEach(x => [-1, 1].forEach(s => { C(g, 0.13, 0.11, 0.012, x, 0.79, s * 0.3, M.white, 20, false); C(g, 0.035, 0.03, 0.1, x + 0.2, 0.83, s * 0.3, M.glass, 10, false); const c = chair(s > 0 ? 0 : 0); c.position.set(x, 0, s * 0.74); c.rotation.y = s > 0 ? PI : 0; g.add(c); }));
    put(g, dx, mz, 0); rug(3.3, 2.5, dx, mz, 0, 0, 21); pendant(dx, mz, 2.0, 1.15); put(plant(1.7, 0), x0 + 0.55, zF - 0.6); hang(art(0.8, 1.0, 3), xa - e - 0.03, 1.55, zF - 0.9, -PI / 2);
    const sb = G(); RB(sb, 1.5, 0.75, 0.42, 0, 0.42, 0, styleKey === 'modern' ? M.cab : M.wood, 0.02); B(sb, 0.01, 0.6, 0.01, 0, 0.42, 0.215, M.metal, false); tableLamp(sb, -0.5, 0.8, 0); books(sb, 0.35, 0.8, 0, 4); put(sb, x0 + e + 0.3, zM + 1.0, PI / 2); }
  /* majlis: floor seating on three walls */
  { const run = (len, fi) => { const g = G(), n = Math.max(2, Math.round(len / 0.85)), cw = len / n; RB(g, len, 0.2, 0.82, 0, 0.1, 0, styleKey === 'classic' ? M.dark : F[fi], 0.03); for (let i = 0; i < n; i++) { const x = -len / 2 + cw * (i + 0.5); RB(g, cw - 0.02, 0.17, 0.8, x, 0.285, 0, F[fi], 0.06); const b = RB(g, cw - 0.03, 0.44, 0.17, x, 0.58, -0.3, F[i % 2 ? 1 : fi === 1 ? 2 : fi], 0.075); b.rotation.x = -0.12; if (i > 0) { const a = C(g, 0.1, 0.1, 0.5, -len / 2 + cw * i, 0.47, 0.06, F[2], 14); a.rotation.x = PI / 2; } } if (styleKey === 'classic') B(g, len, 0.025, 0.84, 0, 0.2, 0, M.metal, false); return g; };
    const mw = x1 - xb - T, md = zF - zM - T, fi = styleKey === 'classic' ? 1 : styleKey === 'boho' ? 1 : 1;
    put(run(mw - 0.3, fi), mx + 0.1, zM + e + 0.45, 0); put(run(md - 1.9, fi), x1 - e - 0.45, mz, -PI / 2); put(run(mw - 1.4, fi), mx + 0.55, zF - e - 0.45, PI);
    rug(Math.min(3.4, mw - 1.9), Math.min(2.6, md - 1.8), mx - 0.1, mz, 0, 0, 33); const t = coffee(); t.scale.setScalar(0.92); put(t, mx + 0.1, mz, 0);
    const tray = G(); C(tray, 0.2, 0.2, 0.015, 0, 0, 0, M.metal, 22); const d = C(tray, 0.035, 0.065, 0.2, 0, 0.11, 0, M.metal, 14); C(tray, 0.012, 0.03, 0.09, 0, 0.25, 0, M.metal, 10); const sp = C(tray, 0.008, 0.014, 0.14, 0.07, 0.16, 0, M.metal, 6); sp.rotation.z = -0.9; [[-0.1, 0.09], [-0.12, -0.05], [0.02, -0.13]].forEach(([a, b]) => C(tray, 0.022, 0.016, 0.04, a, 0.03, b, M.white, 10, false)); tray.position.set(mx + 0.1 + (styleKey === 'modern' ? 0.42 : 0.3), styleKey === 'classic' ? 0.44 : styleKey === 'boho' ? 0.4 : 0.275, mz + (styleKey === 'modern' ? 0.18 : 0.14)); root.add(tray);
    pendant(mx, mz, 2.25, 1.25); put(plant(1.6, 1), xb + e + 0.5, zF - 0.55); hang(art(1.5, 0.9, 8), mx, 1.75, zM + e + 0.03, 0); put(pouf(2), xb + 1.15, zM + 0.75); if (styleKey !== 'modern') put(pouf(3), xb + 1.2, zF - 0.8); }
  /* hall */
  { const c = G(); RB(c, 1.0, 0.04, 0.32, 0, 0.82, 0, styleKey === 'classic' ? M.counter : M.wood, 0.012); [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b]) => B(c, 0.03, 0.8, 0.03, a * 0.46, 0.4, b * 0.12, styleKey === 'boho' ? M.wood : M.metal)); vase(c, -0.25, 0.84, 0, 0.26); books(c, 0.25, 0.84, 0, 2); put(c, xb - e - 0.2, zF - 0.85, -PI / 2);
    const mr = G(); C(mr, 0.4, 0.4, 0.025, 0, 0, 0, M.metal, 36).rotation.x = PI / 2; const mg = C(mr, 0.37, 0.37, 0.006, 0, 0, 0.012, M.mirror, 36, false); mg.rotation.x = PI / 2; hang(mr, xb - e - 0.03, 1.65, zF - 0.85, -PI / 2); rug(1.2, 2.4, hx, mz + 0.2, 0, 0, 44); }
  /* living */
  const sx = xc - 3.6;
  { put(sofa(2.5, 0), sx, zc, PI / 2); put(sofa(0.98, styleKey === 'modern' ? 1 : 3), sx + 1.55, zc - 2.0, 0.35); rug(3.0, 3.6, sx + 1.55, zc, 0, 0, 55); put(coffee(), sx + 1.6, zc, PI / 2);
    const tv = G(); RB(tv, 2.0, 0.42, 0.42, 0, 0.3, 0, styleKey === 'modern' ? M.cab : M.wood, 0.02); if (styleKey !== 'modern') [-0.8, 0.8].forEach(x => [-1, 1].forEach(s => C(tv, 0.02, 0.015, 0.1, x, 0.05, s * 0.15, M.metal, 6))); B(tv, 1.55, 0.88, 0.04, 0, 1.4, -0.14, M.screen, false); B(tv, 1.58, 0.91, 0.02, 0, 1.4, -0.16, M.black, false); vase(tv, -0.8, 0.51, 0, 0.3); books(tv, 0.75, 0.51, 0.02, 3); put(tv, xc - e - 0.26, zc, -PI / 2);
    put(floorLamp(), sx - 0.1, zc - 1.6); put(plant(1.9, 0), xc - 0.55, zB + 0.6); if (st.plants >= 0.7) put(plant(1.3, 1), kx + 0.5, zB + 0.55); put(pouf(1), sx + 1.7, zc + 1.55);
    hang(art(0.75, 0.95, 12), xb + (xc - xb) / 2, 1.6, zM - e - 0.03, PI); if (styleKey === 'boho') hang(art(0.5, 0.65, 14), kx + (xa - kx) / 2 - 0.1, 1.65, zM - e - 0.03, PI); }
  /* kitchen */
  { const cab = M.cab, top = M.counter, kd = 0.62, z0 = zB + e + kd, z1 = zM - 1.15, lz = (z0 + z1) / 2, ll = z1 - z0, lx = x0 + e + kd / 2, bx0 = x0 + e, bx1 = kx - 0.95, bl = bx1 - bx0;
    B(root, kd, 0.86, ll, lx, 0.43, lz, cab); B(root, kd + 0.03, 0.04, ll, lx + 0.015, 0.88, lz, top); B(root, bl, 0.86, kd, (bx0 + bx1) / 2, 0.43, zB + e + kd / 2, cab); B(root, bl, 0.04, kd + 0.03, (bx0 + bx1) / 2, 0.88, zB + e + kd / 2 + 0.015, top);
    for (let z = z0 + 0.3; z < z1 - 0.1; z += 0.6) B(root, 0.012, 0.02, 0.16, lx + kd / 2 + 0.008, 0.74, z, M.metal, false); for (let x = bx0 + 0.9; x < bx1 - 0.1; x += 0.6) B(root, 0.16, 0.02, 0.012, x, 0.74, zB + e + kd + 0.008, M.metal, false);
    B(root, 0.02, 0.6, ll, x0 + e + 0.012, 1.2, lz, M.tile, false); B(root, bl, 0.6, 0.02, (bx0 + bx1) / 2, 1.2, zB + e + 0.012, M.tile, false);
    B(root, 0.5, 0.012, 0.75, lx, 0.895, lz, M.steel, false); B(root, 0.42, 0.1, 0.34, lx, 0.85, lz - 0.17, M.black, false); const fc = C(root, 0.012, 0.012, 0.3, lx - 0.22, 1.05, lz, M.steel, 8, false); const fs = C(root, 0.01, 0.01, 0.18, lx - 0.14, 1.2, lz, M.steel, 8, false); fs.rotation.z = PI / 2; void fc;
    const hobx = (bx0 + bx1) / 2 + 0.75; B(root, 0.6, 0.008, 0.5, hobx, 0.905, zB + e + kd / 2, M.screen, false); [[-0.14, -0.1], [0.14, -0.1], [-0.14, 0.12], [0.14, 0.12]].forEach(([a, b]) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.005, 5, 20), M.steel); r.rotation.x = PI / 2; r.position.set(hobx + a, 0.912, zB + e + kd / 2 + b); root.add(r); }); B(root, 0.7, 0.1, 0.48, hobx, 1.72, zB + e + 0.26, M.steel); B(root, 0.3, H - 1.78, 0.28, hobx, (H + 1.76) / 2, zB + e + 0.16, M.steel);
    B(root, 0.9, 0.7, 0.34, bx0 + 0.75, 1.9, zB + e + 0.17, cab); B(root, 0.012, 0.5, 0.012, bx0 + 0.75, 1.9, zB + e + 0.345, M.metal, false);
    B(root, 0.78, 1.95, 0.7, kx - 0.5, 0.975, zB + e + 0.36, M.steel); B(root, 0.012, 1.85, 0.012, kx - 0.5, 0.98, zB + e + 0.715, M.black, false); B(root, 0.02, 0.5, 0.03, kx - 0.6, 1.2, zB + e + 0.73, M.black, false); B(root, 0.02, 0.5, 0.03, kx - 0.4, 1.2, zB + e + 0.73, M.black, false);
    const ix = x0 + 2.25, iz0 = zB + 1.75, il = 2.0; B(root, 0.8, 0.86, il, ix, 0.43, iz0 + il / 2, styleKey === 'classic' ? M.accent : cab); RB(root, 1.0, 0.05, il + 0.2, ix + 0.06, 0.89, iz0 + il / 2, top, 0.012); [0.45, 1.0, 1.55].forEach(o => { const s = stool(); s.position.set(ix + 0.72, 0, iz0 + o); root.add(s); });
    const bowl = G(); C(bowl, 0.17, 0.09, 0.08, 0, 0.04, 0, styleKey === 'boho' ? M.wood : M.white, 18); [[0, 0], [0.07, 0.04], [-0.06, 0.05], [0.01, -0.07]].forEach(([a, b], i) => S(bowl, 0.05, a, 0.1, b, keep(std([0xd98a2b, 0xc0392b, 0x8cab3c, 0xe0b23a][i], 0.6)))); bowl.position.set(ix, 0.915, iz0 + 0.5); root.add(bowl); [-0.25, 0.25].forEach(o => pendant(ix + 0.05, iz0 + il / 2 + o * 2.2, 2.0, 0.55));
    for (let i = 0; i < 3; i++) C(root, 0.045, 0.05, 0.22 + i * 0.04, lx - 0.1, 1.02 + i * 0.02, z0 + 0.3 + i * 0.13, i % 2 ? M.white : M.pot, 12); const kp = plant(0.6, 1); kp.scale.setScalar(0.45); kp.position.set(lx - 0.05, 0.9, z1 - 0.3); root.add(kp); }
  /* bedroom */
  { const bw = clamp((bdz - 0.6 - zb2) - 1.0, 1.5, 1.9), g = G(), fi = styleKey === 'classic' ? 1 : styleKey === 'boho' ? 3 : 1;
    RB(g, bw + 0.12, 0.26, 2.1, 0, 0.2, 1.05, styleKey === 'modern' ? F[1] : M.wood, 0.03); RB(g, bw, 0.24, 2.0, 0, 0.44, 1.04, M.white, 0.07); RB(g, bw + 0.06, 0.1, 1.35, 0, 0.6, 1.4, F[0], 0.045); const th = RB(g, bw + 0.1, 0.05, 0.55, 0, 0.67, 1.75, F[fi], 0.022); void th;
    if (styleKey === 'classic') { RB(g, bw + 0.36, 1.35, 0.12, 0, 0.75, 0.0, F[1], 0.05); B(g, bw + 0.44, 1.43, 0.06, 0, 0.75, -0.04, M.metal, false); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) S(g, 0.018, -bw / 2 + 0.1 + i * (bw - 0.2) / 4, 0.65 + j * 0.3, 0.065, M.metal); }
    else if (styleKey === 'boho') { const a = new THREE.Mesh(new THREE.CylinderGeometry(bw / 2 + 0.1, bw / 2 + 0.1, 0.06, 30, 1, false, -PI / 2, PI), M.rattan); a.rotation.x = PI / 2; a.position.set(0, 0.72, 0.03); a.castShadow = true; g.add(a); B(g, bw + 0.2, 0.72, 0.06, 0, 0.36, 0.03, M.rattan); }
    else { RB(g, bw + 1.5, 1.1, 0.09, 0, 0.72, 0.0, F[0], 0.04); }
    [-1, 1].forEach(s => { const p = RB(g, bw / 2 - 0.1, 0.14, 0.42, s * bw / 4, 0.63, 0.34, M.white, 0.06); p.rotation.x = 0.25; const p2 = RB(g, bw / 2 - 0.2, 0.3, 0.12, s * bw / 4, 0.76, 0.14, F[s > 0 ? fi : 2], 0.055); p2.rotation.x = -0.2; RB(g, 0.44, 0.46, 0.4, s * (bw / 2 + 0.3), 0.23, 0.26, styleKey === 'modern' ? M.cab : M.wood, 0.02); B(g, 0.3, 0.012, 0.012, s * (bw / 2 + 0.3), 0.32, 0.465, M.metal, false); tableLamp(g, s * (bw / 2 + 0.3), 0.46, 0.24); });
    if (styleKey === 'classic') { RB(g, bw - 0.2, 0.3, 0.42, 0, 0.36, 2.42, F[3], 0.06); [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b]) => C(g, 0.02, 0.015, 0.2, a * (bw / 2 - 0.2), 0.1, 2.42 + b * 0.15, M.metal, 6)); }
    put(g, xc + e + 0.07, bz, PI / 2); rug(2.6, Math.min(3.2, bw + 1.3), xc + 2.0, bz, 0, PI / 2, 66);
    const wl = x1 - 0.35 - (xc + 2.0), w = G(); B(w, wl, 2.35, 0.6, 0, 1.175, 0, styleKey === 'modern' ? M.cab : styleKey === 'classic' ? M.base : M.wood); const n = Math.max(2, Math.round(wl / 0.55)); for (let i = 1; i < n; i++) B(w, 0.008, 2.3, 0.01, -wl / 2 + i * wl / n, 1.175, 0.302, M.black, false); for (let i = 0; i < n; i++) B(w, 0.014, 0.3, 0.02, -wl / 2 + (i + (i % 2 ? 0.14 : 0.86)) * wl / n, 1.15, 0.31, M.metal, false); put(w, xc + 2.0 + wl / 2, zM - e - 0.31, PI);
    put(plant(1.4, 0), x1 - 0.5, zb2 + 0.55);  pendant(xc + 2.3, bz + 0.2, 2.35, 0.9); put(pouf(2), x1 - 0.8, bz + 0.9); }
  /* bathroom */
  { const y = 2.3, bw2 = x1 - xc - T, bd2 = zb2 - zB - T, cx = (xc + x1) / 2, cz = (zB + zb2) / 2; B(root, bw2, y, 0.012, cx, y / 2, zB + e + 0.008, M.tile, false); B(root, 0.012, y, bd2, xc + e + 0.008, y / 2, cz, M.tile, false); B(root, 0.012, y, bd2, x1 - e - 0.008, y / 2, cz, M.tile, false);
    const vx = x1 - 1.75, v = G(); RB(v, 1.2, 0.5, 0.48, 0, 0.6, 0, styleKey === 'modern' ? M.cab : M.wood, 0.02); RB(v, 1.26, 0.04, 0.52, 0, 0.87, 0, M.counter, 0.01); C(v, 0.2, 0.15, 0.12, 0, 0.95, 0.02, M.white, 22); const f1 = C(v, 0.012, 0.012, 0.24, 0, 1.01, -0.19, M.metal, 8, false); const f2 = C(v, 0.01, 0.01, 0.14, 0, 1.12, -0.13, M.metal, 8, false); f2.rotation.x = PI / 2; void f1; B(v, 0.9, 0.9, 0.02, 0, 1.6, -0.22, M.mirror, false); B(v, 0.96, 0.96, 0.012, 0, 1.6, -0.232, M.metal, false); B(v, 0.8, 0.03, 0.03, 0, 2.12, -0.2, M.glow, false); C(v, 0.04, 0.045, 0.14, 0.42, 0.96, 0.05, M.pot, 10); put(v, vx, zB + e + 0.27, 0);
    const t = G(); RB(t, 0.38, 0.4, 0.56, 0, 0.2, 0.06, M.white, 0.08); RB(t, 0.4, 0.04, 0.46, 0, 0.42, 0.1, M.white, 0.02); RB(t, 0.4, 0.42, 0.18, 0, 0.6, -0.2, M.white, 0.03); put(t, xc + 2.2, zB + e + 0.3, 0);
    const shx = xc + e + 1.15; B(root, 0.012, 2.05, bd2 - 0.75, shx, 1.03, zB + e + (bd2 - 0.75) / 2, M.glass, false).receiveShadow = false; B(root, 0.03, 2.05, 0.03, shx, 1.03, zB + e + bd2 - 0.75, M.metal, false); B(root, 1.12, 0.05, bd2 - 0.1, xc + e + 0.57, 0.03, cz, M.white, false); C(root, 0.12, 0.12, 0.02, xc + e + 0.55, 2.12, zB + e + 0.5, M.metal, 18, false); C(root, 0.01, 0.01, 0.3, xc + e + 0.55, 2.26, zB + e + 0.5, M.metal, 6, false);
    const rail = C(root, 0.012, 0.012, 0.6, x1 - e - 0.06, 1.25, cz + 0.1, M.metal, 8, false); rail.rotation.x = PI / 2; B(root, 0.03, 0.55, 0.42, x1 - e - 0.075, 1.0, cz + 0.1, F[st === ISTYLES.modern ? 2 : 1], false); const bp = plant(0.6, 1); bp.scale.setScalar(0.4); bp.position.set(vx - 0.42, 0.89, zB + e + 0.3); root.add(bp); }

  /* ---------- navigation data ---------- */
  const spots = {
    majlis: [[xb + 0.85, mz - 0.9], [x1 - 0.6, mz + 0.7]], dining: [[xa - 0.75, zF - 0.9], [x0 + 0.8, zM + 0.6]], kitchen: [[ox + 0.2, zM - 1.0], [x0 + 0.6, zB + 0.7]],
    living: [[xb + (xc - xb) * 0.2, zM - 0.75], [xc - 1.0, zB + 1.2]], bed: [[x1 - 0.6, bdz - 0.95], [xc + 0.5, bz - 0.5]], bath: [[xc + 1.75, zb2 - 0.5], [x1 - 1.1, zB + 0.2]], hall: [[hx, zF - 0.7], [hx, zB]],
  };
  const path = [ // [x, z, lookX, lookZ, room]
    [hx, zF + 6.0, hx, zF, 'hall'], [hx, zF + 2.2, hx, zM, 'hall'], [hx, zF - 0.9, hx, zM - 3, 'hall'], [hx, mz, mx, mz, 'hall'],
    [xb + 0.75, mz, x1, mz + 0.9, 'majlis'], [xb + 1.25, mz - 0.25, x1 - 0.4, zF - 0.4, 'majlis'], [xb + 1.3, mz + 0.2, x1 - 0.4, zM + 0.5, 'majlis'], [xb + 0.75, mz, xb + 1.4, zM + 0.4, 'majlis'],
    [hx, mz, dx, mz, 'hall'], [xa - 0.8, mz, x0, mz + 0.6, 'dining'], [xa - 0.95, mz - 0.5, x0 + 0.5, zF - 0.4, 'dining'], [ox, zM + 0.75, ox - 1.2, zB + 1, 'dining'],
    [ox, zM - 0.55, x0 + 0.5, zB + 0.8, 'kitchen'], [ox + 0.25, zM - 1.25, x0 + 0.6, zB + 2.2, 'kitchen'], [ox + 0.9, zM - 1.15, kx - 0.4, zB + 0.3, 'kitchen'],
    [xb + (xc - xb) * 0.25, zM - 1.05, xc - 0.6, zB + 0.6, 'living'], [xc - 1.5, zM - 1.0, sx, zc - 0.6, 'living'], [xc - 0.85, bdz - 0.05, xc + 2, bdz - 0.6, 'living'],
    [xc + 0.75, bdz - 0.08, x1, bz + 0.3, 'bed'], [xc + 2.6, bdz - 1.0, xc + 0.3, bz - 0.2, 'bed'], [x1 - 0.85, bz + 0.5, xc + 0.3, bz, 'bed'], [btx, zb2 + 0.9, btx - 1, zB + 0.5, 'bed'],
    [btx, zb2 - 0.35, xc + 0.6, zB + 0.6, 'bath'], [btx - 0.15, zb2 - 0.6, xc + 2.2, zB + 0.3, 'bath'],
  ];
  return { root, ceil, lights, mats, blockers, dims: { W, D, x0, x1, zB, zF }, spots, path };
}

/* ---------- controller ---------- */
let PHO = null; // photographed floor loader handed over by the viewer
export function enter(V, opt = {}) { PHO = V.photo || null;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbcd6ec); scene.environment = V.scene.environment; scene.environmentIntensity = 0.55;
  const hemi = new THREE.HemisphereLight(0xffffff, 0xf1ece3, 0.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d8, 3.4); sun.castShadow = true; sun.shadow.mapSize.setScalar(opt.mobile ? 2048 : 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun); scene.add(sun.target);
  const cam = V.camera, canvas = V.renderer.domElement, ray = new THREE.Raycaster();
  const I = { scene, style: opt.style || 'modern', mode: 'walk', b: null, pos: new THREE.Vector3(), yaw: 0, pitch: 0, goal: null, tour: null, fov: 0, room: '', keep: { exp: V.renderer.toneMappingExposure, near: cam.near, fov: cam.fov } };
  const setFov = () => { const port = V.el.clientHeight > V.el.clientWidth; cam.fov = I.mode === 'doll' ? (port ? 56 : 40) : (I.fov || (port ? 82 : 66)); cam.near = 0.06; cam.updateProjectionMatrix(); };
  const yawTo = (px, pz, lx, lz) => Math.atan2(px - lx, pz - lz);
  function rebuild() {
    if (I.b) { scene.remove(I.b.root); I.b.root.traverse(o => { o.geometry && o.geometry.dispose(); }); I.b.mats.forEach(m => { m.map && m.map.dispose(); m.dispose(); }); }
    I.b = build(I.style, opt.fw || 13, opt.fd || 11, opt.seed || 7); scene.add(I.b.root); const d = I.b.dims, r = Math.max(d.W, d.D) * 0.78;
    sun.position.set(-d.W * 0.55, 13, -d.D * 1.05); sun.target.position.set(d.W * 0.1, 0, 0); const sc = sun.shadow.camera; sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.near = 2; sc.far = 50; sc.updateProjectionMatrix();
    I.b.ceil.visible = I.mode !== 'doll'; V.dirty = true;
  }
  const blocked = (ax, az, bx, bz) => I.b.blockers.some(([u0, u1, w0, w1]) => { for (let i = 0; i <= 24; i++) { const x = ax + (bx - ax) * i / 24, z = az + (bz - az) * i / 24; if (x > u0 && x < u1 && z > w0 && z < w1) return true; } return false; });
  function setRoom(k) { if (k !== I.room) { I.room = k; opt.onRoom && opt.onRoom(k); } }
  function goRoom(k, instant) { const s = I.b.spots[k]; if (!s) return; stopTour(); if (I.mode === 'doll') doll(false); const y = yawTo(s[0][0], s[0][1], s[1][0], s[1][1]); if (instant) { I.pos.set(s[0][0], EYE, s[0][1]); I.yaw = y; I.pitch = -0.04; I.goal = null; } else I.goal = { p: new THREE.Vector3(s[0][0], EYE, s[0][1]), yaw: y, pitch: -0.04, fade: blocked(I.pos.x, I.pos.z, s[0][0], s[0][1]) ? performance.now() : 0 }; setRoom(k); V.dirty = true; }
  function cr(p0, p1, p2, p3, t) { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); }
  function startTour() { if (I.mode === 'doll') doll(false); const P = I.b.path, dur = P.map((p, i) => { if (i === P.length - 1) return 0; const q = P[i + 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]), a = Math.abs(Math.atan2(Math.sin(yawTo(q[0], q[1], q[2], q[3]) - yawTo(p[0], p[1], p[2], p[3])), Math.cos(yawTo(q[0], q[1], q[2], q[3]) - yawTo(p[0], p[1], p[2], p[3])))); return Math.max(1.5, d / 1.05, a / 0.55); });
    I.tour = { i: 0, t: 0, dur, P }; I.goal = null; I.pos.set(P[0][0], EYE, P[0][1]); I.yaw = yawTo(P[0][0], P[0][1], P[0][2], P[0][3]); I.pitch = -0.03; opt.onTour && opt.onTour(true); V.dirty = true; }
  function stopTour() { if (I.tour) { I.tour = null; opt.onTour && opt.onTour(false); } }
  function doll(on) { stopTour(); I.mode = on ? 'doll' : 'walk'; I.b.ceil.visible = !on; V.controls.enabled = on; setFov(); const d = I.b.dims; if (on) { V.tw = null; cam.position.set(d.W * 0.25, Math.max(d.W, d.D) * 1.2 + 3, d.D * 0.95 + 5); V.controls.target.set(0, 0.6, 0); V.controls.minDistance = 6; V.controls.maxDistance = 70; V.controls.update(); } else { V.controls.minDistance = 4; V.controls.maxDistance = 260; } opt.onMode && opt.onMode(I.mode); V.dirty = true; }
  let last = 0, fadeEl = V.el.querySelector('.v3-fade');
  function update(t) {
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016); last = t; if (I.mode === 'doll') return;
    if (I.tour) { const T0 = I.tour, P = T0.P; T0.t += dt / T0.dur[T0.i]; if (T0.t >= 1) { T0.t -= 1; T0.i++; if (T0.i >= P.length - 1) { stopTour(); setRoom('bath'); return; } }
      const i = T0.i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], u = T0.t, f = k => cr(a[k], b[k], c[k], d[k], u); const px = f(0), pz = f(1), lx = f(2), lz = f(3), k = 1 - Math.exp(-dt * 5);
      I.pos.x += (px - I.pos.x) * k; I.pos.z += (pz - I.pos.z) * k; const ty = yawTo(I.pos.x, I.pos.z, lx, lz); I.yaw += Math.atan2(Math.sin(ty - I.yaw), Math.cos(ty - I.yaw)) * (1 - Math.exp(-dt * 2.6)); I.pitch += (-0.045 - I.pitch) * k; setRoom(u > 0.5 ? c[4] : b[4]); V.dirty = true; }
    else if (I.goal) { const g = I.goal, k = 1 - Math.exp(-dt * 3.2); if (g.fade) { const e = (t - g.fade) / 1000; if (fadeEl) fadeEl.style.opacity = e < 0.25 ? e / 0.25 : Math.max(0, 1 - (e - 0.3) / 0.35); if (e > 0.25 && !g.done) { g.done = 1; I.pos.copy(g.p); I.yaw = g.yaw; } if (e > 0.7) { I.goal = null; if (fadeEl) fadeEl.style.opacity = 0; } }
      else { I.pos.lerp(g.p, k); if (g.yaw != null) I.yaw += Math.atan2(Math.sin(g.yaw - I.yaw), Math.cos(g.yaw - I.yaw)) * k; if (g.pitch != null) I.pitch += (g.pitch - I.pitch) * k; if (I.pos.distanceTo(g.p) < 0.02) I.goal = null; } V.dirty = true; }
    cam.position.copy(I.pos); cam.rotation.set(I.pitch, I.yaw, 0, 'YXZ');
  }
  /* pointer: drag to look, tap the floor to walk there, wheel or pinch to zoom */
  const pts = new Map(); let down = null, pinch = 0;
  const onDown = e => { if (I.mode === 'doll') return; pts.set(e.pointerId, [e.clientX, e.clientY]); down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 }; if (pts.size === 2) { const a = [...pts.values()]; pinch = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); } if (I.tour) stopTour(); };
  const onMove = e => { if (I.mode === 'doll' || !pts.has(e.pointerId)) return; const p = pts.get(e.pointerId), dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const a = [...pts.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (pinch) { I.fov = clamp((I.fov || cam.fov) * pinch / d, 38, 92); setFov(); } pinch = d; V.dirty = true; return; }
    if (down) down.moved += Math.abs(dx) + Math.abs(dy); const k = 0.0042 * (cam.fov / 66); I.yaw += dx * k; I.pitch = clamp(I.pitch + dy * k, -0.7, 0.6); if (I.goal && !I.goal.fade) { I.goal.yaw = null; I.goal.pitch = null; } V.dirty = true; };
  const onUp = e => { pts.delete(e.pointerId); pinch = 0; if (I.mode === 'doll' || !down) return; if (down.moved < 7 && performance.now() - down.t < 320) { const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam); const fl = I.b.root.getObjectByName('floor'), hit = ray.intersectObject(fl, false)[0];
      if (hit) { let px = hit.point.x, pz = hit.point.z; const d = I.b.dims; px = clamp(px, d.x0 + 0.45, d.x1 - 0.45); pz = clamp(pz, d.zB + 0.45, d.zF - 0.45); if (!blocked(I.pos.x, I.pos.z, px, pz)) { I.goal = { p: new THREE.Vector3(px, EYE, pz), yaw: null, pitch: null }; } else opt.toast && opt.toast('اختر مكاناً يمكن الوصول له مباشرة، أو اختر الغرفة من الأسفل'); } } down = null; };
  const onWheel = e => { if (I.mode === 'doll') return; e.preventDefault(); I.fov = clamp((I.fov || cam.fov) + Math.sign(e.deltaY) * 3, 38, 92); setFov(); V.dirty = true; };
  canvas.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp); canvas.addEventListener('wheel', onWheel, { passive: false });
  I.update = update; I.goRoom = goRoom; I.startTour = startTour; I.stopTour = stopTour; I.doll = doll; I.setFov = setFov; I.blocked = blocked;
  I.setStyle = k => { I.style = k; const keepPos = I.pos.clone(); rebuild(); I.pos.copy(keepPos); };
  I.dispose = () => { canvas.removeEventListener('pointerdown', onDown); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp); canvas.removeEventListener('wheel', onWheel); scene.traverse(o => { o.geometry && o.geometry.dispose(); }); I.b.mats.forEach(m => { m.map && m.map.dispose(); m.dispose(); }); sun.shadow.map && sun.shadow.map.dispose(); cam.near = I.keep.near; V.renderer.toneMappingExposure = I.keep.exp; V.controls.enabled = true; V.controls.minDistance = 4; V.controls.maxDistance = 260; if (fadeEl) fadeEl.style.opacity = 0; };
  V.controls.enabled = false; V.tw = null; V.controls.autoRotate = false; V.renderer.toneMappingExposure = 0.92; rebuild(); setFov(); goRoom('hall', true); I.pos.set(I.b.path[1][0], EYE, I.b.path[1][1]);
  return I;
}

/* أطلس كُن · معرض التأجير من الداخل: كل وحدة تُجهَّز افتراضياً حسب الاستخدام (كافيه، مطعم، متجر، عيادة، مكتب شركة، مساحة عمل).
   الفراغ بأبعاد الوحدة الحقيقية (العرض × العمق × الارتفاع) والأثاث يُوزَّع إجرائياً، فالأعداد (مقاعد، مكاتب، غرف) محسوبة من التوزيع نفسه. تصوّر استرشادي. */
import * as THREE from 'three';

const VER = new URL(import.meta.url).searchParams.get('v') || '1', MOB = () => matchMedia('(max-width:820px)').matches, TL = new THREE.TextureLoader();
const rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const hash = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

export function build(u, kind, onLoad) {
  const scene = new THREE.Scene(), w = u.w - 0.5, d = u.d - 0.4, H = Math.min(u.h - 0.6, 5.2), R = rng(hash(u.id + kind)), disposables = [];
  const texM = (k, rx, ry, col, rough = 0.85) => { const m = new THREE.MeshStandardMaterial({ color: col, roughness: rough }); TL.load(new URL('./tex/' + k + (MOB() ? '-s' : '') + '.jpg?v=' + VER, import.meta.url).href, t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; m.map = t; m.color.set(0xffffff); m.needsUpdate = true; onLoad && onLoad(); }); return m; };
  const S = (c, r = 0.8, mt = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: mt, ...o });
  // palette per use
  const PAL = {
    cafe: { floor: () => texM('oak', w / 2.4, d / 2.4, 0xa9825a, 0.55), wall: 0xefe8dc, accent: 0x21453f, ceil: 0x1d2224, wood: 0x8a5a36, fab: 0xb5683f, metal: 0x1f2326, top: 0xf2efe8 },
    rest: { floor: () => S(0x3b3f44, 0.35, 0.1), wall: 0xe9e1d2, accent: 0x5a2a22, ceil: 0x24201d, wood: 0x5e3b24, fab: 0x7c2f2a, metal: 0xb8894a, top: 0x2a2623 },
    store: { floor: () => S(0xc9c6bf, 0.3, 0.05), wall: 0xf6f5f1, accent: 0x12303a, ceil: 0xf4f4f2, wood: 0xcdb48e, fab: 0x2c3a40, metal: 0x2a2f33, top: 0xffffff },
    clinic: { floor: () => texM('ash', w / 2.6, d / 2.6, 0xd9d2c4, 0.5), wall: 0xf7f8f6, accent: 0x9ccfc6, ceil: 0xffffff, wood: 0xd8c6a6, fab: 0x6fb3a8, metal: 0xc9d0d3, top: 0xffffff },
    office: { floor: () => S(0x56606a, 0.95), wall: 0xf1f1ee, accent: 0x153f52, ceil: 0xf7f7f5, wood: 0xb99468, fab: 0x24566b, metal: 0x23282c, top: 0xf4f2ec },
    work: { floor: () => texM('oak', w / 2.4, d / 2.4, 0xa9825a, 0.6), wall: 0xeee9df, accent: 0xc9a24a, ceil: 0x202527, wood: 0x9b6b40, fab: 0x2f6a5f, metal: 0x1f2326, top: 0xf0ece3 }
  }[kind];
  const M = { wall: S(PAL.wall, 0.95), accent: S(PAL.accent, 0.9), ceil: S(PAL.ceil, 1), wood: S(PAL.wood, 0.6), fab: S(PAL.fab, 0.95), fab2: S(0xd8d2c6, 0.95), metal: S(PAL.metal, 0.4, 0.7), top: S(PAL.top, 0.3, 0.05), white: S(0xf7f7f5, 0.6), dark: S(0x1c2023, 0.6, 0.3), steel: S(0xc7ccd0, 0.28, 0.9), green: S(0x3f7f45, 0.9), pot: S(0xd8d0c2, 0.8), screen: S(0x0e1418, 0.2, 0.4, { emissive: 0x2a5d7a, emissiveIntensity: 0.5 }),
    bulb: S(0xfff0cf, 0.4, 0, { emissive: 0xffdc9a, emissiveIntensity: 2.4 }), panel: S(0xffffff, 0.5, 0, { emissive: 0xffffff, emissiveIntensity: 1.1 }), glass: S(0x9fd0d8, 0.05, 0.1, { transparent: true, opacity: 0.16, depthWrite: false }), frame: S(0x22282c, 0.45, 0.6),
    p: [0xd9534f, 0xf0ad4e, 0x3a87ad, 0x5cb85c, 0xe8e2d0, 0x6f5aa8, 0x2d2d2d, 0xe58c7a].map(c => S(c, 0.7)) };
  // instanced batches: every box, cylinder and ball is one unit shape scaled
  const G = { b: new THREE.BoxGeometry(1, 1, 1), c: new THREE.CylinderGeometry(0.5, 0.5, 1, 18), s: new THREE.SphereGeometry(0.5, 14, 10) }, batch = new Map();
  let F = new THREE.Matrix4();
  const put = (g, mat, sx, sy, sz, x, y, z, ry = 0) => { const k = g + mat.uuid; let a = batch.get(k); if (!a) batch.set(k, a = { g, mat, m: [] }); a.m.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(sx, sy, sz)).premultiply(F)); };
  const box = (mat, sx, sy, sz, x, y, z, ry) => put('b', mat, sx, sy, sz, x, y, z, ry), cyl = (mat, r, h, x, y, z) => put('c', mat, r * 2, h, r * 2, x, y, z), ball = (mat, r, x, y, z, sy = 1) => put('s', mat, r * 2, r * 2 * sy, r * 2, x, y, z);
  const at = (x, z, rot, fn) => { const old = F; F = new THREE.Matrix4().makeRotationY(rot).setPosition(x, 0, z).premultiply(old); fn(); F = old; };
  const plane = (pw, ph, mat, x, y, z, rx, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0, 'YXZ'); m.receiveShadow = true; scene.add(m); return m; };
  const board = (lines, bw, bh, x, y, z, ry, dark = true) => { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * bh / bw); const g = c.getContext('2d'); g.fillStyle = dark ? '#16201f' : '#fbfaf6'; g.fillRect(0, 0, c.width, c.height); g.direction = 'rtl'; g.textAlign = 'center'; g.fillStyle = dark ? '#f1e6c6' : '#1b2a2f'; lines.forEach((t, i) => { g.font = (i ? '500 30px' : '700 46px') + ' "IBM Plex Sans Arabic", system-ui, sans-serif'; g.globalAlpha = i ? 0.8 : 1; g.fillText(t, c.width / 2, 70 + i * 50); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); disposables.push(t); };

  /* furniture */
  const chair = (x, z, r, m = M.wood) => at(x, z, r, () => { box(m, 0.44, 0.05, 0.44, 0, 0.46, 0); box(m, 0.44, 0.42, 0.04, 0, 0.72, -0.2); box(M.metal, 0.04, 0.46, 0.4, -0.19, 0.23, 0); box(M.metal, 0.04, 0.46, 0.4, 0.19, 0.23, 0); });
  const stool = (x, z) => { cyl(M.wood, 0.17, 0.05, x, 0.76, z); cyl(M.metal, 0.025, 0.74, x, 0.37, z); cyl(M.metal, 0.16, 0.02, x, 0.01, z); };
  const tRound = (x, z, r = 0.36) => { cyl(M.top, r, 0.035, x, 0.75, z); cyl(M.metal, 0.035, 0.73, x, 0.37, z); cyl(M.metal, 0.2, 0.02, x, 0.01, z); };
  const tRect = (x, z, lx = 1.2, lz = 0.8, m = M.wood) => { box(m, lx, 0.045, lz, x, 0.75, z); box(M.metal, 0.08, 0.72, 0.08, x - lx * 0.3, 0.36, z); box(M.metal, 0.08, 0.72, 0.08, x + lx * 0.3, 0.36, z); };
  const booth = (x, z, len, r) => at(x, z, r, () => { box(M.fab, len, 0.42, 0.55, 0, 0.24, 0); box(M.fab, len, 0.85, 0.12, 0, 0.72, -0.26); box(M.wood, len, 0.06, 0.6, 0, 0.03, 0); });
  const counter = (x, z, len, r, front = M.wood) => at(x, z, r, () => { box(front, len, 1.02, 0.62, 0, 0.51, 0); box(M.top, len + 0.06, 0.045, 0.72, 0, 1.045, 0.02); box(M.dark, len, 0.1, 0.6, 0, 0.05, 0.02); });
  const sofa = (x, z, len, r, m = M.fab) => at(x, z, r, () => { box(m, len, 0.4, 0.85, 0, 0.26, 0); box(m, len, 0.5, 0.2, 0, 0.62, -0.33); box(m, 0.18, 0.56, 0.85, -len / 2 + 0.09, 0.36, 0); box(m, 0.18, 0.56, 0.85, len / 2 - 0.09, 0.36, 0); });
  const plant = (x, z, s = 1) => { cyl(M.pot, 0.2 * s, 0.4 * s, x, 0.2 * s, z); cyl(M.wood, 0.03, 0.7 * s, x, 0.7 * s, z); ball(M.green, 0.42 * s, x, 1.25 * s, z, 1.15); ball(M.green, 0.3 * s, x + 0.2 * s, 1.0 * s, z + 0.1, 1); ball(M.green, 0.28 * s, x - 0.18 * s, 1.5 * s, z - 0.08, 1); };
  const pendant = (x, z, y = 2.3, r = 0.2, m = M.metal) => { box(M.dark, 0.012, H - y - 0.1, 0.012, x, (H + y) / 2 + 0.05, z); cyl(m, r, 0.22, x, y + 0.11, z); ball(M.bulb, r * 0.42, x, y + 0.02, z); };
  const panelLight = (x, z, lx = 1.2, lz = 0.3) => box(M.panel, lx, 0.03, lz, x, H - 0.02, z);
  const products = (len, y, zc, depth = 0.3) => { for (let x = -len / 2 + 0.14; x < len / 2 - 0.1;) { const pw = 0.12 + R() * 0.16, ph = 0.16 + R() * 0.16; if (R() > 0.12) box(M.p[(R() * M.p.length) | 0], pw, ph, depth * 0.6, x + pw / 2, y + ph / 2, zc); x += pw + 0.03 + R() * 0.05; } };
  const shelfWall = (x, z, len, r, h = 2.3) => at(x, z, r, () => { box(M.white, len, h, 0.04, 0, h / 2, -0.17); for (let i = 0; i < 5; i++) { const y = 0.25 + i * (h - 0.4) / 4.4; box(M.wood, len, 0.03, 0.34, 0, y, 0); if (i < 5) products(len, y + 0.015, 0.02); } });
  const gondola = (x, z, len, r) => at(x, z, r, () => { box(M.white, len, 1.45, 0.05, 0, 0.73, 0); box(M.dark, len, 0.12, 0.8, 0, 0.06, 0); for (let i = 0; i < 4; i++) { const y = 0.14 + i * 0.36; box(M.white, len, 0.025, 0.78, 0, y, 0); products(len, y + 0.013, 0.2); products(len, y + 0.013, -0.2); } });
  const desk = (x, z, r, mon = true) => at(x, z, r, () => { box(M.top, 1.4, 0.03, 0.7, 0, 0.74, 0); box(M.metal, 0.04, 0.72, 0.6, -0.66, 0.36, 0); box(M.metal, 0.04, 0.72, 0.6, 0.66, 0.36, 0); if (mon) { box(M.screen, 0.56, 0.33, 0.025, 0, 1.08, -0.18); box(M.dark, 0.05, 0.16, 0.05, 0, 0.84, -0.2); box(M.dark, 0.3, 0.012, 0.11, 0, 0.762, 0.08); } box(M.dark, 0.46, 0.07, 0.46, 0, 0.48, 0.55); box(M.dark, 0.44, 0.5, 0.06, 0, 0.8, 0.77); cyl(M.metal, 0.03, 0.42, 0, 0.23, 0.55); cyl(M.metal, 0.26, 0.03, 0, 0.02, 0.55); });
  const wallSeg = (x0, z0, x1, z1, h = H, m = M.wall, t = 0.1) => { const L = Math.hypot(x1 - x0, z1 - z0); box(m, L, h, t, (x0 + x1) / 2, h / 2, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0)); };
  const glassSeg = (x0, z0, x1, z1, h = 2.6) => { const L = Math.hypot(x1 - x0, z1 - z0), ry = -Math.atan2(z1 - z0, x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; box(M.glass, L, h, 0.03, cx, h / 2, cz, ry); box(M.frame, L, 0.06, 0.06, cx, h, cz, ry); box(M.frame, L, 0.05, 0.06, cx, 0.03, cz, ry); for (let i = 0; i <= Math.round(L / 1.4); i++) { const k = i / Math.round(L / 1.4); box(M.frame, 0.05, h, 0.06, x0 + (x1 - x0) * k, h / 2, z0 + (z1 - z0) * k, ry); } };
  const rug = (x, z, lx, lz, m) => box(m, lx, 0.015, lz, x, 0.01, z);
  const art = (x, y, z, ry, n = 3) => { for (let i = 0; i < n; i++) at(x, z, ry, () => { box(M.dark, 0.74, 0.94, 0.03, (i - (n - 1) / 2) * 0.95, y, 0); box(M.p[(i * 3 + 1) % M.p.length], 0.62, 0.82, 0.035, (i - (n - 1) / 2) * 0.95, y, 0.004); }); };

  const up0 = () => u.floor === 1;
  /* shell */
  const floor = plane(w, d, PAL.floor(), 0, 0, 0, -Math.PI / 2);
  plane(w, H, M.wall, 0, H / 2, -d / 2, 0, 0); plane(d, H, M.wall, -w / 2, H / 2, 0, 0, Math.PI / 2); plane(d, H, kind === 'store' ? M.wall : M.accent, w / 2, H / 2, 0, 0, -Math.PI / 2);
  plane(w, d, M.ceil, 0, H, 0, Math.PI / 2).receiveShadow = false;
  box(M.wall, w, 0.1, 0.02, 0, 0.05, -d / 2 + 0.012); // skirting
  // glass front with door, sign band above
  const fz = d / 2, gh = Math.min(H - 0.5, 3.6), doorX = Math.min(w / 2 - 1.2, w * 0.28);
  box(M.glass, w, gh, 0.03, 0, gh / 2, fz); box(M.frame, w, 0.08, 0.1, 0, gh, fz); box(M.frame, w, 0.1, 0.1, 0, 0.05, fz); box(M.wall, w, H - gh, 0.12, 0, gh + (H - gh) / 2, fz);
  for (let i = 0, n = Math.max(2, Math.round(w / 2)); i <= n; i++) box(M.frame, 0.06, gh, 0.1, -w / 2 + i * w / n, gh / 2, fz);
  box(M.frame, 0.07, 2.4, 0.12, doorX - 0.95, 1.2, fz); box(M.frame, 0.07, 2.4, 0.12, doorX + 0.95, 1.2, fz); box(M.frame, 1.9, 0.07, 0.12, doorX, 2.4, fz); box(M.steel, 0.03, 0.5, 0.05, doorX - 0.12, 1.1, fz + 0.06); box(M.steel, 0.03, 0.5, 0.05, doorX + 0.12, 1.1, fz + 0.06);
  plane(500, 500, S(0xc9b48c, 1), 0, up0() ? -5.7 : -0.08, 0, -Math.PI / 2);
  // outside: walkway, parking, a few cars (seen through the glass)
  const up = u.floor === 1; plane(w + 30, up ? 2.6 : 4.2, texM('paver', (w + 30) / 2.2, up ? 1.2 : 2, 0xbfb6a6), 0, -0.02, fz + (up ? 1.3 : 2.1), -Math.PI / 2);
  if (up) { box(M.glass, w + 30, 1.05, 0.04, 0, 0.55, fz + 2.5); box(M.frame, w + 30, 0.05, 0.06, 0, 1.08, fz + 2.5); plane(120, 60, texM('asphalt', 26, 13, 0x3a3d40), 0, -5.6, fz + 32, -Math.PI / 2); }
  else { plane(120, 50, texM('asphalt', 26, 11, 0x3a3d40), 0, -0.03, fz + 29, -Math.PI / 2); for (let i = -3; i <= 3; i++) { box(M.white, 0.12, 0.02, 5, i * 2.7 + 1.35, 0, fz + 7.6); if ((i + 4) % 3) { box(M.p[(i + 9) % M.p.length], 1.85, 0.72, 4.3, i * 2.7, 0.62, fz + 7.6); box(M.dark, 1.62, 0.56, 2.1, i * 2.7, 1.26, fz + 7.4); } } }

  /* fit-outs */
  const stats = [], bd = Math.min(4.6, d * 0.26), zb = -d / 2 + bd, x0 = -w / 2, x1 = w / 2; let seats = 0;
  const backOfHouse = (label) => { wallSeg(x0, zb, x1 - 1.6, zb); wallSeg(x1 - 0.5, zb, x1, zb); box(M.wall, 1.1, H - 2.2, 0.1, x1 - 1.05, 2.2 + (H - 2.2) / 2, zb); box(M.wood, 0.05, 2.2, 0.95, x1 - 1.58, 1.1, zb - 0.5); if (label) board([label], 1.3, 0.34, x1 - 1.05, 2.42, zb + 0.06, 0, false); };
  const tables2 = (xa, xb, za, zc, sx = 1.9, sz = 1.9) => { for (let x = xa + 0.7; x <= xb - 0.7; x += sx) for (let z = za + 0.7; z <= zc - 0.7; z += sz) { tRound(x, z); chair(x - 0.62, z, Math.PI / 2); chair(x + 0.62, z, -Math.PI / 2); seats += 2; } };
  const tables4 = (xa, xb, za, zc, m) => { for (let x = xa + 1; x <= xb - 1; x += 2.5) for (let z = za + 1; z <= zc - 1; z += 2.3) { tRect(x, z, 1.25, 0.85, m); chair(x - 0.32, z - 0.72, 0); chair(x + 0.32, z - 0.72, 0); chair(x - 0.32, z + 0.72, Math.PI); chair(x + 0.32, z + 0.72, Math.PI); seats += 4; } };

  if (kind === 'cafe') {
    backOfHouse('التحضير والمخزن'); const cl = Math.min(w - 3.2, 6.5), cx = x0 + 0.9 + cl / 2;
    counter(cx, zb + 1.5, cl, 0, M.accent); box(M.steel, 0.7, 0.42, 0.5, cx - cl / 2 + 0.7, 1.28, zb + 1.5); box(M.steel, 0.3, 0.5, 0.3, cx - cl / 2 + 1.6, 1.32, zb + 1.5); box(M.glass, 1.5, 0.42, 0.5, cx + cl / 2 - 1, 1.28, zb + 1.55); box(M.top, 1.5, 0.03, 0.5, cx + cl / 2 - 1, 1.5, zb + 1.55); for (let i = 0; i < 5; i++) ball(M.p[1], 0.07, cx + cl / 2 - 1.5 + i * 0.24, 1.15, zb + 1.55, 0.6);
    box(M.wood, cl, 0.04, 0.3, cx, 1.9, zb + 0.2); box(M.wood, cl, 0.04, 0.3, cx, 2.35, zb + 0.2); for (let i = 0; i < cl / 0.3; i++) cyl(M.p[(i * 5) % M.p.length], 0.05, 0.16, cx - cl / 2 + 0.2 + i * 0.3, 2.0, zb + 0.2);
    board(['قائمة المشروبات', 'قهوة مختصة · شاي · عصائر', 'مخبوزات اليوم'], Math.min(3.4, cl * 0.6), 1.2, cx, Math.min(H - 0.9, 3.3), zb + 0.07, 0);
    for (let x = cx - cl / 2 + 0.8; x < cx + cl / 2; x += 1.3) pendant(x, zb + 1.6, 2.25, 0.16, M.wood);
    const bl = Math.max(2, fz - 1.2 - (zb + 3.4)); booth(x1 - 0.36, (fz - 1.2 + zb + 3.4) / 2, bl, -Math.PI / 2); for (let z = zb + 4; z < fz - 1.4; z += 1.5) { tRound(x1 - 1.05, z, 0.3); chair(x1 - 1.7, z, Math.PI / 2); seats += 2; }
    tables2(x0 + 0.4, x1 - 2.6, zb + 3.2, fz - 2.2); const hb = Math.min(w * 0.4, 3.6); box(M.wood, hb, 0.05, 0.4, x0 + 0.8 + hb / 2, 1.05, fz - 0.4); for (let x = x0 + 1.1; x < x0 + 0.8 + hb; x += 0.7) { stool(x, fz - 0.85); seats++; }
    plant(x0 + 0.5, zb + 0.6 + 2.6, 1.1); plant(x1 - 0.6, fz - 0.7); art(x0 + 0.03, 1.8, (zb + fz) / 2, Math.PI / 2, 3); for (let x = x0 + 2; x < x1 - 2; x += 3) for (let z = zb + 4; z < fz - 1; z += 3.2) pendant(x, z, 2.5, 0.22);
    stats.push(seats + ' مقعد', 'بار قهوة ' + cl.toFixed(1) + ' م', 'تحضير ومخزن ' + Math.round(w * bd) + ' م²');
  } else if (kind === 'rest') {
    backOfHouse('المطبخ'); const pl = Math.min(w - 2.6, 7); box(M.steel, pl, 0.9, 0.7, x0 + 0.6 + pl / 2, 0.45, zb + 0.5); box(M.steel, pl, 0.04, 0.4, x0 + 0.6 + pl / 2, 1.45, zb + 0.4); box(M.dark, pl, 0.5, 0.9, x0 + 0.6 + pl / 2, H - 0.6, zb + 0.6); for (let x = x0 + 1; x < x0 + pl; x += 1.1) pendant(x, zb + 0.75, 1.9, 0.13, M.metal);
    board(['المطبخ المفتوح'], 2.4, 0.5, x0 + 0.6 + pl / 2, 2.2, zb + 0.07, 0);
    const z0 = zb + 2.6, bl = Math.max(2.4, fz - 1.4 - z0); booth(x0 + 0.36, z0 + bl / 2, bl, Math.PI / 2); for (let z = z0 + 0.9; z < z0 + bl - 0.5; z += 2.1) { tRect(x0 + 1.15, z, 0.8, 1.2, M.top); chair(x0 + 1.9, z - 0.3, -Math.PI / 2, M.fab); chair(x0 + 1.9, z + 0.3, -Math.PI / 2, M.fab); seats += 4; }
    tables4(x0 + 2.6, x1 - 0.3, z0, fz - 1.2, M.top); counter(doorX + (doorX > 0 ? -2 : 2), fz - 1.3, 1.1, Math.PI, M.accent);
    plant(x1 - 0.6, zb + 0.7 + 2.4, 1.2); plant(x0 + 0.6, fz - 0.7, 1.1); art(x1 - 0.03, 1.9, (z0 + fz) / 2, -Math.PI / 2, 4); for (let x = x0 + 3.6; x < x1 - 1; x += 2.5) for (let z = z0 + 1; z < fz - 1; z += 2.3) pendant(x, z, 2.2, 0.2, M.metal);
    stats.push(seats + ' مقعد', 'مطبخ ' + Math.round(w * bd) + ' م²', 'صالة ' + Math.round(w * (d - bd)) + ' م²');
  } else if (kind === 'store') {
    backOfHouse('المخزن'); let sm = 0; const zl = fz - 3 - (zb + 0.5), zc = (fz - 3 + zb + 0.5) / 2;
    shelfWall(x0 + 0.2, zc, zl, Math.PI / 2); shelfWall(x1 - 0.2, zc, zl, -Math.PI / 2); shelfWall(-0.9, zb + 0.22, Math.max(2, w - 4.4), 0); sm += zl * 2 + Math.max(2, w - 4.4);
    for (let x = x0 + 2.6; x <= x1 - 2.6; x += 2.3) { gondola(x, zc - 0.4, Math.max(2.4, zl - 2.6), Math.PI / 2); sm += Math.max(2.4, zl - 2.6) * 2; }
    counter(doorX > 0 ? x0 + 1.9 : x1 - 1.9, fz - 1.6, 2.2, Math.PI, M.accent); box(M.screen, 0.4, 0.3, 0.03, doorX > 0 ? x0 + 1.5 : x1 - 1.5, 1.24, fz - 1.6);
    for (let x = -w / 2 + 2.4; x < w / 2 - 2; x += 3.4) if (Math.abs(x - doorX) > 1.6) { box(M.white, 1.5, 0.75, 0.9, x, 0.38, fz - 1.1); at(x, fz - 1.1, 0, () => { products(1.4, 0.76, 0.18); products(1.4, 0.76, -0.18); }); }
    board(['علامتك هنا'], Math.min(3, w - 5), 0.7, -0.9, Math.min(H - 0.5, 2.95), zb + 0.07, 0, false);
    for (let x = x0 + 1.4; x < x1 - 0.6; x += 2.3) for (let z = zb + 1.4; z < fz - 0.6; z += 2.4) panelLight(x, z);
    stats.push(Math.round(sm) + ' متر عرض', 'صالة بيع ' + Math.round(w * (d - bd)) + ' م²', 'مخزن ' + Math.round(w * bd) + ' م²');
  } else if (kind === 'clinic') {
    const zr = fz - Math.min(5.2, d * 0.34), cw = 1.7, nx = Math.max(1, Math.floor((w - cw) / 3.1)), rw = (w - cw) / nx, nz = Math.max(1, Math.floor((zr + d / 2) / 3.9)), rd = (zr + d / 2) / nz; let rooms = 0;
    counter(x0 + 2.2, zr + 1.4, 2.6, 0, M.white); box(M.accent, 2.6, 0.5, 0.03, x0 + 2.2, 0.6, zr + 1.72); box(M.screen, 0.5, 0.3, 0.03, x0 + 1.7, 1.24, zr + 1.3); board(['الاستقبال'], 1.8, 0.45, x0 + 2.2, 2.3, zr + 0.07, 0, false);
    for (let i = 0, n = Math.min(8, Math.floor((w - 5.4) / 0.62)); i < n; i++) { chair(x1 - 0.7 - i * 0.62, fz - 0.9, Math.PI, M.fab); seats++; } tRect(x1 - 1.6, fz - 2.2, 0.9, 0.5, M.top); for (let z = zr + 0.7; z < fz - 1.6; z += 0.62) { chair(x1 - 0.45, z, -Math.PI / 2, M.fab); seats++; } plant(x0 + 0.6, fz - 0.7, 1.1); plant(x1 - 0.5, zr + 0.6, 1);
    const xc = x1 - cw; wallSeg(x0, zr, xc, zr); wallSeg(xc, zr, xc, -d / 2 + 0.01 + 0, H); // corridor wall is rebuilt with door gaps below
    for (let j = 0; j < nz; j++) { const za = -d / 2 + j * rd, zbb = za + rd; if (j) wallSeg(x0, za, xc, za, H);
      for (let i = 0; i < nx; i++) { const xa = x0 + i * rw, xb = xa + rw; if (i) wallSeg(xa, za, xa, zbb, H); rooms++;
        at((xa + xb) / 2, (za + zbb) / 2, 0, () => { box(M.white, 0.68, 0.5, 1.9, -rw / 2 + 0.6, 0.3, -0.2); box(M.fab, 0.64, 0.1, 1.86, -rw / 2 + 0.6, 0.6, -0.2); box(M.white, 0.5, 0.08, 0.36, -rw / 2 + 0.6, 0.69, -0.95); box(M.white, 0.9, 0.9, 0.45, rw / 2 - 0.75, 0.45, -rd / 2 + 0.34); box(M.steel, 0.9, 0.03, 0.47, rw / 2 - 0.75, 0.915, -rd / 2 + 0.34); box(M.white, 0.9, 0.6, 0.3, rw / 2 - 0.75, 1.9, -rd / 2 + 0.25); cyl(M.fab, 0.19, 0.06, 0.1, 0.48, 0.2); cyl(M.metal, 0.025, 0.46, 0.1, 0.24, 0.2); });
        desk((xa + xb) / 2 + 0.2, zbb - 0.75, Math.PI); panelLight((xa + xb) / 2, (za + zbb) / 2, 0.6, 0.6); } }
    for (let j = 0; j < nz; j++) { const zd = -d / 2 + j * rd + rd - 0.75; box(M.wood, 0.06, 2.15, 0.9, xc + 0.02, 1.08, zd); box(M.steel, 0.03, 0.03, 0.12, xc + 0.07, 1.05, zd - 0.32); }
    for (let z = -d / 2 + 1.2; z < zr; z += 2.4) panelLight(xc + cw / 2, z, 0.3, 1.2); for (let x = x0 + 1.6; x < x1; x += 2.6) panelLight(x, (zr + fz) / 2, 1.2, 0.3);
    art(x0 + 0.03, 1.7, zr + 2.6, Math.PI / 2, 2);
    stats.push(rooms + ' غرف كشف', seats + ' مقاعد انتظار', 'استقبال وممر ' + cw.toFixed(1) + ' م');
  } else if (kind === 'office') {
    let desks = 0; const zr = fz - 3.4, mz = Math.min(4.6, d * 0.28), zm = -d / 2 + mz, mw = Math.min(w * 0.55, 5.6);
    counter(doorX > 0 ? x0 + 2 : x1 - 2, zr + 1.2, 2.4, 0, M.accent); board(['اسم شركتك'], 2.6, 0.7, doorX > 0 ? x0 + 2 : x1 - 2, 2.2, zr - 0.0 + 0.07 - 0.0, 0, false); sofa(doorX > 0 ? x1 - 1.6 : x0 + 1.6, fz - 1, 2.2, Math.PI, M.fab); tRound(doorX > 0 ? x1 - 1.6 : x0 + 1.6, fz - 2.1, 0.3); plant(doorX > 0 ? x1 - 0.5 : x0 + 0.5, fz - 2.6, 1.2);
    wallSeg(doorX > 0 ? x0 : x1 - 4.2, zr, doorX > 0 ? x0 + 4.2 : x1, zr, 2.7, M.accent);
    glassSeg(x0 + 0.02, zm, x0 + mw, zm); glassSeg(x0 + mw, zm, x0 + mw, -d / 2 + 1.1); box(M.wood, mw - 1.8, 0.05, 1.3, x0 + mw / 2, 0.75, -d / 2 + mz / 2); box(M.metal, mw - 2.6, 0.7, 0.1, x0 + mw / 2, 0.36, -d / 2 + mz / 2); for (let x = x0 + 1.3; x < x0 + mw - 1; x += 0.75) { chair(x, -d / 2 + mz / 2 - 1, 0, M.fab); chair(x, -d / 2 + mz / 2 + 1, Math.PI, M.fab); } box(M.screen, 1.5, 0.85, 0.04, x0 + mw / 2, 1.7, -d / 2 + 0.06); panelLight(x0 + mw / 2, -d / 2 + mz / 2, 1.8, 0.3);
    if (w - mw > 3.2) { glassSeg(x0 + mw + 1.2, zm, x1 - 0.02, zm); desk((x0 + mw + x1) / 2 + 0.3, -d / 2 + 1.5, 0); desks++; box(M.wood, 1.6, 1.9, 0.38, x1 - 0.95, 0.95, -d / 2 + 0.22); chair((x0 + mw + x1) / 2, -d / 2 + mz - 0.9, Math.PI, M.fab); }
    for (let z = zm + 1.9; z <= zr - 1.6; z += 3.3) for (let x = x0 + 1.9; x <= x1 - 1.7; x += 3.5) { desk(x - 0.72, z - 0.37, Math.PI); desk(x + 0.72, z - 0.37, Math.PI); desk(x - 0.72, z + 0.37, 0); desk(x + 0.72, z + 0.37, 0); box(M.fab, 2.9, 0.42, 0.04, x, 0.98, z); desks += 4; panelLight(x, z, 2.4, 0.2); }
    plant(x1 - 0.5, zm + 0.7, 1.2); art(x1 - 0.03, 1.8, (zm + zr) / 2, -Math.PI / 2, 3); rug(doorX > 0 ? x1 - 1.6 : x0 + 1.6, fz - 1.7, 3, 2.4, M.fab2);
    stats.push(desks + ' مكتب', 'قاعة اجتماعات ' + Math.floor((mw - 1.6) / 0.75) * 2 + ' مقعد', 'استقبال وانتظار');
  } else { // shared workspace
    const zm = -d / 2 + Math.min(3.4, d * 0.2); let n = 0;
    for (let i = 0, k = Math.max(1, Math.floor((w * 0.5) / 1.3)); i < k; i++) { const bx = x0 + 0.75 + i * 1.3; wallSeg(bx - 0.6, -d / 2 + 1.3, bx - 0.6, -d / 2 + 0.05, 2.3, M.accent, 0.06); wallSeg(bx + 0.6, -d / 2 + 1.3, bx + 0.6, -d / 2 + 0.05, 2.3, M.accent, 0.06); box(M.accent, 1.26, 0.06, 1.3, bx, 2.3, -d / 2 + 0.68); box(M.glass, 1.14, 2.2, 0.03, bx, 1.1, -d / 2 + 1.3); box(M.top, 1.1, 0.03, 0.4, bx, 0.75, -d / 2 + 0.3); stool(bx, -d / 2 + 0.75); n++; }
    const cl = Math.min(w * 0.4, 4); counter(x1 - 0.5 - cl / 2, -d / 2 + 0.45, cl, 0, M.wood); box(M.steel, 0.5, 0.4, 0.4, x1 - 0.5 - cl / 2, 1.27, -d / 2 + 0.45); board(['قهوة ومشروبات'], Math.min(2.6, cl), 0.5, x1 - 0.5 - cl / 2, 2.2, -d / 2 + 0.07, 0);
    for (let x = x0 + 2.2; x <= x1 - 1.8; x += 3.6) { const tl = Math.min(6.2, fz - 5.4 - zm - 1.2); if (tl < 2) break; const zc = zm + 1.4 + tl / 2; box(M.wood, 1.3, 0.05, tl, x, 0.75, zc); box(M.metal, 0.9, 0.72, 0.08, x, 0.36, zc - tl / 2 + 0.4); box(M.metal, 0.9, 0.72, 0.08, x, 0.36, zc + tl / 2 - 0.4); for (let z = zc - tl / 2 + 0.5; z <= zc + tl / 2 - 0.4; z += 0.85) { chair(x - 0.95, z, Math.PI / 2, M.fab); chair(x + 0.95, z, -Math.PI / 2, M.fab); seats += 2; } for (let z = zc - tl / 2 + 0.9; z < zc + tl / 2; z += 1.7) pendant(x, z, 2.1, 0.24, M.accent); }
    sofa(x0 + 1.8, fz - 3.4, 2.4, 0, M.fab); sofa(x0 + 0.6, fz - 2.1, 2, Math.PI / 2, M.fab); tRound(x0 + 1.9, fz - 2.1, 0.42); rug(x0 + 1.8, fz - 2.3, 3.4, 2.8, M.fab2); seats += 5;
    const hb = Math.min(w * 0.45, 4.5); box(M.wood, hb, 0.05, 0.45, x1 - 0.6 - hb / 2, 1.05, fz - 0.45); for (let x = x1 - 0.4 - hb + 0.4; x < x1 - 0.7; x += 0.7) { stool(x, fz - 0.95); seats++; }
    plant(x1 - 0.5, fz - 2.2, 1.3); plant(x0 + 0.5, zm + 1.6, 1.2); plant(0, fz - 0.8, 1); art(x1 - 0.03, 1.9, 0, -Math.PI / 2, 4);
    stats.push(seats + ' مقعد عمل', n + ' كبائن اتصال', 'ركن قهوة وجلسة');
  }

  // flush batches
  batch.forEach(a => { const m = new THREE.InstancedMesh(G[a.g], a.mat, a.m.length); a.m.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = !a.mat.transparent && a.mat !== M.panel && a.mat !== M.bulb; m.receiveShadow = !a.mat.transparent; m.frustumCulled = false; if (a.mat.transparent) m.renderOrder = 3; scene.add(m); });

  // light
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb7a58c, kind === 'cafe' || kind === 'rest' || kind === 'work' ? 0.55 : 0.85));
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.4); sun.position.set(w * 0.35, 9, fz + 9); sun.target.position.set(-w * 0.1, 0, 0); sun.castShadow = true; sun.shadow.mapSize.setScalar(MOB() ? 1024 : 2048); const sc = sun.shadow.camera, r = Math.max(w, d) * 0.75; sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 1; sc.far = 60; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target);
  const nl = Math.min(MOB() ? 3 : 5, Math.max(2, Math.round(w * d / 55))); for (let i = 0; i < nl; i++) { const l = new THREE.PointLight(kind === 'clinic' || kind === 'store' || kind === 'office' ? 0xffffff : 0xffd9a8, 26, Math.max(w, d), 1.8); l.position.set((nl > 2 && i % 2 ? 0.22 : -0.22) * w * (nl > 2 ? 1 : 0), H - 0.5, -d / 2 + (i + 0.5) * d / nl); scene.add(l); }

  const views = { door: [[doorX * 0.6 + (doorX > 0 ? -0.6 : 0.6), 1.65, fz - 0.7], [-doorX * 0.5, 1.15, -d * 0.2]], back: [[-w * 0.22, 1.7, zb + (kind === 'clinic' || kind === 'office' || kind === 'work' ? -bd + 1.4 : 0.9)], [w * 0.08, 1.2, fz]], side: [[x0 + 0.7, 1.75, d * 0.12], [x1, 1.1, -d * 0.12]], doll: [[w * 0.5 + 2.5, Math.max(w, d) * 0.72 + 2, d * 0.42 + 3], [0, 0.4, -d * 0.04]] };
  return { scene, stats, views, size: [w, d, H], dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { o.material.map && o.material.map.dispose(); o.material.dispose(); } }); disposables.forEach(t => t.dispose()); } };
}

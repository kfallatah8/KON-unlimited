/* أطلس كُن · معرض التأجير: مجمع تجاري (بلازا) ثلاثي الأبعاد، كل وحدة بمساحتها وواجهتها وإيجارها وحالتها.
   نموذج تجريبي يُبنى إجرائياً على الجهاز. بيانات الوحدات في UNITS: نفس الشكل الذي نستقبله من جدول المالك. */
import * as THREE from 'three';
import { OrbitControls } from './vendor/three/OrbitControls.js';

const VER = new URL(import.meta.url).searchParams.get('v') || '1', MOB = () => matchMedia('(max-width:820px)').matches;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nf = v => Math.round(v).toLocaleString('en-US'), n1 = v => (Math.round(v * 10) / 10).toString();
const ST = { available: ['متاحة', 0x2fd6bd], reserved: ['محجوزة', 0xf2b441], leased: ['مؤجرة', 0x8a97a0] };
const ACT = { fnb: 'مطاعم وكافيهات', retail: 'تجزئة وخدمات', office: 'مكاتب', clinic: 'عيادات' };
const PLAZA = { name: 'بلازا الواحة', place: 'شمال جدة · على طريق 40 م', parking: 96 };
let P = null;
const USES = { cafe: 'كافيه', rest: 'مطعم', store: 'متجر', clinic: 'عيادة', office: 'مكتب شركة', work: 'مساحة عمل مشتركة' }, FIT = ['يحتاج تعديلات', 'ممكن', 'الأنسب'];
function suggest(u) {
  const g = u.floor === 0, fnb = u.feat.some(f => f.includes('مطعم')), out = u.feat.some(f => f.includes('جلسات')), big = u.area > 300;
  const L = [
    ['cafe', g ? (fnb || out ? 2 : 1) : 0, g ? (fnb ? 'تمديدات المطعم جاهزة والواجهة على المواقف' : out ? 'زاوية بجلسات خارجية' : 'واجهة زجاجية كاملة، وتُضاف تمديدات التحضير') : 'الدور الأول أضعف لحركة المشاة ولا توجد تمديدات تحضير'],
    ['rest', g && fnb ? 2 : g ? 1 : 0, g && fnb ? 'مصيدة دهون وتمديدات مطعم موجودة' : g ? 'يلزم إضافة مصيدة دهون وتهوية مطبخ' : 'لا تمديدات مطعم ولا تهوية مطبخ في الدور الأول'],
    ['store', g ? 2 : 1, g ? (big ? 'مساحة وارتفاع يناسبان سوبرماركت أو معرضاً' : 'واجهة ' + n1(u.w) + ' م ولوحة على المواقف') : 'يناسب متجراً يُقصد بالموعد أكثر من المارّة'],
    ['clinic', g ? 1 : 2, g ? 'ممكن، وإيجار الأرضي أعلى من حاجة العيادة' : 'هدوء ومصعد وإيجار أقل. يلزم ترخيص وزارة الصحة'],
    ['office', g ? 1 : 2, g ? 'ممكن كمكتب مبيعات يستقبل العملاء من الشارع' : 'تكييف مركزي ومصعد ومواقف مشتركة'],
    ['work', g ? 1 : 2, g ? 'ممكن مع ركن قهوة على الواجهة' : 'عمق ' + n1(u.d) + ' م يتسع لطاولات مشتركة وكبائن اتصال']
  ].map(x => ({ k: x[0], fit: x[1], why: x[2] }));
  const own = { fnb: ['cafe', 'rest'], retail: ['store'], office: ['office', 'work'], clinic: ['clinic'] }[u.act] || [];
  return L.sort((a, b) => b.fit - a.fit || own.indexOf(b.k) - own.indexOf(a.k) || 0).sort((a, b) => b.fit - a.fit || (own.includes(b.k) ? 1 : 0) - (own.includes(a.k) ? 1 : 0));
}

/* ---------- sample units (the owner's sheet has exactly these columns) ---------- */
function units() {
  const U = [], GH = 5.4, UH = 4.0, w1 = 58 / 7, w2 = 42 / 5;
  const gT = [['fnb', 'كافيه', 2350], ['retail', 'صيدلية', 1900], ['retail', 'اتصالات', 1750], ['fnb', 'مطعم', 2100], ['retail', 'مغسلة', 1600], ['retail', 'بصريات', 1700], ['fnb', 'مخبز وحلويات', 2050], ['retail', 'حلاق', 1650], ['fnb', 'عصائر', 2000], ['retail', 'عطور', 1800], ['retail', 'مستلزمات أطفال', 1700], ['fnb', 'مطعم', 2150]];
  const uT = [['clinic', 'عيادة أسنان', 880], ['office', 'مكتب محاماة', 720], ['office', 'مكتب هندسي', 700], ['clinic', 'مركز جلدية', 900], ['office', 'مكتب عقاري', 740], ['office', 'شركة تقنية', 760], ['clinic', 'علاج طبيعي', 850], ['office', 'مكتب محاسبة', 710], ['office', 'وكالة سفر', 730], ['clinic', 'مختبر', 860], ['office', 'مكتب استشارات', 750], ['office', 'مركز تدريب', 690]];
  const stG = ['leased', 'available', 'leased', 'reserved', 'available', 'leased', 'available', 'leased', 'available', 'leased', 'reserved', 'available'];
  const stU = ['available', 'leased', 'available', 'leased', 'available', 'reserved', 'leased', 'available', 'available', 'leased', 'available', 'leased'];
  let g = 0, u = 0;
  const add = (o, t, st) => { const area = Math.round(o.w * o.d); U.push({ ...o, area, act: t[0], tenant: t[1], rate: t[2], rent: Math.round(area * t[2] / 500) * 500, status: st }); };
  for (let i = 0; i < 7; i++) { const cx = -32 + w1 * (i + 0.5); add({ id: 'G-' + String(g + 1).padStart(2, '0'), floor: 0, w: w1, d: 18, h: GH, x: cx, z: -20, rot: 0, feat: ['واجهة زجاجية كاملة', 'لوحة 7 م', i % 3 === 0 ? 'تمديدات مطعم ومصيدة دهون' : 'عداد كهرباء مستقل'] }, gT[g], stG[g]); g++;
    add({ id: 'F-' + String(u + 1).padStart(2, '0'), floor: 1, w: w1, d: 15.4, h: UH, x: cx, z: -20, rot: 0, feat: ['مصعد ودرج', 'تكييف مركزي', 'إطلالة على الواجهة'] }, uT[u], stU[u]); u++; }
  for (let i = 0; i < 5; i++) { const cz = -20 + w2 * (i + 0.5); add({ id: 'G-' + String(g + 1).padStart(2, '0'), floor: 0, w: w2, d: 18, h: GH, x: -32, z: cz, rot: 1, feat: ['واجهة زجاجية كاملة', 'لوحة 7 م', i === 4 ? 'زاوية على الشارع وجلسات خارجية' : 'مواقف أمام المحل'] }, gT[g], stG[g]); g++;
    add({ id: 'F-' + String(u + 1).padStart(2, '0'), floor: 1, w: w2, d: 15.4, h: UH, x: -32, z: cz, rot: 1, feat: ['مصعد ودرج', 'تكييف مركزي', 'دورات مياه مشتركة'] }, uT[u], stU[u]); u++; }
  add({ id: 'A-01', floor: 0, w: 24, d: 18, h: 8.2, x: 38, z: -20, rot: 0, anchor: true, feat: ['وحدة رئيسية', 'رصيف تحميل خلفي', 'ارتفاع 8 م', 'لوحة على الواجهة واللوحة الرئيسية'] }, ['retail', 'سوبرماركت', 720], 'leased');
  add({ id: 'D-01', floor: 0, w: 14, d: 12, h: 5, x: 37, z: 20, rot: 0, pad: true, feat: ['مسار طلبات السيارات', 'مبنى مستقل على الشارع', 'جلسات خارجية', 'تمديدات مطعم ومصيدة دهون'] }, ['fnb', 'مطعم طلبات سيارات', 2600], 'available');
  U.forEach(x => { if (x.status !== 'leased') x.tenant = null; });
  return U;
}

/* ---------- drawing helpers ---------- */
const TL = new THREE.TextureLoader();
function tex(k, rx, ry, col) { const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.92 }); TL.load(new URL('./tex/' + k + (MOB() ? '-s' : '') + '.jpg?v=' + VER, import.meta.url).href, t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; m.map = t; m.color.set(0xffffff); m.needsUpdate = true; if (P) P.dirty = true; }); return m; }
function box(w, h, d, m, x, y, z, o = {}) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = o.cast !== false; b.receiveShadow = true; return b; }
function sign(text, sub, w, kind) { // kind: tenant | free | reserved
  const c = document.createElement('canvas'); c.width = 768; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = kind === 'free' ? '#0d3b3a' : kind === 'reserved' ? '#3a2c0b' : '#f4f1ea'; g.fillRect(0, 0, 768, 128);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = kind === 'free' ? '#f1d893' : kind === 'reserved' ? '#ffd98a' : '#1d2b30';
  g.font = '700 62px "IBM Plex Sans Arabic", system-ui, sans-serif'; g.fillText(text, 384, sub ? 52 : 66); if (sub) { g.font = '500 30px "IBM Plex Sans Arabic", system-ui, sans-serif'; g.globalAlpha = .85; g.fillText(sub, 384, 102); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.12, roughness: 0.6 }); m.userData.sign = true;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, w * 128 / 768), m);
}
function tag(text, gold) { const c = document.createElement('canvas'), g = c.getContext('2d'), F = '600 44px "IBM Plex Sans Arabic", system-ui, sans-serif'; g.font = F; const w = Math.ceil(g.measureText(text).width) + 60; c.width = w; c.height = 88; g.font = F; g.fillStyle = gold ? 'rgba(40,30,8,.9)' : 'rgba(6,30,32,.88)'; g.beginPath(); g.roundRect(3, 5, w - 6, 78, 24); g.fill(); g.strokeStyle = gold ? 'rgba(232,206,140,.95)' : 'rgba(95,227,210,.9)'; g.lineWidth = 3; g.stroke(); g.fillStyle = gold ? '#fff3cf' : '#eafffb'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(text, w / 2, 46);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(0.95 * w / 88, 0.95, 1); s.renderOrder = 5; return s; }

/* ---------- the plaza ---------- */
function buildScene(U) {
  const R = new THREE.Group(), GH = 5.4, UH = 4.0, TOP = GH + UH + 1;
  const M = {
    wall: tex('plaster', 3, 3, 0xe9e4d8), stone: tex('stone', 1, 3, 0xb8a98c), asph: tex('asphalt', 22, 12, 0x3a3d40), road: tex('asphalt', 40, 4, 0x34373a), pave: tex('paver', 30, 6, 0xbfb6a6), sand: tex('sand', 40, 40, 0xcdb891),
    dark: new THREE.MeshStandardMaterial({ color: 0x23292c, roughness: 0.6, metalness: 0.3 }), frame: new THREE.MeshStandardMaterial({ color: 0x2b3236, roughness: 0.45, metalness: 0.6 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x1d3540, roughness: 0.08, metalness: 0.85, emissive: 0xffd9a0, emissiveIntensity: 0.0, envMapIntensity: 1.4 }),
    rail: new THREE.MeshStandardMaterial({ color: 0x9fd0d8, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.28 }), slab: new THREE.MeshStandardMaterial({ color: 0xf3f1ec, roughness: 0.8 }),
    line: new THREE.MeshBasicMaterial({ color: 0xf2f2ee }), kerb: new THREE.MeshStandardMaterial({ color: 0xc9c5bb, roughness: 0.9 }), grass: tex('grass', 6, 2, 0x4c8a3c), wood: tex('wood', 2, 1, 0x8a5a36),
    trunk: new THREE.MeshStandardMaterial({ color: 0x7a5a3c, roughness: 1 }), leaf: new THREE.MeshStandardMaterial({ color: 0x3f7d3a, roughness: 0.9, side: THREE.DoubleSide }), lamp: new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffe2a0, emissiveIntensity: 0 })
  };
  const add = o => (R.add(o), o);
  // ground, street, parking, walk
  const sand = add(new THREE.Mesh(new THREE.CircleGeometry(700, 40), M.sand)); sand.rotation.x = -Math.PI / 2; sand.position.y = -0.06; sand.receiveShadow = true;
  add(box(240, 0.1, 15, M.road, 0, -0.02, 39, { cast: false })); for (let x = -114; x < 116; x += 9) add(box(4, 0.02, 0.18, M.line, x, 0.045, 39, { cast: false }));
  add(box(112, 0.1, 62, M.asph, -1, 0, -1, { cast: false })); add(box(84, 0.16, 4.2, M.pave, 10, 0.06, -17.9, { cast: false })); add(box(4.2, 0.16, 44, M.pave, -29.9, 0.06, 1, { cast: false }));
  add(box(112, 0.3, 1.6, M.grass, -1, 0.12, 30.6, { cast: false })); add(box(12, 0.12, 6, M.asph, -6, 0.0, 32, { cast: false }));
  // parking bays
  const bay = (x0, x1, z, len) => { for (let x = x0; x <= x1 + 0.01; x += 2.7) add(box(0.12, 0.02, len, M.line, x, 0.07, z, { cast: false })); };
  bay(-24, 24, -12.6, 5.2); bay(-22, 22, 1.5, 10.4); add(box(44.2, 0.02, 0.12, M.line, 0, 0.07, 1.5, { cast: false })); bay(-24, 22, 25.6, 5.2);
  // cars
  const carG = new THREE.BoxGeometry(1.85, 0.72, 4.4), cabG = new THREE.BoxGeometry(1.62, 0.56, 2.1), cols = [0xf3f3f1, 0x1c1f22, 0x8d9499, 0xb9202a, 0x23406b, 0xd8d2c4, 0x5b6166];
  const spots = []; for (let x = -24 + 1.35; x < 24; x += 2.7) spots.push([x, -12.6], [x, 25.6]); for (let x = -22 + 1.35; x < 22; x += 2.7) spots.push([x, -1.2], [x, 4.2]);
  spots.forEach((s, i) => { if ((i * 7 + 3) % 5 > 2) return; const cm = new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.35, metalness: 0.55 }); const b = new THREE.Mesh(carG, cm); b.position.set(s[0], 0.62, s[1]); b.castShadow = true; add(b); const c = new THREE.Mesh(cabG, M.dark); c.position.set(s[0], 1.28, s[1] + ((i % 2) ? 0.25 : -0.25)); c.castShadow = true; add(c); });
  // palms and lamps
  const palm = (x, z, h = 7) => { const g = new THREE.Group(), t = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, h, 7), M.trunk); t.position.y = h / 2; t.castShadow = true; g.add(t); for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 3.4, 1, 4), M.leaf), a = i / 9 * Math.PI * 2; const pos = f.geometry.attributes.position; for (let k = 0; k < pos.count; k++) { const yy = pos.getY(k) + 1.7; pos.setZ(k, -0.16 * yy * yy); } f.geometry.computeVertexNormals(); f.position.y = h; f.rotation.set(-1.02, a, 0, 'YXZ'); f.castShadow = true; g.add(f); } g.position.set(x, 0, z); add(g); };
  for (let x = -50; x <= 52; x += 12.8) palm(x, 30.6, 6.5 + (Math.abs(x) % 3) * 0.4);
  const lampAt = (x, z) => { add(box(0.16, 8, 0.16, M.frame, x, 4, z)); add(box(2.2, 0.12, 0.3, M.frame, x, 8, z)); add(box(0.7, 0.1, 0.34, M.lamp, x - 0.8, 7.9, z, { cast: false })); add(box(0.7, 0.1, 0.34, M.lamp, x + 0.8, 7.9, z, { cast: false })); };
  [[-12, 1.5], [12, 1.5], [-12, -8], [12, -8], [-12, 22], [12, 22]].forEach(p => lampAt(p[0], p[1]));
  // building masses
  add(box(58, GH + UH, 17.9, M.wall, -3, (GH + UH) / 2, -29.05)); add(box(58.4, 1, 18.3, M.slab, -3, GH + UH + 0.5, -29)); // main wing
  add(box(17.9, GH + UH, 60, M.wall, -41.05, (GH + UH) / 2, -8)); add(box(18.3, 1, 60.4, M.slab, -41, GH + UH + 0.5, -8)); // west wing + core
  add(box(24, 8.2, 17.9, M.wall, 38, 4.1, -29.05)); add(box(24.4, 0.9, 18.3, M.dark, 38, 8.65, -29)); // anchor
  add(box(6, TOP + 2.2, 6, M.stone, -35, (TOP + 2.2) / 2, -23)); const core = sign('مصعد · درج · مصلى', null, 5, 'tenant'); core.position.set(-35, 3.6, -19.95); add(core); // core tower
  // galleries (canopy for the ground shops, corridor for the upper floor)
  add(box(58, 0.3, 2.8, M.slab, -3, GH + 0.05, -18.6)); add(box(2.8, 0.3, 42, M.slab, -30.6, GH + 0.05, 1)); add(box(58, 1.05, 0.06, M.rail, -3, GH + 0.75, -17.25, { cast: false })); add(box(0.06, 1.05, 42, M.rail, -29.25, GH + 0.75, 1, { cast: false }));
  add(box(58, 0.25, 3, M.slab, -3, GH + UH + 0.1, -18.5)); add(box(3, 0.25, 42, M.slab, -30.5, GH + UH + 0.1, 1));
  for (let i = 0; i <= 7; i++) add(box(0.28, GH + UH, 0.28, M.frame, -32 + i * 58 / 7, (GH + UH) / 2, -17.35)); for (let i = 1; i <= 5; i++) add(box(0.28, GH + UH, 0.28, M.frame, -29.35, (GH + UH) / 2, -20 + i * 42 / 5));
  // pad building with drive-thru lane
  add(box(14, 5, 11.9, M.wall, 37, 2.5, 13.95)); add(box(14.6, 0.5, 12.5, M.dark, 37, 5.25, 14)); add(box(15.4, 0.22, 3, M.wood, 37, 3.5, 21.4)); add(box(3.4, 0.03, 30, M.pave, 46.6, 0.06, 13, { cast: false })); add(box(0.8, 3.2, 0.25, M.dark, 44.6, 1.6, 26)); const dt = sign('طلبات السيارات', null, 2.6, 'free'); dt.position.set(44.6, 2.6, 26.14); add(dt);
  // pylon sign on the street
  add(box(3.2, 11, 0.7, M.dark, -16, 5.5, 31)); const py = sign(PLAZA.name, null, 2.9, 'free'); py.position.set(-16, 9.9, 31.36); add(py);
  U.filter(u => u.status === 'leased').slice(0, 7).forEach((u, i) => { const s = sign(u.tenant, null, 2.7, 'tenant'); s.position.set(-16, 8.9 - i * 0.62, 31.36); s.scale.y = 1.15; add(s); });
  // shopfronts
  const picks = [], tags = new THREE.Group(), tint = new THREE.Group(); tags.visible = false; tint.visible = false; R.add(tags, tint);
  U.forEach(u => {
    const g = new THREE.Group(), y0 = u.floor ? GH + 0.2 : 0, w = u.w, h = u.h, up = u.floor === 1;
    g.position.set(u.x, y0, u.z); g.rotation.y = u.rot ? Math.PI / 2 : 0;
    if (u.pad) g.position.set(u.x, 0, u.z);
    const gh = up ? 2.3 : h - 1.75, gy = up ? 1.0 : 0.18;
    const gl = new THREE.Mesh(new THREE.BoxGeometry(w - 0.7, gh, 0.1), M.glass.clone()); gl.position.set(0, gy + gh / 2, 0.06); g.add(gl); u.glass = gl.material;
    g.add(box(0.5, up ? h - 0.2 : h, 0.5, up ? M.wall : M.stone, -w / 2, (up ? h - 0.2 : h) / 2, 0.12)); g.add(box(0.5, up ? h - 0.2 : h, 0.5, up ? M.wall : M.stone, w / 2, (up ? h - 0.2 : h) / 2, 0.12));
    const nm = Math.max(2, Math.round((w - 0.7) / 2.1)); for (let i = 1; i < nm; i++) g.add(box(0.07, gh, 0.14, M.frame, -(w - 0.7) / 2 + i * (w - 0.7) / nm, gy + gh / 2, 0.1, { cast: false }));
    g.add(box(w - 0.7, 0.1, 0.16, M.frame, 0, gy + gh, 0.1, { cast: false })); g.add(box(w - 0.7, 0.16, 0.2, M.frame, 0, gy, 0.1, { cast: false }));
    if (!up) { g.add(box(1.9, 2.5, 0.16, M.frame, 0, 1.4, 0.1, { cast: false })); const d = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.3, 0.18), M.glass); d.position.set(0, 1.35, 0.11); g.add(d); g.add(box(w - 0.5, 1.2, 0.3, M.dark, 0, h - 0.95, 0.16)); }
    else g.add(box(1.05, 2.2, 0.12, M.wood, w / 2 - 1.4, 1.1, 0.08, { cast: false }));
    const kind = u.status === 'leased' ? 'tenant' : u.status === 'available' ? 'free' : 'reserved', txt = u.status === 'leased' ? u.tenant : u.status === 'available' ? 'للإيجار' : 'محجوزة';
    const sg = sign(txt, u.id + ' · ' + nf(u.area) + ' م²', up ? Math.min(3.6, w - 3.4) : Math.min(u.anchor ? 11 : 6.2, w - 1.4), kind); sg.position.set(up ? -0.8 : 0, up ? 3.55 : h - 0.95, up ? 0.07 : 0.33); if (up) sg.scale.multiplyScalar(0.7); g.add(sg);
    if (u.pad) { const s2 = sign(txt, u.id, 5, kind); s2.rotation.y = Math.PI / 2; s2.position.set(7.02, 3.9, -6); g.add(s2); }
    const pk = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, h - 0.1, 1.8), new THREE.MeshBasicMaterial({ color: ST[u.status][1], transparent: true, opacity: 0.38, depthWrite: false })); pk.position.set(0, h / 2, -0.4); pk.userData.id = u.id; g.add(pk); pk.visible = false; picks.push(pk); u.pick = pk;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(w, h, 2.4), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, h / 2, 0); hit.userData.id = u.id; g.add(hit); u.hit = hit;
    const tg = tag(`${n1(u.w)} × ${n1(u.d)} م · ${nf(u.area)} م²`, u.status === 'available'); const lp = new THREE.Vector3(0, up ? 0.5 : 1.0, 1.2); g.updateMatrix(); lp.applyMatrix4(g.matrix); tg.position.copy(lp); tags.add(tg);
    const ed = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, u.pad ? u.d : 3)), new THREE.LineBasicMaterial({ color: 0xffd36b })); ed.position.set(0, h / 2, u.pad ? -u.d / 2 : -1.2); ed.visible = false; g.add(ed); u.edge = ed;
    u.g = g; R.add(g);
  });
  R.traverse(o => { if (o.isMesh && o.material && o.material.userData && o.material.userData.sign) o.castShadow = false; });
  return { R, M, tags, U };
}

/* ---------- light presets ---------- */
const MODES = { day: { sky: 'day', u: .5986, dir: [-0.42, 0.78, 0.5], sun: 5.2, col: 0xfff4e2, hemi: 0.5, exp: 0.62, bg: 1.12, env: 0.95, glow: 0, lamp: 0 }, eve: { sky: 'sunset', u: .6042, dir: [-0.82, 0.2, 0.52], sun: 2.3, col: 0xffb27a, hemi: 0.3, exp: 0.7, bg: 1.3, env: 0.7, glow: 1.5, lamp: 3 } };
const SKYC = {};
function light(mode) {
  const L = MODES[mode], d = new THREE.Vector3(...L.dir).normalize(); P.mode = mode;
  P.sun.position.copy(d).multiplyScalar(160); P.sun.intensity = L.sun; P.sun.color.set(L.col); P.hemi.intensity = L.hemi; P.renderer.toneMappingExposure = L.exp;
  P.b.U.forEach(u => { u.glass.emissiveIntensity = L.glow * (u.status === 'leased' ? 0.9 : 0.25); }); P.b.M.glass.emissiveIntensity = L.glow * 0.6; P.b.M.lamp.emissiveIntensity = L.lamp;
  P.b.R.traverse(o => { if (o.isMesh && o.material.userData && o.material.userData.sign) o.material.emissiveIntensity = mode === 'eve' ? 0.95 : 0.12; });
  const use = t => { if (!P || P.mode !== mode) return; P.scene.background = t; P.scene.backgroundRotation.y = P.scene.environmentRotation.y = (L.u - .5) * 2 * Math.PI - Math.atan2(d.z, d.x); P.scene.backgroundIntensity = L.bg; P.scene.environmentIntensity = L.env; if (P.envRT) P.envRT.dispose(); P.envRT = P.pmrem.fromEquirectangular(t); P.scene.environment = P.envRT.texture; P.dirty = true; };
  if (SKYC[L.sky]) use(SKYC[L.sky]); else TL.load(new URL('./sky/' + L.sky + (MOB() ? '-s' : '') + '.jpg?v=' + VER, import.meta.url).href, t => { t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; SKYC[L.sky] = t; use(t); });
  P.scene.fog.color.set(mode === 'eve' ? 0xc9b49c : 0xcbd6df); P.dirty = true;
}

/* ---------- UI ---------- */
const money = v => nf(v) + ' ر.س';
function listHTML() {
  const f = P.f, L = P.b.U.filter(u => (f.st === 'all' || u.status === f.st) && (f.act === 'all' || u.act === f.act)).sort((a, b) => (a.status === 'available' ? 0 : 1) - (b.status === 'available' ? 0 : 1) || a.rent - b.rent);
  P.b.U.forEach(u => { u.dim = !L.includes(u); }); paint();
  return L.length ? L.map(u => `<button class="plz-u" data-u="${u.id}"><i class="plz-dot plz-${u.status}"></i><span><b>${u.id}</b> ${u.tenant ? esc(u.tenant) : ACT[u.act]}<small>${u.floor ? 'الدور الأول' : u.pad ? 'مبنى مستقل' : 'أرضي'} · ${nf(u.area)} م² · واجهة ${n1(u.w)} م</small></span><em>${u.status === 'leased' ? ST.leased[0] : nf(u.rent) + '<small> ر.س/سنة</small>'}</em></button>`).join('') : '<p class="plz-empty">لا توجد وحدات بهذه الشروط. غيّر التصفية.</p>';
}
function panelHTML() {
  const U = P.b.U, av = U.filter(u => u.status === 'available'), gla = U.reduce((s, u) => s + u.area, 0), occ = U.filter(u => u.status === 'leased').reduce((s, u) => s + u.area, 0) / gla, f = P.f;
  const chips = (key, o) => Object.entries(o).map(([k, v]) => `<button class="chip${f[key] === k ? ' on' : ''}" data-f="${key}:${k}">${v}</button>`).join('');
  return `<div class="plz-kpis"><div><b>${av.length}</b><span>وحدة متاحة</span></div><div><b>${nf(Math.min(...av.map(u => u.rent)))}</b><span>يبدأ الإيجار السنوي</span></div><div><b>${Math.round(occ * 100)}%</b><span>نسبة الإشغال</span></div></div>
    <div class="plz-fl"><div class="chips">${chips('st', { all: 'الكل', available: 'المتاح', reserved: 'المحجوز', leased: 'المؤجر' })}</div><div class="chips">${chips('act', { all: 'كل الأنشطة', ...ACT })}</div></div>
    <div class="plz-list">${listHTML()}</div>
    <div class="plz-own"><b>عندك بلازا أو مجمع تجاري؟</b><span>نبني مجمعك هكذا من المخطط وجدول الوحدات، ويصير لكل وحدة رابط يرسله فريق التأجير.</span><a class="btn o s" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('أرغب بعرض وحدات مجمعي التجاري بالأبعاد الثلاثة على أطلس كُن\n' + location.origin + location.pathname + '#plaza')}">اطلب عرض مجمعك</a></div>
    <p class="plz-note">نموذج تجريبي: المجمع والوحدات والأسعار للعرض فقط، وليست عرضاً عقارياً قائماً.</p>`;
}
function cardHTML(u) {
  const link = location.origin + location.pathname + '#plaza=' + u.id, row = (k, v) => `<div><span>${k}</span><b>${v}</b></div>`;
  const wa = `${PLAZA.name} · وحدة ${u.id}: ${nf(u.area)} م²، واجهة ${n1(u.w)} م، ${u.floor ? 'الدور الأول' : 'أرضي'}، الإيجار ${nf(u.rent)} ر.س سنوياً\n${link}`;
  return `<button class="plz-back" data-back>→ كل الوحدات</button>
    <div class="plz-hd"><div><h3>وحدة ${u.id}</h3><span>${u.tenant ? esc(u.tenant) + ' · ' : ''}${ACT[u.act]} · ${u.floor ? 'الدور الأول' : u.pad ? 'مبنى مستقل على الشارع' : 'الدور الأرضي'}</span></div><i class="plz-pill plz-${u.status}">${ST[u.status][0]}</i></div>
    <div class="plz-price"><div><span>الإيجار السنوي</span><b>${u.status === 'leased' ? 'مؤجرة' : money(u.rent)}</b></div><div><span>سعر المتر</span><b>${nf(u.rate)} ر.س/م²</b></div></div>
    <div class="plz-grid">${row('المساحة', nf(u.area) + ' م²')}${row('عرض الواجهة', n1(u.w) + ' م')}${row('العمق', n1(u.d) + ' م')}${row('ارتفاع السقف', n1(u.h - 0.6) + ' م')}${row('النشاط المناسب', ACT[u.act])}${row('المواقف', PLAZA.parking + ' موقف مشترك')}</div>
    <div class="plz-feat">${u.feat.map(x => `<span>${esc(x)}</span>`).join('')}</div>
    <div class="plz-in"><b>ادخل الوحدة وجرّب استخدامها</b><span>نجهّزها لك افتراضياً بأبعادها الحقيقية</span><div class="plz-uses">${suggest(u).map(x => `<button class="plz-use plz-fit${x.fit}" data-in="${x.k}" title="${esc(x.why)}"><b>${USES[x.k]}</b><small>${FIT[x.fit]}</small></button>`).join('')}</div></div>
    ${u.status === 'leased' ? '<p class="plz-note">هذه الوحدة مؤجرة. سجّل اهتمامك لنبلغك إذا توفرت أو توفر ما يشبهها.</p>' : ''}
    <form class="plz-form" data-lead="${u.id}"><input name="n" placeholder="الاسم" required autocomplete="name"><input name="p" placeholder="رقم الجوال" required inputmode="tel" autocomplete="tel" pattern="[0-9+ ]{9,15}"><button class="btn p" type="submit">${u.status === 'leased' ? 'سجّل اهتمامي' : 'اطلب معاينة الوحدة'}</button></form>
    <div class="plz-acts"><a class="btn o s" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(wa)}">واتساب</a><button class="btn o s" data-copy="${esc(link)}">انسخ رابط الوحدة</button><button class="btn o s" data-face>شاهد الواجهة</button></div>`;
}
function paint() { if (!P) return; P.b.U.forEach(u => { u.pick.visible = P.tint || (P.sel === u.id); u.pick.material.opacity = u.dim && P.sel !== u.id ? 0.08 : P.sel === u.id ? 0.3 : 0.4; u.edge.visible = P.sel === u.id; }); P.dirty = true; }
function render() { const el = P.el.querySelector('#plzBody'), u = P.sel && P.b.U.find(x => x.id === P.sel); el.innerHTML = u ? cardHTML(u) : panelHTML(); el.scrollTop = 0; paint(); head(); }
function head() {
  if (!P) return; const el = P.el, t = el.querySelector('#plzHt'); if (!t) return; const u = P.sel && P.b.U.find(x => x.id === P.sel), f = P.f;
  const L = P.b.U.filter(x => x.status !== 'leased' && (f.st === 'all' || x.status === f.st) && (f.act === 'all' || x.act === f.act)).sort((a, b) => a.rent - b.rent);
  t.textContent = u ? `وحدة ${u.id} · ${u.tenant || ACT[u.act]}` : `${L.length} وحدة للتأجير`;
  el.querySelector('#plzHs').textContent = u ? `${u.status === 'leased' ? 'مؤجرة' : money(u.rent) + ' سنوياً'} · ${nf(u.area)} م²` : (P.snap ? 'اختر وحدة من القائمة أو اضغط عليها في المجسم' : 'اسحب للأعلى أو اختر وحدة من الشريط');
  const qk = el.querySelector('#plzQuick'); qk.innerHTML = L.map(x => `<button class="plz-q${x.id === P.sel ? ' on' : ''}" data-u="${x.id}"><i class="plz-dot plz-${x.status}"></i><b>${x.id}</b><small>${nf(Math.round(x.rent / 1000))} ألف</small></button>`).join('');
  const on = qk.querySelector('.on'); if (on) qk.scrollLeft = on.offsetLeft - qk.clientWidth / 2 + on.offsetWidth / 2;
  el.querySelector('#plzTg').setAttribute('aria-expanded', P.snap ? 'true' : 'false');
}
function sheetH(i) { const el = P.el, pn = el.querySelector('.plz-panel'), H = el.clientHeight, pad = parseFloat(getComputedStyle(pn).paddingBottom) || 0; return [el.querySelector('#plzHead').offsetHeight + pad, Math.round(H * 0.52), Math.max(Math.round(H * 0.52), H - 148)][i]; }
function snap(i) { if (!P) return; P.snap = i; P.el.dataset.snap = i; P.el.querySelector('.plz-panel').classList.remove('plz-drag'); head(); P.size(); }
function fly(pos, tgt, ms = 1300) { P.tw = { p0: P.camera.position.clone(), t0: P.controls.target.clone(), p1: pos, t1: tgt, s: performance.now(), ms }; }
function face(u, ms) { const up = u.floor === 1, n = u.rot ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1), c = new THREE.Vector3(u.x, (up ? 5.6 : 0) + u.h / 2, u.z), dist = (MOB() ? 28 : 17) + u.w * 0.55; fly(c.clone().addScaledVector(n, dist).add(new THREE.Vector3(u.rot ? 0 : 5, up ? 5 : 4.5, u.rot ? 5 : 0)), c, ms); }
function select(id, quiet) { const u = P.b.U.find(x => x.id === id); P.sel = u ? u.id : null; render(); if (u) { face(u); if (MOB() && !P.snap) snap(1); } if (!quiet) try { history.replaceState(null, '', u ? '#plaza=' + u.id : '#plaza'); } catch (e) {} try { window.track && u && track('plaza_unit', { id: u.id }); } catch (e) {} }
const VIEWS = { hero: [[44, 34, 74], [-2, 3, -6]], front: [[-2, 13, 58], [-2, 5, -18]], top: [[-2, 128, 8], [-2, 0, -4]], west: [[36, 16, 4], [-30, 5, 1]] };

let inMod = null;
async function enterIn(id, kind) {
  const u = P.b.U.find(x => x.id === id); if (!u || !USES[kind]) return; const el = P.el;
  try { inMod = inMod || await import('./plaza-in.js?v=' + VER); } catch (e) { inMod = null; window.toast && toast('تعذر فتح الوحدة من الداخل. حاول مرة ثانية'); return; }
  if (!P) return; const first = !P.in; if (P.in) P.in.b.dispose(); else P.out = { p: P.camera.position.clone(), t: P.controls.target.clone(), near: P.camera.near, fov: P.camera.fov, min: P.controls.minDistance, max: P.controls.maxDistance, pol: P.controls.maxPolarAngle };
  const b = inMod.build(u, kind, () => { if (P) P.dirty = true; }); b.scene.background = P.scene.background; b.scene.backgroundRotation.copy(P.scene.backgroundRotation); b.scene.backgroundIntensity = P.scene.backgroundIntensity; b.scene.environment = P.scene.environment; b.scene.environmentRotation.copy(P.scene.environmentRotation); b.scene.environmentIntensity = 0.5;
  P.in = { u, kind, b }; P.tw = null; el.classList.add('plz-inside'); P.camera.near = 0.08; P.camera.fov = MOB() ? 78 : 66; P.controls.minDistance = 0.4; P.controls.maxDistance = Math.max(b.size[0], b.size[1]) * 2.2 + 12; P.controls.maxPolarAngle = Math.PI / 2 + 0.25; P.size();
  const sg = suggest(u).find(x => x.k === kind), link = location.origin + location.pathname + '#plaza=' + u.id + '.' + kind;
  el.querySelector('#plzIn').hidden = false; el.querySelector('#plzIn').innerHTML = `<div class="plz-intop glass"><div class="plz-inh"><b>وحدة ${u.id} من الداخل · ${USES[kind]}</b><span>${n1(u.w)} × ${n1(u.d)} م · ${nf(u.area)} م² · ارتفاع ${n1(b.size[2])} م</span></div><div class="chips">${suggest(u).map(x => `<button class="chip${x.k === kind ? ' on' : ''}" data-in="${x.k}">${USES[x.k]}${x.fit === 2 ? ' ★' : ''}</button>`).join('')}</div></div>
    <div class="plz-infoot glass"><div class="plz-stats">${b.stats.map(t => `<span>${esc(t)}</span>`).join('')}</div><p><i class="plz-pill plz-fitp${sg.fit}">${FIT[sg.fit]}</i> ${esc(sg.why)}</p><div class="chips"><button class="chip on" data-iv="door">من المدخل</button><button class="chip" data-iv="back">نحو الواجهة</button><button class="chip" data-iv="side">جانبي</button><button class="chip" data-iv="doll">مقطع علوي</button><button class="chip" data-copy="${esc(link)}">انسخ الرابط</button><button class="btn p s" data-out>العودة للمجمع</button></div><small>تجهيز استرشادي بأبعاد الوحدة الحقيقية يوضح الإمكانية، وليس تصميماً معتمداً.</small></div>`;
  const V = b.views.door; if (first) { P.camera.position.set(...V[0]); P.controls.target.set(...V[1]); P.camera.position.z += 2.5; } fly(new THREE.Vector3(...V[0]), new THREE.Vector3(...V[1]), first ? 1600 : 900); P.dirty = true;
  try { history.replaceState(null, '', '#plaza=' + u.id + '.' + kind); window.track && track('plaza_inside', { id: u.id, use: kind }); } catch (e) {}
}
function exitIn() {
  if (!P || !P.in) return; const u = P.in.u; P.in.b.scene.background = null; P.in.b.scene.environment = null; P.in.b.dispose(); P.in = null; P.el.classList.remove('plz-inside'); const o = P.out; P.el.querySelector('#plzIn').hidden = true; P.el.querySelector('#plzIn').innerHTML = '';
  P.camera.near = o.near; P.camera.fov = o.fov; P.controls.minDistance = o.min; P.controls.maxDistance = o.max; P.controls.maxPolarAngle = o.pol; P.tw = null; P.camera.position.copy(o.p); P.controls.target.copy(o.t); P.size(); P.dirty = true;
  try { history.replaceState(null, '', '#plaza=' + u.id); } catch (e) {}
}
export function open(unit) {
  if (P) { if (unit) { const [id, use] = String(unit).split('.'); if (P.in) exitIn(); select(id, true); if (use && USES[use]) enterIn(id, use); } return; }
  const el = document.getElementById('plz') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'plz' })); el.className = 'v3d plz'; el.hidden = false; document.body.classList.add('v3d-on');
  el.innerHTML = `<canvas id="plzCanvas"></canvas>
    <div class="v3-top"><div class="v3-ttl glass"><b>${PLAZA.name} · معرض التأجير</b><span>${PLAZA.place} · نموذج تجريبي</span></div><button class="v3-x glass" id="plzX" aria-label="إغلاق">✕</button></div>
    <aside class="plz-panel glass"><div class="plz-head" id="plzHead"><i class="plz-handle"></i><div class="plz-hrow"><div class="plz-ht"><b id="plzHt"></b><span id="plzHs"></span></div><button class="plz-tg" id="plzTg" aria-label="توسيع أو طي القائمة"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg></button></div><div class="plz-quick" id="plzQuick"></div></div><div id="plzBody"></div></aside>
    <div class="plz-inui" id="plzIn" hidden></div>
    <div class="plz-bar glass"><button class="chip on" data-v="hero">عام</button><button class="chip" data-v="front">الواجهة</button><button class="chip" data-v="west">الجناح الغربي</button><button class="chip" data-v="top">علوي</button><i></i><button class="chip" id="plzTint">ألوان الحالة</button><button class="chip" id="plzDims">الأبعاد والمساحات</button><button class="chip" id="plzEve">مساءً</button></div>`;
  const canvas = el.querySelector('#plzCanvas'), mob = MOB();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfd3e6); scene.fog = new THREE.Fog(0xcbd6df, 260, 900);
  const camera = new THREE.PerspectiveCamera(mob ? 52 : 40, 1, 0.5, 2500); camera.position.set(60, 80, 130);
  const controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxPolarAngle = Math.PI / 2 - 0.04; controls.minDistance = 10; controls.maxDistance = 260; controls.target.set(-2, 3, -6);
  const hemi = new THREE.HemisphereLight(0xd6e6ff, 0xb9a686, 0.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 5); sun.castShadow = true; sun.shadow.mapSize.setScalar(mob ? 2048 : 4096); const sc = sun.shadow.camera; sc.left = -90; sc.right = 90; sc.top = 70; sc.bottom = -70; sc.near = 20; sc.far = 400; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06; scene.add(sun, sun.target);
  const b = buildScene(units()); scene.add(b.R);
  P = { el, renderer, scene, camera, controls, hemi, sun, b, pmrem: new THREE.PMREMGenerator(renderer), f: { st: 'all', act: 'all' }, sel: null, tint: false, dirty: true, q: 0, snap: 0, vis: 0 };
  const size = () => { const w = el.clientWidth, h = el.clientHeight, pn = el.querySelector('.plz-panel'); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, [1.5, 1.25, 1][P.q])); renderer.setSize(w, h, false); camera.aspect = w / h;
    if (w > 820) { pn.style.height = ''; P.vis = 0; } else if (!pn.classList.contains('plz-drag')) { P.vis = sheetH(P.snap); pn.style.height = P.vis + 'px'; }
    if (P.in) camera.clearViewOffset(); else if (w > 820) camera.setViewOffset(w, h, Math.min(200, w * 0.14), 0, w, h); else camera.setViewOffset(w, h, 0, Math.min(P.vis, h * 0.56) * 0.46, w, h); camera.updateProjectionMatrix(); P.dirty = true; }; P.size = size; addEventListener('resize', size); size();
  controls.addEventListener('change', () => { P.dirty = true; }); controls.addEventListener('start', () => { P.tw = null; });
  light('day'); render(); fly(new THREE.Vector3(...VIEWS.hero[0]), new THREE.Vector3(...VIEWS.hero[1]), 2600); el.dataset.snap = 0; size();
  // picking
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(); let dn = null;
  canvas.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 7) return; const r = canvas.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(v2, camera); const h = ray.intersectObjects(P.b.U.map(u => u.hit), false)[0]; if (h) select(h.object.userData.id); });
  el.addEventListener('click', e => {
    const t = e.target, q = s => t.closest(s); let x;
    if ((x = q('[data-in]'))) return enterIn(P.sel || (P.in && P.in.u.id), x.dataset.in);
    if (q('[data-out]')) return exitIn();
    if ((x = q('[data-iv]'))) { const V = P.in.b.views[x.dataset.iv]; P.el.querySelectorAll('[data-iv]').forEach(c => c.classList.toggle('on', c === x)); return fly(new THREE.Vector3(...V[0]), new THREE.Vector3(...V[1]), 1500); }
    if (q('#plzX')) return P.in ? exitIn() : close();
    if ((x = q('[data-u]'))) return select(x.dataset.u);
    if (q('[data-back]')) return select(null);
    if ((x = q('[data-f]'))) { const [k, v] = x.dataset.f.split(':'); P.f[k] = v; if (!P.tint && (P.f.st !== 'all' || P.f.act !== 'all')) { P.tint = true; el.querySelector('#plzTint').classList.add('on'); } return render(); }
    if ((x = q('[data-v]'))) { el.querySelectorAll('[data-v]').forEach(c => c.classList.toggle('on', c === x)); const V = VIEWS[x.dataset.v]; return fly(new THREE.Vector3(...V[0]), new THREE.Vector3(...V[1])); }
    if ((x = q('#plzTint'))) { P.tint = !P.tint; x.classList.toggle('on', P.tint); return paint(); }
    if ((x = q('#plzDims'))) { b.tags.visible = !b.tags.visible; x.classList.toggle('on', b.tags.visible); P.dirty = true; return; }
    if ((x = q('#plzEve'))) { const eve = P.mode !== 'eve'; x.classList.toggle('on', eve); return light(eve ? 'eve' : 'day'); }
    if (q('[data-face]')) { const u = b.U.find(z => z.id === P.sel); u && face(u); if (MOB()) snap(0); return; }
    if ((x = q('[data-copy]'))) { const s = x.dataset.copy; (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(() => window.toast && toast('نسخنا رابط الوحدة')).catch(() => window.prompt && 0); return; }
  });
  { const hd = el.querySelector('#plzHead'), pn = el.querySelector('.plz-panel'); let d = null;
    hd.addEventListener('pointerdown', e => { if (!MOB() || e.target.closest('.plz-quick')) return; d = { y: e.clientY, h: pn.offsetHeight, t: performance.now(), mv: 0, ly: e.clientY, lt: performance.now(), v: 0 }; try { hd.setPointerCapture(e.pointerId); } catch (er) {} });
    hd.addEventListener('pointermove', e => { if (!d) return; const dy = d.y - e.clientY; d.mv = Math.max(d.mv, Math.abs(dy)); if (d.mv < 6) return; const now = performance.now(); d.v = (d.ly - e.clientY) / Math.max(1, now - d.lt); d.ly = e.clientY; d.lt = now; pn.classList.add('plz-drag'); P.vis = Math.max(sheetH(0), Math.min(sheetH(2), d.h + dy)); pn.style.height = P.vis + 'px'; size(); });
    const end = e => { if (!d) return; const g = d; d = null; if (g.mv < 6) { if (e.type === 'pointerup') snap(P.snap ? 0 : 1); return; } const hs = [0, 1, 2].map(sheetH); let i = hs.reduce((b, v, k) => Math.abs(v - P.vis) < Math.abs(hs[b] - P.vis) ? k : b, 0); if (Math.abs(g.v) > 0.45) i = Math.max(0, Math.min(2, (g.v > 0 ? hs.findIndex(v => v > P.vis + 4) : hs.length - 1 - [...hs].reverse().findIndex(v => v < P.vis - 4)))); if (i < 0 || i > 2 || isNaN(i)) i = g.v > 0 ? 2 : 0; snap(i); };
    hd.addEventListener('pointerup', end); hd.addEventListener('pointercancel', end); }
  el.addEventListener('submit', e => { const f = e.target.closest('[data-lead]'); if (!f) return; e.preventDefault(); try { const L = JSON.parse(localStorage.getItem('atlas.plazaLeads') || '[]'); L.push({ unit: f.dataset.lead, n: f.n.value.trim(), p: f.p.value.trim(), at: new Date().toISOString() }); localStorage.setItem('atlas.plazaLeads', JSON.stringify(L)); } catch (er) {} f.innerHTML = '<p class="plz-ok">سجّلنا طلبك لهذه الوحدة. في النسخة الفعلية يصل الطلب مباشرة لفريق التأجير.</p>'; try { window.track && track('plaza_lead', { id: f.dataset.lead }); } catch (er) {} });
  P.key = e => { if (e.key === 'Escape') { P.in ? exitIn() : P.sel ? select(null) : close(); } }; addEventListener('keydown', P.key);
  let ema = 16, last = performance.now(), cnt = 0;
  const loop = t => { if (!P) return; P.raf = requestAnimationFrame(loop);
    if (P.tw) { const k = Math.min(1, (t - P.tw.s) / P.tw.ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; camera.position.lerpVectors(P.tw.p0, P.tw.p1, e); controls.target.lerpVectors(P.tw.t0, P.tw.t1, e); if (k >= 1) P.tw = null; P.dirty = true; }
    controls.update(); if (!P.dirty) { last = t; return; } P.dirty = false; renderer.render(P.in ? P.in.b.scene : scene, camera);
    ema += ((t - last) - ema) * 0.1; last = t; if (++cnt > 50 && ema > 32 && P.q < 2) { P.q++; cnt = 0; ema = 16; size(); } };
  P.raf = requestAnimationFrame(loop);
  if (unit) setTimeout(() => { if (!P) return; const [id, use] = String(unit).split('.'); select(id, true); if (use && USES[use]) setTimeout(() => P && enterIn(id, use), 1200); }, 900);
  try { window.track && track('plaza_open'); } catch (e) {}
}
export function close() {
  if (!P) return; if (P.in) { P.in.b.scene.background = null; P.in.b.scene.environment = null; P.in.b.dispose(); P.in = null; } cancelAnimationFrame(P.raf); removeEventListener('resize', P.size); removeEventListener('keydown', P.key); P.controls.dispose();
  P.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.map && m.map.dispose(); m.dispose(); }); });
  if (P.envRT) P.envRT.dispose(); P.pmrem.dispose(); P.renderer.dispose(); P.renderer.forceContextLoss(); P.el.hidden = true; P.el.innerHTML = ''; document.body.classList.remove('v3d-on'); P = null;
  try { if (/^#plaza/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
}
if (/[?&]dbg\b/.test(location.search)) window.__plz = () => P;

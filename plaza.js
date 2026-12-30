/* أطلس كُن · معرض التأجير: مجمع تجاري (بلازا) ثلاثي الأبعاد، كل وحدة بمساحتها وواجهتها وإيجارها وحالتها.
   نموذج تجريبي يُبنى إجرائياً على الجهاز. بيانات الوحدات في UNITS: نفس الشكل الذي نستقبله من جدول المالك. */
import * as THREE from 'three';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import * as KIT from './plaza-kit.js';
import * as BK from './plaza-bake.js';
let BARE = false; // true while the baked (pre-rendered light) model is used: only pick boxes and tags are built here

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
function tex(k, rx, ry, col, nrm, rough = 0.92) { const m = new THREE.MeshStandardMaterial({ color: col, roughness: rough }); if (BARE) return m; if (nrm && !MOB()) TL.load(new URL('./tex/' + k + '_n.jpg?v=' + VER, import.meta.url).href, t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); m.normalMap = t; m.normalScale.set(nrm, nrm); m.needsUpdate = true; if (P) P.dirty = true; }); TL.load(new URL('./tex/' + k + (MOB() ? '-s' : '') + '.jpg?v=' + VER, import.meta.url).href, t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; m.map = t; m.color.set(0xffffff); m.needsUpdate = true; if (P) P.dirty = true; }); return m; }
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
function buildScene(U, bare) {
  BARE = !!bare; const R = new THREE.Group(), GH = 5.4, UH = 4.0, TOP = GH + UH + 1;
  const M = {
    wall: tex('plaster', 3, 3, 0xe9e4d8, 0.6), stone: tex('stone', 1, 3, 0xb8a98c, 1), asph: tex('asphalt', 22, 12, 0x3a3d40, 1.1, 0.86), road: tex('asphalt', 40, 4, 0x34373a, 1.1, 0.86), pave: tex('paver', 30, 6, 0xbfb6a6, 1), walk: tex('paver', 40, 2, 0xbfb6a6, 1), sand: tex('sand', 40, 40, 0xcdb891, 0.8), roof: tex('roof', 8, 3, 0x9c9a94),
    dark: new THREE.MeshStandardMaterial({ color: 0x23292c, roughness: 0.6, metalness: 0.3 }), frame: new THREE.MeshStandardMaterial({ color: 0x2b3236, roughness: 0.45, metalness: 0.6 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x9fc4c9, roughness: 0.03, metalness: 0.0, transparent: true, opacity: 0.3, envMapIntensity: 2.4, specularIntensity: 1, depthWrite: false, emissive: 0xffd9a0, emissiveIntensity: 0 }),
    inFloor: new THREE.MeshStandardMaterial({ color: 0xb9b3a8, roughness: 0.35, metalness: 0.1 }), inCeil: new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.9, emissive: 0xfff2da, emissiveIntensity: 0.25 }), inSide: new THREE.MeshStandardMaterial({ color: 0xcfc9bd, roughness: 0.9, emissive: 0xfff2da, emissiveIntensity: 0.12 }), spot: new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xffe9bd, emissiveIntensity: 1.2 }), cope: new THREE.MeshStandardMaterial({ color: 0x3a4347, roughness: 0.4, metalness: 0.7 }), fin: tex('wood', 1, 3, 0x9a6a44), planter: new THREE.MeshStandardMaterial({ color: 0x8f8a80, roughness: 0.85 }),
    rail: new THREE.MeshStandardMaterial({ color: 0x9fd0d8, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.28 }), slab: new THREE.MeshStandardMaterial({ color: 0xf3f1ec, roughness: 0.8 }),
    line: new THREE.MeshBasicMaterial({ color: 0xf2f2ee }), kerb: new THREE.MeshStandardMaterial({ color: 0xc9c5bb, roughness: 0.9 }), grass: tex('grass', 6, 2, 0x4c8a3c), wood: tex('wood', 2, 1, 0x8a5a36),
    trunk: new THREE.MeshStandardMaterial({ color: 0x7a5a3c, roughness: 1 }), leaf: new THREE.MeshStandardMaterial({ color: 0x3f7d3a, roughness: 0.9, side: THREE.DoubleSide }), lamp: new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffe2a0, emissiveIntensity: 0 })
  };
  const add = o => (bare ? o : (R.add(o), o)), EG = () => new THREE.Group();
  // ground, street, parking, walk
  const sand = add(new THREE.Mesh(new THREE.CircleGeometry(700, 40), M.sand)); sand.rotation.x = -Math.PI / 2; sand.position.y = -0.06; sand.receiveShadow = true;
  add(box(240, 0.1, 15, M.road, 0, -0.02, 39, { cast: false })); for (let x = -114; x < 116; x += 9) add(box(4, 0.02, 0.18, M.line, x, 0.045, 39, { cast: false }));
  add(box(112, 0.1, 62, M.asph, -1, 0, -1, { cast: false })); add(box(84, 0.16, 4.2, M.pave, 10, 0.06, -17.9, { cast: false })); add(box(4.2, 0.16, 44, M.pave, -29.9, 0.06, 1, { cast: false }));
  add(box(112, 0.3, 1.6, M.grass, -1, 0.12, 30.6, { cast: false })); add(box(12, 0.12, 6, M.asph, -6, 0.0, 32, { cast: false }));
  // parking bays
  const bay = (x0, x1, z, len) => { for (let x = x0; x <= x1 + 0.01; x += 2.7) add(box(0.12, 0.02, len, M.line, x, 0.07, z, { cast: false })); };
  bay(-24, 24, -12.6, 5.2); bay(-22, 22, 1.5, 10.4); add(box(44.2, 0.02, 0.12, M.line, 0, 0.07, 1.5, { cast: false })); bay(-24, 22, 25.6, 5.2);
  // cars: shaped bodies with glass, wheels and lights
  const cols = [0xf1f1ee, 0x15181a, 0x8d9499, 0x9c1c24, 0x1f3a63, 0xd4cdbd, 0x4f565b, 0xe9e6df, 0x2c2f31, 0x6f7a80];
  const spots = []; for (let x = -24 + 1.35; x < 24; x += 2.7) spots.push([x, -12.6, 0], [x, 25.6, Math.PI]); for (let x = -22 + 1.35; x < 22; x += 2.7) spots.push([x, -1.2, 0], [x, 4.2, Math.PI]);
  const carL = []; spots.forEach((sp, i) => { if ((i * 7 + 3) % 5 > 2) return; const suv = KIT.rnd(i * 5 + 2) > 0.62; carL.push([sp[0] + (KIT.rnd(i) - 0.5) * 0.25, sp[1] + (KIT.rnd(i * 3) - 0.5) * 0.5, sp[2] + (KIT.rnd(i * 9) > 0.8 ? Math.PI : 0) + (KIT.rnd(i * 11) - 0.5) * 0.05, cols[Math.floor(KIT.rnd(i * 13 + 1) * cols.length)], suv ? 1.04 : 0.98, suv ? 1.16 : 1]); });
  carL.push([-20, 37.2, Math.PI / 2, 0xf1f1ee, 1, 1], [14, 40.8, -Math.PI / 2, 0x15181a, 1.04, 1.16], [60, 37.2, Math.PI / 2, 0x9c1c24, 1, 1], [46.6, 16, 0, 0xd4cdbd, 1, 1]);
  const carsG = bare ? Object.assign(EG(), { userData: { head: {}, tail: {} } }) : add(KIT.cars(carL));
  // palms and lamps
  const palmL = []; for (let x = -50; x <= 52; x += 12.8) palmL.push([x, 30.6, 6.6 + (Math.abs(x) % 3) * 0.5]); [[-27.2, -15.4, 6.2], [26.5, -15.4, 6.4], [-24.6, 1.5, 5.6], [24.6, 1.5, 5.8], [30.5, 22.6, 6.2], [-27, 26, 6]].forEach(q => palmL.push(q)); if (!bare) add(KIT.palms(palmL));
  const poleG = new THREE.CylinderGeometry(0.07, 0.11, 8, 10), lampAt = (x, z) => { const pm = new THREE.Mesh(poleG, M.frame); pm.position.set(x, 4, z); pm.castShadow = true; add(pm); add(box(2.6, 0.08, 0.12, M.frame, x, 7.95, z)); add(box(0.9, 0.07, 0.36, M.frame, x - 1.05, 7.93, z)); add(box(0.9, 0.07, 0.36, M.frame, x + 1.05, 7.93, z)); add(box(0.74, 0.04, 0.26, M.lamp, x - 1.05, 7.88, z, { cast: false })); add(box(0.74, 0.04, 0.26, M.lamp, x + 1.05, 7.88, z, { cast: false })); };
  [[-12, 1.5], [12, 1.5], [-12, -8], [12, -8], [-12, 22], [12, 22]].forEach(p => lampAt(p[0], p[1]));
  // kerbs, islands, planters, crossing, wheel stops, sidewalks
  add(box(112.6, 0.18, 0.3, M.kerb, -1, 0.09, 29.7)); add(box(112.6, 0.18, 0.3, M.kerb, -1, 0.09, 31.5)); add(box(240, 0.16, 2.4, M.walk, 0, 0.08, 46.2, { cast: false })); add(box(240, 0.18, 0.3, M.kerb, 0, 0.09, 46.6 - 1.75));
  const shr = []; [[-25.4, 1.5], [25.4, 1.5]].forEach(q => { add(box(2.2, 0.2, 11.2, M.kerb, q[0], 0.1, q[1])); add(box(1.8, 0.24, 10.8, M.grass, q[0], 0.12, q[1], { cast: false })); for (let k = -4; k <= 4; k += 2) shr.push([q[0], 0.55, q[1] + k, 0.62]); });
  [[-25.6, -12.6], [25.4, -12.6], [-25.6, 25.6], [23.6, 25.6]].forEach(q => { add(box(1.6, 0.2, 5.4, M.kerb, q[0], 0.1, q[1])); add(box(1.2, 0.24, 5, M.grass, q[0], 0.12, q[1], { cast: false })); shr.push([q[0], 0.55, q[1] - 1.2, 0.6], [q[0], 0.5, q[1] + 1.2, 0.5]); });
  for (let x = -52; x <= 50; x += 3.2) if (Math.abs(x + 6) > 7) shr.push([x + 1.6, 0.6, 30.6, 0.55 + KIT.rnd(x) * 0.2]);
  for (let i = 0; i < 7; i++) { const x = -27 + i * 58 / 7; add(box(1.5, 0.62, 0.62, M.planter, x, 0.44, -16.3)); shr.push([x - 0.4, 0.95, -16.3, 0.36], [x + 0.35, 0.98, -16.3, 0.4]); }
  for (let i = 0; i < 4; i++) { const z = -14 + i * 42 / 5 + 8.4; add(box(0.62, 0.62, 1.5, M.planter, -28.3, 0.44, z)); shr.push([-28.3, 0.95, z - 0.35, 0.36], [-28.3, 0.98, z + 0.35, 0.4]); }
  if (!bare) add(KIT.shrubs(shr));
  for (let k = 0; k < 9; k++) add(box(0.5, 0.02, 3.6, M.line, -4 + k * 1, 0.065, -7.2, { cast: false })); // pedestrian crossing to the main entrance
  const stopG = new THREE.BoxGeometry(1.7, 0.12, 0.2), stops = []; spots.forEach(sp => stops.push(KIT.mat(sp[0], 0.07, sp[1] + (sp[2] ? 2.2 : -2.2) * (Math.abs(sp[1]) < 6 ? -1 : 1), 0))); if (!bare) add(KIT.inst(stopG, M.kerb, stops, { cast: false }));
  // building masses
  const RD = 3.4, HT = GH + UH; // shopfront zone is open so the interiors are real depth behind the glass
  add(box(58, HT, 17.9 - RD, M.wall, -3, HT / 2, -29.05 - RD / 2)); add(box(58.4, 0.5, 18.3, M.roof, -3, HT + 0.25, -29)); add(box(58, 0.3, RD + 0.2, M.slab, -3, GH + 0.05, -21.7)); // main wing
  add(box(17.9 - RD, HT, 60, M.wall, -41.05 - RD / 2, HT / 2, -8)); add(box(18.3, 0.5, 60.4, M.roof, -41, HT + 0.25, -8)); add(box(RD + 0.2, 0.3, 42, M.slab, -33.7, GH + 0.05, 1)); // west wing + core
  add(box(24, 8.2, 17.9 - RD, M.wall, 38, 4.1, -29.05 - RD / 2)); add(box(24.4, 0.5, 18.3, M.roof, 38, 8.45, -29)); add(box(0.4, 8.2, RD, M.wall, 26.2, 4.1, -21.8)); add(box(0.4, 8.2, RD, M.wall, 49.8, 4.1, -21.8)); // anchor
  const par = (w, d, x, y, z) => { add(box(w, 1.1, 0.3, M.wall, x, y + 0.55, z + d / 2)); add(box(w, 1.1, 0.3, M.wall, x, y + 0.55, z - d / 2)); add(box(0.3, 1.1, d, M.wall, x - w / 2, y + 0.55, z)); add(box(0.3, 1.1, d, M.wall, x + w / 2, y + 0.55, z)); add(box(w + 0.5, 0.1, 0.5, M.cope, x, y + 1.15, z + d / 2)); add(box(w + 0.5, 0.1, 0.5, M.cope, x, y + 1.15, z - d / 2)); add(box(0.5, 0.1, d + 0.5, M.cope, x - w / 2, y + 1.15, z)); add(box(0.5, 0.1, d + 0.5, M.cope, x + w / 2, y + 1.15, z)); };
  par(58.2, 18.1, -3, HT + 0.5, -29); par(18.1, 60.2, -41, HT + 0.5, -8); par(24.2, 18.1, 38, 8.7, -29);
  const ac = []; for (let i = 0; i < 9; i++) ac.push([-28 + i * 6.2, HT + 0.5, -33 + (i % 2) * 4, 0]); for (let i = 0; i < 6; i++) ac.push([-44 + (i % 2) * 5, HT + 0.5, -14 + i * 6.5, Math.PI / 2]); for (let i = 0; i < 5; i++) ac.push([29 + i * 4.4, 8.7, -32, 0]); if (!bare) add(KIT.roofUnits(ac));
  for (let i = 0; i < 30; i++) add(box(0.09, 5.2, 0.34, M.fin, 26.9 + i * 0.77, 5.5, -19.98 + 0.0)); // timber fins on the anchor facade band
  if (!bare) add(KIT.city());
  add(box(6, TOP + 2.2, 6, M.stone, -35, (TOP + 2.2) / 2, -23)); const core = sign('مصعد · درج · مصلى', null, 5, 'tenant'); core.position.set(-35, 3.6, -19.95); add(core); // core tower
  // galleries (canopy for the ground shops, corridor for the upper floor)
  add(box(58, 0.3, 2.8, M.slab, -3, GH + 0.05, -18.6)); add(box(2.8, 0.3, 42, M.slab, -30.6, GH + 0.05, 1)); add(box(58, 1.05, 0.06, M.rail, -3, GH + 0.75, -17.25, { cast: false })); add(box(0.06, 1.05, 42, M.rail, -29.25, GH + 0.75, 1, { cast: false }));
  add(box(58, 0.25, 3, M.slab, -3, GH + UH + 0.1, -18.5)); add(box(3, 0.25, 42, M.slab, -30.5, GH + UH + 0.1, 1));
  const colG = new THREE.CylinderGeometry(0.2, 0.2, GH + UH, 18), colAt = (x, z) => { const c = new THREE.Mesh(colG, M.wall); c.position.set(x, (GH + UH) / 2, z); c.castShadow = c.receiveShadow = true; add(c); add(box(0.62, 0.3, 0.62, M.stone, x, 0.15, z)); }; for (let i = 0; i <= 7; i++) colAt(-32 + i * 58 / 7, -17.35); for (let i = 1; i <= 5; i++) colAt(-29.35, -20 + i * 42 / 5);
  const dl = []; for (let x = -30; x <= 24; x += 2.8) dl.push(KIT.mat(x, GH - 0.12, -18.6, 0)); for (let z = -16; z <= 20; z += 2.8) dl.push(KIT.mat(-30.6, GH - 0.12, z, 0)); if (!bare) add(KIT.inst(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 10), M.spot, dl, { cast: false, recv: false }));
  // pad building with drive-thru lane
  add(box(14, 5, 11.9 - 3.4, M.wall, 37, 2.5, 13.95 - 1.7)); add(box(14.6, 0.5, 12.5, M.cope, 37, 5.25, 14)); add(box(0.3, 5, 3.4, M.wall, 30.15, 2.5, 18.2)); add(box(0.3, 5, 3.4, M.wall, 43.85, 2.5, 18.2)); add(box(15.4, 0.22, 3, M.wood, 37, 3.5, 21.4)); add(box(3.4, 0.03, 30, M.pave, 46.6, 0.06, 13, { cast: false })); add(box(0.8, 3.2, 0.25, M.dark, 44.6, 1.6, 26)); const dt = sign('طلبات السيارات', null, 2.6, 'free'); dt.position.set(44.6, 2.6, 26.14); add(dt);
  // pylon sign on the street
  add(box(3.2, 11, 0.7, M.dark, -16, 5.5, 31)); const py = sign(PLAZA.name, null, 2.9, 'free'); py.position.set(-16, 9.9, 31.36); add(py);
  U.filter(u => u.status === 'leased').slice(0, 7).forEach((u, i) => { const s = sign(u.tenant, null, 2.7, 'tenant'); s.position.set(-16, 8.9 - i * 0.62, 31.36); s.scale.y = 1.15; add(s); });
  // shopfronts
  const picks = [], tags = new THREE.Group(), tint = new THREE.Group(); tags.visible = false; tint.visible = false; R.add(tags, tint);
  U.forEach(u => {
    const g = new THREE.Group(), ga = o => { if (!bare) g.add(o); }, y0 = u.floor ? GH + 0.2 : 0, w = u.w, h = u.h, up = u.floor === 1;
    g.position.set(u.x, y0, u.z); g.rotation.y = u.rot ? Math.PI / 2 : 0;
    if (u.pad) g.position.set(u.x, 0, u.z);
    const gh = up ? 2.3 : h - 1.75, gy = up ? 1.0 : 0.18;
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.7, gh), M.glass.clone()); gl.position.set(0, gy + gh / 2, 0.08); gl.renderOrder = 2; ga(gl); u.glass = gl.material;
    { const D = 3.3, ih = up ? h - 0.25 : h, kind = u.status === 'leased' ? u.act : 'empty', im = new THREE.MeshStandardMaterial({ map: bare ? null : KIT.interiorTex(kind), emissiveMap: bare ? null : KIT.interiorTex(kind), emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.9 }); im.userData.inr = u.status === 'leased' ? 1 : 0.35; u.inr = im;
      const bk = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.3, ih), im); bk.position.set(0, ih / 2, -D); ga(bk);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.3, D), M.inFloor); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.03, -D / 2); fl.receiveShadow = true; ga(fl);
      const ce = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.3, D), M.inCeil); ce.rotation.x = Math.PI / 2; ce.position.set(0, ih - 0.05, -D / 2); ga(ce);
      for (const sx of [-1, 1]) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(D, ih), M.inSide); sd.rotation.y = -sx * Math.PI / 2; sd.position.set(sx * (w / 2 - 0.16), ih / 2, -D / 2); ga(sd); ga(box(0.3, ih, D, up ? M.wall : M.stone, sx * w / 2, ih / 2, -D / 2 - 0.1)); }
      if (u.status === 'leased') for (let k = 0; k < 3; k++) for (let j = 0; j < Math.max(2, Math.round(w / 2.4)); j++) { const sp = new THREE.Mesh(new THREE.CircleGeometry(0.1, 10), M.spot); sp.rotation.x = Math.PI / 2; sp.position.set(-w / 2 + (j + 0.5) * w / Math.max(2, Math.round(w / 2.4)), ih - 0.07, -0.6 - k * 1.1); ga(sp); } }
    ga(box(0.5, up ? h - 0.2 : h, 0.5, up ? M.wall : M.stone, -w / 2, (up ? h - 0.2 : h) / 2, 0.12)); ga(box(0.5, up ? h - 0.2 : h, 0.5, up ? M.wall : M.stone, w / 2, (up ? h - 0.2 : h) / 2, 0.12));
    const nm = Math.max(2, Math.round((w - 0.7) / 2.1)); for (let i = 1; i < nm; i++) ga(box(0.07, gh, 0.14, M.frame, -(w - 0.7) / 2 + i * (w - 0.7) / nm, gy + gh / 2, 0.1, { cast: false }));
    ga(box(w - 0.7, 0.1, 0.16, M.frame, 0, gy + gh, 0.1, { cast: false })); ga(box(w - 0.7, 0.16, 0.2, M.frame, 0, gy, 0.1, { cast: false }));
    if (!up) { ga(box(1.9, 2.5, 0.16, M.frame, 0, 1.4, 0.1, { cast: false })); ga(box(0.05, 0.5, 0.05, M.slab, -0.14, 1.3, 0.2, { cast: false })); ga(box(0.05, 0.5, 0.05, M.slab, 0.14, 1.3, 0.2, { cast: false })); ga(box(0.05, 2.3, 0.14, M.frame, 0, 1.35, 0.1, { cast: false })); ga(box(w - 0.5, 1.2, 0.3, M.dark, 0, h - 0.95, 0.16)); }
    else ga(box(1.05, 2.2, 0.12, M.wood, w / 2 - 1.4, 1.1, 0.08, { cast: false }));
    const kind = u.status === 'leased' ? 'tenant' : u.status === 'available' ? 'free' : 'reserved', txt = u.status === 'leased' ? u.tenant : u.status === 'available' ? 'للإيجار' : 'محجوزة';
    const sg = sign(txt, u.id + ' · ' + nf(u.area) + ' م²', up ? Math.min(3.6, w - 3.4) : Math.min(u.anchor ? 11 : 6.2, w - 1.4), kind); sg.position.set(up ? -0.8 : 0, up ? 3.55 : h - 0.95, up ? 0.07 : 0.33); if (up) sg.scale.multiplyScalar(0.7); ga(sg);
    if (u.pad) { const s2 = sign(txt, u.id, 5, kind); s2.rotation.y = Math.PI / 2; s2.position.set(7.02, 3.9, -6); ga(s2); }
    const pk = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, h - 0.1, 1.8), new THREE.MeshBasicMaterial({ color: ST[u.status][1], transparent: true, opacity: 0.38, depthWrite: false })); pk.position.set(0, h / 2, -0.4); pk.userData.id = u.id; g.add(pk); pk.visible = false; picks.push(pk); u.pick = pk;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(w, h, 2.4), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, h / 2, 0); hit.userData.id = u.id; g.add(hit); u.hit = hit;
    const tg = tag(`${n1(u.w)} × ${n1(u.d)} م · ${nf(u.area)} م²`, u.status === 'available'); const lp = new THREE.Vector3(0, up ? 0.5 : 1.0, 1.2); g.updateMatrix(); lp.applyMatrix4(g.matrix); tg.position.copy(lp); tags.add(tg);
    const ed = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, u.pad ? u.d : 3)), new THREE.LineBasicMaterial({ color: 0xffd36b })); ed.position.set(0, h / 2, u.pad ? -u.d / 2 : -1.2); ed.visible = false; g.add(ed); u.edge = ed;
    u.g = g; R.add(g);
  });
  R.traverse(o => { if (o.isMesh && o.material && o.material.userData && o.material.userData.sign) o.castShadow = false; });
  BARE = false; return { R, M, tags, U, cars: carsG };
}

/* ---------- light presets ---------- */
const MODES = { day: { sky: 'day', u: .5986, dir: [-0.42, 0.78, 0.5], sun: 5.2, col: 0xfff4e2, hemi: 0.5, exp: 0.62, bg: 1.12, env: 0.95, glow: 0, lamp: 0 }, eve: { sky: 'sunset', u: .6042, dir: [-0.82, 0.2, 0.52], sun: 2.3, col: 0xffb27a, hemi: 0.3, exp: 0.7, bg: 1.3, env: 0.7, glow: 1.5, lamp: 3 } };
const SKYC = {};
const SKYROT = Math.PI / 2;
function bakedOn(m) { // show a baked model: its sky, reflections and a soft light for the cars and tables only
  if (P.bk && P.bk !== m) P.b.R.remove(P.bk.G); P.bk = m; P.b.R.add(m.G); const sc = P.scene, eve = m.info.mode === 'eve';
  sc.background = m.sky; sc.backgroundRotation.y = sc.environmentRotation.y = SKYROT; sc.backgroundIntensity = 1; sc.environmentIntensity = eve ? 0.5 : 0.85; if (P.envRT) P.envRT.dispose(); P.envRT = P.pmrem.fromEquirectangular(m.sky); sc.environment = P.envRT.texture; sc.fog = null;
  P.sun.castShadow = false; P.sun.position.set(...m.info.sun).multiplyScalar(160); P.sun.intensity = eve ? 0.9 : 2.6; P.sun.color.set(eve ? 0xffb27a : 0xfff4e2); P.hemi.intensity = eve ? 0.25 : 0.55; P.renderer.toneMappingExposure = eve ? 0.8 : 0.7; P.dirty = true;
}
function lightBaked(mode) {
  const prev = P.mode; P.mode = mode; if (P.bk && P.bk.info.mode === mode) return bakedOn(P.bk);
  const note = P.el.querySelector('.plz-pnote'); BK.load(mode, VER, MOB(), k => { if (P && P.ph.on) note.textContent = 'نجهز المجسم التفاعلي ' + Math.round(k * 100) + '٪'; }).then(m => { if (!P || P.mode !== mode) return; bakedOn(m); note.textContent = 'تصوّر معماري للنموذج التجريبي · اضغط على أي وحدة'; if (P.ph.on && P.ph.auto) photoSet(false); })
    .catch(e => { if (!P) return; note.textContent = 'تصوّر معماري للنموذج التجريبي · اضغط على أي وحدة'; if (P.bk) { P.mode = prev; P.el.querySelector('#plzEve').classList.toggle('on', prev === 'eve'); window.toast && toast('عرض المساء للمجسم التفاعلي غير متاح حالياً'); return; } console.warn('plaza baked model off', e); procedural(); });
}
function procedural() { // fallback: the on-device model when the baked files are missing
  const nb = buildScene(units(), false), sel = P.sel; P.scene.remove(P.b.R); P.scene.add(nb.R); P.b = nb; P.baked = false; P.scene.fog = new THREE.Fog(0xcbd6df, 260, 900); P.sun.castShadow = true; light(P.mode); P.sel = sel; render();
  KIT.fx(P.renderer, P.scene, P.camera, P.el.clientWidth, P.el.clientHeight, MOB()).then(f => { if (!P) return f.dispose(); P.fx = f; P.size(); light(P.mode); }).catch(e => console.warn('plaza fx off', e));
}
function light(mode) {
  if (P.baked) return lightBaked(mode);
  const L = MODES[mode], d = new THREE.Vector3(...L.dir).normalize(); P.mode = mode;
  P.sun.position.copy(d).multiplyScalar(160); P.sun.intensity = L.sun; P.sun.color.set(L.col); P.hemi.intensity = L.hemi; P.renderer.toneMappingExposure = L.exp;
  const ev = mode === 'eve'; P.b.U.forEach(u => { u.glass.opacity = ev ? 0.16 : 0.3; if (u.inr) u.inr.emissiveIntensity = (ev ? 1.5 : 0.55) * u.inr.userData.inr; }); P.b.M.inCeil.emissiveIntensity = ev ? 0.9 : 0.25; P.b.M.inSide.emissiveIntensity = ev ? 0.5 : 0.12; P.b.M.spot.emissiveIntensity = ev ? 4 : 1.2; P.b.M.lamp.emissiveIntensity = L.lamp * 2.2; P.b.cars.userData.head.emissiveIntensity = ev ? 2.2 : 0.15; P.b.cars.userData.tail.emissiveIntensity = ev ? 1.8 : 0.25; if (P.fx) { P.fx.bl.strength = ev ? 0.42 : 0.14; P.fx.bl.threshold = ev ? 0.8 : 0.92; }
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
function paint() { if (!P) return; P.el.classList.toggle('plz-tint', !!P.tint); P.b.U.forEach(u => { u.pick.visible = P.tint || (P.sel === u.id); u.pick.material.opacity = u.dim && P.sel !== u.id ? 0.08 : P.sel === u.id ? 0.3 : 0.4; u.edge.visible = P.sel === u.id; }); P.dirty = true; }
function render() { const el = P.el.querySelector('#plzBody'), u = P.sel && P.b.U.find(x => x.id === P.sel); el.innerHTML = u ? cardHTML(u) : panelHTML(); el.scrollTop = 0; paint(); head(); if (P.ph) photoDraw(); }
function head() {
  if (!P) return; const el = P.el, t = el.querySelector('#plzHt'); if (!t) return; const u = P.sel && P.b.U.find(x => x.id === P.sel), f = P.f;
  const L = P.b.U.filter(x => x.status !== 'leased' && (f.st === 'all' || x.status === f.st) && (f.act === 'all' || x.act === f.act)).sort((a, b) => a.rent - b.rent);
  t.textContent = u ? `وحدة ${u.id} · ${u.tenant || ACT[u.act]}` : `${L.length} وحدة للتأجير`;
  el.querySelector('#plzHs').textContent = u ? `${u.status === 'leased' ? 'مؤجرة' : money(u.rent) + ' سنوياً'} · ${nf(u.area)} م²` : (P.snap ? 'اختر وحدة من القائمة أو اضغط عليها في المجسم' : 'اسحب للأعلى أو اختر وحدة من الشريط');
  const qk = el.querySelector('#plzQuick'); qk.innerHTML = L.map(x => `<button class="plz-q${x.id === P.sel ? ' on' : ''}" data-u="${x.id}"><i class="plz-dot plz-${x.status}"></i><b>${x.id}</b><small>${nf(Math.round(x.rent / 1000))} ألف</small></button>`).join('');
  const on = qk.querySelector('.on'); if (on) qk.scrollLeft = on.offsetLeft - qk.clientWidth / 2 + on.offsetWidth / 2;
  el.querySelector('#plzTg').setAttribute('aria-expanded', P.snap ? 'true' : 'false');
}
function sheetH(i) { const el = P.el, pn = el.querySelector('.plz-panel'), H = el.clientHeight, pad = parseFloat(getComputedStyle(pn).paddingBottom) || 0; const qk = el.querySelector('#plzQuick'); return [el.querySelector('#plzHead').offsetHeight + (qk.offsetHeight ? 0 : 56) + pad, Math.round(H * 0.52), Math.max(Math.round(H * 0.52), H - 148)][i]; }
function snap(i) { if (!P) return; P.snap = i; P.el.dataset.snap = i; P.el.querySelector('.plz-panel').classList.remove('plz-drag'); head(); P.size(); }
function fly(pos, tgt, ms = 1300) { P.tw = { p0: P.camera.position.clone(), t0: P.controls.target.clone(), p1: pos, t1: tgt, s: performance.now(), ms }; }
function face(u, ms) { const up = u.floor === 1, n = u.rot ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1), c = new THREE.Vector3(u.x, (up ? 5.6 : 0) + u.h / 2, u.z), dist = (MOB() ? 28 : 17) + u.w * 0.55; fly(c.clone().addScaledVector(n, dist).add(new THREE.Vector3(u.rot ? 0 : 5, up ? 5 : 4.5, u.rot ? 5 : 0)), c, ms); }
function select(id, quiet) { const u = P.b.U.find(x => x.id === id); P.sel = u ? u.id : null; render(); if (u) { if (!P.ph.on) face(u); if (MOB() && !P.snap) snap(1); } if (!quiet) try { history.replaceState(null, '', u ? '#plaza=' + u.id : '#plaza'); } catch (e) {} try { window.track && u && track('plaza_unit', { id: u.id }); } catch (e) {} }
const VIEWS = { hero: [[44, 34, 74], [-2, 3, -6]], front: [[-2, 13, 58], [-2, 5, -18]], top: [[-2, 128, 8], [-2, 0, -4]], west: [[36, 16, 4], [-30, 5, 1]] };

/* ---------- photoreal rendered views (Blender Cycles stills of the same plaza) with clickable units ---------- */
const PHV = { hero: ['day', 'eve'], front: ['day', 'eve'], west: ['day'] };
function photoLay() { const el = P.el, box = el.querySelector('#plzPhoto'), w = el.querySelector('#plzPw'), ph = P.ph; if (!ph.on) return; const mob = MOB(), W = box.clientWidth, H = Math.max(120, el.clientHeight - (mob ? Math.min(P.vis, el.clientHeight * 0.56) : 0)), k = Math.max(W / 1920, H / 1080) * (mob ? 1.4 : 1); box.style.height = H + 'px'; const iw = Math.ceil(1920 * k), ih = Math.ceil(1080 * k); w.style.width = iw + 'px'; w.style.height = ih + 'px';
  const key = ph.view + '|' + (P.sel || '') + '|' + P.snap + '|' + W; if (ph.at === key) return; ph.at = key; const q = P.sel && ph.spots && ph.spots[ph.view] && ph.spots[ph.view][P.sel], top = mob ? 128 : 0, side = mob ? 0 : Math.min(420, W * 0.3); let x = 0.5, y = 0.5; if (q && q.every(c => c[2] > 0)) { x = (q[0][0] + q[2][0]) / 2; y = (q[0][1] + q[2][1]) / 2; } else if (!mob) return void box.scrollTo({ left: (iw - W) / 2 + side / 2, top: (ih - H) / 2 });
  box.scrollTo({ left: x * iw - (W - side) / 2 + (document.documentElement.dir === 'rtl' ? -side : 0) * 0 , top: top + y * ih - (top + (H - top) / 2), behavior: ph.first ? 'smooth' : 'auto' }); ph.first = true; }
function photoDraw() {
  if (!P) return; const el = P.el, ph = P.ph, w = el.querySelector('#plzPw'); el.classList.toggle('plz-photo-on', ph.on); if (!ph.on) { P.dirty = true; return; }
  const mode = ph.eve && PHV[ph.view].includes('eve') ? 'eve' : 'day', key = ph.view + '-' + mode, img = w.querySelector('img'); if (img.dataset.k !== key) { img.dataset.k = key; img.classList.remove('in'); img.onload = () => img.classList.add('in'); img.src = new URL('./plaza-img/' + key + '.jpg?v=' + VER, import.meta.url).href; }
  const S = (ph.spots || {})[ph.view] || {}, f = P.f, ok = u => (f.st === 'all' || u.status === f.st) && (f.act === 'all' || u.act === f.act);
  const vis = P.b.U.filter(u => S[u.id] && S[u.id].every(q => q[2] > 0) && S[u.id].some(q => q[0] > 0.01 && q[0] < 0.99 && q[1] > 0.01 && q[1] < 0.99));
  w.querySelector('svg').innerHTML = vis.map(u => `<polygon data-u="${u.id}" class="plz-${u.status}${u.id === P.sel ? ' on' : ''}${ok(u) ? '' : ' off'}" points="${S[u.id].map(q => (q[0] * 100).toFixed(2) + ',' + (q[1] * 100).toFixed(2)).join(' ')}"/>`).join('');
  w.querySelector('.plz-pins').innerHTML = vis.filter(u => ok(u) && (u.status !== 'leased' || u.id === P.sel)).map(u => { const q = S[u.id], x = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, y = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4; return `<button class="plz-pin${u.id === P.sel ? ' on' : ''}" data-u="${u.id}" style="left:${(x * 100).toFixed(2)}%;top:${(y * 100).toFixed(2)}%"><i class="plz-dot plz-${u.status}"></i>${u.id}</button>`; }).join('');
  el.querySelectorAll('[data-v]').forEach(c => { c.classList.toggle('on', c.dataset.v === ph.view); c.hidden = !PHV[c.dataset.v]; }); el.querySelector('#plzEve').classList.toggle('on', ph.eve); photoLay();
}
function photoSet(on) { if (!P) return; P.ph.on = on; const el = P.el; el.querySelector('#plzLive').classList.toggle('on', !on); el.querySelector('#plzLive').textContent = on ? 'مجسم حي 3D' : 'صور واقعية'; if (!on) { el.querySelectorAll('[data-v]').forEach(c => { c.hidden = false; c.classList.toggle('on', c.dataset.v === 'hero'); }); el.querySelector('#plzEve').classList.toggle('on', P.mode === 'eve'); } photoDraw(); P.size(); }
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
  el.innerHTML = `<canvas id="plzCanvas"></canvas><div class="plz-photo" id="plzPhoto"><div class="plz-pw" id="plzPw"><img alt="صورة واقعية للمجمع" draggable="false"><svg viewBox="0 0 100 100" preserveAspectRatio="none"></svg><div class="plz-pins"></div></div><span class="plz-pnote">تصوّر معماري للنموذج التجريبي · اضغط على أي وحدة</span></div>
    <div class="v3-top"><div class="v3-ttl glass"><b>${PLAZA.name} · معرض التأجير</b><span>${PLAZA.place} · نموذج تجريبي</span></div><button class="v3-x glass" id="plzX" aria-label="إغلاق">✕</button></div>
    <aside class="plz-panel glass"><div class="plz-head" id="plzHead"><i class="plz-handle"></i><div class="plz-hrow"><div class="plz-ht"><b id="plzHt"></b><span id="plzHs"></span></div><button class="plz-tg" id="plzTg" aria-label="توسيع أو طي القائمة"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg></button></div><div class="plz-quick" id="plzQuick"></div></div><div id="plzBody"></div></aside>
    <div class="plz-inui" id="plzIn" hidden></div>
    <div class="plz-bar glass"><button class="chip" id="plzLive">مجسم حي 3D</button><i></i><button class="chip on" data-v="hero">عام</button><button class="chip" data-v="front">الواجهة</button><button class="chip" data-v="west">الجناح الغربي</button><button class="chip" data-v="top">علوي</button><i></i><button class="chip" id="plzTint">ألوان الحالة</button><button class="chip" id="plzDims">الأبعاد والمساحات</button><button class="chip" id="plzEve">مساءً</button></div>`;
  const canvas = el.querySelector('#plzCanvas'), mob = MOB();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfd3e6); scene.fog = new THREE.Fog(0xcbd6df, 260, 900);
  const camera = new THREE.PerspectiveCamera(mob ? 52 : 40, 1, 0.5, 2500); camera.position.set(60, 80, 130);
  const controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxPolarAngle = Math.PI / 2 - 0.04; controls.minDistance = 6; controls.maxDistance = 260; controls.target.set(-2, 3, -6);
  const hemi = new THREE.HemisphereLight(0xd6e6ff, 0xb9a686, 0.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 5); sun.castShadow = true; sun.shadow.mapSize.setScalar(mob ? 2048 : 4096); const sc = sun.shadow.camera; sc.left = -90; sc.right = 90; sc.top = 70; sc.bottom = -70; sc.near = 20; sc.far = 400; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06; scene.add(sun, sun.target);
  const b = buildScene(units(), true); scene.add(b.R);
  P = { el, renderer, scene, camera, controls, hemi, sun, b, pmrem: new THREE.PMREMGenerator(renderer), f: { st: 'all', act: 'all' }, sel: null, tint: false, dirty: true, q: 0, snap: 0, vis: 0, ph: { on: true, auto: true, view: 'hero', eve: false, center: true, spots: null }, baked: true, bk: null };
  fetch(new URL('./plaza-img/spots.json?v=' + VER, import.meta.url)).then(r => r.ok ? r.json() : Promise.reject()).then(j => { if (P) { P.ph.spots = j; photoDraw(); } }).catch(() => { if (P) photoSet(false); });
  const size = () => { const w = el.clientWidth, h = el.clientHeight, pn = el.querySelector('.plz-panel'); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, [1.5, 1.25, 1][P.q])); renderer.setSize(w, h, false); if (P.fx) P.fx.size(w, h, renderer.getPixelRatio()); camera.aspect = w / h;
    if (w > 820) { pn.style.height = ''; P.vis = 0; } else if (!pn.classList.contains('plz-drag')) { P.vis = sheetH(P.snap); pn.style.height = P.vis + 'px'; }
    if (P.in) camera.clearViewOffset(); else if (w > 820) camera.setViewOffset(w, h, Math.min(200, w * 0.14), 0, w, h); else camera.setViewOffset(w, h, 0, Math.min(P.vis, h * 0.56) * 0.46, w, h); camera.updateProjectionMatrix(); P.dirty = true; photoLay(); }; P.size = size; addEventListener('resize', size); size();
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
    if (q('#plzLive')) { P.ph.auto = false; return photoSet(!P.ph.on); }
    if (P.ph.on && (x = q('[data-v]'))) { P.ph.auto = false; P.ph.view = x.dataset.v; return photoDraw(); }
    if (P.ph.on && q('#plzEve')) { P.ph.eve = !P.ph.eve; return photoDraw(); }
    if (P.ph.on && q('[data-face]')) { P.ph.view = 'front'; photoDraw(); if (MOB()) snap(0); return; }
    if ((x = q('[data-v]'))) { el.querySelectorAll('[data-v]').forEach(c => c.classList.toggle('on', c === x)); const V = VIEWS[x.dataset.v]; return fly(new THREE.Vector3(...V[0]), new THREE.Vector3(...V[1])); }
    if ((x = q('#plzTint'))) { P.tint = !P.tint; x.classList.toggle('on', P.tint); return paint(); }
    if ((x = q('#plzDims'))) { P.b.tags.visible = !P.b.tags.visible; x.classList.toggle('on', P.b.tags.visible); P.dirty = true; return; }
    if ((x = q('#plzEve'))) { const eve = P.mode !== 'eve'; x.classList.toggle('on', eve); return light(eve ? 'eve' : 'day'); }
    if (q('[data-face]')) { const u = P.b.U.find(z => z.id === P.sel); u && face(u); if (MOB()) snap(0); return; }
    if ((x = q('[data-copy]'))) { const s = x.dataset.copy; (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(() => window.toast && toast('نسخنا رابط الوحدة')).catch(() => window.prompt && 0); return; }
  });
  { const hd = el.querySelector('#plzHead'), pn = el.querySelector('.plz-panel'); let d = null;
    hd.addEventListener('pointerdown', e => { if (!MOB() || e.target.closest('.plz-quick')) return; d = { y: e.clientY, h: pn.offsetHeight, t: performance.now(), mv: 0, ly: e.clientY, lt: performance.now(), v: 0 }; try { hd.setPointerCapture(e.pointerId); } catch (er) {} });
    hd.addEventListener('pointermove', e => { if (!d) return; const dy = d.y - e.clientY; d.mv = Math.max(d.mv, Math.abs(dy)); if (d.mv < 6) return; const now = performance.now(); d.v = (d.ly - e.clientY) / Math.max(1, now - d.lt); d.ly = e.clientY; d.lt = now; pn.classList.add('plz-drag'); P.vis = Math.max(sheetH(0), Math.min(sheetH(2), d.h + dy)); pn.style.height = P.vis + 'px'; size(); });
    const end = e => { if (!d) return; const g = d; d = null; if (g.mv < 6) { if (e.type === 'pointerup') snap(P.snap ? 0 : 1); return; } const hs = [0, 1, 2].map(sheetH); let i = hs.reduce((b, v, k) => Math.abs(v - P.vis) < Math.abs(hs[b] - P.vis) ? k : b, 0); if (Math.abs(g.v) > 0.45) i = Math.max(0, Math.min(2, (g.v > 0 ? hs.findIndex(v => v > P.vis + 4) : hs.length - 1 - [...hs].reverse().findIndex(v => v < P.vis - 4)))); if (i < 0 || i > 2 || isNaN(i)) i = g.v > 0 ? 2 : 0; snap(i); };
    hd.addEventListener('pointerup', end); hd.addEventListener('pointercancel', end); }
  el.addEventListener('submit', e => { const f = e.target.closest('[data-lead]'); if (!f) return; e.preventDefault(); try { const L = JSON.parse(localStorage.getItem('atlas.plazaLeads') || '[]'); L.push({ unit: f.dataset.lead, n: f.n.value.trim(), p: f.p.value.trim(), at: new Date().toISOString() }); localStorage.setItem('atlas.plazaLeads', JSON.stringify(L)); } catch (er) {} const _ph = f.p.value.trim(), _n = f.n.value.trim(), _u = f.dataset.lead; f.innerHTML = '<p class="plz-ok">جار إرسال طلبك</p>'; (window.sendLead ? window.sendLead({ type: 'plaza', ref: _u, name: _n, phone: _ph, plan: 'بلازا أطلس' }) : Promise.resolve(false)).then(ok => { f.innerHTML = ok ? '<p class="plz-ok">وصل طلبك لهذه الوحدة · يتواصل معك فريق التأجير</p>' : '<p class="plz-ok">تعذر الإرسال الآن · حفظنا طلبك في جهازك وأعد المحاولة بعد قليل</p>'; }); try { window.track && track('plaza_lead', { id: f.dataset.lead }); } catch (er) {} });
  P.key = e => { if (e.key === 'Escape') { P.in ? exitIn() : P.sel ? select(null) : close(); } }; addEventListener('keydown', P.key);
  let ema = 16, last = performance.now(), cnt = 0;
  const loop = t => { if (!P) return; P.raf = requestAnimationFrame(loop);
    if (P.tw) { const k = Math.min(1, (t - P.tw.s) / P.tw.ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; camera.position.lerpVectors(P.tw.p0, P.tw.p1, e); controls.target.lerpVectors(P.tw.t0, P.tw.t1, e); if (k >= 1) P.tw = null; P.dirty = true; }
    controls.update(); if (!P.dirty || (P.ph.on && !P.in)) { last = t; return; } P.dirty = false; { const sc = P.in ? P.in.b.scene : scene; if (P.fx && !P.noFx) { try { P.fx.render(sc); } catch (er) { P.noFx = true; renderer.render(sc, camera); } } else renderer.render(sc, camera); }
    ema += ((t - last) - ema) * 0.1; last = t; if (++cnt > 50 && ema > 34) { cnt = 0; ema = 16; if (P.fx && !P.aoOff) { P.aoOff = true; P.fx.ao(false); P.dirty = true; } else if (P.fx && !P.noFx && P.q >= 1) { P.noFx = true; P.dirty = true; } else if (P.q < 2) { P.q++; size(); } } };
  P.raf = requestAnimationFrame(loop);
  if (unit) setTimeout(() => { if (!P) return; const [id, use] = String(unit).split('.'); select(id, true); if (use && USES[use]) setTimeout(() => P && enterIn(id, use), 1200); }, 900);
  try { window.track && track('plaza_open'); } catch (e) {}
}
export function close() {
  if (!P) return; if (P.in) { P.in.b.scene.background = null; P.in.b.scene.environment = null; P.in.b.dispose(); P.in = null; } cancelAnimationFrame(P.raf); removeEventListener('resize', P.size); removeEventListener('keydown', P.key); P.controls.dispose();
  P.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.map && m.map.dispose(); m.dispose(); }); });
  if (P.fx) P.fx.dispose(); if (P.envRT) P.envRT.dispose(); P.pmrem.dispose(); BK.reset(); P.renderer.dispose(); P.renderer.forceContextLoss(); P.el.hidden = true; P.el.innerHTML = ''; document.body.classList.remove('v3d-on'); P = null;
  try { if (/^#plaza/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
}
if (/[?&]dbg\b/.test(location.search)) window.__plz = () => P;

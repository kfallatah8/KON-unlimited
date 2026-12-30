/* تقصي · مخطط الياقوت — buyer + auction app. Data: client's own surveyed GeoJSON (northjeddah.com), imported 30 Dec 2026 */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const n0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const N = (v, d) => v == null || isNaN(v) ? '—' : (d === 0 ? n0 : nf).format(v);
const Q = new URLSearchParams(location.search);
const WA = (Q.get('wa') || '').replace(/\D/g, '');
const IS_PHONE = () => innerWidth < 900;
const BEARING = 52; // plan grid: commercial strip runs across the bottom of the screen
/* analytics on KON's PostHog (loaded in index.html); safe no-op when blocked */
const T = (e, p) => { try { window.posthog && posthog.capture(e, Object.assign({ site: 'taqassi-yaqout' }, p || {})); } catch (_) {} };
/* shortlist kept on this device only */
const FAV = { get() { try { return JSON.parse(localStorage.getItem('tq.fav') || '[]'); } catch (_) { return []; } }, set(a) { try { localStorage.setItem('tq.fav', JSON.stringify(a)); } catch (_) {} }, has(id) { return this.get().includes(id); }, toggle(id) { const a = this.get(), i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.push(id); this.set(a); return i < 0; } };
const pname = p => p.id === 'C1' ? 'القطعة بدون رقم' : 'قطعة ' + p.id;
const shareUrl = p => location.origin + '/p/' + encodeURIComponent(p.id) + '/' + location.search;
async function sharePlot(p) {
  const url = shareUrl(p), text = pname(p) + ' · ' + N(p.a) + ' م² · مخطط الياقوت شمال جدة';
  T('plot_shared', { plot: p.id });
  if (navigator.share) { try { await navigator.share({ title: pname(p) + ' · تقصي', text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text + '\n' + url); toast('نسخت رابط القطعة'); } catch (_) { open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + url), '_blank', 'noopener'); }
}
const S = { d: null, map: null, byId: {}, filter: 'all', sel: null, markers: [], selMk: null, tilt: false, north: false };

/* market references (asking prices, not valuations). Checked 30 Dec 2026 */
const MKT = { lo: 5000, hi: 6500, mid: 5750, src: 'https://sa.aqar.fm/%D8%A3%D8%B1%D8%A7%D8%B6%D9%8A-%D9%84%D9%84%D8%A8%D9%8A%D8%B9/%D8%AC%D8%AF%D8%A9/%D8%B4%D9%85%D8%A7%D9%84-%D8%AC%D8%AF%D8%A9/%D8%AD%D9%8A-%D8%A7%D9%84%D9%8A%D8%A7%D9%82%D9%88%D8%AA' };
/* straight-line distances from the plan centre (OpenStreetMap coordinates) */
const LM = [{ n: 'برج جدة', km: 4.6 }, { n: 'مدينة الملك عبدالله الرياضية', km: 9.6 }, { n: 'مطار الملك عبدالعزيز', km: 13.6 }];

/* ---------- geometry helpers ---------- */
const R = 6371008.8, rad = Math.PI / 180;
function local(c0) { const k = Math.cos(c0[1] * rad); return p => [(p[0] - c0[0]) * rad * R * k, (p[1] - c0[1]) * rad * R]; }
function rot(b) { const s = Math.sin(b * rad), c = Math.cos(b * rad); return ([x, y]) => [x * c - y * s, x * s + y * c]; }
function ring(g) { return g.type === 'Polygon' ? g.coordinates[0] : g.coordinates[0][0]; }
function rings(g) { return g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map(p => p[0]); }
function bbox(pts) { let a = [1e9, 1e9, -1e9, -1e9]; pts.forEach(p => { a[0] = Math.min(a[0], p[0]); a[1] = Math.min(a[1], p[1]); a[2] = Math.max(a[2], p[0]); a[3] = Math.max(a[3], p[1]); }); return a; }
const walkMin = m => Math.max(1, Math.round(m * 1.3 / 80));

/* ---------- reading of each plot (rule based, from the plan geometry only) ---------- */
function read(p) {
  const outer = p.fr.some(f => f.o), w26 = p.fr.some(f => f.w === 26), faces = p.fr.length;
  const pts = [], why = [];
  if (outer) { pts.push('تطل على الطريق الخارجي'); why.push('واجهة على الطريق الخارجي تراها السيارات المارة'); }
  if (w26) { pts.push('شارع 26 م'); why.push('الواجهة الداخلية على أعرض شارع في المخطط 26 م'); }
  if (p.cn) { pts.push('زاوية'); why.push('زاوية على شارعين فتظهر من اتجاهين'); }
  else if (p.th) { pts.push('واجهتان متقابلتان'); }
  if (p.ds <= 60) { pts.push('بجوار مدرسة'); why.push('بجوار مدرسة على بعد ' + N(p.ds, 0) + ' م فحركة يومية صباحا وظهرا'); }
  if (p.dm <= 150) { pts.push('قرب الجامع'); why.push('الجامع على بعد ' + N(p.dm, 0) + ' م فحركة مشاة في أوقات الصلاة'); }
  if (p.dp <= 100) { pts.push('قرب الحديقة'); why.push('الحديقة على بعد ' + N(p.dp, 0) + ' م فحركة عائلية مسائية'); }
  if (p.op && p.op.includes('walk')) pts.push('بجوار ممر مشاة');
  return { outer, w26, faces, pts, why };
}
/* best uses ranked by fit (indicative, every option must pass Jeddah municipality building rules for the plan) */
function uses(p) {
  const r = read(p), a = p.a, o = [];
  const add = (name, fit, why, check) => o.push({ name, fit: Math.min(98, Math.round(fit)), why, check });
  if (a >= 2400) {
    add('معرض أو محلات كبيرة على الطريق', 60 + (r.outer ? 22 : 0) + (r.w26 ? 10 : 0), 'مساحة 2,500 م² تقريبا وواجهة 50 م تسمح بمعرض سيارات أو أثاث أو سوبرماركت يخدم الحي ومن يمر بالطريق', 'نسبة البناء والارتدادات ومواقف السيارات المطلوبة لكل 100 م²');
    add('مركز خدمات يومية للحي', 58 + (r.w26 ? 10 : 0) + (p.ds <= 100 ? 10 : 0), 'صيدلية ومغسلة وبقالة ومقهى صغير في صف واحد يخدم 144 قطعة سكنية وتجارية', 'عدد الوحدات المسموح والأنشطة المسموحة في الدور الأرضي');
    add('مبنى عيادات أو مكاتب', 50 + (r.outer ? 8 : 0), 'الواجهة على الطريق تعطي لوحة ظاهرة والدور الأول للمكاتب أو العيادات', 'عدد الأدوار المسموح وترخيص النشاط الصحي');
  } else if (a >= 1400) {
    add('صف محلات من 4 إلى 6 وحدات', 62 + (r.outer ? 18 : 0) + (p.ds <= 60 ? 8 : 0), 'واجهة ' + Math.round((p.fr.find(f => f.o) || p.fr[0]).len) + ' م تقسم إلى محلات بعرض 5 إلى 7 م وكل محل يرى من ' + (p.fr.some(f => f.o) ? 'الطريق' : 'الشارع'), 'عرض المحل الأدنى ونسبة البناء');
    add('مطعم أو مقهى بخدمة السيارة', 52 + (r.outer ? 20 : 0), 'واجهتان تسمحان بمسار دخول وخروج منفصل للسيارات', 'اشتراطات الأنشطة الغذائية ومسارات السيارات');
    add('مكاتب أو عيادة في دورين', 48 + (p.ds <= 60 ? 6 : 0), 'دخل ثابت بعقود طويلة إذا اكتمل السكن حول المخطط', 'عدد الأدوار المسموح');
  } else {
    add('مقهى أو صيدلية منفردة', 64 + (p.cn ? 14 : 0) + (p.dm <= 60 ? 10 : 0), 'قطعة زاوية صغيرة بجوار الجامع والمدرسة مناسبة لنشاط واحد واضح', 'الارتدادات على الشارعين');
    add('محلان صغيران', 55 + (p.cn ? 8 : 0), 'كل محل على شارع مختلف بسبب الزاوية', 'عرض المحل الأدنى');
    add('خدمة سريعة للمصلين وأولياء الأمور', 50 + (p.ds <= 60 ? 12 : 0), 'حركة قصيرة ومتكررة قرب المدرسة والجامع', 'الأنشطة المسموحة قرب المدارس');
  }
  return o.sort((x, y) => y.fit - x.fit);
}

/* ---------- boot ---------- */
async function boot() {
  const res = await fetch('data/yaqout.json?v=5');
  if (!res.ok) throw new Error('data ' + res.status);
  const d = S.d = await res.json();
  d.plots.forEach(p => { S.byId[p.id] = p; p.R = read(p); });
  d.avail = d.plots.filter(p => p.s !== 'sold').sort((a, b) => b.a - a.a);
  initMap();
  initSheet();
  addEventListener('hashchange', route);
  route();
}

function fc(list, props) { return { type: 'FeatureCollection', features: list.map((x, i) => ({ type: 'Feature', id: i + 1, geometry: x.g, properties: props(x) })) }; }

function initMap() {
  const d = S.d, c = d.plan.center;
  const opts = {
    container: 'map', center: c, zoom: 16.2, bearing: BEARING, pitch: 0, maxPitch: 60, minZoom: 12, maxZoom: 20.5, attributionControl: { compact: true }, dragRotate: true, fadeDuration: 0,
    pixelRatio: Math.min(devicePixelRatio || 1, 2),
    style: {
      version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
      sources: { sat: { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 19, attribution: 'صور القمر الصناعي Esri Maxar · بيانات المخطط من موقعه الرسمي' } },
      layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#021a1d' } }, { id: 'sat', type: 'raster', source: 'sat', paint: { 'raster-saturation': -0.28, 'raster-contrast': 0.06, 'raster-brightness-max': 0.92 } }]
    }
  };
  let map;
  try { map = new maplibregl.Map(opts); } catch (e) { opts.pixelRatio = 1; opts.canvasContextAttributes = { antialias: false, failIfMajorPerformanceCaveat: false }; map = new maplibregl.Map(opts); }
  S.map = map;
  map.on('load', () => {
    map.addSource('plots', { type: 'geojson', data: fc(d.plots, p => ({ id: p.id, av: p.s !== 'sold' ? 1 : 0, n: p.id === 'C1' ? '' : p.id })), promoteId: 'id' });
    map.addSource('svc', { type: 'geojson', data: fc(d.services.filter(s => ['mosque', 'school', 'park'].includes(s.t)), s => ({ t: s.t })) });
    map.addSource('bnd', { type: 'geojson', data: { type: 'Feature', geometry: { type: 'Polygon', coordinates: d.boundary }, properties: {} } });
    map.addLayer({ id: 'bnd', type: 'line', source: 'bnd', paint: { 'line-color': '#f1e3bb', 'line-width': 1.5, 'line-opacity': 0.55, 'line-dasharray': [3, 2] } });
    map.addLayer({ id: 'svc-f', type: 'fill', source: 'svc', paint: { 'fill-color': '#7fe0d2', 'fill-opacity': 0.12 } });
    map.addLayer({ id: 'svc-l', type: 'line', source: 'svc', paint: { 'line-color': '#7fe0d2', 'line-width': 1.4, 'line-dasharray': [2, 1.5], 'line-opacity': 0.9 } });
    map.addLayer({ id: 'sold-l', type: 'line', source: 'plots', filter: ['==', ['get', 'av'], 0], paint: { 'line-color': '#ffffff', 'line-width': ['interpolate', ['linear'], ['zoom'], 15, 0.5, 18, 1.2], 'line-opacity': 0.55 } });
    map.addLayer({ id: 'av-f', type: 'fill', source: 'plots', filter: ['==', ['get', 'av'], 1], paint: { 'fill-color': '#dcc694', 'fill-opacity': ['case', ['boolean', ['feature-state', 'sel'], false], 0.3, ['boolean', ['feature-state', 'hl'], false], 0.72, 0.58] } });
    map.addLayer({ id: 'av-l', type: 'line', source: 'plots', filter: ['==', ['get', 'av'], 1], paint: { 'line-color': ['case', ['boolean', ['feature-state', 'sel'], false], '#ffffff', '#f1e3bb'], 'line-width': ['case', ['boolean', ['feature-state', 'sel'], false], 3.5, 2] } });
    map.addLayer({ id: 'hit', type: 'fill', source: 'plots', paint: { 'fill-color': '#000', 'fill-opacity': 0 } });
    map.addLayer({ id: 'num', type: 'symbol', source: 'plots', minzoom: 16, layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 16, 10, 19, 15], 'text-allow-overlap': false, 'text-rotation-alignment': 'viewport' }, paint: { 'text-color': ['case', ['==', ['get', 'av'], 1], '#1a1406', '#ffffff'], 'text-halo-color': ['case', ['==', ['get', 'av'], 1], 'rgba(241,227,187,.9)', 'rgba(0,0,0,.65)'], 'text-halo-width': 1.4 } });
    addMarkers(); S.ready = true;
    map.on('click', 'hit', e => { const f = e.features && e.features[0]; if (f) go('#/p/' + f.properties.id); });
    map.on('mousemove', 'hit', e => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'hit', () => { map.getCanvas().style.cursor = ''; });
    map.on('rotate', () => { $('#cNorth svg').style.transform = 'rotate(' + (-map.getBearing()) + 'deg)'; });
    $('#cNorth svg').style.transform = 'rotate(' + (-BEARING) + 'deg)';
    fit(true);
    route(true);
  });
  $('#cFit').addEventListener('click', () => fit());
  $('#cMe').addEventListener('click', locateMe);
  $('#cNorth').addEventListener('click', () => { S.north = !S.north; map.easeTo({ bearing: S.north ? 0 : BEARING, duration: 700 }); });
  $('#cTilt').addEventListener('click', () => { S.tilt = !S.tilt; $('#cTilt').classList.toggle('on', S.tilt); map.easeTo({ pitch: S.tilt ? 50 : 0, duration: 700 }); });
}
function pad() { return IS_PHONE() ? { top: 130, bottom: 330, left: 16, right: 66 } : { top: 96, bottom: 70, left: 80, right: 440 + 40 }; }
function frameTo(pts, P, maxZ, dur) {
  const m = S.map, b0 = S.north ? 0 : BEARING, c0 = S.d.plan.center, L = local(c0), Rt = rot(b0), k = Math.cos(c0[1] * rad);
  const q = pts.map(x => Rt(L(x))), b = bbox(q), cw = m.getContainer().clientWidth, ch = m.getContainer().clientHeight;
  const aw = Math.max(120, cw - P.left - P.right), ah = Math.max(120, ch - P.top - P.bottom);
  const mpp = Math.max((b[2] - b[0]) / aw, (b[3] - b[1]) / ah) * 1.08;
  let z = Math.log2(40075016.686 * k / (512 * mpp)); z = Math.min(z, maxZ || 18.4);
  const cu = (b[0] + b[2]) / 2, cv = (b[1] + b[3]) / 2, t = -b0 * rad, x = cu * Math.cos(t) - cv * Math.sin(t), y = cu * Math.sin(t) + cv * Math.cos(t);
  const center = [c0[0] + x / (R * k * rad), c0[1] + y / (R * rad)];
  m.easeTo({ center, zoom: z, bearing: b0, pitch: S.tilt ? 50 : 0, padding: P, duration: dur });
}
function fit(instant) {
  const pts = []; S.d.boundary.forEach(r => r.forEach(p => pts.push(p)));
  frameTo(pts, pad(), 18.2, instant ? 0 : 800);
}
const ICON = {
  mosque: '<svg viewBox="0 0 24 24"><path d="M4 21V11a8 8 0 0 1 16 0v10M2 21h20M12 3v2"/></svg>',
  school: '<svg viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/></svg>',
  park: '<svg viewBox="0 0 24 24"><path d="M12 22v-6M7 16h10l-5-12z"/></svg>'
};
function addMarkers() {
  const name = { mosque: 'الجامع', school: 'مدرسة', park: 'حديقة' }, L = local(S.d.plan.center), G = [];
  S.d.services.filter(s => ['mosque', 'school', 'park'].includes(s.t) && s.lc).forEach(s => {
    const q = L(s.lc), g = G.find(g => Math.hypot(g.q[0] - q[0], g.q[1] - q[1]) < 90);
    if (g) { g.items.push(s); } else G.push({ q, items: [s] });
  });
  G.forEach(g => {
    const types = [...new Set(g.items.map(s => s.t))], el = document.createElement('div'); el.className = 'mk';
    el.innerHTML = ICON[types[0]] + '<span>' + types.map(t => { const n = g.items.filter(s => s.t === t).length; return name[t] + (n > 1 ? ' ×' + n : ''); }).join(' و') + '</span>';
    const lc = g.items.reduce((a, s) => [a[0] + s.lc[0] / g.items.length, a[1] + s.lc[1] / g.items.length], [0, 0]);
    S.markers.push(new maplibregl.Marker({ element: el }).setLngLat(lc).addTo(S.map));
  });
}
function setSel(id) {
  const m = S.map; if (!m || !m.getSource('plots')) return;
  if (S.sel) m.setFeatureState({ source: 'plots', id: S.sel }, { sel: false });
  S.sel = id || null;
  if (S.selMk) { S.selMk.remove(); S.selMk = null; }
  if (id) {
    m.setFeatureState({ source: 'plots', id }, { sel: true });
    const p = S.byId[id]; const el = document.createElement('div'); el.className = 'mk sel'; el.textContent = id === 'C1' ? 'القطعة بدون رقم' : 'قطعة ' + id;
    S.selMk = new maplibregl.Marker({ element: el, offset: [0, -4] }).setLngLat(p.c).addTo(m);
  }
}
function hl(id, on) { const m = S.map; if (m && m.getSource('plots') && id) m.setFeatureState({ source: 'plots', id }, { hl: on }); }
function flyTo(p) {
  const pts = []; rings(p.g).forEach(r => r.forEach(x => pts.push([p.c[0] + (x[0] - p.c[0]) * 2.6, p.c[1] + (x[1] - p.c[1]) * 2.6])));
  const P = IS_PHONE() ? { top: 150, bottom: Math.round(innerHeight * 0.5), left: 60, right: 80 } : { top: 180, bottom: 160, left: 200, right: 440 + 200 };
  frameTo(pts, P, IS_PHONE() ? 18 : 18.4, 900);
}

/* ---------- where am I (site visits) ---------- */
let ME = null, MEW = null;
function locateMe() {
  const b = $('#cMe');
  if (MEW != null) { navigator.geolocation.clearWatch(MEW); MEW = null; if (ME) { ME.remove(); ME = null; } b.classList.remove('on'); return; }
  if (!navigator.geolocation) { toast('المتصفح لا يدعم تحديد الموقع'); return; }
  toast('نحدد موقعك'); let first = true;
  MEW = navigator.geolocation.watchPosition(pos => {
    const ll = [pos.coords.longitude, pos.coords.latitude], c = S.d.plan.center;
    const km = Math.hypot((ll[0] - c[0]) * 111.32 * Math.cos(c[1] * rad), (ll[1] - c[1]) * 110.57);
    if (!ME) { const el = document.createElement('div'); el.className = 'me'; ME = new maplibregl.Marker({ element: el }).setLngLat(ll).addTo(S.map); } else ME.setLngLat(ll);
    b.classList.add('on');
    if (first) { first = false; T('locate_used', { km: Math.round(km * 10) / 10 });
      if (km < 2) S.map.easeTo({ center: ll, zoom: Math.max(S.map.getZoom(), 17.5), duration: 800 });
      else toast('أنت على بعد ' + N(km, 1) + ' كم من المخطط'); }
  }, () => { toast('لم نتمكن من تحديد موقعك · اسمح للمتصفح بالموقع'); if (MEW != null) navigator.geolocation.clearWatch(MEW); MEW = null; b.classList.remove('on'); }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 });
}

/* ---------- sheet (phone) ---------- */
function initSheet() {
  const sh = $('#sheet'), g = $('#grip'); let y0 = null, t0 = 0, h = 0;
  const snap = i => { sh.dataset.snap = i; };
  g.addEventListener('click', () => snap(sh.dataset.snap === '2' ? 1 : 2));
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.click(); } });
  g.addEventListener('pointerdown', e => { y0 = e.clientY; t0 = performance.now(); h = sh.getBoundingClientRect().top; sh.classList.add('drag'); g.setPointerCapture(e.pointerId); });
  g.addEventListener('pointermove', e => { if (y0 == null) return; const dy = e.clientY - y0; sh.style.transform = 'translateY(' + Math.max(0, h + dy - (innerHeight - sh.offsetHeight)) + 'px)'; });
  const end = e => { if (y0 == null) return; const dy = e.clientY - y0, v = dy / (performance.now() - t0); sh.classList.remove('drag'); sh.style.transform = ''; const cur = +sh.dataset.snap; if (Math.abs(dy) > 30 || Math.abs(v) > 0.5) snap(dy < 0 ? Math.min(2, cur + 1) : Math.max(0, cur - 1)); y0 = null; };
  g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
}
function snap(i) { $('#sheet').dataset.snap = i; }

/* ---------- routing ---------- */
function go(h) { if (location.hash === h) route(); else location.hash = h; }
function route(fromLoad) {
  if (!S.d) return;
  const h = location.hash.replace(/^#\/?/, ''), [a, b] = h.split('/');
  document.querySelectorAll('.tabs a').forEach(x => x.classList.toggle('on', x.dataset.nav === (a === 'auction' ? 'auction' : 'home')));
  $('#view').scrollTop = 0;
  if (a === 'compare') { setSel(null); compareView(); if (S.ready) fit(); if (IS_PHONE()) snap(2); T('compare_viewed', { n: FAV.get().length }); return; }
  if (a === 'p' && S.byId[b]) { T('plot_viewed', { plot: b, status: S.byId[b].s }); plotView(S.byId[b]); if (S.ready) { setSel(b); flyTo(S.byId[b]); } if (IS_PHONE()) snap(1); }
  else if (a === 'file' && S.byId[b]) { plotView(S.byId[b], 'file'); setSel(b); }
  else if (a === 'auction') { setSel(null); auctionView(b); if (fromLoad !== true && S.ready) fit(); if (b && b.startsWith('reg') && IS_PHONE()) snap(2); }
  else { setSel(null); homeView(); if (fromLoad !== true && S.ready) fit(); }
}

/* ---------- views ---------- */
function plotCard(p) {
  const r = p.R, area = N(p.a);
  return '<button class="card" type="button" data-id="' + esc(p.id) + '"><div class="row"><span class="pn">' + (p.id === 'C1' ? 'قطعة بدون رقم' : 'قطعة <span class="num">' + esc(p.id) + '</span>') + '</span><span class="sp"></span><span class="pa"><span class="num">' + area + '</span> م²</span></div>' +
    '<div class="why">' + esc(p.u) + (p.b ? ' · بلوك ' + esc(p.b) : '') + ' · ' + esc(r.faces === 1 ? 'واجهة واحدة' : r.faces === 2 ? 'واجهتان' : r.faces + ' واجهات') + '</div>' +
    '<div class="tags">' + r.pts.slice(0, 3).map((t, i) => '<span class="tag' + (i === 0 ? ' g' : '') + '">' + esc(t) + '</span>').join('') + '</div></button>';
}
function homeView() {
  const d = S.d, av = d.avail, F = S.filter;
  const list = av.filter(p => F === 'all' || (F === 'outer' && p.R.outer) || (F === 'corner' && p.cn) || (F === 'big' && p.a >= 2000) || (F === 'w26' && p.R.w26));
  const tot = av.reduce((s, p) => s + p.a, 0);
  $('#view').innerHTML =
    '<div class="eyebrow">مخطط الياقوت · جدة</div>' +
    '<h1><span class="num">' + av.length + '</span> قطعة تجارية<br><span class="g">متاحة الآن</span></h1>' +
    '<p class="lead">كل القطع مرسومة من المخطط المساحي المعتمد فوق صورة الأرض الحقيقية · اضغط أي قطعة لترى ملفها</p>' +
    '<div class="stats"><div class="stat"><b><span class="num">' + N(tot, 0) + '</span><small>م²</small></b><span>متاحة إجمالا</span></div><div class="stat"><b class="num">' + d.plots.length + '</b><span>قطعة في المخطط</span></div><div class="stat"><b><span class="num">4.6</span><small>كم</small></b><span>عن برج جدة</span></div></div>' +
    '<a class="box gold" href="#/auction" style="display:block"><div class="row"><div><div class="eyebrow">مزاد علني إلكتروني</div><h3 style="margin-top:4px">سجل اهتمامك بالمزاد على القطع المتاحة</h3><div class="small muted">الموعد يعلن بعد موافقة الهيئة العامة للعقار</div></div><span class="sp"></span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 6l-6 6 6 6"/></svg></div></a>' +
    '<form class="find" id="find" role="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="fq" inputmode="numeric" placeholder="ابحث برقم أي قطعة في المخطط" aria-label="رقم القطعة" autocomplete="off"></form>' +
    (FAV.get().length ? '<a class="box mine" href="#/compare"><span>قائمتي</span><b class="num">' + FAV.get().length + '</b><span class="sp"></span><span class="small">قارن بينها ›</span></a>' : '') +
    '<div class="chips" role="tablist">' + [['all', 'الكل'], ['outer', 'على الطريق الخارجي'], ['w26', 'شارع 26 م'], ['corner', 'زاوية'], ['big', 'أكبر من 2,000 م²']].map(([k, t]) => '<button class="chip' + (F === k ? ' on' : '') + '" role="tab" aria-selected="' + (F === k) + '" data-f="' + k + '">' + t + '</button>').join('') + '</div>' +
    '<div class="cards">' + (list.length ? list.map(plotCard).join('') : '<div class="box muted">لا توجد قطعة متاحة بهذا الوصف الآن</div>') + '</div>' +
    '<p class="src">حالة القطع من موقع المخطط بتاريخ 30 ديسمبر 2026 وقد تتغير · المساحات من المخطط المعتمد · الأطوال تقريبية</p>';
  bindCards();
  $('#view').querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { S.filter = b.dataset.f; T('filter_used', { filter: S.filter }); homeView(); }));
  $('#find').addEventListener('submit', e => { e.preventDefault(); const q = $('#fq').value.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\D/g, ''); T('plot_searched', { q, found: !!S.byId[q] }); if (S.byId[q]) go('#/p/' + q); else toast(q ? 'لا توجد قطعة بالرقم ' + q + ' في هذا المخطط' : 'اكتب رقم القطعة'); });
}
function bindCards() {
  $('#view').querySelectorAll('.card[data-id]').forEach(c => {
    c.addEventListener('click', () => go('#/p/' + c.dataset.id));
    c.addEventListener('mouseenter', () => hl(c.dataset.id, true)); c.addEventListener('mouseleave', () => hl(c.dataset.id, false));
  });
}

function diagram(p, light) {
  const L = local(p.c), Rt = rot(BEARING), W = 340, H = 250, P = 46;
  const rs = rings(p.g).map(r => r.map(x => Rt(L(x))));
  const all = [].concat(...rs), b = bbox(all), sc = Math.min((W - 2 * P) / (b[2] - b[0]), (H - 2 * P) / (b[3] - b[1]));
  const T = ([x, y]) => [P + (x - b[0]) * sc + ((W - 2 * P) - (b[2] - b[0]) * sc) / 2, H - P - (y - b[1]) * sc - ((H - 2 * P) - (b[3] - b[1]) * sc) / 2];
  const ink = light ? '#021a1d' : '#f2faf7', mut = light ? '#555' : 'rgba(242,250,247,.6)';
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="شكل القطعة وواجهاتها">';
  rs.forEach(r => { s += '<path d="' + r.map((q, i) => (i ? 'L' : 'M') + T(q).map(v => v.toFixed(1)).join(' ')).join('') + 'Z" fill="rgba(220,198,148,.35)" stroke="' + (light ? '#8a6a2a' : '#f1e3bb') + '" stroke-width="2"/>'; });
  // frontage labels: place each label outside the edge facing its direction
  const dirV = { 'شمال': [0, 1], 'جنوب': [0, -1], 'شرق': [1, 0], 'غرب': [-1, 0], 'شمال شرق': [.7, .7], 'شمال غرب': [-.7, .7], 'جنوب شرق': [.7, -.7], 'جنوب غرب': [-.7, -.7] };
  const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, hw = (b[2] - b[0]) / 2, hh = (b[3] - b[1]) / 2;
  p.fr.forEach(f => {
    const v = dirV[f.dir]; if (!v) return; const [vx, vy] = Rt(v), m = Math.hypot(vx, vy); const ux = vx / m, uy = vy / m;
    const k = Math.min(Math.abs(ux) > 1e-6 ? hw / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-6 ? hh / Math.abs(uy) : 1e9);
    const [X, Y] = T([cx + ux * k, cy + uy * k]), ox = ux * 26, oy = -uy * 20;
    const t = f.o ? 'الطريق الخارجي' : 'شارع ' + f.w + ' م';
    s += '<text x="' + (X + ox).toFixed(1) + '" y="' + (Y + oy + 5).toFixed(1) + '" text-anchor="middle" font-size="14" font-weight="600" fill="' + ink + '" font-family="IBM Plex Sans Arabic,system-ui">' + t + '</text>';
  });
  // north arrow
  const [nx, ny] = Rt([0, 1]); s += '<g transform="translate(' + (W - 24) + ',26) rotate(' + (Math.atan2(nx, ny) / rad) + ')"><path d="M0 -12 L6 8 L0 4 L-6 8Z" fill="' + (light ? '#8a6a2a' : '#dcc694') + '"/></g><text x="' + (W - 24) + '" y="52" text-anchor="middle" font-size="11" fill="' + mut + '" font-family="IBM Plex Sans Arabic,system-ui">شمال</text>';
  s += '<text x="' + (W / 2) + '" y="' + (H / 2 + 6) + '" text-anchor="middle" font-size="16" font-weight="700" fill="' + ink + '" font-family="IBM Plex Sans Arabic,system-ui">' + N(p.a) + ' م²</text></svg>';
  return s;
}

function plotView(p, mode) {
  const r = p.R, us = uses(p), name = p.id === 'C1' ? 'القطعة بدون رقم' : 'قطعة ' + p.id, sold = p.s === 'sold';
  const tab = mode === 'file' ? 'file' : (S.tab || 'over');
  const idx = S.d.avail.indexOf(p), prev = idx > 0 ? S.d.avail[idx - 1] : null, next = idx >= 0 && idx < S.d.avail.length - 1 ? S.d.avail[idx + 1] : null;
  const head =
    '<div class="row"><a class="back" href="#/">‹ كل القطع</a><span class="sp"></span>' +
    (idx >= 0 ? '<span class="tiny"><span class="num">' + (idx + 1) + '</span> من <span class="num">' + S.d.avail.length + '</span> متاحة</span>' +
      '<button class="btn ghost sm" type="button" ' + (prev ? 'data-go="' + esc(prev.id) + '"' : 'disabled') + ' aria-label="السابقة">›</button><button class="btn ghost sm" type="button" ' + (next ? 'data-go="' + esc(next.id) + '"' : 'disabled') + ' aria-label="التالية">‹</button>' : '') + '</div>' +
    '<div class="eyebrow" style="margin-top:6px">' + esc(p.u) + (p.b ? ' · بلوك ' + esc(p.b) : '') + ' · ' + (sold ? 'مباعة' : 'متاحة') + '</div>' +
    '<h1>' + esc(name) + '</h1>' +
    '<div class="acts"><button type="button" class="act' + (FAV.has(p.id) ? ' on' : '') + '" id="aFav" aria-pressed="' + FAV.has(p.id) + '"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg><span>' + (FAV.has(p.id) ? 'في قائمتي' : 'احفظ') + '</span></button><button type="button" class="act" id="aShare"><svg viewBox="0 0 24 24"><path d="M12 3v13M7 8l5-5 5 5M5 14v5h14v-5"/></svg><span>شارك</span></button><a class="act" href="#/compare"><svg viewBox="0 0 24 24"><path d="M4 6h7v12H4zM13 6h7v12h-7z"/></svg><span>قارن</span></a></div>' +
    '<div class="stats"><div class="stat"><b><span class="num">' + N(p.a) + '</span><small>م²</small></b><span>من المخطط</span></div><div class="stat"><b><span class="num">' + p.w + '×' + p.d + '</span><small>م</small></b><span>تقريبا</span></div><div class="stat"><b class="num">' + r.faces + '</b><span>' + (r.faces === 1 ? 'واجهة' : 'واجهات') + '</span></div></div>' +
    '<div class="diag">' + diagram(p) + '</div>' +
    '<div class="seg" role="tablist">' + [['over', 'الموقع'], ['inv', 'ملف الاستثمار'], ['auc', 'المزاد']].map(([k, t]) => '<button type="button" role="tab" data-t="' + k + '" class="' + (tab === k || (tab === 'file' && k === 'inv') ? 'on' : '') + '">' + t + '</button>').join('') + '</div>';
  let body = '';
  if (tab === 'over') {
    body = '<h2>ما يميز موقعها</h2><ul class="list">' + (r.why.length ? r.why : ['قطعة تجارية داخل مخطط معتمد بخدمات مكتملة التخطيط']).map((t, i) => '<li><i>' + (i + 1) + '</i><span>' + esc(t) + '</span></li>').join('') + '</ul>' +
      '<h2>الواجهات</h2><dl class="kv">' + p.fr.map(f => '<dt>' + esc(f.dir) + '</dt><dd>' + (f.o ? 'الطريق الخارجي' : 'شارع <span class="num">' + f.w + '</span> م') + ' · طول <span class="num">' + N(f.len, 0) + '</span> م</dd>').join('') + '</dl>' +
      '<h2>المسافات مشيا</h2><dl class="kv"><dt>الجامع</dt><dd><span class="num">' + N(p.dm, 0) + '</span> م · <span class="num">' + walkMin(p.dm) + '</span> د</dd><dt>أقرب مدرسة</dt><dd><span class="num">' + N(p.ds, 0) + '</span> م · <span class="num">' + walkMin(p.ds) + '</span> د</dd><dt>أقرب حديقة</dt><dd><span class="num">' + N(p.dp, 0) + '</span> م · <span class="num">' + walkMin(p.dp) + '</span> د</dd></dl>' +
      '<h2>حول المخطط</h2><dl class="kv">' + LM.map(l => '<dt>' + l.n + '</dt><dd><span class="num">' + l.km + '</span> كم خط مستقيم</dd>').join('') + '</dl>' +
      '<h2>إحداثيات الأركان</h2><div class="box small" style="direction:ltr;text-align:left;font-variant-numeric:tabular-nums">' + (p.cr || ring(p.g).slice(0, -1)).map((q, i) => (i + 1) + '. ' + q[1].toFixed(6) + ', ' + q[0].toFixed(6)).join('<br>') + '</div>' +
      '<div class="btns"><button class="btn ghost" type="button" id="cp">نسخ الإحداثيات</button><a class="btn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + p.c[1] + ',' + p.c[0] + '">افتح في خرائط قوقل</a></div>' +
      '<p class="src">المسافات بخط مستقيم من حدود المخطط وزمن المشي تقدير · الأطوال محسوبة من الرسم وليست من الصك</p>';
  } else if (tab === 'inv' || tab === 'file') {
    body = '<h2>أفضل استخدامات القطعة</h2><p class="small muted">ترتيب مبني على الواجهات والمساحة والجيران فقط · كل خيار يحتاج تأكيد اشتراطات البناء من أمانة جدة</p><div class="box">' +
      us.map((u, i) => '<div class="opt"><div class="row"><span class="rank">الخيار ' + (i + 1) + '</span><span class="sp"></span><span class="tiny">ملاءمة <span class="num">' + u.fit + '</span>%</span></div><h3>' + esc(u.name) + '</h3><div class="small muted">' + esc(u.why) + '</div><div class="meter"><i style="width:' + u.fit + '%"></i></div><div class="tiny" style="margin-top:8px">تأكد من: ' + esc(u.check) + '</div></div>').join('') + '</div>' +
      '<h2>حاسبة الأرض</h2><div class="box calc" id="calc"><label for="pp">سعر المتر الذي تفكر فيه</label><div class="inrow"><input type="range" id="pp" min="3000" max="9000" step="50" value="' + MKT.mid + '"><output id="ppo" class="num"></output></div>' +
      '<div class="res"><div><b class="num" id="rTot"></b><span>قيمة الأرض بالريال</span></div><div><b class="num" id="rDep"></b><span>أقصى تأمين دخول للمزاد <span class="num">5</span>%</span></div></div>' +
      '<p class="note">أسعار العرض المعلنة للأراضي التجارية في حي الياقوت بين <span class="num">' + N(MKT.lo, 0) + '</span> و<span class="num">' + N(MKT.hi, 0) + '</span> ريال للمتر في ديسمبر 2026 · هذه أسعار طلب بائعين وليست تقييما معتمدا · سعر افتتاح المزاد يحدده تقييم مقيم معتمد</p>' +
      '<p class="src">مصدر أسعار العرض: <a href="' + MKT.src + '" target="_blank" rel="noopener">إعلانات عقار لحي الياقوت</a> · نسبة التأمين حسب لائحة المزادات العقارية <a href="https://rega.gov.sa/en/rules-regulations-and-guidelines/regulations/regulations-of-real-estate-auctions" target="_blank" rel="noopener">الهيئة العامة للعقار</a></p></div>' +
      '<h2>قبل أن تقرر</h2><ul class="list"><li><i>1</i><span>اطلب صورة الصك ورقم القطعة في المخطط المعتمد وتأكد من خلوها من الرهن</span></li><li><i>2</i><span>اطلب اشتراطات البناء للقطعة من بلدي أو أمانة جدة: نسبة البناء والأدوار والارتدادات والمواقف</span></li><li><i>3</i><span>زر الموقع وقف على الواجهتين في وقت الذروة</span></li><li><i>4</i><span>قارن سعرك بصفقات الحي المسجلة في البورصة العقارية لا بالإعلانات فقط</span></li></ul>' +
      '<div class="btns"><button class="btn ghost" type="button" id="pr">حمل ملف القطعة PDF</button><a class="btn ghost" href="#/auction">ادخل المزاد</a></div>';
  } else {
    body = '<h2>القطعة في المزاد</h2><div class="box gold"><dl class="kv"><dt>رقم اللوت</dt><dd>' + (idx >= 0 ? 'لوت <span class="num">' + (idx + 1) + '</span>' : '—') + '</dd><dt>سعر الافتتاح</dt><dd>بعد التقييم المعتمد</dd><dt>تأمين الدخول</dt><dd>حتى <span class="num">5</span>% من التقييم</dd><dt>موعد الجلسة</dt><dd>بعد موافقة الهيئة</dd></dl></div>' +
      '<p class="note">لا تباع القطعة بأقل من القيمة التي يوافق عليها المالك كتابيا · يعاد التأمين لغير الفائزين خلال <span class="num">3</span> أيام عمل حسب لائحة الهيئة</p>' +
      '<div class="btns"><a class="btn" href="#/auction/reg?lot=' + esc(p.id) + '">سجل اهتمامك بهذه القطعة</a><a class="btn ghost" href="#/auction">كيف يعمل المزاد</a></div>';
  }
  $('#view').innerHTML = head + body + printFile(p, us);
  $('#view').querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { S.tab = b.dataset.t; T('plot_tab', { plot: p.id, tab: S.tab }); plotView(p); }));
  $('#aFav').addEventListener('click', () => { const on = FAV.toggle(p.id); T(on ? 'plot_saved' : 'plot_unsaved', { plot: p.id }); toast(on ? 'أضيفت لقائمتك · قارن حتى 3 قطع' : 'أزيلت من قائمتك'); plotView(p); });
  $('#aShare').addEventListener('click', () => sharePlot(p));
  $('#view').querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go('#/p/' + b.dataset.go)));
  const cp = $('#cp'); if (cp) cp.addEventListener('click', () => { const t = (p.cr || ring(p.g).slice(0, -1)).map(q => q[1].toFixed(6) + ', ' + q[0].toFixed(6)).join('\n'); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('نسخت الإحداثيات'), () => toast('انسخها من المربع')); });
  const pr = $('#pr'); if (pr) pr.addEventListener('click', () => { T('plot_file_printed', { plot: p.id }); print(); });
  const pp = $('#pp'); if (pp) { const up = () => { const v = +pp.value; $('#ppo').textContent = N(v, 0) + ' ر/م²'; $('#rTot').textContent = N(v * p.a, 0); $('#rDep').textContent = N(v * p.a * 0.05, 0); }; pp.addEventListener('input', up); pp.addEventListener('change', () => T('calc_used', { plot: p.id, price: +pp.value })); up(); }
  if (mode === 'file') setTimeout(() => print(), 400);
}

function printFile(p, us) {
  const r = p.R, name = p.id === 'C1' ? 'القطعة بدون رقم' : 'قطعة ' + p.id;
  return '<section class="print"><div class="page"><div class="eyebrow">تقصي · ملف قطعة</div><h1>' + esc(name) + ' · مخطط الياقوت</h1><p class="muted">' + esc(p.u) + (p.b ? ' · بلوك ' + esc(p.b) : '') + ' · حي الياقوت شمال جدة · بيانات 30 ديسمبر 2026</p>' +
    '<div class="stats"><div class="stat"><b>' + N(p.a) + ' م²</b><span>المساحة من المخطط المعتمد</span></div><div class="stat"><b>' + p.w + '×' + p.d + ' م</b><span>الأبعاد تقريبية</span></div><div class="stat"><b>' + r.faces + '</b><span>واجهات</span></div></div>' +
    '<div class="diag">' + diagram(p, true) + '</div>' +
    '<h2>الموقع</h2><dl class="kv">' + p.fr.map(f => '<dt>واجهة ' + esc(f.dir) + '</dt><dd>' + (f.o ? 'الطريق الخارجي' : 'شارع ' + f.w + ' م') + ' · ' + N(f.len, 0) + ' م</dd>').join('') + '<dt>الجامع</dt><dd>' + N(p.dm, 0) + ' م</dd><dt>أقرب مدرسة</dt><dd>' + N(p.ds, 0) + ' م</dd><dt>أقرب حديقة</dt><dd>' + N(p.dp, 0) + ' م</dd>' + LM.map(l => '<dt>' + l.n + '</dt><dd>' + l.km + ' كم</dd>').join('') + '</dl>' +
    '<h2>ما يميزها</h2><ul class="list">' + r.why.map((t, i) => '<li><i>' + (i + 1) + '</i><span>' + esc(t) + '</span></li>').join('') + '</ul></div>' +
    '<div class="page"><h2>أفضل الاستخدامات</h2>' + us.map((u, i) => '<div class="opt"><b>' + (i + 1) + '. ' + esc(u.name) + '</b> · ملاءمة ' + u.fit + '%<div class="muted">' + esc(u.why) + '</div><div class="tiny">تأكد من: ' + esc(u.check) + '</div></div>').join('') +
    '<h2>القيمة</h2><dl class="kv"><dt>أسعار العرض في الحي</dt><dd>' + N(MKT.lo, 0) + ' إلى ' + N(MKT.hi, 0) + ' ر/م²</dd><dt>قيمة الأرض على هذا النطاق</dt><dd>' + N(MKT.lo * p.a, 0) + ' إلى ' + N(MKT.hi * p.a, 0) + ' ريال</dd><dt>تأمين دخول المزاد</dt><dd>حتى 5% من التقييم المعتمد</dd></dl><p class="note">أسعار العرض من إعلانات حي الياقوت ديسمبر 2026 وليست تقييما · سعر الافتتاح يحدده مقيم معتمد</p>' +
    '<h2>إحداثيات الأركان</h2><div style="direction:ltr;text-align:left">' + (p.cr || ring(p.g).slice(0, -1)).map((q, i) => (i + 1) + '. ' + q[1].toFixed(6) + ', ' + q[0].toFixed(6)).join('<br>') + '</div>' +
    '<p class="src">المصدر: المخطط المساحي المنشور على موقع المخطط · الأطوال محسوبة من الرسم · هذا الملف للتعريف ولا يغني عن الصك واشتراطات الأمانة</p></div></section>';
}

/* ---------- compare ---------- */
function compareView() {
  const ids = FAV.get().filter(id => S.byId[id]), ps = ids.map(id => S.byId[id]);
  let h = '<a class="back" href="#/">‹ كل القطع</a><div class="eyebrow">قائمتي</div><h1>' + (ps.length ? 'قارن بين قطعك' : 'قائمتك فارغة') + '</h1>';
  if (!ps.length) { $('#view').innerHTML = h + '<p class="lead">افتح أي قطعة واضغط احفظ لتضيفها هنا · ثم قارن الواجهات والمسافات والقيمة جنبا إلى جنب</p><div class="btns"><a class="btn" href="#/">تصفح القطع</a></div>'; return; }
  const show = ps.slice(-3), V = p => MKT.mid * p.a, best = (k, hi) => { const v = show.map(k); return v.map(x => x === (hi ? Math.max(...v) : Math.min(...v)) && show.length > 1); };
  const rows = [
    ['المساحة', p => N(p.a) + ' م²', best(p => p.a, true)],
    ['الأبعاد', p => p.w + '×' + p.d + ' م'],
    ['الواجهات', p => String(p.R.faces), best(p => p.R.faces, true)],
    ['على الطريق الخارجي', p => p.R.outer ? 'نعم' : 'لا'],
    ['أعرض شارع', p => Math.max(...p.fr.map(f => f.w || 0)) ? Math.max(...p.fr.map(f => f.w || 0)) + ' م' : 'الطريق'],
    ['زاوية', p => p.cn ? 'نعم' : 'لا'],
    ['الجامع', p => N(p.dm, 0) + ' م', best(p => p.dm, false)],
    ['أقرب مدرسة', p => N(p.ds, 0) + ' م', best(p => p.ds, false)],
    ['أقرب حديقة', p => N(p.dp, 0) + ' م', best(p => p.dp, false)],
    ['أفضل استخدام', p => uses(p)[0].name],
    ['القيمة على <span class="num">' + N(MKT.mid, 0) + '</span> ر/م²', p => N(V(p), 0), null]
  ];
  h += '<p class="lead">' + (ps.length > 3 ? 'تظهر آخر 3 قطع حفظتها · ' : '') + 'الأفضل في كل صف بالذهبي</p><div class="cmp" style="--n:' + show.length + '"><div class="ch"></div>' + show.map(p => '<a class="ch" href="#/p/' + esc(p.id) + '">' + esc(pname(p)) + '</a>').join('');
  rows.forEach(([k, f, b]) => { h += '<div class="ck">' + k + '</div>' + show.map((p, i) => '<div class="cv' + (b && b[i] ? ' win' : '') + '">' + esc(f(p)) + '</div>').join(''); });
  h += '</div><p class="src">القيمة للمقارنة فقط على متوسط أسعار العرض في الحي وليست تقييما</p><div class="btns"><a class="btn" href="#/auction/reg?lot=' + show.map(p => esc(p.id)).join(',') + '">سجل اهتمامك بها</a><button class="btn ghost" type="button" id="clr">امسح القائمة</button></div>';
  $('#view').innerHTML = h;
  $('#clr').addEventListener('click', () => { FAV.set([]); compareView(); });
  show.forEach(p => hl(p.id, true));
}

/* ---------- auction ---------- */
function auctionView(sub) {
  const av = S.d.avail;
  if (sub && sub.startsWith('reg')) return regView();
  $('#view').innerHTML =
    '<div class="eyebrow">مزاد تقصي العلني الإلكتروني</div><h1>مزاد القطع التجارية في مخطط الياقوت</h1>' +
    '<p class="lead"><span class="num">' + av.length + '</span> قطعة بمساحة إجمالية <span class="num">' + N(av.reduce((s, p) => s + p.a, 0), 0) + '</span> م² · لكل قطعة ملف استثماري مفتوح قبل الجلسة</p>' +
    '<div class="box gold"><dl class="kv"><dt>الحالة</dt><dd>قيد التجهيز</dd><dt>موعد الجلسة</dt><dd>يعلن بعد موافقة الهيئة</dd><dt>طريقة الدخول</dt><dd>نفاذ الوطني</dd><dt>تأمين الدخول</dt><dd>حتى <span class="num">5</span>% من التقييم</dd></dl></div>' +
    '<div class="btns"><a class="btn" href="#/auction/reg">سجل اهتمامك</a><a class="btn ghost" href="#/">تصفح القطع</a></div>' +
    '<h2>كيف يعمل المزاد</h2><ol class="steps">' +
    [['تقييم معتمد لكل قطعة', 'مقيم معتمد يحدد قيمة كل قطعة وتعتمد قيمة الافتتاح مع المالك'], ['موافقة الهيئة العامة للعقار', 'يقدم طلب المزاد قبل موعده بـ 15 يوما على الأقل'], ['نشر كراسة المزاد', 'تنشر قبل الجلسة بـ 5 أيام على الأقل وفيها كل ما يؤثر على القيمة'], ['التسجيل والتأمين', 'تدخل بحساب نفاذ وتدفع تأمين الدخول للقطع التي تريدها'], ['جلسة المزايدة المباشرة', 'مزايدة علنية إلكترونية مع عداد وقت لكل قطعة'], ['الترسية والإفراغ', 'يكمل الفائز السداد في المدة المحددة ويعاد التأمين للبقية خلال 3 أيام عمل']].map(([a, b]) => '<li><b>' + a + '</b><span>' + b + '</span></li>').join('') + '</ol>' +
    '<h2>غرفة المزايدة</h2><p class="small muted">هكذا تبدو الجلسة على الجوال · الأرقام في هذا العرض للتوضيح فقط وليست مزايدات حقيقية</p>' + liveRoom(av[0]) +
    '<h2>القطع في المزاد</h2><div class="cards">' + av.map(plotCard).join('') + '</div>' +
    '<p class="src">خطوات المزاد حسب <a href="https://rega.gov.sa/en/rules-regulations-and-guidelines/regulations/regulations-of-real-estate-auctions" target="_blank" rel="noopener">لائحة المزادات العقارية</a> · المزاد ينظم عبر منشأة مرخصة لمزاولة المزادات</p>';
  bindCards(); startLive(av[0]);
}
function liveRoom(p) {
  return '<div class="live" id="live"><div class="row"><span class="demo">عرض توضيحي</span><span class="sp"></span><span class="clock" id="lvClock"></span></div>' +
    '<div class="small muted" style="margin-top:10px">لوت <span class="num">1</span> · قطعة <span class="num">' + esc(p.id) + '</span> · <span class="num">' + N(p.a) + '</span> م²</div>' +
    '<div class="big num" id="lvBid"></div><div class="tiny">أعلى مزايدة بالريال</div>' +
    '<div class="btns"><button class="btn" type="button" id="lvUp">زايد <span class="num">+50,000</span></button><button class="btn ghost" type="button" id="lvAuto">حد أقصى تلقائي</button></div>' +
    '<ul class="feed" id="lvFeed"></ul></div>';
}
let LV = null;
function startLive(p) {
  clearInterval(LV);
  let bid = Math.round(p.a * MKT.lo / 50000) * 50000, t = 180, me = false; const feed = [];
  const who = ['مزايد 14', 'مزايد 07', 'مزايد 22', 'مزايد 03'];
  const draw = () => { const b = $('#lvBid'); if (!b) { clearInterval(LV); return; } b.textContent = N(bid, 0); $('#lvClock').textContent = 'متبقي ' + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); $('#lvFeed').innerHTML = feed.slice(0, 6).map(f => '<li><span>' + f[0] + '</span><span class="num">' + N(f[1], 0) + '</span></li>').join(''); };
  const add = (w, v) => { bid = v; feed.unshift([w, v]); if (t < 30) t = 30; draw(); };
  add(who[0], bid);
  $('#lvUp').addEventListener('click', () => { me = true; add('أنت', bid + 50000); toast('هذا عرض توضيحي ولم ترسل مزايدة'); });
  $('#lvAuto').addEventListener('click', () => toast('في الجلسة الحقيقية تحدد حدك الأعلى ويزايد النظام عنك بالتدريج'));
  LV = setInterval(() => { t = Math.max(0, t - 1); if (t > 0 && Math.random() < 0.08) add(who[1 + Math.floor(Math.random() * 3)], bid + 50000); if (t === 0) { clearInterval(LV); $('#lvClock').textContent = 'انتهى العرض'; } draw(); }, 1000);
  draw();
}
function regView() {
  const lot = (new URLSearchParams(location.hash.split('?')[1] || '').get('lot') || '').split(',');
  T('register_started', { lot: lot.join(',') });
  const av = S.d.avail;
  $('#view').innerHTML = '<a class="back" href="#/auction">‹ المزاد</a><div class="eyebrow">تسجيل اهتمام</div><h1>نبلغك أول ما يعتمد موعد المزاد</h1><p class="lead">التسجيل هنا لا يلزمك بشيء ولا يطلب أي دفع · التسجيل الرسمي يكون بنفاذ عند فتح المزاد</p>' +
    '<form class="form" id="reg" novalidate><label for="fn">الاسم</label><input id="fn" name="n" autocomplete="name" required>' +
    '<label for="fp">رقم الجوال</label><input id="fp" name="p" inputmode="tel" autocomplete="tel" placeholder="05xxxxxxxx" required>' +
    '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    '<label for="fg">هدفك</label><select id="fg" name="g"><option>أبني وأشغل نشاطي</option><option>أبني وأؤجر</option><option>استثمار وإعادة بيع</option><option>أمثل جهة أو شركة</option></select>' +
    '<label>القطع التي تهمك</label><div class="lots">' + av.map(p => '<label><input type="checkbox" name="l" value="' + esc(p.id) + '"' + (lot.includes(p.id) || FAV.has(p.id) ? ' checked' : '') + '><span>' + (p.id === 'C1' ? 'بدون رقم' : esc(p.id)) + ' · ' + N(p.a, 0) + '</span></label>').join('') + '</div>' +
    '<div class="sticky"><button class="btn" type="submit">أرسل اهتمامي</button></div></form>' +
    '<p class="src">يصل طلبك لفريق تقصي مباشرة · نستخدم اسمك ورقمك للتواصل بخصوص هذا المزاد فقط</p>';
  $('#reg').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, nm = f.n.value.trim(), ph = f.p.value.replace(/[^\d+]/g, '');
    if (nm.length < 2) { toast('اكتب اسمك'); f.n.focus(); return; }
    if (!/^(\+?966|0)?5\d{8}$/.test(ph)) { toast('اكتب رقم جوال سعودي صحيح'); f.p.focus(); return; }
    const lots = [...f.querySelectorAll('input[name=l]:checked')].map(x => x.value);
    const msg = 'السلام عليكم\nأرغب في التسجيل بمزاد مخطط الياقوت\nالاسم: ' + nm + '\nالجوال: ' + ph + '\nالهدف: ' + f.g.value + '\nالقطع: ' + (lots.length ? lots.map(x => x === 'C1' ? 'بدون رقم' : x).join(' و ') : 'لم أحدد');
    const btn = f.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'جار الإرسال';
    const done = ok => {
      T(ok ? 'register_submitted' : 'register_failed', { lots: lots.join(','), goal: f.g.value });
      if (ok && window.posthog) try { posthog.setPersonProperties({ tq_goal: f.g.value, tq_lots: lots.join(',') }); } catch (_) {}
      $('#view').innerHTML = '<div class="eyebrow">' + (ok ? 'وصل طلبك' : 'لم يصل الطلب') + '</div><h1>' + (ok ? 'سجلنا اهتمامك يا ' + esc(nm.split(' ')[0]) : 'أرسله من واتساب') + '</h1><p class="lead">' + (ok ? 'فريق تقصي يتواصل معك على <span class="num">' + esc(ph) + '</span> لتأكيد التسجيل' : 'تعذر الإرسال من هنا · رسالتك جاهزة على واتساب') + '</p>' + (WA || !ok ? '<div class="btns"><a class="btn' + (ok ? ' ghost' : '') + '" target="_blank" rel="noopener" href="https://wa.me/' + WA + '?text=' + encodeURIComponent(msg) + '">' + (ok ? 'تابع على واتساب' : 'أرسل على واتساب') + '</a></div>' : '') + '<div class="box"><dl class="kv"><dt>الاسم</dt><dd>' + esc(nm) + '</dd><dt>القطع</dt><dd>' + (lots.length ? lots.length + ' قطع' : 'لم تحدد') + '</dd></dl></div><h2>ما يحدث بعدها</h2><ol class="steps"><li><b>تأكيد التسجيل</b><span>نتواصل معك لتأكيد اهتمامك</span></li><li><b>كراسة المزاد</b><span>تصلك قبل الجلسة بـ 5 أيام على الأقل</span></li><li><b>الجلسة</b><span>تدخل بنفاذ وتزايد من جوالك</span></li></ol><div class="btns"><a class="btn ghost" href="#/">تصفح القطع</a><a class="btn ghost" href="#/auction">المزاد</a></div>';
    };
    fetch('/api/interest', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: nm, phone: ph, goal: f.g.value, lots, website: f.website.value, page: location.href, referrer: document.referrer, wa: WA }) })
      .then(r => r.json()).then(j => done(!!j.ok)).catch(() => done(false));
  });
}

/* ---------- misc ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
let TT; function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(TT); TT = setTimeout(() => el.classList.remove('on'), 2400); }
function fail(err) {
  console.error(err);
  const gl = /webgl|context/i.test(String(err && err.message));
  $('#view').innerHTML = '<h1>' + (gl ? 'المتصفح لم يفتح الخريطة' : 'تعذر التحميل') + '</h1><p class="lead">' + (gl ? 'أغلق بعض التبويبات المفتوحة ثم أعد المحاولة' : 'تحقق من الاتصال ثم أعد المحاولة') + '</p><div class="btns"><button class="btn" type="button" onclick="location.reload()">أعد المحاولة</button></div><p class="src" style="direction:ltr">' + esc(String(err && (err.message || err)).slice(0, 140)) + '</p>';
}
addEventListener('DOMContentLoaded', () => boot().catch(fail));
})();

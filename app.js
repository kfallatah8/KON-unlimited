/* KON Atlas · أطلس كُن — 3D subdivision map (static, MapLibre). */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = n => n == null || isNaN(n) ? '—' : Math.round(n).toLocaleString('en-US');
const money = n => n == null ? '—' : n >= 1e6 ? (Math.round(n / 1e4) / 100).toLocaleString('en-US') + ' مليون' : fmt(n);
const N = v => `<bdi class="num">${v}</bdi>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const STATUS = { available: 'متاحة', reserved: 'محجوزة', sold: 'مباعة' };
const COL = { teal: '#2b8f84', hi: '#7fe0d2', gold: '#dcc694', sold: '#2a3a3c', dim: '#0a2226', mixed: '#8f9bc9', com: '#c9a06b' };
const IS_MOBILE = () => matchMedia('(max-width:820px)').matches;

const A = window.A = {
  data: null, plots: [], byId: {}, map: null, role: 'buyer', tab: 'explore', colorBy: 'status',
  f: { status: 'all', usage: 'all', corner: false, north: false, west: false, street20: false, park: false, mosque: false, partner: false, install: false, maxTotal: 0, minArea: 0, maxPpm: 0 },
  sort: 'best', shown: 40, selected: null, compare: [], sat: true, build: false, spin: false, hover: null,
  matchSet: null, avgPpm: 0,
};

/* ---------- tiny utils ---------- */
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2400); }
function track(ev, p) { try { const k = 'atlas.ev'; const o = JSON.parse(localStorage.getItem(k) || '{}'); o[ev] = (o[ev] || 0) + 1; localStorage.setItem(k, JSON.stringify(o)); } catch (e) { } if (window.posthog) posthog.capture(ev, p); }
function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('atlas.' + k) || 'null'); localStorage.setItem('atlas.' + k, JSON.stringify(v)); } catch (e) { return null; } }
function linkFor(id, rep) {
  const q = new URLSearchParams(); const cur = new URLSearchParams(location.search); ['client', 'wa'].forEach(k => cur.get(k) && q.set(k, cur.get(k))); if (window.Daily && Daily.code) q.set('s', Daily.code);
  const qs = q.toString() ? '?' + q : '';
  return rep ? location.origin + location.pathname + qs + '#r=' + id : location.origin + '/p/' + encodeURIComponent(id) + qs; // /p/<id> carries its own link preview
}
async function copy(txt, msg) { try { await navigator.clipboard.writeText(txt); toast(msg || 'تم النسخ'); } catch (e) { prompt('انسخ:', txt); } }
function ppmLabel(p) { return fmt(p.price) + ' ر.س/م²'; }
function walk(m) { return Math.max(1, Math.round(m / 80)); }

/* ---------- client embed: the map on a client's own website, under their name, colour and contact ---------- */
async function loadClient() {
  const q = new URLSearchParams(location.search); if (!q.has('embed') && !q.has('client')) return null;
  let c = {}; const slug = (q.get('client') || '').toLowerCase();
  if (/^[a-z0-9-]{2,40}$/.test(slug)) { try { const r = await fetch('data/clients/' + slug + '.json'); if (r.ok) { c = await r.json(); c.slug = slug; } } catch (e) { c = {}; } }
  const b = q.get('brand'), col = q.get('color'), wa = q.get('wa');
  if (b) c.name = b.slice(0, 60); if (col) c.color = '#' + col; if (wa) c.wa = wa;
  if (c.color && !/^#[0-9a-f]{6}$/i.test(c.color)) delete c.color; if (c.wa && !/^\d{9,15}$/.test(String(c.wa))) delete c.wa;
  if (c.plan && !/^data\/clients\/[a-z0-9-]+\.json$/.test(c.plan)) delete c.plan; if (c.logo && !/^data\/clients\/[\w.-]+\.(png|svg|webp|jpg)$/.test(c.logo)) delete c.logo;
  return (c.name || c.color || c.wa || c.plan) ? c : null;
}
function applyClient(c) {
  document.body.classList.add('client'); const R = document.documentElement.style;
  if (c.color) { const n = parseInt(c.color.slice(1), 16), rgb = [n >> 16 & 255, n >> 8 & 255, n & 255], mix = k => '#' + rgb.map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0')).join(''); R.setProperty('--teal', c.color); R.setProperty('--teal-hi', mix(0.32)); R.setProperty('--aqua', mix(0.62)); R.setProperty('--on-accent', (rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114) > 120 ? '#1a1406' : '#ffffff'); }
  const br = $('#brandHome'); if (br && c.name) { br.querySelector('b').textContent = c.name; br.setAttribute('aria-label', c.name); document.title = c.name + ' · ' + A.data.plan.name; }
  if (br && c.logo) { const im = new Image(); im.src = c.logo; im.alt = ''; im.width = 30; im.height = 30; im.style.cssText = 'border-radius:8px;object-fit:contain'; const sv = br.querySelector('svg'); sv && sv.replaceWith(im); }
  const eb = $('#embedBadge'); if (eb) { eb.textContent = 'بواسطة أطلس كُن ↗'; eb.href = 'https://kon-atlas.vercel.app/'; }
}

/* ---------- boot ---------- */
async function boot() {
  A.client = await loadClient();
  const res = await fetch((A.client && A.client.plan) || 'data/plan.json');
  const d = A.data = await res.json();
  A.plots = d.plots;
  const st = store('status') || {};
  A.plots.forEach((p, i) => { p.fid = i + 1; if (st[p.id]) p.status = st[p.id]; A.byId[p.id] = p; });
  const res_ = A.plots.filter(p => p.kind === 'res');
  A.avgPpm = res_.reduce((s, p) => s + p.price, 0) / res_.length;
  A.avgCom = A.plots.filter(p => p.kind === 'com').reduce((s, p, _, a) => s + p.price / a.length, 0);
  $('#planName').textContent = d.plan.name;
  initMap();
  if (A.client) applyClient(A.client);
  bindUI();
  render();
}

function initMap() {
  try { maplibregl.setRTLTextPlugin('vendor/mapbox-gl-rtl-text.js', true); } catch (e) { }
  const c = A.data.plan.center; A.embed = /[?&]embed\b/.test(location.search); if (A.embed) { document.body.classList.add('embed'); const eb = $('#embedBadge'); eb.hidden = false; eb.href = location.origin + location.pathname + location.hash; }
  A.fromSpace = !A.embed && /[?&]space\b/.test(location.search); // the dive from space is opt-in (?space or the dock button): the plan opens straight away
  const mapOpts = {
    container: 'map', ...(A.fromSpace ? { center: [45.2, 22.5], zoom: 1.9 } : { center: [c[0] + 0.01, c[1] - 0.006], zoom: 12.4 }), pitch: 0, bearing: 0, maxPitch: 78,
    attributionControl: { compact: true }, pixelRatio: Math.min(devicePixelRatio || 1, IS_MOBILE() ? 1.75 : 1.5), fadeDuration: 120, canvasContextAttributes: { preserveDrawingBuffer: true, antialias: true },
    style: {
      version: 8,
      glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
      sources: {
        sat: { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 17, attribution: 'صور: Esri, Maxar, Earthstar Geographics · أطلس كُن' },
        'sat-hi': { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, minzoom: 16, maxzoom: 19 },
      },
      projection: { type: 'globe' },
      sky: { 'sky-color': '#6f9fd0', 'horizon-color': '#e9dcc4', 'fog-color': '#e2d3b8', 'sky-horizon-blend': .75, 'horizon-fog-blend': .6, 'fog-ground-blend': .35, 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 10, 1, 13, .35] },
      layers: [
        { id: 'bg', type: 'background', paint: { 'background-color': '#b9a98a' } },
        { id: 'sat', type: 'raster', source: 'sat', paint: { 'raster-saturation': -0.06, 'raster-brightness-max': 0.96, 'raster-contrast': 0.1, 'raster-fade-duration': 250 } },
        { id: 'sat-hi', type: 'raster', source: 'sat-hi', minzoom: 16.5, layout: { visibility: 'none' }, paint: { 'raster-saturation': -0.1, 'raster-brightness-max': 0.95, 'raster-fade-duration': 150 } },
      ],
    },
  };
  let map; try { map = new maplibregl.Map(mapOpts); } catch (e) { console.warn('map retry', e); mapOpts.canvasContextAttributes = { preserveDrawingBuffer: false, antialias: false, failIfMajorPerformanceCaveat: false }; mapOpts.pixelRatio = 1; map = new maplibregl.Map(mapOpts); }
  A.map = map;
  map.on('rotate', () => { const ic = $('#northIc'); if (ic) ic.style.transform = `rotate(${-map.getBearing()}deg)`; });
  let ready = false;
  const setup = () => { if (ready) return; ready = true;
    const d = A.data;
    map.setLight({ anchor: 'map', position: [1.4, 205, 35], intensity: 0.38, color: '#ffffff' });
    map.addSource('boundary', { type: 'geojson', data: d.boundary });
    map.addSource('streets', { type: 'geojson', data: d.streets });
    map.addSource('services', { type: 'geojson', data: d.services });
    map.addSource('plots', { type: 'geojson', data: d.fc, promoteId: undefined });
    map.addSource('env', { type: 'geojson', data: d.env });
    map.addSource('raw', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addSource('pl', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addSource('draw', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });

    map.addLayer({ id: 'ground', type: 'fill', source: 'boundary', paint: { 'fill-color': '#1a1c1a', 'fill-opacity': 0.22 } });
    map.addLayer({ id: 'streets', type: 'fill', source: 'streets', paint: { 'fill-color': ['case', ['>=', ['get', 'w'], 30], '#34383a', '#2c3032'], 'fill-opacity': 0.94 } });
    map.addLayer({ id: 'streets-edge', type: 'line', source: 'streets', paint: { 'line-color': 'rgba(233,244,242,.18)', 'line-width': 0.6, 'line-dasharray': [3, 3] } });
    map.addLayer({ id: 'svc', type: 'fill-extrusion', source: 'services', paint: { 'fill-extrusion-color': ['match', ['get', 'type'], 'park', '#2f8a57', 'mosque', '#bfae80', 'school', '#4f7fb8', '#888'], 'fill-extrusion-height': ['match', ['get', 'type'], 'park', 0.5, 1.2], 'fill-extrusion-opacity': 0.92 } });
    // raw land + planner layers (below plots)
    map.addLayer({ id: 'raw-fill', type: 'fill', source: 'raw', paint: { 'fill-color': ['case', ['boolean', ['get', 'active'], false], '#1d2b2e', '#D6C08F'], 'fill-opacity': ['case', ['boolean', ['get', 'active'], false], 0.92, 0.16] } });
    map.addLayer({ id: 'raw-line', type: 'line', source: 'raw', paint: { 'line-color': '#D6C08F', 'line-width': 2, 'line-dasharray': [2, 1.5] } });
    map.addLayer({ id: 'pl-3d', type: 'fill-extrusion', source: 'pl', paint: {
      'fill-extrusion-color': ['match', ['get', 't'], 'com', COL.com, 'mix', COL.mixed, 'park', '#2f8a57', 'mosque', '#bfae80', 'school', '#4f7fb8', ['match', ['get', 'ph'], 1, '#2b8f84', 2, '#4fa89b', '#86c9bd']],
      'fill-extrusion-height': ['match', ['get', 't'], 'park', 0.4, ['*', 0.6, ['+', 1, ['get', 'ph']]]], 'fill-extrusion-opacity': 0.95 } });
    map.addLayer({ id: 'pl-line', type: 'line', source: 'pl', paint: { 'line-color': 'rgba(255,255,255,.28)', 'line-width': 0.5 } });
    map.addLayer({ id: 'draw-fill', type: 'fill', source: 'draw', filter: ['==', '$type', 'Polygon'], paint: { 'fill-color': '#D6C08F', 'fill-opacity': 0.15 } });
    map.addLayer({ id: 'draw-line', type: 'line', source: 'draw', paint: { 'line-color': '#EAD9AE', 'line-width': 2 } });
    map.addLayer({ id: 'draw-pt', type: 'circle', source: 'draw', filter: ['==', '$type', 'Point'], paint: { 'circle-radius': 5, 'circle-color': '#EAD9AE', 'circle-stroke-color': '#041215', 'circle-stroke-width': 2 } });

    map.addLayer({ id: 'plots', type: 'fill-extrusion', source: 'plots', paint: {
      'fill-extrusion-color': colorExpr(), 'fill-extrusion-opacity': 0.7, 'fill-extrusion-vertical-gradient': false,
      'fill-extrusion-height': ['case', ['boolean', ['feature-state', 'sel'], false], 1.4, ['boolean', ['feature-state', 'hover'], false], 0.7, ['boolean', ['feature-state', 'dim'], false], 0.05, 0.18] } });
    map.addLayer({ id: 'plots-line', type: 'line', source: 'plots', paint: { 'line-color': ['match', ['get', 'status'], 'available', 'rgba(214,250,243,.9)', 'reserved', 'rgba(244,228,186,.85)', 'rgba(240,244,242,.4)'], 'line-width': ['interpolate', ['linear'], ['zoom'], 15, 0.4, 18, 1.5] } });
    map.addLayer({ id: 'sel-line', type: 'line', source: 'plots', filter: ['==', ['get', 'id'], ''], paint: { 'line-color': '#fff6d8', 'line-width': 3.2, 'line-blur': 0.4 } });
    map.addLayer({ id: 'sel-glow', type: 'line', source: 'plots', filter: ['==', ['get', 'id'], ''], paint: { 'line-color': '#f0d796', 'line-width': 12, 'line-blur': 10, 'line-opacity': 0.75 } }, 'sel-line');
    map.addLayer({ id: 'env', type: 'fill-extrusion', source: 'env', filter: ['==', ['get', 'id'], ''], paint: {
      'fill-extrusion-color': ['case', ['>', ['get', 'b'], 0], '#EAD9AE', '#E9F4F2'], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-base': ['get', 'b'], 'fill-extrusion-opacity': 0.82 } });
    map.addLayer({ id: 'plot-no', type: 'symbol', source: 'plots', minzoom: 16.8, layout: { 'text-field': ['get', 'id'], 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 16.8, 9, 19, 13], 'text-allow-overlap': false, 'text-pitch-alignment': 'map', 'text-rotation-alignment': 'map' }, paint: { 'text-color': '#ffffff', 'text-halo-color': 'rgba(1,13,15,.75)', 'text-halo-width': 1.2 } });

    addHtmlLabels();
    map.on('mousemove', 'plots', e => {
      if (A.sketchMode) return; const f = e.features[0]; if (!f) return; map.getCanvas().style.cursor = 'pointer';
      if (A.hover !== f.id) { if (A.hover) map.setFeatureState({ source: 'plots', id: A.hover }, { hover: false }); A.hover = f.id; map.setFeatureState({ source: 'plots', id: f.id }, { hover: true }); }
      if (!IS_MOBILE()) { const p = A.byId[f.properties.id]; const t = $('#tip'); t.hidden = false; t.style.left = (e.originalEvent.clientX + 14) + 'px'; t.style.top = (e.originalEvent.clientY + 14) + 'px';
        t.innerHTML = `<b>قطعة ${p.id}</b> · ${STATUS[p.status]}<br>${N(fmt(p.area))} م² · ${N(money(p.total))} ر.س<br><span style="color:#9AB3B0">${p.facing} · شارع ${p.streetMax}م${p.corner ? ' · زاوية' : ''}</span>`; }
    });
    map.on('mouseleave', 'plots', () => { map.getCanvas().style.cursor = ''; $('#tip').hidden = true; if (A.hover) map.setFeatureState({ source: 'plots', id: A.hover }, { hover: false }); A.hover = null; });
    map.on('click', 'plots', e => { if (A.drawing || A.sketchMode || A.measuring) return; const f = e.features[0]; if (f) select(f.properties.id, { fly: false }); });
    map.on('click', e => { if (A.measuring) { Eye.measureClick(e); return; } if (A.drawing) Planner.drawClick(e); else if (A.sketchMode) Sketch.mapClick(e); });
    map.on('dblclick', e => { if (A.drawing) { e.preventDefault(); Planner.drawFinish(); } else if (A.sketchMode && Sketch.S.mode === 'bound') e.preventDefault(); });
    map.on('zoom', () => { const z = map.getZoom(); document.body.classList.toggle('far', z < 16.4); document.body.classList.toggle('vfar', z < 15.3); });
    ['mousedown', 'touchstart', 'wheel'].forEach(ev => map.on(ev, () => stopSpin()));
    applyFilters(); refreshColors();
    setTimeout(() => $('#loader').classList.add('done'), 300);
    // the map can be ready before the later deferred scripts (eye, real, ui) have run: wait for them, then start each on its own
    const has = () => typeof Eye !== 'undefined' && typeof UI !== 'undefined';
    const boot = () => { for (const [k, f] of [['eye', () => Eye.init()], ['real', () => window.Real && Real.init()], ['ui', () => UI.init()], ['route', () => route(true)]]) { try { f(); } catch (e) { console.error('atlas init ' + k, e); } } };
    const wait = n => has() || n > 600 ? boot() : setTimeout(() => wait(n + 1), 25);
    wait(0);
  };
  map.on('style.load', setup); map.on('load', setup); if (map.isStyleLoaded()) setup();
  map.on('error', e => { const m = e && e.error && String(e.error.message || e.error); if (m && !/glyph|font|Failed to fetch|AJAXError|tile/i.test(m)) console.error('map:', m); });
}

function addHtmlLabels() {
  const d = A.data, map = A.map;
  A.labelMarkers = [];
  d.labels.features.forEach(f => { const el = document.createElement('div'); el.className = 'street-lbl'; el.textContent = 'شارع ' + f.properties.t; A.labelMarkers.push(new maplibregl.Marker({ element: el }).setLngLat(f.geometry.coordinates).addTo(map)); });
  d.services.features.forEach(f => {
    if (f.properties.nolabel) return;
    const cs = f.geometry.coordinates[0]; const [lon, lat] = f.properties.lc || [(cs[0][0] + cs[2][0]) / 2, (cs[0][1] + cs[2][1]) / 2];
    const el = document.createElement('div'); el.className = 'svc-lbl ' + f.properties.type; el.textContent = f.properties.label || f.properties.name;
    A.labelMarkers.push(new maplibregl.Marker({ element: el }).setLngLat([lon, lat]).addTo(map));
  });
  const st = document.createElement('style'); st.textContent = 'body.far .street-lbl{display:none} body.far .svc-lbl{font-size:15px;padding:3px 9px} body.vfar .svc-lbl{display:none}'; document.head.appendChild(st);
}

function colorExpr() {
  let base;
  switch (A.colorBy) {
    case 'price': base = ['interpolate', ['linear'], ['get', 'price'], 1560, '#0b5f63', 1680, '#12A596', 1800, '#79d6b4', 1950, '#D6C08F', 2900, '#E0A36B', 3200, '#E58C7A']; break;
    case 'usage': base = ['match', ['get', 'usage'], 'سكني', COL.teal, 'تجاري', COL.com, COL.mixed]; break;
    case 'area': base = ['interpolate', ['linear'], ['get', 'area'], 600, '#0f7f79', 1000, '#5FE3D2', 1600, '#D6C08F']; break;
    case 'demand': base = ['interpolate', ['linear'], ['get', 'views'], 40, '#0b4f53', 160, '#12A596', 280, '#D6C08F', 400, '#E58C7A']; break;
    default: base = ['match', ['get', 'status'], 'available', COL.teal, 'reserved', COL.gold, COL.sold];
  }
  return ['case', ['boolean', ['feature-state', 'sel'], false], '#F3DC9B', ['boolean', ['feature-state', 'match'], false], '#EAD9AE', ['boolean', ['feature-state', 'dim'], false], COL.dim, base];
}
function refreshColors() {
  const ready = A.map && A.map.getLayer('plots');
  if (ready && (A.colorBy === 'demand' || A.colorBy === 'status')) { // status/views can change client-side: push props into source
    const fc = A.data.fc; fc.features.forEach((f, i) => { f.properties.status = A.plots[i].status; f.properties.views = A.plots[i].views; });
    A.map.getSource('plots').setData(fc);
    if (window.Real) Real.refresh();
    setTimeout(() => applyFilters(true), 60);
  }
  if (ready) A.map.setPaintProperty('plots', 'fill-extrusion-color', colorExpr());
  const k = $('#legendKeys');
  const sw = (c, t) => `<span><i style="background:${c}"></i>${t}</span>`;
  if (A.colorBy === 'status') { const c = cnt(); k.innerHTML = sw(COL.teal, `متاحة ${N(c.available)}`) + sw(COL.gold, `محجوزة ${N(c.reserved)}`) + sw(COL.sold, `مباعة ${N(c.sold)}`) + sw('#2f8a57', 'حدائق') + sw('#bfae80', 'مساجد'); }
  else if (A.colorBy === 'price') k.innerHTML = `<span>${N('1,560')}</span><i class="ramp" style="background:linear-gradient(90deg,#0b5f63,#12A596,#79d6b4,#D6C08F,#E58C7A)"></i><span>${N('3,200')} ر.س/م²</span>`;
  else if (A.colorBy === 'usage') k.innerHTML = sw(COL.teal, 'سكني') + sw(COL.mixed, 'سكني تجاري') + sw(COL.com, 'تجاري');
  else if (A.colorBy === 'area') k.innerHTML = `<span>${N(600)} م²</span><i class="ramp" style="background:linear-gradient(90deg,#0f7f79,#5FE3D2,#D6C08F)"></i><span>${N('1,600')} م²</span>`;
  else k.innerHTML = `<span>اهتمام أقل</span><i class="ramp" style="background:linear-gradient(90deg,#0b4f53,#12A596,#D6C08F,#E58C7A)"></i><span>طلب أعلى (مشاهدات 30 يوم)</span>`;
}
function cnt() { const c = { available: 0, reserved: 0, sold: 0 }; A.plots.forEach(p => c[p.status]++); return c; }

/* ---------- filtering ---------- */
function passes(p) {
  const f = A.f;
  if (f.status !== 'all' && p.status !== f.status) return false;
  if (f.usage !== 'all' && p.usage !== f.usage) return false;
  if (f.corner && !p.corner) return false;
  if (f.north && !/شمالية/.test(p.facing)) return false;
  if (f.west && !/غربية/.test(p.facing)) return false;
  if (f.fav && !(A.favs || []).includes(p.id)) return false;
  if (f.street20 && p.streetMax < 20) return false;
  if (f.park && p.dPark > 180) return false;
  if (f.mosque && p.dMosque > 200) return false;
  if (f.partner && !p.partner) return false;
  if (f.install && !p.install) return false;
  if (f.maxTotal && p.total > f.maxTotal) return false;
  if (f.minArea && p.area < f.minArea) return false;
  if (f.maxPpm && p.price > f.maxPpm) return false;
  return true;
}
function applyFilters(silent) {
  const map = A.map; if (!map || !map.getSource('plots')) return;
  A.visible = [];
  A.plots.forEach(p => { const ok = passes(p); if (ok) A.visible.push(p); map.setFeatureState({ source: 'plots', id: p.fid }, { dim: !ok, match: !!(A.matchSet && A.matchSet.has(p.id)) }); });
  if (!silent && A.tab === 'explore' && !A.selected) renderExplore();
}
function filtersActive() { const f = A.f; return f.status !== 'all' || f.usage !== 'all' || f.corner || f.north || f.west || f.street20 || f.park || f.mosque || f.partner || f.install || f.maxTotal || f.minArea || f.maxPpm || f.fav; }
function resetFilters() { A.lastQ = ''; Object.assign(A.f, { status: 'all', usage: 'all', corner: false, north: false, west: false, street20: false, park: false, mosque: false, partner: false, install: false, maxTotal: 0, minArea: 0, maxPpm: 0, fav: false }); $('#q').value = ''; applyFilters(); }

/* ---------- smart search (Arabic NL → filters) ---------- */
function normalizeAr(s) { return s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/ـ/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase(); }
function numUnit(n, u) { let v = parseFloat(String(n).replace(/,/g, '')); if (/مليون|مليو|m/.test(u || '')) v *= 1e6; else if (/الف|k/.test(u || '')) v *= 1e3; else if (v < 50) v *= 1e6; else if (v < 5000) v *= 1e3; return v; }
function parseQuery(raw) {
  let s = normalizeAr(raw); s = s.replace(/مليونين/g, '2 مليون').replace(/(نص|نصف) مليون/g, '0.5 مليون').replace(/(تحت|اقل من|ما يتجاوز|حدود|بحدود|ميزانيتي|ميزانيه|الي)\s+(مليون|الف)/g, '$1 1 $2'); const f = A.f; resetFiltersSilent(); f.status = /مباع|محجوز|الكل/.test(s) ? 'all' : 'available';
  if (/زاوي|ركني|زاويه|راس/.test(s)) f.corner = true;
  if (/شمال/.test(s)) f.north = true;
  if (/غرب/.test(s)) f.west = true;
  if (/سكني تجاري|سكني-تجاري/.test(s)) f.usage = 'سكني تجاري'; else if (/تجاري|محلات|معارض/.test(s)) f.usage = 'تجاري'; else if (/سكن|فيلا|بيت|دبلكس|دوبلكس/.test(s)) f.usage = 'سكني';
  if (/حديق|منتزه|ممشي|ممشى/.test(s)) f.park = true;
  if (/مسجد|جامع/.test(s)) f.mosque = true;
  if (/شراك|مشارك|تطوير|مساهم/.test(s)) f.partner = true;
  if (/تقسيط|اقساط|قسط/.test(s)) f.install = true;
  let m = s.match(/شارع\s*(\d{2})/); if (m && +m[1] >= 20) f.street20 = true;
  if (/واسع|عريض|رئيسي/.test(s)) f.street20 = true;
  m = s.match(/(\d[\d.,]*)\s*(ريال|ر\.?س)?\s*(للمتر|المتر|م2|\/م)/); if (m && +m[1].replace(/,/g, '') < 10000 && /متر|م2|\/م/.test(m[3]) && /ريال|للمتر|المتر/.test(s.slice(m.index, m.index + 30))) f.maxPpm = +m[1].replace(/,/g, '');
  m = s.match(/(تحت|اقل من|ما يتجاوز|حدود|بحدود|ميزانيتي|ميزانيه|الي|إلى|ب)\s*(\d[\d.,]*)\s*(مليون|الف|k|m)?/);
  if (m && !f.maxPpm) f.maxTotal = numUnit(m[2], m[3]);
  m = s.match(/(\d{3,4})\s*(م2|م²|متر|م\b)/); if (m && !/للمتر|المتر/.test(s)) f.minArea = Math.round(+m[1] * 0.92);
}
function queryIds(raw) { const keep = Object.assign({}, A.f); parseQuery(raw); const ids = A.plots.filter(passes).map(p => p.id); Object.assign(A.f, keep); return ids; }
function smartSearch(raw) {
  parseQuery(raw); A.lastQ = raw;
  applyFilters(); track('smart_search', { q: raw });
  A.tab = 'explore'; A.selected = null; render();
  const n = A.visible.length; toast(n ? `وجدنا ${n} قطعة تناسب طلبك` : 'ما فيه قطعة تطابق كل الشروط، خفّف شرط واحد');
  if (n) fitTo(A.visible);
  if (IS_MOBILE()) { try { $('#q').blur(); } catch (e) {} setSheet('half'); setTimeout(() => { const sc = document.querySelector(n ? '#plotList' : '#clearF'); if (sc) { sc.classList.remove('shut'); sc.scrollIntoView({ block: n ? 'start' : 'center', behavior: 'smooth' }); } }, 350); }
}
function resetFiltersSilent() { Object.assign(A.f, { status: 'all', usage: 'all', corner: false, north: false, west: false, street20: false, park: false, mosque: false, partner: false, install: false, maxTotal: 0, minArea: 0, maxPpm: 0, fav: false }); }
function fitTo(list) {
  if (!list.length) return; stopSpin(); let b = new maplibregl.LngLatBounds();
  list.forEach(p => p.corners.forEach(c => b.extend(c)));
  A.map.fitBounds(b, { padding: padding(), pitch: 50, duration: 1200, maxZoom: 17.6 });
}
function flyBounds(pts, o = {}) { // fit a ring into the free map area (works with globe, terrain and the phone sheet)
  const pad = padding(), m = A.map; let x0 = 180, x1 = -180, y0 = 90, y1 = -90; pts.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
  const lat = (y0 + y1) / 2, wM = (x1 - x0) * 111320 * Math.cos(lat * Math.PI / 180), hM = (y1 - y0) * 110540;
  const fw = Math.max(120, innerWidth - pad.left - pad.right), fh = Math.max(120, innerHeight - pad.top - pad.bottom);
  const pitchK = Math.cos((o.pitch || 0) * Math.PI / 180) || 1, mpp = Math.max(wM / fw, hM * pitchK / fh) * 1.25;
  const z = Math.min(o.maxZoom || 18.5, Math.log2(40075016.686 * Math.cos(lat * Math.PI / 180) / (512 * mpp)));
  m.flyTo({ center: [(x0 + x1) / 2, lat], zoom: z, pitch: o.pitch || 0, bearing: o.bearing || 0, padding: pad, duration: o.duration == null ? 1400 : o.duration, essential: true });
}
function padding() { return IS_MOBILE() ? { top: 96, bottom: A.sheet === 'peek' ? 280 : innerHeight * 0.57, left: 64, right: 24 } : { top: 110, bottom: 90, right: 460, left: 140 }; }

/* ---------- selection / routing ---------- */
function select(id, o = {}) {
  const p = A.byId[id]; if (!p) return;
  const map = A.map;
  if (A.selected) map.setFeatureState({ source: 'plots', id: A.byId[A.selected].fid }, { sel: false });
  A.selected = id; map.setFeatureState({ source: 'plots', id: p.fid }, { sel: true });
  map.setFilter('sel-line', ['==', ['get', 'id'], id]); map.setFilter('sel-glow', ['==', ['get', 'id'], id]);
  if (!A.build) map.setFilter('env', ['==', ['get', 'id'], id]);
  stopSpin();
  const z = Math.max(map.getZoom(), 17.4);
  map.flyTo({ center: [p.lon, p.lat], zoom: o.zoom || z, pitch: 58, bearing: map.getBearing() || -18, padding: padding(), duration: o.fly === false ? 700 : 1600, essential: true });
  if (A.tab !== 'explore' && A.tab !== 'match') A.tab = 'explore';
  history.replaceState(null, '', '#p=' + id);
  renderDetail(p); setSheet('half'); track('plot_open', { id });
}
function deselect() {
  if (!A.selected) return; const p = A.byId[A.selected];
  A.map.setFeatureState({ source: 'plots', id: p.fid }, { sel: false });
  A.map.setFilter('sel-line', ['==', ['get', 'id'], '']); A.map.setFilter('sel-glow', ['==', ['get', 'id'], '']); if (!A.build) A.map.setFilter('env', ['==', ['get', 'id'], '']);
  A.selected = null; history.replaceState(null, '', location.pathname); render();
}
function route(first) {
  const h = location.hash;
  if (/^#[pr]=/.test(h) && A.tab !== 'explore') setTab('explore');
  let m = h.match(/^#p=([\w-]+)/); if (m && A.byId[m[1]]) { select(m[1], { zoom: 17.6 }); return; }
  m = h.match(/^#r=([\w-]+)/); if (m && A.byId[m[1]]) { select(m[1], { zoom: 17.6 }); setTimeout(() => Report.open(m[1]), 1700); return; }
  if (/^#raw/.test(h)) { setTab('raw'); return; }
  if (/^#plan/.test(h)) { PlanIn.open(); let has = false; try { has = !!localStorage.getItem('atlas.myplan'); } catch (e) {} if (first && !has) intro(); return; }
  m = h.match(/^#k=([\w-]+)/); if (m) { Sketch.route(m[1]); return; }
  if (/^#mine/.test(h)) { setTab('mine'); return; }
  m = h.match(/^#v=(-?[\d.]+),(-?[\d.]+),([\d.]+),(-?\d+),(-?\d+)/); if (m) { Eye.dive({ center: [+m[1], +m[2]], zoom: +m[3], pitch: +m[4], bearing: +m[5] }, first && A.fromSpace ? 6000 : 2400); return; }
  if (first) intro();
}
function intro() {
  const c = A.data.plan.center; const far = A.fromSpace; const d1 = far ? 6400 : 2200;
  setTimeout(() => A.map.flyTo({ center: c, zoom: 15.6, pitch: 0, bearing: 0, padding: padding(), duration: d1, curve: far ? 1.6 : 1.1, essential: true }), far ? 700 : 400);
  setTimeout(() => { if (!A.userMoved && !A.selected) A.map.easeTo({ zoom: 16.3, pitch: 58, bearing: -22, padding: padding(), duration: 2600, easing: t => 1 - Math.pow(1 - t, 3) }); }, d1 + (far ? 1000 : 550));
  setTimeout(() => { if (!A.selected && !A.userMoved) startSpin(); }, d1 + (far ? 3800 : 3300));
}
function startSpin() { A.spin = true; $('[data-act=spin]').classList.add('on'); const step = () => { if (!A.spin) return; A.map.rotateTo((A.map.getBearing() + 0.06) % 360, { duration: 0 }); A.raf = requestAnimationFrame(step); }; step(); }
function stopSpin() { A.userMoved = true; if (!A.spin) return; A.spin = false; cancelAnimationFrame(A.raf); $('[data-act=spin]').classList.remove('on'); }

/* ---------- sheet (mobile) ---------- */
function setSheet(s) { const p = $('#panel'); p.classList.remove('full', 'peek'); if (s === 'full') p.classList.add('full'); if (s === 'peek') p.classList.add('peek'); A.sheet = s; document.body.dataset.sheet = s; }

/* ---------- render ---------- */
function setTab(t) {
  stopSpin(); const from = A.tab; A.tab = t; if (t !== 'explore' && A.selected) { const p = A.byId[A.selected]; A.map.setFeatureState({ source: 'plots', id: p.fid }, { sel: false }); A.map.setFilter('sel-line', ['==', ['get', 'id'], '']); A.map.setFilter('sel-glow', ['==', ['get', 'id'], '']); if (!A.build) A.map.setFilter('env', ['==', ['get', 'id'], '']); A.selected = null; }
  if (t !== 'raw' && window.Planner) Planner.leave();
  if (t !== 'owner' && window.PlanIn) PlanIn.leave();
  if (t !== 'mine' && window.Sketch) Sketch.leave(); else if (t === 'mine' && window.Sketch) Sketch.enter();
  if (t === 'owner') { $$('[data-c]').forEach(b => b.classList.remove('on')); }
  document.body.classList.toggle('mode-mine', t === 'mine'); A.rawEnter = t === 'raw'; render(); A.rawEnter = false; track('tab', { t });
  // coming back from the raw land or my land views: bring the plan back into view instead of leaving an empty map
  if ((t === 'explore' || t === 'match' || t === 'owner') && (from === 'raw' || from === 'mine') && A.map && A.data) { try { const c = A.data.plan.center, b = A.map.getBounds(), z = A.map.getZoom(); if (!b.contains(c) || z < 14.5 || z > 18.6) A.map.flyTo({ center: c, zoom: 16.2, pitch: 55, bearing: -22, padding: padding(), duration: 1200 }); } catch (e) {} }
}
function render() {
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === A.tab));
  if (A.selected && A.tab === 'explore') return renderDetail(A.byId[A.selected]);
  ({ explore: renderExplore, match: renderMatch, owner: renderOwner, raw: () => Planner.render($('#panelBody'), A.rawEnter), mine: () => Sketch.render() })[A.tab]();
}

function chipsHTML() {
  const f = A.f, c = (k, t, on) => `<button class="chip ${on ? 'on' : ''}" data-tg="${k}">${t}</button>`;
  return `<div class="chips">
    ${(A.favs || []).length ? c('fav', `♥ مفضلتي (${A.favs.length})`, f.fav) : ''}${c('st:available', 'المتاح فقط', f.status === 'available')}
    ${c('corner', 'زاوية', f.corner)}${c('north', 'واجهة شمالية', f.north)}${c('west', 'واجهة غربية', f.west)}
    ${c('street20', 'شارع 20م فأكثر', f.street20)}${c('park', 'قرب حديقة', f.park)}${c('mosque', 'قرب مسجد', f.mosque)}
    ${c('partner', 'تقبل المشاركة والتطوير', f.partner)}${c('install', 'تقسيط من المالك', f.install)}
  </div>`;
}
function renderExplore() {
  const b = $('#panelBody'), d = A.data, c = cnt(), f = A.f;
  const av = A.plots.filter(p => p.status === 'available');
  const minT = Math.min(...av.map(p => p.total));
  let list = (A.visible || A.plots).slice();
  const sorters = { best: (a, b) => (a.status === 'available' ? 0 : 1) - (b.status === 'available' ? 0 : 1) || score(b) - score(a), price: (a, b) => a.total - b.total, area: (a, b) => b.area - a.area, ppm: (a, b) => a.price - b.price };
  list.sort(sorters[A.sort]);
  const maxT = Math.max(...A.plots.map(p => p.total));
  b.innerHTML = `
    <div class="h">${esc(d.plan.name)}</div>
    <div class="sub">${esc(d.plan.tag)} · ${N(A.plots.length)} قطعة · مساحة المخطط ${N(fmt(d.plan.grossArea / 10000))} هكتار</div>
    <div class="kpis">
      <div class="kpi t"><b>${N(c.available)}</b><span>قطعة متاحة الآن</span></div>
      <div class="kpi"><b>${N(fmt(A.avgPpm))}</b><span>متوسط ر.س/م² سكني</span></div>
      <div class="kpi g"><b>${N(money(minT))}</b><span>أقل سعر قطعة</span></div>
    </div>
    ${filtersActive() ? `<div class="sec"><div class="sec-t"><span>النتائج: ${N(list.length)} قطعة</span>${A.lastQ ? `<button class="chip" id="saveQ">${window.Daily && Daily.saved(A.lastQ) ? "محفوظ ✓" : "☆ احفظ البحث"}</button>` : ""}<button class="chip x" id="clearF">مسح الفلاتر ✕</button></div></div>` : ''}
    <div class="sec"><div class="sec-t">فلترة سريعة</div>${chipsHTML()}</div>
    <div class="sec"><div class="sec-t">الاستخدام</div><div class="chips">
      ${['all', 'سكني', 'سكني تجاري', 'تجاري'].map(u => `<button class="chip ${f.usage === u ? 'on' : ''}" data-us="${u}">${u === 'all' ? 'الكل' : u}</button>`).join('')}</div></div>
    <div class="sec"><div class="sec-t"><span>ميزانيتك القصوى</span></div>
      <div class="range"><input type="range" id="fBudget" min="900000" max="${maxT}" step="50000" value="${f.maxTotal || maxT}"><output>${f.maxTotal ? N(money(f.maxTotal)) : 'بدون حد'}</output></div></div>
    <div class="sec"><div class="sec-t"><span>أقل مساحة</span></div>
      <div class="range"><input type="range" id="fArea" min="600" max="1600" step="50" value="${f.minArea || 600}"><output>${N(fmt(f.minArea || 600))} م²</output></div></div>
    <div class="sec keep" id="plotList"><div class="sec-t"><span>القطع</span>
      <select class="inp" id="sort" style="width:auto;height:32px;font-size:12.5px">
        <option value="best" ${A.sort === 'best' ? 'selected' : ''}>الأنسب أولاً</option><option value="price" ${A.sort === 'price' ? 'selected' : ''}>الأقل سعراً</option>
        <option value="ppm" ${A.sort === 'ppm' ? 'selected' : ''}>أقل سعر للمتر</option><option value="area" ${A.sort === 'area' ? 'selected' : ''}>الأكبر مساحة</option></select></div>
      ${list.length ? `<div class="list">${list.slice(0, A.shown).map(itemHTML).join('')}</div>${list.length > A.shown ? `<button class="btn o w s" id="moreBtn" style="margin-top:8px">عرض ${N(Math.min(40, list.length - A.shown))} قطع أخرى</button>` : ''}`
      : `<div class="empty"><b>ما فيه قطعة بهذه الشروط</b>جرّب تخفيف شرط أو مسح الفلاتر</div>`}
    </div>
    <p class="note">بيانات هذا المخطط تجريبية لعرض المنتج. في النسخة الفعلية تأتي من صك المالك ومخطط الأمانة المعتمد وتُحدَّث لحظياً.</p>`;
}
function itemHTML(p) {
  return `<button class="item" data-plot="${p.id}"><span class="no ${p.status}">${p.id}${(A.favs || []).includes(p.id) ? '<i class="fv">♥</i>' : ''}</span>
    <span><b style="font-weight:500">${p.usage}${p.corner ? ' · زاوية' : ''}</b><div class="meta">${N(fmt(p.area))} م² · شارع ${N(p.streetMax)}م · ${p.facing}</div></span>
    <span class="pr"><b>${N(money(p.total))}</b><span class="badge ${p.status}">${STATUS[p.status]}</span></span></button>`;
}
function score(p) { let s = 0; if (p.corner) s += 3; if (p.streetMax >= 20) s += 2; if (/شمالية/.test(p.facing)) s += 1.5; if (p.dPark < 150) s += 1; s += (A.avgPpm - p.price) / 80; return s; }

/* ---------- AI-like advisor (rule based, no API cost) ---------- */
function advisor(p) {
  const pros = [], cons = [], fit = [];
  const avg = p.kind === 'com' ? A.avgCom : A.avgPpm; const diff = (p.price - avg) / avg * 100;
  if (diff <= -2) pros.push(`سعر المتر أقل من متوسط المخطط بـ ${Math.abs(diff).toFixed(1)}%`);
  else if (diff >= 4) cons.push(`سعر المتر أعلى من المتوسط بـ ${diff.toFixed(1)}%، والسبب غالباً ${p.corner ? 'الزاوية' : 'الموقع'}، فاسأل عن مرونة السعر`);
  if (p.corner) pros.push(`زاوية بـ ${p.facades} واجهات: تهوية وإضاءة أفضل وقيمة إعادة بيع أعلى`);
  if (/شمالية/.test(p.facing)) pros.push('واجهة شمالية: أقل تعرض لشمس الجنوب وتكييف أوفر');
  if (p.streetMax >= 20) pros.push(`على شارع ${p.streetMax}م: وصول أسهل وظهور أعلى`);
  if (p.dPark < 150) pros.push(`الحديقة على بعد ${walk(p.dPark)} دقيقة مشي`);
  if (p.dMosque < 200) pros.push(`المسجد على بعد ${walk(p.dMosque)} دقيقة مشي`);
  if (p.dSchool < 90) cons.push('ملاصقة للمدرسة: حركة أعلى وقت الدخول والخروج');
  if (/قيد/.test(p.elec)) cons.push('الكهرباء قيد التنفيذ: اطلب من المالك موعداً مكتوباً');
  if (/قيد/.test(p.sewer)) cons.push('الصرف الصحي قيد التنفيذ: احسب تكلفة بيارة مؤقتة إن بنيت مبكراً');
  if (p.terrain !== 'مستوية') cons.push('ميول خفيف: قد تحتاج تسوية بسيطة قبل البناء');
  if (p.partner) pros.push('المالك يقبل المشاركة أو التطوير: تقدر تدخل بدون دفع كامل قيمة الأرض');
  if (p.install) pros.push('المالك يقبل التقسيط');
  if (p.kind === 'com') fit.push('معارض أو محلات على الطريق الرئيسي', 'مبنى مكتبي صغير', 'تأجير طويل لعلامة تجارية');
  else if (p.usage === 'سكني تجاري') fit.push('مبنى سكني تجاري (محلات أرضية)', 'شقق تمليك');
  else { fit.push(p.area >= 650 || p.corner ? 'فيلا عائلية مستقلة' : 'فيلا أو دوبلكس'); if (p.corner || p.streetMax >= 20) fit.push('دوبلكسين للاستثمار (بيع أو تأجير)'); }
  return { pros, cons, fit, diff };
}

/* ---------- plot diagram (SVG) ---------- */
function diagram(p, light) {
  const W = 300, H = 230, pad = 46; const sx = (W - pad * 2) / p.w, sy = (H - pad * 2) / p.d, s = Math.min(sx, sy);
  const w = p.w * s, h = p.d * s, x0 = (W - w) / 2, y0 = (H - h) / 2;
  const sb = p.setbacks; const g = k => (sb[k] || 0) * s;
  const fg = light ? '#0c1c1e' : '#E9F4F2', mu = light ? '#5a7174' : '#9AB3B0', st = light ? '#d4dddc' : '#1f2a2d';
  const fr = {}; p.fronts.forEach(f => fr[f.side] = f.w);
  const road = (side) => { const w2 = 26; if (side === 'جنوب') return `<rect x="${x0 - 10}" y="${y0 + h + 6}" width="${w + 20}" height="${w2}" fill="${st}"/><text x="${W / 2}" y="${y0 + h + 23}" fill="${fg}" font-size="11" text-anchor="middle">شارع ${fr[side]}م</text>`;
    if (side === 'شمال') return `<rect x="${x0 - 10}" y="${y0 - 6 - w2}" width="${w + 20}" height="${w2}" fill="${st}"/><text x="${W / 2}" y="${y0 - 15}" fill="${fg}" font-size="11" text-anchor="middle">شارع ${fr[side]}م</text>`;
    if (side === 'شرق') return `<rect x="${x0 + w + 6}" y="${y0 - 10}" width="${w2}" height="${h + 20}" fill="${st}"/><text x="${x0 + w + 19}" y="${H / 2}" fill="${fg}" font-size="11" text-anchor="middle" transform="rotate(-90 ${x0 + w + 19} ${H / 2})">شارع ${fr[side]}م</text>`;
    return `<rect x="${x0 - 6 - w2}" y="${y0 - 10}" width="${w2}" height="${h + 20}" fill="${st}"/><text x="${x0 - 19}" y="${H / 2}" fill="${fg}" font-size="11" text-anchor="middle" transform="rotate(-90 ${x0 - 19} ${H / 2})">شارع ${fr[side]}م</text>`; };
  const ex = x0 + g('غرب'), ey = y0 + g('شمال'), ew = w - g('غرب') - g('شرق'), eh = h - g('شمال') - g('جنوب');
  const k = Math.min(1, Math.sqrt(p.footprint / Math.max(1, (ew / s) * (eh / s))));
  const fw = ew * k, fh = eh * k, fx = ex + (ew - fw) / 2, fy = ey + (eh - fh) / 2;
  const lbl = (x, y, t) => `<text x="${x}" y="${y}" fill="${mu}" font-size="9.5" text-anchor="middle">${t}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="رسم القطعة والارتدادات">
    <defs><pattern id="ht${light ? 'l' : 'd'}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#12A596" stroke-width="2" opacity=".5"/></pattern></defs>
    ${Object.keys(fr).map(road).join('')}
    <rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${light ? '#f3f7f6' : 'rgba(18,165,150,.08)'}" stroke="${fg}" stroke-width="1.4"/>
    <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="url(#ht${light ? 'l' : 'd'})" stroke="#12A596" stroke-width="1.2" stroke-dasharray="4 3"/>
    <text x="${fx + fw / 2}" y="${fy + fh / 2 - 4}" fill="${fg}" font-size="11" text-anchor="middle" font-weight="600">مسطح البناء</text>
    <text x="${fx + fw / 2}" y="${fy + fh / 2 + 11}" fill="${fg}" font-size="10.5" text-anchor="middle">${fmt(p.footprint)} م² (${p.coverage}%)</text>
    ${lbl(x0 + w / 2, y0 + g('شمال') / 2 + 4, sb['شمال'] + 'م')}${lbl(x0 + w / 2, y0 + h - g('جنوب') / 2 + 4, sb['جنوب'] + 'م')}
    ${lbl(x0 + g('غرب') / 2, y0 + h / 2 + 4, sb['غرب'] + 'م')}${lbl(x0 + w - g('شرق') / 2, y0 + h / 2 + 4, sb['شرق'] + 'م')}
    <text x="${x0 + w / 2}" y="${y0 + h + (fr['جنوب'] ? 46 : 16)}" fill="${mu}" font-size="10" text-anchor="middle">${p.w}م × ${p.d}م</text>
    <g transform="translate(${W - 18},20)"><path d="M0 -12 L5 4 L0 1 L-5 4Z" fill="${fg}"/><text y="16" fill="${mu}" font-size="9" text-anchor="middle">ش</text></g>
  </svg>`;
}

/* ---------- detail ---------- */
function renderDetail(p) {
  const b = $('#panelBody'); const ai = advisor(p); const role = A.role;
  const buildCost = p.gfa * (p.kind === 'com' ? 2300 : 2100);
  const ad = adText(p);
  const inCmp = A.compare.includes(p.id);
  b.innerHTML = `
  <button class="back" id="backBtn">→ كل القطع</button>
  <div class="dhead"><div class="dno">قطعة ${N(p.id)}<small>${p.kind === 'com' ? 'الواجهة التجارية' : 'بلوك ' + p.block} · ${esc(A.data.plan.name)}</small></div><span class="dh-r"><button class="fav ${(A.favs || []).includes(p.id) ? 'on' : ''}" id="favBtn" aria-label="أضف للمفضلة" title="المفضلة"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.600-7 10-7 10z"/></svg></button><span class="badge ${p.status}" style="font-size:12.5px;padding:4px 12px">${STATUS[p.status]}</span></span></div>
  <div class="price-box"><div><span>السعر الإجمالي</span><b>${N(fmt(p.total))} <small style="font-size:14px">ر.س</small></b></div>
    <div style="text-align:left"><span>سعر المتر</span><b style="font-size:17px">${N(fmt(p.price))}</b><span class="${ai.diff <= 0 ? 'ok' : 'warn'}">${ai.diff <= 0 ? 'أقل' : 'أعلى'} من المتوسط ${N(Math.abs(ai.diff).toFixed(1) + '%')}</span></div></div>
  <div class="sec"><div class="grid2">
    <div><span>المساحة</span><b>${N(fmt(p.area))} م² <small class="sub">(${p.w}×${p.d})</small></b></div>
    <div><span>الاستخدام</span><b>${p.usage}</b></div>
    <div><span>عرض الشارع</span><b>${p.fronts.map(f => `${f.side} ${f.w}م`).join(' · ')}</b></div>
    <div><span>الواجهة</span><b>${p.facing}${p.corner ? ' (زاوية)' : ''}</b></div>
    <div><span>طبيعة الأرض</span><b>${p.terrain} · منسوب ${N(p.elev)}م</b></div>
    <div><span>التربة</span><b style="font-size:12.5px">${p.soil}</b></div>
    <div><span>نسبة البناء المسموحة</span><b>${p.coverage}% من الأرض</b></div>
    <div><span>الأدوار المسموحة</span><b style="font-size:12.5px">${p.floors}</b></div>
    <div><span>مسطح البناء التقديري</span><b>${N(fmt(p.gfa))} م²</b></div>
    <div><span>تقبل المشاركة والتطوير</span><b class="${p.partner ? 'ok' : ''}">${p.partner ? 'نعم' : 'لا'}</b></div>
    <div><span>التقسيط من المالك</span><b class="${p.install ? 'ok' : ''}">${p.install ? 'متاح' : 'غير متاح'}</b></div>
    <div><span>رقم المخطط</span><b style="font-size:12.5px">${esc(A.data.plan.number)}</b></div>
  </div></div>
  <div class="sec"><div class="sec-t">الارتدادات ومسطح البناء</div><div class="diagram">${diagram(p)}</div>
    <p class="note">الارتداد الأمامي خُمس عرض الشارع بحد أدنى 3م (و6م للشوارع 30م فأكثر)، والجانبي 1.5م، حسب اشتراطات المباني السكنية 2024. تأكد من الكود العمراني لبلدية جدة قبل التصميم.</p></div>
  <div class="sec"><div class="sec-t">الخدمات</div><div class="grid2">
    <div><span>الكهرباء</span><b class="${/قيد/.test(p.elec) ? 'warn' : 'ok'}" style="font-size:12.5px">${p.elec}</b></div>
    <div><span>المياه</span><b class="ok">${p.water}</b></div>
    <div><span>الصرف الصحي</span><b class="${/قيد/.test(p.sewer) ? 'warn' : 'ok'}" style="font-size:12.5px">${p.sewer}</b></div>
    <div><span>الألياف البصرية</span><b class="ok">${p.fiber}</b></div>
  </div></div>
  <div class="sec"><div class="sec-t">القرب</div><div class="grid2">
    <div><span>المسجد</span><b>${N(walk(p.dMosque))} د مشي</b></div><div><span>الحديقة</span><b>${N(walk(p.dPark))} د مشي</b></div>
    <div><span>المدرسة</span><b>${N(walk(p.dSchool))} د مشي</b></div><div><span>الطريق الرئيسي</span><b>${N(p.dMain)} م</b></div>
    ${p.landmarks.slice(0, 2).map(l => `<div><span>${l.n}</span><b>${N(l.km)} كم</b></div>`).join('')}
  </div></div>
  <div class="sec brain"><h4>✦ مستشار كُن</h4>
    <ul>${ai.pros.map(t => `<li>${t}</li>`).join('')}${ai.cons.map(t => `<li class="neg">${t}</li>`).join('')}</ul>
    <div class="sub" style="margin-top:8px">تصلح لـ: ${ai.fit.join(' · ')}</div></div>
  <div class="sec"><div class="sec-t">سيناريو البناء (تقديري)</div><div class="grid2">
    <div><span>تكلفة البناء التقديرية</span><b>${N(money(buildCost))} ر.س</b></div>
    <div><span>الأرض + البناء</span><b>${N(money(buildCost + p.total))} ر.س</b></div>
    <div><span>سعر بيع لهامش 18%</span><b>${N(money((buildCost + p.total) * 1.18))} ر.س</b></div>
    <div><span>تكلفة المتر المبني</span><b>${N(fmt((buildCost + p.total) / p.gfa))} ر.س</b></div></div>
    <p class="note">على أساس ${p.kind === 'com' ? '2,300' : '2,100'} ر.س/م² بناء وتشطيب متوسط. رقم استرشادي يتغير حسب المواصفات.</p></div>
  ${role === 'marketer' ? `<div class="sec"><div class="sec-t"><span>نص إعلان جاهز</span><button class="chip" id="copyAd">نسخ</button></div><div class="ad">${esc(ad)}</div>
     <p class="note">نظام الوساطة العقارية يشترط ترخيص إعلان «فال» لكل إعلان. أضف رقم الترخيص قبل النشر.</p></div>` : ''}
  ${role === 'owner' ? `<div class="sec"><div class="sec-t">تحديث حالة القطعة (المالك)</div><div class="row">
     ${['available', 'reserved', 'sold'].map(s => `<button class="btn s ${p.status === s ? 'p' : 'o'}" data-setst="${s}">${STATUS[s]}</button>`).join('')}</div>
     <p class="note">يتحدث لون القطعة فوراً عند كل من يفتح الرابط (في النسخة الفعلية عبر قاعدة البيانات).</p></div>` : ''}
  <div class="actions">
    <button class="btn p" id="repBtn">تقرير القطعة الكامل (PDF)</button>
    <button class="btn o" id="shareBtn">مشاركة الرابط</button>
    <a class="btn o" id="waBtn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`قطعة ${p.id} في ${A.data.plan.name}: ${fmt(p.area)} م²، ${p.facing}، ${fmt(p.total)} ر.س\n${linkFor(p.id)}`)}">واتساب</a>
    <button class="btn o" id="timeBtn">الموقع عبر الزمن</button>
    <button class="btn p" id="v3Btn">معاينة واقعية 4K</button><button class="btn o" id="v3SceneBtn">الحي كاملاً 3D</button><button class="btn o" id="filmBtn">فيديو للقطعة</button>
    <button class="btn o" id="cmpBtn">${inCmp ? 'إزالة من المقارنة' : 'أضف للمقارنة'}</button>
    <button class="btn g" id="leadBtn">${p.status === 'available' ? 'اطلب معاينة أو حجز' : 'نبهني بقطع مشابهة'}</button>
  </div>
  <p class="note">الموقع: ${N(p.lat.toFixed(6) + ', ' + p.lon.toFixed(6))} · <a style="color:var(--teal-hi)" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}">افتح في خرائط قوقل</a></p>`;
}
function adText(p) {
  return `🔹 للبيع أرض ${p.usage} في ${A.data.plan.name}
📐 المساحة: ${fmt(p.area)} م² (${p.w}×${p.d})
🧭 الواجهة: ${p.facing}${p.corner ? ' · زاوية' : ''}
🛣️ الشارع: ${p.fronts.map(f => f.w + 'م').join(' و ')}
🏗️ البناء: ${p.floors} · نسبة ${p.coverage}%
💰 السعر: ${fmt(p.price)} ر.س/م² · الإجمالي ${fmt(p.total)} ر.س
${p.partner ? '🤝 تقبل المشاركة والتطوير\n' : ''}${p.install ? '📅 تقسيط من المالك\n' : ''}📍 شوفها ثلاثية الأبعاد بكل تفاصيلها:
${linkFor(p.id)}
ترخيص الإعلان (فال): ____`;
}

/* ---------- embed kit for the owner: builds the snippet a client pastes into their own website ---------- */
function embedKit() {
  openModal(`<div class="h">ضمّن مخططك في موقعك</div>
   <p class="sub">المخطط يظهر داخل موقعك باسمك ولونك، وطلبات المعاينة تصلك على واتساب مباشرة. الصق الكود في أي صفحة.</p>
   <label class="fld">اسم الشركة كما يظهر للزائر</label><input class="inp" id="ekName" maxlength="60" value="${esc((A.data.plan.owner || '').replace(/\s*\(.*\)\s*$/, ''))}">
   <div class="row" style="gap:12px;align-items:flex-end"><div style="flex:1"><label class="fld">واتساب المبيعات (بصيغة دولية)</label><input class="inp" id="ekWa" inputmode="numeric" dir="ltr" placeholder="9665xxxxxxxx"></div><div><label class="fld">لون الهوية</label><input class="inp" id="ekCol" type="color" value="#12a596" style="width:72px;padding:4px;height:46px"></div></div>
   <label class="fld">الكود</label><textarea class="inp" id="ekCode" readonly dir="ltr" rows="4" style="font-family:ui-monospace,monospace;font-size:11.5px;line-height:1.5;resize:none"></textarea>
   <div class="row" style="margin-top:14px"><button class="btn p" id="ekCopy">نسخ الكود</button><a class="btn o" id="ekPrev" target="_blank" rel="noopener">معاينة</a><button class="btn o" data-close>إغلاق</button></div>
   <p class="note">الكود يعرض المخطط الحالي. لمخططك الفعلي نجهز ملف المخطط مرة واحدة ونعطيك كوداً خاصاً بك.</p>`);
  const url = () => { const u = new URL(location.origin + location.pathname), n = $('#ekName').value.trim(), w = $('#ekWa').value.replace(/\D/g, ''), c = $('#ekCol').value.slice(1); u.searchParams.set('embed', '1'); if (n) u.searchParams.set('brand', n); if (/^\d{9,15}$/.test(w)) u.searchParams.set('wa', w); if (c.toLowerCase() !== '12a596') u.searchParams.set('color', c); return u.href; };
  const up = () => { const u = url(); $('#ekCode').value = `<iframe src="${u}" style="width:100%;height:680px;border:0;border-radius:16px" loading="lazy" allow="fullscreen; geolocation; clipboard-write" title="${esc(A.data.plan.name)}"></iframe>`; $('#ekPrev').href = u; };
  ['ekName', 'ekWa', 'ekCol'].forEach(i => $('#' + i).addEventListener('input', up)); up();
  $('#ekCopy').onclick = () => copy($('#ekCode').value, 'نسخنا كود التضمين. الصقه في صفحة موقعك'); track('embed_kit');
}

/* ---------- lead capture ---------- */
function leadForm(p, matchReq) {
  const CW = A.client && A.client.wa;
  openModal(`<div class="h">${p ? `طلب معاينة · قطعة ${p.id}` : 'احفظ طلبك'}</div>
   <p class="sub">${p ? 'يوصل طلبك للمالك أو المسوّق المعتمد مباشرة، ويتواصل معك خلال يوم عمل.' : 'نرسل لك أي قطعة جديدة تطابق طلبك أول ما تنزل، قبل غيرك.'}</p>
   <label class="fld">الاسم</label><input class="inp" id="lName" autocomplete="name">
   <label class="fld">رقم الجوال</label><input class="inp" id="lPhone" inputmode="tel" autocomplete="tel" placeholder="05xxxxxxxx" dir="ltr">
   <label class="fld">الهدف</label><select class="inp" id="lGoal"><option>سكن</option><option>استثمار</option><option>تجاري</option></select>
   <div class="row" style="margin-top:16px"><button class="btn p" id="lSend">${CW ? 'إرسال عبر واتساب' : 'إرسال'}</button><button class="btn o" data-close>إلغاء</button></div>
   <p class="note">${CW ? `يفتح واتساب برسالة جاهزة إلى ${esc(A.client.name || 'فريق المبيعات')}. لا نحفظ بياناتك عندنا.` : 'نسخة تجريبية: يُحفظ الطلب في جهازك ويظهر في «لوحة المالك». بياناتك لا تُرسل لأي جهة.'}</p>`);
  $('#lSend').onclick = () => {
    const ph = $('#lPhone').value.trim();
    if (ph && !/^0?5\d{8}$/.test(ph.replace(/\s/g, ''))) { toast('اكتب رقم جوال سعودي صحيح'); return; }
    const leads = store('leads') || []; leads.unshift({ t: Date.now(), name: $('#lName').value.trim() || 'بدون اسم', phone: ph, goal: $('#lGoal').value, plot: p ? p.id : null, req: matchReq || null });
    if (CW) { const nm = $('#lName').value.trim(), msg = `السلام عليكم، ${nm ? 'معك ' + nm + '، ' : ''}أرغب في ${p ? `معاينة القطعة ${p.id} في ${A.data.plan.name} (${fmt(p.area)} م²، ${fmt(p.total)} ر.س)` : 'معرفة القطع المتاحة في ' + A.data.plan.name}. الهدف: ${$('#lGoal').value}.${p ? '\n' + linkFor(p.id) : ''}`; window.open('https://wa.me/' + A.client.wa + '?text=' + encodeURIComponent(msg), '_blank', 'noopener'); closeModal(); toast('فتحنا واتساب برسالتك'); track('lead', { plot: p && p.id, via: 'wa' }); return; }
    store('leads', leads); closeModal(); toast('وصل طلبك ✓'); track('lead', { plot: p && p.id });
  };
}

/* ---------- matching ---------- */
function renderMatch() {
  const b = $('#panelBody'); const m = store('match') || { goal: 'سكن', budget: 1100000, area: 600, prefs: ['north'] };
  const pr = (k, t) => `<button class="chip ${m.prefs.includes(k) ? 'on' : ''}" data-pref="${k}">${t}</button>`;
  b.innerHTML = `<div class="h">طابِقني بالقطعة المناسبة</div><p class="sub">جاوب على 4 أسئلة، ونرتب لك كل قطع المخطط حسب مناسبتها لك، مع السبب.</p>
   <div class="step"><span class="n">1</span><div style="flex:1"><b>وش هدفك؟</b><div class="chips" style="margin-top:6px">${['سكن', 'استثمار', 'تجاري'].map(g => `<button class="chip ${m.goal === g ? 'on' : ''}" data-goal="${g}">${g}</button>`).join('')}</div></div></div>
   <div class="step"><span class="n">2</span><div style="flex:1"><b>ميزانيتك للأرض</b><div class="range" style="margin-top:6px"><input type="range" id="mBudget" min="800000" max="5200000" step="50000" value="${m.budget}"><output>${N(money(m.budget))}</output></div></div></div>
   <div class="step"><span class="n">3</span><div style="flex:1"><b>المساحة اللي تبيها تقريباً</b><div class="range" style="margin-top:6px"><input type="range" id="mArea" min="600" max="1600" step="50" value="${m.area}"><output>${N(fmt(m.area))} م²</output></div></div></div>
   <div class="step"><span class="n">4</span><div style="flex:1"><b>وش يهمك أكثر؟</b><div class="chips" style="margin-top:6px">${pr('corner', 'زاوية')}${pr('north', 'شمالية')}${pr('street', 'شارع واسع')}${pr('park', 'قرب حديقة')}${pr('mosque', 'قرب مسجد')}${pr('quiet', 'هدوء')}${pr('install', 'تقسيط')}${pr('partner', 'مشاركة')}</div></div></div>
   <button class="btn p w" id="mGo" style="margin-top:16px">اعرض أنسب القطع</button>
   <div id="mRes"></div>`;
  const save = () => store('match', m);
  $$('[data-goal]', b).forEach(x => x.onclick = () => { m.goal = x.dataset.goal; save(); renderMatch(); });
  $$('[data-pref]', b).forEach(x => x.onclick = () => { const k = x.dataset.pref; m.prefs = m.prefs.includes(k) ? m.prefs.filter(y => y !== k) : [...m.prefs, k]; x.classList.toggle('on'); save(); });
  $('#mBudget').oninput = e => { m.budget = +e.target.value; e.target.nextElementSibling.innerHTML = N(money(m.budget)); save(); };
  $('#mArea').oninput = e => { m.area = +e.target.value; e.target.nextElementSibling.innerHTML = N(fmt(m.area)) + ' م²'; save(); };
  $('#mGo').onclick = () => runMatch(m);
  if (A.lastMatch) runMatch(m, true);
}
function matchScore(p, m) {
  if (p.status === 'sold') return null;
  if (m.goal === 'تجاري' && p.usage === 'سكني') return null;
  if (m.goal === 'سكن' && p.kind === 'com') return null;
  let s = 0; const why = [];
  const over = (p.total - m.budget) / m.budget;
  if (over <= 0) { s += 38; why.push('ضمن ميزانيتك'); } else if (over < 0.12) { s += 38 - over * 250; why.push(`أعلى من ميزانيتك بـ ${Math.round(over * 100)}%`); } else return null;
  const ad = Math.abs(p.area - m.area) / m.area; s += Math.max(0, 16 - ad * 40);
  if (ad < 0.1) why.push('المساحة قريبة من طلبك');
  const P = m.prefs, add = (k, cond, pts, t) => { if (P.includes(k)) { if (cond) { s += pts; why.push(t); } } };
  add('corner', p.corner, 9, 'زاوية'); add('north', /شمالية/.test(p.facing), 8, 'واجهة شمالية'); add('street', p.streetMax >= 20, 7, `شارع ${p.streetMax}م`);
  add('park', p.dPark < 180, 6, 'قريبة من الحديقة'); add('mosque', p.dMosque < 200, 5, 'قريبة من المسجد'); add('quiet', p.streetMax <= 15 && p.dSchool > 120 && p.kind !== 'com', 6, 'شارع داخلي هادئ');
  add('install', p.install, 8, 'تقسيط من المالك'); add('partner', p.partner, 8, 'تقبل المشاركة');
  if (m.goal === 'استثمار') { const d = (A.avgPpm - p.price) / A.avgPpm; s += d * 120; if (d > 0.01) why.push('سعر متر أقل من السوق'); if (p.corner || p.streetMax >= 20) s += 4; }
  if (m.goal === 'سكن' && p.dSchool < 90) s -= 4;
  s += Math.max(0, (m.budget - p.total) / m.budget) * 25;
  if (p.status === 'reserved') { s -= 12; why.push('محجوزة (قد تتحرر)'); }
  const maxS = 38 + 16 + P.reduce((t, k) => t + ({ corner: 9, north: 8, street: 7, park: 6, mosque: 5, quiet: 6, install: 8, partner: 8 }[k] || 0), 0) + (m.goal === 'استثمار' ? 10 : 0) + 8;
  return { p, s: Math.max(1, Math.min(99, Math.round(s / maxS * 100))), why };
}
function runMatch(m, quiet) {
  if (filtersActive()) { resetFiltersSilent(); $('#q').value = ''; }
  const res = A.plots.map(p => matchScore(p, m)).filter(Boolean).sort((a, b) => b.s - a.s);
  A.lastMatch = res;
  const top = res.slice(0, 6); A.matchSet = new Set(top.map(r => r.p.id)); applyFilters(true);
  $('#mRes').innerHTML = top.length ? `<div class="sec"><div class="sec-t"><span>أفضل ${N(top.length)} من ${N(res.length)} قطعة مناسبة</span><button class="chip" id="mClear">مسح التمييز</button></div>
    <div class="list">${top.map(r => `<button class="item" data-plot="${r.p.id}"><span class="no ${r.p.status}">${r.p.id}</span><span><b style="font-weight:500">${N(fmt(r.p.area))} م² · ${N(money(r.p.total))}</b><div class="why">${r.why.slice(0, 3).join(' · ')}</div></span><span class="match">${N(r.s + '%')}</span></button>`).join('')}</div>
    <button class="btn g w" id="mSave" style="margin-top:10px">نبهني أول ما تنزل قطعة تطابق طلبي</button></div>`
    : `<div class="empty"><b>ما لقينا قطعة ضمن هذي الميزانية</b>ارفع الميزانية قليلاً أو غيّر الهدف</div>`;
  if (top.length) { if (!quiet) fitTo(top.map(r => r.p)); $('#mSave').onclick = () => leadForm(null, m); $('#mClear').onclick = () => { A.matchSet = null; A.lastMatch = null; applyFilters(true); renderMatch(); }; }
  if (!quiet) track('match_run', m);
}

/* ---------- owner dashboard ---------- */
function renderOwner() {
  if (window.PlanIn && PlanIn.active) return PlanIn.render();
  const b = $('#panelBody'); const c = cnt(); const P = A.plots;
  const val = s => P.filter(p => p.status === s).reduce((t, p) => t + p.total, 0);
  const views = P.reduce((t, p) => t + p.views, 0), leadsN = P.reduce((t, p) => t + p.leads, 0);
  const saved = store('leads') || [];
  const subY = P.length * 5 * 12;
  const corners = P.filter(p => p.corner), cs = corners.filter(p => p.status !== 'available').length / corners.length, ns = P.filter(p => !p.corner), nss = ns.filter(p => p.status !== 'available').length / ns.length;
  const hot = P.filter(p => p.status === 'available').sort((a, b) => b.views - a.views).slice(0, 5);
  const cold = P.filter(p => p.status === 'available' && p.dom > 100 && p.leads / p.views < 0.035).length;
  const comAv = P.filter(p => p.kind === 'com' && p.status === 'available').length;
  const tot = P.length;
  b.innerHTML = `${A.role !== 'owner' ? `<div class="brain" style="margin-bottom:12px"><b>هذه لوحة مالك المخطط</b><div class="sub">اخترت «${A.role === 'buyer' ? 'مشتري' : 'مسوّق'}» فوق. هنا تشوف ما يراه المالك (عرض تجريبي).</div></div>` : ''}
  <div class="sec brain" style="margin:0 0 14px;border-color:rgba(214,192,143,.55)"><h4>✦ عندك مخطط حقيقي؟</h4><div class="sub">ارفع ملف المخطط (DXF) من مكتبك الهندسي وشوفه ثلاثي الأبعاد على موقعه في ثواني.</div><button class="btn p w" id="piOpen" style="margin-top:10px">ارفع مخططك</button></div>
  <div class="h">لوحة المالك</div><div class="sub">${esc(A.data.plan.owner)} · آخر تحديث اليوم</div>
  <div class="kpis"><div class="kpi t"><b>${N(Math.round((c.sold) / tot * 100) + '%')}</b><span>نسبة المباع</span></div>
   <div class="kpi"><b>${N(money(val('sold')))}</b><span>مبيعات محققة</span></div><div class="kpi g"><b>${N(money(val('available')))}</b><span>مخزون متاح</span></div>
   <div class="kpi"><b>${N(fmt(views))}</b><span>مشاهدة 30 يوم</span></div><div class="kpi"><b>${N(leadsN + saved.length)}</b><span>طلب معاينة</span></div><div class="kpi"><b>${N((leadsN / views * 100).toFixed(1) + '%')}</b><span>تحويل المشاهدة لطلب</span></div></div>
  <div class="sec"><div class="bar"><i style="width:${c.sold / tot * 100}%;background:${COL.sold}"></i><i style="width:${c.reserved / tot * 100}%;background:${COL.gold}"></i><i style="width:${c.available / tot * 100}%;background:${COL.teal}"></i></div>
   <div class="keys" style="margin-top:6px"><span><i style="background:${COL.sold}"></i>مباعة ${N(c.sold)}</span><span><i style="background:${COL.gold}"></i>محجوزة ${N(c.reserved)}</span><span><i style="background:${COL.teal}"></i>متاحة ${N(c.available)}</span></div></div>
  <div class="sec"><button class="btn o w s" id="demandBtn">لوّن الخريطة حسب الطلب (أين ينظر المشترون)</button></div>
  <div class="sec brain"><h4>✦ توصيات مستشار كُن لهذا الأسبوع</h4><ul>
   ${cs > nss + 0.05 ? `<li>الزوايا تُباع أسرع (${Math.round(cs * 100)}% مقابل ${Math.round(nss * 100)}%). ارفع علاوة الزاوية من 7% إلى 10% على الزوايا المتبقية.</li>` : ''}
   ${cold ? `<li>${N(cold)} قطعة معروضة أكثر من 100 يوم وتحويلها ضعيف. خفّض سعرها 3% أو أضف تقسيط 12 شهر بدل الخصم الكبير.</li>` : ''}
   ${comAv ? `<li>${N(comAv)} قطع تجارية متاحة: لا تبعها كلها الآن. اعرض 2 للتأجير الطويل أو الشراكة مع علامة تجارية لرفع قيمة باقي المخطط.</li>` : ''}
   <li>أعلى القطع مشاهدة هي ${hot.slice(0, 3).map(p => p.id).join(' و ')}. ثبّت سعرها، فالطلب عليها يدعم السعر الحالي.</li>
   <li>اطرح القطع على دفعات (20-30 قطعة) بدل عرض الكل: الندرة ترفع السعر وتسرّع القرار.</li>
   ${saved.length ? `<li class="neg">عندك ${N(saved.length)} طلب جديد من الخريطة لم يُرد عليه. أول ساعة ترفع فرص الإغلاق بشكل كبير.</li>` : ''}
  </ul></div>
  <div class="sec"><div class="sec-t">طلبات من الخريطة</div>${saved.length ? `<div class="list">${saved.slice(0, 8).map(l => `<div class="item" style="cursor:default"><span class="no">${l.plot || '★'}</span><span><b style="font-weight:500">${esc(l.name)}</b><div class="meta">${l.goal}${l.phone ? ' · ' + N(esc(l.phone)) : ''}${l.req ? ' · ميزانية ' + N(money(l.req.budget)) : ''}</div></span><span class="badge available">جديد</span></div>`).join('')}</div>` : `<div class="empty" style="padding:12px"><b>لا توجد طلبات بعد</b>جرّب «اطلب معاينة» من أي قطعة أو «طابِقني»</div>`}</div>
  <div class="sec"><div class="sec-t">الأكثر مشاهدة (متاحة)</div><div class="list">${hot.map(itemHTML).join('')}</div></div>
  <div class="sec brain" style="border-color:var(--line2);background:rgba(18,165,150,.06)"><h4 style="color:var(--aqua)">اشتراكك</h4>
   <div class="sub">${N(tot)} قطعة × ${N(5)} ر.س × 12 شهر = <b style="color:var(--txt)">${N(fmt(subY))} ر.س سنوياً</b><br>أي ${N((subY / (val('available') + val('reserved') + val('sold')) * 100).toFixed(3) + '%')} من قيمة المخطط، وأقل من عمولة بيع قطعة واحدة.</div></div>
  <div class="sec brain" style="border-color:rgba(214,192,143,.5)"><h4>أو ادفع بالنتيجة فقط <small style="font-weight:400;opacity:.7">· تسعير مقترح</small></h4>
   <div class="sub">بدون اشتراك شهري. تدفع ${N(150)} ر.س فقط عن كل طلب معاينة مؤهل: جوال موثّق وميزانية تطابق القطعة.<br>بمعدل مخططك الحالي، حوالي ${N(Math.max(1, Math.round(leadsN * 0.2)))} طلب مؤهل شهرياً = <b style="color:var(--txt)">${N(fmt(Math.max(1, Math.round(leadsN * 0.2)) * 150))} ر.س</b>، وإذا ما وصلك أحد ما تدفع شيء.</div></div>
  <div class="sec row"><button class="btn o s" id="csvBtn">تنزيل جدول القطع CSV</button><button class="btn o s" id="shareMap">رابط المخطط للمسوقين</button><button class="btn o s" id="embedBtn">ضمّن الخريطة في موقعك</button></div>`;
  $('#piOpen').onclick = () => PlanIn.open();
  $('#embedBtn').onclick = embedKit;
  $('#demandBtn').onclick = () => { A.colorBy = 'demand'; $$('[data-c]').forEach(x => x.classList.remove('on')); refreshColors(); toast('الألوان الآن تمثل الطلب'); };
  $('#csvBtn').onclick = exportCSV; $('#shareMap').onclick = () => copy(location.origin + location.pathname, 'نسخنا رابط المخطط');
}
function exportCSV() {
  const cols = ['id', 'usage', 'area', 'w', 'd', 'streetMax', 'facing', 'corner', 'coverage', 'floors', 'price', 'total', 'status', 'partner', 'install', 'lat', 'lon'];
  const csv = '\ufeff' + cols.join(',') + '\n' + A.plots.map(p => cols.map(c => `"${String(p[c]).replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'atlas-plots.csv'; a.click(); track('csv');
}

/* ---------- compare ---------- */
function toggleCompare(id) {
  const i = A.compare.indexOf(id); if (i >= 0) A.compare.splice(i, 1); else { if (A.compare.length >= 3) { toast('تقدر تقارن 3 قطع كحد أقصى'); return; } A.compare.push(id); }
  drawTray(); if (A.selected) renderDetail(A.byId[A.selected]);
}
function drawTray() {
  const t = $('#tray'); t.hidden = !A.compare.length;
  t.innerHTML = A.compare.map(id => `<span class="c">قطعة ${N(id)}<button data-rmc="${id}" aria-label="إزالة">✕</button></span>`).join('') + `<button class="btn p s" id="cmpOpen" ${A.compare.length < 2 ? 'disabled style="opacity:.5"' : ''}>قارن (${A.compare.length})</button>`;
}
function openCompare() {
  const ps = A.compare.map(id => A.byId[id]);
  const rows = [['السعر الإجمالي', p => p.total, 'min', p => money(p.total) + ' ر.س'], ['سعر المتر', p => p.price, 'min', p => fmt(p.price)], ['المساحة', p => p.area, 'max', p => fmt(p.area) + ' م²'],
    ['مسطح البناء', p => p.gfa, 'max', p => fmt(p.gfa) + ' م²'], ['أعرض شارع', p => p.streetMax, 'max', p => p.streetMax + 'م'], ['الواجهة', null, null, p => p.facing], ['زاوية', p => +p.corner, 'max', p => p.corner ? 'نعم' : 'لا'],
    ['الحديقة', p => p.dPark, 'min', p => walk(p.dPark) + ' د'], ['المسجد', p => p.dMosque, 'min', p => walk(p.dMosque) + ' د'], ['الخدمات', p => (/قيد/.test(p.elec) ? 0 : 1) + (/قيد/.test(p.sewer) ? 0 : 1), 'max', p => (/قيد/.test(p.elec) || /قيد/.test(p.sewer)) ? 'بعضها قيد التنفيذ' : 'مكتملة'],
    ['المشاركة', p => +p.partner, 'max', p => p.partner ? 'تقبل' : 'لا'], ['الحالة', null, null, p => STATUS[p.status]]];
  openModal(`<div class="dhead"><div class="h">مقارنة القطع</div><button class="btn o s" data-close>إغلاق</button></div>
   <table class="cmp"><thead><tr><th></th>${ps.map(p => `<th><b style="color:var(--txt);font-family:var(--fh);font-size:15px">قطعة ${N(p.id)}</b></th>`).join('')}</tr></thead><tbody>
   ${rows.map(([t, v, best, show]) => { const vals = v ? ps.map(v) : []; const bv = best === 'min' ? Math.min(...vals) : Math.max(...vals); return `<tr><th>${t}</th>${ps.map((p, i) => `<td class="${v && vals[i] === bv && new Set(vals).size > 1 ? 'best' : ''}">${N(show(p))}</td>`).join('')}</tr>`; }).join('')}
   </tbody></table><p class="note">الأخضر = الأفضل في هذا البند.</p>`);
  track('compare');
}

/* ---------- modal ---------- */
function openModal(html) { $('#modalCard').innerHTML = html; $('#modal').hidden = false; const f = $('#modalCard input,#modalCard button'); f && f.focus(); }
function closeModal() { $('#modal').hidden = true; }

/* ---------- UI bindings ---------- */
function bindUI() {
  A.favs = store('favs') || [];
  setSheet(IS_MOBILE() ? 'peek' : 'half');
  $('#q').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.value.trim()) { $('#sugg').hidden = true; Eye.command(e.target.value.trim()); } });
  const sg = $('#sugg');
  $('#q').addEventListener('focus', () => { sg.hidden = false; });
  $('#q').addEventListener('input', e => { sg.hidden = !!e.target.value; });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.search')) sg.hidden = true; });
  sg.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sg.hidden = true; if (b.dataset.q) { $('#q').value = b.dataset.q; smartSearch(b.dataset.q); } else { if (A.selected) deselect(); setTab(b.dataset.go); if (IS_MOBILE()) setSheet('half'); } });
  $('#sceneCta').onclick = () => { View3D.scene(A.selected); track('cta_scene'); };
  $('#ctaSketch').onclick = () => { if (A.selected) deselect(); setTab('mine'); if (IS_MOBILE()) setSheet('full'); track('cta_sketch'); };
  $('#q').addEventListener('search', e => { if (!e.target.value) { resetFilters(); render(); } });
  $$('.roles button').forEach(b => b.onclick = () => { A.role = b.dataset.role; $$('.roles button').forEach(x => x.classList.toggle('on', x === b)); if (A.role === 'owner') { A.tab = 'owner'; if (A.selected) deselect(); } render(); toast({ buyer: 'وضع المشتري', marketer: 'وضع المسوّق: نص إعلان جاهز لكل قطعة', owner: 'وضع المالك: لوحة المبيعات والتوصيات' }[A.role]); track('role', { r: A.role }); });
  $$('.tabs button').forEach(b => b.onclick = () => { if (A.selected) deselect(); setTab(b.dataset.tab); if (IS_MOBILE() && A.sheet === 'peek') setSheet('half'); });
  $$('#colorBy button').forEach(b => b.onclick = () => { A.colorBy = b.dataset.c; $$('#colorBy button').forEach(x => x.classList.toggle('on', x === b)); refreshColors(); });
  $('#sheetHandle').onclick = () => setSheet(A.sheet === 'full' ? 'peek' : A.sheet === 'peek' ? 'half' : 'full');
  $('#brandHome').onclick = e => { e.preventDefault(); deselect(); resetFilters(); A.tab = 'explore'; render(); A.map.flyTo({ center: A.data.plan.center, zoom: 16.2, pitch: 60, bearing: -24, padding: padding(), duration: 1400 }); };
  $('#mapTools').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const map = A.map; const a = b.dataset.act;
    const wasSpin = A.spin; stopSpin();
    if (a === 'view3d') { map.easeTo({ pitch: 60, bearing: map.getBearing() || -20, duration: 900 }); b.classList.add('on'); $('[data-act=god]').classList.remove('on'); }
    if (a === 'god') { const z = Math.max(map.getZoom(), 15.4); map.easeTo({ pitch: 0, bearing: 0, zoom: A.tab === 'mine' ? z : Math.min(z, 16.4), duration: 1100 }); b.classList.add('on'); $('[data-act=view3d]').classList.remove('on'); track('god_view'); }
    if (a === 'north') map.easeTo({ bearing: 0, duration: 700 });
    if (a === 'fit') map.flyTo({ center: A.data.plan.center, zoom: 16.2, pitch: 55, bearing: -22, padding: padding(), duration: 1400 });
    if (a === 'zin') map.zoomIn(); if (a === 'zout') map.zoomOut();
    if (a === 'sat') { A.sat = !A.sat; map.setLayoutProperty('sat', 'visibility', A.sat ? 'visible' : 'none'); if (A.tab === 'mine') map.setLayoutProperty('sat-hi', 'visibility', A.sat ? 'visible' : 'none'); b.classList.toggle('on', A.sat); }
    if (a === 'build') { A.build = !A.build; map.setFilter('env', A.build ? null : ['==', ['get', 'id'], A.selected || '']); b.classList.toggle('on', A.build); if (A.build) { map.easeTo({ pitch: 64, duration: 900 }); toast('هذا شكل المخطط لو بُنيت كل القطع حسب النظام'); } track('build_all'); }
    if (a === 'spin' && !wasSpin) { A.userMoved = false; startSpin(); }
    if (a === 'globe') Eye.space();
    if (a === 'measure') { if (window.Sun && Sun.on) Sun.close(); Eye.measure(); }
    if (a === 'sun') Sun.open();
    if (a === 'scene') View3D.scene(A.selected);
    if (a === 'time') { if ($('#timebar').hidden) { const p = A.selected && A.byId[A.selected]; p ? Eye.time(p.lon, p.lat, `قطعة ${p.id}`) : Eye.time(); } else Eye.closeTime(); }
    if (a === 'film') Eye.filmView();
  };
  document.addEventListener('click', e => {
    const t = e.target;
    const it = t.closest('[data-plot]'); if (it) { select(it.dataset.plot); return; }
    if (t.closest('[data-close]') || t.id === 'modal') { closeModal(); return; }
    const tg = t.closest('[data-tg]'); if (tg) { const k = tg.dataset.tg; if (k.startsWith('st:')) A.f.status = A.f.status === 'available' ? 'all' : 'available'; else A.f[k] = !A.f[k]; A.shown = 40; applyFilters(); return; }
    const us = t.closest('[data-us]'); if (us) { A.f.usage = us.dataset.us; applyFilters(); return; }
    if (t.id === 'clearF') { resetFilters(); return; }
    if (t.id === 'moreBtn') { A.shown += 40; renderExplore(); return; }
    if (t.id === 'backBtn') { deselect(); return; }
    if (t.id === 'repBtn') { Report.open(A.selected); return; }
    if (t.id === 'shareBtn') { const p = A.byId[A.selected]; if (navigator.share && IS_MOBILE()) navigator.share({ title: `قطعة ${p.id}`, url: linkFor(p.id) }).catch(() => { }); else copy(linkFor(p.id), 'نسخنا رابط القطعة، يفتح عليها مباشرة'); track('share', { id: p.id }); return; }
    if (t.id === 'cmpBtn') { toggleCompare(A.selected); return; }
    if (t.closest('#favBtn')) { const id = A.selected, i = A.favs.indexOf(id); if (i >= 0) A.favs.splice(i, 1); else A.favs.push(id); store('favs', A.favs); t.closest('#favBtn').classList.toggle('on', i < 0); toast(i < 0 ? 'أضفناها لمفضلتك. تلقاها في «استكشف»' : 'أزلناها من المفضلة'); track('fav'); return; }
    if (t.id === 'timeBtn') { const p = A.byId[A.selected]; Eye.time(p.lon, p.lat, `قطعة ${p.id}`); if (IS_MOBILE()) setSheet('peek'); return; }
    if (t.id === 'filmBtn') { Eye.filmPlot(A.byId[A.selected]); return; }
    if (t.id === 'v3Btn') { View3D.plot(A.byId[A.selected]); return; }
    if (t.id === 'v3SceneBtn') { View3D.scene(A.selected); return; }
    if (t.id === 'tbX') { Eye.closeTime(); return; }
    if (t.id === 'tbPlay') { Eye.play(); return; }
    const tb = t.closest('[data-tb]'); if (tb) { Eye.T.playing = false; Eye.showVersion(+tb.dataset.tb); return; }
    if (t.id === 'leadBtn') { leadForm(A.byId[A.selected]); return; }
    if (t.id === 'copyAd') { copy(adText(A.byId[A.selected]), 'نسخنا نص الإعلان'); track('copy_ad'); return; }
    const rm = t.closest('[data-rmc]'); if (rm) { toggleCompare(rm.dataset.rmc); return; }
    if (t.id === 'cmpOpen') { if (A.compare.length >= 2) openCompare(); return; }
    const ss = t.closest('[data-setst]'); if (ss) { const p = A.byId[A.selected]; p.status = ss.dataset.setst; const st = store('status') || {}; st[p.id] = p.status; store('status', st); refreshColors(); renderDetail(p); toast('تم تحديث الحالة'); return; }
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'fBudget') { const v = +e.target.value, max = +e.target.max; A.f.maxTotal = v >= max ? 0 : v; e.target.nextElementSibling.innerHTML = A.f.maxTotal ? N(money(v)) : 'بدون حد'; clearTimeout(A._ft); A._ft = setTimeout(() => { applyFilters(true); updateListOnly(); }, 120); }
    if (e.target.id === 'fArea') { const v = +e.target.value; A.f.minArea = v <= 600 ? 0 : v; e.target.nextElementSibling.innerHTML = N(fmt(v)) + ' م²'; clearTimeout(A._ft); A._ft = setTimeout(() => { applyFilters(true); updateListOnly(); }, 120); }
  });
  document.addEventListener('change', e => { if (e.target.id === 'sort') { A.sort = e.target.value; renderExplore(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#report').hidden) Report.close(); else if (!$('#modal').hidden) closeModal(); else if (!$('#timebar').hidden) Eye.closeTime(); else if (A.drawing) Planner.drawCancel(); else deselect(); } });
  window.addEventListener('hashchange', () => route(false));
  refreshColors();
}
function updateListOnly() { // keep sliders focused while dragging
  const sc = $('#panelBody').scrollTop; const act = document.activeElement && document.activeElement.id;
  renderExplore(); $('#panelBody').scrollTop = sc; if (act) { const el = document.getElementById(act); el && el.focus(); }
}

boot().catch(err => { console.error(err); const L = $('#loader'); const gl = /webgl|context/i.test(String(err && err.message)); L.querySelector('p').textContent = gl ? 'المتصفح ما سمح بفتح الخريطة ثلاثية الأبعاد. أغلق بعض التبويبات المفتوحة ثم أعد المحاولة' : 'تعذر تحميل المخطط. أعد المحاولة'; const b = document.createElement('button'); b.type = 'button'; b.textContent = 'أعد المحاولة'; b.style.cssText = 'margin-top:14px;padding:10px 22px;border-radius:12px;border:0;background:#d8c49a;color:#1a1406;font:inherit;cursor:pointer'; b.addEventListener('click', () => location.reload()); L.appendChild(b); const c = document.createElement('small'); c.textContent = String(err && (err.message || err)).slice(0, 140); c.style.cssText = 'display:block;margin-top:10px;opacity:.45;font-size:11px;direction:ltr'; L.appendChild(c); });

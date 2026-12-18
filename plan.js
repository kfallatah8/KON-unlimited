/* أطلس كُن — استيراد مخطط حقيقي (DXF / GeoJSON) وتحويله لمخطط ثلاثي الأبعاد على الجهاز نفسه
   يقرأ: LWPOLYLINE / POLYLINE المغلقة، ويكوّن القطع من الخطوط LINE، ويربط أرقام القطع من TEXT / MTEXT. */
window.PlanIn = (() => {
  const P = { active: false, plan: null, sel: null, busy: false, err: '' };
  const map = () => A.map;
  const MLAT = 110574, mlon = lat => 111320 * Math.cos(lat * Math.PI / 180);
  const r2 = v => Math.round(v * 100) / 100;

  /* ---------- geometry (metres) ---------- */
  const areaS = r => { let a = 0; for (let i = 0, n = r.length; i < n; i++) { const p = r[i], q = r[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  const perim = r => r.reduce((t, p, i) => { const q = r[(i + 1) % r.length]; return t + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);
  const centroid = r => { let x = 0, y = 0, a = 0; for (let i = 0, n = r.length; i < n; i++) { const p = r[i], q = r[(i + 1) % n], c = p[0] * q[1] - q[0] * p[1]; a += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; } return a ? [x / (3 * a), y / (3 * a)] : r[0]; };
  const inside = (pt, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const clean = r => { // drop repeated points and the closing duplicate
    const o = []; r.forEach(p => { const l = o[o.length - 1]; if (!l || Math.hypot(l[0] - p[0], l[1] - p[1]) > 1e-6) o.push(p); });
    if (o.length > 1 && Math.hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1]) < 1e-6) o.pop(); return o;
  };
  const simplify = r => { // remove collinear points so edge counts are honest
    const o = r.filter((p, i) => { const a = r[(i - 1 + r.length) % r.length], b = r[(i + 1) % r.length]; const cr = (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]); return Math.abs(cr) > 0.02 * Math.hypot(b[0] - a[0], b[1] - a[1]); });
    return o.length >= 3 ? o : r;
  };

  /* ---------- DXF ---------- */
  function parseDXF(txt) {
    const L = txt.split(/\r?\n/); const polys = [], segs = [], texts = []; let units = 0, sec = '', cur = null, poly = null, n = 0;
    const flush = () => {
      if (!cur) return; const e = cur; cur = null;
      if (e.t === 'LWPOLYLINE' && e.pts.length > 1) polys.push(e);
      else if (e.t === 'POLYLINE') poly = { t: 'P', pts: [], closed: e.closed, layer: e.layer };
      else if (e.t === 'VERTEX' && poly) { if (e.x != null) poly.pts.push([e.x, e.y]); }
      else if (e.t === 'SEQEND' && poly) { if (poly.pts.length > 1) polys.push(poly); poly = null; }
      else if (e.t === 'LINE' && e.x != null && e.x2 != null) segs.push([[e.x, e.y], [e.x2, e.y2]]);
      else if ((e.t === 'TEXT' || e.t === 'MTEXT') && e.s && e.x != null) texts.push({ x: e.ax != null && e.t === 'TEXT' && (e.ax || e.ay) ? e.ax : e.x, y: e.ax != null && e.t === 'TEXT' && (e.ax || e.ay) ? e.ay : e.y, s: e.s.replace(/\\[A-Za-z][^;\\]*;/g, '').replace(/\\P/g, ' ').replace(/[{}]/g, '').replace(/%%[A-Za-z]/g, '').trim() });
    };
    for (let i = 0; i + 1 < L.length; i += 2) {
      const code = parseInt(L[i], 10), v = L[i + 1].trim(); if (isNaN(code)) continue;
      if (code === 9 && v === '$INSUNITS') { units = parseInt(L[i + 3], 10) || 0; continue; }
      if (code === 0) {
        flush();
        if (v === 'SECTION') { sec = (L[i + 3] || '').trim(); continue; }
        if (v === 'ENDSEC') { sec = ''; continue; }
        if (sec !== 'ENTITIES') continue;
        n++; cur = { t: v, pts: [], closed: false, layer: '' }; continue;
      }
      if (!cur) continue;
      const f = parseFloat(v);
      if (code === 8) cur.layer = v;
      else if (code === 70) { if (cur.t === 'LWPOLYLINE' || cur.t === 'POLYLINE') cur.closed = (parseInt(v, 10) & 1) === 1; }
      else if (code === 10) { if (cur.t === 'LWPOLYLINE') cur.pts.push([f, 0]); else cur.x = f; }
      else if (code === 20) { if (cur.t === 'LWPOLYLINE') { if (cur.pts.length) cur.pts[cur.pts.length - 1][1] = f; } else cur.y = f; }
      else if (code === 11) { if (cur.t === 'LINE') cur.x2 = f; else cur.ax = f; }
      else if (code === 21) { if (cur.t === 'LINE') cur.y2 = f; else cur.ay = f; }
      else if (code === 1 || code === 3) cur.s = (cur.s || '') + v;
    }
    flush();
    const k = { 1: 0.0254, 2: 0.3048, 4: 0.001, 5: 0.01, 6: 1 }[units] || 1;
    const rings = [];
    polys.forEach(p => {
      const pts = clean(p.pts); const first = p.pts[0], last = p.pts[p.pts.length - 1];
      if (pts.length >= 3 && (p.closed || Math.hypot(first[0] - last[0], first[1] - last[1]) < 1e-6)) rings.push(pts);
      else for (let i = 0; i + 1 < p.pts.length; i++) segs.push([p.pts[i], p.pts[i + 1]]); // open polyline: let the line builder close it
    });
    return { rings, segs, texts, k, entities: n, units };
  }

  /* build closed faces from loose lines (snaps end points, walks the smallest loop on each side) */
  function facesFromSegs(segs, tol) {
    if (segs.length < 3 || segs.length > 40000) return [];
    const key = p => Math.round(p[0] / tol) + ':' + Math.round(p[1] / tol);
    { // split lines at T-junctions: an end point that sits on the middle of another line
      const ends = new Map(); segs.forEach(s => s.forEach(p => ends.set(key(p), p))); const E = [...ends.values()];
      if (segs.length * E.length < 6e7) {
        const out = [];
        segs.forEach(([a, b]) => {
          const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy); if (len < tol) return;
          const x0 = Math.min(a[0], b[0]) - tol, x1 = Math.max(a[0], b[0]) + tol, y0 = Math.min(a[1], b[1]) - tol, y1 = Math.max(a[1], b[1]) + tol, cut = [];
          for (const p of E) { if (p[0] < x0 || p[0] > x1 || p[1] < y0 || p[1] > y1) continue; const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (len * len); if (t <= tol / len || t >= 1 - tol / len) continue; if (Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / len < tol) cut.push([t, p]); }
          if (!cut.length) { out.push([a, b]); return; }
          cut.sort((u, v) => u[0] - v[0]); let prev = a; cut.forEach(c => { out.push([prev, c[1]]); prev = c[1]; }); out.push([prev, b]);
        });
        segs = out;
      }
    }
    const nodes = new Map(), pt = []; const id = p => { const k = key(p); if (!nodes.has(k)) { nodes.set(k, pt.length); pt.push(p); } return nodes.get(k); };
    const adj = [], seen = new Set();
    segs.forEach(([a, b]) => { const i = id(a), j = id(b); if (i === j) return; const k = i < j ? i + '_' + j : j + '_' + i; if (seen.has(k)) return; seen.add(k); (adj[i] = adj[i] || []).push(j); (adj[j] = adj[j] || []).push(i); });
    let ch = true; const dead = new Set();
    while (ch) { ch = false; adj.forEach((a, i) => { if (a && !dead.has(i) && a.filter(j => !dead.has(j)).length < 2) { dead.add(i); ch = true; } }); } // prune dangling lines
    const ang = (i, j) => Math.atan2(pt[j][1] - pt[i][1], pt[j][0] - pt[i][0]);
    const nb = adj.map((a, i) => a && !dead.has(i) ? a.filter(j => !dead.has(j)).sort((x, y) => ang(i, x) - ang(i, y)) : []);
    const used = new Set(), out = [];
    nb.forEach((a, i) => a.forEach(j => {
      if (used.has(i + '>' + j)) return; const ring = []; let u = i, v = j, g = 0;
      while (!used.has(u + '>' + v) && g++ < 5000) { used.add(u + '>' + v); ring.push(pt[u]); const l = nb[v], k = l.indexOf(u); const w = l[(k - 1 + l.length) % l.length]; u = v; v = w; }
      if (ring.length >= 3 && areaS(ring) > 0) out.push(ring); // counter-clockwise loops are the inner faces
    }));
    return out;
  }

  /* ---------- from file to plan ---------- */
  function buildFromMetres(rings, texts, info) {
    let R = rings.map(r => simplify(clean(r))).filter(r => r.length >= 3).map(r => { const a = areaS(r); return { r: a < 0 ? r.slice().reverse() : r, a: Math.abs(a) }; }).filter(o => o.a > 20);
    const uniq = []; R.sort((x, y) => x.a - y.a).forEach(o => { o.c = centroid(o.r); if (!uniq.some(u => Math.abs(u.a - o.a) < Math.max(0.5, o.a * 0.002) && Math.hypot(u.c[0] - o.c[0], u.c[1] - o.c[1]) < 0.5)) uniq.push(o); }); R = uniq;
    R.forEach(o => { const xs = o.r.map(p => p[0]), ys = o.r.map(p => p[1]); o.bb = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; });
    R.forEach(o => { o.kids = 0; R.forEach(q => { if (q !== o && q.a < o.a * 0.9 && q.c[0] > o.bb[0] && q.c[0] < o.bb[2] && q.c[1] > o.bb[1] && q.c[1] < o.bb[3] && inside(q.c, o.r)) o.kids++; }); });
    let plots = R.filter(o => o.kids === 0 && o.a >= 120 && o.a <= 60000);
    const outer = R.filter(o => o.kids >= 2).sort((x, y) => y.a - x.a)[0] || null;
    if (!plots.length) throw new Error('ما لقينا قطع مغلقة في الملف. تأكد أن حدود القطع مرسومة كخطوط متصلة أو Polyline مغلقة.');
    if (plots.length > 6000) throw new Error('الملف فيه أكثر من 6,000 قطعة. قسّمه على مراحل وارفع كل مرحلة لوحدها.');
    const T = texts.filter(t => t.s && t.s.length <= 10);
    const usedNo = new Set();
    plots.forEach(o => {
      const inb = T.filter(t => t.x > o.bb[0] && t.x < o.bb[2] && t.y > o.bb[1] && t.y < o.bb[3] && inside([t.x, t.y], o.r));
      const num = inb.find(t => /^[\d٠-٩]+[A-Za-zأ-ي]?$/.test(t.s) || /^[A-Za-zأ-ي]?[-\/]?[\d٠-٩]+$/.test(t.s)) || inb.find(t => /\d/.test(t.s) && !/[.,]\d|م|m²|m2/i.test(t.s));
      if (num && !usedNo.has(num.s)) { o.id = num.s; usedNo.add(num.s); }
    });
    let seq = 1; plots.sort((x, y) => (y.c[1] - x.c[1]) || (x.c[0] - y.c[0])).forEach(o => { if (!o.id) { while (usedNo.has(String(seq))) seq++; o.id = String(seq); usedNo.add(o.id); o.auto = true; } });
    plots.sort((x, y) => x.id.localeCompare(y.id, 'en', { numeric: true }));
    const all = plots.flatMap(o => o.r), cx = (Math.min(...all.map(p => p[0])) + Math.max(...all.map(p => p[0]))) / 2, cy = (Math.min(...all.map(p => p[1])) + Math.max(...all.map(p => p[1]))) / 2;
    let crs = 'local';
    if (cx > 100000 && cx < 900000 && cy > 1500000 && cy < 3700000) crs = 'utm';
    else if (Math.abs(cx) <= 180 && Math.abs(cy) <= 90 && Math.max(...all.map(p => p[0])) - Math.min(...all.map(p => p[0])) < 2) crs = 'll';
    return { name: info.name, src: info.src, crs, zone: 37, rot: 0, anchor: null, c0: [cx, cy], outer: outer ? outer.r : null, named: plots.filter(o => !o.auto).length,
      plots: plots.map(o => ({ id: o.id, m: o.r.map(p => [r2(p[0]), r2(p[1])]), area: o.a, per: perim(o.r), edges: o.r.map((p, i) => { const q = o.r[(i + 1) % o.r.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }) })), ppm: 0, info };
  }
  function fromGeoJSON(j, name) {
    const fs = j.type === 'FeatureCollection' ? j.features : j.type === 'Feature' ? [j] : [{ type: 'Feature', geometry: j, properties: {} }];
    const polys = []; fs.forEach(f => { const g = f && f.geometry; if (!g) return; const pr = f.properties || {}; const idv = pr.plot || pr.plot_no || pr.number || pr.no || pr.id || pr.name || pr['رقم القطعة'] || pr['رقم']; (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []).forEach(c => c[0] && polys.push({ ring: c[0], id: idv })); });
    if (!polys.length) throw new Error('ملف GeoJSON ما فيه مضلعات (Polygon).');
    const f0 = polys[0].ring[0]; if (Math.abs(f0[0]) > 180 || Math.abs(f0[1]) > 90) { const p = buildFromMetres(polys.map(x => x.ring), [], { name, src: 'GeoJSON' }); return p; }
    const O = polys[0].ring[0]; const toM = p => [(p[0] - O[0]) * mlon(O[1]), (p[1] - O[1]) * MLAT];
    const p = buildFromMetres(polys.map(x => x.ring.map(toM)), polys.filter(x => x.id != null).map(x => { const c = centroid(clean(x.ring.map(toM))); return { x: c[0], y: c[1], s: String(x.id).slice(0, 10) }; }), { name, src: 'GeoJSON' });
    p.crs = 'geo'; p.O = O; return p;
  }
  function fromText(txt, fname) {
    const name = (fname || 'مخططي').replace(/\.[^.]+$/, '');
    const t = txt.trimStart();
    if (t[0] === '{') return fromGeoJSON(JSON.parse(t), name);
    if (/^AC10/.test(t) || txt.indexOf('\u0000') >= 0) throw new Error('هذا ملف DWG أو DXF ثنائي. من أوتوكاد اختر «حفظ باسم» ثم DXF (نصي) وارفعه.');
    if (!/ENTITIES/.test(txt)) throw new Error('الملف مو DXF صحيح. اطلب من المكتب الهندسي تصدير المخطط بصيغة DXF.');
    const d = parseDXF(txt); const sc = r => r.map(p => [p[0] * d.k, p[1] * d.k]);
    let rings = d.rings.map(sc); const segs = d.segs.map(s => sc(s));
    const faces = facesFromSegs(segs, 0.02); rings = rings.concat(faces);
    return buildFromMetres(rings, d.texts.map(t => ({ x: t.x * d.k, y: t.y * d.k, s: t.s })), { name, src: 'DXF', entities: d.entities, closed: d.rings.length, lines: segs.length, faces: faces.length, texts: d.texts.length, units: d.units });
  }

  /* ---------- placing on the map ---------- */
  function toLL(pl, p) {
    if (pl.crs === 'll') return [p[0], p[1]];
    if (pl.crs === 'geo') return [pl.O[0] + p[0] / mlon(pl.O[1]), pl.O[1] + p[1] / MLAT];
    if (pl.crs === 'utm') return Sketch.utm2ll(p[0], p[1], pl.zone);
    const a = pl.anchor, t = pl.rot * Math.PI / 180, x = p[0] - pl.c0[0], y = p[1] - pl.c0[1];
    const rx = x * Math.cos(t) - y * Math.sin(t), ry = x * Math.sin(t) + y * Math.cos(t);
    return [a[0] + rx / mlon(a[1]), a[1] + ry / MLAT];
  }
  function project(pl) {
    if (pl.crs === 'local' && !pl.anchor) { const c = map().getCenter(); pl.anchor = [c.lng, c.lat]; }
    pl.plots.forEach(o => { o.ll = o.m.map(p => toLL(pl, p).map(v => +v.toFixed(7))); const c = centroid(o.m); o.c = toLL(pl, c); });
    pl.outerLL = pl.outer ? pl.outer.map(p => toLL(pl, p)) : null;
    const xs = pl.plots.flatMap(o => o.ll.map(p => p[0])), ys = pl.plots.flatMap(o => o.ll.map(p => p[1]));
    pl.bb = [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)], [Math.min(...xs), Math.max(...ys)]];
    pl.center = [(pl.bb[0][0] + pl.bb[2][0]) / 2, (pl.bb[0][1] + pl.bb[2][1]) / 2];
  }
  function fc(pl) { return { type: 'FeatureCollection', features: pl.plots.map((o, i) => ({ type: 'Feature', id: i + 1, properties: { id: o.id, area: Math.round(o.area), i }, geometry: { type: 'Polygon', coordinates: [o.ll.concat([o.ll[0]])] } })) }; }
  function ensureLayers() {
    const m = map(); if (m.getSource('pi')) return;
    m.addSource('pi', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    m.addSource('pi-out', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    m.addLayer({ id: 'pi-out', type: 'line', source: 'pi-out', paint: { 'line-color': '#D6C08F', 'line-width': 2, 'line-dasharray': [3, 2] } });
    m.addLayer({ id: 'pi-fill', type: 'fill-extrusion', source: 'pi', paint: { 'fill-extrusion-color': ['case', ['boolean', ['feature-state', 'sel'], false], '#EAD9AE', ['interpolate', ['linear'], ['get', 'area'], 300, '#0f7f79', 900, '#12A596', 2500, '#5FE3D2'] ], 'fill-extrusion-height': ['case', ['boolean', ['feature-state', 'sel'], false], 6, 1.6], 'fill-extrusion-opacity': 0.88 } });
    m.addLayer({ id: 'pi-line', type: 'line', source: 'pi', paint: { 'line-color': '#eafffb', 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.4, 18, 1.6], 'line-opacity': 0.85 } });
    m.addLayer({ id: 'pi-no', type: 'symbol', source: 'pi', minzoom: 15.6, layout: { 'text-field': ['get', 'id'], 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 15.6, 9, 19, 14] }, paint: { 'text-color': '#ffffff', 'text-halo-color': '#052a2c', 'text-halo-width': 1.4 } });
    m.on('click', 'pi-fill', e => { if (A.measuring || !P.active) return; const f = e.features[0]; f && pick(f.properties.i); });
    m.on('mouseenter', 'pi-fill', () => { m.getCanvas().style.cursor = 'pointer'; }); m.on('mouseleave', 'pi-fill', () => { m.getCanvas().style.cursor = ''; });
  }
  function draw(fly) {
    const pl = P.plan; if (!pl) return; ensureLayers(); project(pl); const m = map();
    if (m.getTerrain()) { P.terr = m.getTerrain(); m.setTerrain(null); } // imported plans are drawn flat and exact; terrain comes back on leaving
    m.getSource('pi').setData(fc(pl));
    m.getSource('pi-out').setData({ type: 'FeatureCollection', features: pl.outerLL ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pl.outerLL.concat([pl.outerLL[0]]) } }] : [] });
    show(true); if (fly) flyBounds(pl.bb, { pitch: 48, bearing: -14, duration: 2200 });
  }
  function terrBack() { if (P.terr) { try { map().setTerrain(P.terr); } catch (e) { /* source gone */ } P.terr = null; } }
  function show(on) { const m = map(); if (!on) terrBack(); ['pi-out', 'pi-fill', 'pi-line', 'pi-no'].forEach(l => m.getLayer(l) && m.setLayoutProperty(l, 'visibility', on ? 'visible' : 'none')); }
  function pick(i) {
    const m = map(); if (P.sel != null) m.setFeatureState({ source: 'pi', id: P.sel + 1 }, { sel: false });
    P.sel = i; if (i != null) { m.setFeatureState({ source: 'pi', id: i + 1 }, { sel: true }); if (IS_MOBILE() && A.sheet === 'peek') setSheet('half'); }
    render(); const b = $('#panelBody'); b && (b.scrollTop = 0);
  }

  /* ---------- storage ---------- */
  function save() { const pl = P.plan; if (!pl) return; try { const s = JSON.stringify({ name: pl.name, src: pl.src, crs: pl.crs, zone: pl.zone, rot: pl.rot, anchor: pl.anchor, c0: pl.c0, O: pl.O, outer: pl.outer, named: pl.named, ppm: pl.ppm, info: pl.info, plots: pl.plots.map(o => ({ id: o.id, m: o.m, area: r2(o.area), per: r2(o.per), edges: o.edges.map(r2) })) }); if (s.length < 2.5e6) localStorage.setItem('atlas.myplan', s); } catch (e) { /* storage full: keep in memory only */ } }
  function restore() { try { const s = localStorage.getItem('atlas.myplan'); if (s) P.plan = JSON.parse(s); } catch (e) { P.plan = null; } return P.plan; }

  /* ---------- UI ---------- */
  async function loadFile(f) {
    if (!f) return; if (f.size > 40e6) { P.err = 'الملف أكبر من 40 ميجا. صدّر طبقة القطع فقط وارفعها.'; return render(); }
    P.busy = true; P.err = ''; render();
    try { const txt = await f.text(); await new Promise(r => setTimeout(r, 30)); P.plan = fromText(txt, f.name); P.plan.zone = P.zoneNext || +(localStorage.getItem('atlas.zone') || 0) || Math.floor((map().getCenter().lng + 180) / 6) + 1; P.zoneNext = 0; P.sel = null; save(); track('plan_import', { n: P.plan.plots.length }); P.busy = false; render(); draw(true); toast(`قرأنا ${P.plan.plots.length} قطعة ✓`); }
    catch (e) { P.busy = false; P.err = e.message || 'تعذرت قراءة الملف'; render(); }
  }
  async function loadSample() { P.busy = true; P.err = ''; render(); try { const r = await fetch('data/sample-plan.dxf'); const b = await r.blob(); P.zoneNext = 38; await loadFile(new File([b], 'مخطط نموذجي.dxf')); } catch (e) { P.busy = false; P.err = 'تعذر تحميل الملف النموذجي'; render(); } }
  function dl(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  function csv() { const pl = P.plan; dl((pl.name || 'plan') + '.csv', '\ufeff' + ['رقم القطعة,المساحة م²,المحيط م,عدد الأضلاع,أطوال الأضلاع م,خط العرض,خط الطول' + (pl.ppm ? ',القيمة ر.س' : '')].concat(pl.plots.map(o => [o.id, o.area.toFixed(2), o.per.toFixed(2), o.edges.length, '"' + o.edges.map(e => e.toFixed(2)).join(' / ') + '"', o.c[1].toFixed(7), o.c[0].toFixed(7)].concat(pl.ppm ? [Math.round(o.area * pl.ppm)] : []).join(','))).join('\n'), 'text/csv'); }
  function stats(pl) { const a = pl.plots.map(o => o.area).sort((x, y) => x - y), tot = a.reduce((t, v) => t + v, 0); return { n: a.length, tot, avg: tot / a.length, min: a[0], max: a[a.length - 1], med: a[a.length >> 1] }; }
  function bins(pl) {
    const B = [[0, 400, 'أقل من 400'], [400, 600, '400 – 600'], [600, 900, '600 – 900'], [900, 1500, '900 – 1,500'], [1500, 1e9, 'أكثر من 1,500']].map(b => ({ t: b[2], n: pl.plots.filter(o => Math.round(o.area) >= b[0] && Math.round(o.area) < b[1]).length })).filter(b => b.n);
    const mx = Math.max(...B.map(b => b.n));
    return B.map(b => `<div class="pi-bin"><span>${N(b.t)} م²</span><i><b style="width:${b.n / mx * 100}%"></b></i><em>${N(b.n)}</em></div>`).join('');
  }
  function emptyHTML() {
    return `<button class="btn o s" id="piBack">→ رجوع للوحة المالك</button>
    <div class="h" style="margin-top:12px">ارفع مخططك الحقيقي</div>
    <p class="sub">ارفع ملف المخطط من مكتبك الهندسي، ونحوّله في ثواني إلى مخطط ثلاثي الأبعاد على موقعه الحقيقي، بكل قطعة ورقمها ومساحتها.</p>
    <label class="drop" id="piDrop"><input type="file" id="piFile" accept=".dxf,.geojson,.json" hidden><b>${P.busy ? 'نقرأ الملف…' : 'اسحب الملف هنا أو اضغط للاختيار'}</b><span>DXF من أوتوكاد أو GeoJSON</span></label>
    ${P.err ? `<div class="brain" style="margin-top:10px;border-color:rgba(229,140,122,.5)"><div class="sub" style="color:#f0b3a6">${esc(P.err)}</div></div>` : ''}
    <div class="sec"><button class="btn p w" id="piSample">جرّب بملف نموذجي (216 قطعة)</button></div>
    <div class="sec brain"><h4>✦ وش نقرأ من الملف</h4><ul>
      <li>حدود القطع المرسومة Polyline مغلقة، أو خطوط متصلة نكوّن منها القطع تلقائياً.</li>
      <li>أرقام القطع المكتوبة داخل كل قطعة.</li>
      <li>إحداثيات UTM المعتمدة في المملكة (النطاقات 36 إلى 40)، فيطلع المخطط في مكانه الصحيح.</li>
      <li>لو المخطط مرسوم بإحداثيات محلية، تحطه أنت في موقعه وتدوّره.</li>
    </ul></div>
    <p class="note">الملف يُقرأ داخل جهازك فقط ولا يُرفع لأي خادم. ملفات DWG: احفظها من أوتوكاد بصيغة DXF أولاً.</p>`;
  }
  function selHTML(pl) {
    const o = pl.plots[P.sel]; if (!o) return '';
    return `<div class="sec brain" style="border-color:rgba(214,192,143,.55)"><div class="dhead"><h4 style="margin:0">قطعة ${N(esc(o.id))}${o.auto ? ' <small style="opacity:.6">(ترقيم تلقائي)</small>' : ''}</h4><button class="btn o s" id="piUnsel">إغلاق</button></div>
      <div class="kpis" style="margin-top:10px"><div class="kpi t"><b>${N(fmt(o.area))}</b><span>م² المساحة</span></div><div class="kpi"><b>${N(fmt(o.per))}</b><span>م المحيط</span></div>${pl.ppm ? `<div class="kpi g"><b>${N(money(o.area * pl.ppm))}</b><span>القيمة ر.س</span></div>` : `<div class="kpi"><b>${N(o.edges.length)}</b><span>أضلاع</span></div>`}</div>
      <div class="sub" style="margin-top:8px">أطوال الأضلاع: ${o.edges.map(e => N(e.toFixed(1))).join(' · ')} م<br>المركز: ${N(o.c[1].toFixed(6) + ', ' + o.c[0].toFixed(6))}</div>
      <div class="row" style="margin-top:10px"><button class="btn p s" id="piV3">معاينة واقعية 4K</button><button class="btn o s" id="piTime">الموقع عبر الزمن</button><a class="btn o s" target="_blank" rel="noopener" href="https://www.google.com/maps?q=${o.c[1].toFixed(6)},${o.c[0].toFixed(6)}">قوقل ماب</a></div></div>`;
  }
  function planHTML(pl) {
    const s = stats(pl), val = pl.ppm ? s.tot * pl.ppm : 0, sub = s.n * 5 * 12, i = pl.info || {};
    const crsTxt = { utm: 'إحداثيات UTM', ll: 'خطوط طول وعرض', geo: 'خطوط طول وعرض', local: 'إحداثيات محلية' }[pl.crs];
    return `<div class="row" style="justify-content:space-between"><button class="btn o s" id="piBack">→ لوحة المالك</button><button class="btn o s" id="piNew">ملف آخر</button></div>
    <div class="dhead" style="margin-top:10px"><div><input class="name-inp" id="piName" style="font-size:19px" value="${esc(pl.name)}" aria-label="اسم المخطط"><div class="sub">${pl.src} · ${crsTxt}${i.faces ? ` · ${N(i.faces)} قطعة كوّناها من الخطوط` : ''}</div></div></div>
    ${selHTML(pl)}
    <div class="kpis"><div class="kpi t"><b>${N(fmt(s.n))}</b><span>قطعة</span></div><div class="kpi"><b>${N(fmt(s.tot))}</b><span>م² مساحة القطع</span></div><div class="kpi"><b>${N(fmt(s.avg))}</b><span>م² متوسط القطعة</span></div>
     <div class="kpi"><b>${N(fmt(s.min))}</b><span>م² أصغر قطعة</span></div><div class="kpi"><b>${N(fmt(s.max))}</b><span>م² أكبر قطعة</span></div><div class="kpi"><b>${N(pl.named ? Math.round(pl.named / s.n * 100) + '%' : '0%')}</b><span>قطع برقمها الأصلي</span></div></div>
    ${pl.crs === 'utm' ? `<div class="sec"><div class="sec-t">نطاق UTM (لو المخطط طلع في مكان غلط غيّر النطاق)</div><div class="chips">${[36, 37, 38, 39, 40].map(z => `<button class="chip ${z === pl.zone ? 'on' : ''}" data-pz="${z}">${N(z + 'N')} ${({ 36: 'تبوك', 37: 'جدة · مكة · المدينة', 38: 'الرياض · القصيم', 39: 'الشرقية', 40: 'أقصى الشرق' })[z]}</button>`).join('')}</div></div>` : ''}
    ${pl.crs === 'local' ? `<div class="sec brain"><h4>المخطط بإحداثيات محلية</h4><div class="sub">حرّك الخريطة لموقع الأرض ثم اضغط «ضعه هنا»، ودوّره حتى يطابق الصورة الجوية.</div>
      <div class="row" style="margin-top:8px"><button class="btn p s" id="piHere">ضعه هنا</button><label class="fld" style="margin:0;flex:1">الدوران <bdi class="num" id="piRotV">${pl.rot}°</bdi><input type="range" id="piRot" min="-180" max="180" step="0.5" value="${pl.rot}"></label></div></div>` : ''}
    <div class="sec"><div class="sec-t">توزيع المساحات</div>${bins(pl)}</div>
    <div class="sec"><div class="sec-t">قيمة المخزون</div><div class="row"><input class="inp" id="piPpm" inputmode="numeric" placeholder="متوسط سعر المتر ر.س" value="${pl.ppm || ''}"><div class="mini"><span>قيمة القطع</span><b id="piVal">${val ? N(money(val)) + ' ر.س' : '—'}</b></div></div></div>
    <div class="sec brain" style="border-color:var(--line2);background:rgba(18,165,150,.06)"><h4 style="color:var(--aqua)">تكلفة تشغيله على أطلس كُن</h4>
      <div class="sub">${N(fmt(s.n))} قطعة × ${N(5)} ر.س × 12 شهر = <b style="color:var(--txt)">${N(fmt(sub))} ر.س سنوياً</b><span id="piPct">${val ? `<br>أي ${N((sub / val * 100).toFixed(3) + '%')} من قيمة المخزون.` : ''}</span></div>
      <div class="sub" style="margin-top:6px">أو بالنتيجة: بدون اشتراك، وتدفع فقط عن كل طلب معاينة مؤهل يوصلك <small style="opacity:.7">(تسعير مقترح)</small>.</div>
      <button class="btn p w" id="piAsk" style="margin-top:10px">اطلب تفعيل مخططك</button></div>
    <div class="sec row"><button class="btn o s" id="piFit">أظهر المخطط كاملاً</button><button class="btn o s" id="piFilm">فيديو للمخطط</button><button class="btn o s" id="piCsv">جدول القطع CSV</button><button class="btn o s" id="piGeo">GeoJSON</button></div>
    <div class="sec"><div class="sec-t">القطع (${N(fmt(s.n))})</div><div class="list">${pl.plots.slice(0, 80).map((o, k) => `<button class="item" data-pi="${k}"><span class="no">${esc(o.id)}</span><span><b style="font-weight:500">${N(fmt(o.area))} م²</b><div class="meta">${N(o.edges.length)} أضلاع · محيط ${N(fmt(o.per))} م</div></span>${pl.ppm ? `<span class="badge available">${N(money(o.area * pl.ppm))}</span>` : ''}</button>`).join('')}</div>${s.n > 80 ? `<p class="note">نعرض أول 80 قطعة. الجدول الكامل في ملف CSV، وكل القطع قابلة للضغط على الخريطة.</p>` : ''}</div>
    <p class="note">قراءة آلية من ملف المكتب الهندسي. راجع المساحات مع الصك والمخطط المعتمد قبل العرض على العملاء.</p>`;
  }
  function render() {
    const b = $('#panelBody'); if (!b || !P.active) return; const pl = P.plan;
    b.innerHTML = pl ? planHTML(pl) : emptyHTML(); bind();
  }
  function bind() {
    const on = (id, fn, ev) => { const e = document.getElementById(id); e && e.addEventListener(ev || 'click', fn); }; const pl = P.plan;
    on('piBack', close); on('piSample', loadSample);
    on('piFile', e => loadFile(e.target.files[0]), 'change');
    const d = $('#piDrop'); if (d) { ['dragenter', 'dragover'].forEach(ev => d.addEventListener(ev, e => { e.preventDefault(); d.classList.add('over'); })); ['dragleave', 'drop'].forEach(ev => d.addEventListener(ev, e => { e.preventDefault(); d.classList.remove('over'); })); d.addEventListener('drop', e => loadFile(e.dataTransfer.files[0])); }
    if (!pl) return;
    on('piNew', () => { if (P.sel != null) map().setFeatureState({ source: 'pi', id: P.sel + 1 }, { sel: false }); P.plan = null; P.sel = null; localStorage.removeItem('atlas.myplan'); show(false); render(); });
    on('piName', e => { pl.name = e.target.value.trim() || 'مخططي'; save(); }, 'change');
    on('piUnsel', () => pick(null));
    on('piV3', () => View3D.plan(pl.plots[P.sel], pl));
    on('piTime', () => { const o = pl.plots[P.sel]; Eye.time(o.c[0], o.c[1], `قطعة ${o.id} · ${pl.name}`); });
    $$('[data-pz]').forEach(x => x.onclick = () => { pl.zone = +x.dataset.pz; localStorage.setItem('atlas.zone', pl.zone); save(); render(); draw(true); });
    on('piHere', () => { const c = map().getCenter(); pl.anchor = [c.lng, c.lat]; save(); draw(true); });
    on('piRot', e => { pl.rot = +e.target.value; $('#piRotV').textContent = pl.rot + '°'; draw(false); }, 'input'); on('piRot', save, 'change');
    on('piPpm', e => { pl.ppm = +String(e.target.value).replace(/[^\d.]/g, '') || 0; const s = stats(pl), v = s.tot * pl.ppm; $('#piVal').innerHTML = v ? N(money(v)) + ' ر.س' : '—'; $('#piPct').innerHTML = v ? `<br>أي ${N((s.n * 60 / v * 100).toFixed(3) + '%')} من قيمة المخزون.` : ''; }, 'input'); on('piPpm', () => { save(); render(); }, 'change');
    on('piFit', () => flyBounds(pl.bb, { pitch: 48, bearing: -14, duration: 1600 }));
    on('piFilm', () => { const s = stats(pl), span = Math.max((pl.bb[1][0] - pl.bb[0][0]) * mlon(pl.center[1]), (pl.bb[2][1] - pl.bb[0][1]) * MLAT); Eye.film({ center: pl.center, zoom: Math.max(13.6, Math.min(17.4, 25 - Math.log2(span * 1.25))), title: pl.name, sub: 'مخطط ثلاثي الأبعاد · أطلس كُن', kicker: `${fmt(s.n)} قطعة`, stats: [`${fmt(s.tot)} م²`, `متوسط ${fmt(s.avg)} م²`], link: location.origin + location.pathname, file: 'plan' }); });
    on('piCsv', csv); on('piGeo', () => dl((pl.name || 'plan') + '.geojson', JSON.stringify(fc(pl)), 'application/geo+json'));
    on('piAsk', ask);
    $$('[data-pi]').forEach(x => x.onclick = () => { const o = pl.plots[+x.dataset.pi]; pick(+x.dataset.pi); map().flyTo({ center: o.c, zoom: Math.max(map().getZoom(), 17.4), padding: padding(), duration: 1200, essential: true }); });
  }
  function ask() {
    const pl = P.plan, s = stats(pl);
    openModal(`<div class="h">تفعيل «${esc(pl.name)}»</div><p class="sub">${N(fmt(s.n))} قطعة · ${N(fmt(s.n * 60))} ر.س سنوياً. نراجع الملف معك، نضيف الأسعار والحالات والخدمات، ونسلّمك رابط المخطط للمسوقين.</p>
      <label class="fld">الاسم</label><input class="inp" id="paName" autocomplete="name"><label class="fld">الجوال</label><input class="inp" id="paPhone" dir="ltr" inputmode="tel" autocomplete="tel" placeholder="05xxxxxxxx">
      <div class="row" style="margin-top:16px"><button class="btn p" id="paSend">إرسال الطلب</button><button class="btn o" data-close>إلغاء</button></div>
      <p class="note">نسخة تجريبية: يُحفظ الطلب في جهازك ويظهر في «لوحة المالك».</p>`);
    $('#paSend').onclick = () => { const ph = $('#paPhone').value.trim(); if (!/^0?5\d{8}$/.test(ph.replace(/\s/g, ''))) { toast('اكتب رقم جوال سعودي صحيح'); return; } const leads = store('leads') || []; leads.unshift({ t: Date.now(), name: $('#paName').value.trim() || 'بدون اسم', phone: ph, goal: `تفعيل مخطط (${s.n} قطعة)`, plot: null }); store('leads', leads); closeModal(); toast('وصل طلبك ✓'); track('plan_activate'); };
  }
  function open() { P.active = true; if (A.tab !== 'owner') setTab('owner'); else render(); if (!P.plan) restore(); render(); if (P.plan) draw(true); if (IS_MOBILE()) setSheet('half'); }
  function close() { P.active = false; if (P.sel != null && map().getSource('pi')) map().setFeatureState({ source: 'pi', id: P.sel + 1 }, { sel: false }); P.sel = null; if (map().getSource('pi')) show(false); if (A.tab === 'owner') { window.render(); home(); } }
  function home() { const c = A.plots.flatMap(p => p.corners); if (Math.abs(map().getCenter().lng - c[0][0]) > 0.05 || Math.abs(map().getCenter().lat - c[0][1]) > 0.05) flyBounds(c, { pitch: 50, bearing: -12, duration: 2200 }); }
  function leave() { if (P.active) { P.active = false; P.sel = null; if (map().getSource('pi')) show(false); if (A.tab !== 'mine') home(); } }

  return { P, open, close, leave, render, fromText, get active() { return P.active; } };
})();

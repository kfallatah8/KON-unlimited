/* KON Atlas · «أرضي» — upload a كروكي (sketch / plan image or PDF), pin it to real GPS, draw the plot,
   get setbacks, buildable volume, report and share link. Runs fully in the browser (no upload to any server). */
'use strict';
window.Sketch = (() => {
  const MLAT = 111320;
  const S = {
    step: 1, img: null, T: null, O: null, opacity: 0.72, pairs: [], pending: null, mode: null,
    bound: [], edges: [], usage: 'سكني', ppm: 0, name: '', res: null, handles: [], pairMarks: [], edgeLbls: [], widthM: 60, hiRes: true, fitKind: '',
  };
  const P = () => window.A;
  const map = () => window.A.map;

  /* ---------- coordinate helpers ---------- */
  const mlon = lat => MLAT * Math.cos(lat * Math.PI / 180);
  const toM = ([lo, la], O) => [(lo - O[0]) * mlon(O[1]), (la - O[1]) * MLAT];
  const toLL = ([x, y], O) => [O[0] + x / mlon(O[1]), O[1] + y / MLAT];
  const apply = (T, [u, v]) => [T[0] * u + T[1] * v + T[2], T[3] * u + T[4] * v + T[5]];
  const r7 = v => +v.toFixed(7);
  function normDigits(s) { return String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٫]/g, '.').replace(/[،]/g, ','); }

  // UTM (WGS84) → lat/lon, northern hemisphere (Saudi Arabia zones 36–40)
  function utm2ll(E, Nn, zone) {
    const a = 6378137, f = 1 / 298.257223563, k0 = 0.9996, e2 = f * (2 - f), ep2 = e2 / (1 - e2);
    const x = E - 500000, y = Nn, lon0 = ((zone - 1) * 6 - 180 + 3) * Math.PI / 180;
    const M = y / k0, mu = M / (a * (1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 ** 3 / 256));
    const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
    const p1 = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 * e1 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu) + (151 * e1 ** 3 / 96) * Math.sin(6 * mu) + (1097 * e1 ** 4 / 512) * Math.sin(8 * mu);
    const C1 = ep2 * Math.cos(p1) ** 2, T1 = Math.tan(p1) ** 2, N1 = a / Math.sqrt(1 - e2 * Math.sin(p1) ** 2), R1 = a * (1 - e2) / (1 - e2 * Math.sin(p1) ** 2) ** 1.5, D = x / (N1 * k0);
    const lat = p1 - (N1 * Math.tan(p1) / R1) * (D * D / 2 - (5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * ep2) * D ** 4 / 24 + (61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * ep2 - 3 * C1 * C1) * D ** 6 / 720);
    const lon = lon0 + (D - (1 + 2 * T1 + C1) * D ** 3 / 6 + (5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * ep2 + 24 * T1 * T1) * D ** 5 / 120) / Math.cos(p1);
    return [lon * 180 / Math.PI, lat * 180 / Math.PI];
  }
  function ll2utm(lon, lat) {
    const zone = Math.floor((lon + 180) / 6) + 1, a = 6378137, f = 1 / 298.257223563, k0 = 0.9996, e2 = f * (2 - f), ep2 = e2 / (1 - e2);
    const φ = lat * Math.PI / 180, λ = lon * Math.PI / 180, λ0 = ((zone - 1) * 6 - 180 + 3) * Math.PI / 180;
    const Nn = a / Math.sqrt(1 - e2 * Math.sin(φ) ** 2), T = Math.tan(φ) ** 2, C = ep2 * Math.cos(φ) ** 2, Aa = Math.cos(φ) * (λ - λ0);
    const M = a * ((1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 ** 3 / 256) * φ - (3 * e2 / 8 + 3 * e2 * e2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * φ) + (15 * e2 * e2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * φ) - (35 * e2 ** 3 / 3072) * Math.sin(6 * φ));
    const E = k0 * Nn * (Aa + (1 - T + C) * Aa ** 3 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * ep2) * Aa ** 5 / 120) + 500000;
    const No = k0 * (M + Nn * Math.tan(φ) * (Aa * Aa / 2 + (5 - T + 9 * C + 4 * C * C) * Aa ** 4 / 24 + (61 - 58 * T + T * T + 600 * C - 330 * ep2) * Aa ** 6 / 720));
    return { zone, E: Math.round(E * 100) / 100, N: Math.round(No * 100) / 100 };
  }
  const zoneFor = lon => Math.floor((lon + 180) / 6) + 1;

  // parse one location string: Google Maps link, decimal, DMS or UTM
  function parseLoc(raw) {
    const s = normDigits(raw).trim(); let m;
    if ((m = s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/))) return [+m[2], +m[1]];
    if ((m = s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/))) return [+m[2], +m[1]];
    if ((m = s.match(/[?&](?:q|query|ll|destination|center)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i))) return [+m[2], +m[1]];
    const dms = [...s.matchAll(/(\d{1,3})\s*[°º]\s*(\d{1,2})\s*['′’]\s*(\d{1,2}(?:\.\d+)?)?\s*["″”]?\s*([NSEWشجقغ])?/gi)];
    if (dms.length >= 2) { const v = dms.slice(0, 2).map(d => +d[1] + +d[2] / 60 + (+(d[3] || 0)) / 3600); const lonFirst = /[Eق]/i.test(dms[0][4] || ''); return lonFirst ? [v[0], v[1]] : [v[1], v[0]]; }
    const nums = (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    if (nums.length >= 2 && Math.abs(nums[0]) <= 90 && Math.abs(nums[1]) <= 180 && /\./.test(s)) { const [a, b] = nums; return a >= 15 && a <= 33 && b >= 33 ? [b, a] : (b >= 15 && b <= 33 && a >= 33 ? [a, b] : [b, a]); }
    const big = nums.filter(n => n > 100000); const z = nums.find(n => n >= 36 && n <= 40 && Number.isInteger(n));
    if (big.length >= 2) { const E = big.find(n => n < 1000000) || big[0], No = big.find(n => n >= 1000000) || big[1]; return utm2ll(E, No, z || zoneFor(map().getCenter().lng)); }
    return null;
  }

  /* ---------- fitting (pixel → local meters) ---------- */
  function fitSimilarity(pairs) {
    const n = pairs.length; let mu = 0, mv = 0, mx = 0, my = 0;
    pairs.forEach(p => { mu += p.u; mv += -p.v; mx += p.x; my += p.y; }); mu /= n; mv /= n; mx /= n; my /= n;
    let sa = 0, sb = 0, ss = 0;
    pairs.forEach(p => { const pu = p.u - mu, pv = -p.v - mv, X = p.x - mx, Y = p.y - my; sa += pu * X + pv * Y; sb += pu * Y - pv * X; ss += pu * pu + pv * pv; });
    const a = sa / ss, b = sb / ss, c = mx - a * mu + b * mv, f = my - b * mu - a * mv;
    return [a, b, c, b, -a, f];
  }
  function solve3(M, r) { // Cramer's rule
    const d = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const D = d(M); if (Math.abs(D) < 1e-9) return null;
    return [0, 1, 2].map(k => d(M.map((row, i) => row.map((v, j) => j === k ? r[i] : v))) / D);
  }
  function fitAffine(pairs) {
    const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], rx = [0, 0, 0], ry = [0, 0, 0];
    pairs.forEach(p => { const z = [p.u, p.v, 1]; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) M[i][j] += z[i] * z[j]; rx[i] += z[i] * p.x; ry[i] += z[i] * p.y; } });
    const a = solve3(M, rx), b = solve3(M, ry); if (!a || !b) return null; return [...a, ...b];
  }
  function refit() {
    if (S.pairs.length < 2) return;
    S.pairs.forEach(p => { [p.x, p.y] = toM(p.ll, S.O); });
    let T = S.pairs.length >= 3 && S.affine ? fitAffine(S.pairs) : null; S.fitKind = T ? 'affine' : 'similar';
    if (!T) T = fitSimilarity(S.pairs);
    S.T = T;
    const err = Math.sqrt(S.pairs.reduce((s, p) => { const [x, y] = apply(T, [p.u, p.v]); return s + (x - p.x) ** 2 + (y - p.y) ** 2; }, 0) / S.pairs.length);
    S.err = S.pairs.length >= 3 ? err : null;
    S.scale = Math.hypot(T[0], T[3]);
    drawImage(); placeHandles();
  }

  /* ---------- image load (image or PDF page 1) ---------- */
  async function loadFile(file) {
    const box = document.getElementById('skDrop'); if (box) box.classList.add('busy');
    try {
      let canvas;
      if (/pdf/i.test(file.type) || /\.pdf$/i.test(file.name)) {
        toast('نقرأ ملف PDF…');
        const pdfjs = await import('./vendor/pdfjs/pdf.min.mjs');
        pdfjs.GlobalWorkerOptions.workerSrc = new URL('vendor/pdfjs/pdf.worker.min.mjs', location.href).href;
        const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
        const page = await doc.getPage(1); const vp0 = page.getViewport({ scale: 1 }); const sc = Math.min(4, 2400 / Math.max(vp0.width, vp0.height));
        const vp = page.getViewport({ scale: sc }); canvas = document.createElement('canvas'); canvas.width = vp.width; canvas.height = vp.height;
        const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
      } else {
        if (/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)) { toast('صيغة HEIC غير مدعومة في كل المتصفحات. صوّرها لقطة شاشة أو صدّرها JPG'); }
        const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
        const sc = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
        canvas = document.createElement('canvas'); canvas.width = Math.round(bmp.width * sc); canvas.height = Math.round(bmp.height * sc);
        canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
      }
      const url = canvas.toDataURL('image/jpeg', 0.9);
      S.img = { url, w: canvas.width, h: canvas.height, name: file.name.replace(/\.[^.]+$/, '') };
      S.name = S.name || S.img.name;
      S.pairs = []; clearPairMarks(); S.T = null; S.err = null;
      track('sketch_upload', { pdf: /pdf/i.test(file.type) });
      S.step = 2; render();
    } catch (e) { console.error(e); toast('تعذّر قراءة الملف. جرّب صورة JPG أو PNG أو PDF'); }
    finally { box && box.classList.remove('busy'); }
  }

  /* ---------- overlay on the map ---------- */
  function initialPlace() {
    const c = map().getCenter(); S.O = [c.lng, c.lat];
    const bw = map().getBearing() * Math.PI / 180; // keep the sketch upright on screen
    const s = S.widthM / S.img.w, co = Math.cos(-bw), si = Math.sin(-bw);
    // pixel (u,v) → centred, v down → y up, then rotate by -bearing
    const a = s * co, b = s * si, d = s * si, e = -s * co;
    const cx = S.img.w / 2, cy = S.img.h / 2;
    S.T = [a, b, -(a * cx + b * cy), d, e, -(d * cx + e * cy)];
    S.scale = s; drawImage(); placeHandles();
  }
  function cornersLL() { const { w, h } = S.img; return [[0, 0], [w, 0], [w, h], [0, h]].map(p => toLL(apply(S.T, p), S.O)); }
  function drawImage() {
    const m = map(); if (!S.img || !S.T) return; const coordinates = cornersLL();
    const src = m.getSource('sk-img');
    if (!src) {
      m.addSource('sk-img', { type: 'image', url: S.img.url, coordinates });
      m.addLayer({ id: 'sk-img', type: 'raster', source: 'sk-img', paint: { 'raster-opacity': S.opacity, 'raster-fade-duration': 0 } }, m.getLayer('sk-plot') ? 'sk-plot' : undefined);
    } else if (src._skUrl !== S.img.url) { src.updateImage({ url: S.img.url, coordinates }); } else src.setCoordinates(coordinates);
    m.getSource('sk-img')._skUrl = S.img.url;
    m.setPaintProperty('sk-img', 'raster-opacity', S.opacity);
    m.setLayoutProperty('sk-img', 'visibility', 'visible');
  }
  function mk(cls, html, drag) { const el = document.createElement('div'); el.className = 'sk-h ' + cls; el.innerHTML = html; return new maplibregl.Marker({ element: el, draggable: drag !== false }); }
  function clearHandles() { S.handles.forEach(h => h.remove()); S.handles = []; }
  function placeHandles() {
    clearHandles(); if (!S.img || !S.T || S.step !== 3) return;
    const { w, h } = S.img; const c = toLL(apply(S.T, [w / 2, h / 2]), S.O), tr = toLL(apply(S.T, [w, 0]), S.O);
    const mv = mk('mv', '<svg viewBox="0 0 24 24"><path d="M12 2l3 3h-2v6h6V9l3 3-3 3v-2h-6v6h2l-3 3-3-3h2v-6H5v2l-3-3 3-3v2h6V5H9z"/></svg>').setLngLat(c).addTo(map());
    const rs = mk('rs', '<svg viewBox="0 0 24 24"><path d="M17.6 6.4A8 8 0 1 0 20 12h-2a6 6 0 1 1-1.8-4.2L13 11h7V4z"/></svg>').setLngLat(tr).addTo(map());
    let T0, c0, v0;
    mv.on('dragstart', () => { T0 = S.T.slice(); c0 = toM(mv.getLngLat().toArray(), S.O); });
    mv.on('drag', () => { const p = toM(mv.getLngLat().toArray(), S.O); S.T = T0.slice(); S.T[2] += p[0] - c0[0]; S.T[5] += p[1] - c0[1]; drawImage(); const t = toLL(apply(S.T, [w, 0]), S.O); rs.setLngLat(t); });
    mv.on('dragend', () => { S.pairs = []; clearPairMarks(); render(); });
    rs.on('dragstart', () => { T0 = S.T.slice(); const cc = apply(T0, [w / 2, h / 2]); c0 = cc; const t = apply(T0, [w, 0]); v0 = [t[0] - cc[0], t[1] - cc[1]]; });
    rs.on('drag', () => {
      const p = toM(rs.getLngLat().toArray(), S.O); const v1 = [p[0] - c0[0], p[1] - c0[1]];
      const k = Math.hypot(...v1) / Math.max(1e-6, Math.hypot(...v0)), th = Math.atan2(v1[1], v1[0]) - Math.atan2(v0[1], v0[0]);
      const co = Math.cos(th) * k, si = Math.sin(th) * k; const L = [T0[0], T0[1], T0[3], T0[4]];
      const n = [co * L[0] - si * L[2], co * L[1] - si * L[3], si * L[0] + co * L[2], si * L[1] + co * L[3]];
      const cu = w / 2, cv = h / 2; S.T = [n[0], n[1], c0[0] - (n[0] * cu + n[1] * cv), n[2], n[3], c0[1] - (n[2] * cu + n[3] * cv)];
      S.scale = Math.hypot(S.T[0], S.T[3]); drawImage();
      const o = document.getElementById('skScale'); if (o) o.textContent = fmt(S.scale * S.img.w);
    });
    rs.on('dragend', () => { S.pairs = []; clearPairMarks(); render(); });
    S.handles.push(mv, rs);
  }
  function clearPairMarks() { S.pairMarks.forEach(m => m.remove()); S.pairMarks = []; }
  function drawPairMarks() {
    clearPairMarks();
    S.pairs.forEach((p, i) => {
      const m = mk('pt', `<b>${i + 1}</b>`).setLngLat(p.ll).addTo(map());
      m.on('dragend', () => { p.ll = m.getLngLat().toArray(); refit(); render(); });
      S.pairMarks.push(m);
    });
  }

  /* ---------- boundary + analysis ---------- */
  function setBoundData() {
    const m = map(); if (!m.getSource('sk')) return;
    const f = [];
    if (S.bound.length) {
      const ring = S.bound.length >= 3 ? [...S.bound, S.bound[0]] : S.bound;
      if (S.bound.length >= 3) f.push({ type: 'Feature', properties: { k: 'land' }, geometry: { type: 'Polygon', coordinates: [ring] } });
      S.bound.forEach((p, i) => { const q = S.bound[(i + 1) % S.bound.length]; if (i < S.bound.length - 1 || S.bound.length >= 3) f.push({ type: 'Feature', properties: { k: 'edge', i, st: S.edges[i] && S.edges[i].street ? 1 : 0 }, geometry: { type: 'LineString', coordinates: [p, q] } }); });
      if (S.mode === 'bound') S.bound.forEach(p => f.push({ type: 'Feature', properties: { k: 'pt' }, geometry: { type: 'Point', coordinates: p } }));
    }
    if (S.res) {
      S.res.env.forEach(e => f.push({ type: 'Feature', properties: { k: 'env', h: e.h, b: e.b }, geometry: { type: 'Polygon', coordinates: [[...e.ring, e.ring[0]]] } }));
      f.push({ type: 'Feature', properties: { k: 'inset' }, geometry: { type: 'Polygon', coordinates: [[...S.res.insetLL, S.res.insetLL[0]]] } });
    }
    m.getSource('sk').setData({ type: 'FeatureCollection', features: f });
    edgeLabels();
  }
  function edgeLabels() {
    S.edgeLbls.forEach(x => x.remove()); S.edgeLbls = [];
    if (S.bound.length < 2 || S.mode === 'pair') return; const O = S.bound[0];
    const n = S.bound.length >= 3 ? S.bound.length : 1;
    for (let i = 0; i < n; i++) {
      const p = S.bound[i], q = S.bound[(i + 1) % S.bound.length]; const a = toM(p, O), b = toM(q, O); const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const el = document.createElement('div'); const e = S.edges[i];
      el.className = 'sk-len' + (e && e.street ? ' st' : ''); el.innerHTML = `${L.toFixed(2)}م${e && e.street ? ` · شارع ${e.w}م` : ''}`;
      if (S.step === 4 && S.bound.length >= 3) { el.style.pointerEvents = 'auto'; el.style.cursor = 'pointer'; el.title = 'اضغط لتحديد هل هذا الضلع على شارع'; el.onclick = ev => { ev.stopPropagation(); toggleStreet(i); }; }
      S.edgeLbls.push(new maplibregl.Marker({ element: el }).setLngLat([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]).addTo(map()));
    }
  }
  function toggleStreet(i) { const e = S.edges[i]; e.street = !e.street; if (e.street && !e.w) e.w = 15; analyse(); render(); }
  const DIRS = ['شمالية', 'شمالية شرقية', 'شرقية', 'جنوبية شرقية', 'جنوبية', 'جنوبية غربية', 'غربية', 'شمالية غربية'];
  const SIDE = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
  function areaSigned(xy) { let s = 0; for (let i = 0; i < xy.length; i++) { const [x1, y1] = xy[i], [x2, y2] = xy[(i + 1) % xy.length]; s += x1 * y2 - x2 * y1; } return s / 2; }
  function lineX(p1, d1, p2, d2) { const den = d1[0] * d2[1] - d1[1] * d2[0]; if (Math.abs(den) < 1e-9) return null; const t = ((p2[0] - p1[0]) * d2[1] - (p2[1] - p1[1]) * d2[0]) / den; return [p1[0] + t * d1[0], p1[1] + t * d1[1]]; }
  function setbackFor(e, usage) { if (!e.street) return usage === 'تجاري' ? 0 : 1.5; return e.w >= 30 ? 6 : Math.max(3, e.w / 5); }
  function analyse() {
    if (S.bound.length < 3) { S.res = null; setBoundData(); return; }
    const O = S.bound.reduce((s, p) => [s[0] + p[0] / S.bound.length, s[1] + p[1] / S.bound.length], [0, 0]);
    let xy = S.bound.map(p => toM(p, O)); const sa = areaSigned(xy); const ccw = sa > 0; const area = Math.abs(sa);
    while (S.edges.length < S.bound.length) S.edges.push({ street: false, w: 15 }); S.edges.length = S.bound.length;
    const n = xy.length; const edges = [];
    for (let i = 0; i < n; i++) {
      const a = xy[i], b = xy[(i + 1) % n], d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...d);
      const out = ccw ? [d[1] / L, -d[0] / L] : [-d[1] / L, d[0] / L]; // outward normal
      const brg = (Math.atan2(out[0], out[1]) * 180 / Math.PI + 360) % 360; const k = Math.round(brg / 45) % 8;
      edges.push({ i, a, b, d, L, out, brg, dir: DIRS[k], side: SIDE[k], ...S.edges[i], sb: setbackFor(S.edges[i], S.usage) });
    }
    // inset polygon: offset each edge inward by its setback, intersect neighbours
    const off = edges.map(e => ({ p: [e.a[0] - e.out[0] * e.sb, e.a[1] - e.out[1] * e.sb], d: e.d }));
    let inset = off.map((o, i) => lineX(off[(i - 1 + n) % n].p, off[(i - 1 + n) % n].d, o.p, o.d) || o.p);
    let insetArea = Math.abs(areaSigned(inset)); if (!isFinite(insetArea) || insetArea > area) { inset = xy.map(p => [p[0] * 0.8, p[1] * 0.8]); insetArea = area * 0.64; }
    const cov = S.usage === 'سكني' ? 0.75 : S.usage === 'سكني تجاري' ? 0.6 : 0.6;
    const fp = Math.min(insetArea, area * cov);
    const k = Math.sqrt(fp / Math.max(1, insetArea)); const cx = inset.reduce((s, p) => s + p[0] / n, 0), cy = inset.reduce((s, p) => s + p[1] / n, 0);
    const scaled = (f) => inset.map(([x, y]) => toLL([cx + (x - cx) * f, cy + (y - cy) * f], O));
    let env, gfa, floorsTxt, floorsN;
    if (S.usage === 'سكني') { env = [{ ring: scaled(k), b: 0, h: 7 }, { ring: scaled(k * Math.sqrt(0.7)), b: 7, h: 10.5 }]; gfa = fp * 2.7; floorsTxt = 'أرضي + أول + ملحق علوي 70%'; floorsN = 2.7; }
    else if (S.usage === 'سكني تجاري') { env = [{ ring: scaled(k), b: 0, h: 14 }]; gfa = fp * 4; floorsTxt = 'أرضي تجاري + 3 أدوار (تقديري حسب الشارع والكود)'; floorsN = 4; }
    else { env = [{ ring: scaled(k), b: 0, h: 11 }]; gfa = fp * 3; floorsTxt = 'أرضي + دوران (تقديري حسب الكود)'; floorsN = 3; }
    const st = edges.filter(e => e.street); const best = st.slice().sort((a, b) => b.w - a.w)[0];
    const perim = edges.reduce((s, e) => s + e.L, 0);
    const c = S.bound.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
    const lm = nearby(c);
    S.res = {
      area, perim, edges, inset, insetLL: inset.map(p => toLL(p, O)), insetArea, fp, cov, gfa, floorsTxt, floorsN, env, center: c,
      facing: st.length ? st.map(e => e.dir).filter((v, i, a) => a.indexOf(v) === i).join(' و') : 'حدد الشارع', corner: st.length >= 2, streetMax: best ? best.w : 0,
      utm: S.bound.map(p => ll2utm(p[0], p[1])), lm,
      total: S.ppm ? S.ppm * area : 0, build: gfa * (S.usage === 'سكني' ? 2100 : 2300),
    };
    setBoundData();
  }
  const LM = [['مطار الملك عبدالعزيز (جدة)', 39.1567, 21.6796], ['محطة قطار الحرمين (جدة السليمانية)', 39.2203, 21.5276], ['كورنيش جدة', 39.1074, 21.5810], ['جامعة الملك عبدالعزيز', 39.2464, 21.4945], ['أبحر', 39.1173, 21.7350],
    ['المسجد الحرام', 39.8262, 21.4225], ['المسجد النبوي', 39.6112, 24.4672], ['مطار الملك خالد (الرياض)', 46.6988, 24.9578], ['مركز الملك عبدالله المالي (الرياض)', 46.6403, 24.7656], ['بوليفارد الرياض', 46.6006, 24.7640],
    ['مطار الملك فهد (الدمام)', 49.7979, 26.4712], ['كورنيش الخبر', 50.2083, 26.2925], ['مطار الأمير محمد بن عبدالعزيز (المدينة)', 39.7051, 24.5534], ['مطار الطائف', 40.5443, 21.4834]];
  function nearby([lo, la]) { return LM.map(([n, x, y]) => ({ n, km: Math.hypot((x - lo) * mlon(la), (y - la) * MLAT) / 1000 })).filter(l => l.km < 80).sort((a, b) => a.km - b.km).slice(0, 4).map(l => ({ n: l.n, km: +l.km.toFixed(1) })); }

  /* ---------- map events ---------- */
  function mapClick(e) {
    const ll = [r7(e.lngLat.lng), r7(e.lngLat.lat)];
    if (S.mode === 'pair' && S.pending) {
      S.pairs.push({ u: S.pending[0], v: S.pending[1], ll }); S.pending = null; S.mode = 'pairwait';
      refit(); drawPairMarks(); render(); track('sketch_pair', { n: S.pairs.length }); return;
    }
    if (S.mode === 'bound') {
      // snap to first point closes the ring
      if (S.bound.length >= 3) { const p0 = map().project(S.bound[0]), pc = map().project(ll); if (Math.hypot(p0.x - pc.x, p0.y - pc.y) < 16) { finishBound(); return; } }
      S.bound.push(ll); S.edges.push({ street: false, w: 15 }); setBoundData(); render();
    }
  }
  function finishBound() {
    if (S.bound.length < 3) { toast('نحتاج 3 أركان على الأقل'); return; }
    S.mode = null; map().doubleClickZoom.enable();
    // guess: the longest edge is on a street until the owner says otherwise
    if (!S.edges.some(e => e.street)) { let bi = 0, bl = 0; S.bound.forEach((p, i) => { const q = S.bound[(i + 1) % S.bound.length]; const L = Math.hypot((q[0] - p[0]) * mlon(p[1]), (q[1] - p[1]) * MLAT); if (L > bl) { bl = L; bi = i; } }); S.edges[bi].street = true; }
    analyse(); S.step = 4; render(); fitBound(); track('sketch_bound', { n: S.bound.length });
  }
  function fitBound(pitch) {
    if (!S.bound.length) return; const b = new maplibregl.LngLatBounds(); S.bound.forEach(p => b.extend(p));
    map().fitBounds(b, { padding: padding(), maxZoom: 20, pitch: pitch == null ? 0 : pitch, bearing: pitch ? -20 : 0, duration: 1100 });
  }

  /* ---------- share / load ---------- */
  function shareCode() {
    const o = { v: 1, n: S.name || '', u: S.usage, p: S.ppm || 0, b: S.bound.map(p => [r7(p[0]), r7(p[1])]), e: S.edges.map(e => e.street ? e.w : 0) };
    return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function link() { return location.origin + location.pathname + '#k=' + shareCode(); }
  function loadShared(code) {
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(code.replace(/-/g, '+').replace(/_/g, '/')))));
      S.bound = o.b; S.edges = o.e.map(w => ({ street: !!w, w: w || 15 })); S.usage = o.u || 'سكني'; S.ppm = o.p || 0; S.name = o.n || ''; S.img = null; S.step = 4; S.mode = null; S.shared = true;
      ensureLayers(); analyse(); return true;
    } catch (e) { console.error(e); toast('الرابط غير مكتمل'); return false; }
  }
  function saveLocal() {
    if (!S.res) return; const list = store('lands') || []; const code = shareCode(); const i = list.findIndex(l => l.code === code);
    const it = { code, name: S.name || 'أرضي', area: Math.round(S.res.area), at: Date.now() }; if (i >= 0) list[i] = it; else list.unshift(it); store('lands', list.slice(0, 20)); toast('حفظناها في «أراضيّ» على هذا الجهاز');
  }

  /* ---------- layers ---------- */
  function ensureLayers() {
    const m = map(); if (m.getSource('sk')) return;
    m.addSource('sk', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    m.addLayer({ id: 'sk-plot', type: 'fill-extrusion', source: 'sk', filter: ['==', ['get', 'k'], 'land'], paint: { 'fill-extrusion-color': '#D6C08F', 'fill-extrusion-height': 0.35, 'fill-extrusion-opacity': 0.42 } });
    m.addLayer({ id: 'sk-inset', type: 'line', source: 'sk', filter: ['==', ['get', 'k'], 'inset'], paint: { 'line-color': '#5FE3D2', 'line-width': 1.4, 'line-dasharray': [2, 2] } });
    m.addLayer({ id: 'sk-env', type: 'fill-extrusion', source: 'sk', filter: ['==', ['get', 'k'], 'env'], paint: { 'fill-extrusion-color': ['case', ['>', ['get', 'b'], 0], '#EAD9AE', '#F4F1EA'], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-base': ['get', 'b'], 'fill-extrusion-opacity': 0.78 } });
    m.addLayer({ id: 'sk-edge', type: 'line', source: 'sk', filter: ['==', ['get', 'k'], 'edge'], paint: { 'line-color': ['case', ['==', ['get', 'st'], 1], '#F2A65A', '#FFF3D6'], 'line-width': ['case', ['==', ['get', 'st'], 1], 4, 2.2] } });
    m.addLayer({ id: 'sk-pt', type: 'circle', source: 'sk', filter: ['==', ['get', 'k'], 'pt'], paint: { 'circle-radius': 6, 'circle-color': '#FFF3D6', 'circle-stroke-color': '#041215', 'circle-stroke-width': 2 } });
  }
  function enter() { A.sketchMode = true; ensureLayers(); setHiRes(S.hiRes); if (S.img && S.T) { drawImage(); if (S.step === 3) { placeHandles(); drawPairMarks(); } } setBoundData(); }
  function leave() {
    A.sketchMode = false; clearHandles(); clearPairMarks(); S.edgeLbls.forEach(x => x.remove()); S.edgeLbls = []; S.mode = null; S.pending = null;
    const m = map(); if (!m) return; m.doubleClickZoom.enable(); if (m.getLayer('sk-img')) m.setLayoutProperty('sk-img', 'visibility', 'none');
    if (m.getSource('sk')) m.getSource('sk').setData({ type: 'FeatureCollection', features: [] }); setHiRes(false);
  }
  function setHiRes(on) { const m = map(); if (m && m.getLayer('sat-hi')) m.setLayoutProperty('sat-hi', 'visibility', on && A.sat ? 'visible' : 'none'); }

  /* ---------- UI ---------- */
  const steps = ['الكروكي', 'الموقع', 'المطابقة', 'أرضك'];
  function stepper() { return `<ol class="stepper">${steps.map((t, i) => `<li class="${S.step === i + 1 ? 'on' : S.step > i + 1 ? 'done' : ''}"><button data-skstep="${i + 1}" ${i + 1 > maxStep() ? 'disabled' : ''}><i>${S.step > i + 1 ? '✓' : i + 1}</i>${t}</button></li>`).join('')}</ol>`; }
  function maxStep() { return S.shared ? 4 : !S.img ? (S.bound.length >= 3 ? 4 : 1) : !S.T ? 2 : S.bound.length >= 3 ? 4 : 3; }
  function render() {
    const b = $('#panelBody'); if (P().tab !== 'mine') return;
    let h = `<div class="eyebrow">أرضي · كروكي على الطبيعة</div><div class="h">ارفع كروكي أرضك وشوفها من فوق</div>${stepper()}`;
    if (S.step === 1) h += step1(); else if (S.step === 2) h += step2(); else if (S.step === 3) h += step3(); else h += step4();
    b.innerHTML = h; bind(b);
  }
  function step1() {
    const lands = store('lands') || [];
    return `<label class="drop" id="skDrop"><input type="file" id="skFile" accept="image/*,application/pdf" hidden>
        <span class="drop-ic"><svg viewBox="0 0 24 24"><path d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg></span>
        <b>اسحب الكروكي هنا أو اضغط للاختيار</b><span>صورة أو PDF: كروكي البلدية، صورة الصك، مخطط المكتب الهندسي، أو حتى رسمة باليد</span></label>
      <div class="trust"><svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/></svg>الملف يُعالج داخل جهازك فقط ولا يُرفع لأي خادم</div>
      <div class="or"><span>أو</span></div>
      <button class="btn o w" id="skNoImg">عندي إحداثيات الأركان من الصك (بدون كروكي)</button>
      ${lands.length ? `<div class="sec"><div class="sec-t">أراضيّ المحفوظة</div><div class="list">${lands.map(l => `<a class="item" href="#k=${l.code}"><span class="no">✦</span><span><b style="font-weight:500">${esc(l.name)}</b><div class="meta">${N(fmt(l.area))} م²</div></span><span class="pr"></span></a>`).join('')}</div></div>` : ''}
      <div class="how"><div class="sec-t">كيف تشتغل</div>
        <div class="how-i"><i>1</i><span><b>ارفع الكروكي</b> كما هو، حتى لو كان صورة من الجوال</span></div>
        <div class="how-i"><i>2</i><span><b>حدد الموقع</b> برابط قوقل ماب أو الإحداثيات أو اسم الحي</span></div>
        <div class="how-i"><i>3</i><span><b>طابق نقطتين</b> من الكروكي مع نفس النقطتين على صورة القمر الصناعي</span></div>
        <div class="how-i"><i>4</i><span><b>اضغط أركان أرضك</b> وتطلع لك المساحة والارتدادات وحجم البناء المسموح وتقرير جاهز</span></div></div>`;
  }
  function step2() {
    return `${S.img ? `<div class="sk-thumb"><img src="${S.img.url}" alt="الكروكي"><span>${esc(S.img.name)}</span><button class="chip" id="skReplace">تغيير</button></div>` : ''}
      <div class="sec"><div class="sec-t">وين أرضك؟</div>
      <div class="loc"><input class="inp" id="skLoc" placeholder="الصق رابط قوقل ماب أو 21.5433, 39.1728 أو اسم الحي" autocomplete="off"><button class="btn p s" id="skGo">اذهب</button></div>
      <div id="skHits" class="hits"></div>
      <div class="row" style="margin-top:8px"><button class="btn o s" id="skMe">موقعي الحالي</button><button class="btn o s" id="skHere">الخريطة الآن على أرضي</button></div>
      <p class="note">يفهم: روابط قوقل ماب الكاملة، الإحداثيات العشرية، الدرجات والدقائق، وإحداثيات UTM من الصك (مثل: 37 512345 2381234). الرابط المختصر من قوقل افتحه أولاً ثم انسخ الرابط الكامل.</p></div>`;
  }
  function step3() {
    const fit = S.pairs.length >= 2;
    const pick = S.mode === 'pair' && S.pending ? 'map' : S.mode === 'pair' ? 'img' : null;
    return `<p class="sub">حرّك الكروكي فوق صورة القمر الصناعي بالمقبض <b class="k-mv">✥</b> ودوّره وكبّره بالمقبض <b class="k-rs">↻</b>، أو خلّ أطلس يطابقه لك بالنقاط بدقة.</p>
      <div class="sec"><div class="sec-t"><span>شفافية الكروكي</span><output>${N(Math.round(S.opacity * 100))}%</output></div><div class="range"><input type="range" id="skOp" min="0.15" max="1" step="0.05" value="${S.opacity}"></div>
        <div class="sub" style="margin-top:4px">عرض الكروكي على الطبيعة ≈ <b id="skScale" class="num">${fmt(S.scale * S.img.w)}</b> م</div></div>
      <div class="sec match-box"><div class="sec-t"><span>مطابقة دقيقة بالنقاط</span>${S.pairs.length ? `<button class="chip" id="skClrPairs">مسح النقاط</button>` : ''}</div>
        <div class="pick ${pick === 'img' ? 'arm' : ''}" id="skPick"><img src="${S.img.url}" alt="الكروكي" id="skPickImg">${S.pairs.map((p, i) => `<i style="left:${p.u / S.img.w * 100}%;top:${p.v / S.img.h * 100}%">${i + 1}</i>`).join('')}${S.pending ? `<i class="pend" style="left:${S.pending[0] / S.img.w * 100}%;top:${S.pending[1] / S.img.h * 100}%">${S.pairs.length + 1}</i>` : ''}</div>
        <div class="pick-st ${pick ? 'live' : ''}">${pick === 'img' ? `اضغط على نقطة واضحة في الكروكي (ركن الأرض أو تقاطع شارع) <b>رقم ${S.pairs.length + 1}</b>` : pick === 'map' ? `الآن اضغط <b>نفس النقطة</b> على الخريطة` : fit ? `مطابق بـ ${N(S.pairs.length)} نقاط${S.err != null ? ` · دقة تقريبية ±${N(S.err.toFixed(2))} م` : ''}. تقدر تسحب أي نقطة على الخريطة لضبطها.` : 'نقطتان تكفي للمطابقة، وثلاث نقاط أو أكثر تعطيك قياس الدقة.'}</div>
        <div class="row" style="margin-top:8px">${pick ? `<button class="btn o s" id="skPairX">إيقاف</button>` : `<button class="btn ${fit ? 'o' : 'p'} s" id="skPairGo">${S.pairs.length ? 'أضف نقطة' : 'ابدأ المطابقة'}</button>`}
          ${S.pairs.length >= 3 ? `<button class="chip ${S.affine ? 'on' : ''}" id="skAff" title="للكروكي المرسوم باليد أو غير المتناسب">كروكي غير متناسب</button>` : ''}</div></div>
      <button class="btn p w" id="skNext3" style="margin-top:16px">الكروكي مطابق: حدد أركان أرضك ←</button>`;
  }
  function step4() {
    const r = S.res;
    if (S.mode === 'bound' || !r) {
      return `${S.img ? `<div class="sec"><div class="sec-t"><span>شفافية الكروكي</span></div><div class="range"><input type="range" id="skOp" min="0" max="1" step="0.05" value="${S.opacity}"></div></div>` : ''}
        <div class="sec"><div class="sec-t">حدود أرضك</div>
          <p class="sub">${S.mode === 'bound' ? `اضغط أركان أرضك على الخريطة بالترتيب (${N(S.bound.length)} حتى الآن). اضغط على أول ركن أو «إنهاء» لإغلاق الشكل.` : 'اضغط «ابدأ التحديد» ثم اضغط أركان الأرض على الخريطة، أو الصق إحداثيات الأركان من الصك.'}</p>
          <div class="row" style="margin-top:10px">${S.mode === 'bound' ? `<button class="btn p s" id="skBDone" ${S.bound.length < 3 ? 'disabled' : ''}>إنهاء</button><button class="btn o s" id="skBUndo" ${!S.bound.length ? 'disabled' : ''}>تراجع</button>` : `<button class="btn p s" id="skBStart">ابدأ التحديد على الخريطة</button>`}</div>
          <label class="fld">أو الصق إحداثيات الأركان (سطر لكل ركن، عشري أو UTM)</label>
          <textarea class="inp ta" id="skCoords" rows="4" dir="ltr" placeholder="21.543310, 39.172810&#10;21.543480, 39.173050&#10;…&#10;أو: 512345.20 2381234.70"></textarea>
          <div class="row" style="margin-top:8px"><select class="inp" id="skZone" style="flex:0 0 120px">${[36, 37, 38, 39, 40].map(z => `<option value="${z}" ${z === zoneFor(map().getCenter().lng) ? 'selected' : ''}>UTM ${z}N</option>`).join('')}</select><button class="btn o s" id="skCoordsGo">ارسم من الإحداثيات</button></div>
          <p class="note">صكوك قديمة بنظام «عين العبد» تختلف عن WGS84 بعشرات الأمتار. لو ما انطبقت الأركان على الطبيعة، اطلب من مكتب مساحي تحويلها.</p></div>`;
    }
    const st = r.edges; const avgS = S.usage === 'سكني' ? 2100 : 2300;
    return `<div class="dhead" style="margin-top:6px"><div><input class="name-inp" id="skName" value="${esc(S.name || 'أرضي')}" aria-label="اسم الأرض"><div class="sub">${N(r.center[1].toFixed(6) + ', ' + r.center[0].toFixed(6))}</div></div>
        <button class="chip" id="skEdit">تعديل الحدود</button></div>
      <div class="hero-kpi"><div><span>المساحة</span><b>${N(fmt(r.area))}<small> م²</small></b></div><div><span>مسطح البناء المسموح</span><b>${N(fmt(r.gfa))}<small> م²</small></b></div><div><span>الواجهة</span><b style="font-size:15px">${r.facing}</b></div></div>
      <div class="sec"><div class="sec-t">الاستخدام</div><div class="seg wide">${['سكني', 'سكني تجاري', 'تجاري'].map(u => `<button class="${S.usage === u ? 'on' : ''}" data-sku="${u}">${u}</button>`).join('')}</div></div>
      <div class="sec"><div class="sec-t"><span>الأضلاع والشوارع</span><span class="sub" style="font-size:11.5px">اضغط الضلع اللي على شارع</span></div>
        <div class="edges">${st.map(e => `<div class="edge ${e.street ? 'st' : ''}"><button data-ske="${e.i}" class="e-t"><b>${e.side}</b><span>${N(e.L.toFixed(2))} م</span></button>
          ${e.street ? `<select class="inp e-w" data-skw="${e.i}">${[8, 10, 12, 15, 18, 20, 25, 30, 32, 36, 40, 60].map(w => `<option ${e.w == w ? 'selected' : ''} value="${w}">شارع ${w}م</option>`).join('')}</select>` : `<span class="e-n">جار</span>`}<span class="e-sb">ارتداد ${N(e.sb)}م</span></div>`).join('')}</div></div>
      <div class="sec"><div class="grid2">
        <div><span>المحيط</span><b>${N(r.perim.toFixed(1))} م</b></div><div><span>زاوية</span><b class="${r.corner ? 'ok' : ''}">${r.corner ? 'نعم، ' + st.filter(e => e.street).length + ' شوارع' : 'لا'}</b></div>
        <div><span>المساحة داخل الارتدادات</span><b>${N(fmt(r.insetArea))} م²</b></div><div><span>المسطح الأرضي (${N(Math.round(r.cov * 100))}%)</span><b>${N(fmt(r.fp))} م²</b></div>
        <div style="grid-column:1/-1"><span>الأدوار</span><b>${r.floorsTxt}</b></div></div>
        <p class="note">الارتداد على الشارع خُمس عرضه بحد أدنى 3م (6م للشوارع 30م فأكثر)، والجيران 1.5م، ونسبة البناء 75% للسكني حسب اشتراطات المباني السكنية 2024. التجاري والسكني التجاري يحددهما الكود العمراني لمدينتك. المجسّم على الخريطة يوضح حجم البناء الأقصى.</p></div>
      <div class="sec"><div class="sec-t">القيمة (اختياري)</div>
        <div class="row"><input class="inp" id="skPpm" inputmode="numeric" placeholder="سعر المتر المطلوب ر.س" value="${S.ppm || ''}"><div class="mini"><span>الإجمالي</span><b>${r.total ? N(money(r.total)) + ' ر.س' : '—'}</b></div></div>
        <div class="grid2" style="margin-top:8px"><div><span>تكلفة البناء التقديرية</span><b>${N(money(r.build))} ر.س</b></div><div><span>الأرض + البناء</span><b>${r.total ? N(money(r.total + r.build)) + ' ر.س' : '—'}</b></div></div>
        <p class="note">على أساس ${N(fmt(avgS))} ر.س/م² بناء وتشطيب متوسط.</p></div>
      ${r.lm.length ? `<div class="sec"><div class="sec-t">أقرب المعالم (خط مستقيم)</div><div class="grid2">${r.lm.map(l => `<div><span>${l.n}</span><b>${N(l.km)} كم</b></div>`).join('')}</div></div>` : ''}
      <div class="actions">
        <button class="btn p" id="skRep">تقرير الأرض الكامل (PDF)</button>
        <button class="btn o" id="skShare">رابط الأرض</button>
        <a class="btn o" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`${S.name || 'أرضي'}: ${fmt(r.area)} م²، ${r.facing}\n${link()}`)}">واتساب</a>
        <button class="btn o" id="skSave">احفظها في أراضيّ</button>
        <button class="btn o" id="sk3d">شوف البناء 3D</button>
        <button class="btn o" id="skTime">أرضك عبر الزمن</button>
        <button class="btn p" id="skV3">مجسم واقعي 4K</button><button class="btn o" id="skFilm">فيديو لأرضك</button>
        <button class="btn g" id="skList">اعرضها للبيع في أطلس</button>
        ${r.area >= 5000 ? `<button class="btn o" id="skRaw" style="grid-column:1/-1">أرض كبيرة: قسّمها واحسب أفضل استثمار ←</button>` : ''}
      </div>`;
  }
  function bind(b) {
    const on = (id, fn, ev = 'click') => { const el = b.querySelector('#' + id); if (el) el.addEventListener(ev, fn); };
    $$('[data-skstep]', b).forEach(x => x.onclick = () => go(+x.dataset.skstep));
    on('skFile', e => e.target.files[0] && loadFile(e.target.files[0]), 'change');
    const drop = b.querySelector('#skDrop');
    if (drop) { ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); })); ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); })); drop.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; f && loadFile(f); }); }
    on('skNoImg', () => { S.img = null; S.T = null; S.step = 2; S.noImg = true; render(); });
    on('skReplace', () => { S.step = 1; render(); });
    on('skGo', locate); on('skLoc', e => { if (e.key === 'Enter') locate(); }, 'keydown');
    on('skMe', () => { if (!navigator.geolocation) return toast('المتصفح لا يدعم تحديد الموقع'); toast('نحدد موقعك…'); navigator.geolocation.getCurrentPosition(p => flyHere([p.coords.longitude, p.coords.latitude]), () => toast('ما قدرنا نحدد موقعك. اسمح بالموقع أو الصق الرابط'), { enableHighAccuracy: true, timeout: 12000 }); });
    on('skHere', () => afterLocate());
    on('skOp', e => { S.opacity = +e.target.value; if (map().getLayer('sk-img')) map().setPaintProperty('sk-img', 'raster-opacity', S.opacity); const o = e.target.closest('.sec').querySelector('output'); if (o) o.innerHTML = N(Math.round(S.opacity * 100) + '%'); }, 'input');
    on('skPairGo', () => { S.mode = 'pair'; S.pending = null; render(); });
    on('skPairX', () => { S.mode = null; S.pending = null; render(); });
    on('skClrPairs', () => { S.pairs = []; S.err = null; clearPairMarks(); render(); });
    on('skAff', () => { S.affine = !S.affine; refit(); render(); });
    on('skPickImg', e => {
      if (S.mode !== 'pair') { S.mode = 'pair'; }
      const r = e.target.getBoundingClientRect(); S.pending = [(e.clientX - r.left) / r.width * S.img.w, (e.clientY - r.top) / r.height * S.img.h];
      render(); if (IS_MOBILE()) setSheet('peek'); toast('الآن اضغط نفس النقطة على الخريطة');
    });
    on('skNext3', () => { clearPairMarks(); S.mode = 'bound'; S.bound = []; S.edges = []; S.res = null; clearHandles(); S.step = 4; map().doubleClickZoom.disable(); setBoundData(); render(); if (IS_MOBILE()) setSheet('peek'); });
    on('skBStart', () => { S.mode = 'bound'; S.bound = []; S.edges = []; S.res = null; map().doubleClickZoom.disable(); map().easeTo({ pitch: 0, bearing: 0, duration: 600 }); setBoundData(); render(); if (IS_MOBILE()) setSheet('peek'); });
    on('skBDone', finishBound);
    on('skBUndo', () => { S.bound.pop(); S.edges.pop(); setBoundData(); render(); });
    on('skCoordsGo', () => {
      const z = +b.querySelector('#skZone').value; const lines = normDigits(b.querySelector('#skCoords').value).split(/\n+/).map(s => s.trim()).filter(Boolean);
      const pts = lines.map(l => { const n = (l.match(/-?\d+(?:\.\d+)?/g) || []).map(Number); if (n.length < 2) return null; if (n[0] > 100000 || n[1] > 100000) { const E = n.find(v => v > 100000 && v < 1000000), No = n.find(v => v >= 1000000); return E && No ? utm2ll(E, No, z) : null; } return parseLoc(l); }).filter(Boolean);
      if (pts.length < 3) return toast('نحتاج 3 أركان صحيحة على الأقل');
      S.bound = pts.map(p => [r7(p[0]), r7(p[1])]); S.edges = S.bound.map(() => ({ street: false, w: 15 })); finishBound();
    });
    on('skName', e => { S.name = e.target.value.trim(); }, 'input');
    $$('[data-sku]', b).forEach(x => x.onclick = () => { S.usage = x.dataset.sku; analyse(); render(); });
    $$('[data-ske]', b).forEach(x => x.onclick = () => toggleStreet(+x.dataset.ske));
    $$('[data-skw]', b).forEach(x => x.onchange = () => { S.edges[+x.dataset.skw].w = +x.value; analyse(); render(); });
    on('skPpm', e => { S.ppm = +normDigits(e.target.value).replace(/[^\d.]/g, '') || 0; clearTimeout(S._pt); S._pt = setTimeout(() => { analyse(); const sc = $('#panelBody').scrollTop; render(); $('#panelBody').scrollTop = sc; const el = $('#skPpm'); el && (el.focus(), el.setSelectionRange(el.value.length, el.value.length)); }, 500); }, 'input');
    on('skEdit', () => { S.mode = 'bound'; S.res = null; map().doubleClickZoom.disable(); setBoundData(); render(); });
    on('skRep', () => Report.openSketch(S));
    const ctr = () => { const n = S.bound.length; return [S.bound.reduce((a, p) => a + p[0], 0) / n, S.bound.reduce((a, p) => a + p[1], 0) / n]; };
    on('skTime', () => { const c = ctr(); Eye.time(c[0], c[1], S.name || 'أرضك'); if (IS_MOBILE()) setSheet('peek'); });
    on('skV3', () => View3D.land());
    on('skFilm', () => { const r = S.res, c = ctr(); const span = Math.sqrt(r.area); Eye.film({ center: c, zoom: Math.max(16.2, Math.min(18.6, 25.2 - Math.log2(span * 1.1))), title: S.name || 'أرضي', sub: 'أرض على الطبيعة · أطلس كُن', kicker: r.streetMax ? `على شارع ${r.streetMax}م` : '', stats: [`${fmt(r.area)} م²`, r.facing, `بناء ${fmt(r.gfa)} م²`], link: link(), file: 'land' }); });
    on('skShare', () => { const l = link(); if (navigator.share && IS_MOBILE()) navigator.share({ title: S.name || 'أرضي', url: l }).catch(() => { }); else copy(l, 'نسخنا رابط الأرض: يفتح عليها مباشرة مع كل التفاصيل'); track('sketch_share'); });
    on('skSave', saveLocal);
    on('sk3d', () => fitBound(62));
    on('skList', () => listForm());
    on('skRaw', () => { Planner.useLand(S.bound.slice(), S.name || 'أرضي'); setTab('raw'); });
  }
  async function locate() {
    const v = $('#skLoc').value.trim(); if (!v) return;
    const ll = parseLoc(v); if (ll) { flyHere(ll); return; }
    const hits = $('#skHits'); hits.innerHTML = '<div class="sub">نبحث…</div>';
    try {
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=sa&accept-language=ar&q=' + encodeURIComponent(v));
      const js = await r.json();
      hits.innerHTML = js.length ? js.map((h, i) => `<button class="hit" data-i="${i}">${esc(h.display_name.split('،').slice(0, 3).join('،'))}</button>`).join('') : '<div class="sub">ما لقينا المكان. جرّب رابط قوقل ماب أو الإحداثيات.</div>';
      $$('.hit', hits).forEach(x => x.onclick = () => { const h = js[+x.dataset.i]; flyHere([+h.lon, +h.lat], 17); });
    } catch (e) { hits.innerHTML = '<div class="sub">البحث بالاسم غير متاح الآن. الصق رابط قوقل ماب أو الإحداثيات.</div>'; }
  }
  function flyHere(ll, z) {
    map().flyTo({ center: ll, zoom: z || 18.4, pitch: 0, bearing: 0, padding: padding(), duration: 1800, essential: true });
    if (S.locMark) S.locMark.remove(); const el = document.createElement('div'); el.className = 'sk-pin'; S.locMark = new maplibregl.Marker({ element: el }).setLngLat(ll).addTo(map());
    track('sketch_locate'); setTimeout(() => { if (P().tab === 'mine' && S.step === 2) toast('هذا موقعك. قرّب أو حرّك الخريطة لين تشوف أرضك، ثم اضغط «الخريطة الآن على أرضي»'); }, 1900);
  }
  function afterLocate() {
    if (S.locMark) { S.locMark.remove(); S.locMark = null; }
    if (!S.img) { S.step = 4; S.mode = null; render(); return; }
    initialPlace(); S.step = 3; render();
  }
  function go(n) { if (n > maxStep()) return; S.step = n; if (n !== 4) S.mode = S.mode === 'bound' ? null : S.mode; if (n === 3 && S.img && !S.T) initialPlace(); if (n !== 3) { clearHandles(); clearPairMarks(); } else { placeHandles(); drawPairMarks(); } render(); }
  function listForm() {
    openModal(`<div class="h">اعرض أرضك في أطلس</div><p class="sub">نجهّز صفحة أرضك ثلاثية الأبعاد بتقريرها ونوصلها للمشترين والمسوّقين المرخّصين. الاشتراك 5 ر.س شهرياً للقطعة يدفع سنوياً.</p>
      <label class="fld">الاسم</label><input class="inp" id="oName" autocomplete="name"><label class="fld">الجوال</label><input class="inp" id="oPhone" dir="ltr" inputmode="tel" placeholder="05xxxxxxxx">
      <label class="fld">رقم ترخيص الإعلان (فال) إن وجد</label><input class="inp" id="oFal" dir="ltr">
      <div class="row" style="margin-top:16px"><button class="btn g" id="oSend">أرسل الطلب</button><button class="btn o" data-close>إلغاء</button></div>
      <p class="note">نسخة تجريبية: الطلب يُحفظ في جهازك فقط.</p>`);
    $('#oSend').onclick = () => { const ph = $('#oPhone').value.trim(); if (!/^0?5\d{8}$/.test(ph.replace(/\s/g, ''))) return toast('اكتب رقم جوال سعودي صحيح'); const l = store('listings') || []; l.push({ name: $('#oName').value, phone: ph, fal: $('#oFal').value, code: shareCode(), at: Date.now() }); store('listings', l); closeModal(); toast('وصلنا طلبك، نتواصل معك خلال يوم عمل'); track('sketch_list'); };
  }
  function route(code) { if (!loadShared(code)) return; setTab('mine'); setTimeout(() => fitBound(55), 400); }
  return { S, render, enter, leave, mapClick, route, link, ll2utm, utm2ll, parseLoc, get active() { return S.mode === 'pair' || S.mode === 'bound'; } };
})();

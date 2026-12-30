/* أطلس كُن · «مشهد واقعي»: built villas on sold plots, boundary walls, asphalt + sidewalks + lane marks,
   palms on the main boulevard, park trees and paths, mosque with dome and minaret, school, real terrain. */
window.Real = (() => {
  const state = { on: true, terrain: false, ready: false };
  const map = () => A.map;
  const DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hash = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };

  /* ---------- rectangle frame helpers (all plan geometry is rectangles) ---------- */
  function frame(ring) {
    const lat0 = ring[0][1] * Math.PI / 180, kx = Math.cos(lat0) * 111320, ky = 110540;
    const P = ring.slice(0, 4).map(p => [p[0] * kx, p[1] * ky]);
    const cx = (P[0][0] + P[2][0]) / 2, cy = (P[0][1] + P[2][1]) / 2;
    const u = [P[1][0] - P[0][0], P[1][1] - P[0][1]], v = [P[3][0] - P[0][0], P[3][1] - P[0][1]];
    const L1 = Math.hypot(...u), L2 = Math.hypot(...v);
    const eu = [u[0] / L1, u[1] / L1], ev = [v[0] / L2, v[1] / L2];
    const at = (a, b) => [(cx + a * eu[0] + b * ev[0]) / kx, (cy + a * eu[1] + b * ev[1]) / ky];
    return { L1, L2, at, long: L1 >= L2 };
  }
  const rect = (F, a0, b0, ha, hb) => { const r = [F.at(a0 - ha, b0 - hb), F.at(a0 + ha, b0 - hb), F.at(a0 + ha, b0 + hb), F.at(a0 - ha, b0 + hb)]; r.push(r[0]); return r; };
  const ringPoly = (F, a0, b0, ha, hb, t) => [rect(F, a0, b0, ha, hb), rect(F, a0, b0, ha - t, hb - t).reverse()];
  function ngon(F, a0, b0, r, n, rot) { const o = []; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2 + (rot || 0); o.push(F.at(a0 + r * Math.cos(t), b0 + r * Math.sin(t))); } o.push(o[0]); return o; }
  function star(F, a0, b0, r1, r2, n) { const o = []; for (let i = 0; i < n * 2; i++) { const t = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? r2 : r1; o.push(F.at(a0 + r * Math.cos(t), b0 + r * Math.sin(t))); } o.push(o[0]); return o; }
  const feat = (coords, p) => ({ type: 'Feature', properties: p, geometry: { type: 'Polygon', coordinates: Array.isArray(coords[0][0]) ? coords : [coords] } });
  const line = (pts, p) => ({ type: 'Feature', properties: p, geometry: { type: 'LineString', coordinates: pts } });

  const VILLA = ['#EEE6D6', '#E6DAC3', '#F3EEE4', '#DCCDB0', '#E9DFCB', '#D7C7A8'];
  const GREEN = ['#3f7a3a', '#4b8a43', '#356b33', '#5a9a4a', '#477f3b'];

  /* ---------- builders ---------- */
  function buildings() {
    const out = []; if (A.data.plan.real) return out; // a real plan shows the land as it is today: nothing is built on it yet
    A.data.fc.features.forEach((f, i) => {
      const p = A.plots[i]; if (!p || p.status !== 'sold') return;
      const F = frame(f.geometry.coordinates[0]); const h = hash(p.id); const col = VILLA[h % VILLA.length];
      const ha = F.L1 / 2, hb = F.L2 / 2;
      out.push(feat(ringPoly(F, 0, 0, ha - 0.1, hb - 0.1, 0.25), { k: 'wall', h: 2.4, b: 0, c: '#d6cab0' }));
      if (p.kind === 'com') {
        const a = ha - 3, b = hb - 3, H = 15.5;
        out.push(feat(rect(F, 0, 0, a, b), { k: 'bld', h: H, b: 0, c: '#E4DDD0' }));
        for (let fl = 0; fl < 4; fl++) out.push(feat(rect(F, 0, 0, a + .06, b + .06), { k: 'glass', h: fl * 3.8 + (fl ? 2.9 : 3.2), b: fl * 3.8 + (fl ? 1.1 : 0.4), c: '#5b7480' }));
        out.push(feat(ringPoly(F, 0, 0, a, b, 0.3), { k: 'par', h: H + 1, b: H, c: '#d9d1c2' }));
        out.push(feat(rect(F, a * .35, -b * .3, 2.2, 1.6), { k: 'roof', h: H + 1.6, b: H, c: '#9aa4a6' }));
        return;
      }
      const a = Math.max(3, ha - 2.4 - (h % 3) * 0.3), b = Math.max(3, hb - 2.4), H = 7.4, off = ((h >> 3) % 2 ? 1 : -1) * Math.min(1.2, (ha - a));
      out.push(feat(rect(F, off * .3, 0, a * .92, b * .86), { k: 'bld', h: H, b: 0, c: col }));
      [[1.1, 2.3], [4.6, 5.8]].forEach(([b0, b1]) => out.push(feat(rect(F, off * .3, 0, a * .92 + .05, b * .86 + .05), { k: 'glass', h: b1, b: b0, c: '#4d5f68' })));
      out.push(feat(ringPoly(F, off * .3, 0, a * .92, b * .86, 0.22), { k: 'par', h: H + 0.9, b: H, c: col }));
      const sa = a * .92 * .45, sb = b * .86 * .5;
      out.push(feat(rect(F, off * .3 + (a * .92 - sa) * ((h >> 5) % 2 ? 1 : -1), (b * .86 - sb) * ((h >> 6) % 2 ? 1 : -1), sa, sb), { k: 'bld', h: H + 3.1, b: H, c: col }));
      // a courtyard tree for some villas
      if (h % 3 === 0) { const ta = -(ha - 1.4) * ((h >> 2) % 2 ? 1 : -1), tb = (hb - 1.4) * ((h >> 4) % 2 ? 1 : -1); out.push(feat(ngon(F, ta, tb, 0.18, 4), { k: 'trunk', h: 2, b: 0, c: '#7a6247' })); out.push(feat(ngon(F, ta, tb, 1.3, 8), { k: 'leaf', h: 4.2, b: 1.8, c: GREEN[h % GREEN.length] })); }
    });
    return out;
  }
  function streets() {
    const polys = [], lines = [];
    A.data.streets.features.forEach(f => {
      const F = frame(f.geometry.coordinates[0]); const w = f.properties.w; const L = Math.max(F.L1, F.L2);
      const along = (s, off) => F.long ? F.at(s, off) : F.at(off, s);
      if (w >= 30) {
        // planted median with palms + two carriageways
        const mw = w >= 40 ? 5 : 3.5;
        polys.push(feat(F.long ? rect(F, 0, 0, L / 2 - 2, mw / 2) : rect(F, 0, 0, mw / 2, L / 2 - 2), { k: 'median', h: 0.25, b: 0, c: '#7f8f5c' }));
        for (let s = -L / 2 + 8; s < L / 2 - 6; s += 12) {
          const c = along(s, 0); const G = { at: (a, b) => { const q = along(s + a, b); return q; } };
          polys.push(feat(ngon(G, 0, 0, 0.28, 6), { k: 'trunk', h: 7.2, b: 0.25, c: '#8a7254' }));
          polys.push(feat(star(G, 0, 0, 3.1, 0.9, 7), { k: 'leaf', h: 7.8, b: 6.9, c: '#557f3c' }));
          polys.push(feat(ngon(G, 0, 0, 0.9, 7), { k: 'leaf', h: 8.1, b: 7.2, c: '#486e33' }));
        }
        [-1, 1].forEach(sd => lines.push(line([along(-L / 2 + 2, sd * (mw / 2 + (w / 2 - mw / 2) / 2)), along(L / 2 - 2, sd * (mw / 2 + (w / 2 - mw / 2) / 2))], { k: 'lane' })));
      } else lines.push(line([along(-L / 2 + 3, 0), along(L / 2 - 3, 0)], { k: w >= 20 ? 'lane' : 'center' }));
    });
    return { polys, lines };
  }
  function services() {
    const out = [], ground = [], paths = [];
    if (A.data.plan.real) return { out, ground, paths }; // services are not built yet: the plan shows them as flat areas
    A.data.services.features.forEach(f => {
      const F = frame(f.geometry.coordinates[0]); const t = f.properties.type; const ha = F.L1 / 2, hb = F.L2 / 2;
      if (t === 'park') {
        ground.push(feat(rect(F, 0, 0, ha - .5, hb - .5), { k: 'grass', c: '#5d8f43' }));
        paths.push(line([F.at(-ha + 1, 0), F.at(ha - 1, 0)], { k: 'path' })); paths.push(line([F.at(0, -hb + 1), F.at(0, hb - 1)], { k: 'path' }));
        paths.push(feat(ngon(F, 0, 0, Math.min(ha, hb) * .28, 24), { k: 'plaza' }));
        seed = 11 + Math.round(ha);
        for (let a = -ha + 4; a < ha - 3; a += 7) for (let b = -hb + 4; b < hb - 3; b += 7) {
          const ja = a + (rnd() - .5) * 3, jb = b + (rnd() - .5) * 3; if (Math.abs(ja) < 3 || Math.abs(jb) < 3 || Math.hypot(ja, jb) < Math.min(ha, hb) * .34) continue;
          const r = 1.7 + rnd() * 1.3, g = GREEN[Math.floor(rnd() * GREEN.length)];
          out.push(feat(ngon(F, ja, jb, 0.22, 5), { k: 'trunk', h: 2.1, b: 0, c: '#6f5a42' }));
          out.push(feat(ngon(F, ja, jb, r, 9, rnd()), { k: 'leaf', h: 1.9 + r * 1.9, b: 1.9, c: g }));
          if (rnd() > .5) out.push(feat(ngon(F, ja + .3, jb - .2, r * .62, 7), { k: 'leaf', h: 2.2 + r * 2.4, b: 1.9 + r * 1.5, c: g }));
        }
      } else if (t === 'mosque') {
        ground.push(feat(rect(F, 0, 0, ha - .6, hb - .6), { k: 'pave', c: '#e7dfcc' }));
        const long = F.long, ba = long ? ha * .58 : ha * .7, bb = long ? hb * .7 : hb * .58, oa = long ? ha * .25 : 0, ob = long ? 0 : hb * .25;
        out.push(feat(rect(F, oa, ob, ba, bb), { k: 'bld', h: 9, b: 0, c: '#F1EBDD' }));
        out.push(feat(ringPoly(F, oa, ob, ba, bb, .3), { k: 'par', h: 10, b: 9, c: '#e9e0cb' }));
        const r = Math.min(ba, bb) * .5; [[1, 9, 11], [.86, 11, 12.6], [.64, 12.6, 13.8], [.36, 13.8, 14.6], [.08, 14.6, 16.2]].forEach(([k, b0, b1]) => out.push(feat(ngon(F, oa, ob, r * k, 20), { k: 'dome', h: b1, b: b0, c: '#d8bf7f' })));
        const ma = oa + (long ? -ba - 2.5 : ba - 1.5), mb = ob + (long ? bb - 1.5 : -bb - 2.5);
        out.push(feat(ngon(F, ma, mb, 1.6, 8), { k: 'bld', h: 24, b: 0, c: '#F1EBDD' }));
        out.push(feat(ngon(F, ma, mb, 2.2, 8), { k: 'par', h: 19, b: 18, c: '#e3d7bd' }));
        out.push(feat(ngon(F, ma, mb, 1.1, 8), { k: 'dome', h: 27, b: 24, c: '#d8bf7f' }));
        out.push(feat(ngon(F, ma, mb, .3, 6), { k: 'dome', h: 29.5, b: 27, c: '#d8bf7f' }));
      } else if (t === 'school') {
        ground.push(feat(rect(F, 0, 0, ha - .6, hb - .6), { k: 'pave', c: '#d9cfb9' }));
        const long = F.long, A1 = long ? [-ha * .42, 0, ha * .5, hb * .78] : [0, -hb * .42, ha * .78, hb * .5];
        out.push(feat(rect(F, A1[0], A1[1], A1[2] * .9, A1[3] * .9), { k: 'bld', h: 10.5, b: 0, c: '#E7DCC8' }));
        [[1.2, 2.6], [4.8, 6.2], [8.2, 9.6]].forEach(([b0, b1]) => out.push(feat(rect(F, A1[0], A1[1], A1[2] * .9 + .05, A1[3] * .9 + .05), { k: 'glass', h: b1, b: b0, c: '#536b78' })));
        const fa = long ? ha * .45 : 0, fb = long ? 0 : hb * .45, fw = long ? ha * .4 : ha * .7, fh = long ? hb * .7 : hb * .4;
        ground.push(feat(rect(F, fa, fb, fw, fh), { k: 'grass', c: '#4f8b45' }));
        paths.push(feat(ringPoly(F, fa, fb, fw, fh, .35), { k: 'mark' }));
      }
    });
    return { out, ground, paths };
  }

  /* ---------- layers ---------- */
  function addLayers() {
    const m = map(); const B = buildings(), S = streets(), V = services();
    const solids = { type: 'FeatureCollection', features: [...B, ...S.polys, ...V.out] };
    const flat = { type: 'FeatureCollection', features: [...V.ground] };
    const marks = { type: 'FeatureCollection', features: [...S.lines, ...V.paths] };
    if (m.getSource('rl-solid')) { m.getSource('rl-solid').setData(solids); m.getSource('rl-flat').setData(flat); m.getSource('rl-mark').setData(marks); return; }
    m.addSource('rl-solid', { type: 'geojson', data: solids }); m.addSource('rl-flat', { type: 'geojson', data: flat }); m.addSource('rl-mark', { type: 'geojson', data: marks });
    const before = m.getLayer('raw-fill') ? 'raw-fill' : undefined;
    m.setPaintProperty('streets', 'fill-color', ['case', ['>=', ['get', 'w'], 30], '#2c3133', '#30373a']); m.setPaintProperty('streets', 'fill-opacity', 1);
    m.addLayer({ id: 'rl-curb', type: 'line', source: 'streets', paint: { 'line-color': '#bdb6a6', 'line-opacity': .9, 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 14, .4, 20, 16] } }, before);
    m.addLayer({ id: 'rl-flat', type: 'fill', source: 'rl-flat', paint: { 'fill-color': ['get', 'c'], 'fill-opacity': .95 } }, before);
    m.addLayer({ id: 'rl-lane', type: 'line', source: 'rl-mark', filter: ['in', ['get', 'k'], ['literal', ['lane', 'center']]], layout: { 'line-cap': 'butt' }, paint: { 'line-color': ['match', ['get', 'k'], 'center', 'rgba(242,200,90,.85)', 'rgba(255,255,255,.8)'], 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 15, .3, 20, 4], 'line-dasharray': [3, 4] } }, before);
    m.addLayer({ id: 'rl-path', type: 'line', source: 'rl-mark', filter: ['==', ['get', 'k'], 'path'], paint: { 'line-color': '#d8cba8', 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 15, .6, 20, 22] } }, before);
    m.addLayer({ id: 'rl-plaza', type: 'fill', source: 'rl-mark', filter: ['==', ['get', 'k'], 'plaza'], paint: { 'fill-color': '#d8cba8' } }, before);
    m.addLayer({ id: 'rl-markp', type: 'fill', source: 'rl-mark', filter: ['==', ['get', 'k'], 'mark'], paint: { 'fill-color': 'rgba(255,255,255,.85)' } }, before);
    // hide the old flat service blocks: replaced by detailed ones
    m.setLayoutProperty('svc', 'visibility', 'none');
    const top = m.getLayer('plot-no') ? 'plot-no' : undefined;
    m.addLayer({ id: 'rl-solid', type: 'fill-extrusion', source: 'rl-solid', paint: { 'fill-extrusion-color': ['get', 'c'], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-base': ['get', 'b'], 'fill-extrusion-opacity': 1, 'fill-extrusion-vertical-gradient': true } }, top);
    state.ready = true;
  }
  const IDS = ['rl-curb', 'rl-flat', 'rl-lane', 'rl-path', 'rl-plaza', 'rl-markp', 'rl-solid'];
  function set(on) {
    state.on = on; const m = map(); if (!state.ready) return;
    IDS.forEach(id => m.getLayer(id) && m.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none'));
    m.setLayoutProperty('svc', 'visibility', on ? 'none' : 'visible');
    m.setPaintProperty('streets', 'fill-color', on ? ['case', ['>=', ['get', 'w'], 30], '#2c3133', '#30373a'] : ['case', ['>=', ['get', 'w'], 30], '#2f3a3d', '#263134']);
    try { localStorage.setItem('atlas.real', on ? '1' : '0'); } catch (e) { }
    track('realism', { on });
  }
  function terrain(on) {
    const m = map(); state.terrain = on;
    try {
      if (on) {
        if (!m.getSource('dem')) m.addSource('dem', { type: 'raster-dem', tiles: [DEM], tileSize: 256, encoding: 'terrarium', maxzoom: 14, attribution: 'التضاريس: AWS Terrain Tiles' });
        if (!m.getSource('dem-hs')) m.addSource('dem-hs', { type: 'raster-dem', tiles: [DEM], tileSize: 256, encoding: 'terrarium', maxzoom: 13 });
        if (!m.getLayer('hills')) m.addLayer({ id: 'hills', type: 'hillshade', source: 'dem-hs', maxzoom: 15.5, paint: { 'hillshade-exaggeration': .35, 'hillshade-shadow-color': 'rgba(2,10,12,.55)', 'hillshade-highlight-color': 'rgba(255,245,225,.18)' } }, m.getLayer('sat-hi') ? m.getStyle().layers[m.getStyle().layers.findIndex(l => l.id === 'sat-hi') + 1].id : undefined);
        m.setTerrain({ source: 'dem', exaggeration: 1.15 });
      } else { m.setTerrain(null); if (m.getLayer('hills')) m.removeLayer('hills'); }
      localStorage.setItem('atlas.terrain', on ? '1' : '0');
    } catch (e) { console.warn('terrain', e); }
  }
  function refresh() { if (state.ready) addLayers(); }
  function init() {
    const m = map(); m.setLight({ anchor: 'map', position: [1.35, 215, 38], intensity: 0.5, color: '#fff4e2' });
    try { addLayers(); } catch (e) { console.warn('realism', e); }
    const r = localStorage.getItem('atlas.real'); if (r === '0') set(false);
    const t = localStorage.getItem('atlas.terrain'); if (t === '1') terrain(true); // real terrain is opt-in from the menu: it costs frames and plots load faster without it
  }
  return { init, set, terrain, refresh, state };
})();

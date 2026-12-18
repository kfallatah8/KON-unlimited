/* أطلس كُن · switch «الأبعاد والمساحات»: area, frontage and depth on every plot, measured from the plan geometry. Labels are drawn on device (no font download). */
(() => {
  const K = 'atlas.dims', R = 6371008.8, rad = Math.PI / 180, SIDE = { 'جنوب': [0, -1], 'شمال': [0, 1], 'شرق': [1, 0], 'غرب': [-1, 0] };
  let on = false, built = false; try { on = localStorage.getItem(K) === '1'; } catch (e) {}
  const num = v => { const r = Math.round(v * 10) / 10; return Math.abs(r - Math.round(r)) < 0.06 ? String(Math.round(r)) : r.toFixed(1); };
  function pill(id) {
    const t = id[0], text = id.slice(2), c = document.createElement('canvas'), g = c.getContext('2d'), F = `600 ${t === 'a' ? 25 : 22}px "IBM Plex Sans Arabic", system-ui, sans-serif`; g.font = F;
    const w = Math.ceil(g.measureText(text).width) + 26, h = 40; c.width = w; c.height = h; g.font = F;
    g.fillStyle = t === 'a' ? 'rgba(40,30,8,.9)' : t === 'f' ? 'rgba(4,34,36,.92)' : 'rgba(8,22,30,.86)'; g.beginPath(); g.roundRect(1.5, 1.5, w - 3, h - 3, 13); g.fill();
    g.strokeStyle = t === 'a' ? 'rgba(232,206,140,.95)' : t === 'f' ? 'rgba(95,227,210,.95)' : 'rgba(170,200,210,.6)'; g.lineWidth = 2; g.stroke();
    g.fillStyle = t === 'a' ? '#fff3cf' : t === 'f' ? '#dffff9' : '#e6f0f3'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(text, w / 2, h / 2 + 1);
    return { width: w, height: h, data: g.getImageData(0, 0, w, h).data };
  }
  function features() {
    const out = [];
    for (const p of A.data.plots) {
      const c = p.corners; if (!c || c.length < 3) continue; const n = c.length, k = Math.cos(p.lat * rad) * rad * R, m = rad * R;
      const xy = c.map(q => [(q[0] - p.lon) * k, (q[1] - p.lat) * m]), cx = xy.reduce((s, q) => s + q[0], 0) / n, cy = xy.reduce((s, q) => s + q[1], 0) / n;
      const sv = SIDE[(p.fronts && p.fronts[0] && p.fronts[0].side) || 'جنوب'] || SIDE['جنوب']; let fi = 0, best = -1e9;
      const E = xy.map((a, i) => { const b = xy[(i + 1) % n], mx = (a[0] + b[0]) / 2 - cx, my = (a[1] + b[1]) / 2 - cy, l = Math.hypot(mx, my) || 1, dot = (mx * sv[0] + my * sv[1]) / l; if (dot > best) { best = dot; fi = i; } return { a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]), mx, my, l }; });
      const ll = q => [p.lon + q[0] / k, p.lat + q[1] / m];
      const edge = (i, t, name) => { const e = E[i], inset = Math.min(2.6, e.l * 0.3), ox = -e.mx / e.l * inset, oy = -e.my / e.l * inset; out.push({ type: 'Feature', properties: { t, k: `${t}:${name} ${num(e.len)} م`, id: p.id }, geometry: { type: 'LineString', coordinates: [ll([e.a[0] + ox, e.a[1] + oy]), ll([e.b[0] + ox, e.b[1] + oy])] } }); };
      edge(fi, 'f', 'واجهة'); edge((fi + 1) % n, 'e', n === 4 ? 'عمق' : 'ضلع'); if (n !== 4) for (let i = 2; i < n; i++) edge((fi + i) % n, 'e', 'ضلع');
      out.push({ type: 'Feature', properties: { t: 'a', k: `a:${(window.fmt ? fmt(p.area) : p.area)} م²`, id: p.id }, geometry: { type: 'Point', coordinates: [p.lon, p.lat] } });
    }
    return { type: 'FeatureCollection', features: out };
  }
  function build() {
    const map = A.map; if (built || !map || !map.getSource('plots')) return built;
    map.on('styleimagemissing', e => { if (/^[afe]:/.test(e.id) && !map.hasImage(e.id)) map.addImage(e.id, pill(e.id), { pixelRatio: 2 }); });
    map.addSource('dims', { type: 'geojson', data: features() });
    const edge = (id, t, minzoom) => map.addLayer({ id, type: 'symbol', source: 'dims', minzoom, filter: ['==', ['get', 't'], t], layout: { 'symbol-placement': 'line-center', 'icon-image': ['get', 'k'], 'icon-rotation-alignment': 'map', 'icon-pitch-alignment': 'map', 'icon-keep-upright': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], minzoom, 0.62, 19.5, 1.05], 'icon-padding': 1, visibility: 'none' } });
    map.addLayer({ id: 'dim-area', type: 'symbol', source: 'dims', minzoom: 16.3, filter: ['==', ['get', 't'], 'a'], layout: { 'icon-image': ['get', 'k'], 'icon-offset': [0, 30], 'icon-pitch-alignment': 'viewport', 'icon-size': ['interpolate', ['linear'], ['zoom'], 16.3, 0.6, 19.5, 1.1], 'icon-padding': 1, visibility: 'none' } });
    edge('dim-front', 'f', 17); edge('dim-depth', 'e', 17.6); return built = true;
  }
  function apply(first) {
    document.querySelectorAll('[data-act=dims]').forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    if (!build()) return; const map = A.map; ['dim-area', 'dim-front', 'dim-depth'].forEach(l => map.setLayoutProperty(l, 'visibility', on ? 'visible' : 'none'));
    if (on && !first) { if (map.getZoom() < 17.3) { const p = A.selected && A.byId && A.byId[A.selected]; map.easeTo({ zoom: 17.7, ...(p ? { center: [p.lon, p.lat] } : {}), duration: 900 }); } window.toast && toast('المساحة والواجهة والعمق على كل قطعة. قرّب أكثر لتظهر كل الأضلاع'); }
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-act=dims]'); if (!b) return; on = !on; try { localStorage.setItem(K, on ? '1' : '0'); } catch (e) {} apply(false); try { window.track && track('dims_' + (on ? 'on' : 'off')); } catch (e) {} });
  window.Dims = { get on() { return on; } };
  let n = 0; const iv = setInterval(() => { const m = window.A && A.map; if (m && A.data && m.getSource && m.isStyleLoaded() && m.getSource('plots')) { clearInterval(iv); apply(true); } else if (++n > 150) clearInterval(iv); }, 300);
})();

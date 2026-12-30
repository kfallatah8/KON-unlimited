/* أطلس كُن — جسر المعاينة الواقعية: يجهّز وصف الأرض (حدود بالمتر، الواجهة، الارتدادات) ويحمّل المحرك ثلاثي الأبعاد عند الطلب فقط */
window.View3D = (() => {
  const VER = ((document.currentScript && document.currentScript.src.match(/v=(\d+)/)) || [])[1] || Date.now();
  const SIDE = { 'شمال': 0, 'شرق': 90, 'جنوب': 180, 'غرب': 270 }, OPP = { 'شمال': 'جنوب', 'جنوب': 'شمال', 'شرق': 'غرب', 'غرب': 'شرق' };
  const toM = (ll, O) => [(ll[0] - O[0]) * 111320 * Math.cos(O[1] * Math.PI / 180), (ll[1] - O[1]) * 110574];
  let busy = false;
  async function open(spec) {
    if (busy) return; busy = true; if (window.Busy) Busy.show('نجهز المشهد الواقعي'); else toast('نجهّز المشهد الواقعي…'); if (window.stopSpin) stopSpin();
    try { const m = await import('./view3d.js?v=' + VER); await m.ready; m.open(spec, { toast, plot: id => { A.byId[id] && open(fromPlot(A.byId[id])); }, scene: id => scene(id) }); track('view3d', { k: spec.file }); }
    catch (e) { console.error(e); toast('تعذر فتح المعاينة الواقعية على هذا المتصفح'); }
    if (window.Busy) setTimeout(() => Busy.hide(), 250); busy = false;
  }
  function fromPlot(p) {
    const O = [p.lon, p.lat], fr = (p.fronts || []).slice().sort((a, b) => b.w - a.w), fs = fr[0] ? fr[0].side : 'جنوب', sb = p.setbacks || {};
    const others = Object.keys(SIDE).filter(s => s !== fs && s !== OPP[fs]).map(s => sb[s] || 0);
    return { pid: p.id, title: `قطعة ${p.id} · ${A.data.plan.name}`, sub: `${fmt(p.area)} م² · ${p.facing} · ${p.usage}`, file: 'plot-' + p.id, ring: p.corners.map(c => toM(c, O)), front: SIDE[fs], streets: fr.map(f => SIDE[f.side]),
      setbacks: { front: sb[fs] || 4, back: sb[OPP[fs]] || 2, side: Math.max(1.5, ...others) }, floors: p.floorsN || 2, coverage: p.coverage || 60, kind: p.kind === 'com' ? 'com' : 'res', streetW: Math.min(40, p.streetMax || 15), lat: p.lat, lng: p.lon };
  }
  function fromLand() {
    const S = Sketch.S, r = S.res; if (!r || !S.bound || S.bound.length < 3) { toast('ارسم حدود أرضك أولاً'); return null; }
    const O = r.center, st = r.edges.filter(e => e.street).sort((a, b) => b.w - a.w), f = st[0];
    return { title: S.name || 'أرضي', sub: `${fmt(r.area)} م² · ${r.facing} · ${S.usage}`, file: 'land', ring: S.bound.map(c => toM(c, O)), front: f ? f.brg : 180, streets: st.map(e => e.brg),
      setbacks: { front: f ? f.sb : 4, back: 2, side: S.usage === 'تجاري' ? 0.5 : 1.5 }, floors: r.floorsN, level: 3, coverage: Math.round((r.cov || 0.6) * 100), kind: S.usage === 'سكني' ? 'res' : 'com', streetW: Math.min(40, r.streetMax || 15), lat: O[1], lng: O[0] };
  }
  function fromPlan(o, pl) { return { title: `قطعة ${o.id} · ${pl.name}`, sub: `${fmt(o.area)} م² · مخطط مرفوع`, file: 'plan-' + o.id, ring: o.m, front: 180, setbacks: { front: 4, back: 2, side: 2 }, floors: 2, coverage: 60, kind: 'res', streetW: 15, lat: o.c[1], lng: o.c[0] }; }
  // the whole plan as one scene: every plot, street and service in metres around the plan centre
  function fromScene(focus) {
    const d = A.data, bf = d.boundary.features[0].geometry.coordinates[0], xs = bf.map(c => c[0]), ys = bf.map(c => c[1]), O = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    const ring = cs => { const r = cs.map(c => toM(c, O)), a = r[0], b = r[r.length - 1]; if (r.length > 3 && Math.abs(a[0] - b[0]) < 0.01 && Math.abs(a[1] - b[1]) < 0.01) r.pop(); return r; };
    const ST = { available: 'متاحة', reserved: 'محجوزة', sold: 'مباعة' }, av = A.plots.filter(p => p.status === 'available').length, sv = d.services.features;
    return { plan: true, title: d.plan.name, sub: d.plan.real ? `${fmt(A.plots.length)} قطعة · ${fmt(av)} متاحة · مسجد · ${sv.filter(f => f.properties.type === 'school').length} مدارس · ${sv.filter(f => f.properties.type === 'park').length} حدائق` : `${fmt(A.plots.length)} قطعة · ${fmt(av)} متاحة · ${sv.filter(f => f.properties.type === 'mosque').length} مساجد · مدرسة · ${sv.filter(f => f.properties.type === 'park').length} حدائق`, file: 'scene', lat: O[1], lng: O[0], focus: focus || null, boundary: ring(bf),
      streets: (d.streets3d || d.streets).features.map(f => ({ ring: ring(f.geometry.coordinates[0]), w: f.properties.w, name: f.properties.name })),
      services: sv.filter(f => !f.properties.nolabel).map(f => ({ ring: ring(f.geometry.coordinates[0]), type: f.properties.type, name: f.properties.name })), // tiny services (power rooms, parking bays, walkways) stay on the map only
      plots: A.plots.map(p => { const s = fromPlot(p); return { id: p.id, ring: ring(p.corners), front: s.front, setbacks: s.setbacks, coverage: s.coverage, floors: s.floors, kind: s.kind, status: p.status, dm: `${fmt(p.area)} م² · ${p.w} × ${p.d}`, t: `${fmt(p.area)} م² · ${p.facing} · ${ST[p.status] || ''}${p.total == null ? '' : ' · ' + money(p.total) + ' ر.س'}` }; }) };
  }
  const scene = id => open(fromScene(id));
  return { open, scene, fromScene, plot: p => open(fromPlot(p)), land: () => { const s = fromLand(); s && open(s); }, plan: (o, pl) => open(fromPlan(o, pl)), fromPlot, fromLand };
})();

/* أطلس كُن — جسر المعاينة الواقعية: يجهّز وصف الأرض (حدود بالمتر، الواجهة، الارتدادات) ويحمّل المحرك ثلاثي الأبعاد عند الطلب فقط */
window.View3D = (() => {
  const VER = ((document.currentScript && document.currentScript.src.match(/v=(\d+)/)) || [])[1] || Date.now();
  const SIDE = { 'شمال': 0, 'شرق': 90, 'جنوب': 180, 'غرب': 270 }, OPP = { 'شمال': 'جنوب', 'جنوب': 'شمال', 'شرق': 'غرب', 'غرب': 'شرق' };
  const toM = (ll, O) => [(ll[0] - O[0]) * 111320 * Math.cos(O[1] * Math.PI / 180), (ll[1] - O[1]) * 110574];
  let busy = false;
  async function open(spec) {
    if (busy) return; busy = true; toast('نجهّز المشهد الواقعي…'); if (window.stopSpin) stopSpin();
    try { const m = await import('./view3d.js?v=' + VER); m.open(spec, { toast }); track('view3d', { k: spec.file }); }
    catch (e) { console.error(e); toast('تعذر فتح المعاينة الواقعية على هذا المتصفح'); }
    busy = false;
  }
  function fromPlot(p) {
    const O = [p.lon, p.lat], fr = (p.fronts || []).slice().sort((a, b) => b.w - a.w), fs = fr[0] ? fr[0].side : 'جنوب', sb = p.setbacks || {};
    const others = Object.keys(SIDE).filter(s => s !== fs && s !== OPP[fs]).map(s => sb[s] || 0);
    return { title: `قطعة ${p.id} · ${A.data.plan.name}`, sub: `${fmt(p.area)} م² · ${p.facing} · ${p.usage}`, file: 'plot-' + p.id, ring: p.corners.map(c => toM(c, O)), front: SIDE[fs], streets: fr.map(f => SIDE[f.side]),
      setbacks: { front: sb[fs] || 4, back: sb[OPP[fs]] || 2, side: Math.max(1.5, ...others) }, floors: p.floorsN || 2, coverage: p.coverage || 60, kind: p.kind === 'com' ? 'com' : 'res', streetW: Math.min(40, p.streetMax || 15), lat: p.lat, lng: p.lon };
  }
  function fromLand() {
    const S = Sketch.S, r = S.res; if (!r || !S.bound || S.bound.length < 3) { toast('ارسم حدود أرضك أولاً'); return null; }
    const O = r.center, st = r.edges.filter(e => e.street).sort((a, b) => b.w - a.w), f = st[0];
    return { title: S.name || 'أرضي', sub: `${fmt(r.area)} م² · ${r.facing} · ${S.usage}`, file: 'land', ring: S.bound.map(c => toM(c, O)), front: f ? f.brg : 180, streets: st.map(e => e.brg),
      setbacks: { front: f ? f.sb : 4, back: 2, side: S.usage === 'تجاري' ? 0.5 : 1.5 }, floors: r.floorsN, level: 3, coverage: Math.round((r.cov || 0.6) * 100), kind: S.usage === 'سكني' ? 'res' : 'com', streetW: Math.min(40, r.streetMax || 15), lat: O[1], lng: O[0] };
  }
  function fromPlan(o, pl) { return { title: `قطعة ${o.id} · ${pl.name}`, sub: `${fmt(o.area)} م² · مخطط مرفوع`, file: 'plan-' + o.id, ring: o.m, front: 180, setbacks: { front: 4, back: 2, side: 2 }, floors: 2, coverage: 60, kind: 'res', streetW: 15, lat: o.c[1], lng: o.c[0] }; }
  return { open, plot: p => open(fromPlot(p)), land: () => { const s = fromLand(); s && open(s); }, plan: (o, pl) => open(fromPlan(o, pl)), fromPlot, fromLand };
})();

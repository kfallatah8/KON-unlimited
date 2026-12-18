/* KON Atlas · raw land subdivision planner «مُقسِّم كُن» (runs fully in the browser) */
'use strict';
window.Planner = (() => {
  const MLAT = 111320;
  const S = {
    landId: 'east', custom: null, front: 0, result: null, pts: [], adv: false,
    o: { rawPpm: 450, resPpm: 1650, comPpm: 2900, plot: '20x30', localW: 15, collW: 20, spineW: 30, com: true, comD: 40, comW: 40, svcPct: 9,
      infra: 160, soft: 3, sales: 3.5, appr: 9, abs: 18, uplift: 6, offplan: false, cash: 25000000, fee: 2.5, disc: 12, hold: 3, apprec: 4, share: 60, shareAuto: true },
  };
  const P = () => window.A;

  /* ---------- geometry ---------- */
  function lands() { const r = P().data.raw.slice(); if (S.custom) r.push(S.custom); return r; }
  function land() { return lands().find(l => l.id === S.landId) || lands()[0]; }
  function frame(pts, f) {
    const lat0 = pts.reduce((s, p) => s + p[1], 0) / pts.length, lon0 = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const MLON = MLAT * Math.cos(lat0 * Math.PI / 180);
    const xy = pts.map(([lo, la]) => [(lo - lon0) * MLON, (la - lat0) * MLAT]);
    const a = xy[f % xy.length], b = xy[(f + 1) % xy.length];
    const th = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(th), s = Math.sin(th);
    let loc = xy.map(([x, y]) => [(x - a[0]) * c + (y - a[1]) * s, -(x - a[0]) * s + (y - a[1]) * c]);
    const cy = loc.reduce((t, p) => t + p[1], 0) / loc.length; const flip = cy < 0;
    if (flip) loc = loc.map(([x, y]) => [x, -y]);
    const back = ([x, y]) => { if (flip) y = -y; const X = a[0] + x * c - y * s, Y = a[1] + x * s + y * c; return [+(lon0 + X / MLON).toFixed(7), +(lat0 + Y / MLAT).toFixed(7)]; };
    return { loc, back };
  }
  function pip([x, y], poly) { let ins = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins; } return ins; }
  function area(poly) { let s = 0; for (let i = 0; i < poly.length; i++) { const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length]; s += x1 * y2 - x2 * y1; } return Math.abs(s) / 2; }
  function inside(r, poly) { const e = 0.4; return [[r[0] + e, r[1] + e], [r[2] - e, r[1] + e], [r[2] - e, r[3] - e], [r[0] + e, r[3] - e]].every(p => pip(p, poly)); }
  const ctr = r => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  /* ---------- subdivision ---------- */
  function subdivide(L, o) {
    const { loc, back } = frame(L.pts, S.front);
    const gross = area(loc);
    const xs = loc.map(p => p[0]), ys = loc.map(p => p[1]);
    const xmin = Math.min(...xs), xmax = Math.max(...xs), ymax = Math.max(...ys);
    const [W, D] = o.plot.split('x').map(Number);
    const nPer = W >= 25 ? 8 : 10, blockLen = nPer * W;
    // columns with cross streets; one spine near the middle when wide enough
    const cols = []; let x = xmin + 2, spineDone = (xmax - xmin) < 650; const mid = (xmin + xmax) / 2;
    let westW = 15;
    while (x < xmax) { const c = { x0: x, x1: x + blockLen, wW: westW }; x += blockLen; let w = o.localW; if (!spineDone && x + w / 2 > mid - blockLen / 2) { w = o.spineW; spineDone = true; } c.eW = w; cols.push(c); westW = w; x += w; }
    const bands = []; let y = 0, k = 0;
    if (o.com) { bands.push({ y0: 0, y1: o.comD, t: 'com', sW: 40, nW: 15 }); y = o.comD + 15; }
    let southW = o.com ? 15 : 40;
    while (y + 2 * D <= ymax) { k++; const nW = (k % 3 === 0) ? o.collW : o.localW; bands.push({ y0: y, y1: y + 2 * D, t: 'res', sW: southW, nW }); y += 2 * D + nW; southW = nW; }
    const plots = []; const cells = [];
    bands.forEach((bd, bi) => cols.forEach((c, ci) => {
      const cell = { bi, ci, plots: [], full: 0, r: [c.x0, bd.y0, c.x1, bd.y1] };
      if (bd.t === 'com') {
        const n = Math.floor(blockLen / o.comW);
        for (let j = 0; j < n; j++) { const r = [c.x0 + j * o.comW, bd.y0, c.x0 + (j + 1) * o.comW, bd.y1]; cell.full++; if (!inside(r, loc)) continue; const p = { r, t: 'com', corner: j === 0 || j === n - 1, sw: 40, cw: j === 0 ? c.wW : c.eW, bi, ci }; plots.push(p); cell.plots.push(p); }
      } else {
        [[bd.y0, bd.y0 + D, bd.sW], [bd.y0 + D, bd.y1, bd.nW]].forEach(([a0, a1, sw]) => {
          for (let j = 0; j < nPer; j++) { const r = [c.x0 + j * W, a0, c.x0 + (j + 1) * W, a1]; cell.full++; if (!inside(r, loc)) continue;
            const corner = j === 0 || j === nPer - 1, cw = j === 0 ? c.wW : c.eW;
            const p = { r, t: corner && cw >= 30 ? 'mix' : 'res', corner, sw, cw: corner ? cw : 0, bi, ci }; plots.push(p); cell.plots.push(p); }
        });
      }
      cells.push(cell);
    }));
    // services: mosque+park at the heart, school when large, parks spread, mosques within ~450 m walk
    const svc = []; const centre = [(xmin + xmax) / 2, ymax * 0.55];
    const resFull = () => cells.filter(c => bands[c.bi].t === 'res' && c.plots.length === c.full && !c.used);
    const take = (cell, t, half) => {
      let r = cell.r; if (half === 'w') r = [r[0], r[1], (r[0] + r[2]) / 2, r[3]]; if (half === 'e') r = [(r[0] + r[2]) / 2, r[1], r[2], r[3]];
      cell.plots.forEach(p => { const cx = ctr(p.r)[0]; if (!half || (half === 'w' && cx < (cell.r[0] + cell.r[2]) / 2) || (half === 'e' && cx >= (cell.r[0] + cell.r[2]) / 2)) p.gone = true; });
      if (!half) cell.used = true; svc.push({ r, t });
    };
    let cand = resFull().sort((a, b) => dist(ctr(a.r), centre) - dist(ctr(b.r), centre));
    if (cand[0]) { take(cand[0], 'mosque', 'w'); take(cand[0], 'park', 'e'); cand[0].used = true; }
    const nRes = plots.length;
    if (nRes > 320) { cand = resFull().sort((a, b) => dist(ctr(a.r), centre) - dist(ctr(b.r), centre)); if (cand[1]) take(cand[1], 'school'); else if (cand[0]) take(cand[0], 'school'); }
    const target = gross * o.svcPct / 100; let guard = 0;
    const svcArea = () => svc.reduce((s, v) => s + (v.r[2] - v.r[0]) * (v.r[3] - v.r[1]), 0);
    while (svcArea() < target && guard++ < 30) {
      const cs = resFull(); if (!cs.length) break;
      cs.sort((a, b) => Math.min(...svc.map(v => dist(ctr(v.r), ctr(b.r)))) - Math.min(...svc.map(v => dist(ctr(v.r), ctr(a.r)))));
      const need = target - svcArea(); const full = (cs[0].r[2] - cs[0].r[0]) * (cs[0].r[3] - cs[0].r[1]);
      take(cs[0], 'park', need < full * 0.6 ? 'w' : null); if (need < full * 0.6) cs[0].used = true;
    }
    guard = 0;
    while (guard++ < 8) {
      const live = plots.filter(p => !p.gone); const ms = svc.filter(v => v.t === 'mosque');
      let far = null, fd = 0; live.forEach(p => { const d = Math.min(...ms.map(m => dist(ctr(m.r), ctr(p.r)))); if (d > fd) { fd = d; far = p; } });
      if (!far || fd < 450) break;
      const row = live.filter(p => p.bi === far.bi && p.ci === far.ci && Math.abs(p.r[1] - far.r[1]) < 1).sort((a, b) => a.r[0] - b.r[0]);
      const i = Math.max(0, Math.min(row.length - 3, row.indexOf(far) - 1)); const grp = row.slice(i, i + 3); if (!grp.length) break;
      grp.forEach(p => p.gone = true); svc.push({ r: [Math.min(...grp.map(p => p.r[0])), grp[0].r[1], Math.max(...grp.map(p => p.r[2])), grp[0].r[3]], t: 'mosque' });
    }
    const live = plots.filter(p => !p.gone);
    // pricing
    const parks = svc.filter(v => v.t === 'park');
    live.forEach(p => {
      p.area = (p.r[2] - p.r[0]) * (p.r[3] - p.r[1]);
      let m = 1; if (p.corner) m *= p.t === 'com' ? 1.06 : 1.07; if (p.t === 'mix') m *= 1.10; else if (p.t === 'res' && p.sw >= 20) m *= 1.04;
      if (p.t !== 'com' && parks.some(v => dist(ctr(v.r), ctr(p.r)) < 150)) m *= 1.03;
      p.ppm = (p.t === 'com' ? o.comPpm : o.resPpm) * m;
    });
    // phases by distance from frontage (road side sells first, funds the rest)
    const ysorted = live.filter(p => p.t !== 'com').map(p => p.r[1]).sort((a, b) => a - b);
    const q = f => ysorted[Math.floor(f * (ysorted.length - 1))] || 0;
    const q1 = q(0.36), q2 = q(0.70);
    live.forEach(p => { p.ph = p.t === 'com' ? 1 : (p.r[1] <= q1 ? 1 : p.r[1] <= q2 ? 2 : 3); });
    const sellA = live.reduce((s, p) => s + p.area, 0), svcA = svcArea();
    return { L, loc, back, gross, plots: live, svc, sellA, svcA, streetA: gross - sellA - svcA, bands, cols, W, D };
  }

  /* ---------- finance ---------- */
  function cashflow(R, o, k = { price: 1, cost: 1, abs: 1 }) {
    const landV = R.gross * o.rawPpm;
    const ph = [1, 2, 3].map(n => R.plots.filter(p => p.ph === n));
    const phArea = ph.map(a => a.reduce((s, p) => s + p.area, 0));
    const infraT = R.gross * o.infra * k.cost;
    const revEst = R.plots.reduce((s, p) => s + p.area * p.ppm, 0) * k.price;
    const months = 150, cf = new Array(months).fill(0), rev = new Array(months).fill(0);
    const soft = revEst * o.soft / 100 * k.cost; for (let m = 0; m < o.appr; m++) cf[m] -= soft / o.appr;
    const lead = o.offplan ? 2 : 6; // infra months before sales start (off-plan needs Wafi licence)
    const queue = ph.map((a, i) => ({ i, left: a.slice().sort((x, y) => (y.corner - x.corner) || (x.t === 'com') - (y.t === 'com')), start: null, n: a.length }));
    queue[0].start = o.appr + lead;
    const spendInfra = (qi, s) => { const amt = infraT * (phArea[qi] / Math.max(1, R.sellA)); const st = Math.max(o.appr, s - lead), dur = 6; for (let m = st; m < st + dur && m < months; m++) cf[m] -= amt / dur; };
    spendInfra(0, queue[0].start);
    let sold = 0, lastM = 0;
    for (let m = 0; m < months; m++) {
      let cap = Math.max(1, Math.round(o.abs * k.abs));
      for (const qq of queue) {
        if (qq.start === null || m < qq.start) continue;
        while (cap > 0 && qq.left.length) {
          const p = qq.left.shift(); const up = Math.pow(1 + o.uplift / 100, qq.i); const disc = (o.offplan && m < qq.start + lead) ? 0.92 : 1;
          const v = p.area * p.ppm * up * disc * k.price; rev[m] += v; cf[m] += v * (1 - o.sales / 100); cap -= p.t === 'com' ? 2 : 1; sold++; lastM = m;
        }
        const next = queue[qq.i + 1];
        if (next && next.start === null && (qq.n - qq.left.length) >= 0.6 * qq.n) { next.start = m + lead; spendInfra(next.i, next.start); }
      }
      if (sold >= R.plots.length) break;
    }
    const r = Math.pow(1 + o.disc / 100, 1 / 12) - 1;
    const pv = cf.reduce((s, v, m) => s + v / Math.pow(1 + r, m), 0);
    let cum = 0, peak = 0, payback = null; cf.forEach((v, m) => { cum += v; if (cum < peak) peak = cum; if (payback === null && m > o.appr && cum > 0) payback = m; });
    const totalRev = rev.reduce((a, b) => a + b, 0), totalCost = -cf.reduce((a, b) => a + Math.min(0, b), 0);
    const irr = irrOf([-landV, ...cf.slice(0, lastM + 1)]);
    const wTime = rev.reduce((s, v, m) => s + v * m, 0) / Math.max(1, totalRev);
    return { cf: cf.slice(0, lastM + 2), rev, pv, peak: -peak, payback, totalRev, totalCost, net: cf.reduce((a, b) => a + b, 0), irr, months: lastM + 1, landV, wTime, infraT };
  }
  function irrOf(c) { const f = r => c.reduce((s, v, i) => s + v / Math.pow(1 + r, i), 0); let lo = -0.05, hi = 0.2; if (f(lo) * f(hi) > 0) return null; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; (f(lo) * f(m) <= 0) ? hi = m : lo = m; } const mth = (lo + hi) / 2; return Math.pow(1 + mth, 12) - 1; }
  function scenarios(R, o) {
    const C = cashflow(R, o), Cs = cashflow(R, o, { price: 0.85, cost: 1.15, abs: 0.7 });
    const landV = C.landV, rY = o.disc / 100;
    const A0 = { k: 'A', name: 'بيع الأرض خام الآن', pv: landV * 0.975, note: 'سيولة فورية بلا مخاطرة، لكنك تترك قيمة التطوير للمشتري.' };
    let feePV = 0; for (let y = 0; y < o.hold; y++) feePV += landV * Math.pow(1 + o.apprec / 100, y) * o.fee / 100 / Math.pow(1 + rY, y);
    const B = { k: 'B', name: `الاحتفاظ بها ${o.hold} سنوات`, pv: landV * Math.pow(1 + o.apprec / 100, o.hold) * 0.975 / Math.pow(1 + rY, o.hold) - feePV, note: `رأس مال مجمّد ${o.hold} سنوات + رسوم أراضٍ بيضاء تقديرية ${fmt(feePV)} ر.س بقيمتها الحالية.` };
    const Cc0 = 0; const Cc = { k: 'C', name: 'تقسيم وتطوير ذاتي على 3 مراحل', pv: C.pv, note: `أقصى تمويل تحتاجه ${money(C.peak)} ر.س${C.peak > o.cash ? ` (أعلى من سيولتك المتاحة ${money(o.cash)})` : ''}، وتصريف خلال ${C.months} شهر تقريباً.` };
    if (o.shareAuto) o.share = Math.max(40, Math.min(75, Math.round((1 - Math.max(1.4 * C.totalCost / Math.max(1, C.totalRev), 0.25)) * 100)));
    const sh = o.share / 100; const r = Math.pow(1 + rY, 1 / 12) - 1;
    const dPV = C.rev.reduce((s, v, m) => s + v * sh / Math.pow(1 + r, m), 0);
    const devProfit = C.totalRev * (1 - sh) - C.totalCost; const devMargin = devProfit / Math.max(1, C.totalCost);
    const Dd = { k: 'D', name: `شراكة تطوير (${o.share}% من المبيعات لك)`, pv: dPV, note: `صفر تمويل منك. المطوّر يأخذ ${100 - o.share}% من المبيعات (${money(C.totalRev * (1 - sh))} ر.س) مقابل تمويل البنية والتسويق والمخاطرة.`, devMargin, devProfit };
    const list = [A0, B, Cc, Dd];
    const stress = { pv: Cs.pv, ok: Cs.pv > A0.pv };
    let best = list.slice().sort((a, b) => b.pv - a.pv)[0];
    if (best.k === 'C' && (C.peak > o.cash || !stress.ok)) best = Dd.pv > A0.pv ? Dd : A0;
    if (best.k === 'D' && devMargin < 0.15) best = C.pv > A0.pv && C.peak <= o.cash ? Cc : A0;
    return { list, C, Cs, stress, best, devMargin, devProfit };
  }

  /* ---------- run + draw ---------- */
  function run() {
    const L = land(); const t0 = performance.now();
    const R = subdivide(L, S.o); const F = scenarios(R, S.o);
    S.result = { R, F, ms: Math.round(performance.now() - t0) };
    drawPlan(R); renderResults(); track('raw_plan', { land: L.id, plots: R.plots.length });
  }
  function drawPlan(R) {
    const feats = R.plots.map(p => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[p.r[0], p.r[1]], [p.r[2], p.r[1]], [p.r[2], p.r[3]], [p.r[0], p.r[3]], [p.r[0], p.r[1]]].map(R.back)] }, properties: { t: p.t, ph: p.ph } }));
    R.svc.forEach(v => feats.push({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[v.r[0], v.r[1]], [v.r[2], v.r[1]], [v.r[2], v.r[3]], [v.r[0], v.r[3]], [v.r[0], v.r[1]]].map(R.back)] }, properties: { t: v.t, ph: 0 } }));
    A.map.getSource('pl').setData({ type: 'FeatureCollection', features: feats });
    setRaw(true);
  }
  function setRaw(active) {
    const fs = lands().map(l => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[...l.pts, l.pts[0]]] }, properties: { active: active && l.id === S.landId, id: l.id } }));
    const L = land(); const a = L.pts[S.front % L.pts.length], b = L.pts[(S.front + 1) % L.pts.length];
    fs.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: [a, b] }, properties: { front: true } });
    A.map.getSource('raw').setData({ type: 'FeatureCollection', features: fs });
    if (!A.map.getLayer('raw-front')) A.map.addLayer({ id: 'raw-front', type: 'line', source: 'raw', filter: ['==', ['get', 'front'], true], paint: { 'line-color': '#E0A36B', 'line-width': 6, 'line-opacity': 0.9 } }, 'pl-3d');
  }
  function flyLand() { stopSpin(); flyBounds(land().pts, { pitch: 52, bearing: -12, duration: 1500 }); }
  function leave() { if (!A.map || !A.map.getSource('pl')) return; A.map.getSource('pl').setData({ type: 'FeatureCollection', features: [] }); A.map.getSource('raw').setData({ type: 'FeatureCollection', features: [] }); drawCancel(); }

  /* ---------- drawing ---------- */
  function drawStart() { A.drawing = true; S.pts = []; A.map.doubleClickZoom.disable(); hint('اضغط على حدود أرضك نقطة نقطة، ثم اضغط مرتين للإنهاء'); updDraw(); if (IS_MOBILE()) setSheet('peek'); }
  function drawClick(e) { S.pts.push([+e.lngLat.lng.toFixed(7), +e.lngLat.lat.toFixed(7)]); updDraw(); if (S.pts.length >= 3) hint(`${S.pts.length} نقاط · اضغط مرتين أو <button class="btn p s" id="drawDone">إنهاء</button>`); }
  function drawFinish() {
    if (S.pts.length < 3) { toast('نحتاج 3 نقاط على الأقل'); return; }
    const pts = S.pts.slice(); drawCancel();
    let best = 0, bl = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; const l = Math.hypot((q[0] - p[0]) * 103000, (q[1] - p[1]) * 111320); if (l > bl) { bl = l; best = i; } });
    S.custom = { id: 'custom', name: 'أرضي (مرسومة)', pts, rawPpm: S.o.rawPpm, note: 'حدود رسمتها على الخريطة' }; S.landId = 'custom'; S.front = best;
    run(); setSheet('half');
  }
  function drawCancel() { A.drawing = false; if (A.map) { A.map.doubleClickZoom.enable(); if (A.map.getSource('draw')) A.map.getSource('draw').setData({ type: 'FeatureCollection', features: [] }); } const h = document.getElementById('dhint'); h && h.remove(); }
  function updDraw() { const f = S.pts.map(p => ({ type: 'Feature', geometry: { type: 'Point', coordinates: p }, properties: {} })); if (S.pts.length >= 2) f.push({ type: 'Feature', geometry: S.pts.length >= 3 ? { type: 'Polygon', coordinates: [[...S.pts, S.pts[0]]] } : { type: 'LineString', coordinates: S.pts }, properties: {} }); A.map.getSource('draw').setData({ type: 'FeatureCollection', features: f }); }
  function hint(h) { let el = document.getElementById('dhint'); if (!el) { el = document.createElement('div'); el.id = 'dhint'; el.className = 'drawing-hint glass'; document.body.appendChild(el); } el.innerHTML = h + ' <button class="btn o s" id="drawX">إلغاء</button>'; }
  document.addEventListener('click', e => { if (e.target.id === 'drawDone') drawFinish(); if (e.target.id === 'drawX') drawCancel(); });

  /* ---------- UI ---------- */
  const fld = (id, label, val, min, max, step, unit) => `<label class="fld">${label}</label><div class="range"><input type="range" data-o="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output>${N(fmt(val))}${unit ? ' ' + unit : ''}</output></div>`;
  function render(b, enter) { S.enter = !!enter;
    const o = S.o, L = land();
    b.innerHTML = `<span class="cobrand">كُن × تقصي</span><div class="h">حوّل أرضك الخام إلى مخطط مربح</div>
      <p class="sub">ثلاث خطوات: اختر الأرض، راجع الأسعار، واستلم التوصية والدراسة جاهزة للطباعة.</p>
      <div class="step"><span class="n">1</span><div style="flex:1"><b>اختر الأرض</b><div class="chips" style="margin-top:6px">
        ${lands().map(l => `<button class="chip ${l.id === S.landId ? 'on' : ''}" data-land="${l.id}">${esc(l.name)}</button>`).join('')}
        <button class="chip x" id="drawBtn">✎ ارسم حدود أرضك</button></div>
        <div class="sub" style="margin-top:6px">${esc(L.note || '')} · الواجهة على الطريق باللون البرتقالي <button class="chip" id="frontBtn" style="padding:2px 9px">غيّر الواجهة</button></div></div></div>
      <div class="step"><span class="n">2</span><div style="flex:1"><b>راجع الأسعار</b>
        <div class="chips" style="margin-top:8px">${[['low', 'سوق هادئ'], ['mid', 'متوازن'], ['high', 'سوق نشط']].map(v => `<button class="chip ${(S.preset || 'mid') === v[0] ? 'on' : ''}" data-pre="${v[0]}">${v[1]}</button>`).join('')}</div>
        ${fld('rawPpm', 'قيمة المتر خام اليوم (ر.س)', o.rawPpm, 150, 2000, 10)}
        ${fld('resPpm', 'سعر المتر السكني بعد التطوير (ر.س)', o.resPpm, 500, 5000, 10)}
        ${fld('comPpm', 'سعر المتر التجاري بعد التطوير (ر.س)', o.comPpm, 800, 8000, 50)}
        <label class="fld">مقاس القطعة السكنية</label><select class="inp" data-o="plot">${['20x30', '25x30', '20x25', '15x30'].map(v => `<option ${o.plot === v ? 'selected' : ''} value="${v}">${v.replace('x', '×')} م (${v.split('x').reduce((a, b) => a * b)} م²)</option>`).join('')}</select>
        <button class="chip" id="advBtn" style="margin-top:12px">${S.adv ? 'إخفاء' : 'إظهار'} الإعدادات المتقدمة</button>
        <div ${S.adv ? '' : 'hidden'}>
          <div class="chips" style="margin-top:10px"><button class="chip ${o.com ? 'on' : ''}" data-tgo="com">واجهة تجارية على الطريق</button><button class="chip ${o.offplan ? 'on' : ''}" data-tgo="offplan">بيع على الخارطة (ترخيص وافي)</button></div>
          <label class="fld">عرض الشوارع: محلي / تجميعي / محوري</label><div class="row">
            <select class="inp" data-o="localW">${[12, 15, 20].map(v => `<option ${o.localW == v ? 'selected' : ''}>${v}</option>`).join('')}</select>
            <select class="inp" data-o="collW">${[20, 25, 30].map(v => `<option ${o.collW == v ? 'selected' : ''}>${v}</option>`).join('')}</select>
            <select class="inp" data-o="spineW">${[30, 36, 40].map(v => `<option ${o.spineW == v ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
          ${fld('svcPct', 'نسبة الخدمات والحدائق من المساحة %', o.svcPct, 5, 20, 1)}
          ${fld('infra', 'تكلفة البنية التحتية لكل م² إجمالي (ر.س)', o.infra, 60, 400, 5)}
          ${fld('appr', 'مدة الاعتماد والتصاميم (شهر)', o.appr, 3, 24, 1)}
          ${fld('abs', 'سرعة البيع (قطعة/شهر)', o.abs, 2, 40, 1)}
          ${fld('uplift', 'رفع السعر بين المراحل %', o.uplift, 0, 20, 1)}
          ${fld('share', 'حصتك في الشراكة من المبيعات % (تُحسب تلقائياً بشكل عادل للطرفين حتى تغيّرها)', o.share, 30, 85, 1)}
          ${fld('cash', 'السيولة المتاحة لك للتطوير (ر.س)', o.cash, 0, 200000000, 1000000)}
          <label class="fld">رسوم الأراضي البيضاء السنوية لموقعك</label><select class="inp" data-o="fee">${[0, 2.5, 5, 7.5, 10].map(v => `<option ${o.fee == v ? 'selected' : ''} value="${v}">${v ? v + '% من قيمة الأرض' : 'لا تنطبق'}</option>`).join('')}</select>
          ${fld('disc', 'معدل الخصم (تكلفة الفرصة) %', o.disc, 6, 25, 1)}
        </div>
        <button class="btn p w" id="runBtn" style="margin-top:16px">أعد حساب التقسيم</button></div></div>
      <div class="step"><span class="n">3</span><div style="flex:1"><b>التوصية والدراسة</b><div class="sub">تتحدث تلقائياً مع كل تغيير.</div></div></div>
      <div id="plRes"></div>`;
    $$('[data-pre]', b).forEach(x => x.onclick = () => { const k = { low: [0.9, 0.75], mid: [1, 1], high: [1.1, 1.25] }[x.dataset.pre]; if (!S.base) S.base = { resPpm: S.o.resPpm, comPpm: S.o.comPpm, abs: S.o.abs }; S.preset = x.dataset.pre; S.o.resPpm = Math.round(S.base.resPpm * k[0] / 10) * 10; S.o.comPpm = Math.round(S.base.comPpm * k[0] / 50) * 50; S.o.abs = Math.max(2, Math.round(S.base.abs * k[1])); render(b); run(); });
    $$('[data-land]', b).forEach(x => x.onclick = () => { S.landId = x.dataset.land; S.front = 0; const L2 = land(); if (L2.rawPpm) S.o.rawPpm = L2.rawPpm; render(b); flyLand(); run(); });
    $('#drawBtn', b).onclick = drawStart;
    $('#frontBtn', b).onclick = () => { S.front = (S.front + 1) % land().pts.length; run(); };
    $('#advBtn', b).onclick = () => { S.adv = !S.adv; render(b); if (S.result) renderResults(); };
    $('#runBtn', b).onclick = () => { run(); flyLand(); };
    $$('[data-tgo]', b).forEach(x => x.onclick = () => { S.o[x.dataset.tgo] = !S.o[x.dataset.tgo]; x.classList.toggle('on'); run(); });
    $$('[data-o]', b).forEach(x => {
      const ev = x.tagName === 'SELECT' ? 'change' : 'input';
      x.addEventListener(ev, () => { const k = x.dataset.o; if (k === 'share') S.o.shareAuto = false; if (['resPpm', 'comPpm', 'abs'].includes(k)) { S.base = null; S.preset = 'mid'; } S.o[k] = x.tagName === 'SELECT' && k === 'plot' ? x.value : +x.value; if (x.nextElementSibling && x.nextElementSibling.tagName === 'OUTPUT') x.nextElementSibling.innerHTML = N(fmt(+x.value)); clearTimeout(S._t); S._t = setTimeout(run, 160); });
    });
    if (A.map && A.map.getSource && A.map.getSource('pl')) { setRaw(!!S.result); if (!S.result) { flyLand(); setTimeout(run, 400); } else { drawPlan(S.result.R); renderResults(); if (S.enter) flyLand(); } }
  }
  function renderResults() {
    const el = document.getElementById('plRes'); if (!el || !S.result) return;
    const { R, F } = S.result, o = S.o; const C = F.C;
    const ha = R.gross / 10000; const nCom = R.plots.filter(p => p.t === 'com').length, nMix = R.plots.filter(p => p.t === 'mix').length;
    const sellPct = R.sellA / R.gross * 100, svcPct = R.svcA / R.gross * 100, stPct = 100 - sellPct - svcPct;
    const best = F.best; const maxPV = Math.max(...F.list.map(s => s.pv));
    const avgMonthsFrozen = Math.round(C.wTime);
    const rawS = F.list.find(s => s.k === 'A'), gain = best.pv - rawS.pv;
    el.innerHTML = `<div class="verdict"><span class="k">التوصية لأرضك</span><h3>${best.name}</h3>
      <p>قيمتها الحالية لك <b>${N(money(best.pv))} ر.س</b>${gain > 0 ? `، أعلى بـ ${N(money(gain))} ر.س (${N(Math.round(gain / rawS.pv * 100) + '%')}) من بيعها خام اليوم.` : '.'}</p>
      <button class="btn p w" id="plRep0">افتح الدراسة الكاملة</button></div>
    <div class="sec"><div class="sec-t"><span>المقترح لأرض ${N(fmt(ha))} هكتار (${N(fmt(R.gross))} م²)</span></div>
      <div class="kpis"><div class="kpi t"><b>${N(R.plots.length)}</b><span>قطعة (${N(nCom)} تجاري${nMix ? ' · ' + N(nMix) + ' سكني تجاري' : ''})</span></div>
      <div class="kpi"><b>${N(sellPct.toFixed(1) + '%')}</b><span>قابل للبيع</span></div><div class="kpi g"><b>${N(money(C.totalRev))}</b><span>إيراد البيع المتوقع</span></div>
      <div class="kpi"><b>${N((C.totalRev / C.landV).toFixed(2) + '×')}</b><span>مضاعف قيمة الأرض</span></div><div class="kpi"><b>${C.irr !== null ? N(Math.round(C.irr * 100) + '%') : '—'}</b><span>العائد السنوي على المال المستثمر</span></div><div class="kpi"><b>${N(C.months)}</b><span>شهر حتى آخر قطعة</span></div></div>
      <div class="sec"><div class="bar" style="height:10px"><i style="width:${sellPct}%;background:#12A596"></i><i style="width:${svcPct}%;background:#2f8a57"></i><i style="width:${stPct}%;background:#3a4649"></i></div>
      <div class="keys" style="margin-top:6px"><span><i style="background:#12A596"></i>قطع ${N(sellPct.toFixed(0) + '%')}</span><span><i style="background:#2f8a57"></i>خدمات وحدائق ${N(svcPct.toFixed(0) + '%')}</span><span><i style="background:#3a4649"></i>شوارع وارتدادات ${N(stPct.toFixed(0) + '%')}</span></div></div></div>
    <div class="sec"><div class="sec-t">4 طرق للتصرف في الأرض</div><p class="note" style="margin:0 0 8px">الأرقام بالقيمة الحالية: كل ما ستستلمه مستقبلاً محسوباً بسعر اليوم.</p><div class="scen">
      ${F.list.map(s => `<div class="s ${s.k === best.k ? 'best' : ''}"><h5><span>${s.k === best.k ? '★ ' : ''}${s.name}</span><span class="v">${N(money(s.pv))}</span></h5>
        <div class="bar" style="height:5px;margin-top:6px"><i style="width:${Math.max(3, s.pv / maxPV * 100)}%;background:${s.k === best.k ? '#5FE3D2' : '#4b5d61'}"></i></div><p>${s.note}</p></div>`).join('')}
      <div class="s" style="border-style:dashed"><h5><span>اختبار الضغط للتطوير الذاتي</span><span class="v ${F.stress.ok ? 'ok' : 'warn'}">${N(money(F.stress.pv))}</span></h5><p>لو نزلت الأسعار 15% وزادت التكاليف 15% وتباطأ البيع 30%: ${F.stress.ok ? 'يبقى أفضل من بيعها خام. المشروع يتحمل الصدمة.' : 'يصير أقل من بيعها خام. لا تطوّر ذاتياً بدون شريك أو بيع على الخارطة.'}</p></div>
    </div></div>
    <div class="sec"><div class="sec-t">التدفق النقدي التراكمي للتطوير الذاتي</div>${chart(C.cf)}</div>
    <div class="sec brain"><h4>✦ خطة كُن الموصى بها</h4><ul>${strategy(R, F, o).map(t => `<li>${t}</li>`).join('')}</ul></div>
    <div class="sec"><div class="sec-t">فحص الاشتراطات (تقديري)</div><ul class="list" style="list-style:none">${checks(R, o).map(c => `<li class="item" style="grid-template-columns:22px 1fr;cursor:default"><span class="${c[0] ? 'ok' : 'warn'}">${c[0] ? '✓' : '!'}</span><span style="font-size:13px">${c[1]}</span></li>`).join('')}</ul></div>
    <div class="actions"><button class="btn p" id="plRep">افتح الدراسة الكاملة</button><button class="btn o" id="plInv">نسخة المستثمر</button><button class="btn o" id="plShare">نسخ رابط الأداة</button><button class="btn o" id="plTop">منظر علوي</button></div>
    <p class="note">كل الأرقام تقديرية للعرض وتعتمد على مدخلاتك. التقسيم النهائي يعتمده مكتب هندسي مرخّص وفق دليل تخطيط المخططات واشتراطات الأمانة، ويُراجع قبل أي قرار استثماري.</p>`;
    $('#plRep').onclick = $('#plRep0').onclick = () => Report.openPlan(S.result, S.o, land(), 'owner');
    $('#plInv').onclick = () => Report.openPlan(S.result, S.o, land(), 'investor');
    $('#plShare').onclick = () => copy(location.origin + location.pathname + '#raw', 'نسخنا الرابط');
    $('#plTop').onclick = () => A.map.easeTo({ pitch: 0, bearing: 0, duration: 900 });
  }
  function chart(cf) {
    const W = 360, H = 130, pad = 22; let cum = 0; const pts = cf.map(v => (cum += v));
    const mn = Math.min(0, ...pts), mx = Math.max(0, ...pts); const sx = i => pad + i / Math.max(1, pts.length - 1) * (W - pad * 2), sy = v => H - pad - (v - mn) / Math.max(1, mx - mn) * (H - pad * 2);
    const d = pts.map((v, i) => (i ? 'L' : 'M') + sx(i).toFixed(1) + ' ' + sy(v).toFixed(1)).join(' ');
    const zi = pts.findIndex((v, i) => i > 3 && v > 0);
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="منحنى التدفق النقدي">
      <line x1="${pad}" x2="${W - pad}" y1="${sy(0)}" y2="${sy(0)}" stroke="rgba(233,244,242,.25)" stroke-dasharray="3 3"/>
      <path d="${d} L ${sx(pts.length - 1)} ${sy(0)} L ${sx(0)} ${sy(0)} Z" fill="rgba(18,165,150,.12)"/>
      <path d="${d}" fill="none" stroke="#5FE3D2" stroke-width="2"/>
      <text x="${W - pad}" y="${sy(mn) + 14}" fill="#9AB3B0" font-size="10" text-anchor="start">أقصى تمويل ${money(-mn)}</text>
      ${zi > 0 ? `<circle cx="${sx(zi)}" cy="${sy(0)}" r="4" fill="#D6C08F"/><text x="${sx(zi)}" y="${sy(0) - 8}" fill="#D6C08F" font-size="10" text-anchor="middle">استرداد ش${zi}</text>` : ''}
      <text x="${pad}" y="${sy(mx) - 4}" fill="#E9F4F2" font-size="10" text-anchor="end">${money(mx)}</text>
      <text x="${W / 2}" y="${H - 4}" fill="#6f8a87" font-size="9.5" text-anchor="middle">الأشهر →</text></svg>`;
  }
  function strategy(R, F, o) {
    const C = F.C, b = F.best, out = [];
    const nP1 = R.plots.filter(p => p.ph === 1).length;
    if (b.k === 'C') out.push(`طوّر بنفسك على 3 مراحل: ابدأ بـ ${nP1} قطعة على الواجهة والتجاري، فإيرادها يموّل المرحلتين التاليتين ويخفض أقصى تمويل إلى ${money(C.peak)} ر.س.`);
    if (b.k === 'D') out.push(`ادخل شراكة تطوير بحصة ${o.share}% من المبيعات: قيمتك الحالية ${money(b.pv)} بدون أي تمويل منك، والمطوّر يربح ${money(F.devProfit)} صافي فيبقى ملتزماً. اربط حصته بمعالم زمنية وحد أدنى لسعر البيع في العقد.`);
    if (b.k === 'A') out.push('الأرقام الحالية لا تبرر التطوير: الفرق بين سعر الخام وسعر التطوير لا يغطي التكلفة والمخاطرة. بِع خام أو أعد التفاوض على الأسعار.');
    if (b.k === 'B') out.push('الاحتفاظ يتفوق فقط لو ما عليك رسوم أراضٍ بيضاء وتوقعت ارتفاعاً قوياً. راجع هذا الافتراض كل 6 أشهر.');
    out.push(`سلّم الأسعار: كل مرحلة أغلى بـ ${o.uplift}% من التي قبلها. اعرض الدفعة الأولى بسعر يجذب الطلب، فالمبيع المبكر هو أقوى إعلان للمرحلة التالية.`);
    if (o.com) out.push('لا تبع كل القطع التجارية في المرحلة الأولى: احتفظ بقطعتين للتأجير الطويل أو الشراكة مع علامة معروفة، فوجودها يرفع سعر المتر السكني حولها.');
    out.push(`رأس المال يتحرر تدريجياً: متوسط مدة تجميد القيمة ${Math.round(C.wTime)} شهر بدل تجميد الأرض كاملة${o.fee ? `، وتتجنب رسوم أراضٍ بيضاء تقديرية ${money(F.C.landV * o.fee / 100)} ر.س سنوياً` : ''}.`);
    if (!o.offplan) out.push('سرّع السيولة بالبيع على الخارطة عبر ترخيص «وافي»: يبدأ البيع قبل اكتمال البنية مع حماية حساب الضمان للمشترين (فعّلها من الإعدادات المتقدمة وقارن).');
    out.push('اعرض المخطط على «أطلس كُن» من أول يوم: كل قطعة برابطها وتقريرها، وطلبات المشترين تحدد تسعير المرحلة التالية بالبيانات لا بالتخمين.');
    return out;
  }
  function checks(R, o) {
    const sell = R.sellA / R.gross * 100; const [W, D] = o.plot.split('x').map(Number);
    return [
      [sell >= 52 && sell <= 70, `نسبة القابل للبيع ${sell.toFixed(1)}% (المعتاد في المخططات السكنية تقريباً 55-67%)`],
      [o.svcPct >= 7, `الخدمات والحدائق ${(R.svcA / R.gross * 100).toFixed(1)}% من المساحة. النسبة النظامية تحددها الأمانة حسب حجم المخطط`],
      [o.localW >= 15, `الشوارع المحلية ${o.localW}م والتجميعية ${o.collW}م والمحورية ${o.spineW}م`],
      [W * D >= 375, `مساحة القطعة ${W * D} م²: تأكد من الحد الأدنى في الكود العمراني للمدينة`],
      [true, 'المساجد موزعة بحيث لا تبعد أي قطعة أكثر من 450م تقريباً (5-6 دقائق مشي)'],
      [!o.offplan, o.offplan ? 'البيع على الخارطة يحتاج ترخيص وافي وحساب ضمان' : 'البيع بعد اكتمال البنية لكل مرحلة (لا يحتاج وافي)'],
    ];
  }
  function useLand(pts, name) { let best = 0, bl = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; const l = Math.hypot((q[0] - p[0]) * 103000, (q[1] - p[1]) * 111320); if (l > bl) { bl = l; best = i; } }); S.custom = { id: 'custom', name, pts, rawPpm: S.o.rawPpm, note: 'من حدود أرضك في «أرضي»' }; S.landId = 'custom'; S.front = best; S.result = null; }
  return { useLand, render, leave, drawClick, drawFinish, drawCancel, run, S, strategy, checks };
})();

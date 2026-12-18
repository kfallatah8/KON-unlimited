/* KON Atlas · printable reports (plot report + raw-land study). Print → "Save as PDF". */
'use strict';
window.Report = (() => {
  const today = () => new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' });
  const dms = (v, pos, neg) => { const s = v >= 0 ? pos : neg; v = Math.abs(v); const d = Math.floor(v), m = Math.floor((v - d) * 60), sec = ((v - d - m / 60) * 3600).toFixed(1); return `${d}°${m}′${sec}″${s}`; };
  function qr(url) { try { const q = qrcode(0, 'M'); q.addData(url); q.make(); return q.createDataURL(4, 2); } catch (e) { return ''; } }
  function snap() { return new Promise(res => { const m = A.map; const done = () => { try { res(m.getCanvas().toDataURL('image/jpeg', 0.86)); } catch (e) { res(null); } }; if (m.loaded() && !m.isMoving()) setTimeout(done, 150); else m.once('idle', () => setTimeout(done, 120)); setTimeout(() => res(null), 6000); }); }
  function locator(p) {
    const all = A.plots; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; all.forEach(q => q.corners.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }));
    const W = 320, H = 230, k = Math.min((W - 20) / ((x1 - x0) * 0.928), (H - 20) / (y1 - y0)); const tx = x => 10 + (x - x0) * 0.928 * k, ty = y => H - 10 - (y - y0) * k;
    const poly = (q, fill, st) => `<polygon points="${q.corners.map(([x, y]) => tx(x).toFixed(1) + ',' + ty(y).toFixed(1)).join(' ')}" fill="${fill}" stroke="${st || '#fff'}" stroke-width="${st ? 2 : .4}"/>`;
    const svc = A.data.services.features.map(f => `<polygon points="${f.geometry.coordinates[0].map(([x, y]) => tx(x).toFixed(1) + ',' + ty(y).toFixed(1)).join(' ')}" fill="${{ park: '#9fd8b2', mosque: '#e3d6ae', school: '#b8cdea' }[f.properties.type]}"/>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;border:1px solid #d6e0df;border-radius:8px;background:#eef2f1">${svc}${all.map(q => q.id === p.id ? '' : poly(q, q.status === 'sold' ? '#c9d2d1' : '#d7ecea')).join('')}${poly(p, '#12A596', '#0c1c1e')}
      <g transform="translate(${W - 16},18)"><path d="M0 -10 L4 4 L0 1 L-4 4Z" fill="#0c1c1e"/></g></svg>`;
  }
  function comps(p) {
    return A.plots.filter(q => q.id !== p.id && q.kind === p.kind && Math.abs(q.area - p.area) / p.area < 0.3)
      .map(q => ({ q, d: Math.hypot((q.lon - p.lon) * 103000, (q.lat - p.lat) * 111320) })).sort((a, b) => a.d - b.d).slice(0, 5);
  }
  function shell(inner, link, title, x = {}) {
    const el = $('#report'); const keep = x.aud && !el.hidden ? el.scrollTop : 0; el.hidden = false;
    el.innerHTML = `<div class="rbar"><b style="font-family:var(--fh)">${title}</b>${x.aud ? `<div class="rb-aud" role="tablist"><button class="${x.aud === 'owner' ? 'on' : ''}" data-aud="owner">للمالك</button><button class="${x.aud === 'investor' ? 'on' : ''}" data-aud="investor">للمستثمر</button></div>` : ''}<div class="row" style="flex:0 0 auto">
      <button class="btn p s" id="rPrint">حفظ PDF</button>${x.wa ? `<a class="btn o s" id="rWa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(x.wa)}">واتساب</a>` : ''}${link ? `<button class="btn o s" id="rLink">نسخ الرابط</button>` : ''}<button class="btn o s" id="rClose">إغلاق</button></div></div>
      <div class="paper">${inner}</div>`;
    el.scrollTop = keep;
    $('#rPrint').onclick = () => { track('report_pdf'); window.print(); };
    if (link) $('#rLink').onclick = () => copy(link, 'نسخنا رابط التقرير');
    el.querySelectorAll('[data-aud]').forEach(b => b.onclick = () => x.onAud(b.dataset.aud));
    $('#rClose').onclick = close;
  }
  function close() { $('#report').hidden = true; if (/^#r=/.test(location.hash)) history.replaceState(null, '', '#p=' + (A.selected || '')); }

  async function open(id) {
    const p = A.byId[id]; if (!p) return;
    if (A.selected !== id) select(id);
    toast('نجهّز التقرير…');
    A.map.setFilter('env', ['==', ['get', 'id'], id]);
    await new Promise(r => setTimeout(r, 1800));
    const img = await snap(); if (!A.build) A.map.setFilter('env', ['==', ['get', 'id'], id]);
    const link = linkFor(id, true); history.replaceState(null, '', '#r=' + id);
    const ai = advisor(p); const plan = A.data.plan; const cmp = comps(p);
    const avg = p.kind === 'com' ? A.avgCom : A.avgPpm;
    const same = A.plots.filter(q => q.kind === p.kind); const rank = same.filter(q => q.price < p.price).length / same.length * 100;
    const build = p.gfa * (p.kind === 'com' ? 2300 : 2100);
    const m = store('match'); const ms = m ? matchScore(p, m) : null;
    const g = (t, v) => `<div><span>${t}</span><b>${v}</b></div>`;
    const inner = `
    <div class="pg">
      <div class="r-head"><div><span class="r-tag">تقرير قطعة · أطلس كُن</span><h1>قطعة ${p.id} · ${esc(plan.name)}</h1>
        <div class="k">${esc(plan.tag)} · رقم المخطط ${esc(plan.number)} · ${today()}</div></div>
        <div class="r-qr"><img src="${qr(link)}" alt="رمز QR لرابط القطعة">افتح القطعة ثلاثية الأبعاد</div></div>
      <div class="r-grid">${g('السعر الإجمالي', fmt(p.total) + ' ر.س')}${g('سعر المتر', fmt(p.price) + ' ر.س')}${g('المساحة', fmt(p.area) + ' م²')}${g('الحالة', STATUS[p.status])}
        ${g('الاستخدام', p.usage)}${g('أعرض شارع', p.streetMax + ' م')}${g('الواجهة', p.facing)}${g('مسطح البناء التقديري', fmt(p.gfa) + ' م²')}</div>
      <div class="r-sec r-two"><div><h3>الموقع على المخطط</h3>${img ? `<img class="r-map" src="${img}" alt="صورة ثلاثية الأبعاد للقطعة">` : locator(p)}</div>
        <div><h3>الإحداثيات الدقيقة</h3><table class="r-tbl">
          <tr><th>مركز القطعة</th><td class="num">${p.lat.toFixed(6)}, ${p.lon.toFixed(6)}</td></tr>
          <tr><th>بالدرجات</th><td class="num">${dms(p.lat, 'N', 'S')} ${dms(p.lon, 'E', 'W')}</td></tr>
          ${p.corners.map((c, i) => `<tr><th>الركن ${i + 1}</th><td class="num">${c[1].toFixed(6)}, ${c[0].toFixed(6)}</td></tr>`).join('')}
          <tr><th>خرائط قوقل</th><td><a href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}" style="color:#0f8f82">فتح الموقع</a></td></tr></table>
          <div style="margin-top:8px">${img ? locator(p) : ''}</div></div></div>
      <div class="r-sec r-two"><div><h3>الارتدادات ومسطح البناء</h3>${diagram(p, true)}</div>
        <div><h3>اشتراطات البناء</h3><table class="r-tbl">
          <tr><th>الأبعاد</th><td>${p.w}م × ${p.d}م</td></tr><tr><th>الشوارع</th><td>${p.fronts.map(f => `${f.side} ${f.w}م`).join('، ')}</td></tr>
          <tr><th>نسبة البناء</th><td>${p.coverage}%</td></tr><tr><th>الأدوار</th><td>${p.floors}</td></tr>
          <tr><th>الارتدادات</th><td>${Object.entries(p.setbacks).map(([k, v]) => `${k} ${v}م`).join('، ')}</td></tr>
          <tr><th>مسطح الدور الأرضي</th><td>${fmt(p.footprint)} م²</td></tr><tr><th>طبيعة الأرض</th><td>${p.terrain} · منسوب ${p.elev}م</td></tr><tr><th>التربة</th><td>${p.soil}</td></tr></table>
          <p class="r-note" style="margin-top:6px">مرجع الارتدادات: اشتراطات المباني السكنية (وزارة البلديات والإسكان 2024). الاشتراطات النهائية حسب الكود العمراني للبلدية ورخصة البناء.</p></div></div>
      <div class="r-foot"><span>أطلس كُن · KON Unlimited</span><span>صفحة 1 من 2</span></div>
    </div>
    <div class="pg">
      <div class="r-sec" style="margin-top:0"><h3>تحليل القيمة</h3><div class="r-grid">
        ${g('مقارنة بمتوسط المخطط', `${ai.diff <= 0 ? 'أقل' : 'أعلى'} ${Math.abs(ai.diff).toFixed(1)}%`)}${g('ترتيب السعر', `أرخص من ${Math.round(100 - rank)}% من القطع المماثلة`)}
        ${g('تكلفة البناء التقديرية', money(build) + ' ر.س')}${g('الأرض + البناء', money(build + p.total) + ' ر.س')}</div>
        <table class="r-tbl" style="margin-top:8px"><tr><th>قطع مشابهة قريبة</th><td>المساحة</td><td>ر.س/م²</td><td>الإجمالي</td><td>الحالة</td></tr>
        ${cmp.map(({ q }) => `<tr><th>قطعة ${q.id}${q.corner ? ' (زاوية)' : ''}</th><td>${fmt(q.area)}</td><td>${fmt(q.price)}</td><td>${money(q.total)}</td><td>${STATUS[q.status]}</td></tr>`).join('')}</table></div>
      <div class="r-sec r-two"><div><h3>الخدمات والقرب</h3><table class="r-tbl">
        <tr><th>الكهرباء</th><td>${p.elec}</td></tr><tr><th>المياه</th><td>${p.water}</td></tr><tr><th>الصرف</th><td>${p.sewer}</td></tr><tr><th>الألياف</th><td>${p.fiber}</td></tr>
        <tr><th>المسجد / الحديقة / المدرسة</th><td>${walk(p.dMosque)} / ${walk(p.dPark)} / ${walk(p.dSchool)} دقائق مشي</td></tr>
        ${p.landmarks.map(l => `<tr><th>${l.n}</th><td>${l.km} كم (خط مستقيم)</td></tr>`).join('')}</table></div>
        <div><h3>رأي مستشار كُن</h3><div class="r-ai"><ul>${ai.pros.map(t => `<li>${t}</li>`).join('')}${ai.cons.map(t => `<li>⚠ ${t}</li>`).join('')}</ul><p style="margin-top:6px"><b>تصلح لـ:</b> ${ai.fit.join('، ')}</p></div>
        ${ms ? `<div style="margin-top:10px;display:flex;gap:10px;align-items:center"><span class="r-score">${ms.s}%</span><span class="r-note">نسبة مطابقتها لطلبك (${m.goal}، ميزانية ${money(m.budget)}): ${ms.why.slice(0, 3).join('، ')}</span></div>` : ''}
        <div style="margin-top:8px"><b style="font-size:12px">تقبل المشاركة والتطوير:</b> ${p.partner ? 'نعم' : 'لا'} · <b style="font-size:12px">تقسيط:</b> ${p.install ? 'متاح' : 'غير متاح'}</div></div></div>
      <div class="r-sec"><h3>قبل ما تشتري (قائمة تحقق)</h3><ul class="r-check">
        <li>تحقق من الصك وأنه غير مرهون أو موقوف عبر منصة ناجز أو البورصة العقارية.</li>
        <li>تأكد أن المخطط معتمد من الأمانة وراجع رقم القطعة على المخطط المعتمد (بلدي).</li>
        <li>اطلب رقم ترخيص الإعلان «فال» من المسوّق، وتأكد من رخصة الوسيط.</li>
        <li>اسأل عن مواعيد إيصال الكهرباء والصرف كتابياً إن كانت قيد التنفيذ.</li>
        <li>اعمل فحص تربة قبل التصميم، وتأكد من الارتدادات والأدوار من مكتب هندسي.</li>
        <li>عمولة الوساطة لا تتجاوز 2.5% حسب نظام الوساطة العقارية.</li></ul></div>
      <p class="r-note" style="margin-top:12px">تنبيه: هذا تقرير استرشادي من بيانات المخطط كما أدخلها المالك، والأرقام التقديرية (تكلفة البناء، القيمة، المسافات) ليست تقييماً معتمداً ولا نصيحة استثمارية. للتقييم المعتمد استعن بمقيّم مرخّص من الهيئة السعودية للمقيّمين المعتمدين. بيانات «مخطط الواحة» تجريبية لعرض المنتج.</p>
      <div class="r-foot"><span class="num">${link}</span><span>صفحة 2 من 2</span></div>
    </div>`;
    shell(inner, link, `تقرير قطعة ${p.id}`); track('report_open', { id });
  }

  /* co-brand lockup. When the partner sends a logo file, set COBRAND.logo to its path and it replaces the wordmark. */
  const COBRAND = { name: 'تقصي', logo: '' };
  const konMark = s => `<svg viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true"><path d="M8 42l24-13 24 13-24 13z" fill="#12A596"/><path d="M8 31l24-13 24 13-24 13z" fill="#5FE3D2" opacity=".9"/><path d="M8 20l24-13 24 13-24 13z" fill="#D6C08F"/></svg>`;
  const lockup = (s = 26) => `<div class="rp-lock" aria-label="كُن × ${COBRAND.name}">${konMark(s)}<b>كُن</b><i>×</i>${COBRAND.logo ? `<img src="${COBRAND.logo}" alt="${COBRAND.name}" style="height:${s}px">` : `<b class="rp-partner">${COBRAND.name}</b>`}</div>`;
  function cfChart(cf) {
    const W = 520, H = 186, pl = 8, pr = 8, pt = 24, pb = 42, halo = 'paint-order="stroke" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"'; let cum = 0; const pts = cf.map(v => (cum += v));
    const mn = Math.min(0, ...pts), mx = Math.max(0, ...pts), sx = i => pl + i / Math.max(1, pts.length - 1) * (W - pl - pr), sy = v => H - pb - (v - mn) / Math.max(1, mx - mn) * (H - pt - pb);
    const d = pts.map((v, i) => (i ? 'L' : 'M') + sx(i).toFixed(1) + ' ' + sy(v).toFixed(1)).join(' '), lo = pts.indexOf(Math.min(...pts)), zi = pts.findIndex((v, i) => i > lo && v > 0);
    const yrs = []; for (let m = 12; m < pts.length; m += 12) yrs.push(m);
    return `<svg class="rp-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="التدفق النقدي التراكمي">
      ${yrs.map(m => `<line x1="${sx(m)}" x2="${sx(m)}" y1="${pt}" y2="${H - pb}" stroke="#e4ebea"/><text x="${sx(m)}" y="${H - 6}" font-size="10" fill="#6b8083" text-anchor="middle">سنة ${m / 12}</text>`).join('')}
      <line x1="${pl}" x2="${W - pr}" y1="${sy(0)}" y2="${sy(0)}" stroke="#9fb1b0" stroke-dasharray="4 3"/>
      <path d="${d} L ${sx(pts.length - 1)} ${sy(0)} L ${sx(0)} ${sy(0)} Z" fill="rgba(18,165,150,.13)"/><path d="${d}" fill="none" stroke="#0f8f82" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="${sx(lo)}" cy="${sy(pts[lo])}" r="4" fill="#c0573f"/><text x="${sx(lo)}" y="${sy(pts[lo]) + 17}" font-size="10.5" fill="#c0573f" text-anchor="middle" ${halo}>أقصى تمويل ${money(-pts[lo])}</text>
      ${zi > 0 ? `<circle cx="${sx(zi)}" cy="${sy(0)}" r="4" fill="#b08d3c"/><text x="${sx(zi)}" y="${sy(0) - 24}" font-size="10.5" fill="#8a6d2a" text-anchor="middle" ${halo}>استرداد كامل في الشهر ${zi}</text>` : ''}
      <circle cx="${sx(pts.length - 1)}" cy="${sy(pts[pts.length - 1])}" r="4" fill="#0f8f82"/><text x="${sx(pts.length - 1) + 4}" y="${sy(pts[pts.length - 1]) - 8}" font-size="11" font-weight="600" fill="#0c1c1e" text-anchor="start">صافي ${money(pts[pts.length - 1])}</text></svg>`;
  }
  function planSvg(R) {
    try {
      const ps = R.plots.filter(p => p.r); if (!ps.length) return '';
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; ps.forEach(({ r }) => { x0 = Math.min(x0, r[0]); x1 = Math.max(x1, r[2]); y0 = Math.min(y0, r[1]); y1 = Math.max(y1, r[3]); });
      const W = 340, H = 250, k = Math.min((W - 16) / (x1 - x0), (H - 16) / (y1 - y0)), ox = (W - (x1 - x0) * k) / 2, oy = (H - (y1 - y0) * k) / 2, col = ['#0b5f63', '#12A596', '#79d6b4'];
      return `<svg class="r-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="مخطط التقسيم المقترح" style="background:#eef3f2"><rect x="${ox - 3}" y="${oy - 3}" width="${(x1 - x0) * k + 6}" height="${(y1 - y0) * k + 6}" fill="#cfd9d8"/>${ps.map(p => `<rect x="${(ox + (p.r[0] - x0) * k).toFixed(1)}" y="${(H - oy - (p.r[3] - y0) * k).toFixed(1)}" width="${((p.r[2] - p.r[0]) * k).toFixed(1)}" height="${((p.r[3] - p.r[1]) * k).toFixed(1)}" fill="${p.t === 'com' ? '#d9a35c' : p.t === 'mix' ? '#8e7cc3' : col[(p.ph || 1) - 1]}" stroke="#fff" stroke-width=".3"/>`).join('')}</svg>`;
    } catch (e) { return ''; }
  }
  async function openPlan(res, o, L, aud) {
    aud = aud || openPlan.aud || 'owner'; openPlan.aud = aud;
    const { R, F } = res; const C = F.C, best = F.best, rawS = F.list.find(s => s.k === 'A'), part = F.list.find(s => s.k === 'D');
    if (!openPlan.img || openPlan.key !== L.id + R.plots.length) { A.map.easeTo({ pitch: 0, bearing: 0, duration: 600 }); await new Promise(r => setTimeout(r, 900)); openPlan.img = await snap(); openPlan.key = L.id + R.plots.length; }
    const img = openPlan.img, n = v => `<bdi class="num">${v}</bdi>`;
    const ph = [1, 2, 3].map(k => { const ps = R.plots.filter(p => p.ph === k); return { n: k, c: ps.length, a: ps.reduce((s, p) => s + p.area, 0), v: ps.reduce((s, p) => s + p.area * p.ppm, 0) * Math.pow(1 + o.uplift / 100, k - 1) }; }), phMax = Math.max(...ph.map(x => x.v), 1);
    const sell = R.sellA / R.gross * 100, svc = R.svcA / R.gross * 100, st = 100 - sell - svc, gain = best.pv - rawS.pv, maxPV = Math.max(...F.list.map(s => s.pv), 1);
    const d = new Date(), ref = `KT-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${R.plots.length}`;
    const stat = (t, v, s) => `<div class="rp-stat"><span>${t}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
    const head = (t, pg) => `<div class="rp-top">${lockup(22)}<div class="rp-doc"><b>${t}</b><span>${esc(L.name)} · ${n(ref)}</span></div></div>`;
    const foot = pg => `<div class="r-foot"><span>أطلس كُن × ${COBRAND.name} · دراسة أولية تقديرية</span><span>صفحة ${n(pg)} من ${n(3)}</span></div>`;
    const strat = window.Planner && Planner.strategy ? Planner.strategy(R, F, o) : [], chk = window.Planner && Planner.checks ? Planner.checks(R, o) : [];
    const verdict = aud === 'investor'
      ? `<div class="rp-verdict inv"><span class="rp-k">فرصة للمطوّر الشريك</span><h2>شراكة تطوير بدون شراء الأرض</h2><p>تدخل بالتمويل والتنفيذ والتسويق مقابل ${n(100 - o.share + '%')} من المبيعات. ربحك الصافي التقديري <b>${n(money(F.devProfit))} ر.س</b> بهامش ${n(Math.round(F.devMargin * 100) + '%')} على التكلفة، بتمويل أقصاه ${n(money(C.peak))} ر.س على مدى ${n(C.months)} شهر.</p><em class="${F.stress.ok ? 'ok' : 'warn'}">${F.stress.ok ? 'المشروع يتحمل هبوط الأسعار 15%' : 'حساس لهبوط الأسعار: اشترط البيع على الخارطة'}</em></div>`
      : `<div class="rp-verdict"><span class="rp-k">التوصية لأرضك</span><h2>${best.name}</h2><p>قيمتها الحالية لك <b>${n(money(best.pv))} ر.س</b>${gain > 0 ? `، أعلى بـ ${n(money(gain))} ر.س (${n(Math.round(gain / rawS.pv * 100) + '%')}) من بيعها خام اليوم` : ''}. ${best.note}</p><em class="${F.stress.ok ? 'ok' : 'warn'}">${F.stress.ok ? 'التطوير يتحمل اختبار الضغط' : 'التطوير الذاتي لا يتحمل اختبار الضغط'}</em></div>`;
    const points = aud === 'investor'
      ? [`الأرض ${n(fmt(R.gross))} م² تتقسم إلى ${n(R.plots.length)} قطعة، والقابل للبيع ${n(sell.toFixed(0) + '%')} من المساحة.`, `إيراد البيع المتوقع ${n(money(C.totalRev))} ر.س مقابل تكلفة تطوير ${n(money(C.totalCost))} ر.س.`, `المالك شريك بالأرض بحصة ${n(o.share + '%')} من المبيعات، فلا تدفع ثمن الأرض مقدماً.`]
      : [`أرضك تتقسم إلى ${n(R.plots.length)} قطعة، والقابل للبيع ${n(sell.toFixed(0) + '%')} من المساحة.`, `إيراد البيع المتوقع ${n(money(C.totalRev))} ر.س، أي ${n((C.totalRev / C.landV).toFixed(2) + '×')} قيمتها خام اليوم.`, best.k === 'D' ? `في الشراكة لا تدفع أي تمويل، والمطوّر يتحمل ${n(money(C.totalCost))} ر.س تكاليف.` : `أقصى تمويل تحتاجه ${n(money(C.peak))} ر.س، ويُسترد من مبيعات المرحلة الأولى.`];
    const inner = `<div class="pg rp">
      ${head('دراسة تقسيم أرض خام', 1)}
      <div class="rp-title"><div><h1>${esc(L.name)}</h1><div class="k">${n(fmt(R.gross))} م² (${n((R.gross / 10000).toFixed(1))} هكتار) · ${today()} · ${aud === 'investor' ? 'نسخة المستثمر' : 'نسخة المالك'}</div></div>
        <div class="r-qr"><img src="${qr(location.origin + location.pathname + '#raw')}" alt="QR">الدراسة التفاعلية</div></div>
      ${verdict}
      <div class="rp-stats">${stat('عدد القطع', n(R.plots.length), `${n(sell.toFixed(0) + '%')} قابل للبيع`)}${stat('إيراد البيع المتوقع', n(money(C.totalRev)), 'ر.س')}${stat('قيمة الأرض خام', n(money(C.landV)), 'ر.س')}${stat(aud === 'investor' ? 'ربح المطوّر الصافي' : 'مدة التصريف', aud === 'investor' ? n(money(F.devProfit)) : n(C.months), aud === 'investor' ? 'ر.س' : 'شهر')}</div>
      <div class="rp-two"><div>${img ? `<img class="r-map" src="${img}" alt="مخطط التقسيم المقترح">` : planSvg(R)}</div>
        <div><h3 class="rp-h">الخلاصة في ثلاث نقاط</h3><ol class="rp-points">${points.map(p => `<li>${p}</li>`).join('')}</ol>
        <h3 class="rp-h" style="margin-top:14px">توزيع مساحة الأرض</h3><div class="rp-bar"><i style="width:${sell}%;background:#12A596"></i><i style="width:${svc}%;background:#2f8a57"></i><i style="width:${st}%;background:#aab7b6"></i></div>
        <div class="rp-keys"><span><i style="background:#12A596"></i>قطع للبيع ${n(sell.toFixed(0) + '%')}</span><span><i style="background:#2f8a57"></i>خدمات وحدائق ${n(svc.toFixed(0) + '%')}</span><span><i style="background:#aab7b6"></i>شوارع ${n(st.toFixed(0) + '%')}</span></div></div></div>
      <div class="r-sec"><h3>البيع على ثلاث مراحل</h3><p class="rp-lead">كل مرحلة تموّل التي بعدها، وسعرها أعلى بـ ${n(o.uplift + '%')} من التي قبلها.</p>
        ${ph.map(x => `<div class="rp-phase"><b>المرحلة ${n(x.n)}</b><span>${n(x.c)} قطعة · ${n(fmt(x.a))} م²</span><div class="rp-bar"><i style="width:${x.v / phMax * 100}%;background:${['#0b5f63', '#12A596', '#79d6b4'][x.n - 1]}"></i></div><em>${n(money(x.v))} ر.س</em></div>`).join('')}</div>
      ${foot(1)}</div>
    <div class="pg rp">${head('الأرقام والافتراضات', 2)}
      <div class="r-sec"><h3>حركة المال شهراً بشهر (التطوير الذاتي)</h3><p class="rp-lead">الخط ينزل وقت الصرف على البنية التحتية، ثم يطلع مع المبيعات.</p>${cfChart(C.cf)}</div>
      <div class="r-sec rp-two"><div><h3>الافتراضات التي بُنيت عليها الدراسة</h3><table class="r-tbl">
          <tr><th>سعر المتر خام اليوم</th><td>${n(fmt(o.rawPpm))} ر.س</td></tr><tr><th>سعر المتر السكني بعد التطوير</th><td>${n(fmt(o.resPpm))} ر.س</td></tr><tr><th>سعر المتر التجاري بعد التطوير</th><td>${n(fmt(o.comPpm))} ر.س</td></tr>
          <tr><th>مقاس القطعة السكنية</th><td>${n(o.plot.replace('x', '×'))} م</td></tr><tr><th>عرض الشوارع</th><td>${n(o.localW)} / ${n(o.collW)} / ${n(o.spineW)} م</td></tr><tr><th>تكلفة البنية التحتية</th><td>${n(o.infra)} ر.س لكل م²</td></tr>
          <tr><th>مدة الاعتماد والتصاميم</th><td>${n(o.appr)} شهر</td></tr><tr><th>سرعة البيع</th><td>${n(o.abs)} قطعة شهرياً</td></tr><tr><th>رسوم الأراضي البيضاء</th><td>${o.fee ? n(o.fee + '%') + ' سنوياً' : 'لا تنطبق'}</td></tr><tr><th>البيع على الخارطة</th><td>${o.offplan ? 'نعم، بترخيص وافي' : 'لا'}</td></tr></table></div>
        <div><h3>فحص الاشتراطات (تقديري)</h3><ul class="rp-checks">${chk.map(c => `<li class="${c[0] ? 'ok' : 'warn'}">${c[1]}</li>`).join('')}</ul></div></div>
      <div class="r-sec"><h3>كيف يربح كل طرف</h3><table class="r-tbl">
        <tr><th>المالك</th><td>أعلى قيمة حالية، ورأس مال يتحرر على دفعات بدل تجميده</td></tr><tr><th>المطوّر الشريك</th><td>ربح صافٍ تقديري ${n(money(F.devProfit))} ر.س مقابل التمويل والتنفيذ</td></tr>
        <tr><th>المشتري</th><td>قطع بخدمات مكتملة، وكل قطعة بتقريرها ورابطها</td></tr><tr><th>المدينة</th><td>أرض بيضاء تتحول إلى حي بمساجد وحدائق وخدمات</td></tr></table></div>
      ${foot(2)}</div>
    <div class="pg rp">${head('القرار والخطوات', 3)}
      <div class="r-sec"><h3>أربع طرق للتصرف في الأرض</h3><p class="rp-lead">الأرقام بالقيمة الحالية: كل ما ستستلمه مستقبلاً محسوباً بسعر اليوم، حتى تكون المقارنة عادلة.</p>
        ${F.list.map(s => `<div class="rp-scen ${s.k === best.k ? 'best' : ''}"><div class="rp-scen-h"><b>${s.k === best.k ? '★ ' : ''}${s.name}</b><em>${n(money(s.pv))} ر.س</em></div><div class="rp-bar"><i style="width:${Math.max(2, s.pv / maxPV * 100)}%"></i></div><p>${s.note}</p></div>`).join('')}
        <div class="rp-stress ${F.stress.ok ? 'ok' : 'warn'}"><b>اختبار الضغط:</b> لو نزلت الأسعار ${n('15%')} وزادت التكاليف ${n('15%')} وتباطأ البيع ${n('30%')}، تصير قيمة التطوير الذاتي ${n(money(F.stress.pv))} ر.س. ${F.stress.ok ? 'تبقى أفضل من بيعها خام.' : 'تصير أقل من بيعها خام، فلا تطوّر بدون شريك أو بيع على الخارطة.'}</div></div>
      <div class="r-sec"><h3>الخطة الموصى بها</h3><ol class="rp-steps">${strat.slice(0, 5).map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>
      <div class="r-sec"><h3>الجدول الزمني</h3><div class="rp-time"><div><b>${n(o.appr)} شهر</b><span>اعتماد المخطط والتصاميم</span></div><div><b>المرحلة ${n(1)}</b><span>بنية تحتية وبدء البيع</span></div><div><b>الشهر ${n(C.months)}</b><span>بيع آخر قطعة</span></div></div></div>
      <div class="rp-next"><div><b>الخطوة التالية</b><span>جلسة مراجعة للدراسة على أرضك الفعلية مع فريق كُن × ${COBRAND.name}، ثم رفع المخطط لمكتب هندسي مرخّص.</span></div>${lockup(24)}</div>
      <p class="r-note" style="margin-top:10px">دراسة أولية آلية للمقارنة واتخاذ قرار مبدئي، وليست تقييماً معتمداً ولا نصيحة استثمارية. التقسيم النهائي ونسب الاستقطاع وعروض الشوارع يعتمدها مكتب هندسي مرخّص وفق اشتراطات الأمانة، والتقييم من مقيّم مرخّص. رسوم الأراضي البيضاء حسب اللائحة ونطاق تطبيقها في مدينتك.</p>
      ${foot(3)}</div>`;
    const wa = `دراسة تقسيم «${L.name}»: ${R.plots.length} قطعة، إيراد متوقع ${money(C.totalRev)} ر.س. التوصية: ${best.name}.\n${location.origin + location.pathname}#raw`;
    shell(inner, null, 'دراسة تقسيم الأرض', { wa, aud, onAud: a => openPlan(res, o, L, a) }); track('plan_report', { aud });
  }


  async function openSketch(S) {
    const r = S.res; if (!r) return;
    toast('نجهّز التقرير…');
    const b = new maplibregl.LngLatBounds(); S.bound.forEach(p => b.extend(p));
    A.map.fitBounds(b, { padding: 70, maxZoom: 19.5, pitch: 45, bearing: -20, duration: 0 });
    await new Promise(res => setTimeout(res, 1400));
    const img = await snap();
    const link = Sketch.link(); const name = S.name || 'أرضي';
    const g = (t, v) => `<div><span>${t}</span><b>${v}</b></div>`;
    const st = r.edges.filter(e => e.street);
    const svg = (() => { // plan sketch of the land with edge lengths
      const O = r.center, MLA = 111320, MLO = MLA * Math.cos(O[1] * Math.PI / 180);
      const xy = S.bound.map(([lo, la]) => [(lo - O[0]) * MLO, (la - O[1]) * MLA]); const xs = xy.map(p => p[0]), ys = xy.map(p => p[1]);
      const W = 300, H = 230, pad = 34, k = Math.min((W - 2 * pad) / (Math.max(...xs) - Math.min(...xs) || 1), (H - 2 * pad) / (Math.max(...ys) - Math.min(...ys) || 1));
      const tx = x => pad + (x - Math.min(...xs)) * k + ((W - 2 * pad) - (Math.max(...xs) - Math.min(...xs)) * k) / 2, ty = y => H - pad - (y - Math.min(...ys)) * k - ((H - 2 * pad) - (Math.max(...ys) - Math.min(...ys)) * k) / 2;
      const ins = r.inset.map(([x, y]) => [x + (0), y]); // inset is in same local frame (centroid of bound)
      const pts = a => a.map(([x, y]) => tx(x).toFixed(1) + ',' + ty(y).toFixed(1)).join(' ');
      const lbl = r.edges.map(e => { const mx = (e.a[0] + e.b[0]) / 2 + e.out[0] * 3.5 / 1, my = (e.a[1] + e.b[1]) / 2 + e.out[1] * 3.5; return `<text x="${tx(mx)}" y="${ty(my)}" font-size="9.5" text-anchor="middle" fill="${e.street ? '#b4621c' : '#4d6467'}" font-weight="${e.street ? 600 : 400}">${e.L.toFixed(2)}م${e.street ? ' · ش' + e.w : ''}</text>`; }).join('');
      return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;border:1px solid #d6e0df;border-radius:8px;background:#f6f8f7">
        ${r.edges.filter(e => e.street).map(e => `<line x1="${tx(e.a[0])}" y1="${ty(e.a[1])}" x2="${tx(e.b[0])}" y2="${ty(e.b[1])}" stroke="#F2A65A" stroke-width="6" stroke-linecap="round" opacity=".55"/>`).join('')}
        <polygon points="${pts(xy)}" fill="#e8f3f1" stroke="#0c1c1e" stroke-width="1.4"/><polygon points="${pts(ins)}" fill="none" stroke="#12A596" stroke-width="1.2" stroke-dasharray="4 3"/>
        ${lbl}<g transform="translate(${W - 16},18)"><path d="M0 -10 L4 4 L0 1 L-4 4Z" fill="#0c1c1e"/><text y="14" font-size="8" text-anchor="middle" fill="#4d6467">N</text></g></svg>`;
    })();
    const inner = `<div class="pg">
      <div class="r-head"><div><span class="r-tag">تقرير أرض · أطلس كُن</span><h1>${esc(name)}</h1>
        <div class="k">${S.usage} · ${fmt(r.area)} م² · ${today()} · حدود مطابقة على صور الأقمار الصناعية</div></div>
        <div class="r-qr"><img src="${qr(link)}" alt="رمز QR لرابط الأرض">افتح الأرض ثلاثية الأبعاد</div></div>
      <div class="r-grid">${g('المساحة', fmt(r.area) + ' م²')}${g('المحيط', r.perim.toFixed(1) + ' م')}${g('الواجهة', r.facing)}${g('أعرض شارع', r.streetMax ? r.streetMax + ' م' : '—')}
        ${g('المسطح الأرضي', fmt(r.fp) + ' م²')}${g('مسطح البناء التقديري', fmt(r.gfa) + ' م²')}${g('الإجمالي المطلوب', r.total ? money(r.total) + ' ر.س' : '—')}${g('سعر المتر', S.ppm ? fmt(S.ppm) + ' ر.س' : '—')}</div>
      <div class="r-sec r-two"><div><h3>الأرض من فوق مع حجم البناء المسموح</h3>${img ? `<img class="r-map" src="${img}" alt="صورة ثلاثية الأبعاد للأرض">` : svg}</div>
        <div><h3>الأضلاع والارتدادات</h3>${img ? svg : ''}<table class="r-tbl" style="margin-top:6px"><tr><th>الضلع</th><td>الطول</td><td>يطل على</td><td>الارتداد</td></tr>
          ${r.edges.map(e => `<tr><th>${e.side}</th><td>${e.L.toFixed(2)} م</td><td>${e.street ? 'شارع ' + e.w + 'م' : 'جار'}</td><td>${e.sb} م</td></tr>`).join('')}</table></div></div>
      <div class="r-foot"><span>أطلس كُن · KON Unlimited</span><span>صفحة 1 من 2</span></div></div>
    <div class="pg">
      <div class="r-sec r-two" style="margin-top:0"><div><h3>الإحداثيات (WGS84)</h3><table class="r-tbl">
          <tr><th>المركز</th><td class="num">${r.center[1].toFixed(6)}, ${r.center[0].toFixed(6)}</td></tr><tr><th>بالدرجات</th><td class="num">${dms(r.center[1], 'N', 'S')} ${dms(r.center[0], 'E', 'W')}</td></tr>
          ${S.bound.map((c, i) => `<tr><th>الركن ${i + 1}</th><td class="num">${c[1].toFixed(6)}, ${c[0].toFixed(6)}</td></tr>`).join('')}
          <tr><th>خرائط قوقل</th><td><a href="https://www.google.com/maps/search/?api=1&query=${r.center[1]},${r.center[0]}" style="color:#0f8f82">فتح الموقع</a></td></tr></table></div>
        <div><h3>الإحداثيات (UTM ${r.utm[0].zone}N)</h3><table class="r-tbl"><tr><th>الركن</th><td>شرقيات E</td><td>شماليات N</td></tr>
          ${r.utm.map((u, i) => `<tr><th>${i + 1}</th><td class="num">${u.E.toFixed(2)}</td><td class="num">${u.N.toFixed(2)}</td></tr>`).join('')}</table>
          <p class="r-note" style="margin-top:6px">قارنها بإحداثيات الصك أو كروكي المساحة. فرق أكثر من متر أو مترين يعني أن المطابقة تحتاج ضبطاً.</p></div></div>
      <div class="r-sec r-two"><div><h3>إمكانية البناء (تقديرية)</h3><table class="r-tbl">
          <tr><th>الاستخدام</th><td>${S.usage}</td></tr><tr><th>المساحة داخل الارتدادات</th><td>${fmt(r.insetArea)} م²</td></tr>
          <tr><th>نسبة البناء</th><td>${Math.round(r.cov * 100)}%</td></tr><tr><th>المسطح الأرضي</th><td>${fmt(r.fp)} م²</td></tr><tr><th>الأدوار</th><td>${r.floorsTxt}</td></tr>
          <tr><th>مسطح البناء الكلي</th><td>${fmt(r.gfa)} م²</td></tr><tr><th>تكلفة البناء التقديرية</th><td>${money(r.build)} ر.س</td></tr>
          ${r.total ? `<tr><th>الأرض + البناء</th><td>${money(r.total + r.build)} ر.س</td></tr>` : ''}</table>
          <p class="r-note" style="margin-top:6px">مرجع الارتدادات ونسبة البناء السكني: اشتراطات المباني السكنية (وزارة البلديات والإسكان 2024). التجاري والسكني التجاري حسب الكود العمراني للمدينة.</p></div>
        <div><h3>القرب</h3><table class="r-tbl">${r.lm.length ? r.lm.map(l => `<tr><th>${l.n}</th><td>${l.km} كم (خط مستقيم)</td></tr>`).join('') : '<tr><td>لا توجد معالم رئيسية مسجلة ضمن 80 كم</td></tr>'}</table>
          <h3 style="margin-top:10px">قبل البيع أو الشراء</h3><ul class="r-check">
          <li>طابق الأركان مع الصك عبر ناجز وكروكي المساحة المعتمد.</li><li>تأكد من المخطط المعتمد ونظام البناء عبر بلدي.</li>
          <li>ترخيص إعلان «فال» لكل إعلان، وعمولة الوساطة لا تتجاوز 2.5%.</li><li>فحص تربة ومكتب هندسي قبل التصميم.</li></ul></div></div>
      <p class="r-note" style="margin-top:12px">تنبيه: الحدود رسمها المستخدم بمطابقة كروكي على صور أقمار صناعية عامة، والدقة تعتمد على دقة المطابقة ووضوح الصورة. هذا تقرير استرشادي وليس رفعاً مساحياً معتمداً ولا تقييماً عقارياً. للرفع المعتمد استعن بمكتب مساحة مرخص، وللتقييم بمقيّم معتمد من الهيئة السعودية للمقيّمين المعتمدين.</p>
      <div class="r-foot"><span class="num" style="direction:ltr;max-width:70%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${link}</span><span>صفحة 2 من 2</span></div></div>`;
    shell(inner, link, 'تقرير ' + name); track('sketch_report');
  }
  return { open, openPlan, openSketch, close };
})();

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
  function shell(inner, link, title) {
    const el = $('#report'); el.hidden = false; el.scrollTop = 0;
    el.innerHTML = `<div class="rbar"><b style="font-family:var(--fh)">${title}</b><div class="row" style="flex:0 0 auto">
      <button class="btn p s" id="rPrint">حفظ PDF</button>${link ? `<button class="btn o s" id="rLink">نسخ الرابط</button>` : ''}<button class="btn o s" id="rClose">إغلاق</button></div></div>
      <div class="paper">${inner}</div>`;
    $('#rPrint').onclick = () => { track('report_pdf'); window.print(); };
    if (link) $('#rLink').onclick = () => copy(link, 'نسخنا رابط التقرير');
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

  async function openPlan(res, o, L) {
    const { R, F } = res; const C = F.C;
    A.map.easeTo({ pitch: 0, bearing: 0, duration: 600 }); await new Promise(r => setTimeout(r, 900));
    const img = await snap();
    const ph = [1, 2, 3].map(n => { const ps = R.plots.filter(p => p.ph === n); return { n, c: ps.length, a: ps.reduce((s, p) => s + p.area, 0), v: ps.reduce((s, p) => s + p.area * p.ppm, 0) * Math.pow(1 + o.uplift / 100, n - 1) }; });
    const g = (t, v) => `<div><span>${t}</span><b>${v}</b></div>`;
    const inner = `<div class="pg">
      <div class="r-head"><div><span class="r-tag">دراسة تقسيم أرض خام · أطلس كُن</span><h1>${esc(L.name)}</h1><div class="k">${fmt(R.gross)} م² · ${today()} · دراسة أولية تقديرية</div></div>
        <div class="r-qr"><img src="${qr(location.origin + location.pathname + '#raw')}" alt="QR">افتح الأداة</div></div>
      <div class="r-grid">${g('عدد القطع', R.plots.length)}${g('القابل للبيع', (R.sellA / R.gross * 100).toFixed(1) + '%')}${g('إيراد البيع المتوقع', money(C.totalRev) + ' ر.س')}${g('مضاعف قيمة الأرض', (C.totalRev / C.landV).toFixed(2) + '×')}
        ${g('قيمة الأرض خام', money(C.landV) + ' ر.س')}${g('تكلفة البنية', money(C.infraT) + ' ر.س')}${g('أقصى تمويل', money(C.peak) + ' ر.س')}${g('العائد الداخلي', C.irr !== null ? Math.round(C.irr * 100) + '%' : '—')}</div>
      <div class="r-sec r-two"><div><h3>التقسيم المقترح</h3>${img ? `<img class="r-map" src="${img}" alt="مخطط التقسيم">` : ''}<p class="r-note">ألوان القطع: الأغمق المرحلة 1، ثم 2، ثم 3. البرتقالي تجاري، الأخضر حدائق، الرملي مساجد، الأزرق مدرسة.</p></div>
        <div><h3>المراحل</h3><table class="r-tbl"><tr><th>المرحلة</th><td>قطع</td><td>مساحة</td><td>قيمة تقديرية</td></tr>${ph.map(x => `<tr><th>${x.n}</th><td>${x.c}</td><td>${fmt(x.a)} م²</td><td>${money(x.v)}</td></tr>`).join('')}</table>
        <h3 style="margin-top:10px">الافتراضات</h3><table class="r-tbl">
          <tr><th>سعر المتر خام / سكني / تجاري</th><td>${fmt(o.rawPpm)} / ${fmt(o.resPpm)} / ${fmt(o.comPpm)}</td></tr><tr><th>مقاس القطعة</th><td>${o.plot.replace('x', '×')} م</td></tr>
          <tr><th>الشوارع</th><td>${o.localW} / ${o.collW} / ${o.spineW} م</td></tr><tr><th>البنية لكل م²</th><td>${o.infra} ر.س</td></tr><tr><th>مدة الاعتماد</th><td>${o.appr} شهر</td></tr>
          <tr><th>سرعة البيع</th><td>${o.abs} قطعة/شهر</td></tr><tr><th>رسوم الأراضي البيضاء</th><td>${o.fee}%</td></tr><tr><th>البيع على الخارطة</th><td>${o.offplan ? 'نعم (وافي)' : 'لا'}</td></tr></table></div></div>
      <div class="r-foot"><span>أطلس كُن · KON Unlimited</span><span>صفحة 1 من 2</span></div></div>
    <div class="pg"><div class="r-sec" style="margin-top:0"><h3>مقارنة طرق التصرف (القيمة الحالية للمالك)</h3><table class="r-tbl">
      ${F.list.map(s => `<tr><th>${s.k === F.best.k ? '★ ' : ''}${s.name}</th><td><b>${money(s.pv)} ر.س</b></td><td style="font-size:11px">${s.note}</td></tr>`).join('')}
      <tr><th>اختبار الضغط (-15% سعر، +15% تكلفة، -30% سرعة)</th><td><b>${money(F.stress.pv)} ر.س</b></td><td style="font-size:11px">${F.stress.ok ? 'يتحمل الصدمة' : 'لا يتحمل: يلزم شريك أو بيع على الخارطة'}</td></tr></table></div>
      <div class="r-sec"><h3>الخطة الموصى بها</h3><div class="r-ai"><ul>${document.querySelectorAll('#plRes .brain li').length ? [...document.querySelectorAll('#plRes .brain li')].map(li => `<li>${li.textContent}</li>`).join('') : ''}</ul></div></div>
      <div class="r-sec"><h3>كيف تربح كل الأطراف</h3><table class="r-tbl">
        <tr><th>المالك</th><td>أعلى قيمة حالية مع تحرير رأس المال على دفعات بدل تجميده</td></tr>
        <tr><th>المطوّر / الشريك</th><td>ربح صافٍ تقديري ${money(F.devProfit)} ر.س في سيناريو الشراكة مقابل التمويل والتنفيذ</td></tr>
        <tr><th>المشتري</th><td>قطع بخدمات مكتملة وأسعار مرحلة أولى أقل، وكل قطعة بتقريرها ورابطها</td></tr>
        <tr><th>المدينة</th><td>أرض بيضاء تتحول إلى حي بخدمات ومساجد وحدائق، بما يتماشى مع هدف نظام الأراضي البيضاء</td></tr></table></div>
      <p class="r-note" style="margin-top:12px">دراسة أولية آلية لأغراض المقارنة واتخاذ قرار مبدئي. التقسيم النهائي ونسب الاستقطاع وعروض الشوارع يعتمدها مكتب هندسي مرخص وفق دليل تخطيط المخططات واشتراطات الأمانة، والتقييم المعتمد من مقيّم مرخّص. رسوم الأراضي البيضاء حسب اللائحة ونطاق تطبيقها في مدينتك.</p>
      <div class="r-foot"><span>أطلس كُن · KON Unlimited</span><span>صفحة 2 من 2</span></div></div>`;
    shell(inner, null, 'دراسة تقسيم الأرض'); track('plan_report');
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

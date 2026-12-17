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
  return { open, openPlan, close };
})();

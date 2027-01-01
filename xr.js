/* أطلس كُن · real plan layer (v26). Turns on only when the loaded plan says plan.real (a client's own plan, first: مخطط الياقوت).
   Every number shown comes from the plan file or is measured from its geometry, and says which. Nothing from the demo is shown:
   no prices the owner has not published, no utilities, soil, views, owner instalments or partner flags.
   It replaces the browse screen, the plot screen and the request form of x.js, and hides the demo-only tools. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const M = () => IS_MOBILE();
  const sv = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 20}" height="${w || 20}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    back: '<path d="M10 6l6 6-6 6"/>', prev: '<path d="M10 6l6 6-6 6"/>', next: '<path d="M14 6l-6 6 6 6"/>', share: '<path d="M12 15V4m0 0l-4 4m4-4l4 4M5 13v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', area: '<path d="M4 4h16v16H4z"/><path d="M4 9h3M4 14h3M10 20v-3M15 20v-3"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', road: '<path d="M7 21L9 3M17 21L15 3M12 5v3M12 11v3M12 17v3"/>', block: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
    cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>', city: '<path d="M3 20h18M5 20V9l5-3v14M10 20V5l5 2v13M15 20v-8l4 2v6"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.1"/>',
    air: '<path d="M3 14l7-2 4-7 2 .5-2 6.5 5-1.5 1 1.5-6 3-3 5h-2l1-4-7 1z"/>', rail: '<rect x="6" y="3" width="12" height="13" rx="3"/><path d="M6 10h12M9 20l-2 2M15 20l2 2M9 13h.1M15 13h.1"/>',
    sea: '<path d="M3 15c2 0 2-1.5 4.5-1.5S10 15 12 15s2-1.5 4.5-1.5S19 15 21 15M3 19c2 0 2-1.5 4.5-1.5S10 19 12 19s2-1.5 4.5-1.5S19 19 21 19M12 11V3l5 4-5 1"/>', tower: '<path d="M12 2l2 8v12h-4V10z"/><path d="M8 22h8"/>',
    mall: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>', sport: '<ellipse cx="12" cy="12" rx="9" ry="6"/><path d="M12 6v12M3 12h18"/>', uni: '<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11v5c3 2 7 2 10 0v-5"/>',
    health: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>', heritage: '<path d="M4 21V10l8-6 8 6v11"/><path d="M9 21v-6h6v6"/>', pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  };
  const R = { list: [], sort: 'num' };
  const plan = () => A.data.plan;
  const ar = v => v == null ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 }); // areas exactly as the plan publishes them
  const name = p => p.no ? `قطعة ${N(p.no)}` : 'القطعة التجارية';
  const sub = p => p.block ? `بلوك ${N(p.block)} · ${p.usage}` : p.no ? p.usage : `${p.usage} · بدون رقم في بيانات المخطط`;
  const priced = p => p.total != null && !plan().noPrice; // only prices the owner published
  const sar = v => `${N(fmt(v))} ر.س`;
  const TOUCH = { park: 'حديقة', walk: 'ممر مشاة', parking: 'مواقف سيارات', green: 'مساحة خضراء' };
  const st = f => f.outer ? 'طريق خارجي' : f.w ? `${N(f.w)} م` : 'شارع داخلي';
  const walkMin = m => Math.max(1, Math.round(m * 1.3 / 80)); // straight line × 1.3 for the street grid, 80 m a minute
  const near = p => [['مسجد', p.dMosque], ['مدرسة', p.dSchool], ['حديقة', p.dPark]].filter(x => x[1] != null);

  function facts(p) { // short, true reasons to look at this plot, from its own geometry
    const a = [];
    if (p.corner) a.push('زاوية على شارعين');
    else if (p.through) a.push('واجهتان متقابلتان');
    if (p.fronts.some(f => f.outer)) a.push(p.kind === 'com' ? 'تطل على الطريق الخارجي' : 'على طريق خارجي');
    (p.opens || []).forEach(o => TOUCH[o] && a.push('تجاور ' + TOUCH[o]));
    near(p).filter(x => x[1] <= 120).forEach(x => a.push(`${x[0]} على بعد ${x[1]} م`));
    return a;
  }

  /* ================= browse ================= */
  function sorted() {
    const list = (A.visible || A.plots).slice(), av = p => p.status === 'available' ? 0 : 1, num = p => p.no ? +p.no : 9999;
    const S = { num: (a, b) => av(a) - av(b) || num(a) - num(b), area: (a, b) => av(a) - av(b) || b.area - a.area, block: (a, b) => av(a) - av(b) || (+a.block || 99) - (+b.block || 99) || num(a) - num(b) };
    return list.sort(S[R.sort] || S.num);
  }
  function card(p) {
    const w = facts(p).slice(0, 2), fav = (A.favs || []).includes(p.id);
    return `<button type="button" class="x-card s-${p.status}" data-plot="${p.id}" aria-label="${p.no ? 'قطعة ' + p.no : 'القطعة التجارية'}، ${ar(p.area)} متر مربع، ${STATUS[p.status]}">
      <span class="xc-top"><i class="xc-no">${p.no ? N(p.no) : 'تجاري'}</i><span class="xc-st"><em></em>${STATUS[p.status]}</span>${fav ? `<span class="xc-fv">${sv(IC.heart, 15)}</span>` : ''}</span>
      <b class="xc-pr">${N(ar(p.area))} <small>م²</small></b>
      <span class="xc-meta">${priced(p) ? sar(p.total) + ' · ' : ''}${p.block ? 'بلوك ' + N(p.block) + ' · ' : ''}${priced(p) ? p.facing : p.usage + ' · ' + p.facing}</span>
      <span class="xc-why">${w.length ? w.map(t => `<i>${t}</i>`).join('') : `<i class="n">شارع ${p.fronts.map(st).join(' و ')}</i>`}</span></button>`;
  }
  function home() {
    const b = $('#panelBody'), f = A.f, keep = (b.querySelector('.x-chips') || {}).scrollLeft || 0;
    const list = sorted(), all = A.plots, avAll = all.filter(p => p.status === 'available'), av = list.filter(p => p.status === 'available'), favTab = !!f.fav, act = filtersActive();
    R.list = list.map(p => p.id);
    const chip = (attr, t, on) => `<button type="button" class="x-chip ${on ? 'on' : ''}" ${attr} aria-pressed="${!!on}">${t}</button>`;
    const shown = list.slice(0, A.shown), pl = plan();
    b.innerHTML = `<div class="x-home xr-home">
      <div class="x-chips" role="toolbar" aria-label="تصفية القطع">
        ${chip('data-xr="avail"', 'المتاح فقط', f.status === 'available')}${A.plots.some(p => p.usage === 'تجاري') ? chip('data-xr="com"', 'تجاري', f.usage === 'تجاري') + chip('data-xr="res"', 'سكني', f.usage === 'سكني') : ''}${chip('data-tg="corner"', 'زاوية', f.corner)}
        ${A.plots.some(p => p.area >= 1900) ? chip('data-xr="big"', 'من 2,000 م²', f.minArea >= 1900) : ''}${chip('data-xr="sort-area"', 'الأكبر مساحة', R.sort === 'area')}
      </div>
      <div class="x-count" id="xCount"><div><b>${favTab ? (list.length ? `مفضلتي · ${N(list.length)} قطعة` : 'مفضلتي') : act ? `${N(list.length)} قطعة تطابق` : `${N(avAll.length)} قطعة متاحة من ${N(all.length)}`}</b>
        <span>${favTab ? 'القطع اللي تعجبك تنحفظ هنا' : act ? `${N(av.length)} منها متاحة` : lmLine(pl) || 'المتاح أولا ثم الباقي بالترتيب'}</span></div>
        ${favTab ? '' : act ? `<button type="button" class="x-clear" id="clearF">مسح</button>` : ''}</div>
      ${list.length ? `<div class="x-cards" id="plotList">${shown.map(card).join('')}${list.length > A.shown ? `<button type="button" class="x-card x-morec" id="moreBtn">عرض ${N(Math.min(40, list.length - A.shown))} قطعة أخرى</button>` : ''}</div>`
        : `<div class="x-empty">${favTab ? `${sv(IC.heart, 26)}<b>ما حفظت قطعة بعد</b><span>افتح أي قطعة واضغط القلب وتلقاها هنا</span><button type="button" class="btn o s" data-xnav="explore">تصفح القطع</button>` : `<b>ما فيه قطعة بهذه الشروط</b><span>خفف شرطا أو امسح التصفية</span><button type="button" class="btn o s" id="clearF">مسح التصفية</button>`}</div>`}
      <div class="x-below">
        <section class="xr-plan">
          <div class="xr-ph"><b>${esc(pl.name)}</b><span>${esc(pl.tag || '')}</span></div>
          <div class="xr-kpi"><div><b>${N(all.length)}</b><span>قطعة</span></div><div><b>${N(avAll.length)}</b><span>متاحة الآن</span></div><div><b>${N(fmt(pl.plotsArea))}</b><span>م² مساحة القطع</span></div><div><b>${N(A.data.services.features.filter(x => ['mosque', 'school', 'park'].includes(x.properties.type)).length)}</b><span>مسجد ومدارس وحدائق</span></div></div>
        </section>
        ${lmSection(pl)}
        <div class="x-t">شوف المخطط قبل ما ينبني</div>
        <div class="x-tours"><button type="button" class="pk-c img" data-x="scene" style="--im:url(ui/c-scene.webp)"><em>3D</em><span><b>الحي كما سيكون</b><small>${pl.approx ? 'كل القطع والشوارع والخدمات على الأرض الحقيقية' : 'كل القطع والشوارع والمسجد والمدارس بمواقعها الحقيقية'}</small></span></button></div>
        <p class="note">${esc(pl.note || 'حدود القطع وأرقامها ومساحاتها وحالتها من بيانات المخطط المنشورة. الأبعاد تقريبية والشوارع مقاسة من الرسم')} · ${esc(pl.statusNote || '')}</p>
      </div></div>`;
    const ch = b.querySelector('.x-chips'); if (ch) ch.scrollLeft = keep;
    const row = b.querySelector('.x-cards'); if (row && window.X25 && X25.watch) X25.watch(row);
    if (window.X25) { X25.list = R.list; }
    nav();
  }

  /* ================= one plot ================= */
  function detail(p) {
    const b = $('#panelBody'), fav = (A.favs || []).includes(p.id), i = R.list.indexOf(p.id), n = R.list.length, av = p.status === 'available', fs = facts(p);
    if (window.X25) { X25.focus = null; X25.lastOpen = p.id; }
    const fact = (ic, k, v, s) => `<div class="x-fact">${sv(ic, 20)}<span>${k}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
    const row = (k, v, c) => `<div><span>${k}</span><b class="${c || ''}">${v}</b></div>`;
    const gm = `https://www.google.com/maps/search/?api=1&query=${p.lat.toFixed(7)},${p.lon.toFixed(7)}`;
    const share = `${name(p).replace(/<[^>]+>/g, '')} في ${plan().name}\n${ar(p.area)} م² · ${p.usage} · ${p.facing}${p.block ? ' · بلوك ' + p.block : ''}\n${linkFor(p.id)}`;
    b.innerHTML = `<article class="x-d xr-d">
      <header class="x-dh">
        <button type="button" class="x-ib" id="backBtn" aria-label="رجوع لكل القطع">${sv(IC.back)}</button>
        <div class="x-dt"><b>${name(p)}</b><span>${sub(p)}</span></div>
        ${n > 1 && i >= 0 ? `<div class="x-step"><button type="button" class="x-ib" id="xrPrev" aria-label="القطعة السابقة" ${i <= 0 ? 'disabled' : ''}>${sv(IC.prev, 18)}</button><span>${N(i + 1)} من ${N(n)}</span><button type="button" class="x-ib" id="xrNext" aria-label="القطعة التالية" ${i >= n - 1 ? 'disabled' : ''}>${sv(IC.next, 18)}</button></div>` : ''}
      </header>
      <section class="x-price s-${p.status}">
        <div class="x-pl"><span class="xc-st"><em></em>${STATUS[p.status]}</span><b class="xr-pt">${av ? (priced(p) ? sar(p.total) : 'السعر عند الطلب') : 'مباعة'}</b>
          <span>${av ? (priced(p) ? `${N(fmt(p.price))} ر.س للمتر · السعر المعلن من المالك` : 'يرسله لك المالك مع موعد المعاينة') : 'حسب آخر تحديث من المالك'}</span></div>
        <div class="x-pa"><button type="button" class="x-ib fav ${fav ? 'on' : ''}" id="favBtn" aria-label="أضف للمفضلة">${sv(IC.heart)}</button><button type="button" class="x-ib" id="shareBtn" aria-label="مشاركة رابط القطعة">${sv(IC.share)}</button></div>
      </section>
      <section class="x-facts">
        ${fact(IC.area, 'المساحة', `${N(ar(p.area))} م²`, p.w && p.d ? `${N(p.w)} × ${N(p.d)} م تقريبا` : '')}
        ${fact(IC.compass, 'الواجهة', p.facing, p.corner ? 'زاوية' : p.through ? 'واجهتان متقابلتان' : 'واجهة واحدة')}
        ${fact(IC.road, 'الشارع', p.fronts.map(st).join(' و '), p.fronts.map(f => f.dir).join(' و '))}
        ${p.block || !priced(p) ? fact(IC.block, 'البلوك', p.block ? N(p.block) : '—', p.usage) : fact(IC.block, 'سعر المتر', `${N(fmt(p.price))} ر.س`, 'السعر نفسه لكل القطع')}
      </section>
      ${fs.length ? `<section class="x-why"><h4>ما يميز موقعها</h4><ul>${fs.slice(0, 5).map(t => `<li>${sv(IC.ok, 16)}<span>${t}</span></li>`).join('')}</ul></section>` : ''}
      <section class="x-see">
        <button type="button" class="x-seeb" id="v3Btn">${sv(IC.cube, 22)}<span><b>شوفها مبنية</b><small>تصور لمبنى على حدودها الحقيقية</small></span></button>
        <button type="button" class="x-seeb" id="v3SceneBtn">${sv(IC.city, 22)}<span><b>شوف الحي حولها</b><small>الجيران والشوارع والخدمات</small></span></button>
      </section>
      <details class="x-acc" open><summary>حدود القطعة من كل جهة</summary><div class="xr-sides">
        ${p.fronts.map(f => `<div><span>${f.dir}</span><b>${f.outer ? 'طريق خارجي' : f.w ? `شارع ${N(f.w)} م` : 'شارع داخلي'}</b><small>طول الضلع ${N(f.len)} م</small></div>`).join('')}
        ${(p.opens || []).map(o => `<div><span>تجاور</span><b>${TOUCH[o]}</b><small>${plan().approx ? 'من الكروكي' : 'من بيانات المخطط'}</small></div>`).join('')}
      </div><p class="note">${plan().approx ? 'الاتجاه وأطوال الأضلاع من الرسم على صورة القمر الصناعي وهي تقريبية · عرض الشارع 20 م من الكروكي وبقية الشوارع عرضها غير مذكور فيه · ' : 'الاتجاه محسوب من الرسم · عرض الشارع هو المسافة بين حد القطعة وحد القطعة المقابلة · '}${p.fronts.some(f => f.outer) ? 'الطريق الخارجي خارج حدود المخطط وعرضه غير مذكور في البيانات' : ''}</p></details>
      ${(p.landmarks || []).length ? `<details class="x-acc"><summary>المعالم الرئيسية</summary><div class="grid2">${p.landmarks.map(l => row(esc(l.n), `${N(l.km)} كم · ${N(l.min)} د بالسيارة`)).join('')}</div><p class="note">${esc(plan().lmNote || '')}</p></details>` : ''}
      <details class="x-acc"><summary>القرب من الخدمات</summary><div class="grid2">
        ${near(p).map(x => row(x[0], `${N(x[1])} م · ${N(walkMin(x[1]))} د مشي`)).join('')}</div>
        <p class="note">مسافة مستقيمة من وسط القطعة إلى أقرب حد للخدمة داخل المخطط. وقت المشي تقديري.</p></details>
      <details class="x-acc"><summary>كل التفاصيل</summary><div class="grid2">
        ${row('رقم القطعة', p.no ? N(p.no) : 'غير مرقمة')}${row('البلوك', p.block ? N(p.block) : '—')}${row('الاستخدام', p.usage)}${row('المساحة', `${N(ar(p.area))} م²`)}
        ${row('مصدر المساحة', p.areaSrc)}${row('الطول × العمق', p.w && p.d ? `${N(p.w)} × ${N(p.d)} م (تقريبي)` : '—')}${row('المخطط', plan().number ? `${esc(plan().name)} · ${N(esc(plan().number))}` : esc(plan().name))}${priced(p) ? row('السعر', `${sar(p.total)} · ${N(fmt(p.price))} للمتر`) : ''}${row('الموقع', `<a target="_blank" rel="noopener" href="${gm}">افتح في خرائط قوقل</a>`)}</div>
        <div class="xr-ll"><span>إحداثيات الأركان</span><code dir="ltr">${p.corners.map(c => c[1].toFixed(6) + ', ' + c[0].toFixed(6)).join('<br>')}</code><button type="button" class="btn o s" id="xrCopy">نسخ الإحداثيات</button></div></details>
      <div class="x-tools"><button type="button" id="timeBtn">الموقع عبر السنين</button><button type="button" id="filmBtn">فيديو للقطعة</button></div>
      <footer class="x-cta"><button type="button" class="btn g" id="leadBtn">${av ? (priced(p) ? 'اطلب المعاينة' : 'اطلب السعر والمعاينة') : 'نبهني بقطع مشابهة'}</button><a class="x-wa" id="waBtn" target="_blank" rel="noopener" aria-label="أرسلها بالواتساب" href="https://wa.me/?text=${encodeURIComponent(share)}">أرسلها لأحد</a></footer>
    </article>`;
    b.scrollTop = 0; nav();
    const cp = $('#xrCopy'); if (cp) cp.onclick = () => copy(p.corners.map(c => c[1].toFixed(7) + ',' + c[0].toFixed(7)).join('\n'), 'نسخنا إحداثيات الأركان');
  }
  function stepTo(d) { const i = R.list.indexOf(A.selected), id = R.list[i + d]; if (id) { const keep = R.list; select(id); R.list = keep; } }

  /* ================= request: goes to the owner's WhatsApp when the link carries it ================= */
  function lead(p) {
    const wa = A.client && A.client.wa;
    openModal(`<div class="x-lead"><div class="x-lh"><b>${p ? (p.no ? `قطعة ${N(p.no)}` : 'القطعة التجارية') : 'اطلب قطعة'}</b><button type="button" class="x-ib" data-close aria-label="إغلاق">✕</button></div>
      ${p ? `<div class="x-lp"><span>${p.block ? 'بلوك ' + N(p.block) + ' · ' : ''}${p.usage} · ${p.facing}</span><b>${N(ar(p.area))} م²</b></div>` : ''}
      <p class="sub">${p && p.status === 'available' ? (priced(p) ? 'اكتب رقمك ونرسل طلبك لمالك المخطط ليرد عليك بموعد المعاينة' : 'اكتب اسمك ونرسل طلبك لمالك المخطط ليرد عليك بالسعر وموعد المعاينة') : 'اكتب اسمك ونبلغ المالك بطلبك'}</p>
      <label class="fld" for="lPhone">رقم الجوال</label><input class="inp" id="lPhone" inputmode="tel" autocomplete="tel" placeholder="05xxxxxxxx" dir="ltr">
      <label class="fld" for="lName">الاسم</label><input class="inp" id="lName" autocomplete="name"><input id="lHp" class="x-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      <label class="fld">الهدف</label><div class="x-seg" id="lGoalSeg">${['سكن', 'استثمار', 'تجاري'].map((g, i) => `<button type="button" class="${(p && p.kind === 'com' ? i === 2 : !i) ? 'on' : ''}" data-goal="${g}">${g}</button>`).join('')}</div>
      <button type="button" class="btn g w" id="lSend">أرسل الطلب</button>
      <p class="note">يصل طلبك مباشرة لفريق مبيعات المخطط · نستخدم رقمك للتواصل بخصوص هذا الطلب فقط</p></div>`);
    let goal = p && p.kind === 'com' ? 'تجاري' : 'سكن'; $('#lGoalSeg').onclick = e => { const g = e.target.closest('[data-goal]'); if (!g) return; goal = g.dataset.goal; $$('#lGoalSeg button').forEach(x => x.classList.toggle('on', x === g)); };
    $('#lSend').onclick = () => {
      const nm = $('#lName').value.trim();
      const msg = `السلام عليكم${nm ? ' معك ' + nm : ''}\nأرغب في ${p ? `${priced(p) ? 'معاينة' : 'السعر ومعاينة'} ${p.no ? 'القطعة ' + p.no : 'القطعة التجارية'}${p.block ? ' بلوك ' + p.block : ''} في ${plan().name} (${ar(p.area)} م²)` : `قطعة في ${plan().name}`}\nالهدف: ${goal}${p ? '\n' + linkFor(p.id) : ''}`;
      const ph = $('#lPhone').value.replace(/[\s-]/g, '');
      if (!/^(?:\+?966|0)?5\d{8}$/.test(ph)) { const i = $('#lPhone'); i.classList.add('bad'); i.focus(); toast('اكتب رقم جوال سعودي صحيح يبدأ بـ 05'); return; }
      const sb = $('#lSend'); sb.disabled = true; sb.textContent = 'جار الإرسال';
      window.sendLead({ type: 'plot', ref: p ? (p.no || 'بدون رقم') : '', name: nm, phone: ph, goal, plan: plan().name, website: $('#lHp').value }).then(ok => {
        track(ok ? 'lead' : 'lead_failed', { plot: p && p.id, wa: !!wa });
        const waUrl = 'https://wa.me/' + (wa || '') + '?text=' + encodeURIComponent(msg);
        $('#modalCard').innerHTML = `<div class="x-lead x-done"><div class="x-lh"><b>${ok ? 'وصل طلبك' : 'لم يصل الطلب'}</b><button type="button" class="x-ib" data-close aria-label="إغلاق">✕</button></div><p class="sub">${ok ? 'يتواصل معك فريق مبيعات المخطط على ' + esc(ph) + ' بالسعر وموعد المعاينة' : 'تعذر الإرسال من هنا · رسالتك جاهزة على واتساب'}</p><div class="row">${ok && !wa ? '' : `<a class="btn ${ok ? 'o' : 'g'}" target="_blank" rel="noopener" href="${waUrl}">${ok ? 'تابع على واتساب' : 'أرسل على واتساب'}</a>`}<button type="button" class="btn g" data-close>كمل التصفح</button></div></div>`;
      });
    };
    setTimeout(() => { const i = $('#lPhone'); i && i.focus(); }, 120);
  }

  /* ================= navigation: explore + favourites (no budget matcher: prices are not published) ================= */
  function nav() { if (window.X25 && X25.nav) X25.nav(); }

  function clicks() {
    document.addEventListener('click', e => {
      const t = e.target; let x;
      if ((x = t.closest('[data-xr]'))) { e.stopPropagation(); const k = x.dataset.xr, f = A.f; A.shown = 40;
        if (k === 'avail') f.status = f.status === 'available' ? 'all' : 'available';
        else if (k === 'com') f.usage = f.usage === 'تجاري' ? 'all' : 'تجاري';
        else if (k === 'res') f.usage = f.usage === 'سكني' ? 'all' : 'سكني';
        else if (k === 'big') f.minArea = f.minArea >= 1900 ? 0 : 1990;
        else if (k === 'sort-area') { R.sort = R.sort === 'area' ? 'num' : 'area'; home(); return; }
        applyFilters(); if (A.visible && A.visible.length && A.visible.length < A.plots.length) fitTo(A.visible); return; }
      if ((x = t.closest('[data-lm]'))) { e.stopPropagation(); showLm(+x.dataset.lm); return; }
      if (t.closest('#xrPrev')) { stepTo(-1); return; } if (t.closest('#xrNext')) { stepTo(1); return; }
    }, true);
    // plot numbers typed in the search box open the plot
    const q = $('#q'); if (q) { q.placeholder = 'اكتب رقم القطعة أو اطلب: تجاري متاح'; q.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const v = normalizeAr(q.value.trim()).replace(/^(قطعه|القطعه|رقم)\s*/, ''); if (A.byId[v]) { e.preventDefault(); e.stopImmediatePropagation(); $('#sugg').hidden = true; q.blur(); select(v); } }, true); }
    const sg = $('#sugg'); if (sg) sg.innerHTML = ['تجاري متاح', 'زاوية', 'الكل'].map(s => `<button type="button" data-q="${s}">${s}</button>`).join('');
  }

  function mapTweaks() {
    const map = A.map; if (!map) return;
    const go = () => {
      if (map.getLayer('plot-no')) map.setLayoutProperty('plot-no', 'text-field', ['coalesce', ['get', 'lbl'], ['get', 'id']]);
      if (map.getLayer('svc')) map.setPaintProperty('svc', 'fill-extrusion-color', ['match', ['get', 'type'], 'park', '#2f8a57', 'mosque', '#bfae80', 'school', '#4f7fb8', 'parking', '#5b7a99', 'walk', '#a89f94', 'power', '#8c7a55', '#888']);
      if (map.getLayer('svc')) map.setPaintProperty('svc', 'fill-extrusion-height', ['match', ['get', 'type'], 'park', 0.5, 'walk', 0.15, 'parking', 0.15, 'power', 2.4, 1.2]);
      // tooltip on desktop without a price
      map.on('mousemove', 'plots', e => { if (M()) return; const f = e.features[0]; if (!f) return; const p = A.byId[f.properties.id], t = $('#tip'); if (!p || !t) return;
        t.innerHTML = `<b>${name(p)}</b> · ${STATUS[p.status]}<br>${N(ar(p.area))} م² · ${p.usage}${p.block ? ' · بلوك ' + N(p.block) : ''}${priced(p) ? '<br>' + sar(p.total) : ''}<br><span style="color:#9AB3B0">${p.facing}${p.corner ? ' · زاوية' : ''}</span>`; });
      // legend: price and demand colourings have no data here
      const cb = $('#colorBy'); if (cb) [...cb.querySelectorAll('[data-c=price],[data-c=demand],option[value=price],option[value=demand]')].forEach(o => o.remove());
    };
    if (map.getLayer('plots')) go(); else map.once('idle', go);
  }


  /* ================= main landmarks around the plan: list, pins on the map, tap to see the way ================= */
  function lmLine(pl) {
    const L = (pl.landmarks || []).slice().sort((a, b) => a.min - b.min).slice(0, 2); if (!L.length) return '';
    const dq = m => m >= 3 && m <= 10 ? 'دقائق' : 'دقيقة';
    return `${N(L[0].min)} ${dq(L[0].min)} من ${esc(L[0].n)}${L[1] ? ` و${N(L[1].min)} من ${esc(L[1].n)}` : ''}`;
  }
  function lmSection(pl) {
    const L = pl.landmarks || [], NB = pl.nearby || []; if (!L.length) return '';
    const S = L.map((l, i) => [l, i]).sort((a, b) => a[0].min - b[0].min), near = S.filter(([l]) => l.min <= 15).length, mx = 60;
    const words = ['', 'معلم واحد', 'معلمان', 'ثلاثة معالم', 'أربعة معالم', 'خمسة معالم', 'ستة معالم'];
    const head = near ? `${words[near] || N(near) + ' معالم'} كبرى في أقل من ربع ساعة` : `أقرب معلم على ${N(S[0][0].min)} دقيقة`;
    return `<section class="xr-lm" id="xrLm"><div class="x-t">المعالم الرئيسية حول المخطط</div>
      <figure class="xr-lmf" data-picture aria-label="دقائق السيارة التقديرية من المخطط إلى كل معلم"><b class="xr-lmh">${head}</b>
      <div class="xr-lmx" aria-hidden="true"><span>0</span><span>15 د</span><span>30 د</span><span>45 د</span><span>60 د</span></div>
      <div class="xr-lml">${S.map(([l, i]) => `<button type="button" class="xr-lmi${l.min <= 15 ? ' near' : ''}" data-lm="${i}" aria-label="${esc(l.n)} على بعد ${l.km} كيلو و${l.min} دقيقة بالسيارة">
        <span class="xr-lmic">${sv(IC[l.k] || IC.pin, 19)}</span><span class="xr-lmt"><b>${esc(l.n)}</b><small>${esc(l.why)}</small></span>
        <span class="xr-lmd"><b>${N(l.min)} د</b><small>${N(l.km)} كم</small></span>
        <span class="xr-lmb"><i style="width:${Math.min(100, l.min / mx * 100).toFixed(1)}%"></i></span></button>`).join('')}</div>
      <figcaption class="note">${esc(pl.lmNote || '')} · اضغط أي معلم لترى الطريق على الخريطة</figcaption></figure>
      ${NB.length ? `<div class="x-t">أماكن يومية قريبة</div><div class="xr-nb">${NB.map(x => `<span><b>${esc(x.n)}</b><small>${esc(x.c)} · ${N(fmt(x.m))} م</small></span>`).join('')}</div>` : ''}
      </section>`;
  }
  /* reading size floor: nothing in the sheet under 15px */
  function floorType() {
    const root = document.getElementById('panelBody'); if (!root || root._xrFloor) return; root._xrFloor = 1;
    let q = 0;
    const run = () => { q = 0; for (const e of root.querySelectorAll('*')) { if (e.closest('svg')) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f && f < 15) e.style.fontSize = '15px'; } };
    new MutationObserver(() => { if (!q) q = requestAnimationFrame(run); }).observe(root, { childList: true, subtree: true });
    run();
  }
  function lmLayers() {
    const map = A.map, L = plan().landmarks || []; if (!map || !L.length) return;
    const go = () => {
      if (map.getSource('xr-lm')) return;
      map.addSource('xr-lm', { type: 'geojson', data: { type: 'FeatureCollection', features: L.map((l, i) => ({ type: 'Feature', id: i, geometry: { type: 'Point', coordinates: [l.lon, l.lat] }, properties: { n: l.n, t: l.n + '  ' + l.km + ' كم' } })).concat([{ type: 'Feature', id: 999, geometry: { type: 'Point', coordinates: plan().center }, properties: { n: plan().name, t: plan().name, me: 1 } }]) } });
      map.addSource('xr-lm-way', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'xr-lm-way-c', type: 'line', source: 'xr-lm-way', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#04262a', 'line-width': 7, 'line-opacity': 0.75 } });
      map.addLayer({ id: 'xr-lm-way', type: 'line', source: 'xr-lm-way', paint: { 'line-color': '#dcc694', 'line-width': 3.5, 'line-dasharray': [2, 1.4], 'line-opacity': 0.95 } });
      map.addLayer({ id: 'xr-lm-dot', type: 'circle', source: 'xr-lm', paint: { 'circle-radius': ['case', ['has', 'me'], 9, 6], 'circle-color': ['case', ['has', 'me'], '#7fe0d2', '#dcc694'], 'circle-stroke-color': '#04262a', 'circle-stroke-width': 2, 'circle-opacity': ['interpolate', ['linear'], ['zoom'], 14.5, 1, 15.5, ['case', ['has', 'me'], 0, 1]], 'circle-stroke-opacity': ['interpolate', ['linear'], ['zoom'], 14.5, 1, 15.5, ['case', ['has', 'me'], 0, 1]] } });
      map.addLayer({ id: 'xr-lm-lbl', type: 'symbol', source: 'xr-lm', maxzoom: 15.5, layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': 15, 'text-offset': [0, 1.2], 'text-anchor': 'top', 'text-allow-overlap': false }, paint: { 'text-color': '#f2ecdd', 'text-halo-color': '#04262a', 'text-halo-width': 1.6 } });
      map.on('click', 'xr-lm-dot', e => { const f = e.features[0]; if (f && f.id !== 999) showLm(f.id); });
    };
    try { go(); } catch (e) { map.once('idle', () => { try { go(); } catch (_) { } }); }
  }
  function showLm(i) {
    const l = (plan().landmarks || [])[i], map = A.map; if (!l || !map) return;
    const c = plan().center, src = map.getSource('xr-lm-way');
    if (src) src.setData({ type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'LineString', coordinates: [c, [l.lon, l.lat]] }, properties: {} }] });
    if (typeof setSheet === 'function' && M()) setSheet('peek');
    A.userMoved = true; if (typeof stopSpin === "function") stopSpin(); map.stop();
    setTimeout(() => map.fitBounds([[Math.min(c[0], l.lon), Math.min(c[1], l.lat)], [Math.max(c[0], l.lon), Math.max(c[1], l.lat)]], { padding: padding(), pitch: 0, bearing: 0, duration: 1400, maxZoom: 15 }), 80);
    toast(`${l.n} · ${l.km} كم بخط مستقيم · قرابة ${l.min} دقيقة بالسيارة`);
    track('landmark', { n: l.n });
  }

  function start() {
    if (start.done) return; start.done = true;
    document.body.classList.add('xr');
    const pn = $('#planName'); if (pn) pn.textContent = plan().tag + (plan().number ? ' · ' + plan().number : '');
    A.data.fc.features.forEach(f => { const p = A.byId[f.properties.id]; if (p && !p.no) f.properties.lbl = 'تجاري'; });
    if (A.map && A.map.getSource('plots')) A.map.getSource('plots').setData(A.data.fc);
    window.renderExplore = home; window.renderDetail = detail; window.leadForm = lead;
    if (A.sort === 'best') A.sort = 'num';
    clicks(); mapTweaks(); lmLayers(); floorType();
    try { const m = A.map; const big = () => { if (m.getLayer('plot-no')) { m.setLayoutProperty('plot-no', 'text-size', ['interpolate', ['linear'], ['zoom'], 16.8, 13, 19, 18]); m.setLayoutProperty('plot-no', 'text-pitch-alignment', 'viewport'); } }; m.isStyleLoaded() ? big() : m.once('idle', big); } catch (e) { }
    R.list = sorted().map(p => p.id); if (A.tab === 'explore') { if (A.selected) detail(A.byId[A.selected]); else home(); }
  }
  let early = false;
  const wait = () => {
    const ok = window.A && A.data && A.data.plan;
    if (ok && !A.data.plan.real) return;
    if (ok && !early) { early = true; window.renderExplore = home; window.renderDetail = detail; window.leadForm = lead; } // before the map routes a #p= link
    if (ok && document.body.classList.contains('x25')) { start(); return; }
    if ((wait.n = (wait.n || 0) + 1) < 6000) setTimeout(wait, 20);
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', wait); else wait();
  window.XR = R;
})();

/* أطلس كُن · v25 experience layer. The visitor's path, not the tool list:
   see what is available → swipe plot cards tied to the map → open one plot that answers "is it right for me" → ask for a viewing.
   It replaces the browse screen, the plot screen, the lead form and the navigation. Data, map and every tool stay where they were. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const M = () => IS_MOBILE();
  // no persona gate on first visit: the plan opens and the cards explain themselves (personas stay in «المزيد»)
  try { if (!localStorage.getItem('atlas.onb')) localStorage.setItem('atlas.onb', JSON.stringify({ seen: true })); } catch (e) { }
  const X = { list: [], adv: false, hintDone: false, focus: null, lastOpen: null };
  try { X.hintDone = !!localStorage.getItem('atlas.xhint'); } catch (e) { }
  const sv = (d, w, x) => `<svg viewBox="0 0 24 24" width="${w || 20}" height="${w || 20}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x || ''}>${d}</svg>`;
  const IC = {
    home: '<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>', match: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    back: '<path d="M10 6l6 6-6 6"/>', prev: '<path d="M10 6l6 6-6 6"/>', next: '<path d="M14 6l-6 6 6 6"/>', share: '<path d="M12 15V4m0 0l-4 4m4-4l4 4M5 13v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/>',
    area: '<path d="M4 4h16v16H4z"/><path d="M4 9h3M4 14h3M10 20v-3M15 20v-3"/>', compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', road: '<path d="M7 21L9 3M17 21L15 3M12 5v3M12 11v3M12 17v3"/>', build: '<path d="M4 21V8l8-4v17M12 21V10l8 3v8M2 21h20"/>',
    cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>', city: '<path d="M3 20h18M5 20V9l5-3v14M10 20V5l5 2v13M15 20v-8l4 2v6"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', warn: '<path d="M12 8v5M12 16.5v.1"/><circle cx="12" cy="12" r="9"/>',
    tune: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>', eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  };
  const short = t => (t || '').replace('ال', '');
  function why(p) { const a = []; const avg = p.kind === 'com' ? A.avgCom : A.avgPpm; if (p.corner) a.push('زاوية'); if ((p.price - avg) / avg <= -0.02) a.push('أقل من متوسط السعر'); if (p.dPark < 150) a.push('قرب الحديقة'); if (/شمالية/.test(p.facing) && !p.corner) a.push('واجهة شمالية'); if (p.install) a.push('تقسيط'); if (p.streetMax >= 20 && a.length < 2) a.push('شارع ' + p.streetMax + 'م'); return a.slice(0, 2); }

  /* ================= browse ================= */
  function sorted() {
    const list = (A.visible || A.plots).slice();
    const S = { best: (a, b) => (a.status === 'available' ? 0 : 1) - (b.status === 'available' ? 0 : 1) || score(b) - score(a), price: (a, b) => (a.status === 'available' ? 0 : 1) - (b.status === 'available' ? 0 : 1) || a.total - b.total, area: (a, b) => b.area - a.area, ppm: (a, b) => a.price - b.price };
    return list.sort(S[A.sort] || S.best);
  }
  function card(p) {
    const w = why(p), fav = (A.favs || []).includes(p.id);
    return `<button type="button" class="x-card s-${p.status}" data-plot="${p.id}" aria-label="قطعة ${p.id}، ${money(p.total)} ريال">
      <span class="xc-top"><i class="xc-no">${N(p.id)}</i><span class="xc-st"><em></em>${STATUS[p.status]}</span>${fav ? `<span class="xc-fv">${sv(IC.heart, 15)}</span>` : ''}</span>
      <b class="xc-pr">${N(money(p.total))} <small>ر.س</small></b>
      <span class="xc-meta">${N(fmt(p.area))} م² · ${p.usage} · ${p.facing}</span>
      <span class="xc-why">${w.length ? w.map(t => `<i>${t}</i>`).join('') : `<i class="n">شارع ${N(p.streetMax)}م</i>`}</span></button>`;
  }
  function home() {
    const b = $('#panelBody'), f = A.f, keep = (b.querySelector('.x-chips') || {}).scrollLeft || 0;
    const list = sorted(), avail = list.filter(p => p.status === 'available'), act = filtersActive(), favTab = !!f.fav;
    X.list = list.map(p => p.id);
    const minT = avail.length ? Math.min(...avail.map(p => p.total)) : 0, maxT = Math.max(...A.plots.map(p => p.total));
    const chip = (attr, t, on) => `<button type="button" class="x-chip ${on ? 'on' : ''}" ${attr} aria-pressed="${!!on}">${t}</button>`;
    const client = document.body.classList.contains('client') || A.embed;
    const shown = list.slice(0, A.shown);
    b.innerHTML = `<div class="x-home">
      <div class="x-chips" role="toolbar" aria-label="وش تدور عليه">
        ${chip('data-xsort="best"', 'الأنسب', A.sort === 'best' && !act)}${chip('data-xsort="price"', 'الأرخص', A.sort === 'price')}
        ${chip('data-tg="corner"', 'زاوية', f.corner)}${chip('data-tg="street20"', 'شارع 20م فأكثر', f.street20)}${chip('data-tg="north"', 'واجهة شمالية', f.north)}${chip('data-tg="park"', 'قرب حديقة', f.park)}${chip('data-tg="mosque"', 'قرب مسجد', f.mosque)}
        ${chip('data-xus="تجاري"', 'تجاري', f.usage === 'تجاري')}${chip('data-tg="install"', 'تقسيط', f.install)}${chip('data-tg="partner"', 'تقبل المشاركة', f.partner)}
      </div>
      <div class="x-count" id="xCount"><div><b>${favTab ? (list.length ? `مفضلتي · ${N(list.length)} قطعة` : 'مفضلتي') : `${N(avail.length)} قطعة متاحة`}</b><span>${avail.length ? `${act && !favTab ? 'تطابق طلبك · ' : ''}تبدأ من ${N(money(minT))} ر.س` : (favTab ? 'القطع اللي تعجبك تنحفظ هنا' : 'خفف شرطا لتظهر لك قطع')}</span></div>
        ${favTab ? '' : act ? `<button type="button" class="x-clear" id="clearF">مسح</button>` : `<button type="button" class="x-clear" data-x="adv">${sv(IC.tune, 16)}فلترة</button>`}</div>
      ${list.length ? `<div class="x-cards" id="plotList">${shown.map(card).join('')}${list.length > A.shown ? `<button type="button" class="x-card x-morec" id="moreBtn">عرض ${N(Math.min(40, list.length - A.shown))} قطعة أخرى</button>` : ''}</div>`
        : `<div class="x-empty">${favTab ? `${sv(IC.heart, 26)}<b>ما حفظت قطعة بعد</b><span>افتح أي قطعة واضغط القلب وتلقاها هنا في أي وقت</span><button type="button" class="btn o s" data-xnav="explore">تصفح القطع</button>` : `<b>ما فيه قطعة بهذه الشروط</b><span>خفف شرطا واحدا أو امسح الفلترة</span><button type="button" class="btn o s" id="clearF">مسح الفلترة</button>`}</div>`}
      ${!X.hintDone && list.length > 1 && M() ? `<p class="x-hint" id="xHint">اسحب البطاقات والخريطة تتحرك معك · المس أي قطعة لتفاصيلها</p>` : ''}
      <div class="x-below">
        <details class="x-adv" id="xAdv" ${X.adv ? 'open' : ''}><summary>${sv(IC.tune, 18)}<span>فلترة أدق</span><i>الميزانية والمساحة والاستخدام</i></summary>
          <div class="x-f"><label>الاستخدام</label><div class="x-seg">${['all', 'سكني', 'سكني تجاري', 'تجاري'].map(u => `<button type="button" class="${f.usage === u ? 'on' : ''}" data-us="${u}">${u === 'all' ? 'الكل' : u}</button>`).join('')}</div></div>
          <div class="x-f"><label for="fBudget">ميزانيتك القصوى</label><div class="range"><input type="range" id="fBudget" min="900000" max="${maxT}" step="50000" value="${f.maxTotal || maxT}"><output>${f.maxTotal ? N(money(f.maxTotal)) : 'بدون حد'}</output></div></div>
          <div class="x-f"><label for="fArea">أقل مساحة</label><div class="range"><input type="range" id="fArea" min="600" max="1600" step="50" value="${f.minArea || 600}"><output>${N(fmt(f.minArea || 600))} م²</output></div></div>
          <div class="x-f"><label for="sort">الترتيب</label><select class="inp" id="sort"><option value="best" ${A.sort === 'best' ? 'selected' : ''}>الأنسب أولا</option><option value="price" ${A.sort === 'price' ? 'selected' : ''}>الأقل سعرا</option><option value="ppm" ${A.sort === 'ppm' ? 'selected' : ''}>أقل سعر للمتر</option><option value="area" ${A.sort === 'area' ? 'selected' : ''}>الأكبر مساحة</option></select></div>
          <div class="x-f"><button type="button" class="x-chip ${f.status === 'available' ? 'on' : ''}" data-tg="st:available">المتاح فقط</button></div>
        </details>
        <button type="button" class="x-ask" data-xnav="match">${sv(IC.match, 22)}<span><b>ما تعرف أي قطعة تناسبك</b><small>أربعة أسئلة ونرتب لك القطع بالسبب</small></span>${sv(IC.next, 18)}</button>
        <div class="x-t">شوف المخطط قبل ما ينبني</div>
        <div class="x-tours">
          <button type="button" class="pk-c img" data-x="scene" style="--im:url(ui/c-scene.webp)"><em>3D</em><span><b>الحي كما سيكون</b><small>تجول بين الفلل والشوارع والحدائق</small></span></button>
          ${client ? '' : `<button type="button" class="pk-c img" data-x="plaza" style="--im:url(ui/c-plaza.webp)"><em>3D</em><span><b>بلازا الواحة</b><small>وحدات للتأجير بكل تفاصيلها</small></span></button>`}
        </div>
        <p class="note">بيانات هذا المخطط تجريبية لعرض المنتج. في النسخة الفعلية تأتي من صك المالك ومخطط الأمانة المعتمد.</p>
      </div></div>`;
    const ch = b.querySelector('.x-chips'); if (ch) ch.scrollLeft = keep;
    const row = b.querySelector('.x-cards'); if (row) { watch(row); if (X.lastOpen) { const c = row.querySelector(`[data-plot="${X.lastOpen}"]`); if (c && M()) row.scrollLeft = c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2; X.lastOpen = null; } }
    const adv = $('#xAdv'); if (adv) adv.addEventListener('toggle', () => { X.adv = adv.open; if (adv.open && M() && A.sheet !== 'full') setSheet('full'); });
    nav();
  }

  /* the card in the middle of the row is the plot the map looks at */
  function watch(row) {
    let t = 0, user = false;
    row.addEventListener('touchstart', () => { user = true; }, { passive: true }); row.addEventListener('wheel', () => { user = true; }, { passive: true });
    row.addEventListener('scroll', () => { if (!user || !M() || A.sheet === 'full') return; clearTimeout(t); t = setTimeout(() => {
      const mid = row.getBoundingClientRect().left + row.clientWidth / 2; let best = null, bd = 1e9;
      row.querySelectorAll('[data-plot]').forEach(c => { const r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = c; } });
      if (best) focus(best.dataset.plot, row);
    }, 110); }, { passive: true });
  }
  function focus(id, row) {
    if (X.focus === id || A.selected) return; const p = A.byId[id], map = A.map; if (!p || !map || !map.getLayer('sel-glow')) return; X.focus = id;
    map.setFilter('sel-glow', ['==', ['get', 'id'], id]); map.setFilter('sel-line', ['==', ['get', 'id'], id]);
    if (row) row.querySelectorAll('.x-card').forEach(c => c.classList.toggle('foc', c.dataset.plot === id));
    stopSpin(); map.easeTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), 16.9), padding: padding(), duration: 650, easing: t => 1 - Math.pow(1 - t, 3) });
    if (!X.hintDone) { X.hintDone = true; try { localStorage.setItem('atlas.xhint', '1'); } catch (e) { } const h = $('#xHint'); if (h) h.classList.add('out'); }
  }
  function unfocus() { if (!X.focus) return; X.focus = null; if (!A.selected && A.map && A.map.getLayer('sel-glow')) { A.map.setFilter('sel-glow', ['==', ['get', 'id'], '']); A.map.setFilter('sel-line', ['==', ['get', 'id'], '']); } }

  /* ================= one plot ================= */
  function detail(p) {
    const b = $('#panelBody'), ai = advisor(p), role = A.role, fav = (A.favs || []).includes(p.id), inCmp = A.compare.includes(p.id);
    const buildCost = p.gfa * (p.kind === 'com' ? 2300 : 2100), i = X.list.indexOf(p.id), n = X.list.length, av = p.status === 'available';
    X.focus = null; X.lastOpen = p.id;
    const fact = (ic, k, v, s) => `<div class="x-fact">${sv(ic, 20)}<span>${k}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
    const row = (k, v, c) => `<div><span>${k}</span><b class="${c || ''}">${v}</b></div>`;
    b.innerHTML = `<article class="x-d">
      <header class="x-dh">
        <button type="button" class="x-ib" id="backBtn" aria-label="رجوع لكل القطع">${sv(IC.back)}</button>
        <div class="x-dt"><b>قطعة ${N(p.id)}</b><span>${p.kind === 'com' ? 'الواجهة التجارية' : 'بلوك ' + N(p.block)} · ${p.usage}</span></div>
        ${n > 1 && i >= 0 ? `<div class="x-step"><button type="button" class="x-ib" id="xPrev" aria-label="القطعة السابقة" ${i <= 0 ? 'disabled' : ''}>${sv(IC.prev, 18)}</button><span>${N(i + 1)} من ${N(n)}</span><button type="button" class="x-ib" id="xNext" aria-label="القطعة التالية" ${i >= n - 1 ? 'disabled' : ''}>${sv(IC.next, 18)}</button></div>` : ''}
      </header>
      <section class="x-price s-${p.status}">
        <div class="x-pl"><span class="xc-st"><em></em>${STATUS[p.status]}</span><b>${N(fmt(p.total))} <small>ر.س</small></b>
          <span>${N(fmt(p.price))} ر.س للمتر · <i class="${ai.diff <= 0 ? 'ok' : 'warn'}">${ai.diff <= 0 ? 'أقل' : 'أعلى'} من المتوسط ${N(Math.abs(ai.diff).toFixed(1))}%</i></span></div>
        <div class="x-pa"><button type="button" class="x-ib fav ${fav ? 'on' : ''}" id="favBtn" aria-label="أضف للمفضلة">${sv(IC.heart)}</button><button type="button" class="x-ib" id="shareBtn" aria-label="مشاركة رابط القطعة">${sv(IC.share)}</button></div>
      </section>
      <section class="x-facts">
        ${fact(IC.area, 'المساحة', `${N(fmt(p.area))} م²`, `${N(p.w)} × ${N(p.d)} م`)}
        ${fact(IC.compass, 'الواجهة', p.facing, p.corner ? `زاوية · ${N(p.facades)} واجهات` : 'واجهة واحدة')}
        ${fact(IC.road, 'الشارع', p.fronts.map(f => N(f.w) + 'م').join(' و '), p.fronts.map(f => f.side).join(' و '))}
        ${fact(IC.build, 'البناء', `${N(fmt(p.gfa))} م²`, `مسطح مسموح · ${N(p.coverage)}%`)}
      </section>
      <section class="x-why"><h4>قراءة كُن لهذه القطعة</h4>
        <ul>${ai.pros.slice(0, 4).map(t => `<li>${sv(IC.ok, 16)}<span>${t}</span></li>`).join('')}${ai.cons.map(t => `<li class="neg">${sv(IC.warn, 16)}<span>${t}</span></li>`).join('')}</ul>
        <p>تصلح لـ ${ai.fit.join(' أو ')}</p></section>
      <section class="x-see">
        <button type="button" class="x-seeb" id="v3Btn">${sv(IC.cube, 22)}<span><b>شوفها مبنية</b><small>فيلا على أرضك بالأبعاد الحقيقية</small></span></button>
        <button type="button" class="x-seeb" id="v3SceneBtn">${sv(IC.city, 22)}<span><b>شوف الحي حولها</b><small>الجيران والشوارع والحدائق</small></span></button>
        <button type="button" class="x-seeb x-real" id="realBtn" data-p="${p.id}" data-a="${p.area}"><span class="x-real-pic" aria-hidden="true"></span><span><b>شوفها واقعية</b><small>من المجسم إلى حجر وخشب وضوء المساء مع فيلم وصور</small></span></button>
      </section>
      <details class="x-acc"><summary>كل التفاصيل</summary><div class="grid2">
        ${row('عرض الشارع', p.fronts.map(f => `${f.side} ${N(f.w)}م`).join(' · '))}${row('الأدوار المسموحة', p.floors)}${row('طبيعة الأرض', `${p.terrain} · منسوب ${N(p.elev)}م`)}${row('التربة', p.soil)}
        ${row('تقبل المشاركة والتطوير', p.partner ? 'نعم' : 'لا', p.partner ? 'ok' : '')}${row('التقسيط من المالك', p.install ? 'متاح' : 'غير متاح', p.install ? 'ok' : '')}${row('رقم المخطط', esc(A.data.plan.number))}${row('الإحداثيات', `<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}">افتح في خرائط قوقل</a>`)}</div></details>
      <details class="x-acc"><summary>الارتدادات ومسطح البناء</summary><div class="diagram">${diagram(p)}</div><p class="note">الارتداد الأمامي خمس عرض الشارع بحد أدنى 3م، والجانبي 1.5م، حسب اشتراطات المباني السكنية 2024. تأكد من الكود العمراني للبلدية قبل التصميم.</p></details>
      <details class="x-acc"><summary>الخدمات والقرب</summary><div class="grid2">
        ${row('الكهرباء', p.elec, /قيد/.test(p.elec) ? 'warn' : 'ok')}${row('المياه', p.water, 'ok')}${row('الصرف الصحي', p.sewer, /قيد/.test(p.sewer) ? 'warn' : 'ok')}${row('الألياف البصرية', p.fiber, 'ok')}
        ${row('المسجد', `${N(walk(p.dMosque))} د مشي`)}${row('الحديقة', `${N(walk(p.dPark))} د مشي`)}${row('المدرسة', `${N(walk(p.dSchool))} د مشي`)}${row('الطريق الرئيسي', `${N(p.dMain)} م`)}
        ${p.landmarks.slice(0, 2).map(l => row(l.n, `${N(l.km)} كم`)).join('')}</div></details>
      <details class="x-acc"><summary>كم يكلف البناء عليها</summary><div class="grid2">
        ${row('تكلفة البناء التقديرية', `${N(money(buildCost))} ر.س`)}${row('الأرض مع البناء', `${N(money(buildCost + p.total))} ر.س`)}${row('سعر بيع لهامش 18%', `${N(money((buildCost + p.total) * 1.18))} ر.س`)}${row('تكلفة المتر المبني', `${N(fmt((buildCost + p.total) / p.gfa))} ر.س`)}</div>
        <p class="note">على أساس ${p.kind === 'com' ? '2,300' : '2,100'} ر.س للمتر بناء وتشطيب متوسط. رقم استرشادي يتغير حسب المواصفات.</p></details>
      ${role === 'marketer' ? `<details class="x-acc" open><summary>نص إعلان جاهز</summary><div class="ad">${esc(adText(p))}</div><div class="x-tools"><button type="button" id="copyAd">نسخ النص</button><button type="button" id="filmBtn">فيديو للقطعة</button></div><p class="note">نظام الوساطة العقارية يشترط ترخيص إعلان «فال» لكل إعلان. أضف رقم الترخيص قبل النشر.</p></details>` : ''}
      ${role === 'owner' ? `<details class="x-acc" open><summary>تحديث حالة القطعة</summary><div class="row">${['available', 'reserved', 'sold'].map(s => `<button type="button" class="btn s ${p.status === s ? 'p' : 'o'}" data-setst="${s}">${STATUS[s]}</button>`).join('')}</div></details>` : ''}
      <div class="x-tools"><button type="button" id="repBtn">تقرير PDF</button><button type="button" id="cmpBtn">${inCmp ? 'إزالة من المقارنة' : 'قارنها بغيرها'}</button><button type="button" id="timeBtn">الموقع عبر السنين</button>${role === 'marketer' ? '' : `<button type="button" id="filmBtn">فيديو للقطعة</button>`}</div>
      <footer class="x-cta"><button type="button" class="btn g" id="leadBtn">${av ? 'اطلب معاينة' : 'نبهني بقطع مشابهة'}</button><a class="x-wa" id="waBtn" target="_blank" rel="noopener" aria-label="أرسلها بالواتساب" href="https://wa.me/?text=${encodeURIComponent(`قطعة ${p.id} في ${A.data.plan.name}: ${fmt(p.area)} م²، ${p.facing}، ${fmt(p.total)} ر.س\n${linkFor(p.id)}`)}">أرسلها لأحد</a></footer>
    </article>`;
    b.scrollTop = 0; nav();
  }
  function stepTo(d) { const i = X.list.indexOf(A.selected), id = X.list[i + d]; if (id) { const keep = X.list; select(id); X.list = keep; } }

  /* ================= viewing request: short, then a clear "what happens next" ================= */
  const lead0 = window.leadForm;
  function lead(p, matchReq) {
    if (A.client && A.client.wa) return lead0(p, matchReq);
    openModal(`<div class="x-lead"><div class="x-lh"><b>${p ? `معاينة قطعة ${N(p.id)}` : 'احفظ طلبك'}</b><button type="button" class="x-ib" data-close aria-label="إغلاق">✕</button></div>
      ${p ? `<div class="x-lp"><span>${N(fmt(p.area))} م² · ${p.facing}</span><b>${N(fmt(p.total))} ر.س</b></div>` : ''}
      <p class="sub">${p ? 'اكتب رقمك ويتواصل معك المالك أو المسوق المعتمد خلال يوم عمل لتحديد موعد المعاينة' : 'نرسل لك أي قطعة جديدة تطابق طلبك أول ما تنزل'}</p>
      <label class="fld" for="lPhone">رقم الجوال</label><input class="inp" id="lPhone" inputmode="tel" autocomplete="tel" placeholder="05xxxxxxxx" dir="ltr">
      <label class="fld" for="lName">الاسم <i>اختياري</i></label><input class="inp" id="lName" autocomplete="name">
      <label class="fld">الهدف</label><div class="x-seg" id="lGoalSeg">${['سكن', 'استثمار', 'تجاري'].map((g, i) => `<button type="button" class="${i ? '' : 'on'}" data-goal="${g}">${g}</button>`).join('')}</div>
      <button type="button" class="btn g w" id="lSend">إرسال الطلب</button>
      <input id="lHp" class="x-hp" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="note">يصل طلبك مباشرة لفريق المبيعات · نستخدم رقمك للتواصل بخصوص هذا الطلب فقط</p></div>`);
    let goal = 'سكن'; $('#lGoalSeg').onclick = e => { const g = e.target.closest('[data-goal]'); if (!g) return; goal = g.dataset.goal; $$('#lGoalSeg button').forEach(x => x.classList.toggle('on', x === g)); };
    setTimeout(() => { const i = $('#lPhone'); i && i.focus(); }, 120);
    $('#lSend').onclick = () => {
      const ph = $('#lPhone').value.replace(/[\s-]/g, '');
      if (!/^(?:\+?966|0)?5\d{8}$/.test(ph)) { const i = $('#lPhone'); i.classList.add('bad'); i.focus(); toast('اكتب رقم جوال سعودي صحيح يبدأ بـ 05'); return; }
      const leads = store('leads') || []; leads.unshift({ t: Date.now(), name: $('#lName').value.trim() || 'بدون اسم', phone: ph, goal, plot: p ? p.id : null, req: matchReq || null }); store('leads', leads);
      const sb = $('#lSend'); sb.disabled = true; sb.textContent = 'جار الإرسال';
      window.sendLead({ type: p ? 'plot' : 'match', ref: p ? p.id : '', name: $('#lName').value.trim(), phone: ph, goal, note: matchReq ? 'طلب مطابقة: ' + JSON.stringify(matchReq).slice(0, 300) : '', website: ($('#lHp') || {}).value || '' }).then(ok => {
      track(ok ? 'lead' : 'lead_failed', { plot: p && p.id });
      if (!ok) { sb.disabled = false; sb.textContent = 'أعد الإرسال'; toast('تعذر الإرسال الآن · تحقق من الاتصال وأعد المحاولة'); return; }
      const fav = p && (A.favs || []).includes(p.id);
      $('#modalCard').innerHTML = `<div class="x-lead x-done"><div class="x-tick">${sv(IC.ok, 30)}</div><b>وصل طلبك</b><p class="sub">${p ? `قطعة ${N(p.id)} · ${N(fmt(p.total))} ر.س` : 'سجلنا طلبك'}</p>
        <ol><li>يتواصل معك المالك أو المسوق المعتمد خلال يوم عمل</li><li>${p ? 'تحددون موعد المعاينة على الطبيعة' : 'نرسل لك القطع المطابقة أول ما تتوفر'}</li><li>${p ? 'رابط القطعة وتقريرها معك للمراجعة في أي وقت' : 'تقدر تعدل طلبك في أي وقت'}</li></ol>
        <div class="row">${p && !fav ? `<button type="button" class="btn o" id="xFavNow">احفظها في مفضلتي</button>` : ''}<button type="button" class="btn g" data-close>كمل التصفح</button></div></div>`;
      const fb = $('#xFavNow'); if (fb) fb.onclick = () => { A.favs.push(p.id); store('favs', A.favs); fb.textContent = 'محفوظة ✓'; fb.disabled = true; nav(); };
      });
    };
  }

  /* ================= navigation ================= */
  function buildNav() {
    const panel = $('#panel'); if (!panel || $('#xnav')) return;
    const n = document.createElement('nav'); n.id = 'xnav'; n.className = 'xnav'; n.setAttribute('aria-label', 'التنقل');
    n.innerHTML = [['explore', 'استكشف', IC.home], ['match', 'طابقني', IC.match], ['favs', 'مفضلتي', IC.heart], ['more', 'المزيد', IC.more]].map(([k, t, i]) => `<button type="button" data-xnav="${k}">${sv(i, 22)}<span>${t}</span>${k === 'favs' ? '<em hidden></em>' : ''}</button>`).join('');
    panel.insertBefore(n, panel.firstChild);
  }
  function nav() {
    const n = $('#xnav'); if (!n) return; const on = A.tab === 'match' ? 'match' : A.tab === 'explore' ? (A.f.fav && !A.selected ? 'favs' : 'explore') : 'more';
    n.querySelectorAll('button').forEach(b => { const a = b.dataset.xnav === on; b.classList.toggle('on', a); b.setAttribute('aria-current', a ? 'page' : 'false'); });
    const c = (A.favs || []).length, em = n.querySelector('em'); if (em) { em.hidden = !c; em.textContent = N(c); }
    document.body.dataset.xt = A.tab; document.body.classList.toggle('has-sel', !!A.selected);
  }
  function go(k) {
    if (k === 'more') { UI.openDrawer(); return; }
    const was = A.tab === (k === 'favs' ? 'explore' : k) && !A.selected && (k !== 'favs' || A.f.fav) && (k !== 'explore' || !A.f.fav);
    if (A.selected) deselect(); if (window.Shell) Shell.setPanel(true);
    if (k === 'explore') { if (A.f.fav) A.f.fav = false; if (A.tab !== 'explore') setTab('explore'); applyFilters(); if (M()) setSheet(was && A.sheet === 'peek' ? 'half' : 'peek'); }
    else if (k === 'favs') { resetFiltersSilent(); A.lastQ = ''; A.f.fav = true; if (A.tab !== 'explore') setTab('explore'); applyFilters(); if (M()) setSheet((A.favs || []).length ? 'peek' : 'half'); }
    else if (k === 'match') { setTab('match'); if (M()) setSheet(was && A.sheet !== 'peek' ? 'peek' : 'full'); }
    nav(); track('xnav', { k });
  }

  /* ================= the sheet follows the finger from anywhere sensible ================= */
  function gestures() {
    const p = $('#panel'), body = $('#panelBody'); let y0 = 0, x0 = 0, h0 = 0, t0 = 0, st = 0; // st: 0 idle, 1 undecided, 2 dragging, 3 ignored
    p.addEventListener('touchstart', e => { st = 0; if (!M() || e.touches.length > 1) return; const t = e.target; if (t.closest('.sheet-handle') || t.closest('input,select,textarea,.range')) return;
      const inBody = !!t.closest('#panelBody'), head = t.closest('.x-count,.x-dh,.xnav,.tabs');
      if (!(head || (inBody && (A.sheet === 'peek' || body.scrollTop <= 0)))) return; st = 1; y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; h0 = p.getBoundingClientRect().height; t0 = Date.now(); }, { passive: true });
    p.addEventListener('touchmove', e => { if (!st || st === 3) return; const dy = y0 - e.touches[0].clientY, dx = e.touches[0].clientX - x0;
      if (st === 1) { if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { st = 3; return; } if (Math.abs(dy) < 10) return; if (dy > 0 && A.sheet !== 'peek' && !e.target.closest('.x-count,.x-dh,.xnav,.tabs')) { st = 3; return; } st = 2; p.style.transition = 'none'; p.classList.add('dragging'); }
      p.style.height = Math.max(150, Math.min(innerHeight * .92, h0 + dy)) + 'px'; }, { passive: true });
    const end = e => { if (st !== 2) { st = 0; return; } st = 0; p.style.transition = ''; p.classList.remove('dragging'); const h = p.getBoundingClientRect().height; p.style.height = '';
      const v = (y0 - e.changedTouches[0].clientY) / Math.max(1, Date.now() - t0), H = innerHeight; let s;
      if (v > .45) s = A.sheet === 'peek' ? 'half' : 'full'; else if (v < -.45) s = A.sheet === 'full' ? 'half' : 'peek'; else s = h < H * .42 ? 'peek' : h < H * .74 ? 'half' : 'full'; setSheet(s); };
    p.addEventListener('touchend', end); p.addEventListener('touchcancel', end);
  }

  /* ================= wiring ================= */
  function clicks() {
    document.addEventListener('click', e => {
      const t = e.target; let x;
      if ((x = t.closest('[data-xnav]'))) { go(x.dataset.xnav); return; }
      if ((x = t.closest('[data-xsort]'))) { const k = x.dataset.xsort; if (k === 'best') { A.sort = 'best'; resetFilters(); } else { A.sort = A.sort === k ? 'best' : k; home(); } A.shown = 40; return; }
      if ((x = t.closest('[data-xus]'))) { A.f.usage = A.f.usage === x.dataset.xus ? 'all' : x.dataset.xus; A.shown = 40; applyFilters(); return; }
      if ((x = t.closest('[data-x]'))) { const k = x.dataset.x; if (k === 'scene') (window.V24 ? V24.openScene() : View3D.scene(A.selected)); else if (k === 'plaza') (window.V24 ? V24.openPlaza() : Plaza.open()); else if (k === 'adv') { X.adv = true; if (M()) setSheet('full'); const a = $('#xAdv'); if (a) { a.open = true; setTimeout(() => a.scrollIntoView({ block: 'start', behavior: 'smooth' }), 320); } } track('x_' + k); return; }
      if (t.closest('#xPrev')) { stepTo(-1); return; } if (t.closest('#xNext')) { stepTo(1); return; }
    });
    // a plot opened from the map keeps the carousel in step when the visitor comes back
    if (A.map) { A.map.on('dragstart', () => { unfocus(); $$('.x-card.foc').forEach(c => c.classList.remove('foc')); if (M() && A.sheet !== 'peek' && !A.selected && A.tab === 'explore') setSheet('peek'); }); }
    new MutationObserver(nav).observe($('.tabs'), { subtree: true, attributes: true, attributeFilter: ['class'] });
  }
  function rail() {
    const r = $('#mapTools .dock-rail'); if (!r || r.querySelector('.rx-view')) return; if (!M()) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rx rx-view'; const set = () => { const flat = A.map.getPitch() < 20; b.innerHTML = sv(flat ? IC.cube : IC.eye) + `<span>${flat ? 'مجسم' : 'علوي'}</span>`; b.setAttribute('aria-label', flat ? 'عرض مجسم' : 'عرض علوي'); };
    b.onclick = e => { e.stopPropagation(); const flat = A.map.getPitch() < 20, t = $(`#mapTools [data-act=${flat ? 'view3d' : 'god'}]`); if (t) t.click(); };
    const tg = r.querySelector('.dock-tg'); r.insertBefore(b, tg); set(); A.map.on('pitchend', set); A.map.on('moveend', set);
    const d = r.querySelector('.rx-day'); if (d) d.remove();
  }
  function drawerExtras() { // «يومك» lives in the menu on a phone
    const d = $('#drawer'); if (!d) return; new MutationObserver(() => { if (d.querySelector('#xDay') || !d.querySelector('.dw-h')) return; const src = $('#dailyBtn'); if (!src) return;
      const b = document.createElement('button'); b.id = 'xDay'; b.type = 'button'; b.className = 'x-ask x-dayb'; b.innerHTML = `${sv('<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>', 22)}<span><b>يومك في أطلس</b><small>ما تغير منذ آخر زيارة وقطعة اليوم</small></span>${src.classList.contains('new') ? '<em></em>' : ''}`;
      b.onclick = () => { UI.closeDrawer(); setTimeout(() => src.click(), 280); }; d.querySelector('.dw-h').after(b); }).observe(d, { childList: true });
  }

  function start() {
    if (start.done) return; start.done = true; document.body.classList.add('x25');
    window.renderExplore = home; window.renderDetail = detail; window.leadForm = lead;
    buildNav(); clicks(); gestures(); drawerExtras(); setTimeout(rail, 400);
    if (!(A.data && A.data.plan && A.data.plan.real)) { X.list = sorted().map(p => p.id); if (A.tab === 'explore') { if (A.selected) detail(A.byId[A.selected]); else home(); } } nav(); // a real plan is drawn by xr.js
  }
  const wait = () => { if (document.body.classList.contains('v24')) start(); else if ((wait.n = (wait.n || 0) + 1) < 300) setTimeout(wait, 50); };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', wait); else wait();
  X.watch = watch; X.nav = nav;
  window.X25 = X;
})();

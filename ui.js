/* أطلس كُن · mobile shell, collapsible menus, swipe sheet, accordions, persona onboarding (Arabic) */
window.UI = (() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const LS = k => { try { return JSON.parse(localStorage.getItem('atlas.' + k)); } catch (e) { return null; } };
  const SS = (k, v) => { try { localStorage.setItem('atlas.' + k, JSON.stringify(v)); } catch (e) { } };

  /* ---------- roles (shared by header, drawer and guides) ---------- */
  function setRole(r, quiet) {
    A.role = r; $$('.roles button').forEach(x => x.classList.toggle('on', x.dataset.role === r));
    if (r === 'owner') { if (A.selected) deselect(); A.tab = 'owner'; }
    render(); renderDrawer(); if (!quiet) toast({ buyer: 'وضع المشتري', marketer: 'وضع المسوّق: نص إعلان جاهز لكل قطعة', owner: 'وضع المالك: لوحة المبيعات والتوصيات' }[r]);
  }

  /* ---------- drawer menu ---------- */
  const PERSONAS = [
    { id: 'buyer', ic: '⌂', t: 'أبحث عن أرض أشتريها', s: 'ابحث، قارن، اطلب معاينة' },
    { id: 'marketer', ic: '✎', t: 'مسوّق عقاري', s: 'إعلانات وفيديوهات جاهزة لكل قطعة' },
    { id: 'owner', ic: '▦', t: 'مالك مخطط أو مطوّر', s: 'لوحة مبيعات وتسعير وتوصيات' },
    { id: 'raw', ic: '◇', t: 'عندي أرض خام', s: 'تقسيم وأفضل استثمار' },
    { id: 'kroki', ic: '⬆', t: 'عندي كروكي أو صك', s: 'طابقه على الطبيعة واعرف أرضك' },
  ];
  function renderDrawer() {
    const d = $('#drawer'); if (!d) return; const R = window.Real && Real.state;
    d.innerHTML = `<div class="dw-h"><b>أطلس كُن</b><button class="x" id="dwX" aria-label="إغلاق">✕</button></div>
      <div class="dw-sec"><div class="dw-t">أنا…</div><div class="dw-per">${PERSONAS.map(p => `<button data-per="${p.id}" class="${(p.id === A.role) ? 'on' : ''}"><i>${p.ic}</i><span><b>${p.t}</b><small>${p.s}</small></span></button>`).join('')}</div></div>
      <div class="dw-sec"><div class="dw-t">ابدأ بسرعة</div><div class="dw-go">
        <button data-dgo="mine">ارفع كروكي أرضك</button><button data-dgo="match">طابِقني بقطعة</button><button data-dgo="raw">قسّم أرضاً خاماً</button><button data-dgo="owner">لوحة المالك</button></div></div>
      <div class="dw-sec"><div class="dw-t">طريقة العرض</div>
        <label class="sw"><input type="checkbox" data-sw="real" ${!R || R.on ? 'checked' : ''}><span>مشهد واقعي (فلل، أشجار، أرصفة)</span></label>
        <label class="sw"><input type="checkbox" data-sw="terrain" ${R && R.terrain ? 'checked' : ''}><span>التضاريس الحقيقية</span></label>
        <label class="sw"><input type="checkbox" data-sw="hud" ${document.body.classList.contains('no-hud') ? '' : 'checked'}><span>قراءة الإحداثيات والارتفاع</span></label></div>
      <div class="dw-sec"><button class="btn o w" id="dwGuide">دليل الاستخدام الكامل</button></div>
      <p class="dw-foot">بيانات المخطط تجريبية للعرض. صور الأقمار: Esri. التضاريس: AWS Terrain Tiles.</p>`;
  }
  function openDrawer() { renderDrawer(); $('#drawer').hidden = false; $('#scrim').hidden = false; requestAnimationFrame(() => document.body.classList.add('dw-open')); $('#menuBtn').setAttribute('aria-expanded', 'true'); }
  function closeDrawer() { document.body.classList.remove('dw-open'); $('#menuBtn').setAttribute('aria-expanded', 'false'); setTimeout(() => { $('#drawer').hidden = true; $('#scrim').hidden = true; }, 260); }
  function go(tab) { if (A.selected) deselect(); setTab(tab); setSheet(IS_MOBILE() ? (tab === 'mine' ? 'full' : 'half') : 'half'); }

  /* ---------- collapsible dock + legend ---------- */
  function setDock(open) {
    const d = $('#mapTools'); d.classList.toggle('collapsed', !open); d.querySelector('.dock-tg').setAttribute('aria-expanded', String(open)); A.dockOpen = open;
  }
  function setLegend(open) { const l = $('#legend'); l.classList.toggle('min', !open); $('#legendTg').setAttribute('aria-expanded', String(open)); }
  function legendNow() { const m = { status: 'الحالة', price: 'السعر/م²', usage: 'الاستخدام', area: 'المساحة' }; const el = $('#legendNow'); if (el) el.textContent = 'الألوان: ' + (m[A.colorBy] || 'الحالة'); }

  /* ---------- swipeable bottom sheet (mobile) ---------- */
  function sheetGestures() {
    const p = $('#panel'); let y0 = 0, h0 = 0, t0 = 0, drag = false;
    const zone = e => e.target.closest('.sheet-handle') || (e.target.closest('.tabs') && !e.target.closest('button'));
    p.addEventListener('touchstart', e => { if (!IS_MOBILE() || !zone(e)) return; drag = true; y0 = e.touches[0].clientY; h0 = p.getBoundingClientRect().height; t0 = Date.now(); p.style.transition = 'none'; }, { passive: true });
    p.addEventListener('touchmove', e => { if (!drag) return; const h = Math.max(120, Math.min(innerHeight * .9, h0 + (y0 - e.touches[0].clientY))); p.style.height = h + 'px'; }, { passive: true });
    p.addEventListener('touchend', e => {
      if (!drag) return; drag = false; p.style.transition = ''; const h = p.getBoundingClientRect().height; p.style.height = '';
      const v = (y0 - e.changedTouches[0].clientY) / Math.max(1, Date.now() - t0); // px/ms, + = up
      const H = innerHeight; let s;
      if (v > .5) s = A.sheet === 'peek' ? 'half' : 'full'; else if (v < -.5) s = A.sheet === 'full' ? 'half' : 'peek';
      else s = h < H * .3 ? 'peek' : h < H * .68 ? 'half' : 'full';
      setSheet(s);
    });
  }

  /* ---------- accordions for every panel section ---------- */
  const open = LS('secOpen') || {};
  function secKey(sec) { const t = sec.querySelector('.sec-t'); return t ? (t.textContent || '').trim().slice(0, 40) : ''; }
  function decorate(root) {
    const secs = [...root.querySelectorAll('.sec')]; let i = 0;
    secs.forEach(sec => {
      const t = sec.querySelector(':scope > .sec-t'); if (!t || sec.dataset.acc) return; sec.dataset.acc = '1';
      const kids = [...sec.children].filter(c => c !== t); if (!kids.length) return; sec.classList.add('acc');
      const k = secKey(sec); const idx = i++;
      const def = !IS_MOBILE() || idx < 3 || sec.classList.contains('keep');
      if (!(k in open ? open[k] : def)) sec.classList.add('shut');
      t.setAttribute('role', 'button'); t.setAttribute('tabindex', '0'); t.setAttribute('aria-expanded', String(!sec.classList.contains('shut')));
    });
  }
  function toggleSec(t) { const sec = t.parentElement; sec.classList.toggle('shut'); const o = !sec.classList.contains('shut'); t.setAttribute('aria-expanded', String(o)); open[secKey(sec)] = o; SS('secOpen', open); }

  /* ================= Onboarding: persona guides ================= */
  const pick = (sel) => () => $(sel);
  const plot0 = () => { const ps = Object.values(A.byId).filter(p => p.status === 'available').sort((a, b) => b.area - a.area); return ps[3] || ps[0]; };
  const G = {
    buyer: { t: 'دليل المشتري', steps: [
      { el: pick('.search'), t: 'اكتب أو تكلّم', x: 'اكتب طلبك بالعربي العادي، أو اضغط الميكروفون وقل مثلاً: «أرض زاوية شمالية تحت مليون قرب حديقة». أطلس يحوّله لفلاتر فوراً.' },
      { el: () => $('#map'), ring: 'center', t: 'المس أي قطعة', x: 'الأخضر متاح، الذهبي محجوز، الرمادي مباع. المس القطعة لتظهر مساحتها وسعرها وواجهتها وعرض شارعها.', prep: () => { closeDrawer(); setTab('explore'); setSheet(IS_MOBILE() ? 'peek' : 'half'); } },
      { el: pick('#panel'), t: 'كل تفاصيل القطعة', x: 'تحت القطعة: السعر ومقارنته بالمتوسط، الارتدادات وعدد الأدوار، أقرب المرافق، وتكلفة البناء التقديرية. افتح أي قسم بلمسة.', prep: () => { const p = plot0(); if (p) select(p.id); } },
      { el: pick('#repBtn'), t: 'تقرير وحجز', x: 'نزّل تقرير القطعة PDF مع الإحداثيات ورمز QR، شاركه بالواتساب، أو اطلب معاينة أو حجز مباشرة.', prep: () => { if (IS_MOBILE()) setSheet('full'); } },
      { el: pick('[data-tab=match]'), t: 'طابِقني', x: 'جاوب على 4 أسئلة (هدفك، ميزانيتك، المساحة، وش يهمك) ونرتب لك أنسب القطع مع السبب.', prep: () => { deselect(); setSheet(IS_MOBILE() ? 'half' : 'half'); } },
      { el: pick('[data-act=time]'), t: 'الأرض عبر الزمن', x: 'شوف صور الموقع والحي حوله من 2014 لليوم، وتأكد بنفسك من تطور المنطقة.', prep: () => { if (window.UI) setDock(true); } },
    ] },
    marketer: { t: 'دليل المسوّق', role: 'marketer', steps: [
      { el: pick('.roles, #menuBtn'), t: 'وضع المسوّق', x: 'فعّلنا لك وضع المسوّق. تقدر تبدّل بين مشتري ومسوّق ومالك من هنا أو من القائمة.' },
      { el: pick('#panel'), t: 'نص إعلان جاهز', x: 'افتح أي قطعة وتلقى نص إعلان جاهز بالأرقام الصحيحة. انسخه بلمسة وأضف رقم ترخيص «فال» قبل النشر.', prep: () => { const p = plot0(); if (p) select(p.id); if (IS_MOBILE()) setSheet('full'); } },
      { el: pick('#filmBtn'), t: 'فيديو سينمائي', x: 'صوّر فيديو 15 ثانية ينزل من السماء على القطعة ويدور حولها مع بياناتها وشعارك. عمودي للستوري أو عرضي.' },
      { el: pick('#shareBtn'), t: 'رابط يفتح على القطعة', x: 'كل قطعة لها رابط يفتح عليها مباشرة. أرسله للعميل في الواتساب، والتقرير PDF جاهز للطباعة.' },
      { el: pick('#cmpBtn'), t: 'قارن للعميل', x: 'أضف 2 إلى 4 قطع للمقارنة واعرضها جنباً إلى جنب على العميل.' },
    ] },
    owner: { t: 'دليل مالك المخطط', role: 'owner', steps: [
      { el: pick('#panel'), t: 'لوحة المالك', x: 'نسبة المباع، المبيعات المحققة، المخزون المتاح، المشاهدات وطلبات المعاينة، كلها في مكان واحد.', prep: () => { closeDrawer(); setTab('owner'); setSheet(IS_MOBILE() ? 'full' : 'half'); } },
      { el: pick('.brain, #panelBody .sec'), t: 'توصيات أسبوعية', x: 'أطلس يقرأ الطلب ويقترح: أي القطع ترفع سعرها، وأيها تحتاج عرض أو تقسيط، وأين فرص الشراكة.' },
      { el: pick('#legend'), t: 'لوّن الخريطة بالطلب', x: 'غيّر الألوان حسب الحالة أو السعر أو الاستخدام أو المساحة لتشوف المخطط بعين المستثمر.', prep: () => { setSheet(IS_MOBILE() ? 'peek' : 'half'); setLegend(true); } },
      { el: () => $('#map'), ring: 'center', t: 'حدّث حالة أي قطعة', x: 'المس قطعة وغيّر حالتها (متاحة، محجوزة، مباعة)، وتتحدث الخريطة لكل من يفتح الرابط.' },
      { el: pick('[data-act=film]'), t: 'سوّق المخطط كاملاً', x: 'فيديو سينمائي للمخطط، رابط لكل قطعة، وتقارير جاهزة. اشتراك أطلس بـ 5 ريال للقطعة شهرياً يُدفع سنوياً.', prep: () => setDock(true) },
    ] },
    raw: { t: 'دليل الأرض الخام', steps: [
      { el: pick('[data-tab=raw]'), t: 'تبويب «أرض خام»', x: 'هنا نحول الأرض الخام لمخطط مربح: تقسيم، شوارع، مرافق، وأرقام.', prep: () => { closeDrawer(); setTab('raw'); setSheet(IS_MOBILE() ? 'half' : 'half'); } },
      { el: pick('#panelBody'), t: 'اختر أرضك أو ارسمها', x: 'اختر أرضاً من الأمثلة، أو ارسم حدود أرضك على الخريطة، أو ارفع الكروكي من «أرضي» ثم أرسلها هنا.' },
      { el: pick('#panelBody'), t: '4 سيناريوهات', x: 'نقارن: البيع خام، الاحتفاظ، التطوير الذاتي، والشراكة مع مطوّر. مع اختبار ضغط وتدفق نقدي وخطة موصى بها.' },
      { el: () => $('#map'), ring: 'center', t: 'التقسيم ثلاثي الأبعاد', x: 'نرسم التقسيم المقترح على الطبيعة: سكني، تجاري، حدائق، مسجد ومدرسة، بنسب نظامية تقريبية.', prep: () => setSheet(IS_MOBILE() ? 'peek' : 'half') },
    ] },
    kroki: { t: 'دليل الكروكي والصك', steps: [
      { el: pick('#ctaSketch, #menuBtn'), t: 'ارفع كروكي أرضك', x: 'صورة الكروكي أو PDF البلدية أو صورة الصك. الملف يبقى في جهازك ولا يُرفع لأي خادم.' },
      { el: pick('#panelBody'), t: '4 خطوات بسيطة', x: '1) ارفع الكروكي 2) حدد الموقع برابط قوقل ماب أو الإحداثيات 3) طابق نقطتين أو ثلاث 4) المس أركان أرضك.', prep: () => { closeDrawer(); go('mine'); } },
      { el: pick('#panelBody'), t: 'أو من الصك مباشرة', x: 'عندك إحداثيات الأركان في الصك؟ الصقها كما هي (UTM أو عشري) وتظهر أرضك فوراً بدون كروكي.' },
      { el: pick('#panelBody'), t: 'تقرير وفيديو ورابط', x: 'تطلع لك المساحة والواجهة والارتدادات ومسطح البناء ونموذج 3D، مع تقرير PDF ورابط وفيديو، وأرضك عبر الزمن.' },
    ] },
  };
  const C = { g: null, i: 0, key: '' };
  function startGuide(key) {
    const g = G[key]; if (!g) return; closeDrawer(); closeModal(); stopSpin();
    if (g.role && A.role !== g.role) setRole(g.role, true);
    if (!g.role && (key === 'buyer') && A.role !== 'buyer') setRole('buyer', true);
    C.g = g; C.i = 0; C.key = key; $('#coach').hidden = false; document.body.classList.add('coaching'); step(); track('guide_start', { p: key });
  }
  function endGuide(done) { $('#coach').hidden = true; document.body.classList.remove('coaching'); SS('onb', { done: true, p: C.key }); if (done) toast('جاهز! الدليل موجود دائماً في زر ؟'); track('guide_end', { p: C.key, done: !!done }); C.g = null; }
  async function step() {
    const g = C.g, s = g.steps[C.i]; if (!s) return endGuide(true);
    try { s.prep && s.prep(); } catch (e) { }
    await new Promise(r => setTimeout(r, s.prep ? 520 : 60));
    const el = s.el && s.el(); const ring = $('#coachRing'), card = $('#coachCard');
    let r = el && el.getBoundingClientRect(); const vis = r && r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight;
    if (vis && s.ring === 'center') { const cx = innerWidth / 2 + (IS_MOBILE() ? 0 : -(+getComputedStyle(document.documentElement).getPropertyValue('--panel-w').replace('px', '') || 0) / 2 + 30), cy = IS_MOBILE() ? (A.sheet === 'peek' ? innerHeight * .42 : innerHeight * .3) : innerHeight / 2; r = { left: cx - 70, top: cy - 70, width: 140, height: 140, bottom: cy + 70, right: cx + 70 }; ring.classList.add('round'); } else ring.classList.remove('round');
    if (vis) { const pad = 6; Object.assign(ring.style, { display: 'block', left: (r.left - pad) + 'px', top: (Math.max(4, r.top) - pad) + 'px', width: (r.width + pad * 2) + 'px', height: (Math.min(r.height, innerHeight - Math.max(4, r.top) - 8) + pad * 2) + 'px' }); }
    else ring.style.display = 'none';
    const n = g.steps.length;
    card.innerHTML = `<div class="cc-top"><span class="cc-k">${g.t}</span><span class="cc-n"><bdi>${C.i + 1}</bdi> من <bdi>${n}</bdi></span></div>
      <b class="cc-t">${s.t}</b><p>${s.x}</p>
      <div class="cc-dots">${g.steps.map((_, k) => `<i class="${k === C.i ? 'on' : k < C.i ? 'done' : ''}"></i>`).join('')}</div>
      <div class="cc-act"><button class="btn p s" id="ccNext">${C.i === n - 1 ? 'تمام، ابدأ' : 'التالي'}</button>${C.i ? '<button class="btn o s" id="ccPrev">السابق</button>' : ''}<button class="cc-skip" id="ccSkip">تخطي</button></div>`;
    // place card away from the highlight
    card.style.cssText = ''; const ch = card.offsetHeight || 220;
    if (IS_MOBILE()) { const below = vis ? r.bottom + 14 : innerHeight / 2 - ch / 2; const top = vis && (r.top + r.height / 2) > innerHeight / 2 ? Math.max(70, r.top - ch - 14) : Math.min(innerHeight - ch - 12, below); card.style.top = Math.max(70, top) + 'px'; card.style.left = '12px'; card.style.right = '12px'; }
    else if (vis) { const w = 340; let left = r.left + r.width / 2 - w / 2; left = Math.max(12, Math.min(innerWidth - w - 12, left)); let top = r.bottom + 14; if (top + ch > innerHeight - 12) top = Math.max(12, r.top - ch - 14); if (r.height > innerHeight * .6) { top = Math.max(80, r.top + 40); left = r.left > innerWidth / 2 ? r.left - w - 18 : r.right + 18; } card.style.left = left + 'px'; card.style.top = top + 'px'; card.style.width = w + 'px'; }
    else { card.style.left = '50%'; card.style.top = '50%'; card.style.transform = 'translate(-50%,-50%)'; card.style.width = '340px'; }
    $('#ccNext').onclick = () => { C.i++; step(); }; const pv = $('#ccPrev'); if (pv) pv.onclick = () => { C.i--; step(); }; $('#ccSkip').onclick = () => endGuide(false);
    $('#ccNext').focus({ preventScroll: true });
  }

  function welcome() {
    SS('onb', { seen: true });
    openModal(`<div class="wl"><div class="wl-mark"><svg viewBox="0 0 64 64" width="44" height="44"><path d="M8 42l24-13 24 13-24 13z" fill="#12A596"/><path d="M8 31l24-13 24 13-24 13z" fill="#5FE3D2" opacity=".85"/><path d="M8 20l24-13 24 13-24 13z" fill="#D6C08F"/></svg></div>
      <h2>أهلاً في أطلس كُن</h2><p class="sub">شوف المخططات والأراضي من فوق، بالأبعاد الثلاثة، وبالأرقام. وش يناسبك؟</p>
      <div class="dw-per wl-per">${PERSONAS.map(p => `<button data-guide="${p.id}"><i>${p.ic}</i><span><b>${p.t}</b><small>${p.s}</small></span></button>`).join('')}</div>
      <button class="cc-skip" data-close style="margin-top:10px">أتصفح بنفسي</button></div>`);
    track('welcome');
  }
  function guideBook(sel) {
    const k = sel || (A.role === 'owner' ? 'owner' : A.role === 'marketer' ? 'marketer' : 'buyer');
    openModal(`<div class="dhead"><div class="h">دليل أطلس كُن</div><button class="btn o s" data-close>إغلاق</button></div>
      <div class="seg gb-tabs">${Object.entries(G).map(([id, g]) => `<button data-gb="${id}" class="${id === k ? 'on' : ''}">${PERSONAS.find(p => p.id === id).t}</button>`).join('')}</div>
      <ol class="gb-steps">${G[k].steps.map(s => `<li><b>${s.t}</b><p>${s.x}</p></li>`).join('')}</ol>
      <div class="row"><button class="btn p" data-guide="${k}">ابدأ الجولة التفاعلية</button></div>
      <div class="sec" style="margin-top:14px"><div class="sec-t">اختصارات مفيدة</div><ul class="gb-tips">
        <li>اسحب اللوحة لأعلى ولأسفل بإصبعك على الجوال.</li><li>زر «من الفضاء» يريك موقع المخطط على الكرة الأرضية.</li>
        <li>«رابط المنظر» ينسخ رابطاً يفتح نفس الزاوية والارتفاع بالضبط.</li><li>اكتب إحداثيات أو الصق رابط قوقل ماب في البحث للانتقال لأي موقع.</li></ul></div>`);
  }

  function init() {
    // header + drawer
    $('#menuBtn').onclick = () => document.body.classList.contains('dw-open') ? closeDrawer() : openDrawer();
    $('#helpBtn').onclick = () => guideBook();
    $('#scrim').onclick = closeDrawer;
    $$('.roles button').forEach(b => b.onclick = () => { setRole(b.dataset.role); track('role', { r: b.dataset.role }); });
    document.addEventListener('click', e => {
      const t = e.target;
      if (t.closest('#dwX')) return closeDrawer();
      const per = t.closest('[data-per]'); if (per) { const id = per.dataset.per; if (['buyer', 'marketer', 'owner'].includes(id)) setRole(id, true); startGuide(id); return; }
      const g = t.closest('[data-guide]'); if (g) { closeModal(); startGuide(g.dataset.guide); return; }
      const gb = t.closest('[data-gb]'); if (gb) { guideBook(gb.dataset.gb); return; }
      const dg = t.closest('[data-dgo]'); if (dg) { closeDrawer(); if (dg.dataset.dgo === 'owner') setRole('owner'); go(dg.dataset.dgo); return; }
      if (t.closest('#dwGuide')) { closeDrawer(); guideBook(); return; }
      const st = t.closest('.acc > .sec-t'); if (st && !t.closest('button,a,input,select,label')) { toggleSec(st); return; }
      if (t.closest('#legendTg')) { setLegend($('#legend').classList.contains('min')); return; }
    });
    document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.acc > .sec-t')) { e.preventDefault(); toggleSec(e.target); } if (e.key === 'Escape' && C.g) endGuide(false); if (e.key === 'Escape' && document.body.classList.contains('dw-open')) closeDrawer(); });
    document.addEventListener('change', e => {
      const sw = e.target.dataset && e.target.dataset.sw; if (!sw) return;
      if (sw === 'real' && window.Real) Real.set(e.target.checked);
      if (sw === 'terrain' && window.Real) Real.terrain(e.target.checked);
      if (sw === 'hud') document.body.classList.toggle('no-hud', !e.target.checked);
    });
    // dock collapse (dock act=more handled here, before app's dock handler acts on it)
    $('#mapTools').addEventListener('click', e => { const b = e.target.closest('[data-act=more]'); if (b) { e.stopPropagation(); setDock(!A.dockOpen); } }, true);
    setDock(!IS_MOBILE()); setLegend(!IS_MOBILE());
    $$('#colorBy button').forEach(b => b.addEventListener('click', () => setTimeout(legendNow, 0))); legendNow();
    // accordions on every render
    const pb = $('#panelBody'); new MutationObserver(() => decorate(pb)).observe(pb, { childList: true, subtree: false }); decorate(pb);
    sheetGestures();
    // close the tools menu after picking a tool on phones
    $('#mapTools').addEventListener('click', e => { const b = e.target.closest('button'); if (b && IS_MOBILE() && b.dataset.act !== 'more' && !['zin', 'zout'].includes(b.dataset.act)) setTimeout(() => setDock(false), 250); });
    // first visit: persona welcome after the dive
    const onb = LS('onb'); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
    if (!onb && !A.embed && (!location.hash || /^#v=/.test(location.hash))) setTimeout(() => { if (!C.g && $('#modal').hidden && $('#report').hidden) welcome(); }, A.fromSpace ? 7600 : 2500);
  }
  return { init, startGuide, guideBook, welcome, setDock, setLegend, setRole, openDrawer, closeDrawer };
})();

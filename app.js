/* مصاغ app — hash router, concierge, search, product, bag, try-on, houses */
(function () {
  const D = window.M_DATA;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const view = $('#view');
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const sar = n => `<span class="num">${fmt(n)}</span> ر.س`;
  const byId = id => D.products.find(p => p.id === id);
  const H = id => D.houses[id];
  const img = (id, sz) => `img/${id}${sz === 's' ? '-s' : ''}.jpg`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- icons ---------- */
  const I = {
    search: '<path d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"/><path d="m20.5 20.5-4.6-4.6"/>',
    bag: '<path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    save: '<path d="M7 3.5h10v17l-5-3.6-5 3.6v-17Z"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c1.4-3.6 4.2-5.3 7.5-5.3s6.1 1.7 7.5 5.3"/>',
    home: '<path d="M4 10.5 12 4l8 6.5V20H4v-9.5Z"/><path d="M10 20v-5h4v5"/>',
    menu: '<path d="M4 8h16M4 16h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    arrow: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    back: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    camera: '<path d="M4 8.5h3l1.6-2.5h6.8L17 8.5h3v11H4v-11Z"/><circle cx="12" cy="13.5" r="3.6"/>',
    gift: '<path d="M4 10h16v10H4z"/><path d="M3 7h18v3H3zM12 7v13"/><path d="M12 7c-1.8-3.4-5.6-3.4-5.6-1 0 1.4 2.6 1 5.6 1Zm0 0c1.8-3.4 5.6-3.4 5.6-1 0 1.4-2.6 1-5.6 1Z"/>',
    whisper: '<path d="M4 6.5h16v10H9l-5 4v-14Z"/><path d="M8.5 11.5h7"/>',
    people: '<circle cx="9" cy="8.5" r="3"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M3.5 19c1-3 3-4.4 5.5-4.4S13.5 16 14.5 19M14.5 14.8c2.5-.4 4.6.9 5.5 3.7"/>',
    ruler: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="4"/>',
    cal: '<path d="M4.5 6h15v14h-15z"/><path d="M4.5 10h15M8.5 3.5v4M15.5 3.5v4"/>',
    scale: '<path d="M12 4v16M6 20h12M5 8h14"/><path d="m5 8-2.5 6a2.5 2.5 0 0 0 5 0L5 8Zm14 0-2.5 6a2.5 2.5 0 0 0 5 0L19 8Z"/>',
    flip: '<path d="M4 9h13l-3-3M20 15H7l3 3"/>',
    filter: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    shield: '<path d="M12 3.5 5 6v5.5c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6l-7-2.5Z"/>',
    truck: '<path d="M3 6.5h11v10H3zM14 10h4l3 3v3.5h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/>',
    spark: '<path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4M6 6l2.6 2.6M15.4 15.4 18 18M6 18l2.6-2.6M15.4 8.6 18 6"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
    box: '<path d="M4 8 12 4l8 4v8l-8 4-8-4V8Z"/><path d="m4 8 8 4 8-4M12 12v8"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5v9M9.5 10c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.6-2.5 2-2.5.8-2.5 2 1.1 2 2.5 2 2.5-.8 2.5-2"/>'
  };
  const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;
  $$('[data-i]').forEach(el => { el.innerHTML = ic(el.dataset.i) + el.innerHTML; });

  /* ---------- store ---------- */
  const KEY = 'masagh.v1';
  const S = Object.assign({ bag: [], saved: [], people: [], orders: [], prof: null, apps: [] }, JSON.parse(localStorage.getItem(KEY) || '{}'));
  const save = () => { localStorage.setItem(KEY, JSON.stringify(S)); counts(); };
  function counts() {
    const n = S.bag.length;
    $$('[data-ct=bag]').forEach(e => { e.textContent = n; e.style.display = n ? '' : 'none'; });
  }
  counts();

  /* ---------- toast ---------- */
  let tt;
  function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2400); }

  /* ---------- reveal ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
  const reveal = () => $$('.rv:not(.in)').forEach(e => io ? io.observe(e) : e.classList.add('in'));

  /* ---------- labels ---------- */
  const R = Object.fromEntries(D.recipients.map(r => [r.k, r]));
  const O = Object.fromEntries(D.occasions.map(o => [o.k, o]));
  const ST = Object.fromEntries(D.styles.map(s => [s.k, s]));
  const recipName = { self: 'لك', wife: 'لزوجتك', mother: 'لأمك', fiancee: 'لخطيبتك', daughter: 'لابنتك', sister: 'لأختك', friend: 'لصديقتك', baby: 'للمولود', grandmother: 'لجدتك', man: 'له' };

  /* ---------- scoring ---------- */
  function score(p, f) {
    let s = 0;
    if (f.to) { if (p.to.includes(f.to)) s += 6; else if (f.to === 'man' || p.to.includes('man') && !p.to.includes(f.to)) s -= 20; else s -= 3; }
    if (f.occ) s += p.occ.includes(f.occ) ? 5 : -1;
    (f.st || []).forEach(k => { if (p.st.includes(k)) s += 2; });
    if (f.type && f.type !== 'any') s += p.type === f.type ? 6 : -8;
    if (f.max) s += p.price <= f.max ? 3 : -12;
    if (f.min) s += p.price >= f.min ? 1 : -4;
    if (f.days && p.ships > f.days) s -= 6;
    return s;
  }
  const occPhrase = { engagement: 'للملكة', wedding: 'للزواج', eid: 'في العيد', birth: 'لاستقبال المولود', graduation: 'للتخرج', anniversary: 'للذكرى', thanks: 'للشكر', treasury: 'للاقتناء', nooccasion: 'بلا مناسبة', ramadan: 'في رمضان' };
  const stPhrase = { quiet: 'تحب الهدوء', modern: 'تحب البساطة العصرية', bold: 'تحب الحضور', pearl: 'تميل للؤلؤ', diamond: 'تميل للألماس', yellow: 'تحب الذهب الأصفر', daily: 'تريدها للبس اليومي' };
  function reason(p, f) {
    let head = '';
    if (f.to && p.to.includes(f.to)) head = recipName[f.to];
    if (f.occ && p.occ.includes(f.occ)) head += (head ? ' ' : '') + occPhrase[f.occ];
    const st = (f.st || []).find(k => p.st.includes(k));
    if (st && f.to !== 'man' && f.to !== 'baby') head += (head ? ' و' : '') + 'لأنها ' + stPhrase[st];
    return head ? `${head} · ${p.why}` : p.why;
  }
  function fits(p, to) { return !to || p.to.includes(to); }

  /* ---------- search parser ---------- */
  const norm = s => s.replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).toLowerCase();
  const LEX = [
    ['type', 'bracelet', ['سوار', 'اسواره', 'اسوره', 'انسيال', 'غويشه', 'بنجري', 'اساور']],
    ['type', 'ring', ['خاتم', 'محبس', 'دبله', 'دبل', 'سوليتير']],
    ['type', 'earrings', ['حلق', 'اقراط', 'قرط', 'تراكي', 'خرص']],
    ['type', 'necklace', ['عقد', 'قلاده', 'سلسال', 'سلسله', 'تعليقه', 'نكلس']],
    ['type', 'bar', ['سبيكه', 'سبائك', 'ليره', 'استثمار', 'خزينه', 'ادخار']],
    ['type', 'cufflinks', ['كبك']],
    ['metal', 'white', ['ابيض', 'بلاتين', 'وايت']],
    ['metal', 'rose', ['وردي', 'روز']],
    ['metal', 'silver', ['فضه']],
    ['stone', 'diamond', ['الماس', 'الالماس', 'ماس', 'الماسه', 'سوليتير']],
    ['stone', 'pearl', ['لولو', 'اللولو', 'لولوه']],
    ['stone', 'emerald', ['زمرد', 'الزمرد']],
    ['to', 'mother', ['امي', 'الوالده', 'ماما', 'امهات', 'لامي', 'والدتي']],
    ['to', 'wife', ['زوجتي', 'حرمي', 'المدام', 'لزوجتي', 'زوجه']],
    ['to', 'fiancee', ['خطيبتي', 'لخطيبتي', 'خطيبه']],
    ['to', 'daughter', ['بنتي', 'ابنتي', 'لبنتي', 'لابنتي']],
    ['to', 'sister', ['اختي', 'لاختي']],
    ['to', 'friend', ['صديقتي', 'صاحبتي', 'لصديقتي', 'صديقه']],
    ['to', 'baby', ['مولود', 'مولوده', 'بيبي', 'طفل', 'طفله', 'نونو', 'رضيع']],
    ['to', 'grandmother', ['جدتي', 'لجدتي', 'جده']],
    ['to', 'self', ['لنفسي', 'لي']],
    ['to', 'man', ['زوجي', 'ابوي', 'ابي', 'اخوي', 'رجالي', 'رجال', 'لزوجي', 'لابوي', 'لابي', 'والدي']],
    ['occ', 'engagement', ['ملكه', 'خطوبه', 'شبكه']],
    ['occ', 'wedding', ['زواج', 'زفاف', 'عرس']],
    ['occ', 'eid', ['عيد', 'العيد', 'عيديه']],
    ['occ', 'birth', ['ولاده', 'مولود']],
    ['occ', 'graduation', ['تخرج', 'نجاح', 'تخرجها']],
    ['occ', 'anniversary', ['ذكري', 'ذكرى']],
    ['occ', 'ramadan', ['رمضان']],
    ['occ', 'thanks', ['شكر', 'امتنان']],
    ['st', 'quiet', ['ناعم', 'ناعمه', 'هادي', 'هادئ', 'بسيط', 'بسيطه', 'رقيق', 'كلاسيك']],
    ['st', 'bold', ['فخم', 'فخمه', 'لافت', 'كبير', 'سهره']],
    ['st', 'daily', ['يومي', 'يوميه', 'دوام']],
    ['st', 'modern', ['عصري', 'مودرن']]
  ];
  function parse(q) {
    const f = { st: [] }; const t = norm(q); const raw = t.split(/\s+/);
    const words = new Set(); raw.forEach(w => { words.add(w); [/^و/, /^ال/, /^لل/, /^ل/, /^بال/, /^ب/, /^ول/, /^وال/].forEach(r => { if (r.test(w) && w.length > 3) words.add(w.replace(r, '')); }); });
    for (const [k, v, ws] of LEX) {
      if (ws.some(w => words.has(w) || (w.length > 3 && t.includes(w)))) {
        if (k === 'st') { if (!f.st.includes(v)) f.st.push(v); } else if (!f[k]) f[k] = v;
      }
    }
    if (f.to === 'baby' && !f.occ) f.occ = 'birth';
    // budget
    const m = t.match(/(تحت|اقل من|اقل|حدود|بحدود|الى|لين|ب|ما يزيد عن)?\s*(\d+(?:[.,]\d+)?)\s*(الاف|الف|ك|k)?/);
    if (m && m[2] && !new RegExp(m[2].replace('.', '\\.') + '\\s*(غرام|جرام|غ|ملم|قيراط)').test(t)) {
      let n = parseFloat(m[2].replace(',', '.'));
      if (m[3] || n < 200) n *= 1000;
      if (n >= 300) { f.max = /حدود/.test(m[1] || '') ? n * 1.2 : n; }
    }
    if (/فوق|اكثر من/.test(t)) { const mm = t.match(/(فوق|اكثر من)\s*(\d+)\s*(الاف|الف)?/); if (mm) { f.min = +mm[2] * (mm[3] || +mm[2] < 200 ? 1000 : 1); delete f.max; } }
    return f;
  }
  function understood(f) {
    const out = [];
    if (f.type) out.push(['type', D.types[f.type]]);
    if (f.to) out.push(['to', R[f.to].t]);
    if (f.occ) out.push(['occ', O[f.occ].t]);
    if (f.metal) out.push(['metal', D.metals[f.metal]]);
    if (f.stone) out.push(['stone', { diamond: 'ألماس', pearl: 'لؤلؤ', emerald: 'زمرد' }[f.stone]]);
    (f.st || []).forEach(k => out.push(['st:' + k, ST[k].t]));
    if (f.max) out.push(['max', `حتى ${fmt(f.max)} ر.س`]);
    if (f.min) out.push(['min', `من ${fmt(f.min)} ر.س`]);
    return out;
  }
  function filterList(f) {
    let L = D.products.slice();
    if (f.type) L = L.filter(p => p.type === f.type);
    if (f.metal) L = L.filter(p => p.metal === f.metal || (f.metal === 'white' && p.id === 'p13'));
    if (f.stone) L = L.filter(p => (p.stoneLine || '').includes({ diamond: 'ماس', pearl: 'لؤلؤ', emerald: 'زمرد' }[f.stone]));
    if (f.house) L = L.filter(p => p.house === f.house);
    if (f.max) L = L.filter(p => p.price <= f.max);
    if (f.min) L = L.filter(p => p.price >= f.min);
    if (f.days) L = L.filter(p => p.ships <= f.days);
    if (f.to) L = L.filter(p => fits(p, f.to));
    L.forEach(p => p._s = score(p, f));
    if (f.sort === 'low') L.sort((a, b) => a.price - b.price);
    else if (f.sort === 'high') L.sort((a, b) => b.price - a.price);
    else L.sort((a, b) => b._s - a._s);
    if (f.to || f.occ) L = L.filter(p => p._s > -6);
    return L;
  }

  /* ---------- card ---------- */
  function card(p, f) {
    const sv = S.saved.includes(p.id);
    return `<a class="card rv" href="#/p/${p.id}">
      <div class="ph"><img src="${img(p.id, 's')}" alt="${esc(p.kind + ' ' + p.name)} من ${esc(H(p.house).name)}" loading="lazy" decoding="async">
      <button class="sv ${sv ? 'on' : ''}" data-save="${p.id}" aria-label="حفظ">${ic('save')}</button></div>
      <div class="meta"><span class="hs">${esc(H(p.house).name)}</span><span class="nm">${esc(p.kind)} ${esc(p.name)}</span><span class="pr">${sar(p.price)}</span>
      ${f ? `<span class="why">${esc(reason(p, f))}</span>` : ''}</div></a>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-save]');
    if (b) { e.preventDefault(); e.stopPropagation(); toggleSave(b.dataset.save); b.classList.toggle('on', S.saved.includes(b.dataset.save)); }
  });
  function toggleSave(id) {
    const i = S.saved.indexOf(id);
    if (i >= 0) { S.saved.splice(i, 1); toast('أزيلت من المحفوظات'); } else { S.saved.push(id); toast('حفظناها لك'); }
    save();
  }

  /* ---------- pages ---------- */
  const pages = {};

  pages.home = () => {
    const picks = ['p01', 'p04', 'p02', 'p15', 'p10', 'p03', 'p09', 'p07'].map(byId);
    return `
    <section class="hero">
      <img src="img/hero.jpg" alt="خاتم ماسة وحلق لؤلؤ وسوار ذهب على حجر دافئ" fetchpriority="high">
      <div class="hin">
        <span class="eyebrow rv">مصاغ من كُن</span>
        <h1 class="h1 rv">القطعة الصحيحة تبدأ بمن سيلبسها</h1>
        <p class="lead rv">نجمع أرقى دور المجوهرات في مكان واحد ونسألك عمن تحب قبل أن نريك أي قطعة</p>
        <form class="ask rv" data-ask><input name="q" placeholder="اكتب بكلماتك مثل سوار لأمي تحت 5 آلاف" autocomplete="off" enterkeyhint="search"><button class="go" aria-label="ابحث">${ic('search')}</button></form>
        <div class="acts rv"><a class="btn dark" href="#/for">ابدأ بمن سيلبسها</a><a class="btn line" href="#/shop">تصفح القطع</a></div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <div class="head"><div><span class="eyebrow rv">لمن</span><h2 class="h2 rv">كل قطعة لها صاحب</h2></div><p class="lead rv">اختر من ستهديه ونرتب لك ما يشبهه من كل الدور</p></div>
        <div class="whom rv">${D.recipients.map(r => `<a href="#/for/${r.k}"><b>${r.t}</b><span>${r.s}</span></a>`).join('')}</div>
      </div>
    </section>

    <section class="sec ivory tight">
      <div class="wrap">
        <div class="head"><h2 class="h2 rv">المناسبة تختار نصف القطعة</h2><a class="link rv" href="#/for">دليل مصاغ يكمل النصف الآخر</a></div>
        <div class="rail rv">${D.occasions.map(o => `<a class="occ" href="#/shop?occ=${o.k}"><div class="ph"><img src="${img(o.img, 's')}" alt="" loading="lazy"></div><b>${o.t}</b></a>`).join('')}</div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <div class="head"><div><span class="eyebrow rv">مختارات هذا الأسبوع</span><h2 class="h2 rv">قطع اخترناها من الدور بعناية</h2></div><a class="link rv" href="#/shop">كل القطع</a></div>
        <div class="grid">${picks.map(p => card(p)).join('')}</div>
      </div>
    </section>

    <section class="sec dark">
      <div class="wrap clar">
        <div>
          <span class="eyebrow rv">سعر واضح</span>
          <h2 class="h2 rv" style="margin:14px 0 18px">تعرف لماذا تدفع ما تدفع</h2>
          <p class="lead rv" style="color:#C9D1CB">كل قطعة في مصاغ تعرض سعرها كما تضعه الدار دون أي زيادة منا ونفصله لك سطرا سطرا الذهب بسعر اليوم ثم المصنعية ثم الأحجار ثم الضريبة</p>
          <p class="rv" style="margin-top:22px;font-size:14px;color:#A9B6AE">سعر غرام الذهب عيار 18 اليوم <span class="num">${D.RATE[18]}</span> ر.س كما حدثته الدور في ${D.RATE_DATE}</p>
        </div>
        <div class="rv">${breakdown(byId('p01'))}<p style="font-size:13px;color:#A9B6AE;margin-top:12px">مثال من سوار ندى لدى أتيليه نوى</p></div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <div class="head"><div><span class="eyebrow rv">ما لا تجده في محل</span><h2 class="h2 rv">خدمات صممت لمن يهدي</h2></div></div>
        <div class="svc rv">
          <a href="#/shop"><span class="ic">${ic('camera')}</span><b>جربها قبل أن تطلبها</b><p>ضع القطعة على يدك أو أذنك بكاميرا جوالك وشاركها مع من تثق برأيه</p></a>
          <a href="#/p/p05"><span class="ic">${ic('whisper')}</span><b>أرسلي تلميحا</b><p>رسالة لطيفة تصل لمن يحبك فيها القطعة التي تتمنينها دون أن تطلبي</p></a>
          <a href="#/p/p11"><span class="ic">${ic('people')}</span><b>هدية من العائلة</b><p>يجتمع الإخوة على هدية واحدة لأمهم وكل واحد يدفع نصيبه برابط واحد</p></a>
          <a href="#/size"><span class="ic">${ic('ruler')}</span><b>مقاسها دون أن تسأل</b><p>مسطرة مقاس دقيقة على الشاشة وطرق هادئة تحفظ المفاجأة</p></a>
          <a href="#/me"><span class="ic">${ic('cal')}</span><b>أحبتي ومناسباتهم</b><p>احفظ مقاسات من تحب وذوقهم وتواريخهم ونذكرك قبل كل مناسبة بأسبوعين</p></a>
          <a href="#/guide/karat"><span class="ic">${ic('shield')}</span><b>دمغة وضمان وشهادة</b><p>كل قطعة بدمغة العيار الرسمية وضمان الدار وشهادة الألماس حين يوجد</p></a>
        </div>
      </div>
    </section>

    <section class="sec ivory">
      <div class="wrap">
        <div class="head"><div><span class="eyebrow rv">الدور</span><h2 class="h2 rv">بيوت صنعة اخترناها واحدة واحدة</h2></div><a class="link rv" href="#/houses">لدار المجوهرات</a></div>
        <div class="hs-list">${Object.values(D.houses).map(h => `<a class="hcard rv" href="#/shop?house=${h.id}"><span class="mk">${h.mark}</span><b>${h.name}</b><span>${h.city} · ${h.craft}</span></a>`).join('')}</div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <div class="head"><div><span class="eyebrow rv">دليل مصاغ</span><h2 class="h2 rv">قبل أن تختار</h2></div></div>
        <div class="svc rv">${D.guides.map(g => `<a href="#/guide/${g.slug}"><b>${g.t}</b><p>${g.d}</p><span class="link" style="margin-top:auto;align-self:flex-start">اقرأ</span></a>`).join('')}</div>
      </div>
    </section>

    <section class="sec dark">
      <div class="wrap split">
        <div>
          <span class="kon-x rv"><span class="serif" style="font-size:28px">كُن</span><span class="x">×</span><span class="serif" style="font-size:28px">مصاغ</span></span>
          <h2 class="h2 rv" style="margin:20px 0">الجمال موجود والذي ينقصه هو طريقة العرض</h2>
          <p class="lead rv" style="color:#C9D1CB">بنت كُن مصاغ لأن دور المجوهرات تصنع قطعا تستحق أكثر مما يقدمه لها العرض اليوم ولأن من يهدي يضيع بين الصور المتشابهة هنا نفهم من تحب أولا ثم نوصل له القطعة التي تشبهه</p>
          <div class="rv" style="margin-top:28px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn light" href="#/kon">لماذا بنينا مصاغ</a><a class="btn line" style="border-color:rgba(239,233,221,.4);color:#EFE9DD" href="#/houses">انضم كدار</a></div>
        </div>
        <div class="ph rv"><img src="${img('p05')}" alt="" loading="lazy"></div>
      </div>
    </section>`;
  };

  function breakdown(p, light) {
    const pr = p.pr;
    const mLabel = p.metal === 'silver' ? `فضة 925 · <span class="num">${p.g}</span> غ × <span class="num">${pr.rate}</span>` : p.id === 'p13' ? 'ذهب 18 وبلاتين حسب الوزن' : `ذهب عيار ${p.karat} · <span class="num">${p.g}</span> غ × <span class="num">${pr.rate}</span>`;
    return `<div class="bk">
      <div><span>${mLabel}</span><span>${sar(pr.gold)}</span></div>
      <div><span>المصنعية</span><span>${sar(pr.making)}</span></div>
      ${pr.stones ? `<div><span>${esc(p.stoneLine || 'الأحجار')}</span><span>${sar(pr.stones)}</span></div>` : ''}
      <div><span>${p.vatFree ? 'ضريبة القيمة المضافة معفاة لسبائك الاستثمار' : 'ضريبة القيمة المضافة 15 بالمئة'}</span><span>${sar(pr.vat)}</span></div>
      <div class="t"><span>السعر</span><span>${sar(pr.total)}</span></div></div>`;
  }

  /* ---------- concierge ---------- */
  const CG = [
    { k: 'to', q: 'لمن هذه القطعة', sub: 'نبدأ بها دائما', opts: () => D.recipients.map(r => ({ v: r.k, t: r.t, s: r.s })) },
    { k: 'occ', q: f => `ما المناسبة ${f.to === 'self' ? '' : ''}`, sub: 'المناسبة تغير القطعة', opts: f => D.occasions.filter(o => f.to !== 'baby' || ['birth', 'eid', 'treasury'].includes(o.k)).map(o => ({ v: o.k, t: o.t })) },
    { k: 'st', multi: true, q: f => f.to === 'man' ? 'كيف يلبس عادة' : f.to === 'baby' ? 'ما الذي يهمك في هديته' : f.to === 'self' ? 'ما الذي يشبهك' : 'كيف تصف ذوقها', sub: 'اختر ما ينطبق ولو أكثر من واحد',
      opts: f => f.to === 'man' ? [{ v: 'quiet', t: 'رسمي وهادئ' }, { v: 'bold', t: 'يحب القطع الثقيلة' }, { v: 'daily', t: 'شيء يلبسه كل يوم' }] :
        f.to === 'baby' ? [{ v: 'yellow', t: 'ذهب يحفظ قيمته' }, { v: 'quiet', t: 'قطعة صغيرة آمنة' }] : D.styles.map(s => ({ v: s.k, t: s.t })) },
    { k: 'type', q: 'هل في بالك قطعة معينة', sub: 'أو دعنا نقترح', opts: f => [{ v: 'any', t: 'اقترحوا علي', s: 'الأفضل غالبا' }].concat(
      Object.entries(D.types).filter(([k]) => f.to === 'man' ? ['ring', 'cufflinks', 'bar'].includes(k) : f.to === 'baby' ? ['bracelet', 'bar'].includes(k) : k !== 'cufflinks').map(([k, t]) => ({ v: k, t }))) },
    { k: 'max', q: 'ما الحد الذي يريحك', sub: 'نعرض ما يناسبه فقط ولن نتجاوزه', opts: () => [
      { v: 2000, t: 'حتى 2,000 ر.س' }, { v: 5000, t: 'حتى 5,000 ر.س' }, { v: 10000, t: 'حتى 10,000 ر.س' }, { v: 25000, t: 'حتى 25,000 ر.س' }, { v: 0, t: 'مفتوح', s: 'المهم القطعة' }] },
    { k: 'days', q: 'متى تحتاجها', sub: 'الدور تشحن مباشرة ونحسب لك موعد الوصول', opts: () => [
      { v: 3, t: 'خلال ثلاثة أيام' }, { v: 5, t: 'هذا الأسبوع' }, { v: 0, t: 'لا يهم الوقت' }] }
  ];
  let cgState = null;
  pages.for = (pre) => {
    cgState = { i: 0, f: { st: [] } };
    if (pre && R[pre]) { cgState.f.to = pre; cgState.i = 1; }
    return `<div class="wrap cg" id="cg"></div>`;
  };
  function cgRender() {
    const box = $('#cg'); if (!box) return;
    const { i, f } = cgState; const st = CG[i];
    const q = typeof st.q === 'function' ? st.q(f) : st.q;
    const opts = st.opts(f);
    const val = f[st.k];
    box.innerHTML = `
      <div class="top"><button class="btn sm line" data-cgb ${i === 0 ? 'style="visibility:hidden"' : ''}>${ic('back')} رجوع</button><span class="eyebrow">${i + 1} من ${CG.length}</span><a class="ib" href="#/" aria-label="إغلاق">${ic('close')}</a></div>
      <div class="bar"><i style="width:${(i / CG.length) * 100}%"></i></div>
      <div class="q stepin">
        <div><span class="eyebrow">${st.sub}</span><h2 class="h2" style="margin-top:10px">${q}</h2></div>
        <div class="opts">${opts.map(o => {
          const on = st.multi ? (val || []).includes(o.v) : val === o.v;
          return `<button class="opt ${on ? 'on' : ''}" data-v="${o.v}"><b>${o.t}</b>${o.s ? `<span>${o.s}</span>` : ''}</button>`;
        }).join('')}</div>
        ${st.multi ? `<div class="ft2"><button class="btn dark" data-cgn>${(val || []).length ? 'التالي' : 'تخطي'}</button></div>` : ''}
      </div>`;
    $$('.opt', box).forEach(b => b.onclick = () => {
      let v = b.dataset.v; if (st.k === 'max' || st.k === 'days') v = +v;
      if (st.multi) { const a = f[st.k] = f[st.k] || []; const j = a.indexOf(v); j >= 0 ? a.splice(j, 1) : a.push(v); cgRender(); return; }
      f[st.k] = v; b.classList.add('on'); setTimeout(next, 260);
    });
    const nb = $('[data-cgn]', box); if (nb) nb.onclick = next;
    $('[data-cgb]', box).onclick = () => { cgState.i = Math.max(0, i - 1); cgRender(); };
  }
  function next() {
    cgState.i++;
    if (cgState.i >= CG.length) {
      const f = cgState.f; S.prof = f; save();
      location.hash = '#/picks';
    } else cgRender();
  }

  pages.picks = () => {
    const f = S.prof; if (!f) { location.hash = '#/for'; return ''; }
    const ff = Object.assign({}, f, { max: f.max || 0, days: f.days || 0 });
    let L = D.products.map(p => (p._s = score(p, ff), p)).filter(p => !ff.max || p.price <= ff.max * 1.05).sort((a, b) => b._s - a._s);
    if (ff.to) { const strict = L.filter(p => fits(p, ff.to)); L = strict.concat(L.filter(p => !fits(p, ff.to) && !p.to.includes('man') && !(p.to.length === 1 && p.to[0] === 'baby')).slice(0, 3)); }
    if (ff.type && ff.type !== 'any') { const exact = L.filter(p => p.type === ff.type); if (exact.length) L = exact.concat(L.filter(p => p.type !== ff.type).slice(0, 2)); }
    const top = L.slice(0, 3), more = L.slice(3, 9);
    const who = R[f.to];
    return `<div class="wrap" style="padding:56px var(--pad) 0">
      <span class="eyebrow rv">${who ? who.t : ''}${f.occ ? ' · ' + O[f.occ].t : ''}${f.max ? ' · حتى ' + fmt(f.max) + ' ر.س' : ''}</span>
      <h1 class="h1 rv" style="font-size:clamp(36px,5vw,70px);margin:12px 0 14px">${top.length ? `ثلاث قطع اخترناها ${recipName[f.to] || ''}` : 'لم نجد ما يطابق تماما'}</h1>
      <p class="lead rv">${top.length ? 'رتبناها حسب ما أخبرتنا به وتحت كل قطعة سبب اختيارها' : 'وسعنا لك الاختيار قليلا'}</p>
      <div class="chips rv" style="margin:24px 0 40px"><a class="chip" href="#/for">${ic('back')} أعد الأسئلة</a>${f.to && f.to !== 'self' ? `<button class="chip" data-keep>${ic('people')} احفظها في أحبتي</button>` : ''}</div>
      <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${top.map(p => card(p, ff)).join('')}</div>
      ${more.length ? `<div class="head" style="margin-top:90px"><h2 class="h3 rv">وقد تعجبك أيضا</h2><a class="link" href="#/shop">كل القطع</a></div><div class="grid">${more.map(p => card(p)).join('')}</div>` : ''}
    </div><div style="height:100px"></div>`;
  };
  function afterPicks() {
    const b = $('[data-keep]'); if (!b) return;
    b.onclick = () => personSheet({ rel: S.prof.to, occ: S.prof.occ, st: S.prof.st });
  }

  /* ---------- shop ---------- */
  pages.shop = (_, qs) => {
    const f = { st: [] };
    const q = qs.get('q') || '';
    if (q) Object.assign(f, parse(q));
    ['type', 'metal', 'stone', 'to', 'occ', 'house', 'sort'].forEach(k => { if (qs.get(k)) f[k] = qs.get(k); });
    ['max', 'min', 'days'].forEach(k => { if (qs.get(k)) f[k] = +qs.get(k); });
    shopF = f; shopQ = q;
    const L = filterList(f);
    const u = understood(f);
    const title = f.house ? H(f.house).name : f.occ && !q ? O[f.occ].t : q ? 'نتائج طلبك' : 'كل القطع';
    return `<div class="wrap">
      <div class="shop-top">
        <h1 class="h2 rv">${esc(title)}</h1>
        ${f.house ? `<p class="lead">${esc(H(f.house).line)} · ${esc(H(f.house).city)}</p>` : ''}
        <form class="ask" data-ask style="max-width:720px"><input name="q" value="${esc(q)}" placeholder="اكتب ما تبحث عنه بكلماتك" autocomplete="off" enterkeyhint="search"><button class="go" aria-label="ابحث">${ic('search')}</button></form>
        ${u.length ? `<div class="understood"><span>فهمنا</span>${u.map(([k, t]) => `<button class="chip on" data-rm="${k}">${esc(t)} ${ic('close')}</button>`).join('')}</div>` : ''}
      </div>
      <div class="tools2"><button class="chip" data-filters>${ic('filter')} تصفية</button><span class="muted" style="font-size:14px">${L.length} قطعة</span>
        <select data-sort aria-label="ترتيب"><option value="">الأنسب</option><option value="low" ${f.sort === 'low' ? 'selected' : ''}>الأقل سعرا</option><option value="high" ${f.sort === 'high' ? 'selected' : ''}>الأعلى سعرا</option></select></div>
      ${L.length ? `<div class="grid">${L.map(p => card(p, (f.to || f.occ) ? f : null)).join('')}</div>` :
        `<div class="empty"><h3 class="h3">لم نجد قطعة بهذا الوصف بعد</h3><p class="muted">سجلنا طلبك وسنعرضه على الدور فهذا بالضبط ما يساعدها على صنع ما ينقص</p><a class="btn dark" href="#/for">دعنا نقترح عليك</a></div>`}
      <div style="height:100px"></div></div>`;
  };
  let shopF = {}, shopQ = '';
  function shopUrl(f, q) {
    const p = new URLSearchParams(); if (q) p.set('q', q);
    const parsed = q ? parse(q) : {};
    ['type', 'metal', 'stone', 'to', 'occ', 'house', 'sort', 'max', 'min', 'days'].forEach(k => { if (f[k] && f[k] !== parsed[k]) p.set(k, f[k]); });
    return '#/shop' + (p.toString() ? '?' + p : '');
  }
  function afterShop() {
    $$('[data-rm]').forEach(b => b.onclick = () => {
      const k = b.dataset.rm; const f = Object.assign({}, shopF);
      let q = shopQ;
      if (k.startsWith('st:')) f.st = f.st.filter(x => x !== k.slice(3)); else delete f[k];
      // rebuild query without parsed words: simplest is to drop free text and keep explicit filters
      q = '';
      location.hash = shopUrl(f, q);
    });
    const so = $('[data-sort]'); if (so) so.onchange = () => { shopF.sort = so.value; location.hash = shopUrl(shopF, shopQ); };
    const fb = $('[data-filters]'); if (fb) fb.onclick = filterSheet;
  }
  function filterSheet() {
    const f = Object.assign({}, shopF);
    const grp = (t, k, opts) => `<div class="fgroup"><h5>${t}</h5><div class="chips">${opts.map(([v, l]) => `<button class="chip ${String(f[k]) === String(v) ? 'on' : ''}" data-fk="${k}" data-fv="${v}">${l}</button>`).join('')}</div></div>`;
    sheet(`<h3 class="h3" style="margin-bottom:6px">تصفية</h3>
      ${grp('القطعة', 'type', Object.entries(D.types))}
      ${grp('لمن', 'to', D.recipients.map(r => [r.k, r.t]))}
      ${grp('المناسبة', 'occ', D.occasions.map(o => [o.k, o.t]))}
      ${grp('المعدن', 'metal', Object.entries(D.metals))}
      ${grp('الحجر', 'stone', [['diamond', 'ألماس'], ['pearl', 'لؤلؤ'], ['emerald', 'زمرد']])}
      ${grp('السعر', 'max', [[2000, 'حتى 2,000'], [5000, 'حتى 5,000'], [10000, 'حتى 10,000'], [25000, 'حتى 25,000']])}
      ${grp('يصل خلال', 'days', [[2, 'يومين'], [3, 'ثلاثة أيام'], [5, 'أسبوع']])}
      ${grp('الدار', 'house', Object.values(D.houses).map(h => [h.id, h.name]))}
      <div style="display:flex;gap:10px;margin-top:22px"><button class="btn dark wide" data-apply>اعرض النتائج</button><button class="btn line" data-clear>مسح</button></div>`, pn => {
      $$('[data-fk]', pn).forEach(b => b.onclick = () => {
        const k = b.dataset.fk; const v = b.dataset.fv;
        if (String(f[k]) === v) delete f[k]; else f[k] = isNaN(+v) ? v : +v;
        $$(`[data-fk="${k}"]`, pn).forEach(x => x.classList.toggle('on', String(f[k]) === x.dataset.fv));
      });
      $('[data-apply]', pn).onclick = () => { closeSheet(); location.hash = shopUrl(f, ''); };
      $('[data-clear]', pn).onclick = () => { closeSheet(); location.hash = '#/shop'; };
    });
  }

  /* ---------- product ---------- */
  pages.p = (id) => {
    const p = byId(id); if (!p) return pages.notfound();
    const h = H(p.house);
    const prof = S.prof;
    const sizes = p.size === 'ring' || p.type === 'ring' ? ['48', '50', '52', '54', '56', '58', '60'] : p.type === 'bracelet' && p.to[0] !== 'baby' ? ['S', 'M', 'L'] : null;
    const people = S.people.filter(x => x.ring || x.wrist);
    const arrive = new Date(Date.now() + (p.ships + 1) * 864e5).toLocaleDateString('ar-SA-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
    const sim = D.products.filter(x => x.id !== p.id && (x.type === p.type || x.to.some(t => p.to.includes(t)))).slice(0, 4);
    return `<div class="wrap"><div class="pd">
      <div class="gal"><div class="ph" data-zoom><img src="${img(p.id)}" alt="${esc(p.kind + ' ' + p.name)}"><span class="badge">${ic('camera')} اضغط للتكبير</span></div></div>
      <div class="info">
        <a class="eyebrow" href="#/shop?house=${h.id}">${esc(h.name)} · ${esc(h.city)}</a>
        <h1 class="h1">${esc(p.kind)} ${esc(p.name)}</h1>
        <p class="lead" style="margin-top:-8px">${esc(p.line)}</p>
        <div class="price">${sar(p.price)}</div>
        ${prof && prof.to && p.to.includes(prof.to) ? `<div class="why-box"><b>لماذا قد تناسب ${esc(R[prof.to].t.replace('ل', ''))}</b>${esc(reason(p, prof))}</div>` : ''}
        ${sizes ? `<div><div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:14px"><span class="muted">المقاس</span><a class="link" href="#/size">لا تعرف المقاس</a></div>
          <div class="sizes" data-sizes>${sizes.map(s => `<button data-sz="${s}">${s}</button>`).join('')}</div>
          ${people.length ? `<div class="chips" style="margin-top:10px">${people.map(x => `<button class="chip" data-psz="${esc(p.type === 'ring' ? x.ring : x.wrist)}">مقاس ${esc(x.name)}</button>`).join('')}</div>` : ''}</div>` : ''}
        ${p.engrave ? `<div class="field"><label>الحرف أو الاسم الذي ينقش على القرص</label><input data-engrave maxlength="12" placeholder="مثل ن أو نورة"></div>` : ''}
        <div class="gift-row"><button class="toggle" data-gift aria-label="هدية"></button><span>هذه هدية · نخفي السعر في الفاتورة وتضيف الدار بطاقة بكلماتك</span></div>
        <div class="field" data-giftmsg style="display:none"><label>كلمات البطاقة</label><textarea maxlength="160" placeholder="اكتب ما تريد أن تقرأه"></textarea></div>
        <div class="acts">
          <button class="btn dark" data-add>${ic('bag')} أضف إلى الحقيبة</button>
          <a class="btn line" href="#/try/${p.id}">${ic('camera')} جربها</a>
          <button class="btn line" data-save="${p.id}">${ic('save')} ${S.saved.includes(p.id) ? 'محفوظة' : 'احفظ'}</button>
          <button class="btn line" data-hint>${ic('whisper')} أرسل تلميحا</button>
          <a class="btn line" href="#/family/${p.id}">${ic('people')} هدية العائلة</a>
        </div>
        <p style="font-size:14px;color:var(--ink2);display:flex;gap:10px;align-items:center">${ic('truck')} تجهزها ${esc(h.name)} وتصل غالبا ${arrive} بشحن مؤمن</p>
        <div class="acc">
          <details open><summary>تفاصيل السعر</summary><div class="bd">${breakdown(p)}<p style="font-size:12.5px;margin-top:10px" class="muted">سعر الغرام ليوم ${D.RATE_DATE} ويتحدث يوميا من الدار</p></div></details>
          <details><summary>القطعة</summary><div class="bd">${p.metal === 'silver' ? 'فضة عيار 925' : p.id === 'p13' ? 'ذهب عيار 18 وبلاتين 950' : `ذهب عيار ${p.karat} ${D.metals[p.metal]}`}${p.pair ? '' : ` بوزن <span class="num">${p.g}</span> غرام`}${p.stoneLine ? `<br>${esc(p.stoneLine)}` : ''}<br>دمغة العيار الرسمية على القطعة</div></details>
          <details><summary>الضمان والإرجاع</summary><div class="bd">ضمان ${esc(h.name)} على الصنعة سنتين وإرجاع خلال سبعة أيام إن لم تلبس القطعة ولم تنقش ${p.size === 'ring' || p.type === 'ring' ? '<br>تعديل المقاس مرة واحدة دون مقابل خلال ثلاثين يوما' : ''}</div></details>
          <details><summary>العناية</summary><div class="bd">${esc(p.care)}</div></details>
          <details><summary>عن ${esc(h.name)}</summary><div class="bd">${esc(h.line)} · ${esc(h.craft)} · ${esc(h.city)}<br><a class="link" href="#/shop?house=${h.id}">كل قطع الدار</a></div></details>
        </div>
      </div></div>
      ${sim.length ? `<div class="head"><h2 class="h3">قد تعجبك أيضا</h2></div><div class="grid">${sim.map(x => card(x)).join('')}</div>` : ''}
      <div style="height:110px"></div></div>
      <div class="buybar"><div><div class="serif" style="font-size:18px">${esc(p.kind)} ${esc(p.name)}</div><div style="font-size:13px" class="muted">${sar(p.price)}</div></div><button class="btn dark sm" data-add2>أضف إلى الحقيبة</button></div>`;
  };
  function afterP(id) {
    const p = byId(id); let size = null, gift = false;
    $$('[data-sz]').forEach(b => b.onclick = () => { size = b.dataset.sz; $$('[data-sz]').forEach(x => x.classList.toggle('on', x === b)); });
    $$('[data-psz]').forEach(b => b.onclick = () => { const v = b.dataset.psz; const t = $(`[data-sz="${v}"]`); if (t) t.click(); else toast('المقاس المحفوظ غير متوفر لهذه القطعة'); });
    const g = $('[data-gift]'); g.onclick = () => { gift = !gift; g.classList.toggle('on', gift); $('[data-giftmsg]').style.display = gift ? '' : 'none'; };
    $('[data-add]').onclick = () => {
      if ($('[data-sizes]') && !size) { toast('اختر المقاس أولا'); $('[data-sizes]').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      const msg = $('[data-giftmsg] textarea').value.trim(); const eng = $('[data-engrave]') ? $('[data-engrave]').value.trim() : '';
      S.bag.push({ id, size, gift, msg, eng, t: Date.now() }); save();
      toast('أضيفت إلى الحقيبة');
    };
    $('[data-hint]').onclick = () => hintSheet(p);
    $('[data-add2]').onclick = () => $('[data-add]').click();
    const bb = $('.buybar'); const tgt = $('[data-add]');
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => bb.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(tgt);
    const z = $('[data-zoom]');
    z.onclick = e => { const r = z.getBoundingClientRect(); z.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%'); z.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%'); z.classList.toggle('z'); };
    z.onmousemove = e => { if (!z.classList.contains('z')) return; const r = z.getBoundingClientRect(); z.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%'); z.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%'); };
    // save button label
    const sb = $('.acts [data-save]'); if (sb) sb.addEventListener('click', () => setTimeout(() => { sb.innerHTML = ic('save') + (S.saved.includes(id) ? ' محفوظة' : ' احفظ'); }, 0));
  }

  /* ---------- hint ---------- */
  function hintSheet(p) {
    sheet(`<h3 class="h3">أرسلي تلميحا</h3><p class="muted" style="margin:6px 0 18px">نصيغ رسالة لطيفة تصل لمن تختارين وفيها هذه القطعة فقط</p>
      <div class="field"><label>اسمك كما يعرفك</label><input data-hf maxlength="24" placeholder="نورة"></div>
      <div class="field" style="margin-top:16px"><label>كلمة صغيرة منك اختياري</label><input data-hm maxlength="80" placeholder="العيد قريب"></div>
      <button class="btn dark wide" style="margin-top:24px" data-hs>${ic('whisper')} أرسل عبر واتساب</button>
      <button class="btn line wide" style="margin-top:10px" data-hc>انسخ الرابط</button>`, pn => {
      const link = () => {
        const u = new URL(location.href); u.hash = `#/hint/${p.id}?f=${encodeURIComponent($('[data-hf]', pn).value.trim())}&m=${encodeURIComponent($('[data-hm]', pn).value.trim())}`;
        return u.toString();
      };
      $('[data-hs]', pn).onclick = () => { const t = `في بالي قطعة من مصاغ وأظنك تعرف ماذا أقصد\n${link()}`; window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank'); };
      $('[data-hc]', pn).onclick = async () => { try { await navigator.clipboard.writeText(link()); toast('نسخنا الرابط'); } catch (e) { prompt('انسخ الرابط', link()); } };
    });
  }
  pages.hint = (id, qs) => {
    const p = byId(id); if (!p) return pages.notfound();
    const from = qs.get('f'), m = qs.get('m');
    return `<div class="wrap split" style="padding:60px var(--pad) 120px">
      <div class="ph rv"><img src="${img(p.id)}" alt=""></div>
      <div><span class="eyebrow rv">تلميح من مصاغ</span>
      <h1 class="h1 rv" style="font-size:clamp(38px,5vw,70px);margin:14px 0">${from ? esc(from) + ' تفكر في هذه القطعة' : 'شخص يحبك يفكر في هذه القطعة'}</h1>
      ${m ? `<p class="lead rv" style="font-family:var(--serif);font-size:24px">«${esc(m)}»</p>` : ''}
      <p class="lead rv" style="margin-top:18px">${esc(p.kind)} ${esc(p.name)} من ${esc(H(p.house).name)} · ${sar(p.price)}</p>
      <div class="rv" style="display:flex;gap:10px;margin-top:28px;flex-wrap:wrap"><a class="btn dark" href="#/p/${p.id}">أهدها القطعة</a><a class="btn line" href="#/family/${p.id}">شارك إخوتك في الهدية</a></div>
      <p class="muted rv" style="font-size:13px;margin-top:22px">لن تعرف أنك فتحت الرابط ولن نرسل لها شيئا</p></div></div>`;
  };

  /* ---------- family gift ---------- */
  pages.family = (id, qs) => {
    const p = byId(id); if (!p) return pages.notfound();
    const n = Math.max(2, Math.min(12, +(qs.get('n') || 4)));
    const paid = Math.min(n, +(qs.get('paid') || 1));
    const share = Math.ceil(p.price / n / 10) * 10;
    return `<div class="wrap two" style="padding:56px var(--pad) 120px">
      <div><span class="eyebrow">هدية من العائلة</span><h1 class="h2" style="margin:12px 0 16px">${esc(p.kind)} ${esc(p.name)} من الجميع</h1>
        <p class="lead">رابط واحد يرسل في قروب العائلة وكل واحد يدفع نصيبه بمدى أو آبل باي وحين يكتمل المبلغ تجهز الدار القطعة وتكتب أسماءكم على البطاقة</p>
        <div class="field" style="margin-top:28px;max-width:360px"><label>عدد المشاركين</label><input type="range" min="2" max="12" value="${n}" class="range" data-n><div class="num" style="font-size:14px" data-nl>${n} مشاركين · نصيب كل واحد ${fmt(share)} ر.س</div></div>
        <div style="margin-top:30px"><div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:8px"><span>اكتمل ${paid} من ${n}</span><span class="num">${fmt(share * paid)} / ${fmt(p.price)}</span></div><div style="height:4px;background:var(--line)"><i style="display:block;height:100%;width:${paid / n * 100}%;background:var(--green)"></i></div></div>
        <div style="display:flex;gap:10px;margin-top:30px;flex-wrap:wrap"><button class="btn dark" data-fs>${ic('people')} أرسل الرابط للعائلة</button><a class="btn line" href="#/p/${p.id}">عودة للقطعة</a></div>
        <p class="muted" style="font-size:13px;margin-top:18px">إن لم يكتمل المبلغ خلال سبعة أيام يعاد لكل واحد نصيبه</p></div>
      <div class="ph" style="aspect-ratio:4/5;overflow:hidden;background:var(--ivory)"><img src="${img(p.id)}" alt="" style="width:100%;height:100%;object-fit:cover"></div></div>`;
  };
  function afterFamily(id) {
    const r = $('[data-n]'); const p = byId(id);
    r.oninput = () => { const n = +r.value; $('[data-nl]').textContent = `${n} مشاركين · نصيب كل واحد ${fmt(Math.ceil(p.price / n / 10) * 10)} ر.س`; };
    r.onchange = () => { history.replaceState(null, '', `#/family/${id}?n=${r.value}`); };
    $('[data-fs]').onclick = () => {
      const u = new URL(location.href); u.hash = `#/family/${id}?n=${r.value}&paid=1`;
      const t = `جمعة على هدية لها من مصاغ ${p.kind} ${p.name}\nنصيب كل واحد ${fmt(Math.ceil(p.price / +r.value / 10) * 10)} ر.س\n${u}`;
      window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank');
    };
  }

  /* ---------- size ---------- */
  pages.size = () => `<div class="wrap" style="padding:56px var(--pad) 120px;max-width:900px">
    <span class="eyebrow">مقاسها دون أن تسأل</span><h1 class="h2" style="margin:12px 0">ضع خاتمها على الدائرة</h1>
    <p class="lead">ضع بطاقة بنكية على المستطيل وحرك المؤشر حتى يطابقها ثم ضع خاتمها على الدائرة وحرك حتى تطابق حافته الداخلية</p>
    <div class="sizer">
      <div data-card style="width:var(--cw,320px);aspect-ratio:85.6/53.98;border:1.5px dashed var(--ink2);border-radius:12px;display:grid;place-items:center;color:var(--mute);font-size:13px">بطاقة بنكية</div>
      <input type="range" min="200" max="480" value="320" class="range" data-cal aria-label="معايرة البطاقة">
      <div class="circ" data-circ></div>
      <input type="range" min="44" max="66" step="1" value="52" class="range" data-rs aria-label="مقاس الخاتم">
      <div class="h3" data-rl></div>
      <button class="btn dark" data-rsv>${ic('people')} احفظه لشخص من أحبتي</button>
    </div>
    <div class="art" style="padding:30px 0 0">${D.guides[0].body.map(([h, t]) => `<h2>${h}</h2><p>${t}</p>`).join('')}</div></div>`;
  function afterSize() {
    const cal = $('[data-cal]'), rs = $('[data-rs]'), c = $('[data-circ]'), card = $('[data-card]'), rl = $('[data-rl]');
    const saved = +localStorage.getItem('masagh.cal') || 320; cal.value = saved;
    const upd = () => {
      const pxPerMm = +cal.value / 85.6; card.style.setProperty('--cw', cal.value + 'px');
      const circ = +rs.value; const d = circ / Math.PI;
      c.style.width = c.style.height = (d * pxPerMm) + 'px';
      rl.innerHTML = `مقاس <span class="num">${circ}</span> · قطر <span class="num">${d.toFixed(1)}</span> ملم`;
      localStorage.setItem('masagh.cal', cal.value);
    };
    cal.oninput = upd; rs.oninput = upd; upd();
    $('[data-rsv]').onclick = () => personSheet({ ring: rs.value });
  }

  /* ---------- people (أحبتي) ---------- */
  function personSheet(pre = {}) {
    sheet(`<h3 class="h3">شخص من أحبتي</h3><p class="muted" style="margin:6px 0 16px">يحفظ على جهازك فقط ونستخدمه لنقترح ونذكرك</p>
      <div class="field"><label>الاسم أو كما تناديه</label><input data-pn maxlength="20" placeholder="أمي" value="${esc(pre.name || '')}"></div>
      <div class="field" style="margin-top:14px"><label>صلته بك</label><select data-pr>${D.recipients.filter(r => r.k !== 'self').map(r => `<option value="${r.k}" ${pre.rel === r.k ? 'selected' : ''}>${r.t.replace('ل', '')}</option>`).join('')}</select></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px"><div class="field"><label>مقاس الخاتم</label><input data-ps inputmode="numeric" value="${esc(pre.ring || '')}" placeholder="52"></div><div class="field"><label>مقاس السوار</label><select data-pw><option value="">لا أعرف</option><option>S</option><option>M</option><option>L</option></select></div></div>
      <div class="field" style="margin-top:14px"><label>أقرب مناسبة لها</label><input type="date" data-pd></div>
      <button class="btn dark wide" style="margin-top:22px" data-psv>احفظ</button>`, pn => {
      $('[data-psv]', pn).onclick = () => {
        const name = $('[data-pn]', pn).value.trim() || R[$('[data-pr]', pn).value].t.replace('ل', '');
        S.people.push({ name, rel: $('[data-pr]', pn).value, ring: $('[data-ps]', pn).value.trim(), wrist: $('[data-pw]', pn).value, date: $('[data-pd]', pn).value, st: pre.st || [], occ: pre.occ || '' });
        save(); closeSheet(); toast(`حفظنا ${name} في أحبتي`);
        if (location.hash.startsWith('#/me')) route();
      };
    });
  }
  pages.me = () => {
    const up = S.people.filter(x => x.date).map(x => { const d = new Date(x.date); const now = new Date(); d.setFullYear(now.getFullYear()); if (d < now) d.setFullYear(now.getFullYear() + 1); return { x, d, days: Math.ceil((d - now) / 864e5) }; }).sort((a, b) => a.d - b.d);
    const saved = S.saved.map(byId).filter(Boolean);
    return `<div class="wrap" style="padding:56px var(--pad) 120px">
      <span class="eyebrow">حسابي في مصاغ</span><h1 class="h2" style="margin:10px 0 40px">أحبتي ومناسباتهم</h1>
      <div class="two"><div>
        <div class="head" style="margin-bottom:18px"><h2 class="h3">أحبتي</h2><button class="btn sm line" data-addp>${ic('people')} أضف شخصا</button></div>
        ${S.people.length ? `<div class="people">${S.people.map((x, i) => `<div class="person"><span class="eyebrow">${esc((R[x.rel] || {}).t || '')}</span><b>${esc(x.name)}</b><span class="muted" style="font-size:14px">${x.ring ? 'الخاتم ' + esc(x.ring) : ''} ${x.wrist ? ' · السوار ' + esc(x.wrist) : ''}</span>
          <div style="display:flex;gap:8px;margin-top:8px"><a class="btn sm dark" href="#/for/${esc(x.rel)}">اقترحوا لها</a><button class="btn sm line" data-delp="${i}">حذف</button></div></div>`).join('')}</div>` :
          `<p class="muted">لم تضف أحدا بعد · احفظ مقاس أمك وذوق زوجتك وتاريخ ميلاد ابنتك مرة واحدة ولن تحتاج أن تسأل مرة أخرى</p>`}
        <h2 class="h3" style="margin:56px 0 12px">المحفوظات</h2>
        ${saved.length ? `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr))">${saved.map(p => card(p)).join('')}</div>` : '<p class="muted">احفظ أي قطعة لتعود لها هنا</p>'}
        <h2 class="h3" style="margin:56px 0 12px">طلباتي</h2>
        ${S.orders.length ? S.orders.slice().reverse().map(o => `<a href="#/order/${o.no}" class="cal" style="display:block"><div><span>طلب <span class="num">${o.no}</span></span><span class="muted">${sar(o.total)}</span></div></a>`).join('') : '<p class="muted">لا توجد طلبات بعد</p>'}
      </div>
      <aside class="sum"><h2 class="h3" style="margin-bottom:6px">المناسبات القادمة</h2><p class="muted" style="font-size:14px;margin-bottom:10px">نذكرك قبلها بأسبوعين ومعك ثلاث قطع مقترحة</p>
        <div class="cal">${up.length ? up.map(u => `<div><span>${esc(u.x.name)}</span><span class="num muted">${u.days} يوما</span></div>`).join('') : '<div><span class="muted">أضف تاريخا لشخص من أحبتي</span></div>'}</div></aside></div></div>`;
  };
  function afterMe() {
    $('[data-addp]').onclick = () => personSheet();
    $$('[data-delp]').forEach(b => b.onclick = () => { S.people.splice(+b.dataset.delp, 1); save(); route(); });
  }

  /* ---------- bag / checkout ---------- */
  const bagTotal = () => S.bag.reduce((s, x) => s + byId(x.id).price, 0);
  pages.bag = () => {
    if (!S.bag.length) return `<div class="wrap empty" style="min-height:60vh"><h1 class="h2">الحقيبة فارغة</h1><p class="muted">ابدأ بمن سيلبسها ونحن نرتب الباقي</p><a class="btn dark" href="#/for">ابدأ</a></div>`;
    return `<div class="wrap two" style="padding:56px var(--pad) 120px"><div><h1 class="h2" style="margin-bottom:20px">الحقيبة</h1>
      ${S.bag.map((x, i) => { const p = byId(x.id); return `<div class="bag-item"><a href="#/p/${p.id}"><img src="${img(p.id, 's')}" alt=""></a><div><span class="eyebrow">${esc(H(p.house).name)}</span><div class="serif" style="font-size:22px">${esc(p.kind)} ${esc(p.name)}</div>
        <div class="muted" style="font-size:14px">${x.size ? 'المقاس ' + esc(x.size) : ''}${x.eng ? ' · نقش ' + esc(x.eng) : ''}${x.gift ? ' · هدية بسعر مخفي' : ''}</div>${x.msg ? `<div style="font-size:14px;margin-top:6px">«${esc(x.msg)}»</div>` : ''}<button class="link" style="font-size:13px;margin-top:10px" data-rmb="${i}">إزالة</button></div><div class="num">${fmt(p.price)}</div></div>`; }).join('')}</div>
      <aside class="sum"><h2 class="h3">الملخص</h2><div class="bk" style="margin-top:14px"><div><span>القطع</span><span>${sar(bagTotal())}</span></div><div><span>الشحن المؤمن</span><span>مجاني</span></div><div class="t"><span>الإجمالي</span><span>${sar(bagTotal())}</span></div></div>
      <a class="btn dark wide" style="margin-top:18px" href="#/checkout">إتمام الطلب</a><p class="muted" style="font-size:13px;margin-top:14px">الأسعار شاملة الضريبة · كل دار تشحن قطعتها مباشرة</p></aside></div>`;
  };
  function afterBag() { $$('[data-rmb]').forEach(b => b.onclick = () => { S.bag.splice(+b.dataset.rmb, 1); save(); route(); }); }
  pages.checkout = () => {
    if (!S.bag.length) { location.hash = '#/bag'; return ''; }
    const anyGift = S.bag.some(x => x.gift);
    return `<div class="wrap two" style="padding:56px var(--pad) 120px"><form data-co><h1 class="h2" style="margin-bottom:28px">إتمام الطلب</h1>
      <h2 class="h3" style="margin-bottom:12px">${anyGift ? 'إلى من تصل الهدية' : 'التوصيل'}</h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px">
        <div class="field"><label>الاسم</label><input required name="n"></div><div class="field"><label>الجوال</label><input required name="ph" inputmode="tel" placeholder="05"></div>
        <div class="field"><label>المدينة</label><select name="c">${['الرياض', 'جدة', 'مكة المكرمة', 'المدينة المنورة', 'الدمام', 'الخبر', 'أبها', 'تبوك', 'حائل', 'بريدة'].map(c => `<option>${c}</option>`).join('')}</select></div>
        <div class="field"><label>العنوان الوطني المختصر</label><input name="a" placeholder="RRRD2929"></div>
      </div>
      ${anyGift ? `<div class="field" style="margin-top:18px"><label>اسمك كما يظهر على البطاقة</label><input name="from"></div>` : ''}
      <h2 class="h3" style="margin:36px 0 12px">الدفع</h2>
      <div class="pay" data-pay><button type="button" class="on">مدى</button><button type="button">Apple Pay</button><button type="button">تابي</button><button type="button">تمارا</button></div>
      <p class="muted" style="font-size:13px;margin-top:10px">تابي وتمارا تقسم المبلغ على أربع دفعات دون فوائد</p>
      <button class="btn dark wide" style="margin-top:30px">تأكيد الطلب ${sar(bagTotal())}</button></form>
      <aside class="sum"><h2 class="h3">طلبك</h2>${S.bag.map(x => { const p = byId(x.id); return `<div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--line);font-size:14px"><span>${esc(p.kind)} ${esc(p.name)}</span><span class="num">${fmt(p.price)}</span></div>`; }).join('')}
      <div class="bk" style="border:0"><div class="t"><span>الإجمالي</span><span>${sar(bagTotal())}</span></div></div></aside></div>`;
  };
  function afterCheckout() {
    $$('[data-pay] button').forEach(b => b.onclick = () => $$('[data-pay] button').forEach(x => x.classList.toggle('on', x === b)));
    $('[data-co]').onsubmit = e => {
      e.preventDefault();
      const no = 'M' + String(Date.now()).slice(-6);
      S.orders.push({ no, items: S.bag.slice(), total: bagTotal(), at: Date.now(), city: e.target.c.value });
      S.bag = []; save(); location.hash = '#/order/' + no;
    };
  }
  pages.order = (no) => {
    const o = S.orders.find(x => x.no === no); if (!o) return pages.notfound();
    const houses = [...new Set(o.items.map(x => byId(x.id).house))].map(H);
    return `<div class="wrap" style="padding:64px var(--pad) 120px;max-width:820px">
      <span class="eyebrow">طلب <span class="num">${o.no}</span></span><h1 class="h1" style="font-size:clamp(38px,5vw,66px);margin:12px 0 18px">وصل طلبك إلى ${houses.map(h => esc(h.name)).join(' و')}</h1>
      <p class="lead">نتابعه معك خطوة بخطوة وتصلك رسالة عند كل مرحلة</p>
      <div class="steps" style="margin-top:44px">
        <div class="done"><b>استلمت الدار الطلب</b><span class="muted">الآن</span></div>
        <div><b>تجهيز القطعة وفحصها وتغليفها</b><span class="muted">تصوير القطعة قبل الإغلاق يرسل لك</span></div>
        <div><b>شحن مؤمن إلى ${esc(o.city)}</b><span class="muted">برمز استلام يرسل لجوالك</span></div>
        <div><b>وصلت</b><span class="muted">ومعها الفاتورة والضمان وشهادة الحجر إن وجد</span></div>
      </div>
      <p class="muted" style="font-size:13px;margin-top:30px">نسخة عرض لم يخصم أي مبلغ</p>
      <a class="btn line" href="#/" style="margin-top:20px">العودة إلى مصاغ</a></div>`;
  };

  /* ---------- try-on ---------- */
  pages.try = (id) => {
    const p = byId(id); if (!p) return pages.notfound();
    const where = { ring: 'إصبعك', bracelet: 'معصمك', earrings: 'أذنك', necklace: 'رقبتك', cufflinks: 'كمك', bar: 'كفك' }[p.type];
    return `<div class="try" id="try">
      <video playsinline muted autoplay></video>
      <img class="ov" src="img/cut/${p.id}.webp" alt="" draggable="false">
      <div class="tt"><a class="pill" href="#/p/${p.id}">${ic('close')} إغلاق</a><span style="font-size:14px">${esc(p.kind)} ${esc(p.name)}</span><button class="pill" data-flip>${ic('flip')}</button></div>
      <div class="bt"><p class="hint">اسحب القطعة إلى ${where} وكبرها بإصبعين حتى تستقر · المعاينة تقريبية</p>
        <div class="rowb"><button class="pill" data-sm>أصغر</button><button class="shot" data-shot aria-label="التقط"></button><button class="pill" data-lg>أكبر</button></div></div>
      <div class="start" data-start><img src="img/cut/${p.id}.webp" alt=""><h2 class="h3">جربها على ${where}</h2><p style="opacity:.75;max-width:320px;font-size:14.5px">تعمل الكاميرا على جهازك فقط ولا ترسل أي صورة</p><button class="btn light" data-go>${ic('camera')} افتح الكاميرا</button><a href="#/p/${p.id}" style="opacity:.7;font-size:14px">ليس الآن</a></div>
    </div>`;
  };
  let stream = null;
  function stopCam() { if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } }
  function afterTry(id) {
    const box = $('#try'), v = $('video', box), ov = $('.ov', box);
    document.body.style.overflow = 'hidden';
    let facing = byId(id).type === 'earrings' || byId(id).type === 'necklace' ? 'user' : 'environment';
    const st = { x: 0, y: 0, s: 1, r: 0 };
    const apply = () => ov.style.transform = `translate(calc(-50% + ${st.x}px), calc(-50% + ${st.y}px)) rotate(${st.r}rad) scale(${st.s})`;
    apply();
    async function open() {
      stopCam();
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing }, audio: false });
        v.srcObject = stream; v.style.transform = facing === 'user' ? 'scaleX(-1)' : ''; await v.play().catch(() => {});
        $('[data-start]', box).style.display = 'none';
      } catch (e) { $('[data-start] p', box).textContent = 'لم نتمكن من فتح الكاميرا · اسمح للمتصفح باستخدامها ثم حاول مجددا'; }
    }
    $('[data-go]', box).onclick = open;
    $('[data-flip]', box).onclick = () => { facing = facing === 'user' ? 'environment' : 'user'; open(); };
    $('[data-sm]', box).onclick = () => { st.s *= .9; apply(); };
    $('[data-lg]', box).onclick = () => { st.s *= 1.1; apply(); };
    // gestures
    const pts = new Map(); let base = null;
    ov.addEventListener('pointerdown', e => { ov.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); base = null; });
    ov.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      const prev = pts.get(e.pointerId); const cur = { x: e.clientX, y: e.clientY };
      if (pts.size === 1) { st.x += cur.x - prev.x; st.y += cur.y - prev.y; }
      pts.set(e.pointerId, cur);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x);
        if (base) { st.s *= d / base.d; st.r += ang - base.a; }
        base = { d, a: ang };
      }
      apply();
    });
    const up = e => { pts.delete(e.pointerId); base = null; };
    ov.addEventListener('pointerup', up); ov.addEventListener('pointercancel', up);
    box.addEventListener('wheel', e => { e.preventDefault(); st.s *= e.deltaY < 0 ? 1.06 : .94; apply(); }, { passive: false });
    $('[data-shot]', box).onclick = async () => {
      if (!stream) return;
      const c = document.createElement('canvas'); const W = box.clientWidth, Hh = box.clientHeight; c.width = W * 2; c.height = Hh * 2; const x = c.getContext('2d'); x.scale(2, 2);
      const vr = v.videoWidth / v.videoHeight, br = W / Hh; let sw = v.videoWidth, sh = v.videoHeight, sx = 0, sy = 0;
      if (vr > br) { sw = sh * br; sx = (v.videoWidth - sw) / 2; } else { sh = sw / br; sy = (v.videoHeight - sh) / 2; }
      if (facing === 'user') { x.save(); x.translate(W, 0); x.scale(-1, 1); x.drawImage(v, sx, sy, sw, sh, 0, 0, W, Hh); x.restore(); } else x.drawImage(v, sx, sy, sw, sh, 0, 0, W, Hh);
      const r = ov.getBoundingClientRect(); const w0 = ov.offsetWidth, h0 = ov.offsetHeight;
      x.save(); x.translate(r.left + r.width / 2, r.top + r.height / 2); x.rotate(st.r); x.scale(st.s, st.s); x.drawImage(ov, -w0 / 2, -h0 / 2, w0, h0); x.restore();
      x.font = '500 13px "IBM Plex Sans Arabic"'; x.fillStyle = 'rgba(255,255,255,.85)'; x.textAlign = 'center'; x.fillText('مصاغ', W / 2, Hh - 18);
      c.toBlob(async b => {
        const f = new File([b], 'masagh-tryon.jpg', { type: 'image/jpeg' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: 'ما رأيك' }); } catch (e) {} }
        else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'masagh-tryon.jpg'; a.click(); }
      }, 'image/jpeg', .9);
    };
  }

  /* ---------- guides ---------- */
  pages.guide = (slug) => {
    const g = D.guides.find(x => x.slug === slug); if (!g) return pages.notfound();
    document.title = g.t + ' · مصاغ';
    return `<article class="art"><span class="eyebrow">دليل مصاغ</span><h1 class="h2" style="margin:12px 0 10px">${g.t}</h1><p class="lead">${g.d}</p>${g.body.map(([h, t]) => `<h2>${h}</h2><p>${t}</p>`).join('')}
      <div style="margin-top:44px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn dark" href="#/for">ابدأ بمن سيلبسها</a><a class="btn line" href="#/shop">تصفح القطع</a></div></article>`;
  };

  /* ---------- KON page ---------- */
  pages.kon = () => `<div class="wrap" style="padding:72px var(--pad) 40px;max-width:1000px">
    <span class="kon-x"><span class="serif" style="font-size:30px">كُن</span><span class="x">×</span><span class="serif" style="font-size:30px">مصاغ</span></span>
    <h1 class="h1" style="font-size:clamp(40px,5.4vw,78px);margin:22px 0">لا توجد قطعة سيئة بل عرض لم يجد صاحبه</h1>
    <p class="lead">في كل مدينة سعودية دور مجوهرات تصنع قطعا جميلة وتعرضها بالطريقة نفسها صور متشابهة وأسعار غامضة وزبون يدخل ليبحث عن هدية فيخرج بما رآه أولا لا بما يشبه من يحب</p>
    <p class="lead" style="margin-top:18px">كُن تؤمن أن القيمة تتغير بطريقة العرض لذلك بنت مصاغ بثلاثة أسئلة لمن ولأي مناسبة وما الذي يشبهه ثم وصلت السؤال بأرقى ما تصنعه الدور</p></div>
    <section class="sec tight"><div class="wrap"><div class="kv">
      <div><b>للمشتري</b><p>يجد خلال دقيقة ما كان يبحث عنه أسبوعا ويعرف لماذا يدفع ما يدفع ويرسل الهدية كما يليق بها</p></div>
      <div><b>للدار</b><p>تبقى الدار صاحبة القطعة والسعر والاسم ونحن نجلب لها مشتريا يعرف ما يريد ولا ندفعها لخصم</p></div>
      <div><b>للسوق</b><p>نعرف ما يطلبه الناس ولا يجدونه فنعيده للدور لتصنعه وهذا ما يجعل مصاغ يكبر مع كل سؤال</p></div>
    </div></div></section>
    <section class="sec dark"><div class="wrap split"><div><span class="eyebrow">كُن تشبك</span><h2 class="h2" style="margin:14px 0">مصاغ يشبك ما هو موجود أصلا</h2><p class="lead" style="color:#C9D1CB">صنعة الدور وحاجة المشتري ومناسبات البيت السعودي وتقنية التجربة على الكاميرا في مكان واحد لا يحتاج أحد فيه أن يدفع شيئا مقدما</p></div>
    <div><a class="btn light" href="#/houses">لدور المجوهرات</a></div></div></section>`;

  /* ---------- houses (join) ---------- */
  pages.houses = () => `
    <section class="hhero"><div class="wrap">
      <span class="eyebrow rv">لدور المجوهرات</span>
      <h1 class="h1 rv" style="max-width:12em;margin:16px 0 22px">داركم تصنع ونحن نوصل القطعة لمن ينتظرها</h1>
      <p class="lead rv">مصاغ يعرض قطعكم بأعلى مستوى عرض في المنطقة ويجلب لكم مشتريا يعرف لمن يشتري ولماذا ولا تدفعون شيئا مقدما</p>
      <div class="rv" style="display:flex;gap:12px;margin-top:30px;flex-wrap:wrap"><a class="btn dark" href="#/join">قدم طلب انضمام</a><a class="btn line" href="#/house">شاهد لوحة الدار</a></div>
    </div></section>
    <section class="sec dark"><div class="wrap">
      <h2 class="h2 rv" style="margin-bottom:40px">كيف نعمل معكم</h2>
      <div class="stepsx rv">
        <div><span class="n">01</span><b>تنضمون دون رسوم</b><p class="muted">لا اشتراك ولا رسوم تسجيل ولا تكلفة تصوير</p></div>
        <div><span class="n">02</span><b>نعرض قطعكم كما تستحق</b><p class="muted">تصوير بمستوى الدور العالمية ونسخة للتجربة على الكاميرا وصفحة تحكي صنعتكم</p></div>
        <div><span class="n">03</span><b>نجلب المشتري المناسب</b><p class="muted">دليل لمن وحملات موجهة بالمناسبة والذوق والميزانية</p></div>
        <div><span class="n">04</span><b>تجهزون وتشحنون</b><p class="muted">التغليف والشحن من داركم ونسبة متفق عليها على ما يباع فقط</p></div>
      </div></div></section>
    <section class="sec"><div class="wrap">
      <div class="head"><h2 class="h2 rv">ما يبقى لكم</h2></div>
      <div class="kv rv">
        <div><b>سعركم كما هو</b><p>لا نغير سعر أي قطعة ولا نفرض خصما ويرى المشتري تفصيل السعر بشفافية كاملة</p></div>
        <div><b>اسمكم أولا</b><p>كل قطعة تحمل اسم داركم وصفحتها وقصتها والمشتري يعرف من صنعها</p></div>
        <div><b>ما يطلبه الناس</b><p>تصلكم شهريا قائمة بما بحث عنه المشترون ولم يجدوه حتى تصنعوا ما سيباع قبل أن يصنع</p></div>
        <div><b>مشتر جاهز</b><p>من يصل لقطعتكم أجاب عن ثلاثة أسئلة على الأقل فيعرف ما يريد ومتى يحتاجه</p></div>
        <div><b>تجربة على الكاميرا</b><p>كل قطعة تنضم تحصل على نسخة تجربة تقريبية مجانا ونسخة ثلاثية الأبعاد عند الطلب</p></div>
        <div><b>دفع مضمون</b><p>يتم الدفع قبل التجهيز وتحول مستحقاتكم أسبوعيا مع كشف واضح لكل قطعة</p></div>
      </div></div></section>
    <section class="sec ivory"><div class="wrap split">
      <div><span class="eyebrow rv">من ننضم إليه</span><h2 class="h2 rv" style="margin:14px 0 18px">مصاغ انتقائي عن قصد</h2>
        <p class="lead rv">نقبل عددا محدودا من الدور في كل مدينة حتى يبقى لكل دار حضور حقيقي</p></div>
      <div class="bk rv">
        <div><span>سجل تجاري ساري ورخصة مزاولة الذهب والمجوهرات</span>${ic('check')}</div>
        <div><span>دمغة عيار رسمية على كل قطعة</span>${ic('check')}</div>
        <div><span>صنعة تعرف بها الدار وتشحن خلال أربعة أيام عمل</span>${ic('check')}</div>
        <div><span>شهادة معتمدة لكل ألماسة فوق 0.30 قيراط</span>${ic('check')}</div>
        <div><span>سياسة إرجاع وضمان مكتوبة</span>${ic('check')}</div>
      </div></div></section>
    <section class="sec"><div class="wrap" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:20px">
      <h2 class="h2 rv">نبدأ بعشر قطع</h2><p class="lead rv">أرسلوا لنا عشر قطع تفخرون بها ونعرضها خلال أسبوع ثم نقرر معا</p>
      <a class="btn dark rv" href="#/join">قدم طلب انضمام</a></div></section>`;

  pages.join = () => `<div class="wrap" style="padding:56px var(--pad) 120px;max-width:820px"><span class="eyebrow">طلب انضمام دار</span><h1 class="h2" style="margin:12px 0 30px">عرفونا بداركم</h1>
    <form data-join style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
      <div class="field"><label>اسم الدار</label><input required name="house"></div>
      <div class="field"><label>المدينة</label><input required name="city"></div>
      <div class="field"><label>اسم المسؤول</label><input required name="name"></div>
      <div class="field"><label>الجوال</label><input required name="phone" inputmode="tel"></div>
      <div class="field" style="grid-column:1/-1"><label>بماذا تعرف داركم</label><select name="craft"><option>الذهب الأصفر والصياغة</option><option>الألماس والأحجار الكريمة</option><option>اللؤلؤ</option><option>الفضة والرجال</option><option>التصميم المعاصر</option></select></div>
      <div class="field" style="grid-column:1/-1"><label>حساب إنستغرام أو موقع الدار</label><input name="link" placeholder="@"></div>
      <div class="field" style="grid-column:1/-1"><label>عدد القطع التي تودون البدء بها</label><select name="n"><option>10 قطع</option><option>من 10 إلى 50</option><option>أكثر من 50</option></select></div>
      <button class="btn dark" style="grid-column:1/-1;margin-top:10px">أرسل الطلب</button>
    </form><p class="muted" style="font-size:13px;margin-top:18px">نتواصل معكم خلال يومي عمل لنرتب موعدا في داركم</p></div>`;
  function afterJoin() {
    $('[data-join]').onsubmit = e => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); d.at = Date.now();
      S.apps.push(d); save();
      view.innerHTML = `<div class="wrap empty" style="min-height:60vh"><h1 class="h2">شكرا ${esc(d.house)}</h1><p class="lead">وصل طلبكم وسيتواصل معكم فريق مصاغ خلال يومي عمل</p><a class="btn line" href="#/house">شاهد لوحة الدار</a></div>`;
    };
  }

  /* ---------- house dashboard ---------- */
  let dashTab = 'today';
  pages.house = () => `<div class="dash">
    <aside>
      <div class="who" style="padding:6px 14px 18px;display:flex;gap:12px;align-items:center"><span class="mk" style="width:42px;height:42px;border-radius:50%;border:1px solid var(--line2);display:grid;place-items:center;font:400 20px/1 var(--serif)">ن</span><div><b style="font-weight:400">أتيليه نوى</b><div class="muted" style="font-size:12px">لوحة الدار · مثال</div></div></div>
      ${[['today', 'اليوم', 'box'], ['pieces', 'القطع', 'spark'], ['demand', 'ما يطلبه الناس', 'chart'], ['money', 'المستحقات', 'coin']].map(([k, t, i]) => `<button data-tab="${k}" class="${dashTab === k ? 'on' : ''}">${ic(i)} ${t}</button>`).join('')}
    </aside><main id="dmain"></main></div>`;
  function dashRender() {
    const m = $('#dmain'); if (!m) return;
    $$('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === dashTab));
    const mine = D.products.filter(p => p.house === 'nawa');
    if (dashTab === 'today') {
      const orders = [
        { no: 'M418207', p: 'p01', city: 'الرياض', due: 'اليوم 4 م', st: 'جاهز للشحن', gift: true },
        { no: 'M418193', p: 'p05', city: 'جدة', due: 'اليوم 6 م', st: 'قيد التجهيز', gift: false },
        { no: 'M418176', p: 'p15', city: 'الدمام', due: 'غدا', st: 'نقش يدوي', gift: true, eng: 'ر' },
        { no: 'M418150', p: 'p14', city: 'مكة المكرمة', due: 'غدا', st: 'بانتظار الفحص', gift: false }
      ];
      m.innerHTML = `<span class="eyebrow">الأحد 22 ديسمبر</span><h1 class="h2" style="margin:6px 0">صباح الخير يا نوى</h1>
        <div class="kpis"><div><b class="num">4</b><span>طلبات للتجهيز</span></div><div><b class="num">${fmt(4 * 1180)}</b><span>زيارة لقطعكم هذا الأسبوع</span></div><div><b class="num">312</b><span>تجربة على الكاميرا</span></div><div><b class="num">96</b><span>حفظ في المحفوظات</span></div></div>
        <h2 class="h3" style="margin-bottom:8px">طلبات اليوم</h2><div class="tblw"><table class="tbl"><thead><tr><th>الطلب</th><th>القطعة</th><th>إلى</th><th>الموعد</th><th>الحالة</th><th></th></tr></thead><tbody>
        ${orders.map(o => { const p = byId(o.p); return `<tr><td class="num">${o.no}</td><td>${esc(p.kind)} ${esc(p.name)}${o.gift ? ' <span class="tag g">هدية</span>' : ''}${o.eng ? ` <span class="tag">نقش ${o.eng}</span>` : ''}</td><td>${o.city}</td><td>${o.due}</td><td><span class="tag ${o.st === 'جاهز للشحن' ? 'g' : ''}">${o.st}</span></td><td><button class="btn sm line" data-lbl>بوليصة الشحن</button></td></tr>`; }).join('')}</tbody></table></div>
        <p class="muted" style="font-size:13px;margin-top:14px">طلبات الهدايا تصل بسعر مخفي وبطاقة مكتوبة من المشتري تطبعها الدار</p>`;
      $$('[data-lbl]', m).forEach(b => b.onclick = () => toast('أصدرنا البوليصة وأرسلنا موعد الاستلام للمندوب'));
    } else if (dashTab === 'pieces') {
      m.innerHTML = `<h1 class="h2" style="margin-bottom:20px">قطعكم في مصاغ</h1><div class="tblw"><table class="tbl"><thead><tr><th></th><th>القطعة</th><th>السعر</th><th>زيارات</th><th>تجربة</th><th>حفظ</th><th>بيع</th></tr></thead><tbody>
        ${mine.map((p, i) => `<tr><td><img src="${img(p.id, 's')}" alt="" style="width:54px;aspect-ratio:4/5;object-fit:cover"></td><td>${esc(p.kind)} ${esc(p.name)}</td><td class="num">${fmt(p.price)}</td><td class="num">${[1840, 1320, 960, 610][i] || 400}</td><td class="num">${[121, 88, 64, 39][i] || 20}</td><td class="num">${[42, 30, 15, 9][i] || 5}</td><td class="num">${[9, 6, 4, 2][i] || 1}</td></tr>`).join('')}</tbody></table></div>
        <div class="why-box" style="margin-top:28px"><b>اقتراح مصاغ</b>سوار حرف يزوره كثيرون ويتوقفون عند النقش · نقترح إضافة خيار حرفين لأن 38 بالمئة ممن بحثوا كتبوا اسمين</div>`;
    } else if (dashTab === 'demand') {
      const rows = [['سوار مولود فضة', 214], ['حلق لؤلؤ صغير لبنت', 176], ['خاتم رجالي فضة بنقش', 151], ['طقم ملكة تحت 15 ألف', 133], ['سلسلة باسمين', 118], ['ذهب أبيض يومي', 87]];
      m.innerHTML = `<h1 class="h2" style="margin-bottom:6px">ما يطلبه الناس ولا يجدونه</h1><p class="muted" style="margin-bottom:26px">عمليات بحث في مصاغ خلال آخر ثلاثين يوما لم تجد قطعة مطابقة · فرصة لتصنعوا ما سيباع</p>
        <div class="barz">${rows.map(([t, n]) => `<div><span>${t}</span><i style="width:${n / 214 * 100}%"></i><span class="num">${n}</span></div>`).join('')}</div>
        <h2 class="h3" style="margin:44px 0 10px">من يشتري منكم</h2>
        <div class="barz">${[['لزوجتي', 34], ['لنفسي', 27], ['لأمي', 18], ['لابنتي', 12], ['لصديقة', 9]].map(([t, n]) => `<div><span>${t}</span><i style="width:${n / 34 * 100}%;background:var(--ink2)"></i><span class="num">${n}%</span></div>`).join('')}</div>`;
    } else {
      const sales = [['p01', 3], ['p05', 2], ['p15', 4], ['p14', 1]];
      const gross = sales.reduce((s, [id, n]) => s + byId(id).price * n, 0);
      m.innerHTML = `<h1 class="h2" style="margin-bottom:6px">المستحقات</h1><p class="muted" style="margin-bottom:22px">الأسبوع من 15 إلى 21 ديسمبر · تحول يوم الأحد</p>
        <div class="kpis" style="grid-template-columns:repeat(3,1fr)"><div><b class="num">${fmt(gross)}</b><span>مبيعات القطع</span></div><div><b>نسبة الاتفاق</b><span>تخصم على المباع فقط</span></div><div><b>صافي التحويل</b><span>يظهر بعد اعتماد الاتفاق</span></div></div>
        <div class="tblw"><table class="tbl"><thead><tr><th>القطعة</th><th>عدد</th><th>المبيعات</th></tr></thead><tbody>${sales.map(([id, n]) => `<tr><td>${esc(byId(id).kind)} ${esc(byId(id).name)}</td><td class="num">${n}</td><td class="num">${fmt(byId(id).price * n)}</td></tr>`).join('')}</tbody></table></div>
        <p class="muted" style="font-size:13px;margin-top:16px">لا رسوم أخرى · لا اشتراك · لا تكلفة تصوير</p>`;
    }
  }

  pages.notfound = () => `<div class="wrap empty" style="min-height:60vh"><h1 class="h2">لم نجد هذه الصفحة</h1><a class="btn dark" href="#/">العودة</a></div>`;

  /* ---------- sheet ---------- */
  function sheet(html, after) {
    const s = $('#sheet'); $('.pn', s).innerHTML = '<div class="grab"></div>' + html; s.classList.add('open'); document.body.style.overflow = 'hidden';
    after && after($('.pn', s));
  }
  function closeSheet() { $('#sheet').classList.remove('open'); document.body.style.overflow = ''; }
  $('#sheet .sh').onclick = closeSheet;
  let sy0 = null; const pn = $('#sheet .pn');
  pn.addEventListener('touchstart', e => { if (pn.scrollTop <= 0) sy0 = e.touches[0].clientY; }, { passive: true });
  pn.addEventListener('touchmove', e => { if (sy0 != null) { const d = e.touches[0].clientY - sy0; if (d > 0) pn.style.transform = `translateY(${d}px)`; } }, { passive: true });
  pn.addEventListener('touchend', e => { if (sy0 != null) { const d = e.changedTouches[0].clientY - sy0; pn.style.transform = ''; if (d > 110) closeSheet(); } sy0 = null; });

  /* ---------- drawer ---------- */
  const dr = $('#drawer');
  $('[data-menu]').onclick = () => dr.classList.add('open');
  $$('#drawer .sh, #drawer a, #drawer button').forEach(a => a.addEventListener('click', () => dr.classList.remove('open')));

  /* ---------- search ---------- */
  document.addEventListener('submit', e => {
    if (!e.target.matches('[data-ask]')) return;
    e.preventDefault(); const q = e.target.q.value.trim();
    location.hash = q ? '#/shop?q=' + encodeURIComponent(q) : '#/shop';
  });
  $('[data-search]').onclick = () => {
    sheet(`<h3 class="h3" style="margin-bottom:14px">ماذا في بالك</h3><form class="ask" data-ask style="max-width:none"><input name="q" placeholder="حلق لؤلؤ لأمي للعيد" autocomplete="off" enterkeyhint="search"><button class="go">${ic('search')}</button></form>
      <h5 class="eyebrow" style="margin:22px 0 10px">جرب</h5><div class="chips">${['سوار لزوجتي تحت 5 آلاف', 'هدية مولود', 'خاتم ألماس للملكة', 'لؤلؤ لأمي', 'خاتم فضة لأبي', 'سبيكة 50 غرام'].map(t => `<button class="chip" data-try="${t}">${t}</button>`).join('')}</div>`, p => {
      setTimeout(() => $('input', p).focus(), 300);
      $$('[data-try]', p).forEach(b => b.onclick = () => { closeSheet(); location.hash = '#/shop?q=' + encodeURIComponent(b.dataset.try); });
      $('form', p).addEventListener('submit', closeSheet);
    });
  };

  /* ---------- router ---------- */
  function route() {
    stopCam(); closeSheet(); document.body.style.overflow = '';
    const h = location.hash.replace(/^#/, '') || '/';
    const [path, query] = h.split('?'); const qs = new URLSearchParams(query || '');
    const seg = path.split('/').filter(Boolean);
    const name = seg[0] || 'home'; const arg = seg[1];
    const fn = pages[name] || pages.notfound;
    document.title = { home: 'مصاغ · المجوهرات تبدأ بمن سيلبسها', shop: 'القطع · مصاغ', houses: 'لدور المجوهرات · مصاغ', for: 'لمن · مصاغ', me: 'أحبتي · مصاغ', bag: 'الحقيبة · مصاغ' }[name] || (name === 'p' && byId(arg) ? `${byId(arg).kind} ${byId(arg).name} من ${H(byId(arg).house).name} · مصاغ` : 'مصاغ');
    view.innerHTML = `<div class="pg">${fn(arg, qs)}</div>`;
    window.scrollTo(0, 0);
    $$('.nav a, .tb a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#/' + (name === 'home' ? '' : name) || (name === 'home' && a.getAttribute('href') === '#/')));
    document.body.dataset.page = name;
    $('#hd').style.display = name === 'try' ? 'none' : '';
    $('#tb').style.display = name === 'try' ? 'none' : '';
    ({ for: cgRender, picks: afterPicks, shop: afterShop, p: () => afterP(arg), family: () => afterFamily(arg), size: afterSize, me: afterMe, bag: afterBag, checkout: afterCheckout, try: () => afterTry(arg), join: afterJoin, house: () => { $$('[data-tab]').forEach(b => b.onclick = () => { dashTab = b.dataset.tab; dashRender(); }); dashRender(); } }[name] || (() => {}))();
    reveal();
    if (window.posthog) posthog.capture('$pageview');
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('scroll', () => $('#hd').classList.toggle('sc', scrollY > 8), { passive: true });
  route();
})();

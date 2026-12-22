/* لفتة من كُن  single page app (hash router, no build step) */
(function () {
  'use strict';
  const L = window.LAFTA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const app = $('#app');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ar = n => Number(n).toLocaleString('ar-SA');
  const noTashkeel = s => String(s || '').replace(/[\u064B-\u065F\u0670]/g, '');
  const byId = id => L.gifts.find(g => g.id === id);
  const store = {
    get(k, d) { try { const v = localStorage.getItem('lafta.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('lafta.' + k, JSON.stringify(v)); } catch { } }
  };

  /* ---------- icons (stroke, 24 grid) ---------- */
  const P = {
    heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
    crown: 'M4 18h16M5 15l-1-8 5 4 3-6 3 6 5-4-1 8z',
    ring: 'M12 8l-2-3h4zM12 8a6 6 0 1 0 .01 0z',
    spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6',
    smile: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01',
    case: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    check: 'M5 12.5l4.5 4.5L19 7',
    back: 'M9 6l6 6-6 6',
    arrow: 'M15 6l-6 6 6 6',
    menu: 'M4 7h16M4 12h16M4 17h10',
    gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0',
    secret: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 20L20 4',
    users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4-6.3',
    store: 'M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6',
    building: 'M5 21V4h10v17M15 9h4v12M8 8h4M8 12h4M8 16h4M3 21h18',
    bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
    wa: 'M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1c-1-.4-1.6-1-2-2l1-1-1-2z',
    copy: 'M8 8h12v12H8zM4 16V4h12',
    cal: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5',
    pin: 'M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    shuffle: 'M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3',
    coffee: 'M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3',
    tea: 'M5 10h12v4a6 6 0 0 1-12 0zM17 11h2a2 2 0 0 1 0 4h-2.4M3 21h18M9 4c0 1.5 1.5 1.5 1.5 3',
    home: 'M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-5h4v5',
    compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z',
    smoke: 'M8 21h8M9 17h6l1 4H8zM12 13c-2-1.5 2-3 0-5s2-3 0-5',
    leaf: 'M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8',
    hand: 'M8 13V5a1.5 1.5 0 0 1 3 0v6M11 10V3.5a1.5 1.5 0 0 1 3 0V10M14 10V5a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7c-3 0-4.5-1.5-6-4l-1.5-3a1.5 1.5 0 0 1 2.6-1.5L8 13',
    bag: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',
    column: 'M4 21h16M6 21V9M10 21V9M14 21V9M18 21V9M3 9l9-5 9 5z',
    chip: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
    tent: 'M3 20L12 4l9 16zM12 4v16M9 20l3-6 3 6',
    city: 'M3 21V10l5-3v14M8 21V4l7 3v14M15 21v-9l6 2v7M2 21h20',
    pot: 'M4 11h16M5 11l1 8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-8M8 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5M16 7c0-1.5 1-2 1-3.5',
    fork: 'M7 3v8a2 2 0 0 0 2 2v8M11 3v8a2 2 0 0 1-2 2M17 21V3c-2 1-3 4-3 8h3',
    people: 'M8 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0',
    moon: 'M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z',
    hold: 'M5 11l7-7 7 7v9H5zM9.5 14.5h5',
    live: 'M12 3l3 6 6 .5-4.5 4 1.5 6.5L12 16.5 6 20l1.5-6.5L3 9.5 9 9z',
    sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
    wand: 'M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8 19 13M17.8 6.2 19 5M3 21l9-9M12.2 6.2 11 5'
  };
  const ico = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n] || P.gift}"/></svg>`;
  const knot = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M16 15c-3-6-10-7-10-2s7 3 10 2c3 1 10 3 10-2s-7-4-10 2zM16 15l-5 12M16 15l5 12"/></svg>`;
  const pairIcons = { coffee: 'coffee', tea: 'tea', home: 'home', adventurous: 'compass', oud: 'smoke', fresh: 'leaf', maker: 'hand', ready: 'bag', classic: 'column', tech: 'chip', desert: 'tent', city: 'city', cook: 'pot', dining: 'fork', social: 'people', calm: 'moon' };
  const img = (id, sizes = '(max-width:860px) 92vw, 560px') => `<img src="/img/${id}.webp" srcset="/img/${id}-s.webp 380w, /img/${id}.webp 760w" sizes="${sizes}" alt="" loading="lazy" decoding="async" width="760" height="760">`;

  /* ---------- toast + confetti ---------- */
  function toast(t) { let el = $('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2200); }
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
    const x = c.getContext('2d'); const dpr = Math.min(2, devicePixelRatio || 1);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr; x.scale(dpr, dpr);
    const cols = ['#7A1F2B', '#B08A4E', '#E9C9A0', '#1C1916', '#7E8B6E'];
    const ps = Array.from({ length: 70 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * .45, vx: (Math.random() - .5) * 9, vy: -Math.random() * 11 - 4, w: 4 + Math.random() * 5, h: 10 + Math.random() * 12, r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: cols[(Math.random() * cols.length) | 0] }));
    let f = 0; (function tick() { x.clearRect(0, 0, innerWidth, innerHeight); ps.forEach(p => { p.vy += .32; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vx *= .99; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); }); if (++f < 140) requestAnimationFrame(tick); else c.remove(); })();
  }

  /* ---------- naming + gender helpers ---------- */
  const relById = id => L.rel.find(r => r.id === id);
  const relNick = { mother: 'أمك', father: 'أبوك', wife: 'زوجتك', husband: 'زوجك', sister: 'أختك', brother: 'أخوك', friend_f: 'صديقتك', friend_m: 'صديقك', colleague: 'زميلك', child: 'الصغير' };
  function who(q) { return (q.name && q.name.trim()) || relNick[q.rel] || 'من تحب'; }
  function isF(q) { const r = relById(q.rel); return (r && r.g === 'f') || q.gender === 'f'; }
  const g = (q, m, f) => isF(q) ? f : m;
  const traitLabel = (q, t) => {
    if (!isF(q)) return t.l;
    const f = { 'أنيق': 'أنيقة', 'عملي': 'عملية', 'رياضي': 'رياضية', 'فنان': 'فنانة', 'قارئ': 'قارئة', 'اجتماعي': 'اجتماعية', 'هادئ': 'هادئة', 'مرح': 'مرحة', 'طموح': 'طموحة', 'حنون': 'حنونة', 'مغامر': 'مغامرة', 'يهتم بالتفاصيل': 'تهتم بالتفاصيل', 'فضولي يحب التجربة': 'فضولية تحب التجربة', 'مرتب': 'مرتبة', 'روحاني': 'روحانية', 'يحب الموسيقى': 'تحب الموسيقى' };
    return f[t.l] || t.l;
  };
  const fem = (q, s) => isF(q) ? s.replace(/(^|\s)ي(حب|صنع|ستمتع|طبخ|جرب|ختار|رتاح|ستخدم|عيش|هتم|قدر|لاحظ|عتز|ميل|ستحق|رى)/g, '$1ت$2').replace(/ه(\s|$)/g, 'ها$1') : s;

  /* ---------- matching engine (deterministic, explainable) ---------- */
  function profileTags(q) {
    const w = {};
    const add = (t, v) => { w[t] = (w[t] || 0) + v; };
    Object.values(q.pairs || {}).forEach(t => add(t, 3));
    (q.traits || []).forEach(t => add(t, 2.6));
    if (q.love) add(q.love, 3.2);
    const r = relById(q.rel) || {};
    if (['wife', 'husband'].includes(q.rel)) add('together', 1.2);
    if (r.kid) add('kid', 6);
    if (q.occasion === 'newbaby') add('baby', 8);
    if (q.occasion === 'ramadan' || q.occasion === 'eid') add('heritage', 1);
    if (q.pairs && q.pairs.place === 'desert') add('heritage', 0.8);
    return w;
  }
  function score(q) {
    const w = profileTags(q); const r = relById(q.rel) || {}; const b = L.budgets.find(x => x.id === q.budget) || L.budgets[4];
    const note = noTashkeel(q.note || '');
    const female = isF(q);
    const kidOk = ['telescope', 'books', 'camera', 'basma', 'card'];
    const out = [];
    L.gifts.forEach(gf => {
      if (r.kid && !kidOk.includes(gf.id)) return;
      if (!r.kid && gf.k) return;
      if (gf.id === 'baby' && q.occasion !== 'newbaby') return;
      if (gf.g === 'f' && !female) return;
      if (gf.g === 'm' && female) return;
      if (r.formal && !gf.f) return;
      if ((q.avoid || []).includes(gf.cat)) return;
      let s = 0; const hits = [];
      gf.t.forEach(t => { if (w[t]) { s += w[t]; hits.push([t, w[t]]); } });
      if (gf.occ && gf.occ.includes(q.occasion)) { s += 3; hits.push(['occasion', 3]); }
      let kw = 0; (gf.kw || []).forEach(k => { if (note.includes(k)) kw++; });
      if (kw) { s += 9 + kw * 3; hits.unshift(['note', 9 + kw * 3]); }
      if (q.surprise === 'choose' && gf.flexible) { s += 7; hits.push(['flexible', 7]); }
      if (q.surprise === 'choose' && !gf.flexible) s -= 1;
      // budget fit
      if (b.max < 99999) {
        if (gf.price > b.max * 1.45 || gf.price < b.min * 0.5) return;
        if (gf.price > b.max * 1.1) s -= 4; else if (gf.price < b.min * 0.85) s -= 2; else s += 2;
      }
      out.push({ g: gf, s, hits: hits.sort((a, b) => b[1] - a[1]) });
    });
    out.sort((a, b) => b.s - a.s);
    const top = out.length ? Math.max(out[0].s, 1) : 1;
    out.forEach((o, i) => { o.fit = Math.max(58, Math.min(97, Math.round(64 + 33 * (o.s / top) - i * 1.5))); });
    return out;
  }
  function reasonsFor(q, o) {
    const n = who(q); const res = [];
    o.hits.forEach(([t]) => {
      if (res.length >= 3) return;
      if (t === 'occasion') res.push(`تليق بمناسبة ${occLabel(q.occasion)}`);
      else if (t === 'note') res.push(`تلبي ما ذكرته عن ${n} بشكل مباشر`);
      else if (t === 'flexible') res.push(`${g(q, 'يحب', 'تحب')} أن ${g(q, 'يختار', 'تختار')} بنفس${g(q, 'ه', 'ها')} وهذه تعطي${g(q, 'ه', 'ها')} الخيار`);
      else if (L.why[t]) res.push(fem(q, L.why[t]));
    });
    if (res.length < 2) res.push('ضمن ميزانيتك ومن شريك موثوق');
    return res;
  }
  const occLabel = id => (L.occasions.find(o => o.id === id) || { l: 'المناسبة' }).l;
  function personaFor(q) {
    const w = profileTags(q); let best = L.personas[0], bs = -1;
    L.personas.forEach(p => { const s = p.keys.reduce((a, k) => a + (w[k] || 0), 0); if (s > bs) { bs = s; best = p; } });
    return best;
  }
  function cardFallback(q) {
    const n = (q.name && q.name.trim()) || '';
    const o = q.occasion;
    const head = { birthday: 'كل عام وأنت', graduation: 'مبارك التخرج', wedding: 'مبارك الزواج', newbaby: 'مبارك المولود', eid: 'عيدك مبارك', ramadan: 'رمضان كريم', promotion: 'مبارك الخطوة الجديدة', newhome: 'مبارك البيت الجديد', anniversary: 'كل سنة ونحن معا', thanks: 'شكرا من القلب', 'get-well': 'سلامتك', none: 'تذكرتك اليوم' }[o] || 'لفتة صغيرة';
    const you = n ? ' ' + n : '';
    return {
      warm: `${head}${you}\nاخترت هذه لأنها تشبهك وتشبه ما بيننا`,
      light: `${head}${you}\nفكرت كثيرا ثم وجدت شيئا يليق بك تقريبا مثلك`,
      formal: `${head}${you}\nتقديرا لك ولما تقدمه دائما`
    };
  }

  /* ---------- state ---------- */
  let Q = store.get('quiz', null) || freshQuiz();
  function freshQuiz() { return { rel: null, name: '', age: null, occasion: null, pairs: {}, traits: [], love: null, avoid: [], note: '', budget: null, surprise: null, giver: '', step: 0, pairIdx: 0, from: null }; }
  const save = () => store.set('quiz', Q);

  /* ---------- layout ---------- */
  function header() {
    const cur = location.hash.split('/')[1] || '';
    const items = [['quiz', 'ابدأ اللعبة'], ['ask', 'اسأله دون أن يدري'], ['gifts', 'الهدايا'], ['people', 'أحبتي'], ['partners', 'للشركاء'], ['business', 'للشركات']];
    return `<header class="hdr"><div class="wrap">
      <a class="logo" href="#/" aria-label="لفتة الرئيسية">${knot}<span>لفتة</span><small>من كُن</small></a>
      <nav class="nav">${items.map(([h, l]) => `<a href="#/${h}" class="${cur === h ? 'on' : ''}">${l}</a>`).join('')}</nav>
      <button class="menu-btn" aria-label="القائمة" data-menu>${ico('menu')}</button></div></header>
      <div class="sheet" id="sheet"><div class="scrim" data-close></div><div class="pane" role="dialog" aria-label="القائمة"><div class="grab"></div>
      ${items.map(([h, l]) => `<a href="#/${h}" data-close>${l}${ico('arrow')}</a>`).join('')}</div></div>`;
  }
  function footer() {
    return `<footer class="ftr"><div class="wrap"><div><a class="logo" href="#/">${knot}<span>لفتة</span><small>من كُن</small></a>
      <p>منصة تختار الهدية من فهم الشخص لا من رفوف المتاجر وتجمع أفضل الشركاء في مكان واحد</p>
      <p class="note">الشركاء والمنتجات والأسعار في هذه النسخة نماذج توضيحية حتى توقيع الشركاء الفعليين</p></div>
      <nav><a href="#/quiz">ابدأ اللعبة</a><a href="#/ask">اسأله دون أن يدري</a><a href="#/gifts">كل الهدايا</a></nav>
      <nav><a href="#/partners">انضم كشريك</a><a href="#/partner-demo">لوحة الشريك</a><a href="#/business">لفتة للشركات</a></nav></div></footer>`;
  }
  function page(html, opts = {}) {
    app.innerHTML = header() + `<main id="main" class="view">${html}</main>` + (opts.nofoot ? '' : footer());
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    bindShell();
  }
  function bindShell() {
    const sh = $('#sheet');
    $$('[data-menu]').forEach(b => b.onclick = () => sh.classList.add('open'));
    $$('[data-close]', sh).forEach(b => b.addEventListener('click', () => sh.classList.remove('open')));
    const h = $('.hdr'); const on = () => h && h.classList.toggle('sc', scrollY > 8); on(); window.onscroll = on;
  }

  /* ---------- home ---------- */
  function home() {
    const upcoming = [
      ['٢٢ فبراير', 'يوم التأسيس', 'لفتة من الموروث لمن يعتز بأصله'],
      ['رمضان', 'هدايا الشهر الكريم', 'للبيت والسفرة ولمن تزوره'],
      ['العيد', 'عيديات تبقى', 'لكل واحد من العائلة هدية تشبهه'],
      ['موسم التخرج', 'بداية فصل جديد', 'هدية تواكب الخطوة القادمة'],
      ['أي يوم', 'بلا مناسبة', 'أجمل الهدايا التي لا ينتظرها أحد']
    ];
    page(`
    <section class="hero"><div class="wrap">
      <div>
        <span class="eyebrow">لفتة من كُن</span>
        <h1>هدية تشبه<br><em>من تحب</em></h1>
        <p class="lead">أجب عن أسئلة خفيفة عنه في دقيقتين ونقرأ شخصيته ثم نختار لك من شركائنا ثلاث هدايا فقط مع سبب كل واحدة</p>
        <div class="cta"><a class="btn ox" href="#/quiz" data-new>${ico('gift')}ابدأ اللعبة</a><a class="btn ghost" href="#/ask">${ico('secret')}اسأله دون أن يدري</a></div>
        <div class="proof"><span><b>دقيقتان</b> من وقتك</span><span><b>ثلاث</b> هدايا لا مئة</span><span><b>عنوانه</b> يكتبه بنفسه</span></div>
      </div>
      <div class="stage" aria-hidden="true"><div class="disc"></div>
        <div class="obj o1">${img('oud', '240px')}</div><div class="obj o2">${img('vinyl', '200px')}</div>
        <div class="obj o3">${img('v60', '200px')}</div><div class="obj o4">${img('lamp', '180px')}</div>
        <div class="tag"><b>لأختي سارة</b>مصباح شروق <i>٩٢٪</i><br>لأنها لا تنام جيدا أيام الاختبارات</div>
      </div>
    </div></section>

    <section class="sec alt"><div class="wrap">
      <span class="eyebrow">كيف تعمل</span><h2 class="disp">لعبة قصيرة تنتهي بهدية صحيحة</h2>
      <p class="lead">لا نسألك عن المنتج الذي تبحث عنه بل عن الشخص نفسه لأن الهدية الصحيحة تبدأ من فهمه</p>
      <div class="grid3">
        <div class="step"><div class="n">١</div><h3>تلعب</h3><p>هذا أو ذاك وكلمات تصفه وما يسعده وما عنده منه الكثير وأي ملاحظة عنه</p></div>
        <div class="step"><div class="n">٢</div><h3>نقرأه</h3><p>محرك لفتة الذكي يربط إجاباتك بما يحتاجه فعلا ويقرأ ما خلف كلامك</p></div>
        <div class="step"><div class="n">٣</div><h3>نختار ونوصل</h3><p>ثلاث هدايا من شركاء موثوقين مع السبب ورسالة البطاقة والتغليف والتوصيل</p></div>
      </div></div></section>

    <section class="sec"><div class="wrap split">
      <div>
        <span class="eyebrow">ميزة لفتة الخاصة</span><h2 class="disp">اسأله دون أن يدري</h2>
        <p class="lead">لا تعرف ذوقه جيدا؟ أرسل له لعبة ممتعة تكشف طابعه في دقيقة لا ذكر فيها لأي هدية وحين يشاركك نتيجته تصلنا إجاباته وتبقى المفاجأة مفاجأة</p>
        <ul class="ticks"><li>${ico('check')}<span>لعبة شخصية يحب الناس مشاركتها بطبيعتها</span></li><li>${ico('check')}<span>إجاباته تملأ اللعبة نيابة عنك</span></li><li>${ico('check')}<span>لا يرى أي منتج ولا سعر</span></li></ul>
        <a class="btn" style="margin-top:26px" href="#/ask">جهز الرابط</a>
      </div>
      <div class="phone" aria-hidden="true"><div class="scr"><div class="chat">
        <div class="b">لعبة دقيقة تكشف طابعك جربها وقل لي النتيجة</div>
        <div class="b me">حاضر</div>
        <div class="b" style="width:100%"><b>صباحك يبدأ بـ</b><div class="mini-pair"><span class="on">قهوة</span><span>شاي</span></div></div>
        <div class="b me">طلعت «الذوّاق الهادئ»</div>
        <div class="b" style="background:#F1E4D3">وصلت إجابات نورة<br>اقتراحاتها جاهزة في لفتة</div>
      </div></div></div>
    </div></section>

    <section class="sec dark"><div class="wrap split">
      <div><span class="eyebrow" style="color:#E9C9A0">لماذا تنجح</span><h2 class="disp">علم النفس قبل الرفوف</h2>
      <p class="lead">كثرة الخيارات تتعب من يهدي وتنتهي بهدية عامة لذلك صممنا لفتة على ثلاث قواعد</p></div>
      <ul class="ticks" style="margin:0">
        <li>${ico('check')}<span><b>ثلاث هدايا فقط</b><br><span class="mute">الاختيار من ثلاثة أسرع وأريح وأكثر رضا من الاختيار من مئة</span></span></li>
        <li>${ico('check')}<span><b>سبب واضح لكل هدية</b><br><span class="mute">تعرف لماذا تناسبه فتقدمها بثقة وتكتب البطاقة من القلب</span></span></li>
        <li>${ico('check')}<span><b>نتجنب ما عنده منه الكثير</b><br><span class="mute">لا عطر سابع ولا كوب عاشر بل شيء يحتاجه أو يفرحه فعلا</span></span></li>
      </ul></div></section>

    <section class="sec"><div class="wrap">
      <span class="eyebrow">المواسم القادمة</span><h2 class="disp">لا تفوتك مناسبة</h2>
      <p class="lead">احفظ أحبتك ومناسباتهم ونذكرك قبلها بأسبوعين مع اقتراح جاهز</p>
      <div class="strip">${upcoming.map(u => `<div class="occ"><div class="d">${u[0]}</div><h3>${u[1]}</h3><p>${u[2]}</p></div>`).join('')}</div>
      <div class="gcards" style="margin-top:20px">${['pendant', 'desert', 'dallah', 'basma'].map(gcard).join('')}</div>
      <p style="margin-top:22px"><a class="link" href="#/gifts">كل الهدايا</a></p>
    </div></section>

    <section class="sec alt"><div class="wrap grid2" style="margin-top:0">
      <a class="step" href="#/partners"><span class="eyebrow">للمتاجر والعلامات</span><h3 style="font-size:26px" class="disp">عميل يصلك وقد قرر</h3><p>انضم كشريك ونوصل منتجك لمن يناسبه فعلا مع لوحة تكشف لك ما يطلبه الناس قبل منافسيك</p><p style="margin-top:14px"><span class="link">انضم كشريك</span></p></a>
      <a class="step" href="#/business"><span class="eyebrow">للشركات</span><h3 style="font-size:26px" class="disp">هدايا فريقك وعملائك بلا صناديق متشابهة</h3><p>كل موظف أو عميل يلعب لعبته ويصله ما يشبهه بميزانية واحدة وفاتورة واحدة</p><p style="margin-top:14px"><span class="link">لفتة للشركات</span></p></a>
    </div></section>`);
    $$('[data-new]').forEach(a => a.addEventListener('click', () => { Q = freshQuiz(); save(); }));
  }
  function gcard(id) {
    const gf = byId(id); const pt = L.partners[gf.p];
    return `<a class="gc" href="#/gift/${gf.id}"><div class="im">${img(gf.id, '(max-width:620px) 46vw, 280px')}</div><div class="bd">
      <div class="pt">${esc(pt.name)}${pt.kon ? '<span class="kon">من منظومة كُن</span>' : ''}</div><h3>${esc(gf.name)}</h3><div class="pr">${ar(gf.price)}<span class="sar">ريال</span></div></div></a>`;
  }

  /* ---------- quiz ---------- */
  const STEPS = ['rel', 'name', 'occasion', 'pairs', 'traits', 'love', 'avoid', 'note', 'budget', 'surprise'];
  function quiz() {
    if (Q.step >= STEPS.length) Q.step = STEPS.length - 1;
    const key = STEPS[Q.step];
    const pct = Math.round(((Q.step + (key === 'pairs' ? Q.pairIdx / L.pairs.length : 0)) / STEPS.length) * 100);
    const n = who(Q);
    let body = '', can = true, skip = false, auto = false;
    const say = t => `<div class="say">${ico('wand')}${t}</div>`;
    if (key === 'rel') {
      auto = true; can = !!Q.rel;
      body = `${say('لنبدأ')}<h1 class="qq">لمن اللفتة هذه المرة؟</h1><p class="qh">اختر وانتقل مباشرة</p>
      <div class="opts">${L.rel.map(r => `<button class="opt ${Q.rel === r.id ? 'on' : ''}" data-v="${r.id}">${ico(r.ico)}<span>${r.l}</span></button>`).join('')}</div>`;
    } else if (key === 'name') {
      const r = relById(Q.rel) || {};
      const ages = r.kid ? ['أقل من ٥', '٥ إلى ٩', '١٠ إلى ١٤'] : ['أقل من ٢٠', '٢٠ إلى ٣٥', '٣٥ إلى ٥٠', 'فوق ٥٠'];
      can = !!Q.age;
      body = `${say('حتى تصبح الاقتراحات شخصية')}<h1 class="qq">ما اسم${g(Q, 'ه', 'ها')}؟</h1><p class="qh">اختياري ويظهر في البطاقة وأسباب الاختيار فقط</p>
      <input class="field" id="nm" maxlength="30" placeholder="مثلا ${g(Q, 'فيصل', 'سارة')}" value="${esc(Q.name)}" autocomplete="off">
      <p class="qh" style="margin:26px 0 12px">وكم عمر${g(Q, 'ه', 'ها')} تقريبا؟</p>
      <div class="chips">${ages.map(a => `<button class="chip ${Q.age === a ? 'on' : ''}" data-age="${a}">${a}</button>`).join('')}</div>`;
    } else if (key === 'occasion') {
      auto = true; can = !!Q.occasion;
      body = `${say('جميل')}<h1 class="qq">ما المناسبة؟</h1><p class="qh">لكل مناسبة لغتها الخاصة</p>
      <div class="chips">${L.occasions.map(o => `<button class="chip ${Q.occasion === o.id ? 'on' : ''}" data-v="${o.id}">${o.l}</button>`).join('')}</div>`;
    } else if (key === 'pairs') {
      const pr = L.pairs[Q.pairIdx]; const cur = Q.pairs[pr.id];
      const q2 = fem(Q, pr.q.replace('صباحه', 'صباح ' + n));
      body = `${say(`هذا أو ذاك عن ${esc(n)}`)}<h1 class="qq">${esc(q2.startsWith('صباح') ? q2 : n + ' ' + q2)}</h1><p class="qh">أول ما يخطر في بالك هو الأصدق</p>
      <div class="ttwrap"><div class="tt">${['a', 'b'].map(s => { const o = pr[s]; return `<button data-t="${o.t}" class="${cur ? (cur === o.t ? 'on' : 'off') : ''}"><span class="em">${ico(pairIcons[o.t])}</span>${o.l}</button>`; }).join('')}</div><span class="or">أو</span></div>
      <div class="dots">${L.pairs.map((p, i) => `<i class="${i === Q.pairIdx ? 'on' : (Q.pairs[p.id] ? 'done' : '')}"></i>`).join('')}</div>`;
      can = !!cur;
    } else if (key === 'traits') {
      can = Q.traits.length >= 1;
      body = `${say('ثلاث كلمات تكفي')}<h1 class="qq">اختر ثلاث كلمات تصف ${esc(n)}</h1><p class="qh">${Q.traits.length} من ٣</p>
      <div class="chips">${L.traits.map(t => `<button class="chip ${Q.traits.includes(t.t) ? 'on' : ''}" data-v="${t.t}">${traitLabel(Q, t)}</button>`).join('')}</div>`;
    } else if (key === 'love') {
      auto = true; can = !!Q.love;
      body = `${say('هذا سؤال مهم')}<h1 class="qq">ما الذي يسعد ${esc(n)} أكثر؟</h1><p class="qh">لكل شخص لغة يحب أن يُهدى بها</p>
      <div class="opts list">${L.love.map(l => `<button class="opt ${Q.love === l.t ? 'on' : ''}" data-v="${l.t}"><span class="ck">${ico('check')}</span><span style="margin-inline-start:34px">${isF(Q) ? (l.lf || l.l) : l.l}</span></button>`).join('')}</div>`;
    } else if (key === 'avoid') {
      skip = true;
      body = `${say('حتى لا نكرر ما عنده')}<h1 class="qq">ما الذي عند ${esc(n)} منه الكثير؟</h1><p class="qh">اختر ما تريد أن نتجنبه أو تجاوز</p>
      <div class="chips">${L.avoid.map(a => `<button class="chip ${Q.avoid.includes(a.c) ? 'on' : ''}" data-v="${a.c}">${a.l}</button>`).join('')}</div>`;
    } else if (key === 'note') {
      skip = true;
      const ex = ['يشتكي من قلة النوم', 'ضغط العمل كثير', 'بدأ رياضة جديدة', 'انتقل لبيت جديد', 'يحب السفر لكن لا يجد وقتا'];
      body = `${say('هنا يظهر ذكاء لفتة')}<h1 class="qq">هل قال ${esc(n)} شيئا مؤخرا؟</h1><p class="qh">شكوى صغيرة أو أمنية عابرة أو تغيير في حيات${g(Q, 'ه', 'ها')} نقرأ ما خلفها</p>
      <textarea class="field" id="note" maxlength="280" placeholder="اكتب بحرية">${esc(Q.note)}</textarea>
      <div class="chips" style="margin-top:12px">${ex.map(e => `<button class="chip" data-ex="${fem(Q, e)}">${fem(Q, e)}</button>`).join('')}</div>`;
    } else if (key === 'budget') {
      auto = true; can = !!Q.budget;
      body = `${say('تقريبا انتهينا')}<h1 class="qq">كم تحب أن تكون الهدية؟</h1><p class="qh">بالريال وتشمل الهدية فقط</p>
      <div class="opts list">${L.budgets.map(b => `<button class="opt ${Q.budget === b.id ? 'on' : ''}" data-v="${b.id}"><span class="ck">${ico('check')}</span><span style="margin-inline-start:34px">${b.l}</span></button>`).join('')}</div>`;
    } else if (key === 'surprise') {
      auto = true; can = !!Q.surprise;
      body = `${say('السؤال الأخير')}<h1 class="qq">${esc(n)} ${g(Q, 'يحب', 'تحب')}</h1><p class="qh">بعض الناس تسعدهم المفاجأة وبعضهم يسعده الاختيار</p>
      <div class="opts"><button class="opt ${Q.surprise === 'surprise' ? 'on' : ''}" data-v="surprise">${ico('gift')}<span>المفاجأة الكاملة</span></button>
      <button class="opt ${Q.surprise === 'choose' ? 'on' : ''}" data-v="choose">${ico('hand')}<span>أن ${g(Q, 'يختار', 'تختار')} بنفس${g(Q, 'ه', 'ها')}</span></button></div>`;
    }
    page(`<div class="quiz"><div class="qtop"><div class="wrap"><button class="qback" aria-label="رجوع" data-back>${ico('back')}</button>
      <div class="ribbon" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(4, pct)}%"></i></div><span class="qcount">${ar(Q.step + 1)} من ${ar(STEPS.length)}</span></div></div>
      <div class="qbody"><div class="wrap">${body}</div></div>
      <div class="qfoot"><div class="wrap">${skip ? '<button class="skip" data-skip>تجاوز</button>' : ''}<button class="btn" data-next ${can || skip ? '' : 'disabled'}>${Q.step === STEPS.length - 1 ? 'اقرأ ' + esc(n) : 'التالي'}${ico('arrow')}</button></div></div></div>`, { nofoot: true });

    const next = () => { if (key === 'pairs' && Q.pairIdx < L.pairs.length - 1) { Q.pairIdx++; save(); return quiz(); } if (Q.step === STEPS.length - 1) { save(); return go('#/reading'); } Q.step++; if (Q.from === 'secret') while (['pairs', 'traits', 'love'].includes(STEPS[Q.step])) Q.step++; save(); quiz(); };
    $('[data-back]').onclick = () => { if (key === 'pairs' && Q.pairIdx > 0) { Q.pairIdx--; } else if (Q.step > 0) { Q.step--; if (STEPS[Q.step] === 'pairs') Q.pairIdx = L.pairs.length - 1; } else return go('#/'); save(); quiz(); };
    $('[data-next]').onclick = next;
    const sk = $('[data-skip]'); if (sk) sk.onclick = () => { if (key === 'avoid') Q.avoid = []; if (key === 'note') Q.note = ''; next(); };
    const later = fn => setTimeout(fn, 260);
    if (key === 'rel') $$('.opt').forEach(b => b.onclick = () => { Q.rel = b.dataset.v; const r = relById(Q.rel); Q.gender = r.g; if (r.kid) Q.age = null; $$('.opt').forEach(x => x.classList.toggle('on', x === b)); save(); later(next); });
    if (key === 'name') {
      const nm = $('#nm'); nm.oninput = () => { Q.name = nm.value.replace(/[<>]/g, ''); save(); };
      $$('[data-age]').forEach(b => b.onclick = () => { Q.age = b.dataset.age; $$('[data-age]').forEach(x => x.classList.toggle('on', x === b)); $('[data-next]').disabled = false; save(); });
      nm.onkeydown = e => { if (e.key === 'Enter') nm.blur(); };
    }
    if (key === 'occasion') $$('.chip').forEach(b => b.onclick = () => { Q.occasion = b.dataset.v; $$('.chip').forEach(x => x.classList.toggle('on', x === b)); save(); later(next); });
    if (key === 'pairs') $$('.tt button').forEach(b => b.onclick = () => { const pr = L.pairs[Q.pairIdx]; Q.pairs[pr.id] = b.dataset.t; $$('.tt button').forEach(x => { x.classList.toggle('on', x === b); x.classList.toggle('off', x !== b); }); save(); if (navigator.vibrate) navigator.vibrate(8); setTimeout(next, 380); });
    if (key === 'traits') $$('.chip').forEach(b => b.onclick = () => { const v = b.dataset.v; if (Q.traits.includes(v)) Q.traits = Q.traits.filter(x => x !== v); else { if (Q.traits.length >= 3) Q.traits.shift(); Q.traits.push(v); } save(); $$('.chip').forEach(x => x.classList.toggle('on', Q.traits.includes(x.dataset.v))); $('.qh').textContent = ar(Q.traits.length) + ' من ٣'; $('[data-next]').disabled = !Q.traits.length; if (Q.traits.length === 3) later(next); });
    if (key === 'love' || key === 'budget' || key === 'surprise') $$('.opt').forEach(b => b.onclick = () => { Q[key] = b.dataset.v; $$('.opt').forEach(x => x.classList.toggle('on', x === b)); save(); later(next); });
    if (key === 'avoid') $$('.chip').forEach(b => b.onclick = () => { const v = b.dataset.v; Q.avoid = Q.avoid.includes(v) ? Q.avoid.filter(x => x !== v) : Q.avoid.concat(v); b.classList.toggle('on'); save(); });
    if (key === 'note') { const t = $('#note'); t.oninput = () => { Q.note = t.value; save(); }; $$('[data-ex]').forEach(b => b.onclick = () => { t.value = (t.value ? t.value + ' و' : '') + b.dataset.ex; Q.note = t.value; save(); }); }
  }

  /* ---------- reading (AI runs while the box animates) ---------- */
  let AI = null;
  function reading() {
    if (!Q.rel) return go('#/quiz');
    const n = who(Q); const ranked = score(Q);
    const lines = [`نقرأ ${n}`, `نربط ${ar(Object.keys(Q.pairs).length)} اختيارات بشخصيت${g(Q, 'ه', 'ها')}`, Q.note ? 'نقرأ ما خلف ملاحظتك' : `نستبعد ما عند${g(Q, 'ه', 'ها')} منه الكثير`, `نقارن ${ar(L.gifts.length)} هدية من ${ar(Object.keys(L.partners).length)} شريكا`, 'نختار الثلاث الأقرب'];
    page(`<div class="reading"><div><div class="box3d" aria-hidden="true"><div class="b"></div><div class="rv"></div><div class="rh"></div><div class="l"></div><div class="bow"></div></div>
      <div class="rline" id="rl">${esc(lines[0])}</div><div class="rsub">محرك لفتة الذكي يعمل الآن</div>
      <div class="rbars">${['الذوق', 'الحاجة', 'المناسبة'].map(t => `<div class="rbar">${t}<span><i></i></span></div>`).join('')}</div></div></div>`, { nofoot: true });
    const bars = $$('.rbar i'); setTimeout(() => bars.forEach((b, i) => b.style.width = (78 + i * 7) + '%'), 200);
    let i = 0; const rl = $('#rl');
    const iv = setInterval(() => { i++; if (i >= lines.length) return; rl.style.opacity = 0; setTimeout(() => { rl.textContent = lines[i]; rl.style.opacity = 1; }, 300); }, 1250);
    const cands = ranked.slice(0, 8).map(o => ({ id: o.g.id, name: o.g.name, cat: o.g.cat, price: o.g.price, d: o.g.d }));
    const prof = {
      name: Q.name, relation: (relById(Q.rel) || {}).l, gender: isF(Q) ? 'f' : 'm', age: Q.age, occasion: occLabel(Q.occasion),
      budget: (L.budgets.find(b => b.id === Q.budget) || {}).l, choices: Object.entries(Q.pairs).map(([k, t]) => { const p = L.pairs.find(x => x.id === k); return p.q + ' ' + (p.a.t === t ? p.a.l : p.b.l); }),
      traits: Q.traits.map(t => (L.traits.find(x => x.t === t) || {}).l), loves: (L.love.find(l => l.t === Q.love) || {}).l, avoid: Q.avoid, note: Q.note,
      surprise: Q.surprise === 'choose' ? 'يحب أن يختار بنفسه' : 'يحب المفاجأة'
    };
    AI = { status: 'wait', key: JSON.stringify(prof) };
    const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 26000);
    const p = fetch('/api/match', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ profile: prof, candidates: cands }), signal: ctrl.signal })
      .then(r => r.json()).then(j => { clearTimeout(to); AI = j && j.ok ? Object.assign({ status: 'done' }, j) : { status: 'fail' }; })
      .catch(() => { AI = { status: 'fail' }; });
    const minWait = new Promise(r => setTimeout(r, 5600));
    Promise.race([Promise.all([p, minWait]), new Promise(r => setTimeout(r, 9000))]).then(() => { clearInterval(iv); store.set('result', { q: Q, at: Date.now() }); go('#/result'); });
    p.then(() => { if (location.hash === '#/result' && AI.status === 'done') applyAI(); else if (location.hash === '#/result') aiFailUI(); });
  }

  /* ---------- result ---------- */
  let shown = 0;
  function result() {
    const saved = store.get('result', null); if (saved && saved.q) Q = saved.q;
    if (!Q.rel) return go('#/quiz');
    const ranked = score(Q); const n = who(Q);
    if (!ranked.length) { page(`<div class="wrap sec"><h2 class="disp">لم نجد ما يليق ضمن هذه الشروط</h2><p class="lead">جرب ميزانية أوسع أو قلل ما نتجنبه</p><a class="btn" href="#/quiz">عدل الإجابات</a></div>`); return; }
    let picks = ranked.slice(shown, shown + 3); if (picks.length < 3) { shown = 0; picks = ranked.slice(0, 3); }
    const pa = personaFor(Q); const top = picks[0]; const pt = L.partners[top.g.p];
    const cf = cardFallback(Q);
    page(`<div class="wrap">
      <div class="res-hd"><div class="persona"><b>${esc(pa.n)}</b><span id="pdesc">${esc(pa.d)}</span></div>
      <h1 class="disp" style="font-size:clamp(30px,4.6vw,48px)">اخترنا ل${esc(n)} هذه</h1>
      <span class="ai-badge" id="aib"><i></i>${AI && AI.status === 'done' ? 'كتب محرك لفتة الأسباب لـ' + esc(n) : 'محرك لفتة يكتب الأسباب الآن'}</span></div>
      <article class="hero-pick" data-id="${top.g.id}">
        <div class="im">${img(top.g.id)}<div class="wrapper ${shown ? 'gone' : ''}" id="wrp"><div class="p1"></div><div class="p2"></div><span class="hint">افتح اللفتة</span></div></div>
        <div style="padding:clamp(4px,1.6vw,14px)">
          <div class="pt mute" style="font-size:13.5px">${esc(pt.name)} ${pt.kon ? '<span class="kon">من منظومة كُن</span>' : ''}</div>
          <h2>${esc(top.g.name)}</h2>
          <div class="fit"><div class="ring" style="--v:${top.fit}" id="fitr"><span id="fitn">${ar(top.fit)}٪</span></div><div class="mute" style="font-size:14px;line-height:1.6">نسبة التوافق مع<br>شخصية ${esc(n)}</div></div>
          <ul class="reasons" id="rs">${reasonsFor(Q, top).map(r => `<li>${ico('check')}<span>${esc(r)}</span></li>`).join('')}</ul>
          <div class="prow"><span class="price">${ar(top.g.price)}<span class="sar">ريال</span></span><span class="mute" style="font-size:14px">${esc(pt.city)}</span></div>
          <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap"><a class="btn ox" href="#/gift/${top.g.id}" style="flex:1;min-width:180px">أهدها الآن</a><button class="btn soft" data-more>${ico('shuffle')}غيرها</button></div>
        </div>
      </article>
      <h3 style="margin:34px 0 0;font-size:18px">أو واحدة من هذين</h3>
      <div class="alts">${picks.slice(1).map(o => `<a class="altc" href="#/gift/${o.g.id}" data-id="${o.g.id}"><div class="im">${img(o.g.id, '120px')}</div><div><div class="mute" style="font-size:12.5px">${esc(L.partners[o.g.p].name)} · ${ar(o.fit)}٪</div><h3>${esc(o.g.name)}</h3><p class="r1">${esc(reasonsFor(Q, o)[0])}</p><b style="font-size:15px">${ar(o.g.price)}<span class="sar">ريال</span></b></div></a>`).join('')}</div>
      <div class="msgcard"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><h3 style="font-size:16px">رسالة البطاقة</h3><div class="tabs" role="tablist"><button class="on" data-tone="warm">دافئة</button><button data-tone="light">مرحة</button><button data-tone="formal">راقية</button></div></div>
        <textarea id="msg" rows="3" aria-label="رسالة البطاقة">${esc(cf.warm)}</textarea><p class="note">عدلها كما تحب وستطبع بخط يدوي على بطاقة قطنية</p></div>
      <div class="tip" id="tip" style="display:none">${ico('bulb')}<span></span></div>
      <div class="grid2" style="margin:26px 0 60px">
        <button class="pcard" data-save style="text-align:right">${ico('cal')}<div class="t"><b>احفظ ${esc(n)} في أحبتي</b><span>نذكرك بمناسبات${g(Q, 'ه', 'ها')} القادمة مع اقتراح جاهز</span></div></button>
        <a class="pcard" href="#/quiz" data-edit>${ico('back')}<div class="t"><b>عدل الإجابات</b><span>غير أي إجابة وستتغير النتيجة</span></div></a>
      </div></div>`);
    store.set('cardmsg', cf.warm);
    const wrp = $('#wrp');
    if (wrp && !wrp.classList.contains('gone')) wrp.onclick = () => { wrp.classList.add('open'); confetti(); setTimeout(() => wrp.classList.add('gone'), 1100); };
    let tone = 'warm';
    const msgs = () => (AI && AI.status === 'done' && AI.card && AI.card.warm) ? AI.card : cf;
    $$('[data-tone]').forEach(b => b.onclick = () => { tone = b.dataset.tone; $$('[data-tone]').forEach(x => x.classList.toggle('on', x === b)); $('#msg').value = noTashkeel(msgs()[tone] || cf[tone]); store.set('cardmsg', $('#msg').value); });
    $('#msg').oninput = e => store.set('cardmsg', e.target.value);
    $('[data-more]').onclick = () => { shown += 3; AI = AI && AI.status === 'done' ? Object.assign({}, AI, { stale: true }) : AI; result(); };
    $('[data-edit]').onclick = () => { Q.step = 0; Q.pairIdx = 0; save(); };
    $('[data-save]').onclick = () => { const ppl = store.get('people', []); ppl.push({ name: n, rel: Q.rel, occasion: Q.occasion, q: Q, date: null, id: Date.now() }); store.set('people', ppl); toast(`حفظنا ${n} في أحبتي`); };
    if (AI && AI.status === 'done' && !shown) applyAI(); else if (!AI || AI.status === 'fail' || shown) aiFailUI();
  }
  function aiFailUI() { const b = $('#aib'); if (b) { b.classList.add('done'); b.innerHTML = '<i></i>اختيار لفتة من إجاباتك'; } }
  function applyAI() {
    if (!AI || AI.status !== 'done' || AI.stale) return aiFailUI();
    const hp = $('.hero-pick'); if (!hp) return;
    const id = hp.dataset.id; const pk = AI.picks.find(p => p.id === id) || AI.picks[0];
    if (pk && pk.id === id && pk.reasons && pk.reasons.length) {
      $('#rs').innerHTML = pk.reasons.map(r => `<li>${ico('check')}<span>${esc(noTashkeel(r))}</span></li>`).join('');
    }
    $$('.altc').forEach(a => { const p = AI.picks.find(x => x.id === a.dataset.id); if (p && p.reasons && p.reasons[0]) a.querySelector('.r1').textContent = noTashkeel(p.reasons[0]); });
    if (AI.persona) $('#pdesc').textContent = noTashkeel(AI.persona);
    if (AI.card && AI.card.warm) { const t = $('#msg'); const tone = ($('.tabs .on') || {}).dataset; t.value = noTashkeel(AI.card[(tone && tone.tone) || 'warm'] || AI.card.warm); store.set('cardmsg', t.value); }
    if (AI.tip) { const t = $('#tip'); t.style.display = 'flex'; t.querySelector('span').textContent = noTashkeel(AI.tip); }
    const b = $('#aib'); if (b) { b.classList.add('done'); b.innerHTML = '<i></i>كتب محرك لفتة الأسباب من إجاباتك'; }
  }

  /* ---------- product + checkout ---------- */
  function gift(id) {
    const gf = byId(id); if (!gf) return go('#/gifts');
    const pt = L.partners[gf.p];
    const st = { wrap: 'ox', card: true, ar: false, addr: 'link', date: '' };
    const papers = { ox: ['#7A1F2B', 'عنابي'], ivory: ['#EFE6D6', 'عاجي'], ink: ['#1C1916', 'فحمي'], sage: ['#7E8B6E', 'مريمي'] };
    const msg = store.get('cardmsg', '') || cardFallback(Q).warm;
    const tot = () => gf.price + (st.card ? 0 : 0) + (st.ar ? 45 : 0) + 25;
    page(`<div class="wrap pd">
      <div class="im">${img(gf.id)}</div>
      <div>
        <div class="mute" style="font-size:14px">${esc(pt.name)} · ${esc(pt.field)} ${pt.kon ? '<span class="kon">من منظومة كُن</span>' : ''}</div>
        <h1>${esc(gf.name)}</h1>
        <p class="lead" style="font-size:17px">${esc(gf.d)}</p>
        <div class="price" style="margin:10px 0 4px">${ar(gf.price)}<span class="sar">ريال شامل الضريبة</span></div>
        <div class="box"><h3>التغليف</h3><div class="papers">${Object.entries(papers).map(([k, v]) => `<button data-paper="${k}" class="${st.wrap === k ? 'on' : ''}" style="background:${v[0]}" aria-label="ورق ${v[1]}"></button>`).join('')}</div>
          <div class="addon" style="margin-top:8px"><div class="t"><b>بطاقة بخط يدوي</b><span>مجانا مع كل لفتة</span></div><button class="sw on" data-sw="card" aria-label="بطاقة بخط يدوي"></button></div>
          <div class="addon"><div class="t"><b>رسالة بصوتك بالواقع المعزز</b><span>يوجه كاميرته على البطاقة فيسمعك ويراك · من عيان كُن · ٤٥ ريال</span></div><button class="sw" data-sw="ar" aria-label="رسالة بالواقع المعزز"></button></div>
          <textarea class="field" id="pm" style="margin-top:10px;height:96px;font-size:16px">${esc(msg)}</textarea></div>
        <div class="box"><h3>التوصيل</h3>
          <div class="opts list" style="gap:8px">
            <button class="opt on" data-addr="link"><span class="ck">${ico('check')}</span><span style="margin-inline-start:34px">نرسل له رابطا ليكتب عنوانه بنفسه<br><span class="mute" style="font-size:13px;font-weight:400">لا يرى الهدية ولا السعر وتبقى المفاجأة</span></span></button>
            <button class="opt" data-addr="known"><span class="ck">${ico('check')}</span><span style="margin-inline-start:34px">أعرف العنوان</span></button>
          </div>
          <label class="form" style="margin-top:12px"><span style="font-size:14px;font-weight:600">موعد الوصول</span><input type="date" class="field" id="dt" style="height:52px"></label>
        </div>
        <div class="box"><div class="addon"><div class="t">الهدية</div><b>${ar(gf.price)}</b></div><div class="addon"><div class="t">التوصيل والتغليف</div><b>٢٥</b></div><div class="addon" id="arrow" style="display:none"><div class="t">رسالة الواقع المعزز</div><b>٤٥</b></div>
          <div class="total"><span>الإجمالي</span><span id="tot">${ar(tot())} <span class="sar">ريال</span></span></div>
          <p class="note">الدفع عبر مدى و Apple Pay وتابي وتمارا عند الإطلاق · هذه نسخة تجريبية لا تخصم أي مبلغ</p>
          <button class="btn ox block" data-buy style="margin-top:10px">${ico('gift')}أرسل اللفتة</button></div>
      </div></div>`);
    const d = new Date(Date.now() + 2 * 864e5); $('#dt').min = d.toISOString().slice(0, 10); $('#dt').value = d.toISOString().slice(0, 10);
    $$('[data-paper]').forEach(b => b.onclick = () => { st.wrap = b.dataset.paper; $$('[data-paper]').forEach(x => x.classList.toggle('on', x === b)); });
    $$('[data-sw]').forEach(b => b.onclick = () => { const k = b.dataset.sw; st[k] = !st[k]; b.classList.toggle('on', st[k]); $('#arrow').style.display = st.ar ? 'flex' : 'none'; $('#tot').innerHTML = ar(tot()) + ' <span class="sar">ريال</span>'; });
    $$('[data-addr]').forEach(b => b.onclick = () => { st.addr = b.dataset.addr; $$('[data-addr]').forEach(x => x.classList.toggle('on', x === b)); });
    $('[data-buy]').onclick = () => {
      const orders = store.get('orders', []); const o = { id: 'LF' + String(Date.now()).slice(-6), gift: gf.id, to: who(Q), at: Date.now(), addr: st.addr, date: $('#dt').value, total: tot() };
      orders.unshift(o); store.set('orders', orders); go('#/order/' + o.id);
    };
  }
  function order(id) {
    const o = store.get('orders', []).find(x => x.id === id); if (!o) return go('#/');
    const gf = byId(o.gift);
    page(`<div class="wrap" style="max-width:720px;padding-top:40px;padding-bottom:60px;text-align:center">
      <div class="box3d" aria-hidden="true" style="margin-bottom:20px"><div class="b"></div><div class="rv"></div><div class="rh"></div><div class="l"></div><div class="bow"></div></div>
      <span class="eyebrow">طلب ${esc(o.id)} · نسخة تجريبية</span><h1 class="disp" style="font-size:clamp(34px,5vw,52px);margin:10px 0">لفتتك في الطريق إلى ${esc(o.to)}</h1>
      <p class="lead" style="margin-inline:auto">${esc(gf.name)}</p>
      <ul class="timeline" style="text-align:right;max-width:420px;margin:30px auto 0">
        <li class="on"><i></i><div><b>استلمنا الطلب</b><div class="mute" style="font-size:14px">أبلغنا ${esc(L.partners[gf.p].name)} ليجهزها</div></div></li>
        ${o.addr === 'link' ? `<li><i></i><div><b>رابط العنوان</b><div class="mute" style="font-size:14px">نرسل له رسالة لطيفة ليختار العنوان والوقت دون أن يعرف الهدية</div></div></li>` : ''}
        <li><i></i><div><b>التغليف والبطاقة</b><div class="mute" style="font-size:14px">تكتب البطاقة بخط يدوي وتصورها لك قبل الإغلاق</div></div></li>
        <li><i></i><div><b>التوصيل ${o.date ? new Date(o.date).toLocaleDateString('ar-SA-u-ca-gregory', { weekday: 'long', day: 'numeric', month: 'long' }) : ''}</b><div class="mute" style="font-size:14px">نخبرك لحظة وصولها ولحظة فتحها إن أحب أن يشاركك</div></div></li>
      </ul>
      <div style="display:flex;gap:10px;justify-content:center;margin-top:30px;flex-wrap:wrap"><a class="btn" href="#/people">أحبتي</a><a class="btn soft" href="#/quiz" data-new>لفتة لشخص آخر</a></div></div>`);
    confetti();
    $$('[data-new]').forEach(a => a.addEventListener('click', () => { Q = freshQuiz(); save(); }));
  }

  /* ---------- catalogue ---------- */
  function gifts() {
    const cats = ['الكل'].concat([...new Set(L.gifts.map(x => x.cat))]);
    page(`<section class="sec" style="padding-top:40px"><div class="wrap"><span class="eyebrow">من شركائنا</span><h2 class="disp">كل الهدايا</h2>
      <p class="lead">الأفضل أن تبدأ باللعبة لنختار لك لكن إن أحببت التصفح فهذه مجموعة شركائنا</p>
      <div class="chips" style="margin-top:22px">${cats.map((c, i) => `<button class="chip ${i ? '' : 'on'}" data-c="${c}">${c}</button>`).join('')}</div>
      <div class="gcards" id="gl">${L.gifts.map(x => gcard(x.id)).join('')}</div></div></section>`);
    $$('[data-c]').forEach(b => b.onclick = () => { $$('[data-c]').forEach(x => x.classList.toggle('on', x === b)); const c = b.dataset.c; $('#gl').innerHTML = L.gifts.filter(x => c === 'الكل' || x.cat === c).map(x => gcard(x.id)).join(''); });
  }

  /* ---------- secret game ---------- */
  const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const dec = s => { try { return JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))); } catch { return null; } };
  const base = () => location.origin + location.pathname;
  function ask() {
    page(`<section class="sec" style="padding-top:40px"><div class="wrap split">
      <div><span class="eyebrow">اسأله دون أن يدري</span><h2 class="disp">لعبة يحبها ونتيجة تصلك</h2>
      <p class="lead">نرسل له لعبة «ما طابعك؟» في دقيقة لا ذكر فيها لأي هدية وحين يرسل لك نتيجته تفتحها هنا فتكمل إجاباته اللعبة عنك</p>
      <div class="form" style="margin-top:24px;max-width:440px">
        <label>اسمك كما يعرفك<input class="field" id="gv" maxlength="24" placeholder="مثلا خالد"></label>
        <label>لمن ترسلها؟<select class="field" id="rl">${L.rel.filter(r => !r.kid).map(r => `<option value="${r.id}">${r.l}</option>`).join('')}</select></label>
        <button class="btn ox" data-make>${ico('secret')}جهز الرابط</button>
        <div id="out"></div></div></div>
      <div class="phone" aria-hidden="true"><div class="scr" style="text-align:center;padding-top:60px"><div class="eyebrow" style="justify-content:center">لعبة دقيقة</div><h3 class="disp" style="font-size:34px;margin:12px 0">ما طابعك؟</h3><p class="mute">ثماني لمحات سريعة تكشف شخصيتك</p><div class="mini-pair" style="margin-top:26px"><span>البر</span><span class="on">المدينة</span></div><div class="mini-pair"><span class="on">عود</span><span>منعش</span></div></div></div>
    </div></section>`);
    $('[data-make]').onclick = () => {
      const gv = $('#gv').value.trim().replace(/[<>]/g, '') || 'صديقك'; const rl = $('#rl').value;
      const code = enc({ v: 1, gv, rl, t: Date.now() });
      const link = base() + '#/play/' + code;
      store.set('asked', (store.get('asked', [])).concat({ gv, rl, code, at: Date.now() }));
      const text = `لعبة دقيقة تكشف طابعك جربها وقل لي ماذا طلعت ${link}`;
      $('#out').innerHTML = `<div class="ok-box" style="margin-top:6px">${ico('check')}<div>الرابط جاهز<br><span style="font-size:13px">حين يلعب سيرسل لك نتيجته برابط افتحه هنا</span></div></div>
        <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap"><a class="btn" style="flex:1" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">${ico('wa')}أرسل عبر واتساب</a><button class="btn soft" data-cp>${ico('copy')}انسخ</button></div>`;
      $('[data-cp]').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(text).then(() => toast('نسخنا الرابط')); };
    };
  }
  let PL = null;
  function play(code) {
    const meta = dec(code); if (!meta) return go('#/');
    if (!PL || PL.code !== code) PL = { code, i: -1, pairs: {}, traits: [], love: null };
    const total = L.pairs.length + 2;
    if (PL.i === -1) {
      page(`<div class="reading"><div style="max-width:520px"><div class="eyebrow" style="justify-content:center">لعبة دقيقة من ${esc(meta.gv)}</div>
        <h1 class="disp" style="font-size:clamp(48px,9vw,80px);margin:10px 0">ما طابعك؟</h1><p class="lead" style="margin-inline:auto">ثماني لمحات سريعة ثم ثلاث كلمات ونكشف لك شخصيتك ومن يشبهك</p>
        <button class="btn ox" style="margin-top:26px" data-go>ابدأ</button></div></div>`, { nofoot: true });
      $('[data-go]').onclick = () => { PL.i = 0; play(code); }; return;
    }
    if (PL.i < L.pairs.length) {
      const pr = L.pairs[PL.i];
      const q = pr.q.replace('صباحه', 'صباحك').replace('إجازته', 'إجازتك').replace('رائحته', 'رائحتك').replace('ذوقه', 'ذوقك').replace('يحب أن', 'تحب أن').replace('في الطلعات يختار', 'في الطلعات تختار').replace('مع الأكل', 'مع الأكل أنت').replace('يرتاح أكثر', 'ترتاح أكثر');
      page(`<div class="quiz"><div class="qtop"><div class="wrap"><div class="ribbon"><i style="width:${Math.round(PL.i / total * 100) + 4}%"></i></div><span class="qcount">${ar(PL.i + 1)} من ${ar(total)}</span></div></div>
        <div class="qbody"><div class="wrap"><h1 class="qq">${esc(q)}</h1><p class="qh">بسرعة ودون تفكير</p>
        <div class="ttwrap"><div class="tt">${['a', 'b'].map(s => `<button data-t="${pr[s].t}"><span class="em">${ico(pairIcons[pr[s].t])}</span>${pr[s].l.replace('يطبخ', 'أطبخ').replace('يجرب', 'أجرب').replace('يصنع', 'أصنع').replace('يستمتع', 'أستمتع')}</button>`).join('')}</div><span class="or">أو</span></div></div></div></div>`, { nofoot: true });
      $$('.tt button').forEach(b => b.onclick = () => { PL.pairs[pr.id] = b.dataset.t; $$('.tt button').forEach(x => { x.classList.toggle('on', x === b); x.classList.toggle('off', x !== b); }); setTimeout(() => { PL.i++; play(code); }, 360); });
      return;
    }
    if (PL.i === L.pairs.length) {
      page(`<div class="quiz"><div class="qtop"><div class="wrap"><div class="ribbon"><i style="width:84%"></i></div></div></div><div class="qbody"><div class="wrap"><h1 class="qq">ثلاث كلمات تشبهك</h1><p class="qh" id="c">٠ من ٣</p>
        <div class="chips">${L.traits.map(t => `<button class="chip" data-v="${t.t}">${t.l}</button>`).join('')}</div></div></div></div>`, { nofoot: true });
      $$('.chip').forEach(b => b.onclick = () => { const v = b.dataset.v; PL.traits = PL.traits.includes(v) ? PL.traits.filter(x => x !== v) : PL.traits.concat(v).slice(-3); $$('.chip').forEach(x => x.classList.toggle('on', PL.traits.includes(x.dataset.v))); $('#c').textContent = ar(PL.traits.length) + ' من ٣'; if (PL.traits.length === 3) setTimeout(() => { PL.i++; play(code); }, 300); });
      return;
    }
    if (PL.i === L.pairs.length + 1) {
      page(`<div class="quiz"><div class="qtop"><div class="wrap"><div class="ribbon"><i style="width:94%"></i></div></div></div><div class="qbody"><div class="wrap"><h1 class="qq">أكثر شيء يسعدك</h1><p class="qh">الأخير</p>
        <div class="opts list">${L.love.map(l => `<button class="opt" data-v="${l.t}"><span class="ck">${ico('check')}</span><span style="margin-inline-start:34px">${l.l.replace('يمسكه ويحتفظ به', 'أمسكه وأحتفظ به').replace('يعيشها', 'أعيشها').replace('لنفسه', 'لنفسي').replace('يذكره بكم', 'يذكرني بمن أحب').replace('يستخدمه', 'أستخدمه')}</span></button>`).join('')}</div></div></div></div>`, { nofoot: true });
      $$('.opt').forEach(b => b.onclick = () => { PL.love = b.dataset.v; b.classList.add('on'); setTimeout(() => { PL.i++; play(code); }, 300); });
      return;
    }
    const qq = { rel: meta.rl, pairs: PL.pairs, traits: PL.traits, love: PL.love };
    const pa = personaFor(qq);
    page(`<div class="reading"><div style="max-width:520px;width:100%"><div class="eyebrow" style="justify-content:center">طابعك</div>
      <h1 class="disp" style="font-size:clamp(46px,9vw,76px);margin:8px 0">${esc(pa.n)}</h1><p class="lead" style="margin-inline:auto">${esc(pa.d)}</p>
      <div class="chips" style="justify-content:center;margin-top:16px">${PL.traits.map(t => `<span class="chip on">${(L.traits.find(x => x.t === t) || {}).l}</span>`).join('')}</div>
      <div class="form" style="margin-top:30px;text-align:right"><label>اسمك<input class="field" id="me" maxlength="24" placeholder="اسمك الأول"></label>
      <button class="btn ox" data-send>${ico('wa')}أرسل نتيجتي إلى ${esc(meta.gv)}</button></div></div></div>`, { nofoot: true });
    confetti();
    $('[data-send]').onclick = () => {
      const me = ($('#me').value || '').trim().replace(/[<>]/g, '');
      const back = enc({ v: 1, n: me, rl: meta.rl, p: PL.pairs, tr: PL.traits, lv: PL.love, pa: pa.id });
      const text = `طلعت «${pa.n}» في لعبة ما طابعك ${base()}#/r/${back}`;
      window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
    };
  }
  function received(code) {
    const d = dec(code); if (!d) return go('#/');
    const pa = L.personas.find(p => p.id === d.pa) || L.personas[0];
    page(`<div class="reading"><div style="max-width:560px"><span class="eyebrow" style="justify-content:center">وصلت إجابات ${esc(d.n || '')}</span>
      <h1 class="disp" style="font-size:clamp(40px,7vw,64px);margin:10px 0">${esc(d.n || 'من تحب')} ${esc(pa.n)}</h1>
      <p class="lead" style="margin-inline:auto">أجاب عن ${ar(Object.keys(d.p || {}).length)} اختيارات وثلاث كلمات دون أن يعرف السبب بقي لك المناسبة والميزانية</p>
      <button class="btn ox" style="margin-top:24px" data-go>أكمل لـ ${esc(d.n || 'من تحب')}</button></div></div>`, { nofoot: true });
    $('[data-go]').onclick = () => {
      Q = freshQuiz(); Q.rel = d.rl; Q.gender = (relById(d.rl) || {}).g; Q.name = d.n || ''; Q.pairs = d.p || {}; Q.traits = d.tr || []; Q.love = d.lv; Q.from = 'secret'; Q.age = 'غير محدد';
      Q.step = STEPS.indexOf('occasion'); save();
            go('#/quiz');
    };
  }

  /* ---------- people ---------- */
  function people() {
    const ppl = store.get('people', []);
    const dates = [['يوم التأسيس', '2027-02-22'], ['رمضان', '2027-02-08'], ['عيد الفطر', '2027-03-10'], ['عيد الأضحى', '2027-05-17']];
    const daysTo = s => Math.max(0, Math.ceil((new Date(s) - Date.now()) / 864e5));
    page(`<section class="sec" style="padding-top:40px"><div class="wrap" style="max-width:860px"><span class="eyebrow">أحبتي</span><h2 class="disp">من يهمك ومتى</h2>
      <p class="lead">احفظ أحبتك ومناسباتهم ونرسل لك تذكيرا قبل أسبوعين مع ثلاث هدايا جاهزة على مقاسهم</p>
      <div style="display:grid;gap:10px;margin-top:26px">${ppl.length ? ppl.map(p => `<div class="pcard"><div class="av">${esc((p.name || '؟').slice(0, 1))}</div><div class="t"><b>${esc(p.name)}</b><span>${esc((relById(p.rel) || {}).l || '')} · ${esc(occLabel(p.occasion))}</span></div><button class="btn sm soft" data-again="${p.id}">اقتراح جديد</button></div>`).join('') : `<div class="pcard"><div class="av">+</div><div class="t"><b>لا أحد بعد</b><span>العب لعبة لأي شخص واحفظه من صفحة النتيجة</span></div><a class="btn sm" href="#/quiz">ابدأ</a></div>`}</div>
      <h3 style="margin:36px 0 12px;font-size:18px">مواسم قريبة</h3>
      <div style="display:grid;gap:10px">${dates.map(([n, d]) => `<div class="pcard">${ico('cal')}<div class="t"><b>${n}</b><span>${new Date(d).toLocaleDateString('ar-SA-u-ca-gregory', { day: 'numeric', month: 'long' })}</span></div><div class="days"><b>${ar(daysTo(d))}</b><span>يوما</span></div></div>`).join('')}</div>
      <p class="note">التواريخ الهجرية تقريبية وتتأكد مع إعلان الرؤية · التذكيرات تفعل مع الإطلاق</p></div></section>`);
    $$('[data-again]').forEach(b => b.onclick = () => { const p = ppl.find(x => String(x.id) === b.dataset.again); if (p && p.q) { Q = p.q; shown = 0; AI = null; store.set('result', { q: Q }); go('#/reading'); } });
  }

  /* ---------- partners ---------- */
  function partners() {
    page(`<section class="hero" style="padding-bottom:30px"><div class="wrap" style="grid-template-columns:1fr">
      <div style="max-width:820px"><span class="eyebrow">لفتة للشركاء</span><h1 style="font-size:clamp(42px,6.6vw,80px)">عميل يصلك<br><em>وقد قرر</em></h1>
      <p class="lead">لفتة لا تعرض منتجك لكل الناس بل لمن يناسبه فعلا لذلك يصلك طلب جاهز من شخص يعرف لماذا اختار منتجك</p>
      <div class="cta"><a class="btn ox" href="#join">انضم كشريك</a><a class="btn ghost" href="#/partner-demo">شاهد لوحة الشريك</a></div></div></div></section>
      <section class="sec alt"><div class="wrap"><span class="eyebrow">ما يكسبه الشريك</span><h2 class="disp">مبيعات بلا إعلانات مهدرة</h2>
      <div class="grid3">
        <div class="step"><div class="n">١</div><h3>طلب يصل مقتنعا</h3><p>كل طلب يأتي مع سبب الاختيار فتقل المرتجعات ويرتفع الرضا</p></div>
        <div class="step"><div class="n">٢</div><h3>لا تدفع قبل البيع</h3><p>الانضمام بلا رسوم ونتفق على نسبة عادلة من كل طلب مكتمل فقط</p></div>
        <div class="step"><div class="n">٣</div><h3>تعرف الطلب قبل غيرك</h3><p>لوحة تكشف ما يبحث عنه الناس في مدينتك وأين الفجوة التي لم يملأها أحد</p></div>
      </div></div></section>
      <section class="sec"><div class="wrap split"><div><span class="eyebrow">معايير الانضمام</span><h2 class="disp">لا نقبل كل متجر</h2>
      <p class="lead">سمعة لفتة من سمعة شركائها لذلك نختار من يلتزم بالجودة والموعد</p></div>
      <ul class="ticks" style="margin:0"><li>${ico('check')}<span>سجل تجاري ساري ومنتجات أصلية</span></li><li>${ico('check')}<span>تقييم عملاء مرتفع أو تجربة نتحقق منها بأنفسنا</span></li><li>${ico('check')}<span>قدرة على التجهيز والتغليف خلال ٤٨ ساعة</span></li><li>${ico('check')}<span>صور ومعلومات دقيقة لكل منتج</span></li><li>${ico('check')}<span>التزام بتجربة المستلم من أول رسالة لآخر لحظة</span></li></ul></div></section>
      <section class="sec alt" id="join"><div class="wrap" style="max-width:640px"><span class="eyebrow">طلب الانضمام</span><h2 class="disp">عرفنا بعلامتك</h2>
      <form class="form" id="jf" style="margin-top:20px"><label>اسم العلامة<input class="field" name="b" required maxlength="60"></label>
      <label>المجال<select class="field" name="f">${['عطور وبخور', 'ورد', 'تمور وحلويات', 'مجوهرات', 'تجارب وسياحة', 'سبا وعناية', 'تقنية', 'حرف ومنزل', 'كتب وقرطاسية', 'أخرى'].map(x => `<option>${x}</option>`).join('')}</select></label>
      <label>المدينة<input class="field" name="c" maxlength="40"></label><label>رابط المتجر أو الحساب<input class="field" name="u" maxlength="120" dir="ltr"></label>
      <label>جوال التواصل<input class="field" name="m" inputmode="tel" maxlength="16" dir="ltr"></label>
      <button class="btn ox" type="submit">أرسل الطلب</button><div id="jo"></div></form></div></section>`);
    $('#jf').onsubmit = e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); store.set('partnerApps', store.get('partnerApps', []).concat(Object.assign(f, { at: Date.now() }))); $('#jo').innerHTML = `<div class="ok-box">${ico('check')}<div>وصلنا طلب ${esc(f.b)}<br><span style="font-size:13px">نسخة تجريبية حفظت الطلب في جهازك فقط وعند الإطلاق يصل فريق الشراكات</span></div></div>`; };
  }
  function partnerDemo() {
    page(`<section class="sec" style="padding-top:36px"><div class="wrap"><span class="eyebrow">لوحة الشريك · بيانات توضيحية</span><h2 class="disp">دار العود · هذا الأسبوع</h2>
      <div class="stats"><div class="stat"><b>٣٨</b><span>مرة رشحت منتجاتك</span></div><div class="stat"><b>١٤</b><span>طلبا مكتملا</span></div><div class="stat"><b>٩٤٪</b><span>رضا المستلمين</span></div><div class="stat"><b>٠</b><span>ريال إعلانات</span></div></div>
      <div class="grid2"><div class="box" style="margin:0"><h3>لماذا اختار الناس منتجاتك</h3><div class="bars">
        ${[['يحب العود', 86], ['ذوق كلاسيكي', 64], ['مناسبة عيد', 48], ['هدية لأب', 41], ['يحب الهدوء', 33]].map(([l, v]) => `<div><span>${l}</span><s style="width:${v}%"></s><span class="mute">${ar(v)}٪</span></div>`).join('')}</div></div>
      <div class="box" style="margin:0"><h3>إشارات الطلب في جدة</h3>
        <div class="signal"><span class="lv hot">طلب مرتفع</span><div>هدايا الآباء فوق ٥٠ عاما ارتفعت قبل يوم التأسيس والعود الأكثر توافقا</div></div>
        <div class="signal"><span class="lv gap">فجوة</span><div>٢٢٪ ممن يحبون العود اختاروا «يستمتع بالجاهز» ولا يوجد طقم بخور جاهز للاستخدام اليومي</div></div>
        <div class="signal"><span class="lv tip">اقتراح</span><div>قارورة صغيرة بسعر أقل من ٣٠٠ ستدخل منتجك في ميزانية أكثر من ثلث اللاعبين</div></div></div></div>
      <div class="box"><h3>آخر الطلبات</h3>${[['LF2041', 'عود معتق', 'لأب · عيد', 'تم التوصيل'], ['LF2038', 'معطر منزل', 'لأم · بيت جديد', 'قيد التغليف'], ['LF2031', 'عود معتق', 'لزميل · ترقية', 'بانتظار العنوان']].map(r => `<div class="addon"><div class="t"><b>${r[1]}</b><span>${r[0]} · ${r[2]}</span></div><span class="kon" style="color:var(--ok);background:#E6EFE8">${r[3]}</span></div>`).join('')}</div>
      <p class="note">كل الأرقام هنا للتوضيح وتصبح حقيقية مع أول شريك</p></div></section>`);
  }

  /* ---------- business ---------- */
  function business() {
    page(`<section class="hero" style="padding-bottom:30px"><div class="wrap" style="grid-template-columns:1fr"><div style="max-width:860px">
      <span class="eyebrow">لفتة للشركات</span><h1 style="font-size:clamp(40px,6.4vw,78px)">هدايا تشبه أصحابها<br><em>لا شعار الشركة</em></h1>
      <p class="lead">بدل مئة صندوق متشابه يلعب كل موظف أو عميل لعبته القصيرة وتصله هدية تشبهه ضمن ميزانية تحددها وفاتورة واحدة</p>
      <div class="cta"><a class="btn ox" href="#bf">اطلب عرضا</a></div></div></div></section>
      <section class="sec alt"><div class="wrap"><div class="grid3" style="margin-top:0">
        <div class="step">${ico('users')}<h3>للموظفين</h3><p>أعياد الميلاد وسنوات الخدمة والمواليد والتخرج بتذكير تلقائي لفريق الموارد البشرية</p></div>
        <div class="step">${ico('building')}<h3>للعملاء</h3><p>هدايا الأعياد والشكر والصفقات الكبيرة تعكس اهتمامكم بكل عميل باسمه</p></div>
        <div class="step">${ico('live')}<h3>للفعاليات</h3><p>هدايا المؤتمرات والضيوف بلعبة على الشاشة قبل الحفل واستلام في المكان</p></div>
      </div>
      <div class="grid2"><div class="box" style="margin:0"><h3>كيف تعمل</h3><ul class="ticks" style="margin:0">
        <li>${ico('check')}<span>ترفع القائمة أو ترسل رابطا واحدا للفريق</span></li><li>${ico('check')}<span>كل شخص يلعب دقيقة ويختار عنوانه</span></li><li>${ico('check')}<span>تعتمد الاختيارات أو تتركها لنا</span></li><li>${ico('check')}<span>تقرير رضا بعد الاستلام</span></li></ul></div>
      <div class="box" style="margin:0" id="bf"><h3>اطلب عرضا</h3><form class="form" id="bfm"><input class="field" name="c" placeholder="اسم الشركة" required maxlength="60"><input class="field" name="n" placeholder="عدد الأشخاص تقريبا" inputmode="numeric" maxlength="6"><input class="field" name="m" placeholder="جوال أو بريد" maxlength="60" dir="ltr"><button class="btn ox">أرسل</button><div id="bo"></div></form></div></div>
      </div></section>`);
    $('#bfm').onsubmit = e => { e.preventDefault(); $('#bo').innerHTML = `<div class="ok-box">${ico('check')}<div>شكرا لك<br><span style="font-size:13px">نسخة تجريبية لم يرسل الطلب لأي جهة</span></div></div>`; };
  }

  /* ---------- router ---------- */
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  function route() {
    const parts = (location.hash || '#/').slice(2).split('/');
    const [r, a] = parts;
    document.title = 'لفتة من كُن · هدية تشبه من تحب';
    if (r !== 'result') shown = r === 'reading' ? 0 : shown;
    switch (r) {
      case '': return home();
      case 'quiz': return quiz();
      case 'reading': return reading();
      case 'result': return result();
      case 'gift': return gift(a);
      case 'order': return order(a);
      case 'gifts': return gifts();
      case 'ask': return ask();
      case 'play': return play(a);
      case 'r': return received(a);
      case 'people': return people();
      case 'partners': return partners();
      case 'partner-demo': return partnerDemo();
      case 'business': return business();
      default: return home();
    }
  }
  window.addEventListener('hashchange', route);
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]:not([href^="#/"])'); if (a) { e.preventDefault(); const t = document.getElementById(a.getAttribute('href').slice(1)); if (t) t.scrollIntoView({ behavior: 'smooth' }); } });
  route();
})();

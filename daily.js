/* أطلس كُن · «يومك في أطلس»: سبب يومي للرجوع. كل شيء محفوظ على جهاز الزائر فقط (لا خادم):
   ما تغيّر منذ آخر زيارة، البحوث المحفوظة وما استجد فيها، قطعة اليوم، وإعلان اليوم للمسوّق. */
window.Daily = (() => {
  const K = 'atlas.daily', rd = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }, wr = o => { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} };
  const day = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const S = rd(); S.searches = S.searches || []; S.days = S.days || [];
  if (!S.code) S.code = Math.random().toString(36).slice(2, 8);
  const ST = { available: 'متاحة', reserved: 'محجوزة', sold: 'مباعة' }, embed = /[?&]embed\b/.test(location.search);
  let diff = [], news = 0;
  const saved = q => S.searches.some(x => x.q === q);
  function gap() { const prev = S.days.filter(d => d !== day()).pop(); if (!prev) return ''; const n = Math.round((new Date(day()) - new Date(prev)) / 864e5); return n <= 1 ? 'أمس' : n === 2 ? 'قبل يومين' : 'قبل ' + n + ' أيام'; }
  function boot() {
    const today = day(), first = !S.snap;
    if (S.diffDay === today && S.diff) diff = S.diff; else if (!first) {
      diff = []; A.plots.forEach(p => { const o = S.snap[p.id]; if (!o) return; if (o[0] !== p.status) diff.push({ id: p.id, k: 's', to: p.status }); else if (o[1] !== p.total && o[1]) diff.push({ id: p.id, k: 'p', pc: Math.round((p.total - o[1]) / o[1] * 1000) / 10 }); });
      S.diff = diff; S.diffDay = today;
    }
    S.snap = {}; A.plots.forEach(p => { S.snap[p.id] = [p.status, p.total]; });
    S.searches.forEach(x => { try { const ids = queryIds(x.q); x.fresh = ids.filter(i => !(x.ids || []).includes(i)); x.n = ids.length; x.now = ids; } catch (e) { x.fresh = []; } });
    const newDay = !S.days.includes(today); if (newDay) { S.days.push(today); S.days = S.days.slice(-60); }
    news = diff.length + S.searches.reduce((s, x) => s + (x.fresh || []).length, 0); wr(S);
    const m = /[?&]s=([a-z0-9]{4,10})/.exec(location.search); if (m && m[1] !== S.code) { try { track('shared_open', { s: m[1] }); } catch (e) {} }
    if (embed) return;
    const b = document.createElement('button'); b.id = 'dailyBtn'; b.className = 'daily-btn'; b.type = 'button'; b.innerHTML = '<i></i><span>يومك</span>'; b.setAttribute('aria-label', 'يومك في أطلس: ما تغير منذ آخر زيارة'); b.onclick = open; document.body.appendChild(b); mark();
    if (newDay && S.days.length > 1 && !location.hash) setTimeout(() => { if (window.toast && document.querySelector('#modal').hidden) toast(news ? `أهلاً برجعتك · ${news} جديد في «يومك»` : 'أهلاً برجعتك · قطعة اليوم جاهزة في «يومك»'); }, 5200);
  }
  function mark() { const b = document.querySelector('#dailyBtn'); if (b) b.classList.toggle('new', news > 0 || S.seen !== day()); }
  function pick() { // قطعة اليوم: ثابتة طوال اليوم، من بحثك المحفوظ أولاً ثم من المتاح
    const pool0 = S.searches[0] && S.searches[0].now ? S.searches[0].now.map(i => A.byId[i]).filter(p => p && p.status === 'available') : [];
    const pool = pool0.length ? pool0 : A.plots.filter(p => p.status === 'available'); if (!pool.length) return null;
    const n = Math.floor(new Date(day()).getTime() / 864e5); return pool[(n * 7 + 3) % pool.length];
  }
  const cap = p => `قطعة ${p.id} في ${A.data.plan.name}\n${fmt(p.area)} م² · ${p.usage} · واجهة ${p.facing}${p.corner ? ' · زاوية' : ''}\nشارع ${p.streetMax} م · السعر ${money(p.total)} ر.س (${fmt(p.price)} ر.س للمتر)\nشاهدها على الخريطة بالأبعاد الثلاثة:\n${linkFor(p.id)}`;
  function html() {
    const role = A.role || 'buyer', p = pick(), favs = A.favs || [], g = gap();
    const dl = diff.slice().sort((a, b) => favs.includes(b.id) - favs.includes(a.id)).slice(0, 8);
    const date = new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone, ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    return `<div class="daily"><div class="dy-h"><div><h3>يومك في أطلس</h3><span>${esc(date)}</span></div><button class="chip" data-close aria-label="إغلاق">✕</button></div>
    <div class="dy-s"><div class="dy-t">منذ آخر زيارة${g ? ' <small>(' + g + ')</small>' : ''}</div>${dl.length ? `<div class="list">${dl.map(d => { const q = A.byId[d.id]; return q ? `<button class="item" data-dplot="${q.id}"><span class="no ${q.status}">${q.id}</span><span><b style="font-weight:500">${d.k === 's' ? 'صارت ' + ST[d.to] : (d.pc < 0 ? 'نزل السعر ' : 'ارتفع السعر ') + N(Math.abs(d.pc) + '%')}</b><small>${favs.includes(q.id) ? '♥ من مفضلتك · ' : ''}${N(fmt(q.area))} م² · ${N(money(q.total))}</small></span></button>` : ''; }).join('')}</div>` : `<p class="dy-n">${g ? 'ما تغير شيء على حالة القطع أو أسعارها.' : 'هذه أول زيارة لك. من بكرة نعرض لك هنا كل قطعة تغيرت حالتها أو سعرها.'}</p>`}</div>
    <div class="dy-s"><div class="dy-t">بحوثك المحفوظة</div>${S.searches.length ? S.searches.map((x, i) => `<div class="dy-q"><button class="dy-qm" data-dq="${i}"><b>${esc(x.q)}</b><small>${N(x.n || 0)} قطعة تطابق الآن${(x.fresh || []).length ? ` · <em>${N(x.fresh.length)} جديدة</em>` : ''}</small></button><button class="chip x" data-dqx="${i}" aria-label="حذف البحث">✕</button></div>`).join('') : `<p class="dy-n">احفظ بحثك مرة واحدة، وكل ما رجعت نقول لك كم قطعة جديدة صارت تطابقه.</p>`}${A.lastQ && !saved(A.lastQ) ? `<button class="btn o w s" data-dsave>☆ احفظ بحثك الحالي: ${esc(A.lastQ)}</button>` : ''}</div>
    ${p ? `<div class="dy-s"><div class="dy-t">${role === 'marketer' ? 'إعلان اليوم الجاهز' : 'قطعة اليوم'}</div><div class="dy-p"><div><b>قطعة ${N(p.id)}</b><small>${N(fmt(p.area))} م² · ${esc(p.usage)} · ${esc(p.facing)}${p.corner ? ' · زاوية' : ''}</small><strong>${N(money(p.total))} ر.س</strong></div><div class="dy-a"><button class="btn p s" data-dplot="${p.id}">شاهدها</button>${role === 'marketer' ? `<button class="btn o s" data-dcopy="${p.id}">انسخ النص</button><a class="btn o s" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(cap(p))}">شارك واتساب</a>` : `<button class="btn o s" data-dfav="${p.id}">${favs.includes(p.id) ? '♥ في مفضلتك' : '♡ أضفها للمفضلة'}</button>`}</div></div></div>` : ''}
    ${role === 'owner' ? `<div class="dy-s"><div class="dy-t">للمالك</div><button class="btn o w s" data-dgo="owner">افتح لوحة المالك وأرقام اليوم</button></div>` : ''}
    ${!standalone && IS_MOBILE() && S.days.length > 1 ? `<p class="dy-i">${ios ? 'خل أطلس مثل التطبيق: اضغط زر المشاركة في سفاري ثم «إضافة إلى الشاشة الرئيسية».' : 'خل أطلس مثل التطبيق: من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية».'}</p>` : ''}
    <p class="note">تُحفظ مفضلتك وبحوثك على هذا الجهاز فقط.</p></div>`;
  }
  function open() { openModal(html()); S.seen = day(); wr(S); mark(); try { track('daily_open', { news }); } catch (e) {} }
  function save(q) { if (!q || saved(q)) return; const ids = queryIds(q); S.searches.unshift({ q, ids, now: ids, n: ids.length, fresh: [], at: day() }); S.searches = S.searches.slice(0, 6); wr(S); toast('حفظنا بحثك · تلقاه في «يومك»'); try { track('search_saved'); } catch (e) {} }
  document.addEventListener('click', e => {
    const t = e.target, c = s => t.closest && t.closest(s); let x;
    if (c('#saveQ')) { save(A.lastQ); c('#saveQ').textContent = 'محفوظ ✓'; return; }
    if (!c('.daily')) return;
    if ((x = c('[data-dplot]'))) { closeModal(); if (A.tab !== 'explore') setTab('explore'); select(x.dataset.dplot, { zoom: 17.6 }); if (IS_MOBILE()) setSheet('half'); return; }
    if ((x = c('[data-dqx]'))) { S.searches.splice(+x.dataset.dqx, 1); wr(S); openModal(html()); return; }
    if ((x = c('[data-dq]'))) { const q = S.searches[+x.dataset.dq]; if (!q) return; q.ids = q.now || q.ids; q.fresh = []; wr(S); closeModal(); document.querySelector('#q').value = q.q; smartSearch(q.q); return; }
    if (c('[data-dsave]')) { save(A.lastQ); openModal(html()); return; }
    if ((x = c('[data-dfav]'))) { const id = x.dataset.dfav; A.favs = A.favs || []; if (!A.favs.includes(id)) { A.favs.push(id); store('favs', A.favs); } x.textContent = '♥ في مفضلتك'; return; }
    if ((x = c('[data-dcopy]'))) { const p = A.byId[x.dataset.dcopy]; navigator.clipboard && navigator.clipboard.writeText(cap(p)).then(() => toast('نسخنا نص الإعلان مع الرابط'), () => toast('تعذر النسخ')); return; }
    if ((x = c('[data-dgo]'))) { closeModal(); setTab(x.dataset.dgo); if (IS_MOBILE()) setSheet('full'); }
  });
  const wait = setInterval(() => { if (window.A && A.plots && A.plots.length && A.map) { clearInterval(wait); try { boot(); } catch (e) { console.warn('daily', e); } } }, 400);
  return { open, saved, get code() { return S.code; } };
})();

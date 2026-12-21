/* أطلس كُن · v24 shell. One calm screen: the map, one search, one rail of controls, one sheet.
   - showcase cards (the realistic 3D neighbourhood, the plaza, your own land) replace the floating pills
   - phone: the three journeys sit in a fixed tab bar at the bottom of the sheet; the sheet peeks with the plan name and the cards
   - the rail carries the realistic scene, the tools and «يومك»; nothing else floats over the map
   It only rearranges existing markup and forwards clicks to the handlers that already exist. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
  const AR = n => (typeof N === 'function' ? N(n) : n);
  const IC = {
    scene: '<path d="M3 20h18M5 20V9l5-3v14M10 20V5l5 2v13M15 20v-8l4 2v6"/>',
    day: '<path d="M12 3v2M12 19v2M4.2 7.5l1.7 1M18.1 15.5l1.7 1M4.2 16.5l1.7-1M18.1 8.5l1.7-1"/><circle cx="12" cy="12" r="3.6"/>',
    up: '<path d="M12 16V5m0 0l-4 4m4-4l4 4M5 19h14"/>',
    go: '<path d="M14 6l-6 6 6 6"/>',
  };
  const svg = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 20}" height="${w || 20}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

  function openScene() { const b = $('#sceneCta'); if (b) b.click(); else if (window.View3D) View3D.scene(A.selected); }
  function openPlaza() { const b = $('#plazaCta'); if (b) b.click(); else if (window.Plaza) Plaza.open(); }
  function openMine() { const b = $('#ctaSketch'); if (b) b.click(); }

  /* ---------- showcase: what the sheet shows before anything is chosen ---------- */
  function showcase() {
    const panel = $('#panel'), body = $('#panelBody'); if (!panel || !body) return;
    const pk = el('section', 'pk'); pk.id = 'pk'; pk.setAttribute('aria-label', 'ابدأ من هنا');
    const d = A.data && A.data.plan || {}, c = typeof cnt === 'function' ? cnt() : { available: 0 };
    const client = document.body.classList.contains('client') || A.embed;
    pk.innerHTML = `<header class="pk-t"><div><b>${d.name || 'المخطط'}</b><span><i></i>${AR(c.available)} قطعة متاحة من ${AR(A.plots.length)}</span></div><button type="button" class="pk-all" data-pk="list">كل القطع${svg(IC.go, 16)}</button></header>
      <div class="pk-cards" role="list">
        <button type="button" role="listitem" class="pk-c img" data-pk="scene" style="--im:url(ui/c-scene.webp)"><em>3D</em><span><b>الحي كما سيكون</b><small>تجول بين الفلل والشوارع والحدائق</small></span></button>
        ${client ? '' : `<button type="button" role="listitem" class="pk-c img" data-pk="plaza" style="--im:url(ui/c-plaza.webp)"><em>3D</em><span><b>بلازا الواحة</b><small>وحدات للتأجير بكل تفاصيلها</small></span></button>
        <button type="button" role="listitem" class="pk-c mine" data-pk="mine">${svg(IC.up, 22)}<span><b>ارفع كروكي أرضك</b><small>طابقه على الطبيعة واعرف ما يسمح به</small></span></button>`}
      </div>`;
    panel.insertBefore(pk, body);
    pk.addEventListener('click', e => { const b = e.target.closest('[data-pk]'); if (!b || pk.dataset.drag) return; const k = b.dataset.pk;
      if (k === 'scene') openScene(); else if (k === 'plaza') openPlaza(); else if (k === 'mine') openMine(); else if (k === 'list') { if (A.tab !== 'explore') setTab('explore'); setSheet('half'); }
      if (typeof track === 'function') track('pk_' + k); });
    // on a wide screen the cards belong to the browse tab only, and step aside once a plot is open
    const sync = () => { document.body.classList.toggle('pk-on', A.tab === 'explore' && !A.selected); document.body.classList.toggle('has-sel', !!A.selected); };
    new MutationObserver(sync).observe(body, { childList: true }); sync();
    drag(pk);
  }

  /* the whole peek header drags the sheet, not only the small handle */
  function drag(zone) {
    const p = $('#panel'); let y0 = 0, h0 = 0, t0 = 0, on = false, mv = 0;
    zone.addEventListener('touchstart', e => { if (!IS_MOBILE()) return; on = true; mv = 0; y0 = e.touches[0].clientY; h0 = p.getBoundingClientRect().height; t0 = Date.now(); }, { passive: true });
    zone.addEventListener('touchmove', e => { if (!on) return; const dy = y0 - e.touches[0].clientY; mv = Math.max(mv, Math.abs(dy)); if (mv < 8) return; zone.dataset.drag = '1'; p.style.transition = 'none'; p.style.height = Math.max(120, Math.min(innerHeight * .9, h0 + dy)) + 'px'; }, { passive: true });
    zone.addEventListener('touchend', e => { if (!on) return; on = false; p.style.transition = ''; if (mv < 8) { delete zone.dataset.drag; return; }
      const h = p.getBoundingClientRect().height; p.style.height = ''; const v = (y0 - e.changedTouches[0].clientY) / Math.max(1, Date.now() - t0), H = innerHeight;
      setSheet(v > .45 ? 'half' : v < -.45 ? 'peek' : h < H * .36 ? 'peek' : h < H * .7 ? 'half' : 'full'); setTimeout(() => { delete zone.dataset.drag; }, 60); });
  }

  /* ---------- rail: realistic scene first, then tools, then «يومك» ---------- */
  function rail() {
    const r = $('#mapTools .dock-rail'); if (!r) return; const mob = IS_MOBILE();
    if (mob) { const s = el('button', 'rx rx-scene', svg(IC.scene) + '<span>واقعي</span>'); s.type = 'button'; s.title = 'الحي واقعياً بالأبعاد الثلاثة'; s.setAttribute('aria-label', s.title); s.onclick = openScene; r.insertBefore(s, r.firstChild); }
    const tg = r.querySelector('.dock-tg'); if (tg) { tg.setAttribute('aria-label', 'أدوات الخريطة والطبقات'); }
    const mk = () => { const src = $('#dailyBtn'); if (!src || r.querySelector('.rx-day')) return !!src; const b = el('button', 'rx rx-day', svg(IC.day) + '<span>يومك</span><i></i>'); b.type = 'button'; b.title = 'يومك في أطلس: ما تغير منذ آخر زيارة'; b.setAttribute('aria-label', b.title); b.onclick = e => { e.stopPropagation(); src.click(); };
      r.appendChild(b); const m = () => b.classList.toggle('new', src.classList.contains('new')); new MutationObserver(m).observe(src, { attributes: true, attributeFilter: ['class'] }); m(); return true; };
    if (!mk()) { let n = 0; const t = setInterval(() => { if (mk() || ++n > 20) clearInterval(t); }, 300); }
  }

  /* ---------- small things that make it feel finished ---------- */
  function polish() {
    // the search explains itself in fewer words on a phone
    const q = $('#q'); if (q && IS_MOBILE()) q.placeholder = 'ابحث: زاوية شمالية تحت مليون';
    // sheet state is known before first paint of the tab bar
    if (IS_MOBILE() && !document.body.dataset.sheet) document.body.dataset.sheet = A.sheet || 'peek';
    // a link that lands on another journey opens its content, not a closed sheet
    if (IS_MOBILE() && A.tab !== 'explore' && A.sheet === 'peek' && !A.drawing && !A.sketchMode) setSheet('half');
    // moving the map while browsing folds the sheet so the map is the hero again
    if (A.map) A.map.on('dragstart', () => { if (IS_MOBILE() && A.sheet === 'half' && !A.selected && A.tab === 'explore') setSheet('peek'); });
  }

  function start() { if (start.done || !window.A || !A.data) return; start.done = true; document.body.classList.add('v24'); try { showcase(); rail(); polish(); } catch (e) { console.error('v24', e); } }
  // run after the v14 shell has arranged its parts (it wraps UI.init)
  const wait = () => { if (document.body.classList.contains('v14')) start(); else if ((wait.n = (wait.n || 0) + 1) < 200) setTimeout(wait, 60); };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', wait); else wait();
  window.V24 = { openScene, openPlaza };
})();

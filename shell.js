/* أطلس كُن · shell v14: one clear structure. Three journeys in the panel (القطع / أرضي / المالك), a short tool rail with a grouped «المزيد» menu,
   a panel that slides away, everything collapsible the same way. It rearranges the existing markup once; all handlers stay where they were. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const LS = k => { try { return JSON.parse(localStorage.getItem('atlas.' + k)); } catch (e) { return null; } }, SS = (k, v) => { try { localStorage.setItem('atlas.' + k, JSON.stringify(v)); } catch (e) { } };
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
  const IC = { buy: '<path d="M3 9l9-6 9 6v11H3z"/><path d="M9 20v-6h6v6"/>', mine: '<path d="M4 20l5-14 4 8 3-4 4 10z"/>', owner: '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>' };
  const GR = [{ id: 'buy', t: 'القطع', s: 'ابحث واختر', tabs: ['explore', 'match'] }, { id: 'mine', t: 'أرضي', s: 'كروكي أو أرض خام', tabs: ['mine', 'raw'] }, { id: 'owner', t: 'المالك', s: 'المبيعات والتسعير', tabs: ['owner'] }];
  const SUB = { explore: 'تصفّح القطع', match: 'طابِقني', mine: 'كروكي أو صك', raw: 'تقسيم أرض خام', owner: 'المالك' }, last = {};
  const grpOf = t => GR.find(g => g.tabs.includes(t)) || GR[0];

  function nav() {
    const tabs = $('.tabs'), g = el('nav', 'gnav'); g.setAttribute('role', 'tablist'); g.setAttribute('aria-label', 'الأقسام');
    g.innerHTML = GR.map(x => `<button type="button" role="tab" data-grp="${x.id}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[x.id]}</svg><span><b>${x.t}</b><small>${x.s}</small></span></button>`).join('');
    tabs.parentNode.insertBefore(g, tabs); tabs.classList.add('sub'); $$('.tabs button').forEach(b => { b.textContent = SUB[b.dataset.tab] || b.textContent; });
    const sync = () => { const on = ($('.tabs button.on') || {}).dataset; const t = on ? on.tab : 'explore', G = grpOf(t); last[G.id] = t;
      $$('.gnav button').forEach(b => { const a = b.dataset.grp === G.id; b.classList.toggle('on', a); b.setAttribute('aria-selected', String(a)); });
      $$('.tabs button').forEach(b => { b.hidden = !G.tabs.includes(b.dataset.tab); }); tabs.classList.toggle('one', G.tabs.length < 2); };
    new MutationObserver(sync).observe(tabs, { subtree: true, attributes: true, attributeFilter: ['class'] }); sync();
    g.onclick = e => { const b = e.target.closest('[data-grp]'); if (!b) return; const G = GR.find(x => x.id === b.dataset.grp); if (A.selected) deselect(); setTab(last[G.id] || G.tabs[0]); if (IS_MOBILE() && A.sheet === 'peek') setSheet('half'); setPanel(true); };
  }

  function setPanel(open, save) { document.body.classList.toggle('panel-off', !open); const b = $('#panelTg'); if (b) { b.setAttribute('aria-expanded', String(open)); b.title = open ? 'إخفاء اللوحة' : 'إظهار اللوحة'; } if (save) SS('panelOff', !open); }
  function panel() {
    const b = el('button', 'panel-tg glass', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'); b.id = 'panelTg'; b.type = 'button'; b.setAttribute('aria-label', 'إظهار أو إخفاء اللوحة'); document.body.appendChild(b);
    b.onclick = () => setPanel(document.body.classList.contains('panel-off'), true); setPanel(!(LS('panelOff') && !IS_MOBILE() && !A.selected));
    // picking a plot, or any tool that needs the panel, brings it back
    new MutationObserver(() => { if (document.body.classList.contains('panel-off') && A.selected && A.selected !== panel.sel) setPanel(true); panel.sel = A.selected; }).observe($('#panelBody'), { childList: true });
  }

  function dock() {
    const d = $('#mapTools'), B = a => d.querySelector(`[data-act=${a}]`), mob = IS_MOBILE(), rail = el('div', 'dock-rail'), more = el('div', 'dock-more glass'); more.id = 'dockMore';
    const tg = B('more'); tg.querySelector('span').textContent = 'المزيد'; tg.title = 'كل أدوات الخريطة';
    const prim = ['scene', 'god', 'view3d', 'fit'];
    $$('#mapTools .dock-sep').forEach(s => s.remove());
    (mob ? [tg] : [...prim.map(B), el('i', 'dock-sep'), B('zin'), B('zout'), el('i', 'dock-sep'), tg]).forEach(x => x && rail.appendChild(x));
    [['المنظر', (mob ? prim : []).concat(['globe', 'spin', 'north'])], ['الطبقات', ['dims', 'sat', 'build', 'time', 'sun']], ['الأدوات', ['measure', 'film']]].forEach(([t, ids]) => { more.appendChild(el('div', 'dm-t', t)); const g = el('div', 'dm-g'); ids.forEach(a => { const x = B(a); x && g.appendChild(x); }); more.appendChild(g); });
    if (mob) { B('zin').remove(); B('zout').remove(); }
    d.append(rail, more); d.classList.add('v14'); UI.setDock(false);
    document.addEventListener('click', e => { if (A.dockOpen && !e.target.closest('#mapTools')) UI.setDock(false); });
    more.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !['sat', 'build', 'dims'].includes(b.dataset.act)) setTimeout(() => UI.setDock(false), 180); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && A.dockOpen) UI.setDock(false); });
  }

  function shell() {
    try { nav(); panel(); dock(); UI.setLegend(false); if (!LS('hud')) document.body.classList.add('no-hud'); document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.sw === 'hud') SS('hud', e.target.checked); }); document.body.classList.add('v14'); } catch (e) { console.error('shell', e); }
  }
  const i0 = UI.init; UI.init = function () { const r = i0.apply(this, arguments); shell(); return r; };
  window.Shell = { setPanel };
})();

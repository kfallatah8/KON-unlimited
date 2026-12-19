/* أطلس كُن · زر الرجوع (وسحبة الرجوع في الجوال) يقفل آخر شاشة مفتوحة بدل ما يطلع من أطلس.
   كل شاشة فوق الخريطة = خطوة في سجل المتصفح. لا يغيّر الروابط. */
(() => {
  if (!window.history || !history.pushState) return;
  const $ = s => document.querySelector(s), vis = e => !!e && !e.hidden && e.getClientRects().length > 0, tap = s => { const e = $(s); if (e) e.click(); };
  const L = [ // من الأسفل للأعلى
    [() => !!(window.A && A.selected), () => window.deselect && deselect()],
    [() => document.body.classList.contains('dw-open'), () => tap('#scrim')],
    [() => vis($('#modal')), () => window.closeModal && closeModal()],
    [() => vis($('#v3d')) && !$('#v3d').classList.contains('plz'), () => tap('#v3X')],
    [() => vis($('#v3InOut')), () => tap('#v3InOut')],
    [() => vis($('#plz')), () => tap('#plzX')],
    [() => vis($('#plz [data-out]')), () => tap('#plz [data-out]')],
    [() => vis($('#report')), () => window.Report && Report.close()]
  ];
  let pushed = 0, skip = 0, busy = false, want = '';
  const fix = () => { try { if (want && location.href !== want) history.replaceState(history.state, '', want); } catch (e) {} };
  const open = () => L.map((l, i) => { try { return l[0]() ? i : -1; } catch (e) { return -1; } }).filter(i => i >= 0);
  function sync() {
    if (busy || skip) return; const n = open().length;
    try {
      while (pushed < n) { history.pushState({ atlasLayer: ++pushed }, ''); }
      if (pushed > n) { const k = pushed - n; want = location.href; pushed = n; skip = 1; busy = true; history.go(-k); setTimeout(() => { fix(); skip = 0; busy = false; }, 400); }
    } catch (e) {}
  }
  addEventListener('popstate', () => {
    if (skip) return void fix(); const o = open();
    if (pushed > 0) pushed--;
    if (o.length > pushed) { busy = true; try { L[o[o.length - 1]][1](); } catch (e) {} setTimeout(() => { busy = false; pushed = Math.min(pushed, open().length); }, 450); }
  });
  setInterval(sync, 300);
  /* ستارة انتظار موحدة للشاشات الثقيلة (المشهد الواقعي، معرض التأجير) */
  let veil = null, vt = 0;
  window.Busy = {
    show(msg) { if (!veil) { veil = document.createElement('div'); veil.className = 'busy-veil'; veil.setAttribute('role', 'status'); veil.innerHTML = '<div class="busy-card"><i></i><b></b></div>'; document.body.appendChild(veil); } veil.querySelector('b').textContent = msg || 'لحظة'; veil.hidden = false; requestAnimationFrame(() => veil.classList.add('on')); clearTimeout(vt); vt = setTimeout(() => Busy.hide(), 20000); },
    hide() { clearTimeout(vt); if (!veil) return; veil.classList.remove('on'); setTimeout(() => { if (veil && !veil.classList.contains('on')) veil.hidden = true; }, 260); }
  };
})();

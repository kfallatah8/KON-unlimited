/* أطلس كُن · entry to the 3D leasing showroom (plaza.js is loaded only when opened). Links: #plaza and #plaza=<unit>. */
(() => {
  const VER = ((document.currentScript && document.currentScript.src || '').match(/v=(\d+)/) || [])[1] || '1'; let mod = null;
  const open = id => { const first = !mod; if (first && window.Busy) Busy.show('نفتح معرض التأجير'); return (mod || (mod = import('./plaza.js?v=' + VER))).then(m => m.open(id)).finally(() => { if (first && window.Busy) Busy.hide(); }); }; const open0 = id => open(id).catch(e => { mod = null; console.warn('plaza', e); window.toast && toast('تعذر فتح معرض التأجير. حدّث الصفحة وحاول مرة ثانية'); });
  window.Plaza = { open: open0 };
  const go = () => { const m = /^#plaza(?:=([\w.-]+))?/.exec(location.hash); if (m) open0(m[1]); };
  addEventListener('hashchange', go);
  if (!/[?&]embed\b/.test(location.search)) { const b = document.createElement('button'); b.id = 'plazaCta'; b.className = 'plaza-cta'; b.type = 'button'; b.innerHTML = '<em>جديد</em><span>معرض تأجير البلازا <b>3D</b></span>'; b.setAttribute('aria-label', 'معرض تأجير المجمعات التجارية بالأبعاد الثلاثة'); b.onclick = () => { try { history.replaceState(null, '', '#plaza'); } catch (e) {} open0(); }; document.body.appendChild(b); }
  setTimeout(go, 700);
})();

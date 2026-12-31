/* «شوفها واقعية»: opens /reality/ over the plot page, keeps the map state (2027-01-01) */
(function () {
  let ov = null;
  function close() { if (!ov) return; ov.classList.remove('on'); setTimeout(() => { if (ov) { ov.remove(); ov = null; } }, 260); document.documentElement.style.overflow = ''; }
  function open(p, a) {
    if (ov) return;
    ov = document.createElement('div'); ov.className = 'rl-ov';
    ov.innerHTML = `<iframe title="شوفها واقعية" src="/reality/?p=${encodeURIComponent(p || '')}&a=${encodeURIComponent(a || '')}" allow="autoplay; fullscreen"></iframe>`;
    document.body.appendChild(ov); document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => ov.classList.add('on'));
    try { window.track && track('reality_open', { id: p }); } catch (e) { }
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#realBtn'); if (!b) return; e.preventDefault(); e.stopPropagation(); open(b.dataset.p, b.dataset.a); }, true);
  window.addEventListener('message', e => {
    const d = e.data || {}; if (d.kon === 'reality-close') { close(); }
    if (d.kon === 'reality-lead') { close(); setTimeout(() => { const l = document.getElementById('leadBtn'); if (l) l.click(); }, 320); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov) { close(); } });
})();

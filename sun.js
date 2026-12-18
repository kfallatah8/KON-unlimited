/* أطلس كُن — حركة الشمس: اتجاه وارتفاع الشمس الحقيقي فوق المخطط في أي ساعة وأي فصل (يغيّر إضاءة المجسمات) */
window.Sun = (() => {
  const S = { on: false, h: 16, season: 'today', play: null };
  const rad = Math.PI / 180, SKY0 = { 'sky-color': '#0b2b31', 'horizon-color': '#0f3a3e', 'fog-color': '#06181b', 'sky-horizon-blend': .6, 'horizon-fog-blend': .7, 'fog-ground-blend': .55, 'atmosphere-blend': .6 };
  function dateFor() { const d = new Date(); if (S.season === 'summer') return new Date(Date.UTC(d.getUTCFullYear(), 5, 21)); if (S.season === 'winter') return new Date(Date.UTC(d.getUTCFullYear(), 11, 21)); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); }
  // NOAA solar position (accurate to a fraction of a degree, enough for facade and shade planning). hour = Saudi clock (UTC+3)
  function pos(day, hour, lat, lng) {
    const n = Math.floor((day - Date.UTC(day.getUTCFullYear(), 0, 0)) / 864e5), g = 2 * Math.PI / 365 * (n - 1 + (hour - 3 - 12) / 24);
    const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const tst = (hour - 3) * 60 + eq + 4 * lng, ha = (tst / 4 - 180) * rad, la = lat * rad;
    const cz = Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha), alt = 90 - Math.acos(Math.max(-1, Math.min(1, cz))) / rad;
    let az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(la) - Math.tan(dec) * Math.cos(la)) / rad + 180; az = (az + 360) % 360;
    return { az, alt };
  }
  const dirs = ['الشمال', 'الشمال الشرقي', 'الشرق', 'الجنوب الشرقي', 'الجنوب', 'الجنوب الغربي', 'الغرب', 'الشمال الغربي'];
  const face = ['الشمالية', 'الشرقية', 'الشرقية', 'الشرقية والجنوبية', 'الجنوبية', 'الغربية والجنوبية', 'الغربية', 'الغربية'];
  const hhmm = h => { const H = Math.floor(h), m = Math.round((h - H) * 60); const p = H < 12 ? 'ص' : 'م'; return `${((H + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${p}`; };
  function apply() {
    const c = A.map.getCenter(), p = pos(dateFor(), S.h, c.lat, c.lng), up = p.alt > 0, k = Math.round(p.az / 45) % 8;
    const low = Math.max(0, Math.min(1, p.alt / 25)), col = up ? `rgb(255,${Math.round(196 + 52 * low)},${Math.round(140 + 100 * low)})` : '#7f95c9';
    A.map.setLight({ anchor: 'map', position: [1.5, p.az, up ? Math.max(8, 90 - p.alt) : 20], intensity: up ? 0.3 + 0.45 * Math.sin(Math.max(4, p.alt) * rad) : 0.12, color: col });
    document.body.classList.toggle('sun-night', !up);
    try { const w = Math.max(0, Math.min(1, p.alt / 20)); A.map.setSky(up ? { 'sky-color': p.alt < 12 ? '#6f8fb8' : '#5d9fe0', 'horizon-color': p.alt < 12 ? '#f3c79a' : '#dfeaf2', 'fog-color': p.alt < 12 ? '#e8c9a6' : '#e6e2d6', 'sky-horizon-blend': 0.7, 'horizon-fog-blend': 0.6, 'fog-ground-blend': 0.25 + 0.2 * (1 - w), 'atmosphere-blend': 0.8 } : SKY0); } catch (e) { /* older style */ }
    const t = $('#sunTxt'); if (!t) return;
    $('#sunClock').textContent = hhmm(S.h);
    $('#sunDial').style.transform = `rotate(${p.az}deg)`;
    t.innerHTML = up ? `الشمس من <b>${dirs[k]}</b> بارتفاع ${N(Math.round(p.alt) + '°')}. الواجهات <b>${face[k]}</b> في الشمس${p.alt > 62 ? '، والظل شبه معدوم' : p.alt < 22 ? '، والظلال طويلة' : ''}.` : 'الشمس تحت الأفق.';
  }
  function bar() {
    const b = $('#sunbar');
    b.innerHTML = `<div class="sun-dial"><i id="sunDial"><b></b></i><span>ش</span></div>
      <div class="sun-main"><div class="sun-top"><b id="sunClock"></b><div class="chips">${[['today', 'اليوم'], ['summer', 'عز الصيف'], ['winter', 'عز الشتاء']].map(s => `<button class="chip ${S.season === s[0] ? 'on' : ''}" data-sn="${s[0]}">${s[1]}</button>`).join('')}</div></div>
      <input type="range" id="sunRange" min="5" max="19.5" step="0.25" value="${S.h}" aria-label="الساعة"><div class="sub" id="sunTxt"></div></div>
      <div class="sun-act"><button class="btn o s" id="sunPlay">${S.play ? 'إيقاف' : 'تشغيل اليوم'}</button><button class="btn o s" id="sunX">إغلاق</button></div>`;
    $('#sunRange').oninput = e => { S.h = +e.target.value; stopPlay(); apply(); };
    b.querySelectorAll('[data-sn]').forEach(x => x.onclick = () => { S.season = x.dataset.sn; bar(); });
    $('#sunPlay').onclick = () => { if (S.play) { stopPlay(); bar(); return; } if (S.h >= 19.4) S.h = 5; S.play = setInterval(() => { S.h += 0.1; if (S.h >= 19.5) { S.h = 19.5; stopPlay(); bar(); return; } $('#sunRange').value = S.h; apply(); }, 60); $('#sunPlay').textContent = 'إيقاف'; };
    $('#sunX').onclick = close; apply();
  }
  function stopPlay() { if (S.play) { clearInterval(S.play); S.play = null; const p = $('#sunPlay'); p && (p.textContent = 'تشغيل اليوم'); } }
  function open() {
    if (S.on) return close(); if (A.measuring && window.Eye) Eye.measureEnd(); stopSpin();
    S.on = true; const d = new Date(); S.h = Math.min(19.5, Math.max(5, Math.round(((d.getUTCHours() + 3) % 24 + d.getUTCMinutes() / 60) * 4) / 4)); if (S.h <= 5 || S.h >= 19.5) S.h = 16;
    if (!S.bound) { S.bound = true; A.map.on('moveend', () => S.on && apply()); }
    document.body.classList.add('mode-sun'); $('#sunbar').hidden = false; $('[data-act=sun]').classList.add('on'); bar(); track('sun');
  }
  function close() { stopPlay(); S.on = false; document.body.classList.remove('mode-sun', 'sun-night'); $('#sunbar').hidden = true; $('[data-act=sun]').classList.remove('on'); A.map.setLight({ anchor: 'map', position: [1.35, 215, 38], intensity: 0.5, color: '#fff4e2' }); try { A.map.setSky(SKY0); } catch (e) { /* older style */ } }
  return { open, close, pos, get on() { return S.on; } };
})();

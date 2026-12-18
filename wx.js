/* أطلس كُن · live weather for the plan location (Open-Meteo, called from the visitor's browser; only the plan coordinates are sent). Fails silently. */
(() => {
  const TTL = 15 * 60e3, K = 'atlas.wx2'; let D = null, open = false;
  const WMO = c => c === 0 ? 'صافٍ' : c === 1 ? 'صافٍ غالباً' : c === 2 ? 'غائم جزئياً' : c === 3 ? 'غائم' : c <= 48 ? 'ضباب' : c <= 57 ? 'رذاذ' : c <= 67 ? 'مطر' : c <= 77 ? 'ثلج' : c <= 82 ? 'زخات مطر' : 'عواصف رعدية';
  const ICO = c => c <= 1 ? '☀' : c === 2 ? '⛅' : c === 3 ? '☁' : c <= 48 ? '🌫' : c <= 82 ? '🌧' : '⛈';
  const DIR = d => ['شمالية', 'شمالية شرقية', 'شرقية', 'جنوبية شرقية', 'جنوبية', 'جنوبية غربية', 'غربية', 'شمالية غربية'][Math.round(((d % 360) + 360) % 360 / 45) % 8];
  const r = v => Math.round(v), hm = s => { const m = /T(\d\d):(\d\d)/.exec(s || ''); if (!m) return ''; const h = +m[1]; return `${((h + 11) % 12) + 1}:${m[2]} ${h < 12 ? 'ص' : 'م'}`; };
  const h12 = h => `${((h + 11) % 12) + 1} ${h % 24 < 12 ? 'ص' : 'م'}`;
  const get = (u, ms = 7000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); return fetch(u, { signal: c.signal }).then(x => { clearTimeout(t); if (!x.ok) throw 0; return x.json(); }); };
  const dustLvl = (v, pm) => v == null ? null : v < (pm ? 50 : 40) ? ['منخفض', 'ok'] : v < 150 ? ['متوسط', 'mid'] : ['مرتفع', 'bad'];

  // best two daylight hours left today (or tomorrow): closest to a comfortable 24°, calm, dry
  function best(f) {
    try {
      const H = f.hourly, now = f.current.time, out = [];
      for (let i = 0; i < H.time.length - 1; i++) {
        const t = H.time[i]; if (t < now.slice(0, 13)) continue; const d = +(t.slice(8, 10) !== now.slice(8, 10)), sr = f.daily.sunrise[d], ss = f.daily.sunset[d]; if (!sr || t < sr || H.time[i + 1] > ss) continue;
        const sc = Math.abs(H.apparent_temperature[i] - 24) + Math.max(0, H.wind_speed_10m[i] - 20) * .5 + (H.precipitation_probability ? H.precipitation_probability[i] * .2 : 0) + d * 3;
        out.push({ sc, h: +t.slice(11, 13), d, ap: H.apparent_temperature[i] });
      }
      out.sort((a, b) => a.sc - b.sc); return out[0] || null;
    } catch (e) { return null; }
  }
  function model(f, a) {
    const c = f.current, dl = f.daily || {}, ac = (a && a.current) || {};
    const dust = ac.dust != null ? dustLvl(ac.dust, 0) : dustLvl(ac.pm10, 1);
    return { t: c.temperature_2m, ap: c.apparent_temperature, hum: c.relative_humidity_2m, wind: c.wind_speed_10m, gust: c.wind_gusts_10m, wd: c.wind_direction_10m, cloud: c.cloud_cover, code: c.weather_code, day: c.is_day,
      sr: dl.sunrise && dl.sunrise[0], ss: dl.sunset && dl.sunset[0], uv: dl.uv_index_max && dl.uv_index_max[0], hi: dl.temperature_2m_max && dl.temperature_2m_max[0], lo: dl.temperature_2m_min && dl.temperature_2m_min[0],
      dust, aqi: ac.us_aqi, best: best(f), at: Date.now() };
  }
  async function load(lat, lon) {
    const key = lat.toFixed(2) + ',' + lon.toFixed(2);
    try { const s = JSON.parse(sessionStorage.getItem(K) || 'null'); if (s && s.key === key && Date.now() - s.d.at < TTL) return s.d; } catch (e) {}
    const q = `latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&timezone=auto`;
    const f = await get(`https://api.open-meteo.com/v1/forecast?${q}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,cloud_cover,weather_code,is_day&hourly=apparent_temperature,wind_speed_10m,precipitation_probability&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min,uv_index_max&forecast_days=2`);
    if (!f || !f.current || typeof f.current.temperature_2m !== 'number') throw 0;
    const aq = 'https://air-quality-api.open-meteo.com/v1/air-quality?' + q + '&current=';
    const a = await get(aq + 'pm10,pm2_5,dust,us_aqi', 5000).catch(() => get(aq + 'pm10,pm2_5,us_aqi', 5000)).catch(() => null);
    const d = model(f, a); try { sessionStorage.setItem(K, JSON.stringify({ key, d })); } catch (e) {} return d;
  }
  const advice = d => {
    if (d.dust && d.dust[1] === 'bad') return 'الغبار مرتفع الآن. الأفضل تأجيل المعاينة الميدانية، وشاهد الموقع من هنا.';
    if (d.code >= 51) return 'أمطار في الموقع. فرصة تشوف تصريف الشوارع على الطبيعة.';
    if (!d.best) return 'انتهى ضوء النهار. شاهد الموقع الآن بالمعاينة الواقعية.';
    const b = d.best; return `أنسب وقت للمعاينة الميدانية ${b.d ? 'غداً' : 'اليوم'}: ${h12(b.h)} إلى ${h12(b.h + 2)}، والإحساس بالحرارة ${r(b.ap)}°.`;
  };
  function card() {
    const d = D, row = (k, v, cls) => v == null || v === '' ? '' : `<div class="wx-r"><span>${k}</span><b${cls ? ` class="wx-${cls}"` : ''}>${v}</b></div>`;
    return `<div class="wx-h"><span class="wx-i">${ICO(d.code)}</span><div><b class="wx-t">${r(d.t)}°</b><span>${WMO(d.code)} · الإحساس ${r(d.ap)}°</span></div><button class="wx-x" type="button" aria-label="إغلاق">✕</button></div>
      <p class="wx-a">${advice(d)}</p>
      <div class="wx-g">${row('الرياح', `${r(d.wind)} كم/س ${DIR(d.wd || 0)}`)}${row('الغيوم', r(d.cloud) + '%')}${row('الرطوبة', r(d.hum) + '%')}${row('الغبار', d.dust && d.dust[0], d.dust && d.dust[1])}${row('الأشعة فوق البنفسجية', d.uv == null ? null : r(d.uv) + (d.uv >= 8 ? ' · عالية' : ''))}${row('العظمى والصغرى', d.hi == null ? null : `${r(d.hi)}° / ${r(d.lo)}°`)}${row('الشروق', hm(d.sr))}${row('الغروب', hm(d.ss))}</div>
      <button class="btn p s wx-go" type="button">شاهد المخطط بطقس اللحظة 3D</button>
      <p class="wx-n">طقس موقع المخطط الآن، يتحدث كل ربع ساعة. المصدر <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></p>`;
  }
  function ui() {
    let chip = document.getElementById('wxChip'); if (!chip) {
      chip = document.createElement('button'); chip.id = 'wxChip'; chip.type = 'button'; chip.className = 'wx-chip glass'; chip.setAttribute('aria-expanded', 'false'); document.body.appendChild(chip);
      const box = document.createElement('div'); box.id = 'wxCard'; box.className = 'wx-card glass'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'طقس الموقع الآن'); document.body.appendChild(box);
      const set = v => { open = v; box.hidden = !v; chip.setAttribute('aria-expanded', v); if (v) box.innerHTML = card(); };
      chip.onclick = e => { e.stopPropagation(); set(!open); if (open && window.track) try { track('wx_open'); } catch (e) {} };
      box.onclick = e => { e.stopPropagation(); if (e.target.closest('.wx-x')) set(false); if (e.target.closest('.wx-go')) { set(false); const b = document.getElementById('sceneCta') || document.querySelector('[data-act="scene"]'); b && b.click(); } };
      document.addEventListener('click', () => open && set(false)); document.addEventListener('keydown', e => e.key === 'Escape' && open && set(false));
    }
    chip.innerHTML = `<span class="wx-i">${ICO(D.code)}</span><b>${r(D.t)}°</b><span class="wx-s">${WMO(D.code)}</span>`; chip.title = 'طقس الموقع الآن';
  }
  window.Wx = {
    cloud: () => D ? (D.code >= 51 ? Math.max(D.cloud, 85) : D.cloud) : null,
    line: () => D ? `الآن ${r(D.t)}° · ${WMO(D.code)} · رياح ${r(D.wind)} كم/س` : '',
    data: () => D,
    start(lat, lon) { load(lat, lon).then(d => { D = d; ui(); dispatchEvent(new Event('atlas:wx')); }).catch(() => {}); }
  };
  let n = 0; const iv = setInterval(() => { const c = window.A && A.data && A.data.plan && A.data.plan.center; if (c) { clearInterval(iv); if (!A.embed) Wx.start(c[1], c[0]); } else if (++n > 60) clearInterval(iv); }, 400);
})();

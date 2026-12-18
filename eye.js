/* أطلس كُن · «عين الصقر» — globe dive, live camera HUD, land-through-time, cinematic video, voice.
   Ideas adapted from God's Eye View (MIT, github.com/bilawalsidhu/gods-eye-view); code written for Atlas. */
window.Eye = (() => {
  const $ = s => document.querySelector(s);
  const map = () => A.map;
  const DIRS = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
  const AR_MONTH = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const arDate = d => { const [y, m, day] = d.split('-').map(Number); return `${day} ${AR_MONTH[m - 1]} ${y}`; };
  const withTimeout = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ================= HUD: live camera telemetry ================= */
  function altitude() {
    const m = map(), c = m.getCenter(), z = m.getZoom();
    const mpp = 40075016.686 * Math.cos(c.lat * Math.PI / 180) / (512 * Math.pow(2, z));
    return mpp * (m.getCanvas().clientHeight / 2) / Math.tan(18.43 * Math.PI / 180);
  }
  function viewLink() {
    const m = map(), c = m.getCenter();
    return `${location.origin}${location.pathname}#v=${c.lng.toFixed(5)},${c.lat.toFixed(5)},${m.getZoom().toFixed(2)},${Math.round(m.getPitch())},${Math.round(m.getBearing())}`;
  }
  let hudRaf = 0;
  function hudUpdate() {
    hudRaf = 0; const el = $('#hud'); if (!el) return;
    const m = map(), c = m.getCenter(), b = (m.getBearing() + 360) % 360, alt = altitude();
    el.querySelector('.hud-ll').innerHTML = `<bdi>${Math.abs(c.lat).toFixed(5)}°${c.lat >= 0 ? 'ش' : 'ج'}</bdi> <bdi>${Math.abs(c.lng).toFixed(5)}°${c.lng >= 0 ? 'ق' : 'غ'}</bdi>`;
    el.querySelector('.hud-alt').innerHTML = `ارتفاع <bdi>${alt >= 1000 ? (alt / 1000).toFixed(alt >= 100000 ? 0 : 1) + ' كم' : Math.round(alt) + ' م'}</bdi>`;
    el.querySelector('.hud-hd').innerHTML = `اتجاه <bdi>${Math.round(b)}°</bdi> ${DIRS[Math.round(b / 45) % 8]} · ميل <bdi>${Math.round(m.getPitch())}°</bdi>`;
  }
  function initHud() {
    const m = map(); hudUpdate();
    m.on('move', () => { if (!hudRaf) hudRaf = requestAnimationFrame(hudUpdate); });
    $('#hudShare').onclick = () => copy(viewLink(), 'نسخنا رابط هذا المنظر بالضبط');
  }

  /* ================= Globe: dive from space ================= */
  let beforeSpace = null;
  function space() {
    const m = map();
    if (m.getZoom() > 5) {
      beforeSpace = { center: m.getCenter(), zoom: m.getZoom(), pitch: m.getPitch(), bearing: m.getBearing() };
      m.flyTo({ center: [m.getCenter().lng, Math.max(10, m.getCenter().lat - 2)], zoom: 2.3, pitch: 0, bearing: 0, duration: 3800, curve: 1.6, essential: true });
      toast('هذا موقعك على الكرة الأرضية. اضغط الزر مرة ثانية للعودة');
    } else {
      const v = beforeSpace || { center: A.data.plan.center, zoom: 16.2, pitch: 55, bearing: -22 };
      m.flyTo({ ...v, duration: 4200, curve: 1.6, essential: true }); beforeSpace = null;
    }
    track('globe');
  }
  function dive(v, ms) { map().flyTo({ center: v.center, zoom: v.zoom, pitch: v.pitch || 0, bearing: v.bearing || 0, padding: v.padding, duration: ms || 5600, curve: 1.55, essential: true }); }

  /* ================= Land through time (Esri Wayback + Sentinel-2) ================= */
  const WB_CFG = 'https://s3-us-west-2.amazonaws.com/config.maptiles.arcgis.com/waybackconfig.json';
  const T = { cfg: null, items: [], idx: -1, pt: null, front: 'a', playing: false, timer: 0, label: '', s2: null, busy: false, cache: {} };
  async function releases() {
    if (T.cfg) return T.cfg;
    const j = await withTimeout(fetch(WB_CFG).then(r => r.json()), 12000);
    T.cfg = Object.entries(j).map(([k, v]) => ({ r: +k, date: ((v.itemTitle || '').match(/\d{4}-\d{2}-\d{2}/) || [])[0], url: v.itemURL, meta: v.metadataLayerUrl }))
      .filter(x => x.date && x.url).sort((a, b) => b.date.localeCompare(a.date));
    return T.cfg;
  }
  function tileXY(lng, lat, z) {
    const n = 2 ** z, r = lat * Math.PI / 180;
    return { x: Math.floor((lng + 180) / 360 * n), y: Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n) };
  }
  async function versionsAt(lng, lat, onFound) {
    const key = `${lng.toFixed(4)},${lat.toFixed(4)}`; if (T.cache[key]) return T.cache[key];
    const rs = await releases(); const z = 17, { x, y } = tileXY(lng, lat, z); const out = []; let i = 0, guard = 0;
    while (i < rs.length && out.length < 40 && guard++ < 50) {
      const r = rs[i]; let j;
      try { j = await withTimeout(fetch(`https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tilemap/${r.r}/${z}/${y}/${x}`).then(x => x.json()), 8000); } catch (e) { break; }
      if (!j || !j.data || j.data[0] !== 1) break;
      const actual = j.select && j.select[0] ? j.select[0] : r.r;
      const rel = rs.find(q => q.r === actual) || r;
      if (!out.find(o => o.r === rel.r)) { out.push(rel); onFound && onFound(out.slice().reverse()); }
      const k = rs.findIndex(q => q.date < rel.date); if (k < 0) break; i = k;
    }
    out.reverse(); T.cache[key] = out; return out; // oldest → newest
  }
  async function s2Fresh(lng, lat) {
    const d = new Date(); const body = { collections: ['sentinel-2-l2a'], intersects: { type: 'Point', coordinates: [lng, lat] }, datetime: new Date(d - 75 * 864e5).toISOString() + '/' + d.toISOString(), limit: 25, sortby: [{ field: 'properties.datetime', direction: 'desc' }] };
    const j = await withTimeout(fetch('https://earth-search.aws.element84.com/v1/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()), 12000);
    const fs = j.features || []; const f = fs.find(f => f.properties['eo:cloud_cover'] < 12) || fs[0];
    return f ? { date: f.properties.datetime.slice(0, 10), cloud: Math.round(f.properties['eo:cloud_cover']), passes: fs.length, thumb: f.assets.thumbnail && f.assets.thumbnail.href } : null;
  }
  async function captureDate(rel, lng, lat) {
    try {
      const q = await withTimeout(fetch(`${rel.meta}/6/query?geometry=${lng},${lat}&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=SRC_DATE2,SRC_RES&returnGeometry=false&f=json`).then(r => r.json()), 6000);
      const a = q.features && q.features[0] && q.features[0].attributes; if (!a || !a.SRC_DATE2) return null;
      return { date: new Date(a.SRC_DATE2).toISOString().slice(0, 10), res: a.SRC_RES };
    } catch (e) { return null; }
  }
  function ensureWb() {
    const m = map(); if (m.getSource('wb-a')) return;
    const layers = m.getStyle().layers; const i = layers.findIndex(l => l.id === 'sat-hi'); const before = layers[i + 1] && layers[i + 1].id;
    ['a', 'b'].forEach(k => {
      m.addSource('wb-' + k, { type: 'raster', tiles: ['https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/10/{z}/{y}/{x}'], tileSize: 256, maxzoom: 19, attribution: 'أرشيف الصور: Esri World Imagery Wayback' });
      m.addLayer({ id: 'wb-' + k, type: 'raster', source: 'wb-' + k, paint: { 'raster-opacity': 0, 'raster-opacity-transition': { duration: 700, delay: 0 }, 'raster-fade-duration': 0, 'raster-saturation': -0.08 } }, before);
    });
  }
  function showVersion(idx) {
    const m = map(), it = T.items[idx]; if (!it) return; T.idx = idx; ensureWb();
    const back = T.front === 'a' ? 'b' : 'a';
    m.getSource('wb-' + back).setTiles([it.url.replace('{level}', '{z}').replace('{row}', '{y}').replace('{col}', '{x}')]);
    const swap = () => { m.setPaintProperty('wb-' + back, 'raster-opacity', 1); m.setPaintProperty('wb-' + T.front, 'raster-opacity', 0); T.front = back; };
    let done = false; const go = () => { if (done) return; done = true; swap(); };
    m.once('idle', go); setTimeout(go, 1800);
    renderTime();
    if (!it.cap && !it.capTried) { it.capTried = true; captureDate(it, T.pt[0], T.pt[1]).then(c => { if (c) { it.cap = c; if (T.idx === idx) renderTime(); } }); }
  }
  function renderTime() {
    const el = $('#timebar'); if (!el) return; const it = T.items[T.idx];
    const first = T.items[0], last = T.items[T.items.length - 1];
    el.innerHTML = `<div class="tb-h"><div><b>الأرض عبر الزمن</b><small>${esc(T.label)}</small></div>
      <div class="tb-ctl">${T.items.length > 1 ? `<button class="chip" id="tbPlay">${T.playing ? '❚❚ إيقاف' : '▶ شغّل التطور'}</button>` : ''}<button class="x" id="tbX" aria-label="إغلاق">✕</button></div></div>
      ${T.busy ? '<div class="tb-load"><i></i>نبحث في أرشيف الأقمار الصناعية لهذا الموقع…</div>' : T.items.length ? `
      <div class="tb-track" role="tablist">${T.items.map((v, i) => `<button class="${i === T.idx ? 'on' : ''}" data-tb="${i}"><b>${v.date.slice(0, 4)}</b><span>${AR_MONTH[+v.date.slice(5, 7) - 1]}</span></button>`).join('')}</div>
      <div class="tb-info">${it ? `صورة ${it.cap ? `ملتقطة <b>${arDate(it.cap.date)}</b>${it.cap.res ? ` · دقة <bdi>${(+it.cap.res).toFixed(1)}</bdi>م` : ''}` : `منشورة <b>${arDate(it.date)}</b>`}` : ''}
        ${T.items.length > 1 ? ` · <span class="dim">${T.items.length} صورة مختلفة للموقع من ${first.date.slice(0, 4)} إلى ${last.date.slice(0, 4)}${T.loading ? '، ونكمل البحث في الأقدم…' : ''}</span>` : ''}</div>` : '<div class="tb-info">ما لقينا صوراً أرشيفية عالية الدقة لهذا الموقع.</div>'}
      <div class="tb-s2">${T.s2 === undefined ? '' : T.s2 ? `🛰️ آخر مرور صافٍ لقمر Sentinel-2 فوق الموقع: <b>${arDate(T.s2.date)}</b> (غيوم <bdi>${T.s2.cloud}%</bdi>) ${T.s2.thumb ? `<a href="${esc(T.s2.thumb)}" target="_blank" rel="noopener">معاينة المشهد</a>` : ''}` : '<span class="dim">جاري فحص آخر مرور للأقمار الصناعية…</span>'}</div>`;
    const on = el.querySelector('.tb-track .on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  async function time(lng, lat, label) {
    const m = map(); stopSpin();
    if (lng == null) { const c = m.getCenter(); lng = c.lng; lat = c.lat; label = label || 'منتصف الشاشة'; }
    T.pt = [lng, lat]; T.label = label || ''; T.items = []; T.idx = -1; T.busy = true; T.s2 = null; stop();
    document.body.classList.add('mode-time'); $('#timebar').hidden = false; renderTime();
    timeMarker(lng, lat);
    if (m.getZoom() < 16.4) m.easeTo({ center: [lng, lat], zoom: 17, pitch: Math.min(m.getPitch(), 35), duration: 1200, padding: padding() });
    track('time_open');
    s2Fresh(lng, lat).then(s => { T.s2 = s; renderTime(); }).catch(() => { T.s2 = undefined; renderTime(); });
    const token = T.token = Math.random();
    const found = list => { if (T.token !== token) return; const cur = T.items[T.idx]; T.items = list; T.busy = false; T.loading = true;
      if (!cur) showVersion(list.length - 1); else { T.idx = list.indexOf(cur); renderTime(); } };
    try { const all = await versionsAt(lng, lat, found); if (T.token !== token) return; const cur = T.items[T.idx]; T.items = all; T.idx = Math.max(0, all.indexOf(cur)); } catch (e) { if (T.token !== token) return; }
    T.busy = false; T.loading = false;
    if (T.items.length && T.idx < 0) showVersion(T.items.length - 1); else renderTime();
  }
  let tMarker = null;
  function timeMarker(lng, lat) { if (tMarker) tMarker.remove(); const d = document.createElement('div'); d.className = 'tb-pin'; tMarker = new maplibregl.Marker({ element: d }).setLngLat([lng, lat]).addTo(map()); }
  function stop() { T.playing = false; clearTimeout(T.timer); }
  function play() {
    if (T.playing) { stop(); renderTime(); return; }
    T.playing = true; let i = T.idx >= T.items.length - 1 ? 0 : T.idx;
    const step = () => { if (!T.playing) return; showVersion(i); i++; if (i >= T.items.length) { T.playing = false; setTimeout(renderTime, 50); return; } T.timer = setTimeout(step, 1900); };
    step(); track('time_play');
  }
  function closeTime() {
    stop(); T.token = 0; const m = map(); $('#timebar').hidden = true; document.body.classList.remove('mode-time');
    if (m.getLayer('wb-a')) { m.setPaintProperty('wb-a', 'raster-opacity', 0); m.setPaintProperty('wb-b', 'raster-opacity', 0); }
    if (tMarker) { tMarker.remove(); tMarker = null; }
  }

  /* ================= Cinematic video (WhatsApp / Snap / reels) ================= */
  const F = { on: false };
  function pickMime() {
    const c = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    return c.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
  }
  function filmAsk(o) {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream || !pickMime()) { toast('متصفحك لا يدعم تصوير الفيديو. جرّب كروم أو سفاري بآخر تحديث'); return; }
    openModal(`<div class="dhead"><div class="h">فيديو سينمائي جاهز للنشر</div><button class="btn o s" data-close>إغلاق</button></div>
      <p class="note" style="margin:6px 0 14px">نصوّر نزولاً من السماء إلى ${esc(o.title)} ثم دورة حولها، مع البيانات وشعارك. يستغرق حوالي <bdi>15</bdi> ثانية ويُحفظ على جهازك.</p>
      <div class="film-pick"><button class="btn p" data-film="v"><i class="fr v"></i>ستوري / ريلز<small>عمودي 9:16 · واتساب وسناب</small></button>
      <button class="btn o" data-film="h"><i class="fr h"></i>عرضي<small>16:9 · يوتيوب والعروض</small></button></div>`);
    $('#modalCard').querySelectorAll('[data-film]').forEach(b => b.onclick = () => { closeModal(); film(o, b.dataset.film === 'v'); });
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const idle = (ms) => new Promise(r => { let d = false; const f = () => { if (!d) { d = true; r(); } }; map().once('idle', f); setTimeout(f, ms || 4000); });
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  async function film(o, vertical) {
    if (F.on) return; F.on = true; stopSpin(); track('film', { v: vertical ? 1 : 0 });
    const m = map(), src = m.getCanvas(); const W = vertical ? 720 : 1280, H = vertical ? 1280 : 720;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    const ov = document.createElement('div'); ov.className = 'film-ov'; ov.innerHTML = `<div class="film-frame ${vertical ? 'v' : 'h'}"></div><div class="film-rec"><i></i><span>نجهّز المشهد…</span></div>`; document.body.appendChild(ov);
    const lbl = ov.querySelector('.film-rec span');
    const keep = { center: m.getCenter(), zoom: m.getZoom(), pitch: m.getPitch(), bearing: m.getBearing() };
    const ctr = o.center, zEnd = o.zoom || 17.4, b0 = (m.getBearing() || -20) - 25;
    const nopad = { top: 0, bottom: 0, left: 0, right: 0 };
    const hideUi = document.body.classList.add('filming');
    try {
      await document.fonts.ready;
      // preload tiles at the end view and start view so the take is clean
      m.jumpTo({ center: ctr, zoom: zEnd, pitch: 60, bearing: b0 + 120, padding: nopad }); await idle(5000);
      m.jumpTo({ center: ctr, zoom: zEnd - 3.4, pitch: 0, bearing: b0, padding: nopad }); await idle(5000);
      const fontF = getComputedStyle(document.body).fontFamily;
      const logo = new Image(); logo.src = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M8 42l24-13 24 13-24 13z" fill="#12A596"/><path d="M8 31l24-13 24 13-24 13z" fill="#5FE3D2" opacity=".85"/><path d="M8 20l24-13 24 13-24 13z" fill="#D6C08F"/></svg>');
      const stream = cv.captureStream(30); const mime = pickMime();
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: vertical ? 5e6 : 7e6 }); const chunks = [];
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      const done = new Promise(r => rec.onstop = r);
      const D = 15000; let t0 = 0, raf = 0;
      const draw = now => {
        const t = Math.min(1, (now - t0) / D);
        const sw = src.width, sh = src.height, s = Math.max(W / sw, H / sh), dw = sw * s, dh = sh * s;
        g.drawImage(src, (W - dw) / 2, (H - dh) / 2, dw, dh);
        overlay(g, W, H, t, o, fontF, logo, vertical);
        raf = requestAnimationFrame(draw);
      };
      rec.start(250); t0 = performance.now(); raf = requestAnimationFrame(draw);
      lbl.textContent = 'جاري التصوير'; ov.classList.add('rec');
      m.easeTo({ zoom: zEnd, pitch: 62, bearing: b0 + 40, duration: 6200, easing: ease, padding: nopad }); await wait(6300);
      m.easeTo({ bearing: b0 + 160, duration: 7400, easing: t => t, padding: nopad }); await wait(7600);
      await wait(Math.max(0, D - (performance.now() - t0)) + 600);
      cancelAnimationFrame(raf); rec.stop(); await done;
      const ext = /mp4/.test(mime) ? 'mp4' : 'webm'; const blob = new Blob(chunks, { type: mime.split(';')[0] });
      const name = `atlas-${(o.file || 'view')}.${ext}`; const url = URL.createObjectURL(blob);
      const file = new File([blob], name, { type: blob.type }); const canShare = navigator.canShare && navigator.canShare({ files: [file] });
      openModal(`<div class="dhead"><div class="h">الفيديو جاهز</div><button class="btn o s" data-close>إغلاق</button></div>
        <video class="film-prev ${vertical ? 'v' : 'h'}" src="${url}" controls autoplay muted playsinline loop></video>
        <div class="row" style="margin-top:12px"><a class="btn p" href="${url}" download="${name}">تنزيل الفيديو</a>${canShare ? '<button class="btn g" id="filmShare">مشاركة (واتساب، سناب…)</button>' : ''}</div>
        <p class="note">${ext === 'webm' ? 'الملف بصيغة WebM. واتساب على الآيفون يفضّل MP4، فصوّره من سفاري أو كروم الحديث إذا احتجت.' : 'صيغة MP4 تعمل مباشرة في واتساب وسناب وإنستقرام.'}</p>`);
      const sh = $('#filmShare'); if (sh) sh.onclick = () => navigator.share({ files: [file], title: o.title, text: o.link || '' }).catch(() => { });
      track('film_done', { ext });
    } catch (e) { console.error(e); toast('تعذّر التصوير على هذا المتصفح'); }
    finally {
      ov.remove(); document.body.classList.remove('filming'); F.on = false;
      m.jumpTo({ ...keep, padding: padding() });
    }
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function overlay(g, W, H, t, o, F, logo, v) {
    const u = v ? W / 720 : H / 720; g.save(); g.direction = 'rtl';
    // vignette
    const grd = g.createLinearGradient(0, H * .55, 0, H); grd.addColorStop(0, 'rgba(3,12,14,0)'); grd.addColorStop(1, 'rgba(3,12,14,.82)'); g.fillStyle = grd; g.fillRect(0, H * .55, W, H * .45);
    const gt = g.createLinearGradient(0, 0, 0, 150 * u); gt.addColorStop(0, 'rgba(3,12,14,.7)'); gt.addColorStop(1, 'rgba(3,12,14,0)'); g.fillStyle = gt; g.fillRect(0, 0, W, 150 * u);
    // brand top
    const pad = 40 * u; if (logo.complete) g.drawImage(logo, W - pad - 44 * u, pad - 4 * u, 44 * u, 44 * u);
    g.textAlign = 'right'; g.fillStyle = '#fff'; g.font = `700 ${26 * u}px ${F}`; g.fillText('أطلس كُن', W - pad - 56 * u, pad + 24 * u);
    g.fillStyle = 'rgba(214,192,143,.95)'; g.font = `500 ${17 * u}px ${F}`; g.fillText(o.sub || '', W - pad - 56 * u, pad + 50 * u);
    // HUD readout top-left during the dive
    const hudA = t < .5 ? 1 : Math.max(0, 1 - (t - .5) * 6);
    if (hudA > 0) { g.globalAlpha = hudA; g.textAlign = 'left'; g.direction = 'ltr'; g.fillStyle = 'rgba(95,227,210,.9)'; g.font = `600 ${15 * u}px ui-monospace,Menlo,monospace`;
      const c = map().getCenter(), a = altitude(); g.fillText(`${c.lat.toFixed(5)}N  ${c.lng.toFixed(5)}E`, pad, pad + 20 * u); g.fillText(`ALT ${a >= 1000 ? (a / 1000).toFixed(1) + ' KM' : Math.round(a) + ' M'}`, pad, pad + 42 * u); g.globalAlpha = 1; g.direction = 'rtl'; }
    // lower-third card
    const k = Math.min(1, Math.max(0, (t - .38) / .12)); if (k > 0) {
      g.globalAlpha = k; const cw = W - pad * 2, ch = (o.stats && o.stats.length ? 210 : 140) * u, cx = pad, cy = H - pad - ch + (1 - k) * 30 * u;
      g.fillStyle = 'rgba(6,22,26,.78)'; rr(g, cx, cy, cw, ch, 22 * u); g.fill(); g.strokeStyle = 'rgba(95,227,210,.35)'; g.lineWidth = 1.5 * u; g.stroke();
      g.textAlign = 'right'; g.fillStyle = '#fff'; g.font = `700 ${40 * u}px ${F}`; g.fillText(o.title, cx + cw - 28 * u, cy + 58 * u);
      if (o.kicker) { g.fillStyle = '#F2A65A'; g.font = `600 ${18 * u}px ${F}`; g.fillText(o.kicker, cx + cw - 28 * u, cy + 92 * u); }
      if (o.stats && o.stats.length) {
        let x = cx + cw - 28 * u; const y = cy + (o.kicker ? 116 : 96) * u; g.font = `600 ${v ? 19 : 21}px ${F}`.replace(/(\d+)px/, (_, n) => (n * u) + 'px');
        o.stats.forEach(s => { const w = g.measureText(s).width + 28 * u; if (x - w < cx + 20 * u) return; g.fillStyle = 'rgba(95,227,210,.14)'; rr(g, x - w, y, w, 44 * u, 12 * u); g.fill(); g.fillStyle = '#E8FFFB'; g.fillText(s, x - 14 * u, y + 29 * u); x -= w + 10 * u; });
      }
      g.fillStyle = 'rgba(255,255,255,.62)'; g.font = `500 ${15 * u}px ${F}`; g.textAlign = 'left'; g.direction = 'ltr';
      g.fillText((o.link || location.host).replace(/^https?:\/\//, '').slice(0, 64), cx + 28 * u, cy + ch - 24 * u); g.globalAlpha = 1;
    }
    g.restore();
  }

  /* ================= Voice: ask the map in Arabic ================= */
  function initVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; const b = $('#micBtn'); if (!SR || !b) return; b.hidden = false;
    let r = null;
    b.onclick = () => {
      if (r) { r.stop(); return; }
      r = new SR(); r.lang = 'ar-SA'; r.interimResults = true; r.maxAlternatives = 1; let final = '';
      b.classList.add('on'); $('#q').placeholder = 'تكلّم… مثال: أرض زاوية شمالية تحت مليون';
      r.onresult = e => { let s = ''; for (const res of e.results) { s += res[0].transcript; if (res.isFinal) final = s; } $('#q').value = s; };
      r.onerror = e => { if (e.error === 'not-allowed') toast('اسمح للمتصفح باستخدام الميكروفون'); };
      r.onend = () => { b.classList.remove('on'); r = null; $('#q').placeholder = 'اسأل أطلس: أرض زاوية شمالية تحت 1.2 مليون قرب حديقة'; const v = (final || $('#q').value).trim(); if (v) command(v); };
      r.start(); track('voice');
    };
  }
  // shared by voice and the search box: places, coordinates and map commands before the plot filters
  function command(v) {
    const s = v.replace(/[أإآ]/g, 'ا');
    if (/فضاء|الكره الارضيه|الكرة الارضية|الكره|الكرة/.test(s)) { space(); return true; }
    if (/عبر الزمن|قديم|تاريخ الموقع|تطور/.test(s)) { time(null, null, 'منتصف الشاشة'); return true; }
    if (/قياس|قس |مسافه|مسافة/.test(s)) { measure(); return true; }
    if (/شمس|ظل|ظلال/.test(s) && window.Sun) { Sun.open(); return true; }
    if (/dxf|ارفع مخطط|مخططي|اوتوكاد|أوتوكاد/i.test(s) && window.PlanIn) { PlanIn.open(); return true; }
    if (/كروكي/.test(s)) { if (A.selected) deselect(); setTab('mine'); return true; }
    if (/فيديو|صور فيديو|تصوير/.test(s)) { filmView(); return true; }
    const g = s.match(/^geo:\s*(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)/i); const ll = g ? [+g[2], +g[1]] : (window.Sketch && Sketch.parseLoc(v));
    if (ll && isFinite(ll[0]) && isFinite(ll[1])) { goto(ll); return true; }
    smartSearch(v); return true;
  }
  let gMarker = null;
  function goto(ll) {
    stopSpin(); if (A.selected) deselect();
    if (gMarker) gMarker.remove(); const d = document.createElement('div'); d.className = 'tb-pin'; gMarker = new maplibregl.Marker({ element: d }).setLngLat(ll).addTo(map());
    map().flyTo({ center: ll, zoom: 17.2, pitch: 45, bearing: 0, padding: padding(), duration: 3600, curve: 1.5, essential: true });
    toast('هذا الموقع. تبغى تحدد أرضك هنا؟ اضغط «ارفع كروكي أرضك»'); track('goto');
  }
  function filmView() {
    const c = map().getCenter(); const sel = A.selected && A.byId[A.selected];
    if (sel) return filmPlot(sel);
    filmAsk({ center: [c.lng, c.lat], zoom: Math.max(15.8, Math.min(17.6, map().getZoom())), title: A.data.plan.name, sub: 'مخطط · منظر من السماء', kicker: 'شاهد المخطط ثلاثي الأبعاد', stats: [], link: location.origin, file: 'view' });
  }
  function filmPlot(p) {
    filmAsk({ center: [p.lon, p.lat], zoom: 17.7, title: `قطعة ${p.id}`, sub: A.data.plan.name, kicker: p.status === 'available' ? 'متاحة الآن' : (p.status === 'reserved' ? 'محجوزة' : 'مباعة'),
      stats: [`${fmt(p.area)} م²`, p.facing, `${money(p.total)} ر.س`, `شارع ${p.streetMax}م`, p.corner ? 'زاوية' : ''].filter(Boolean), link: linkFor(p.id), file: 'plot-' + p.id });
  }

  /* ================= Measure: distance + area ================= */
  const M = { pts: [], marks: [] };
  const hav = (a, b) => { const R = 6371008.8, r = Math.PI / 180, dLat = (b[1] - a[1]) * r, dLng = (b[0] - a[0]) * r; const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dLng / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  function areaOf(pts) { const lat0 = pts[0][1] * Math.PI / 180, kx = Math.cos(lat0) * 111320, ky = 110540; let s = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a[0] * kx * b[1] * ky - b[0] * kx * a[1] * ky; } return Math.abs(s) / 2; }
  const fmtM = d => d >= 1000 ? (d / 1000).toFixed(2) + ' كم' : d.toFixed(d < 100 ? 1 : 0) + ' م';
  function measureDraw() {
    const m = map(); const f = [];
    if (M.pts.length >= 2) f.push({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: M.closed ? [...M.pts, M.pts[0]] : M.pts } });
    if (M.closed) f.push({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[...M.pts, M.pts[0]]] } });
    M.pts.forEach(p => f.push({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: p } }));
    if (!m.getSource('ms')) {
      m.addSource('ms', { type: 'geojson', data: { type: 'FeatureCollection', features: f } });
      m.addLayer({ id: 'ms-fill', type: 'fill', source: 'ms', filter: ['==', '$type', 'Polygon'], paint: { 'fill-color': '#F2A65A', 'fill-opacity': .18 } });
      m.addLayer({ id: 'ms-line', type: 'line', source: 'ms', filter: ['==', '$type', 'LineString'], paint: { 'line-color': '#F2A65A', 'line-width': 2.5, 'line-dasharray': [2, 1.2] } });
      m.addLayer({ id: 'ms-pt', type: 'circle', source: 'ms', filter: ['==', '$type', 'Point'], paint: { 'circle-radius': 5.5, 'circle-color': '#F2A65A', 'circle-stroke-color': '#06161A', 'circle-stroke-width': 2 } });
    } else m.getSource('ms').setData({ type: 'FeatureCollection', features: f });
    M.marks.forEach(x => x.remove()); M.marks = [];
    const segs = M.closed ? M.pts.length : M.pts.length - 1;
    for (let i = 0; i < segs; i++) { const a = M.pts[i], b = M.pts[(i + 1) % M.pts.length]; const d = document.createElement('div'); d.className = 'sk-len'; d.innerHTML = `<bdi>${fmtM(hav(a, b))}</bdi>`; M.marks.push(new maplibregl.Marker({ element: d }).setLngLat([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]).addTo(m)); }
    let total = 0; for (let i = 0; i < M.pts.length - 1; i++) total += hav(M.pts[i], M.pts[i + 1]);
    const el = $('#msbar'); if (!el) return; const ar = M.closed ? areaOf(M.pts) : 0;
    el.innerHTML = `<div class="ms-v">${!M.pts.length ? '<span>المس الخريطة لوضع أول نقطة</span>' : M.closed ? `<span>المساحة</span><b><bdi>${Math.round(ar).toLocaleString('en-US')}</bdi> م²</b><span>المحيط <bdi>${fmtM(total + hav(M.pts[M.pts.length - 1], M.pts[0]))}</bdi></span>` : `<span>المسافة</span><b><bdi>${fmtM(total)}</bdi></b><span>${M.pts.length < 3 ? 'أضف نقاطاً أكثر' : 'اضغط «أغلق الشكل» لحساب المساحة'}</span>`}</div>
      <div class="ms-a">${M.pts.length >= 3 && !M.closed ? '<button class="chip on" id="msClose">أغلق الشكل</button>' : ''}${M.pts.length ? '<button class="chip" id="msUndo">تراجع</button>' : ''}<button class="chip" id="msX">إنهاء</button></div>`;
    const c = $('#msClose'); if (c) c.onclick = () => { M.closed = true; measureDraw(); };
    const u = $('#msUndo'); if (u) u.onclick = () => { if (M.closed) M.closed = false; else M.pts.pop(); measureDraw(); };
    $('#msX').onclick = measureEnd;
  }
  function measure() {
    if (A.measuring) return measureEnd(); stopSpin(); if (A.selected) deselect();
    A.measuring = true; M.pts = []; M.closed = false; document.body.classList.add('mode-measure'); $('#msbar').hidden = false; map().getCanvas().style.cursor = 'crosshair';
    const b = $('[data-act=measure]'); b && b.classList.add('on'); if (IS_MOBILE()) setSheet('peek'); measureDraw(); track('measure');
  }
  function measureClick(e) { if (M.closed) return; M.pts.push([e.lngLat.lng, e.lngLat.lat]); measureDraw(); }
  function measureEnd() {
    A.measuring = false; M.pts = []; M.closed = false; M.marks.forEach(x => x.remove()); M.marks = []; document.body.classList.remove('mode-measure'); $('#msbar').hidden = true; map().getCanvas().style.cursor = '';
    if (map().getSource('ms')) map().getSource('ms').setData({ type: 'FeatureCollection', features: [] }); const b = $('[data-act=measure]'); b && b.classList.remove('on');
  }

  function init() { initHud(); initVoice(); }
  return { init, measure, measureClick, measureEnd, space, dive, time, closeTime, play, showVersion, film: filmAsk, filmView, filmPlot, command, goto, viewLink, get T() { return T; } };
})();

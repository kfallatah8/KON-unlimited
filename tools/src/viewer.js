// «عيان» public viewer: image tracking, face try-on, place in room
import { icon, ACTION_ICON } from './icons.js';

const $ = (s, r = document) => r.querySelector(s);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => /^https?:\/\//i.test(u || '') || /^\/(_local|demo)\//.test(u || '') ? u : '';
const ua = navigator.userAgent;
const IOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const ANDROID = /Android/i.test(ua);
const MOBILE = IOS || ANDROID;
const qs = new URLSearchParams(location.search);
const slug = (location.pathname.split('/')[2] || qs.get('e') || '').toLowerCase();
const PREVIEW = qs.get('preview') === '1';
const DEBUG = qs.has('debug');
let dbgBox = null;
function dbg(m) {
  if (!DEBUG) return;
  if (!dbgBox) { dbgBox = document.createElement('pre'); dbgBox.style.cssText = 'position:fixed;left:6px;right:6px;bottom:6px;max-height:38vh;overflow:auto;z-index:999;background:rgba(0,0,0,.78);color:#9f9;font:11px/1.4 ui-monospace,monospace;padding:8px;border-radius:8px;direction:ltr;text-align:left;white-space:pre-wrap;pointer-events:none'; document.body.append(dbgBox); }
  dbgBox.textContent += ((performance.now() / 1000).toFixed(1) + 's ' + m + '\n'); dbgBox.scrollTop = 1e9;
}
window.__ayanDbg = dbg;
addEventListener('error', e => T?.fail?.('js', e.error || e.message));
addEventListener('unhandledrejection', e => T?.fail?.('promise', e.reason));

/* ---------- analytics ---------- */
const T = {
  sid: Array.from(crypto.getRandomValues(new Uint8Array(8)), b => (b % 36).toString(36)).join('') + Date.now().toString(36).slice(-4),
  t0: Date.now(), steps: {}, acts: [], found: 0, foundAt: 0, active: 0, err: '',
  src: qs.get('s') || (document.referrer ? 'ref' : 'link'),
  mark(k) { if (this.steps[k] == null) this.steps[k] = Date.now() - this.t0; dbg('step ' + k); },
  fail(where, e) { const m = where + ': ' + (e?.name || '') + ' ' + (e?.message || String(e ?? 'unknown')); this.err = (this.err ? this.err + ' | ' : '') + m.slice(0, 160); dbg('ERR ' + m); this.send(); },
  act(k) { this.acts.push(k); this.send(); },
  send(final) {
    if (PREVIEW || !slug) return;
    const dur = Math.round(this.active + (this.foundAt ? Date.now() - this.foundAt : 0));
    const body = JSON.stringify({ slug, sid: this.sid, t0: this.t0, src: this.src, steps: this.steps, acts: this.acts, found: this.found, err: this.err, ua: ua.slice(0, 160), dur: final ? Math.round((Date.now() - this.t0)) : dur,
      os: IOS ? 'ios' : ANDROID ? 'android' : /Mac/.test(ua) ? 'mac' : /Win/.test(ua) ? 'windows' : 'other', br: /CriOS|Chrome/.test(ua) ? 'chrome' : /Safari/.test(ua) ? 'safari' : 'other', lang: navigator.language?.slice(0, 5) });
    try { fetch('/api/ev', { method: 'POST', body, keepalive: true, headers: { 'content-type': 'text/plain' } }); } catch {}
  }
};
let sentFinal = false;
addEventListener('pagehide', () => { if (!sentFinal) { sentFinal = true; T.send(true); } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') T.send(true); });

/* ---------- boot ---------- */
let X; // experience
const stage = $('#stage');
function boot(off) { $('#boot').classList.toggle('out', off); }

async function load() {
  if (!slug) return fail('الرابط غير مكتمل', 'تأكد من الرابط أو امسح الرمز مرة أخرى');
  try {
    const r = await fetch(PREVIEW && qs.get('draft') ? `/api/exp?slug=${slug}` : `/api/pub/${slug}`, { headers: PREVIEW ? { 'x-ayan-key': localStorage.getItem('ayan.key') || '' } : {} });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'تعذر التحميل');
    X = await r.json();
  } catch (e) { return fail('التجربة غير متاحة', e.message); }
  if (!X.brand) X.brand = { name: '', color: '#74baad' };
  document.documentElement.style.setProperty('--accent', X.brand.color || '#74baad');
  document.title = X.title + (X.brand.name ? ' · ' + X.brand.name : '');
  T.mark('open'); T.send();
  if (X.type === 'place') return place();
  return intro();
}

function fail(title, msg) {
  boot(true);
  document.body.append(h(`<div class="panel"><div class="box"><h2>${esc(title)}</h2><p>${esc(msg)}</p><button class="ghost" onclick="location.reload()">إعادة المحاولة</button></div></div>`));
}

/* ---------- shared UI ---------- */
function brandRow() {
  const b = X.brand;
  return `<div class="brandRow">${b.logo ? `<img src="${esc(safeUrl(b.logo))}" alt="">` : '<span class="brandDot"></span>'}<span>${esc(b.name || '')}</span></div>`;
}
function credit() { return X.brand.whiteLabel ? '' : `<a class="credit" href="/" target="_blank" rel="noopener">صنعت على منصة كُن</a>`; }

function actionHref(a) {
  const v = (a.value || '').trim(); const digits = v.replace(/[^\d]/g, '');
  switch (a.kind) {
    case 'whatsapp': return `https://wa.me/${digits.replace(/^0+/, '966')}${a.msg ? '' : ''}`;
    case 'call': return `tel:${v.replace(/[^\d+]/g, '')}`;
    case 'email': return `mailto:${v}`;
    case 'map': return /^https?:/.test(v) ? v : `https://maps.google.com/?q=${encodeURIComponent(v)}`;
    case 'link': case 'book': return /^https?:/.test(v) ? v : (v ? 'https://' + v : '#');
    default: return '#';
  }
}
function vcard(a) {
  // value: name|phone|email|org|title|url
  const [n, p, e, o, t, u] = (a.value || '').split('|').map(s => (s || '').trim());
  const card = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${n}`, `N:${n};;;;`, o && `ORG:${o}`, t && `TITLE:${t}`, p && `TEL;TYPE=CELL:${p}`, e && `EMAIL:${e}`, u && `URL:${u}`, 'END:VCARD'].filter(Boolean).join('\r\n');
  const blob = new Blob([card], { type: 'text/vcard' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.href = url; link.download = (n || 'contact') + '.vcf'; document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function renderDock(el) {
  if (!X.actions?.length) return;
  el.innerHTML = X.actions.map((a, i) => {
    const cls = 'act' + (a.primary || (i === 0 && X.actions.length < 3) ? ' primary' : '');
    const inner = `${icon(ACTION_ICON[a.kind] || 'link', 20)}<span>${esc(a.label || defaultLabel(a.kind))}</span>`;
    if (['vcard', 'lead'].includes(a.kind)) return `<button class="${cls}" data-i="${i}">${inner}</button>`;
    return `<a class="${cls}" data-i="${i}" href="${esc(actionHref(a))}" target="_blank" rel="noopener">${inner}</a>`;
  }).join('');
  el.addEventListener('click', ev => {
    const t = ev.target.closest('[data-i]'); if (!t) return;
    const a = X.actions[+t.dataset.i]; T.act(a.kind);
    if (a.kind === 'vcard') { ev.preventDefault(); vcard(a); }
    if (a.kind === 'lead') { ev.preventDefault(); leadForm(a); }
  });
}
function defaultLabel(k) { return { whatsapp: 'واتساب', call: 'اتصال', link: 'الموقع', map: 'الموقع على الخريطة', email: 'البريد', vcard: 'احفظ الرقم', lead: 'اترك رقمك', book: 'احجز موعد' }[k] || 'فتح'; }

function leadForm(a) {
  const p = h(`<div class="panel"><form class="box"><h2>${esc(a.label || 'اترك رقمك')}</h2><p>${esc(X.settings?.lead || 'نتواصل معك في أقرب وقت')}</p>
    <label class="field">الاسم<input name="name" autocomplete="name" required maxlength="80"></label>
    <label class="field">رقم الجوال<input name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" required placeholder="05xxxxxxxx"></label>
    <button class="cta" type="submit">إرسال</button><button class="ghost" type="button" data-x>إلغاء</button></form></div>`);
  p.querySelector('[data-x]').onclick = () => p.remove();
  p.addEventListener('click', e => { if (e.target === p) p.remove(); });
  p.querySelector('form').onsubmit = async e => {
    e.preventDefault(); const f = new FormData(e.target); const btn = e.target.querySelector('.cta'); btn.disabled = true; btn.textContent = 'جاري الإرسال';
    try {
      const r = await fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ slug, name: f.get('name'), phone: f.get('phone') }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      T.act('lead_ok');
      p.querySelector('.box').innerHTML = `<h2>وصلنا طلبك</h2><p>شكرا لك نتواصل معك قريبا</p><button class="ghost" type="button">إغلاق</button>`;
      p.querySelector('button').onclick = () => p.remove();
    } catch (err) { btn.disabled = false; btn.textContent = 'إرسال'; alertBox(err.message || 'تعذر الإرسال'); }
  };
  document.body.append(p);
}
function alertBox(msg) { const n = h(`<div class="chip" style="position:fixed;top:calc(env(safe-area-inset-top) + 64px);left:50%;transform:translateX(-50%);z-index:60">${esc(msg)}</div>`); document.body.append(n); setTimeout(() => n.remove(), 2600); }

/* ---------- intro (camera experiences) ---------- */
function intro() {
  const t = X.target; const ar = t ? (t.w / t.h) : 1;
  document.documentElement.style.setProperty('--ar', ar);
  const art = X.type === 'image' && t?.img
    ? `<div class="targetCard"><img src="${esc(safeUrl(t.img))}" alt=""></div>`
    : X.type === 'face' && X.layers?.find(l => l.kind === 'image' && l.src)
    ? `<div class="faceArt"><img src="${esc(safeUrl(X.layers.find(l => l.kind === 'image' && l.src).src))}" alt=""></div>`
    : `<div class="mark">${X.brand.logo ? `<img src="${esc(safeUrl(X.brand.logo))}" alt="">` : icon('face', 40)}</div>`;
  const verb = X.type === 'face' ? 'جربها على وجهك' : 'ابدأ التجربة';
  const lede = X.intro || (X.type === 'face' ? 'شغل الكاميرا الأمامية وشاهد القطعة عليك مباشرة' : 'وجه الكاميرا نحو الصورة وشاهدها تتحرك أمامك');
  const el = h(`<div id="intro" class="layer"><div class="introArt">${art}</div><div class="sheet">${brandRow()}<h1>${esc(X.title)}</h1><p class="lede">${esc(lede)}</p>
    <button class="cta" id="go">${icon(X.type === 'face' ? 'face' : 'camera', 22)}<span>${verb}</span></button>
    <p class="fine">${icon('eye', 14)}<span>الكاميرا تعمل داخل جهازك ولا نحفظ أي صورة</span></p>${credit()}</div></div>`);
  document.body.append(el);
  if (!MOBILE && X.type === 'image') {
    // desktop: offer phone handoff but still allow webcam
    const q = h(`<div class="qrBox"><img alt=""><p><b>أفضل تجربة على الجوال</b>امسح الرمز بكاميرا جوالك ثم وجهه نحو الصورة</p></div>`);
    import('./qr.js').then(m => { q.querySelector('img').src = m.qrDataUrl(location.href.split('?')[0] + '?s=desk', { fg: '#03191c', bg: '#f2ecdd' }); });
    el.querySelector('.sheet').insertBefore(q, el.querySelector('#go'));
  }
  boot(true);
  // warm the engine while the user reads
  const engine = X.type === 'face' ? import('./run-face.js') : import('./run-image.js');
  let mod = null;
  const prep = engine.then(m => { mod = m; return m.prepare(X); }).catch(e => { console.error(e); T.fail('prepare', e); return null; });
  $('#go').onclick = async () => {
    // iPhone (and Low Power Mode): the camera <video> must be created and play() called inside the tap
    const cam = document.createElement('video');
    cam.setAttribute('autoplay', ''); cam.setAttribute('muted', ''); cam.setAttribute('playsinline', ''); cam.muted = true; cam.playsInline = true;
    try { cam.play().catch(() => {}); } catch {}
    window.__ayanCam = cam;
    mod?.unlock(); // must run inside the tap so video sound is allowed on iPhone
    T.mark('start'); T.send();
    const btn = $('#go'); btn.disabled = true; btn.querySelector('span').textContent = 'نجهز الكاميرا';
    try {
      const m = await engine; const ready = await prep;
      await m.run(X, { stage, ready, T, ui: buildHud(), onIntroDone: () => { el.classList.add('out'); setTimeout(() => el.remove(), 500); } });
    } catch (e) {
      console.error(e); T.fail('run', e);
      btn.disabled = false; btn.querySelector('span').textContent = verb;
      cameraHelp(e);
    }
  };
}

function cameraHelp(e) {
  const denied = /NotAllowed|Permission|denied/i.test(String(e?.name || e?.message || e));
  T.mark(denied ? 'cam_denied' : 'cam_error'); T.send();
  const how = IOS ? 'افتح الإعدادات ثم سفاري ثم الكاميرا واختر سماح ثم ارجع وحدث الصفحة' : 'اضغط على رمز القفل بجانب الرابط واسمح بالكاميرا ثم حدث الصفحة';
  const p = h(`<div class="panel"><div class="box"><h2>${denied ? 'نحتاج إذن الكاميرا' : 'تعذر تشغيل الكاميرا'}</h2><p>${denied ? how : 'افتح الرابط في سفاري أو كروم مباشرة وليس داخل تطبيق آخر ثم حاول مرة أخرى'}</p><button class="cta" onclick="location.reload()">حاول مرة أخرى</button></div></div>`);
  document.body.append(p);
}

/* ---------- HUD ---------- */
function buildHud() {
  const hud = h(`<div id="hud" class="layer">
    <div class="top"><div class="chip">${X.brand.logo ? `<img src="${esc(safeUrl(X.brand.logo))}" alt="">` : '<span class="brandDot"></span>'}<span>${esc(X.brand.name || X.title)}</span></div>
      <div class="tools">${X.layers?.some(l => l.kind === 'video') ? `<button class="iconBtn" id="snd" aria-label="الصوت">${icon('soundOff', 20)}</button>` : ''}${X.settings?.capture !== false ? `<button class="iconBtn" id="cap" aria-label="صورة">${icon('camera', 20)}</button>` : ''}</div></div>
    <div class="mid"><div class="reticle scan">${X.type === 'image' && X.target?.img ? `<img src="${esc(safeUrl(X.target.img))}" alt="">` : ''}<i></i><i></i><i></i><i></i><span class="hint">${esc(X.hint || (X.type === 'face' ? 'انظر إلى الكاميرا' : 'وجه الكاميرا نحو الصورة'))}</span></div></div>
    <div class="bottom"><div class="dock" id="acts"></div>${credit()}</div></div>`);
  if (X.type === 'face') hud.querySelector('.reticle').style.setProperty('--ar', 0.78);
  document.body.append(hud);
  renderDock(hud.querySelector('#acts'));
  const ui = {
    hud,
    found(on) {
      hud.querySelector('.reticle').classList.toggle('gone', on);
      if (on) hud.querySelector('#acts').classList.add('on');
    },
    onSound: null, onCapture: null,
    setSound(on) { const b = hud.querySelector('#snd'); if (b) b.innerHTML = icon(on ? 'soundOn' : 'soundOff', 20); }
  };
  hud.querySelector('#snd')?.addEventListener('click', () => ui.onSound?.());
  hud.querySelector('#cap')?.addEventListener('click', () => ui.onCapture?.());
  return ui;
}

/* ---------- place in room (model-viewer, native AR) ---------- */
async function place() {
  const P = X.place; let current = P.model;
  await import('/vendor/model-viewer.min.js');
  const mv = document.createElement('model-viewer');
  const attrs = { src: P.model, alt: X.title, ar: '', 'ar-modes': 'webxr scene-viewer quick-look', 'ar-scale': P.scale === 'auto' ? 'auto' : 'fixed', 'ar-placement': P.wall ? 'wall' : 'floor',
    'camera-controls': '', 'touch-action': 'pan-y', 'auto-rotate': '', 'auto-rotate-delay': '800', 'rotation-per-second': '18deg', 'shadow-intensity': '1.1', 'shadow-softness': '0.9', exposure: '1.05', 'environment-image': 'neutral', 'interaction-prompt': 'none', loading: 'eager', 'camera-orbit': '30deg 72deg auto', 'min-camera-orbit': 'auto 15deg auto', 'max-camera-orbit': 'auto 95deg auto' };
  if (P.usdz) attrs['ios-src'] = P.usdz;
  if (P.poster) attrs.poster = P.poster;
  for (const [k, v] of Object.entries(attrs)) mv.setAttribute(k, v);
  mv.innerHTML = `<div slot="progress-bar"></div><button slot="ar-button" style="display:none"></button>`;
  stage.replaceWith(mv);
  const variants = (P.variants || []).length ? [{ name: X.layers?.[0]?.name || 'الأساسي', model: P.model }, ...P.variants] : [];
  const ui = h(`<div class="layer" style="z-index:10">
    <div class="top"><div class="chip">${X.brand.logo ? `<img src="${esc(safeUrl(X.brand.logo))}" alt="">` : '<span class="brandDot"></span>'}<span>${esc(X.brand.name || '')}</span></div></div>
    <div class="mid" style="align-content:start;padding-top:18px"><div style="text-align:center;padding:0 24px"><h1 style="font-size:24px">${esc(X.title)}</h1>${X.intro ? `<p class="lede" style="margin:8px auto 0">${esc(X.intro)}</p>` : ''}</div></div>
    <div class="bottom">
      ${variants.length ? `<div class="variants">${variants.map((v, i) => `<button data-v="${i}" class="${i === 0 ? 'on' : ''}">${esc(v.name)}</button>`).join('')}</div>` : ''}
      <button class="arBtn" id="ar">${icon('ar', 22)}<span>شاهدها في مكانك</span></button>
      ${P.note ? `<p class="note">${esc(P.note)}</p>` : `<p class="note">${P.scale === 'auto' ? 'حرك الجوال ببطء حتى يظهر المجسم' : 'بالحجم الحقيقي في مساحتك'}</p>`}
      <div class="dock on" id="acts"></div>${credit()}</div></div>`);
  document.body.append(ui);
  renderDock(ui.querySelector('#acts'));
  ui.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
    ui.querySelectorAll('[data-v]').forEach(x => x.classList.remove('on')); b.classList.add('on');
    current = variants[+b.dataset.v].model; mv.src = current; mv.removeAttribute('ios-src'); T.act('variant');
  });
  const arBtn = ui.querySelector('#ar');
  mv.addEventListener('load', () => { boot(true); T.mark('model'); });
  setTimeout(() => boot(true), 6000);
  mv.addEventListener('error', () => { boot(true); alertBox('تعذر تحميل المجسم'); });
  mv.addEventListener('ar-status', e => { if (e.detail.status === 'session-started') { T.mark('ar'); T.found++; T.send(); } if (e.detail.status === 'failed') alertBox('جهازك لا يدعم الواقع المعزز من المتصفح'); });
  arBtn.onclick = async () => {
    T.act('ar');
    if (!MOBILE) {
      const { qrDataUrl } = await import('./qr.js');
      const p = h(`<div class="panel"><div class="box" style="align-items:center;text-align:center"><h2>افتحها من جوالك</h2><p>امسح الرمز بكاميرا الجوال ثم اضغط شاهدها في مكانك</p><img style="width:200px;height:200px;background:#fff;border-radius:16px;padding:10px" src="${qrDataUrl(location.href.split('?')[0] + '?s=desk')}" alt=""><button class="ghost" style="width:100%">إغلاق</button></div></div>`);
      p.querySelector('button').onclick = () => p.remove(); p.onclick = e => { if (e.target === p) p.remove(); };
      document.body.append(p); return;
    }
    const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const usdz = mv.getAttribute('ios-src');
    if (IOS && usdz) { const a = document.createElement('a'); a.rel = 'ar'; a.href = new URL(usdz, location.href).href + '#allowsContentScaling=' + (P.scale === 'auto' ? 1 : 0); a.appendChild(document.createElement('img')); document.body.append(a); a.click(); setTimeout(() => a.remove(), 1500); T.mark('ar'); T.found++; T.send(); return; }
    if (mv.canActivateAR) mv.activateAR();
    else alertBox('جهازك لا يدعم الواقع المعزز من المتصفح');
  };
}

load();

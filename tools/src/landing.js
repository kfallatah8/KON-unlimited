import { SECTORS, SEASONS, KIND } from './solution-data.js';
import { sceneSVG } from './solution-scenes.js';
import { qrDataUrl } from './qr.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const touch = matchMedia('(pointer:coarse)').matches || /iPhone|iPad|Android/i.test(navigator.userAgent);
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// header state
const hd = $('#hd');
addEventListener('scroll', () => hd.classList.toggle('sc', scrollY > 8), { passive: true });

// play a scene inside a phone screen and restart its timeline
function play(screen, id) {
  screen.innerHTML = sceneSVG(id);
  screen.classList.remove('play'); void screen.offsetWidth; screen.classList.add('play');
  const vc = $('.vcard', screen), im = $('.wimg', screen);
  if (vc && im) requestAnimationFrame(() => { const r = im.getBoundingClientRect(), sr = screen.getBoundingClientRect(); Object.assign(vc.style, { left: r.left - sr.left + 'px', top: r.top - sr.top + 'px', width: r.width + 'px', height: r.height + 'px' }); });
  const v = $('video', screen);
  if (v) { v.preload = 'auto'; setTimeout(() => v.play().catch(() => {}), reduce ? 0 : 1500); }
}

// ---------- sectors ----------
const list = $('#secList'), screen = $('#secScreen'), body = $('#secBody');
list.innerHTML = SECTORS.map((s, i) => `<button role="tab" data-i="${i}" aria-selected="false"><span>${esc(s.name)}</span></button>`).join('');
let cur = -1, hold = 0, secVis = false;
function setSector(i, user) {
  if (i === cur) return; cur = i; const s = SECTORS[i];
  $$('button', list).forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); });
  const b = $(`button[data-i="${i}"]`, list);
  if (user || secVis) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
  play(screen, s.id);
  $('#secChip').textContent = s.chip;
  body.classList.remove('in'); void body.offsetWidth;
  body.innerHTML = `
    <div class="kinds">${s.kind.map(k => `<span>${KIND[k]}</span>`).join('')}</div>
    <h3>${esc(s.name)}</h3>
    <dl>
      <div><dt>اليوم</dt><dd>${esc(s.now)}</dd></div>
      <div class="kon"><dt>مع كُن</dt><dd>${esc(s.kon)}</dd></div>
      <div><dt>النتيجة</dt><dd>${esc(s.win)}</dd></div>
    </dl>
    <div class="ideas"><span>أفكار جاهزة</span><ul>${s.ideas.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    ${s.demo ? `<a class="btn" data-demo="${s.demo}" data-title="${esc(s.name)}" href="/x/${s.demo}?s=page">جربها حية الآن</a>` : `<a class="ghost" href="#start">نبني تجربتك لهذا القطاع</a>`}`;
  body.classList.add('in');
  bindDemos(body);
  if (user) hold = Date.now() + 25000;
}
list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setSector(+b.dataset.i, true); });
list.addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  e.preventDefault(); const d = (e.key === 'ArrowLeft' || e.key === 'ArrowDown') ? 1 : -1;
  setSector((cur + d + SECTORS.length) % SECTORS.length, true); $(`button[data-i="${cur}"]`, list).focus();
});
// swipe on the phone
let sx = null;
screen.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
screen.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40) setSector((cur + (dx > 0 ? 1 : -1) + SECTORS.length) % SECTORS.length, true); });
setSector(0);
new IntersectionObserver(([e]) => { secVis = e.isIntersecting; }, { threshold: .35 }).observe($('#sectors'));
if (!reduce) setInterval(() => { if (secVis && Date.now() > hold && document.visibilityState === 'visible') setSector((cur + 1) % SECTORS.length); }, 7600);

// ---------- seasons ----------
$('#seasons').innerHTML = SEASONS.map(s => `<li class="rv"><b>${esc(s.name)}</b><span>${esc(s.line)}</span>${s.demo ? `<a data-demo="${s.demo}" href="/x/${s.demo}?s=page">جربه</a>` : ''}</li>`).join('');

// ---------- 3D in the page (model-viewer, lazy) ----------
const M = { 'majlis-chair': ['/demo/models/ArmChair_01.glb', '/demo/chair.webp', 'كرسي المجلس'], 'carrot-cake': ['/demo/models/carrot_cake.glb', '/demo/cake.webp', 'كيكة الجزر'], 'ramadan-lantern': ['/demo/models/brass_diya_lantern.glb', '/demo/lantern.webp', 'فانوس رمضان'] };
let mvLoaded = false;
function loadMV() { if (mvLoaded) return; mvLoaded = true; import('/vendor/model-viewer.min.js'); }
$$('[data-mv]').forEach(host => { const [, poster] = M[host.dataset.mv]; host.innerHTML = `<img src="${poster}" alt="" style="position:absolute;inset:12%;width:76%;height:76%;object-fit:contain">`; });
$$('[data-mv]').forEach(host => new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return; o.disconnect(); loadMV();
  const k = host.dataset.mv, [src, poster, alt] = M[k];
  host.innerHTML = `<model-viewer src="${src}" poster="${poster}" alt="${alt}" camera-controls touch-action="pan-y" auto-rotate auto-rotate-delay="400" rotation-per-second="16deg" shadow-intensity="1" shadow-softness=".9" exposure="1.05" environment-image="neutral" interaction-prompt="none" camera-orbit="30deg 72deg auto" disable-zoom loading="eager"></model-viewer>`;
}, { rootMargin: '300px' }).observe(host));
$$('#mvPick button').forEach(b => b.onclick = () => {
  $$('#mvPick button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
  const k = b.dataset.k, host = $('#mvMain'), [src, poster, alt] = M[k];
  const mv = $('model-viewer', host);
  if (mv) { mv.setAttribute('poster', poster); mv.src = src; mv.alt = alt; } else host.dataset.mv = k;
  const go = $('#wgo'); go.dataset.demo = k; go.href = `/x/${k}?s=page`; go.dataset.title = alt; go.textContent = 'ضعه في مكانك الآن';
});

// ---------- face tile: glasses settle on the face ----------
// (pure CSS)

// ---------- image tile: the film starts when visible ----------
$$('video[data-auto]:not(.flat video)').forEach(v => new IntersectionObserver(([e]) => {
  if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
}, { threshold: .3 }).observe(v));

// ---------- reveal ----------
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
$$('.rv').forEach(el => io.observe(el));

// ---------- desktop: hand the demo to the phone with a QR ----------
const md = $('#md');
const close = () => md.classList.remove('on');
$('#mx').onclick = close; md.onclick = e => { if (e.target === md) close(); };
addEventListener('keydown', e => e.key === 'Escape' && close());
const VERB = { 'kon-card': 'امسح الرمز بكاميرا جوالك ثم وجه الجوال نحو البطاقة الظاهرة هنا', 'gold-frames': 'امسح الرمز بكاميرا جوالك وتفتح الكاميرا الأمامية', place: 'امسح الرمز بكاميرا جوالك ثم اضغط شاهدها في مكانك' };
function bindDemos(root) {
  $$('[data-demo]', root).forEach(a => {
    if (a._b) return; a._b = 1;
    a.addEventListener('click', e => {
      if (touch) return;
      e.preventDefault();
      const k = a.dataset.demo, url = new URL(a.getAttribute('href'), location.href).href;
      $('#mq').src = qrDataUrl(url, { size: 600, ecl: 'M', fg: '#03191c', bg: '#f2ecdd' });
      $('#mp').textContent = VERB[k] || VERB.place; $('#mt').textContent = a.dataset.title || 'افتحها من جوالك';
      $('#mi').style.display = k === 'kon-card' ? 'block' : 'none';
      $('#mo').href = url; md.classList.add('on'); $('#mx').focus();
    });
  });
}
bindDemos(document);

// ---------- FAQ: one open at a time ----------
$$('#faq details').forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('#faq details').forEach(o => o !== d && (o.open = false)); }));

// ---------- opening: the camera finds the printed card then the film rises from it ----------
const st = $('#stage'), hv = $('video', st), plane = $('#plane'), stx = $('#stx');
function heroRun() {
  st.classList.remove('found', 'live'); stx.textContent = 'ابحث عن البطاقة';
  setTimeout(() => { st.classList.add('found'); stx.textContent = 'تم التعرف على البطاقة'; }, reduce ? 0 : 1400);
  setTimeout(() => { hv.preload = 'auto'; hv.play().catch(() => {}); st.classList.add('live'); stx.textContent = 'بطاقة كُن'; }, reduce ? 0 : 2400);
}
heroRun();
if (!touch && !reduce) st.addEventListener('pointermove', e => {
  const r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  plane.style.transform = `rotateX(${52 - y * 8}deg) rotateZ(${-9 + x * 10}deg)`;
});
new IntersectionObserver(([e]) => { if (!st.classList.contains('live')) return; if (e.isIntersecting) hv.play().catch(() => {}); else hv.pause(); }).observe(st);

// ---------- three ways in one stage ----------
const ws = $('#wstage'), wgo = $('#wgo');
const WAY = { image: ['kon-card', 'افتح البطاقة الحية', 'بطاقة تتكلم عن صاحبها'], place: [null, 'ضعه في مكانك الآن', 'قطعة في مكانك'], face: ['gold-frames', 'جرب النظارة على وجهك', 'جرب النظارة على وجهك'] };
$$('.wlist [role=tab]').forEach(t => t.addEventListener('click', () => {
  $$('.wlist [role=tab]').forEach(x => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t); });
  const w = t.dataset.w; ws.dataset.k = w; $('#whint').textContent = t.dataset.hint;
  let [k, label, title] = WAY[w];
  if (w === 'place') { k = $('#mvPick .on').dataset.k; loadMV(); }
  wgo.dataset.demo = k; wgo.href = `/x/${k}?s=page`; wgo.textContent = label; wgo.dataset.title = title;
}));
$('.wlist').addEventListener('keydown', e => {
  if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return; e.preventDefault();
  const tabs = $$('.wlist [role=tab]'), i = tabs.indexOf(document.activeElement); if (i < 0) return;
  const n = tabs[(i + (e.key === 'ArrowDown' ? 1 : -1) + tabs.length) % tabs.length]; n.click(); n.focus();
});
const fv = $('.flat video');
new IntersectionObserver(([e]) => {
  if (e.isIntersecting) { fv.preload = 'auto'; fv.play().then(() => setTimeout(() => fv.classList.add('on'), 900)).catch(() => {}); } else fv.pause();
}, { threshold: .3 }).observe(ws);

// ---------- close: a live code for the card demo + plan carried into the WhatsApp message ----------
const endq = $('#endq');
if (endq) endq.src = qrDataUrl(location.origin + '/x/kon-card?s=end', { size: 520, ecl: 'M', fg: '#03191c', bg: '#f2ecdd' });
const waBtn = $('#start .btn'), waBase = 'أريد تجربة واقع معزز على منتجي';
$$('[data-plan]').forEach(a => a.addEventListener('click', () => {
  waBtn.href = 'https://wa.me/966562399592?text=' + encodeURIComponent(`${waBase} · ${a.dataset.plan}`);
  waBtn.textContent = `تحدث معنا عن ${a.dataset.plan}`;
}));

// ---------- phone: a quiet call to action once the opening has passed, hidden again at the close ----------
const dock = $('#dock'), heroEl = $('.hero'), endEl = $('#start');
let pastHero = false, atEnd = false;
const syncDock = () => dock.classList.toggle('on', pastHero && !atEnd);
new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; syncDock(); }).observe(heroEl);
new IntersectionObserver(([e]) => { atEnd = e.isIntersecting; syncDock(); }, { threshold: .15 }).observe(endEl);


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

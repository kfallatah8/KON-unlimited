import { qrDataUrl } from './qr.js';
const $ = s => document.querySelector(s);
const touch = matchMedia('(pointer:coarse)').matches || /iPhone|iPad|Android/i.test(navigator.userAgent);
const hd = $('#hd'); addEventListener('scroll', () => hd.classList.toggle('sc', scrollY > 8), { passive: true });

// hero: the card is "found" then the film plays over it, like through the camera
const st = $('#stage'), vid = st?.querySelector('video'), c3 = $('#c3');
if (st) {
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  setTimeout(() => { vid.preload = 'auto'; vid.play().then(() => st.classList.add('live')).catch(() => st.classList.add('live')); }, reduce ? 0 : 1600);
  if (!touch && !reduce) st.addEventListener('pointermove', e => {
    const r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c3.style.transform = `rotateX(${38 - y * 10}deg) rotateZ(${-8 + x * 8}deg)`;
  });
}

// reveal
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

// place demo picture follows the chosen item
const pimg = $('#pimg'); const PIC = { 'majlis-chair': '/demo/chair.webp', 'carrot-cake': '/demo/cake.webp', 'ramadan-lantern': '/demo/lantern.webp' };
document.querySelectorAll('[data-kind=place]').forEach(a => a.addEventListener('pointerenter', () => { if (PIC[a.dataset.demo]) pimg.src = PIC[a.dataset.demo]; }));

// desktop: hand off to the phone with a QR
const md = $('#md');
const close = () => md.classList.remove('on');
$('#mx').onclick = close; md.onclick = e => { if (e.target === md) close(); }; addEventListener('keydown', e => e.key === 'Escape' && close());
const VERB = { image: 'امسح الرمز بكاميرا جوالك ثم وجه الجوال نحو هذه البطاقة على الشاشة', place: 'امسح الرمز بكاميرا جوالك ثم اضغط شاهدها في مكانك', face: 'امسح الرمز بكاميرا جوالك وستفتح الكاميرا الأمامية' };
document.querySelectorAll('[data-demo]').forEach(a => a.addEventListener('click', e => {
  if (touch) return;
  e.preventDefault();
  const url = new URL(a.getAttribute('href'), location.href).href;
  $('#mq').src = qrDataUrl(url, { size: 600, ecl: 'M' });
  $('#mt').textContent = a.dataset.title; $('#mp').textContent = VERB[a.dataset.kind];
  const mi = $('#mi'); mi.style.display = a.dataset.kind === 'image' ? 'block' : 'none'; if (a.dataset.kind === 'image') mi.src = '/demo/card.jpg';
  $('#mo').href = url; md.classList.add('on');
}));
document.querySelector('[data-demo-first]')?.addEventListener('click', e => { e.preventDefault(); $('#demos').scrollIntoView({ behavior: 'smooth' }); });

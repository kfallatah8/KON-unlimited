/* أطلس كُن — تحميل فوري في الزيارات التالية. الصفحة نفسها دائماً من الشبكة أولاً، فلا تعلق نسخة قديمة. */
const C = 'atlas-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url); if (u.origin !== location.origin) return;
  const put = res => { if (res && res.ok && res.type === 'basic') { const c = res.clone(); caches.open(C).then(x => x.put(r, c)); } return res; };
  if (r.mode === 'navigate') { e.respondWith(fetch(r).then(put).catch(() => caches.match(r).then(m => m || caches.match('/')))); return; }
  const pinned = u.search.includes('v=') || u.pathname.startsWith('/vendor/');
  e.respondWith(caches.match(r).then(m => { if (m && pinned) return m; const net = fetch(r).then(put); if (m) { net.catch(() => {}); return m; } return net; }));
});

/* أطلس كُن — تحميل فوري في الزيارات التالية. الصفحة نفسها دائماً من الشبكة أولاً، فلا تعلق نسخة قديمة. */
const C = 'atlas-v7', T = 'atlas-tiles-1', MAXT = 1200;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== T).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url);
  if (u.hostname === 'server.arcgisonline.com' || u.hostname === 'tiles.openfreemap.org') { // satellite + glyph tiles: cache first, capped, so site visits on weak signal still show the ground
    e.respondWith(caches.open(T).then(async c => { const hit = await c.match(r); if (hit) return hit; const res = await fetch(r); if (res.ok || res.type === 'opaque') { c.put(r, res.clone()); c.keys().then(k => { for (let i = 0; i < k.length - MAXT; i++) c.delete(k[i]); }); } return res; }));
    return;
  }
  if (u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname.endsWith('.mp4') || r.headers.has('range')) return;
  const put = res => { if (res && res.ok && res.type === 'basic') { const c = res.clone(); caches.open(C).then(x => x.put(r, c)); } return res; };
  if (r.mode === 'navigate') { e.respondWith(fetch(r).then(put).catch(() => caches.match(r).then(m => m || caches.match('/')))); return; }
  const pinned = u.search.includes('v=') || u.pathname.startsWith('/vendor/');
  e.respondWith(caches.match(r).then(m => { if (m && pinned) return m; const net = fetch(r).then(put); if (m) { net.catch(() => {}); return m; } return net; }));
});

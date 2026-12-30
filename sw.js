/* تقصي offline + instant repeat visits. Shell: stale while revalidate. Satellite tiles: cache first (capped). */
const V = 'tq-v5', SHELL = ['/', '/index.html', '/app.css?v=5', '/app.js?v=5', '/data/yaqout.json?v=5', '/vendor/maplibre-gl.js', '/vendor/maplibre-gl.css', '/strategy.html', '/silk.js', '/fonts/naskh-arabic.woff2', '/fonts/ibm-plex-sans-arabic-arabic-00b30d.woff2', '/fonts/ibm-plex-sans-arabic-arabic-32d758.woff2', '/manifest.webmanifest'];
const TILES = 'tq-tiles-1', MAXT = 900;
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== V && n !== TILES).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
async function trim() { const c = await caches.open(TILES), k = await c.keys(); for (let i = 0; i < k.length - MAXT; i++) await c.delete(k[i]); }
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname === 'server.arcgisonline.com' || u.hostname === 'tiles.openfreemap.org') {
    e.respondWith(caches.open(TILES).then(async c => { const hit = await c.match(r); if (hit) return hit; const res = await fetch(r); if (res.ok || res.type === 'opaque') { c.put(r, res.clone()); trim(); } return res; }));
    return;
  }
  if (u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: r.mode === 'navigate' });
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit || (r.mode === 'navigate' ? c.match('/') : undefined));
    return hit || net;
  }));
});

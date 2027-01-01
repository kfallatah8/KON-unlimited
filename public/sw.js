/* «دليل كُن» service worker: the app opens with weak or no signal and shows the last team record it saw. */
const SHELL = "pb-shell", DATA = "pb-data", FONT = "pb-font";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
const slow = ms => new Promise((_, no) => setTimeout(() => no(new Error("slow")), ms));
async function netFirst(req, name, key, ms) {
  const c = await caches.open(name), f = fetch(req);
  try {
    const r = await Promise.race([f, slow(ms)]);
    if (r.ok) c.put(key, r.clone());
    return r;
  } catch (e) {
    const hit = await c.match(key);
    if (hit) { f.then(r => { if (r.ok) c.put(key, r.clone()); }).catch(() => {}); return hit; }
    return f;
  }
}
async function cacheFirst(req, name) {
  const c = await caches.open(name), hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) c.put(req, r.clone());
  return r;
}
async function fresh(req, name) {
  const c = await caches.open(name), hit = await c.match(req);
  const f = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; });
  if (hit) { f.catch(() => {}); return hit; }
  return f;
}
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (req.mode === "navigate") { if (u.pathname === "/" || u.pathname === "/index.html") e.respondWith(netFirst(req, SHELL, "/", 4000)); return; }
    if (u.pathname === "/api/db") { e.respondWith(netFirst(req, DATA, u.pathname + u.search, 6000)); return; }
    if (/^\/[\w.-]+\.(js|css)$/.test(u.pathname) && u.pathname !== "/sw.js") { e.respondWith(u.searchParams.has("v") ? cacheFirst(req, SHELL) : netFirst(req, SHELL, u.pathname, 4000)); return; }
    return;
  }
  if (u.hostname === "fonts.googleapis.com") { e.respondWith(fresh(req, FONT)); return; }
  if (u.hostname === "fonts.gstatic.com") { e.respondWith(cacheFirst(req, FONT)); return; }
});

// local server: static public/ + /api router + /_local blob mirror (AYAN_LOCAL=1)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
process.env.AYAN_LOCAL = '1'; process.env.AYAN_DATA ||= '/tmp/ayan-data';
const PORT = +process.env.PORT || 8790; process.env.PUBLIC_URL ||= `http://localhost:${PORT}`;
const { default: router } = await import('../api/router.js');
const core = await import('../lib/core.js');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.mp4': 'video/mp4', '.wasm': 'application/wasm', '.mind': 'application/octet-stream', '.task': 'application/octet-stream', '.usdz': 'model/vnd.usdz+zip' };
const send = (res, f) => { res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'access-control-allow-origin': '*' }); fs.createReadStream(f).pipe(res); };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'); let p = decodeURIComponent(u.pathname);
  if (p.startsWith('/api/local-upload')) {
    const chunks = []; for await (const c of req) chunks.push(c);
    try { const ctx = await core.auth(req.headers['x-ayan-key']); const r = await core.localUpload(ctx, u.searchParams.get('p'), Buffer.concat(chunks), req.headers['content-type']); res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(r)); }
    catch (e) { res.writeHead(400); res.end(JSON.stringify({ error: e.message })); }
    return;
  }
  if (p.startsWith('/api/')) {
    const chunks = []; for await (const c of req) chunks.push(c); req.body = Buffer.concat(chunks).toString('utf8');
    return router(req, res);
  }
  if (p.startsWith('/_local/')) { const f = path.join(process.env.AYAN_DATA, p.slice(8)); return fs.existsSync(f) ? send(res, f) : (res.writeHead(404), res.end()); }
  if (/^\/x\/[^/.]+\/?$/.test(p)) p = '/x/index.html';
  let f = path.join('public', p);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end('404'); }
  send(res, f);
}).listen(PORT, () => console.log('dev on', PORT));

// Short links. POST {k:'d'|'p', d:<base64url deflate of a model or project>} -> {id}; GET ?id= -> {k, d}.
// Content-addressed (id = hash of the content), so a link never changes once made and nothing can be overwritten.
// Only well-formed models and projects are stored. Storage: Vercel Blob (free tier), path s/<id>.txt.
const { put, head } = require('@vercel/blob');
const crypto = require('crypto'), zlib = require('zlib');
const ID = /^[A-Za-z0-9_-]{8,16}$/, B64U = /^[A-Za-z0-9_-]+$/, SLUG = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;
const RESERVED = new Set(['s', 'api', 'og', 'robots', 'index', 'kit', 'render', 'admin', 'www', 'app']);
function valid(k, d){
  try {
    const j = JSON.parse(zlib.inflateRawSync(Buffer.from(d.replace(/-/g,'+').replace(/_/g,'/'), 'base64'), {maxOutputLength: 2e6}).toString('utf8'));
    const model = m => m && m.v === 3 && Array.isArray(m.walls) && m.walls.length > 0 && m.walls.length < 5000;
    if (k === 'd') return model(j);
    return j && j.v === 1 && Array.isArray(j.types) && j.types.length > 0 && j.types.length <= 150 && j.types.every(t => model(t.m)) && Array.isArray(j.units) && j.units.length <= 1500;
  } catch (e) { return false; }
}
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Headers', 'content-type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method === 'GET' && req.query.selftest === '1'){ // TEMP storage check, removed right after
    const out = {}; try { const d = zlib.deflateRawSync(Buffer.from(JSON.stringify({v:3, walls:[[0,0,1,0]]}))).toString('base64url'); out.valid = valid('d', d);
      const id = crypto.createHash('sha256').update('d:' + d).digest('base64url').slice(0, 10); try { await head('s/' + id + '.txt'); out.existed = true; } catch (e) { await put('s/' + id + '.txt', 'd:' + d, { access: 'public', contentType: 'text/plain; charset=utf-8', addRandomSuffix: false }); } out.id = id;
      const h = await head('s/' + id + '.txt'); out.read = (await (await fetch(h.url, {cache:'no-store'})).text()) === 'd:' + d;
      for (const v of ['a', 'b']) await put('n/zz-check.txt', v, { access: 'public', contentType: 'text/plain; charset=utf-8', addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60 }); out.overwrite = true;
      out.envset = !!(process.env.KON_PASS || process.env.RENDER_PASS); } catch (e) { out.err = String(e.message); } return res.status(200).json(out); }
  if (req.method === 'GET'){
    const id = String(req.query.id || ''), n = String(req.query.n || '').toLowerCase();
    if (!ID.test(id) && !SLUG.test(n)) return res.status(400).json({ error: 'id' });
    try { const h = await head(n ? 'n/' + n + '.txt' : 's/' + id + '.txt'); const t = await (await fetch(h.url + (n ? '?v=' + Date.parse(h.uploadedAt || 0) : ''), { cache: 'no-store' })).text(); const i = t.indexOf(':');
      res.setHeader('Cache-Control', n ? 'public, max-age=0, s-maxage=30, stale-while-revalidate=300' : 'public, max-age=300, s-maxage=31536000, immutable');
      return res.status(200).json({ k: t.slice(0, i), d: t.slice(i + 1) });
    } catch (e) { return res.status(404).json({ error: 'not found' }); }
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'GET or POST' });
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const k = b.k === 'p' ? 'p' : 'd', d = String(b.d || '');
  if (!d || d.length > 400000 || !B64U.test(d) || !valid(k, d)) return res.status(400).json({ error: 'invalid' });
  if (b.slug !== undefined){ // named, updatable link: kon-3d.vercel.app/<slug>, studio passcode required
    const slug = String(b.slug || '').toLowerCase(), pass = process.env.KON_PASS || process.env.RENDER_PASS;
    if (!pass || b.pass !== pass) return res.status(401).json({ error: 'pass' });
    if (!SLUG.test(slug) || RESERVED.has(slug)) return res.status(400).json({ error: 'slug' });
    try { await put('n/' + slug + '.txt', k + ':' + d, { access: 'public', contentType: 'text/plain; charset=utf-8', addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60 }); }
    catch (e) { console.error('named', e.message); return res.status(500).json({ error: 'store' }); }
    return res.status(200).json({ slug });
  }
  const id = crypto.createHash('sha256').update(k + ':' + d).digest('base64url').slice(0, 10), path = 's/' + id + '.txt';
  try { await head(path); } catch (e) {
    try { await put(path, k + ':' + d, { access: 'public', contentType: 'text/plain; charset=utf-8', addRandomSuffix: false, cacheControlMaxAge: 31536000 }); }
    catch (e2) { if (!/exist/i.test(String(e2.message))) { console.error('short', e2.message); return res.status(500).json({ error: 'store' }); } }
  }
  res.status(200).json({ id });
};

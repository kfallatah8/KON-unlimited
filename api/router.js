import * as C from '../lib/core.js';

function body(req) {
  const b = req.body;
  if (b == null) return {};
  if (typeof b === 'string') { try { return JSON.parse(b || '{}'); } catch { return {}; } }
  if (Buffer.isBuffer(b)) { try { return JSON.parse(b.toString('utf8') || '{}'); } catch { return {}; } }
  return b;
}
const send = (res, code, data, cache) => {
  res.statusCode = code;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', cache || 'no-store');
  res.end(JSON.stringify(data));
};

export default async function handler(req, res) {
  const u = new URL(req.url, 'http://x');
  const p = u.pathname.replace(/^\/api\/?/, '').replace(/\/$/, '');
  const q = Object.fromEntries(u.searchParams);
  const m = req.method;
  try {
    // public
    if (m === 'GET' && p.startsWith('pub/')) return send(res, 200, await C.getPub(p.slice(4)), 'public, max-age=0, s-maxage=15, stale-while-revalidate=300');
    if (m === 'POST' && p === 'ev') return send(res, 200, await C.event(body(req), req.headers));
    if (m === 'POST' && p === 'lead') return send(res, 200, await C.lead(body(req), req.headers));
    if (m === 'GET' && p === 'health') return send(res, 200, { ok: true, t: Date.now(), ...(q.deep === '1' ? await (await import('../lib/store.js')).selfTest() : {}) });

    // studio (auth)
    const key = req.headers['x-ayan-key'] || '';
    const ctx = await C.auth(String(key));
    const b = m === 'POST' ? body(req) : {};
    switch (`${m} ${p}`) {
      case 'GET me': return send(res, 200, { ws: { id: ctx.ws.id, name: ctx.ws.name, brand: ctx.ws.brand }, super: ctx.super });
      case 'POST brand': return send(res, 200, await C.saveBrand(ctx, b));
      case 'GET ws': return send(res, 200, await C.listWorkspaces(ctx));
      case 'POST ws': return send(res, 200, await C.createWorkspace(ctx, b));
      case 'GET exps': return send(res, 200, await C.listExps(ctx));
      case 'GET exp': return send(res, 200, await C.getExp(ctx, q.slug));
      case 'POST exp': return send(res, 200, await C.saveExp(ctx, b));
      case 'POST publish': return send(res, 200, await C.publish(ctx, b.slug, b.on !== false));
      case 'POST remove': return send(res, 200, await C.removeExp(ctx, b.slug));
      case 'POST upload': return send(res, 200, await C.uploadToken(ctx, b));
      case 'GET stats': return send(res, 200, await C.stats(ctx, q.slug, Number(q.days || 14)));
      case 'GET leads': return send(res, 200, await C.leads(ctx, q.slug));
    }
    return send(res, 404, { error: 'not found' });
  } catch (e) {
    const code = e.code && Number.isInteger(e.code) ? e.code : 500;
    if (code === 500) console.error(e);
    return send(res, code, { error: code === 500 ? 'حدث خطأ غير متوقع' : e.message });
  }
}

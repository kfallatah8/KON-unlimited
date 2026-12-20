import { list, get, del } from '@vercel/blob';
import { json, isAdmin, PREFIX, TOKEN } from './_lib/util.js';
async function readJson(pathname) {
  const r = await get(pathname, { access: 'private', token: TOKEN, useCache: false });
  if (!r || r.statusCode !== 200) return null;
  return JSON.parse(await new Response(r.stream).text());
}
export default async function handler(req, res) {
  if (!isAdmin(req)) return json(res, 401, { error: 'key' });
  if (req.method === 'DELETE') {
    const u = new URL(req.url, 'http://x'); const slug = u.searchParams.get('slug') || '', sid = u.searchParams.get('sid') || '';
    if (!/^[a-z0-9-]{1,40}$/.test(slug) || !/^[a-zA-Z0-9]{16,40}$/.test(sid)) return json(res, 400, { error: 'bad_params' });
    const r = await list({ prefix: `${PREFIX}${slug}/${sid}/`, limit: 1000, token: TOKEN });
    if (r.blobs.length) await del(r.blobs.map(b => b.url), { token: TOKEN });
    return json(res, 200, { ok: true, deleted: r.blobs.length });
  }
  const subs = []; let cursor;
  try {
    do {
      const r = await list({ prefix: PREFIX, cursor, limit: 1000, token: TOKEN });
      for (const b of r.blobs) if (b.pathname.endsWith('/submission.json')) subs.push(b.pathname);
      cursor = r.hasMore ? r.cursor : undefined;
    } while (cursor);
    const items = (await Promise.all(subs.map(p => readJson(p).catch(() => null)))).filter(Boolean);
    items.sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt)));
    return json(res, 200, { ok: true, env: process.env.VERCEL_ENV || 'dev', items });
  } catch (e) {
    console.error('inbox_failed', e && e.message);
    return json(res, 500, { error: 'store' });
  }
}

import { get } from '@vercel/blob';
import { json, isAdmin, PREFIX, TOKEN } from './_lib/util.js';
export default async function handler(req, res) {
  if (!isAdmin(req)) return json(res, 401, { error: 'key' });
  const p = new URL(req.url, 'http://x').searchParams.get('p') || '';
  if (!p.startsWith(PREFIX) || p.includes('..')) return json(res, 400, { error: 'path' });
  const r = await get(p, { access: 'private', token: TOKEN });
  if (!r || r.statusCode !== 200) return json(res, 404, { error: 'missing' });
  res.setHeader('Content-Type', r.blob.contentType || 'application/octet-stream');
  res.setHeader('Cache-Control', 'no-store');
  const buf = Buffer.from(await new Response(r.stream).arrayBuffer());
  res.end(buf);
}

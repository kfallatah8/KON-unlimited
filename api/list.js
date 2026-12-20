import { createHash } from 'node:crypto';
import { list } from '@vercel/blob';
export default async function handler(req, res) {
  const u = new URL(req.url, 'http://x');
  if (createHash('sha256').update(u.searchParams.get('k')||'').digest('hex') !== '632795e3875dc4c7d51551e77f27f4567e3f121005c7fa3c5d28cc5a7ea3593d') return res.status(403).send('no');
  const out = []; let cursor;
  do { const r = await list({ prefix: 'print/', cursor, limit: 1000 }); out.push(...r.blobs.map(b => ({ p: b.pathname, url: b.url, size: b.size }))); cursor = r.cursor; } while (cursor);
  const logs = [];
  for (const b of out.filter(b => b.p.startsWith('print/log/'))) { try { logs.push(await (await fetch(b.url)).json()); } catch {} }
  res.json({ files: out.filter(b => !b.p.startsWith('print/log/')), logs });
}

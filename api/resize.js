import { createHash } from 'node:crypto';
import { list, put } from '@vercel/blob';
import sharp from 'sharp';
export default async function handler(req, res) {
  const u = new URL(req.url, 'http://x');
  if (createHash('sha256').update(u.searchParams.get('k')||'').digest('hex') !== '632795e3875dc4c7d51551e77f27f4567e3f121005c7fa3c5d28cc5a7ea3593d') return res.status(403).send('no');
  const only = u.searchParams.get('id');
  const all = []; let cursor;
  do { const r = await list({ prefix: 'print/', cursor, limit: 1000 }); all.push(...r.blobs); cursor = r.cursor; } while (cursor);
  const have = new Set(all.map(b => b.pathname));
  const done = [];
  for (const b of all) {
    const m = b.pathname.match(/^print\/([a-z0-9-]+?)-(\d{13})\.(png|jpg)$/);
    if (!m) continue;
    const name = `${m[1]}-${m[2]}`;
    if (only && only !== m[1]) continue;
    if (have.has(`print/web/${name}-1600.webp`) && !u.searchParams.get('force')) continue;
    const buf = Buffer.from(await (await fetch(b.url)).arrayBuffer());
    const w16 = await sharp(buf).resize({ width: 1600 }).webp({ quality: 80 }).toBuffer();
    const j12 = await sharp(buf).resize({ width: 1200 }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
    const j38 = await sharp(buf).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
    const o = {};
    o.webp1600 = (await put(`print/web/${name}-1600.webp`, w16, { access: 'public', addRandomSuffix: false, contentType: 'image/webp', allowOverwrite: true })).url;
    o.jpg1200 = (await put(`print/web/${name}-1200.jpg`, j12, { access: 'public', addRandomSuffix: false, contentType: 'image/jpeg', allowOverwrite: true })).url;
    o.jpg4k = (await put(`print/4k/${name}.jpg`, j38, { access: 'public', addRandomSuffix: false, contentType: 'image/jpeg', allowOverwrite: true })).url;
    done.push({ name, ...o, sizes: [w16.length, j12.length, j38.length] });
  }
  res.json({ done });
}

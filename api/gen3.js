import { createHash } from 'node:crypto';
import { put, list } from '@vercel/blob';
import { waitUntil } from '@vercel/functions';
import * as ai from 'ai';
import { gateway } from '@ai-sdk/gateway';
import sharp from 'sharp';
const H = '632795e3875dc4c7d51551e77f27f4567e3f121005c7fa3c5d28cc5a7ea3593d';
export default async function handler(req, res) {
  const u = new URL(req.url, 'http://x');
  if (createHash('sha256').update(u.searchParams.get('k')||'').digest('hex') !== H) return res.status(403).send('no');
  if (u.searchParams.get('list')) {
    const r = await list({ prefix: 'demo/', limit: 1000 });
    const logs = [];
    for (const b of r.blobs.filter(b => b.pathname.startsWith('demo/log/'))) { try { logs.push(await (await fetch(b.url)).json()); } catch {} }
    return res.json({ files: r.blobs.filter(b => !b.pathname.startsWith('demo/log/')).map(b => [b.pathname, b.size]), logs });
  }
  const id = u.searchParams.get('id');
  const size = u.searchParams.get('size') || '1536x1024';
  const w = +(u.searchParams.get('w') || 1800);
  let p = '';
  if (req.method === 'POST') { const ch = []; for await (const c of req) ch.push(c); p = Buffer.concat(ch).toString('utf8'); }
  else p = Buffer.from(u.searchParams.get('p')||'', 'base64url').toString('utf8');
  if (!p || !id) return res.status(400).send('need id and p');
  const gen = ai.generateImage || ai.experimental_generateImage;
  const job = (async () => {
    const t = Date.now();
    try {
      const r = await gen({ model: gateway.imageModel('openai/gpt-image-2'), prompt: p, size, providerOptions: { openai: { quality: u.searchParams.get('q') || 'high', output_format: 'jpeg' } } });
      const img = r.image || r.images[0];
      const buf = Buffer.from(img.uint8Array);
      const web = await sharp(buf).resize({ width: w, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
      const sm = await sharp(buf).resize({ width: 900, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
      const b = await put(`demo/${id}.webp`, web, { access: 'public', addRandomSuffix: false, contentType: 'image/webp', allowOverwrite: true });
      await put(`demo/${id}-900.webp`, sm, { access: 'public', addRandomSuffix: false, contentType: 'image/webp', allowOverwrite: true });
      await put(`demo/log/${id}.json`, JSON.stringify({ ok: true, id, size, url: b.url, ms: Date.now() - t }), { access: 'public', addRandomSuffix: false, allowOverwrite: true });
    } catch (e) {
      await put(`demo/log/${id}.json`, JSON.stringify({ ok: false, id, err: String(e && (e.message || e)).slice(0, 600) }), { access: 'public', addRandomSuffix: false, allowOverwrite: true });
    }
  })();
  waitUntil(job);
  res.status(202).json({ started: id, size });
}

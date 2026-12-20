import { createHash } from 'node:crypto';
import { put, list } from '@vercel/blob';
import { waitUntil } from '@vercel/functions';
import * as ai from 'ai';
import { gateway } from '@ai-sdk/gateway';
import prompts from '../prompts.json' with { type: 'json' };

const SUF = " Photorealistic commercial interior photograph, indistinguishable from a real photo, shot on a full-frame camera with a 50mm lens at f/2.8, natural light, true-to-life materials, subtle realistic imperfections, crisp micro detail, gentle depth of field, editorial architecture-magazine quality, 4K. The 3D-printed pieces look premium and intentional: fine visible horizontal print layer lines giving a soft ribbed texture, matte finish, clean edges, one coordinated design language and colour palette across all pieces. No people's faces. No readable words or real brand logos anywhere; only a small abstract geometric monogram emblem on the pieces.";
export default async function handler(req, res) {
  const u = new URL(req.url, 'http://x');
  if (createHash('sha256').update(u.searchParams.get('k')||'').digest('hex') !== '632795e3875dc4c7d51551e77f27f4567e3f121005c7fa3c5d28cc5a7ea3593d') return res.status(403).send('no');
  const id = u.searchParams.get('id');
  const model = u.searchParams.get('model') || 'openai/gpt-image-2';
  const size = u.searchParams.get('size') || '3840x2160';
  const p = prompts[id];
  if (!p) return res.status(404).json({ ids: Object.keys(prompts) });
  const gen = ai.generateImage || ai.experimental_generateImage;
  const job = (async () => {
    const t = Date.now();
    try {
      const r = await gen({
        model: gateway.imageModel(model),
        prompt: p + SUF,
        size,
        providerOptions: { openai: { quality: 'high', output_format: 'jpeg' } },
      });
      const img = r.image || r.images[0];
      const ext = (img.mediaType || 'image/png').includes('jpeg') ? 'jpg' : 'png';
      const b = await put(`print/${id}-${t}.${ext}`, Buffer.from(img.uint8Array), { access: 'public', addRandomSuffix: false, contentType: img.mediaType || 'image/png' });
      await put(`print/log/${id}-${t}.json`, JSON.stringify({ ok: true, id, model, size, url: b.url, ms: Date.now() - t }), { access: 'public', addRandomSuffix: false });
    } catch (e) {
      await put(`print/log/${id}-${t}.json`, JSON.stringify({ ok: false, id, model, err: String(e && (e.stack || e.message || e)).slice(0, 3000) }), { access: 'public', addRandomSuffix: false });
    }
  })();
  waitUntil(job);
  res.status(202).json({ started: id, model, size });
}

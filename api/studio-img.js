import { generateImage, gateway } from 'ai';
export default async function handler(req, res) {
  if (req.query.k !== 'ErGzSADzra5zGKiNzxPB') return res.status(404).end();
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { image } = await generateImage({ model: gateway.imageModel(body.model || 'bfl/flux-3.1-image'), prompt: body.prompt, size: body.size || '1024x1024' });
    res.setHeader('content-type', image.mediaType || 'image/png');
    res.status(200).send(Buffer.from(image.uint8Array));
  } catch (e) { res.status(500).json({ error: String(e && e.message || e) }); }
}

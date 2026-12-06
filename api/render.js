// POST /api/render  {pass, image:"data:image/jpeg;base64,...", prompt, size?:"1K"|"2K", aspect?:"16:9"|"4:3"|"3:4"|"1:1", model?}
// Turns one view of the live 3D model into a photo-quality render with an image model on
// Vercel AI Gateway (auth: the project's OIDC token), stores it in Vercel Blob, returns its URL.
const { put } = require('@vercel/blob');
const MODELS = ['google/gemini-3-pro-image', 'google/gemini-3.1-flash-image'];
const cors = res => { res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Headers', 'content-type'); res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS'); };

const ASPECTS = ['16:9', '4:3', '3:4', '1:1'];
async function gen(model, token, image, prompt, size, aspect){
  const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
    body: JSON.stringify({ model, modalities: ['text', 'image'], stream: false,
      providerOptions: { google: { imageConfig: { imageSize: size === '1K' || size === '4K' ? size : '2K', aspectRatio: ASPECTS.includes(aspect) ? aspect : '16:9' }, responseModalities: ['TEXT', 'IMAGE'] } },
      messages: [{ role: 'user', content: [{ type: 'image_url', image_url: { url: image } }, { type: 'text', text: prompt }] }] }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('gateway ' + r.status + ' ' + JSON.stringify(j).slice(0, 400));
  const m = j.choices && j.choices[0] && j.choices[0].message || {};
  const url = (m.images && m.images[0] && (m.images[0].image_url && m.images[0].image_url.url || m.images[0].url)) ||
    (Array.isArray(m.content) && (m.content.find(c => c.type === 'image_url') || {}).image_url?.url);
  if (!url) throw new Error('no image in reply: ' + JSON.stringify(j).slice(0, 400));
  return url;
}

module.exports = async (req, res) => {
  cors(res); if (req.method === 'OPTIONS') return res.status(204).end();
  let b;
  if (req.method === 'GET' && req.query.test){ // temporary self-test: renders a bundled sample view
    const P = require('./_prompts.js'), k = P[req.query.test] ? req.query.test : 'living', host = 'https://' + req.headers.host, ir = await fetch(host + '/t/' + k + '.jpg');
    b = { pass: req.query.pass, image: 'data:image/jpeg;base64,' + Buffer.from(await ir.arrayBuffer()).toString('base64'), prompt: P[k][0], aspect: P[k][1], model: req.query.model, size: req.query.size };
  } else if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  else b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (!process.env.RENDER_PASS || b.pass !== process.env.RENDER_PASS) return res.status(401).json({ error: 'pass' });
  if (typeof b.image !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/.test(b.image) || b.image.length > 4e6) return res.status(400).json({ error: 'image' });
  if (typeof b.prompt !== 'string' || b.prompt.length < 20 || b.prompt.length > 4000) return res.status(400).json({ error: 'prompt' });
  const token = req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY;
  if (!token) return res.status(500).json({ error: 'no gateway auth' });
  const order = MODELS.includes(b.model) ? [b.model, ...MODELS.filter(m => m !== b.model)] : MODELS;
  let out = null, used = null, errs = [];
  for (const m of order){ try { out = await gen(m, token, b.image, b.prompt, b.size, b.aspect); used = m; break; } catch (e) { errs.push(String(e.message || e)); console.error('render', m, e.message); } }
  if (!out) return res.status(502).json({ error: 'render failed', detail: errs });
  let buf, type = 'image/png';
  if (out.startsWith('data:')){ type = out.slice(5, out.indexOf(';')); buf = Buffer.from(out.slice(out.indexOf(',') + 1), 'base64'); }
  else { const r = await fetch(out); buf = Buffer.from(await r.arrayBuffer()); type = r.headers.get('content-type') || type; }
  const ext = type.includes('jpeg') ? 'jpg' : type.includes('webp') ? 'webp' : 'png';
  const blob = await put('r/' + Date.now().toString(36) + '.' + ext, buf, { access: 'public', contentType: type, addRandomSuffix: true });
  res.status(200).json({ url: blob.url, model: used });
};

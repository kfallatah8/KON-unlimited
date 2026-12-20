// «مِرآة كُن» photo -> 3D relay. The fal.ai key stays on the server (env FAL_KEY).
// POST { images: [dataURI|url ...], engine: 'rodin'|'hunyuan', bbox?: [w,h,l] }  -> { id, engine }
// GET  ?id=&engine=        -> { status, glb?, preview?, error? }
// GET  ?file=<fal url>      -> the file itself (same-origin, so the browser can load it)
// Every call needs header x-lab-pass = env LAB_PASS (stops strangers from spending credit).
const ENGINES = {
  rodin: { model: 'fal-ai/hyper3d/rodin/v2', body: (imgs, bbox) => ({ input_image_urls: imgs.slice(0, 5), geometry_file_format: 'glb', material: 'PBR', quality_mesh_option: '150K Triangle', preview_render: true, ...(bbox ? { bbox_condition: bbox } : {}) }) },
  hunyuan: { model: 'fal-ai/hunyuan3d/v2/turbo', body: (imgs) => ({ input_image_url: imgs[0], textured_mesh: true }) },
};
const FILE_HOSTS = /^https:\/\/([a-z0-9-]+\.)*(fal\.media|fal\.run|fal\.ai|storage\.googleapis\.com)\//i;

function findGlb(o) {
  if (!o || typeof o !== 'object') return null;
  if (typeof o.url === 'string' && /\.glb(\?|$)/i.test(o.url)) return o.url;
  for (const v of Object.values(o)) { const f = findGlb(v); if (f) return f; }
  return null;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const key = process.env.FAL_KEY, pass = process.env.LAB_PASS;
  if (!pass || req.headers['x-lab-pass'] !== pass) return res.status(401).json({ error: 'locked' });
  if (!key) return res.status(503).json({ error: 'no-key', message: 'FAL_KEY is not set on the server yet' });
  const auth = { Authorization: 'Key ' + key };
  try {
    if (req.method === 'POST') {
      const { images = [], engine = 'rodin', bbox } = req.body || {};
      const E = ENGINES[engine]; if (!E) return res.status(400).json({ error: 'engine' });
      if (!images.length) return res.status(400).json({ error: 'images' });
      const r = await fetch('https://queue.fal.run/' + E.model, { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify(E.body(images, bbox)) });
      const j = await r.json();
      if (!r.ok) return res.status(r.status).json({ error: 'submit', detail: j });
      return res.json({ id: j.request_id, engine });
    }
    const { id, engine = 'rodin', file } = req.query;
    if (file) {
      if (!FILE_HOSTS.test(file)) return res.status(400).json({ error: 'host' });
      const r = await fetch(file); if (!r.ok) return res.status(502).json({ error: 'fetch' });
      res.setHeader('Content-Type', r.headers.get('content-type') || 'application/octet-stream');
      return res.send(Buffer.from(await r.arrayBuffer()));
    }
    const E = ENGINES[engine]; if (!E || !id) return res.status(400).json({ error: 'id' });
    const base = 'https://queue.fal.run/' + E.model.split('/').slice(0, 2).join('/') + '/requests/' + id;
    const s = await (await fetch(base + '/status', { headers: auth })).json();
    if (s.status !== 'COMPLETED') return res.json({ status: s.status || 'UNKNOWN', queue: s.queue_position });
    const out = await (await fetch(base, { headers: auth })).json();
    if (out.error || out.detail) return res.json({ status: 'FAILED', error: out.error || out.detail });
    return res.json({ status: 'COMPLETED', glb: findGlb(out), preview: out.preview_render?.url || null, raw: out });
  } catch (e) {
    return res.status(500).json({ error: 'server', message: String(e && e.message || e) });
  }
}

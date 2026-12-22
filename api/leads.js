import { readAll, setStatus } from './_lib/store.js'
export default async function handler(req, res) {
  const key = process.env.LEADS_KEY
  if (!key || req.headers['x-key'] !== key) return res.status(401).json({ ok: false })
  res.setHeader('Cache-Control', 'no-store')
  try {
    if (req.method === 'POST') {
      let b = req.body; if (typeof b === 'string') b = JSON.parse(b)
      return res.status(200).json({ ok: true, st: await setStatus(b) })
    }
    return res.status(200).json({ ok: true, leads: await readAll() })
  } catch (e) {
    console.error(e); return res.status(500).json({ ok: false })
  }
}

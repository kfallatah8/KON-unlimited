import { clean, store, alert } from './_lib/store.js'
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false })
  let body = req.body
  if (typeof body === 'string') { try { body = JSON.parse(body) } catch { body = null } }
  const lead = clean(body)
  if (!lead) return res.status(400).json({ ok: false, error: 'invalid' })
  try {
    const rec = await store(lead)
    const origin = `https://${req.headers['x-forwarded-host'] || req.headers.host}`
    const push = await alert(rec, origin)
    return res.status(200).json({ ok: true, id: rec.id, push })
  } catch (e) {
    console.error('lead store failed', e)
    return res.status(500).json({ ok: false, error: 'store' })
  }
}

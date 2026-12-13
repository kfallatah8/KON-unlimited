// POST /api/crm-sync: copies every stored website lead into the CRM. Safe to repeat: known leads are skipped
// and repeat visitors are merged into their open lead. Only a CRM owner or manager may run it.
import { readAll } from './_lib/leads.js'
import { roleOf, toCrm } from './_lib/crm.js'

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }) }
  if (!process.env.CRM_INGEST_SECRET) return res.status(503).json({ ok: false, error: 'not_configured' })
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  const role = await roleOf(token).catch(() => null)
  if (role !== 'owner' && role !== 'manager') return res.status(403).json({ ok: false, error: 'forbidden' })
  try {
    const { leads } = await readAll(2000)
    leads.sort((a, b) => (a.at < b.at ? -1 : 1)) // oldest first, so later visits merge into the first one
    const out = { created: 0, merged: 0, exists: 0, failed: 0 }
    for (const rec of leads) {
      const r = await toCrm(rec)
      if (r && out[r.status] != null) out[r.status]++
      else out.failed++
    }
    return res.status(200).json({ ok: true, total: leads.length, ...out })
  } catch (e) {
    console.error('KON_CRM_SYNC_FAILED', e && e.message)
    return res.status(500).json({ ok: false, error: 'sync' })
  }
}

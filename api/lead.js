// POST /api/lead: a visitor asked for a Tarjuman session.
// Forwards the request server side to the main KON lead store (konunlimited.vercel.app/api/lead),
// which saves it and alerts the team. Only the fields below are passed on.
const UPSTREAM = 'https://konunlimited.vercel.app/api/lead'
const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '')

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }) }
  let b = req.body
  if (typeof b === 'string') { try { b = JSON.parse(b) } catch { b = null } }
  if (!b || typeof b !== 'object') return res.status(400).json({ ok: false })
  if (JSON.stringify(b).length > 20000) return res.status(413).json({ ok: false })

  const moment = clip(b.moment, 80)
  const lead = {
    kind: 'solution',
    lang: b.lang === 'en' ? 'en' : 'ar',
    name: clip(b.name, 120),
    phone: clip(b.phone, 40),
    email: clip(b.email, 160),
    company: clip(b.company, 160),
    city: clip(b.city, 120),
    title: ('ترجمان كُن' + (moment ? ' · ' + moment : '')).slice(0, 200),
    brief: [
      moment && 'اللحظة: ' + moment,
      clip(b.when, 80) && 'الموعد: ' + clip(b.when, 80),
      clip(b.langs, 160) && 'اللغات: ' + clip(b.langs, 160),
      clip(b.xray, 400) && 'أشعة الصفقة: ' + clip(b.xray, 400),
      clip(b.brief, 4000),
    ].filter(Boolean).join('\n'),
    page: 'kon-tarjuman' + (clip(b.page, 200) ? ' ' + clip(b.page, 200) : ''),
    referrer: clip(b.referrer, 300),
    website: clip(b.website, 100), // honeypot, the upstream drops these
  }
  if (!lead.name || !(lead.phone || lead.email)) return res.status(400).json({ ok: false, error: 'missing_fields' })

  try {
    const r = await fetch(UPSTREAM, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(lead) })
    const out = await r.json().catch(() => ({}))
    return res.status(r.ok ? 200 : 502).json({ ok: !!(r.ok && out.ok) })
  } catch (e) {
    console.error('TARJUMAN_LEAD_FORWARD_FAILED', e && e.message)
    return res.status(502).json({ ok: false })
  }
}

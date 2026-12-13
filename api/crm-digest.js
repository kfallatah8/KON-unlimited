// Daily 8:00 (KSA) follow-up digest, run by Vercel Cron. Each team member gets their own ntfy push
// (overdue, due today, untouched new leads) and khalid's lead channel gets the team summary.
// It also keeps the free CRM database awake.
import { rpc } from './_lib/crm.js'

async function push(topic, title, message, priority = 3) {
  if (!topic) return 'off'
  const r = await fetch('https://ntfy.sh/', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, title, message, priority, tags: ['bell'], click: 'https://kon-unlimited.com/crm/#today' }),
  }).catch(() => null)
  return r && r.ok ? 'sent' : 'failed'
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const cron = process.env.CRON_SECRET
  if (!cron || req.headers.authorization !== `Bearer ${cron}`) return res.status(401).json({ ok: false })
  const secret = process.env.CRM_INGEST_SECRET
  if (!secret) return res.status(503).json({ ok: false, error: 'not_configured' })
  const r = await rpc('crm_digest', { p_secret: secret })
  if (!r.ok) return res.status(502).json({ ok: false, status: r.status })
  const { users = [], pool = 0, pool_new: poolNew = 0 } = r.data || {}
  let sent = 0
  for (const u of users) {
    const parts = [u.overdue && `${u.overdue} متأخرة`, u.today && `${u.today} اليوم`, u.untouched && `${u.untouched} عميل جديد ما تواصلت معه`].filter(Boolean)
    if (!parts.length) continue
    if ((await push(u.ntfy_topic, `صباح الخير ${u.name} · متابعاتك`, parts.join(' · '), u.overdue ? 4 : 3)) === 'sent') sent++
  }
  const team = users.filter((u) => u.overdue).map((u) => `${u.name}: ${u.overdue} متأخرة`)
  const summary = [team.join(' · '), poolNew && `${poolNew} عميل جديد بدون مسؤول`, pool && `${pool} في المجموعة`].filter(Boolean).join('\n')
  if (summary) await push(process.env.NTFY_TOPIC, 'KON CRM · ملخص الصباح', summary, 3)
  return res.status(200).json({ ok: true, users: users.length, sent })
}

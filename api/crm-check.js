// TEMPORARY, test links only (refuses on production): signs in the CRM test account end to end
// (auth → token → row-level-security read) to prove logins work. Delete before go-live.
const URL_ = 'https://brizppbqttdxhvorzvtc.supabase.co'
const KEY = 'sb_publishable_2cAbZ8ntpw-GFgzBrxVmag_eahu5g4I'
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (process.env.VERCEL_ENV === 'production') return res.status(404).end()
  const h = { apikey: KEY, 'Content-Type': 'application/json' }
  const a = await fetch(`${URL_}/auth/v1/token?grant_type=password`, { method: 'POST', headers: h, body: JSON.stringify({ email: 'test.sales1@kon-test.invalid', password: 'TestPass-123' }) })
  const aj = await a.json()
  if (!a.ok) return res.status(200).json({ login: a.status, error: aj.error_code || aj.msg || aj.error })
  const t = { ...h, Authorization: `Bearer ${aj.access_token}` }
  const me = await (await fetch(`${URL_}/rest/v1/rpc/crm_role`, { method: 'POST', headers: t, body: '{}' })).json()
  const leads = await fetch(`${URL_}/rest/v1/crm_leads?select=id`, { headers: { ...t, Prefer: 'count=exact', Range: '0-0' } })
  const anon = await fetch(`${URL_}/rest/v1/crm_leads?select=id`, { headers: { ...h, Prefer: 'count=exact', Range: '0-0' } })
  const signup = await fetch(`${URL_}/auth/v1/signup`, { method: 'POST', headers: h, body: JSON.stringify({ email: 'probe-signup@kon-test.invalid', password: 'xYz-123456' }) })
  return res.status(200).json({ login: a.status, role: me, salesVisible: leads.headers.get('content-range'), anonVisible: anon.headers.get('content-range'), anonStatus: anon.status, signupStatus: signup.status })
}

// Bridge from the site to the KON CRM (Supabase project kon-crm).
// Website leads are pushed through a database function that checks a shared secret, so the site
// never holds a database admin key. URL and publishable key are public by design (row-level security).
//   CRM_INGEST_SECRET   shared secret (also stored in the CRM database, crm_private.settings)
//   CRM_SUPABASE_URL / CRM_SUPABASE_KEY   optional overrides
const URL_ = process.env.CRM_SUPABASE_URL || 'https://brizppbqttdxhvorzvtc.supabase.co'
const KEY = process.env.CRM_SUPABASE_KEY || 'sb_publishable_2cAbZ8ntpw-GFgzBrxVmag_eahu5g4I'

export async function rpc(fn, args, { token, ms = 8000 } = {}) {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), ms)
  try {
    const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
      method: 'POST', signal: ctl.signal,
      headers: { apikey: KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(args || {}),
    })
    const text = await r.text()
    let data = null
    try { data = text ? JSON.parse(text) : null } catch { data = text }
    return { ok: r.ok, status: r.status, data }
  } finally { clearTimeout(timer) }
}

/** Sends one stored website lead into the CRM. Never throws: returns a short status for the log. */
export async function toCrm(rec) {
  const secret = process.env.CRM_INGEST_SECRET
  if (!secret) return { status: 'off' }
  try {
    const r = await rpc('crm_ingest_web_lead', { p_secret: secret, p: rec })
    return r.ok ? r.data : { status: `http ${r.status}` }
  } catch {
    return { status: 'error' }
  }
}

/** Role of the signed-in CRM member who owns this access token (null when not a member). */
export async function roleOf(token) {
  if (!token) return null
  const r = await rpc('crm_role', {}, { token })
  return r.ok && typeof r.data === 'string' ? r.data : null
}

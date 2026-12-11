// Owner check, no sign-in needed and nothing private in the answer: can the site decrypt its pages, write+read shared data, and reach Claude?
import { put, get, del } from '@vercel/blob'
import { send } from './_auth.js'
import { open } from './serve.js'
export const config = { maxDuration: 60 }
export default async function handler(req, res) {
  const out = { bundle: false, data: false, ai: false, team_code_set: !!process.env.TEAM_CODE }
  try {
    const core = open('core'), man = JSON.parse(core['_manifest.json']).pages
    out.pages = Object.keys(man).length
    const ids = Object.values(man).map(p => p.f).filter(Boolean)
    let okn = 0
    const full = new URL(req.url, 'http://x').searchParams.has('full')
    for (const f of full ? ids : ids.slice(0, 1)) { try { open(f); okn++ } catch {} }
    out.bundle = okn === (full ? ids.length : 1); if (full) out.pages_ok = okn + 1
  } catch (e) { out.bundle_error = String(e.message).slice(0, 80) }
  try {
    const k = 'health/' + Date.now() + '.json'
    await put(k, '{"ok":1}', { access: 'private', contentType: 'application/json', addRandomSuffix: false })
    const r = await get(k, { access: 'private', useCache: false })
    out.data = JSON.parse(await new Response(r.stream).text()).ok === 1
    await del(k)
  } catch (e) { out.data_error = String(e.message).slice(0, 120) }
  if (new URL(req.url, 'http://x').searchParams.has('ai')) {
    try {
      const tk = req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || ''
      out.ai_token = !!tk
      const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
        body: JSON.stringify({ model: 'anthropic/claude-haiku-5.5', max_tokens: 5, messages: [{ role: 'user', content: 'Reply OK' }] }) })
      const j = await r.json().catch(() => ({}))
      out.ai = r.ok; out.ai_status = r.status
      if (!r.ok) out.ai_error = String((j.error && (j.error.message || j.error.type)) || '').slice(0, 200)
    } catch (e) { out.ai_error = String(e.message).slice(0, 120) }
  }
  send(res, 200, out)
}

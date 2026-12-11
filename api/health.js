// Owner check, no sign-in needed and nothing private in the answer: can the site decrypt its pages, write+read shared data, and reach Claude?
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { put, get, del } from '@vercel/blob'
import { send } from './_auth.js'
export const config = { maxDuration: 60 }
export default async function handler(req, res) {
  const out = { bundle: false, data: false, ai: false, team_code_set: !!process.env.TEAM_CODE }
  try {
    const b = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'bundle.enc'), 'utf8'))
    const d = crypto.createDecipheriv('aes-256-gcm', Buffer.from(process.env.HUB_KEY, 'hex'), Buffer.from(b.iv, 'base64'))
    d.setAuthTag(Buffer.from(b.tag, 'base64'))
    const files = JSON.parse(Buffer.concat([d.update(Buffer.from(b.data, 'base64')), d.final()]).toString('utf8'))
    out.bundle = true; out.pages = Object.keys(JSON.parse(files['_manifest.json']).pages).length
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

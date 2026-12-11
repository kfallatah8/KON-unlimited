import crypto from 'node:crypto'
import { COOKIE, token, send, body, sameOrigin } from './_auth.js'
export default async function handler(req, res) {
  if (req.method === 'POST') {
    if (!sameOrigin(req)) return send(res, 403, { error: 'origin' })
    let code = ''
    try { code = String((await body(req, 2000)).code || '') } catch { return send(res, 400, { error: 'bad' }) }
    const want = String(process.env.TEAM_CODE || '')
    const norm = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '')
    const a = Buffer.from(norm(code)), b = Buffer.from(norm(want))
    const ok = want && a.length === b.length && crypto.timingSafeEqual(a, b)
    if (!ok) { await new Promise(r => setTimeout(r, 900)); return send(res, 401, { error: 'code' }) }
    res.setHeader('Set-Cookie', `${COOKIE}=${token()}; Path=/; Max-Age=${180 * 86400}; HttpOnly; Secure; SameSite=Lax`)
    return send(res, 200, { ok: true })
  }
  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`)
    return send(res, 200, { ok: true })
  }
  send(res, 405, { error: 'method' })
}

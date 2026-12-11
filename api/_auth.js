// Team sign-in: one shared team code (env TEAM_CODE). The cookie holds an HMAC of the code, so changing TEAM_CODE signs everyone out.
import crypto from 'node:crypto'
export const COOKIE = 'kon_team'
export function token() {
  return crypto.createHmac('sha256', Buffer.from(process.env.HUB_KEY || '', 'hex')).update('team:' + (process.env.TEAM_CODE || '')).digest('base64url')
}
export function cookies(req) {
  const o = {}
  for (const p of String(req.headers.cookie || '').split(';')) { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()) }
  return o
}
export function signedIn(req) {
  const t = cookies(req)[COOKIE]
  if (!t || !process.env.TEAM_CODE) return false
  const a = Buffer.from(t), b = Buffer.from(token())
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}
export function sameOrigin(req) {
  const o = req.headers.origin, h = req.headers['x-forwarded-host'] || req.headers.host
  return !o || !h || new URL(o).host === h
}
export function send(res, code, obj) {
  res.statusCode = code
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  res.end(JSON.stringify(obj))
}
export async function body(req, max = 300000) {
  let s = ''
  for await (const ch of req) { s += ch; if (s.length > max) throw Object.assign(new Error('too big'), { status: 413 }) }
  return s ? JSON.parse(s) : {}
}

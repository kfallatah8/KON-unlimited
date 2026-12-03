// Team gate: one shared team code (env TEAM_CODE). The browser keeps a signed cookie, never the code itself.
import crypto from 'node:crypto'
export const COOKIE = 'kon_team'
const key = () => process.env.PLAYBOOK_KEY || ''
export const token = () => crypto.createHmac('sha256', key()).update('team:' + (process.env.TEAM_CODE || '')).digest('hex')
export function authed(req) {
  const c = String(req.headers.cookie || '')
  const m = c.match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([a-f0-9]{64})'))
  if (!m || !process.env.TEAM_CODE) return false
  const a = Buffer.from(m[1]), b = Buffer.from(token())
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}
export function codeOk(code) {
  const a = crypto.createHash('sha256').update(String(code || '').trim().toUpperCase()).digest()
  const b = crypto.createHash('sha256').update(String(process.env.TEAM_CODE || '').trim().toUpperCase()).digest()
  return !!process.env.TEAM_CODE && crypto.timingSafeEqual(a, b)
}

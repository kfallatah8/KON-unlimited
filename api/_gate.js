// Team code for the playbook. On when PLAYBOOK_GATE=1: pages and team data then need a signed cookie that /api/gate hands out for the right code.
import crypto from 'node:crypto'
export const GATE_ON = process.env.PLAYBOOK_GATE === '1'
export const COOKIE = '__Host-pbteam'
const secret = () => crypto.createHmac('sha256', Buffer.from(process.env.PLAYBOOK_KEY_V2 || process.env.PLAYBOOK_KEY || '', 'hex')).update('pb-gate-v1').digest()
const sign = exp => crypto.createHmac('sha256', secret()).update(String(exp)).digest('base64url')
export const mac = s => crypto.createHmac('sha256', secret()).update(String(s)).digest('base64url')
export function token(days = 365) { const exp = Date.now() + days * 864e5; return exp + '.' + sign(exp) }
export function valid(req) {
  const m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)').exec(req.headers.cookie || ''); if (!m) return false
  const [exp, sig] = m[1].split('.'); if (!exp || !sig || !(+exp > Date.now())) return false
  const a = Buffer.from(sig), b = Buffer.from(sign(exp))
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}
export const allowed = req => !GATE_ON || valid(req)
export const sameCode = code => {
  const a = crypto.createHash('sha256').update(String(code || '')).digest(), b = crypto.createHash('sha256').update(String(process.env.PLAYBOOK_CODE || '')).digest()
  return !!process.env.PLAYBOOK_CODE && crypto.timingSafeEqual(a, b)
}

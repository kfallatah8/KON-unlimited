// Checks the team code and hands out the cookie that opens the playbook on this device for a year.
// Wrong tries are counted per device address and in total, and both lock for ten minutes when they pile up.
import { put, get } from '@vercel/blob'
import { COOKIE, GATE_ON, token, sameCode, mac, valid } from './_gate.js'
const ENV = process.env.VERCEL_ENV === 'production' ? 'prod' : 'preview'
const F = `team-db/gate/${ENV}.json`, WIN = 10 * 60e3, PER = 8, ALL = 150
const send = (res, code, o) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(o)) }
async function body(req) { let s = ''; for await (const ch of req) { s += ch; if (s.length > 2000) throw new Error('big') } return JSON.parse(s || '{}') }
async function fails() { try { const r = await get(F, { access: 'private', useCache: false }); if (!r || r.statusCode !== 200) return {}; return JSON.parse(await new Response(r.stream).text()) || {} } catch { return {} } }
export default async function handler(req, res) {
  try {
    if (req.method === 'GET') return send(res, 200, { on: GATE_ON, in: !GATE_ON || valid(req) })
    if (req.method !== 'POST') return send(res, 405, { error: 'method' })
    const o = req.headers.origin, h = req.headers['x-forwarded-host'] || req.headers.host
    if (o && h && new URL(o).host !== h) return send(res, 403, { error: 'origin' })
    const { code } = await body(req), now = Date.now()
    const who = mac('ip:' + String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()).slice(0, 12)
    const f = await fails(), keep = a => (Array.isArray(a) ? a : []).filter(t => now - t < WIN)
    const mine = keep(f[who]), all = keep(f._all)
    if (mine.length >= PER || all.length >= ALL) return send(res, 429, { error: 'wait' })
    if (!sameCode(code)) {
      const next = { _all: [...all, now] }
      for (const [k, v] of Object.entries(f)) { if (k === '_all') continue; const a = keep(v); if (a.length) next[k] = a }
      next[who] = [...mine, now]
      try { await put(F, JSON.stringify(next), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true }) } catch {}
      return send(res, 401, { error: 'code', left: Math.max(0, PER - mine.length - 1) })
    }
    res.setHeader('Set-Cookie', `${COOKIE}=${token()}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`)
    return send(res, 200, { ok: true })
  } catch (e) { send(res, 500, { error: 'server' }) }
}

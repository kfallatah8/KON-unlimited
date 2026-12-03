// Shared team data (leads tracking, weekly reports, saved opportunities). One private JSON blob per collection.
import { put, get } from '@vercel/blob'
import { authed } from './_auth.js'
const OK = new Set(['leads', 'leads_custom', 'weekly', 'analyses', 'kpis', 'models'])
const P = c => `team-db/${process.env.VERCEL_ENV === 'production' ? 'prod' : 'preview'}/${c}.json`
async function read(c) {
  try {
    const r = await get(P(c), { access: 'private', useCache: false })
    if (!r || r.statusCode !== 200) return {}
    return JSON.parse(await new Response(r.stream).text()) || {}
  } catch { return {} }
}
async function body(req) { let s = ''; for await (const ch of req) { s += ch; if (s.length > 300000) throw new Error('big') } return JSON.parse(s || '{}') }
const send = (res, code, o) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(o)) }
export default async function handler(req, res) {
  if (!authed(req)) return send(res, 401, { error: 'login' })
  try {
    if (req.method === 'GET') {
      const c = new URL(req.url, 'http://x').searchParams.get('c')
      if (!OK.has(c)) return send(res, 400, { error: 'collection' })
      return send(res, 200, { docs: await read(c) })
    }
    if (req.method === 'POST') {
      const { c, op, id, data } = await body(req)
      if (!OK.has(c) || !/^[\w؀-ۿ-]{1,100}$/.test(String(id || ''))) return send(res, 400, { error: 'bad' })
      const all = await read(c)
      if (op === 'delete') delete all[id]
      else if (op === 'set' && data && typeof data === 'object') all[id] = data
      else return send(res, 400, { error: 'op' })
      await put(P(c), JSON.stringify(all), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true })
      return send(res, 200, { ok: true })
    }
    send(res, 405, { error: 'method' })
  } catch (e) { send(res, 500, { error: 'server' }) }
}

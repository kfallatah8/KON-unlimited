// Shared team data (leads tracking, weekly reports, saved opportunities). One private JSON blob per collection.
import { put, get } from '@vercel/blob'
const OK = new Set(['leads', 'leads_custom', 'weekly', 'analyses', 'kpis', 'models', 'tests', 'eco', 'method', 'wclaims'])
const ENV = process.env.VERCEL_ENV === 'production' ? 'prod' : 'preview'
const P = c => `team-db/${ENV}/${c}.json`
// Daily safety copy: the first save of each day (KSA date) keeps that collection's state from before the save.
const B = c => `team-db/backup/${ENV}/${new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10)}/${c}.json`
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
  try {
    if (req.method === 'GET') {
      const c = new URL(req.url, 'http://x').searchParams.get('c')
      if (!OK.has(c)) return send(res, 400, { error: 'collection' })
      return send(res, 200, { docs: await read(c) })
    }
    if (req.method === 'POST') {
      const o = req.headers.origin, h = req.headers['x-forwarded-host'] || req.headers.host
      if (o && h && new URL(o).host !== h) return send(res, 403, { error: 'origin' })
      const { c, op, id, data } = await body(req)
      if (!OK.has(c) || !/^[\w؀-ۿ-]{1,100}$/.test(String(id || ''))) return send(res, 400, { error: 'bad' })
      const all = await read(c)
      try { await put(B(c), JSON.stringify(all), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: false }) } catch {}
      if (op === 'delete') delete all[id]
      else if (op === 'set' && data && typeof data === 'object') all[id] = data
      else return send(res, 400, { error: 'op' })
      await put(P(c), JSON.stringify(all), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true })
      return send(res, 200, { ok: true })
    }
    send(res, 405, { error: 'method' })
  } catch (e) { send(res, 500, { error: 'server' }) }
}

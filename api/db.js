// Shared team data for the pages (same shape as the db inside Claude artifacts). One private Blob per document:
//   db/<env>/<page>/<collection>/<doc>.json   Collections may nest (a/b/c/d). Team sign-in required for read and write.
// Daily safety copy: the first change of each document each day (KSA date) keeps its previous version under backup/.
import { put, get, list, del } from '@vercel/blob'
import { signedIn, sameOrigin, send, body } from './_auth.js'
// Public pages (open without the team code) may only do what is listed here: read some collections, add one doc per visitor id to others.
const PUBLIC = { junior: { read: ['votes'], write: ['votes', 'booking', 'orders', 'party'] } }
const VID = /^u[a-z0-9]{6,40}$/
const CACHE = new Map()
const ENV = process.env.VERCEL_ENV === 'production' ? 'prod' : 'preview'
const SEG = /^[\w؀-ۿ.@-]{1,120}$/
const NS = /^[a-z0-9-]{1,40}$/
function parts(ns, p) {
  if (!NS.test(ns || '')) return null
  const s = String(p || '').split('/').filter(Boolean)
  if (!s.length || s.length > 10 || !s.every(x => SEG.test(x) && x !== '..' && x !== '.')) return null
  return s
}
const key = (ns, s) => `db/${ENV}/${ns}/${s.join('/')}.json`
const day = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10)
async function readBlob(pathname) {
  try {
    const r = await get(pathname, { access: 'private', useCache: false })
    if (!r || r.statusCode !== 200) return null
    return JSON.parse(await new Response(r.stream).text())
  } catch { return null }
}
async function readCollection(ns, s) {
  const prefix = `db/${ENV}/${ns}/${s.join('/')}/`
  const blobs = []
  let cursor
  do {
    const r = await list({ prefix, cursor, limit: 1000 })
    for (const b of r.blobs) { const rest = b.pathname.slice(prefix.length); if (!rest.includes('/') && rest.endsWith('.json')) blobs.push(b) }
    cursor = r.hasMore ? r.cursor : undefined
  } while (cursor)
  const docs = await Promise.all(blobs.map(async b => {
    const v = await readBlob(b.pathname)
    return v ? { id: b.pathname.slice(prefix.length, -5), data: v.data, t: v.t } : null
  }))
  return docs.filter(Boolean)
}
export default async function handler(req, res) {
  try {
    const team = signedIn(req)
    if (req.method === 'GET') {
      const u = new URL(req.url, 'http://x'), ns = u.searchParams.get('ns'), s = parts(ns, u.searchParams.get('path'))
      if (!s) return send(res, 400, { error: 'path' })
      if (!team) {
        const pub = PUBLIC[ns]
        if (!pub || s.length !== 1 || !pub.read.includes(s[0])) return send(res, 401, { error: 'signin' })
        const ck = ns + '/' + s[0], hit = CACHE.get(ck)
        let docs
        if (hit && Date.now() - hit.t < 30000) docs = hit.docs
        else { docs = await readCollection(ns, s); CACHE.set(ck, { t: Date.now(), docs }) }
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=60')
        res.setHeader('X-Robots-Tag', 'noindex, nofollow')
        return res.end(JSON.stringify({ docs }))
      }
      if (s.length % 2 === 1) return send(res, 200, { docs: await readCollection(ns, s) })
      const v = await readBlob(key(ns, s))
      return send(res, 200, v ? { exists: true, data: v.data, t: v.t } : { exists: false })
    }
    if (req.method === 'POST') {
      if (!sameOrigin(req)) return send(res, 403, { error: 'origin' })
      const { ns, path, op, data } = await body(req, team ? 4000000 : 8000)
      const s = parts(ns, path)
      if (!s || s.length % 2) return send(res, 400, { error: 'path' })
      if (!team) {
        const pub = PUBLIC[ns]
        if (!pub || s.length !== 2 || !pub.write.includes(s[0]) || !VID.test(s[1]) || op !== 'set') return send(res, 401, { error: 'signin' })
        CACHE.delete(ns + '/' + s[0])
      }
      const k = key(ns, s)
      const prev = await readBlob(k)
      if (prev) { try { await put(`backup/${ENV}/${day()}/${k}`, JSON.stringify(prev), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: false }) } catch {} }
      if (op === 'delete') { try { await del(k) } catch {} return send(res, 200, { ok: true }) }
      if (!data || typeof data !== 'object' || Array.isArray(data)) return send(res, 400, { error: 'data' })
      let next = data
      if (op === 'update' || op === 'merge') {
        if (op === 'update' && !prev) return send(res, 404, { error: 'missing' })
        next = { ...(prev && prev.data || {}) }
        for (const [f, v] of Object.entries(data)) {
          const ks = f.split('.'); let o = next
          for (let i = 0; i < ks.length - 1; i++) { o[ks[i]] = (o[ks[i]] && typeof o[ks[i]] === 'object') ? { ...o[ks[i]] } : {}; o = o[ks[i]] }
          if (v && v.__op === 'delete') delete o[ks.at(-1)]; else o[ks.at(-1)] = v
        }
      } else if (op !== 'set') return send(res, 400, { error: 'op' })
      const t = Date.now()
      await put(k, JSON.stringify({ data: next, t }), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true })
      return send(res, 200, { ok: true, t })
    }
    send(res, 405, { error: 'method' })
  } catch (e) { send(res, e.status || 500, { error: 'server' }) }
}

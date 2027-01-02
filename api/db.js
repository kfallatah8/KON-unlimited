// Shared team data (leads tracking, weekly reports, saved opportunities). One private JSON blob per collection.
// Every save is conditional on the version it read: when two people save in the same second, the second one reads again and adds to the first
// instead of writing over it. A failed read never turns into an empty collection.
import { put, get } from '@vercel/blob'
import { GATE_ON, valid, mac } from './_gate.js'
const OK = new Set(['leads', 'leads_custom', 'weekly', 'analyses', 'kpis', 'models', 'tests', 'eco', 'method', 'wclaims'])
const PULSE = new Set(['leads', 'leads_custom'])   // what the phone widget counts: served without names or notes to a reader with no team cookie
const ENV = process.env.VERCEL_ENV === 'production' ? 'prod' : 'preview'
const P = c => `team-db/${ENV}/${c}.json`
// Daily safety copy: the first save of each day (KSA date) keeps that collection's state from before the save.
const B = c => `team-db/backup/${ENV}/${new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10)}/${c}.json`
const JSONB = { access: 'private', contentType: 'application/json', addRandomSuffix: false }
async function read(c) {
  const r = await get(P(c), { access: 'private', useCache: false })
  if (!r) return { docs: {}, etag: null }
  if (r.statusCode !== 200 || !r.stream) throw new Error('read ' + r.statusCode)
  const docs = JSON.parse(await new Response(r.stream).text())
  if (!docs || typeof docs !== 'object' || Array.isArray(docs)) throw new Error('shape')
  return { docs, etag: r.blob?.etag || null }
}
async function body(req) { let s = ''; for await (const ch of req) { s += ch; if (s.length > 300000) throw new Error('big') } return JSON.parse(s || '{}') }
const send = (res, code, o) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(o)) }
const nap = ms => new Promise(r => setTimeout(r, ms))
const BACKED = new Set()   // daily copies this running instance has already seen to, so a save does not ask the store twice
// Two people logging on the same client: the newest move sets the stage, and the history keeps both of their lines.
function mergeLead(old, data) {
  if (!old || !Array.isArray(old.log) || !Array.isArray(data.log)) return data
  const seen = new Set(), log = []
  for (const m of [...data.log, ...old.log]) { if (!m || typeof m !== 'object') continue; const k = [m.at, m.st, m.byName, m.note].join('|'); if (seen.has(k)) continue; seen.add(k); log.push(m) }
  log.sort((a, b) => (+b.at || 0) - (+a.at || 0))
  // the stage follows the newest move by its own time, so a save that waited on a phone with no network cannot push a client back a stage
  const top = (+old.at || 0) > (+data.at || 0) ? old : data
  return { ...top, n: data.n || old.n, log: log.slice(0, 12) }
}
const pulse = docs => Object.fromEntries(Object.entries(docs).map(([id, d], i) => {
  const o = d && typeof d === 'object' ? d : {}
  return [mac('id:' + id).slice(0, 10), { st: o.st || '', at: +o.at || 0, next: o.next || '', log: Array.isArray(o.log) ? o.log.map(m => ({ st: m?.st || '', at: +m?.at || 0 })) : undefined }]
}))
export default async function handler(req, res) {
  try {
    const team = !GATE_ON || valid(req)
    if (req.method === 'GET') {
      const c = new URL(req.url, 'http://x').searchParams.get('c')
      if (!OK.has(c)) return send(res, 400, { error: 'collection' })
      if (!team && !PULSE.has(c)) return send(res, 401, { error: 'code' })
      let r; try { r = await read(c) } catch { return send(res, 503, { error: 'read' }) }
      return send(res, 200, { docs: team ? r.docs : pulse(r.docs) })
    }
    if (req.method === 'POST') {
      if (!team) return send(res, 401, { error: 'code' })
      const o = req.headers.origin, h = req.headers['x-forwarded-host'] || req.headers.host
      if (o && h && new URL(o).host !== h) return send(res, 403, { error: 'origin' })
      const { c, op, id, data } = await body(req)
      if (!OK.has(c) || !/^[\w؀-ۿ-]{1,100}$/.test(String(id || ''))) return send(res, 400, { error: 'bad' })
      if (op !== 'delete' && !(op === 'set' && data && typeof data === 'object')) return send(res, 400, { error: 'op' })
      let backed = false
      /* the app has already answered the person from the device, so this can take its time: up to 24 tries inside 20 seconds;
         after that the device is told "busy", keeps the save and sends it again by itself */
      for (let n = 0, t0 = Date.now(); n < 24 && Date.now() - t0 < 20000; n++) {
        if (n) await nap(40 + Math.random() * 120 * n)
        let cur; try { cur = await read(c) } catch { continue }
        const all = cur.docs
        if (cur.etag && !backed && !BACKED.has(B(c))) { backed = true; try { await put(B(c), JSON.stringify(all), { ...JSONB, allowOverwrite: false }) } catch {} BACKED.add(B(c)) }
        if (op === 'delete') delete all[id]
        else all[id] = c === 'leads' ? mergeLead(all[id], data) : data
        try {
          await put(P(c), JSON.stringify(all), cur.etag ? { ...JSONB, allowOverwrite: true, ifMatch: cur.etag } : { ...JSONB, allowOverwrite: false })
          return send(res, 200, { ok: true, tries: n + 1 })
        } catch (e) { /* someone saved in between, or the store hiccuped: read again and add this save on top */ }
      }
      return send(res, 503, { error: 'busy' })
    }
    send(res, 405, { error: 'method' })
  } catch (e) { send(res, 500, { error: 'server' }) }
}

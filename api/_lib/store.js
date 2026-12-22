// Lead storage for the investor campaign landing (kon-qiraa).
// Private Vercel Blob store kon-qiraa-leads. Env: BLOB_READ_WRITE_TOKEN, LEADS_KEY, NTFY_TOPIC.
import { put, list, get } from '@vercel/blob'

const env = (k) => process.env[k]
const PROD = env('VERCEL_ENV') === 'production'
export const LEADS = PROD ? 'leads/' : 'preview-leads/'
export const STATUS = PROD ? 'status/' : 'preview-status/'
const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '')
const arr = (v, n) => (Array.isArray(v) ? v.slice(0, 12).map((x) => clip(x, n)).filter(Boolean) : [])

export function clean(b) {
  if (!b || typeof b !== 'object' || b.website) return null // honeypot
  const lead = {
    who: clip(b.who, 80), assets: arr(b.assets, 60), size: clip(b.size, 60), city: clip(b.city, 80),
    goals: arr(b.goals, 80), question: clip(b.question, 800),
    name: clip(b.name, 120), org: clip(b.org, 160), role: clip(b.role, 120),
    phone: clip(b.phone, 30).replace(/[^\d+]/g, ''), email: clip(b.email, 160), time: clip(b.time, 40),
    score: Number.isFinite(+b.score) ? +b.score : null,
    angle: clip(b.angle, 8), utm: clip(b.utm, 400), clid: clip(b.clid, 200), ref: clip(b.ref, 300), page: clip(b.page, 300),
  }
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) lead.email = ''
  if (!lead.name || lead.phone.replace(/\D/g, '').length < 9) return null
  return lead
}

export async function store(lead) {
  const at = new Date()
  const id = `${at.toISOString().replace(/[-:.TZ]/g, '').slice(0, 14)}-${Math.random().toString(36).slice(2, 7)}`
  const rec = { id, at: at.toISOString(), ...lead }
  await put(`${LEADS}${id}.json`, JSON.stringify(rec), { access: 'private', contentType: 'application/json', addRandomSuffix: false })
  return rec
}

async function readJson(pathname) {
  try {
    const r = await get(pathname, { access: 'private', useCache: false })
    if (!r || r.statusCode !== 200) return null
    return JSON.parse(await new Response(r.stream).text())
  } catch { return null }
}

async function listAll(prefix) {
  const all = []; let cursor
  do { const p = await list({ prefix, cursor, limit: 1000 }); all.push(...p.blobs); cursor = p.hasMore ? p.cursor : undefined } while (cursor && all.length < 5000)
  return all
}

export async function readAll() {
  const [lb, sb] = await Promise.all([listAll(LEADS), listAll(STATUS)])
  lb.sort((a, b) => (a.pathname < b.pathname ? 1 : -1))
  const [leads, stats] = await Promise.all([
    Promise.all(lb.slice(0, 600).map((x) => readJson(x.pathname))),
    Promise.all(sb.map((x) => readJson(x.pathname))),
  ])
  const st = {}; stats.filter(Boolean).forEach((s) => { st[s.id] = s })
  return leads.filter(Boolean).map((l) => ({ ...l, st: st[l.id] || null }))
}

export async function setStatus(s) {
  const rec = { id: clip(s.id, 40), status: clip(s.status, 20), fee: clip(String(s.fee ?? ''), 20), note: clip(s.note, 600), at: new Date().toISOString() }
  if (!/^[\d]{14}-[a-z0-9]+$/.test(rec.id)) throw new Error('bad id')
  await put(`${STATUS}${rec.id}.json`, JSON.stringify(rec), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true })
  return rec
}

export async function alert(rec, origin) {
  const topic = env('NTFY_TOPIC'); if (!topic) return 'off'
  const msg = [rec.who, rec.org, rec.role, rec.size, (rec.goals || []).join(' + '), rec.phone].filter(Boolean).join(' · ')
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 6000)
  try {
    const r = await fetch('https://ntfy.sh/', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, title: `KON investor lead: ${rec.name}`, message: msg, priority: 5, tags: ['moneybag'], click: `${origin}/leads` }) })
    return r.ok ? 'sent' : `http ${r.status}`
  } catch (e) { return 'fail' } finally { clearTimeout(t) }
}

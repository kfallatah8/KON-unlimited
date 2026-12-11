// Serves every KON page from encrypted files in b/ (AES-256-GCM; key in env HUB_KEY), so the public repo only ever holds ciphertext.
// Team pages need the team code (cookie set by /api/login). Pages marked public open for anyone with the link. Nothing is indexed.
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { signedIn } from './_auth.js'
// b/core.bin holds shared files + manifest; each page lives in its own b/<id>.bin, decrypted only when opened.
const KEY = () => Buffer.from(process.env.HUB_KEY, 'hex')
export function open(name) {
  const b = fs.readFileSync(path.join(process.cwd(), 'b', name + '.bin'))
  const d = crypto.createDecipheriv('aes-256-gcm', KEY(), b.subarray(0, 12))
  d.setAuthTag(b.subarray(12, 28))
  return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'))
}
let FILES, MAN
const PAGES = new Map()
function load() {
  if (FILES) return
  FILES = open('core')
  MAN = JSON.parse(FILES['_manifest.json'])
}
function page(slug) {
  const pg = MAN.pages[slug]
  if (!pg.f) return FILES
  if (!PAGES.has(slug)) { if (PAGES.size > 12) PAGES.delete(PAGES.keys().next().value); PAGES.set(slug, open(pg.f)) }
  return PAGES.get(slug)
}
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', pdf: 'application/pdf', woff2: 'font/woff2', glb: 'model/gltf-binary', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', txt: 'text/plain; charset=utf-8' }
function out(res, name, f, cache) {
  res.setHeader('Content-Type', TYPES[name.split('.').pop().toLowerCase()] || 'application/octet-stream')
  res.setHeader('Cache-Control', cache)
  if (f.startsWith('b64:')) {
    const i = f.indexOf('|'), fn = f.slice(4, i)
    if (fn) res.setHeader('Content-Disposition', "attachment; filename*=UTF-8''" + encodeURIComponent(fn))
    return res.end(Buffer.from(f.slice(i + 1), 'base64'))
  }
  res.end(f)
}
export default function handler(req, res) {
  load()
  const u = new URL(req.url, 'http://x')
  const p = decodeURIComponent((u.searchParams.get('p') || '').replace(/^\/+|\/+$/g, ''))
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
  res.setHeader('Referrer-Policy', 'same-origin')
  if (p === 'robots.txt') { res.setHeader('Content-Type', 'text/plain'); return res.end('User-agent: *\nDisallow: /\n') }
  if (p.startsWith('_k/') && FILES[p] != null) return out(res, p, FILES[p], 'public, max-age=300')
  const [slug, ...rest] = (p || 'home').split('/')
  const pg = MAN.pages[slug]
  if (!pg) { res.statusCode = 404; return out(res, 'x.html', FILES['_k/404.html'], 'no-store') }
  const team = pg.access !== 'public'
  if (team && !signedIn(req)) {
    if (rest.length) { res.statusCode = 401; return res.end('Sign in first') }
    res.statusCode = 401
    return out(res, 'x.html', FILES['_k/login.html'], 'no-store')
  }
  const key = rest.length ? `a/${slug}/${rest.join('/')}` : `p/${slug}.html`
  const f = page(slug)[key]
  if (f == null) { res.statusCode = 404; return out(res, 'x.html', FILES['_k/404.html'], 'no-store') }
  out(res, key, f, team ? 'private, no-store' : 'public, max-age=60')
}

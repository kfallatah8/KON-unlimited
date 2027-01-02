// Serves the playbook, kept out of search engines. Its files live in bundle.enc (AES-256-GCM) and are decrypted here.
// With PLAYBOOK_GATE=1 a device first enters the team code once (see _gate.js); without it the link stays open as before.
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { allowed } from './_gate.js'
import { GATE_PAGE } from './_gatepage.js'
let FILES
function files() {
  if (FILES) return FILES
  const b = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'bundle.enc'), 'utf8'))
  const k = Buffer.from((process.env.PLAYBOOK_KEY_V2 || process.env.PLAYBOOK_KEY), 'hex')
  const d = crypto.createDecipheriv('aes-256-gcm', k, Buffer.from(b.iv, 'base64'))
  d.setAuthTag(Buffer.from(b.tag, 'base64'))
  FILES = JSON.parse(Buffer.concat([d.update(Buffer.from(b.data, 'base64')), d.final()]).toString('utf8'))
  return FILES
}
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8' }
export default function handler(req, res) {
  const u = new URL(req.url, 'http://x')
  let p = (u.searchParams.get('p') || '').replace(/^\/+/, '')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  res.setHeader('Cache-Control', 'private, no-store')
  if (p === 'robots.txt') { res.setHeader('Content-Type', 'text/plain'); return res.end('User-agent: *\nDisallow: /\n') }
  if (!p || !p.includes('.')) p = 'index.html'
  if (!allowed(req)) {
    // 401 keeps the code screen out of the phone's saved copy of the app
    res.statusCode = 401
    if (p.endsWith('.html')) { res.setHeader('Content-Type', TYPES.html); return res.end(GATE_PAGE) }
    res.setHeader('Content-Type', 'text/plain; charset=utf-8'); return res.end('team code needed')
  }
  const f = files()[p]
  if (f == null) { res.statusCode = 404; return res.end('Not found') }
  res.setHeader('Content-Type', TYPES[p.split('.').pop()] || 'text/plain; charset=utf-8')
  // scripts carry the build id in ?v=, so the phone can keep them; the page itself is always fetched fresh
  if (p !== 'index.html' && u.searchParams.get('v')) res.setHeader('Cache-Control', 'private, max-age=31536000, immutable')
  res.end(f)
}

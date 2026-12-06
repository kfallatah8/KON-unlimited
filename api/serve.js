// Serves the playbook (open to anyone with the link, kept out of search engines). Its files live in bundle.enc (AES-256-GCM) and are decrypted here.
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
let FILES
function files() {
  if (FILES) return FILES
  const b = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'bundle.enc'), 'utf8'))
  const k = Buffer.from(process.env.PLAYBOOK_KEY, 'hex')
  const d = crypto.createDecipheriv('aes-256-gcm', k, Buffer.from(b.iv, 'base64'))
  d.setAuthTag(Buffer.from(b.tag, 'base64'))
  FILES = JSON.parse(Buffer.concat([d.update(Buffer.from(b.data, 'base64')), d.final()]).toString('utf8'))
  return FILES
}
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }
export default function handler(req, res) {
  const u = new URL(req.url, 'http://x')
  let p = (u.searchParams.get('p') || '').replace(/^\/+/, '')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  res.setHeader('Cache-Control', 'private, no-store')
  if (p === 'robots.txt') { res.setHeader('Content-Type', 'text/plain'); return res.end('User-agent: *\nDisallow: /\n') }
  if (!p || !p.includes('.')) p = 'index.html'
  const f = files()[p]
  if (f == null) { res.statusCode = 404; return res.end('Not found') }
  res.setHeader('Content-Type', TYPES[p.split('.').pop()] || 'text/plain; charset=utf-8')
  // Downloads are stored as "b64:<file name>|<base64>" (contract library Word and PDF files)
  if (f.startsWith('b64:')) {
    const i = f.indexOf('|')
    res.setHeader('Content-Disposition', "attachment; filename*=UTF-8''" + encodeURIComponent(f.slice(4, i)))
    return res.end(Buffer.from(f.slice(i + 1), 'base64'))
  }
  res.end(f)
}

// Serves the playbook (open to anyone with the link, kept out of search engines). Its files live in bundle.enc (AES-256-GCM) and are decrypted here.
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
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
  const f = files()[p]
  if (f == null) { res.statusCode = 404; return res.end('Not found') }
  res.setHeader('Content-Type', TYPES[p.split('.').pop()] || 'text/plain; charset=utf-8')
  // scripts carry the build id in ?v=, so the phone can keep them; the page itself is always fetched fresh
  if (p !== 'index.html' && u.searchParams.get('v')) res.setHeader('Cache-Control', 'private, max-age=31536000, immutable')
  // Entry to the code-locked contracts section (served from «توقيع كُن» through /contracts)
  if (p === 'index.html') return res.end(f)
  res.end(f)
}
const ARTICULATE_BTN = '<a href="/articulate/" id="kon-articulate-btn" title="البلاغة الأكاديمية: مفهوم كل يوم" style="position:fixed;left:14px;bottom:calc(114px + env(safe-area-inset-bottom));z-index:9999;display:inline-flex;align-items:center;gap:7px;padding:10px 14px;border-radius:14px;background:#0E1A1C;color:#fff;font:600 14px/1 system-ui,sans-serif;text-decoration:none;box-shadow:0 10px 30px -10px rgba(0,0,0,.45);border:1px solid rgba(184,150,90,.5)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B8965A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/></svg>البلاغة الأكاديمية</a>'
const ACADEMY_BTN = '<a href="/academy/" id="kon-academy-btn" title="أكاديمية كُن: رحلة ٢٤ ساعة وملفات الفريق" style="position:fixed;left:14px;bottom:calc(64px + env(safe-area-inset-bottom));z-index:9999;display:inline-flex;align-items:center;gap:7px;padding:10px 14px;border-radius:14px;background:#0E1A1C;color:#fff;font:600 14px/1 system-ui,sans-serif;text-decoration:none;box-shadow:0 10px 30px -10px rgba(0,0,0,.45);border:1px solid rgba(184,150,90,.5)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B8965A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l4 6-10 12L2 9zM2 9h20"/></svg>الأكاديمية</a>'
const CONTRACTS_BTN = '<a href="/contracts" id="kon-contracts-btn" title="قسم العقود (برمز)" style="position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:9999;display:inline-flex;align-items:center;gap:7px;padding:10px 14px;border-radius:14px;background:#0E1A1C;color:#fff;font:600 14px/1 system-ui,sans-serif;text-decoration:none;box-shadow:0 10px 30px -10px rgba(0,0,0,.45);border:1px solid rgba(184,150,90,.5)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B8965A" stroke-width="2" stroke-linecap="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>العقود</a>'

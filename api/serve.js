// Serves the playbook. Its files live in bundle.enc (AES-256-GCM); they are decrypted here only for a signed-in team member.
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { authed } from './_auth.js'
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
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8' }
const LOGIN = e => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>دليل فريق كُن</title>
<link href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600;700&family=IBM+Plex+Sans+Arabic:wght@400;600&display=swap" rel="stylesheet">
<style>:root{color-scheme:light dark;--bg:light-dark(#fff,#010d0f);--ink:light-dark(#03181b,#e6f3f1);--mute:light-dark(#4a6466,#97b5b3);--line:light-dark(#d5e2e0,#173539);--teal:light-dark(#0b7d74,#3cc7b8)}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--ink);font:16px/1.7 "IBM Plex Sans Arabic",system-ui,sans-serif;padding:16px}
main{width:100%;max-width:380px}small{color:var(--teal);font-weight:700;letter-spacing:.08em}h1{font-family:"Readex Pro";font-size:30px;margin:4px 0 6px}p{color:var(--mute);margin:0 0 18px}
input{width:100%;font:inherit;font-size:18px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:transparent;color:inherit;text-align:center;letter-spacing:.08em}
button{width:100%;margin-top:10px;font:inherit;font-weight:700;font-size:18px;min-height:52px;border:0;border-radius:12px;background:var(--teal);color:light-dark(#fff,#010d0f);cursor:pointer}.e{color:#c0392b;margin-top:10px}</style></head>
<body><main><small>KON · كُن</small><h1>دليل فريق كُن</h1><p>اكتب كود الفريق اللي وصلك من الإدارة. تدخله مرة وحدة على كل جهاز.</p>
<form method="post" action="/api/login"><input name="code" autocomplete="off" autocapitalize="characters" required aria-label="كود الفريق" inputmode="text" placeholder="••••••••"><button>ادخل</button></form>
${e ? '<p class="e" role="alert">الكود غلط. تأكد منه واكتبه مرة ثانية.</p>' : ''}</main></body></html>`
export default function handler(req, res) {
  const u = new URL(req.url, 'http://x')
  let p = (u.searchParams.get('p') || '').replace(/^\/+/, '')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  res.setHeader('Cache-Control', 'private, no-store')
  if (!authed(req)) {
    if (p && !p.endsWith('.html') && p.includes('.')) { res.statusCode = 401; return res.end() }
    res.setHeader('Content-Type', TYPES.html); return res.end(LOGIN(u.searchParams.get('e')))
  }
  if (!p || !p.includes('.')) p = 'index.html'
  const f = files()[p]
  if (f == null) { res.statusCode = 404; return res.end('Not found') }
  res.setHeader('Content-Type', TYPES[p.split('.').pop()] || 'text/plain; charset=utf-8')
  res.end(f)
}

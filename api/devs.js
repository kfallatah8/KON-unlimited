// /riyadh-devs: Riyadh developer lead lists (website offer + 3D floor plan offer). Team code required (same cookie as the library).
// The page is stored encrypted in devs/devs.bin with its own key (Vercel DEV_KEY). Source lives in the tooling mirror (devs/).
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { signedIn } from './_auth.js'
let PAGE
function page() {
  if (PAGE) return PAGE
  const b = fs.readFileSync(path.join(process.cwd(), 'devs', 'devs.bin'))
  const d = crypto.createDecipheriv('aes-256-gcm', Buffer.from(process.env.DEV_KEY, 'hex'), b.subarray(0, 12))
  d.setAuthTag(b.subarray(12, 28))
  return (PAGE = Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'))
}
const LOGIN = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>كُن · رمز الفريق</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#010D0F;color:#e8f6f3;font:16px/1.6 system-ui,sans-serif}form{width:min(340px,90vw);display:grid;gap:12px;text-align:center}.m{font:700 40px/1 system-ui;color:#5FE3D2}input,button{font:inherit;padding:13px;border-radius:12px;border:1px solid #14363b;background:#06191c;color:inherit;text-align:center}button{background:#12A596;border-color:#12A596;color:#011;font-weight:700}p{color:#8fb2ad;margin:0;font-size:14px}#e{color:#f3a;min-height:1.4em}</style></head>
<body><form id="f"><div class="m">كُن</div><p>اكتب رمز الفريق لفتح قائمة مطوري الرياض</p><input id="c" autocomplete="off" autofocus placeholder="رمز الفريق"><button>ادخل</button><p id="e"></p></form>
<script>f.onsubmit=async e=>{e.preventDefault();const r=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:c.value})});if(r.ok)location.reload();else document.getElementById('e').textContent='الرمز غير صحيح'}</script></body></html>`
export default function handler(req, res) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'private, no-store')
  if (!signedIn(req)) { res.statusCode = 401; return res.end(LOGIN) }
  res.end(page())
}

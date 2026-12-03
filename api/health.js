// Owner check: GET /api/health?code=TEAM_CODE runs a real save + read of shared data and opens the playbook bundle.
import { put, get } from '@vercel/blob'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { codeOk } from './_auth.js'
export default async function handler(req, res) {
  const out = { ok: false }
  res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store')
  if (!codeOk(new URL(req.url, 'http://x').searchParams.get('code'))) { res.statusCode = 401; return res.end('{"error":"code"}') }
  try {
    const stamp = String(Date.now())
    await put('team-db/health.json', JSON.stringify({ stamp }), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true })
    const r = await get('team-db/health.json', { access: 'private', useCache: false })
    out.storage = JSON.parse(await new Response(r.stream).text()).stamp === stamp
  } catch (e) { out.storage = 'error: ' + e.message }
  try {
    const b = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'bundle.enc'), 'utf8'))
    const d = crypto.createDecipheriv('aes-256-gcm', Buffer.from(process.env.PLAYBOOK_KEY, 'hex'), Buffer.from(b.iv, 'base64'))
    d.setAuthTag(Buffer.from(b.tag, 'base64'))
    out.files = Object.keys(JSON.parse(Buffer.concat([d.update(Buffer.from(b.data, 'base64')), d.final()]).toString('utf8')))
  } catch (e) { out.files = 'error: ' + e.message }
  out.ok = out.storage === true && Array.isArray(out.files)
  res.end(JSON.stringify(out))
}

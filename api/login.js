import { COOKIE, token, codeOk } from './_auth.js'
export default async function handler(req, res) {
  if (req.method !== 'POST') { res.statusCode = 405; return res.end() }
  let body = ''
  for await (const ch of req) { body += ch; if (body.length > 2000) break }
  const code = new URLSearchParams(body).get('code')
  await new Promise(r => setTimeout(r, 400)) // slows guessing
  if (!codeOk(code)) { res.statusCode = 303; res.setHeader('Location', '/?e=1'); return res.end() }
  res.statusCode = 303
  res.setHeader('Set-Cookie', `${COOKIE}=${token()}; Path=/; Max-Age=${60 * 60 * 24 * 180}; HttpOnly; Secure; SameSite=Lax`)
  res.setHeader('Location', '/')
  res.end()
}

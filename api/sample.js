// Claude for the pages (replaces the artifact "sample" capability). Goes through Vercel AI Gateway with the project's
// OIDC token, so no API key is stored. Team sign-in required. GET = is it available; POST = one answer.
import { signedIn, sameOrigin, send, body } from './_auth.js'
const MODELS = { quick: 'anthropic/claude-haiku-5.5', default: 'anthropic/claude-sonnet-5.5', complex: 'anthropic/claude-opus-5.5' }
const URL_ = 'https://ai-gateway.vercel.sh/v1/chat/completions'
function auth(req) { return req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY || '' }
export const config = { maxDuration: 300 }
export default async function handler(req, res) {
  if (!signedIn(req)) return send(res, 401, { code: 'not_granted', message: 'sign in' })
  const tk = auth(req)
  // AI_ENABLED=1 is set once the Vercel team has AI Gateway credit (the free tier cannot call Claude models).
  const on = !!tk && process.env.AI_ENABLED === '1'
  if (req.method === 'GET') return send(res, 200, { ok: on, images: true, maxImageBytes: 2400000 })
  if (req.method !== 'POST') return send(res, 405, { error: 'method' })
  if (!sameOrigin(req)) return send(res, 403, { code: 'not_granted' })
  if (!on) return send(res, 503, { code: 'not_granted', message: 'AI is not set up on this site' })
  let q
  try { q = await body(req, 4400000) } catch (e) { return send(res, 413, { code: 'too_large', message: 'image too large' }) }
  const msgs = (Array.isArray(q.input) ? q.input : [{ role: 'user', content: String(q.input || '') }])
    .filter(m => m && (m.role === 'user' || m.role === 'assistant')).map(m => ({ role: m.role, content: String(m.content || '') }))
  if (!msgs.length) return send(res, 400, { code: 'bad_input' })
  const imgs = (q.images || []).filter(s => typeof s === 'string' && /^data:image\/(png|jpe?g|webp|gif);base64,/.test(s)).slice(0, 6)
  const last = msgs[msgs.length - 1]
  if (imgs.length) last.content = [...imgs.map(u => ({ type: 'image_url', image_url: { url: u } })), { type: 'text', text: last.content }]
  const sys = q.json ? 'Answer with one valid JSON value only. No prose, no markdown fences.' : undefined
  const model = MODELS[q.tier] || MODELS.default
  try {
    const r = await fetch(URL_, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: JSON.stringify({ model, max_tokens: Math.min(Number(q.maxTokens) || 16000, 32000), messages: sys ? [{ role: 'system', content: sys }, ...msgs] : msgs })
    })
    const j = await r.json().catch(() => ({}))
    if (!r.ok) {
      const code = r.status === 429 ? 'rate_limited' : (r.status === 401 || r.status === 402 || r.status === 403) ? 'not_granted' : 'upstream'
      return send(res, r.status === 429 ? 429 : 502, { code, message: (j.error && j.error.message) || ('AI ' + r.status) })
    }
    const c = j.choices && j.choices[0]
    return send(res, 200, { text: (c && c.message && c.message.content) || '', truncated: c && c.finish_reason === 'length', modelApplied: model })
  } catch (e) { return send(res, 502, { code: 'upstream', message: 'AI unreachable' }) }
}

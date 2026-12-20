import crypto from 'node:crypto';
export const TOKEN = process.env.BLOB_READ_WRITE_TOKEN;
export const PREFIX = process.env.VERCEL_ENV === 'production' ? 'talent/' : 'preview-talent/';
export function json(res, code, obj) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}
export function okSid(s) { return typeof s === 'string' && /^[a-zA-Z0-9]{16,40}$/.test(s); }
export function okSlug(s) { return typeof s === 'string' && /^[a-z0-9-]{1,40}$/.test(s); }
export function isAdmin(req) {
  const want = process.env.ADMIN_KEY || '';
  const got = String(req.headers['x-key'] || '');
  if (!want || !got) return false;
  const a = crypto.createHash('sha256').update(want).digest();
  const b = crypto.createHash('sha256').update(got).digest();
  return crypto.timingSafeEqual(a, b);
}
export async function readBody(req, limit) {
  const chunks = []; let n = 0;
  for await (const c of req) { n += c.length; if (n > limit) throw Object.assign(new Error('too_large'), { code: 413 }); chunks.push(c); }
  return Buffer.concat(chunks);
}
export async function notify(title, body) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  try {
    await fetch('https://ntfy.sh/' + encodeURIComponent(topic), {
      method: 'POST', body, headers: { Title: 'KON Talent', Tags: 'briefcase' }
    });
  } catch {}
}

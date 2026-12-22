import { put } from '@vercel/blob';
import { json, okSid, readBody, PREFIX, TOKEN } from './_lib/util.js';
const MAX = 4.4 * 1024 * 1024;
export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'method' });
  const u = new URL(req.url, 'http://x');
  const sid = u.searchParams.get('sid'), q = u.searchParams.get('q') || '';
  if (!okSid(sid) || !/^[a-zA-Z0-9_]{1,60}$/.test(q)) return json(res, 400, { error: 'bad_params' });
  const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (!/^audio\/(webm|mp4|ogg|mpeg|aac|x-m4a|wav)$/.test(type)) return json(res, 415, { error: 'type' });
  let buf;
  try { buf = await readBody(req, MAX); } catch (e) { return json(res, e.code || 400, { error: e.message }); }
  if (buf.length < 200) return json(res, 400, { error: 'empty' });
  const ext = type.includes('mp4') || type.includes('m4a') || type.includes('aac') ? 'm4a' : type.split('/')[1];
  const pathname = `${PREFIX}junior-journal/${sid}/voice/${q}-${Date.now().toString(36)}.${ext}`;
  try {
    const r = await put(pathname, buf, { access: 'private', contentType: type, token: TOKEN, addRandomSuffix: true });
    return json(res, 200, { ok: true, pathname: r.pathname, size: buf.length, type });
  } catch (e) { console.error('jr_voice', e && e.message); return json(res, 500, { error: 'store' }); }
}

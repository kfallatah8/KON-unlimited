import { put } from '@vercel/blob';
import { json, okSid, okSlug, readBody, PREFIX, TOKEN } from './_lib/util.js';
const MAX = 4.4 * 1024 * 1024;
const FIELDS = new Set(['cv', 'id', 'certs', 'samples', 'letters', 'photo', 'other']);
const TYPES = /^(application\/pdf|image\/(jpeg|png|webp|heic|heif)|application\/msword|application\/vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|spreadsheetml\.sheet|presentationml\.presentation)|application\/vnd\.ms-(excel|powerpoint))$/;
export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'method' });
  const url = new URL(req.url, 'http://x');
  const sid = url.searchParams.get('sid'), slug = url.searchParams.get('slug'), field = url.searchParams.get('field');
  if (!okSid(sid) || !okSlug(slug) || !FIELDS.has(field)) return json(res, 400, { error: 'bad_params' });
  const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (!TYPES.test(type)) return json(res, 415, { error: 'type' });
  let name = 'file';
  try { name = decodeURIComponent(String(req.headers['x-filename'] || 'file')); } catch {}
  const safe = name.normalize('NFKC').replace(/[^\p{L}\p{N}._ -]/gu, '').replace(/\s+/g, '-').slice(-80) || 'file';
  let buf;
  try { buf = await readBody(req, MAX); } catch (e) { return json(res, e.code || 400, { error: e.message }); }
  if (!buf.length) return json(res, 400, { error: 'empty' });
  const pathname = `${PREFIX}${slug}/${sid}/files/${field}-${Date.now().toString(36)}-${safe}`;
  try {
    const r = await put(pathname, buf, { access: 'private', contentType: type, token: TOKEN, addRandomSuffix: true });
    return json(res, 200, { ok: true, pathname: r.pathname, size: buf.length, name, type });
  } catch (e) {
    console.error('upload_failed', e && e.message);
    return json(res, 500, { error: 'store' });
  }
}

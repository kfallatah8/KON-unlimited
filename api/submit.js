import { put } from '@vercel/blob';
import { cfgFor } from './_lib/cfg.js';
import { json, okSid, okSlug, readBody, PREFIX, TOKEN, notify } from './_lib/util.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'method' });
  let data;
  try { data = JSON.parse((await readBody(req, 200 * 1024)).toString('utf8')); } catch { return json(res, 400, { error: 'bad_json' }); }
  const { sid, slug, answers, files, hp } = data || {};
  if (hp) return json(res, 200, { ok: true });
  if (!okSid(sid) || !okSlug(slug) || typeof answers !== 'object' || !answers) return json(res, 400, { error: 'bad_params' });
  const c = cfgFor(slug);
  const clean = {};
  for (const [k, v] of Object.entries(answers).slice(0, 80)) {
    if (!/^[a-zA-Z0-9_]{1,40}$/.test(k)) continue;
    clean[k] = Array.isArray(v) ? v.slice(0, 30).map(x => String(x).slice(0, 200)) : String(v ?? '').slice(0, 6000);
  }
  const fl = Array.isArray(files) ? files.slice(0, 40).filter(f => f && typeof f.pathname === 'string' && f.pathname.startsWith(`${PREFIX}${slug}/${sid}/files/`))
    .map(f => ({ field: String(f.field || ''), name: String(f.name || '').slice(0, 120), pathname: f.pathname, size: Number(f.size) || 0, type: String(f.type || '') })) : [];
  const record = {
    v: 1, sid, slug, invited: c.invited, role: c.role, round: c.round,
    submittedAt: new Date().toISOString(),
    ua: String(req.headers['user-agent'] || '').slice(0, 200),
    answers: clean, files: fl
  };
  try {
    await put(`${PREFIX}${slug}/${sid}/submission.json`, JSON.stringify(record, null, 1), { access: 'private', contentType: 'application/json', token: TOKEN, allowOverwrite: true });
  } catch (e) {
    console.error('submit_failed', e && e.message);
    return json(res, 500, { error: 'store' });
  }
  await notify('KON Talent: new submission', `${clean.nameAr || clean.nameEn || slug} · ${c.role} · ${fl.length} files`);
  return json(res, 200, { ok: true, at: record.submittedAt });
}

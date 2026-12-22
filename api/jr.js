import { put, list, get } from '@vercel/blob';
import { json, okSid, readBody, isAdmin, PREFIX, TOKEN, notify } from './_lib/util.js';
// Junior's open journal: autosaved answers + voice notes, one file per device session
const BASE = `${PREFIX}junior-journal/`;
function clean(v, depth = 0) {
  if (depth > 4) return null;
  if (typeof v === 'string') return v.slice(0, 60000);
  if (typeof v === 'number' || typeof v === 'boolean') return v;
  if (Array.isArray(v)) return v.slice(0, 200).map(x => clean(x, depth + 1));
  if (v && typeof v === 'object') {
    const o = {};
    for (const [k, x] of Object.entries(v).slice(0, 300)) if (/^[a-zA-Z0-9_]{1,40}$/.test(k)) o[k] = clean(x, depth + 1);
    return o;
  }
  return null;
}
async function readJson(pathname) {
  const r = await get(pathname, { access: 'private', token: TOKEN, useCache: false });
  if (!r || r.statusCode !== 200) return null;
  return JSON.parse(await new Response(r.stream).text());
}
export default async function handler(req, res) {
  if (req.method === 'GET') {
    if (!isAdmin(req)) return json(res, 401, { error: 'key' });
    const paths = []; let cursor;
    do {
      const r = await list({ prefix: BASE, cursor, limit: 1000, token: TOKEN });
      for (const b of r.blobs) if (b.pathname.endsWith('/journal.json')) paths.push(b.pathname);
      cursor = r.hasMore ? r.cursor : undefined;
    } while (cursor);
    const items = (await Promise.all(paths.map(p => readJson(p).catch(() => null)))).filter(Boolean);
    items.sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)));
    return json(res, 200, { ok: true, items });
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'method' });
  let d;
  try { d = JSON.parse((await readBody(req, 900 * 1024)).toString('utf8')); } catch (e) { return json(res, e.code || 400, { error: 'bad_json' }); }
  if (!d || !okSid(d.sid)) return json(res, 400, { error: 'bad_params' });
  const voices = Array.isArray(d.voices) ? d.voices.slice(0, 500).filter(v => v && typeof v.pathname === 'string' && v.pathname.startsWith(`${BASE}${d.sid}/voice/`))
    .map(v => ({ q: String(v.q || '').slice(0, 60), pathname: v.pathname, sec: Number(v.sec) || 0, at: String(v.at || '').slice(0, 40), type: String(v.type || '').slice(0, 60) })) : [];
  const rec = {
    v: 1, sid: d.sid, stage: d.stage === 'final' ? 'final' : 'draft',
    savedAt: new Date().toISOString(), startedAt: String(d.startedAt || '').slice(0, 40),
    ua: String(req.headers['user-agent'] || '').slice(0, 200),
    answers: clean(d.answers || {}), songs: clean(Array.isArray(d.songs) ? d.songs : []), voices
  };
  try {
    await put(`${BASE}${d.sid}/journal.json`, JSON.stringify(rec), { access: 'private', contentType: 'application/json', token: TOKEN, allowOverwrite: true });
  } catch (e) { console.error('jr_save', e && e.message); return json(res, 500, { error: 'store' }); }
  if (rec.stage === 'final' && d.notify) await notify('Junior journal', `Junior sent his answers · ${voices.length} voice notes`);
  return json(res, 200, { ok: true, at: rec.savedAt });
}

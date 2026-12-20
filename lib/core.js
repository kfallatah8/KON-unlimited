// KON Sign business logic.
import * as S from './store.js';
import { now, sha256, rid, token, hashKey, clean, normPhone, clientInfo, seal, verifySeal, canonical, hmac, maskName, riyadh, device } from './util.js';
import { inspect, buildFinal } from './pdf.js';

export const err = (status, message, code) => Object.assign(new Error(message), { status, code });
const FIELD_TYPES = ['signature', 'initials', 'name', 'date', 'text', 'checkbox', 'attach'];
const MAX_PDF = 4 * 1024 * 1024;

// ---------- workspaces & auth ----------
export async function bootstrap() {
  if (await S.getJSON('sys/bootstrap.json')) throw err(403, 'already bootstrapped');
  const ws = await createWorkspaceRaw({ id: 'kon', name: 'كُن أنليميتد', nameEn: 'KON Unlimited', color: '#12A596', super: true, sector: 'consulting' });
  await S.putJSON('sys/bootstrap.json', { at: now() }, { overwrite: false });
  return ws;
}
async function createWorkspaceRaw(p) {
  const id = p.id || 'w' + rid(8).toLowerCase();
  if (await S.getJSON(`ws/${id}/profile.json`)) throw err(409, 'workspace exists');
  const profile = { id, name: clean(p.name, 120), nameEn: clean(p.nameEn, 120), color: /^#[0-9a-f]{6}$/i.test(p.color || '') ? p.color : '#12A596', logo: '', super: !!p.super, sector: clean(p.sector, 40), contactPhone: normPhone(p.contactPhone), createdAt: now(), defaults: { expiresDays: 14 }, webhook: null, parent: p.parent || null };
  await S.putJSON(`ws/${id}/profile.json`, profile, { overwrite: false });
  await S.putJSON(`ws/${id}/index.json`, { items: [] }, { overwrite: true });
  const adminKey = 'ksa_' + token(24);
  await S.putJSON(`auth/admin/${hashKey(adminKey)}.json`, { ws: id, createdAt: now() }, { overwrite: false });
  await S.update(`ws/${id}/keys.json`, (k) => ({ ...(k || { api: [] }), admin: [{ id: rid(6), last4: adminKey.slice(-4), createdAt: now(), hash: hashKey(adminKey) }] }));
  return { profile, adminKey };
}
export async function createWorkspace(actor, p) {
  if (!actor.profile.super) throw err(403, 'غير مسموح');
  if (!clean(p.name)) throw err(400, 'اسم الجهة مطلوب');
  const r = await createWorkspaceRaw({ ...p, id: undefined, super: false, parent: actor.ws });
  await S.update('sys/workspaces.json', (l) => ({ items: [{ id: r.profile.id, name: r.profile.name, sector: r.profile.sector, createdAt: r.profile.createdAt }, ...((l && l.items) || [])] }));
  return r;
}
export async function listWorkspaces(actor) {
  if (!actor.profile.super) throw err(403, 'غير مسموح');
  const l = (await S.getJSON('sys/workspaces.json')) || { items: [] };
  const out = [];
  for (const w of l.items) { const idx = (await S.getJSON(`ws/${w.id}/index.json`)) || { items: [] }; out.push({ ...w, envelopes: idx.items.length, completed: idx.items.filter((x) => x.status === 'completed').length }); }
  return out;
}
export async function rotateAdminKey(actor) {
  const adminKey = 'ksa_' + token(24);
  const keys = (await S.getJSON(`ws/${actor.ws}/keys.json`)) || {};
  for (const k of keys.admin || []) await S.del(`auth/admin/${k.hash}.json`);
  await S.putJSON(`auth/admin/${hashKey(adminKey)}.json`, { ws: actor.ws, createdAt: now() }, { overwrite: false });
  await S.update(`ws/${actor.ws}/keys.json`, (k) => ({ ...(k || {}), admin: [{ id: rid(6), last4: adminKey.slice(-4), createdAt: now(), hash: hashKey(adminKey) }] }));
  return { adminKey };
}
export async function authAdmin(req) {
  const key = String(req.headers['x-kon-key'] || '').trim();
  if (!key) throw err(401, 'مطلوب مفتاح الدخول');
  const a = await S.getJSON(`auth/admin/${hashKey(key)}.json`);
  if (!a) throw err(401, 'مفتاح الدخول غير صحيح');
  const profile = await S.getJSON(`ws/${a.ws}/profile.json`);
  if (!profile) throw err(401, 'الجهة غير موجودة');
  return { ws: a.ws, profile, via: 'app' };
}
export async function authApi(req) {
  const h = String(req.headers.authorization || '');
  const key = h.startsWith('Bearer ') ? h.slice(7).trim() : String(req.headers['x-api-key'] || '').trim();
  if (!key) throw err(401, 'missing API key');
  const a = await S.getJSON(`auth/api/${hashKey(key)}.json`);
  if (!a) throw err(401, 'invalid API key');
  const profile = await S.getJSON(`ws/${a.ws}/profile.json`);
  return { ws: a.ws, profile, via: 'api', keyId: a.id };
}
export function publicProfile(p) { return { id: p.id, name: p.name, nameEn: p.nameEn, color: p.color, logo: p.logo || '', sector: p.sector || '' }; }
export async function me(actor) {
  const keys = (await S.getJSON(`ws/${actor.ws}/keys.json`)) || {};
  return { profile: { ...actor.profile, webhook: actor.profile.webhook ? { url: actor.profile.webhook.url, hasSecret: true } : null }, api: (keys.api || []).map(({ hash, ...k }) => k) };
}
export async function updateWs(actor, p) {
  return S.update(`ws/${actor.ws}/profile.json`, (cur) => {
    const n = { ...cur };
    if (p.name !== undefined) n.name = clean(p.name, 120) || cur.name;
    if (p.nameEn !== undefined) n.nameEn = clean(p.nameEn, 120);
    if (p.color && /^#[0-9a-f]{6}$/i.test(p.color)) n.color = p.color;
    if (p.logo !== undefined) { if (p.logo && (!/^data:image\/(png|jpeg|svg\+xml|webp);base64,/.test(p.logo) || p.logo.length > 300000)) throw err(400, 'الشعار يجب أن يكون صورة أصغر من 200 كيلوبايت'); n.logo = p.logo || ''; }
    if (p.contactPhone !== undefined) n.contactPhone = normPhone(p.contactPhone);
    if (p.expiresDays) n.defaults = { ...(n.defaults || {}), expiresDays: Math.min(365, Math.max(1, +p.expiresDays || 14)) };
    if (p.webhookUrl !== undefined) {
      if (!p.webhookUrl) n.webhook = null;
      else { if (!/^https:\/\/[^\s]+$/.test(p.webhookUrl)) throw err(400, 'رابط الإشعار يجب أن يبدأ بـ https'); n.webhook = { url: p.webhookUrl.slice(0, 500), secret: cur.webhook?.secret || 'whsec_' + token(18) }; }
    }
    return n;
  });
}
export async function webhookSecret(actor) { const p = await S.getJSON(`ws/${actor.ws}/profile.json`); return { secret: p.webhook?.secret || null }; }
export async function createApiKey(actor, label) {
  const key = 'ksk_' + token(24); const id = rid(6);
  await S.putJSON(`auth/api/${hashKey(key)}.json`, { ws: actor.ws, id, createdAt: now() }, { overwrite: false });
  await S.update(`ws/${actor.ws}/keys.json`, (k) => ({ ...(k || {}), api: [...((k && k.api) || []), { id, label: clean(label, 60) || 'مفتاح ربط', last4: key.slice(-4), createdAt: now(), hash: hashKey(key) }] }));
  return { id, key };
}
export async function revokeApiKey(actor, id) {
  let hash = null;
  await S.update(`ws/${actor.ws}/keys.json`, (k) => { const api = (k?.api || []).filter((x) => { if (x.id === id) { hash = x.hash; return false; } return true; }); return { ...k, api }; });
  if (hash) await S.del(`auth/api/${hash}.json`);
  return { ok: true };
}

// ---------- documents ----------
export async function uploadDoc(actor, buf, name) {
  if (!buf || !buf.length) throw err(400, 'الملف فارغ');
  if (buf.length > MAX_PDF) throw err(413, 'حجم الملف أكبر من 4 ميجابايت. اضغطه ثم أعد رفعه');
  if (buf.slice(0, 5).toString() !== '%PDF-') throw err(400, 'الملف ليس PDF');
  const info = await inspect(buf);
  const id = 'D' + rid(10);
  const meta = { id, name: clean(name, 160) || 'document.pdf', size: buf.length, sha256: sha256(buf), pages: info.pages, at: now() };
  await S.putBytes(`up/${actor.ws}/${id}.pdf`, buf, { contentType: 'application/pdf' });
  await S.putJSON(`up/${actor.ws}/${id}.json`, meta);
  return meta;
}

// ---------- events ----------
async function logEvent(envId, type, extra = {}) {
  const e = { t: now(), type, ...extra };
  await S.putJSON(`env/${envId}/ev/${e.t.replace(/[:.]/g, '-')}-${rid(4)}.json`, e);
  return e;
}
export async function events(envId) {
  const paths = await S.list(`env/${envId}/ev/`);
  const evs = (await Promise.all(paths.map((p) => S.getJSON(p)))).filter(Boolean);
  const PR = { created: 0, sent: 1, viewed: 2, verified: 3, code_failed: 3, consent: 4, signed: 5, declined: 5, completed: 9, webhook: 10 };
  return evs.sort((a, b) => a.t.localeCompare(b.t) || (PR[a.type] ?? 6) - (PR[b.type] ?? 6));
}

// ---------- envelopes ----------
function computeStatus(m) {
  if (['completed', 'declined', 'voided'].includes(m.status)) return m.status;
  if (m.expiresAt && Date.now() > Date.parse(m.expiresAt)) return 'expired';
  return m.status;
}
function summary(m) {
  return { id: m.id, title: m.title, status: computeStatus(m), createdAt: m.createdAt, sentAt: m.sentAt, completedAt: m.completedAt || null, expiresAt: m.expiresAt, value: m.value || 0, ref: m.ref || '', source: m.source, tpl: m.tpl || null, order: m.order,
    signers: m.signers.map((s) => ({ id: s.id, name: s.name, role: s.role || '', phone: s.phone || '', status: s.status, viewedAt: s.viewedAt || null, signedAt: s.signedAt || null, order: s.order, locked: !!s.locked, remindedAt: s.remindedAt || null })) };
}
const reqInfo = (req) => ({ headers: { ...(req?.headers || {}) }, socket: { remoteAddress: req?.socket?.remoteAddress } });
// Run work after the response is sent (Vercel waitUntil); errors are logged, never lost silently.
let _wu = null;
export function defer(promise) {
  const pr = Promise.resolve(promise).catch((e) => console.error('[kon-sign] deferred', e));
  if (process.env.VERCEL) { if (!_wu) _wu = import('@vercel/functions').then((m) => m.waitUntil).catch(() => () => {}); _wu.then((w) => w(pr)); }
  return pr;
}
async function syncIndex(m) {
  // Re-read the envelope so whichever sync runs last always writes the newest state.
  const latest = (await S.getJSON(`env/${m.id}/meta.json`)) || m;
  const sm = summary(latest);
  await S.update(`ws/${m.ws}/index.json`, (idx) => { const items = (idx?.items || []).filter((x) => x.id !== m.id); items.unshift(sm); items.sort((a, b) => b.createdAt.localeCompare(a.createdAt)); return { items: items.slice(0, 5000) }; });
}
function normFields(fields, signerIds, pages) {
  const out = [];
  for (const f of fields || []) {
    const type = FIELD_TYPES.includes(f.type) ? f.type : null; if (!type) continue;
    const signer = signerIds.includes(f.signer) ? f.signer : null; if (!signer) continue;
    const page = Math.max(0, Math.min(pages.length - 1, parseInt(f.page, 10) || 0));
    const n = (v, d) => { v = +v; return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : d; };
    const x = n(f.x, 0.1), y = n(f.y, 0.1), w = Math.max(0.02, Math.min(1 - x, n(f.w, 0.25))), h = Math.max(0.012, Math.min(1 - y, n(f.h, 0.06)));
    out.push({ id: f.id && /^[\w-]{1,20}$/.test(f.id) ? f.id : 'f' + rid(6), signer, type, page, x, y, w, h, required: f.required !== false && type !== 'checkbox' ? true : !!f.required, label: clean(f.label, 60) });
  }
  // every signer must have at least one signature field: add a block at the end of the last page
  const last = pages.length - 1; let slot = 0;
  for (const sid of signerIds) {
    if (!out.some((f) => f.signer === sid && f.type === 'signature')) {
      const col = slot % 2, row = Math.floor(slot / 2);
      out.push({ id: 'f' + rid(6), signer: sid, type: 'signature', page: last, x: col ? 0.08 : 0.56, y: Math.min(0.9, 0.78 - row * 0.1), w: 0.36, h: 0.07, required: true, label: 'التوقيع', auto: true });
      slot++;
    }
  }
  return out;
}

export async function createEnvelope(actor, spec, req) {
  const title = clean(spec.title, 200);
  if (!title) throw err(400, 'عنوان المستند مطلوب');
  let docMeta, pdf;
  let tplMeta = null;
  if (spec.tplId) {
    tplMeta = await S.getJSON(`tpl/${actor.ws}/${spec.tplId}/meta.json`);
    if (!tplMeta) throw err(404, 'القالب غير موجود');
    pdf = (await S.getBytes(`tpl/${actor.ws}/${spec.tplId}/doc.pdf`)).buf; docMeta = tplMeta.doc;
  } else if (spec.docId) {
    docMeta = await S.getJSON(`up/${actor.ws}/${spec.docId}.json`);
    const b = await S.getBytes(`up/${actor.ws}/${spec.docId}.pdf`);
    if (!docMeta || !b) throw err(404, 'الملف غير موجود. أعد رفعه'); pdf = b.buf;
  } else if (spec.pdfBase64) {
    const buf = Buffer.from(String(spec.pdfBase64).replace(/^data:application\/pdf;base64,/, ''), 'base64');
    docMeta = await uploadDoc(actor, buf, spec.fileName || title + '.pdf'); pdf = buf;
  } else throw err(400, 'أرفق ملف PDF أو اختر قالبا');

  const rawSigners = Array.isArray(spec.signers) ? spec.signers.slice(0, 20) : [];
  if (!rawSigners.length) throw err(400, 'أضف طرفا واحدا على الأقل');
  const sequential = spec.order === 'sequential';
  const signers = rawSigners.map((s, i) => {
    const name = clean(s.name, 100); if (!name) throw err(400, `اسم الطرف ${i + 1} مطلوب`);
    const code = String(s.code || '').replace(/\D/g, '').slice(0, 10);
    if (s.code && code.length < 4) throw err(400, `رمز التحقق للطرف ${name} يجب أن يكون 4 أرقام أو أكثر`);
    const id = s.key && tplMeta ? null : null;
    return { id: 'S' + rid(7), key: clean(s.key || s.role || '', 40), name, phone: normPhone(s.phone), email: clean(s.email, 160).toLowerCase(), role: clean(s.role, 60), order: sequential ? (parseInt(s.order, 10) || i + 1) : 1, lang: s.lang === 'en' ? 'en' : 'ar', codeSalt: code ? token(8) : null, codeHint: clean(s.codeHint, 80), token: token(24), status: 'pending', attempts: 0, ...(id ? {} : {}), _code: code };
  });
  for (const s of signers) { if (s._code) s.codeHash = sha256(s.codeSalt + ':' + s._code); delete s._code; }
  // fields: from template roles (by key or index) or explicit
  let fields = spec.fields || [];
  if (tplMeta && !spec.fields) {
    fields = tplMeta.fields.map((f) => { const ri = tplMeta.roles.findIndex((r) => r.key === f.role); const s = signers.find((x) => x.key && x.key === f.role) || signers[ri]; return s ? { ...f, signer: s.id, id: undefined } : null; }).filter(Boolean);
  } else {
    fields = fields.map((f) => { const idx = Number.isInteger(f.signerIndex) ? f.signerIndex : signers.findIndex((s) => s.key && s.key === f.signer); return { ...f, signer: idx >= 0 && signers[idx] ? signers[idx].id : f.signer }; });
  }
  fields = normFields(fields, signers.map((s) => s.id), docMeta.pages);
  const id = 'KS-' + rid(4) + '-' + rid(4);
  const prof = actor.profile;
  const days = Math.min(365, Math.max(1, parseInt(spec.expiresDays, 10) || prof.defaults?.expiresDays || 14));
  const meta = {
    id, ws: actor.ws, title, message: clean(spec.message, 600), status: 'sent', order: sequential ? 'sequential' : 'parallel',
    createdAt: now(), sentAt: now(), expiresAt: new Date(Date.now() + days * 864e5).toISOString(),
    doc: { name: docMeta.name, pages: docMeta.pages, sha256: docMeta.sha256, size: docMeta.size },
    value: Math.max(0, +spec.value || 0), ref: clean(spec.ref, 80), source: actor.via === 'api' ? 'api' : spec.source === 'form' ? 'form' : 'app', tpl: spec.tplId || null,
    redirectUrl: /^https:\/\//.test(spec.redirectUrl || '') ? String(spec.redirectUrl).slice(0, 500) : '', signers, fields, createdBy: actor.via,
    formOf: spec.formOf || null,
  };
  const ci = req ? clientInfo(req) : {};
  // Independent writes go out together (each storage write costs ~1s round trip).
  await Promise.all([
    S.putBytes(`env/${id}/original.pdf`, pdf, { contentType: 'application/pdf' }),
    S.putJSON(`env/${id}/meta.json`, meta).then(() => syncIndex(meta)),
    ...signers.map((s) => S.putJSON(`tok/${sha256(s.token)}.json`, { env: id, signer: s.id })),
    logEvent(id, 'created', { actor: actor.via, ip: ci.ip }),
    new Promise((r) => setTimeout(r, 2)).then(() => logEvent(id, 'sent', { actor: actor.via, ip: ci.ip })),
  ]);
  if (tplMeta) defer(S.update(`tpl/${actor.ws}/${tplMeta.id}/meta.json`, (t) => ({ ...t, uses: (t.uses || 0) + 1, lastUsed: now() })));
  return adminView(meta);
}

function linkFor(s) { return `/s/?t=${s.token}`; }
function adminView(m) {
  return { ...summary(m), message: m.message, doc: m.doc, fields: m.fields, redirectUrl: m.redirectUrl, final: m.final || null, seal: m.seal ? { kid: m.seal.kid, alg: m.seal.alg } : null,
    signers: m.signers.map((s) => ({ id: s.id, name: s.name, role: s.role, phone: s.phone, email: s.email, order: s.order, status: s.status, viewedAt: s.viewedAt || null, signedAt: s.signedAt || null, declinedAt: s.declinedAt || null, reason: s.reason || '', hasCode: !!s.codeHash, codeHint: s.codeHint || '', locked: !!s.locked, link: linkFor(s), ip: s.ip || '', device: s.ua ? device(s.ua) : '', remindedAt: s.remindedAt || null, key: s.key || '' })) };
}
async function loadEnv(actor, id) {
  if (!/^KS-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(String(id))) throw err(404, 'غير موجود');
  const m = await S.getJSON(`env/${id}/meta.json`);
  if (!m || m.ws !== actor.ws) throw err(404, 'غير موجود');
  return m;
}
export async function getEnvelope(actor, id) { const m = await loadEnv(actor, id); return { ...adminView(m), events: await events(id) }; }
export async function listEnvelopes(actor) { const idx = (await S.getJSON(`ws/${actor.ws}/index.json`)) || { items: [] }; return idx.items.map((x) => ({ ...x, status: x.status === 'sent' && x.expiresAt && Date.now() > Date.parse(x.expiresAt) ? 'expired' : x.status })); }

async function mutateEnv(id, fn, { lazyIndex = false } = {}) { const m = await S.update(`env/${id}/meta.json`, fn); if (lazyIndex) defer(syncIndex(m)); else await syncIndex(m); return m; }

export async function voidEnvelope(actor, id, reason, req) {
  const m0 = await loadEnv(actor, id);
  if (['completed', 'voided'].includes(m0.status)) throw err(400, 'لا يمكن إلغاء هذا المستند');
  const m = await mutateEnv(id, (m) => ({ ...m, status: 'voided', voidedAt: now(), voidReason: clean(reason, 300) }));
  await logEvent(id, 'voided', { actor: actor.via, ip: clientInfo(req).ip, reason: clean(reason, 300) });
  fireWebhook(m, 'envelope.voided').catch(() => {});
  return adminView(m);
}
export async function extendEnvelope(actor, id, days, req) {
  const m0 = await loadEnv(actor, id);
  if (['completed', 'voided', 'declined'].includes(m0.status)) throw err(400, 'المستند مغلق');
  const d = Math.min(365, Math.max(1, parseInt(days, 10) || 7));
  const m = await mutateEnv(id, (m) => ({ ...m, expiresAt: new Date(Math.max(Date.now(), Date.parse(m.expiresAt) || 0) + d * 864e5).toISOString() }));
  await logEvent(id, 'extended', { actor: actor.via, ip: clientInfo(req).ip, days: d });
  return adminView(m);
}
export async function remind(actor, id, signerId, req) {
  await loadEnv(actor, id);
  const m = await mutateEnv(id, (m) => ({ ...m, signers: m.signers.map((s) => (s.id === signerId ? { ...s, remindedAt: now() } : s)) }));
  await logEvent(id, 'reminded', { actor: actor.via, ip: clientInfo(req).ip, signer: signerId });
  return adminView(m);
}
export async function resetSigner(actor, id, signerId, req) {
  const m0 = await loadEnv(actor, id);
  const old = m0.signers.find((s) => s.id === signerId); if (!old) throw err(404, 'الطرف غير موجود');
  if (old.status === 'signed') throw err(400, 'هذا الطرف وقع بالفعل');
  const nt = token(24);
  const m = await mutateEnv(id, (m) => ({ ...m, signers: m.signers.map((s) => (s.id === signerId ? { ...s, token: nt, attempts: 0, locked: false } : s)) }));
  await S.del(`tok/${sha256(old.token)}.json`);
  await S.putJSON(`tok/${sha256(nt)}.json`, { env: id, signer: signerId });
  await logEvent(id, 'reset', { actor: actor.via, ip: clientInfo(req).ip, signer: signerId });
  return adminView(m);
}
export async function envFile(actor, id, kind) {
  const m = await loadEnv(actor, id);
  if (kind === 'final') { if (!m.final) throw err(404, 'النسخة النهائية لم تكتمل بعد'); return { buf: (await S.getBytes(`env/${id}/final.pdf`)).buf, name: `${m.title} - موقع.pdf` }; }
  return { buf: (await S.getBytes(`env/${id}/original.pdf`)).buf, name: `${m.title}.pdf` };
}

// ---------- templates & public forms ----------
export async function saveTemplate(actor, spec) {
  const name = clean(spec.name, 160); if (!name) throw err(400, 'اسم القالب مطلوب');
  const doc = await S.getJSON(`up/${actor.ws}/${spec.docId}.json`); const b = await S.getBytes(`up/${actor.ws}/${spec.docId}.pdf`);
  if (!doc || !b) throw err(404, 'الملف غير موجود');
  const roles = (spec.roles || []).slice(0, 20).map((r, i) => ({ key: /^[\w-]{1,30}$/.test(r.key || '') ? r.key : 'r' + (i + 1), label: clean(r.label, 60) || `الطرف ${i + 1}`, order: parseInt(r.order, 10) || i + 1 }));
  if (!roles.length) throw err(400, 'أضف دورا واحدا على الأقل');
  const fields = (spec.fields || []).filter((f) => roles.some((r) => r.key === f.role) && FIELD_TYPES.includes(f.type)).map((f) => ({ role: f.role, type: f.type, page: Math.max(0, Math.min(doc.pages.length - 1, parseInt(f.page, 10) || 0)), x: +f.x, y: +f.y, w: +f.w, h: +f.h, required: f.required !== false, label: clean(f.label, 60) }));
  const id = 'T' + rid(8);
  const t = { id, ws: actor.ws, name, roles, fields, order: spec.order === 'sequential' ? 'sequential' : 'parallel', doc, createdAt: now(), uses: 0, form: null, message: clean(spec.message, 600) };
  await S.putBytes(`tpl/${actor.ws}/${id}/doc.pdf`, b.buf, { contentType: 'application/pdf' });
  await S.putJSON(`tpl/${actor.ws}/${id}/meta.json`, t);
  await S.update(`ws/${actor.ws}/templates.json`, (l) => ({ items: [{ id, name, roles: roles.length, createdAt: t.createdAt }, ...((l && l.items) || [])] }));
  return t;
}
export async function listTemplates(actor) {
  const l = (await S.getJSON(`ws/${actor.ws}/templates.json`)) || { items: [] };
  return (await Promise.all(l.items.map((x) => S.getJSON(`tpl/${actor.ws}/${x.id}/meta.json`)))).filter(Boolean).map((t) => ({ id: t.id, name: t.name, roles: t.roles, fields: t.fields, doc: t.doc, order: t.order, uses: t.uses || 0, lastUsed: t.lastUsed || null, form: t.form, createdAt: t.createdAt, message: t.message || '' }));
}
export async function getTemplateDoc(actor, id) { const b = await S.getBytes(`tpl/${actor.ws}/${id}/doc.pdf`); if (!b) throw err(404, 'غير موجود'); return b.buf; }
export async function deleteTemplate(actor, id) {
  const t = await S.getJSON(`tpl/${actor.ws}/${id}/meta.json`); if (!t) throw err(404, 'غير موجود');
  if (t.form?.token) await S.del(`form/${t.form.token}.json`);
  await S.del(`tpl/${actor.ws}/${id}/meta.json`); await S.del(`tpl/${actor.ws}/${id}/doc.pdf`);
  await S.update(`ws/${actor.ws}/templates.json`, (l) => ({ items: ((l && l.items) || []).filter((x) => x.id !== id) }));
  return { ok: true };
}
export async function setForm(actor, id, p) {
  const t = await S.update(`tpl/${actor.ws}/${id}/meta.json`, (t) => {
    if (!t) throw err(404, 'غير موجود');
    const form = { token: t.form?.token || 'F' + rid(10), enabled: p.enabled !== false, title: clean(p.title, 160) || t.name, intro: clean(p.intro, 600), askEmail: !!p.askEmail, askCode: false, role: t.roles[0].key, notifyPhone: normPhone(p.notifyPhone) };
    return { ...t, form };
  });
  await S.putJSON(`form/${t.form.token}.json`, { ws: actor.ws, tpl: id }, { overwrite: true });
  return t.form;
}
export async function formInfo(ftoken) {
  const f = /^F[A-Z0-9]{10}$/.test(ftoken) ? await S.getJSON(`form/${ftoken}.json`) : null; if (!f) throw err(404, 'الرابط غير صحيح');
  const t = await S.getJSON(`tpl/${f.ws}/${f.tpl}/meta.json`); if (!t || !t.form?.enabled) throw err(404, 'هذا النموذج غير متاح حاليا');
  const ws = await S.getJSON(`ws/${f.ws}/profile.json`);
  return { title: t.form.title, intro: t.form.intro, askEmail: t.form.askEmail, ws: publicProfile(ws), pages: t.doc.pages.length, roles: t.roles.length, f, t, wsFull: ws };
}
export async function formStart(ftoken, p, req) {
  const { f, t, wsFull } = await formInfo(ftoken);
  const name = clean(p.name, 100); const phone = normPhone(p.phone);
  if (name.length < 3) throw err(400, 'اكتب الاسم الكامل');
  if (!/^\d{9,15}$/.test(phone)) throw err(400, 'رقم الجوال غير صحيح');
  // simple abuse guard: max 30 starts per ip per hour per form
  const ci = clientInfo(req); const bucket = `rl/form/${ftoken}/${sha256(ci.ip || 'x').slice(0, 16)}-${new Date().toISOString().slice(0, 13)}.json`;
  const rl0 = await S.getJSON(bucket); if (rl0 && rl0.n >= 30) throw err(429, 'محاولات كثيرة. حاول بعد ساعة');
  defer(S.update(bucket, (c) => ({ n: ((c && c.n) || 0) + 1 })));
  const actor = { ws: f.ws, profile: wsFull, via: 'form' };
  const signers = t.roles.map((r, i) => i === 0 ? { key: r.key, name, phone, email: p.email, role: r.label } : { key: r.key, name: wsFull.name, phone: wsFull.contactPhone, role: r.label });
  const env = await createEnvelope(actor, { title: `${t.form.title} · ${name}`, tplId: t.id, signers, order: t.roles.length > 1 ? 'sequential' : 'parallel', source: 'form', formOf: t.id, expiresDays: 3 }, req);
  const s = env.signers[0];
  return { link: s.link, envelope: env.id };
}

// ---------- signer side ----------
async function bySignerToken(tok) {
  if (!/^[\w-]{20,64}$/.test(String(tok || ''))) throw err(404, 'الرابط غير صحيح');
  const t = await S.getJSON(`tok/${sha256(tok)}.json`); if (!t) throw err(404, 'الرابط غير صحيح أو تم استبداله');
  const m = await S.getJSON(`env/${t.env}/meta.json`); if (!m) throw err(404, 'غير موجود');
  const s = m.signers.find((x) => x.id === t.signer); if (!s || s.token !== tok) throw err(404, 'الرابط غير صالح');
  return { m, s };
}
function checkCode(s, code) { return !s.codeHash || sha256(s.codeSalt + ':' + String(code || '').replace(/\D/g, '')) === s.codeHash; }
function eligibility(m, s) {
  const st = computeStatus(m);
  if (st === 'voided') return { can: false, why: 'voided' };
  if (st === 'expired') return { can: false, why: 'expired' };
  if (st === 'declined') return { can: false, why: 'declined' };
  if (s.status === 'signed') return { can: false, why: 'signed' };
  if (s.locked) return { can: false, why: 'locked' };
  if (m.order === 'sequential') { const waiting = m.signers.filter((x) => x.order < s.order && x.status !== 'signed'); if (waiting.length) return { can: false, why: 'waiting', waitingFor: waiting.map((w) => w.name) }; }
  return { can: true };
}
export async function signerView(tok, code, req) {
  const { m, s } = await bySignerToken(tok);
  const ws = await S.getJSON(`ws/${m.ws}/profile.json`);
  const el = eligibility(m, s);
  const ci = clientInfo(req);
  if (!s.viewedAt && el.can) {
    // Recorded after the response: opening the document should feel instant.
    defer(Promise.all([
      mutateEnv(m.id, (mm) => ({ ...mm, signers: mm.signers.map((x) => (x.id === s.id && !x.viewedAt ? { ...x, viewedAt: now(), status: x.status === 'pending' ? 'viewed' : x.status } : x)) })),
      logEvent(m.id, 'viewed', { signer: s.id, ip: ci.ip, ua: ci.ua }),
    ]));
  }
  const base = { id: m.id, title: m.title, message: m.message, ws: publicProfile(ws), signer: { name: s.name, role: s.role, lang: s.lang, hasCode: !!s.codeHash, codeHint: s.codeHint || '' }, status: computeStatus(m), eligibility: el, expiresAt: m.expiresAt, completed: !!m.final, sealing: !m.final && m.status !== 'voided' && m.signers.every((y) => y.status === 'signed'), redirectUrl: m.redirectUrl || '',
    parties: m.signers.map((x) => ({ name: x.id === s.id ? x.name : maskName(x.name), role: x.role, status: x.status, order: x.order, me: x.id === s.id })), order: m.order };
  if (base.sealing) {
    // Safety net: if background sealing died, start it again (a fresh lock blocks duplicates).
    const lk = await S.getJSON(`env/${m.id}/finalize.lock`);
    if (!lk) defer(finalize(m.id, reqInfo(req)));
    else if (Date.now() - Date.parse(lk.at) > 180000) defer(finalize(m.id, reqInfo(req), true));
  }
  if (s.codeHash && !checkCode(s, code)) return { ...base, needCode: true };
  return { ...base, needCode: false, doc: { pages: m.doc.pages, sha256: m.doc.sha256, name: m.doc.name }, fields: m.fields.filter((f) => f.signer === s.id).map(({ signer, ...f }) => f), others: m.fields.filter((f) => f.signer !== s.id).map((f) => ({ page: f.page, x: f.x, y: f.y, w: f.w, h: f.h, type: f.type, done: m.signers.find((x) => x.id === f.signer)?.status === 'signed' })) };
}
export async function signerVerify(tok, code, req) {
  const { m, s } = await bySignerToken(tok);
  if (!s.codeHash) return { ok: true };
  if (s.locked) throw err(423, 'تم إيقاف الرابط بعد محاولات خاطئة. اطلب رابطا جديدا من المرسل');
  const ci = clientInfo(req);
  if (checkCode(s, code)) { await logEvent(m.id, 'verified', { signer: s.id, ip: ci.ip }); return { ok: true }; }
  const mm = await mutateEnv(m.id, (x) => ({ ...x, signers: x.signers.map((y) => (y.id === s.id ? { ...y, attempts: (y.attempts || 0) + 1, locked: (y.attempts || 0) + 1 >= 5 } : y)) }));
  const me = mm.signers.find((y) => y.id === s.id);
  await logEvent(m.id, me.locked ? 'locked' : 'code_failed', { signer: s.id, ip: ci.ip });
  throw err(401, me.locked ? 'تم إيقاف الرابط بعد 5 محاولات خاطئة. اطلب رابطا جديدا من المرسل' : `رمز غير صحيح. بقي ${5 - me.attempts} محاولات`);
}
export async function signerPdf(tok, code, kind) {
  const { m, s } = await bySignerToken(tok);
  if (!checkCode(s, code)) throw err(401, 'رمز التحقق مطلوب');
  if (kind === 'final') { if (!m.final) throw err(404, 'النسخة النهائية لم تكتمل بعد'); return { buf: (await S.getBytes(`env/${m.id}/final.pdf`)).buf, name: `${m.title} - موقع.pdf`, m, s }; }
  return { buf: (await S.getBytes(`env/${m.id}/original.pdf`)).buf, name: `${m.title}.pdf`, m, s };
}
export async function logDownload(m, s, req) { await logEvent(m.id, 'downloaded', { signer: s.id, ip: clientInfo(req).ip }); }

const isImg = (d, max) => typeof d === 'string' && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(d) && d.length <= max;
export async function submit(tok, p, req) {
  const { m, s } = await bySignerToken(tok);
  if (!checkCode(s, p.code)) throw err(401, 'رمز التحقق مطلوب');
  const el = eligibility(m, s); if (!el.can) throw err(409, el.why === 'signed' ? 'تم التوقيع مسبقا' : 'لا يمكن التوقيع الآن');
  if (p.consent !== true) throw err(400, 'يلزم الموافقة على التوقيع الإلكتروني');
  if (!isImg(p.signature, 400000)) throw err(400, 'التوقيع مطلوب');
  if (p.initials && !isImg(p.initials, 300000)) throw err(400, 'الأحرف الأولى غير صالحة');
  const mine = m.fields.filter((f) => f.signer === s.id);
  const values = {};
  for (const f of mine) {
    const v = (p.values || {})[f.id];
    if (f.type === 'text') { const t = clean(v, 300); if (f.required && !t) throw err(400, `أكمل الحقل: ${f.label || 'نص'}`); values[f.id] = t; }
    else if (f.type === 'checkbox') { values[f.id] = v === true; if (f.required && v !== true) throw err(400, `يلزم التأشير على: ${f.label || 'إقرار'}`); }
    else if (f.type === 'attach') { if (v && !isImg(v, 1600000)) throw err(400, 'المرفق يجب أن يكون صورة أصغر من 1 ميجابايت'); if (f.required && !v) throw err(400, `أرفق: ${f.label || 'مرفق'}`); values[f.id] = v || ''; }
  }
  if (mine.some((f) => f.type === 'initials') && !p.initials) throw err(400, 'الأحرف الأولى مطلوبة');
  const ci = clientInfo(req);
  const sub = { at: now(), signature: p.signature, initials: p.initials || null, method: ['draw', 'type', 'upload'].includes(p.method) ? p.method : 'draw', values, ip: ci.ip, ua: ci.ua, country: ci.country, city: ci.city, tz: clean(p.tz, 60), docSha256: m.doc.sha256 };
  try { await S.putJSON(`env/${m.id}/sub/${s.id}.json`, sub, { overwrite: false }); }
  catch (e) { if (e.code === 'EXISTS') throw err(409, 'تم التوقيع مسبقا'); throw e; }
  const [evC, mm, evS] = await Promise.all([
    logEvent(m.id, 'consent', { signer: s.id, ip: ci.ip }),
    mutateEnv(m.id, (x) => ({ ...x, signers: x.signers.map((y) => (y.id === s.id ? { ...y, status: 'signed', signedAt: sub.at, ip: ci.ip, ua: ci.ua, country: ci.country, method: sub.method, viewedAt: y.viewedAt || sub.at } : y)) }), { lazyIndex: true }),
    new Promise((r) => setTimeout(r, 2)).then(() => logEvent(m.id, 'signed', { signer: s.id, ip: ci.ip, ua: ci.ua, method: sub.method })),
  ]);
  fireWebhook(mm, 'signer.signed', { signer: { id: s.id, name: s.name, role: s.role } }).catch(() => {});
  const all = mm.signers.every((y) => y.status === 'signed');
  // Sealing (PDF build + several storage writes) runs after the response so the signer sees success at once.
  if (all) defer(finalize(m.id, reqInfo(req), false, [evC, evS], { [s.id]: sub }));
  const next = mm.order === 'sequential' ? mm.signers.filter((y) => y.status !== 'signed').sort((a, b) => a.order - b.order)[0] : null;
  return { ok: true, completed: all, sealing: all, next: next ? { name: next.name, role: next.role } : null, redirectUrl: mm.redirectUrl || '' };
}
export async function decline(tok, p, req) {
  const { m, s } = await bySignerToken(tok);
  if (!checkCode(s, p.code)) throw err(401, 'رمز التحقق مطلوب');
  const el = eligibility(m, s); if (!el.can && el.why !== 'waiting') throw err(409, 'لا يمكن تنفيذ الطلب');
  const reason = clean(p.reason, 400); if (reason.length < 3) throw err(400, 'اكتب سبب الرفض باختصار');
  const ci = clientInfo(req);
  const mm = await mutateEnv(m.id, (x) => ({ ...x, status: 'declined', declinedAt: now(), signers: x.signers.map((y) => (y.id === s.id ? { ...y, status: 'declined', declinedAt: now(), reason, ip: ci.ip, ua: ci.ua } : y)) }));
  await logEvent(m.id, 'declined', { signer: s.id, ip: ci.ip, reason });
  fireWebhook(mm, 'envelope.declined', { signer: { id: s.id, name: s.name }, reason }).catch(() => {});
  return { ok: true };
}

// ---------- completion ----------
export async function finalize(id, req, force = false, extraEvs = [], knownSubs = {}) {
  const [lock, m] = await Promise.all([
    S.putJSON(`env/${id}/finalize.lock`, { at: now() }, { overwrite: !!force }).then(() => true, (e) => { if (e.code === 'EXISTS') return false; throw e; }),
    S.getJSON(`env/${id}/meta.json`),
  ]);
  if (!lock) return null;
  try {
    if (m.final && !force) { await S.del(`env/${id}/finalize.lock`); return m.final; }
    const subs = { ...knownSubs };
    const completedAt = now();
    const [evDone, listed, ws, orig] = await Promise.all([
      logEvent(id, 'completed', { actor: 'system' }),
      events(id),
      S.getJSON(`ws/${m.ws}/profile.json`),
      S.getBytes(`env/${id}/original.pdf`),
      ...m.signers.filter((s) => !subs[s.id]).map(async (s) => { subs[s.id] = await S.getJSON(`env/${id}/sub/${s.id}.json`); }),
    ]);
    // Listing can lag right after a write: merge the events this request just wrote so the audit trail is complete.
    const seen = new Set(listed.map((e) => e.t + e.type + (e.signer || '')));
    const PR = { created: 0, sent: 1, viewed: 2, verified: 3, code_failed: 3, consent: 4, signed: 5, declined: 5, completed: 9, webhook: 10 };
    const evs = [...listed, ...[...extraEvs, evDone].filter((e) => e && !seen.has(e.t + e.type + (e.signer || '')))].sort((a, b) => a.t.localeCompare(b.t) || (PR[a.type] ?? 6) - (PR[b.type] ?? 6));
    const original = orig.buf;
    const base = process.env.PUBLIC_URL || (req ? `https://${req.headers['x-forwarded-host'] || req.headers.host}` : 'https://kon-sign.vercel.app');
    const verifyUrl = `${base}/v/?id=${id}`;
    const tb = Date.now();
    const pdf = await buildFinal({ meta: { ...m, completedAt, signers: m.signers }, subs, events: evs, original, ws, verifyUrl });
    if (process.env.KS_TRACE) console.log(`[pdf] build ${Date.now() - tb}ms ${pdf.length}b`);
    const finalSha = sha256(pdf);
    const auditDigest = sha256(canonical(evs));
    const sealed = { envelope: id, original: m.doc.sha256, final: finalSha, completedAt, signers: m.signers.map((s) => ({ id: s.id, name: s.name, signedAt: s.signedAt, ip: s.ip || '' })), audit: auditDigest };
    const [, , sg] = await Promise.all([
      S.putBytes(`env/${id}/final.pdf`, pdf, { contentType: 'application/pdf', overwrite: true }),
      S.putJSON(`hash/${finalSha}.json`, { env: id, kind: 'final' }, { overwrite: true }),
      seal(sealed),
    ]);
    const mm = await mutateEnv(id, (x) => ({ ...x, status: 'completed', completedAt, final: { sha256: finalSha, size: pdf.length, at: completedAt }, sealed, seal: sg }), { lazyIndex: true });
    await fireWebhook(mm, 'envelope.completed').catch(() => {});
    return mm.final;
  } catch (e) {
    await S.del(`env/${id}/finalize.lock`);
    throw e;
  }
}

// ---------- verification ----------
export async function verify({ id, hash }) {
  let envId = id;
  if (hash) { if (!/^[a-f0-9]{64}$/.test(hash)) throw err(400, 'بصمة غير صالحة'); const h = await S.getJSON(`hash/${hash}.json`); if (!h) return { found: false }; envId = h.env; }
  if (!/^KS-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(String(envId || ''))) return { found: false };
  const m = await S.getJSON(`env/${envId}/meta.json`); if (!m) return { found: false };
  const ws = await S.getJSON(`ws/${m.ws}/profile.json`);
  const sealOk = m.sealed ? await verifySeal(m.sealed, m.seal) : false;
  return { found: true, matchesFinal: hash ? hash === m.final?.sha256 : null, id: m.id, title: m.title, status: computeStatus(m), ws: publicProfile(ws), sentAt: m.sentAt, completedAt: m.completedAt || null,
    original: m.doc.sha256, final: m.final?.sha256 || null, pages: m.doc.pages.length, seal: m.seal ? { kid: m.seal.kid, alg: m.seal.alg, valid: sealOk } : null,
    signers: m.signers.map((s) => ({ name: maskName(s.name), role: s.role, status: s.status, signedAt: s.signedAt || null, verified: s.codeHash ? 'link+code' : 'link' })) };
}

// ---------- webhooks ----------
async function fireWebhook(m, event, extra = {}) {
  const ws = await S.getJSON(`ws/${m.ws}/profile.json`);
  if (!ws?.webhook?.url) return;
  const body = JSON.stringify({ event, at: now(), envelope: { id: m.id, title: m.title, status: computeStatus(m), ref: m.ref || '', value: m.value || 0, completedAt: m.completedAt || null, finalSha256: m.final?.sha256 || null, signers: m.signers.map((s) => ({ id: s.id, name: s.name, role: s.role, status: s.status, signedAt: s.signedAt || null })) }, ...extra });
  let status = 0;
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 6000);
    const r = await fetch(ws.webhook.url, { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', 'x-kon-event': event, 'x-kon-signature': 'sha256=' + hmac(ws.webhook.secret, body) }, body });
    clearTimeout(t); status = r.status;
  } catch { status = -1; }
  await logEvent(m.id, 'webhook', { actor: 'system', event, status });
}

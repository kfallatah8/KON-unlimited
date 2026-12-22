// «خزنة العقود» — the KON team contracts section (opened from the team playbook with one shared code).
// Acts on the KON workspace only. The code is never stored: only VAULT_CODE_HASH = sha256('kon-vault:' + code).
// A correct code returns a signed session (12 h). Wrong codes are counted per IP and per hour.
import crypto from 'node:crypto';
import * as S from './store.js';
import * as C from './core.js';
import { sha256, clean, normPhone, clientInfo, now } from './util.js';

const WS = 'kon';
const TEAM = ['خالد', 'موسى', 'عمار'];
const SESSION_H = 12;
const MAX_FAILS = 8;

function secret() {
  // Session key is derived server-side; changing the code (VAULT_CODE_HASH) signs everyone out.
  const h = process.env.VAULT_CODE_HASH;
  if (!h) throw C.err(503, 'قسم العقود غير مفعل بعد');
  return sha256('kon-vault-session:' + (process.env.BLOB_READ_WRITE_TOKEN || process.env.KS_DATA || '') + ':' + h);
}
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const sign = (body) => crypto.createHmac('sha256', secret()).update(body).digest('base64url');
const same = (a, b) => { const x = Buffer.from(String(a)); const y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

export async function login(p, req) {
  secret();
  const ip = clientInfo(req).ip || 'x';
  const bucket = `rl/vault/${sha256(ip).slice(0, 16)}-${new Date().toISOString().slice(0, 13)}.json`;
  const rl = await S.getJSON(bucket);
  if (rl && rl.n >= MAX_FAILS) throw C.err(429, 'محاولات كثيرة. حاول بعد ساعة');
  const code = String(p.code || '').replace(/\D/g, '');
  if (!same(sha256('kon-vault:' + code), process.env.VAULT_CODE_HASH)) {
    await S.update(bucket, (c) => ({ n: ((c && c.n) || 0) + 1 }));
    await new Promise((r) => setTimeout(r, 600));
    throw C.err(401, 'الرمز غير صحيح');
  }
  const who = TEAM.includes(p.who) ? p.who : TEAM[0];
  const body = b64({ who, exp: Date.now() + SESSION_H * 36e5 });
  await log({ type: 'login', who, ip });
  return { token: body + '.' + sign(body), who, hours: SESSION_H };
}

export async function auth(req) {
  const t = String(req.headers['x-vault'] || new URL(req.url, 'http://x').searchParams.get('s') || '');
  const [body, mac] = t.split('.');
  if (!body || !mac || !same(sign(body), mac)) throw C.err(401, 'انتهت الجلسة. أدخل الرمز من جديد');
  const s = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (!s.exp || Date.now() > s.exp) throw C.err(401, 'انتهت الجلسة. أدخل الرمز من جديد');
  const profile = await S.getJSON(`ws/${WS}/profile.json`);
  if (!profile) throw C.err(500, 'workspace missing');
  return { ws: WS, profile, via: 'vault', who: s.who };
}

async function log(e) {
  await S.update(`ws/${WS}/vault-log.json`, (l) => ({ items: [{ at: now(), ...e }, ...((l && l.items) || [])].slice(0, 500) }));
}

export async function overview(actor) {
  const [tpls, envs, lg] = await Promise.all([C.listTemplates(actor), C.listEnvelopes(actor), S.getJSON(`ws/${WS}/vault-log.json`)]);
  return {
    who: actor.who,
    templates: tpls.map((t) => ({ id: t.id, name: t.name, roles: t.roles, pages: t.doc.pages.length, uses: t.uses, lastUsed: t.lastUsed, createdAt: t.createdAt, form: t.form && t.form.enabled ? { token: t.form.token, title: t.form.title } : null, message: t.message })),
    envelopes: envs,
    log: ((lg && lg.items) || []).filter((x) => x.type !== 'login').slice(0, 40),
  };
}

export async function envelope(actor, id) { return C.getEnvelope(actor, id); }
export async function file(actor, id, kind) { return C.envFile(actor, id, kind); }
export async function templatePdf(actor, id) { return C.getTemplateDoc(actor, id); }

// Send a template to one person. The first role is the person; any role keyed "kon" is KON's own countersigner.
export async function send(actor, p, req) {
  const tpls = await C.listTemplates(actor);
  const t = tpls.find((x) => x.id === p.tplId);
  if (!t) throw C.err(404, 'القالب غير موجود');
  const name = clean(p.name, 100);
  if (name.length < 3) throw C.err(400, 'اكتب الاسم الكامل');
  const phone = normPhone(p.phone);
  if (phone && !/^\d{9,15}$/.test(phone)) throw C.err(400, 'رقم الجوال غير صحيح');
  const signers = t.roles.map((r) => r.key === 'kon'
    ? { key: r.key, role: r.label, name: clean(p.konName, 100) || actor.profile.name, phone: actor.profile.contactPhone || '' }
    : { key: r.key, role: r.label, name, phone, email: p.email });
  const env = await C.createEnvelope(actor, {
    title: `${t.name} · ${name}`, tplId: t.id, signers, order: t.order,
    message: clean(p.message, 600) || t.message || '', expiresDays: parseInt(p.days, 10) || 14, ref: `أرسله ${actor.who}`,
  }, req);
  await log({ type: 'send', who: actor.who, env: env.id, title: env.title });
  return env;
}

export async function voidEnv(actor, id, reason, req) {
  const r = await C.voidEnvelope(actor, id, clean(reason, 200) || `ألغاه ${actor.who}`, req);
  await log({ type: 'void', who: actor.who, env: id });
  return r;
}

// Load a new template (used to publish ready contracts such as the freelance marketer contract).
export async function addTemplate(actor, p) {
  if (!p.pdfBase64) throw C.err(400, 'pdf');
  const buf = Buffer.from(String(p.pdfBase64), 'base64');
  const doc = await C.uploadDoc(actor, buf, clean(p.fileName, 120) || 'contract.pdf');
  const t = await C.saveTemplate(actor, { name: p.name, docId: doc.id, roles: p.roles, fields: p.fields, order: p.order, message: p.message });
  let form = null;
  if (p.form) form = await C.setForm(actor, t.id, p.form);
  await log({ type: 'template', who: actor.who, tpl: t.id, title: t.name });
  return { id: t.id, name: t.name, form };
}

export async function setForm(actor, id, p) {
  const f = await C.setForm(actor, id, p);
  await log({ type: 'form', who: actor.who, tpl: id, enabled: f.enabled });
  return f;
}

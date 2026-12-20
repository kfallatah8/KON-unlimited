import crypto from 'node:crypto';
import { DEMOS, DEMO_REV } from './demos.js';
import * as S from './store.js';

const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const rid = (n = 8) => crypto.randomBytes(n).toString('hex');
const ALPH = 'abcdefghjkmnpqrstuvwxyz23456789';
const shortId = (n = 6) => Array.from(crypto.randomBytes(n), b => ALPH[b % ALPH.length]).join('');
export class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const bad = (m, c = 400) => { throw new HttpError(c, m); };

const TYPES = ['image', 'place', 'face'];
const SLUG_RE = /^[a-z0-9][a-z0-9-]{2,39}$/;
const RESERVED = new Set(['api', 'studio', 'x', 'vendor', 'demo', 'fonts', 'admin', 'kon', 'www', 'app', 'assets']);

/* ---------- workspaces & auth ---------- */
export async function auth(key) {
  if (!key || key.length < 10) bad('مفتاح غير صالح', 401);
  const h = sha(key);
  if (process.env.ADMIN_HASH && h === process.env.ADMIN_HASH.trim()) {
    let ws = await S.getDoc('d/ws/kon.bin');
    if (!ws) {
      ws = { id: 'kon', name: 'كُن', brand: { name: 'كُن', color: '#12A596', logo: '' }, created: Date.now(), super: true };
      await S.putDoc('d/ws/kon.bin', ws);
    }
    return { ws, super: true };
  }
  const k = await S.getDoc(`d/keys/${h}.bin`);
  if (!k) bad('المفتاح غير معروف', 401);
  const ws = await S.getDoc(`d/ws/${k.ws}.bin`);
  if (!ws || ws.disabled) bad('مساحة العمل موقوفة', 403);
  return { ws, super: false };
}

export async function listWorkspaces(ctx) {
  if (!ctx.super) bad('غير مسموح', 403);
  return (await S.getDoc('d/ws-index.bin')) || [];
}
export async function createWorkspace(ctx, { name, color }) {
  if (!ctx.super) bad('غير مسموح', 403);
  name = String(name || '').trim().slice(0, 60); if (!name) bad('اكتب اسم العميل');
  const id = shortId(5);
  const key = 'aya_' + rid(16);
  const ws = { id, name, brand: { name, color: /^#[0-9a-f]{6}$/i.test(color || '') ? color : '#12A596', logo: '' }, created: Date.now() };
  await S.putDoc(`d/ws/${id}.bin`, ws);
  await S.putDoc(`d/keys/${sha(key)}.bin`, { ws: id, created: Date.now() });
  const idx = (await S.getDoc('d/ws-index.bin')) || [];
  idx.unshift({ id, name, created: ws.created });
  await S.putDoc('d/ws-index.bin', idx);
  return { ws, key };
}
export async function saveBrand(ctx, brand) {
  const ws = ctx.ws;
  ws.brand = {
    name: String(brand.name || ws.name).slice(0, 60),
    color: /^#[0-9a-f]{6}$/i.test(brand.color || '') ? brand.color : ws.brand.color,
    logo: typeof brand.logo === 'string' && /^https:\/\/|^\/_local\//.test(brand.logo) ? brand.logo : '',
    whiteLabel: !!brand.whiteLabel && !!ctx.super
  };
  await S.putDoc(`d/ws/${ws.id}.bin`, ws);
  return ws;
}

/* ---------- experiences ---------- */
async function idx(ws) { return (await S.getDoc(`d/idx/${ws}.bin`)) || []; }
async function setIdx(ws, list) { await S.putDoc(`d/idx/${ws}.bin`, list); }
const summary = e => ({ slug: e.slug, title: e.title, type: e.type, status: e.status, updated: e.updated, thumb: e.thumb || e.target?.img || e.place?.poster || '' });

export async function listExps(ctx) { return idx(ctx.ws.id); }

async function loadOwned(ctx, slug) {
  const e = await S.getDoc(`d/exp/${slug}.bin`);
  if (!e) bad('غير موجودة', 404);
  if (e.ws !== ctx.ws.id && !ctx.super) bad('غير مسموح', 403);
  return e;
}
export async function getExp(ctx, slug) { return loadOwned(ctx, slug); }

const url = v => (typeof v === 'string' && (/^https:\/\//.test(v) || /^\/(_local|demo|vendor)\//.test(v))) ? v.slice(0, 600) : '';
const num = (v, d, lo = -1e6, hi = 1e6) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
const txt = (v, n = 200) => String(v ?? '').slice(0, n);

function clean(e) {
  const layers = (Array.isArray(e.layers) ? e.layers : []).slice(0, 12).map(l => ({
    id: txt(l.id, 20) || rid(4), kind: ['video', 'model', 'image', 'text'].includes(l.kind) ? l.kind : 'image',
    src: url(l.src), name: txt(l.name, 80),
    text: txt(l.text, 300), color: /^#[0-9a-f]{6}$/i.test(l.color || '') ? l.color : '#ffffff', bg: /^#[0-9a-f]{6}$/i.test(l.bg || '') ? l.bg : '', 
    p: [num(l.p?.[0], 0, -5, 5), num(l.p?.[1], 0, -5, 5), num(l.p?.[2], 0, -5, 5)],
    r: [num(l.r?.[0], 0, -7, 7), num(l.r?.[1], 0, -7, 7), num(l.r?.[2], 0, -7, 7)],
    s: num(l.s, 1, 0.01, 20), aspect: num(l.aspect, 1, 0.05, 20),
    loop: l.loop !== false, sound: !!l.sound, chroma: /^#[0-9a-f]{6}$/i.test(l.chroma || '') ? l.chroma : '',
    anim: ['none', 'rise', 'spin', 'float', 'pop'].includes(l.anim) ? l.anim : 'rise', delay: num(l.delay, 0, 0, 10),
    flip: !!l.flip
  }));
  const actions = (Array.isArray(e.actions) ? e.actions : []).slice(0, 6).map(a => ({
    kind: ['whatsapp', 'call', 'link', 'map', 'email', 'vcard', 'lead', 'book'].includes(a.kind) ? a.kind : 'link',
    label: txt(a.label, 40), value: txt(a.value, 400), primary: !!a.primary
  }));
  return {
    title: txt(e.title, 80) || 'تجربة جديدة', intro: txt(e.intro, 160), hint: txt(e.hint, 80),
    target: e.target ? { img: url(e.target.img), mind: url(e.target.mind), w: num(e.target.w, 1000, 1, 10000), h: num(e.target.h, 1000, 1, 10000), score: num(e.target.score, 0, 0, 100) } : null,
    layers, actions,
    place: e.place ? { model: url(e.place.model), usdz: url(e.place.usdz), poster: url(e.place.poster), scale: e.place.scale === 'auto' ? 'auto' : 'fixed', wall: !!e.place.wall, note: txt(e.place.note, 160), variants: (Array.isArray(e.place.variants) ? e.place.variants : []).slice(0, 8).map(v => ({ name: txt(v.name, 40), model: url(v.model) })).filter(v => v.model) } : null,
    face: e.face ? { anchor: [168, 10, 1, 152, 234, 454].includes(Number(e.face.anchor)) ? Number(e.face.anchor) : 168, occlude: e.face.occlude !== false } : null,
    settings: { stick: e.settings?.stick !== false, capture: e.settings?.capture !== false, lead: txt(e.settings?.lead, 120), color: /^#[0-9a-f]{6}$/i.test(e.settings?.color || '') ? e.settings.color : '' }
  };
}

export async function saveExp(ctx, body) {
  let e;
  if (body.slug) e = await loadOwned(ctx, body.slug);
  else {
    if (!TYPES.includes(body.type)) bad('نوع غير معروف');
    let slug = shortId(6);
    if (body.vanity) {
      slug = String(body.vanity).toLowerCase();
      if (!SLUG_RE.test(slug) || RESERVED.has(slug)) bad('الرابط المختار غير صالح');
      if (await S.getDoc(`d/exp/${slug}.bin`)) bad('الرابط مستخدم');
    }
    e = { slug, ws: ctx.ws.id, type: body.type, status: 'draft', created: Date.now(), version: 0 };
  }
  Object.assign(e, clean({ ...e, ...body }), { updated: Date.now(), userEdited: true });
  if (e.status === 'live') e.dirty = true;
  await S.putDoc(`d/exp/${e.slug}.bin`, e);
  const list = (await idx(e.ws)).filter(x => x.slug !== e.slug); list.unshift(summary(e)); await setIdx(e.ws, list);
  return e;
}

export async function publish(ctx, slug, on = true, pre = null) {
  const e = pre || await loadOwned(ctx, slug);
  if (on) {
    if (e.type === 'image' && !(e.target?.mind && e.layers.length)) bad('أضف صورة الهدف ومحتوى واحد على الأقل');
    if (e.type === 'place' && !e.place?.model) bad('أضف مجسّما ثلاثي الأبعاد');
    if (e.type === 'face' && !e.layers.length) bad('أضف قطعة للتجربة');
    const ws = await S.getDoc(`d/ws/${e.ws}.bin`);
    e.version = (e.version || 0) + 1;
    const pub = { slug: e.slug, type: e.type, v: e.version, demoRev: e.demoRev || 0, title: e.title, intro: e.intro, hint: e.hint, target: e.target, layers: e.layers, actions: e.actions, place: e.place, face: e.face, settings: e.settings,
      brand: { name: ws?.brand?.name || '', color: e.settings.color || ws?.brand?.color || '#12A596', logo: ws?.brand?.logo || '', whiteLabel: !!ws?.brand?.whiteLabel } };
    await S.putPublic(`p/${e.slug}.json`, pub); e._pub = pub;
    e.status = 'live'; e.dirty = false; e.publishedAt = Date.now();
  } else {
    await S.del([`p/${e.slug}.json`]);
    e.status = 'paused';
  }
  const pub = e._pub; delete e._pub;
  await S.putDoc(`d/exp/${e.slug}.bin`, e);
  const list = (await idx(e.ws)).filter(x => x.slug !== e.slug); list.unshift(summary(e)); await setIdx(e.ws, list);
  if (pub) Object.defineProperty(e, 'pub', { value: pub, enumerable: false });
  return e;
}
export async function removeExp(ctx, slug) {
  const e = await loadOwned(ctx, slug);
  await S.del([`p/${slug}.json`, `d/exp/${slug}.bin`]);
  await setIdx(e.ws, (await idx(e.ws)).filter(x => x.slug !== slug));
  return { ok: true };
}
async function seedDemo(slug) {
  let ws = await S.getDoc('d/ws/kon.bin');
  if (!ws) { ws = { id: 'kon', name: 'كُن', brand: { name: 'كُن', color: '#12A596', logo: '' }, created: Date.now(), super: true }; await S.putDoc('d/ws/kon.bin', ws); }
  const ctx = { ws, super: true }, d = DEMOS[slug];
  const old = await S.getDoc(`d/exp/${slug}.bin`);
  const e = { slug, ws: 'kon', type: d.type, status: 'draft', created: old?.created || Date.now(), version: old?.version || 0, ...clean(d), updated: Date.now(), demoRev: DEMO_REV };
  if (d.place?.poster) e.thumb = d.place.poster; else if (d.target?.img) e.thumb = d.target.img;
  return (await publish(ctx, slug, true, e)).pub;
}
export async function getPub(slug) {
  if (!SLUG_RE.test(slug) && !/^[a-z0-9]{6}$/.test(slug)) bad('غير موجودة', 404);
  let p = await S.getPublic(`p/${slug}.json`);
  if (p && DEMOS[slug] && (p.demoRev || 0) < DEMO_REV) {
    const doc = await S.getDoc(`d/exp/${slug}.bin`);
    if (doc && !doc.userEdited && doc.status === 'live') p = await seedDemo(slug);
  }
  if (!p && DEMOS[slug]) {
    const doc = await S.getDoc(`d/exp/${slug}.bin`);
    if (!doc) p = await seedDemo(slug);
    else if (doc.status === 'live' || doc.status === 'draft') { const ws = await S.getDoc(`d/ws/${doc.ws}.bin`); p = (await publish({ ws: ws || { id: doc.ws }, super: true }, slug, true, doc)).pub; }
  }
  if (!p) bad('هذه التجربة غير متاحة الآن', 404);
  return p;
}

/* ---------- uploads ---------- */
const KINDS = {
  image: { types: ['image/jpeg', 'image/png', 'image/webp'], max: 15e6 },
  video: { types: ['video/mp4', 'video/quicktime', 'video/webm'], max: 120e6 },
  model: { types: ['model/gltf-binary', 'application/octet-stream', 'model/vnd.usdz+zip', 'model/usd'], max: 60e6 },
  mind: { types: ['application/octet-stream'], max: 30e6 }
};
export async function uploadToken(ctx, { kind, name }) {
  const k = KINDS[kind]; if (!k) bad('نوع ملف غير مدعوم');
  const ext = (String(name || '').match(/\.([a-z0-9]{2,5})$/i)?.[1] || 'bin').toLowerCase();
  const pathname = `m/${ctx.ws.id}/${Date.now().toString(36)}-${rid(6)}.${ext}`;
  const t = await S.clientToken(pathname, { allowedContentTypes: k.types, maximumSizeInBytes: k.max, validUntil: Date.now() + 30 * 60e3, cacheControlMaxAge: 31536000, addRandomSuffix: false });
  return { pathname, ...t };
}
export async function localUpload(ctx, pathname, buf, type) {
  if (!S.isLocal) bad('غير متاح', 404);
  if (!pathname.startsWith(`m/${ctx.ws.id}/`)) bad('مسار غير صالح');
  return S.putFile(pathname, buf, type);
}

/* ---------- analytics ---------- */
const day = t => new Date(t + 3 * 3600e3).toISOString().slice(0, 10).replace(/-/g, ''); // Riyadh day
export async function event(body, h) {
  const slug = txt(body.slug, 40), sid = txt(body.sid, 24);
  if (!/^[a-z0-9-]{3,40}$/.test(slug) || !/^[a-z0-9]{8,24}$/.test(sid)) bad('bad');
  const t0 = num(body.t0, Date.now(), Date.now() - 864e5, Date.now() + 6e4);
  const rec = {
    sid, slug, t0, at: Date.now(), src: txt(body.src, 20), steps: Object.fromEntries(Object.entries(body.steps || {}).slice(0, 20).map(([k, v]) => [txt(k, 20), num(v, 0, 0, 864e5)])),
    acts: (Array.isArray(body.acts) ? body.acts : []).slice(0, 30).map(a => txt(a, 20)), dur: num(body.dur, 0, 0, 36e5), found: num(body.found, 0, 0, 999),
    os: txt(body.os, 12), br: txt(body.br, 12), lang: txt(body.lang, 8), err: txt(body.err, 400),
    country: txt(h['x-vercel-ip-country'], 4), city: decodeURIComponent(txt(h['x-vercel-ip-city'], 60) || '')
  };
  console.log('ayan-ev ' + JSON.stringify({ slug, sid, os: rec.os, br: rec.br, steps: rec.steps, found: rec.found, err: rec.err, ua: txt(body.ua, 160) }));
  await S.putPublic(`e/${slug}/${day(t0)}/${sid}.json`, rec, { ttlDays: 400 });
  return { ok: true };
}

async function dayAgg(slug, d, isToday) {
  if (!isToday) { const c = await S.getPublic(`e/${slug}/agg/${d}.json`).catch(() => null); if (c) return c; }
  const blobs = await S.list(`e/${slug}/${d}/`, 5000);
  const recs = [];
  for (let i = 0; i < blobs.length; i += 25) {
    const part = await Promise.all(blobs.slice(i, i + 25).map(b => S.getPublic(b.pathname).catch(() => null)));
    recs.push(...part.filter(Boolean));
  }
  const a = { d, sessions: recs.length, started: 0, cam: 0, found: 0, dur: 0, durN: 0, acts: {}, os: {}, city: {}, src: {}, hours: Array(24).fill(0) };
  for (const r of recs) {
    if (r.steps.start != null) a.started++;
    if (r.steps.cam != null) a.cam++;
    if (r.found > 0 || r.steps.found != null) a.found++;
    if (r.dur > 0) { a.dur += r.dur; a.durN++; }
    for (const x of r.acts) a.acts[x] = (a.acts[x] || 0) + 1;
    a.os[r.os || 'other'] = (a.os[r.os || 'other'] || 0) + 1;
    if (r.city) a.city[r.city] = (a.city[r.city] || 0) + 1;
    a.src[r.src || 'link'] = (a.src[r.src || 'link'] || 0) + 1;
    a.hours[new Date(r.t0 + 3 * 3600e3).getUTCHours()]++;
  }
  if (!isToday) await S.putPublic(`e/${slug}/agg/${d}.json`, a, { ttlDays: 800 }).catch(() => {});
  return a;
}
export async function stats(ctx, slug, days = 14) {
  await loadOwned(ctx, slug);
  days = Math.min(60, Math.max(1, days | 0));
  const now = Date.now(), today = day(now);
  const ds = Array.from({ length: days }, (_, i) => day(now - i * 864e5)).reverse();
  const out = [];
  for (let i = 0; i < ds.length; i += 7) out.push(...await Promise.all(ds.slice(i, i + 7).map(d => dayAgg(slug, d, d === today))));
  const leads = await S.list(`d/leads/${slug}/`, 5000);
  return { days: out, leads: leads.length };
}

/* ---------- leads ---------- */
export async function lead(body, h) {
  const slug = txt(body.slug, 40);
  const pub = await getPub(slug);
  const name = txt(body.name, 80).trim(), phone = txt(body.phone, 30).replace(/[^\d+]/g, '');
  if (!name || phone.length < 8) bad('اكتب الاسم والرقم');
  const rec = { name, phone, note: txt(body.note, 300), at: Date.now(), slug, title: pub.title, city: decodeURIComponent(txt(h['x-vercel-ip-city'], 60) || '') };
  await S.putDoc(`d/leads/${slug}/${Date.now()}-${rid(4)}.bin`, rec);
  return { ok: true };
}
export async function leads(ctx, slug) {
  await loadOwned(ctx, slug);
  const bl = await S.list(`d/leads/${slug}/`, 2000);
  const recs = await Promise.all(bl.slice(-500).map(b => S.getDoc(b.pathname).catch(() => null)));
  return recs.filter(Boolean).sort((a, b) => b.at - a.at);
}

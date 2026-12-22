import * as C from '../lib/core.js';
import { backend } from '../lib/store.js';
import { sealKey } from '../lib/util.js';

export const config = { api: { bodyParser: false } };

async function readBody(req, limit = 4.4 * 1024 * 1024) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return Buffer.from(JSON.stringify(req.body));
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return Buffer.from(req.body);
  const chunks = []; let n = 0;
  for await (const c of req) { n += c.length; if (n > limit) throw C.err(413, 'الطلب أكبر من الحد المسموح'); chunks.push(c); }
  return Buffer.concat(chunks);
}
async function json(req) { const b = await readBody(req); if (!b.length) return {}; try { return JSON.parse(b.toString('utf8')); } catch { throw C.err(400, 'Invalid JSON'); } }
function send(res, status, obj, headers = {}) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(obj));
}
function sendPdf(res, buf, name, inline = true) {
  res.statusCode = 200;
  res.setHeader('content-type', 'application/pdf');
  res.setHeader('cache-control', 'private, no-store');
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('content-disposition', `${inline ? 'inline' : 'attachment'}; filename="document.pdf"; filename*=UTF-8''${encodeURIComponent(name)}`);
  res.end(buf);
}

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://x');
  let p = url.pathname.replace(/^\/api\/router\/?/, '/api/');
  if (url.searchParams.get('path')) p = '/api/' + url.searchParams.get('path');
  const seg = p.replace(/^\/api\/?/, '').split('/').filter(Boolean);
  const M = req.method;
  const q = (k) => url.searchParams.get(k) || '';
  res.setHeader('access-control-allow-origin', '*');
  res.setHeader('access-control-allow-headers', 'content-type, authorization, x-api-key, x-kon-key, x-kon-code, x-file-name, x-vault');
  res.setHeader('access-control-allow-methods', 'GET, POST, DELETE, OPTIONS');
  if (M === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  try {
    const [a, b, c, d] = seg;
    // ---- health / public ----
    if (a === 'health') return send(res, 200, { ok: true, storage: backend, t: new Date().toISOString() });
    if (a === 'seal-key') { const k = await sealKey(); return send(res, 200, { kid: k.kid, alg: 'Ed25519', publicKeyPem: k.pub }); }
    if (a === 'setup' && M === 'GET') {
      // One-time admin setup for a fresh deployment, guarded by SETUP_HASH (sha256 of a one-time token). Refuses for good once locked.
      const { sha256 } = await import('../lib/util.js'); const S = await import('../lib/store.js');
      if (!process.env.SETUP_HASH || sha256(q('token')) !== process.env.SETUP_HASH) throw C.err(404, 'not found');
      if (await S.getJSON('sys/setup-lock.json')) throw C.err(410, 'locked');
      const step = q('step');
      if (step === 'diag') {
        const B = await import('@vercel/blob'); const p = 'sys/diag.json'; const out = {};
        const w1 = await B.put(p, JSON.stringify({ n: 1 }), { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60 }); out.putEtag = w1.etag;
        const g = await B.get(p, { access: 'private', useCache: false }); out.getEtag = g.blob.etag; out.getBody = Buffer.from(await new Response(g.stream).arrayBuffer()).toString();
        const hd = await B.head(p); out.headEtag = hd.etag;
        try { const w2 = await B.put(p, JSON.stringify({ n: 2 }), { access: 'private', addRandomSuffix: false, contentType: 'application/json', ifMatch: g.blob.etag }); out.ifMatchGet = 'ok ' + w2.etag; } catch (e) { out.ifMatchGet = 'ERR ' + e.name + ' ' + e.message; }
        try { const hd2 = await B.head(p); const w3 = await B.put(p, JSON.stringify({ n: 3 }), { access: 'private', addRandomSuffix: false, contentType: 'application/json', ifMatch: hd2.etag }); out.ifMatchHead = 'ok ' + w3.etag; } catch (e) { out.ifMatchHead = 'ERR ' + e.name + ' ' + e.message; }
        const g2 = await B.get(p, { access: 'private', useCache: false }); out.get2Etag = g2.blob.etag; out.get2Body = Buffer.from(await new Response(g2.stream).arrayBuffer()).toString();
        return send(res, 200, out, { 'cache-control': 'no-store' });
      }
      if (step === 'diag2') {
        const p = 'sys/diag2-' + Date.now() + '.json'; const out = { steps: [] };
        const pad = 'x'.repeat(+q('pad') || 0); const t0 = Date.now(); const w = await S.putJSON(p, { n: 1, pad }, { overwrite: false }); out.steps.push(['create', w.etag, Date.now() - t0]);
        for (let i = 0; i < 3; i++) {
          const t2 = Date.now(); const cur = await S.getJSONE(p); out.steps.push(['get', cur && cur.etag, cur && cur.data.n, Date.now() - t2]);
          try { const t1 = Date.now(); const r = await S.putJSON(p, { n: i + 2, pad }, { overwrite: true, ifMatch: cur.etag }); out.steps.push(['put', r.etag, Date.now() - t1]); } catch (e) { out.steps.push(['putErr', e.code, e.name, String(e.message).slice(0, 300)]); }
        }
        try { await S.update(p, (d) => ({ ...d, u: 1 })); out.update = 'ok'; } catch (e) { out.update = String(e.message); }
        return send(res, 200, out, { 'cache-control': 'no-store' });
      }
      if (step === 'selftest') {
        // Signs every demo form end to end through the public HTTP API and verifies the sealed result.
        const base = process.env.PUBLIC_URL || `https://${req.headers.host}`; const out = [];
        const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
        const J = async (u, o = {}) => { const t = Date.now(); const r = await fetch(base + u, { ...o, headers: { 'content-type': 'application/json', ...(o.headers || {}) } }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(u + ' ' + r.status + ' ' + JSON.stringify(j)); j._ms = Date.now() - t; return j; };
        const demo = await J('/api/demo');
        for (const it of demo.items.slice(0, +q('n') || 1)) {
          const f = it.url.split('f=')[1]; const row = { form: it.title };
          try {
            const st = await J(`/api/form/${f}/start`, { method: 'POST', body: JSON.stringify({ name: 'اختبار النظام', phone: '0500000000' }) });
            const t = st.link.split('t=')[1]; const v = await J(`/api/sign/${t}`);
            const values = {}; for (const x of v.fields) { if (x.type === 'text') values[x.id] = '1234567890'; if (x.type === 'checkbox') values[x.id] = true; if (x.type === 'attach') values[x.id] = png; }
            const sb = await J(`/api/sign/${t}/submit`, { method: 'POST', body: JSON.stringify({ consent: true, signature: png, initials: v.fields.some((x) => x.type === 'initials') ? png : undefined, values, method: 'draw', tz: 'Asia/Riyadh' }) });
            const t0 = Date.now(); let sealed = false;
            for (let i = 0; i < 40 && !sealed; i++) { await new Promise((r) => setTimeout(r, 1000)); sealed = (await J(`/api/sign/${t}`)).completed; }
            const ver = await J(`/api/verify?id=${st.envelope}`);
            Object.assign(row, { envelope: st.envelope, completed: sb.completed, startMs: st._ms, viewMs: v._ms, submitMs: sb._ms, sealMs: Date.now() - t0, verify: { status: ver.status, seal: ver.sealValid ?? ver.seal?.valid, keys: Object.keys(ver).slice(0, 12) } });
          } catch (e) { row.error = String(e.message).slice(0, 400); }
          out.push(row);
        }
        return send(res, 200, { out }, { 'cache-control': 'no-store' });
      }
      if (step === 'wipe') { const all = await S.list(''); for (const k of all) await S.del(k); return send(res, 200, { deleted: all.length }, { 'cache-control': 'no-store' }); }
      if (step === 'result') return send(res, 200, (await S.getJSON('sys/setup-result.json')) || {}, { 'cache-control': 'no-store' });
      if (step === 'lock') { await S.putJSON('sys/setup-lock.json', { t: new Date().toISOString() }, { overwrite: true }); await S.del('sys/setup-result.json'); return send(res, 200, { locked: true }); }
      const path = await import('node:path'); const { seed } = await import('../lib/seed.js');
      const base = process.env.PUBLIC_URL || `https://${req.headers['x-forwarded-host'] || req.headers.host}`;
      const prev = (await S.getJSON('sys/setup-result.json')) || {};
      const r = await seed(base, path.join(process.cwd(), 'samples'), prev.keys || {}, (k) => S.putJSON('sys/setup-result.json', { keys: k }, { overwrite: true }));
      await S.putJSON('sys/setup-result.json', { keys: r.keys, demo: r.demo.map((x) => x.url) }, { overwrite: true });
      return send(res, 200, { keys: r.keys, demo: r.demo.map((x) => x.url) }, { 'cache-control': 'no-store' });
    }
    if (a === 'bootstrap' && M === 'POST') { const r = await C.bootstrap(); return send(res, 200, { ws: r.profile.id, adminKey: r.adminKey }); }
    if (a === 'qr' && M === 'GET') { const QR = (await import('qrcode')).default; const txt = q('text').slice(0, 600); if (!txt) throw C.err(400, 'text'); const png = await QR.toBuffer(txt, { type: 'png', margin: 1, width: 360, color: { dark: '#0E1A1C', light: '#FFFFFF' } }); res.statusCode = 200; res.setHeader('content-type', 'image/png'); res.setHeader('cache-control', 'public, max-age=86400'); return res.end(png); }
    if (a === 'demo' && M === 'GET') { const { getJSON } = await import('../lib/store.js'); return send(res, 200, (await getJSON('sys/demo.json')) || { items: [] }, { 'cache-control': 'public, max-age=300' }); }
    if (a === 'verify' && M === 'GET') return send(res, 200, await C.verify({ id: q('id'), hash: q('hash').toLowerCase() }));

    // ---- signer ----
    if (a === 'sign' && b) {
      const code = req.headers['x-kon-code'] || q('code');
      if (!c && M === 'GET') return send(res, 200, await C.signerView(b, code, req));
      if (c === 'verify' && M === 'POST') { const body = await json(req); return send(res, 200, await C.signerVerify(b, body.code, req)); }
      if (c === 'pdf' && M === 'GET') { const r = await C.signerPdf(b, code, q('kind') === 'final' ? 'final' : 'original'); if (q('dl')) await C.logDownload(r.m, r.s, req); return sendPdf(res, r.buf, r.name, !q('dl')); }
      if (c === 'submit' && M === 'POST') return send(res, 200, await C.submit(b, await json(req), req));
      if (c === 'decline' && M === 'POST') return send(res, 200, await C.decline(b, await json(req), req));
    }
    // ---- public form ----
    if (a === 'form' && b) {
      if (!c && M === 'GET') { const i = await C.formInfo(b); return send(res, 200, { title: i.title, intro: i.intro, askEmail: i.askEmail, ws: i.ws, pages: i.pages, roles: i.roles }); }
      if (c === 'start' && M === 'POST') return send(res, 200, await C.formStart(b, await json(req), req));
    }

    // ---- team contracts vault (shared code, KON workspace only) ----
    if (a === 'vault') {
      const V = await import('../lib/vault.js');
      if (b === 'login' && M === 'POST') return send(res, 200, await V.login(await json(req), req));
      const actor = await V.auth(req);
      if (b === 'overview' && M === 'GET') return send(res, 200, await V.overview(actor));
      if (b === 'send' && M === 'POST') return send(res, 201, await V.send(actor, await json(req), req));
      if (b === 'env' && c && !d && M === 'GET') return send(res, 200, await V.envelope(actor, c));
      if (b === 'env' && c && d === 'file' && M === 'GET') { const r = await V.file(actor, c, q('kind') === 'final' ? 'final' : 'original'); return sendPdf(res, r.buf, r.name, !q('dl')); }
      if (b === 'env' && c && d === 'void' && M === 'POST') { const body = await json(req); return send(res, 200, await V.voidEnv(actor, c, body.reason, req)); }
      if (b === 'tpl' && c && d === 'pdf' && M === 'GET') return sendPdf(res, await V.templatePdf(actor, c), 'template.pdf');
      if (b === 'tpl' && c && d === 'form' && M === 'POST') return send(res, 200, await V.setForm(actor, c, await json(req)));
      if (b === 'tpl' && !c && M === 'POST') return send(res, 201, await V.addTemplate(actor, await json(req)));
      throw C.err(404, 'not found');
    }

    // ---- integration API (API key) ----
    if (a === 'v1') {
      const actor = await C.authApi(req);
      if (b === 'envelopes' && !c && M === 'POST') { const env = await C.createEnvelope(actor, await json(req), req); return send(res, 201, withAbs(env, req)); }
      if (b === 'envelopes' && !c && M === 'GET') return send(res, 200, { items: await C.listEnvelopes(actor) });
      if (b === 'envelopes' && c && !d && M === 'GET') return send(res, 200, withAbs(await C.getEnvelope(actor, c), req));
      if (b === 'envelopes' && c && d === 'file' && M === 'GET') { const r = await C.envFile(actor, c, q('kind') === 'final' ? 'final' : 'original'); return sendPdf(res, r.buf, r.name, false); }
      if (b === 'envelopes' && c && d === 'void' && M === 'POST') { const body = await json(req); return send(res, 200, await C.voidEnvelope(actor, c, body.reason, req)); }
      if (b === 'templates' && M === 'GET') return send(res, 200, { items: (await C.listTemplates(actor)).map((t) => ({ id: t.id, name: t.name, roles: t.roles, order: t.order })) });
      throw C.err(404, 'not found');
    }

    // ---- app (admin key) ----
    const actor = await C.authAdmin(req);
    if (a === 'me' && M === 'GET') return send(res, 200, await C.me(actor));
    if (a === 'me' && M === 'POST') { await C.updateWs(actor, await json(req)); return send(res, 200, await C.me({ ...actor, profile: (await C.authAdmin(req)).profile })); }
    if (a === 'webhook-secret' && M === 'GET') return send(res, 200, await C.webhookSecret(actor));
    if (a === 'keys' && M === 'POST') { const body = await json(req); return send(res, 200, await C.createApiKey(actor, body.label)); }
    if (a === 'keys' && b && M === 'DELETE') return send(res, 200, await C.revokeApiKey(actor, b));
    if (a === 'rotate-admin' && M === 'POST') return send(res, 200, await C.rotateAdminKey(actor));
    if (a === 'docs' && M === 'POST') { const buf = await readBody(req); return send(res, 200, await C.uploadDoc(actor, buf, decodeURIComponent(String(req.headers['x-file-name'] || 'document.pdf')))); }
    if (a === 'envelopes' && !b && M === 'GET') return send(res, 200, { items: await C.listEnvelopes(actor) });
    if (a === 'envelopes' && !b && M === 'POST') return send(res, 201, await C.createEnvelope(actor, await json(req), req));
    if (a === 'envelopes' && b && !c && M === 'GET') return send(res, 200, await C.getEnvelope(actor, b));
    if (a === 'envelopes' && b && c === 'file' && M === 'GET') { const r = await C.envFile(actor, b, q('kind') === 'final' ? 'final' : 'original'); return sendPdf(res, r.buf, r.name, !q('dl')); }
    if (a === 'envelopes' && b && c === 'void' && M === 'POST') { const body = await json(req); return send(res, 200, await C.voidEnvelope(actor, b, body.reason, req)); }
    if (a === 'envelopes' && b && c === 'extend' && M === 'POST') { const body = await json(req); return send(res, 200, await C.extendEnvelope(actor, b, body.days, req)); }
    if (a === 'envelopes' && b && c === 'remind' && M === 'POST') { const body = await json(req); return send(res, 200, await C.remind(actor, b, body.signer, req)); }
    if (a === 'envelopes' && b && c === 'reset' && M === 'POST') { const body = await json(req); return send(res, 200, await C.resetSigner(actor, b, body.signer, req)); }
    if (a === 'templates' && !b && M === 'GET') return send(res, 200, { items: await C.listTemplates(actor) });
    if (a === 'templates' && !b && M === 'POST') return send(res, 201, await C.saveTemplate(actor, await json(req)));
    if (a === 'templates' && b && c === 'pdf' && M === 'GET') return sendPdf(res, await C.getTemplateDoc(actor, b), 'template.pdf');
    if (a === 'templates' && b && c === 'form' && M === 'POST') return send(res, 200, await C.setForm(actor, b, await json(req)));
    if (a === 'templates' && b && !c && M === 'DELETE') return send(res, 200, await C.deleteTemplate(actor, b));
    if (a === 'uploads' && b && M === 'GET') { const { getBytes } = await import('../lib/store.js'); const r = await getBytes(`up/${actor.ws}/${b}.pdf`); if (!r) throw C.err(404, 'غير موجود'); return sendPdf(res, r.buf, 'doc.pdf'); }
    if (a === 'demo' && M === 'POST') { if (!actor.profile.super) throw C.err(403, 'forbidden'); const { putJSON } = await import('../lib/store.js'); const body = await json(req); await putJSON('sys/demo.json', { items: (body.items || []).slice(0, 12) }, { overwrite: true }); return send(res, 200, { ok: true }); }
    if (a === 'workspaces' && M === 'GET') return send(res, 200, { items: await C.listWorkspaces(actor) });
    if (a === 'workspaces' && M === 'POST') { const r = await C.createWorkspace(actor, await json(req)); return send(res, 201, { ws: r.profile, adminKey: r.adminKey }); }
    throw C.err(404, 'not found');
  } catch (e) {
    const status = e.status || 500;
    if (status >= 500) console.error('[kon-sign]', e);
    return send(res, status, { error: status >= 500 ? 'حدث خطأ غير متوقع. حاول مرة أخرى' : e.message, code: e.code || undefined });
  }
}
function withAbs(env, req) {
  const base = process.env.PUBLIC_URL || `https://${req.headers['x-forwarded-host'] || req.headers.host}`;
  return { ...env, signers: env.signers.map((s) => ({ ...s, url: base + s.link })) };
}

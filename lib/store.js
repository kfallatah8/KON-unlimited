// Storage: Vercel Blob (public store) with AES-256-GCM for private docs, or local filesystem (AYAN_LOCAL=1)
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const LOCAL = process.env.AYAN_LOCAL === '1';
const LOCAL_DIR = process.env.AYAN_DATA || '/tmp/ayan-data';
const KEY = Buffer.from((process.env.DATA_KEY || '0'.repeat(64)).trim(), 'hex');

let blobMod;
async function blob() { return blobMod ||= await import('@vercel/blob'); }

let ORIGIN = '';
const RECENT = new Map(); // write-through cache: read-your-writes inside one instance
export function baseUrl() {
  if (LOCAL) return '/_local';
  if (ORIGIN) return ORIGIN;
  const t = process.env.BLOB_READ_WRITE_TOKEN || '';
  const id = t.split('_')[3] || '';
  return `https://${id.toLowerCase()}.public.blob.vercel-storage.com`;
}

function enc(obj) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const ct = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), ct]).toString('base64');
}
function dec(txt) {
  const b = Buffer.from(txt, 'base64');
  const d = crypto.createDecipheriv('aes-256-gcm', KEY, b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'));
}

async function rawPut(p, body, contentType, extra = {}) {
  if (LOCAL) {
    const f = path.join(LOCAL_DIR, p);
    await fs.mkdir(path.dirname(f), { recursive: true });
    await fs.writeFile(f, body);
    return { url: baseUrl() + '/' + p };
  }
  const { put } = await blob();
  const r = await put(p, body, { access: 'public', addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60, contentType, ...extra });
  try { ORIGIN = new URL(r.url).origin; } catch {}
  if (typeof body === 'string') { RECENT.set(p, { t: Date.now(), body }); if (RECENT.size > 300) RECENT.delete(RECENT.keys().next().value); }
  return r;
}
async function rawGet(p) {
  if (LOCAL) {
    try { return await fs.readFile(path.join(LOCAL_DIR, p), 'utf8'); } catch { return null; }
  }
  const c = RECENT.get(p); if (c && Date.now() - c.t < 120e3) return c.body;
  const r = await fetch(`${baseUrl()}/${p}?v=${Date.now()}${Math.random().toString(36).slice(2, 6)}`, { cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('blob read ' + r.status + ' ' + p);
  return r.text();
}

export async function putDoc(p, obj) { return rawPut(p, enc(obj), 'application/octet-stream'); }
export async function getDoc(p) { const t = await rawGet(p); return t == null ? null : dec(t); }
export async function putPublic(p, obj, extra) { return rawPut(p, JSON.stringify(obj), 'application/json', extra); }
export async function getPublic(p) { const t = await rawGet(p); return t == null ? null : JSON.parse(t); }
export async function putFile(p, buf, type) { return rawPut(p, buf, type); }

export async function list(prefix, limit = 1000) {
  if (LOCAL) {
    const out = [];
    async function walk(d) {
      let ents = []; try { ents = await fs.readdir(d, { withFileTypes: true }); } catch { return; }
      for (const e of ents) {
        const f = path.join(d, e.name);
        if (e.isDirectory()) await walk(f); else out.push({ pathname: path.relative(LOCAL_DIR, f), url: baseUrl() + '/' + path.relative(LOCAL_DIR, f) });
      }
    }
    await walk(path.join(LOCAL_DIR, prefix.replace(/\/[^/]*$/, '')));
    return out.filter(b => b.pathname.startsWith(prefix)).slice(0, limit);
  }
  const { list } = await blob();
  const out = []; let cursor;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    out.push(...r.blobs); cursor = r.hasMore ? r.cursor : null;
  } while (cursor && out.length < limit);
  return out;
}
export async function del(paths) {
  if (!paths.length) return;
  for (const p of paths) RECENT.delete(p);
  if (LOCAL) { for (const p of paths) await fs.rm(path.join(LOCAL_DIR, p.replace(baseUrl() + '/', '')), { force: true }); return; }
  const { del } = await blob(); await del(paths);
}
export async function clientToken(pathname, opts) {
  if (LOCAL) return { local: true };
  const { generateClientTokenFromReadWriteToken } = await import('@vercel/blob/client');
  return { token: await generateClientTokenFromReadWriteToken({ pathname, ...opts }) };
}
export const isLocal = LOCAL;

export async function selfTest() {
  const derived = baseUrl(); const v = String(Date.now());
  const r = await rawPut('h/ping.json', JSON.stringify({ v }), 'application/json');
  RECENT.delete('h/ping.json');
  let read = null; try { read = await rawGet('h/ping.json'); } catch (e) { read = 'ERR ' + e.message; }
  return { derived, origin: ORIGIN, put: r.url, readOk: !!read && read.includes(v), read: String(read).slice(0, 80) };
}

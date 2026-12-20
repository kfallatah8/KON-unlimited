// Storage: Vercel Blob (private) in production, local folder in development.
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const USE_BLOB = !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) && !process.env.KS_LOCAL;
const ROOT = process.env.KS_DATA || path.join(process.cwd(), '.data');
let blobMod = null;
async function B() { return blobMod || (blobMod = await import('@vercel/blob')); }

export class Conflict extends Error { constructor(m) { super(m || 'conflict'); this.code = 'CONFLICT'; } }
export class Exists extends Error { constructor(m) { super(m || 'exists'); this.code = 'EXISTS'; } }

const sha1 = (b) => crypto.createHash('sha1').update(b).digest('hex');

async function streamToBuf(stream) {
  const chunks = [];
  const reader = stream.getReader();
  for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(Buffer.from(value)); }
  return Buffer.concat(chunks);
}

const TRACE = !!process.env.KS_TRACE;
const tr = async (op, p, f) => { if (!TRACE) return f(); const t = Date.now(); try { return await f(); } finally { console.log(`[blob] ${op} ${Date.now() - t}ms ${p}`); } };
export async function getBytes(p, o = {}) { return tr('get', p, () => getBytes0(p, o)); }
async function getBytes0(p, { fresh = false } = {}) {
  if (!USE_BLOB) {
    try { const b = await fs.readFile(path.join(ROOT, p)); return { buf: b, etag: sha1(b) }; }
    catch { return null; }
  }
  const { get, head } = await B();
  const read = async (target) => {
    let r;
    try { r = await get(target, { access: 'private', useCache: false }); }
    catch (e) { if (/not found|404/i.test(String(e && e.message))) return null; throw e; }
    if (!r || r.statusCode !== 200 || !r.stream) return null;
    return { buf: await streamToBuf(r.stream), etag: String(r.blob.etag || '').replace(/^W\//, ''), url: r.blob.url };
  };
  const first = await read(p);
  if (!fresh) return first;
  // Authoritative check: compare with the metadata API; if a cached copy slipped through, re-read with a unique URL.
  let h = null; try { h = await head(p); } catch (e) { if (!/not found|404/i.test(String(e && e.message))) throw e; }
  if (!h) return null;
  if (first && first.etag === h.etag) return first;
  for (let i = 0; i < 4; i++) {
    const u = new URL(h.url); u.searchParams.set('v', Date.now().toString(36) + i);
    const r2 = await read(u.toString());
    if (r2 && r2.etag === h.etag) return r2;
    await new Promise((r) => setTimeout(r, 150 * (i + 1)));
  }
  return first; // stale: ifMatch will fail and the caller retries
}

export async function putBytes(p, buf, o = {}) { return tr('put', p + ' ' + buf.length, () => putBytes0(p, buf, o)); }
async function putBytes0(p, buf, { contentType = 'application/octet-stream', overwrite = false, ifMatch } = {}) {
  if (!USE_BLOB) {
    const f = path.join(ROOT, p);
    await fs.mkdir(path.dirname(f), { recursive: true });
    let cur = null; try { cur = await fs.readFile(f); } catch {}
    if (cur && !overwrite) throw new Exists(p);
    if (ifMatch && (!cur || sha1(cur) !== ifMatch)) throw new Conflict(p);
    await fs.writeFile(f, buf);
    return { etag: sha1(buf) };
  }
  const { put } = await B();
  try {
    const r = await put(p, buf, { access: 'private', contentType, allowOverwrite: !!overwrite, addRandomSuffix: false, cacheControlMaxAge: 60, ...(ifMatch ? { ifMatch } : {}) });
    return { etag: r.etag };
  } catch (e) {
    const m = String(e && (e.name + ' ' + e.message));
    if (/Precondition|412/i.test(m)) throw new Conflict(p);
    if (/already exists|exists/i.test(m)) throw new Exists(p);
    throw e;
  }
}

export async function getJSON(p) { const r = await getBytes(p); return r ? JSON.parse(r.buf.toString('utf8')) : null; }
export async function getJSONE(p, o) { const r = await getBytes(p, o); return r ? { data: JSON.parse(r.buf.toString('utf8')), etag: r.etag } : null; }
export async function putJSON(p, obj, opts = {}) { return putBytes(p, Buffer.from(JSON.stringify(obj)), { contentType: 'application/json', ...opts }); }

// Optimistic read-modify-write. fn(current|null) returns next object (or undefined to skip).
export async function update(p, fn, tries = 8) {
  for (let i = 0; i < tries; i++) {
    const cur = await getJSONE(p, { fresh: i > 0 });
    const next = await fn(cur ? cur.data : null);
    if (next === undefined) return cur ? cur.data : null;
    try {
      if (cur) await putJSON(p, next, { overwrite: true, ifMatch: cur.etag });
      else await putJSON(p, next, { overwrite: false });
      return next;
    } catch (e) {
      if (e.code !== 'CONFLICT' && e.code !== 'EXISTS') throw e;
      console.warn('[kon-sign] update retry', p, i, e.code, cur && cur.etag);
      await new Promise((r) => setTimeout(r, 40 + Math.random() * 120 * (i + 1)));
    }
  }
  throw new Error('busy, try again');
}

export async function list(prefix) { return tr('list', prefix, () => list0(prefix)); }
async function list0(prefix) {
  if (!USE_BLOB) {
    const out = [];
    async function walk(d) {
      let ents = []; try { ents = await fs.readdir(d, { withFileTypes: true }); } catch { return; }
      for (const e of ents) { const f = path.join(d, e.name); if (e.isDirectory()) await walk(f); else out.push(path.relative(ROOT, f).split(path.sep).join('/')); }
    }
    await walk(path.join(ROOT, prefix));
    return out.filter((x) => x.startsWith(prefix));
  }
  const { list: l } = await B();
  const out = []; let cursor;
  do { const r = await l({ prefix, cursor, limit: 1000 }); r.blobs.forEach((b) => out.push(b.pathname)); cursor = r.hasMore ? r.cursor : null; } while (cursor);
  return out;
}

export async function del(p) { return tr('del', p, () => del0(p)); }
async function del0(p) {
  if (!USE_BLOB) { try { await fs.unlink(path.join(ROOT, p)); } catch {} return; }
  const { del: d } = await B(); try { await d(p); } catch {}
}

export const backend = USE_BLOB ? 'blob' : 'fs';

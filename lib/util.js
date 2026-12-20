import crypto from 'node:crypto';
import * as S from './store.js';

export const now = () => new Date().toISOString();
export const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');
const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function rid(n = 10) { const b = crypto.randomBytes(n); let s = ''; for (const x of b) s += ALPH[x % ALPH.length]; return s; }
export const token = (n = 24) => crypto.randomBytes(n).toString('base64url');
export const hashKey = (k) => sha256('kon-sign:' + String(k || ''));

export function clean(s, max = 300) { return String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max); }
export function normPhone(p) {
  let d = String(p || '').replace(/[^\d+]/g, '').replace(/^\+/, '').replace(/^00/, '');
  d = d.replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
  if (/^05\d{8}$/.test(d)) d = '966' + d.slice(1);
  if (/^5\d{8}$/.test(d)) d = '966' + d;
  return d;
}
export function maskPhone(p) { const d = normPhone(p); return d ? d.slice(0, 5) + '•••' + d.slice(-2) : ''; }
export function maskName(n) {
  return String(n || '').split(/\s+/).filter(Boolean).map((w) => { const c = [...w]; return c[0] + (c.length > 1 ? '•'.repeat(Math.min(3, c.length - 1)) : ''); }).join(' ');
}
export function clientInfo(req) {
  const h = req.headers || {};
  const ip = String(h['x-forwarded-for'] || h['x-real-ip'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  const ua = clean(h['user-agent'] || '', 400);
  const country = clean(h['x-vercel-ip-country'] || '', 4);
  const city = (() => { try { return decodeURIComponent(h['x-vercel-ip-city'] || ''); } catch { return ''; } })().slice(0, 60);
  return { ip, ua, country, city };
}
export function device(ua) {
  ua = String(ua || '');
  const os = /iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac OS/.test(ua) ? 'macOS' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : 'Other';
  const br = /Edg\//.test(ua) ? 'Edge' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  return `${br} · ${os}`;
}

// Riyadh time formatting (UTC+3, no DST)
export function riyadh(iso) {
  if (!iso) return '';
  const d = new Date(new Date(iso).getTime() + 3 * 3600e3);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`;
}

// Platform seal key (Ed25519), created once and kept in private storage.
let sealCache = null;
export async function sealKey() {
  if (sealCache) return sealCache;
  let k = await S.getJSON('sys/seal-key.json');
  if (!k) {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
    const fresh = { kid: 'ks-' + rid(6).toLowerCase(), created: now(), pub: publicKey.export({ type: 'spki', format: 'pem' }), priv: privateKey.export({ type: 'pkcs8', format: 'pem' }) };
    try { await S.putJSON('sys/seal-key.json', fresh, { overwrite: false }); k = fresh; }
    catch { k = await S.getJSON('sys/seal-key.json'); }
  }
  sealCache = k; return k;
}
export function canonical(o) {
  if (Array.isArray(o)) return '[' + o.map(canonical).join(',') + ']';
  if (o && typeof o === 'object') return '{' + Object.keys(o).sort().map((k) => JSON.stringify(k) + ':' + canonical(o[k])).join(',') + '}';
  return JSON.stringify(o);
}
export async function seal(obj) {
  const k = await sealKey();
  const msg = Buffer.from(canonical(obj));
  return { kid: k.kid, alg: 'Ed25519', sig: crypto.sign(null, msg, crypto.createPrivateKey(k.priv)).toString('base64') };
}
export async function verifySeal(obj, s) {
  const k = await sealKey();
  if (!s || s.kid !== k.kid) return false;
  try { return crypto.verify(null, Buffer.from(canonical(obj)), crypto.createPublicKey(k.pub), Buffer.from(s.sig, 'base64')); } catch { return false; }
}
export const hmac = (secret, body) => crypto.createHmac('sha256', secret).update(body).digest('hex');

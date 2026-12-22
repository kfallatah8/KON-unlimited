// Newsletter + concierge sign-ups. Stores each entry in Vercel Blob (private) and pings ntfy if set.
import { put } from '@vercel/blob';
const LISTS = new Set(['weekly','realestate','founders','services','investors','saudi-en','concierge']);
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  const email = String(b.email || '').trim().slice(0, 200);
  const list = LISTS.has(b.list) ? b.list : 'weekly';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ ok: false, error: 'email' });
  if (b.website) return res.status(200).json({ ok: true }); // honeypot
  const clean = {};
  for (const k of ['sector','name','country','need','message','lang','page']) if (b[k]) clean[k] = String(b[k]).slice(0, 1000);
  const entry = { email, list, ...clean, at: new Date().toISOString(), ua: String(req.headers['user-agent'] || '').slice(0, 200) };
  try {
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      await put(`guide/${list}/${id}.json`, JSON.stringify(entry), { access: 'private', contentType: 'application/json', addRandomSuffix: false });
    }
    if (process.env.NTFY_TOPIC) {
      await fetch(`https://ntfy.sh/${process.env.NTFY_TOPIC}`, { method: 'POST', body: `KON Guide · ${list}${clean.need ? ' · ' + clean.need : ''}` });
    }
  } catch (e) { console.error('subscribe', e.message); return res.status(500).json({ ok: false }); }
  return res.status(200).json({ ok: true, stored: !!process.env.BLOB_READ_WRITE_TOKEN });
}

// Engagement for one client link. POST: one anonymous visit record (no name, no number) -> Blob e/<ck>/<time>-<rand>.json.
// GET ?ck=&pass=: totals for the developer's delivery page, studio passcode required.
const { put, list } = require('@vercel/blob');
const crypto = require('crypto');
const CK = /^[a-z0-9]{6,14}$/;
const n01 = v => (v ? 1 : 0), txt = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'POST'){
    let b = req.body; if (typeof b === 'string'){ try { b = JSON.parse(b); } catch (e) { b = null; } }
    if (!b || !CK.test(String(b.ck || ''))) return res.status(400).json({ ok: false });
    const r = { at: new Date().toISOString(), dur: Math.max(0, Math.min(7200, Math.round(+b.dur || 0))), rooms: (Array.isArray(b.rooms) ? b.rooms : []).slice(0, 30).map(x => txt(x, 40)).filter(Boolean),
      tour: Math.max(0, Math.min(1, +b.tour || 0)), ext: n01(b.ext), ar: n01(b.ar), photo: n01(b.photo), wa: n01(b.wa), lead: n01(b.lead), mob: n01(b.mob), embed: n01(b.embed), unit: txt(b.unit, 20) };
    if (r.dur < 4) return res.status(204).end();
    try { await put('e/' + b.ck + '/' + Date.now() + '-' + crypto.randomBytes(5).toString('hex') + '.json', JSON.stringify(r), { access: 'public', contentType: 'application/json', addRandomSuffix: false }); }
    catch (e) { console.error('engage', e.message); return res.status(500).json({ ok: false }); }
    return res.status(204).end();
  }
  if (req.method !== 'GET') return res.status(405).json({ ok: false });
  const ck = String(req.query.ck || ''), pass = process.env.KON_PASS || process.env.RENDER_PASS;
  if (!CK.test(ck)) return res.status(400).json({ ok: false });
  if (!pass || String(req.query.pass || '') !== pass) return res.status(401).json({ ok: false });
  try {
    let blobs = [], cursor; do { const p = await list({ prefix: 'e/' + ck + '/', limit: 1000, cursor }); blobs = blobs.concat(p.blobs); cursor = p.hasMore ? p.cursor : null; } while (cursor && blobs.length < 5000);
    const total = blobs.length; blobs.sort((a, b) => (a.pathname < b.pathname ? 1 : -1)); const take = blobs.slice(0, 400), recs = [];
    for (let i = 0; i < take.length; i += 25) recs.push(...(await Promise.all(take.slice(i, i + 25).map(x => fetch(x.url).then(r => r.json()).catch(() => null)))).filter(Boolean));
    const m = recs.length || 1, rooms = {}; let dur = 0, tour = 0, ar = 0, photo = 0, ext = 0, lead = 0, wa = 0, phone = 0, last = '';
    for (const r of recs){ dur += r.dur || 0; tour += r.tour >= 1 ? 1 : 0; ar += r.ar; photo += r.photo; ext += r.ext; lead += r.lead; wa += r.wa; phone += r.mob || 0; if (r.at > last) last = r.at; for (const x of new Set(r.rooms || [])) rooms[x] = (rooms[x] || 0) + 1; }
    const k = total / m; // extrapolate counts when only the newest 400 were read
    return res.status(200).json({ n: total, avg: dur / m, tour: tour / m, ar: Math.round(ar * k), photo: Math.round(photo * k), ext: Math.round(ext * k), lead: Math.round(lead * k), wa: Math.round(wa * k), phone: Math.round(phone * k), last,
      rooms: Object.entries(rooms).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([x, c]) => [x, Math.round(c * k)]) });
  } catch (e) { console.error('engage get', e.message); return res.status(500).json({ ok: false }); }
};

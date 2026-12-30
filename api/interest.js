// POST /api/interest: a buyer registered interest in the Yaqout auction.
// Forwards it server side to KON's lead store (kon-unlimited.com/api/lead): saved in the private
// leads store and pushed to khalid's phone. No secrets live here.
const LEAD_URL = 'https://www.kon-unlimited.com/api/lead';
const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (_) { b = null; } }
  b = b || {};
  if (b.website) return res.status(200).json({ ok: true }); // honeypot
  const name = clip(b.name, 120), phone = clip(b.phone, 20).replace(/[^\d+]/g, '');
  if (name.length < 2 || !/^(\+?966|0)?5\d{8}$/.test(phone)) return res.status(400).json({ ok: false, error: 'fields' });
  const lots = Array.isArray(b.lots) ? b.lots.slice(0, 20).map(x => clip(String(x), 8)).filter(Boolean) : [];
  const goal = clip(b.goal, 60);
  const lead = {
    kind: 'contact', lang: 'ar', name, phone,
    company: 'تقصي × كُن · مخطط الياقوت', city: 'جدة',
    title: 'مزاد الياقوت · ' + (goal || 'اهتمام'),
    priority: lots.length ? 'auction · ' + lots.length + ' lots' : 'auction',
    brief: ['تسجيل اهتمام بمزاد مخطط الياقوت شمال جدة', 'الهدف: ' + (goal || 'لم يحدد'), 'القطع: ' + (lots.length ? lots.map(x => (x === 'C1' ? 'بدون رقم' : x)).join(' و ') : 'لم يحدد'), b.wa ? 'رقم المبيعات في الرابط: ' + clip(String(b.wa), 20) : ''].filter(Boolean).join('\n'),
    page: clip(b.page, 300), referrer: clip(b.referrer, 300),
  };
  try {
    const r = await fetch(LEAD_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(lead) });
    const j = await r.json().catch(() => ({}));
    console.info('TQ_INTEREST', r.status, j && j.id); // no personal data in the log
    return res.status(r.ok && j.ok ? 200 : 502).json({ ok: !!(r.ok && j.ok) });
  } catch (e) {
    console.error('TQ_INTEREST_FAIL', e && e.message);
    return res.status(502).json({ ok: false });
  }
};

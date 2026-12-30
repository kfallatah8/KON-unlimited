// POST /api/lead: a buyer asked about a plot, a plaza unit or saved a match in Atlas.
// Forwarded server side to KON's lead store (www.kon-unlimited.com/api/lead): kept in the private
// leads store and pushed to the team's phone. The apex domain 308-redirects, so www is required.
const LEAD_URL = 'https://www.kon-unlimited.com/api/lead';
const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : v == null ? '' : String(v).slice(0, n));

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (_) { b = null; } }
  b = b || {};
  if (b.website) return res.status(200).json({ ok: true }); // honeypot
  const phone = clip(b.phone, 20).replace(/[^\d+]/g, '');
  if (!/^(\+?966|0)?5\d{8}$/.test(phone)) return res.status(400).json({ ok: false, error: 'phone' });
  const name = clip(b.name, 120) || 'بدون اسم';
  const planName = clip(b.plan, 80) || 'المخطط التجريبي';
  const what = { plot: 'معاينة قطعة', plaza: 'وحدة في البلازا', match: 'طلب مطابقة' }[b.type] || 'اهتمام';
  const lead = {
    kind: 'contact', lang: 'ar', name, phone,
    company: 'أطلس كُن · ' + planName, city: clip(b.city, 40) || 'جدة',
    title: 'أطلس · ' + what + (b.ref ? ' ' + clip(b.ref, 12) : ''),
    priority: b.client ? 'client plan · ' + clip(b.client, 24) : 'atlas demo',
    brief: [
      'طلب من أطلس كُن: ' + what, 'المخطط: ' + planName,
      b.ref ? 'القطعة أو الوحدة: ' + clip(b.ref, 12) : '', b.goal ? 'الهدف: ' + clip(b.goal, 40) : '',
      b.note ? clip(b.note, 400) : '', b.wa ? 'رقم المبيعات في الرابط: ' + clip(b.wa, 20) : '',
    ].filter(Boolean).join('\n'),
    page: clip(b.page, 300), referrer: clip(b.referrer, 300),
  };
  try {
    const r = await fetch(LEAD_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(lead) });
    const j = await r.json().catch(() => ({}));
    console.info('ATLAS_LEAD', r.status, j && j.id); // no personal data in logs
    return res.status(r.ok && j.ok ? 200 : 502).json({ ok: !!(r.ok && j.ok) });
  } catch (e) {
    console.error('ATLAS_LEAD_FAIL', e && e.message);
    return res.status(502).json({ ok: false });
  }
};

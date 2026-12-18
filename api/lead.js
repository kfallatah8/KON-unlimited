// Buyer request from inside the 3D model («احجز معاينة / اطلب السعر»). The buyer ticked the PDPL consent box.
// Nothing personal is stored here: the request is passed to KON's lead inbox (kon-unlimited.com/api/lead -> private store + phone alert).
const TARGET = process.env.LEAD_TARGET || 'https://kon-unlimited.com/api/lead';
const hits = new Map();
const txt = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const origin = String(req.headers.origin || ''); if (origin && !/^https:\/\/(kon-3d[a-z0-9-]*\.vercel\.app|([a-z0-9-]+\.)*kon-unlimited\.com|([a-z0-9-]+\.)*kon\.sa|konunlimited[a-z0-9-]*\.vercel\.app)$/.test(origin)) return res.status(403).json({ ok: false });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(), now = Date.now(), h = (hits.get(ip) || []).filter(t => now - t < 600000);
  if (h.length >= 5) return res.status(429).json({ ok: false }); h.push(now); hits.set(ip, h);
  let b = req.body; if (typeof b === 'string'){ try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b) return res.status(400).json({ ok: false });
  if (b.website) return res.status(200).json({ ok: true }); // honeypot
  const name = txt(b.name, 80), phone = txt(b.phone, 20).replace(/[^\d+]/g, ''), digits = phone.replace(/\D/g, '');
  if (name.length < 2 || digits.length < 9 || digits.length > 15 || b.consent !== true) return res.status(400).json({ ok: false, error: 'fields' });
  const visit = b.intent !== 'price', unit = txt(b.unit, 20), title = txt(b.title, 120), project = txt(b.project, 120), dev = txt(b.dev, 120), when = txt(b.when, 30);
  const rooms = (Array.isArray(b.rooms) ? b.rooms : []).slice(0, 12).map(x => txt(x, 40)).filter(Boolean), dur = Math.max(0, Math.round(+b.dur || 0));
  const brief = [
    'الطلب: ' + (visit ? 'حجز معاينة' : 'السعر والتفاصيل'),
    'الوحدة: ' + [unit && 'رقم ' + unit, title, project].filter(Boolean).join(' · '),
    dev && 'المطوّر: ' + dev, when && 'الوقت المناسب: ' + when,
    'تفاعل العميل قبل الطلب: ' + (dur >= 60 ? Math.floor(dur / 60) + ' دقيقة ' : '') + (dur % 60) + ' ثانية' + (b.tour >= 1 ? ' · أكمل الجولة كاملة' : '') + (b.ar ? ' · فتح الواقع المعزز' : '') + (b.photo ? ' · حفظ صورة 4K' : '') + (b.ext ? ' · شاف المبنى من برّا' : ''),
    rooms.length && 'الغرف اللي شافها: ' + rooms.join('، '),
    'الموافقة: وافق العميل على مشاركة اسمه ورقمه مع فريق المبيعات لهذه الوحدة فقط',
  ].filter(Boolean).join('\n');
  try {
    const r = await fetch(TARGET, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'contact', lang: 'ar', name, phone, company: dev, title: 'مُجسِّم كُن · ' + (visit ? 'طلب معاينة' : 'طلب سعر') + (title ? ' · ' + title : ''), priority: visit ? 'high' : 'medium', brief, page: txt(b.page, 300), referrer: 'kon-3d', utm: 'src=kon-3d' }) });
    if (!r.ok) throw new Error('target ' + r.status);
  } catch (e) { console.error('KON3D_LEAD_FAILED', e.message); return res.status(502).json({ ok: false }); }
  console.info('KON3D_LEAD', visit ? 'visit' : 'price'); // no personal data in logs
  return res.status(200).json({ ok: true });
};

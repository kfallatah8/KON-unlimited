// GET /p/<id> (rewritten here): a shareable plot link with its own WhatsApp/X preview text,
// then straight into the map at that plot. Keeps ?client= / ?wa= / ?s= from the shared link.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => Math.round(n).toLocaleString('en-US');
module.exports = async (req, res) => {
  const q = req.query || {}, id = String(q.id || '').slice(0, 12);
  const client = /^[a-z0-9-]{1,24}$/.test(q.client || '') ? q.client : '';
  const keep = new URLSearchParams(); for (const k of ['client', 'wa', 's']) if (q[k]) keep.set(k, String(q[k]).slice(0, 40));
  const qs = keep.toString() ? '?' + keep : '';
  const host = 'https://' + (req.headers['x-forwarded-host'] || req.headers.host);
  let title = 'قطعة ' + id + ' · أطلس كُن', desc = 'شوف القطعة على الأرض الحقيقية مع كل تفاصيلها';
  try {
    const r = await fetch(host + '/data/' + (client ? 'clients/' + client + '-plan.json' : 'plan.json'));
    const d = await r.json(), p = (d.plots || []).find(x => String(x.id) === id);
    if (p) {
      const nm = p.no ? 'قطعة ' + p.no : (client ? 'القطعة التجارية' : 'قطعة ' + p.id);
      title = nm + (p.status === 'available' ? ' متاحة' : '') + ' · ' + (d.plan && d.plan.name || 'أطلس كُن');
      desc = [fmt(p.area) + ' م²', p.usage, p.facing, p.total ? fmt(p.total) + ' ر.س' : ''].filter(Boolean).join(' · ');
    }
  } catch (_) {}
  const to = '/' + qs + '#p=' + encodeURIComponent(id);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600');
  res.status(200).send(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#06161A">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${host}/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="ar_SA"><meta name="twitter:card" content="summary_large_image">
<script>location.replace(${JSON.stringify(to)})</script></head><body style="background:#06161A;color:#eee;font:18px system-ui;display:grid;place-items:center;min-height:100vh"><a style="color:#dcc694" href="${esc(to)}">افتح القطعة</a></body></html>`);
};

// Seeds KON workspace + demo workspaces, templates and public demo forms through the HTTP API.
import fs from 'node:fs';
import path from 'node:path';
const DEMOS = [
  { id: 'kon-demo', ws: { name: 'كُن أنليميتد · تجربة', sector: 'consulting', color: '#12A596' }, file: 'nda', tpl: 'اتفاقية عدم إفصاح متبادلة', roles: [['guest', 'الطرف الثاني'], ['kon', 'كُن أنليميتد']], form: { title: 'اتفاقية عدم إفصاح تجريبية', intro: 'نموذج تجريبي ببيانات افتراضية · وقع كأنك شريك جديد واستلم النسخة المختومة', sector: 'استشارات وتطوير أعمال', note: 'اتفاقية من صفحة واحدة مع اسم وتوقيع وتاريخ' } },
  { id: 'sura', ws: { name: 'سُرى لتأجير السيارات', sector: 'car-rental', color: '#C8102E' }, file: 'rental', tpl: 'ملحق استلام وتسليم المركبة', roles: [['renter', 'المستأجر'], ['agent', 'موظف الفرع']], form: { title: 'ملحق استلام المركبة', intro: 'نموذج تجريبي ببيانات افتراضية · أشر على الإقرارات وأرفق صورة أي بطاقة بدل الرخصة ثم وقع', sector: 'تأجير السيارات', note: 'إقرارات ورقم رخصة وصورة مرفقة' } },
  { id: 'ofuq', ws: { name: 'مكتب أُفق للمحاماة', sector: 'law', color: '#1F4D3F' }, file: 'law', tpl: 'اتفاقية تقديم خدمات قانونية', roles: [['client', 'العميل'], ['lawyer', 'المحامي المسؤول']], form: { title: 'اتفاقية أتعاب تجريبية', intro: 'نموذج تجريبي ببيانات افتراضية · وقع كعميل مع الأحرف الأولى والإقرارات', sector: 'المحاماة', note: 'توقيع وأحرف أولى وإقرارات ورقم هوية' } },
  { id: 'luma', ws: { name: 'لُمى بيوتي هاوس', sector: 'salon', color: '#B07A8C' }, file: 'consent', tpl: 'نموذج تسجيل وموافقة قبل الخدمة', roles: [['guest', 'العميلة']], form: { title: 'نموذج التسجيل والموافقة', intro: 'نموذج تجريبي ببيانات افتراضية · هكذا تعبئ العميلة نموذجها من رمز QR في الاستقبال', sector: 'الصالونات والتجميل', note: 'معلومات صحية وموافقات وتوقيع' } },
];

export async function seed(BASE, dir, keys = {}, save = () => {}) {
  const FIELDS = JSON.parse(fs.readFileSync(path.join(dir, 'fields.json'), 'utf8'));
  async function call(p, { method = 'GET', key, body, raw, headers = {} } = {}) {
    const r = await fetch(BASE + p, { method, headers: { ...(key ? { 'x-kon-key': key } : {}), ...(body && !raw ? { 'content-type': 'application/json' } : {}), ...headers }, body: raw ? body : body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`${p} ${r.status} ${JSON.stringify(j)}`); return j;
  }
  if (!keys.kon) { const b = await call('/api/bootstrap', { method: 'POST' }); keys.kon = b.adminKey; save(keys); }
  await call('/api/me', { method: 'POST', key: keys.kon, body: { name: 'كُن أنليميتد', color: '#12A596' } });
  const demoItems = [];
  for (const d of DEMOS) {
    if (!keys[d.id]) { const w = await call('/api/workspaces', { method: 'POST', key: keys.kon, body: d.ws }); keys[d.id] = w.adminKey;  }
    const key = keys[d.id];
    const existing = (await call('/api/templates', { key })).items;
    const pdf = fs.readFileSync(path.join(dir, `${d.file}.pdf`));
    const up = async () => call('/api/docs', { method: 'POST', key, raw: true, body: pdf, headers: { 'content-type': 'application/pdf', 'x-file-name': encodeURIComponent(d.file + '.pdf') } });
    const roles = d.roles.map(([k, l], i) => ({ key: k, label: l, order: i + 1 }));
    if (!existing.find((t) => t.name === d.tpl)) { const doc = await up(); await call('/api/templates', { method: 'POST', key, body: { name: d.tpl, docId: doc.id, roles, order: roles.length > 1 ? 'sequential' : 'parallel', fields: FIELDS[d.file] } }); }
    let formTpl = existing.find((t) => t.name === d.form.title);
    if (!formTpl) { const doc = await up(); formTpl = await call('/api/templates', { method: 'POST', key, body: { name: d.form.title, docId: doc.id, roles: [roles[0]], order: 'parallel', fields: FIELDS[d.file].filter((f) => f.role === roles[0].key) } }); }
    const f = await call(`/api/templates/${formTpl.id}/form`, { method: 'POST', key, body: { title: d.form.title, intro: d.form.intro, enabled: true } });
    demoItems.push({ url: `/f/?f=${f.token}`, title: d.form.title, sector: d.form.sector, note: d.form.note, ws: d.id });
  }
  await call('/api/demo', { method: 'POST', key: keys.kon, body: { items: demoItems } });
  
  for (const d of DEMOS) if (keys[d.id]) save(keys);
  await call('/api/demo', { method: 'POST', key: keys.kon, body: { items: demoItems } });
  return { keys, demo: demoItems };
}

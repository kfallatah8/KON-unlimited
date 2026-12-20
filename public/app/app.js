import { $, $$, h, api as rawApi, toast, sheet, confirmSheet, fmtDate, ago, dur, money, waLink, copy, STATUS, SSTATUS, pill, ICON, icon, applyBrand } from '/assets/ks.js';
import { sendWizard } from '/app/send.js';

// ---------- auth ----------
if (location.hash.startsWith('#k=')) { localStorage.setItem('ks-admin', decodeURIComponent(location.hash.slice(3))); history.replaceState(null, '', location.pathname + '#home'); }
let KEY = localStorage.getItem('ks-admin') || '';
export const api = (p, o = {}) => rawApi(p, { ...o, headers: { ...(o.headers || {}), 'x-kon-key': KEY } });
export const S = { me: null, items: [], tpls: null };
const ORIGIN = location.origin;
export const fullLink = (l) => ORIGIN + l;

function loginView(msg) {
  const inp = h('input', { class: 'in ltr', placeholder: 'ksa_…', autocomplete: 'off' });
  const go = async () => { KEY = inp.value.trim(); localStorage.setItem('ks-admin', KEY); boot(); };
  $('#root').replaceChildren(h('div', { class: 'card login col' },
    h('div', { class: 'brandmark' }, h('div', { class: 'lg' }, 'ك'), h('div', {}, h('div', { style: 'font-weight:600' }, 'توقيع كُن'), h('div', { class: 'tiny mut' }, 'لوحة الإرسال والمتابعة'))),
    h('h1', { class: 'display', style: 'font-size:26px;margin-top:8px' }, 'الدخول إلى مساحتك'),
    h('p', { class: 'mut small', style: 'margin:0' }, 'افتح رابط الدخول الخاص الذي وصلك أو الصق مفتاح الدخول هنا'),
    msg ? h('div', { class: 'pill bad', style: 'align-self:flex-start' }, msg) : null,
    inp, h('button', { class: 'btn pri block', onclick: go }, 'دخول')));
  inp.onkeydown = (e) => e.key === 'Enter' && go();
}

// ---------- shell ----------
const NAV = [
  ['home', 'الرئيسية', 'home'], ['docs', 'المستندات', 'list'], ['send', 'إرسال', 'plus'], ['tpl', 'القوالب والنماذج', 'tpl'],
  ['connect', 'الربط بالأنظمة', 'plug'], ['settings', 'الإعدادات', 'gear'], ['clients', 'مساحات العملاء', 'users'],
];
function shell() {
  const sup = S.me.profile.super;
  const side = h('aside', { class: 'side' },
    h('div', { class: 'brandmark', style: 'padding:4px 8px 10px' }, logoEl(), h('div', { class: 'grow' }, h('div', { style: 'font-weight:600;line-height:1.2' }, S.me.profile.name), h('div', { class: 'tiny mut' }, 'توقيع كُن'))),
    h('button', { class: 'btn pri block send', onclick: () => go('send') }, icon('pen'), 'إرسال للتوقيع'),
    NAV.filter(([k]) => k !== 'send' && (k !== 'clients' || sup)).map(([k, l, ic]) => h('button', { class: 'nav', 'data-r': k, onclick: () => go(k) }, icon(ic), l)),
    h('div', { class: 'grow' }),
    h('a', { class: 'tiny mut', href: '/v/', target: '_blank', style: 'padding:8px 12px' }, 'صفحة التحقق العامة'),
    h('a', { class: 'tiny mut', href: '/developers/', target: '_blank', style: 'padding:0 12px 8px' }, 'دليل المطورين'));
  const tabs = h('nav', { class: 'tabs' },
    h('button', { 'data-r': 'home', onclick: () => go('home') }, icon('home'), 'الرئيسية'),
    h('button', { 'data-r': 'docs', onclick: () => go('docs') }, icon('list'), 'المستندات'),
    h('button', { class: 'mid', 'data-r': 'send', onclick: () => go('send'), 'aria-label': 'إرسال' }, h('span', {}, icon('plus'))),
    h('button', { 'data-r': 'tpl', onclick: () => go('tpl') }, icon('tpl'), 'القوالب'),
    h('button', { 'data-r': 'more', onclick: () => go('more') }, icon('more'), 'المزيد'));
  const top = h('div', { class: 'topbar' }, h('div', { class: 'brandmark grow', id: 'tb' }), h('button', { class: 'btn sm', onclick: () => refresh(true) , 'aria-label': 'تحديث'}, 'تحديث'));
  $('#root').replaceChildren(h('div', { class: 'shell' }, side, h('div', { class: 'main' }, top, h('div', { class: 'view', id: 'view' }))), tabs);
}
const logoEl = () => h('div', { class: 'lg', style: `background:${S.me.profile.color || 'var(--ink)'}` }, S.me.profile.logo ? h('img', { src: S.me.profile.logo, alt: '' }) : (S.me.profile.name || 'K').trim()[0]);
export function go(r) { if (location.hash !== '#' + r) location.hash = r; else route(); }
window.addEventListener('hashchange', () => route());
async function route() {
  const [r, arg] = (location.hash.slice(1) || 'home').split('/');
  $$('[data-r]').forEach((b) => b.classList.toggle('on', b.dataset.r === r || (r === 'doc' && b.dataset.r === 'docs') || (['connect', 'settings', 'clients'].includes(r) && b.dataset.r === 'more')));
  const tb = $('#tb'); if (tb) { tb.replaceChildren(h('span', { style: 'font-weight:600' }, (NAV.find((n) => n[0] === r) || ['', r === 'doc' ? 'المستند' : r === 'more' ? 'المزيد' : ''])[1])); }
  const v = $('#view'); window.scrollTo(0, 0);
  try {
    if (r === 'home') return homeView(v);
    if (r === 'docs') return docsView(v);
    if (r === 'doc') return docView(v, arg);
    if (r === 'send') return sendWizard(v, { tplId: arg });
    if (r === 'newtpl') return sendWizard(v, { mode: 'template' });
    if (r === 'tpl') return tplView(v);
    if (r === 'connect') return connectView(v);
    if (r === 'settings') return settingsView(v);
    if (r === 'clients') return clientsView(v);
    if (r === 'more') return moreView(v);
    homeView(v);
  } catch (e) { v.replaceChildren(h('div', { class: 'card pad' }, e.message)); }
}
export async function refresh(show) {
  const r = await api('/api/envelopes'); S.items = r.items; if (show) { toast('تم التحديث'); route(); }
  return S.items;
}

async function boot() {
  if (!KEY) return loginView();
  try { S.me = await api('/api/me'); }
  catch (e) { if (e.status === 401) { localStorage.removeItem('ks-admin'); return loginView('المفتاح غير صحيح أو تم تغييره'); } return loginView(e.message); }
  applyBrand(S.me.profile);
  shell();
  await refresh();
  route();
}

// ---------- results + gap radar ----------
const H = 3600e3;
function stats(items) {
  const now = Date.now(); const ry = new Date(now + 3 * H); const monthStart = Date.UTC(ry.getUTCFullYear(), ry.getUTCMonth(), 1) - 3 * H;
  const live = items.filter((x) => x.status !== 'voided');
  const done = items.filter((x) => x.status === 'completed');
  const times = done.map((x) => Date.parse(x.completedAt) - Date.parse(x.sentAt)).filter((x) => x > 0).sort((a, b) => a - b);
  const median = times.length ? times[Math.floor(times.length / 2)] : 0;
  const closed = live.filter((x) => ['completed', 'declined', 'expired'].includes(x.status));
  const rate = closed.length ? Math.round((done.length / closed.length) * 100) : null;
  const signerCount = done.reduce((a, x) => a + x.signers.length, 0);
  return { pending: items.filter((x) => x.status === 'sent').length, monthDone: done.filter((x) => Date.parse(x.completedAt) >= monthStart).length, done: done.length, rate, median, value: done.reduce((a, x) => a + (x.value || 0), 0), pendingValue: items.filter((x) => x.status === 'sent').reduce((a, x) => a + (x.value || 0), 0), hours: Math.round(signerCount * 0.75), today: done.filter((x) => now - Date.parse(x.completedAt) < 24 * H).length };
}
export function gaps(items) {
  const now = Date.now(); const out = [];
  for (const e of items) {
    if (e.status === 'sent') {
      const left = Date.parse(e.expiresAt) - now;
      const signed = e.signers.filter((s) => s.status === 'signed');
      const lastSigned = signed.map((s) => Date.parse(s.signedAt)).sort().pop() || Date.parse(e.sentAt);
      for (const s of e.signers) {
        if (s.status === 'signed' || s.status === 'declined') continue;
        const turn = e.order !== 'sequential' || e.signers.filter((x) => x.order < s.order).every((x) => x.status === 'signed');
        if (!turn) continue;
        const since = e.order === 'sequential' ? lastSigned : Date.parse(e.sentAt);
        const reminded = s.remindedAt ? Date.parse(s.remindedAt) : 0;
        if (s.locked) out.push({ sev: 'hi', e, s, kind: 'locked', title: `رابط ${s.name} موقوف`, why: 'أدخل رمز تحقق خاطئ 5 مرات. أصدر له رابطا جديدا وأرسله', act: 'reset' });
        else if (e.order === 'sequential' && signed.length && !s.viewedAt && reminded < lastSigned) out.push({ sev: 'hi', e, s, kind: 'turn', title: `حان دور ${s.name} في «${e.title}»`, why: 'وقع الطرف السابق والآن ينتظر المستند وصول الرابط لهذا الطرف', act: 'remind' });
        else if (!s.viewedAt && now - since > 24 * H && now - reminded > 20 * H) out.push({ sev: now - since > 72 * H ? 'hi' : 'md', e, s, kind: 'unopened', title: `${s.name} لم يفتح الرابط منذ ${ago(new Date(since).toISOString()).replace('قبل ', '')}`, why: 'أغلب التأخير سببه رسالة لم تُر. تذكير قصير على واتساب يحلها غالبا', act: 'remind' });
        else if (s.viewedAt && now - Date.parse(s.viewedAt) > 24 * H && now - reminded > 20 * H) out.push({ sev: 'md', e, s, kind: 'stalled', title: `${s.name} فتح المستند ولم يوقع`, why: 'قد يكون لديه سؤال أو تحفظ. اتصال قصير أو رسالة تسأله إن كان يحتاج توضيحا', act: 'remind' });
      }
      if (left > 0 && left < 72 * H) out.push({ sev: left < 24 * H ? 'hi' : 'md', e, kind: 'expiring', title: `«${e.title}» تنتهي مهلته ${ago(e.expiresAt)}`, why: `بقي ${e.signers.filter((s) => s.status !== 'signed').length} لم يوقعوا. مدد المهلة قبل أن يضطر الطرف لطلب رابط جديد`, act: 'extend', value: e.value });
    }
    if (e.status === 'expired' && now - Date.parse(e.expiresAt) < 14 * 24 * H) out.push({ sev: 'md', e, kind: 'expired', title: `«${e.title}» انتهت مهلته دون اكتمال`, why: 'مدد المهلة وسيعمل الرابط نفسه للأطراف المتبقين', act: 'extend', value: e.value });
    if (e.status === 'declined' && now - Date.parse(e.sentAt) < 30 * 24 * H) { const s = e.signers.find((x) => x.status === 'declined'); out.push({ sev: 'md', e, s, kind: 'declined', title: `${s?.name || 'طرف'} رفض توقيع «${e.title}»`, why: 'اقرأ السبب وأرسل نسخة معدلة إذا لزم', act: 'open' }); }
  }
  const rank = { hi: 0, md: 1, lo: 2 };
  return out.sort((a, b) => rank[a.sev] - rank[b.sev] || (b.e.value || 0) - (a.e.value || 0));
}
export function waText(e, s, kind) {
  const ws = S.me.profile.name; const url = fullLink(`/s/?t=${linkTok(e, s)}`);
  if (kind === 'stalled') return `أهلا ${s.name}\nلاحظنا أنك اطلعت على «${e.title}» ولم يكتمل التوقيع بعد. إن كان لديك أي استفسار يسعدنا التوضيح\nرابط التوقيع: ${url}\n${ws}`;
  if (kind === 'unopened' || kind === 'remind') return `أهلا ${s.name}\nتذكير لطيف بتوقيع «${e.title}». التوقيع من الجوال ويأخذ دقيقة\n${url}\n${ws}`;
  return `السلام عليكم ${s.name}\n${ws} يطلب توقيعك على «${e.title}»\nافتح الرابط ووقع من جوالك خلال دقيقة\n${url}`;
}
const linkCache = {};
function linkTok(e, s) { return (linkCache[e.id + s.id] || '').split('t=')[1] || ''; }
async function ensureLinks(e) { if (e.signers.every((s) => linkCache[e.id + s.id])) return; const full = await api(`/api/envelopes/${e.id}`); full.signers.forEach((s) => (linkCache[e.id + s.id] = s.link)); return full; }

async function doGap(g) {
  if (g.act === 'open') return go('doc/' + g.e.id);
  if (g.act === 'extend') { await api(`/api/envelopes/${g.e.id}/extend`, { method: 'POST', body: { days: 7 } }); toast('تم تمديد المهلة 7 أيام'); await refresh(); return route(); }
  if (g.act === 'reset') { const full = await api(`/api/envelopes/${g.e.id}/reset`, { method: 'POST', body: { signer: g.s.id } }); full.signers.forEach((s) => (linkCache[full.id + s.id] = s.link)); toast('أصدرنا رابطا جديدا'); await refresh(); return shareSheet(full, full.signers.find((s) => s.id === g.s.id), 'send'); }
  if (g.act === 'remind') { await ensureLinks(g.e); return shareSheet(g.e, g.s, g.kind); }
}
export function shareSheet(e, s, kind = 'send') {
  const url = fullLink(linkCache[e.id + s.id] || s.link);
  const text = waText(e, s, kind);
  const sh = sheet(h('div', { class: 'col' },
    h('h3', {}, kind === 'send' ? `أرسل الرابط إلى ${s.name}` : `ذكّر ${s.name}`),
    h('div', { class: 'small', style: 'white-space:pre-wrap;background:var(--soft);border:1px solid var(--line2);border-radius:12px;padding:12px' }, text),
    s.phone ? h('a', { class: 'btn wa block', href: waLink(s.phone, text), target: '_blank', rel: 'noopener', onclick: () => logRemind(e, s, sh) }, icon('wa'), 'إرسال عبر واتساب') : h('p', { class: 'tiny mut', style: 'margin:0' }, 'لا يوجد رقم جوال لهذا الطرف. انسخ الرسالة وأرسلها بالطريقة المناسبة'),
    h('div', { class: 'row' }, h('button', { class: 'btn grow', onclick: () => { copy(text); logRemind(e, s); } }, icon('copy'), 'نسخ الرسالة'), h('button', { class: 'btn grow', onclick: () => copy(url) }, icon('link'), 'نسخ الرابط فقط')),
    s.hasCode ? h('p', { class: 'tiny', style: 'margin:0;color:var(--brass2)' }, 'لا ترسل رمز التحقق في نفس الرسالة. الرمز يعرفه الطرف أو أرسله بقناة مختلفة') : null));
}
async function logRemind(e, s, sh) { try { await api(`/api/envelopes/${e.id}/remind`, { method: 'POST', body: { signer: s.id } }); await refresh(); } catch {} }

function greet() { const hr = new Date(Date.now() + 3 * H).getUTCHours(); return hr < 12 ? 'صباح الخير' : 'مساء الخير'; }
function homeView(v) {
  const st = stats(S.items); const gs = gaps(S.items);
  const health = Math.max(0, 100 - gs.reduce((a, g) => a + (g.sev === 'hi' ? 14 : g.sev === 'md' ? 7 : 3), 0));
  const kp = (val, label, sub) => h('div', { class: 'card kpi' }, h('b', {}, val), h('span', {}, label), sub ? h('div', { class: 'tiny mut', style: 'margin-top:2px' }, sub) : null);
  const gapList = h('div', { class: 'card' }, gs.length ? gs.slice(0, 8).map((g) => h('div', { class: 'gap' }, h('span', { class: 'sev ' + g.sev }), h('div', { class: 'grow' }, h('div', { style: 'font-weight:500' }, g.title), h('div', { class: 'small mut' }, g.why), g.value ? h('div', { class: 'tiny', style: 'color:var(--brass2);margin-top:2px' }, `قيمة المستند ${money(g.value)}`) : null),
    h('button', { class: 'btn sm ' + (g.act === 'remind' ? 'wa' : ''), onclick: () => doGap(g) }, g.act === 'remind' ? [icon('wa'), g.kind === 'turn' ? 'أرسل' : 'ذكّر'] : g.act === 'extend' ? 'مدد 7 أيام' : g.act === 'reset' ? 'رابط جديد' : 'افتح'))) :
    h('div', { class: 'empty' }, h('div', { class: 'ic' }, icon('check')), h('div', { style: 'font-weight:500;color:var(--ink)' }, 'لا شيء ينتظرك الآن'), h('div', { class: 'small' }, 'كل المستندات تمشي في وقتها')));
  v.replaceChildren(
    h('div', { class: 'row between wrap', style: 'gap:14px;margin-bottom:18px' }, h('div', {}, h('div', { class: 'mut small' }, greet()), h('h1', { class: 'display hello' }, S.me.profile.name)), h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => go('tpl') }, icon('tpl'), 'من قالب'), h('button', { class: 'btn pri', onclick: () => go('send') }, icon('pen'), 'إرسال مستند'))),
    h('div', { class: 'kpis' }, kp(st.pending, 'بانتظار التوقيع', st.pendingValue ? `قيمتها ${money(st.pendingValue)}` : null), kp(st.monthDone, 'اكتمل هذا الشهر', st.today ? `${st.today} اليوم` : null), kp(st.rate == null ? '—' : st.rate + '%', 'معدل الإكمال'), kp(dur(st.median), 'متوسط زمن الإكمال'), kp(money(st.value), 'قيمة العقود الموقعة'), kp(st.hours, 'ساعة وفرتها', 'تقدير 45 دقيقة لكل طرف')),
    h('div', { class: 'sec-title' }, h('h2', {}, 'تحتاجك اليوم'), h('div', { class: 'health' }, h('div', { class: 'small mut', style: 'text-align:left' }, 'صحة المتابعة'), h('div', { class: 'ring', style: `--p:${health};width:54px;height:54px` }, h('b', { style: 'width:42px;height:42px;font-size:14px' }, health)))),
    gapList,
    h('div', { class: 'sec-title' }, h('h2', {}, 'آخر المستندات'), h('button', { class: 'btn sm ghost', onclick: () => go('docs') }, 'الكل')),
    envList(S.items.slice(0, 6), 'أرسل أول مستند وسيظهر هنا مع حالته لحظة بلحظة'));
}

export function envList(items, emptyText) {
  if (!items.length) return h('div', { class: 'card' }, h('div', { class: 'empty' }, h('div', { class: 'ic' }, icon('doc')), h('div', { class: 'small' }, emptyText || 'لا توجد مستندات'), h('button', { class: 'btn pri', style: 'margin-top:12px', onclick: () => go('send') }, 'إرسال مستند')));
  return h('div', { class: 'card' }, items.map((e) => h('div', { class: 'erow', onclick: () => go('doc/' + e.id) },
    h('div', { class: 'grow' }, h('div', { class: 't' }, e.title), h('div', { class: 'row tiny mut', style: 'gap:8px;margin-top:2px' }, h('span', {}, ago(e.sentAt)), h('span', { class: 'sdots' }, e.signers.map((s) => h('i', { class: s.status, title: s.name }))), h('span', {}, `${e.signers.filter((s) => s.status === 'signed').length}/${e.signers.length}`), e.value ? h('span', {}, money(e.value)) : null, e.source === 'form' ? h('span', { class: 'pill', style: 'padding:0 8px' }, 'نموذج عام') : e.source === 'api' ? h('span', { class: 'pill', style: 'padding:0 8px' }, 'API') : null)),
    pill(STATUS, e.status))));
}

let filt = 'all', q = '';
function docsView(v) {
  const F = [['all', 'الكل'], ['sent', 'بانتظار'], ['completed', 'مكتمل'], ['declined', 'مرفوض'], ['expired', 'منتهي'], ['voided', 'ملغى']];
  const listEl = h('div');
  const draw = () => { const items = S.items.filter((e) => (filt === 'all' || e.status === filt) && (!q || (e.title + ' ' + e.ref + ' ' + e.signers.map((s) => s.name + ' ' + s.phone).join(' ')).toLowerCase().includes(q.toLowerCase()))); listEl.replaceChildren(envList(items, 'لا توجد مستندات بهذا التصنيف')); };
  const chips = h('div', { class: 'chips' }, F.map(([k, l]) => h('button', { class: 'chip' + (filt === k ? ' on' : ''), onclick: (ev) => { filt = k; $$('.chip', chips).forEach((c) => c.classList.remove('on')); ev.target.classList.add('on'); draw(); } }, l + (k === 'all' ? '' : ` ${S.items.filter((e) => e.status === k).length}`))));
  const search = h('input', { class: 'in', placeholder: 'بحث بالعنوان أو الاسم أو الجوال أو المرجع', value: q, oninput: (e) => { q = e.target.value; draw(); } });
  v.replaceChildren(h('div', { class: 'col', style: 'gap:12px' }, h('div', { class: 'row between' }, h('h1', { class: 'display', style: 'font-size:26px' }, 'المستندات'), h('button', { class: 'btn pri sm', onclick: () => go('send') }, icon('plus'), 'جديد')), search, chips, listEl));
  draw();
}

const EVL = { created: 'أنشئ المستند', sent: 'أرسل للتوقيع', viewed: 'فتح الرابط', verified: 'تحقق بالرمز', code_failed: 'رمز خاطئ', locked: 'أوقف الرابط', consent: 'وافق على التوقيع الإلكتروني', signed: 'وقع', declined: 'رفض', completed: 'اكتمل وختم', voided: 'ألغي', extended: 'مددت المهلة', reminded: 'تذكير', reset: 'رابط جديد', downloaded: 'نزل النسخة', webhook: 'إشعار نظامك' };
async function docView(v, id) {
  v.replaceChildren(h('div', { class: 'skel', style: 'height:240px' }));
  const e = await api(`/api/envelopes/${id}`);
  e.signers.forEach((s) => (linkCache[e.id + s.id] = s.link));
  const names = Object.fromEntries(e.signers.map((s) => [s.id, s.name]));
  const open = async (kind) => { try { const r = await api(`/api/envelopes/${id}/file?kind=${kind}`, { raw: true }); const u = URL.createObjectURL(await r.blob()); window.open(u, '_blank') || (location.href = u); } catch (er) { toast(er.message); } };
  const closed = ['completed', 'voided', 'declined'].includes(e.status);
  const signerCard = (s) => {
    const turn = e.order !== 'sequential' || e.signers.filter((x) => x.order < s.order).every((x) => x.status === 'signed');
    return h('div', { class: 'linkrow' },
      h('div', { class: 'grow' }, h('div', { class: 'row', style: 'gap:8px' }, h('b', {}, s.name), s.role ? h('span', { class: 'tiny mut' }, s.role) : null, e.order === 'sequential' ? h('span', { class: 'pill', style: 'padding:0 8px' }, `#${s.order}`) : null),
        h('div', { class: 'tiny mut', style: 'margin-top:2px' }, s.status === 'signed' ? `وقع ${fmtDate(s.signedAt)} · ${s.device || ''}` : s.status === 'declined' ? `رفض: ${s.reason}` : s.viewedAt ? `فتح ${ago(s.viewedAt)}` : turn ? 'لم يفتح الرابط بعد' : 'ينتظر دوره', s.locked ? ' · الرابط موقوف' : '', s.hasCode ? ' · برمز تحقق' : '')),
      pill(SSTATUS, s.status),
      !closed && s.status !== 'signed' ? h('button', { class: 'btn sm', onclick: () => moreSigner(e, s) , 'aria-label': 'خيارات'}, icon('more')) : null);
  };
  const actions = h('div', { class: 'row wrap' },
    e.final ? h('button', { class: 'btn acc', onclick: () => open('final') }, icon('down'), 'النسخة الموقعة') : null,
    h('button', { class: 'btn', onclick: () => open('original') }, icon('doc'), 'الأصل'),
    e.final ? h('a', { class: 'btn', href: `/v/?id=${e.id}`, target: '_blank' }, icon('shield'), 'صفحة التحقق') : null,
    !closed ? h('button', { class: 'btn', onclick: async () => { await api(`/api/envelopes/${id}/extend`, { method: 'POST', body: { days: 7 } }); toast('تم التمديد 7 أيام'); await refresh(); docView(v, id); } }, icon('clock'), 'تمديد') : null,
    !closed ? h('button', { class: 'btn danger', onclick: async () => { if (!(await confirmSheet('إلغاء المستند', 'ستتوقف روابط التوقيع فورا ولا يمكن التراجع', 'إلغاء المستند', true))) return; await api(`/api/envelopes/${id}/void`, { method: 'POST', body: { reason: '' } }); toast('تم الإلغاء'); await refresh(); docView(v, id); } }, 'إلغاء') : null);
  v.replaceChildren(
    h('button', { class: 'btn sm ghost', onclick: () => history.length > 1 ? history.back() : go('docs'), style: 'margin-bottom:8px' }, icon('back'), 'رجوع'),
    h('div', { class: 'card pad-l col', style: 'gap:12px' },
      h('div', { class: 'row between wrap' }, pill(STATUS, e.status), h('span', { class: 'tiny mut num' }, e.id)),
      h('h1', { class: 'display', style: 'font-size:24px' }, e.title),
      h('div', { class: 'row wrap small mut', style: 'gap:14px' }, h('span', {}, `أرسل ${fmtDate(e.sentAt)}`), e.completedAt ? h('span', {}, `اكتمل ${fmtDate(e.completedAt)} · خلال ${dur(Date.parse(e.completedAt) - Date.parse(e.sentAt))}`) : h('span', {}, `المهلة حتى ${fmtDate(e.expiresAt)}`), e.value ? h('span', {}, money(e.value)) : null, e.ref ? h('span', {}, `مرجع ${e.ref}`) : null, h('span', {}, e.order === 'sequential' ? 'توقيع بالترتيب' : 'توقيع متزامن')),
      actions),
    h('div', { class: 'sec-title' }, h('h2', {}, 'الأطراف')),
    h('div', { class: 'col' }, e.signers.sort((a, b) => a.order - b.order).map(signerCard)),
    e.final ? h('div', { class: 'card pad', style: 'margin-top:16px' }, h('div', { class: 'row' }, icon('shield'), h('b', {}, 'مختوم رقميا')), h('div', { class: 'tiny mut ltr', style: 'margin-top:6px;word-break:break-all' }, `SHA-256 ${e.final.sha256}`), h('div', { class: 'tiny mut' }, `Seal ${e.seal?.alg} · ${e.seal?.kid}`)) : null,
    h('div', { class: 'sec-title' }, h('h2', {}, 'سجل الأحداث')),
    h('div', { class: 'card pad' }, h('div', { class: 'tl' }, e.events.slice().reverse().map((ev) => h('div', { class: 'ev ' + (['signed', 'completed'].includes(ev.type) ? 'ok' : ['declined', 'locked', 'voided', 'code_failed'].includes(ev.type) ? 'bad' : '') }, h('div', { class: 'small' }, `${EVL[ev.type] || ev.type}${ev.signer ? ' · ' + (names[ev.signer] || '') : ''}${ev.type === 'webhook' ? ` (${ev.status})` : ''}${ev.reason ? ' · ' + ev.reason : ''}`), h('div', { class: 'tiny mut' }, `${fmtDate(ev.t)}${ev.ip ? ' · ' + ev.ip : ''}`))))));
}
function moreSigner(e, s) {
  const sh = sheet(h('div', { class: 'col' }, h('h3', {}, s.name),
    h('button', { class: 'btn wa block', onclick: () => { sh.close(); shareSheet(e, s, s.viewedAt ? 'stalled' : 'send'); } }, icon('wa'), 'إرسال أو تذكير'),
    h('button', { class: 'btn block', onclick: () => copy(fullLink(s.link)) }, icon('link'), 'نسخ رابط التوقيع'),
    h('a', { class: 'btn block', href: s.link, target: '_blank', rel: 'noopener' }, icon('pen'), 'فتح صفحة التوقيع (إذا كنت أنت هذا الطرف)'),
    h('button', { class: 'btn block', onclick: async () => { if (!(await confirmSheet('إصدار رابط جديد', 'سيتوقف الرابط القديم فورا. استخدمه إذا أرسلت الرابط لشخص خطأ أو توقف بسبب رمز خاطئ', 'إصدار'))) return; const full = await api(`/api/envelopes/${e.id}/reset`, { method: 'POST', body: { signer: s.id } }); full.signers.forEach((x) => (linkCache[full.id + x.id] = x.link)); sh.close(); toast('أصدرنا رابطا جديدا'); await refresh(); shareSheet(full, full.signers.find((x) => x.id === s.id), 'send'); } }, 'إصدار رابط جديد')));
}

// ---------- templates ----------
async function tplView(v) {
  v.replaceChildren(h('div', { class: 'skel', style: 'height:200px' }));
  const r = await api('/api/templates'); S.tpls = r.items;
  const card = (t) => h('div', { class: 'card tplcard col', style: 'gap:8px' },
    h('div', { class: 'row between' }, h('b', {}, t.name), t.form?.enabled ? h('span', { class: 'pill ok' }, 'رابط عام فعال') : null),
    h('div', { class: 'tiny mut' }, `${t.roles.map((x) => x.label).join(' · ')} · ${t.doc.pages.length} صفحة · استخدم ${t.uses} مرة`),
    h('div', { class: 'row wrap' }, h('button', { class: 'btn pri sm', onclick: () => go('send/' + t.id) }, icon('pen'), 'إرسال'), h('button', { class: 'btn sm', onclick: () => formSheet(t) }, icon('qr'), 'رابط تعبئة عام'), h('button', { class: 'btn sm ghost danger', onclick: async () => { if (!(await confirmSheet('حذف القالب', 'المستندات المرسلة منه لن تتأثر', 'حذف', true))) return; await api('/api/templates/' + t.id, { method: 'DELETE' }); tplView(v); } }, icon('trash'))));
  v.replaceChildren(
    h('div', { class: 'row between', style: 'margin-bottom:6px' }, h('h1', { class: 'display', style: 'font-size:26px' }, 'القوالب والنماذج'), h('button', { class: 'btn pri sm', onclick: () => go('newtpl') }, icon('plus'), 'قالب جديد')),
    h('p', { class: 'mut small', style: 'margin:0 0 16px' }, 'جهز المستند مرة واحدة بحقوله وأرسله بعدها في ثوان. وفعل الرابط العام ليعبئ العملاء ويوقعوا بأنفسهم من موقعك أو رمز QR في الفرع'),
    r.items.length ? h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px' }, r.items.map(card)) : h('div', { class: 'card' }, h('div', { class: 'empty' }, h('div', { class: 'ic' }, icon('tpl')), h('div', { class: 'small' }, 'لا توجد قوالب بعد. أنشئ قالبا لأكثر مستند تكرره'), h('button', { class: 'btn pri', style: 'margin-top:12px', onclick: () => go('newtpl') }, 'قالب جديد'))));
}
async function formSheet(t) {
  const title = h('input', { class: 'in', value: t.form?.title || t.name });
  const intro = h('textarea', { class: 'in', placeholder: 'سطر يشرح للعميل ما الذي سيوقعه' }, t.form?.intro || '');
  const out = h('div', { class: 'col' });
  const show = (f) => { const url = fullLink('/f/?f=' + f.token); out.replaceChildren(h('div', { class: 'linkrow' }, h('div', { class: 'grow ltr small', style: 'word-break:break-all' }, url), h('button', { class: 'btn sm', onclick: () => copy(url) }, icon('copy'))), h('div', { style: 'text-align:center' }, h('img', { src: `/api/qr?text=${encodeURIComponent(url)}`, style: 'width:180px;height:180px;border-radius:12px;border:1px solid var(--line)', alt: 'QR' }), h('div', { class: 'tiny mut' }, 'اطبع الرمز وضعه في الاستقبال أو أرسله مع رسالة الحجز')), t.roles.length > 1 ? h('p', { class: 'tiny mut', style: 'margin:0' }, `بعد توقيع العميل يصلك المستند لتوقيع دور «${t.roles[1].label}» من لوحة تحتاجك اليوم`) : null); };
  sheet(h('div', { class: 'col' }, h('h3', {}, 'رابط تعبئة وتوقيع عام'), h('p', { class: 'small mut', style: 'margin:0' }, 'أي شخص يفتح الرابط يكتب اسمه وجواله ثم يوقع نسخته الخاصة وتصلك في المستندات'), h('label', { class: 'field' }, h('span', {}, 'العنوان الظاهر للعميل'), title), h('label', { class: 'field' }, h('span', {}, 'مقدمة قصيرة'), intro),
    h('button', { class: 'btn pri block', onclick: async () => { const f = await api(`/api/templates/${t.id}/form`, { method: 'POST', body: { title: title.value, intro: intro.value, enabled: true } }); t.form = f; show(f); toast('الرابط جاهز'); } }, t.form ? 'حفظ' : 'تفعيل الرابط'), out));
  if (t.form?.enabled) show(t.form);
}

// ---------- connect ----------
async function connectView(v) {
  const me = S.me = await api('/api/me');
  const keysEl = h('div', { class: 'col' });
  const drawKeys = () => keysEl.replaceChildren(...(me.api.length ? me.api.map((k) => h('div', { class: 'linkrow' }, h('div', { class: 'grow' }, h('b', {}, k.label), h('div', { class: 'tiny mut ltr' }, `ksk_…${k.last4} · ${fmtDate(k.createdAt, false)}`)), h('button', { class: 'btn sm danger', onclick: async () => { if (!(await confirmSheet('إيقاف المفتاح', 'أي نظام يستخدمه سيتوقف عن الإرسال', 'إيقاف', true))) return; await api('/api/keys/' + k.id, { method: 'DELETE' }); me.api = me.api.filter((x) => x.id !== k.id); drawKeys(); } }, 'إيقاف'))) : [h('p', { class: 'small mut', style: 'margin:0' }, 'لا توجد مفاتيح ربط بعد')]));
  drawKeys();
  const wh = h('input', { class: 'in ltr', placeholder: 'https://your-system.com/kon-sign/webhook', value: me.profile.webhook?.url || '' });
  const snippet = `// أنشئ طلب توقيع من نظامك (مِقود، ديوان، أي نظام)
const r = await fetch('${ORIGIN}/api/v1/envelopes', {
  method: 'POST',
  headers: { 'Authorization': 'Bearer ksk_…', 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'عقد تأجير SR-48213',
    tplId: 'T…',            // أو pdfBase64
    ref: 'SR-48213', value: 630,
    signers: [{ key: 'renter', name: 'عبدالله الحربي', phone: '0551234567' }],
    redirectUrl: 'https://your-system.com/done'
  })
});
const env = await r.json();   // env.signers[0].url = رابط التوقيع

// أو داخل صفحتك مباشرة
<iframe src="\${env.signers[0].url}&embed=1" style="width:100%;height:90vh;border:0"></iframe>
window.addEventListener('message', e => { if (e.data?.source === 'kon-sign') console.log(e.data.event) })`;
  v.replaceChildren(
    h('h1', { class: 'display', style: 'font-size:26px' }, 'الربط بالأنظمة'),
    h('p', { class: 'mut small' }, 'اجعل التوقيع جزءا من نظامك: عقد التأجير يخرج من مِقود جاهزا للتوقيع واتفاقية الأتعاب تخرج من ديوان ويعود المستند الموقع لنظامك تلقائيا'),
    h('div', { class: 'sec-title' }, h('h2', {}, 'مفاتيح الربط'), h('button', { class: 'btn sm pri', onclick: async () => { const label = prompt('اسم المفتاح (مثل: نظام مِقود)') || ''; const k = await api('/api/keys', { method: 'POST', body: { label } }); me.api.push({ id: k.id, label: label || 'مفتاح ربط', last4: k.key.slice(-4), createdAt: new Date().toISOString() }); drawKeys(); sheet(h('div', { class: 'col' }, h('h3', {}, 'انسخ المفتاح الآن'), h('p', { class: 'small mut', style: 'margin:0' }, 'لن يظهر مرة أخرى. احفظه في إعدادات نظامك فقط'), h('div', { class: 'keybox' }, k.key), h('button', { class: 'btn pri block', onclick: () => copy(k.key) }, icon('copy'), 'نسخ'))); } }, icon('plus'), 'مفتاح جديد')),
    h('div', { class: 'card pad' }, keysEl),
    h('div', { class: 'sec-title' }, h('h2', {}, 'إشعار نظامك عند كل توقيع')),
    h('div', { class: 'card pad col' }, h('p', { class: 'small mut', style: 'margin:0' }, 'نرسل طلب POST موقعا بـ HMAC-SHA256 عند توقيع أي طرف وعند الاكتمال أو الرفض أو الإلغاء'), wh,
      h('div', { class: 'row wrap' }, h('button', { class: 'btn pri sm', onclick: async () => { try { await api('/api/me', { method: 'POST', body: { webhookUrl: wh.value.trim() } }); toast('تم الحفظ'); } catch (e) { toast(e.message); } } }, 'حفظ'), me.profile.webhook ? h('button', { class: 'btn sm', onclick: async () => { const r = await api('/api/webhook-secret'); sheet(h('div', { class: 'col' }, h('h3', {}, 'سر التحقق'), h('div', { class: 'keybox' }, r.secret), h('button', { class: 'btn block', onclick: () => copy(r.secret) }, 'نسخ'))); } }, 'عرض سر التحقق') : null)),
    h('div', { class: 'sec-title' }, h('h2', {}, 'مثال جاهز'), h('a', { class: 'btn sm', href: '/developers/', target: '_blank' }, 'الدليل الكامل')),
    h('div', { class: 'code' }, snippet));
}

// ---------- settings ----------
function settingsView(v) {
  const p = S.me.profile;
  const name = h('input', { class: 'in', value: p.name }); const color = h('input', { class: 'in', type: 'color', value: p.color || '#12A596', style: 'height:46px;padding:4px' });
  const phone = h('input', { class: 'in ltr', value: p.contactPhone || '', placeholder: '05xxxxxxxx', inputmode: 'tel' });
  const days = h('input', { class: 'in num', type: 'number', min: '1', max: '365', value: p.defaults?.expiresDays || 14 });
  let logo = p.logo || '';
  const lg = h('div', { class: 'brandmark' }); const drawLg = () => lg.replaceChildren(h('div', { class: 'lg', style: `width:56px;height:56px;border-radius:14px;background:${color.value}` }, logo ? h('img', { src: logo }) : (name.value || 'K')[0]), h('span', { class: 'small mut' }, 'يظهر الشعار واللون للعملاء في صفحة التوقيع')); drawLg(); color.oninput = drawLg;
  const lgIn = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/svg+xml,image/webp', class: 'hide' });
  lgIn.onchange = () => { const f = lgIn.files[0]; if (!f) return; if (f.size > 200000) return toast('الشعار أكبر من 200 كيلوبايت'); const r = new FileReader(); r.onload = () => { logo = r.result; drawLg(); }; r.readAsDataURL(f); };
  v.replaceChildren(h('h1', { class: 'display', style: 'font-size:26px;margin-bottom:14px' }, 'الإعدادات'),
    h('div', { class: 'card pad-l col' }, lg, h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => lgIn.click() }, icon('upload'), 'رفع شعار'), logo ? h('button', { class: 'btn sm ghost', onclick: () => { logo = ''; drawLg(); } }, 'إزالة') : null, lgIn),
      h('div', { class: 'g2' }, h('label', { class: 'field' }, h('span', {}, 'اسم الجهة'), name), h('label', { class: 'field' }, h('span', {}, 'لون الهوية'), color), h('label', { class: 'field' }, h('span', {}, 'جوال الجهة (لتوقيعها في النماذج العامة)'), phone), h('label', { class: 'field' }, h('span', {}, 'مهلة التوقيع الافتراضية بالأيام'), days)),
      h('button', { class: 'btn pri', onclick: async () => { try { S.me = await api('/api/me', { method: 'POST', body: { name: name.value, color: color.value, logo, contactPhone: phone.value, expiresDays: days.value } }); applyBrand(S.me.profile); toast('تم الحفظ'); shell(); route(); } catch (e) { toast(e.message); } } }, 'حفظ')),
    h('div', { class: 'sec-title' }, h('h2', {}, 'الأمان')),
    h('div', { class: 'card pad col' }, h('p', { class: 'small mut', style: 'margin:0' }, 'رابط الدخول هو مفتاح مساحتك. إذا شاركته بالخطأ أصدر رابطا جديدا وسيتوقف القديم فورا'),
      h('div', { class: 'row wrap' }, h('button', { class: 'btn', onclick: async () => { if (!(await confirmSheet('إصدار رابط دخول جديد', 'سيخرج كل من يستخدم الرابط الحالي', 'إصدار'))) return; const r = await api('/api/rotate-admin', { method: 'POST' }); KEY = r.adminKey; localStorage.setItem('ks-admin', KEY); const link = `${ORIGIN}/app/#k=${KEY}`; sheet(h('div', { class: 'col' }, h('h3', {}, 'رابط الدخول الجديد'), h('div', { class: 'keybox' }, link), h('button', { class: 'btn pri block', onclick: () => copy(link) }, 'نسخ'))); } }, 'إصدار رابط دخول جديد'), h('button', { class: 'btn ghost danger', onclick: () => { localStorage.removeItem('ks-admin'); location.reload(); } }, 'تسجيل الخروج من هذا الجهاز'))),
    h('div', { class: 'sec-title' }, h('h2', {}, 'تثبيت على الجوال')),
    h('div', { class: 'card pad small mut' }, 'في سفاري اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية» لتفتح اللوحة كتطبيق'));
}

// ---------- clients (super) ----------
async function clientsView(v) {
  if (!S.me.profile.super) return homeView(v);
  const r = await api('/api/workspaces');
  const SECT = [['law', 'محاماة'], ['car-rental', 'تأجير سيارات'], ['salon', 'صالون ومركز تجميل'], ['real-estate', 'عقار'], ['charity', 'جمعية خيرية'], ['engineering', 'مكتب هندسي'], ['agency', 'وكالة تسويق'], ['investment', 'استثمار'], ['other', 'أخرى']];
  const name = h('input', { class: 'in', placeholder: 'اسم الجهة' }); const sect = h('select', { class: 'in' }, SECT.map(([k, l]) => h('option', { value: k }, l)));
  const color = h('input', { class: 'in', type: 'color', value: '#12A596', style: 'height:46px;padding:4px' }); const phone = h('input', { class: 'in ltr', placeholder: '05xxxxxxxx', inputmode: 'tel' });
  v.replaceChildren(h('h1', { class: 'display', style: 'font-size:26px' }, 'مساحات العملاء'), h('p', { class: 'mut small' }, 'أنشئ لكل عميل مساحة توقيع بهويته وروابطه ومفاتيح ربطه. يصل العميل رابط دخول خاص ويعمل باستقلال تام'),
    h('div', { class: 'card pad-l col' }, h('div', { class: 'g2' }, name, sect, phone, color),
      h('button', { class: 'btn pri', onclick: async () => { try { const x = await api('/api/workspaces', { method: 'POST', body: { name: name.value, sector: sect.value, color: color.value, contactPhone: phone.value } }); const link = `${ORIGIN}/app/#k=${x.adminKey}`; sheet(h('div', { class: 'col' }, h('h3', {}, `مساحة ${x.ws.name} جاهزة`), h('p', { class: 'small mut', style: 'margin:0' }, 'هذا رابط الدخول الخاص بالعميل. أرسله له مباشرة ولن يظهر مرة أخرى'), h('div', { class: 'keybox' }, link), h('div', { class: 'row' }, h('button', { class: 'btn grow', onclick: () => copy(link) }, icon('copy'), 'نسخ'), x.ws.contactPhone ? h('a', { class: 'btn wa grow', href: waLink(x.ws.contactPhone, `أهلا\nمساحة التوقيع الإلكتروني الخاصة بـ ${x.ws.name} جاهزة\nرابط الدخول الخاص (لا تشاركه):\n${link}\nأضفه للشاشة الرئيسية ليعمل كتطبيق`), target: '_blank' }, icon('wa'), 'واتساب') : null))); clientsView(v); } catch (e) { toast(e.message); } } }, 'إنشاء مساحة')),
    h('div', { class: 'sec-title' }, h('h2', {}, `المساحات (${r.items.length})`)),
    h('div', { class: 'card' }, r.items.length ? r.items.map((w) => h('div', { class: 'erow', style: 'cursor:default' }, h('div', { class: 'grow' }, h('b', {}, w.name), h('div', { class: 'tiny mut' }, `${(SECT.find((s) => s[0] === w.sector) || ['', w.sector])[1]} · منذ ${fmtDate(w.createdAt, false)}`)), h('span', { class: 'small mut' }, `${w.completed}/${w.envelopes} مكتمل`))) : h('div', { class: 'empty small' }, 'لا توجد مساحات عملاء بعد')));
}
function moreView(v) {
  const it = (r, l, ic, d) => h('button', { class: 'erow', style: 'width:100%;border:0;background:none;text-align:right', onclick: () => go(r) }, icon(ic), h('div', { class: 'grow' }, h('b', {}, l), h('div', { class: 'tiny mut' }, d)), icon('back'));
  v.replaceChildren(h('h1', { class: 'display', style: 'font-size:26px;margin-bottom:12px' }, 'المزيد'), h('div', { class: 'card' }, it('connect', 'الربط بالأنظمة', 'plug', 'مفاتيح API وإشعارات وتضمين'), it('settings', 'الإعدادات', 'gear', 'الهوية والأمان والتثبيت'), S.me.profile.super ? it('clients', 'مساحات العملاء', 'users', 'أنشئ مساحة توقيع لكل عميل') : null),
    h('div', { class: 'card pad', style: 'margin-top:12px' }, h('a', { href: '/v/', target: '_blank' }, 'صفحة التحقق العامة'), h('br'), h('a', { href: '/developers/', target: '_blank' }, 'دليل المطورين')));
}

boot();

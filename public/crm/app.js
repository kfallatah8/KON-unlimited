/* KON CRM: team pipeline on Supabase (auth + Postgres + row-level security).
   Every permission is enforced in the database; this page only shows what the database allows. */
(() => {
'use strict'
const SB_URL = 'https://brizppbqttdxhvorzvtc.supabase.co'
const SB_KEY = 'sb_publishable_2cAbZ8ntpw-GFgzBrxVmag_eahu5g4I'
const sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'kon-crm-auth' } })

/* ---------- words ---------- */
const T = {
  ar: {
    crm: 'إدارة العملاء', email: 'البريد الإلكتروني', password: 'كلمة المرور', login: 'دخول', logout: 'خروج', badLogin: 'البريد أو كلمة المرور غير صحيحة',
    noAccess: 'هذا الحساب غير مفعّل في نظام العملاء. تواصل مع خالد', forgot: 'نسيت كلمة المرور؟ اطلب من خالد كلمة مؤقتة جديدة',
    today: 'اليوم', pipeline: 'المسار', leads: 'العملاء', team: 'الفريق', me: 'حسابي', add: 'عميل جديد',
    stages: { new: 'جديد', contacted: 'تم التواصل', qualified: 'مؤهَّل', meeting: 'اجتماع', proposal: 'عرض سعر', negotiation: 'تفاوض', won: 'تم الإغلاق', lost: 'خسرناه' },
    prio: { hot: 'ساخن', warm: 'دافئ', cold: 'بارد' },
    src: { website: 'الموقع', manual: 'يدوي', import: 'قائمة', referral: 'توصية', event: 'فعالية', social: 'سوشال', call: 'اتصال', partner: 'شريك', other: 'أخرى' },
    roles: { owner: 'المالك', manager: 'مدير', sales: 'مبيعات' },
    acts: { note: 'ملاحظة', call: 'اتصال', whatsapp: 'واتساب', email: 'إيميل', meeting: 'اجتماع', stage: 'نقل المرحلة', owner: 'تغيير المسؤول', created: 'أُضيف', web: 'طلب من الموقع', task: 'مهمة', import: 'استيراد', edit: 'تعديل' },
    pool: 'بدون مسؤول', mine: 'عملائي', all: 'الكل', everyone: 'كل الفريق', search: 'بحث بالاسم أو الجوال أو الشركة',
    name: 'الاسم', company: 'الشركة / الجهة', phone: 'الجوال', city: 'المدينة', sector: 'القطاع', source: 'المصدر', value: 'قيمة الصفقة المتوقعة (ر.س)',
    stage: 'المرحلة', owner: 'المسؤول', priority: 'الأولوية', tags: 'وسوم (افصل بفاصلة)', brief: 'تفاصيل', save: 'حفظ', cancel: 'إلغاء', close: 'إغلاق',
    next: 'المتابعة القادمة', nextWhat: 'وش الخطوة؟', nextWhen: 'متى؟', setNext: 'حفظ المتابعة', clearNext: 'تمت / إلغاء', noNext: 'ما فيه متابعة محددة',
    q: { eve: 'اليوم مساءً', tom: 'بكرة ١٠ص', d3: 'بعد ٣ أيام', wk: 'بعد أسبوع' },
    timeline: 'السجل', logWhat: 'اكتب ملاحظة أو نتيجة الاتصال…', log: 'تسجيل', call: 'اتصال', wa: 'واتساب', mail: 'إيميل',
    claim: 'استلمه', release: 'أرجعه للمجموعة', del: 'حذف العميل', delQ: 'حذف هذا العميل وسجله نهائياً؟', archive: 'أرشفة', unarchive: 'إرجاع من الأرشيف',
    lostWhy: 'ليش خسرناه؟', lostR: ['السعر', 'التوقيت', 'اختار منافس', 'ما يرد', 'غير مناسب لنا', 'أخرى'], wonQ: 'مبروك! كم قيمة الصفقة النهائية؟',
    overdue: 'متأخرة', dueToday: 'اليوم', upcoming: 'الأيام الجاية', untouched: 'عملاء جدد ما أحد كلمهم', poolNew: 'في المجموعة بدون مسؤول',
    openLeads: 'عملاء مفتوحين', pipeVal: 'قيمة المسار', wonMonth: 'إغلاق هذا الشهر', dueNow: 'متابعات متأخرة', winRate: 'نسبة الإغلاق',
    nothingDue: 'ما عندك متابعات متأخرة. ممتاز', nothing: 'لا يوجد شيء هنا', created: 'أُضيف', saved: 'تم الحفظ', err: 'صار خطأ، جرّب مرة ثانية',
    dup: 'فيه عميل بنفس الجوال أو الإيميل:', openIt: 'افتحه', addAnyway: 'أضف على أي حال',
    exportCsv: 'تصدير CSV', importCsv: 'استيراد CSV', importHelp: 'ملف CSV بعناوين مثل: الاسم، الجوال، الإيميل، الشركة، المدينة، القطاع، القيمة، ملاحظات. المكرر بنفس الجوال يتخطّى تلقائياً',
    imported: (a, b) => `تمت إضافة ${a} وتخطّي ${b} مكرر`, archived: 'الأرشيف', showArchived: 'عرض المؤرشف',
    addMember: 'إضافة عضو', editMember: 'تعديل عضو', role: 'الدور', active: 'مفعّل', tempPass: 'كلمة مرور مؤقتة', resetPass: 'كلمة مرور مؤقتة جديدة',
    inviteMsg: 'رسالة الدعوة (ترسلها أنت)', copy: 'نسخ', copied: 'تم النسخ', webOwner: 'مسؤول طلبات الموقع الجديدة', nobody: 'بدون (تدخل المجموعة)',
    syncWeb: 'سحب طلبات الموقع السابقة', synced: (a, b, c) => `جديد ${a} · دُمج ${b} · موجود ${c}`, teamBoard: 'أداء الفريق',
    changePass: 'تغيير كلمة المرور', newPass: 'كلمة المرور الجديدة (٨ أحرف على الأقل)', mustChange: 'اختر كلمة مرور خاصة فيك قبل البدء', passSaved: 'تم تغيير كلمة المرور',
    reminders: 'تنبيهات الجوال', remindersHelp: 'ثبّت تطبيق ntfy المجاني واشترك بهذا الرابط، توصلك كل صباح الساعة ٨ قائمة متابعاتك',
    lang: 'English', since: 'منذ', min: 'د', hr: 'س', day: 'ي', ref: 'رقم', lastAct: 'آخر نشاط', createdAt: 'تاريخ الإضافة',
    roleHelp: 'المالك: كل شيء وإدارة الفريق · المدير: يشوف كل العملاء ويوزّعهم · المبيعات: عملاؤه + المجموعة المفتوحة',
    total: 'الإجمالي', filters: 'تصفية', allStages: 'كل المراحل', allOwners: 'كل المسؤولين', allPrio: 'كل الأولويات', allSrc: 'كل المصادر', allTags: 'كل الوسوم',
    offline: 'انقطع الاتصال، نحاول من جديد…', sessionEnd: 'انتهت الجلسة، سجّل دخولك مرة ثانية',
  },
  en: {
    crm: 'Customer pipeline', email: 'Email', password: 'Password', login: 'Sign in', logout: 'Sign out', badLogin: 'Wrong email or password',
    noAccess: 'This account is not active in the CRM. Contact khalid', forgot: 'Forgot your password? Ask khalid for a new temporary one',
    today: 'Today', pipeline: 'Pipeline', leads: 'Leads', team: 'Team', me: 'Account', add: 'New lead',
    stages: { new: 'New', contacted: 'Contacted', qualified: 'Qualified', meeting: 'Meeting', proposal: 'Proposal', negotiation: 'Negotiation', won: 'Won', lost: 'Lost' },
    prio: { hot: 'Hot', warm: 'Warm', cold: 'Cold' },
    src: { website: 'Website', manual: 'Manual', import: 'List', referral: 'Referral', event: 'Event', social: 'Social', call: 'Call', partner: 'Partner', other: 'Other' },
    roles: { owner: 'Owner', manager: 'Manager', sales: 'Sales' },
    acts: { note: 'Note', call: 'Call', whatsapp: 'WhatsApp', email: 'Email', meeting: 'Meeting', stage: 'Stage moved', owner: 'Owner changed', created: 'Created', web: 'Website request', task: 'Task', import: 'Imported', edit: 'Edited' },
    pool: 'Unassigned', mine: 'My leads', all: 'All', everyone: 'Whole team', search: 'Search name, phone or company',
    name: 'Name', company: 'Company', phone: 'Phone', city: 'City', sector: 'Sector', source: 'Source', value: 'Expected deal value (SAR)',
    stage: 'Stage', owner: 'Owner', priority: 'Priority', tags: 'Tags (comma separated)', brief: 'Details', save: 'Save', cancel: 'Cancel', close: 'Close',
    next: 'Next follow-up', nextWhat: 'What is the next step?', nextWhen: 'When?', setNext: 'Save follow-up', clearNext: 'Done / clear', noNext: 'No follow-up set',
    q: { eve: 'This evening', tom: 'Tomorrow 10am', d3: 'In 3 days', wk: 'Next week' },
    timeline: 'Activity', logWhat: 'Write a note or the call outcome…', log: 'Log', call: 'Call', wa: 'WhatsApp', mail: 'Email',
    claim: 'Take it', release: 'Back to pool', del: 'Delete lead', delQ: 'Delete this lead and its history for good?', archive: 'Archive', unarchive: 'Unarchive',
    lostWhy: 'Why did we lose it?', lostR: ['Price', 'Timing', 'Chose a competitor', 'No response', 'Not a fit', 'Other'], wonQ: 'Congrats! Final deal value?',
    overdue: 'Overdue', dueToday: 'Today', upcoming: 'Coming days', untouched: 'New leads nobody has contacted', poolNew: 'unassigned in the pool',
    openLeads: 'Open leads', pipeVal: 'Pipeline value', wonMonth: 'Won this month', dueNow: 'Overdue follow-ups', winRate: 'Win rate',
    nothingDue: 'No overdue follow-ups. Great', nothing: 'Nothing here', created: 'Added', saved: 'Saved', err: 'Something went wrong, try again',
    dup: 'A lead with the same phone or email exists:', openIt: 'Open it', addAnyway: 'Add anyway',
    exportCsv: 'Export CSV', importCsv: 'Import CSV', importHelp: 'CSV with headers like: name, phone, email, company, city, sector, value, notes. Duplicates by phone are skipped',
    imported: (a, b) => `Added ${a}, skipped ${b} duplicates`, archived: 'Archive', showArchived: 'Show archived',
    addMember: 'Add member', editMember: 'Edit member', role: 'Role', active: 'Active', tempPass: 'Temporary password', resetPass: 'New temporary password',
    inviteMsg: 'Invite message (you send it)', copy: 'Copy', copied: 'Copied', webOwner: 'Owner of new website leads', nobody: 'Nobody (goes to pool)',
    syncWeb: 'Pull past website leads', synced: (a, b, c) => `new ${a} · merged ${b} · existing ${c}`, teamBoard: 'Team performance',
    changePass: 'Change password', newPass: 'New password (8+ characters)', mustChange: 'Choose your own password before you start', passSaved: 'Password changed',
    reminders: 'Phone reminders', remindersHelp: 'Install the free ntfy app and subscribe with this link. Every morning at 8 you get your follow-up list',
    lang: 'عربي', since: '', min: 'm', hr: 'h', day: 'd', ref: 'Ref', lastAct: 'Last activity', createdAt: 'Added',
    roleHelp: 'Owner: everything + team admin · Manager: sees and assigns all leads · Sales: own leads + the open pool',
    total: 'Total', filters: 'Filters', allStages: 'All stages', allOwners: 'All owners', allPrio: 'All priorities', allSrc: 'All sources', allTags: 'All tags',
    offline: 'Connection lost, retrying…', sessionEnd: 'Session ended, please sign in again',
  },
}
const STAGES = ['new', 'contacted', 'qualified', 'meeting', 'proposal', 'negotiation', 'won', 'lost']
const OPEN = STAGES.slice(0, 6)
const ICON = { note: '✎', call: '☎', whatsapp: '💬', email: '✉', meeting: '🤝', stage: '➜', owner: '👤', created: '＋', web: '🌐', task: '✓', import: '⇣', edit: '✎' }

/* ---------- state ---------- */
const S = {
  lang: localStorage.getItem('kon-crm-lang') || 'ar',
  user: null, me: null, users: [], leads: new Map(), settings: {},
  view: (location.hash.match(/^#(today|pipeline|leads|team|me)/) || [])[1] || 'today',
  f: { q: '', owner: 'auto', stage: '', prio: '', src: '', tag: '', archived: false, sort: 'next' },
  open: null, acts: [], loading: false,
}
const t = (k) => T[S.lang][k] ?? T.ar[k] ?? k
const $ = (s, r = document) => r.querySelector(s)
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const sees = () => S.me && (S.me.role === 'owner' || S.me.role === 'manager')
const isOwner = () => S.me && S.me.role === 'owner'
const loc = () => (S.lang === 'ar' ? 'ar-u-nu-latn-ca-gregory' : 'en-GB')
const money = (v) => (v == null || v === '' ? '' : new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Number(v)) + ' SAR')
const fmtDate = (iso, time = true) => !iso ? '' : new Date(iso).toLocaleString(loc(), time ? { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' } : { day: 'numeric', month: 'short', year: 'numeric' })
const ago = (iso) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000))
  if (m < 60) return `${m}${t('min')}`
  if (m < 60 * 48) return `${Math.round(m / 60)}${t('hr')}`
  return `${Math.round(m / 1440)}${t('day')}`
}
const userName = (id) => (S.users.find((u) => u.id === id) || {}).name || ''
const initials = (n) => (n || '?').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('')
const normPhone = (p) => {
  let d = String(p || '').replace(/\D/g, '')
  if (d.startsWith('00966')) d = d.slice(5); else if (d.startsWith('966') && d.length >= 12) d = d.slice(3); else if (d.startsWith('0')) d = d.slice(1)
  return d
}
const waNum = (p) => { const n = normPhone(p); if (!n) return ''; return /^5\d{8}$/.test(n) ? '966' + n : String(p).replace(/\D/g, '').replace(/^00/, '') }
const readyMsg = (brief) => { const m = String(brief || '').match(/(?:رسالة واتساب جاهزة|رسالة مقترحة):\n([\s\S]+?)(?:\n(?:الإغلاق|القيمة المتوقعة|https?:)|$)/); return m ? m[1].trim() : '' }
const startOfDay = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x }
const dueState = (l) => {
  if (!l.next_action_at || !OPEN.includes(l.stage)) return ''
  const d = new Date(l.next_action_at), e = new Date(+startOfDay() + 864e5)
  if (d < new Date()) return 'due'
  return d < e ? 'soon' : 'later'
}
function toast(msg, bad) {
  const el = document.createElement('div'); el.textContent = msg; if (bad) el.className = 'bad'
  $('#toast').appendChild(el); setTimeout(() => el.remove(), bad ? 5000 : 2600)
}
const fail = (e) => { console.error(e); toast((e && e.message && !/fetch/i.test(e.message) ? e.message + ' · ' : '') + t('err'), true) }

/* ---------- data ---------- */
async function loadMe() {
  const { data, error } = await sb.from('crm_users').select('*').order('created_at')
  if (error) throw error
  S.users = data
  S.me = data.find((u) => u.id === S.user.id) || null
}
async function loadLeads() {
  const out = []; let from = 0
  for (;;) {
    const { data, error } = await sb.from('crm_leads').select('*').order('created_at', { ascending: false }).range(from, from + 999)
    if (error) throw error
    out.push(...data); if (data.length < 1000) break; from += 1000
  }
  S.leads = new Map(out.map((l) => [l.id, l]))
}
async function loadSettings() { const { data } = await sb.rpc('crm_get_settings'); S.settings = data || {} }
async function loadActs(id) {
  const { data, error } = await sb.from('crm_activities').select('*').eq('lead_id', id).order('created_at', { ascending: false }).limit(300)
  if (error) throw error
  if (S.open === id) { S.acts = data; renderDrawer() }
}
async function patchLead(id, patch, quiet) {
  const old = S.leads.get(id); if (!old) return
  S.leads.set(id, { ...old, ...patch }); render()
  const { data, error } = await sb.from('crm_leads').update(patch).eq('id', id).select().maybeSingle()
  if (error || !data) { S.leads.set(id, old); render(); return fail(error || new Error('no permission')) }
  S.leads.set(id, data); render()
  if (S.open === id) loadActs(id).catch(() => {})
  if (!quiet) toast(t('saved'))
  return data
}
let reloadT
function scheduleReload() {
  clearTimeout(reloadT)
  reloadT = setTimeout(async () => { try { await loadLeads(); render(); if (S.open) loadActs(S.open) } catch (e) { console.warn(e) } }, 700)
}

/* ---------- filters ---------- */
function visibleLeads(opts = {}) {
  const f = S.f, q = f.q.trim().toLowerCase(), qp = normPhone(q)
  let owner = f.owner === 'auto' ? (sees() ? '' : 'mine') : f.owner
  if (opts.ignoreOwner) owner = ''
  return [...S.leads.values()].filter((l) => {
    if (!!l.archived !== !!f.archived) return false
    if (owner === 'mine' && l.owner_id !== S.me.id) return false
    if (owner === 'pool' && l.owner_id) return false
    if (owner && !['mine', 'pool'].includes(owner) && l.owner_id !== owner) return false
    if (f.stage && l.stage !== f.stage && !opts.ignoreStage) return false
    if (f.prio && l.priority !== f.prio) return false
    if (f.src && l.source !== f.src) return false
    if (f.tag && !(l.tags || []).includes(f.tag)) return false
    if (q) {
      const hay = `${l.name} ${l.company || ''} ${l.email || ''} ${l.city || ''} ${l.sector || ''} ${(l.tags || []).join(' ')} #${l.ref}`.toLowerCase()
      if (!hay.includes(q) && !(qp.length >= 4 && (l.phone_norm || '').includes(qp))) return false
    }
    return true
  })
}
const SORTS = {
  next: (a, b) => (a.next_action_at ? +new Date(a.next_action_at) : 9e15) - (b.next_action_at ? +new Date(b.next_action_at) : 9e15) || +new Date(b.created_at) - +new Date(a.created_at),
  new: (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
  value: (a, b) => (+b.value || 0) - (+a.value || 0),
  activity: (a, b) => +new Date(b.last_activity_at) - +new Date(a.last_activity_at),
  name: (a, b) => a.name.localeCompare(b.name, 'ar'),
  stage: (a, b) => STAGES.indexOf(a.stage) - STAGES.indexOf(b.stage),
}
const allTags = () => [...new Set([...S.leads.values()].flatMap((l) => l.tags || []))].sort()

/* ---------- render: shell ---------- */
function setLang(l) {
  S.lang = l; localStorage.setItem('kon-crm-lang', l)
  document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'
}
function tabsHtml(cls) {
  const due = S.me ? [...S.leads.values()].filter((l) => l.owner_id === S.me.id && !l.archived && dueState(l) === 'due').length : 0
  const tabs = [['today', '◉', t('today'), due], ['pipeline', '▥', t('pipeline')], ['leads', '☰', t('leads')], ...(isOwner() || S.me.role === 'manager' ? [['team', '👥', t('team')]] : []), ['me', '⚙', t('me')]]
  return tabs.map(([k, i, l, n]) => `<button class="tab ${S.view === k ? 'on' : ''}" data-go="${k}" ${S.view === k ? 'aria-current="page"' : ''}><i aria-hidden="true">${i}</i><span>${esc(l)}</span>${n ? `<span class="n">${n}</span>` : ''}</button>`).join('')
}
function render() {
  if (!S.user || !S.me) return
  if (S.me.must_change_password) return renderMustChange()
  const app = $('#app')
  if (!$('.top', app)) {
    app.innerHTML = `<div class="top"><div class="in"><div class="logo">KON<span>·</span>CRM</div><nav class="tabs" aria-label="main"></nav>
      <div class="me"><span class="who"></span><button class="btn sm" data-act="lang"></button></div></div></div>
      <main id="main"></main><nav class="bottom" aria-label="main"></nav>
      <button class="fab" data-act="new" aria-label="${esc(t('add'))}" title="${esc(t('add'))}">+</button>`
  }
  $('.tabs', app).innerHTML = tabsHtml(); $('.bottom', app).innerHTML = tabsHtml()
  $('.bottom', app).style.setProperty('--cols', (isOwner() || S.me.role === 'manager') ? 5 : 4)
  $('.who', app).textContent = `${S.me.name} · ${t('roles')[S.me.role]}`
  $('[data-act=lang]', app).textContent = t('lang')
  $('.fab', app).setAttribute('aria-label', t('add'))
  const main = $('#main')
  const keepScroll = main.querySelector('.board')?.scrollLeft
  const focused = document.activeElement && document.activeElement.id === 'q' ? document.activeElement.selectionStart : null
  main.innerHTML = ({ today: viewToday, pipeline: viewPipeline, leads: viewLeads, team: viewTeam, me: viewMe }[S.view] || viewToday)()
  if (keepScroll != null && main.querySelector('.board')) main.querySelector('.board').scrollLeft = keepScroll
  if (focused != null && $('#q')) { $('#q').focus(); $('#q').setSelectionRange(focused, focused) }
  if (S.open) renderDrawer()
}

/* ---------- lead card ---------- */
function card(l, opts = {}) {
  const ds = dueState(l)
  const untouched = l.stage === 'new' && !l.first_contact_at && l.source === 'website'
  return `<article class="card" tabindex="0" data-open="${l.id}" ${opts.drag ? `draggable="true" data-drag="${l.id}"` : ''}>
    <div class="t"><div><div class="nm">${esc(l.name)}</div>${l.company && l.company !== l.name ? `<div class="co">${esc(l.company)}</div>` : ''}</div>
      ${l.value ? `<span class="val">${money(l.value)}</span>` : ''}</div>
    ${l.next_action && OPEN.includes(l.stage) ? `<div class="co">➜ ${esc(l.next_action)}</div>` : ''}
    <div class="ft">
      ${opts.stage ? `<span class="pill ${l.stage === 'won' ? 'won' : l.stage === 'lost' ? 'lost' : ''}">${esc(t('stages')[l.stage])}</span>` : ''}
      <span class="pill ${l.priority}">${esc(t('prio')[l.priority])}</span>
      ${l.source === 'website' ? `<span class="pill web">${esc(t('src').website)}</span>` : ''}
      ${ds === 'due' ? `<span class="pill due">${esc(t('overdue'))} · ${esc(fmtDate(l.next_action_at))}</span>` : ds === 'soon' ? `<span class="pill soon">${esc(fmtDate(l.next_action_at))}</span>` : ds === 'later' ? `<span>${esc(fmtDate(l.next_action_at))}</span>` : ''}
      ${untouched ? `<span class="clock" title="${esc(t('since'))}">⏱ ${ago(l.created_at)}</span>` : ''}
      <span class="grow"></span>
      ${l.owner_id ? `<span class="av" title="${esc(userName(l.owner_id))}">${esc(initials(userName(l.owner_id)))}</span>` : `<span class="mute">${esc(t('pool'))}</span>`}
    </div></article>`
}

/* ---------- views ---------- */
function stats(list) {
  const open = list.filter((l) => OPEN.includes(l.stage))
  const m0 = new Date(); m0.setDate(1); m0.setHours(0, 0, 0, 0)
  const won = list.filter((l) => l.stage === 'won' && l.closed_at && new Date(l.closed_at) >= m0)
  const closed = list.filter((l) => l.stage === 'won' || l.stage === 'lost')
  const due = open.filter((l) => dueState(l) === 'due')
  return { open: open.length, pipe: open.reduce((s, l) => s + (+l.value || 0), 0), won: won.reduce((s, l) => s + (+l.value || 0), 0), wonN: won.length,
    rate: closed.length ? Math.round(100 * closed.filter((l) => l.stage === 'won').length / closed.length) : null, due: due.length }
}
function statTiles(st) {
  return `<div class="stats">
    <div class="stat"><b>${st.open}</b><span>${esc(t('openLeads'))}</span></div>
    <div class="stat"><b>${money(st.pipe) || '0'}</b><span>${esc(t('pipeVal'))}</span></div>
    <div class="stat"><b>${money(st.won) || '0'}</b><span>${esc(t('wonMonth'))} (${st.wonN})</span></div>
    <div class="stat ${st.due ? 'alert' : ''}"><b>${st.due}</b><span>${esc(t('dueNow'))}</span></div>
    ${st.rate != null ? `<div class="stat"><b>${st.rate}%</b><span>${esc(t('winRate'))}</span></div>` : ''}
  </div>`
}
function viewToday() {
  const mine = [...S.leads.values()].filter((l) => !l.archived && l.owner_id === S.me.id)
  const openMine = mine.filter((l) => OPEN.includes(l.stage))
  const due = openMine.filter((l) => dueState(l) === 'due').sort(SORTS.next)
  const today = openMine.filter((l) => dueState(l) === 'soon').sort(SORTS.next)
  const wk = new Date(+startOfDay() + 8 * 864e5)
  const later = openMine.filter((l) => dueState(l) === 'later' && new Date(l.next_action_at) < wk).sort(SORTS.next)
  const scope = sees() ? [...S.leads.values()].filter((l) => !l.archived) : [...S.leads.values()].filter((l) => !l.archived && (l.owner_id === S.me.id || !l.owner_id))
  const untouched = scope.filter((l) => l.stage === 'new' && !l.first_contact_at && (l.owner_id === S.me.id || !l.owner_id || sees()) && l.source === 'website').sort(SORTS.new)
  const poolN = scope.filter((l) => !l.owner_id && OPEN.includes(l.stage)).length
  const sec = (title, arr, empty) => `<section class="sec"><h2>${esc(title)} <span class="c">${arr.length}</span></h2>${arr.length ? `<div class="listgrid">${arr.map((l) => card(l, { stage: true })).join('')}</div>` : `<div class="empty">${esc(empty)}</div>`}</section>`
  return `${statTiles(stats(mine))}
    ${untouched.length ? sec(t('untouched'), untouched.slice(0, 30), '') : ''}
    ${sec(t('overdue'), due, t('nothingDue'))}
    ${sec(t('dueToday'), today, t('nothing'))}
    ${later.length ? sec(t('upcoming'), later, '') : ''}
    ${poolN ? `<p class="dim">${poolN} ${esc(t('poolNew'))} · <button class="btn sm" data-act="showpool">${esc(t('leads'))} ➜</button></p>` : ''}`
}
function filterBar(opts = {}) {
  const f = S.f, ownerOpts = [['auto', sees() ? t('everyone') : t('mine')], ...(sees() ? [['mine', t('mine')]] : [['', t('all')]]), ['pool', t('pool')], ...(sees() ? S.users.filter((u) => u.active).map((u) => [u.id, u.name]) : [])]
  return `<div class="filters">
    <input id="q" type="search" placeholder="${esc(t('search'))}" value="${esc(f.q)}" aria-label="${esc(t('search'))}">
    <select data-f="owner" aria-label="${esc(t('owner'))}">${ownerOpts.map(([v, l]) => `<option value="${esc(v)}" ${f.owner === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
    ${opts.stage ? `<select data-f="stage" aria-label="${esc(t('stage'))}"><option value="">${esc(t('allStages'))}</option>${STAGES.map((s) => `<option value="${s}" ${f.stage === s ? 'selected' : ''}>${esc(t('stages')[s])}</option>`).join('')}</select>` : ''}
    <select data-f="prio" aria-label="${esc(t('priority'))}"><option value="">${esc(t('allPrio'))}</option>${['hot', 'warm', 'cold'].map((s) => `<option value="${s}" ${f.prio === s ? 'selected' : ''}>${esc(t('prio')[s])}</option>`).join('')}</select>
    <select data-f="src" aria-label="${esc(t('source'))}"><option value="">${esc(t('allSrc'))}</option>${Object.keys(T.ar.src).map((s) => `<option value="${s}" ${f.src === s ? 'selected' : ''}>${esc(t('src')[s])}</option>`).join('')}</select>
    ${allTags().length ? `<select data-f="tag" aria-label="tags"><option value="">${esc(t('allTags'))}</option>${allTags().map((s) => `<option value="${esc(s)}" ${f.tag === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>` : ''}
    ${opts.extra || ''}
  </div>`
}
function viewPipeline() {
  const list = visibleLeads({ ignoreStage: true })
  const cols = STAGES.map((s) => {
    const arr = list.filter((l) => l.stage === s).sort(SORTS.next)
    const sum = arr.reduce((a, l) => a + (+l.value || 0), 0)
    const shown = (s === 'won' || s === 'lost') ? arr.sort(SORTS.activity).slice(0, 40) : arr
    return `<section class="col" data-col="${s}"><header><b>${esc(t('stages')[s])} <span class="dim">(${arr.length})</span></b><small>${sum ? money(sum) : ''}</small></header>
      <div class="cards">${shown.map((l) => card(l, { drag: true })).join('') || `<div class="mute" style="font-size:13px;padding:6px">—</div>`}</div></section>`
  }).join('')
  return `${filterBar()}<div class="board" id="board">${cols}</div>`
}
function viewLeads() {
  const list = visibleLeads().sort(SORTS[S.f.sort] || SORTS.next)
  const extra = `<label class="row dim" style="font-size:13px"><input type="checkbox" data-f="archived" ${S.f.archived ? 'checked' : ''} style="width:auto;min-height:0"> ${esc(t('showArchived'))}</label>
    ${sees() ? `<button class="btn sm" data-act="export">${esc(t('exportCsv'))}</button><button class="btn sm" data-act="import">${esc(t('importCsv'))}</button>` : ''}`
  const th = (k, l) => `<th data-sort="${k}" aria-sort="${S.f.sort === k ? 'descending' : 'none'}">${esc(l)}${S.f.sort === k ? ' ▾' : ''}</th>`
  const rows = list.slice(0, 600).map((l) => `<tr class="r" data-open="${l.id}" tabindex="0">
      <td><b>${esc(l.name)}</b>${l.company && l.company !== l.name ? `<div class="dim" style="font-size:12.5px">${esc(l.company)}</div>` : ''}</td>
      <td><span class="pill ${l.stage === 'won' ? 'won' : l.stage === 'lost' ? 'lost' : ''}">${esc(t('stages')[l.stage])}</span></td>
      <td><span class="pill ${l.priority}">${esc(t('prio')[l.priority])}</span></td>
      <td class="val">${money(l.value)}</td>
      <td>${l.next_action_at && OPEN.includes(l.stage) ? `<span class="pill ${dueState(l) === 'due' ? 'due' : dueState(l) === 'soon' ? 'soon' : ''}">${esc(fmtDate(l.next_action_at))}</span>` : ''}</td>
      <td>${esc(userName(l.owner_id) || t('pool'))}</td>
      <td class="dim">${esc(t('src')[l.source])}${l.tags && l.tags[0] ? ` · ${esc(l.tags[0])}` : ''}</td>
      <td class="dim ltr" style="white-space:nowrap">${esc(l.phone || '')}</td>
      <td class="dim">${ago(l.last_activity_at)}</td></tr>`).join('')
  return `${filterBar({ stage: true, extra })}
    <p class="dim" style="margin:0 0 8px;font-size:13px">${t('total')}: ${list.length} · ${money(list.reduce((a, l) => a + (+l.value || 0), 0)) || '0'}</p>
    ${list.length ? `<div class="tblwrap"><table class="tbl"><thead><tr>${th('name', t('name'))}${th('stage', t('stage'))}<th>${esc(t('priority'))}</th>${th('value', t('value').replace(/\s*\(.*\)/, ''))}${th('next', t('next'))}<th>${esc(t('owner'))}</th><th>${esc(t('source'))}</th><th>${esc(t('phone'))}</th>${th('activity', t('lastAct'))}</tr></thead><tbody>${rows}</tbody></table></div>
    <div class="list mobilelist">${list.slice(0, 300).map((l) => card(l, { stage: true })).join('')}</div>` : `<div class="empty">${esc(t('nothing'))}</div>`}`
}
function viewTeam() {
  if (!sees()) return ''
  const all = [...S.leads.values()].filter((l) => !l.archived)
  const rows = S.users.map((u) => {
    const st = stats(all.filter((l) => l.owner_id === u.id))
    return `<tr><td><b>${esc(u.name)}</b>${u.active ? '' : ` <span class="pill lost">✕</span>`}<div class="dim ltr" style="font-size:12.5px">${esc(u.email)}</div></td>
      <td>${esc(t('roles')[u.role])}</td><td>${st.open}</td><td class="val">${money(st.pipe)}</td><td class="val">${money(st.won)} (${st.wonN})</td>
      <td>${st.due ? `<span class="pill due">${st.due}</span>` : '0'}</td><td>${st.rate != null ? st.rate + '%' : '—'}</td>
      <td>${isOwner() ? `<button class="btn sm" data-act="member" data-id="${u.id}">${esc(t('editMember'))}</button>` : ''}</td></tr>`
  }).join('')
  const pool = stats(all.filter((l) => !l.owner_id))
  return `<section class="sec"><h2>${esc(t('teamBoard'))}</h2>
    <div class="tblwrap" style="display:block"><table class="tbl"><thead><tr><th>${esc(t('name'))}</th><th>${esc(t('role'))}</th><th>${esc(t('openLeads'))}</th><th>${esc(t('pipeVal'))}</th><th>${esc(t('wonMonth'))}</th><th>${esc(t('dueNow'))}</th><th>${esc(t('winRate'))}</th><th></th></tr></thead>
    <tbody>${rows}<tr><td class="dim">${esc(t('pool'))}</td><td></td><td>${pool.open}</td><td class="val">${money(pool.pipe)}</td><td></td><td></td><td></td><td></td></tr></tbody></table></div>
    <p class="dim" style="font-size:13px">${esc(t('roleHelp'))}</p></section>
    ${isOwner() ? `<section class="sec box">
      <div class="row"><button class="btn primary" data-act="member">${esc(t('addMember'))}</button><span class="grow"></span><button class="btn" data-act="syncweb">${esc(t('syncWeb'))}</button></div>
      <label class="f"><span>${esc(t('webOwner'))}</span><select data-act-change="webowner"><option value="">${esc(t('nobody'))}</option>${S.users.filter((u) => u.active).map((u) => `<option value="${u.id}" ${S.settings.web_default_owner === u.id ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select></label>
    </section>` : ''}`
}
function viewMe() {
  const topic = S.me.ntfy_topic
  return `<section class="sec box" style="max-width:560px"><h4>${esc(S.me.name)} · ${esc(t('roles')[S.me.role])}</h4><div class="dim ltr">${esc(S.me.email)}</div>
      <form id="passForm" class="row"><input type="password" name="p" minlength="8" required autocomplete="new-password" placeholder="${esc(t('newPass'))}" class="grow" style="flex:1 1 200px;width:auto"><button class="btn primary">${esc(t('changePass'))}</button></form></section>
    <section class="sec box" style="max-width:560px"><h4>${esc(t('reminders'))}</h4><p class="dim" style="margin:0;font-size:14px">${esc(t('remindersHelp'))}</p>
      <div class="row"><a class="btn" href="https://ntfy.sh/${encodeURIComponent(topic)}" target="_blank" rel="noopener">ntfy.sh/${esc(topic)}</a><button class="btn sm" data-copy="https://ntfy.sh/${esc(topic)}">${esc(t('copy'))}</button></div></section>
    <section class="sec"><button class="btn danger" data-act="logout">${esc(t('logout'))}</button></section>`
}

/* ---------- drawer ---------- */
function renderDrawer() {
  let d = $('#drawer')
  const l = S.leads.get(S.open)
  if (!l) { closeDrawer(); return }
  if (!d) {
    document.body.insertAdjacentHTML('beforeend', `<div class="scrim" data-act="closedrawer"></div><aside class="drawer" id="drawer" role="dialog" aria-modal="true"></aside>`)
    d = $('#drawer'); document.body.style.overflow = 'hidden'
  }
  const canEdit = sees() || l.owner_id === S.me.id || !l.owner_id
  const wa = waNum(l.phone), msg = readyMsg(l.brief)
  const nextLocal = l.next_action_at ? toLocalInput(l.next_action_at) : ''
  const ownerSel = sees()
    ? `<select data-lf="owner_id" aria-label="${esc(t('owner'))}"><option value="">${esc(t('pool'))}</option>${S.users.filter((u) => u.active || u.id === l.owner_id).map((u) => `<option value="${u.id}" ${l.owner_id === u.id ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select>`
    : (!l.owner_id ? `<button class="btn primary" data-act="claim">${esc(t('claim'))}</button>` : l.owner_id === S.me.id ? `<span>${esc(S.me.name)}</span> <button class="btn sm" data-act="release">${esc(t('release'))}</button>` : esc(userName(l.owner_id)))
  const keep = d.querySelector('.bd')?.scrollTop
  const draft = $('#actText')?.value || ''
  const draftType = $('#actType')?.value || 'note'
  d.innerHTML = `<div class="hd"><div class="grow"><div class="dim" style="font-size:12px">${esc(t('ref'))} #${l.ref} · ${esc(t('src')[l.source])}${l.source_detail ? ' · ' + esc(l.source_detail) : ''} · ${esc(fmtDate(l.created_at, false))}</div><h3>${esc(l.name)}</h3>${l.company && l.company !== l.name ? `<div class="dim">${esc(l.company)}</div>` : ''}</div>
      <button class="x" data-act="closedrawer" aria-label="${esc(t('close'))}">×</button></div>
    <div class="bd">
      <div class="row">
        ${l.phone ? `<a class="btn" href="tel:${esc(l.phone.replace(/[^\d+]/g, ''))}" data-log="call">☎ ${esc(t('call'))}</a>` : ''}
        ${wa ? `<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${wa}${msg ? '?text=' + encodeURIComponent(msg) : ''}" data-log="whatsapp">💬 ${esc(t('wa'))}${msg ? ' ✓' : ''}</a>` : ''}
        ${l.email ? `<a class="btn" href="mailto:${esc(l.email)}" data-log="email">✉ ${esc(t('mail'))}</a>` : ''}
        <span class="grow"></span><span class="pill ${l.priority}">${esc(t('prio')[l.priority])}</span>${l.value ? `<span class="val">${money(l.value)}</span>` : ''}
      </div>
      <div class="box"><h4>${esc(t('stage'))}</h4><div class="stages">${STAGES.map((s) => `<button class="chip ${s} ${l.stage === s ? 'on' : ''}" data-stage="${s}" ${canEdit ? '' : 'disabled'}>${esc(t('stages')[s])}</button>`).join('')}</div>
        ${l.stage === 'lost' && l.lost_reason ? `<div class="dim">${esc(t('lostWhy'))} ${esc(l.lost_reason)}</div>` : ''}
        <div class="row"><span class="dim">${esc(t('owner'))}:</span> ${ownerSel}</div></div>
      <form class="box" id="nextForm"><h4>${esc(t('next'))}</h4>
        <input name="what" value="${esc(l.next_action || '')}" placeholder="${esc(t('nextWhat'))}" maxlength="300" ${canEdit ? '' : 'disabled'}>
        <div class="quick">${Object.entries(t('q')).map(([k, v]) => `<button type="button" class="chip" data-q="${k}">${esc(v)}</button>`).join('')}</div>
        <div class="row"><input type="datetime-local" name="when" value="${nextLocal}" class="grow" style="flex:1 1 200px;width:auto" aria-label="${esc(t('nextWhen'))}" ${canEdit ? '' : 'disabled'}>
          <button class="btn primary" ${canEdit ? '' : 'disabled'}>${esc(t('setNext'))}</button>${l.next_action_at ? `<button type="button" class="btn" data-act="clearnext">${esc(t('clearNext'))}</button>` : ''}</div>
        ${dueState(l) === 'due' ? `<div class="pill due" style="justify-self:start">${esc(t('overdue'))}</div>` : ''}</form>
      <form class="box" id="actForm"><h4>${esc(t('timeline'))}</h4>
        <div class="row"><select id="actType" style="width:auto">${['note', 'call', 'whatsapp', 'meeting', 'email'].map((k) => `<option value="${k}" ${draftType === k ? 'selected' : ''}>${esc(t('acts')[k])}</option>`).join('')}</select></div>
        <textarea id="actText" placeholder="${esc(t('logWhat'))}" maxlength="12000">${esc(draft)}</textarea>
        <div class="row"><button class="btn primary">${esc(t('log'))}</button></div>
        <div class="tl">${S.acts.map(actHtml).join('')}</div></form>
      ${l.brief ? `<div class="box"><h4>${esc(t('brief'))}</h4><div class="brief">${linkify(esc(l.brief))}</div></div>` : ''}
      <form class="box" id="editForm"><h4>${esc(t('save'))} · ${esc(t('name'))}</h4>${leadFields(l, !canEdit)}
        ${canEdit ? `<div class="row"><button class="btn primary">${esc(t('save'))}</button><span class="grow"></span>
          <button type="button" class="btn sm" data-act="archive">${esc(l.archived ? t('unarchive') : t('archive'))}</button>
          ${isOwner() ? `<button type="button" class="btn sm danger" data-act="delete">${esc(t('del'))}</button>` : ''}</div>` : ''}</form>
    </div>`
  if (keep) d.querySelector('.bd').scrollTop = keep
}
const linkify = (s) => s.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>')
function actHtml(a) {
  let body = a.body || ''
  if (a.type === 'stage') body = `${t('stages')[a.meta.from] || ''} ➜ ${t('stages')[a.meta.to] || ''}${a.body ? ` · ${a.body}` : ''}`
  if (a.type === 'owner') body = `${userName(a.meta.from) || t('pool')} ➜ ${userName(a.meta.to) || t('pool')}`
  if (a.type === 'created' || a.type === 'import') body = [t('src')[a.meta.source], a.meta.detail].filter(Boolean).join(' · ')
  return `<div class="ev"><div class="ic" aria-hidden="true">${ICON[a.type] || '•'}</div><div><div class="mt">${esc(t('acts')[a.type] || a.type)} · ${esc(userName(a.user_id) || (a.type === 'web' ? t('src').website : 'KON'))} · ${esc(fmtDate(a.created_at))}</div>${body ? `<div class="tx">${linkify(esc(body))}</div>` : ''}</div></div>`
}
function leadFields(l = {}, ro) {
  const dis = ro ? 'disabled' : ''
  const inp = (k, type = 'text', extra = '') => `<label class="f"><span>${esc(t(k))}</span><input name="${k}" type="${type}" value="${esc(l[k] ?? '')}" ${extra} ${dis}></label>`
  return `${inp('name', 'text', 'required maxlength="160"')}
    <div class="grid2">${inp('phone', 'tel', 'dir="ltr" inputmode="tel" maxlength="40"')}${inp('email', 'email', 'dir="ltr" maxlength="160"')}</div>
    <div class="grid2">${inp('company', 'text', 'maxlength="160"')}${inp('city', 'text', 'maxlength="120"')}</div>
    <div class="grid2">${inp('sector', 'text', 'maxlength="120"')}${inp('value', 'number', 'min="0" step="100" dir="ltr" inputmode="numeric"')}</div>
    <div class="grid2"><label class="f"><span>${esc(t('priority'))}</span><select name="priority" ${dis}>${['hot', 'warm', 'cold'].map((p) => `<option value="${p}" ${(l.priority || 'warm') === p ? 'selected' : ''}>${esc(t('prio')[p])}</option>`).join('')}</select></label>
      <label class="f"><span>${esc(t('source'))}</span><select name="source" ${dis}>${Object.keys(T.ar.src).filter((s) => s !== 'website' || l.source === 'website').map((s) => `<option value="${s}" ${(l.source || 'manual') === s ? 'selected' : ''}>${esc(t('src')[s])}</option>`).join('')}</select></label></div>
    <label class="f"><span>${esc(t('tags'))}</span><input name="tags" value="${esc((l.tags || []).join('، '))}" ${dis}></label>
    ${l.id ? '' : `<label class="f"><span>${esc(t('brief'))}</span><textarea name="brief" maxlength="12000">${esc(l.brief || '')}</textarea></label>`}`
}
function readFields(form) {
  const fd = new FormData(form), g = (k) => (fd.get(k) ?? '').toString().trim()
  const o = { name: g('name'), phone: g('phone') || null, email: g('email') || null, company: g('company') || null, city: g('city') || null, sector: g('sector') || null,
    value: g('value') === '' ? null : Math.max(0, Number(g('value'))), priority: g('priority') || 'warm', source: g('source') || 'manual',
    tags: g('tags').split(/[,،]/).map((s) => s.trim()).filter(Boolean).slice(0, 12) }
  if (fd.has('brief')) o.brief = g('brief') || null
  return o
}
const toLocalInput = (iso) => { const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16) }
function quickWhen(k) {
  const d = new Date()
  if (k === 'eve') { d.setHours(Math.max(d.getHours() + 1, 19), 0, 0, 0) }
  if (k === 'tom') { d.setDate(d.getDate() + 1); d.setHours(10, 0, 0, 0) }
  if (k === 'd3') { d.setDate(d.getDate() + 3); d.setHours(10, 0, 0, 0) }
  if (k === 'wk') { d.setDate(d.getDate() + 7); d.setHours(10, 0, 0, 0) }
  return d
}
function openLead(id) {
  S.open = id; S.acts = []
  history.replaceState(null, '', `#${S.view}/${id}`)
  renderDrawer(); loadActs(id).catch(fail)
  setTimeout(() => $('#drawer .x')?.focus(), 30)
}
function closeDrawer() {
  S.open = null; $('#drawer')?.remove(); $('.scrim')?.remove(); document.body.style.overflow = ''
  history.replaceState(null, '', `#${S.view}`)
}

/* ---------- modals ---------- */
function modal(html, onSubmit) {
  const wrap = document.createElement('div'); wrap.className = 'modal'; wrap.innerHTML = `<form class="m">${html}</form>`
  document.body.appendChild(wrap)
  const form = wrap.querySelector('form'), close = () => wrap.remove()
  wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-x]')) close() })
  form.addEventListener('submit', async (e) => { e.preventDefault(); const b = form.querySelector('button.primary'); if (b) b.disabled = true; try { if ((await onSubmit(form, close)) !== false) close() } finally { if (b) b.disabled = false } })
  setTimeout(() => form.querySelector('input,select,textarea,button')?.focus(), 30)
  return { wrap, form, close }
}
function newLead(prefill = {}) {
  modal(`<h3>${esc(t('add'))}</h3>${leadFields(prefill)}
    <label class="f"><span>${esc(t('stage'))}</span><select name="stage">${OPEN.map((s) => `<option value="${s}">${esc(t('stages')[s])}</option>`).join('')}</select></label>
    ${sees() ? `<label class="f"><span>${esc(t('owner'))}</span><select name="owner_id"><option value="">${esc(t('pool'))}</option>${S.users.filter((u) => u.active).map((u) => `<option value="${u.id}" ${u.id === S.me.id ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select></label>` : ''}
    <div id="dupBox"></div>
    <div class="row"><button class="btn primary">${esc(t('save'))}</button><button type="button" class="btn" data-x>${esc(t('cancel'))}</button></div>`,
  async (form) => {
    const o = readFields(form)
    if (!o.name) return false
    o.stage = form.stage.value
    o.owner_id = sees() ? (form.owner_id.value || null) : S.me.id
    o.created_by = S.me.id
    if (o.phone || o.email) {
      const p = normPhone(o.phone), e = (o.email || '').toLowerCase()
      const dup = [...S.leads.values()].find((l) => (p && p.length >= 7 && l.phone_norm === p) || (e && (l.email || '').toLowerCase() === e))
      if (dup && !form.dataset.ok) {
        form.dataset.ok = '1'
        $('#dupBox', form).innerHTML = `<div class="box"><div>${esc(t('dup'))} <b>${esc(dup.name)}</b> (${esc(t('stages')[dup.stage])})</div><div class="row"><button type="button" class="btn sm" data-dup="${dup.id}">${esc(t('openIt'))}</button><span class="dim">${esc(t('addAnyway'))}: ${esc(t('save'))}</span></div></div>`
        $('[data-dup]', form).onclick = () => { form.closest('.modal').remove(); openLead(dup.id) }
        return false
      }
    }
    const { data, error } = await sb.from('crm_leads').insert(o).select().single()
    if (error) { fail(error); return false }
    S.leads.set(data.id, data); render(); toast(t('created')); openLead(data.id)
  })
}
function memberModal(id) {
  const u = S.users.find((x) => x.id === id) || { role: 'sales', active: true }
  const pw = genPass()
  modal(`<h3>${esc(id ? t('editMember') : t('addMember'))}</h3>
    <label class="f"><span>${esc(t('name'))}</span><input name="name" required maxlength="80" value="${esc(u.name || '')}"></label>
    <label class="f"><span>${esc(t('email'))}</span><input name="email" type="email" required dir="ltr" value="${esc(u.email || '')}" ${id ? 'readonly' : ''}></label>
    <div class="grid2"><label class="f"><span>${esc(t('role'))}</span><select name="role">${['sales', 'manager', 'owner'].map((r) => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${esc(t('roles')[r])}</option>`).join('')}</select></label>
      <label class="f"><span>${esc(t('phone'))}</span><input name="phone" dir="ltr" value="${esc(u.phone || '')}"></label></div>
    ${id ? `<label class="row"><input type="checkbox" name="active" ${u.active ? 'checked' : ''} style="width:auto;min-height:0"> ${esc(t('active'))}</label>
      <label class="row"><input type="checkbox" name="reset" style="width:auto;min-height:0"> ${esc(t('resetPass'))}</label>` : ''}
    <p class="dim" style="margin:0;font-size:13px">${esc(t('roleHelp'))}</p>
    <div class="row"><button class="btn primary">${esc(t('save'))}</button><button type="button" class="btn" data-x>${esc(t('cancel'))}</button></div>`,
  async (form) => {
    const setPw = !id || form.reset?.checked
    const email = form.email.value.trim(), name = form.name.value.trim()
    const { error } = await sb.rpc('crm_admin_save_user', { p_email: email, p_name: name, p_role: form.role.value, p_password: setPw ? pw : null, p_active: id ? form.active.checked : true, p_phone: form.phone.value.trim() || null })
    if (error) { fail(error); return false }
    await loadMe(); render(); toast(t('saved'))
    if (setPw) showInvite(name, email, pw)
  })
}
function showInvite(name, email, pw) {
  const link = `${location.origin}/crm/`
  const msg = S.lang === 'ar'
    ? `أهلاً ${name}\nهذا حسابك في نظام عملاء كُن:\n${link}\nالبريد: ${email}\nكلمة المرور المؤقتة: ${pw}\nبيطلب منك النظام تغييرها أول ما تدخل. احفظ الرابط على الشاشة الرئيسية في جوالك`
    : `Hi ${name}\nYour KON CRM account:\n${link}\nEmail: ${email}\nTemporary password: ${pw}\nYou'll be asked to change it at first sign-in. Add the link to your phone's home screen`
  modal(`<h3>${esc(t('inviteMsg'))}</h3><div class="secret">${esc(msg)}</div>
    <div class="row"><button type="button" class="btn primary" data-copy="${esc(msg)}">${esc(t('copy'))}</button><button type="button" class="btn" data-x>${esc(t('close'))}</button></div>`, () => {})
}
function genPass() {
  const a = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint32Array(10))
  return 'Kon-' + [...r].map((x) => a[x % a.length]).join('')
}
function lostModal(id) {
  modal(`<h3>${esc(t('lostWhy'))}</h3><div class="quick">${t('lostR').map((r) => `<button type="button" class="chip" data-reason="${esc(r)}">${esc(r)}</button>`).join('')}</div>
    <textarea name="why" placeholder="${esc(t('lostWhy'))}"></textarea>
    <div class="row"><button class="btn primary">${esc(t('save'))}</button><button type="button" class="btn" data-x>${esc(t('cancel'))}</button></div>`,
  async (form) => { await patchLead(id, { stage: 'lost', lost_reason: form.why.value.trim() || null, next_action_at: null }) })
    .form.addEventListener('click', (e) => { const b = e.target.closest('[data-reason]'); if (b) { const ta = b.closest('form').why; ta.value = b.dataset.reason; ta.focus() } })
}
function wonModal(id) {
  const l = S.leads.get(id)
  modal(`<h3>${esc(t('wonQ'))}</h3><input name="v" type="number" min="0" step="100" dir="ltr" value="${esc(l.value ?? '')}">
    <div class="row"><button class="btn primary">${esc(t('save'))}</button><button type="button" class="btn" data-x>${esc(t('cancel'))}</button></div>`,
  async (form) => { await patchLead(id, { stage: 'won', value: form.v.value === '' ? l.value : Number(form.v.value), next_action_at: null }) })
}
function setStage(id, s) {
  const l = S.leads.get(id); if (!l || l.stage === s) return
  if (s === 'lost') return lostModal(id)
  if (s === 'won') return wonModal(id)
  patchLead(id, { stage: s, ...(l.stage === 'lost' ? { lost_reason: null } : {}) })
}

/* ---------- CSV ---------- */
function csvCell(v) { const s = String(v ?? ''); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
function exportCsv() {
  const list = visibleLeads().sort(SORTS[S.f.sort] || SORTS.next)
  const cols = [['ref', t('ref')], ['name', t('name')], ['company', t('company')], ['phone', t('phone')], ['email', t('email')], ['city', t('city')], ['sector', t('sector')], ['stage', t('stage')], ['priority', t('priority')], ['value', 'SAR'], ['owner', t('owner')], ['source', t('source')], ['tags', 'tags'], ['next_action', t('next')], ['next_action_at', t('nextWhen')], ['created_at', t('createdAt')], ['brief', t('brief')]]
  const rows = list.map((l) => cols.map(([k]) => k === 'stage' ? t('stages')[l.stage] : k === 'priority' ? t('prio')[l.priority] : k === 'owner' ? userName(l.owner_id) : k === 'source' ? t('src')[l.source] : k === 'tags' ? (l.tags || []).join('، ') : l[k]).map(csvCell).join(','))
  const blob = new Blob(['﻿' + [cols.map((c) => csvCell(c[1])).join(','), ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `kon-crm-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false
  text = text.replace(/^﻿/, '')
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++ } else q = false } else cell += c }
    else if (c === '"') q = true
    else if (c === ',' || c === ';' || c === '\t') { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = '' }
    else cell += c
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  return rows.filter((r) => r.some((x) => x.trim()))
}
const HEAD = {
  name: /^(name|full ?name|الاسم|اسم|العميل|النشاط|contact)/i, phone: /(phone|mobile|tel|whats|جوال|الجوال|هاتف|رقم|واتس)/i, email: /(e-?mail|بريد|ايميل|إيميل)/i,
  company: /(company|organi[sz]ation|business|الشركة|شركة|الجهة|المنشأة)/i, city: /(city|المدينة|مدينة)/i, sector: /(sector|industry|القطاع|قطاع|المجال)/i,
  value: /(value|amount|budget|القيمة|قيمة|الميزانية)/i, brief: /(note|notes|details|ملاحظ|تفاصيل|الرسالة|وصف)/i,
}
function importModal() {
  const m = modal(`<h3>${esc(t('importCsv'))}</h3><p class="dim" style="margin:0;font-size:14px">${esc(t('importHelp'))}</p>
    <input type="file" name="f" accept=".csv,text/csv" required>
    <label class="f"><span>${esc(t('tags'))}</span><input name="tag" placeholder="${esc(S.lang === 'ar' ? 'مثلاً: معرض جدة ديسمبر' : 'e.g. Jeddah expo Dec')}"></label>
    <p class="dim" id="impInfo" style="margin:0;font-size:13px"></p>
    <div class="row"><button class="btn primary">${esc(t('importCsv'))}</button><button type="button" class="btn" data-x>${esc(t('cancel'))}</button></div>`,
  async (form) => {
    const file = form.f.files[0]; if (!file) return false
    const rows = parseCsv(await file.text()); if (rows.length < 2) { toast(t('nothing'), true); return false }
    const head = rows[0].map((h) => h.trim()), map = {}
    for (const [k, re] of Object.entries(HEAD)) { const i = head.findIndex((h, j) => re.test(h) && !Object.values(map).includes(j)); if (i >= 0) map[k] = i }
    if (map.name == null) { toast(S.lang === 'ar' ? 'ما لقيت عمود الاسم' : 'No name column found', true); return false }
    const seen = new Set([...S.leads.values()].map((l) => l.phone_norm).filter(Boolean)), tag = form.tag.value.trim()
    const batch = []; let skip = 0
    for (const r of rows.slice(1)) {
      const g = (k) => (map[k] != null ? (r[map[k]] || '').trim() : '')
      if (!g('name')) continue
      const p = normPhone(g('phone'))
      if (p && p.length >= 7 && seen.has(p)) { skip++; continue }
      if (p) seen.add(p)
      const v = Number(g('value').replace(/[^\d.]/g, ''))
      batch.push({ name: g('name').slice(0, 160), phone: g('phone') || null, email: g('email') || null, company: g('company') || null, city: g('city') || null, sector: g('sector') || null,
        value: v > 0 ? v : null, brief: g('brief') || null, source: 'import', source_detail: tag || file.name.slice(0, 80), tags: tag ? [tag] : [], created_by: S.me.id, owner_id: null })
    }
    $('#impInfo', form).textContent = `${batch.length}…`
    for (let i = 0; i < batch.length; i += 200) {
      const { error } = await sb.from('crm_leads').insert(batch.slice(i, i + 200))
      if (error) { fail(error); break }
    }
    await loadLeads(); render(); toast(t('imported')(batch.length, skip))
  })
  return m
}

/* ---------- auth screens ---------- */
function renderLogin(msg) {
  closeDrawer()
  $('#app').innerHTML = `<form class="gate" id="login"><h1>KON · <b>CRM</b></h1><p class="dim">${esc(t('crm'))}</p>
    <input name="email" type="email" autocomplete="username" dir="ltr" required placeholder="${esc(t('email'))}" aria-label="${esc(t('email'))}">
    <input name="password" type="password" autocomplete="current-password" dir="ltr" required placeholder="${esc(t('password'))}" aria-label="${esc(t('password'))}">
    <button class="btn primary">${esc(t('login'))}</button><p class="err" role="alert">${esc(msg || '')}</p>
    <p class="mute" style="font-size:13px">${esc(t('forgot'))}</p>
    <p><button type="button" class="btn sm" data-act="lang">${esc(t('lang'))}</button></p></form>`
  $('#login').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target, b = f.querySelector('button.primary'); b.disabled = true
    const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim().toLowerCase(), password: f.password.value })
    b.disabled = false
    if (error) { f.querySelector('.err').textContent = /fetch|network/i.test(error.message) ? t('offline') : t('badLogin'); return }
  })
}
function renderMustChange() {
  $('#app').innerHTML = `<form class="gate" id="mustForm"><h1>KON · <b>CRM</b></h1><p>${esc(S.me.name)}</p><p class="dim">${esc(t('mustChange'))}</p>
    <input name="p" type="password" minlength="8" required autocomplete="new-password" dir="ltr" placeholder="${esc(t('newPass'))}">
    <button class="btn primary">${esc(t('save'))}</button><p class="err" role="alert"></p><p><button type="button" class="btn sm" data-act="logout">${esc(t('logout'))}</button></p></form>`
  $('#mustForm').addEventListener('submit', async (e) => { e.preventDefault(); await changePass(e.target) })
}
async function changePass(form) {
  const p = form.p.value
  if (p.length < 8) return
  const { error } = await sb.auth.updateUser({ password: p })
  if (error) { const el = form.querySelector('.err'); if (el) el.textContent = error.message; else fail(error); return }
  await sb.rpc('crm_password_changed'); S.me.must_change_password = false; toast(t('passSaved')); form.reset?.(); $('#app').innerHTML = ''; render()
}

/* ---------- events ---------- */
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-go],[data-act],[data-open],[data-stage],[data-q],[data-copy],[data-sort],[data-log]')
  if (!el) return
  if (el.dataset.copy != null) { navigator.clipboard?.writeText(el.dataset.copy).then(() => toast(t('copied'))); return }
  if (el.dataset.log) { // logs the contact attempt, the link still opens
    if (S.open) sb.from('crm_activities').insert({ lead_id: S.open, user_id: S.me.id, type: el.dataset.log, body: null }).then(({ error }) => { if (!error) loadActs(S.open) })
    return
  }
  if (el.dataset.go) { S.view = el.dataset.go; if (S.open) closeDrawer(); history.replaceState(null, '', '#' + S.view); render(); window.scrollTo(0, 0); return }
  if (el.dataset.sort) { S.f.sort = el.dataset.sort; render(); return }
  if (el.dataset.open && !e.target.closest('a,button,select,input')) { openLead(el.dataset.open); return }
  if (el.dataset.stage && S.open) { setStage(S.open, el.dataset.stage); return }
  if (el.dataset.q) { const f = $('#nextForm'); f.when.value = toLocalInput(quickWhen(el.dataset.q).toISOString()); if (!f.what.value) f.what.focus(); return }
  const a = el.dataset.act
  if (a === 'lang') { setLang(S.lang === 'ar' ? 'en' : 'ar'); if (S.me && S.user) { $('#app').innerHTML = ''; render() } else renderLogin(); return }
  if (a === 'new') return newLead()
  if (a === 'closedrawer') return closeDrawer()
  if (a === 'logout') { await sb.auth.signOut(); return }
  if (a === 'showpool') { S.f.owner = 'pool'; S.view = 'leads'; render(); return }
  if (a === 'claim') return patchLead(S.open, { owner_id: S.me.id })
  if (a === 'release') return patchLead(S.open, { owner_id: null })
  if (a === 'clearnext') return patchLead(S.open, { next_action: null, next_action_at: null })
  if (a === 'archive') { const l = S.leads.get(S.open); await patchLead(S.open, { archived: !l.archived }); return }
  if (a === 'delete') {
    if (!confirm(t('delQ'))) return
    const id = S.open, { error } = await sb.from('crm_leads').delete().eq('id', id)
    if (error) return fail(error)
    S.leads.delete(id); closeDrawer(); render(); return
  }
  if (a === 'export') return exportCsv()
  if (a === 'import') return importModal()
  if (a === 'member') return memberModal(el.dataset.id)
  if (a === 'syncweb') {
    el.disabled = true
    try {
      const { data: { session } } = await sb.auth.getSession()
      const r = await fetch('/api/crm-sync', { method: 'POST', headers: { Authorization: `Bearer ${session.access_token}` } })
      const j = await r.json(); if (!j.ok) throw new Error(j.error || r.status)
      toast(t('synced')(j.created, j.merged, j.exists)); await loadLeads(); render()
    } catch (err) { fail(err) } finally { el.disabled = false }
  }
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if ($('.modal')) $('.modal').remove(); else if (S.open) closeDrawer() }
  if (e.key === 'Enter' && e.target.matches('[data-open]')) openLead(e.target.dataset.open)
})
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') { S.f.q = e.target.value; clearTimeout(S.qT); S.qT = setTimeout(render, 160) }
})
document.addEventListener('change', async (e) => {
  const el = e.target
  if (el.dataset.f) { S.f[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value; render(); return }
  if (el.dataset.lf === 'owner_id' && S.open) { patchLead(S.open, { owner_id: el.value || null }); return }
  if (el.dataset.actChange === 'webowner') {
    const { error } = await sb.rpc('crm_set_default_owner', { p: el.value || null })
    if (error) fail(error); else { S.settings.web_default_owner = el.value; toast(t('saved')) }
  }
})
document.addEventListener('submit', async (e) => {
  const f = e.target
  if (f.id === 'nextForm') {
    e.preventDefault()
    const when = f.when.value ? new Date(f.when.value).toISOString() : null
    await patchLead(S.open, { next_action: f.what.value.trim() || null, next_action_at: when || (f.what.value.trim() ? quickWhen('tom').toISOString() : null) })
  } else if (f.id === 'actForm') {
    e.preventDefault()
    const body = $('#actText').value.trim(), type = $('#actType').value
    if (!body) { $('#actText').focus(); return }
    const b = f.querySelector('button.primary'); b.disabled = true
    const { error } = await sb.from('crm_activities').insert({ lead_id: S.open, user_id: S.me.id, type, body })
    b.disabled = false
    if (error) return fail(error)
    $('#actText').value = ''; await loadActs(S.open)
    const l = S.leads.get(S.open)
    if (l && l.stage === 'new' && ['call', 'whatsapp', 'meeting', 'email'].includes(type)) setStage(S.open, 'contacted')
  } else if (f.id === 'editForm') {
    e.preventDefault(); const o = readFields(f); if (!o.name) return; await patchLead(S.open, o)
  } else if (f.id === 'passForm') { e.preventDefault(); await changePass(f) }
})
/* drag and drop on the board (desktop) */
document.addEventListener('dragstart', (e) => { const c = e.target.closest('[data-drag]'); if (!c) return; e.dataTransfer.setData('text/plain', c.dataset.drag); e.dataTransfer.effectAllowed = 'move'; c.classList.add('dragging') })
document.addEventListener('dragend', (e) => { e.target.closest?.('[data-drag]')?.classList.remove('dragging'); document.querySelectorAll('.col.over').forEach((c) => c.classList.remove('over')) })
document.addEventListener('dragover', (e) => { const col = e.target.closest('[data-col]'); if (!col) return; e.preventDefault(); document.querySelectorAll('.col.over').forEach((c) => c !== col && c.classList.remove('over')); col.classList.add('over') })
document.addEventListener('drop', (e) => {
  const col = e.target.closest('[data-col]'); if (!col) return; e.preventDefault(); col.classList.remove('over')
  const id = e.dataTransfer.getData('text/plain'); if (id && S.leads.has(id)) setStage(id, col.dataset.col)
})
window.addEventListener('hashchange', () => { const v = (location.hash.match(/^#(today|pipeline|leads|team|me)/) || [])[1]; if (v && v !== S.view) { S.view = v; render() } })

/* ---------- boot ---------- */
let channel, tick
async function enter(session) {
  S.user = session.user
  try {
    await loadMe()
    if (!S.me || !S.me.active) { await sb.auth.signOut(); return renderLogin(t('noAccess')) }
    await Promise.all([loadLeads(), loadSettings()])
  } catch (e) { console.error(e); return renderLogin(t('offline')) }
  $('#app').innerHTML = ''; render()
  const deep = location.hash.match(/^#\w+\/([0-9a-f-]{36})/)
  if (deep && S.leads.has(deep[1])) openLead(deep[1])
  if (!channel) {
    channel = sb.channel('crm-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'crm_leads' }, scheduleReload)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'crm_activities' }, (p) => { if (S.open && p.new && p.new.lead_id === S.open) loadActs(S.open) })
      .subscribe()
  }
  clearInterval(tick); tick = setInterval(() => { if (!S.open && !$('.modal') && document.activeElement?.id !== 'q') render() }, 60000) // refresh clocks
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.me) scheduleReload() })
setLang(S.lang)
let current = null
sb.auth.onAuthStateChange((ev, session) => {
  const uid = session?.user?.id || null
  if (ev === 'TOKEN_REFRESHED' || (ev === 'USER_UPDATED' && uid === current)) return
  if (uid === current && ev !== 'INITIAL_SESSION') return
  current = uid
  if (!session) { S.user = S.me = null; S.leads = new Map(); if (channel) { sb.removeChannel(channel); channel = null } clearInterval(tick); renderLogin(ev === 'SIGNED_OUT' ? '' : ''); return }
  setTimeout(() => enter(session), 0) // never await Supabase calls inside this callback
})
})()

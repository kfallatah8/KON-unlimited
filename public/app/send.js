import { $, $$, h, toast, sheet, money, waLink, copy, icon, ICON } from '/assets/ks.js';
import { loadPdf, renderPages } from '/assets/pdfview.js';
import { api, S, go, refresh, fullLink, shareSheet } from '/app/app.js';

const COLORS = ['#12A596', '#B8965A', '#2F5E8C', '#A23B32', '#6B4E9B', '#1E7F5C', '#C0612B', '#38474A'];
const TOOLS = [['signature', 'توقيع', 150, 46], ['initials', 'أحرف', 60, 30], ['name', 'الاسم', 140, 20], ['date', 'التاريخ', 90, 20], ['text', 'نص', 140, 20], ['checkbox', 'مربع', 18, 18], ['attach', 'مرفق', 150, 20]];
const TL = Object.fromEntries(TOOLS.map((t) => [t[0], t[1]]));
let W;

export async function sendWizard(v, { tplId, mode } = {}) {
  W = { step: 1, mode: mode || 'send', doc: null, pdfUrl: '', tpl: null, signers: [], order: 'parallel', fields: [], title: '', message: '', expiresDays: S.me.profile.defaults?.expiresDays || 14, value: '', ref: '', saveTpl: false, tplName: '' };
  if (tplId) {
    const r = await api('/api/templates'); const t = r.items.find((x) => x.id === tplId);
    if (t) useTemplate(t);
  }
  draw(v);
}
function useTemplate(t) {
  W.tpl = t; W.doc = t.doc; W.pdfUrl = `/api/templates/${t.id}/pdf`; W.title = t.name; W.order = t.order; W.message = t.message || '';
  W.signers = t.roles.map((r) => ({ key: r.key, role: r.label, name: '', phone: '', code: '', codeHint: '' }));
  W.fields = t.fields.map((f, i) => ({ ...f, id: 'f' + i, si: Math.max(0, t.roles.findIndex((r) => r.key === f.role)) }));
  W.step = 2;
}
function draw(v) {
  v = v || $('#view');
  const steps = h('div', { class: 'steps' }, [1, 2, 3, 4].map((i) => h('div', { class: i <= W.step ? 'on' : '' })));
  const titles = { 1: W.mode === 'template' ? 'قالب جديد · المستند' : 'المستند', 2: W.mode === 'template' ? 'الأدوار' : 'من سيوقع', 3: 'أماكن التوقيع والحقول', 4: W.mode === 'template' ? 'حفظ القالب' : 'المراجعة والإرسال' };
  const head = h('div', { class: 'row between', style: 'margin-bottom:10px' }, h('div', {}, h('div', { class: 'tiny mut' }, `الخطوة ${W.step} من 4`), h('h1', { class: 'display', style: 'font-size:24px' }, titles[W.step])), W.step > 1 ? h('button', { class: 'btn sm ghost', onclick: () => { W.step--; if (W.step === 1 && W.tpl) W.step = 1; draw(); } }, icon('back'), 'رجوع') : null);
  const body = h('div');
  v.replaceChildren(steps, head, body);
  ({ 1: step1, 2: step2, 3: step3, 4: step4 })[W.step](body);
}

// ---- step 1: document ----
async function step1(el) {
  const fi = h('input', { type: 'file', accept: 'application/pdf,.pdf', class: 'hide' });
  const drop = h('div', { class: 'drop', tabindex: '0', role: 'button' }, h('div', { class: 'ic', html: ICON.upload }), h('div', { style: 'font-weight:600' }, 'ارفع ملف PDF'), h('div', { class: 'small mut' }, 'حتى 4 ميجابايت. من الجوال اختر الملف من تطبيق الملفات'), fi);
  const status = h('div');
  const upload = async (file) => {
    if (!file) return; if (!/pdf$/i.test(file.type) && !/\.pdf$/i.test(file.name)) return toast('اختر ملف PDF. إن كان المستند Word احفظه PDF أولا');
    if (file.size > 4 * 1024 * 1024) return toast('الملف أكبر من 4 ميجابايت');
    status.replaceChildren(h('div', { class: 'row', style: 'margin-top:12px' }, h('span', { class: 'spin' }), h('span', { class: 'small mut' }, 'جار رفع المستند وفحصه')));
    try {
      const d = await api('/api/docs', { method: 'POST', body: file, headers: { 'x-file-name': encodeURIComponent(file.name), 'content-type': 'application/pdf' } });
      W.doc = d; W.pdfUrl = `/api/uploads/${d.id}`; W.tpl = null; W.fields = []; W.title = W.title || file.name.replace(/\.pdf$/i, '');
      if (!W.signers.length) W.signers = W.mode === 'template' ? [{ key: 'r1', role: 'الطرف الأول', name: '' }, { key: 'r2', role: 'الطرف الثاني', name: '' }] : [{ name: '', phone: '', role: '', code: '', codeHint: '' }];
      W.step = 2; draw();
    } catch (e) { status.replaceChildren(h('div', { class: 'pill bad', style: 'margin-top:12px' }, e.message)); }
  };
  drop.onclick = () => fi.click(); drop.onkeydown = (e) => e.key === 'Enter' && fi.click(); fi.onchange = () => upload(fi.files[0]);
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over'); drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); upload(e.dataTransfer.files[0]); };
  el.append(drop, status);
  if (W.mode === 'template') return;
  const tl = h('div', { class: 'col', style: 'margin-top:22px' }, h('h2', { style: 'font-size:16px' }, 'أو ابدأ من قالب'), h('div', { class: 'skel', style: 'height:70px' }));
  el.append(tl);
  try {
    const r = await api('/api/templates');
    tl.replaceChildren(h('h2', { style: 'font-size:16px' }, 'أو ابدأ من قالب'), r.items.length ? h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px' }, r.items.map((t) => h('div', { class: 'card tplcard', onclick: () => { useTemplate(t); draw(); } }, h('b', {}, t.name), h('div', { class: 'tiny mut' }, t.roles.map((x) => x.label).join(' · '))))) : h('p', { class: 'small mut', style: 'margin:0' }, 'لا توجد قوالب بعد'));
  } catch {}
}

// ---- step 2: signers ----
function step2(el) {
  const isT = W.mode === 'template';
  const list = h('div', { class: 'col' });
  const drawList = () => list.replaceChildren(...W.signers.map((s, i) => {
    const sw = h('span', { class: 'sw', style: `background:${COLORS[i % COLORS.length]}` });
    const inp = (k, ph, attrs = {}) => { const x = h('input', { class: 'in' + (attrs.ltr ? ' ltr' : ''), placeholder: ph, value: s[k] || '', ...attrs }); x.oninput = () => (s[k] = x.value); return x; };
    const codeWrap = h('div', { class: 'g2' + (s.code || s._showCode ? '' : ' hide') }, inp('code', 'رمز التحقق مثل آخر 4 أرقام من الهوية', { inputmode: 'numeric', ltr: 1 }), inp('codeHint', 'تلميح للطرف مثل: آخر 4 أرقام من هويتك'));
    return h('div', { class: 'signer' },
      h('div', { class: 'hd' }, sw, h('b', { class: 'grow' }, isT ? `الدور ${i + 1}` : `الطرف ${i + 1}`), W.order === 'sequential' ? h('span', { class: 'pill' }, `يوقع ${i + 1}`) : null, W.signers.length > 1 && !W.tpl ? h('button', { class: 'btn sm ghost', 'aria-label': 'حذف', onclick: () => { W.signers.splice(i, 1); W.fields = W.fields.filter((f) => f.si !== i).map((f) => ({ ...f, si: f.si > i ? f.si - 1 : f.si })); drawList(); } }, icon('trash')) : null),
      isT ? inp('role', 'اسم الدور مثل: المستأجر أو العميل') : h('div', { class: 'col', style: 'gap:10px' },
        h('div', { class: 'g2' }, inp('name', 'الاسم الكامل', { autocomplete: 'name' }), inp('phone', 'الجوال 05xxxxxxxx', { inputmode: 'tel', ltr: 1 })),
        h('div', { class: 'g2' }, inp('role', 'الصفة (اختياري) مثل: المستأجر'), inp('email', 'البريد (اختياري)', { inputmode: 'email', ltr: 1 })),
        codeWrap,
        !(s.code || s._showCode) ? h('button', { class: 'btn sm ghost', style: 'align-self:flex-start', onclick: () => { s._showCode = true; drawList(); } }, icon('shield'), 'إضافة رمز تحقق للهوية') : null));
  }));
  drawList();
  const order = h('div', { class: 'seg' }, [['parallel', 'الكل معا'], ['sequential', 'بالترتيب']].map(([k, l]) => h('button', { class: W.order === k ? 'on' : '', onclick: () => { W.order = k; draw(); } }, l)));
  const addMe = () => { W.signers.push({ name: S.me.profile.name, phone: S.me.profile.contactPhone || '', role: 'عن ' + S.me.profile.name, code: '' }); drawList(); };
  el.append(
    h('div', { class: 'row between wrap', style: 'margin-bottom:12px' }, h('span', { class: 'small mut' }, 'طريقة التوقيع'), order),
    list,
    !W.tpl ? h('div', { class: 'row wrap', style: 'margin-top:12px' }, h('button', { class: 'btn', onclick: () => { W.signers.push(isT ? { key: 'r' + (W.signers.length + 1), role: '' } : { name: '', phone: '', role: '' }); drawList(); } }, icon('plus'), isT ? 'دور آخر' : 'طرف آخر'), !isT ? h('button', { class: 'btn ghost', onclick: addMe }, 'أضفني كطرف') : null) : null,
    h('button', { class: 'btn pri block', style: 'margin-top:18px', onclick: () => {
      if (isT) { if (W.signers.some((s) => !String(s.role || '').trim())) return toast('اكتب اسم كل دور'); W.signers.forEach((s, i) => (s.key = s.key || 'r' + (i + 1))); }
      else { const bad = W.signers.findIndex((s) => String(s.name || '').trim().length < 2); if (bad >= 0) return toast(`اكتب اسم الطرف ${bad + 1}`); const bc = W.signers.find((s) => s.code && String(s.code).replace(/\D/g, '').length < 4); if (bc) return toast('رمز التحقق 4 أرقام على الأقل'); }
      W.step = 3; draw();
    } }, 'التالي: أماكن التوقيع'));
}

// ---- step 3: field editor ----
let ed = null;
async function step3(el) {
  ed = { si: 0, tool: null, sel: null, pages: [] };
  const docEl = h('div', { style: 'margin-top:12px' }, h('div', { class: 'skel', style: 'height:420px' }));
  const signerChips = h('div', { class: 'chips' });
  const toolsEl = h('div', { class: 'tools' });
  const insp = h('div', { class: 'row wrap small', style: 'margin-top:8px;min-height:0' });
  const hint = h('div', { class: 'tiny mut', style: 'margin-top:6px' });
  const drawChips = () => signerChips.replaceChildren(...W.signers.map((s, i) => h('button', { class: 'chip' + (ed.si === i ? ' on' : ''), style: ed.si === i ? `background:${COLORS[i % COLORS.length]};border-color:${COLORS[i % COLORS.length]}` : `border-color:${COLORS[i % COLORS.length]};color:${COLORS[i % COLORS.length]}`, onclick: () => { ed.si = i; drawChips(); } }, (s.name || s.role || `الطرف ${i + 1}`) + ` · ${W.fields.filter((f) => f.si === i).length}`)));
  const drawTools = () => toolsEl.replaceChildren(...TOOLS.map(([k, l]) => h('button', { class: 'tool' + (ed.tool === k ? ' on' : ''), onclick: () => { ed.tool = ed.tool === k ? null : k; drawTools(); hint.textContent = ed.tool ? `اضغط على مكان في المستند لوضع «${l}»` : ''; docEl.classList.toggle('placing', !!ed.tool); } }, l)),
    h('button', { class: 'tool', onclick: autoPlace }, icon('bolt'), 'تلقائي'));
  drawChips(); drawTools();
  const bar = h('div', { class: 'editor' }, signerChips, h('div', { style: 'height:8px' }), toolsEl, insp, hint);
  el.append(bar, docEl, h('div', { class: 'row', style: 'margin-top:14px' }, h('button', { class: 'btn pri grow', onclick: () => { const miss = W.signers.findIndex((_, i) => !W.fields.some((f) => f.si === i && f.type === 'signature')); if (miss >= 0 && !confirm(`لم تحدد مكان توقيع لـ ${W.signers[miss].name || W.signers[miss].role}. سنضيفه تلقائيا أسفل آخر صفحة. متابعة؟`)) return; W.step = 4; draw(); } }, 'التالي: المراجعة')));
  try {
    const pdf = await loadPdf(W.pdfUrl, { 'x-kon-key': localStorage.getItem('ks-admin') });
    ed.pages = await renderPages(pdf, docEl, { maxWidth: 820 });
  } catch (e) { docEl.replaceChildren(h('div', { class: 'card pad' }, 'تعذر عرض المستند')); return; }
  ed.pages.forEach((pg) => {
    pg.ov.addEventListener('click', (e) => {
      if (!ed.tool || e.target !== pg.ov) { if (e.target === pg.ov) select(null); return; }
      const r = pg.ov.getBoundingClientRect(); const t = TOOLS.find((x) => x[0] === ed.tool);
      const P = W.doc.pages[pg.index]; const w = t[2] / P.w, hh = t[3] / P.h;
      const x = Math.max(0, Math.min(1 - w, (e.clientX - r.left) / r.width - w / 2)), y = Math.max(0, Math.min(1 - hh, (e.clientY - r.top) / r.height - hh / 2));
      const f = { id: 'f' + Math.random().toString(36).slice(2, 8), type: ed.tool, si: ed.si, page: pg.index, x, y, w, h: hh, required: ed.tool !== 'checkbox', label: ed.tool === 'text' ? 'نص' : ed.tool === 'attach' ? 'صورة الهوية' : ed.tool === 'checkbox' ? 'إقرار' : '' };
      W.fields.push(f); ed.tool = null; drawTools(); hint.textContent = ''; docEl.classList.remove('placing'); paintAll(); select(f.id); drawChips();
    });
  });
  paintAll();
  function paintAll() { ed.pages.forEach((pg) => $$('.pf', pg.ov).forEach((x) => x.remove())); W.fields.forEach(paintField); }
  function paintField(f) {
    const pg = ed.pages[f.page]; if (!pg) return; const c = COLORS[f.si % COLORS.length];
    const del = h('button', { class: 'del', 'aria-label': 'حذف', onclick: (e) => { e.stopPropagation(); W.fields = W.fields.filter((x) => x.id !== f.id); select(null); paintAll(); drawChips(); } }, '×');
    const rs = h('span', { class: 'rs' });
    const el = h('div', { class: 'pf' + (ed.sel === f.id ? ' sel' : ''), 'data-id': f.id, style: `left:${f.x * 100}%;top:${f.y * 100}%;width:${f.w * 100}%;height:${f.h * 100}%;color:${c};border-color:${c};background:${c}1f` }, f.type === 'checkbox' ? '' : (f.label && ['text', 'attach'].includes(f.type) ? f.label : TL[f.type]), del, rs);
    pg.ov.append(el);
    let mode = null, sx, sy, s0;
    const down = (e, m) => { e.preventDefault(); e.stopPropagation(); mode = m; sx = e.clientX; sy = e.clientY; s0 = { ...f }; el.setPointerCapture(e.pointerId); select(f.id, true); };
    el.addEventListener('pointerdown', (e) => { if (e.target === del) return; down(e, e.target === rs ? 'rs' : 'mv'); });
    el.addEventListener('pointermove', (e) => {
      if (!mode) return; const dx = (e.clientX - sx) / pg.w, dy = (e.clientY - sy) / pg.h;
      if (mode === 'mv') { f.x = Math.max(0, Math.min(1 - f.w, s0.x + dx)); f.y = Math.max(0, Math.min(1 - f.h, s0.y + dy)); }
      else { const nw = Math.max(0.03, Math.min(s0.x + s0.w, s0.w - dx)); f.x = s0.x + s0.w - nw; f.w = nw; f.h = Math.max(0.015, Math.min(1 - f.y, s0.h + dy)); }
      el.style.left = f.x * 100 + '%'; el.style.top = f.y * 100 + '%'; el.style.width = f.w * 100 + '%'; el.style.height = f.h * 100 + '%';
    });
    const up = () => { mode = null; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  function select(id, keep) {
    ed.sel = id; $$('.pf').forEach((x) => x.classList.toggle('sel', x.dataset.id === id));
    const f = W.fields.find((x) => x.id === id);
    if (!f) return insp.replaceChildren();
    const lab = h('input', { class: 'in', style: 'min-height:36px;width:180px;font-size:14px', value: f.label || '', placeholder: 'عنوان الحقل' }); lab.oninput = () => { f.label = lab.value; const e = $(`.pf[data-id="${f.id}"]`); if (e && ['text', 'attach'].includes(f.type)) e.firstChild.textContent = f.label || TL[f.type]; };
    const req = h('label', { class: 'row', style: 'gap:6px' }, h('input', { type: 'checkbox', checked: f.required ? true : null, onchange: (e) => (f.required = e.target.checked) }), 'إلزامي');
    const who = h('select', { class: 'in', style: 'min-height:36px;width:auto;font-size:14px', onchange: (e) => { f.si = +e.target.value; paintAll(); select(f.id); drawChips(); } }, W.signers.map((s, i) => h('option', { value: i, selected: i === f.si ? true : null }, s.name || s.role || `الطرف ${i + 1}`)));
    insp.replaceChildren(h('b', {}, TL[f.type]), who, ['text', 'attach', 'checkbox'].includes(f.type) ? lab : null, !['signature', 'name', 'date'].includes(f.type) ? req : null);
  }
  function autoPlace() {
    const last = W.doc.pages.length - 1; const P = W.doc.pages[last];
    W.signers.forEach((s, i) => {
      if (W.fields.some((f) => f.si === i && f.type === 'signature')) return;
      const col = i % 2, row = Math.floor(i / 2);
      const bx = col ? 0.08 : 0.54, by = Math.min(0.8, 0.7 - row * 0.15);
      W.fields.push({ id: 'f' + Math.random().toString(36).slice(2, 8), type: 'name', si: i, page: last, x: bx, y: by, w: 0.38, h: 20 / P.h, required: true });
      W.fields.push({ id: 'f' + Math.random().toString(36).slice(2, 8), type: 'signature', si: i, page: last, x: bx, y: by + 24 / P.h, w: 0.3, h: 46 / P.h, required: true });
      W.fields.push({ id: 'f' + Math.random().toString(36).slice(2, 8), type: 'date', si: i, page: last, x: bx, y: by + 74 / P.h, w: 0.18, h: 18 / P.h, required: true });
    });
    paintAll(); drawChips(); ed.pages[last].wrap.scrollIntoView({ behavior: 'smooth', block: 'end' }); toast('أضفنا الاسم والتوقيع والتاريخ لكل طرف أسفل آخر صفحة. اسحبها لتعديل المكان');
  }
}

// ---- step 4: review & send ----
function step4(el) {
  const isT = W.mode === 'template';
  const inp = (k, ph, attrs = {}) => { const x = h(attrs.tag || 'input', { class: 'in' + (attrs.ltr ? ' ltr' : ''), placeholder: ph, ...attrs, tag: null }); x.value = W[k] ?? ''; x.oninput = () => (W[k] = x.value); return x; };
  const sendBtn = h('button', { class: 'btn acc block', style: 'margin-top:8px' }, isT ? 'حفظ القالب' : 'إرسال للتوقيع');
  el.append(h('div', { class: 'card pad-l col' },
    h('label', { class: 'field' }, h('span', {}, isT ? 'اسم القالب' : 'عنوان المستند كما يراه الأطراف'), inp('title', 'مثل: عقد تقديم خدمات')),
    h('label', { class: 'field' }, h('span', {}, 'رسالة قصيرة للأطراف (اختياري)'), inp('message', 'مثل: أرفقنا العقد بعد اجتماع اليوم ونسعد بتوقيعكم', { tag: 'textarea' })),
    !isT ? h('div', { class: 'g2' }, h('label', { class: 'field' }, h('span', {}, 'قيمة العقد بالريال (اختياري)'), inp('value', '0', { inputmode: 'decimal', ltr: 1 })), h('label', { class: 'field' }, h('span', {}, 'مرجع داخلي (اختياري)'), inp('ref', 'مثل رقم العقد', { ltr: 1 }))) : null,
    !isT ? h('label', { class: 'field' }, h('span', {}, 'مهلة التوقيع بالأيام'), inp('expiresDays', '14', { type: 'number', min: 1, max: 365 })) : null,
    !isT && !W.tpl ? h('label', { class: 'row small', style: 'gap:8px' }, h('input', { type: 'checkbox', onchange: (e) => (W.saveTpl = e.target.checked) }), 'احفظه أيضا كقالب لأستخدمه لاحقا') : null,
    h('div', { class: 'hr' }),
    h('div', { class: 'small' }, h('b', {}, 'الملخص'), h('div', { class: 'mut' }, `${W.doc.pages.length} صفحة · ${W.signers.length} ${isT ? 'أدوار' : 'أطراف'} · ${W.fields.length} حقل · ${W.order === 'sequential' ? 'بالترتيب' : 'معا'}`)),
    sendBtn));
  sendBtn.onclick = async () => {
    if (!String(W.title).trim()) return toast('اكتب العنوان');
    sendBtn.disabled = true;
    try {
      if (isT || W.saveTpl) {
        const roles = W.signers.map((s, i) => ({ key: s.key || 'r' + (i + 1), label: s.role || s.name || `الطرف ${i + 1}`, order: i + 1 }));
        await api('/api/templates', { method: 'POST', body: { name: W.title, docId: W.doc.id, roles, order: W.order, message: W.message, fields: W.fields.map((f) => ({ ...f, role: roles[f.si].key })) } });
        if (isT) { toast('تم حفظ القالب'); return go('tpl'); }
      }
      const body = { title: W.title, message: W.message, order: W.order, expiresDays: +W.expiresDays || 14, value: +String(W.value).replace(/[^\d.]/g, '') || 0, ref: W.ref,
        signers: W.signers.map((s) => ({ name: s.name, phone: s.phone, email: s.email, role: s.role, code: s.code, codeHint: s.codeHint, key: s.key })),
        fields: W.fields.map((f) => ({ type: f.type, signerIndex: f.si, page: f.page, x: f.x, y: f.y, w: f.w, h: f.h, required: f.required, label: f.label })) };
      if (W.tpl) body.tplId = W.tpl.id; else body.docId = W.doc.id;
      const env = await api('/api/envelopes', { method: 'POST', body });
      await refresh();
      done(env);
    } catch (e) { toast(e.message, 4000); sendBtn.disabled = false; }
  };
}
function done(env) {
  const v = $('#view');
  const first = env.order === 'sequential' ? env.signers.filter((s) => s.order === Math.min(...env.signers.map((x) => x.order))) : env.signers;
  v.replaceChildren(h('div', { class: 'card pad-l col', style: 'text-align:center;align-items:center' },
    h('div', { style: 'width:62px;height:62px;border-radius:20px;background:var(--okbg);color:var(--ok);display:grid;place-items:center', html: ICON.check.replace('<svg', '<svg width="30" height="30"') }),
    h('h1', { class: 'display', style: 'font-size:26px' }, 'المستند جاهز للتوقيع'),
    h('p', { class: 'mut small', style: 'margin:0;max-width:440px' }, env.order === 'sequential' ? 'أرسل الرابط للطرف الأول الآن. عندما يوقع سيظهر لك في «تحتاجك اليوم» أن دور الطرف التالي حان' : 'أرسل لكل طرف رابطه الخاص. كل رابط يخص صاحبه ولا يصلح لغيره')),
    h('div', { class: 'col', style: 'margin-top:14px' }, env.signers.map((s) => h('div', { class: 'linkrow' }, h('div', { class: 'grow' }, h('b', {}, s.name), h('div', { class: 'tiny mut' }, first.includes(s) ? (s.phone ? 'جاهز للإرسال' : 'بدون جوال. انسخ الرابط') : 'يرسل له بعد دوره')),
      first.includes(s) ? h('button', { class: 'btn sm wa', onclick: () => shareSheet(env, s, 'send') }, icon('wa'), 'إرسال') : null, h('button', { class: 'btn sm', onclick: () => copy(fullLink(s.link)) , 'aria-label': 'نسخ'}, icon('copy'))))),
    h('div', { class: 'row', style: 'margin-top:16px' }, h('button', { class: 'btn grow', onclick: () => go('doc/' + env.id) }, 'متابعة المستند'), h('button', { class: 'btn pri grow', onclick: () => go('send') }, 'مستند آخر')));
}

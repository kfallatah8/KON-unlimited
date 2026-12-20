import { $, $$, h, api, toast, sheet, confirmSheet, fmtDate, applyBrand, ICON, icon } from '/assets/ks.js';
import { loadPdf, renderPages } from '/assets/pdfview.js';
import { drawPad, typedPNG, imageToSignature, compressPhoto, TYPE_FONTS } from '/assets/pad.js';

const P = new URLSearchParams(location.search);
const T = P.get('t') || '';
const EMBED = P.get('embed') === '1';
const KEY = 'ks-code:' + T;
let code = sessionStorage.getItem(KEY) || '';
let lang = localStorage.getItem('ks-lang') || '';
let D = null; // view data
const st = { sig: null, sigMethod: 'draw', ini: null, values: {}, pages: [], els: {} };

const I18N = {
  ar: { req: 'طلب توقيع', from: 'من', expires: 'ينتهي الرابط', next: 'الحقل التالي', start: 'ابدأ', finish: 'إنهاء التوقيع', left: (n) => `بقي ${n} ${n === 1 ? 'حقل' : 'حقول'}`, ready: 'كل الحقول مكتملة', sign: 'وقّع هنا', initials: 'الأحرف', name: 'الاسم', date: 'التاريخ', text: 'اكتب', attach: 'أرفق صورة', check: 'أشّر', adopt: 'اعتماد التوقيع', draw: 'رسم', type: 'كتابة', upload: 'صورة', clear: 'مسح', undo: 'تراجع', drawHere: 'ارسم توقيعك هنا بإصبعك', typeName: 'اكتب اسمك', uploadHint: 'صوّر توقيعك على ورقة بيضاء وسنزيل الخلفية', choose: 'اختيار صورة', yourSig: 'توقيعك', yourIni: 'أحرفك الأولى', review: 'مراجعة واعتماد', consent: 'أوافق على التوقيع إلكترونيا على هذا المستند وأقر بأن توقيعي الإلكتروني ملزم لي كالتوقيع الخطي وفق نظام التعاملات الإلكترونية وأن بياناتي وسجل الإجراء تحفظ كدليل على التوقيع', confirm: 'توقيع واعتماد', signing: 'جار التوقيع', done: 'تم توقيعك بنجاح', doneAll: 'اكتمل المستند بتوقيع جميع الأطراف', dl: 'تنزيل النسخة الموقعة', dlOrig: 'تنزيل المستند الأصلي', waitOthers: 'سنصدر النسخة النهائية المختومة فور توقيع بقية الأطراف ويمكنك العودة لهذا الرابط لتنزيلها', nextParty: (n) => `الطرف التالي: ${n}`, code: 'رمز التحقق', codeT: 'أدخل رمز التحقق', codeS: 'طلب المرسل رمزا للتأكد من هويتك', verify: 'تحقق', decline: 'رفض التوقيع', declineT: 'لماذا ترفض التوقيع', declineS: 'سيصل السبب للمرسل ولن تتمكن من التوقيع على هذه النسخة', send: 'إرسال', declined: 'تم رفض التوقيع', invalid: 'الرابط غير صالح', invalidS: 'ربما استبدله المرسل برابط جديد أو انتهت صلاحيته', signedAlready: 'وقعت على هذا المستند', waiting: 'لم يحن دورك بعد', waitingS: (n) => `هذا المستند يوقع بالترتيب وننتظر توقيع ${n}`, expired: 'انتهت مهلة التوقيع', expiredS: 'اطلب من المرسل تمديد المهلة', voided: 'ألغى المرسل هذا المستند', locked: 'تم إيقاف الرابط مؤقتا', lockedS: 'بسبب محاولات رمز خاطئة. اطلب رابطا جديدا من المرسل', declinedAll: 'رفض أحد الأطراف التوقيع', secure: 'محمي بختم رقمي وسجل تدقيق', parties: 'الأطراف', you: 'أنت', menu: 'خيارات', about: 'عن هذا التوقيع', aboutS: 'يسجل النظام وقت كل خطوة وعنوان الشبكة والجهاز ويصدر شهادة إتمام مختومة رقميا تحفظ بصمة المستند ويمكن لأي شخص التحقق منها', save: 'حفظ', cancel: 'رجوع', optional: 'اختياري', attached: 'تم الإرفاق', loading: 'جار التحميل', sealing: 'جار ختم النسخة النهائية', message: 'رسالة المرسل' },
  en: { req: 'Signature request', from: 'From', expires: 'Link expires', next: 'Next field', start: 'Start', finish: 'Finish', left: (n) => `${n} field${n === 1 ? '' : 's'} left`, ready: 'All fields complete', sign: 'Sign here', initials: 'Initials', name: 'Name', date: 'Date', text: 'Type', attach: 'Attach photo', check: 'Tick', adopt: 'Adopt signature', draw: 'Draw', type: 'Type', upload: 'Photo', clear: 'Clear', undo: 'Undo', drawHere: 'Draw your signature with your finger', typeName: 'Type your name', uploadHint: 'Photograph your signature on white paper and we remove the background', choose: 'Choose photo', yourSig: 'Your signature', yourIni: 'Your initials', review: 'Review & confirm', consent: 'I agree to sign this document electronically and accept that my electronic signature is binding on me like a handwritten signature under the Saudi Electronic Transactions Law, and that my data and the action log are kept as evidence', confirm: 'Sign and confirm', signing: 'Signing', done: 'You have signed', doneAll: 'All parties have signed', dl: 'Download signed copy', dlOrig: 'Download original', waitOthers: 'We will issue the final sealed copy once the other parties sign. Come back to this link to download it', nextParty: (n) => `Next party: ${n}`, code: 'Verification code', codeT: 'Enter verification code', codeS: 'The sender asked for a code to confirm your identity', verify: 'Verify', decline: 'Decline to sign', declineT: 'Why are you declining', declineS: 'The sender will see your reason and this copy can no longer be signed', send: 'Send', declined: 'You declined to sign', invalid: 'Invalid link', invalidS: 'The sender may have replaced it with a new link', signedAlready: 'You have signed this document', waiting: 'Not your turn yet', waitingS: (n) => `This document is signed in order and is waiting for ${n}`, expired: 'Signing period has ended', expiredS: 'Ask the sender to extend it', voided: 'The sender cancelled this document', locked: 'Link temporarily locked', lockedS: 'Too many wrong codes. Ask the sender for a new link', declinedAll: 'A party declined to sign', secure: 'Protected by a digital seal and audit trail', parties: 'Parties', you: 'You', menu: 'Options', about: 'About this signature', aboutS: 'The system records the time of every step, network address and device, then issues a digitally sealed certificate with the document fingerprint that anyone can verify', save: 'Save', cancel: 'Back', optional: 'optional', attached: 'Attached', loading: 'Loading', sealing: 'Sealing the final copy', message: 'Message from sender' },
};
const t = (k, ...a) => { const v = (I18N[lang] || I18N.ar)[k]; return typeof v === 'function' ? v(...a) : v; };
function setLang(l) { lang = l; localStorage.setItem('ks-lang', l); document.documentElement.lang = l; document.documentElement.dir = l === 'en' ? 'ltr' : 'rtl'; $('#lang').textContent = l === 'en' ? 'العربية' : 'English'; }
$('#lang').onclick = () => { setLang(lang === 'en' ? 'ar' : 'en'); render(); };
$('#menu').innerHTML = ICON.more;

const hdr = () => (code ? { 'x-kon-code': code } : {});
const post = (ev) => { if (EMBED && window.parent !== window) window.parent.postMessage({ source: 'kon-sign', event: ev, envelope: D?.id }, '*'); };

async function load() {
  try { D = await api(`/api/sign/${encodeURIComponent(T)}`, { headers: hdr() }); }
  catch (e) { D = null; return stateView('bad', t('invalid'), e.status === 404 ? t('invalidS') : e.message); }
  if (!lang) setLang(D.signer.lang || 'ar'); else setLang(lang);
  applyBrand(D.ws);
  const b = $('#brand'); b.innerHTML = '';
  b.append(h('div', { class: 'lg', style: D.ws.color ? `background:${D.ws.color}` : '' }, D.ws.logo ? h('img', { src: D.ws.logo, alt: '' }) : (D.ws.name || 'K').trim()[0]), h('div', {}, h('div', { style: 'font-weight:600;font-size:14.5px;line-height:1.2' }, D.ws.name), h('div', { class: 'tiny mut' }, t('req'))));
  render();
}

function render() {
  if (!D) return;
  const el = D.eligibility;
  if (D.needCode) return codeView();
  if (!el.can) {
    $('#bar').classList.add('hide');
    if (el.why === 'signed') return doneView({ completed: D.completed || D.sealing, sealing: D.sealing });
    if (el.why === 'waiting') return stateView('info', t('waiting'), t('waitingS', el.waitingFor.join(lang === 'en' ? ', ' : ' و')));
    if (el.why === 'expired') return stateView('warn', t('expired'), t('expiredS'));
    if (el.why === 'voided') return stateView('bad', t('voided'), '');
    if (el.why === 'locked') return stateView('bad', t('locked'), t('lockedS'));
    if (el.why === 'declined') return stateView('bad', D.parties.find((p) => p.me)?.status === 'declined' ? t('declined') : t('declinedAll'), '');
  }
  mainView();
}

function stateView(kind, title, sub, extra) {
  const colors = { ok: ['var(--okbg)', 'var(--ok)', ICON.check], bad: ['var(--badbg)', 'var(--bad)', ICON.x], warn: ['var(--warnbg)', 'var(--warn)', ICON.clock], info: ['var(--infobg)', 'var(--info)', ICON.clock] }[kind];
  const ic = h('div', { class: 'ic', style: `background:${colors[0]};color:${colors[1]}` }); ic.innerHTML = colors[2];
  $('#app').replaceChildren(h('div', { class: 'card state' }, ic, h('h2', { class: 'display', style: 'font-size:24px' }, title), sub ? h('p', { class: 'mut', style: 'max-width:420px;margin:8px auto 0' }, sub) : null, extra || null, trustLine()));
}
const trustLine = () => { const d = h('div', { class: 'trust' }); d.innerHTML = ICON.shield; d.append(t('secure')); return d; };

function codeView() {
  $('#bar').classList.add('hide');
  const inp = h('input', { class: 'in num', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '10', 'aria-label': t('code') });
  const btn = h('button', { class: 'btn pri block', style: 'max-width:260px;margin:14px auto 0' }, t('verify'));
  const go = async () => { btn.disabled = true; try { await api(`/api/sign/${T}/verify`, { method: 'POST', body: { code: inp.value } }); code = inp.value.replace(/\D/g, ''); sessionStorage.setItem(KEY, code); await load(); } catch (e) { toast(e.message, 4000); btn.disabled = false; inp.select(); } };
  btn.onclick = go; inp.onkeydown = (e) => e.key === 'Enter' && go();
  const ic = h('div', { class: 'ic', style: 'background:var(--line2);color:var(--brass2)' }); ic.innerHTML = ICON.shield;
  $('#app').replaceChildren(h('div', { class: 'card state' }, ic, h('h2', { class: 'display', style: 'font-size:24px' }, t('codeT')), h('p', { class: 'mut' }, t('codeS')), D.signer.codeHint ? h('p', { class: 'small', style: 'color:var(--brass2);margin-top:-4px' }, D.signer.codeHint) : null, h('div', { class: 'codebox', style: 'margin-top:14px' }, inp), btn, h('p', { class: 'tiny mut', style: 'margin-top:18px' }, D.title), trustLine()));
  setTimeout(() => inp.focus(), 200);
}

async function mainView() {
  const me = D.parties.find((p) => p.me);
  const hero = h('div', { class: 'card hero' },
    h('div', { class: 'tiny mut' }, `${t('from')} ${D.ws.name}`),
    h('h1', { class: 'display', style: 'margin-top:4px' }, D.title),
    D.message ? h('p', { class: 'small', style: 'margin:10px 0 0;background:var(--soft);border:1px solid var(--line2);border-radius:12px;padding:10px 12px;white-space:pre-wrap' }, D.message) : null,
    h('div', { class: 'parties' }, D.parties.sort((a, b) => a.order - b.order).map((p, i) => h('div', { class: 'party' + (p.me ? ' me' : '') }, h('span', { class: 'av' + (p.status === 'signed' ? ' ok' : '') }, p.status === 'signed' ? '✓' : D.order === 'sequential' ? String(p.order) : String(i + 1)), h('span', {}, h('bdi', {}, p.name), p.me ? ` · ${t('you')}` : ''), p.role ? h('span', { class: 'mut tiny' }, p.role) : null))),
    h('div', { class: 'tiny mut', style: 'margin-top:10px' }, `${t('expires')} ${fmtDate(D.expiresAt)}`));
  const docEl = h('div', { id: 'doc' });
  $('#app').replaceChildren(hero, docEl, trustLine());
  docEl.append(h('div', { class: 'col', style: 'align-items:center;padding:40px' }, h('span', { class: 'spin' }), h('span', { class: 'small mut' }, t('loading'))));
  try {
    const pdf = await loadPdf(`/api/sign/${encodeURIComponent(T)}/pdf`, hdr());
    st.pages = await renderPages(pdf, docEl, { maxWidth: 860 });
  } catch (e) { docEl.replaceChildren(h('div', { class: 'card pad mut' }, 'تعذر عرض المستند. ' + (e.message || ''))); return; }
  drawFields();
  $('#bar').classList.remove('hide');
  $('#nextBtn').onclick = gotoNext; $('#finishBtn').onclick = reviewSheet;
  update();
}

const isAuto = (f) => f.type === 'name' || f.type === 'date';
function isDone(f) {
  if (f.type === 'signature') return !!st.sig; if (f.type === 'initials') return !!st.ini; if (isAuto(f)) return true;
  const v = st.values[f.id]; if (f.type === 'checkbox') return v === true; return !!(v && String(v).trim());
}
const needs = (f) => f.required || f.type === 'signature' || f.type === 'initials';
function drawFields() {
  st.els = {};
  for (const o of D.others || []) { const pg = st.pages[o.page]; if (!pg) continue; pg.ov.append(h('div', { class: 'fld other', style: box(o) }, o.done ? '✓' : '')); }
  for (const f of D.fields) {
    const pg = st.pages[f.page]; if (!pg) continue;
    const el = h('div', { class: 'fld' + (needs(f) && !isAuto(f) ? ' req' : ''), style: box(f), role: 'button', tabindex: '0', 'aria-label': f.label || t(f.type === 'signature' ? 'sign' : f.type) });
    el.onclick = () => act(f); el.onkeydown = (e) => (e.key === 'Enter' || e.key === ' ') && act(f);
    pg.ov.append(el); st.els[f.id] = el; paint(f);
  }
}
const box = (f) => `left:${f.x * 100}%;top:${f.y * 100}%;width:${f.w * 100}%;height:${f.h * 100}%`;
function paint(f) {
  const el = st.els[f.id]; if (!el) return; el.classList.toggle('done', isDone(f)); el.replaceChildren();
  const bh = st.pages[f.page].h * f.h; el.style.fontSize = Math.max(8, Math.min(13, bh * 0.5)) + 'px';
  if (f.type === 'signature') el.append(st.sig ? h('img', { src: st.sig, alt: '' }) : t('sign'));
  else if (f.type === 'initials') el.append(st.ini ? h('img', { src: st.ini, alt: '' }) : t('initials'));
  else if (f.type === 'name') el.append(h('span', { style: `font-size:${Math.max(9, Math.min(15, st.pages[f.page].h * f.h * 0.55))}px;font-weight:500` }, D.signer.name));
  else if (f.type === 'date') el.append(h('span', { class: 'num' }, new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' })));
  else if (f.type === 'checkbox') { if (st.values[f.id] === true) { const s = h('span', { class: 'chk' }); s.innerHTML = ICON.check; el.append(s); } }
  else if (f.type === 'text') el.append(st.values[f.id] ? h('span', { style: 'font-weight:500;color:var(--ink)' }, st.values[f.id]) : (f.label || t('text')));
  else if (f.type === 'attach') el.append(st.values[f.id] ? '✓ ' + t('attached') : (f.label || t('attach')));
}
function remaining() { return D.fields.filter((f) => needs(f) && !isDone(f)); }
function update() {
  const all = D.fields.filter(needs).length || 1, left = remaining().length;
  $('#progi').style.width = ((all - left) / all) * 100 + '%';
  $('#barTxt').textContent = left ? t('left', left) : t('ready');
  $('#nextBtn').textContent = (all === left ? t('start') : t('next'));
  $('#nextBtn').classList.toggle('hide', !left);
  $('#finishBtn').textContent = t('finish'); $('#finishBtn').disabled = !!left;
  $('#finishBtn').classList.toggle('pri', !left);
}
function gotoNext() {
  const f = remaining()[0]; if (!f) return;
  const el = st.els[f.id]; $$('.fld.cur').forEach((x) => x.classList.remove('cur'));
  el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('cur');
  setTimeout(() => act(f), 450);
}
function after(f) { D.fields.filter((x) => x.type === f.type || f.type === 'signature' || f.type === 'initials').forEach(paint); update(); }

function act(f) {
  if (f.type === 'signature' || f.type === 'initials') return sigSheet(f.type, () => after(f));
  if (f.type === 'checkbox') { st.values[f.id] = st.values[f.id] !== true; paint(f); update(); return; }
  if (f.type === 'text') {
    const inp = h('input', { class: 'in', value: st.values[f.id] || '', maxlength: '300' });
    const s = sheet(h('div', { class: 'col' }, h('h3', {}, f.label || t('text')), !f.required ? h('span', { class: 'tiny mut' }, t('optional')) : null, inp, h('button', { class: 'btn pri block', onclick: () => { st.values[f.id] = inp.value.trim(); s.close(); paint(f); update(); } }, t('save'))));
    setTimeout(() => inp.focus(), 300); inp.onkeydown = (e) => { if (e.key === 'Enter') { st.values[f.id] = inp.value.trim(); s.close(); paint(f); update(); } };
    return;
  }
  if (f.type === 'attach') {
    const fi = h('input', { type: 'file', accept: 'image/*', class: 'hide' }); document.body.append(fi);
    fi.onchange = async () => { const file = fi.files[0]; fi.remove(); if (!file) return; try { st.values[f.id] = await compressPhoto(file); paint(f); update(); toast(t('attached')); } catch (e) { toast(e.message); } };
    fi.click();
  }
}

function sigSheet(kind, done) {
  const isIni = kind === 'initials';
  let mode = 'draw', typedFont = 0, uploaded = null;
  const canvas = h('canvas');
  const padBox = h('div', { class: 'padbox' }, canvas, h('div', { class: 'base' }), h('div', { class: 'x' }, '×'), h('div', { class: 'ph' }, t('drawHere')));
  const pad = drawPad(canvas);
  canvas.addEventListener('change', () => { padBox.querySelector('.ph').style.display = pad.isEmpty() ? '' : 'none'; });
  const defText = isIni ? D.signer.name.split(/\s+/).filter(Boolean).map((w) => w[0]).join(lang === 'en' ? '.' : ' ').slice(0, 6) : D.signer.name;
  const tin = h('input', { class: 'in', value: defText, 'aria-label': t('typeName') });
  const typedGrid = h('div', { class: 'typed' });
  const paintTyped = () => { typedGrid.replaceChildren(...TYPE_FONTS.map((fo, i) => h('button', { class: i === typedFont ? 'on' : '', style: `font:${fo.css.replace(/\d+px/, '34px')}`, onclick: () => { typedFont = i; paintTyped(); } }, tin.value || '—'))); };
  tin.oninput = paintTyped; paintTyped();
  const upImg = h('img', { style: 'max-height:120px;max-width:100%;display:none;margin:10px auto' });
  const upIn = h('input', { type: 'file', accept: 'image/*', class: 'hide' });
  upIn.onchange = async () => { const f = upIn.files[0]; if (!f) return; try { uploaded = await imageToSignature(f); upImg.src = uploaded; upImg.style.display = 'block'; } catch (e) { toast(e.message); } };
  const panes = {
    draw: h('div', { class: 'col' }, padBox, h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => pad.undo() }, t('undo')), h('button', { class: 'btn sm', onclick: () => pad.clear() }, t('clear')))),
    type: h('div', { class: 'col' }, tin, typedGrid),
    upload: h('div', { class: 'col', style: 'text-align:center' }, h('p', { class: 'small mut', style: 'margin:0' }, t('uploadHint')), upIn, h('button', { class: 'btn', onclick: () => upIn.click() }, icon('upload'), t('choose')), upImg),
  };
  const seg = h('div', { class: 'seg' }, ['draw', 'type', 'upload'].map((m) => h('button', { class: m === mode ? 'on' : '', 'data-m': m, onclick: (e) => { mode = m; $$('button', seg).forEach((b) => b.classList.toggle('on', b.dataset.m === m)); Object.entries(panes).forEach(([k, p]) => p.classList.toggle('hide', k !== m)); } }, t(m))));
  Object.entries(panes).forEach(([k, p]) => p.classList.toggle('hide', k !== mode));
  const adopt = h('button', { class: 'btn acc block', style: 'margin-top:6px' }, t('adopt'));
  const s = sheet(h('div', { class: 'col' }, h('div', { class: 'row between' }, h('h3', {}, isIni ? t('yourIni') : t('yourSig')), seg), panes.draw, panes.type, panes.upload, adopt), {});
  adopt.onclick = async () => {
    let png = null;
    if (mode === 'draw') { if (pad.isEmpty()) return toast(t('drawHere')); png = pad.toPNG(); }
    else if (mode === 'type') { if (!tin.value.trim()) return toast(t('typeName')); png = await typedPNG(tin.value.trim(), TYPE_FONTS[typedFont].css); }
    else { if (!uploaded) return toast(t('choose')); png = uploaded; }
    if (!png) return;
    if (isIni) st.ini = png; else { st.sig = png; st.sigMethod = mode; }
    s.close(); done();
  };
}

function reviewSheet() {
  if (remaining().length) return gotoNext();
  const cb = h('input', { type: 'checkbox' });
  const btn = h('button', { class: 'btn acc block', disabled: true }, t('confirm'));
  cb.onchange = () => (btn.disabled = !cb.checked);
  const s = sheet(h('div', { class: 'col' },
    h('h3', {}, t('review')),
    h('div', { class: 'row', style: 'background:var(--soft);border:1px solid var(--line2);border-radius:14px;padding:12px' }, h('img', { src: st.sig, style: 'height:56px;max-width:55%;object-fit:contain' }), h('div', { class: 'grow' }, h('div', { style: 'font-weight:600' }, D.signer.name), h('div', { class: 'tiny mut' }, D.title))),
    h('label', { class: 'consent' }, cb, h('span', { class: 'small' }, t('consent'))),
    btn));
  btn.onclick = async () => {
    btn.disabled = true; btn.replaceChildren(h('span', { class: 'spin', style: 'width:18px;height:18px;border-color:rgba(255,255,255,.4);border-top-color:#fff' }), t('signing'));
    try {
      const r = await api(`/api/sign/${T}/submit`, { method: 'POST', body: { code, consent: true, signature: st.sig, initials: st.ini, method: st.sigMethod, values: st.values, tz: Intl.DateTimeFormat().resolvedOptions().timeZone } });
      s.close(); $('#bar').classList.add('hide'); post(r.completed ? 'completed' : 'signed');
      doneView(r);
      if (r.redirectUrl) setTimeout(() => (location.href = r.redirectUrl), 3500);
    } catch (e) { toast(e.message, 4200); btn.disabled = false; btn.textContent = t('confirm'); }
  };
}

function doneView(r) {
  const dl = (kind) => async () => {
    try { const res = await api(`/api/sign/${T}/pdf?kind=${kind}&dl=1`, { headers: hdr(), raw: true }); const b = await res.blob(); const u = URL.createObjectURL(b); const a = h('a', { href: u, download: `${D.title}${kind === 'final' ? ' - signed' : ''}.pdf` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
    catch (e) { toast(e.message); }
  };
  const extra = h('div', { class: 'col', style: 'max-width:340px;margin:18px auto 0' },
    r.completed ? (r.sealing ? h('button', { class: 'btn acc block', disabled: true, id: 'sealBtn' }, h('span', { class: 'spin', style: 'width:16px;height:16px;border-width:2px;border-color:rgba(255,255,255,.35);border-top-color:#fff' }), t('sealing')) : h('button', { class: 'btn acc block', onclick: dl('final') }, icon('down'), t('dl'))) : h('p', { class: 'small mut', style: 'margin:0' }, t('waitOthers')),
    r.next ? h('p', { class: 'small', style: 'margin:0;color:var(--brass2)' }, t('nextParty', r.next.name)) : null,
    r.completed ? h('a', { class: 'small', href: `/v/?id=${D.id}`, target: '_blank', rel: 'noopener' }, lang === 'en' ? 'Verify this document' : 'التحقق من أصالة المستند') : null);
  stateView('ok', r.completed ? t('doneAll') : t('done'), D.title, extra);
  if (r.sealing) {
    // The sealed PDF is built right after signing; poll until it is ready (usually a few seconds).
    let n = 0;
    const poll = async () => {
      n++;
      try { const v = await api(`/api/sign/${T}`, { headers: hdr() }); if (v.completed) return doneView({ ...r, completed: true, sealing: false }); } catch {}
      if (n < 60) setTimeout(poll, Math.min(1500 + n * 250, 5000));
    };
    setTimeout(poll, 2500);
  }
}

$('#menu').onclick = () => {
  if (!D || D.needCode) return;
  const s = sheet(h('div', { class: 'col' }, h('h3', {}, t('menu')),
    h('button', { class: 'btn block', onclick: async () => { s.close(); try { const res = await api(`/api/sign/${T}/pdf?dl=1`, { headers: hdr(), raw: true }); const u = URL.createObjectURL(await res.blob()); window.open(u, '_blank'); } catch (e) { toast(e.message); } } }, icon('down'), t('dlOrig')),
    D.eligibility.can ? h('button', { class: 'btn danger block', onclick: () => { s.close(); declineSheet(); } }, t('decline')) : null,
    h('div', { class: 'card pad small mut', style: 'box-shadow:none;background:var(--soft)' }, h('b', { style: 'color:var(--ink)' }, t('about')), h('div', {}, t('aboutS')))));
};
function declineSheet() {
  const ta = h('textarea', { class: 'in', maxlength: '400' });
  const s = sheet(h('div', { class: 'col' }, h('h3', {}, t('declineT')), h('p', { class: 'small mut', style: 'margin:0' }, t('declineS')), ta,
    h('button', { class: 'btn danger block', onclick: async () => { try { await api(`/api/sign/${T}/decline`, { method: 'POST', body: { code, reason: ta.value } }); s.close(); post('declined'); stateView('bad', t('declined'), ''); $('#bar').classList.add('hide'); } catch (e) { toast(e.message); } } }, t('send'))));
}

if (!T) stateView('bad', 'الرابط غير صالح', ''); else load();

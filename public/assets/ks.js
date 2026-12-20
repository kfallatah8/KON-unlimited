// Shared helpers for KON Sign pages.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v; else if (k === 'html') el.innerHTML = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v); else el.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(String(k)));
  return el;
}
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export async function api(path, { method = 'GET', body, headers = {}, raw } = {}) {
  const opt = { method, headers: { ...headers } };
  if (body !== undefined) { if (body instanceof Blob || body instanceof ArrayBuffer) opt.body = body; else { opt.body = JSON.stringify(body); opt.headers['content-type'] = 'application/json'; } }
  let r;
  try { r = await fetch(path, opt); } catch { throw new Error('تعذر الاتصال. تأكد من الإنترنت ثم حاول مرة أخرى'); }
  if (raw) { if (!r.ok) { let m = 'تعذر التحميل'; try { m = (await r.json()).error || m; } catch {} throw Object.assign(new Error(m), { status: r.status }); } return r; }
  let j = {}; try { j = await r.json(); } catch {}
  if (!r.ok) throw Object.assign(new Error(j.error || 'حدث خطأ'), { status: r.status });
  return j;
}
let tt;
export function toast(msg, ms = 2600) { let t = $('.toast'); if (!t) { t = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), ms); }
export function sheet(content, { onClose } = {}) {
  const bg = h('div', { class: 'sheet-bg' }); const sh = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true' }, h('div', { class: 'grab' }), content);
  document.body.append(bg, sh); document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => { bg.classList.add('on'); sh.classList.add('on'); });
  const close = () => { bg.classList.remove('on'); sh.classList.remove('on'); document.body.style.overflow = ''; setTimeout(() => { bg.remove(); sh.remove(); }, 280); onClose && onClose(); document.removeEventListener('keydown', key); };
  const key = (e) => { if (e.key === 'Escape') close(); };
  bg.addEventListener('click', close); document.addEventListener('keydown', key);
  return { close, el: sh };
}
export function confirmSheet(title, text, okLabel = 'تأكيد', danger = false) {
  return new Promise((res) => {
    let done = false;
    const s = sheet(h('div', { class: 'col' }, h('h3', {}, title), text ? h('p', { class: 'mut', style: 'margin:0' }, text) : null, h('div', { class: 'row', style: 'margin-top:8px' }, h('button', { class: 'btn grow ' + (danger ? 'danger' : 'pri'), onclick: () => { done = true; s.close(); res(true); } }, okLabel), h('button', { class: 'btn grow', onclick: () => s.close() }, 'رجوع'))), { onClose: () => { if (!done) res(false); } });
  });
}
const TZ = 'Asia/Riyadh';
export function fmtDate(iso, withTime = true) { if (!iso) return '—'; const d = new Date(iso); return d.toLocaleString('ar-SA-u-ca-gregory-nu-latn', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric', ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}) }); }
export function ago(iso) {
  if (!iso) return '—'; const s = (Date.now() - Date.parse(iso)) / 1000;
  if (s < 0) { const f = -s; if (f < 3600) return `بعد ${Math.ceil(f / 60)} دقيقة`; if (f < 86400) return `بعد ${Math.round(f / 3600)} ساعة`; return `بعد ${Math.round(f / 86400)} يوم`; }
  if (s < 60) return 'الآن'; if (s < 3600) return `قبل ${Math.floor(s / 60)} دقيقة`; if (s < 86400) return `قبل ${Math.floor(s / 3600)} ساعة`; return `قبل ${Math.floor(s / 86400)} يوم`;
}
export function dur(ms) { if (!ms || ms < 0) return '—'; const m = ms / 60000; if (m < 60) return `${Math.max(1, Math.round(m))} دقيقة`; const hh = m / 60; if (hh < 48) return `${hh.toFixed(hh < 10 ? 1 : 0)} ساعة`; return `${Math.round(hh / 24)} يوم`; }
export const money = (n) => Number(n || 0).toLocaleString('en-US') + ' ر.س';
export function waLink(phone, text) { const p = String(phone || '').replace(/\D/g, ''); return `https://wa.me/${p}?text=${encodeURIComponent(text)}`; }
export async function copy(text) { try { await navigator.clipboard.writeText(text); toast('تم النسخ'); } catch { const t = h('textarea', {}, text); document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); toast('تم النسخ'); } }
export async function sha256Hex(buf) { const d = await crypto.subtle.digest('SHA-256', buf); return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join(''); }
export const STATUS = { sent: ['بانتظار التوقيع', 'warn'], completed: ['مكتمل', 'ok'], declined: ['مرفوض', 'bad'], voided: ['ملغى', ''], expired: ['منتهي', 'bad'] };
export const SSTATUS = { pending: ['لم يفتح', ''], viewed: ['فتح ولم يوقع', 'info'], signed: ['وقع', 'ok'], declined: ['رفض', 'bad'] };
export function pill(map, k) { const [t, c] = map[k] || [k, '']; return h('span', { class: 'pill ' + c }, h('span', { class: 'dot' }), t); }
export const ICON = {
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20c3-1 5-3 7-6l6-6a2.1 2.1 0 0 0-3-3l-6 6c-3 2-5 4-6 7z"/><path d="M13 7l4 4"/><path d="M14 20h6"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  tpl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.3-.6-.5-1-1.1-1.3-1.7-.1-.2 0-.4.1-.5l.4-.5.3-.4v-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.3-.3-.5-.4z"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  plug: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 2v6M15 2v6M7 8h10v4a5 5 0 0 1-10 0zM12 17v5"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg>',
  qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/></svg>',
};
export const icon = (k) => { const s = h('span', { style: 'display:inline-grid;place-items:center' }); s.innerHTML = ICON[k] || ''; return s; };
export function applyBrand(ws) { if (ws && ws.color) document.documentElement.style.setProperty('--acc', ws.color); }

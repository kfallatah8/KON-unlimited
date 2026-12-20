// PDF inspection + final sealed document with certificate (server side, Arabic aware).
import { PDFDocument, rgb, degrees, StandardFonts } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import reshaper from 'arabic-reshaper';
import bidiFactory from 'bidi-js';
import QRCode from 'qrcode';
import fs from 'node:fs';
import path from 'node:path';
import { riyadh, maskPhone, device } from './util.js';

const bidi = bidiFactory();
const FONT_DIR = path.join(process.cwd(), 'fonts');
let FONTS = null;
function fonts() {
  if (!FONTS) FONTS = {
    reg: fs.readFileSync(path.join(FONT_DIR, 'IBMPlexSansArabic-Regular.ttf')),
    bold: fs.readFileSync(path.join(FONT_DIR, 'IBMPlexSansArabic-SemiBold.ttf')),
  };
  return FONTS;
}

const MIRROR = { '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<', '«': '»', '»': '«' };
const AR = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
export function visual(s, dir = 'auto') {
  s = String(s ?? '').replace(/[\u200e\u200f\u202a-\u202e]/g, '');
  const rtl = dir === 'rtl' || (dir === 'auto' && AR.test(s));
  const shaped = reshaper.convertArabic(s);
  const lv = bidi.getEmbeddingLevels(shaped, rtl ? 'rtl' : 'ltr');
  const ch = [...shaped];
  if (ch.length !== shaped.length) return { text: shaped, rtl }; // non-BMP: skip reordering
  for (let i = 0; i < ch.length; i++) if (lv.levels[i] & 1 && MIRROR[ch[i]]) ch[i] = MIRROR[ch[i]];
  for (const [a, b] of bidi.getReorderSegments(shaped, lv)) { const r = ch.slice(a, b + 1).reverse(); ch.splice(a, b - a + 1, ...r); }
  return { text: ch.join(''), rtl };
}

export async function inspect(buf) {
  let doc;
  try { doc = await PDFDocument.load(buf, { updateMetadata: false }); }
  catch (e) {
    if (/encrypt/i.test(String(e.message))) throw Object.assign(new Error('الملف محمي بكلمة مرور. احفظه بدون حماية ثم أعد رفعه'), { status: 400 });
    throw Object.assign(new Error('تعذر قراءة ملف PDF'), { status: 400 });
  }
  const pages = doc.getPages().map((p) => { const c = p.getCropBox(); const r = ((p.getRotation().angle % 360) + 360) % 360; const sw = r % 180 ? c.height : c.width; const sh = r % 180 ? c.width : c.height; return { w: Math.round(sw * 100) / 100, h: Math.round(sh * 100) / 100, r }; });
  if (!pages.length) throw Object.assign(new Error('الملف لا يحتوي صفحات'), { status: 400 });
  return { pages };
}

// Map a display-space rectangle (fractions, top-left origin as shown on screen) to drawing params in PDF user space.
function placement(page, f) {
  const c = page.getCropBox();
  const rot = ((page.getRotation().angle % 360) + 360) % 360;
  const W = c.width, H = c.height;
  const dispW = rot % 180 ? H : W, dispH = rot % 180 ? W : H;
  const dx = f.x * dispW, dy = f.y * dispH, dw = f.w * dispW, dh = f.h * dispH;
  let x, y;
  if (rot === 90) { x = c.x + dy + dh; y = c.y + dx; }
  else if (rot === 180) { x = c.x + W - dx; y = c.y + dy + dh; }
  else if (rot === 270) { x = c.x + W - dy - dh; y = c.y + H - dx; }
  else { x = c.x + dx; y = c.y + H - dy - dh; }
  const t = (rot * Math.PI) / 180;
  return { x, y, w: dw, h: dh, rot, ux: [Math.cos(t), Math.sin(t)], uy: [-Math.sin(t), Math.cos(t)] };
}
const at = (pl, ax, ay) => ({ x: pl.x + pl.ux[0] * ax + pl.uy[0] * ay, y: pl.y + pl.ux[1] * ax + pl.uy[1] * ay });

function drawTextInBox(page, pl, text, font, { color = rgb(0.06, 0.1, 0.11), maxSize = 13, align } = {}) {
  const v = visual(text);
  if (!v.text.trim()) return;
  const chars = [...v.text];
  let size = Math.min(maxSize, pl.h * 0.62);
  let widths = chars.map((c) => font.widthOfTextAtSize(c, size));
  let total = widths.reduce((a, b) => a + b, 0);
  if (total > pl.w * 0.96) { const k = (pl.w * 0.96) / total; size *= k; widths = widths.map((w) => w * k); total *= k; }
  const a = align || (v.rtl ? 'right' : 'left');
  let cx = a === 'right' ? pl.w - total - pl.w * 0.02 : a === 'center' ? (pl.w - total) / 2 : pl.w * 0.02;
  const base = (pl.h - size) / 2 + size * 0.22;
  chars.forEach((ch, i) => { if (ch !== ' ') { const p = at(pl, cx, base); page.drawText(ch, { x: p.x, y: p.y, size, font, color, rotate: degrees(pl.rot) }); } cx += widths[i]; });
}

function dataUrlBytes(d) { const m = /^data:image\/(png|jpeg|jpg);base64,(.+)$/i.exec(String(d || '')); return m ? { kind: m[1].toLowerCase() === 'png' ? 'png' : 'jpg', bytes: Buffer.from(m[2], 'base64') } : null; }
async function embedImg(doc, d) { const b = dataUrlBytes(d); if (!b) return null; return b.kind === 'png' ? doc.embedPng(b.bytes) : doc.embedJpg(b.bytes); }

function drawImageInBox(page, pl, img, pad = 0.04) {
  const iw = img.width, ih = img.height;
  const k = Math.min((pl.w * (1 - pad * 2)) / iw, (pl.h * (1 - pad * 2)) / ih);
  const w = iw * k, h = ih * k;
  const p = at(pl, (pl.w - w) / 2, (pl.h - h) / 2);
  page.drawImage(img, { x: p.x, y: p.y, width: w, height: h, rotate: degrees(pl.rot) });
}

const EV_AR = { created: 'إنشاء المستند', sent: 'إرسال للتوقيع', viewed: 'فتح الرابط', verified: 'تحقق برمز الهوية', code_failed: 'رمز تحقق غير صحيح', locked: 'إيقاف بعد محاولات خاطئة', consent: 'موافقة على التعامل الإلكتروني', signed: 'توقيع', declined: 'رفض التوقيع', completed: 'اكتمال التوقيعات', voided: 'إلغاء', extended: 'تمديد المهلة', reminded: 'تذكير', reset: 'إصدار رابط جديد', downloaded: 'تنزيل', webhook: 'إشعار نظام العميل' };

export async function buildFinal({ meta, subs, events, original, ws, verifyUrl }) {
  const doc = await PDFDocument.load(original, { updateMetadata: false });
  doc.registerFontkit(fontkit);
  const F = fonts();
  const reg = await doc.embedFont(F.reg, { subset: false });
  const bold = await doc.embedFont(F.bold, { subset: false });
  const pages = doc.getPages();
  const signerById = Object.fromEntries(meta.signers.map((s) => [s.id, s]));
  const attachments = [];

  // 1) Stamp every field
  for (const f of meta.fields) {
    const sub = subs[f.signer]; if (!sub) continue;
    const page = pages[f.page]; if (!page) continue;
    const pl = placement(page, f);
    const val = (sub.values || {})[f.id];
    if (f.type === 'signature' || f.type === 'initials') {
      const src = f.type === 'initials' ? (sub.initials || sub.signature) : sub.signature;
      const img = await embedImg(doc, src); if (img) drawImageInBox(page, pl, img);
    } else if (f.type === 'name') {
      drawTextInBox(page, pl, signerById[f.signer]?.name || '', reg);
    } else if (f.type === 'date') {
      drawTextInBox(page, pl, riyadh(signerById[f.signer]?.signedAt).slice(0, 10), reg, { align: 'center' });
    } else if (f.type === 'text') {
      drawTextInBox(page, pl, val || '', reg);
    } else if (f.type === 'checkbox') {
      if (val === true || val === 'true') {
        const s = Math.min(pl.w, pl.h);
        const p1 = at(pl, pl.w / 2 - s * 0.32, pl.h / 2), p2 = at(pl, pl.w / 2 - s * 0.08, pl.h / 2 - s * 0.26), p3 = at(pl, pl.w / 2 + s * 0.34, pl.h / 2 + s * 0.3);
        page.drawLine({ start: p1, end: p2, thickness: Math.max(1, s * 0.1), color: rgb(0.05, 0.35, 0.32) });
        page.drawLine({ start: p2, end: p3, thickness: Math.max(1, s * 0.1), color: rgb(0.05, 0.35, 0.32) });
      }
    } else if (f.type === 'attach') {
      if (val) attachments.push({ f, signer: signerById[f.signer], data: val });
      drawTextInBox(page, pl, val ? `مرفق رقم ${attachments.length} في آخر المستند` : '', reg, { maxSize: 9 });
    }
  }

  // 2) Attachments appendix
  for (let i = 0; i < attachments.length; i++) {
    const a = attachments[i];
    const img = await embedImg(doc, a.data); if (!img) continue;
    const p = doc.addPage([595.28, 841.89]);
    rtl(p, `مرفق رقم ${i + 1} · ${a.f.label || 'مرفق'} · ${a.signer?.name || ''}`, 555, 800, 12, bold);
    const k = Math.min(515 / img.width, 720 / img.height, 1.5);
    p.drawImage(img, { x: (595.28 - img.width * k) / 2, y: 780 - img.height * k, width: img.width * k, height: img.height * k });
  }

  // 3) Certificate
  await certificate(doc, { meta, subs, events, ws, verifyUrl, reg, bold });

  doc.setTitle(meta.title || 'KON Sign');
  doc.setSubject(`KON Sign envelope ${meta.id}`);
  doc.setKeywords(['KON Sign', meta.id, meta.doc.sha256]);
  doc.setProducer('KON Sign · توقيع كن');
  doc.setCreator('KON Sign');
  doc.setModificationDate(new Date(meta.completedAt || Date.now()));
  return Buffer.from(await doc.save({ useObjectStreams: true }));
}

function rtl(page, text, xRight, y, size, font, color = rgb(0.06, 0.1, 0.11)) {
  const v = visual(text, 'rtl'); const chars = [...v.text];
  const ws = chars.map((c) => font.widthOfTextAtSize(c, size)); let x = xRight - ws.reduce((a, b) => a + b, 0);
  chars.forEach((c, i) => { if (c !== ' ') page.drawText(c, { x, y, size, font, color }); x += ws[i]; });
  return xRight - ws.reduce((a, b) => a + b, 0);
}
function ltr(page, text, x, y, size, font, color = rgb(0.06, 0.1, 0.11)) { page.drawText(String(text), { x, y, size, font, color }); }
function wrap(text, font, size, max) {
  const words = String(text).split(/\s+/); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (font.widthOfTextAtSize(t, size) > max && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}

async function certificate(doc, { meta, subs, events, ws, verifyUrl, reg, bold }) {
  const INK = rgb(0.055, 0.1, 0.11), MUTED = rgb(0.38, 0.42, 0.42), BRASS = rgb(0.72, 0.59, 0.35), LINE = rgb(0.86, 0.84, 0.79), TEAL = rgb(0.07, 0.55, 0.5);
  const W = 595.28, H = 841.89, R = W - 44, L = 44;
  let p, y;
  const newPage = (first) => {
    p = doc.addPage([W, H]);
    p.drawRectangle({ x: 0, y: H - 6, width: W, height: 6, color: BRASS });
    rtl(p, 'شهادة إتمام التوقيع الإلكتروني', R, H - 52, first ? 19 : 13, bold, INK);
    ltr(p, 'Certificate of Completion · KON Sign', L, H - 50, 9.5, reg, MUTED);
    y = H - (first ? 80 : 70);
    p.drawLine({ start: { x: L, y }, end: { x: R, y }, thickness: 0.6, color: LINE });
    y -= 22;
    p.drawText(`${meta.id}  ·  page ${doc.getPageCount()}`, { x: L, y: 24, size: 7.5, font: reg, color: MUTED });
    rtl(p, 'تحقق من أصالة هذا المستند عبر الرابط في رمز QR', R, 24, 7.5, reg, MUTED);
  };
  const need = (h) => { if (y - h < 60) newPage(false); };
  newPage(true);

  const qr = await QRCode.toBuffer(verifyUrl, { type: 'png', margin: 1, width: 300, color: { dark: '#0E1A1C', light: '#FFFFFF' } });
  const qimg = await doc.embedPng(qr);
  p.drawImage(qimg, { x: L, y: y - 96, width: 96, height: 96 });
  ltr(p, 'Verify', L + 30, y - 108, 8, reg, MUTED);

  const kv = (k, v, ltrVal) => {
    rtl(p, k, R, y, 9.5, reg, MUTED);
    if (ltrVal) { const w = reg.widthOfTextAtSize(String(v), 10); ltr(p, v, R - 150 - w, y, 10, reg, INK); }
    else rtl(p, String(v), R - 150, y, 10, bold, INK);
    y -= 17;
  };
  kv('المستند', meta.title);
  kv('رقم المعاملة', meta.id, true);
  kv('الجهة المرسلة', ws?.name || '');
  kv('عدد الصفحات الأصلية', String(meta.doc.pages.length), true);
  kv('تاريخ الإرسال', riyadh(meta.sentAt) + ' (Riyadh)', true);
  kv('تاريخ الاكتمال', riyadh(meta.completedAt) + ' (Riyadh)', true);
  if (meta.ref) kv('المرجع', meta.ref, true);
  y -= 4;
  rtl(p, 'بصمة المستند الأصلي SHA-256', R, y, 9, reg, MUTED); y -= 13;
  ltr(p, meta.doc.sha256, L, y, 8.2, reg, INK); y -= 22;

  p.drawLine({ start: { x: L, y: y + 8 }, end: { x: R, y: y + 8 }, thickness: 0.6, color: LINE });
  rtl(p, 'الأطراف الموقعة', R, y - 8, 13, bold, INK); y -= 30;

  for (const s of [...meta.signers].sort((a, b) => (a.order || 0) - (b.order || 0))) {
    need(132);
    const sub = subs[s.id] || {};
    p.drawRectangle({ x: L, y: y - 110, width: R - L, height: 118, borderColor: LINE, borderWidth: 0.8, color: rgb(0.99, 0.985, 0.97) });
    rtl(p, s.name + (s.role ? `  ·  ${s.role}` : ''), R - 12, y - 12, 11.5, bold, INK);
    const lines = [
      ['الحالة', s.status === 'signed' ? 'وقع' : s.status === 'declined' ? 'رفض' : 'لم يوقع'],
      ['وقت التوقيع', riyadh(s.signedAt) + ' (Riyadh)'],
      ['التحقق', s.codeHash ? 'رابط خاص بالطرف + رمز تحقق' : 'رابط خاص بالطرف'],
      ['الجوال', s.phone ? '+' + maskPhone(s.phone).replace(/•/g, '*') : '-'],
      ['الجهاز والعنوان', `${s.ip || '-'} · ${device(s.ua)}${s.country ? ' · ' + s.country : ''}`],
      ['أول فتح للرابط', riyadh(s.viewedAt) + ' (Riyadh)'],
    ];
    let yy = y - 30;
    for (const [k, v] of lines) { rtl(p, k, R - 12, yy, 8.5, reg, MUTED); const vv = visual(v); if (vv.rtl) rtl(p, v, R - 110, yy, 8.8, reg, INK); else { const w = reg.widthOfTextAtSize(v, 8.8); ltr(p, v, R - 110 - w, yy, 8.8, reg, INK); } yy -= 13.5; }
    if (sub.signature) { try { const img = await embedImg(doc, sub.signature); if (img) { const k = Math.min(150 / img.width, 62 / img.height); p.drawImage(img, { x: L + 14, y: y - 96, width: img.width * k, height: img.height * k }); } } catch {} }
    p.drawText(s.id, { x: L + 14, y: y - 104, size: 6.5, font: reg, color: MUTED });
    y -= 130;
  }

  need(60);
  rtl(p, 'سجل الأحداث', R, y, 13, bold, INK); y -= 20;
  const names = Object.fromEntries(meta.signers.map((s) => [s.id, s.name]));
  for (const e of events) {
    need(16);
    const who = e.signer ? names[e.signer] || '' : e.actor === 'system' ? 'النظام' : (ws?.name || 'المرسل');
    ltr(p, riyadh(e.t), L, y, 8, reg, MUTED);
    if (e.ip) ltr(p, e.ip, L + 92, y, 7.5, reg, MUTED);
    rtl(p, `${EV_AR[e.type] || e.type} · ${who}`, R, y, 8.8, reg, INK);
    y -= 14;
  }
  y -= 10; need(90);
  p.drawLine({ start: { x: L, y: y + 6 }, end: { x: R, y: y + 6 }, thickness: 0.6, color: LINE });
  const notes = [
    'أنشئ هذا السجل آليا بواسطة منصة توقيع كن ويتضمن وقت كل إجراء بتوقيت الرياض وعنوان الشبكة والجهاز',
    'بصمة النسخة النهائية محفوظة لدى المنصة ومختومة رقميا بخوارزمية Ed25519 وأي تعديل على الملف يغير بصمته ويظهر عند التحقق',
    'تم التوقيع بموافقة الأطراف على التعامل الإلكتروني وفق نظام التعاملات الإلكترونية في المملكة العربية السعودية',
  ];
  y -= 10;
  for (const n of notes) for (const ln of wrap(n, reg, 8.4, R - L)) { need(14); rtl(p, ln, R, y, 8.4, reg, MUTED); y -= 13; }
  y -= 4; need(14);
  ltr(p, verifyUrl, L, y, 7.5, reg, TEAL);
}

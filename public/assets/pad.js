// Signature capture: draw / type / upload -> trimmed transparent PNG data URL.
import { h, $$ } from './ks.js';

export function drawPad(canvas, { color = '#0E1A1C' } = {}) {
  const ctx = canvas.getContext('2d');
  let strokes = [], cur = null, dpr = 1;
  function size() { const r = canvas.getBoundingClientRect(); dpr = Math.min(3, window.devicePixelRatio || 1); canvas.width = r.width * dpr; canvas.height = r.height * dpr; redraw(); }
  function pt(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr, t: performance.now(), p: e.pressure && e.pointerType === 'pen' ? e.pressure : 0.5 }; }
  function width(a, b) { const v = Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1, b.t - a.t); return Math.max(1.1, Math.min(3.6, 3.4 - v * 0.9)) * dpr * (0.7 + b.p * 0.6); }
  function seg(s, i) {
    const a = s[i - 1], b = s[i], c = s[i + 1] || b;
    const m1 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, m2 = { x: (b.x + c.x) / 2, y: (b.y + c.y) / 2 };
    ctx.lineWidth = b.w; ctx.beginPath(); ctx.moveTo(m1.x, m1.y); ctx.quadraticCurveTo(b.x, b.y, m2.x, m2.y); ctx.stroke();
  }
  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const s of strokes) { if (s.length === 1) { ctx.beginPath(); ctx.arc(s[0].x, s[0].y, 1.6 * dpr, 0, 7); ctx.fill(); } for (let i = 1; i < s.length; i++) seg(s, i); }
  }
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); canvas.setPointerCapture(e.pointerId); const p = pt(e); p.w = 2 * dpr; cur = [p]; strokes.push(cur); redraw(); canvas.dispatchEvent(new Event('change')); });
  canvas.addEventListener('pointermove', (e) => { if (!cur) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; for (const ev of evs) { const p = pt(ev); const last = cur[cur.length - 1]; if (Math.hypot(p.x - last.x, p.y - last.y) < 1.2 * dpr) continue; p.w = last.w * 0.6 + width(last, p) * 0.4; cur.push(p); } redraw(); });
  const end = () => { cur = null; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end); canvas.addEventListener('pointerleave', end);
  new ResizeObserver(size).observe(canvas); size();
  return {
    clear() { strokes = []; redraw(); canvas.dispatchEvent(new Event('change')); },
    undo() { strokes.pop(); redraw(); canvas.dispatchEvent(new Event('change')); },
    isEmpty: () => !strokes.some((s) => s.length > 2) && strokes.length < 2,
    toPNG: () => trim(canvas),
  };
}

export function trim(src, pad = 12) {
  const ctx = src.getContext('2d'); const { width: w, height: hh } = src; const d = ctx.getImageData(0, 0, w, hh).data;
  let x0 = w, y0 = hh, x1 = 0, y1 = 0;
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0 || y1 <= y0) return null;
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w, x1 + pad); y1 = Math.min(hh, y1 + pad);
  const maxW = 900; const k = Math.min(1, maxW / (x1 - x0));
  const c = document.createElement('canvas'); c.width = Math.round((x1 - x0) * k); c.height = Math.round((y1 - y0) * k);
  c.getContext('2d').drawImage(src, x0, y0, x1 - x0, y1 - y0, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}

export const TYPE_FONTS = [
  { id: 'ruqaa', label: 'رقعة', css: '700 72px Ruqaa' },
  { id: 'amiri', label: 'نسخ', css: '700 70px Amiri' },
  { id: 'vibes', label: 'Script', css: '400 78px Vibes' },
];
export async function typedPNG(text, fontCss, color = '#0E1A1C') {
  await document.fonts.load(fontCss, text).catch(() => {});
  const c = document.createElement('canvas'); const ctx = c.getContext('2d'); ctx.font = fontCss;
  const w = Math.ceil(ctx.measureText(text).width) + 40; c.width = Math.max(120, w); c.height = 130;
  const x = c.getContext('2d'); x.font = fontCss; x.fillStyle = color; x.textBaseline = 'middle'; x.direction = /[\u0600-\u06FF]/.test(text) ? 'rtl' : 'ltr'; x.textAlign = 'center';
  x.fillText(text, c.width / 2, 68);
  return trim(c, 6);
}
export async function imageToSignature(file) {
  const img = await fileImage(file);
  const k = Math.min(1, 1000 / img.width); const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
  const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, c.width, c.height);
  const id = ctx.getImageData(0, 0, c.width, c.height); const d = id.data;
  for (let i = 0; i < d.length; i += 4) { const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; if (l > 200) d[i + 3] = 0; else { d[i + 3] = Math.min(255, (255 - l) * 1.6); d[i] = 14; d[i + 1] = 26; d[i + 2] = 28; } }
  ctx.putImageData(id, 0, 0); return trim(c, 4);
}
export function fileImage(file) { return new Promise((res, rej) => { const u = URL.createObjectURL(file); const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('صورة غير صالحة')); i.src = u; }); }
export async function compressPhoto(file, maxSide = 1600, maxBytes = 1100000) {
  const img = await fileImage(file); let q = 0.82, side = maxSide, out;
  for (let i = 0; i < 6; i++) {
    const k = Math.min(1, side / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
    out = c.toDataURL('image/jpeg', q); if (out.length * 0.75 < maxBytes) return out; q -= 0.12; side *= 0.82;
  }
  return out;
}

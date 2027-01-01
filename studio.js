// مِرآة كُن studio: photo -> clean try-on piece in seconds, on the brand's own device.
(() => {
const $ = (s) => document.querySelector(s);
const DEF = { earrings: 22, necklace: 420, ring: 21, bracelet: 64 };
const NOTE = { earrings: 'عرض قطعة واحدة من الزوج', necklace: 'طول السلسلة كاملة والمرآة تضبط مكانها على الرقبة', ring: 'القطر الخارجي للخاتم تقريبا', bracelet: 'القطر الداخلي للسوار' };
let src = null, srcData = null, srcCv = null, cut = null, parts = null, edits = [], tool = null, state = { type: 'earrings', mode: 'drop', mm: 22, name: '' };

// ---------- storage ----------
const dbp = new Promise((ok, no) => { const r = indexedDB.open('mirah', 1); r.onupgradeneeded = () => r.result.createObjectStore('pieces', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = no; });
const put = async (rec) => { const db = await dbp; return new Promise((ok, no) => { const tx = db.transaction('pieces', 'readwrite'); tx.objectStore('pieces').put(rec); tx.oncomplete = ok; tx.onerror = no; }); };
const all = async () => { const db = await dbp; return new Promise((ok) => { const r = db.transaction('pieces').objectStore('pieces').getAll(); r.onsuccess = () => ok(r.result || []); }); };
const del = async (id) => { const db = await dbp; return new Promise((ok) => { const tx = db.transaction('pieces', 'readwrite'); tx.objectStore('pieces').delete(id); tx.oncomplete = ok; }); };

// ---------- cut-out ----------
function loadFile(f) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(f); }); }
function toData(img, max = 1100) {
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height);
  srcCv = c; return x.getImageData(0, 0, c.width, c.height);
}
function hasAlpha(d) { let n = 0; for (let i = 3; i < d.data.length; i += 16) if (d.data[i] < 250) n++; return n > d.data.length / 16 * .05; }
function bgField(d) {
  // background as a smooth field from the four borders (handles studio gradients and vignettes)
  const { width: w, height: h, data } = d, m = Math.max(2, Math.round(Math.min(w, h) * .025));
  const row = (y0, y1) => { const a = new Float32Array(w * 3); for (let x = 0; x < w; x++) { const rs = [], gs = [], bs = []; for (let y = y0; y < y1; y++) { const i = (y * w + x) * 4; rs.push(data[i]); gs.push(data[i + 1]); bs.push(data[i + 2]); } a[x * 3] = med(rs); a[x * 3 + 1] = med(gs); a[x * 3 + 2] = med(bs); } return smooth(a, w); };
  const col = (x0, x1) => { const a = new Float32Array(h * 3); for (let y = 0; y < h; y++) { const rs = [], gs = [], bs = []; for (let x = x0; x < x1; x++) { const i = (y * w + x) * 4; rs.push(data[i]); gs.push(data[i + 1]); bs.push(data[i + 2]); } a[y * 3] = med(rs); a[y * 3 + 1] = med(gs); a[y * 3 + 2] = med(bs); } return smooth(a, h); };
  const T = row(0, m), B = row(h - m, h), L = col(0, m), R = col(w - m, w);
  return (x, y, c) => { const u = x / (w - 1), v = y / (h - 1);
    const c00 = T[c], c10 = T[(w - 1) * 3 + c], c01 = B[c], c11 = B[(w - 1) * 3 + c];
    return (1 - v) * T[x * 3 + c] + v * B[x * 3 + c] + (1 - u) * L[y * 3 + c] + u * R[y * 3 + c]
      - ((1 - u) * (1 - v) * c00 + u * (1 - v) * c10 + (1 - u) * v * c01 + u * v * c11); };
}
function med(a) { a.sort((p, q) => p - q); return a[a.length >> 1]; }
function smooth(a, n) { const r = Math.max(3, Math.round(n * .04)), o = new Float32Array(a.length); for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) { let s = 0, k = 0; for (let j = Math.max(0, i - r); j <= Math.min(n - 1, i + r); j++) { s += a[j * 3 + c]; k++; } o[i * 3 + c] = s / k; } return o; }
function cutout(d, tol) {
  const { width: w, height: h } = d, out = new ImageData(new Uint8ClampedArray(d.data), w, h), o = out.data;
  if (hasAlpha(d)) return out;
  const bgf = bgField(d);
  const lo = tol * .55, hi = tol * 1.5;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, r = o[i], g = o[i + 1], b = o[i + 2];
    const br = bgf(x, y, 0), bg = bgf(x, y, 1), bb = bgf(x, y, 2), bl = .299 * br + .587 * bg + .114 * bb;
    // colour distance, softer for darker low-colour pixels (cast floor shadows)
    let dist = Math.sqrt(.3 * (r - br) ** 2 + .59 * (g - bg) ** 2 + .11 * (b - bb) ** 2);
    const l = .299 * r + .587 * g + .114 * b, sat = Math.max(r, g, b) - Math.min(r, g, b);
    if (l < bl && sat < 28 && l > bl * .45) dist *= .45;
    let a = dist <= lo ? 0 : dist >= hi ? 1 : (dist - lo) / (hi - lo); a = a * a * (3 - 2 * a);
    if (a > 0 && a < 1) { o[i] = Math.max(0, Math.min(255, (r - (1 - a) * br) / a)); o[i + 1] = Math.max(0, Math.min(255, (g - (1 - a) * bg) / a)); o[i + 2] = Math.max(0, Math.min(255, (b - (1 - a) * bb) / a)); }
    o[i + 3] = Math.round(a * 255);
  }
  dehaze(out); despeckle(out); return out;
}
function dehaze(im) {      // faint leftovers that touch nothing solid would show as a veil on the skin
  const { width: w, height: h, data } = im, solid = new Uint8Array(w * h), nearS = new Uint8Array(w * h), R = 3;
  for (let p = 0; p < w * h; p++) if (data[p * 4 + 3] > 150) solid[p] = 1;
  const tmp = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let d = -R; d <= R && !v; d++) { const q = x + d; if (q >= 0 && q < w && solid[y * w + q]) v = 1; } tmp[y * w + x] = v; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let d = -R; d <= R && !v; d++) { const q = y + d; if (q >= 0 && q < h && tmp[q * w + x]) v = 1; } nearS[y * w + x] = v; }
  for (let p = 0; p < w * h; p++) if (!nearS[p] && data[p * 4 + 3] < 110) data[p * 4 + 3] = 0;
}
function despeckle(im) {   // drop tiny islands (dust, noise) keep real parts
  const { width: w, height: h, data } = im, seen = new Uint8Array(w * h), st = [], comps = [];
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || data[s * 4 + 3] < 40) continue;
    let n = 0, list = []; st.push(s); seen[s] = 1;
    while (st.length) { const p = st.pop(); n++; list.push(p); const x = p % w, y = (p / w) | 0;
      for (const q of [p - 1, p + 1, p - w, p + w]) { if (q < 0 || q >= w * h || seen[q]) continue; if ((q % w === 0 && x === w - 1) || (x === 0 && q === p - 1)) continue; if (data[q * 4 + 3] < 40) continue; seen[q] = 1; st.push(q); } }
    comps.push(list);
  }
  const big = Math.max(0, ...comps.map((c) => c.length));
  for (const c of comps) if (c.length < big * .015) for (const p of c) data[p * 4 + 3] = 0;
}
function bbox(im, x0 = 0, x1 = im.width) {
  let minX = 1e9, minY = 1e9, maxX = -1, maxY = -1; const { width: w, height: h, data } = im;
  for (let y = 0; y < h; y++) for (let x = x0; x < x1; x++) if (data[(y * w + x) * 4 + 3] > 30) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  return maxX < 0 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}
function findPair(im, b) {   // a clear empty column in the middle = two pieces side by side
  const { width: w, data } = im, col = new Float64Array(b.w);
  for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) col[x - b.x] += data[(y * w + x) * 4 + 3];
  const peak = Math.max(...col); let best = -1, bv = 1e18;
  for (let i = Math.round(b.w * .3); i < b.w * .7; i++) if (col[i] < bv) { bv = col[i]; best = i; }
  if (bv > peak * .02) return null;
  const L = bbox(im, b.x, b.x + best), R = bbox(im, b.x + best, b.x + b.w);
  if (!L || !R) return null;
  const ratio = (L.w * L.h) / (R.w * R.h);
  return ratio > .45 && ratio < 2.2 ? [L, R] : null;
}
function hasHole(im, b) {    // background visible in the middle of the piece = a loop (ring or bangle)
  const { width: w, data } = im; let inside = 0, n = 0;
  for (let y = Math.round(b.y + b.h * .4); y < b.y + b.h * .65; y += 2) for (let x = Math.round(b.x + b.w * .35); x < b.x + b.w * .65; x += 2) { n++; if (data[(y * w + x) * 4 + 3] < 40) inside++; }
  return n && inside / n > .6;
}
const WORDS = { ring: /ring|خاتم|دبل|محبس|solitaire/i, bracelet: /bracelet|bangle|سوار|اسوار|غوايش|bangle|cuff/i, necklace: /necklace|chain|pendant|عقد|سلسال|سلسلة|قلادة|تعليقة/i, earrings: /earring|hoop|stud|حلق|تراكي|أقراط|اقراط/i };
function guess(im, b, pair, name = '') {
  for (const t in WORDS) if (WORDS[t].test(name)) return { type: t, why: 'عرفنا النوع من اسم الصورة' };
  if (pair) return { type: 'earrings', why: 'وجدنا قطعتين متشابهتين فاعتبرناها زوج حلق' };
  const ar = b.w / b.h;
  if (ar > 2.1) return { type: 'necklace', why: 'شكل ممتد أفقيا فاعتبرناه عقدا' };
  if (hasHole(im, b)) return ar > 1.25 ? { type: 'bracelet', why: 'حلقة واسعة فاعتبرناها سوارا' } : { type: 'ring', why: 'حلقة بحجم خاتم فاعتبرناها خاتما' };
  return ar > 1.35 ? { type: 'ring', why: 'قطعة منفردة تشبه الخاتم من جانبه اختاروا النوع الصحيح إن لزم' } : { type: 'earrings', why: 'قطعة منفردة اخترنا لها الحلق اختاروا النوع الصحيح إن لزم' };
}
function cropTo(im, b, pad = 6) {
  const c = document.createElement('canvas'); c.width = b.w + pad * 2; c.height = b.h + pad * 2;
  const t = document.createElement('canvas'); t.width = im.width; t.height = im.height; t.getContext('2d').putImageData(im, 0, 0);
  c.getContext('2d').drawImage(t, b.x, b.y, b.w, b.h, pad, pad, b.w, b.h); return c;
}

// ---------- touch tools: wipe what is left of the background, bring back a pale part ----------
function wipe(im, x0, y0) {           // remove the touching area whose colour is close to the touched spot
  const { width: w, height: h, data } = im; let sr = 0, sg = 0, sb = 0, n = 0;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = x0 + dx, y = y0 + dy; if (x < 0 || y < 0 || x >= w || y >= h) continue; const i = (y * w + x) * 4; if (data[i + 3] < 40) continue; sr += data[i]; sg += data[i + 1]; sb += data[i + 2]; n++; }
  if (!n) return 0; sr /= n; sg /= n; sb /= n; const ss = Math.max(sr, sg, sb) - Math.min(sr, sg, sb);
  // close in brightness and in how colourful it is: a grey shadow must not spread into the gold beside it
  const near = (i) => { if (data[i + 3] < 24 || (guard && guard[i >> 2])) return false; const r = data[i], g = data[i + 1], b = data[i + 2];
    return Math.sqrt(.3 * (r - sr) ** 2 + .59 * (g - sg) ** 2 + .11 * (b - sb) ** 2) + 1.3 * Math.abs(Math.max(r, g, b) - Math.min(r, g, b) - ss) < 38; };
  const seen = new Uint8Array(w * h), st = []; let cnt = 0;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = x0 + dx, y = y0 + dy; if (x < 0 || y < 0 || x >= w || y >= h) continue; const p = y * w + x; if (near(p * 4)) { seen[p] = 1; st.push(p); } }
  while (st.length) { const p = st.pop(), x = p % w; data[p * 4 + 3] = 0; cnt++;
    for (const q of [p - 1, p + 1, p - w, p + w]) { if (q < 0 || q >= w * h || seen[q]) continue; if ((q === p - 1 && x === 0) || (q === p + 1 && x === w - 1)) continue; if (!near(q * 4)) continue; seen[q] = 1; st.push(q); } }
  return cnt;
}
let guard = null;                     // what a touch brought back is never wiped by a later touch beside it
function keep(im, mask) {             // bring the original pixels back where the mask says the piece is
  const { data } = im, s = srcData.data; let cnt = 0;
  if (!guard || guard.length !== mask.length) guard = new Uint8Array(mask.length);
  for (let p = 0; p < mask.length; p++) if (mask[p] > 128) guard[p] = 1;
  for (let p = 0; p < mask.length; p++) { const a = mask[p]; if (a <= data[p * 4 + 3]) continue; const i = p * 4; data[i] = s[i]; data[i + 1] = s[i + 1]; data[i + 2] = s[i + 2]; data[i + 3] = a; cnt++; }
  return cnt;
}
const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let touchSeg = null, touchP = null;
function ensureTouch() {
  return touchP || (touchP = (async () => {
    const vision = await import('./vendor/vision_bundle.mjs');
    const files = await vision.FilesetResolver.forVisionTasks(new URL('./vendor/wasm', location.href).href);
    const mk = (delegate) => vision.InteractiveSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: './vendor/magic_touch.tflite', delegate }, outputCategoryMask: false, outputConfidenceMasks: true });
    if (IS_IOS) touchSeg = await mk('CPU'); else { try { touchSeg = await mk('GPU'); } catch (e) { touchSeg = await mk('CPU'); } }
  })().catch((e) => { touchP = null; throw e; }));
}
async function touchMask(x0, y0) {    // the object under the finger, as an alpha mask the size of the photo
  await ensureTouch();
  const w = srcData.width, h = srcData.height; let out = null;
  touchSeg.segment(srcCv, { keypoint: { x: x0 / w, y: y0 / h } }, (r) => {
    let best = null, bv = -1;
    for (const m of r.confidenceMasks || []) { const a = m.getAsFloat32Array(), mx = Math.min(m.width - 1, Math.round(x0 / w * m.width)), my = Math.min(m.height - 1, Math.round(y0 / h * m.height)), v = a[my * m.width + mx]; if (v > bv) { bv = v; best = { a, w: m.width, h: m.height }; } }
    if (!best || bv < .5) return;
    out = new Uint8Array(w * h); let n = 0;
    const A = best.a, mw = best.w, mh = best.h;
    for (let y = 0; y < h; y++) { const fy = Math.min(mh - 1.001, Math.max(0, (y + .5) * mh / h - .5)), y0 = fy | 0, ty = fy - y0;
      for (let x = 0; x < w; x++) { const fx = Math.min(mw - 1.001, Math.max(0, (x + .5) * mw / w - .5)), x0 = fx | 0, tx = fx - x0, i = y0 * mw + x0;
        const v = (A[i] * (1 - tx) + A[i + 1] * tx) * (1 - ty) + (A[i + mw] * (1 - tx) + A[i + mw + 1] * tx) * ty;
        const t = Math.max(0, Math.min(1, (v - .35) / .3)); if (t > 0) { out[y * w + x] = Math.round(t * t * (3 - 2 * t) * 255); n++; } } }
    touchMask.size = mw + 'x' + mh;
    if (n > w * h * .6) out = null;        // it chose the whole photo: not a piece
  });
  return out;
}
function applyEdits() { guard = null; for (const e of edits) e.kind === 'wipe' ? wipe(cut, e.x, e.y) : keep(cut, e.mask); }
function setTool(k) {
  tool = tool === k ? null : k;
  document.querySelectorAll('#touch [data-k]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === tool));
  $('#out').classList.toggle('hidden', !!tool); $('#edit').classList.toggle('hidden', !tool);
  $('#touch-note').textContent = tool === 'wipe' ? 'المسوا الظل أو البقعة الزائدة في الصورة لتزول' : tool === 'keep' ? 'المسوا الجزء الذي اختفى من القطعة ليعود كما في الصورة الأصلية' : 'إن بقي ظل أو اختفى جزء فاتح من القطعة اختاروا الأداة ثم المسوا المكان في الصورة';
  drawEdit();
}
function drawEdit() {
  if (!tool || !cut) return;
  const e = $('#edit'); e.width = cut.width; e.height = cut.height; const x = e.getContext('2d');
  const t = document.createElement('canvas'); t.width = cut.width; t.height = cut.height; t.getContext('2d').putImageData(cut, 0, 0);
  x.clearRect(0, 0, e.width, e.height); x.globalAlpha = tool === 'keep' ? .5 : .16; x.drawImage(srcCv, 0, 0); x.globalAlpha = 1; x.drawImage(t, 0, 0);
}
let busy = false;
async function onTouch(ev) {
  if (!tool || !cut || busy) return;
  const e = $('#edit'), r = e.getBoundingClientRect();
  const x = Math.max(0, Math.min(cut.width - 1, Math.round((ev.clientX - r.left) / r.width * cut.width))), y = Math.max(0, Math.min(cut.height - 1, Math.round((ev.clientY - r.top) / r.height * cut.height)));
  busy = true;
  try {
    if (tool === 'wipe') { if (wipe(cut, x, y)) edits.push({ kind: 'wipe', x, y }); else $('#touch-note').textContent = guard && guard[y * cut.width + x] ? 'هذا جزء أعدتموه بلمسة استخدموا تراجع إن أردتم إزالته' : 'لا يوجد شيء هنا ليمسح المسوا البقعة نفسها'; }
    else {
      $('#touch-note').textContent = 'نقرأ شكل القطعة عند لمستكم';
      const mask = await touchMask(x, y);
      if (mask && keep(cut, mask)) { edits.push({ kind: 'keep', mask }); $('#touch-note').textContent = 'عاد الجزء المسوا مكانا آخر إن بقي شيء ناقص'; }
      else $('#touch-note').textContent = 'لم نتعرف على جزء واضح هنا جربوا اللمس في وسط الجزء الناقص';
    }
  } catch (err) { $('#touch-note').textContent = 'تعذر تشغيل أداة اللمس على هذا الجهاز'; }
  busy = false; derive(false);
}
function undo() { if (!edits.length) return; edits.pop(); process(false); }

// ---------- flow ----------
function process(first) {
  const t0 = performance.now();
  cut = cutout(srcData, +$('#tol').value); applyEdits();
  derive(first, t0);
}
function derive(first, t0) {
  const b = bbox(cut); $('#b-undo').disabled = !edits.length;
  if (!b) { $('#guess').textContent = 'لم نجد القطعة جربوا تقليل دقة القص'; return; }
  const pair = findPair(cut, b);
  parts = pair ? pair.map((x) => cropTo(cut, x)) : [cropTo(cut, b)];
  if (first) { const g = guess(cut, b, pair, state.file || ''); setType(g.type); $('#guess').textContent = g.why; }
  state.edge = !hasAlpha(srcData) && (b.x <= 1 || b.y <= 1 || b.x + b.w >= cut.width - 1 || b.y + b.h >= cut.height - 1);
  edgeNote(); draw(); drawEdit();
  if (t0) { const ms = performance.now() - t0; $('#time').textContent = ms < 1000 ? 'جاهزة خلال أقل من ثانية' : 'جاهزة خلال ' + (ms / 1000).toFixed(1) + ' ثانية'; }
}
function edgeNote() { $('#edge-note').classList.toggle('hidden', !(state.edge && state.type !== 'necklace')); }
function draw() {
  const o = $('#out'), gap = 24, w = parts.reduce((s, p) => s + p.width, 0) + gap * (parts.length - 1), h = Math.max(...parts.map((p) => p.height));
  o.width = w; o.height = h; const x = o.getContext('2d'); x.clearRect(0, 0, w, h); let cx = 0;
  for (const p of parts) { x.drawImage(p, cx, (h - p.height) / 2); cx += p.width + gap; }
}
function setType(t) {
  state.type = t; state.mm = DEF[t]; $('#mm').value = state.mm; $('#mm-note').textContent = NOTE[t];
  state.mode = t === 'earrings' ? state.mode : t === 'necklace' ? 'chain' : t === 'ring' ? 'ring' : 'bangle';
  if (t === 'earrings' && !['drop', 'stud'].includes(state.mode)) state.mode = 'drop';
  document.querySelectorAll('#types button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === t));
  document.querySelectorAll('#modes button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === state.mode));
  $('#f-mode').classList.toggle('hidden', t !== 'earrings'); edgeNote();
}
async function record() {
  const id = 'c' + Date.now().toString(36);
  const img = parts.map((p) => p.toDataURL('image/webp', .92));
  const th = document.createElement('canvas'), k = Math.min(1, 220 / Math.max($('#out').width, $('#out').height));
  th.width = Math.max(1, $('#out').width * k); th.height = Math.max(1, $('#out').height * k); th.getContext('2d').drawImage($('#out'), 0, 0, th.width, th.height);
  const rec = { id, type: state.type, name: $('#nm').value.trim() || 'قطعتي', mode: state.mode, mm: +$('#mm').value || DEF[state.type], metal: '', img, thumb: th.toDataURL('image/webp', .9), at: Date.now() };
  await put(rec); shelf(); return rec;
}
async function shelf() {
  const list = (await all()).sort((a, b) => b.at - a.at);
  $('#items').innerHTML = list.length ? list.map((p) => `<div class="it"><img src="${p.thumb}" alt=""><b>${p.name}</b><a href="try.html?custom=${p.id}">جربوها</a> · <a href="#" data-del="${p.id}">حذف</a></div>`).join('') : '<p class="faint">لا توجد قطع بعد ارفعوا أول صورة واحفظوها لتظهر هنا</p>';
}
async function take(files) {
  const all = [...files], list = all.filter((f) => f.type.startsWith('image/')), say = (t) => { const n = $('#drop-note'); n.textContent = t; n.hidden = !t; };
  say(''); if (!all.length) return;
  if (!list.length) { say('هذا الملف ليس صورة ارفعوا صورة القطعة بصيغة JPG أو PNG أو WebP'); return; }
  let bad = 0;
  for (let i = 0; i < list.length; i++) {
    let im; try { im = await loadFile(list[i]); } catch (e) { bad++; continue; }
    state.file = list[i].name; src = im; srcData = toData(src); edits = []; if (tool) setTool(tool);
    $('#work').classList.remove('hidden'); $('#nm').value = '';
    process(true);
    if (list.length > 1) await record();     // a batch goes straight onto the shelf
  }
  if (bad) say(bad === list.length ? 'تعذر فتح هذه الصورة جربوا ملفا آخر' : 'تعذر فتح ' + bad + ' من الصور والباقي جاهز');
  if (bad === list.length) return;
  $('#work').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
$('#file').addEventListener('change', (e) => take(e.target.files));
const drop = $('#drop');
['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (e) => take(e.dataTransfer.files));
$('#tol').addEventListener('input', () => srcData && process(false));
$('#types').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setType(b.dataset.t); });
$('#modes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; state.mode = b.dataset.m; document.querySelectorAll('#modes button').forEach((x) => x.setAttribute('aria-pressed', x === b)); });
$('#b-save').addEventListener('click', async () => { if (parts) { await record(); $('#b-save').textContent = 'حفظت في الرف'; setTimeout(() => ($('#b-save').textContent = 'احفظوها في الرف'), 1600); } });
$('#b-try').addEventListener('click', async () => { if (!parts) return; const r = await record(); location.href = 'try.html?custom=' + r.id; });
$('#items').addEventListener('click', async (e) => { const a = e.target.closest('[data-del]'); if (a) { e.preventDefault(); await del(a.dataset.del); shelf(); } });
$('#touch').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) setTool(b.dataset.k); });
$('#b-undo').addEventListener('click', undo);
$('#edit').addEventListener('click', onTouch);
shelf(); setType('earrings');
window.__studio = { take, setTool, edits: () => edits.length };
})();

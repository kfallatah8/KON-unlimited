import * as pdfjs from '/vendor/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = '/vendor/pdf.worker.min.mjs';
import { h } from './ks.js';

export async function loadPdf(src, headers = {}) {
  const task = pdfjs.getDocument(typeof src === 'string' ? { url: src, httpHeaders: headers, isEvalSupported: false } : { data: src, isEvalSupported: false });
  return task.promise;
}
// Renders all pages into container (lazy). Returns [{wrap, ov, index, w, h}] where w/h are CSS px of the page box.
export async function renderPages(pdf, container, { maxWidth = 860, gap = 14 } = {}) {
  container.innerHTML = '';
  const avail = Math.min(maxWidth, container.clientWidth || maxWidth);
  const out = [];
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const vp1 = page.getViewport({ scale: 1 });
    const scale = avail / vp1.width;
    const vp = page.getViewport({ scale });
    const wrap = h('div', { class: 'pg-wrap', dir: 'ltr', style: `direction:ltr;position:relative;width:${vp.width}px;height:${vp.height}px;margin:0 auto ${gap}px;background:#fff;border-radius:6px;box-shadow:0 1px 2px rgba(0,0,0,.06),0 10px 30px -18px rgba(14,26,28,.35);overflow:hidden`, 'data-page': i - 1 });
    const canvas = h('canvas', { dir: 'ltr', style: `direction:ltr;width:${vp.width}px;height:${vp.height}px;display:block` });
    const ov = h('div', { class: 'pg-ov', style: 'position:absolute;inset:0' });
    const num = h('div', { style: 'position:absolute;bottom:6px;left:8px;font-size:11px;color:#98A09F;pointer-events:none' }, `${i} / ${pdf.numPages}`);
    wrap.append(canvas, ov, num); container.append(wrap);
    const item = { wrap, ov, index: i - 1, w: vp.width, h: vp.height, page, vp, canvas, rendered: false };
    out.push(item);
  }
  const draw = async (it) => {
    if (it.rendered) return; it.rendered = true;
    const vp = it.page.getViewport({ scale: (it.w / it.page.getViewport({ scale: 1 }).width) * dpr });
    it.canvas.width = Math.floor(vp.width); it.canvas.height = Math.floor(vp.height);
    await it.page.render({ canvasContext: it.canvas.getContext('2d'), viewport: vp }).promise;
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { const it = out.find((x) => x.wrap === e.target); draw(it); io.unobserve(e.target); } }), { rootMargin: '600px 0px' });
    out.forEach((it) => io.observe(it.wrap));
  } else out.forEach(draw);
  await draw(out[0]);
  return out;
}

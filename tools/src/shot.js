import { icon } from './icons.js';
export function showShot(canvas, { name = 'shot', title = '', onShare } = {}) {
  const fl = document.createElement('div'); fl.className = 'flash'; document.body.append(fl); setTimeout(() => fl.remove(), 600);
  canvas.toBlob(blob => {
    const file = new File([blob], `${name}-${Date.now()}.jpg`, { type: 'image/jpeg' });
    const url = URL.createObjectURL(blob);
    const p = document.createElement('div'); p.className = 'panel';
    p.innerHTML = `<div class="box"><img class="shot" src="${url}" alt=""><button class="cta" data-s>${icon('share', 20)}<span>مشاركة الصورة</span></button><button class="ghost" data-x>رجوع</button></div>`;
    p.querySelector('[data-x]').onclick = () => { p.remove(); URL.revokeObjectURL(url); };
    p.querySelector('[data-s]').onclick = async () => {
      onShare?.();
      if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title }); } catch {} }
      else { const a = document.createElement('a'); a.href = url; a.download = file.name; a.click(); }
    };
    document.body.append(p);
  }, 'image/jpeg', 0.92);
}

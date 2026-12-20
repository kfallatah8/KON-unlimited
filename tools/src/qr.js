import QR from 'qrcode';
/** sync QR → data URL. opts: {fg,bg,size,margin} */
export function qrCanvas(text, { fg = '#0A1314', bg = '#ffffff', size = 640, margin = 2, ecl = 'M' } = {}) {
  const q = QR.create(text, { errorCorrectionLevel: ecl });
  const n = q.modules.size, cell = Math.floor(size / (n + margin * 2)), dim = cell * (n + margin * 2);
  const c = document.createElement('canvas'); c.width = c.height = dim; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, dim, dim); g.fillStyle = fg;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.modules.get(x, y)) g.fillRect((x + margin) * cell, (y + margin) * cell, cell, cell);
  return c;
}
export function qrDataUrl(text, o) { return qrCanvas(text, o).toDataURL('image/png'); }
export function qrSvg(text, { fg = '#0A1314', bg = '#ffffff', margin = 2, ecl = 'M' } = {}) {
  const q = QR.create(text, { errorCorrectionLevel: ecl }); const n = q.modules.size, d = n + margin * 2;
  let p = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.modules.get(x, y)) p += `M${x + margin} ${y + margin}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${d} ${d}" shape-rendering="crispEdges"><rect width="${d}" height="${d}" fill="${bg}"/><path d="${p}" fill="${fg}"/></svg>`;
}

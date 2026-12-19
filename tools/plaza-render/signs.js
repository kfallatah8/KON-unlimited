const puppeteer = require('puppeteer-core'), fs = require('fs');
(async () => {
  const out = '/home/user/plaza-render/assets/signs/'; fs.mkdirSync(out, { recursive: true });
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); await p.setViewport({ width: 1200, height: 800 });
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('atlas.onb', '{"seen":true}'); } catch (e) {} });
  await p.goto('http://localhost:8787/?dbg#plaza', { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 12000));
  const f7 = fs.readFileSync('/tmp/fnt/package/files/ibm-plex-sans-arabic-arabic-700-normal.woff2').toString('base64'), f5 = fs.readFileSync('/tmp/fnt/package/files/ibm-plex-sans-arabic-arabic-500-normal.woff2').toString('base64');
  const res = await p.evaluate(async (f7, f5) => {
    for (const [w, d] of [[700, f7], [500, f5]]) { const ff = new FontFace('PlexAr', `url(data:font/woff2;base64,${d})`, { weight: String(w) }); await ff.load(); document.fonts.add(ff); }
    const U = window.__plz().b.U.map(u => ({ id: u.id, floor: u.floor, w: u.w, d: u.d, h: u.h, x: u.x, z: u.z, rot: u.rot, status: u.status, tenant: u.tenant, act: u.act, area: u.area, anchor: !!u.anchor, pad: !!u.pad, rent: u.rent }));
    const sign = (text, sub, kind) => { const c = document.createElement('canvas'); c.width = 1536; c.height = 256; const g = c.getContext('2d'); g.fillStyle = kind === 'free' ? '#0d3b3a' : kind === 'reserved' ? '#3a2c0b' : kind === 'dark' ? '#15191b' : '#f4f1ea'; g.fillRect(0, 0, 1536, 256); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = kind === 'free' ? '#f1d893' : kind === 'reserved' ? '#ffd98a' : kind === 'dark' ? '#f1d893' : '#1d2b30'; g.font = '700 124px PlexAr, sans-serif'; g.fillText(text, 768, sub ? 104 : 132); if (sub) { g.font = '500 58px PlexAr, sans-serif'; g.globalAlpha = .85; g.fillText(sub, 768, 206); } return c.toDataURL('image/png'); };
    const S = {}; const nf = v => Math.round(v).toLocaleString('en-US');
    U.forEach(u => { const kind = u.status === 'leased' ? 'tenant' : u.status === 'available' ? 'free' : 'reserved', txt = u.status === 'leased' ? u.tenant : u.status === 'available' ? 'للإيجار' : 'محجوزة'; S[u.id] = sign(txt, u.id + ' · ' + nf(u.area) + ' م²', kind); });
    S.core = sign('مصعد · درج · مصلى', null, 'tenant'); S.pylon = sign('بلازا الواحة', null, 'dark'); S.drive = sign('طلبات السيارات', null, 'free');
    return { U, S };
  }, f7, f5);
  fs.writeFileSync('/home/user/plaza-render/units.json', JSON.stringify(res.U));
  for (const k in res.S) fs.writeFileSync(out + k + '.png', Buffer.from(res.S[k].split(',')[1], 'base64'));
  console.log(res.U.length, Object.keys(res.S).length); await b.close();
})();

// node land7.mjs <photo> <out-prefix> <piece ids comma> [json {tune:{slot:{x,y,s}}}] → <out>-after.jpg + <out>-before.jpg (full source size, no signature)
import { chromium } from 'playwright-core';
import fs from 'fs';
const [,, img, out, ids = 'hoop', js = '{}'] = process.argv; const o = JSON.parse(js);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
const list = ids.split(',');
await p.goto(`http://localhost:8765/try.html?p=${list[0]}`, { waitUntil: 'load' });
await p.waitForFunction(() => !!window.__mirah, null, { timeout: 30000, polling: 200 });
await p.evaluate(() => { window.__mirah.dust = false; });
const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#b-start-photo')]);
await fc.setFiles(img);
await p.waitForFunction(() => !window.__mirah.busy, null, { timeout: 90000, polling: 200 }).catch(() => console.log('still busy'));
await p.waitForTimeout(6000);
for (const id of list.slice(1)) { await p.evaluate((id) => window.__mirah.toggle(id), id); await p.waitForTimeout(4000); }
await p.waitForFunction(() => !window.__mirah.busy, null, { timeout: 90000, polling: 200 }).catch(() => console.log('still busy'));
await p.waitForTimeout(2500);
console.log(await p.evaluate(() => { const m = window.__mirah; return JSON.stringify({ face: !!m.face, pose: !!m.pose, hair: !!m.hair, person: !!m.person, dbg: m.dbg }).slice(0, 600); }));
await p.screenshot({ path: `${out}-ui.png` });
for (const [k, c] of [['after', { plain: 1 }], ['before', { plain: 1, bare: 1 }]]) {
  const b64 = await p.evaluate(async (c) => { const r = await window.__mirah.capture(c); const a = new Uint8Array(await r.b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s) + '|' + r.w + 'x' + r.h; }, c);
  const [d, dim] = b64.split('|'); fs.writeFileSync(`${out}-${k}.jpg`, Buffer.from(d, 'base64')); console.log(k, dim);
}
await b.close();

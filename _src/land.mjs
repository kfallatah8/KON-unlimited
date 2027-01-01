// node land.mjs <photo> <out-prefix> <piece ids comma>  → <out>-after.jpg + <out>-before.jpg (same size, no signature)
import { chromium } from 'playwright-core';
import fs from 'fs';
const [,, img, out, ids = 'hoop'] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
const list = ids.split(',');
await p.goto(`http://localhost:8765/try.html?debug&p=${list[0]}`, { waitUntil: 'load' });
const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#b-start-photo')]);
await fc.setFiles(img);
await p.waitForTimeout(7000);
for (const id of list.slice(1)) { await p.evaluate((id) => window.__mirah.toggle(id), id); await p.waitForTimeout(3500); }
await p.waitForTimeout(1500);
for (const [k, o] of [['after', { plain: 1 }], ['before', { plain: 1, bare: 1 }]]) {
  const b64 = await p.evaluate(async (o) => { const r = await window.__mirah.capture(o); const a = new Uint8Array(await r.b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s) + '|' + r.w + 'x' + r.h; }, o);
  const [d, dim] = b64.split('|'); fs.writeFileSync(`${out}-${k}.jpg`, Buffer.from(d, 'base64')); console.log(k, dim);
}
await b.close();

// node land2.mjs <catalogue photo> <face photo> <out-prefix>  → studio cut-out tried on the face: <out>-after.jpg, <out>-before.jpg, <out>-cut.png
import { chromium } from 'playwright-core';
import fs from 'fs';
const [,, cat, face, out, ...acts] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto('http://localhost:8765/studio.html');
await p.setInputFiles('#file', cat); await p.waitForTimeout(2500);
console.log(await p.evaluate(() => document.querySelector('#guess').textContent));
for (const a of acts) {
  const [k, v] = a.split(':'); const [fx, fy] = v.split(',').map(Number);
  const cur = await p.evaluate(() => document.querySelector('#touch [aria-pressed=true]')?.dataset.k || '');
  if (cur !== k) await p.click(`#touch [data-k=${k}]`);
  await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const r = document.querySelector('#edit').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  await p.mouse.click(r.x + r.w * fx, r.y + r.h * fy);
  await p.waitForFunction(() => !/نقرأ/.test(document.querySelector('#touch-note').textContent), null, { timeout: 60000 });
  await p.waitForTimeout(400); console.log(a, 'edits', await p.evaluate(() => window.__studio.edits()));
}
{ const d = await p.evaluate(() => document.querySelector('#out').toDataURL('image/png')); fs.writeFileSync(out + '-cut.png', Buffer.from(d.split(',')[1], 'base64')); }
await p.click('#b-try'); await p.waitForTimeout(1500);
const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#b-start-photo')]);
await fc.setFiles(face); await p.waitForTimeout(9000);
for (const [k, o] of [['after', { plain: 1 }], ['before', { plain: 1, bare: 1 }]]) {
  const b64 = await p.evaluate(async (o) => { const r = await window.__mirah.capture(o); const a = new Uint8Array(await r.b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s) + '|' + r.w + 'x' + r.h; }, o);
  const [d, dim] = b64.split('|'); fs.writeFileSync(`${out}-${k}.jpg`, Buffer.from(d, 'base64')); console.log(k, dim);
}
await b.close();

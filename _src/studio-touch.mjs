// node studio-touch.mjs <photo> <out-prefix> [keep:x,y | wipe:x,y | type:necklace ...]   x,y as fractions of the photo
import { chromium } from 'playwright-core';
import fs from 'fs';
const [,, photo, out, ...acts] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 1 });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
p.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 200)); });
await p.goto((process.env.BASE || 'http://localhost:8765') + '/studio.html');
await p.setInputFiles('#file', photo); await p.waitForTimeout(2500);
console.log('guess:', await p.evaluate(() => document.querySelector('#guess').textContent), '| edge note hidden:', await p.evaluate(() => document.querySelector('#edge-note').classList.contains('hidden')));
const png = async (sel, name) => { const d = await p.evaluate((s) => document.querySelector(s).toDataURL('image/png'), sel); fs.writeFileSync(name, Buffer.from(d.split(',')[1], 'base64')); };
await png('#out', out + '-0.png');
let i = 0;
for (const a of acts) {
  const [k, v] = a.split(':');
  if (k === 'type') { await p.click(`#types [data-t=${v}]`); continue; }
  const [fx, fy] = v.split(',').map(Number);
  const cur = await p.evaluate(() => document.querySelector('#touch [aria-pressed=true]')?.dataset.k || '');
  if (cur !== k) await p.click(`#touch [data-k=${k}]`);
  await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const r = document.querySelector('#edit').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const t0 = Date.now();
  await p.mouse.click(r.x + r.w * fx, r.y + r.h * fy);
  await p.waitForFunction(() => !/نقرأ/.test(document.querySelector('#touch-note').textContent), null, { timeout: 60000 });
  await p.waitForTimeout(400);
  console.log(a, '->', await p.evaluate(() => document.querySelector('#touch-note').textContent), '| edits', await p.evaluate(() => window.__studio.edits()), '|', Date.now() - t0, 'ms');
  i++; await png('#edit', `${out}-e${i}.png`);
}
await png('#out', out + '-out.png');
await p.screenshot({ path: out + '-page.png', fullPage: false });
await b.close();

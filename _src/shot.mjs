import { chromium } from 'playwright-core';
const [,, url, img, out, w = '390', h = '844', extra = ''] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--no-sandbox'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2 });
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text().slice(0, 200)); });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto(url, { waitUntil: 'load' });
if (img) {
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#b-start-photo')]);
  await fc.setFiles(img);
  await p.waitForTimeout(9000);
  if (extra) { for (const id of extra.split(',')) { await p.click(`.cat[data-c="all"]`); await p.click(`.pc[data-id="${id}"]`); } await p.waitForTimeout(6000); }
  console.log(await p.evaluate(() => JSON.stringify({ face: !!window.__mirah.face, hand: !!window.__mirah.hand, chosen: Object.keys(window.__mirah.chosen) })));
} else await p.waitForTimeout(3000);
await p.screenshot({ path: out });
await b.close();

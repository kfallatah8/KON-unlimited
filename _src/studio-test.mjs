import { chromium } from 'playwright-core';
const [,, img, out, tryOut] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto('http://localhost:8765/studio.html');
await p.setInputFiles('#file', img);
await p.waitForTimeout(2500);
console.log(await p.evaluate(() => document.querySelector('#guess').textContent + ' | ' + document.querySelector('#time').textContent));
await p.locator('#work').screenshot({ path: out });
if (tryOut) {
  await p.click('#b-try'); await p.waitForTimeout(1500);
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#b-start-photo')]);
  await fc.setFiles(process.argv[5] || '/tmp/mw/hh.jpg'); await p.waitForTimeout(8000);
  await p.screenshot({ path: tryOut });
}
await b.close();

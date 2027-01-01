// node states.mjs <out-prefix> : the empty, loading, failure and result screens of the mirror at phone and desktop size
import { chromium } from 'playwright-core';
const out = process.argv[2], page = process.argv[3] || 'try.html';
const args = ['--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'];
for (const [tag, w, h] of [['m', 390, 844], ['d', 1440, 900]]) {
  // 1. first visit, camera refused
  let b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args });
  let c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, permissions: [] });
  let p = await c.newPage(); p.on('pageerror', (e) => console.log(tag, 'pageerror:', e.message));
  await p.goto(`http://localhost:8765/${page}`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(700); await p.screenshot({ path: `${out}-${tag}-1gate-loading.png` });
  await p.waitForFunction(() => !!window.__mirah, null, { timeout: 30000, polling: 200 });
  await p.waitForTimeout(2500); await p.screenshot({ path: `${out}-${tag}-2gate-ready.png` });
  await p.click('#b-start'); await p.waitForTimeout(2500); await p.screenshot({ path: `${out}-${tag}-3camera-refused.png` });
  console.log(tag, 'state:', await p.evaluate(() => [document.querySelector('#state').hidden, document.querySelector('#state-t').textContent, document.querySelector('#err-t').textContent].join(' | ')));
  await b.close();
  // 2. a photo with no face, then a broken file
  b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args });
  c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  p = await c.newPage(); p.on('pageerror', (e) => console.log(tag, 'pageerror:', e.message));
  await p.goto(`http://localhost:8765/${page}?p=hoop`, { waitUntil: 'load' });
  await p.waitForFunction(() => !!window.__mirah, null, { timeout: 30000, polling: 200 });
  let [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#b-start-photo')]);
  await fc.setFiles('/tmp/ph/u-1506630448388-4e683c67ddb0.jpg').catch(async () => { const fs = await import('fs'); const f = fs.readdirSync('/tmp/ph').find((x) => x.startsWith('u-')); await fc.setFiles('/tmp/ph/' + f); });
  await p.waitForTimeout(1200); await p.screenshot({ path: `${out}-${tag}-4photo-loading.png` });
  await p.waitForFunction(() => !window.__mirah.busy, null, { timeout: 60000, polling: 200 }).catch(() => {});
  await p.waitForTimeout(5000); await p.screenshot({ path: `${out}-${tag}-5no-face.png` });
  console.log(tag, 'hint:', await p.evaluate(() => document.querySelector('#hint').textContent));
  [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#b-photo')]);
  await fc.setFiles({ name: 'broken.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('not an image') });
  await p.waitForTimeout(900); await p.screenshot({ path: `${out}-${tag}-6broken-file.png` });
  console.log(tag, 'toast:', await p.evaluate(() => document.querySelector('#err-t').textContent));
  // 3. a good photo, a piece on, then the capture sheet
  [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#b-photo')]);
  await fc.setFiles('/tmp/ph/f-1529626455594-4ff0802cfb7e.jpg');
  await p.waitForFunction(() => !window.__mirah.busy, null, { timeout: 60000, polling: 200 }).catch(() => {});
  await p.waitForTimeout(6000); await p.screenshot({ path: `${out}-${tag}-7on.png` });
  await p.click('#b-shot'); await p.waitForTimeout(5000); await p.screenshot({ path: `${out}-${tag}-8sheet.png` });
  console.log(tag, 'res:', await p.evaluate(() => document.querySelector('#shot-res').textContent));
  await b.close();
}

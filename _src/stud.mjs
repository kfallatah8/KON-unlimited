import { chromium } from 'playwright-core';
const out = process.argv[2];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'] });
for (const [tag, w, h] of [['m', 390, 844], ['d', 1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => console.log(tag, 'pageerror:', e.message));
  await p.goto('http://localhost:8765/studio.html', { waitUntil: 'load' }); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${out}-${tag}-1empty.png`, fullPage: true });
  await p.setInputFiles('#file', { name: 'broken.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('not an image') }); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${out}-${tag}-2broken.png` });
  await p.setInputFiles('#file', { name: 'notes.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') }); await p.waitForTimeout(1000);
  await p.screenshot({ path: `${out}-${tag}-3pdf.png` });
  await p.setInputFiles('#file', '/tmp/l7/cat.jpg'); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}-${tag}-4working.png` });
  await p.waitForTimeout(3500);
  await p.screenshot({ path: `${out}-${tag}-5done.png`, fullPage: true });
  console.log(tag, await p.evaluate(() => [...document.querySelectorAll('button,a.btn')].filter((e) => e.offsetParent).map((e) => e.textContent.trim()).join(' | ')));
  await p.close();
}
await b.close();

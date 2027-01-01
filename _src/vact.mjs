import { chromium } from 'playwright-core';
const out = process.argv[2];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'] });
for (const [tag, w, h] of [['m', 390, 844], ['d', 1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: tag === 'm' });
  p.on('pageerror', (e) => console.log(tag, 'pageerror:', e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/GL Driver/.test(m.text())) console.log(tag, 'console:', m.text().slice(0, 200)); });
  await p.goto('http://localhost:8765/index.html', { waitUntil: 'load' });
  await p.evaluate(() => document.querySelector('#pieces').scrollIntoView({ block: 'start' }));
  await p.waitForFunction(() => document.querySelector('#stage3d').classList.contains('on'), null, { timeout: 40000, polling: 200 });
  let i = 0;
  for (const id of ['emerald', 'drop', 'rawda', 'tennis', 'name']) {
    await p.click(`#picks [data-id=${id}]`); await p.waitForTimeout(2600);
    await p.evaluate(() => document.querySelector('#stage3d').scrollIntoView({ block: 'center' }));
    const r = await p.evaluate(() => { const r = document.querySelector('#v3d').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
    if (id === 'rawda') { await p.mouse.move(r.x + r.w * .5, r.y + r.h * .5); await p.mouse.down(); await p.mouse.move(r.x + r.w * .5 + 70, r.y + r.h * .5 - 30, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(500); }
    await p.locator('#stage3d').screenshot({ path: `${out}-${tag}-${i++}-${id}.png` });
    console.log(tag, id, await p.evaluate(() => document.querySelector('#v3d-name').textContent));
  }
  await p.close();
}
await b.close();

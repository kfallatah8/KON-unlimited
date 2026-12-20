import { chromium } from 'playwright-core';
const BASE = process.env.BASE || 'http://localhost:8790';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, permissions: ['camera'], userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1' });
for (const s of process.argv.slice(2)) {
  const p = await c.newPage(); p.on('pageerror', e => console.log(s, 'err', e.message)); p.on('console', m => m.type() === 'error' && console.log(s, 'console', m.text().slice(0, 200)));
  await p.goto(BASE + '/x/' + s); await p.waitForSelector('#go, #ar', { timeout: 30000 }); await p.waitForTimeout(6000);
  await p.screenshot({ path: `/tmp/shots/x-${s}.png` });
  if (await p.$('#go')) { await p.click('#go'); await p.waitForTimeout(9000); await p.screenshot({ path: `/tmp/shots/x-${s}-2.png` }); } console.log(s, 'ok');
}
await b.close();

import { chromium } from 'playwright-core';
const BASE = process.env.BASE || 'http://localhost:8790';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
for (const [n, vp, mob] of [['desk', { width: 1440, height: 900 }, false], ['phone', { width: 390, height: 844 }, true]]) {
  const c = await b.newContext({ viewport: vp, deviceScaleFactor: mob ? 2 : 1, isMobile: mob, hasTouch: mob });
  const p = await c.newPage(); p.on('pageerror', e => console.log('err', e.message)); p.on('console', m => m.type() === 'error' && console.log('console', m.text()));
  await p.goto(BASE + '/'); await p.waitForTimeout(3500);
  await p.screenshot({ path: `/tmp/shots/home-${n}.png` });
  await p.evaluate(() => document.querySelectorAll('.rv').forEach(e => e.classList.add('in')));
  await p.screenshot({ path: `/tmp/shots/home-${n}-full.png`, fullPage: true });
  if (!mob) { await p.click('[data-demo=kon-card]'); await p.waitForTimeout(500); await p.screenshot({ path: `/tmp/shots/home-modal.png` }); }
}
await b.close();

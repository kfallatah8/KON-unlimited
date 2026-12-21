import { chromium } from 'playwright-core';
const BASE = process.env.BASE || 'http://localhost:8790';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
for (const [n, vp, mob] of [['desk', { width: 1440, height: 900 }, false], ['phone', { width: 390, height: 844 }, true]]) {
  const c = await b.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mob, hasTouch: mob });
  const p = await c.newPage(); p.on('pageerror', e => console.log('err', e.message)); p.on('console', m => m.type() === 'error' && console.log('console', m.text()));
  await p.goto(BASE + '/solution/'); await p.waitForTimeout(4200);
  await p.screenshot({ path: `/tmp/shots/sol-${n}-hero.jpg`, quality: 70 });
  await p.evaluate(() => document.querySelector('#sectors').scrollIntoView()); await p.waitForTimeout(4500);
  await p.screenshot({ path: `/tmp/shots/sol-${n}-sec.jpg`, quality: 70 });
  await p.evaluate(() => { document.querySelectorAll('.rv').forEach(e => e.classList.add('in')); window.scrollTo(0, 0); });
  await p.waitForTimeout(800);
  await p.screenshot({ path: `/tmp/shots/sol-${n}-full.jpg`, fullPage: true, quality: 60 });
}
await b.close();

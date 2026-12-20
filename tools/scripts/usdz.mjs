import { chromium } from 'playwright-core'; import fs from 'node:fs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('err', e.message)); p.on('console', m => console.log('c', m.text().slice(0, 200)));
await p.goto('http://localhost:8790/demo/_u/p.html', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.ready, null, { timeout: 60000 });
for (const f of ['ArmChair_01', 'carrot_cake', 'brass_diya_lantern']) {
  const data = await p.evaluate(u => window.toUsdz(u), `/demo/models/${f}.glb`);
  fs.writeFileSync(`public/demo/models/${f}.usdz`, Buffer.from(data)); console.log(f, data.length);
}
await b.close();

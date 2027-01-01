import { chromium } from 'playwright-core';
const out = process.argv[2];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'] });
const p = await b.newPage({ viewport: { width: 360, height: 360 }, deviceScaleFactor: 2 });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto('http://localhost:8765/vthumb.html', { waitUntil: 'load' });
await p.waitForFunction(() => window.ready === true, null, { timeout: 30000, polling: 200 });
for (const id of ['hoop', 'pearl', 'emerald', 'drop', 'name', 'solitaire', 'rawda', 'signet', 'bangle', 'tennis']) {
  await p.evaluate((id) => window.show(id), id); await p.waitForTimeout(2600);
  await p.locator('#c').screenshot({ path: `${out}/${id}.png`, omitBackground: true });
}
await b.close();

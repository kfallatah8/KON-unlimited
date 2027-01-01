import { chromium } from 'playwright-core';
const [,, url, out, sel, w = '390'] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'] });
const p = await b.newPage({ viewport: { width: +w, height: 844 }, deviceScaleFactor: 1 });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(900);
console.log('overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
const el = await p.$(sel); await el.screenshot({ path: out });
await b.close();

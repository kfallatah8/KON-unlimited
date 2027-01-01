import { chromium } from 'playwright-core';
const [,, url, out, w = '390', h = '844', full = '1'] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
await p.screenshot({ path: out, fullPage: full === '1' });
await b.close();

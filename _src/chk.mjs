import { chromium } from 'playwright-core';
const [,, url, out] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(1000);
const r = await p.evaluate(() => ({ js: window.__check, py: D.check, over: document.documentElement.scrollWidth - innerWidth,
  small: [...document.querySelectorAll('body *')].filter((e) => e.children.length === 0 && e.textContent.trim() && !e.closest('svg') && parseFloat(getComputedStyle(e).fontSize) < 15).map((e) => e.tagName + ':' + getComputedStyle(e).fontSize + ':' + e.textContent.trim().slice(0, 20)).slice(0, 8) }));
console.log(JSON.stringify(r));
for (const id of (process.argv[4] || '').split(',').filter(Boolean)) { const el = await p.$(id); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(200); await p.screenshot({ path: `${out}-${id.replace(/\W/g, '')}.png` }); }
await b.close();

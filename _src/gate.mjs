import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto('' + (process.argv[2] || "http://localhost:8765/plan/") + ''); await p.waitForTimeout(800);
await p.screenshot({ path: '/tmp/mw/gate.png' });
await p.keyboard.type('8888'); await p.keyboard.press('Enter'); await p.waitForTimeout(3000);
console.log(await p.evaluate(() => document.title + ' | ' + (document.querySelector('h1')||{}).textContent));
await b.close();

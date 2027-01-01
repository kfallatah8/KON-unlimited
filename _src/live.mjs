import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
p.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 200)); });
await p.goto(process.argv[2] || 'http://localhost:8765/try.html?p=hoop', { waitUntil: 'load' });
await p.screenshot({ path: '/tmp/v6-gate.png' });
await p.click('#b-start'); await p.waitForTimeout(6000);
for (const id of ['drop', 'solitaire', 'tennis']) { await p.evaluate((id) => window.__mirah.toggle(id), id); await p.waitForTimeout(2500); }
console.log(await p.evaluate(() => JSON.stringify({ mode: document.body.dataset.mode, now: document.querySelector('#now').textContent, hint: document.querySelector('#hint').textContent, chosen: Object.keys(window.__mirah.chosen) })));
await p.screenshot({ path: '/tmp/v6-live.png' });
await p.click('#b-shot'); await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/v6-sheet-ui.png' });
console.log(await p.evaluate(() => document.querySelector('#shot-res').textContent));
await b.close();

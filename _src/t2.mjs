// node t2.mjs <photo> <out-prefix> <piece ids comma> [w h]  → <out>-ui.png (screen) + <out>-hi.jpg (capture)
import { chromium } from 'playwright-core';
import fs from 'fs';
const [,, img, out, ids = 'hoop', w = '390', h = '844'] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--no-sandbox'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2 });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
p.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 200)); });
const list = ids.split(',');
await p.goto(`http://localhost:8765/try.html?debug&p=${list[0]}`, { waitUntil: 'load' });
const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#b-start-photo')]);
await fc.setFiles(img);
await p.waitForTimeout(7000);
for (const id of list.slice(1)) { await p.evaluate((id) => window.__mirah.toggle(id), id); await p.waitForTimeout(3500); }
await p.waitForTimeout(1500);
console.log(await p.evaluate(() => JSON.stringify({ hair: window.__mirah.hairOK, face: !!window.__mirah.face, hand: !!window.__mirah.hand, chosen: Object.keys(window.__mirah.chosen), dbg: window.__mirah.dbg, L: +window.__mirah.light.L.toFixed(2) })));
await p.screenshot({ path: out + '-ui.png' });
const b64 = await p.evaluate(async () => { const r = await window.__mirah.capture(); const a = new Uint8Array(await r.b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s) + '|' + r.w + 'x' + r.h; });
const [d, dim] = b64.split('|'); fs.writeFileSync(out + '-hi.jpg', Buffer.from(d, 'base64')); console.log('capture', dim);
await b.close();

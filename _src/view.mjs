// node view.mjs <out.png> "<query for dev/view.html>" [w h]
import { chromium } from 'playwright-core';
const [, , out, query = '', w = '1500', h = '640'] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.type(), m.text().slice(0, 400)); });
p.on('pageerror', (e) => console.log('PAGEERR', String(e).slice(0, 400)));
await p.goto('http://localhost:8766/dev/view.html?still&' + query);
await p.waitForFunction('window.done', null, { timeout: 90000 });
await p.waitForTimeout(400);
await p.screenshot({ path: out });
await b.close();

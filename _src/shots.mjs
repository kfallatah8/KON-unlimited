// node shots.mjs <url> <out-prefix> <width> <height>  → one screenshot per viewport height down the page (lazy images loaded first)
import { chromium } from 'playwright-core';
const [,, url, out, w = '390', h = '844', dpr = '1'] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
p.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 160)); });
await p.goto(url, { waitUntil: 'networkidle' });
const H = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < H; y += +h) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(700); }
await p.waitForTimeout(600);
const info = await p.evaluate(() => {
  const ov = document.documentElement.scrollWidth - innerWidth;
  const small = [...document.querySelectorAll('body *')].filter((e) => e.children.length === 0 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 15).map((e) => e.tagName + ':' + e.textContent.trim().slice(0, 20));
  const broken = [...document.images].filter((i) => !i.complete || !i.naturalWidth).map((i) => i.getAttribute('src'));
  return { ov, small, broken, H: document.documentElement.scrollHeight };
});
console.log(JSON.stringify(info));
let n = 0;
for (let y = 0; y < info.H; y += +h) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(350); await p.screenshot({ path: `${out}-${String(n++).padStart(2, '0')}.png` }); }
console.log('shots', n);
await b.close();

// Placement diagnosis on real footage: node diag.mjs <video under dev/vid> <out-prefix> <json: [{t, crop?:[x,y,w,h,zoom]}]> [marks json]
import { chromium } from 'playwright-core';
const [, , vid, out, shotsJ, marksJ] = process.argv;
const shots = JSON.parse(shotsJ), marks = marksJ ? JSON.parse(marksJ) : {};
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
p.on('console', (m) => { if (m.type() === 'error') console.log('ERR', m.text().slice(0, 300)); });
p.on('pageerror', (e) => console.log('PAGEERR', String(e).slice(0, 300)));
await p.goto('http://localhost:8766/dev/diag.html');
await p.waitForFunction('window.ready', null, { timeout: 90000 });
console.log('video', await p.evaluate((s) => window.load(s), 'vid/' + vid));
let n = 0;
for (const s of shots) {
  const r = await p.evaluate(([t, m, c]) => window.shot(t, m, c), [s.t, marks, s.crop || null]);
  await p.locator('#' + r.id).screenshot({ path: `${out}-${n++}.png` });
  const { fit, lm, ...rest } = r; console.log(JSON.stringify({ ...rest, yaw: r.yaw && +r.yaw.toFixed(1), pitch: r.pitch && +r.pitch.toFixed(1), s: fit && +fit.s.toFixed(2) }));
}
await b.close();

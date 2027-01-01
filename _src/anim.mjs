// node anim.mjs <out-prefix> <piece ids comma> <source> '<json: {slot, cm, steps:[ms...], w, h, t}>'  : the first moments of a piece, frame by frame on a stopped clock
import { chromium } from 'playwright-core';
import path from 'path';
const [,, out, ids = 'hoop', source = 'face.webm', js = '{}'] = process.argv;
const o = { slot: 'ear', cm: 6, steps: [0, 60, 120, 200, 300, 450, 650, 900, 1300, 1900], w: 1440, h: 900, t: 1, kick: 0, ...JSON.parse(js) };
const isVid = /\.(webm|mp4)$/.test(source), file = path.isAbsolute(source) ? source : (isVid ? '/tmp/vid/' : '/tmp/ph/') + source;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'] });
const p = await b.newPage({ viewport: { width: o.w, height: o.h }, deviceScaleFactor: o.dsf || 1 });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.route((u) => u.pathname.startsWith('/_t/'), (r) => r.fulfill({ path: file, contentType: isVid ? 'video/webm' : 'image/jpeg' }));
const list = ids.split(',');
await p.goto(`http://localhost:8765/try.html?p=${list[0]}${isVid ? '&video=/_t/x&paused' : ''}`, { waitUntil: 'load' });
await p.waitForFunction(() => !!window.__mirah, null, { timeout: 30000, polling: 200 });
if (isVid) { await p.click('#b-start'); await p.waitForTimeout(1500); await p.evaluate((t) => window.__mirah.seek(t), o.t); }
else await p.evaluate(() => window.__mirah.photo('/_t/x'));
for (const id of list.slice(1)) await p.evaluate((id) => window.__mirah.toggle(id), id);
await p.waitForFunction(() => !window.__mirah.busy, null, { timeout: 60000, polling: 200 });
await p.waitForTimeout(2500);
await p.evaluate(() => { const cv = document.querySelector('#cv'); document.querySelectorAll('body *').forEach((e) => { if (e !== cv && !e.contains(cv)) e.style.visibility = 'hidden'; }); });
const clip = await p.evaluate(({ slot, cm }) => {
  const m = window.__mirah, a = (m.anchors[slot] || [])[0]; if (!a) return null;
  const r = document.querySelector('#cv').getBoundingClientRect(), k = r.width / m.stage.W, half = cm * m.stage.cm * k;
  return { x: Math.max(0, r.left + a[0] * k - half), y: Math.max(0, r.top + a[1] * k - half * .6), width: half * 2, height: half * 2 };
}, o);
if (clip) { clip.width = Math.min(clip.width, o.w - clip.x); clip.height = Math.min(clip.height, o.h - clip.y); }
await p.clock.install(); await p.clock.pauseAt(Date.now() + 1000);
await p.evaluate(() => { const m = window.__mirah; for (const k in m.worn) { m.worn[k].born = performance.now(); m.worn[k].dusted = false; } });
let at = 0, i = 0;
for (const s of o.steps) {
  while (at < s) { const d = Math.min(33, s - at); await p.clock.runFor(d); at += d; }
  await p.clock.runFor(1);
  await p.screenshot({ path: `${out}-${String(i).padStart(2, '0')}.png`, ...(clip ? { clip } : {}) }); i++;
}
console.log('frames', i, JSON.stringify(clip));
await b.close();

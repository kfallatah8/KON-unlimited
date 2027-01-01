// quick evaluations on a frame: node q.mjs <ids> <source> <t> '<js expression using m>'
import { chromium } from 'playwright-core'; import path from 'path';
const [,, ids = 'hoop', source = 'face.webm', t = '2', expr = 'm.dbg'] = process.argv;
const isVid = /\.(webm|mp4)$/.test(source), file = path.isAbsolute(source) ? source : (isVid ? '/tmp/vid/' : '/tmp/ph/') + source;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.route((u) => u.pathname.startsWith('/_t/'), (r) => r.fulfill({ path: file, contentType: isVid ? 'video/webm' : 'image/jpeg' }));
const list = ids.split(',');
await p.goto(`http://localhost:8765/try.html?p=${list[0]}${isVid ? '&video=/_t/x&paused' : ''}`, { waitUntil: 'load' });
await p.waitForFunction(() => !!window.__mirah, null, { timeout: 30000, polling: 200 });
if (isVid) { await p.click('#b-start'); await p.waitForTimeout(1500); } else await p.evaluate(() => window.__mirah.photo('/_t/x'));
for (const id of list.slice(1)) await p.evaluate((id) => window.__mirah.toggle(id), id);
for (const tt of (isVid ? t.split(',').map(Number) : [0])) {
  if (isVid) await p.evaluate((t) => window.__mirah.seek(t), tt);
  await p.waitForTimeout(1200);
  console.log(tt, await p.evaluate(async (expr) => { const m = window.__mirah; return JSON.stringify(await eval(expr)); }, expr));
}
await b.close();

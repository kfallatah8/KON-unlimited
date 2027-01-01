// real scale check: the iris is 11.7 mm across on almost everyone. node iris.mjs <source> <t,t,...>
import { chromium } from 'playwright-core'; import path from 'path';
const [,, source = 'face.webm', ts = '2'] = process.argv;
const isVid = /\.(webm|mp4)$/.test(source), file = path.isAbsolute(source) ? source : (isVid ? '/tmp/vid/' : '/tmp/ph/') + source;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.route((u) => u.pathname.startsWith('/_t/'), (r) => r.fulfill({ path: file, contentType: isVid ? 'video/webm' : 'image/jpeg' }));
await p.goto(`http://localhost:8765/try.html?p=hoop${isVid ? '&video=/_t/x&paused' : ''}`, { waitUntil: 'load' });
await p.waitForFunction(() => !!window.__mirah, null, { timeout: 30000, polling: 200 });
if (isVid) { await p.click('#b-start'); await p.waitForTimeout(1500); } else await p.evaluate(() => window.__mirah.photo('/_t/x'));
for (const t of (isVid ? ts.split(',').map(Number) : [0])) {
  if (isVid) await p.evaluate((t) => window.__mirah.seek(t), t);
  await p.waitForTimeout(900);
  console.log(source, t, await p.evaluate(() => {
    const m = window.__mirah, f = m.face, W = m.stage.W, H = m.stage.H; if (!f || f.length < 478) return 'no iris ' + (f && f.length);
    const d = (a, b) => Math.hypot((f[a].x - f[b].x) * W, (f[a].y - f[b].y) * H);
    const r = { R: [d(469, 471), d(470, 472)], L: [d(474, 476), d(475, 477)] };
    const best = Math.max(...r.R, ...r.L), h = m.head;
    return JSON.stringify({ yaw: m.dbg.yaw, s: +h.s.toFixed(2), cmNow: +h.cm.toFixed(2), iris: [...r.R, ...r.L].map((v) => +v.toFixed(1)), pxPerCmIris: +(best / 1.17).toFixed(2), ratio: +(best / 1.17 / h.s).toFixed(3) });
  }));
}
await b.close();

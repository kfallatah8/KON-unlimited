// is the head turn read right? compare the fitted yaw with one taken from 2D positions only. node yaw.mjs <source> <t,...>
import { chromium } from 'playwright-core'; import path from 'path';
const [,, source = 'face.webm', ts = '2'] = process.argv;
const isVid = /\.(webm|mp4)$/.test(source), file = path.isAbsolute(source) ? source : (isVid ? '/tmp/vid/' : '/tmp/ph/') + source;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.route((u) => u.pathname.startsWith('/_t/'), (r) => r.fulfill({ path: file, contentType: isVid ? 'video/webm' : 'image/jpeg' }));
await p.goto(`http://localhost:8765/try.html?p=hoop${isVid ? '&video=/_t/x&paused' : ''}`, { waitUntil: 'load' });
await p.waitForFunction(() => !!window.__mirah, null, { timeout: 30000, polling: 200 });
if (isVid) { await p.click('#b-start'); await p.waitForTimeout(1500); } else await p.evaluate(() => window.__mirah.photo('/_t/x'));
for (const t of (isVid ? ts.split(',').map(Number) : [0])) {
  if (isVid) await p.evaluate((t) => window.__mirah.seek(t), t);
  await p.waitForTimeout(700);
  console.log(source, t, await p.evaluate(() => {
    const m = window.__mirah, f = m.face, W = m.stage.W, H = m.stage.H, h = m.head; if (!f) return 'no face';
    const P = (i) => [f[i].x * W, f[i].y * H, f[i].z * W];
    const a = P(33), c = P(263), n = P(1), el = Math.hypot(c[0] - a[0], c[1] - a[1]), e = [(c[0] - a[0]) / el, (c[1] - a[1]) / el];
    const pa = (n[0] - a[0]) * e[0] + (n[1] - a[1]) * e[1], pb = (c[0] - n[0]) * e[0] + (c[1] - n[1]) * e[1], r = pa / pb;
    const ph = h.pitch, dz = 4.31 * Math.cos(ph) + 3.79 * Math.sin(ph);
    const yaw2d = Math.atan(4.45 * (r - 1) / (dz * (r + 1))) * 180 / Math.PI;
    // depth of the tracked points against the depth the fit predicts for them
    const zs = [33, 263, 1, 234, 454, 152, 10, 61, 291, 199].map(P); 
    const zr = (Math.max(...zs.map((q) => q[2])) - Math.min(...zs.map((q) => q[2]))) / h.s;
    return JSON.stringify({ fitYaw: m.dbg.yaw, yaw2d: +yaw2d.toFixed(1), pitch: +(ph * 180 / Math.PI).toFixed(1), r: +r.toFixed(2), zRangeCanon: +zr.toFixed(2), noseZ: +((n[2] - (a[2] + c[2]) / 2) / h.s).toFixed(2) });
  }));
}
await b.close();

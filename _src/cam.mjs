// node cam.mjs <out-prefix> : the real camera path (getUserMedia) with a film fed to Chrome's fake camera, at phone and desktop size
import { chromium } from 'playwright-core';
const out = process.argv[2], film = process.argv[3] || '/tmp/vid/face.mjpeg', only = process.argv[4];
for (const [tag, w, h] of [['m', 390, 844], ['d', 1440, 900]]) { if (only && only !== tag) continue;
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-video-capture=' + film, '--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'] });
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, permissions: ['camera'] });
  const p = await c.newPage(); p.on('pageerror', (e) => console.log(tag, 'pageerror:', e.message));
  await p.goto('http://localhost:8765/try.html', { waitUntil: 'load' });
  await p.waitForFunction(() => !!window.__mirah, null, { timeout: 30000, polling: 200 });
  await p.click('#b-start'); await p.waitForTimeout(9000);
  await p.screenshot({ path: `${out}-${tag}-0.png` });
  await p.click('#rail [data-id=emerald]'); await p.waitForTimeout(9000);
  await p.click('#rail [data-id=drop]'); await p.waitForTimeout(12000);
  await p.screenshot({ path: `${out}-${tag}-1.png` });
  console.log(tag, await p.evaluate(() => { const m = window.__mirah; return JSON.stringify({ face: !!m.face, pose: !!m.pose, hair: !!m.hair, person: !!m.person, worn: Object.keys(m.worn), now: document.querySelector('#now').textContent, hint: document.querySelector('#hint').textContent, acts: [...document.querySelectorAll('.acts button')].filter((e) => e.offsetParent).map((e) => e.textContent.trim()) }); }));
  await b.close();
}

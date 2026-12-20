import { chromium } from 'playwright-core'; import fs from 'node:fs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 900, height: 900 } });
const items = [['ArmChair_01', 'chair', '-30deg 78deg auto'], ['carrot_cake', 'cake', '-25deg 62deg auto'], ['brass_diya_lantern', 'lantern', '-20deg 80deg auto']];
for (const [f, out, orbit] of items) {
  fs.writeFileSync('public/demo/_m/p.html', `<html><body style="margin:0;background:transparent"><script type="module" src="/vendor/model-viewer.min.js"></script><model-viewer id="m" src="/demo/_m/${f}.glb" camera-orbit="${orbit}" shadow-intensity="1.2" shadow-softness=".9" exposure="1.05" environment-image="neutral" style="width:900px;height:900px;background:transparent" interaction-prompt="none"></model-viewer></body></html>`);
  await p.goto('http://localhost:8790/demo/_m/p.html', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => document.getElementById('m')?.loaded, null, { timeout: 120000 });
  await p.waitForTimeout(1500);
  const data = await p.evaluate(async () => { const bl = await document.getElementById('m').toBlob({ mimeType: 'image/webp', qualityArgument: 0.9 }); return Array.from(new Uint8Array(await bl.arrayBuffer())); });
  fs.writeFileSync(`public/demo/${out}.webp`, Buffer.from(data)); console.log(out, data.length);
}
await b.close();

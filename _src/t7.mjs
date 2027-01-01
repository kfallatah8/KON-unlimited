// node t7.mjs <out-prefix> <piece ids comma> <source> [json opts]
//   source: a file in /tmp/vid (video) or /tmp/ph or an absolute image path
//   opts: { t:[seconds...], crop:'ear'|'neck'|'finger'|'wrist'|null, cm:12, w:1600, h:900, wait:2200, page:'try.html', cap:false, atmo:true, bare:false }
import { chromium } from 'playwright-core';
import fs from 'fs'; import path from 'path';
const [,, out, ids = 'hoop', source = 'face.webm', js = '{}'] = process.argv;
const o = { t: [1], crop: null, cm: 12, w: 1600, h: 900, wait: 2200, page: 'try.html', cap: false, atmo: true, ...JSON.parse(js) };
const isVid = /\.(webm|mp4)$/.test(source);
const file = path.isAbsolute(source) ? source : (isVid ? '/tmp/vid/' : '/tmp/ph/') + source;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'] });
const p = await b.newPage({ viewport: { width: o.w, height: o.h }, deviceScaleFactor: o.dsf || 1 }); if (o.log) p.on('console', (m) => console.log('LOG', m.type(), m.text().slice(0, 300)));
p.on('pageerror', (e) => console.log('pageerror:', e.message));
p.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !/GL Driver|xnnpack|gl_context|landmark_projection|inference_feedback/.test(m.text())) console.log('console:', m.text().slice(0, 300)); });
await p.route((u) => u.pathname.startsWith('/_t/'), (r) => r.fulfill({ path: file, contentType: isVid ? 'video/webm' : 'image/jpeg' }));
const list = ids.split(',');
await p.goto(`http://localhost:8765/${o.page}?p=${list[0]}${isVid ? '&video=/_t/x' + (o.live ? '' : '&paused') : ''}${o.debug ? '&debug' : ''}`, { waitUntil: 'load' });
await p.waitForFunction(() => !!window.__mirah, null, { timeout: 30000, polling: 200 });
await p.evaluate((a) => { window.__mirah.atmo = a.atmo; window.__mirah.dust = a.dust !== false; }, o);
if (isVid) { await p.click('#b-start'); await p.waitForTimeout(1500); }
else await p.evaluate(() => window.__mirah.photo('/_t/x'));
for (const id of list.slice(1)) await p.evaluate((id) => window.__mirah.toggle(id), id);
const shot = async (name) => {
  let clip;
  if (o.crop) {
    clip = await p.evaluate(({ slot, cm }) => {
      const m = window.__mirah, a = (m.anchors[slot] || [])[0]; if (!a) return null;
      const r = document.querySelector('#cv').getBoundingClientRect(), W = m.stage.W, H = m.stage.H, k = r.width / W, half = cm * m.stage.cm * k;
      return { x: Math.max(0, r.left + a[0] * k - half), y: Math.max(0, r.top + a[1] * k - half), width: half * 2, height: half * 2 };
    }, { slot: o.crop, cm: o.cm });
    if (clip) { clip.width = Math.min(clip.width, o.w - clip.x); clip.height = Math.min(clip.height, o.h - clip.y); }
  }
  await p.screenshot({ path: name, ...(clip ? { clip } : {}) });
};
let i = 0;
if (o.live) {      // the film plays: screenshots at the given seconds after start, nothing paused
  const t0 = Date.now();
  for (const t of o.t) {
    await p.waitForTimeout(Math.max(0, t * 1000 - (Date.now() - t0)));
    console.log(t, await p.evaluate(() => { const m = window.__mirah; return JSON.stringify({ face: !!m.face, hand: !!m.hand, pose: !!m.pose, hair: !!m.hair, person: !!m.person, dbg: m.dbg, k: +m.stage.k.toFixed(2), tf: document.querySelector('#cv').style.transform }); }));
    await shot(`${out}-${i}.png`); i++;
  }
  await b.close(); process.exit(0);
}
for (const t of (isVid ? o.t : [0])) {
  if (isVid) await p.evaluate((t) => window.__mirah.seek(t), t);
  await p.waitForFunction(() => !window.__mirah.busy, null, { timeout: 60000, polling: 200 }).catch(() => console.log('still busy'));
  await p.evaluate(() => { const m = window.__mirah; for (const k in m.worn) { m.worn[k].born = performance.now(); m.worn[k].dusted = false; } });
  await p.waitForTimeout(o.wait);
  if (o.occ) await p.evaluate(() => { const m = window.__mirah.stage.occMat; m.colorWrite = true; m.color.set(0xff2040); m.transparent = true; m.opacity = .45; m.needsUpdate = true; }), await p.waitForTimeout(500);
  if (o.noui) await p.evaluate(() => { const cv = document.querySelector('#cv'); document.querySelectorAll('body *').forEach((e) => { if (e !== cv && !e.contains(cv)) e.style.visibility = 'hidden'; }); });
  await p.evaluate((v) => { window.__mirah.bare = v; }, !!o.bare);
  console.log(t, await p.evaluate(() => { const m = window.__mirah; return JSON.stringify({ face: !!m.face, hand: !!m.hand, pose: !!m.pose, hair: !!m.hair, person: !!m.person, dbg: m.dbg, L: +m.light.L.toFixed(2), k: +m.stage.k.toFixed(2), src: [m.stage.W, m.stage.H] }); }));
  await shot(`${out}-${i}.png`);
  if (o.cap) {
    const b64 = await p.evaluate(async () => { const r = await window.__mirah.capture(); const a = new Uint8Array(await r.b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s) + '|' + r.w + 'x' + r.h; });
    const [d, dim] = b64.split('|'); fs.writeFileSync(`${out}-${i}-hi.jpg`, Buffer.from(d, 'base64')); console.log('capture', dim);
  }
  i++;
}
await b.close();

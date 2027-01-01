// node land27.mjs <catalogue photo> <face photo> <out-prefix> [clean cut png]  → the studio's piece tried on the face with the new engine
import { chromium } from 'playwright-core';
import fs from 'fs';
const [,, cat, face, out, cut] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto('http://localhost:8765/studio.html');
await p.setInputFiles('#file', cat); await p.waitForTimeout(2500);
console.log(await p.evaluate(() => document.querySelector('#guess').textContent));
await p.click('#b-try'); await p.waitForFunction(() => !!window.__mirah, null, { timeout: 30000, polling: 200 }); await p.waitForTimeout(800);
if (cut) {      // the studio's own cut of the original catalogue photo, kept from the first run
  const url = 'data:image/png;base64,' + fs.readFileSync(cut).toString('base64');
  console.log(await p.evaluate(async (url) => {
    const db = await new Promise((ok) => { const r = indexedDB.open('mirah', 1); r.onsuccess = () => ok(r.result); });
    const all = await new Promise((ok) => { const r = db.transaction('pieces').objectStore('pieces').getAll(); r.onsuccess = () => ok(r.result); });
    const rec = all[all.length - 1]; const old = JSON.stringify({ mm: rec.mm, at: rec.at, mode: rec.mode, type: rec.type, img: rec.img.map((s) => s.slice(0, 30)) });
    rec.img = [url]; rec.thumb = url;
    await new Promise((ok) => { const t = db.transaction('pieces', 'readwrite'); t.objectStore('pieces').put(rec); t.oncomplete = ok; });
    return old;
  }, url));
  await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => !!window.__mirah, null, { timeout: 30000, polling: 200 }); await p.waitForTimeout(800);
}
await p.evaluate(() => { window.__mirah.dust = false; });
const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#b-start-photo')]);
await fc.setFiles(face); await p.waitForFunction(() => !window.__mirah.busy, null, { timeout: 90000, polling: 200 }).catch(() => {}); await p.waitForTimeout(9000);
await p.screenshot({ path: out + '-ui.png' });
for (const [k, o] of [['after', { plain: 1 }], ['before', { plain: 1, bare: 1 }]]) {
  const b64 = await p.evaluate(async (o) => { const r = await window.__mirah.capture(o); const a = new Uint8Array(await r.b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s) + '|' + r.w + 'x' + r.h; }, o);
  const [d, dim] = b64.split('|'); fs.writeFileSync(`${out}-${k}.jpg`, Buffer.from(d, 'base64')); console.log(k, dim);
}
await b.close();

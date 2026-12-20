import { chromium } from 'playwright-core'; import fs from 'node:fs';
const BASE = process.env.BASE || 'http://localhost:8790';
const KEY = fs.readFileSync('/tmp/.ayan-admin', 'utf8').trim();
const SLUG = process.env.SLUG || 'kon-card-test';
const args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-video-capture=${process.env.CAM || '/tmp/cam-card.y4m'}`, '--autoplay-policy=no-user-gesture-required'];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args });
const log = m => console.log(new Date().toISOString().slice(11, 19), m);
const ctx = await b.newContext({ viewport: { width: 1360, height: 860 }, permissions: ['camera', 'clipboard-read', 'clipboard-write'] });
const p = await ctx.newPage();
p.on('console', m => { if (m.type() === 'error') log('console: ' + m.text().slice(0, 300)); });
p.on('pageerror', e => log('pageerror: ' + e.message));
const choose = async (sel, file) => { const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click(sel)]); await fc.setFiles(file); };
if (!process.env.VIEW_ONLY) {
  await p.goto(BASE + '/studio'); await p.fill('input[name=k]', KEY); await p.click('form button'); await p.waitForSelector('#new');
  log('logged in');
  await p.click('#new'); await p.fill('#nt', 'بطاقة كُن'); await p.fill('#nv', SLUG); await p.click('#mk');
  await p.waitForSelector('#tgt'); log('created');
  await choose('#tgt', 'assets/demo/card.jpg');
  await p.waitForSelector('.q b', { timeout: 120000 }); log('target: ' + await p.textContent('.q b'));
  await choose('[data-add=video]', 'assets/demo/card.mp4');
  await p.waitForSelector('.props', { timeout: 60000 }); log('video added');
  await p.click('#flat'); await p.fill('#ps', '1'); await p.dispatchEvent('#ps', 'input');
  await p.click('[data-tab=actions]'); await p.click('#adda'); await p.fill('[data-k=value]', '0562399592');
  await p.click('#adda'); await p.selectOption('.act:nth-of-type(2) [data-k=kind]', 'vcard').catch(() => p.selectOption('.act >> nth=1 >> [data-k=kind]', 'vcard'));
  await p.waitForTimeout(300);
  await p.click('[data-tab=text]'); await p.fill('#ti', 'بطاقة تتكلم عن صاحبها');
  await p.waitForTimeout(2500);
  await p.screenshot({ path: '/tmp/shots/studio-editor.png' });
  await p.click('#pub'); await p.waitForSelector('#qri', { timeout: 30000 }); log('published');
  await p.screenshot({ path: '/tmp/shots/studio-share.png' });
}
// viewer on phone size
const ph = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, permissions: ['camera'], userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1' });
const v = await ph.newPage();
v.on('console', m => { if (['error', 'warning'].includes(m.type())) log('viewer: ' + m.text().slice(0, 300)); });
v.on('pageerror', e => log('viewer pageerror: ' + e.message));
await v.goto(BASE + '/x/' + SLUG + '?s=test'); await v.waitForSelector('#go', { timeout: 30000 }); await v.waitForTimeout(1200);
await v.screenshot({ path: '/tmp/shots/viewer-intro.png' }); log('intro shown');
await v.click('#go');
try { await v.waitForSelector('.reticle.gone', { timeout: 60000 }); log('TARGET FOUND'); } catch { log('target NOT found'); }
await v.waitForTimeout(2500);
await v.screenshot({ path: '/tmp/shots/viewer-found.png' });
await b.close();

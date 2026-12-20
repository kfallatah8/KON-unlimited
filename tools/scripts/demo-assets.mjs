import { chromium } from 'playwright-core';
import fs from 'node:fs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ deviceScaleFactor: 1 });
const css = fs.readFileSync('public/base.css', 'utf8').replace(/url\(\/fonts\//g, 'url(file://' + process.cwd() + '/public/fonts/');
const coal = 'file://' + process.cwd() + '/assets/demo/coal.webp', pearl = 'file://' + process.cwd() + '/assets/demo/pearl.webp';
async function shot(html, w, h, out) {
  await p.setViewportSize({ width: w, height: h });
  fs.writeFileSync('/tmp/demo-page.html', `<html dir="rtl"><head><style>${css} html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:transparent!important}</style></head><body>${html}</body></html>`);
  await p.goto('file:///tmp/demo-page.html', { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: out, type: out.endsWith('png') ? 'png' : 'jpeg', quality: out.endsWith('png') ? undefined : 92, omitBackground: out.endsWith('png') });
}
// 1. KON card front (coal & pearl), 90x50 ratio
await shot(`<div style="position:relative;width:1620px;height:900px;background:url(${pearl}) center/cover">
  <div style="position:absolute;inset:0;background:url(${coal}) center/cover;clip-path:polygon(0 0,58% 0,40% 100%,0 100%)"></div>
  <div style="position:absolute;left:0;top:0;bottom:0;width:58%;display:flex;align-items:center;justify-content:center"></div>
  <div style="position:absolute;right:31%;top:130px;font-family:'Readex Pro';font-weight:600;font-size:400px;line-height:1;color:#0A1314;mix-blend-mode:normal">كُن</div>
  <div style="position:absolute;left:90px;bottom:90px;font-family:'Readex Pro';font-size:34px;letter-spacing:12px;color:#F3EEE4">KON UNLIMITED</div>
  <div style="position:absolute;right:90px;bottom:84px;text-align:right;font-family:'IBM Plex Sans Arabic';color:#0A1314"><div style="font-size:44px;font-weight:600">خالد عبدالرحمن</div><div style="font-size:30px;color:#5d6668">مطوّر أعمال</div></div>
  <div style="position:absolute;right:90px;top:84px;font-family:'Readex Pro';font-size:24px;letter-spacing:6px;color:#5d6668">ANY CHALLENGE · ANY WAY · ANYWHERE</div>
</div>`, 1620, 900, 'assets/demo/card.jpg');
// 2. glasses PNG (transparent), front view
await shot(`<svg width="1200" height="420" viewBox="0 0 1200 420" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2b2c" stop-opacity=".92"/><stop offset="1" stop-color="#3a4a45" stop-opacity=".78"/></linearGradient>
 <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4E3B5"/><stop offset=".5" stop-color="#C9A65E"/><stop offset="1" stop-color="#8E6E2F"/></linearGradient>
 <linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
 <path d="M40 150 L120 140" stroke="url(#g)" stroke-width="14" stroke-linecap="round"/><path d="M1160 150 L1080 140" stroke="url(#g)" stroke-width="14" stroke-linecap="round"/>
 <g><path d="M120 120 Q125 90 170 88 L470 88 Q520 90 525 140 L515 230 Q500 330 390 335 L250 335 Q140 330 128 230 Z" fill="url(#l)" stroke="url(#g)" stroke-width="12"/>
 <path d="M150 115 L300 110 L210 300 Q150 280 145 220Z" fill="url(#s)"/></g>
 <g transform="translate(1200,0) scale(-1,1)"><path d="M120 120 Q125 90 170 88 L470 88 Q520 90 525 140 L515 230 Q500 330 390 335 L250 335 Q140 330 128 230 Z" fill="url(#l)" stroke="url(#g)" stroke-width="12"/>
 <path d="M150 115 L300 110 L210 300 Q150 280 145 220Z" fill="url(#s)"/></g>
 <path d="M525 140 Q600 105 675 140" fill="none" stroke="url(#g)" stroke-width="12"/>
</svg>`, 1200, 420, 'assets/demo/glasses.png');
await b.close(); console.log('ok');

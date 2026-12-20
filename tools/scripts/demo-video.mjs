import { chromium } from 'playwright-core'; import fs from 'node:fs'; import { execSync } from 'node:child_process';
const W = 960, H = 540, FPS = 24, SEC = 7;
const css = fs.readFileSync('public/base.css', 'utf8').replace(/url\(\/fonts\//g, 'url(file://' + process.cwd() + '/public/fonts/');
fs.writeFileSync('/tmp/vid.html', `<html dir="rtl"><head><style>${css}
html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#010D0F}
.l{position:absolute;left:50%;transform:translateX(-50%);font-family:'Readex Pro';color:#F3EEE4;white-space:nowrap}
#a,#b,#c{top:150px;font-size:64px;font-weight:400}
#k{top:118px;font-size:190px;font-weight:600;color:#D6C08F}
#s{top:400px;font-size:20px;letter-spacing:7px;color:rgba(243,238,228,.7);font-family:'Readex Pro'}
#line{position:absolute;top:${H / 2}px;left:50%;height:1px;background:linear-gradient(90deg,transparent,#D6C08F,transparent);transform:translateX(-50%)}
#glow{position:absolute;inset:0;background:radial-gradient(60% 55% at 50% 45%,rgba(18,165,150,.28),transparent 70%)}
</style></head><body><div id="glow"></div><div id="line"></div><div class="l" id="a">أي تحدي</div><div class="l" id="b">أي طريقة</div><div class="l" id="c">أي مكان</div><div class="l" id="k">كُن</div><div class="l" id="s">ANY CHALLENGE · ANY WAY · ANYWHERE</div>
<script>
const e=(x)=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
function seg(t,a,b){const f=e((t-a)/0.45), o=1-e((t-b)/0.45); return Math.min(f,o);}
window.draw=t=>{
 const L=document.getElementById('line'); L.style.width=(e(t/1.2)*700)+'px'; L.style.opacity=t>5?Math.max(0,1-(t-5)*2):1; L.style.top=(${H / 2}+ (t>5? (t-5)*60:0))+'px';
 [['a',0.5,1.9],['b',1.9,3.3],['c',3.3,4.7]].forEach(([id,a,b])=>{const v=seg(t,a,b);const el=document.getElementById(id);el.style.opacity=v;el.style.transform='translateX(-50%) translateY('+((1-v)*18)+'px)';el.style.filter='blur('+((1-v)*6)+'px)';});
 const k=e((t-4.9)/0.9); const K=document.getElementById('k'); K.style.opacity=k; K.style.transform='translateX(-50%) scale('+(0.92+0.08*k)+')';
 const s=e((t-5.6)/0.8); const S=document.getElementById('s'); S.style.opacity=s;
 document.getElementById('glow').style.opacity=0.5+0.5*Math.sin(t*0.9);
};</script></body></html>`);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: W, height: H } });
await p.goto('file:///tmp/vid.html'); await p.evaluate(() => document.fonts.ready);
fs.rmSync('/tmp/frames', { recursive: true, force: true }); fs.mkdirSync('/tmp/frames');
for (let i = 0; i < FPS * SEC; i++) { await p.evaluate(t => window.draw(t), i / FPS); await p.screenshot({ path: `/tmp/frames/f${String(i).padStart(4, '0')}.png` }); }
await b.close();
execSync(`ffmpeg -y -loglevel error -framerate ${FPS} -i /tmp/frames/f%04d.png -c:v libx264 -pix_fmt yuv420p -profile:v main -crf 22 -movflags +faststart assets/demo/card.mp4`);
console.log(fs.statSync('assets/demo/card.mp4').size);

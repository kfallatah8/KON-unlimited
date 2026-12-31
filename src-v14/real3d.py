# adds «من المجسم إلى الواقع» link on the client intro (idempotent, marker kon-real-3d)
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
s = open(p, encoding='utf-8').read()
if 'kon-real-3d' in s: print('already'); sys.exit()
a = '<button class="btn big" id="spFree">استكشف بنفسك</button></div>'
assert s.count(a) == 1
s = s.replace(a, a + '<a class="sp-real" id="spReal" href="https://kon-atlas.vercel.app/reality/" target="_blank" rel="noopener"><span class="sp-real-pic"></span><span><b>شاهدها واقعية</b><small>من المجسم إلى حجر وخشب وضوء</small></span></a>')
css = '<style id="kon-real-3d">.sp-real{display:flex;align-items:center;gap:12px;margin:14px auto 0;max-width:340px;padding:10px 14px;border-radius:16px;border:1px solid rgba(220,198,148,.5);background:rgba(3,30,33,.55);color:#f1e3bb;text-decoration:none;text-align:start}.sp-real b{display:block;font-size:15px}.sp-real small{display:block;font-size:13px;color:#c9e0db}.sp-real-pic{width:52px;height:52px;border-radius:10px;flex-shrink:0;background:url(https://kon-atlas.vercel.app/reality/media/thumb.webp) center/cover}</style>'
s = s.replace('</head>', css + '</head>', 1)
open(p, 'w', encoding='utf-8').write(s); print('ok')

# KON Royal layer for the 3D viewer (2026-12-31). Run on the built index.html: python3 -I src-v14/royal3d.py index.html
import sys, re
p = sys.argv[1]; s = open(p, encoding='utf8').read()
if 'kon-royal-3d' in s: sys.exit('already royal')
F = 'unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC,U+200C-200E'
L = 'unicode-range:U+0000-00FF,U+2000-206F,U+20AC'
css = f"""
/* kon-royal-3d: royal teal stage, cream actions, self-hosted fonts */
@font-face{{font-family:'IBM Plex Sans Arabic';font-weight:300 400;font-display:swap;src:url(/assets/fonts/ibm-plex-sans-arabic-arabic-00b30d.woff2) format('woff2');{F}}}
@font-face{{font-family:'IBM Plex Sans Arabic';font-weight:500 700;font-display:swap;src:url(/assets/fonts/ibm-plex-sans-arabic-arabic-32d758.woff2) format('woff2');{F}}}
@font-face{{font-family:'IBM Plex Sans Arabic';font-weight:300 400;font-display:swap;src:url(/assets/fonts/ibm-plex-sans-arabic-latin-b9f686.woff2) format('woff2');{L}}}
@font-face{{font-family:'IBM Plex Sans Arabic';font-weight:500 700;font-display:swap;src:url(/assets/fonts/ibm-plex-sans-arabic-latin-0b17f1.woff2) format('woff2');{L}}}
@font-face{{font-family:'KNaskh';font-weight:400 700;font-display:swap;src:url(/assets/fonts/naskh-arabic.woff2) format('woff2');{F}}}
body.client{{--stage:#03191c;--ink-s:#f2faf7;--mut14:#c9e0db;--glass:rgba(3,30,33,.8);--glass-line:rgba(220,198,148,.22);--acc:#dcc694;--acc2:#f1e3bb;--brass:#dcc694;--brass2:#f1e3bb;background:#03191c}}
body.client .stage,body.client .stage.eve{{background:radial-gradient(90% 70% at 50% 44%,#0f4a4c 0%,#06292d 58%,#021417 100%)}}
body.client .cact .btn.gold,body.client .sc .btn.pri,body.client .rs-card .btn.gold,body.client .rnudge .btn.gold,body.client .twcard .btn.gold{{background:#f1e3bb;color:#04262a;box-shadow:0 12px 30px -14px rgba(241,227,187,.5)}}
body.client .lab{{background:rgba(3,30,33,.82)}}
body.client .lab.sel{{background:#f1e3bb;color:#04262a}}
body.client .sc h1,body.client .sc h2,body.client .cid b{{font-family:'KNaskh','IBM Plex Sans Arabic',serif;font-weight:600;letter-spacing:0}}
body.client .cid .cf,body.client .lab small{{font-size:12.5px}}
"""
i = s.index('</style>'); s = s[:i] + css + s[i:]
s = re.sub(r'<link href="https://fonts.googleapis.com[^>]*>', '<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/ibm-plex-sans-arabic-arabic-00b30d.woff2" crossorigin>', s, 1)
s = s.replace('<link rel="preconnect" href="https://fonts.googleapis.com">', '', 1)
s = s.replace("g.addColorStop(0,'#33343a'); g.addColorStop(.45,'#1c1d21'); g.addColorStop(1,'#0b0c0e')", "g.addColorStop(0,'#14555a'); g.addColorStop(.45,'#07313a'); g.addColorStop(1,'#021417')")
s = s.replace("scene.fog.color.set('#0f1012')", "scene.fog.color.set('#04262a')")
s = s.replace('<meta name="theme-color" content="#101114">', '<meta name="theme-color" content="#03191c">')
# real furniture and the HDR (3.7 MB) wait until the first view is on screen
s = s.replace('realAssign(); rfApply(); }', 'realAssign(); setTimeout(rfApply, window.__rf0 ? 0 : (window.__rf0 = 1, 1400)); }', 1)
open(p, 'w', encoding='utf8').write(s); print('royal ok', len(s))

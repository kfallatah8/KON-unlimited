# مصاغ MASAGH — KON jewellery marketing platform (preview)

Static site (no build step): site/index.html + app.css + app.js + data.js + img/.
- data.js: houses (fictional examples), 15 pieces, gold day rate (RATE), recipients, occasions, styles, guides.
- app.js: hash router (#/, #/for concierge, #/picks, #/shop?q=, #/p/<id>, #/try/<id>, #/hint/<id>, #/family/<id>,
  #/size, #/me, #/bag, #/checkout, #/order/<no>, #/houses, #/join, #/house dashboard, #/kon, #/guide/<slug>).
  State in localStorage key masagh.v1 (bag, saved, people, orders, prof, apps). No backend yet.
- render/scene.py: Blender (bpy 5.3 in /tmp/bvenv, `python3.13 -m venv /tmp/bvenv && /tmp/bvenv/bin/pip install bpy`) procedural
  pieces at real size + Poly Haven CC0 HDRI brown_photostudio_02 (env HDRI=/tmp/studio2.hdr).
  `python scene.py all out 64 1000` (≈2.5 min/piece on 4 cores); `CUT=1 python scene.py all cut 24 560` = transparent try-on cutouts.
  `python3 render/process.py out cut site/img` → jpg (1000/600) + hero.jpg + og.jpg + cut/*.webp.
- Deploy: orphan branch kon-masagh of kfallatah8/KON-unlimited (site/ contents at root), Vercel project kon-masagh
  prj_eZ6POOuHbZZtHHfOjNZhUztXvcmW, create_deployment gitSource {type github, repoId 1425514026, ref kon-masagh} target production.

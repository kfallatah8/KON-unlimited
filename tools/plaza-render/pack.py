"""python3 pack.py <day|eve> [srcdir]: turn the bake output into the web files under site/plaza-3d/<mode>/"""
import json, os, shutil, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
mode = sys.argv[1]; src = sys.argv[2] if len(sys.argv) > 2 else f'/home/user/plaza-render/bake-{mode}/'; dst = f'/home/user/atlas/site/plaza-3d/{mode}/'; os.makedirs(dst, exist_ok=True)
info = json.load(open(src + 'info.json'))
for n in info['atlas']:
    im = Image.open(src + n + '.png').convert('RGB'); im.save(dst + n + '.webp', quality=86, method=5)
    s = max(512, min(2048, im.width // 2)) if im.width > 1024 else im.width; im.resize((s, s), Image.LANCZOS).save(dst + n + '-s.webp', quality=84, method=5)
Image.open(src + 'sky.png').convert('RGB').save(dst + 'sky.jpg', quality=88)
for f in os.listdir(src):
    if f.startswith('bb-'): Image.open(src + f).save(dst + f[:-4] + '.webp', quality=88, method=5)
shutil.copy(src + 'plaza.glb', dst + 'plaza.glb'); json.dump(info, open(dst + 'info.json', 'w'), separators=(',', ':'))
for f in sorted(os.listdir(dst)): print(f, os.path.getsize(dst + f) // 1024, 'KB')

# Round 26: encode the 36 spin frames (/tmp/sp/sNN.png, crops of the 2560x1440 still) for the live diamond.
# Each frame gets a feathered alpha edge so it melts into the still, and a list of its brightest facet
# glints (local maxima) so the page can light a small star exactly where the cut catches the light.
import sys, os, json
from PIL import Image, ImageFilter, ImageChops
src = sys.argv[1] if len(sys.argv) > 1 else '/tmp/sp'
dst = sys.argv[2] if len(sys.argv) > 2 else 'public/hero/spin'
N = 36
CROP = [896, 403, 768, 504]  # x, y, w, h in the 2560x1440 still: BORDER 0.35..0.65, 0.37..0.72
os.makedirs(dst, exist_ok=True)
W, H = CROP[2], CROP[3]
F = 44  # feather, px
mask = Image.new('L', (W, H), 0)
inner = Image.new('L', (W - 2 * F, H - 2 * F), 255)
mask.paste(inner, (F, F))
mask = mask.filter(ImageFilter.GaussianBlur(F / 2.2))
glints, total = [], 0
for i in range(N):
    im = Image.open(f'{src}/s{i:02d}.png').convert('RGB')
    assert im.size == (W, H), (i, im.size)
    rgba = im.copy(); rgba.putalpha(mask)
    p = f'{dst}/s{i:02d}.webp'
    rgba.save(p, quality=84, method=6, alpha_quality=60)
    total += os.path.getsize(p)
    # glints: bright, small hot spots. Blur a little, take local maxima above a high threshold, keep 7
    L = im.convert('L').filter(ImageFilter.GaussianBlur(1.5))
    mx = L.filter(ImageFilter.MaxFilter(17))
    px, pm = L.load(), mx.load()
    pts = []
    for y in range(F, H - F, 2):
        for x in range(F, W - F, 2):
            v = px[x, y]
            if v >= 200 and v == pm[x, y]:
                pts.append((v, x, y))
    pts.sort(reverse=True)
    keep = []
    for v, x, y in pts:
        if all((x - a) ** 2 + (y - b) ** 2 > 40 ** 2 for _, a, b in keep):
            keep.append((v, x, y))
        if len(keep) == 7: break
    glints.append([[x, y, round(v / 255, 2)] for v, x, y in keep])
json.dump({'n': N, 'deg': 45, 'crop': CROP, 'base': [2560, 1440], 'glints': glints},
          open(f'{dst}/spin.json', 'w'), separators=(',', ':'))
print('frames', N, 'total', total // 1024, 'KB', 'glints/frame', sum(map(len, glints)) / N)

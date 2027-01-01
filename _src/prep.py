# Prepare demo try-on pieces from the مصاغ studio cutouts: strip baked floor shadow, crop, split pairs.
import sys, json
from PIL import Image
import numpy as np
SRC = '/mnt/project-files/kon-masagh/site/img/cut/'
OUT = sys.argv[1]
def clean(im):
    a = np.array(im.convert('RGBA')).astype(np.float32)
    lum = a[..., :3].mean(-1)
    shadow = (lum < 70) & (a[..., 3] < 235)
    a[..., 3] = np.where(shadow, a[..., 3] * 0.0, a[..., 3])
    a[..., 3] = np.where(a[..., 3] < 18, 0, a[..., 3])
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))
def crop(im, pad=6):
    bb = im.split()[-1].point(lambda v: 255 if v > 20 else 0).getbbox()
    x0, y0, x1, y1 = bb
    return im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))
def split(im):
    a = np.array(im)[..., 3].astype(np.float32)
    col = a.sum(0); w = len(col)
    lo, hi = int(w * .3), int(w * .7)
    c = lo + int(np.argmin(col[lo:hi]))
    return crop(im.crop((0, 0, c, im.height))), crop(im.crop((c, 0, w, im.height)))
pieces = [
  # id, src, type, name, mode, mm (real width of one piece), metal
  ('hoop', 'p03', 'earrings', 'مدار', 'drop', 24, 'ذهب أصفر 18'),
  ('pearl', 'p04', 'earrings', 'صباح', 'stud', 9, 'لؤلؤ أكويا'),
  ('emerald', 'p14', 'earrings', 'زمرد', 'drop', 14, 'ذهب 18 وزمرد'),
  ('drop', 'p05', 'necklace', 'قطرة', 'chain', 420, 'ذهب 18 وألماس'),
  ('name', 'p15', 'necklace', 'حرف', 'chain', 400, 'ذهب وردي 18'),
  ('solitaire', 'p02', 'ring', 'وعد', 'ring', 21, 'ذهب أبيض 18 وألماس'),
  ('rawda', 'p09', 'ring', 'روضة', 'ring', 22, 'ذهب 18 وزمرد'),
  ('signet', 'p07', 'ring', 'ختم', 'ring', 23, 'فضة وعقيق'),
  ('bangle', 'p01', 'bracelet', 'ندى', 'bangle', 66, 'ذهب أصفر 18'),
  ('tennis', 'p06', 'bracelet', 'سلسال الضوء', 'bangle', 62, 'ذهب أبيض وألماس'),
]
meta = []
for pid, src, typ, name, mode, mm, metal in pieces:
    im = crop(clean(Image.open(SRC + src + '.webp')))
    rec = dict(id=pid, type=typ, name=name, mode=mode, mm=mm, metal=metal)
    if typ == 'earrings':
        l, r = split(im)
        l.save(f'{OUT}/{pid}-l.webp', quality=90); r.save(f'{OUT}/{pid}-r.webp', quality=90)
        rec['img'] = [f'p/{pid}-l.webp', f'p/{pid}-r.webp']
    else:
        im.save(f'{OUT}/{pid}.webp', quality=90); rec['img'] = [f'p/{pid}.webp']
    thumb = im.copy(); thumb.thumbnail((240, 240)); thumb.save(f'{OUT}/{pid}-t.webp', quality=85)
    rec['thumb'] = f'p/{pid}-t.webp'
    meta.append(rec)
open(OUT + '/../pieces.js', 'w').write('window.MIRAH_PIECES=' + json.dumps(meta, ensure_ascii=False) + ';\n')
print(len(meta))

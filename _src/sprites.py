"""مِرآة كُن v6 — turn the Blender try-on renders into web sprites + pieces.js.
Usage: python3 -I sprites.py <render_dir> <site_dir>
For each view: crop to the piece (plus its shadow), WebP with alpha, physical width in mm, anchor point,
and the brightest points (for the sparkle of stones)."""
import json, os, sys
import numpy as np
from PIL import Image

SRC, SITE = sys.argv[1], sys.argv[2]
OUT = os.path.join(SITE, 's'); os.makedirs(OUT, exist_ok=True)
META = json.load(open(os.path.join(SRC, 'meta.json')))

CAT = [
    dict(id='hoop', type='earrings', name='مدار', mode='drop', metal='ذهب أصفر 18', thumb='p/hoop-t.webp', spark=0),
    dict(id='pearl', type='earrings', name='صباح', mode='stud', metal='لؤلؤ أكويا', thumb='p/pearl-t.webp', spark=0),
    dict(id='emerald', type='earrings', name='زمرد', mode='drop', metal='ذهب 18 وزمرد', thumb='p/emerald-t.webp', spark=2),
    dict(id='drop', type='necklace', name='قطرة', mode='pendant', len=420, metal='ذهب 18 وألماس', thumb='p/drop-t.webp', spark=4),
    dict(id='name', type='necklace', name='حرف', mode='inline', len=400, metal='ذهب أصفر 18', thumb='s/name-t.webp', spark=0),
    dict(id='solitaire', type='ring', name='وعد', mode='ring', metal='ذهب أبيض 18 وألماس', thumb='p/solitaire-t.webp', spark=4),
    dict(id='rawda', type='ring', name='روضة', mode='ring', metal='ذهب 18 وزمرد', thumb='p/rawda-t.webp', spark=3),
    dict(id='signet', type='ring', name='ختم', mode='ring', metal='فضة وعقيق', thumb='p/signet-t.webp', spark=0),
    dict(id='bangle', type='bracelet', name='ندى', mode='bangle', metal='ذهب أصفر 18', thumb='p/bangle-t.webp', spark=1),
    dict(id='tennis', type='bracelet', name='سلسال الضوء', mode='bangle', metal='ذهب أبيض وألماس', thumb='p/tennis-t.webp', spark=6),
]


def load(name):
    return np.asarray(Image.open(os.path.join(SRC, name + '.png')).convert('RGBA')).astype(np.float32)


def bbox(a, thr):
    ys, xs = np.where(a > thr)
    if not len(xs): return None
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def sparks(rgba, n):
    """Brightest separated points of the piece, as fractions of the crop."""
    if not n: return []
    lum = (0.299 * rgba[..., 0] + 0.587 * rgba[..., 1] + 0.114 * rgba[..., 2]) * (rgba[..., 3] > 200)
    h, w = lum.shape; pts = []
    work = lum.copy(); rad = max(4, int(min(h, w) * 0.09))
    for _ in range(n):
        i = int(work.argmax()); y, x = divmod(i, w)
        if work[y, x] < 215: break
        pts.append([round(x / w, 3), round(y / h, 3)])
        work[max(0, y - rad):y + rad, max(0, x - rad):x + rad] = 0
    return pts


def save(arr, path, q=90):
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA').save(path, 'WEBP', quality=q, method=6, alpha_quality=92)


def view(pid, key, m, spark):
    im = load(f'{pid}-{key}')
    H, W = im.shape[:2]
    sh = None
    if os.path.exists(os.path.join(SRC, f'{pid}-{key}-sh.png')):
        s = Image.open(os.path.join(SRC, f'{pid}-{key}-sh.png')).convert('RGBA').resize((W, H), Image.BILINEAR)
        sh = np.asarray(s).astype(np.float32)[..., 3]
    b = bbox(im[..., 3], 6)
    if sh is not None:
        b2 = bbox(sh, 40)
        if b2: b = (min(b[0], b2[0]), min(b[1], b2[1]), max(b[2], b2[2]), max(b[3], b2[3]))
    x0, y0, x1, y1 = max(0, b[0] - 3), max(0, b[1] - 3), min(W, b[2] + 3), min(H, b[3] + 3)
    crop = im[y0:y1, x0:x1]
    name = f'{pid}-{key}.webp'
    save(crop, os.path.join(OUT, name))
    v = dict(a=m['a'], src='s/' + name, mm=round((x1 - x0) / W * m['scale_cm'] * 10, 2), r=round((y1 - y0) / (x1 - x0), 4),
             ax=round((m['u'] * W - x0) / (x1 - x0), 4), ay=round((m['v'] * H - y0) / (y1 - y0), 4))
    if 'limb_cm' in m: v['limb'] = round(m['limb_cm'] * 10, 2)
    if sh is not None:
        c = sh[y0:y1, x0:x1]
        small = Image.fromarray(np.dstack([np.zeros_like(c)] * 3 + [c]).astype(np.uint8), 'RGBA').resize((max(2, (x1 - x0) // 2), max(2, (y1 - y0) // 2)), Image.BILINEAR)
        small.save(os.path.join(OUT, f'{pid}-{key}-sh.webp'), 'WEBP', quality=50, method=6, alpha_quality=70)
        v['sh'] = f's/{pid}-{key}-sh.webp'
    sp = sparks(crop, spark)
    if sp: v['sp'] = sp
    return v


pieces = []
for c in CAT:
    pid = c['id']; m = META[pid]; p = {k: v for k, v in c.items() if k != 'spark'}
    if c['type'] == 'necklace':
        ch = load(f'{pid}-chain'); H, W = ch.shape[:2]
        mc = m['chain']; per_px = mc['period_cm'] / mc['scale_cm'] * W
        xa = int(round(W / 2 - per_px)); xb = int(round(W / 2 + per_px))       # exactly two periods = seamless tile
        bb = bbox(ch[..., 3], 6); y0, y1 = max(0, bb[1] - 1), min(H, bb[3] + 1)
        tile = ch[y0:y1, xa:xb]
        save(tile, os.path.join(OUT, f'{pid}-chain.webp'), 92)
        p['chain'] = dict(src=f's/{pid}-chain.webp', mm=round((xb - xa) / W * mc['scale_cm'] * 10, 3), h=round((y1 - y0) / W * mc['scale_cm'] * 10, 3))
        p['pendant'] = view(pid, 'pendant', m['pendant'], c['spark'])
    else:
        vs = [view(pid, k, mv, c['spark']) for k, mv in m.items()]
        p['views'] = sorted(vs, key=lambda v: v['a'])
    pieces.append(p)

THUMB = dict(hoop='yp60', pearl='yp30', emerald='yp40', solitaire='rp0', rawda='rp0', signet='rp0', bangle='rp0', tennis='rp0')
for p in pieces:
    pid = p['id']
    if pid in THUMB:
        im = Image.open(os.path.join(OUT, f'{pid}-{THUMB[pid]}.webp')).convert('RGBA')
    else:
        im = Image.open(os.path.join(OUT, f'{pid}-pendant.webp')).convert('RGBA')
    bb = im.getbbox(); im = im.crop(bb); im.thumbnail((300, 300), Image.LANCZOS)
    cv = Image.new('RGBA', (360, 360), (0, 0, 0, 0)); cv.paste(im, ((360 - im.width) // 2, (360 - im.height) // 2), im)
    cv.save(os.path.join(OUT, f'{pid}-t.webp'), 'WEBP', quality=90, method=6); p['thumb'] = f's/{pid}-t.webp'
open(os.path.join(SITE, 'pieces.js'), 'w').write('window.MIRAH_PIECES=' + json.dumps(pieces, ensure_ascii=False, separators=(',', ':')) + ';\n')
tot = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
print(len(os.listdir(OUT)), 'sprites', round(tot / 1024), 'KB')

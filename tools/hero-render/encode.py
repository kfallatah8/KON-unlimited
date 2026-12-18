# Encode the renders in /tmp/hr for the site: public/hero/*.avif|webp
import sys, os
from PIL import Image
dst = sys.argv[1] if len(sys.argv) > 1 else 'public/hero'
src = sys.argv[2] if len(sys.argv) > 2 else '/tmp/hr'  # round 21: /tmp/mo holds desk.png = the diamond the coal became
os.makedirs(dst, exist_ok=True)
def enc(name, sizes, alpha=False, avif=True):
    im = Image.open(f'{src}/{name}.png')
    im = im.convert('RGBA' if alpha else 'RGB')
    if alpha:  # trim to the object, then centre it in a square with a little air
        bb = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
        im = im.crop(bb); side = int(max(im.size) * 1.12)
        sq = Image.new('RGBA', (side, side)); sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2)); im = sq
    for w in sizes:
        h = round(im.height * w / im.width)
        r = im.resize((w, h), Image.LANCZOS)
        tag = f'{name}-{w}' if not alpha else f'tier-{name}'
        r.save(f'{dst}/{tag}.webp', quality=82, method=6)
        if avif: r.save(f'{dst}/{tag}.avif', quality=58, speed=4)
        print(tag, os.path.getsize(f'{dst}/{tag}.webp') // 1024, 'KB webp')
if os.path.exists(f'{src}/desk.png'): enc('desk', [3840, 2880, 1920])
if os.path.exists(f'{src}/phone.png'): enc('phone', [1440, 1080])
for t in ('rough', 'half', 'cut'):
    if os.path.exists(f'{src}/{t}.png'): enc(t, [600], alpha=True, avif=False)

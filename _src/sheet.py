import sys
from PIL import Image
out, cols, maxw = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
ims = [Image.open(f).convert('RGB') for f in sys.argv[4:]]
w = max(i.width for i in ims); h = max(i.height for i in ims); rows = (len(ims) + cols - 1) // cols
s = Image.new('RGB', (w * cols, h * rows), (20, 20, 20))
for k, im in enumerate(ims): s.paste(im, ((k % cols) * w, (k // cols) * h))
s.thumbnail((maxw, maxw * 2)); s.save(out); print(out, s.size)

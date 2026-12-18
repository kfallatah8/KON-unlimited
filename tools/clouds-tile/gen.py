# Tileable cloud layers for the elite dark glass background (spectral synthesis = seamless in x and y).
# White mist with alpha = density, so CSS can tint and fade it. Usage: python gen.py <outdir>
import sys, numpy as np
from PIL import Image
out = sys.argv[1] if len(sys.argv) > 1 else '.'
def fbm(w, h, beta, seed, lo=0, sy=1.0):
    r = np.random.default_rng(seed)
    fx = np.fft.fftfreq(w)[None, :]; fy = np.fft.fftfreq(h)[:, None] * (h / w) * sy
    f = np.sqrt(fx ** 2 + fy ** 2); f[0, 0] = 1
    amp = f ** (-beta); amp[f < lo] = 0; amp[0, 0] = 0
    ph = np.exp(2j * np.pi * r.random((h, w)))
    n = np.real(np.fft.ifft2(amp * ph))
    n = (n - n.mean()) / n.std()
    return n
def layer(name, w, h, beta, seed, cover, soft, gamma, stretch=1.0):
    n = fbm(w, h, beta, seed, lo=1.5 / w, sy=stretch)
    # a slower shape decides where the banks sit; detail rides on it (low frequencies cut so no single blob)
    big = fbm(w, h, 2.6, seed + 7, lo=2.5 / w, sy=stretch)
    d = 0.7 * n + 0.55 * big
    a = np.clip((d - cover) / soft, 0, 1) ** gamma
    # soft vertical falloff inside the tile keeps the banks horizontal, like a real cloud deck
    img = np.zeros((h, w, 4), np.uint8); img[..., :3] = 255; img[..., 3] = (a * 255).astype(np.uint8)
    Image.fromarray(img, 'RGBA').save(f'{out}/{name}.webp', quality=78, method=6)
    print(name, w, h, round(float(a.mean()), 3))
layer('mist-far', 2048, 1024, 2.1, 11, -0.35, 2.2, 1.4, stretch=2.2)
layer('mist-near', 2048, 1024, 1.8, 23, 0.1, 1.8, 1.7, stretch=1.6)

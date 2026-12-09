import os
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps
from rembg import remove, new_session

W, H = 1200, 1500
SRC, OUT = 'public/images', 'public/images/pro'
os.makedirs(OUT, exist_ok=True)
session = new_session('isnet-general-use')

def load(n):
    for ext in ('jpg', 'jpeg', 'png'):
        p = f'{SRC}/{n}.{ext}'
        if os.path.exists(p):
            return Image.open(p).convert('RGB')

def cutout(img):
    return remove(img, session=session, post_process_mask=True).convert('RGBA')

def trim(im):
    a = im.getchannel('A').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    im = im.copy()
    im.putalpha(a)
    return im.crop(a.point(lambda v: 255 if v > 20 else 0).getbbox())

def backdrop():
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    t = (y / H)[..., None]
    bg = np.array([34, 6, 12], np.float32) * (1 - t) + np.array([78, 14, 28], np.float32) * t
    d = np.sqrt(((x - W / 2) / (W * 0.62)) ** 2 + ((y - H * 0.42) / (H * 0.5)) ** 2)
    bg = bg + (np.clip(1 - d, 0, 1)[..., None] ** 2) * np.array([120, 40, 55], np.float32)
    fy = np.clip((y - H * 0.72) / (H * 0.28), 0, 1)[..., None]
    bg = bg + fy * np.array([34, 18, 16], np.float32)
    v = np.clip(((x - W / 2) / (W * 0.75)) ** 2 + ((y - H / 2) / (H * 0.75)) ** 2, 0, 1)[..., None]
    bg = bg * (1 - 0.35 * v)
    return Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).convert('RGBA')

def compose(prod, name):
    prod = trim(prod)
    s = min(780 / prod.width, 900 / prod.height, 2.5)
    prod = prod.resize((int(prod.width * s), int(prod.height * s)), Image.LANCZOS)
    bg = backdrop()
    base_y = 1090
    x0, y0 = (W - prod.width) // 2, base_y - prod.height
    shadow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(shadow).ellipse((W / 2 - prod.width * 0.48, base_y - 22, W / 2 + prod.width * 0.48, base_y + 26), fill=170)
    shadow = shadow.filter(ImageFilter.GaussianBlur(22))
    bg.paste(Image.new('RGBA', (W, H), (0, 0, 0, 255)), (0, 0), shadow)
    refl = ImageOps.flip(prod)
    fade = ImageOps.flip(Image.linear_gradient('L').resize(refl.size)).point(lambda p: int(p * 0.22))
    refl.putalpha(ImageChops.multiply(refl.getchannel('A'), fade))
    bg.alpha_composite(refl.filter(ImageFilter.GaussianBlur(2)), (x0, base_y + 4))
    bg.alpha_composite(prod, (x0, y0))
    bg.convert('RGB').save(f'{OUT}/{name}.jpg', quality=92)
    print('ok', name)

for n in ['sel-rose', 'sel-lavande', 'sel-royal', 'argan', 'huile-cheveux', 'creme-pieds', 'gommage-pieds']:
    im = load(n)
    if im is None:
        print('skip', n)
        continue
    compose(cutout(im), n)

g = load('gommages')
if g is not None:
    c = cutout(g)
    cols = np.array(c.getchannel('A')).sum(axis=0)
    lo, hi = int(c.width * .35), int(c.width * .65)
    seg = cols[lo:hi]
    cut = lo + int(np.median(np.where(seg == seg.min())[0]))
    compose(c.crop((0, 0, cut, c.height)), 'gommage-visage')
    compose(c.crop((cut, 0, c.width, c.height)), 'gommage-nila')
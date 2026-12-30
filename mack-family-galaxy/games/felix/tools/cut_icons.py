#!/usr/bin/env python3
"""Cut the painted kart icons for Felix's Cosmic Kart Cup (three PNGs on a magenta background) into
tex/kart-icon-0..11.webp (the garage's kart picker) and tex/icon-wheel.webp (the steering wheel of the "Get ready..." screen, also the page's icon).

    python3 tools/cut_icons.py <folder with the PNGs> [<game folder>]
    python3 tools/pack_assets.py          # ALWAYS afterwards: tells the game which pictures exist

  kart-icons-a.png   3 x 2 karts: FK.KARTS 0-5  (Classic, Moon Buggy, Rocket Racer, Flying Saucer, Pizza Slice, Cardboard Box)
  kart-icons-b.png   3 x 2 karts: FK.KARTS 6-11 (Dino Skull, Pirate Ship, Snowmobile, Toaster, Banana, Starfighter)
  kart-icon-driver.png   one picture: a steering wheel with a checkered flag

Needs Python + Pillow + numpy. A PNG that is missing is skipped (the game keeps the older sprites/kart-N.webp).
Every bit of magenta is keyed out, also the holes (inside a roll cage, a steering wheel, between the wheels); the
edge pixels are un-mixed from the background so no pink fringe is left.
"""
import os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageFilter

SRC = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TEX = os.path.join(OUT, 'tex')
SIZE = 256        # longest side of a kart icon

def runs(mask):
    out, s = [], None
    for i, v in enumerate(list(mask) + [False]):
        if v and s is None: s = i
        if not v and s is not None: out.append((s, i - 1)); s = None
    return out

def keyed(name):
    """The sheet as RGBA with the magenta gone, or None."""
    p = os.path.join(SRC, name)
    if not os.path.exists(p): print('missing, skipped:', name); return None
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
    mag = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]                  # about 250 on the background, low on the pictures
    bgc = np.median(a[mag > 235].reshape(-1, 3), axis=0)                # the background colour as painted
    alpha = np.clip((215 - mag)/110.0, 0, 1)
    # a pixel only counts as edge when it is next to real background: purple glass and pink paint inside a picture stay solid
    hard = Image.fromarray(np.where(mag > 200, 255, 0).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))
    near = np.asarray(hard) > 0
    alpha = np.where(near, alpha, 1.0)
    # un-mix the edge: pixel = alpha*colour + (1 - alpha)*background
    al = np.maximum(alpha, 0.12)[..., None]
    rgb = np.where((alpha[..., None] < 0.999) & near[..., None], (a - (1 - al)*bgc)/al, a)
    rgb = np.clip(rgb, 0, 255)
    # what magenta cast is left near the edge: pull red and blue down to green (the outlines are dark or grey, never pink)
    ex = np.clip(np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1], 0, 255)*near
    rgb[..., 0] -= ex; rgb[..., 2] -= ex
    A = Image.fromarray((alpha*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))        # pull the edge in by one pixel
    A = np.minimum(np.asarray(A.filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32), alpha*255)
    rgba = np.dstack([rgb, A]); rgba[rgba[..., 3] < 6, 3] = 0
    return Image.fromarray(np.clip(rgba + 0.5, 0, 255).astype(np.uint8), 'RGBA')

def spread(im):
    """Give the fully transparent pixels the colour of their neighbours, so scaling down leaves no halo."""
    a = np.asarray(im).astype(np.float32); al = a[..., 3:4]/255.0
    pm = Image.fromarray(np.clip(a[..., :3]*al, 0, 255).astype(np.uint8)); w = im.getchannel('A')
    for r in (2, 6):
        b = np.asarray(pm.filter(ImageFilter.GaussianBlur(r))).astype(np.float32); bw = np.asarray(w.filter(ImageFilter.GaussianBlur(r))).astype(np.float32)[..., None]/255.0
        fill = np.where(bw > 0.004, b/np.maximum(bw, 0.004), a[..., :3]); a[..., :3] = np.where(al > 0, a[..., :3], fill); al = np.maximum(al, (bw > 0.004)*1e-6)
    return Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8), 'RGBA')

def shrink(im, size):
    """Trim to the picture and scale its longest side to `size` (premultiplied, so the edge keeps its own colour)."""
    bb = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    im = spread(im.crop((max(0, bb[0] - 2), max(0, bb[1] - 2), min(im.width, bb[2] + 2), min(im.height, bb[3] + 2))))
    k = size/max(im.size); wh = (max(1, round(im.width*k)), max(1, round(im.height*k)))
    a = np.asarray(im).astype(np.float32); a[..., :3] *= a[..., 3:4]/255.0
    b = np.dstack([np.asarray(Image.fromarray(np.ascontiguousarray(a[..., i]), 'F').resize(wh, Image.LANCZOS)) for i in range(4)])
    b = np.clip(b, 0, 255); al = np.maximum(b[..., 3:4], 1)/255.0; b[..., :3] = np.clip(b[..., :3]/al, 0, 255)
    out = Image.fromarray(np.clip(b + 0.5, 0, 255).astype(np.uint8), 'RGBA')
    rgb = out.convert('RGB').filter(ImageFilter.UnsharpMask(radius=1.2, percent=45, threshold=2)); rgb.putalpha(out.getchannel('A'))
    return rgb

def save(im, name, q=90):
    p = os.path.join(TEX, name + '.webp'); im.save(p, 'WEBP', quality=q, method=6, exact=True)
    print('tex/%s.webp' % name, im.size, os.path.getsize(p), 'bytes'); return os.path.getsize(p)

total = 0
for si, sheet in enumerate(('kart-icons-a.png', 'kart-icons-b.png')):
    full = keyed(sheet)
    if full is None: continue
    solid = np.asarray(full.getchannel('A')) > 128
    ys = [r for r in runs(solid.mean(axis=1) > 0.004) if r[1] - r[0] > 60]
    if len(ys) != 2: print('!! %s: could not find 2 rows of karts - skipped' % sheet); continue
    ey = [0, (ys[0][1] + ys[1][0])//2, full.height]; cellsx = []
    for r in range(2):
        xs = [x for x in runs(solid[ey[r]:ey[r + 1]].mean(axis=0) > 0.004) if x[1] - x[0] > 60]
        cellsx.append(xs)
    if any(len(xs) != 3 for xs in cellsx): print('!! %s: could not find 3 karts in each row - skipped' % sheet); continue
    for r in range(2):
        xs = cellsx[r]; ex = [0, (xs[0][1] + xs[1][0])//2, (xs[1][1] + xs[2][0])//2, full.width]
        for c in range(3):
            total += save(shrink(full.crop((ex[c], ey[r], ex[c + 1], ey[r + 1])), SIZE), 'kart-icon-%d' % (si*6 + r*3 + c))
full = keyed('kart-icon-driver.png')
if full is not None:
    w = shrink(full, 192); sq = Image.new('RGBA', (192, 192), (0, 0, 0, 0)); sq.paste(w, ((192 - w.width)//2, (192 - w.height)//2))   # square: it is also the page's icon
    total += save(sq, 'icon-wheel')
print('total', total, 'bytes; now run: python3 tools/pack_assets.py')

"""Felix's Cosmic Kart Cup - the small pictures that are made by code, not painted:

    python3 tools/make_textures.py      (needs Pillow and numpy; then run: python3 tools/pack_assets.py)

  tex/kart-detail.webp    512 x 256, 4 x 2 cells of 128: the detail pictures the Blender kart bodies use
                          bottom row: plain, carbon weave, brushed metal, checker; top row: number plate, tyre tread,
                          grille, hazard stripes.  Greys multiply the part's colour, so paint still tints everything.
  tex/ground-detail.webp  256 x 256, seamless: red = big soft patches, green = fine mottling. The game lays it over
                          the ground at a second, much larger scale so the ground is not one flat repeat.
"""
import os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tex')
rng = np.random.default_rng(7)
C = 128


def tile_noise(n, waves, lo, hi, seed):
    """seamless noise: a sum of whole-number waves across the tile"""
    r = np.random.default_rng(seed)
    y, x = np.mgrid[0:n, 0:n]/float(n)
    out = np.zeros((n, n))
    for _ in range(waves):
        fx, fy = r.integers(lo, hi + 1)*r.choice([-1, 1]), r.integers(0, hi + 1)
        out += np.cos(2*np.pi*(fx*x + fy*y) + r.uniform(0, 6.283))/np.hypot(fx, fy)
    out -= out.min()
    return out/out.max()


def grey(a):
    a = np.clip(a, 0, 1)
    return np.stack([a, a, a], 2)


def cell_plain():
    return np.ones((C, C, 3))


def cell_carbon():
    y, x = np.mgrid[0:C, 0:C]
    cx, cy = (x//8), (y//8)
    horiz = (cx + cy) % 2 == 0
    t = np.where(horiz, (y % 8)/8.0, (x % 8)/8.0)
    a = 0.62 + 0.38*np.sin(t*np.pi)**0.7
    a = np.where(horiz, a, a*0.86)
    return grey(a)


def cell_metal():
    line = rng.uniform(0.78, 1.0, (C, 1))
    a = np.repeat(line, C, 1) + rng.uniform(-0.04, 0.04, (C, C))
    a[::16, :] *= 0.9
    return grey(a)


def cell_checker():
    y, x = np.mgrid[0:C, 0:C]
    return grey(np.where(((x//32) + (y//32)) % 2 == 0, 1.0, 0.3))


def cell_tread():
    y, x = np.mgrid[0:C, 0:C]
    v = (y + np.abs(x - C/2)*0.9) % 32
    return grey(np.where(v < 14, 0.55, 1.0))


def cell_grille():
    y, x = np.mgrid[0:C, 0:C]
    a = np.where(y % 16 < 9, 0.45, 1.0)*np.where(x % 64 < 4, 0.6, 1.0)
    return grey(a)


def cell_hazard():
    y, x = np.mgrid[0:C, 0:C]
    on = ((x + y)//16) % 2 == 0
    img = np.zeros((C, C, 3))
    img[on] = (0.96, 0.78, 0.0)
    img[~on] = (0.1, 0.1, 0.12)
    return img


def cell_plate():
    im = Image.new('RGB', (C, C//2), (255, 255, 255))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((2, 2, C - 3, C//2 - 3), 8, outline=(40, 110, 220), width=5)
    font = None
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        if os.path.exists(f):
            font = ImageFont.truetype(f, 34)
            break
    if font:
        d.text((C//2, C//4), 'CUP 1', font=font, fill=(24, 26, 34), anchor='mm')
    else:   # no font on this machine: three bold bars
        for i in range(3):
            d.rectangle((24 + i*30, 20, 44 + i*30, 44), fill=(24, 26, 34))
    return np.asarray(im.resize((C, C), Image.LANCZOS))/255.0


def kart_detail():
    sheet = np.ones((C*2, C*4, 3))
    rows = [[cell_plate, cell_tread, cell_grille, cell_hazard], [cell_plain, cell_carbon, cell_metal, cell_checker]]   # top row first
    for r, row in enumerate(rows):
        for c, fn in enumerate(row):
            sheet[r*C:(r + 1)*C, c*C:(c + 1)*C] = fn()
    Image.fromarray((np.clip(sheet, 0, 1)*255).astype('uint8')).save(os.path.join(OUT, 'kart-detail.webp'), quality=88, method=6)


def ground_detail():
    n = 256
    big = tile_noise(n, 22, 1, 3, 3)
    fine = tile_noise(n, 60, 3, 14, 5)
    img = np.stack([big, fine, np.zeros((n, n))], 2)
    Image.fromarray((img*255).astype('uint8')).save(os.path.join(OUT, 'ground-detail.webp'), quality=82, method=6)


if __name__ == '__main__':
    kart_detail()
    ground_detail()
    for f in ('kart-detail.webp', 'ground-detail.webp'):
        print(f, os.path.getsize(os.path.join(OUT, f)), 'bytes')

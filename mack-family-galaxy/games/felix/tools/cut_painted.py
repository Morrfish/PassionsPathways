#!/usr/bin/env python3
"""Cut the second batch of painted pictures for Felix's Cosmic Kart Cup (Drive folder "7 Felix", 22 PNGs) into the
optional pictures of tex/ (see tools/README.md, "Texture hooks").

    python3 tools/cut_painted.py <folder with the PNGs> [<game folder>]
    python3 tools/pack_assets.py          # ALWAYS afterwards: tells the game which pictures exist

Needs Python + Pillow + numpy. A PNG that is missing is skipped (its hook stays on the stand-in).
The image generator does not keep to grids or make truly seamless tiles, so this script measures the sheets
(white gaps, the magenta background) and repairs the edges of every tile that has to repeat:
  period  cut the tile at a whole number of repeats of its own pattern (planks, scales, weave, fence posts)
  fade    cross-fade a narrow band at the edge into the far edge (stony, speckled pictures)
  mirror  lay the picture beside its mirror image (ruts, cracks, camouflage) - twice the size, always seamless
"""
import os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

SRC = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TEX = os.path.join(OUT, 'tex')
THEMES = ['backyard', 'playground', 'pizza', 'dino', 'pirate', 'volcano', 'blizzard', 'cave', 'factory', 'launch', 'moon', 'cosmic']
total = [0]

def load(name):
    p = os.path.join(SRC, name)
    if not os.path.exists(p): print('missing, skipped:', name); return None
    return np.asarray(Image.open(p).convert('RGB')).astype(np.float32)

def save(arr, name, size=None, q=84, sharpen=0):
    im = arr if isinstance(arr, Image.Image) else Image.fromarray(np.clip(arr + 0.5, 0, 255).astype(np.uint8))
    if size and im.size != tuple(size): im = im.resize(size, Image.LANCZOS)
    if sharpen: im = im.filter(ImageFilter.UnsharpMask(radius=1.5, percent=sharpen, threshold=2))
    p = os.path.join(TEX, name + '.webp'); im.save(p, 'WEBP', quality=q, method=6)
    n = os.path.getsize(p); total[0] += n; print('tex/%s.webp' % name, im.size, n, 'bytes')

def runs(mask):
    out, s = [], None
    for i, v in enumerate(list(mask) + [False]):
        if v and s is None: s = i
        if not v and s is not None: out.append((s, i - 1)); s = None
    return out

def fade(a, axis, band):
    """Shorten the picture by `band` and cross-fade its first `band` lines from what used to follow its end."""
    a = np.moveaxis(a, axis, 0); n = a.shape[0] - band
    t = np.linspace(0, 1, band, dtype=np.float32); t = (t*t*(3 - 2*t)).reshape((band,) + (1,)*(a.ndim - 1))
    out = a[:n].copy(); out[:band] = a[n:n + band]*(1 - t) + a[:band]*t
    return np.moveaxis(out, 0, axis)

def period(a, axis, p, band=24, search=True):
    """Cut `p` lines (a whole number of repeats of the pattern) starting where the two cut edges match best."""
    a = np.moveaxis(a, axis, 0); n = a.shape[0]; best = 0
    if search and n - p - band > 1:
        d = [float(np.abs(a[y] - a[y + p]).mean()) for y in range(0, n - p - band)]; best = int(np.argmin(d))
    best = min(best, n - p - band)
    return np.moveaxis(fade(a[best:best + p + band], 0, band), 0, axis)

def mirror(a, axis):
    return np.concatenate([a, np.flip(a, axis)], axis)

def seamless(a, xmode, ymode):
    for axis, mode in ((1, xmode), (0, ymode)):
        if mode == 'mirror': a = mirror(a, axis)
        elif mode == 'fade': a = fade(a, axis, max(8, a.shape[axis]//9))
        elif mode: a = period(a, axis, mode)
    return a

def quads(a, trim=4):
    """The four pictures of a 2 x 2 sheet without gaps: split at the strongest edge near the middle."""
    h, w = a.shape[:2]
    gx = np.abs(a[:, 1:] - a[:, :-1]).mean(axis=(0, 2)); cx = int(np.argmax(gx[w//2 - 30:w//2 + 30])) + w//2 - 29
    gy = np.abs(a[1:] - a[:-1]).mean(axis=(1, 2)); cy = int(np.argmax(gy[h//2 - 30:h//2 + 30])) + h//2 - 29
    return [a[y0 + trim:y1 - trim, x0 + trim:x1 - trim] for (x0, x1, y0, y1) in ((0, cx, 0, cy), (cx, w, 0, cy), (0, cx, cy, h), (cx, w, cy, h))]

# ---- 12 ground tiles: they arrive seamless (checked: the wrap edge is no stronger than the picture's own edges)
for t in THEMES:
    if t == 'cosmic': continue            # the Cosmic Highway has no ground
    a = load('ground2-%s.png' % t)
    if a is not None: save(a, 'ground2-' + t, (512, 512), q=82)

# ---- wall strips: two sheets of six strips with white lines between; one repeat of each strip, 192 px high.
# The game reads the picture's shape: a strip 4.7 times as wide as high covers 4.7 m of the 1 m wall.
TRIM_P = {'backyard':823, 'playground':802, 'pizza':489, 'dino':971, 'pirate':957, 'volcano':768}   # measured repeat lengths; sheet b repeats every 768
for sheet, names in (('trim-sheet-a.png', THEMES[:6]), ('trim-sheet-b.png', THEMES[6:])):
    a = load(sheet)
    if a is None: continue
    white = (a.min(axis=2) > 243).mean(axis=1) > 0.97
    gaps = [g for g in runs(white) if g[1] - g[0] >= 4]
    edges = [0] + [v for g in gaps for v in (g[0], g[1] + 1)] + [a.shape[0]]
    strips = [(edges[i], edges[i + 1]) for i in range(0, len(edges) - 1, 2) if edges[i + 1] - edges[i] > 60]
    if len(strips) != 6: print('!! %s: found %d strips, expected 6 - skipped' % (sheet, len(strips))); continue
    for nm, (y0, y1) in zip(names, strips):
        s = a[y0 + 3:y1 - 3]; p = TRIM_P.get(nm, 768)
        s = period(s, 1, p, band=40, search=nm in ('dino', 'volcano', 'backyard', 'pizza'))
        save(s, 'trim-' + nm, (int(round(p*192/s.shape[0]/4))*4, 192), q=84, sharpen=40)

# ---- banners (4 x 2) and billboards (3 x 2) on white: find each picture, then fit it to its cell
def cells(a, cols, rows):
    ink = a.min(axis=2) < 235
    ys = [r for r in runs(ink.mean(axis=1) > 0.05) if r[1] - r[0] > 40]; xs = [r for r in runs(ink.mean(axis=0) > 0.05) if r[1] - r[0] > 40]
    if len(ys) != rows or len(xs) != cols: return None
    out = []
    for (y0, y1) in ys:
        for (x0, x1) in xs:
            sub = ink[y0:y1 + 1, x0:x1 + 1]; yy = np.where(sub.mean(axis=1) > 0.5)[0]; xx = np.where(sub.mean(axis=0) > 0.5)[0]
            out.append(a[y0 + yy[0] + 2:y0 + yy[-1] - 1, x0 + xx[0] + 2:x0 + xx[-1] - 1])
    return out
def cover(c, w, h):
    im = Image.fromarray(c.astype(np.uint8)); k = max(w/im.width, h/im.height)
    im = im.resize((max(w, round(im.width*k)), max(h, round(im.height*k))), Image.LANCZOS)
    x, y = (im.width - w)//2, (im.height - h)//2
    return im.crop((x, y, x + w, y + h))
a = load('banners.png')
if a is not None:
    cs = cells(a, 4, 2)
    if not cs: print('!! banners.png: could not find 4 x 2 pictures - skipped')
    else:
        sheet = Image.new('RGB', (2048, 512))
        for i, c in enumerate(cs): sheet.paste(cover(c, 512, 256).filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2)), ((i % 4)*512, (i//4)*256))
        save(sheet, 'banners', q=84)
a = load('billboards.png')
if a is not None:
    cs = cells(a, 3, 2)
    if not cs: print('!! billboards.png: could not find 3 x 2 pictures - skipped')
    else:
        # the pictures are wider than the square boards: each sits in a frame of light bulbs, top and bottom
        sheet = Image.new('RGB', (1536, 1024))
        for i, c in enumerate(cs):
            cell = Image.new('RGB', (512, 512), '#241a5e'); d = ImageDraw.Draw(cell)
            pic = cover(c, 488, 430); cell.paste(pic, (12, 41)); d.rectangle((10, 39, 501, 472), outline='#ffd23a', width=3)
            for k in range(13):
                for y in (20, 492):
                    x = 22 + k*39; d.ellipse((x - 9, y - 9, x + 9, y + 9), fill='#7a4a10'); d.ellipse((x - 7, y - 7, x + 7, y + 7), fill='#ffe98a' if k % 2 == 0 else '#ff9d3b'); d.ellipse((x - 4, y - 5, x + 1, y), fill='#fffbe0')
            sheet.paste(cell, ((i % 3)*512, (i//3)*512))
        save(sheet, 'billboards', q=84)

# ---- 16 kart decals on magenta: key the magenta out, whiten the pink fringe, centre each in a 192 cell (768 x 768 sheet)
a = load('kart-decals.png')
if a is not None:
    mag = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]                 # about 248 on the background, low on the stickers
    # only the magenta joined to the outside is background: purple and pink inside a sticker (the galaxy, the rainbow) stays
    fl = Image.fromarray(np.where(mag > 110, 255, 0).astype(np.uint8)).copy(); ImageDraw.floodfill(fl, (0, 0), 128)
    bg = np.asarray(Image.fromarray(np.where(np.asarray(fl) == 128, 255, 0).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    alpha = np.where(bg, np.clip((205 - mag)/85.0, 0, 1), 1.0)
    solid = alpha > 0.5
    ys = [r for r in runs(solid.mean(axis=1) > 0.004) if r[1] - r[0] > 40]; xs = [r for r in runs(solid.mean(axis=0) > 0.004) if r[1] - r[0] > 40]
    if len(ys) != 4 or len(xs) != 4: print('!! kart-decals.png: could not find 4 x 4 stickers - skipped')
    else:
        # the stickers have a white rim, so a rim pixel mixed with magenta is pink: near the edge, lift green back up
        A = Image.fromarray((alpha*255).astype(np.uint8))
        near = np.asarray(A.filter(ImageFilter.MinFilter(9))).astype(np.float32) < 250       # within 4 px of the background
        rgb = a.copy(); g = np.maximum(rgb[..., 1], np.minimum(rgb[..., 0], rgb[..., 2])); rgb[..., 1] = np.where(near & bg, g, rgb[..., 1])
        A = A.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))            # pull the edge in by one pixel
        rgba = np.dstack([rgb, np.asarray(A).astype(np.float32)])
        rgba[rgba[..., 3] < 8] = (255, 255, 255, 0)                                              # white under the transparent part: no dark halo when scaled
        full = Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), 'RGBA'); sheet = Image.new('RGBA', (768, 768), (255, 255, 255, 0))
        ey = [0] + [(ys[i][1] + ys[i + 1][0])//2 for i in range(3)] + [a.shape[0]]; ex = [0] + [(xs[i][1] + xs[i + 1][0])//2 for i in range(3)] + [a.shape[1]]
        for r in range(4):
            for c in range(4):
                cell = full.crop((ex[c], ey[r], ex[c + 1], ey[r + 1])); bb = cell.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()
                cell = cell.crop(bb); k = 178/max(cell.size); cell = cell.resize((max(1, round(cell.width*k)), max(1, round(cell.height*k))), Image.LANCZOS)
                sheet.paste(cell, (c*192 + (192 - cell.width)//2, r*192 + (192 - cell.height)//2))
        p = os.path.join(TEX, 'kart-decals.webp'); sheet.save(p, 'WEBP', quality=88, method=6, exact=True)
        total[0] += os.path.getsize(p); print('tex/kart-decals.webp', sheet.size, os.path.getsize(p), 'bytes')

# ---- 8 kart paint patterns (two 2 x 2 sheets) -> tex/kart-paint-0..7.webp, 256 x 256, each one seamless
#       0 brushed metal, 1 carbon fibre, 2 glitter, 3 wood planks, 4 camouflage, 5 cardboard, 6 dragon scales, 7 starry night
PAINT_FIX = [(595, 'fade'), (514, 482), ('fade', 'fade'), ('fade', 523), ('mirror', 'mirror'), ('fade', 'fade'), (430, 579), (None, None)]   # the starry night arrives seamless
for si, sheet in enumerate(('kart-paint-a.png', 'kart-paint-b.png')):
    a = load(sheet)
    if a is None: continue
    for qi, q in enumerate(quads(a)):
        i = si*4 + qi; save(seamless(q, *PAINT_FIX[i]), 'kart-paint-%d' % i, (256, 256), q=86)

# ---- 4 road tiles (2 x 2 sheet): asphalt with skid marks, dirt with ruts, boardwalk, ice
a = load('road-details.png')
if a is not None:
    q = quads(a)
    # skid marks and ruts run along the road: mirrored end to end they carry on as one wavy line; the sides are cross-faded.
    # (js/track.js, ROAD2, knows these shapes: asphalt and dirt are 4 wide by 9 long, ice is square)
    save(seamless(q[0], 'fade', 'mirror'), 'road-asphalt', (320, 720), q=80)
    save(seamless(q[1], 'fade', 'mirror'), 'road-dirt', (320, 720), q=80)
    save(seamless(q[3], 'fade', 'fade'), 'road-ice', (512, 512), q=80)
    # the boardwalk keeps its nails at both ends (the game lays it twice across the road), cut at a whole number of planks
    w = period(q[2], 0, 536, band=10); save(w, 'road-wood', (384, int(round(384*w.shape[0]/w.shape[1]/8))*8), q=84)

# ---- 2 indoor panoramas. The game wraps each one twice round the sky, every second copy mirrored, so the side
# edges need no repair; the top fades into one ceiling colour and the bottom into one floor colour, because the
# game stretches the top and bottom lines up to the top of the sky and down below the ground.
for nm in ('parlor', 'factory'):
    a = load('sky-%s.png' % nm)
    if a is None: continue
    im = Image.fromarray(a.astype(np.uint8)); im = im.resize((1536, round(im.height*1536/im.width/2)*2), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32); h = a.shape[0]
    top = a[:int(h*0.06)].mean(axis=(0, 1)); bot = a[-int(h*0.05):].mean(axis=(0, 1))
    y = np.arange(h, dtype=np.float32)/h
    kt = np.clip((0.20 - y)/0.20, 0, 1)**1.5; kb = np.clip((y - 0.86)/0.14, 0, 1)**1.5
    a = a*(1 - kt[:, None, None]) + top*kt[:, None, None]; a = a*(1 - kb[:, None, None]) + bot*kb[:, None, None]
    save(a, 'sky-' + nm, q=80)

print('total', total[0], 'bytes; now run: python3 tools/pack_assets.py')

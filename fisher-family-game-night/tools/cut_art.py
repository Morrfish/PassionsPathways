#!/usr/bin/env python3
"""Cut ChatGPT's library art (from the Drive folder "Fisher Family Game Night Art") into the
webp files the page loads. Usage: python3 cut_art.py <folder with the PNGs> <art folder>."""
import sys, os
from PIL import Image

src, out = sys.argv[1], sys.argv[2]

def load(name):
    p = os.path.join(src, name)
    return Image.open(p).convert("RGBA") if os.path.exists(p) else None

def cells(im, cols, rows):
    w, h = im.width // cols, im.height // rows
    return [im.crop((c*w, r*h, (c+1)*w, (r+1)*h)) for r in range(rows) for c in range(cols)]

def bbox(im, thresh=24):
    return im.getchannel("A").point(lambda a: 255 if a > thresh else 0).getbbox()

def save(im, path, height=None, q=86):
    if height and im.height > height:
        im = im.resize((max(1, round(im.width*height/im.height)), height), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=q, method=6)
    return im.size

def widest_blob(cell):
    """Blank out anything beside the main figure (a neighbour that spilled over the grid line)."""
    a = cell.getchannel("A").point(lambda v: 255 if v > 24 else 0)
    used = [a.crop((x, 0, x + 1, a.height)).getbbox() is not None for x in range(a.width)]
    runs, start = [], None
    for x, u in enumerate(used + [False]):
        if u and start is None: start = x
        if not u and start is not None: runs.append((start, x)); start = None
    if len(runs) < 2: return cell
    keep = max(runs, key=lambda r: r[1] - r[0])
    clean = Image.new("RGBA", cell.size, (0, 0, 0, 0))
    clean.paste(cell.crop((keep[0], 0, keep[1], cell.height)), (keep[0], 0))
    return clean

def poses(name, cols, rows, names, height=260, solo=False):
    im = load(name)
    if not im: return
    for cell, n in zip(cells(im, cols, rows), names):
        if solo: cell = widest_blob(cell)
        b = bbox(cell)
        if b: print(n, save(cell.crop(b), os.path.join(out, n + ".webp"), height))

def anim(name, base, height=260):
    """2x2 animation sheet -> 4 frames cropped to one shared box, so they line up."""
    im = load(name)
    if not im: return
    cs = cells(im, 2, 2); bs = [bbox(c) for c in cs]
    u = (min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs))
    for i, c in enumerate(cs):
        print(base, i, save(c.crop(u), os.path.join(out, "%s-%d.webp" % (base, i)), height))

poses("toby-shelf.png", 3, 2, ["toby/sit", "toby/lick", "toby/loaf", "toby/stretch", "toby/belly", "toby/front"])
poses("toby-ref.png", 3, 2, ["toby/stand", "toby/ref-front", "toby/ref-back", "toby/face", "toby/face-happy", "toby/face-stare"])
poses("toby-peek.png", 3, 1, ["toby/peek-eyes", "toby/peek-side", "toby/peek-tail"])
poses("toby-hearts.png", 3, 2, ["toby/fx-heart", "toby/fx-purr", "toby/fx-meow", "toby/fx-zzz", "toby/fx-paw", "toby/fx-crown"], 120)
poses("family.png", 3, 2, ["faces/gideon", "faces/erica", "faces/claire", "faces/caleb", "faces/corbin", "faces/family"], 320, solo=True)
for sheet in ("paw", "jump", "wake", "walk", "zoom", "nap"):
    anim("toby-%s.png" % sheet, "toby/" + sheet)

for name, dest, h, q in (("logo.png", "logo.webp", 512, 88), ("title.png", "title.webp", 640, 88),
                         ("splash.png", "splash.webp", 1024, 80), ("splash-phone.png", "splash-phone.webp", 1200, 78),
                         ("family-couch.png", "family-couch.webp", 520, 84),
                         ("coming-soon.png", "coming-soon.webp", 720, 80)):
    im = load(name)
    if not im: continue
    if im.getchannel("A").getextrema()[0] < 250:
        b = bbox(im); im = im.crop(b) if b else im
    else:
        im = im.convert("RGB")
    print(dest, save(im, os.path.join(out, dest), h, q))

# library dressing: the shelf plank (margins trimmed), the wood back wall of the bookcase (one clear stretch
# of shelf-bg.png between two shelves, away from the lamp and the props), buttons and buckeye bits.
# None in a name list = that cell is not used on the page. case-blank.png is not used either.
im = load("shelf-plank.png")
if im: print("plank", save(im.crop(bbox(im, 128)), os.path.join(out, "plank.webp"), 96, 86))
im = load("shelf-bg.png")
if im:
    k = im.width / 1536
    print("shelf-back", save(im.convert("RGB").crop(tuple(round(v * k) for v in (160, 340, 1215, 486))), os.path.join(out, "shelf-back.webp"), 110, 74))
def sheet(name, cols, rows, names, height):
    im = load(name)
    if not im: return
    for cell, n in zip(cells(im, cols, rows), names):
        b = bbox(cell)
        if n and b: print(n, save(cell.crop(b), os.path.join(out, n + ".webp"), height, 84))
sheet("buttons.png", 3, 2, ["btn-play", "btn-back", None, "btn-blank", None, None], 220)
sheet("buckeye-bits.png", 3, 2, ["bits/nut", "bits/leaf", "bits/football", "bits/pennant", "bits/finger", "bits/candy"], 150)

# app icon: icon.png (square art with black outside its rounded gray rim) if it is there, else the logo
im = load("icon.png")
if im:
    from PIL import ImageDraw, ImageFilter
    rgb = im.convert("RGB"); key = (255, 0, 255)
    rim = rgb.getpixel((rgb.width // 2, round(rgb.height * .022)))
    for xy in ((0, 0), (rgb.width - 1, 0), (0, rgb.height - 1), (rgb.width - 1, rgb.height - 1)):
        if max(rgb.getpixel(xy)) < 60: ImageDraw.floodfill(rgb, xy, key, thresh=90)
    mask = Image.new("L", rgb.size, 255)
    mask.putdata([0 if p == key else 255 for p in rgb.getdata()])
    mask = mask.filter(ImageFilter.MinFilter(7))            # shave the dark fringe off the rim
    clear = im.convert("RGB").convert("RGBA"); clear.putalpha(mask)
    print("icon", save(clear, os.path.join(out, "icon-192.webp"), 192, 90))
    solid = Image.new("RGBA", im.size, rim + (255,)); solid.alpha_composite(clear)   # phones round it themselves
    solid.convert("RGB").resize((180, 180), Image.LANCZOS).save(os.path.join(out, "icon-180.png"), optimize=True)
else:
    im = load("logo.png")
    if im:
        b = bbox(im); im = im.crop(b)
        print("icon", save(im, os.path.join(out, "icon-192.webp"), 192, 90))
        im.resize((180, round(180*im.height/im.width)), Image.LANCZOS).save(os.path.join(out, "icon-180.png"))

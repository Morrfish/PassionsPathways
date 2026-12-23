#!/usr/bin/env python3
"""Cut ChatGPT's pictures for Erica: Hometown Hero (Drive folder "3 Erica") into the webp files
the game loads. Usage: python3 cut_art.py <folder with the PNGs> <game folder>."""
import sys, os
from PIL import Image

src, out = sys.argv[1], sys.argv[2]

def load(name, mode="RGBA"):
    p = os.path.join(src, name)
    return Image.open(p).convert(mode) if os.path.exists(p) else None

def cells(im, cols, rows):
    w, h = im.width // cols, im.height // rows
    return [im.crop((c*w, r*h, (c+1)*w, (r+1)*h)) for r in range(rows) for c in range(cols)]

def bbox(im, thresh=40):
    return im.getchannel("A").point(lambda a: 255 if a > thresh else 0).getbbox()

def save(im, path, height=None, width=None, q=85):
    if height and im.height > height:
        im = im.resize((max(1, round(im.width*height/im.height)), height), Image.LANCZOS)
    if width and im.width > width:
        im = im.resize((width, max(1, round(im.height*width/im.width))), Image.LANCZOS)
    path = os.path.join(out, path)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=q, method=6)

def sheet(name, cols, rows, names, folder, height, square=False):
    im = load(name)
    if not im: print("missing", name); return
    for cell, nm in zip(cells(im, cols, rows), names):
        b = bbox(cell)
        if not b: print("empty cell", name, nm); continue
        c = cell.crop(b)
        if square:
            s = max(c.size); sq = Image.new("RGBA", (s, s), (0, 0, 0, 0))
            sq.paste(c, ((s - c.width)//2, (s - c.height)//2)); c = sq
        save(c, "%s/%s.webp" % (folder, nm), height=height)

# covers
im = load("logo.png")
if im: save(im.crop(bbox(im, 90)), "sprites/logo.webp", width=900, q=88)
im = load("poster.png", "RGB")
if im:
    w = im.width; h = round(w*4/3); save(im.crop((0, 0, w, min(h, im.height))), "sprites/cover.webp", width=600, q=84)
im = load("banner.png", "RGB")
if im: save(im, "sprites/banner.webp", width=1024, q=82)
im = load("bg-menu.png", "RGB")
if im: save(im, "sprites/bg-menu.webp", width=1280, q=80)

# talking faces
sheet("faces-erica.png", 3, 2, ["erica-happy", "erica-surprised", "erica-worried", "erica-determined", "erica-laughing", "erica-tired"], "sprites/face", 260)
sheet("faces-family.png", 4, 2, ["gideon-happy", "claire-happy", "caleb-happy", "corbin-happy", "gideon-upset", "claire-upset", "caleb-upset", "corbin-upset"], "sprites/face", 260)
sheet("faces-town.png", 3, 2, ["farmer", "teacher", "mail", "cook", "busdriver", "mayor"], "sprites/face", 260)
# hero poses (title screen, power-unlock cards)
sheet("erica-hero.png", 3, 2, ["proud", "fly", "lift", "speed", "beam", "storm"], "sprites/hero", 420)
# icons
sheet("power-icons-a.png", 3, 2, ["speed", "strength", "flight", "fixit", "tele", "freeze"], "sprites/icon", 128, True)
sheet("power-icons-b.png", 3, 2, ["weather", "green", "xray", "shout", "heart", "problem"], "sprites/icon", 128, True)
sheet("build-icons.png", 4, 2, ["wall", "door", "window", "roof", "furniture", "paint", "road", "remove"], "sprites/icon", 112, True)
# reference sheets double as palette thumbnails in Build the Town
sheet("town-buildings-a.png", 3, 2, ["farmhouse", "ranch", "shop", "church", "barn", "elevator"], "sprites/thumb", 128, True)
sheet("town-buildings-b.png", 3, 2, ["school", "watertower", "diner", "firestation", "college", "shelter"], "sprites/thumb", 128, True)
sheet("town-things.png", 3, 2, ["bus", "tractor", "van", "pickup", "crossing", "lamp"], "sprites/thumb", 128, True)

# seamless textures
for n, size in [("grass", 256), ("field", 512), ("road", 256), ("sidewalk", 256), ("brick", 256), ("siding", 256),
                ("shingles", 256), ("wood-floor", 512), ("carpet", 256), ("tile", 256), ("barn", 256), ("water", 256)]:
    im = load("tex-%s.png" % n, "RGB")
    if not im: print("missing tex", n); continue
    save(im.resize((size, size), Image.LANCZOS), "tex/%s.webp" % n, q=82)

# skies: cross-fade the left/right ends so the panorama wraps without a seam
for n in ["day", "storm", "sunset"]:
    im = load("sky-%s.png" % n, "RGB")
    if not im: print("missing sky", n); continue
    im = im.resize((1536, 768), Image.LANCZOS)
    f = 96
    left = im.crop((0, 0, f, im.height)); right = im.crop((im.width - f, 0, im.width, im.height))
    mask = Image.linear_gradient("L").rotate(90, expand=True).resize((f, im.height))   # 0 at left -> 255 at right
    blend = Image.composite(left, right, mask)   # starts as right edge, ends as left edge
    core = im.crop((0, 0, im.width - f, im.height)).copy()
    core.paste(blend, (0, 0))
    save(core.resize((1024, 512), Image.LANCZOS), "tex/sky-%s.webp" % n, q=80)
print("done")

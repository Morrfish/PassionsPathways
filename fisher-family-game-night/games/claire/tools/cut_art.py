#!/usr/bin/env python3
"""Cut ChatGPT's art for Claire's World (Drive folder "4 Claire") into the webp files the game loads.
Usage: python3 cut_art.py <folder with the PNGs> <game folder>/sprites [<library art/faces folder>]
Every sheet is optional: whatever is present is cut, and sprites/manifest.js lists what exists, so the
game only asks for files that are really there and draws its own stand-ins for the rest."""
import sys, os, json
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
faces = sys.argv[3] if len(sys.argv) > 3 else None
made = []

def load(name):
    p = os.path.join(src, name)
    return Image.open(p).convert("RGBA") if os.path.exists(p) else None

def clean(im, t=40):
    """ChatGPT left a faint coloured glow (alpha under ~25) around everything: drop it."""
    a = im.getchannel("A").point(lambda v: 0 if v < t else v)
    im = im.copy(); im.putalpha(a); return im

def cells(im, cols, rows):
    w, h = im.width // cols, im.height // rows
    return [im.crop((c*w, r*h, (c+1)*w, (r+1)*h)) for r in range(rows) for c in range(cols)]

def bbox(im, t=40):
    return im.getchannel("A").point(lambda a: 255 if a > t else 0).getbbox()

def biggest(cell, k=4):
    """Keep only the biggest connected blob (drops a loose ball, sparks, motion lines)."""
    a = cell.getchannel("A").point(lambda v: 255 if v > 40 else 0)
    sm = a.resize((cell.width // k, cell.height // k), Image.BILINEAR).point(lambda v: 1 if v > 40 else 0)
    w, h = sm.size; px = list(sm.getdata()); lab = [0] * (w * h); best, bestn, n = 0, 0, 0
    for i in range(w * h):
        if px[i] and not lab[i]:
            n += 1; cnt = 0; st = [i]; lab[i] = n
            while st:
                j = st.pop(); cnt += 1; x, y = j % w, j // w
                for q in (j-1 if x else -1, j+1 if x < w-1 else -1, j-w if y else -1, j+w if y < h-1 else -1):
                    if q >= 0 and px[q] and not lab[q]: lab[q] = n; st.append(q)
            if cnt > bestn: best, bestn = n, cnt
    m = Image.new("L", (w, h)); m.putdata([255 if v == best else 0 for v in lab])
    m = m.resize(cell.size, Image.BILINEAR).filter(ImageFilter.MaxFilter(9)).point(lambda v: 255 if v > 30 else 0)
    res = cell.copy(); res.putalpha(Image.composite(cell.getchannel("A"), Image.new("L", cell.size, 0), m)); return res

def save(im, name, height=None, width=None, q=86):
    if height and im.height > height: im = im.resize((max(1, round(im.width*height/im.height)), height), Image.LANCZOS)
    if width and im.width > width: im = im.resize((width, max(1, round(im.height*width/im.width))), Image.LANCZOS)
    im.save(os.path.join(out, name + ".webp"), "WEBP", quality=q, method=6); made.append(name); print(name, im.size)

def sheet(name, cols, rows, names, height, solo=()):
    im = load(name)
    if not im: return
    im = clean(im)
    for i, (cell, n) in enumerate(zip(cells(im, cols, rows), names)):
        if not n: continue
        if n in solo or solo == "all": cell = biggest(cell)
        b = bbox(cell)
        if b: save(cell.crop(b), n, height)

def anim(name, base, height, solo=()):
    im = load(name)
    if not im: return
    cs = [biggest(c) if i in solo else c for i, c in enumerate(cells(clean(im), 2, 2))]
    bs = [bbox(c) for c in cs]
    u = (min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs))
    for i, c in enumerate(cs): save(c.crop(u), "%s-%d" % (base, i), height)

def full(name, dest, width, q=80):
    im = load(name)
    if im: save(im.convert("RGB"), dest, width=width, q=q)

# covers and menu
im = load("logo.png")
if im: im = clean(im); save(im.crop(bbox(im)), "logo", width=720, q=90)
im = load("poster.png")
if im:
    w = im.height * 3 // 4; x = (im.width - w) // 2 if w < im.width else 0
    save(im.convert("RGB").crop((x, 0, x + min(w, im.width), im.height)).resize((600, 800), Image.LANCZOS), "cover", q=84)
full("banner.png", "banner", 1024, 82)
for n in ("bg-bedroom", "bg-backyard-bat", "bg-backyard-pitch", "bg-backyard-night", "bg-studio", "bg-salon"):
    full(n + ".png", n, 1280)
full("bg-gallery.png", "bg-gallery", 1440)

# Claire
sheet("claire-ref.png", 3, 2, ["claire-everyday", "claire-uniform", "claire-artist", "claire-salon", "claire-face", "claire-face-cheer"], 380)
sheet("claire-poses.png", 3, 2, ["claire-cheer", "claire-shrug", "claire-easel", "claire-frame", "claire-spray", "claire-present"], 380)
anim("claire-bat.png", "claire-bat", 440)
anim("claire-pitch.png", "claire-pitch", 440, solo=(3,))

# softball
sheet("softball-family.png", 4, 2, ["corbin-stance", "caleb-stance", "erica-stance", "gideon-stance",
                                     "corbin-swing", "caleb-swing", "erica-swing", "gideon-swing"], 320,
      solo=("corbin-swing", "caleb-swing", "erica-swing", "gideon-swing"))
sheet("softball-champ.png", 3, 2, ["champ-stance", "champ-hit", "champ-swing", "champ-pitch", "champ-point", "champ-clap"], 320,
      solo=("champ-hit", "champ-swing", "champ-pitch", "champ-clap"))
sheet("softball-things.png", 3, 2, ["ball", "bat", "plate", "trampoline", "shed", "pool"], 240)

# art studio and gallery
meta = {}
im = load("frames.png")
if im:
    for i, cell in enumerate(cells(clean(im), 3, 2)):
        c = cell.crop(bbox(cell)); A = c.getchannel("A"); w, h = c.size; cx, cy = w // 2, h // 2
        l = cx
        while A.getpixel((l, cy)) < 40: l -= 1
        r = cx
        while A.getpixel((r, cy)) < 40: r += 1
        t = cy
        while A.getpixel((cx, t)) < 40: t -= 1
        bt = cy
        while A.getpixel((cx, bt)) < 40: bt += 1
        meta["frame-%d" % i] = [round((l + 1) / w, 4), round((t + 1) / h, 4), round(r / w, 4), round(bt / h, 4)]   # the opening, as fractions
        save(c, "frame-%d" % i, 420)
sheet("art-tools.png", 4, 2, ["atool-pencil", "atool-marker", "atool-brush", "atool-water", "atool-spray", "atool-fill", "atool-eraser", "atool-stamp"], 128)
sheet("gallery-people.png", 3, 2, ["visitor-judge", "visitor-gasp", "visitor-think", "visitor-clap", "visitor-kid", "visitor-judge-ribbon"], 320, solo="all")
sheet("ribbons.png", 3, 2, ["award-blue", "award-red", "award-white", "award-star", "award-heart", "award-trophy"], 200)

# salon. Heads, wigs and hands are not just cropped: each is put on one shared canvas so the game can stack them.
# Heads and wigs: 720x760 with the point between the eyes at (360,310). The game draws them at x-60 in its 600-wide head space.
HEADW, HEADH, EYEX, EYEY, MK = 720, 760, 360, 310, 1.15
def place(cell, k, sx, sy, dx, dy, size):
    im = cell.resize((round(cell.width * k), round(cell.height * k)), Image.LANCZOS)
    o = Image.new("RGBA", size, (0, 0, 0, 0)); o.paste(im, (round(dx - sx * k), round(dy - sy * k)), im); return o
def lipmask(cell, mx, my, hw, hh):
    """The lips (not teeth, not skin) around the mouth, found by colour: redder than the skin next to them."""
    import numpy as np
    a = np.array(cell).astype(float); R, G, B = a[..., 0], a[..., 1], a[..., 2]
    yy, xx = np.mgrid[0:R.shape[0], 0:R.shape[1]]
    box = ((xx - mx) / hw) ** 2 + ((yy - my) / hh) ** 2 <= 1
    ring = (((xx - mx) / (hw * 1.5)) ** 2 + ((yy - my) / (hh * 1.6)) ** 2 <= 1) & ~(((xx - mx) / (hw * 1.15)) ** 2 + ((yy - my) / (hh * 1.2)) ** 2 <= 1)
    lum = (R + G + B) / 3; sk = ring & (lum > 90); sr = np.median(G[sk] / R[sk]); gr = G / np.maximum(R, 1)
    lip = box & (lum > 70) & (gr < sr - 0.045) & (R > 110) & ~((lum > 185) & (gr > 0.8))
    m = Image.fromarray((lip * 255).astype("uint8")).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.2))
    o = Image.new("RGBA", cell.size, (255, 255, 255, 0)); o.putalpha(m); return o
# id: (cell index, eye-midpoint x, y, scale, mouth x, y, half width, half height) measured on the sheets
MAN = {"m0": (0, 266, 211, MK, 266, 293, 50, 17), "m1": (1, 252, 206, MK, 252, 288, 50, 17), "m2": (2, 240, 205, MK, 240, 287, 50, 17),
       "c0": (3, 266, 199, MK, 266, 281, 50, 17), "c1": (4, 255, 196, MK, 255, 278, 50, 17), "c2": (5, 244, 186, MK, 244, 269, 50, 17)}
FAM = {"erica": (0, 299, 282, 1.07, 315, 384, 62, 26), "gideon": (1, 272, 245, 1.04, 279, 362, 75, 30), "caleb": (2, 286, 294, 1.03, 295, 388, 62, 24), "corbin": (3, 266, 301, 1.02, 277, 408, 65, 28)}
for fn, table, cols, rows in (("mannequin-heads.png", MAN, 3, 2), ("family-salon.png", FAM, 4, 1)):
    im = load(fn)
    if not im: continue
    cs = cells(clean(im), cols, rows)
    for n, (i, ex, ey, k, mx, my, hw, hh) in table.items():
        save(place(cs[i], k, ex, ey, EYEX, EYEY, (HEADW, HEADH)), "head-" + n)
        save(place(lipmask(cs[i], mx, my, hw, hh), k, ex, ey, EYEX, EYEY, (HEADW, HEADH)), "lips-" + n, q=70)
# wigs: grey, so the game can tint them. (x, y) is the point of each drawing that sits on the hairline of the standard head.
WIGS = [("hairstyles-a.png", [("long-straight", 274, 110, 1.05), ("long-curly", 264, 121, 1), ("ponytail", 208, 180, 1), ("braids", 266, 114, 1), ("bob", 271, 145, 1), ("bun", 265, 207, 1)]),
        ("hairstyles-b.png", [("wavy-bangs", 273, 127, 1), ("buns", 257, 190, 1), ("updo", 269, 191, 1), ("pixie", 264, 146, .97), ("sidebraid", 264, 123, 1), ("spiky", 262, 141, 1)])]
for fn, lst in WIGS:
    im = load(fn)
    if not im: continue
    for cell, (n, sx, sy, k) in zip(cells(clean(im), 3, 2), lst):
        r, g, b, a = cell.split(); L = r.point(lambda v: min(255, int(v * 1.32)) if v > 70 else v)   # lift the greys so bright dyes stay bright
        cell = Image.merge("RGBA", (L, L, L, a))
        save(place(cell, MK * k, sx, sy, EYEX, EYEY - 105, (HEADW, HEADH)), "wig-" + n)
# hands: 600x720, each moved so its outline sits in the same place (the nail spots in salon.js fit all three)
im = load("hands.png")
if im:
    for i, cell in enumerate(cells(clean(im), 3, 1)):
        b = bbox(cell); o = Image.new("RGBA", (600, 720), (0, 0, 0, 0)); c = cell.crop(b); o.paste(c, (77, 40), c); save(o, "hand-%d" % i)
sheet("salon-tools.png", 4, 3, ["stool-cut", "stool-comb", "stool-dry", "stool-curl", "stool-color", "stool-clip",
                                "stool-blush", "stool-shadow", "stool-mascara", "stool-lipstick", "stool-polish", "stool-gems"], 128)
sheet("nail-stickers.png", 4, 2, ["nsticker-daisy", "nsticker-heart", "nsticker-star", "nsticker-softball",
                                  "nsticker-rainbow", "nsticker-bolt", "nsticker-leaf", "nsticker-smiley"], 96)

# the family's faces, from the library's own cut-outs (request cards, opponents, portraits)
if faces:
    for n in ("gideon", "erica", "caleb", "corbin", "claire"):
        p = os.path.join(faces, n + ".webp")
        if os.path.exists(p): save(Image.open(p).convert("RGBA"), "face-" + n, 200)

open(os.path.join(out, "manifest.js"), "w").write("window.CLAIRE_ART=" + json.dumps(sorted(made)) + ";\nwindow.CLAIRE_META=" + json.dumps(meta) + ";\n")

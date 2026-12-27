#!/usr/bin/env python3
"""Cut ChatGPT's art for Laurel's Mack Attack Taxi (Drive folder "3 Laurel") into the webp files the game loads.
Usage: python3 tools/cut_art.py <folder with the PNGs> <game folder> [<library art folder with courtnee-costumes-a/b.png>]
Writes sprites/*.webp, tex/*.webp, sprites/have.js (the list of pictures that exist) and tex/pack.js (the pictures
that go onto 3D things, as text, used only when the game is opened straight from the disk)."""
import sys, os, base64
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
lib = sys.argv[3] if len(sys.argv) > 3 else None
SP, TX = os.path.join(out, "sprites"), os.path.join(out, "tex")
made = []

def load(name, folder=None):
    p = os.path.join(folder or src, name)
    return Image.open(p).convert("RGBA") if os.path.exists(p) else None

def clean(im, thresh=40):
    """ChatGPT leaves a faint glow (or a see-through haze) in the 'transparent' area: drop everything below the threshold."""
    a = im.getchannel("A").point(lambda v: 0 if v < thresh else v)
    im = im.copy(); im.putalpha(a); return im

def bbox(im, thresh=40):
    return im.getchannel("A").point(lambda a: 255 if a > thresh else 0).getbbox()

def save(im, path, height=None, width=None, q=84):
    if height and im.height > height:
        im = im.resize((max(1, round(im.width*height/im.height)), height), Image.LANCZOS)
    if width and im.width > width:
        im = im.resize((width, max(1, round(im.height*width/im.width))), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=q, method=6)
    rel = os.path.relpath(path, out).replace(os.sep, "/")
    made.append(rel[:-5]); print(rel, im.size)

def cuts(mask, n, horizontal):
    """Where to cut a sheet into n cells along one axis: the middle of the widest empty gap near each even
    division (cells are often uneven); falls back to the even division when there is no gap there."""
    size = mask.width if horizontal else mask.height
    used = []
    for i in range(size):
        strip = mask.crop((i, 0, i + 1, mask.height)) if horizontal else mask.crop((0, i, mask.width, i + 1))
        used.append(strip.getbbox() is not None)
    edges = [0]
    for k in range(1, n):
        want, win = size*k//n, size//(n*3)
        best, run = None, None
        hi = min(size - 1, want + win)
        for i in range(max(1, want - win), hi + 1):
            if not used[i]:
                if run is None: run = i
            if (used[i] or i == hi) and run is not None:
                seg = (run, i)
                if best is None or seg[1] - seg[0] > best[1] - best[0]: best = seg
                run = None
        edges.append((best[0] + best[1])//2 if best else want)
    edges.append(size)
    return edges

def grid(name, cols, rows, names, height, square=False, folder=None, thresh=40):
    im = load(name, folder)
    if not im: print("MISSING", name); return
    im = clean(im, thresh)
    mask = im.getchannel("A").point(lambda a: 255 if a > thresh else 0)
    ys = cuts(mask, rows, False)
    for r in range(rows):
        band = im.crop((0, ys[r], im.width, ys[r + 1]))
        xs = cuts(band.getchannel("A").point(lambda a: 255 if a > thresh else 0), cols, True)
        for c in range(cols):
            n = names[r*cols + c] if r*cols + c < len(names) else None
            if not n: continue
            cell = band.crop((xs[c], 0, xs[c + 1], band.height))
            b = bbox(cell, thresh)
            if not b: print("EMPTY", name, n); continue
            cell = cell.crop(b)
            if square:
                s = max(cell.size); sq = Image.new("RGBA", (s, s), (0, 0, 0, 0))
                sq.paste(cell, ((s - cell.width)//2, (s - cell.height)//2)); cell = sq
            save(cell, os.path.join(SP, n + ".webp"), height)

def whole(name, dest, width, q=76):
    im = load(name)
    if not im: print("MISSING", name); return
    save(im.convert("RGB"), dest, width=width, q=q)

# ---- covers, menus, story pictures
logo = load("logo.png")
if logo:
    logo = clean(logo, 60); save(logo.crop(bbox(logo)), os.path.join(SP, "logo.webp"), width=760, q=88)
whole("banner.png", os.path.join(SP, "banner.webp"), 1024, q=80)
poster = load("poster.png")
if poster: save(poster.convert("RGB"), os.path.join(SP, "cover.webp"), height=720, q=82)
for n in ["bg-menu", "bg-garage", "ending", "map"] + ["story-%02d" % i for i in range(1, 7)] + \
         ["day-%02d" % i for i in range(1, 21)] + ["town-%02d" % i for i in range(1, 6)]:
    whole(n + ".png", os.path.join(SP, n + ".webp"), 960, q=74)

# ---- faces
WHO = ["laurel", "rick", "karah", "eli", "oliver", "felix", "courtnee", "dog", "coach", "grandma", "pizzaguy", "alien"]
grid("faces.png", 4, 3, ["face-" + n for n in WHO], 200)
# the moods sheet has a see-through white haze behind the faces instead of real transparency: only keep solid pixels
MOODS = ["rick", "karah", "eli", "oliver", "felix", "laurel"]
grid("faces-moods.png", 6, 3, ["mood-%s-%s" % (n, m) for m in ("happy", "worried", "grumpy") for n in MOODS], 150, thresh=215)
grid("courtnee-garage.png", 3, 2, ["court-welcome", "court-wrench", "court-creeper", "court-rocket", "court-bolts", "court-thumbs"], 380)
# the turnaround sheets are only looked at while modelling in Blender; nothing is cut from them.

# ---- vehicles and shop pictures
grid("van-upgrades.png", 3, 2, ["van-%d" % i for i in range(6)], 190)
grid("vehicles.png", 3, 2, ["veh-pickup", "veh-wagon", "veh-icecream", "veh-golfcart", "veh-cruiser", "veh-bus"], 170)
grid("roof-stuff.png", 4, 2, ["roof-box", "roof-kayak", "roof-duck", "roof-antlers", "roof-pizza", "roof-surf", "roof-dish", "roof-tree"], 120, square=True)
grid("places.png", 4, 3, ["pin-school", "pin-soccer", "pin-cart", "pin-pizza", "pin-icecream", "pin-coffee", "pin-books", "pin-falls",
                          "pin-mill", "pin-church", "pin-home", "pin-wrench"], 128)
grid("gadgets.png", 4, 3, ["gad-engine", "gad-tire", "gad-brake", "gad-turbo", "gad-gas", "gad-snack", "gad-gyro", "gad-bubble",
                           "gad-horn", "gad-wings", "gad-hover", "gad-rocket"], 128, square=True)
grid("pickups.png", 4, 3, ["it-grocery", "it-eggs", "it-pizza", "it-books", "it-cleat", "it-lunch", "it-coffee", "it-cake",
                           "it-coin", "it-stopwatch", "it-note", "it-lemonade"], 128, square=True)
grid("hud.png", 4, 2, ["hud-arrow", "hud-ring", "hud-clock", "hud-speedo", "hud-star", "hud-star-empty", "hud-bubble", "hud-fare"], 128)
grid("stickers.png", 4, 2, ["sticker-%d" % i for i in range(1, 9)], 128, square=True)
# The library's courtnee-costumes sheets are NOT used: they dress him as characters from a well-known space movie,
# and this game must not copy the look of any movie. The hidden Uncle Courtnees use his garage poses instead.

# ---- textures (power-of-two squares) and skies
for n, s in [("road", 256), ("sidewalk", 256), ("grass", 512), ("dirt", 256), ("brick", 512), ("siding", 256), ("roof", 256), ("glass", 512),
             ("store", 512), ("parking", 512), ("water", 256), ("snow", 256), ("moon", 512), ("star-road", 512), ("corn", 512),
             ("gravel", 256), ("barn", 256)]:
    im = load("tex-%s.png" % n)
    if not im: print("MISSING tex", n); continue
    save(im.convert("RGB").resize((s, s), Image.LANCZOS), os.path.join(TX, n + ".webp"), q=80)
for n in ["morning", "rain", "sunset", "night", "snow", "space"]:
    im = load("sky-%s.png" % n)
    if not im: print("MISSING sky", n); continue
    save(im.convert("RGB").resize((2048, 1024) if n == "space" else (1024, 512), Image.LANCZOS), os.path.join(TX, "sky-" + n + ".webp"), q=76)

# ---- the list of pictures that exist: the game only ever asks for these and draws a stand-in for the rest
with open(os.path.join(SP, "have.js"), "w") as f:
    f.write("// written by tools/cut_art.py: every picture that exists, without \".webp\"\n")
    f.write("window.LT = window.LT || {}; LT.HAVE = {};\n")
    f.write("\"" + " ".join(sorted(made)) + "\".split(\" \").forEach(function(n){ LT.HAVE[n] = true; });\n")
print(len(made), "pictures")

# ---- a browser will not let WebGL use a picture opened straight from the disk (a file:// page), so the pictures that
# go onto 3D things are also packed into one script as text. index.html loads it only when opened from the disk.
IN3D = ("tex/", "sprites/court-", "sprites/sticker-", "sprites/pin-", "sprites/it-", "sprites/hud-arrow", "sprites/hud-ring", "sprites/face-")
with open(os.path.join(TX, "pack.js"), "w") as f:
    f.write("// written by tools/cut_art.py: the 3D pictures as text, used only when the game is opened from the disk\n")
    f.write("window.LT = window.LT || {}; LT.PACK = {\n")
    for n in sorted(made):
        if n.startswith(IN3D):
            with open(os.path.join(out, n + ".webp"), "rb") as g:
                f.write("\"%s.webp\":\"data:image/webp;base64,%s\",\n" % (n, base64.b64encode(g.read()).decode()))
    f.write("\"\":\"\"};\n")

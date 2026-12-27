#!/usr/bin/env python3
"""Cut ChatGPT's art for Felix's Cosmic Kart Cup (Drive folder "7 Felix") into the webp files the game loads.
Usage: python3 tools/cut_art.py <folder with the PNGs> <game folder> [<library art folder with courtnee-costumes-a/b.png>]
Writes sprites/*.webp, tex/*.webp and sprites/have.js (the list of pictures that exist).
Oliver's portrait is the one exception: it comes from tools/src/oliver-portrait.webp (see tools/oliver_portrait.py)."""
import sys, os
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
lib = sys.argv[3] if len(sys.argv) > 3 else None
SP, TX = os.path.join(out, "sprites"), os.path.join(out, "tex")
made = []

def load(name, folder=None):
    p = os.path.join(folder or src, name)
    return Image.open(p).convert("RGBA") if os.path.exists(p) else None

def clean(im, thresh=40):
    """ChatGPT leaves a faint glow in the 'transparent' area: drop everything below the threshold."""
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
        for i in range(max(1, want - win), min(size - 1, want + win) + 1):
            if not used[i]:
                if run is None: run = i
            if (used[i] or i == min(size - 1, want + win)) and run is not None:
                seg = (run, i)
                if best is None or seg[1] - seg[0] > best[1] - best[0]: best = seg
                run = None
        edges.append((best[0] + best[1])//2 if best else want)
    edges.append(size)
    return edges

def grid(name, cols, rows, names, height, square=False, folder=None):
    im = load(name, folder)
    if not im: print("MISSING", name); return
    im = clean(im)
    mask = im.getchannel("A").point(lambda a: 255 if a > 40 else 0)
    ys = cuts(mask, rows, False)
    for r in range(rows):
        band = im.crop((0, ys[r], im.width, ys[r + 1]))
        xs = cuts(band.getchannel("A").point(lambda a: 255 if a > 40 else 0), cols, True)
        for c in range(cols):
            n = names[r*cols + c] if r*cols + c < len(names) else None
            if not n: continue
            cell = band.crop((xs[c], 0, xs[c + 1], band.height))
            b = bbox(cell)
            if not b: print("EMPTY", name, n); continue
            cell = cell.crop(b)
            if square:
                s = max(cell.size); sq = Image.new("RGBA", (s, s), (0, 0, 0, 0))
                sq.paste(cell, ((s - cell.width)//2, (s - cell.height)//2)); cell = sq
            save(cell, os.path.join(SP, n + ".webp"), height)

def whole(name, dest, width, q=80):
    im = load(name)
    if not im: print("MISSING", name); return
    save(im.convert("RGB"), dest, width=width, q=q)

# ---- covers and menus
logo = load("logo.png")
if logo:
    logo = clean(logo, 60); save(logo.crop(bbox(logo)), os.path.join(SP, "logo.webp"), width=760, q=88)
whole("banner.png", os.path.join(SP, "banner.webp"), 1024)
whole("bg-menu.png", os.path.join(SP, "bg-menu.webp"), 1024, q=76)
poster = load("poster.png")
if poster:
    save(poster.convert("RGB"), os.path.join(SP, "cover.webp"), height=720, q=82)

# ---- racer portraits and reaction faces
FAM = ["felix", "oliver", "eli", "karah", "laurel", "rick", "courtnee"]
WEIRD = ["burrito", "turtle", "yeti", "sprinkles", "moo", "lizard", "toaster", "blorp"]
# Oliver is the exception: the sheets drew him with long hair, so his portrait comes from his own picture
# (tools/src/oliver-portrait.webp, see tools/oliver_portrait.py) and his three reaction faces are not cut at all;
# the game shows his portrait for those, as it does for the oddballs. None in a name list = skip that cell.
OWN = ["oliver"]
grid("faces-family.png", 4, 2, [None if n in OWN else "face-" + n for n in FAM] + ["face-mystery"], 260)
for kind in ("happy", "dizzy", "lose"):
    grid("faces-family-%s.png" % kind, 4, 2, [None if n in OWN else "face-%s-%s" % (n, kind) for n in FAM], 240)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import oliver_portrait
print("sprites/face-oliver", oliver_portrait.make(os.path.join(SP, "face-oliver.webp"))); made.append("sprites/face-oliver")
for kind in ("happy", "dizzy", "lose"):   # left over from an older run
    old = os.path.join(SP, "face-oliver-%s.webp" % kind)
    if os.path.exists(old): os.remove(old)
grid("faces-weird.png", 4, 2, ["face-" + n for n in WEIRD], 260)
# the turnaround sheets are only looked at while modelling the 3D racers; nothing is cut from them.

# ---- karts, items, parts
grid("karts.png", 3, 2, ["kart-%d" % i for i in range(6)], 150)
grid("karts-b.png", 3, 2, ["kart-%d" % i for i in range(6, 12)], 150)
grid("items.png", 4, 3, ["item-fizz", "item-comet", "item-slime", "item-squid", "item-goggles", "item-shield", "item-shrink", "item-gummy",
                         "item-tractor", "item-triple", "item-blackhole", "item-warp"], 128, square=True)
grid("item-box.png", 1, 1, ["item-box"], 256, square=True)
grid("hats.png", 4, 2, ["hat-%d" % i for i in range(1, 9)], 120)
grid("stickers.png", 4, 2, ["sticker-%d" % i for i in range(1, 9)], 128, square=True)
grid("wheels.png", 4, 2, ["wheel-%d" % i for i in range(8)], 128, square=True)
grid("trophies.png", 4, 2, ["trophy-rocket", "trophy-comet", "trophy-nebula", "trophy-mack", "trophy-galaxy", "medal-1", "medal-2", "medal-3"], 240)
grid("builder-pieces.png", 5, 2, ["piece-straight", "piece-gentle", "piece-sharp", "piece-hill", "piece-jump",
                                  "piece-loop", "piece-tunnel", "piece-bridge", "piece-boost", "piece-items"], 110)
for i in range(1, 13):
    whole("track-%02d.png" % i, os.path.join(SP, "track-%02d.webp" % i), 512, q=76)

# ---- Uncle Courtnee's twelve costumes from the library art (he stands beside every track in a different one)
if lib:
    grid("courtnee-costumes-a.png", 3, 2, ["costume-%d" % i for i in range(6)], 300, folder=lib)
    grid("courtnee-costumes-b.png", 3, 2, ["costume-%d" % i for i in range(6, 12)], 300, folder=lib)

# ---- textures (power-of-two squares) and skies
for n, s in [("asphalt", 256), ("dirt", 256), ("grass", 256), ("sand", 256), ("snow", 256), ("lava-rock", 512), ("cheese", 512), ("metal", 256),
             ("moon", 512), ("crystal", 512), ("star-road", 512), ("curb", 128), ("checker", 128)]:
    im = load("tex-%s.png" % n)
    if not im: print("MISSING tex", n); continue
    save(im.convert("RGB").resize((s, s), Image.LANCZOS), os.path.join(TX, n + ".webp"), q=80)
for n in ["day", "sunset", "night", "space", "snow", "cave"]:
    im = load("sky-%s.png" % n)
    if not im: print("MISSING sky", n); continue
    save(im.convert("RGB").resize((2048, 1024) if n in ("space", "cave") else (1024, 512), Image.LANCZOS), os.path.join(TX, "sky-" + n + ".webp"), q=78)

# ---- the list of pictures that exist: the game only ever asks for these and draws a stand-in for the rest
with open(os.path.join(SP, "have.js"), "w") as f:
    f.write("// written by tools/cut_art.py: every picture that exists, without \".webp\"\n")
    f.write("FK.HAVE = {};\n")
    f.write("\"" + " ".join(sorted(made)) + "\".split(\" \").forEach(function(n){ FK.HAVE[n] = true; });\n")
print(len(made), "pictures")

# ---- a browser will not let WebGL use a picture opened straight from the disk (a file:// page), so the pictures that
# go onto 3D things (ground, road, sky, kart stickers, the costume cut-outs) are also packed into one script as text.
# index.html loads it only when the game is opened from the disk; on a web site the .webp files are used as normal.
import base64
with open(os.path.join(TX, "pack.js"), "w") as f:
    f.write("// written by tools/cut_art.py: the 3D pictures as text, used only when the game is opened from the disk\n")
    f.write("FK.PACK = {\n")
    for n in sorted(made):
        if n.startswith("tex/") or n.startswith("sprites/costume-") or n.startswith("sprites/sticker-"):
            with open(os.path.join(out, n + ".webp"), "rb") as g:
                f.write("\"%s.webp\":\"data:image/webp;base64,%s\",\n" % (n, base64.b64encode(g.read()).decode()))
    f.write("\"\":\"\"};\n")

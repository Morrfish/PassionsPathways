#!/usr/bin/env python3
"""Cut ChatGPT's pictures for "Oliver and the Story That Wouldn't Behave" into the webp files the game loads.
Usage: python3 tools/cut_art.py <folder with Oliver's PNGs> <library art folder (courtnee-costumes-a/b.png)> <game folder>
Writes <game>/sprites/*.webp, <game>/tex/*.webp and <game>/sprites/have.js (the list of every picture that exists).

Sheets are cut by finding the empty gaps between the drawings (the grids ChatGPT makes are never quite
even), then each cell is trimmed to its alpha bounding box. Faint haze (low alpha) is removed first."""
import sys, os
import numpy as np
from PIL import Image

src, lib, game = sys.argv[1], sys.argv[2], sys.argv[3]
SPR, TEX = os.path.join(game, "sprites"), os.path.join(game, "tex")
os.makedirs(SPR, exist_ok=True); os.makedirs(TEX, exist_ok=True)
made = []

def load(name, folder=None, haze=True):
    p = os.path.join(folder or src, name + ".png")
    if not os.path.exists(p):
        print("MISSING", name); return None
    im = Image.open(p).convert("RGBA")
    if haze:
        a = np.asarray(im).copy()
        al = a[..., 3].astype(np.float32)
        a[..., 3] = (np.clip((al - 110) / (215 - 110), 0, 1) * 255).astype(np.uint8)
        im = Image.fromarray(a, "RGBA")
    return im

def save(im, name, height=None, width=None, q=84, folder=None, rgb=False):
    if height and im.height > height:
        im = im.resize((max(1, round(im.width * height / im.height)), height), Image.LANCZOS)
    if width and im.width > width:
        im = im.resize((width, max(1, round(im.height * width / im.width))), Image.LANCZOS)
    if rgb: im = im.convert("RGB")
    im.save(os.path.join(folder or SPR, name + ".webp"), "WEBP", quality=q, method=4)
    made.append(("tex/" if folder == TEX else "") + name)
    print("%-22s %s" % (name, im.size))

def cuts(proj, n):
    """Split a 1-D occupancy profile into n parts: for each ideal grid line pick the emptiest spot nearby."""
    L = len(proj); out = [0]
    for i in range(1, n):
        ideal = L * i / n; span = int(L / n * 0.3)
        lo, hi = int(ideal - span), int(ideal + span)
        seg = proj[lo:hi].astype(np.float64)
        # prefer empty, then close to the ideal line
        cost = seg * 1000 + np.abs(np.arange(lo, hi) - ideal)
        out.append(lo + int(np.argmin(cost)))
    out.append(L); return out

def grid(im, cols, rows):
    al = np.asarray(im.getchannel("A")) > 40
    ys = cuts(al.sum(axis=1), rows); cells = []
    for r in range(rows):
        band = al[ys[r]:ys[r + 1]]
        xs = cuts(band.sum(axis=0), cols)
        for c in range(cols):
            cell = im.crop((xs[c], ys[r], xs[c + 1], ys[r + 1]))
            bb = cell.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
            cells.append(cell.crop(bb) if bb else None)
    if os.environ.get("DEBUG"): print("grid", ys, [c.size if c else None for c in cells])
    return cells

def key_white(im):
    """boss.png came with a solid whitish haze instead of real transparency: flood the near-white
    background in from the edges and make it clear."""
    from collections import deque
    a = np.asarray(im.convert("RGBA")).copy()
    rgb = a[..., :3].astype(np.int32)
    white = (rgb.min(axis=2) > 222) & ((rgb.max(axis=2) - rgb.min(axis=2)) < 22)
    h, w = white.shape; seen = np.zeros((h, w), bool); q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if white[y, x] and not seen[y, x]: seen[y, x] = True; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if white[y, x] and not seen[y, x]: seen[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and white[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True; q.append((ny, nx))
    a[..., 3] = np.where(seen, 0, 255).astype(np.uint8)
    out = Image.fromarray(a, "RGBA")
    from PIL import ImageFilter
    al = out.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out.putalpha(al); return out

def sheet(name, cols, rows, names, height, folder=None, haze=True, white=False):
    im = load(name, folder, haze and not white)
    if im is None: return
    if white: im = key_white(im)
    for cell, n in zip(grid(im, cols, rows), names):
        if cell is not None and n: save(cell, n, height=height)

def full(name, out, width=None, height=None, q=80):
    p = os.path.join(src, name + ".png")
    if not os.path.exists(p): print("MISSING", name); return
    save(Image.open(p).convert("RGB"), out, width=width, height=height, q=q, rgb=True)

def trimmed(name, out, height=None, width=None):
    im = load(name)
    if im is None: return
    bb = im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
    save(im.crop(bb), out, height=height, width=width)

CRE = ["dragon", "goblin", "chicken", "troll", "slime", "skeleton", "frog", "llama", "penguin", "sheep", "robot", "crab"]
MOD = ["giant", "tiny", "sparkly", "grumpy", "sleepy", "bouncy", "stinky", "ghostly", "fiery", "frozen", "polite", "backwards"]
THI = ["sword", "rubberchicken", "spatula", "trombone", "noodle", "wand", "fishingpole", "umbrella", "baguette", "mop", "boomerang", "sandwich"]
WA = ["sunny", "snowing", "meatballs", "foggy", "windy", "frogs", "dance", "sneeze", "juggle", "burp", "sing", "tickle", "yodel", "nap", "shout"]
RID = ["snail", "ostrich", "skateboard", "carpet", "cart", "horse"]

# covers and full pictures
trimmed("logo", "logo", width=900)
full("poster", "cover", height=720)
full("banner", "banner", width=1024)
full("bg-menu", "bg-menu", width=1024)
full("storyteller-chair", "chair", width=1024)
full("ending", "ending", width=1024)
for i in range(1, 13): full("chapter-%02d" % i, "chapter-%02d" % i, width=1024, q=76)
trimmed("storybook", "storybook", width=1024)

# people
sheet("oliver-faces", 3, 2, ["oliver-face-%d" % i for i in range(6)], 256)
sheet("oliver-turnaround", 4, 1, ["oliver-turn-%d" % i for i in range(4)], 400)
sheet("faces-family", 3, 2, ["face-rick", "face-laurel", "face-karah", "face-eli", "face-felix", "face-granny"], 256)
sheet("family-turnaround", 5, 2, ["fam-rick", "fam-laurel", "fam-karah", "fam-eli", "fam-felix"] + [None] * 5, 400)
sheet("storyteller", 3, 2, ["teller-%d" % i for i in range(6)], 420)
sheet("courtnee-costumes-a", 3, 2, ["costume-%d" % i for i in range(6)], 400, folder=lib)
sheet("courtnee-costumes-b", 3, 2, ["costume-%d" % i for i in range(6, 12)], 400, folder=lib)

# creatures: front and side of each
for sh, part in (("creatures-a", CRE[0:4]), ("creatures-b", CRE[4:8]), ("creatures-c", CRE[8:12])):
    names = []
    for n in part: names += ["cr-%s-f" % n, "cr-%s-s" % n]
    names = names[0:4] + names[4:8]
    sheet(sh, 4, 2, names, 340)
sheet("boss", 4, 2, ["cr-eraser-f", "cr-eraser-s", "cr-scribble-f", "cr-scribble-s", "throne", None, "chest", None], 380, white=True)
sheet("rides", 3, 2, ["ride-" + n for n in RID], 300)

# cards, icons, interface
sheet("card-blank", 4, 2, ["card-%d" % i for i in range(8)], 330)
sheet("icons-creatures", 4, 3, ["ic-" + n for n in CRE], 150)
sheet("icons-describing", 4, 3, ["ic-" + n for n in MOD], 150)
sheet("icons-things", 4, 3, ["ic-" + n for n in THI], 220)
sheet("icons-weather-action", 5, 3, ["ic-" + n for n in WA], 150)
sheet("ui", 3, 2, ["ui-banner", "ui-quill", "ui-heart", "ui-coin", "ui-scroll", "ui-blank"], 160)

# textures and skies
for n in ["grass", "path", "cobble", "castle", "wood", "thatch", "swamp", "sand", "ice", "lava", "cloud", "paper", "bark", "leaves"]:
    p = os.path.join(src, "tex-%s.png" % n)
    if not os.path.exists(p): print("MISSING tex-" + n); continue
    save(Image.open(p).convert("RGB").resize((512, 512), Image.LANCZOS), "tex-" + n, q=80, folder=TEX, rgb=True)
for n in ["day", "sunset", "night", "storm", "paper"]:
    p = os.path.join(src, "sky-%s.png" % n)
    if not os.path.exists(p): print("MISSING sky-" + n); continue
    save(Image.open(p).convert("RGB").resize((2048, 1024), Image.LANCZOS), "sky-" + n, q=78, folder=TEX, rgb=True)

with open(os.path.join(SPR, "have.js"), "w") as f:
    f.write("// made by tools/cut_art.py: every picture that exists (the game only ever asks for these)\n")
    f.write("window.OLIVER_HAVE = " + repr(sorted(made)).replace("'", '"') + ";\n")
# Pictures used inside the 3D view cannot be read from file:// pages (the browser blocks it), so they are
# also packed as data URLs into sprites/pack.js. index.html only loads that file when opened from disk.
import base64
pack = {}
for n in sorted(made):
    b = n.split("/")[-1]
    if n.startswith("tex/") or b.startswith(("cr-", "costume-", "ic-")) or b in ("throne", "chest", "ui-coin", "ui-heart", "ui-scroll"):
        path = (n if n.startswith("tex/") else "sprites/" + n) + ".webp"
        pack[path] = "data:image/webp;base64," + base64.b64encode(open(os.path.join(game, path), "rb").read()).decode()
with open(os.path.join(SPR, "pack.js"), "w") as f:
    f.write("// made by tools/cut_art.py: the 3D view's pictures as data URLs, loaded only when the page is opened from disk\n")
    f.write("window.OLIVER_PACK = {\n" + ",\n".join('"%s":"%s"' % kv for kv in pack.items()) + "\n};\n")
print(len(made), "pictures,", len(pack), "packed")

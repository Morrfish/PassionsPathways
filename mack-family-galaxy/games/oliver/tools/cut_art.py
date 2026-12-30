#!/usr/bin/env python3
"""Cut ChatGPT's pictures for "Oliver and the Story That Wouldn't Behave" into the webp files the game loads.
Usage: python3 tools/cut_art.py <folder with Oliver's PNGs> <library art folder (courtnee-costumes-a/b.png)> <game folder> [<folder with the round 2 story pictures>]
Writes <game>/sprites/*.webp, <game>/tex/*.webp and <game>/sprites/have.js (the list of every picture that exists,
and where the blank word card sits in each story picture).
ONLY=story in the environment cuts just the story pictures (story-00..13) and rewrites have.js.
ONLY=boss,icons-weather-action (any source picture names) redoes just those pictures and sprites/pack.js.

Sheets are cut by finding the empty gaps between the drawings (the grids ChatGPT makes are never quite
even), then each cell is trimmed to its alpha bounding box. Faint haze (low alpha) is removed first."""
import sys, os
import numpy as np
from PIL import Image

src, lib, game = sys.argv[1], sys.argv[2], sys.argv[3]
src2 = sys.argv[4] if len(sys.argv) > 4 else src
SPR, TEX = os.path.join(game, "sprites"), os.path.join(game, "tex")
os.makedirs(SPR, exist_ok=True); os.makedirs(TEX, exist_ok=True)
made = []
ONLY = set(os.environ.get("ONLY", "").split(",")) - {"", "story"}
def want(name): return not ONLY or name in ONLY

def load(name, folder=None, haze=True):
    if not want(name): return None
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
    for cell, n in zip(grid(im, cols, rows), names):     # a name can be a list: the same drawing saved under each
        for one in ([n] if isinstance(n, str) else n or []):
            if cell is not None: save(cell, one, height=height)

def full(name, out, width=None, height=None, q=80):
    if not want(name): return
    p = os.path.join(src, name + ".png")
    if not os.path.exists(p): print("MISSING", name); return
    save(Image.open(p).convert("RGB"), out, width=width, height=height, q=q, rgb=True)

def trimmed(name, out, height=None, width=None):
    im = load(name)
    if im is None: return
    bb = im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
    save(im.crop(bb), out, height=height, width=width)

# ---------- story pictures (round 2) ----------
# Seven of them hold a blank parchment card with a big "?": the game writes the word Oliver picked on it.
# For each: E = the box around the "?" (left, top, right, bottom) that gets wiped clean, T = where the word
# goes (middle x, middle y, width, height, tilt in degrees), all measured on the 1536 x 1024 picture.
# grow = how far past the purple to wipe (covers a gold outline), gold = also wipe gold marks inside E.
STORY_CARDS = {
    1:  dict(E=(915, 325, 1145, 660), T=(1050, 500, 235, 350, -3), grow=7),
    2:  dict(E=(850, 300, 1070, 595), T=(970, 450, 360, 270, -1), grow=12),
    3:  dict(E=(415, 560, 750, 820), T=(587, 690, 300, 225, 2), grow=12, gold=True),
    4:  dict(E=(450, 195, 705, 545), T=(580, 368, 355, 320, -9), grow=7),
    5:  dict(E=(706, 440, 934, 556), T=(820, 498, 224, 106, 0), grow=6, gold=True),
    10: dict(E=(410, 160, 700, 585), T=(555, 372, 430, 425, 0), grow=7),
    12: dict(E=(690, 132, 905, 380), T=(782, 265, 440, 205, -3), grow=12),
}
STORY_W = 1024

def wipe_mark(im, E, grow, gold):
    """Paint the "?" out of the card: find the purple (and gold) pixels inside E, grow that a little, and
    fill it with parchment blended in from the clean pixels around it. Returns the patch (RGBA, E-sized)."""
    from PIL import ImageFilter
    a = np.asarray(im.convert("RGB").crop(E)).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mark = (g < r * 0.66) & (b > g * 0.9)                       # purple
    if gold: mark |= (b < r * 0.5) & (g < r * 0.86)             # gold bursts and leaves
    m = Image.fromarray((mark * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * grow + 1))
    mask = np.asarray(m) > 0
    mask[:2] = mask[-2:] = False; mask[:, :2] = mask[:, -2:] = False
    ring = (np.asarray(m.filter(ImageFilter.MaxFilter(7))) > 0) & ~mask
    ry, rx = np.nonzero(ring); rc = a[ry, rx]
    med = np.median(rc, axis=0); ok = np.abs(rc - med).sum(axis=1) < 110   # drop anything that is not parchment
    ry, rx, rc = ry[ok], rx[ok], rc[ok]
    my, mx = np.nonzero(mask); out = a.copy()
    for i in range(0, len(my), 4000):
        d2 = (my[i:i + 4000, None] - ry[None]) ** 2 + (mx[i:i + 4000, None] - rx[None]) ** 2
        w = 1.0 / np.maximum(d2, 1.0) ** 1.5
        out[my[i:i + 4000], mx[i:i + 4000]] = (w[..., None] * rc[None]).sum(axis=1) / w.sum(axis=1)[:, None]
    rng = np.random.default_rng(7)                               # a little paper grain so the fill is not flat
    grain = np.asarray(Image.fromarray((rng.normal(0, 1, mask.shape) * 40 + 128).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32) - 128
    out[mask] += grain[mask][:, None] * 0.6
    alpha = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2))
    patch = Image.fromarray(out.clip(0, 255).astype(np.uint8), "RGB").convert("RGBA"); patch.putalpha(alpha)
    return patch

def story():
    """story-00..13: whole pictures, plus story-NN-card (the wiped patch) for the ones with a word card.
    Returns {chapter: [patch x, y, w, h, word x, y, w, h, tilt]} with every number a percent of the picture."""
    cards = {}
    for i in range(14):
        p = os.path.join(src2, "story-%02d.png" % i)
        if not os.path.exists(p): p = os.path.join(src, "story-%02d.png" % i)
        if not os.path.exists(p): print("MISSING story-%02d" % i); continue
        im = Image.open(p).convert("RGB"); W, H = im.size
        save(im, "story-%02d" % i, width=STORY_W, q=78, rgb=True)
        c = STORY_CARDS.get(i)
        if not c: continue
        E = c["E"]; patch = wipe_mark(im, E, c.get("grow", 7), c.get("gold", False))
        k = STORY_W / W
        save(patch.resize((round(patch.width * k), round(patch.height * k)), Image.LANCZOS), "story-%02d-card" % i, q=86)
        tx, ty, tw, th, ta = c["T"]
        cards[i] = [round(v, 2) for v in (E[0] * 100 / W, E[1] * 100 / H, (E[2] - E[0]) * 100 / W, (E[3] - E[1]) * 100 / H,
                                           (tx - tw / 2) * 100 / W, (ty - th / 2) * 100 / H, tw * 100 / W, th * 100 / H)] + [ta]
    return cards

def write_have(cards):
    names = sorted([f[:-5] for f in os.listdir(SPR) if f.endswith(".webp")] + ["tex/" + f[:-5] for f in os.listdir(TEX) if f.endswith(".webp")])
    with open(os.path.join(SPR, "have.js"), "w") as f:
        f.write("// made by tools/cut_art.py: every picture that exists (the game only ever asks for these)\n")
        f.write("window.OLIVER_HAVE = " + repr(names).replace("'", '"') + ";\n")
        f.write("// the blank word card in each story picture, in percent of the picture:\n")
        f.write("// chapter: [patch left, top, width, height,  word box left, top, width, height, tilt in degrees]\n")
        f.write("window.OLIVER_CARDS = {" + ", ".join("%d:%s" % (k, repr(v)) for k, v in sorted(cards.items())) + "};\n")
    return names

if os.environ.get("ONLY") == "story":
    print(len(write_have(story())), "pictures in have.js"); sys.exit()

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
# boss.png (redone): one row of four on real transparency, front views only: Eraser, scribble, throne, chest.
# The game turns a creature's side picture to face the way it walks, so the front drawing doubles as the side one.
sheet("boss", 4, 1, [["cr-eraser-f", "cr-eraser-s"], ["cr-scribble-f", "cr-scribble-s"], "throne", "chest"], 380)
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
    if not want("tex-" + n): continue
    if not os.path.exists(p): print("MISSING tex-" + n); continue
    save(Image.open(p).convert("RGB").resize((512, 512), Image.LANCZOS), "tex-" + n, q=80, folder=TEX, rgb=True)
for n in ["day", "sunset", "night", "storm", "paper"]:
    p = os.path.join(src, "sky-%s.png" % n)
    if not want("sky-" + n): continue
    if not os.path.exists(p): print("MISSING sky-" + n); continue
    save(Image.open(p).convert("RGB").resize((2048, 1024), Image.LANCZOS), "sky-" + n, q=78, folder=TEX, rgb=True)

if ONLY:   # the list of pictures does not change: leave have.js alone, only repack
    made = sorted([f[:-5] for f in os.listdir(SPR) if f.endswith(".webp")] + ["tex/" + f[:-5] for f in os.listdir(TEX) if f.endswith(".webp")])
else:
    made = write_have(story())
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

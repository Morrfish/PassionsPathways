#!/usr/bin/env python3
"""Cut ChatGPT's pictures for "Toby Rules the House" into the webp files the game loads.
Usage: python3 cut_art.py <folder with the PNGs from Drive "7 Toby"> <the game's sprites folder>

The sheets come with a faint see-through haze around every drawing (alpha 1-60) and "solid"
pixels at alpha 201-254, so alpha is re-mapped first. Each sheet is then split into its
connected blobs and each grid cell keeps the blob(s) that belong to it, so motion lines,
props and neighbours that spill over a grid line can be dropped or kept by choice."""
import sys, os
from collections import deque
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)

def load(name):
    p = os.path.join(src, name)
    if not os.path.exists(p):
        print("MISSING", name); return None
    im = Image.open(p).convert("RGBA")
    a = np.asarray(im).copy()
    al = a[..., 3].astype(np.float32)
    al = np.clip((al - 150) / (200 - 150), 0, 1) * 255     # haze and ground shadows -> 0, solid -> 255
    a[..., 3] = al.astype(np.uint8)
    return Image.fromarray(a, "RGBA")

def label(im, step=4):
    """Connected blobs on a 1/step scale mask. Returns (labels at small scale, list of blob dicts)."""
    al = np.asarray(im.getchannel("A"))
    h, w = al.shape
    sm = al[:h - h % step, :w - w % step].reshape(h // step, step, w // step, step).max(axis=(1, 3)) > 40
    lab = np.zeros(sm.shape, np.int32); blobs = []
    H, W = sm.shape
    for y in range(H):
        for x in range(W):
            if sm[y, x] and not lab[y, x]:
                n = len(blobs) + 1; lab[y, x] = n; q = deque([(y, x)])
                cnt = 0; sx = sy = 0; x0 = x1 = x; y0 = y1 = y
                while q:
                    cy, cx = q.popleft(); cnt += 1; sx += cx; sy += cy
                    x0 = min(x0, cx); x1 = max(x1, cx); y0 = min(y0, cy); y1 = max(y1, cy)
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            ny, nx = cy + dy, cx + dx
                            if 0 <= ny < H and 0 <= nx < W and sm[ny, nx] and not lab[ny, nx]:
                                lab[ny, nx] = n; q.append((ny, nx))
                blobs.append(dict(id=n, n=cnt, cx=sx / cnt * step, cy=sy / cnt * step,
                                  box=(x0 * step, y0 * step, (x1 + 1) * step, (y1 + 1) * step)))
    return lab, blobs

def keep(im, lab, ids, step=4):
    """The picture with only the blobs in ids."""
    m = np.isin(lab, list(ids))
    m = np.repeat(np.repeat(m, step, axis=0), step, axis=1)
    a = np.asarray(im).copy()
    mm = np.zeros(a.shape[:2], bool); mm[:m.shape[0], :m.shape[1]] = m
    a[~mm] = 0
    return Image.fromarray(a, "RGBA")

def save(im, name, height=None, q=86, width=None):
    if height and im.height > height:
        im = im.resize((max(1, round(im.width * height / im.height)), height), Image.LANCZOS)
    if width and im.width > width:
        im = im.resize((width, max(1, round(im.height * width / im.width))), Image.LANCZOS)
    im.save(os.path.join(out, name + ".webp"), "WEBP", quality=q, method=6)
    print("%-18s %s" % (name, im.size))

ONLY = os.environ.get("ONLY")
# balance came standing on a fence, push with a stool, bat with a feather wand: cut those props away
ERASE = {"balance": [(0, 0.76, 1, 1)], "push": [(0.695, 0.635, 1, 1)]}
def sheet(name, cols, rows, names, height, extras=0.0, shared=False, cuts=()):
    """Grid sheet -> one file per cell. Each cell keeps its biggest blob, plus any other blob in the
    cell at least `extras` times as big (0 = keep only the biggest). shared=True crops all cells to
    one common box measured from each cell's own origin (animation frames stay lined up)."""
    if ONLY and ONLY not in name: return
    im = load(name)
    if im is None: return
    if cuts:                      # figures that touch: slice a thin gap between them first
        a = np.asarray(im).copy()
        for x in cuts: a[:, x - 2:x + 3, 3] = 0
        im = Image.fromarray(a, "RGBA")
    lab, blobs = label(im)
    cw, ch = im.width / cols, im.height / rows
    got = []
    for i, n in enumerate(names):
        c, r = i % cols, i // cols
        mine = [b for b in blobs if int(b["cx"] // cw) == c and int(b["cy"] // ch) == r]
        if not mine: print("EMPTY CELL", name, n); got.append(None); continue
        big = max(mine, key=lambda b: b["n"])
        ids = [b["id"] for b in mine if b is big or (extras and b["n"] >= big["n"] * extras)]
        cell = keep(im, lab, ids)
        boxes = [b["box"] for b in mine if b["id"] in ids]
        box = (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))
        got.append((n, cell, box, (c * cw, r * ch)))
    if shared:
        rel = [(b[0] - o[0], b[1] - o[1], b[2] - o[0], b[3] - o[1]) for (_, _, b, o) in [g for g in got if g]]
        u = (min(r[0] for r in rel), min(r[1] for r in rel), max(r[2] for r in rel), max(r[3] for r in rel))
        for g in got:
            if not g: continue
            n, cell, b, o = g
            # line the frames up on their own feet: same box size, bottoms and centres matched
            w, h = u[2] - u[0], u[3] - u[1]
            cx = (b[0] + b[2]) / 2
            x0 = int(round(cx - w / 2)); y1 = b[3]; y0 = int(y1 - h)
            fr = Image.new("RGBA", (int(w), int(h)), (0, 0, 0, 0))
            fr.paste(cell.crop((x0, y0, x0 + int(w), y0 + int(h))), (0, 0))
            save(fr, n, height)
    else:
        for g in got:
            if not g: continue
            n, cell, b, o = g
            cell = cell.crop(b)
            for (x0, y0, x1, y1) in ERASE.get(n, ()):      # props drawn into a pose that the game draws itself
                w, h = cell.size
                cell.paste((0, 0, 0, 0), (int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))
            if n in ERASE: cell = cell.crop(cell.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
            save(cell, n, height)

# ---- Toby ----
# walk / zoom / nap: square 2x2 sheets, drawn with a ground shadow (removed by the alpha re-map) and dust puffs (dropped)
sheet("toby-walk.png", 2, 2, ["walk-0", "walk-1", "walk-2", "walk-3"], 200, shared=True)
sheet("toby-zoom.png", 2, 2, ["zoom-0", "zoom-1", "zoom-2", "zoom-3"], 200, shared=True)
sheet("toby-nap.png", 2, 2, ["nap-0", "nap-1", "nap-2", "nap-3"], 200)
sheet("toby-moves-a.png", 3, 2, ["sit", "wiggle", "leap", "climb", "balance", "land"], 220)
sheet("toby-moves-b.png", 3, 2, ["push", "bat", "carry", "inbox", "flop", "stretch"], 220)
sheet("toby-ref.png", 3, 2, ["stand", "front", "back", "face-sleepy", "face-wide", "face-stare"], 240)
sheet("toby-faces.png", 3, 2, ["f-smug", "f-hungry", "f-alarmed", "f-bliss", "f-chatter", "f-asleep"], 200)
sheet("toby-outfits.png", 4, 2, ["o-collar", "o-bandana", "o-bowtie", "o-crown", "o-jersey", "o-mane", "o-cape", "o-partyhat"], 150)
# ---- family and others ----
sheet("family-home.png", 5, 1, ["p-gideon", "p-erica", "p-claire", "p-caleb", "p-corbin"], 400, extras=0.02, cuts=(646,))
sheet("family-react.png", 5, 2, ["bed-gideon", "bed-erica", "bed-claire", "bed-caleb", "bed-corbin",
                                 "lap-gideon", "lap-erica", "lap-claire", "lap-caleb", "lap-corbin"], 260)
sheet("critters.png", 3, 2, ["c-mouse", "c-cardinal", "c-bluejay", "c-butterfly", "c-dog", "c-squirrel"], 200)
sheet("vacuum.png", 3, 1, ["v-robot", "v-monster", "v-off"], 300, extras=0.01)
# ---- Uncle Courtnee, the visitor (round 2) ----
# 3x2: standing, walking, sitting in a red chair, petting toward his lap, surprised, crouching with a treat.
# Every pose is saved at ONE scale so the game can size him from the standing pose alone.
def visitor(name, names, scale=0.62):
    if ONLY and ONLY not in name: return
    im = load(name)
    if im is None: return
    lab, blobs = label(im)
    cw, ch = im.width / 3, im.height / 2
    for i, n in enumerate(names):
        c, r = i % 3, i // 3
        mine = [b for b in blobs if int(b["cx"] // cw) == c and int(b["cy"] // ch) == r and b["n"] >= 6]
        if not mine: print("EMPTY CELL", name, n); continue
        box = (min(b["box"][0] for b in mine), min(b["box"][1] for b in mine), max(b["box"][2] for b in mine), max(b["box"][3] for b in mine))
        cell = keep(im, lab, [b["id"] for b in mine]).crop(box)
        cell = cell.resize((round(cell.width * scale), round(cell.height * scale)), Image.LANCZOS)
        save(cell, n)
visitor("courtnee-home.png", ["uc-stand", "uc-walk", "uc-sit", "uc-pet", "uc-wow", "uc-treat"])

# ---- things ----
sheet("knockables.png", 4, 2, ["k-cup", "k-pen", "k-plant", "k-remote", "k-mail", "k-salt", "k-balm", "k-frame"], 130)
sheet("toys-treats.png", 4, 2, ["t-treat", "t-mouse", "t-yarn", "t-jingle", "t-wand", "t-catnip", "t-sock", "t-bowl"], 120)
sheet("nap-spots.png", 3, 2, ["n-bed", "n-basket", "n-box", "n-sill", "n-laptop", "n-clothes"], 200)
sheet("boxes.png", 3, 2, ["b-big", "b-medium", "b-shoe", "b-tissue", "b-bowl", "b-gift"], 220)

# ---- rooms ----
def room(name, dest, crop=None, w=1536, q=78):
    if ONLY and ONLY not in name: return
    p = os.path.join(src, name)
    if not os.path.exists(p): print("MISSING", name); return
    im = Image.open(p).convert("RGB")
    if crop: im = im.crop(crop)
    im = im.resize((w, w // 2), Image.LANCZOS)
    im.save(os.path.join(out, dest + ".webp"), "WEBP", quality=q, method=6); print("%-18s %s" % (dest, im.size))

for r in ("living", "kitchen", "bedroom", "laundry", "stairs", "yard", "street", "night"):
    room("bg-%s.png" % r, "bg-" + r)
# bg-kids.png came with white bars above and below and a wooden frame: keep the room inside it
room("bg-kids.png", "bg-kids", crop=(0, 137, 1774, 800))

# ---- covers ----
im = None if ONLY else load("logo.png")
if im is not None:
    lab, blobs = label(im); big = max(blobs, key=lambda b: b["n"])
    save(keep(im, lab, [b["id"] for b in blobs if b["n"] > 20]).crop(big["box"]), "logo", width=720, q=88)
for name, dest, size in () if ONLY else (("poster.png", "cover", (600, 800)), ("banner.png", "banner", (1024, 683))):
    p = os.path.join(src, name)
    if not os.path.exists(p): print("MISSING", name); continue
    im = Image.open(p).convert("RGB")
    tw, th = size; s = max(tw / im.width, th / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = (im.width - tw) // 2; y = 0 if dest == "cover" else (im.height - th) // 2
    im.crop((x, y, x + tw, y + th)).save(os.path.join(out, dest + ".webp"), "WEBP", quality=82, method=6)
    print("%-18s %s" % (dest, size))
im = Image.open(os.path.join(src, "poster.png")).convert("RGB") if os.path.exists(os.path.join(src, "poster.png")) and not ONLY else None
if im is not None:
    im.resize((768, 1152), Image.LANCZOS).save(os.path.join(out, "poster.webp"), "WEBP", quality=80, method=6)

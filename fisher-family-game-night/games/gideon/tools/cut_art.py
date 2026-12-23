#!/usr/bin/env python3
"""Cut ChatGPT's art for Gideon: The Game (Drive folder "2 Gideon") into the webp files the game loads.
Usage: python3 cut_art.py <folder with the PNGs> <sprites folder>
Sheets are cut by what is really in them: every blob of paint is found, given to the grid cell its
middle sits in, and each cell is cropped to its own paint (so nothing spills in from a neighbour)."""
import sys, os
from collections import deque
from PIL import Image, ImageFilter, ImageChops

src, out = sys.argv[1], sys.argv[2]
T = 40  # alpha below this is glow/haze, not paint

def load(name):
    p = os.path.join(src, name)
    return Image.open(p).convert("RGBA") if os.path.exists(p) else None

def clean(im):
    """Drop the faint glow ChatGPT leaves around figures."""
    a = im.getchannel("A").point(lambda v: 0 if v < T else v)
    im.putalpha(a); return im

def blobs(im, k=4):
    """Connected blobs of paint on a k-times smaller mask -> list of (pixels, bbox in full-size px)."""
    w, h = im.width // k, im.height // k
    m = im.getchannel("A").resize((w, h), Image.BILINEAR).point(lambda v: 255 if v > T else 0)
    px = m.load(); seen = [[False] * w for _ in range(h)]; res = []; lab = Image.new("L", (w, h), 0); lp = lab.load()
    for y in range(h):
        for x in range(w):
            if px[x, y] and not seen[y][x]:
                q = deque([(x, y)]); seen[y][x] = True; n = 0; x0 = x1 = x; y0 = y1 = y
                pts = []
                while q:
                    cx, cy = q.popleft(); n += 1; pts.append((cx, cy))
                    x0 = min(x0, cx); x1 = max(x1, cx); y0 = min(y0, cy); y1 = max(y1, cy)
                    for dx, dy in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)):
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < w and 0 <= ny < h and px[nx, ny] and not seen[ny][nx]:
                            seen[ny][nx] = True; q.append((nx, ny))
                if n > 6: res.append((n, (x0 * k, y0 * k, (x1 + 1) * k, (y1 + 1) * k), pts))
    return res

def cells(im, cols, rows, main_only=()):
    """-> one cropped image per grid cell. main_only: cell indexes that keep only their biggest blob."""
    cw, ch = im.width / cols, im.height / rows
    per = [[] for _ in range(cols * rows)]
    for n, b, pts in blobs(im):
        cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
        per[min(rows - 1, int(cy // ch)) * cols + min(cols - 1, int(cx // cw))].append((n, b, pts))
    res = []
    for i, bl in enumerate(per):
        if not bl: res.append(None); continue
        if i in main_only: bl = [max(bl, key=lambda t: t[0])]
        big = max(bl, key=lambda t: t[0])[1]
        u = [min(b[0] for _, b, _p in bl), min(b[1] for _, b, _p in bl), max(b[2] for _, b, _p in bl), max(b[3] for _, b, _p in bl)]
        cell = Image.new("RGBA", im.size, (0, 0, 0, 0))
        for _, b, _p in bl:
            cell.paste(im.crop(b), b[:2])
        if i in main_only:
            # keep only the paint that belongs to the main blob (a thrown bag, a board, a headset go away)
            k = 4; m = Image.new("L", (im.width // k, im.height // k), 0); mp = m.load()
            for x, y in bl[0][2]: mp[x, y] = 255
            m = m.resize(im.size, Image.NEAREST).filter(ImageFilter.MaxFilter(9))
            cell.putalpha(ImageChops.multiply(cell.getchannel("A"), m))
        if i in main_only:
            u = list(big)
        u = [max(0, u[0] - 3), max(0, u[1] - 3), min(im.width, u[2] + 3), min(im.height, u[3] + 3)]
        res.append((cell, u))
    return res

def save(im, name, height, q=86):
    if im.height > height:
        im = im.resize((max(1, round(im.width * height / im.height)), height), Image.LANCZOS)
    p = os.path.join(out, name + ".webp"); os.makedirs(os.path.dirname(p), exist_ok=True)
    im.save(p, "WEBP", quality=q, method=6); print(name, im.size)

def poses(name, names, height=300, main_only=(), heights=None, erase=None):
    im = load(name)
    if not im: print("MISSING", name); return
    im = clean(im)
    if erase: im.paste((0, 0, 0, 0), erase)   # something drawn touching the figure that the game draws itself
    for i, (c, n) in enumerate(zip(cells(im, 3, 2, main_only), names)):
        if c and n: save(c[0].crop(c[1]), n, (heights or {}).get(n, height))

def anim(name, base, height=300):
    """2x2 sheet -> 4 frames in one shared box so they line up (feet on one ground line)."""
    im = load(name)
    if not im: print("MISSING", name); return
    im = clean(im); cs = cells(im, 2, 2); cw, ch = im.width // 2, im.height // 2
    # boxes relative to each cell's own corner
    rel = []
    for i, c in enumerate(cs):
        ox, oy = (i % 2) * cw, (i // 2) * ch; u = c[1]
        rel.append((u[0] - ox, u[1] - oy, u[2] - ox, u[3] - oy))
    box = (min(r[0] for r in rel), min(r[1] for r in rel), max(r[2] for r in rel), max(r[3] for r in rel))
    for i, c in enumerate(cs):
        ox, oy = (i % 2) * cw, (i // 2) * ch
        save(c[0].crop((box[0] + ox, box[1] + oy, box[2] + ox, box[3] + oy)), "%s-%d" % (base, i), height)

anim("gideon-run.png", "g-run"); anim("gideon-run-up.png", "g-up"); anim("gideon-throw.png", "g-throw")
anim("gideon-kick.png", "g-kick"); anim("gideon-cheer.png", "g-cheer", 340); anim("wolverine-run.png", "w-run")
poses("gideon-ref.png", ["g-front", "g-side", "g-back", "g-face", "g-face-cheer", "g-face-game"], 320)
poses("gideon-actions.png", ["g-jump", "g-slide", "g-juke", "g-push", "g-dive", "g-catch"], 300, main_only=(5,),
      heights={"g-slide": 200, "g-dive": 190, "g-jump": 340})
poses("gideon-fan.png", ["f-toss", "f-finger", "f-drum", "f-trophy", "f-dance", "f-bench"], 320, main_only=(0,),
      erase=(232, 335, 512, 512))  # round 1: the cornhole board touches Gideon's shoe
poses("wolverine-players.png", ["w-line", "w-tackler", "w-qb", "w-top", "w-dive", "w-dizzy"], 280, main_only=(1, 4),
      heights={"w-dive": 170, "w-line": 240})
poses("wolverine-extras.png", ["w-mascot", "w-mascot-mad", "w-mascot-cry", "w-fan-toss", "w-fan-sad", "w-coach"], 300,
      main_only=(3, 5))
poses("wolverine-captain.png", ["c-stand", "c-charge", "c-throw", "c-stomp", "c-dizzy", "c-down"], 400, main_only=(1,),
      heights={"c-down": 260})
poses("buckeye-team.png", ["b-rec-run", "b-rec-catch", "b-block", "b-band", "b-fan", "b-coach"], 280)
poses("items-a.png", ["i-ball", "i-ball-blue", "i-bag", "i-bag-blue", "i-trophy", "i-pants"], 160, heights={"i-trophy": 260})
poses("items-b.png", ["i-board", "i-cooler", "i-camera", "i-cable", "i-leaf", "i-flag"], 200, heights={"i-leaf": 120})

for name, w, q in (("bg-tailgate", 1280, 80), ("bg-tunnel", 1536, 80), ("bg-field-side", 1536, 80), ("bg-field-top", 768, 82),
                   ("bg-goalposts", 1280, 80), ("bg-snow", 1536, 80), ("bg-night", 1280, 80), ("bg-locker", 1280, 80),
                   ("bg-victory", 1280, 80)):
    im = load(name + ".png")
    if not im: print("MISSING", name); continue
    im = im.convert("RGB"); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(out, name + ".webp"), "WEBP", quality=q, method=6); print(name, im.size)

im = load("logo.png")
if im:
    im = clean(im); b = im.getchannel("A").point(lambda v: 255 if v > T else 0).getbbox(); save(im.crop(b), "logo", 420, 88)
im = load("poster.png")
if im:
    im = im.convert("RGB"); h = im.width * 4 // 3; im = im.crop((0, 0, im.width, h)).resize((600, 800), Image.LANCZOS)
    im.save(os.path.join(out, "cover.webp"), "WEBP", quality=84, method=6); print("cover", im.size)
im = load("banner.png")
if im:
    im = im.convert("RGB").resize((1024, 683), Image.LANCZOS)
    im.save(os.path.join(out, "banner.webp"), "WEBP", quality=82, method=6); print("banner", im.size)

# ---------- round 2: real uniforms, extra gear, Uncle Courtnee ----------
def grid(name, cols, rows, names, height, shared=False, main_only=()):
    """cols x rows sheet -> one picture per cell. shared: every cell is cropped to one common box (measured from
    its own cell corner) so the figures line up when the game swaps one for another."""
    im = load(name)
    if not im: print("MISSING", name); return
    im = clean(im); cs = cells(im, cols, rows, main_only); cw, ch = im.width // cols, im.height // rows
    if shared:
        rel = []
        for i, c in enumerate(cs):
            ox, oy = (i % cols) * cw, (i // cols) * ch; u = c[1]; rel.append((u[0] - ox, u[1] - oy, u[2] - ox, u[3] - oy))
        box = (min(r[0] for r in rel), min(r[1] for r in rel), max(r[2] for r in rel), max(r[3] for r in rel))
    for i, (c, n) in enumerate(zip(cs, names)):
        if not c or not n: continue
        if shared:
            ox, oy = (i % cols) * cw, (i // cols) * ch
            save(c[0].crop((box[0] + ox, box[1] + oy, box[2] + ox, box[3] + oy)), n, height)
        else: save(c[0].crop(c[1]), n, height)

# six standing Gideons, one per uniform (blank chests: the game paints the chosen number on). Each is cropped to its
# own paint: the game stands every picture on its feet, bottom middle, so they line up there.
grid("gideon-uniforms.png", 3, 2, ["un-scarlet", "un-white", "un-gray", "un-black", "un-throw", "un-hoodie"], 380)
# eight pieces of gear, 4 x 2
grid("gideon-extras.png", 4, 2, ["x-helmet", "x-visor", "x-bands", "x-gloves", "x-cleats", "x-towel", "x-eyeblack", "x-badge"], 150)
# Uncle Courtnee, Gideon's tailgate buddy, 3 x 2
grid("courtnee-fan.png", 3, 2, ["uc-cheer", "uc-toss", "uc-finger", "uc-five", "uc-grill", "uc-jump"], 320)

# which optional pictures are there (so the game never asks for a file that is missing)
have = {k: os.path.exists(os.path.join(out, "bg-%s.webp" % k)) for k in ("locker", "victory")}
have["uniforms"] = os.path.exists(os.path.join(out, "un-hoodie.webp")); have["extras"] = os.path.exists(os.path.join(out, "x-badge.webp"))
have["courtnee"] = os.path.exists(os.path.join(out, "uc-jump.webp"))
open(os.path.join(out, "have.js"), "w").write("window.GIDEON_ART=" + str(have).replace("True", "true").replace("False", "false").replace("'", '"') + ";\n")

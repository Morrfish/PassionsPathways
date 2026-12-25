#!/usr/bin/env python3
"""Cut ChatGPT's round-1 art for Caleb's Power Quest into the webp files the game loads.
Usage: python3 tools/cut_art.py <folder with the Drive PNGs> <game folder>/sprites
       python3 tools/cut_art.py ui <folder with the caleb-story-*, caleb-btn-* and caleb-icons PNGs> <game folder>/sprites
The second form cuts only the opening-story pictures (sprites/story) and the menu plates, focus ring, round
buttons and icons (sprites/ui); it leaves every other file and meta.json alone. caleb-story-frame.png is not
used by the game (its text window is too small for the story lines on a phone), so it is not cut.
The sheets come with soft glow halos instead of clean transparency, so every sheet's alpha is
re-mapped (lo..hi -> 0..255) before cells are cropped to what is really in them."""
import sys, os, json
from PIL import Image, ImageFilter
import numpy as np

UI_ONLY = len(sys.argv) > 1 and sys.argv[1] == "ui"   # python3 tools/cut_art.py ui <folder with the caleb-*.png files> <game>/sprites
src, out = (sys.argv[2], sys.argv[3]) if UI_ONLY else (sys.argv[1], sys.argv[2])
META = {}

def load(name, lo=110, hi=225):
    p = os.path.join(src, name)
    if not os.path.exists(p): return None
    im = Image.open(p).convert("RGBA")
    a = np.asarray(im).astype(np.float32)
    al = np.clip((a[..., 3] - lo) / float(hi - lo), 0, 1) * 255
    a[..., 3] = al
    return Image.fromarray(a.astype(np.uint8), "RGBA")

def bbox(im, t=40):
    return im.getchannel("A").point(lambda a: 255 if a > t else 0).getbbox()

def cells(im, cols, rows):
    w, h = im.width / cols, im.height / rows
    return [im.crop((round(c*w), round(r*h), round((c+1)*w), round((r+1)*h))) for r in range(rows) for c in range(cols)]

def main_blob(cell, gap=26):
    """Keep the big figure; drop specks separated from it by a clear column gap near the cell edge."""
    a = np.asarray(cell.getchannel("A")) > 40
    col = a.any(axis=0); xs = np.where(col)[0]
    if len(xs) == 0: return cell
    runs = []; s = xs[0]; p = xs[0]
    for x in xs[1:]:
        if x - p > gap: runs.append((s, p)); s = x
        p = x
    runs.append((s, p))
    if len(runs) < 2: return cell
    big = max(runs, key=lambda r: a[:, r[0]:r[1]+1].sum())
    keep = [r for r in runs if r == big or a[:, r[0]:r[1]+1].sum() > 0.04 * a[:, big[0]:big[1]+1].sum()]
    m = np.zeros_like(a)
    for r in keep: m[:, r[0]:r[1]+1] = True
    arr = np.asarray(cell).copy(); arr[~m, 3] = 0
    return Image.fromarray(arr, "RGBA")

def save(im, rel, height=None, width=None, q=86):
    if height and im.height > height:
        im = im.resize((max(1, round(im.width*height/im.height)), height), Image.LANCZOS)
    if width and im.width > width:
        im = im.resize((width, max(1, round(im.height*width/im.width))), Image.LANCZOS)
    p = os.path.join(out, rel + ".webp")
    os.makedirs(os.path.dirname(p), exist_ok=True)
    im.save(p, "WEBP", quality=q, method=4)
    META[rel] = [im.width, im.height]
    return im.size

# ---------- opening-story pictures, menu button plates, focus ring and icons ----------
# The plates are pills with a bolt / star / rivet at each end. The game needs them as 9-slice
# border images that never stretch a decoration, so each plate is cut into: a clean plate with
# the decorations painted out (ui/<colour>.webp, and -p for pressed) and the decoration by
# itself (ui/deco-<colour>.webp). Pressed plates come with a ragged glow halo; it is stripped
# back to the dark outline and the plate is resized onto the normal plate so nothing jumps.
def _luma(a): return a[..., 0] * 0.3 + a[..., 1] * 0.59 + a[..., 2] * 0.11

def _flood(mask, seeds):
    """Pixels of boolean `mask` reachable from the seed points (PIL flood fill, no scipy here)."""
    from PIL import ImageDraw
    im = Image.fromarray((mask * 255).astype(np.uint8)).copy()   # fromarray shares a read-only buffer
    for x, y in seeds:
        if im.getpixel((x, y)) == 255: ImageDraw.floodfill(im, (x, y), 128)
    return np.asarray(im) == 128

def _strip_halo(im):
    """Remove everything outside the dark outline (the glow of a pressed plate)."""
    a = np.asarray(im).copy(); h, w = a.shape[:2]
    dark = (_luma(a.astype(np.float32)) < 70) & (a[..., 3] > 160)
    pad = np.ones((h + 2, w + 2), bool); pad[1:-1, 1:-1] = ~dark
    outside = _flood(pad, [(0, 0)])[1:-1, 1:-1]
    a[outside, 3] = 0; a[outside, :3] = (8, 10, 40)
    return Image.fromarray(a, "RGBA")

def _plate(name, deco_rel=None):
    im = load(name, 110, 225)
    if not im: print("MISSING", name); return None
    if "press" in name: im = _strip_halo(im)
    im = im.crop(bbox(im, 128))
    a = np.asarray(im).copy(); h, w = a.shape[:2]; f = a.astype(np.float32)
    lum = _luma(f); edge = np.where(a[h // 2, :, 3] > 128)[0][0] + 10
    dark = (lum < lum[h // 2, edge] + 14) & (a[..., 3] > 128)             # as dark as the outline at the left tip
    # the plate's own outline is the dark part reachable from its left and right tips
    rows = [h // 2, h // 2 - 20, h // 2 + 20]; seeds = []
    for y in rows:
        xs = np.where(dark[y])[0]
        if len(xs): seeds += [(int(xs[0]), y), (int(xs[-1]), y)]
    outline = _flood(dark, seeds)
    deco = dark & ~outline
    cap = int(h * 0.80); deco[:, cap:w - cap] = False                     # decorations live in the end caps only
    mid = np.median(a[:, w // 2 - 60:w // 2 + 60], axis=1).astype(np.uint8)   # one colour per row
    clean = a.copy(); region = np.zeros((h, w), bool)
    for side in (slice(0, cap), slice(w - cap, w)):
        d = deco[:, side]
        if not d.any(): continue
        r = np.zeros_like(d)
        for y in np.where(d.any(axis=1))[0]:
            xs = np.where(d[y])[0]; r[y, xs[0]:xs[-1] + 1] = True
        r = np.asarray(Image.fromarray((r * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13))) > 0
        region[:, side] = r
    for y in np.where(region.any(axis=1))[0]:
        clean[y, region[y]] = mid[y]
    if deco_rel and region[:, :cap].any():                                # the left decoration, cut out by itself
        ys, xs = np.where(region[:, :cap]); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        c = a[y0:y1, x0:x1].copy(); dk = deco[y0:y1, x0:x1]
        pad = np.ones((c.shape[0] + 2, c.shape[1] + 2), bool); pad[1:-1, 1:-1] = ~dk
        c[_flood(pad, [(0, 0)])[1:-1, 1:-1], 3] = 0
        d = Image.fromarray(c, "RGBA"); save(d.crop(bbox(d, 128)), deco_rel, 96, None, 90)
    return Image.fromarray(clean, "RGBA")

def _nine(im, left, right, rel, height):
    """Keep the two ends and a thin slice of the middle: all a 9-slice border image needs."""
    w, h = im.size; m = 30
    o = Image.new("RGBA", (left + m + right, h))
    o.paste(im.crop((0, 0, left, h)), (0, 0)); o.paste(im.crop((w // 2 - m // 2, 0, w // 2 - m // 2 + m, h)), (left, 0)); o.paste(im.crop((w - right, 0, w, h)), (left + m, 0))
    return save(o.resize((round(o.width * height / h), height), Image.LANCZOS), rel, None, None, 92)

def ui_art():
    for i in range(1, 10):                                                # the nine opening-story scenes
        p = os.path.join(src, "caleb-story-%d.png" % i)
        if os.path.exists(p): save(Image.open(p).convert("RGB"), "story/%d" % i, None, 1280, 76)
        else: print("MISSING story", i)
    size = None
    for col in ("blue", "gold", "gray", "red"):
        n = _plate("caleb-btn-%s.png" % col, None if col == "red" else "ui/deco-" + col)
        if not n: continue
        size = size or n.size; n = n.resize(size, Image.LANCZOS)
        pr = _plate("caleb-btn-%s-press.png" % col) if os.path.exists(os.path.join(src, "caleb-btn-%s-press.png" % col)) else None
        if pr: pr = pr.resize(size, Image.LANCZOS)
        else:                                                             # no pressed plate drawn (red): darken the normal one
            a = np.asarray(n).astype(np.float32); a[..., :3] *= 0.78; pr = Image.fromarray(a.astype(np.uint8), "RGBA")
        # the gloss mark on the left runs past the round end, so the left slice is wider than the right
        print(col, _nine(n, 400, 280, "ui/" + col, 176), _nine(pr, 400, 280, "ui/" + col + "-p", 176))
    ring = load("caleb-btn-ring.png", 110, 225)
    if ring:
        ring = ring.crop(bbox(ring, 128)); print("ring", _nine(ring, 330, 330, "ui/ring", 204))
    rnd = load("caleb-btn-round.png", 110, 225)
    if rnd:
        for c, col in zip(cells(rnd, 4, 1), ("blue", "gold", "gray", "red")):
            save(c.crop(bbox(c, 128)), "ui/round-" + col, 144, None, 90)
    ic = load("caleb-icons.png", 110, 225)
    if ic:
        names = ("play", "hero", "help", "sound", "mute", "library", "shop", "gear", "map", "pause", "flag", "skip", "next", "back", "star", "heart")
        for c, nm in zip(cells(ic, 4, 4), names):
            a = np.asarray(c).copy(); m = a[..., 3] > 128; lab, k = label(m, 9)
            area = [int((m & (lab == i)).sum()) for i in range(1, k + 1)]
            rim = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1])
            for i in range(1, k + 1):                                     # slivers of the next icon over poke into the cell
                if i in rim and area[i - 1] < 0.25 * max(area): a[lab == i, 3] = 0
            c = Image.fromarray(a, "RGBA"); save(c.crop(bbox(c, 128)), "ui/ic-" + nm, 96, None, 90)

def poses(name, cols, rows, names, height, lo=110, hi=225, blob=True, crop=None):
    im = load(name, lo, hi)
    if not im: print("MISSING", name); return
    for i, (cell, n) in enumerate(zip(cells(im, cols, rows), names)):
        if not n: continue
        if crop and n in crop:
            l, t, r, b = crop[n]; w, h = cell.size
            arr = np.asarray(cell).copy(); m = np.zeros(arr.shape[:2], bool)
            m[int(t*h):int(b*h), int(l*w):int(r*w)] = True; arr[~m, 3] = 0
            cell = Image.fromarray(arr, "RGBA")
        cell = main_blob(cell) if blob else despill(cell)
        b = bbox(cell)
        if b: save(cell.crop(b), n, height)

def white_key(name):
    """caleb-powers-b came on a nearly opaque white page: key the white out from the page edges inward."""
    p = os.path.join(src, name)
    im = Image.open(p).convert("RGBA"); a = np.asarray(im).astype(np.int32)
    rgb = a[..., :3]
    whiteish = (rgb.min(axis=2) > 222) & ((rgb.max(axis=2) - rgb.min(axis=2)) < 22)
    # flood from the border through white-ish pixels
    from collections import deque
    h, w = whiteish.shape; seen = np.zeros((h, w), bool); dq = deque()
    for x in range(w):
        for y in (0, h-1):
            if whiteish[y, x] and not seen[y, x]: seen[y, x] = True; dq.append((y, x))
    for y in range(h):
        for x in (0, w-1):
            if whiteish[y, x] and not seen[y, x]: seen[y, x] = True; dq.append((y, x))
    while dq:
        y, x = dq.popleft()
        for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny, nx = y+dy, x+dx
            if 0 <= ny < h and 0 <= nx < w and whiteish[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True; dq.append((ny, nx))
    al = np.where(seen, 0, 255).astype(np.uint8)
    al = np.asarray(Image.fromarray(al).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(0.8)))
    o = a.astype(np.uint8).copy(); o[..., 3] = al
    return Image.fromarray(o, "RGBA")

def label(mask, grow):
    """Connected figures in a boolean mask (no scipy here): work on a 1/4 size copy, fattened by
    `grow` px so detached sparkles stay with their figure. Returns a full-size label array."""
    from collections import deque
    f = 4; h, w = mask.shape; H, W = (h + f - 1) // f, (w + f - 1) // f
    pad = np.zeros((H * f, W * f), bool); pad[:h, :w] = mask
    small = pad.reshape(H, f, W, f).any(axis=(1, 3))
    k = max(1, grow // f) | 1
    fat = np.asarray(Image.fromarray((small * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(k))) > 0
    lab = np.zeros((H, W), np.int32); n = 0
    for y0, x0 in zip(*np.where(fat)):
        if lab[y0, x0]: continue
        n += 1; lab[y0, x0] = n; dq = deque([(y0, x0)])
        while dq:
            y, x = dq.popleft()
            for ny, nx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
                if 0 <= ny < H and 0 <= nx < W and fat[ny, nx] and not lab[ny, nx]:
                    lab[ny, nx] = n; dq.append((ny, nx))
    return np.kron(lab, np.ones((f, f), np.int32))[:h, :w], n

def blobs(im, n, cols, grow=31):
    """Find the n biggest separate figures on a sheet (ChatGPT does not keep to the grid lines),
    and return them cut out, in reading order."""
    a = np.asarray(im.getchannel("A")) > 40
    lab, k = label(a, grow)
    sizes = [int((a & (lab == i)).sum()) for i in range(1, k + 1)]
    keep = sorted(np.argsort(sizes)[::-1][:n] + 1)
    boxes = []
    for i in keep:
        ys, xs = np.where((lab == i) & a)
        boxes.append((i, xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    boxes.sort(key=lambda b: (b[2] + b[4]) / 2)
    rows = [sorted(boxes[r:r + cols], key=lambda b: b[1]) for r in range(0, len(boxes), cols)]
    res = []
    for row in rows:
        for i, x0, y0, x1, y1 in row:
            arr = np.asarray(im).copy(); arr[lab != i, 3] = 0
            res.append(Image.fromarray(arr, "RGBA").crop((x0, y0, x1, y1)))
    return res

def despill(cell, grow=25):
    """Drop small bits that touch the cell edge: they belong to the figure next door."""
    a = np.asarray(cell.getchannel("A")) > 40
    lab, k = label(a, grow)
    if k < 2: return cell
    sizes = [int((a & (lab == i)).sum()) for i in range(1, k + 1)]; big = max(sizes)
    arr = np.asarray(cell).copy(); h, w = a.shape
    for i in range(1, k + 1):
        if sizes[i-1] >= 0.12 * big: continue
        ys, xs = np.where((lab == i) & a)
        if len(xs) and (xs.min() <= 2 or ys.min() <= 2 or xs.max() >= w - 3 or ys.max() >= h - 3):
            arr[lab == i, 3] = 0
    return Image.fromarray(arr, "RGBA")

def blob_poses(im, cols, names, height, grow=31):
    for c, n in zip(blobs(im, len(names), cols, grow), names):
        if n: save(c, n, height)

if UI_ONLY:
    ui_art(); print(len(META), "ui files"); sys.exit(0)

# ---------- Caleb ----------
def run_frames():
    im = load("caleb-run.png")
    if not im: print("MISSING caleb-run.png"); return
    fr = []
    for c in cells(im, 2, 2):
        c = main_blob(c); b = bbox(c); c = c.crop(b)
        a = np.asarray(c.getchannel("A")) > 40
        top = a[: int(c.height*0.32)]; xs = np.where(top.any(axis=0))[0]
        fr.append((c, (xs[0] + xs[-1]) / 2.0))
    left = max(hx for c, hx in fr); right = max(c.width - hx for c, hx in fr); H = max(c.height for c, hx in fr)
    for i, (c, hx) in enumerate(fr):
        cv = Image.new("RGBA", (int(left + right) + 2, H), (0, 0, 0, 0))
        cv.alpha_composite(c, (int(round(left - hx)), H - c.height))
        save(cv, "player/run-%d" % i, 200)
    META["player/run-ax"] = left / (left + right)
run_frames()
poses("caleb-moves.png", 3, 2, ["player/idle", "player/jump", "player/fall", "player/slide", "player/wall", "player/hurt"], 200,
      crop={"player/wall": (0.345, 0, 1, 1), "player/jump": (0, 0, 1, 0.80), "player/fall": (0.16, 0, 1, 1), "player/slide": (0.2, 0, 1, 1), "player/hurt": (0.3, 0, 1, 1)})
blob_poses(load("caleb-powers-a.png", 150, 235), 3, ["player/ball", "player/charge", "player/blast", "player/glide", "player/dive", "player/hover"], 240, 21)
# Round 2: caleb-powers-b was re-made with real transparency (the first one came on a white page; white_key()
# above is kept for that draft). Cut it the same way as sheet a.
PB = ["player/fire", "player/ice", "player/grapple", "player/swing", "player/mega-stomp", "player/mega-punch"]
_pb = Image.open(os.path.join(src, "caleb-powers-b.png")).convert("RGBA") if os.path.exists(os.path.join(src, "caleb-powers-b.png")) else None
if _pb is None: print("MISSING caleb-powers-b.png")
elif np.asarray(_pb)[..., 3].min() > 200: blob_poses(white_key("caleb-powers-b.png"), 3, PB, 240, 41)
else: blob_poses(load("caleb-powers-b.png", 150, 235), 3, PB, 240, 31)
# Round 2: six hero suits (standing only: shown on the hero screen, map and level-complete screen; in play the
# suit is a re-tint of Caleb's own sprites) and Uncle Courtnee the Game Master (3x2).
im = load("caleb-suits.png", 150, 235)
if im: blob_poses(im, 3, ["suit/%d" % i for i in range(6)], 300, 21)
else: print("MISSING caleb-suits.png")
poses("courtnee-gamemaster.png", 3, 2, ["gm/proud", "gm/point", "gm/chest", "gm/thumb", "gm/talk", "gm/wow"], 320, lo=150, hi=235, blob=False)
poses("caleb-win.png", 2, 2, ["player/win-0", "player/win-1", "player/win-2", "player/win-3"], 240, blob=False)
poses("caleb-ref.png", 3, 2, ["player/front", None, None, "face/smile", "face/battle", "face/surprise"], 220)
im = load("family.png")
if im:
    for cell, n in zip(cells(im, 4, 1), ["family/corbin", "family/claire", "family/gideon", "family/erica"]):
        b = bbox(cell)
        if b: save(cell.crop(b), n, 300)

# ---------- enemies, pickups, orbs, gear ----------
poses("enemies-a.png", 3, 2, ["enemy/corn", "enemy/crow", "enemy/hay", "enemy/robot", "enemy/drone", "enemy/can"], 120, lo=120, hi=230, blob=False)
poses("enemies-b.png", 3, 2, ["enemy/ninja", "enemy/golem", "enemy/blob", "enemy/armor", "enemy/jelly", "enemy/glitch"], 120, lo=120, hi=230, blob=False)
poses("items.png", 4, 2, ["item/star", "item/badge", "item/heart", "item/chest", "item/chest-open", "item/flag", "item/spring", "item/qcrate"], 110, lo=150, hi=235, blob=False)
poses("power-orbs.png", 3, 2, ["orb/%d" % i for i in range(6)], 120, lo=150, hi=235, blob=False)
poses("gear-a.png", 4, 3, ["gear/%d" % i for i in range(12)], 112, lo=150, hi=235, blob=False)
poses("gear-b.png", 4, 3, ["gear/%d" % (12 + i) for i in range(12)], 112, lo=150, hi=235, blob=False)

# ---------- bosses: ready, attack 1-3, hurt, beaten ----------
BOSS_H = {9: 420, 14: 360, 8: 340, 15: 360, 2: 300}
for n in range(1, 16):
    lo, hi = (165, 240) if n in (3, 12) else (120, 230)
    im = load("boss-%02d.png" % n, lo, hi)
    if not im: print("MISSING boss", n); continue
    cs = [despill(c) for c in cells(im, 3, 2)]; bs = [bbox(c) for c in cs]
    scale = BOSS_H.get(n, 300) / float(max(b[3] - b[1] for b in bs if b))
    for i, (c, b) in enumerate(zip(cs, bs)):
        if not b: continue
        c = c.crop(b)
        c = c.resize((max(1, round(c.width*scale)), max(1, round(c.height*scale))), Image.LANCZOS)
        save(c, "boss/%02d-%d" % (n, i), None, None, 84)

# ---------- tiles: rows = worlds, columns = top, fill, platform, crate, hazard ----------
def tiles(name, rows, first_world):
    im = load(name, 150, 235)
    if not im: print("MISSING", name); return
    for i, cell in enumerate(cells(im, 5, rows)):
        b = bbox(cell)
        if not b: continue
        c = cell.crop(b); w, k = first_world + i // 5, i % 5
        if k in (0, 1, 3):   # square blocks: trim the rounded outline so they tile edge to edge
            m = round(c.width * 0.035); c = c.crop((m, m, c.width - m, c.height - m)).resize((96, 96), Image.LANCZOS)
            c = Image.alpha_composite(Image.new("RGBA", c.size, c.getpixel((48, 48))[:3] + (255,)), c) if k != 3 else c
            save(c, "tile/%d-%d" % (w, k))
        else:
            save(c, "tile/%d-%d" % (w, k), None, 144 if k == 2 else 96)
tiles("tiles.png", 3, 0)
tiles("tiles-2.png", 2, 3)

# ---------- backgrounds and covers ----------
for n in ("farm", "city", "sky", "lava", "space"):
    p = os.path.join(src, "bg-%s.png" % n)
    if os.path.exists(p): save(Image.open(p).convert("RGB"), "bg/" + n, None, 1400, 78)
    else: print("MISSING bg", n)
for name, rel, w, q in (("bg-shop.png", "bg/shop", 1100, 78), ("banner.png", "banner", 1024, 80)):
    p = os.path.join(src, name)
    if os.path.exists(p): save(Image.open(p).convert("RGB"), rel, None, w, q)
p = os.path.join(src, "poster.png")
if os.path.exists(p):
    im = Image.open(p).convert("RGB"); w = im.width; h = round(w * 4 / 3)
    save(im.crop((0, 0, w, h)).resize((600, 800), Image.LANCZOS), "cover", None, None, 82)
    save(im, "poster", 1100, None, 78)
im = load("logo.png", 150, 235)
if im:
    b = bbox(im); save(im.crop(b), "logo", None, 760, 88)

json.dump(META, open(os.path.join(out, "meta.json"), "w"), separators=(",", ":"))
print(len(META), "files")

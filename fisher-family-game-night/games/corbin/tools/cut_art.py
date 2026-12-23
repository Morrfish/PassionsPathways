#!/usr/bin/env python3
"""Cut ChatGPT's art for Corbin's Kart Clash (Drive folder "6 Corbin") into the webp files the game loads.
Usage: python3 tools/cut_art.py <folder with the PNGs> <game folder> [<library art/faces folder>]"""
import sys, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops

src, out = sys.argv[1], sys.argv[2]
faces = sys.argv[3] if len(sys.argv) > 3 else None
SP, TX = os.path.join(out, "sprites"), os.path.join(out, "tex")

def load(name):
    p = os.path.join(src, name)
    return Image.open(p).convert("RGBA") if os.path.exists(p) else None

def clean(im, thresh=40):
    """ChatGPT leaves a faint glow in the 'transparent' area: drop everything below the threshold."""
    a = im.getchannel("A").point(lambda v: 0 if v < thresh else v)
    im = im.copy(); im.putalpha(a); return im

def bbox(im, thresh=40):
    return im.getchannel("A").point(lambda a: 255 if a > thresh else 0).getbbox()

def save(im, path, height=None, width=None, q=85):
    if height and im.height > height:
        im = im.resize((max(1, round(im.width*height/im.height)), height), Image.LANCZOS)
    if width and im.width > width:
        im = im.resize((width, max(1, round(im.height*width/im.width))), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=q, method=6)
    print(os.path.relpath(path, out), im.size)

def no_spill(cell, thresh=40):
    """Blank out a neighbour that spilled over the grid line: a run of used columns that touches the
    left or right edge of the cell and is not the widest run."""
    a = cell.getchannel("A").point(lambda v: 255 if v > thresh else 0)
    used = [a.crop((x, 0, x + 1, a.height)).getbbox() is not None for x in range(a.width)]
    runs, start = [], None
    for x, u in enumerate(used + [False]):
        if u and start is None: start = x
        if not u and start is not None: runs.append((start, x)); start = None
    if len(runs) < 2: return cell
    keep = max(runs, key=lambda r: r[1] - r[0])
    for r in runs:
        if r != keep and (r[0] == 0 or r[1] == cell.width):
            cell.paste((0, 0, 0, 0), (r[0], 0, r[1], cell.height))
    return cell

def edge_blobs(cell, thresh=40):
    """A neighbour's hair can poke in under this cell's own stars, where no_spill cannot see it: blank every
    connected blob that touches the left or right edge and stays out of the middle of the cell."""
    m = cell.getchannel("A").point(lambda v: 255 if v > thresh else 0); w, h = m.size
    for x in (0, w - 1):
        for y in range(h):
            if m.getpixel((x, y)) != 255: continue
            ImageDraw.floodfill(m, (x, y), 100)
            one = m.point(lambda v: 255 if v == 100 else 0); bb = one.getbbox()
            if bb[2] < w*0.3 or bb[0] > w*0.7: cell.paste((0, 0, 0, 0), (0, 0), one)
            m.paste(50, (0, 0), one)
    return cell

def row_runs(band, cols, thresh=120):
    """Objects that ignore the grid lines: take the biggest connected blobs of a row of the sheet instead."""
    m = band.getchannel("A").point(lambda v: 255 if v > thresh else 0)
    blobs, lab = [], 0
    while lab < 200:
        bb = m.point(lambda v: 255 if v == 255 else 0).getbbox()
        if not bb: break
        row = m.crop((bb[0], bb[1], bb[2], bb[1] + 1)).point(lambda v: 255 if v == 255 else 0).getbbox()
        lab += 1
        ImageDraw.floodfill(m, (bb[0] + row[0], bb[1]), lab)
        one = m.point(lambda v, l=lab: 255 if v == l else 0)
        blobs.append((one.histogram()[255], one.getbbox(), one))
    if len(blobs) < cols: return None
    out = []
    for area, bb, one in sorted(sorted(blobs, key=lambda t: -t[0])[:cols], key=lambda t: t[1][0]):
        keep = one.filter(ImageFilter.MaxFilter(7))
        im = band.copy(); im.putalpha(ImageChops.multiply(im.getchannel("A"), keep))
        out.append(im.crop((bb[0], 0, bb[2], band.height)))
    return out

def grid(name, cols, rows, names, height, square=False, byruns=False, band=False):
    im = load(name)
    if not im: print("MISSING", name); return
    im = clean(im)
    w, h = im.width // cols, im.height // rows
    for i, n in enumerate(names):
        r, c = divmod(i, cols)
        runs = row_runs(im.crop((0, r*h, im.width, (r+1)*h)), cols) if byruns else None
        if runs: cell = runs[c]
        else: cell = no_spill(im.crop((c*w, r*h, (c+1)*w, (r+1)*h)))
        if band and not runs: cell = edge_blobs(cell)
        b = bbox(cell)
        if not b: print("EMPTY", name, n); continue
        cell = cell.crop(b)
        if square:
            s = max(cell.size); sq = Image.new("RGBA", (s, s), (0, 0, 0, 0))
            sq.paste(cell, ((s - cell.width)//2, (s - cell.height)//2)); cell = sq
        save(cell, os.path.join(SP, n + ".webp"), height)

def whole(name, dest, width, q=82, rgb=True):
    im = load(name)
    if not im: print("MISSING", name); return
    if rgb: im = im.convert("RGB")
    save(im, dest, width=width, q=q)

# ---- covers and menus
logo = load("logo.png")
if logo:
    logo = clean(logo, 60); logo = logo.crop(bbox(logo)); save(logo, os.path.join(SP, "logo.webp"), width=760, q=88)
whole("banner.png", os.path.join(SP, "banner.webp"), 1024)
whole("bg-menu.png", os.path.join(SP, "bg-menu.webp"), 1280, q=78)
poster, banner = load("poster.png"), load("banner.png")
if poster:
    # the poster is 2:3 and the case is 3:4: keep the top (title) and drop the extra off the bottom
    ph = min(poster.height, round(poster.width*4/3))
    save(poster.convert("RGB").crop((0, 0, poster.width, ph)).resize((600, 800), Image.LANCZOS), os.path.join(SP, "cover.webp"))
elif banner and logo:
    # no poster yet: logo on a dark scarlet panel above the right-hand part of the banner
    cov = Image.new("RGB", (600, 800), (40, 8, 14))
    d = ImageDraw.Draw(cov)
    for y in range(280):
        t = y/280; d.line([(0, y), (600, y)], fill=(int(30 + 140*t), int(6 + 10*t), int(16 + 26*t)))
    bh = 540; bw = round(1024*600/bh)
    x0 = min(banner.width - bw, 395)
    cov.paste(banner.convert("RGB").crop((x0, 0, x0 + bw, 1024)).resize((600, bh), Image.LANCZOS), (0, 800 - bh))
    lw = 520; lg = logo.resize((lw, round(logo.height*lw/logo.width)), Image.LANCZOS)
    sh = Image.new("RGBA", lg.size, (0, 0, 0, 0)); sh.putalpha(lg.getchannel("A").filter(ImageFilter.GaussianBlur(8)))
    cov.paste(sh, ((600 - lw)//2, 8), sh); cov.paste(lg, ((600 - lw)//2, 0), lg)
    save(cov, os.path.join(SP, "cover.webp"))

# ---- racer portraits
grid("faces-weird.png", 4, 2, ["face-waffles", "face-sloth", "face-grandma", "face-pickle", "face-bigfoot", "face-cluck", "face-noodle", "face-zib"], 240)
ff = load("faces-family.png")
if ff:
    grid("faces-family.png", 3, 2, ["face-corbin", "face-caleb", "face-claire", "face-erica", "face-gideon", "face-courtnee"], 240)
elif faces:
    for n in ["corbin", "caleb", "claire", "erica", "gideon"]:
        p = os.path.join(faces, n + ".webp")
        if os.path.exists(p): save(Image.open(p).convert("RGBA"), os.path.join(SP, "face-" + n + ".webp"), 240)
# Uncle Courtnee's own portrait (black cap, black and lime suit) replaces the red-suit one from faces-family.png
fc = load("face-courtnee.png")
if fc:
    fc = clean(fc); save(fc.crop(bbox(fc)), os.path.join(SP, "face-courtnee.webp"), 240)
# reaction faces: the family sheet is 6 across (happy on top, dizzy below); its 6th column (Courtnee in the
# family suit) is not used because he has his own sheet of three: winning, losing, dizzy
FAM = ["corbin", "caleb", "claire", "erica", "gideon"]
grid("faces-family-react.png", 6, 2, ["face-%s-happy" % n for n in FAM] + ["_skip"] + ["face-%s-dizzy" % n for n in FAM] + ["_skip"], 240, band=True)
grid("courtnee-react.png", 3, 1, ["face-courtnee-happy", "face-courtnee-lose", "face-courtnee-dizzy"], 240)
for junk in ["_skip.webp"]:
    if os.path.exists(os.path.join(SP, junk)): os.remove(os.path.join(SP, junk))
# reference sheets (the turnarounds) are only looked at while modelling; nothing is cut from them.

# ---- karts, items, parts
grid("karts.png", 3, 2, ["kart-0", "kart-1", "kart-2", "kart-3", "kart-4", "kart-5"], 150)
grid("karts-b.png", 3, 2, ["kart-6", "kart-7", "kart-8", "kart-9", "kart-10", "kart-11"], 150)
grid("items.png", 5, 2, ["item-soda", "item-bomb", "item-pancake", "item-chicken", "item-mud", "item-bubble", "item-sneeze", "item-mallow", "item-magnet", "item-triple"], 128, square=True)
grid("item-box.png", 1, 1, ["item-box"], 200)
# wheels.png reads: slick, knobby, bike, tractor / donut, wagon, glow roller, pizza. The game's wheel numbers
# are older than the picture (saved karts use them), so each picture goes to the number it suits best.
grid("wheels.png", 4, 2, ["wheel-0", "wheel-1", "wheel-3", "wheel-2", "wheel-5", "wheel-6", "wheel-7", "wheel-4"], 128, square=True)
grid("hats.png", 4, 2, ["hat-1", "hat-2", "hat-3", "hat-4", "hat-5", "hat-6", "hat-7", "hat-8"], 110)
grid("stickers.png", 4, 2, ["sticker-1", "sticker-2", "sticker-3", "sticker-4", "sticker-5", "sticker-6", "sticker-7", "sticker-8"], 128, square=True, byruns=True)
grid("trophies.png", 3, 2, ["trophy-buckeye", "trophy-lightning", "trophy-fisher", "medal-1", "medal-2", "medal-3"], 220)
grid("builder-pieces.png", 4, 2, ["piece-straight", "piece-gentle", "piece-sharp", "piece-hill", "piece-jump", "piece-loop", "piece-tunnel", "piece-boost"], 96)
for i in range(1, 11):
    whole("track-%02d.png" % i, os.path.join(SP, "track-%02d.webp" % i), 480, q=78)

# ---- textures (power-of-two squares) and skies
for n, s in [("asphalt", 256), ("dirt", 256), ("grass", 256), ("snow", 256), ("candy", 256), ("star-road", 512), ("curb", 64), ("checker", 64)]:
    im = load("tex-%s.png" % n)
    if not im: print("MISSING tex", n); continue
    save(im.convert("RGB").resize((s, s), Image.LANCZOS), os.path.join(TX, n + ".webp"), q=82)
for n in ["day", "night", "space", "snow"]:
    im = load("sky-%s.png" % n)
    if not im: print("MISSING sky", n); continue
    save(im.convert("RGB").resize((1024, 512), Image.LANCZOS), os.path.join(TX, "sky-" + n + ".webp"), q=80)

# ---- tell the game which optional pictures exist (it draws a stand-in for the others)
# Uncle Courtnee's portrait comes from faces-family.png (6th cell) or from a ready-made sprites/face-courtnee.webp.
def there(n): return os.path.exists(os.path.join(SP, n + ".webp"))
have = there("face-courtnee")
react = all(there("face-%s-%s" % (n, k)) for n in FAM for k in ("happy", "dizzy")) and all(there("face-courtnee-" + k) for k in ("happy", "lose", "dizzy"))
wheels = all(there("wheel-%d" % i) for i in range(8))
with open(os.path.join(SP, "have.js"), "w") as f:
    f.write("KC.HAVE = {courtnee:%s, react:%s, wheels:%s};\n" % tuple("true" if v else "false" for v in (have, react, wheels)))
print("have.js: courtnee portrait", "found" if have else "not there yet (stand-in is drawn in code)")

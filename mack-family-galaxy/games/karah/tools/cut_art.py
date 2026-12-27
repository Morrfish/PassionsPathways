#!/usr/bin/env python3
"""Cut ChatGPT's art for Karah and the Cosmic Low End (Drive folder "4 Karah") into the webp files the game loads.
Usage: python3 tools/cut_art.py <folder with the PNGs>[,<a second folder>...] <game folder>
Writes sprites/*.webp, tex/*.webp, sprites/have.js (the list of pictures that exist) and tex/pack.js
(the pictures used on 3D things as text, for when the game is opened straight from the disk)."""
import sys, os, base64
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
SP, TX = os.path.join(out, "sprites"), os.path.join(out, "tex")
made = []

def load(name):
    for d in src.split(","):
        p = os.path.join(d, name)
        if os.path.exists(p): return Image.open(p).convert("RGBA")
    return None

def clean(im, thresh=40):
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
    """Cut positions for n cells along one axis: the middle of the widest empty gap near each even division."""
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
            if not used[i] and run is None: run = i
            if (used[i] or i == hi) and run is not None:
                if best is None or i - run > best[1] - best[0]: best = (run, i)
                run = None
        edges.append((best[0] + best[1])//2 if best else want)
    edges.append(size)
    return edges

def grid(name, cols, rows, names, height, square=False, folder=SP):
    im = load(name)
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
            save(cell, os.path.join(folder, n + ".webp"), height)

def cells(name, cols, rows):
    """Every cell of a sheet as (picture cut to its edges, (x, y) of its corner on the sheet), or None."""
    im = load(name)
    if not im: print("MISSING", name); return [None]*(cols*rows)
    im = clean(im)
    mask = im.getchannel("A").point(lambda a: 255 if a > 40 else 0)
    ys = cuts(mask, rows, False); res = []
    for r in range(rows):
        band = im.crop((0, ys[r], im.width, ys[r + 1]))
        xs = cuts(band.getchannel("A").point(lambda a: 255 if a > 40 else 0), cols, True)
        for c in range(cols):
            cell = band.crop((xs[c], 0, xs[c + 1], band.height)); b = bbox(cell)
            res.append((cell.crop(b), (xs[c] + b[0], ys[r] + b[1])) if b else None)
    return res

def whole(name, dest, width, q=78):
    im = load(name)
    if not im: print("MISSING", name); return
    save(im.convert("RGB"), dest, width=width, q=q)

BAND_ONLY = os.environ.get("BAND_ONLY")
if BAND_ONLY:      # only the 2D band, for trying things out (have.js and pack.js are not rewritten)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import cut_band; cut_band.band(load, save, cells, out); sys.exit(0)

# ---- covers, menus, story
logo = load("logo.png")
if logo:
    logo = clean(logo, 60); save(logo.crop(bbox(logo)), os.path.join(SP, "logo.webp"), width=760, q=88)
whole("banner.png", os.path.join(SP, "banner.webp"), 1024, q=80)
poster = load("poster.png")
if poster: save(poster.convert("RGB"), os.path.join(SP, "cover.webp"), height=720, q=82)
for n in ["bg-menu", "bg-shop", "ending", "map"]:
    whole(n + ".png", os.path.join(SP, n + ".webp"), 1024, q=76)
for i in range(1, 19):
    whole("story-%02d.png" % i, os.path.join(SP, "story-%02d.webp" % i), 1024, q=74)

# ---- people
WHO = ["karah", "felix", "oliver", "eli", "laurel", "rick", "courtnee", "gremlin", "yeti", "alien", "feedback", "mystery"]
grid("faces.png", 4, 3, ["face-" + n for n in WHO], 240, square=True)
def big_head(sheet, box, name, size=240):
    """A portrait made from the big head on a turnaround sheet (the look the family signed off on), on the stage-light
    background of the portrait it replaces. Rick's first portrait had lost the sunglasses on his head."""
    from PIL import ImageFilter, ImageChops
    im = load(sheet); path = os.path.join(SP, name + ".webp")
    if not im or not os.path.exists(path): return
    head = clean(im.crop(box)); head = head.crop(bbox(head))
    old = Image.open(path).convert("RGBA").resize((size, size), Image.LANCZOS)
    ring = old.getchannel("A")
    back = old.filter(ImageFilter.GaussianBlur(size * 0.07)); back.putalpha(ring)
    h = round(size * 0.96); w = round(head.width * h / head.height)
    head = head.resize((w, h), Image.LANCZOS)
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0)); layer.alpha_composite(head, ((size - w) // 2, size - h + round(size * 0.04)))
    back.alpha_composite(layer)
    back.save(path, "WEBP", quality=88, method=6); print(name, "from the big head on", sheet)

big_head("family-turnaround-b.png", (1130, 0, 1536, 500), "face-rick")
grid("faces-moods.png", 4, 2, ["mood-rock", "mood-wow", "mood-oops", "mood-laugh", "mood-felix", "mood-oliver", "mood-courtnee", "mood-rick"], 200)
grid("karah-poses.png", 3, 2, ["pose-play", "pose-groove", "pose-jump", "pose-victory", "pose-power", "pose-oops"], 340)
grid("outfits.png", 4, 2, ["outfit-%d" % i for i in range(8)], 320)
# rivals stand on stage as cut-outs: the front view of each (cells 0, 2 of each row)
grid("rivals-turnaround.png", 4, 2, ["rival-gremlin", None, "rival-yeti", None, "rival-alien", None, "rival-feedback", None], 400, folder=TX)

# ---- instruments, gear, icons
grid("basses-a.png", 3, 2, ["bass-%d" % i for i in range(6)], 300)
grid("basses-b.png", 3, 2, ["bass-%d" % i for i in range(6, 12)], 300)
grid("guitars-family.png", 3, 2, ["inst-" + n for n in WHO[1:7]], 300)
grid("guitars-rivals.png", 4, 1, ["inst-" + n for n in WHO[7:11]], 300, folder=TX)
grid("gear.png", 4, 2, ["gear-amp", "gear-stack", "gear-drums", "gear-mic", "gear-wedge", "gear-fog", "gear-spot", "gear-pedals"], 180)
grid("hud.png", 4, 2, ["hud-crowd", "hud-power", "hud-groove", "hud-star", "hud-star-empty", "hud-shield", "hud-spark", "hud-pick"], 128, square=True)
grid("picks.png", 4, 2, ["ico-gold", "ico-platinum", "ico-trophy", "ico-pass", "ico-shirt", "ico-bus", "ico-lock", "ico-gift"], 128, square=True)

# ---- things drawn in 3D: note gems, effects, crowd, highways, venues (these also go into tex/pack.js)
grid("notes.png", 5, 2, ["gem-%d" % i for i in range(5)] + ["gemstar-%d" % i for i in range(5)], 128, square=True, folder=TX)
grid("fx.png", 4, 2, ["fx-fireworks", "fx-fog", "fx-confetti", "fx-bolt", "fx-flame", "fx-notes", "fx-flash", "fx-string"], 256, square=True, folder=TX)
spark = load("hud.png")
grid("hud.png", 4, 2, [None]*6 + ["spark"], 128, square=True, folder=TX)
crowd = load("crowd.png")
if crowd:
    crowd = clean(crowd); b = bbox(crowd)
    crowd = crowd.crop((0, b[1], crowd.width, b[3]))
    save(crowd.resize((1024, round(crowd.height*1024/crowd.width)), Image.LANCZOS), os.path.join(TX, "crowd.webp"), q=80)
for n in ["highway", "highway-keys"]:
    im = load(n + ".png")
    if im: save(im.convert("RGB").resize((512, 512), Image.LANCZOS), os.path.join(TX, n + ".webp"), q=80)
for i in range(1, 9):
    whole("venue-%02d.png" % i, os.path.join(SP, "venue-%02d.webp" % i), 1024, q=76)   # shown behind the 3D stage as a page background

# ---- the 2D band on stage (tools/cut_band.py)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cut_band
cut_band.band(load, save, cells, out)

with open(os.path.join(SP, "have.js"), "w") as f:
    f.write("// written by tools/cut_art.py: every picture that exists, without \".webp\"\n")
    f.write("window.KG = window.KG || {}; KG.HAVE = {};\n")
    f.write("\"" + " ".join(sorted(made)) + "\".split(\" \").forEach(function(n){ KG.HAVE[n] = true; });\n")
print(len(made), "pictures")

# a file:// page may not put pictures from the disk onto WebGL things, so those are also packed as text
with open(os.path.join(TX, "pack.js"), "w") as f:
    f.write("// written by tools/cut_art.py: the 3D pictures as text, used only when the game is opened from the disk\n")
    f.write("window.KG = window.KG || {}; KG.PACK = {\n")
    for n in sorted(made):
        if n.startswith("tex/"):
            with open(os.path.join(out, n + ".webp"), "rb") as g:
                f.write("\"%s.webp\":\"data:image/webp;base64,%s\",\n" % (n, base64.b64encode(g.read()).decode()))
    f.write("\"\":\"\"};\n")

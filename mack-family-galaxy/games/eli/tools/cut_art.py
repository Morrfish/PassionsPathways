#!/usr/bin/env python3
"""Cut ChatGPT's art for ELI: RUN FOR THE PLANET (Drive folder "5 Eli") into the webp files the game loads.
Usage: python3 tools/cut_art.py <folder with Eli's PNGs> <game folder> [<library PNG folder>]
Writes sprites/*.webp, tex/*.webp and sprites/have.js (the list of pictures that exist)."""
import sys, os
from PIL import Image

ART = 2   # bump when any picture changes: the game adds ?v=<this> to every picture so browsers fetch the new ones

src, out = sys.argv[1], sys.argv[2]
lib = sys.argv[3] if len(sys.argv) > 3 else None
SP, TX = os.path.join(out, "sprites"), os.path.join(out, "tex")
made = []

def load(name, folder=None):
    p = os.path.join(folder or src, name)
    if not folder and not os.path.exists(p):   # round 2 pictures may sit in a folder next to the first one, named <folder>2
        p = os.path.join(src.rstrip("/\\") + "2", name)
    return Image.open(p).convert("RGBA") if os.path.exists(p) else None

def clean(im, thresh=40):
    """ChatGPT leaves a faint glow in the 'transparent' area: drop everything below the threshold."""
    a = im.getchannel("A").point(lambda v: 0 if v < thresh else v)
    im = im.copy(); im.putalpha(a); return im

def save(im, folder, name, height=None, width=None, q=84):
    if height and im.height > height:
        im = im.resize((max(1, round(im.width*height/im.height)), height), Image.LANCZOS)
    if width and im.width > width:
        im = im.resize((width, max(1, round(im.height*width/im.width))), Image.LANCZOS)
    os.makedirs(folder, exist_ok=True)
    im.save(os.path.join(folder, name + ".webp"), "WEBP", quality=q, method=6)
    made.append(("tex/" if folder == TX else "") + name)

def runs(flags):
    r, start = [], None
    for i, u in enumerate(list(flags) + [False]):
        if u and start is None: start = i
        if not u and start is not None: r.append((start, i)); start = None
    return r

def split(flags, n):
    """Split a line of used/empty flags into n groups at the n-1 widest empty gaps (cells are often uneven)."""
    r = runs(flags)
    if len(r) < n: return None
    gaps = sorted(range(len(r) - 1), key=lambda i: r[i + 1][0] - r[i][1], reverse=True)[:n - 1]
    cuts, groups, a = sorted(gaps), [], 0
    for c in cuts: groups.append((r[a][0], r[c][1])); a = c + 1
    groups.append((r[a][0], r[-1][1]))
    return groups

def flags(mask, axis):
    """Which columns (axis 0) or rows (axis 1) of a black/white mask have anything in them."""
    try:
        import numpy as np
        return list(np.asarray(mask).any(axis=axis))
    except ImportError:
        w, h = mask.size
        if axis == 0: return [mask.crop((x, 0, x + 1, h)).getbbox() is not None for x in range(w)]
        return [mask.crop((0, y, w, y + 1)).getbbox() is not None for y in range(h)]

def cells(im, cols, rows, thresh=40):
    """Cut a sheet into rows x cols pictures by looking for the empty gaps, each trimmed to what is drawn."""
    im = clean(im, thresh)
    a = im.getchannel("A").point(lambda v: 255 if v > thresh else 0)
    w, h = a.size
    rowflags = flags(a, 1)
    rws = split(rowflags, rows) or [(round(h*i/rows), round(h*(i + 1)/rows)) for i in range(rows)]
    res = []
    for (y0, y1) in rws:
        band = a.crop((0, y0, w, y1))
        colflags = flags(band, 0)
        cls = split(colflags, cols) or [(round(w*i/cols), round(w*(i + 1)/cols)) for i in range(cols)]
        for (x0, x1) in cls:
            c = im.crop((x0, y0, x1, y1)); bb = c.getchannel("A").getbbox()
            res.append(c.crop(bb) if bb else c)
    return res

def sheet(name, cols, rows, names, height, folder=None, q=84):
    im = load(name, folder)
    if im is None: print("missing", name); return
    cs = cells(im, cols, rows)
    for c, n in zip(cs, names):
        if n: save(c, SP, n, height=height, q=q)

def grid_tile(im, n):
    """Crop a picture of an even grid of bright lines to n x n squares, starting and ending on the middle of a line."""
    def lines(strip):
        v = list(strip.tobytes()); t = sum(v)/len(v) + (max(v) - sum(v)/len(v))*0.4
        return [i for i in range(1, len(v) - 1) if v[i] > t and v[i] >= v[i - 1] and v[i] > v[i + 1]]
    g = im.convert("L"); xs, ys = lines(g.resize((g.width, 1), Image.BOX)), lines(g.resize((1, g.height), Image.BOX))
    if len(xs) <= n or len(ys) <= n: print("glow: no grid found, using the whole picture"); return im
    a, b = (len(xs) - n)//2, (len(ys) - n)//2
    return im.crop((xs[a], ys[b], xs[a + n], ys[b + n]))

def full(name, outname, width=None, height=None, q=80, folder=SP):
    im = load(name)
    if im is None: print("missing", name); return
    save(im.convert("RGB"), folder, outname, width=width, height=height, q=q)

# ---- covers and menus
im = load("logo.png")
if im: im = clean(im); save(im.crop(im.getchannel("A").getbbox()), SP, "logo", width=900, q=88)
full("poster.png", "cover", height=720, q=82)
full("banner.png", "banner", width=1024)
full("bg-menu.png", "bg-menu", width=1024, q=78)
full("map.png", "map", width=1280, q=82)
for i in range(1, 24): full("story-%02d.png" % i, "story-%02d" % i, width=1024, q=78)   # 1-10 round 1, 11-23 round 2
for i in range(1, 21): full("race-%02d.png" % i, "race-%02d" % i, width=600, q=76)

# ---- people
sheet("eli-turnaround.png", 4, 1, ["eli-front", None, "eli-back", None], 400)
sheet("eli-poses.png", 3, 2, ["pose-ready", "pose-sprint", "pose-hurdle", "pose-slide", "pose-win", "pose-tired"], 360)
sheet("family-turnaround.png", 5, 2, ["fam-rick", "fam-laurel", "fam-karah", "fam-oliver", "fam-felix"], 380)
sheet("courtnee-coach.png", 3, 2, ["coach-front", "coach-side", "coach-talk", "coach-cheer", "coach-shock", "coach-thumb"], 380)
sheet("rivals-earth.png", 4, 2, ["riv-chase", None, "riv-dot", None, "riv-mo", None, "riv-blur", None], 340)
sheet("rivals-alien-a.png", 4, 2, ["riv-skitter", None, "riv-glacia", None, "riv-vex", None, "riv-thudd", None], 340)
sheet("rivals-alien-b.png", 4, 2, ["riv-zoom", None, "riv-crew", None, "riv-blip", None, "riv-zigzag", None], 340)
sheet("faces.png", 4, 3, ["face-eli", "face-eli-set", "face-eli-cheer", "face-eli-tired", "face-chase", "face-dot", "face-mo", "face-blur",
                           "face-skitter", "face-glacia", "face-vex", "face-thudd"], 200)
sheet("faces-b.png", 4, 2, ["face-zoom", "face-zoom-shock", "face-zigzag", "face-blip", "face-pres", "face-pres-smile", "face-reporter", "face-crew"], 200)

# round 2: four more Earth runners. This sheet came with a soft glow around every face, so cut harder and firm up the edge.
im = load("faces-c.png")
if im:
    for c, n in zip(cells(im, 4, 1, thresh=90), ["face-tess", "face-ravi", "face-juno", "face-max"]):
        c = c.copy(); c.putalpha(c.getchannel("A").point(lambda v: 0 if v < 90 else min(255, round((v - 90)*255/120))))
        save(c.crop(c.getchannel("A").getbbox()), SP, n, height=200)

# ---- things
sheet("powerups.png", 4, 3, ["pu-%d" % i for i in range(1, 13)], 170)
sheet("pickups.png", 3, 2, ["pick-lace", "pick-cup", "pick-star", "pick-crystal", "pick-box", "pick-flag"], 150)
sheet("shoes.png", 4, 3, ["shoe-%d" % i for i in range(1, 13)], 150)
sheet("gear.png", 4, 2, ["gear-%d" % i for i in range(1, 9)], 150)
sheet("medals.png", 3, 2, ["medal-gold", "medal-silver", "medal-bronze", "trophy-1", "trophy-2", "trophy-3"], 200)

# ---- textures and skies
for n in ["track", "road", "trail", "grass", "sand", "ice", "stone", "moon", "mars", "alien", "glow", "roof"]:
    im = load("tex-%s.png" % n)
    if im is None: print("missing tex", n); continue
    im = im.convert("RGB")
    if n == "glow":  # a grid of glowing lines: cut from one line to the line 4 squares on, so the picture repeats with no seam
        im = grid_tile(im, 4)
    save(im.resize((512, 512), Image.LANCZOS), TX, n, q=80)
    if n == "track":  # the state championship track is blue: swap the red and blue of the red track
        r, g, b = im.split(); save(Image.merge("RGB", (b, g, r)).resize((512, 512), Image.LANCZOS), TX, "track-blue", q=80)
for n in ["day", "city", "invasion", "space", "alien"]:
    im = load("sky-%s.png" % n)
    if im is None: print("missing sky", n); continue
    save(im.convert("RGB").resize((2048, 1024), Image.LANCZOS), TX, "sky-" + n, q=80)

# ---- from the library folder: Uncle Courtnee's space-movie costumes and the family faces
if lib:
    sheet("courtnee-costumes-a.png", 3, 2, ["cos-%d" % i for i in range(1, 7)], 380, folder=lib)
    sheet("courtnee-costumes-b.png", 3, 2, ["cos-%d" % i for i in range(7, 13)], 380, folder=lib)
    sheet("family.png", 3, 2, ["face-rick", "face-laurel", "face-karah", None, "face-oliver", "face-felix"], 200, folder=lib)

with open(os.path.join(SP, "have.js"), "w") as f:
    f.write("// Every picture that exists (made by tools/cut_art.py). The game only ever asks for these.\n")
    f.write("window.ELI_HAVE = \"" + " ".join(made) + "\";\n")
    f.write("window.ELI_ART = %d;\n" % ART)
print(len(made), "pictures")

#!/usr/bin/env python3
"""Cut ChatGPT's art for Claire's World (Drive folder "4 Claire") into the webp files the game loads.
Usage: python3 cut_art.py <folder with the PNGs> <game folder>/sprites [<library art/faces folder>]
Round 2 added: My Style outfits and gear (and the chosen bat laid into Claire's batting frames), Uncle Courtnee (softball, salon, gallery)
and the glasses layers. CUT_ONLY=prefix,prefix re-encodes only the sprites whose names start that way (the manifest still lists all).
Every sheet is optional: whatever is present is cut, and sprites/manifest.js lists what exists, so the
game only asks for files that are really there and draws its own stand-ins for the rest."""
import sys, os, json
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
faces = sys.argv[3] if len(sys.argv) > 3 else None
made = []

def load(name):
    p = os.path.join(src, name)
    return Image.open(p).convert("RGBA") if os.path.exists(p) else None

def clean(im, t=40):
    """ChatGPT left a faint coloured glow (alpha under ~25) around everything: drop it."""
    a = im.getchannel("A").point(lambda v: 0 if v < t else v)
    im = im.copy(); im.putalpha(a); return im

def cells(im, cols, rows):
    w, h = im.width // cols, im.height // rows
    return [im.crop((c*w, r*h, (c+1)*w, (r+1)*h)) for r in range(rows) for c in range(cols)]

def bbox(im, t=40):
    return im.getchannel("A").point(lambda a: 255 if a > t else 0).getbbox()

def biggest(cell, k=4):
    """Keep only the biggest connected blob (drops a loose ball, sparks, motion lines)."""
    a = cell.getchannel("A").point(lambda v: 255 if v > 40 else 0)
    sm = a.resize((cell.width // k, cell.height // k), Image.BILINEAR).point(lambda v: 1 if v > 40 else 0)
    w, h = sm.size; px = list(sm.getdata()); lab = [0] * (w * h); best, bestn, n = 0, 0, 0
    for i in range(w * h):
        if px[i] and not lab[i]:
            n += 1; cnt = 0; st = [i]; lab[i] = n
            while st:
                j = st.pop(); cnt += 1; x, y = j % w, j // w
                for q in (j-1 if x else -1, j+1 if x < w-1 else -1, j-w if y else -1, j+w if y < h-1 else -1):
                    if q >= 0 and px[q] and not lab[q]: lab[q] = n; st.append(q)
            if cnt > bestn: best, bestn = n, cnt
    m = Image.new("L", (w, h)); m.putdata([255 if v == best else 0 for v in lab])
    m = m.resize(cell.size, Image.BILINEAR).filter(ImageFilter.MaxFilter(9)).point(lambda v: 255 if v > 30 else 0)
    res = cell.copy(); res.putalpha(Image.composite(cell.getchannel("A"), Image.new("L", cell.size, 0), m)); return res

ONLY = [t for t in os.environ.get("CUT_ONLY", "").split(",") if t]   # CUT_ONLY=courtnee,gear : only re-encode those (the manifest still lists everything)
def save(im, name, height=None, width=None, q=86):
    if ONLY and not any(name.startswith(t) for t in ONLY): made.append(name); return
    if height and im.height > height: im = im.resize((max(1, round(im.width*height/im.height)), height), Image.LANCZOS)
    if width and im.width > width: im = im.resize((width, max(1, round(im.height*width/im.width))), Image.LANCZOS)
    im.save(os.path.join(out, name + ".webp"), "WEBP", quality=q, method=6); made.append(name); print(name, im.size)

def sheet(name, cols, rows, names, height, solo=()):
    im = load(name)
    if not im: return
    im = clean(im)
    for i, (cell, n) in enumerate(zip(cells(im, cols, rows), names)):
        if not n: continue
        if n in solo or solo == "all": cell = biggest(cell)
        b = bbox(cell)
        if b: save(cell.crop(b), n, height)

def anim(name, base, height, solo=()):
    im = load(name)
    if not im: return
    cs = [biggest(c) if i in solo else c for i, c in enumerate(cells(clean(im), 2, 2))]
    bs = [bbox(c) for c in cs]
    u = (min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs))
    for i, c in enumerate(cs): save(c.crop(u), "%s-%d" % (base, i), height)

def full(name, dest, width, q=80):
    im = load(name)
    if im: save(im.convert("RGB"), dest, width=width, q=q)

# covers and menu
im = load("logo.png")
if im: im = clean(im); save(im.crop(bbox(im)), "logo", width=720, q=90)
im = load("poster.png")
if im:
    w = im.height * 3 // 4; x = (im.width - w) // 2 if w < im.width else 0
    save(im.convert("RGB").crop((x, 0, x + min(w, im.width), im.height)).resize((600, 800), Image.LANCZOS), "cover", q=84)
full("banner.png", "banner", 1024, 82)
for n in ("bg-bedroom", "bg-backyard-bat", "bg-backyard-pitch", "bg-backyard-night", "bg-studio", "bg-salon"):
    full(n + ".png", n, 1280)
full("bg-gallery.png", "bg-gallery", 1440)

# Claire
sheet("claire-ref.png", 3, 2, ["claire-everyday", "claire-uniform", "claire-artist", "claire-salon", "claire-face", "claire-face-cheer"], 380)
sheet("claire-poses.png", 3, 2, ["claire-cheer", "claire-shrug", "claire-easel", "claire-frame", "claire-spray", "claire-present"], 380)
anim("claire-bat.png", "claire-bat", 440)
anim("claire-pitch.png", "claire-pitch", 440, solo=(3,))

# softball
sheet("softball-family.png", 4, 2, ["corbin-stance", "caleb-stance", "erica-stance", "gideon-stance",
                                     "corbin-swing", "caleb-swing", "erica-swing", "gideon-swing"], 320,
      solo=("corbin-swing", "caleb-swing", "erica-swing", "gideon-swing"))
sheet("softball-champ.png", 3, 2, ["champ-stance", "champ-hit", "champ-swing", "champ-pitch", "champ-point", "champ-clap"], 320,
      solo=("champ-hit", "champ-swing", "champ-pitch", "champ-clap"))
sheet("softball-things.png", 3, 2, ["ball", "bat", "plate", "trampoline", "shed", "pool"], 240)

# art studio and gallery
meta = {}
im = load("frames.png")
if im:
    for i, cell in enumerate(cells(clean(im), 3, 2)):
        c = cell.crop(bbox(cell)); A = c.getchannel("A"); w, h = c.size; cx, cy = w // 2, h // 2
        l = cx
        while A.getpixel((l, cy)) < 40: l -= 1
        r = cx
        while A.getpixel((r, cy)) < 40: r += 1
        t = cy
        while A.getpixel((cx, t)) < 40: t -= 1
        bt = cy
        while A.getpixel((cx, bt)) < 40: bt += 1
        meta["frame-%d" % i] = [round((l + 1) / w, 4), round((t + 1) / h, 4), round(r / w, 4), round(bt / h, 4)]   # the opening, as fractions
        save(c, "frame-%d" % i, 420)
sheet("art-tools.png", 4, 2, ["atool-pencil", "atool-marker", "atool-brush", "atool-water", "atool-spray", "atool-fill", "atool-eraser", "atool-stamp"], 128)
sheet("gallery-people.png", 3, 2, ["visitor-judge", "visitor-gasp", "visitor-think", "visitor-clap", "visitor-kid", "visitor-judge-ribbon"], 320, solo="all")
sheet("ribbons.png", 3, 2, ["award-blue", "award-red", "award-white", "award-star", "award-heart", "award-trophy"], 200)

# salon. Heads, wigs and hands are not just cropped: each is put on one shared canvas so the game can stack them.
# Heads and wigs: 720x760 with the point between the eyes at (360,310). The game draws them at x-60 in its 600-wide head space.
HEADW, HEADH, EYEX, EYEY, MK = 720, 760, 360, 310, 1.15
def place(cell, k, sx, sy, dx, dy, size):
    im = cell.resize((round(cell.width * k), round(cell.height * k)), Image.LANCZOS)
    o = Image.new("RGBA", size, (0, 0, 0, 0)); o.paste(im, (round(dx - sx * k), round(dy - sy * k)), im); return o
def lipmask(cell, mx, my, hw, hh):
    """The lips (not teeth, not skin) around the mouth, found by colour: redder than the skin next to them."""
    import numpy as np
    a = np.array(cell).astype(float); R, G, B = a[..., 0], a[..., 1], a[..., 2]
    yy, xx = np.mgrid[0:R.shape[0], 0:R.shape[1]]
    box = ((xx - mx) / hw) ** 2 + ((yy - my) / hh) ** 2 <= 1
    ring = (((xx - mx) / (hw * 1.5)) ** 2 + ((yy - my) / (hh * 1.6)) ** 2 <= 1) & ~(((xx - mx) / (hw * 1.15)) ** 2 + ((yy - my) / (hh * 1.2)) ** 2 <= 1)
    lum = (R + G + B) / 3; sk = ring & (lum > 90); sr = np.median(G[sk] / R[sk]); gr = G / np.maximum(R, 1)
    lip = box & (lum > 70) & (gr < sr - 0.045) & (R > 110) & ~((lum > 185) & (gr > 0.8))
    m = Image.fromarray((lip * 255).astype("uint8")).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.2))
    o = Image.new("RGBA", cell.size, (255, 255, 255, 0)); o.putalpha(m); return o
# id: (cell index, eye-midpoint x, y, scale, mouth x, y, half width, half height) measured on the sheets
MAN = {"m0": (0, 266, 211, MK, 266, 293, 50, 17), "m1": (1, 252, 206, MK, 252, 288, 50, 17), "m2": (2, 240, 205, MK, 240, 287, 50, 17),
       "c0": (3, 266, 199, MK, 266, 281, 50, 17), "c1": (4, 255, 196, MK, 255, 278, 50, 17), "c2": (5, 244, 186, MK, 244, 269, 50, 17)}
FAM = {"erica": (0, 299, 282, 1.07, 315, 384, 62, 26), "gideon": (1, 272, 245, 1.04, 279, 362, 75, 30), "caleb": (2, 286, 294, 1.03, 295, 388, 62, 24), "corbin": (3, 266, 301, 1.02, 277, 408, 65, 28)}
for fn, table, cols, rows in (("mannequin-heads.png", MAN, 3, 2), ("family-salon.png", FAM, 4, 1)):
    im = load(fn)
    if not im: continue
    cs = cells(clean(im), cols, rows)
    for n, (i, ex, ey, k, mx, my, hw, hh) in table.items():
        save(place(cs[i], k, ex, ey, EYEX, EYEY, (HEADW, HEADH)), "head-" + n)
        save(place(lipmask(cs[i], mx, my, hw, hh), k, ex, ey, EYEX, EYEY, (HEADW, HEADH)), "lips-" + n, q=70)
# wigs: grey, so the game can tint them. (x, y) is the point of each drawing that sits on the hairline of the standard head.
WIGS = [("hairstyles-a.png", [("long-straight", 274, 110, 1.05), ("long-curly", 264, 121, 1), ("ponytail", 208, 180, 1), ("braids", 266, 114, 1), ("bob", 271, 145, 1), ("bun", 265, 207, 1)]),
        ("hairstyles-b.png", [("wavy-bangs", 273, 127, 1), ("buns", 257, 190, 1), ("updo", 269, 191, 1), ("pixie", 264, 146, .97), ("sidebraid", 264, 123, 1), ("spiky", 262, 141, 1)])]
for fn, lst in WIGS:
    im = load(fn)
    if not im: continue
    for cell, (n, sx, sy, k) in zip(cells(clean(im), 3, 2), lst):
        r, g, b, a = cell.split(); L = r.point(lambda v: min(255, int(v * 1.32)) if v > 70 else v)   # lift the greys so bright dyes stay bright
        cell = Image.merge("RGBA", (L, L, L, a))
        save(place(cell, MK * k, sx, sy, EYEX, EYEY - 105, (HEADW, HEADH)), "wig-" + n)
# hands: 600x720, each moved so its outline sits in the same place (the nail spots in salon.js fit all three)
im = load("hands.png")
if im:
    for i, cell in enumerate(cells(clean(im), 3, 1)):
        b = bbox(cell); o = Image.new("RGBA", (600, 720), (0, 0, 0, 0)); c = cell.crop(b); o.paste(c, (77, 40), c); save(o, "hand-%d" % i)
sheet("salon-tools.png", 4, 3, ["stool-cut", "stool-comb", "stool-dry", "stool-curl", "stool-color", "stool-clip",
                                "stool-blush", "stool-shadow", "stool-mascara", "stool-lipstick", "stool-polish", "stool-gems"], 128)
sheet("nail-stickers.png", 4, 2, ["nsticker-daisy", "nsticker-heart", "nsticker-star", "nsticker-softball",
                                  "nsticker-rainbow", "nsticker-bolt", "nsticker-leaf", "nsticker-smiley"], 96)

# the family's faces, from the library's own cut-outs (request cards, opponents, portraits)
if faces:
    for n in ("gideon", "erica", "caleb", "corbin", "claire"):
        p = os.path.join(faces, n + ".webp")
        if os.path.exists(p): save(Image.open(p).convert("RGBA"), "face-" + n, 200)

# ---------------------------------------------------------------- round 2: My Style gear and outfits, Uncle Courtnee
import math
def feet_x(c):
    """Where the feet are across a cropped figure (0..1): the middle of the bottom 5% of it."""
    b = c.crop((0, int(c.height * .95), c.width, c.height)).getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
    return round((b[0] + b[2]) / 2 / c.width, 4) if b else .5
def figures(name, cols, rows, names, ref_h, out_h, solo=True):
    """Cut figures that must keep their real size next to each other: every crop is scaled by the same factor
    (ref_h source pixels become out_h), and the manifest remembers [feet x, height / out_h] for each."""
    im = load(name)
    if not im: return
    for cell, n in zip(cells(clean(im), cols, rows), names):
        if not n: continue
        if solo: cell = biggest(cell)
        c = cell.crop(bbox(cell)); k = out_h / ref_h
        meta[n] = [feet_x(c), round(c.height / ref_h, 4)]
        save(c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS), n)

# Claire's outfits for the bedroom and My Style (same size as claire-everyday)
sheet("claire-outfits.png", 3, 2, ["outfit-uniform", "outfit-shorts", "outfit-painter", "outfit-hoodie", "outfit-party", "outfit-gameday"], 380, solo="all")
# softball gear: four bats, then a white glove, visor, bow and cleats the game tints
sheet("claire-softball-gear.png", 4, 2, ["gear-bat-flame", "gear-bat-rainbow", "gear-bat-glitter", "gear-bat-snow", "gear-glove", "gear-visor", "gear-bow", "gear-cleats"], 200, solo="all")

# The chosen bat in Claire's hands. Her four batting frames get a copy with the painted bat rubbed out ("claire-nobat-N"),
# and each new bat is turned and sized to lie where that bat was ("batov-<bat>-N"); the game draws the bat first and Claire on top,
# so her hands (and in the last frame her head) cover it the way they covered the old one.
# per frame: knob (x, y), tip (x, y) in the 406x440 frame, then the parts of the bat's length (0 knob .. 1 tip) that can be seen
BATFR = [((60, 173), (113, 9), [(-.12, .05), (.34, 1.1)], None),
         ((104, 213), (11, 93), [(-.12, .07), (.33, 1.1)], None),
         ((231, 173), (404, 117), [(-.12, .03), (.215, 1.1)], None),
         ((186, 88), (18, 61), [(.5, 1.12)], 93)]            # last frame: only the end shows, left of x=93 (the rest is behind her head)
def bat_strip(im):
    """One bat from the gear sheet, stood straight up: knob at the bottom, tip at the top, cropped tight."""
    import numpy as np
    a = np.array(im.getchannel("A")) > 128; ys, xs = np.nonzero(a); cx, cy = xs.mean(), ys.mean()
    cov = np.cov(np.vstack([xs - cx, ys - cy])); w, v = np.linalg.eigh(cov); ax = v[:, 1]
    if ax[1] > 0: ax = -ax                              # point the axis up the picture (the tip is the top end on the sheet)
    ang = math.degrees(math.atan2(ax[0], -ax[1]))       # how far the bat leans right of straight up
    r = im.rotate(ang, resample=Image.BICUBIC, center=(cx, cy), expand=False)
    return r.crop(bbox(r))
def bat_layers():
    import numpy as np
    src4 = load("claire-bat.png"); gear = load("claire-softball-gear.png")
    if not src4 or not gear: return
    cs = cells(clean(src4), 2, 2); bs = [bbox(c) for c in cs]
    u = (min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs)); k = 440 / (u[3] - u[1])
    frames = [c.crop(u).resize((round((u[2] - u[0]) * k), 440), Image.LANCZOS) for c in cs]
    W, H = frames[0].size
    for i, (fr, (K, T, vis, xmax)) in enumerate(zip(frames, BATFR)):
        a = np.array(fr).astype(float); R, G, B, A = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
        yy, xx = np.mgrid[0:H, 0:W]; dx, dy = T[0] - K[0], T[1] - K[1]; L = math.hypot(dx, dy)
        uu = ((xx - K[0]) * dx + (yy - K[1]) * dy) / L / L; vv = ((xx - K[0]) * -dy + (yy - K[1]) * dx) / L
        mx, mn = np.maximum(np.maximum(R, G), B), np.minimum(np.minimum(R, G), B); lum = (mx + mn) / 510; sat = (mx - mn) / np.maximum(mx, 1)
        batcol = ((sat < .28) & (lum > .55)) | ((R > 150) & (B > G + 25) & (R > B) & (sat > .3)) | (lum < .3)     # white barrel, pink stripes and knob, black grip and outline
        zone = np.zeros_like(uu, bool)
        for lo, hi in vis: zone |= (uu >= lo) & (uu <= hi)
        zone &= np.abs(vv) <= 21
        if xmax: zone &= xx < xmax
        A2 = np.where(zone & batcol, 0, A); o = fr.copy(); o.putalpha(Image.fromarray(A2.astype("uint8")).filter(ImageFilter.MedianFilter(3)))
        save(o, "claire-nobat-%d" % i)
    for bi, bn in enumerate(("flame", "rainbow", "glitter", "snow")):
        st = bat_strip(biggest(cells(clean(gear), 4, 2)[bi]))
        for i, (K, T, vis, xmax) in enumerate(BATFR):
            L = math.hypot(T[0] - K[0], T[1] - K[1]) * 1.04; s = L / st.height; bw = st.width * s * 1.08
            ang = math.atan2(T[0] - K[0], -(T[1] - K[1]))                 # lean right of straight up
            b = st.resize((max(1, round(bw)), max(1, round(L))), Image.LANCZOS)
            c = max(b.height + 20, 460); pad = Image.new("RGBA", (c * 2, c * 2), (0, 0, 0, 0))
            pad.paste(b, (c - b.width // 2, c - b.height), b)             # knob end at the middle of the pad
            pad = pad.rotate(-math.degrees(ang), resample=Image.BICUBIC, center=(c, c))
            o = Image.new("RGBA", (W, H), (0, 0, 0, 0)); o.alpha_composite(pad, (0, 0), (c - K[0], c - K[1], c - K[0] + W, c - K[1] + H))
            if xmax: o.paste((0, 0, 0, 0), (xmax + 30, 0, W, H))          # nothing may peek out on the far side of her head
            save(o, "batov-%s-%d" % (bn, i), q=88)
bat_layers()

# Uncle Courtnee
figures("courtnee-softball.png", 3, 2, ["courtnee-stance", "courtnee-swing", "courtnee-miss", "courtnee-windup", "courtnee-release", "courtnee-cheer"], 400, 300)
figures("courtnee-gallery.png", 3, 1, ["courtnee-admire", "courtnee-clap", "courtnee-point"], 940, 340)
im = load("courtnee-salon.png")
if im:
    cs = cells(clean(im), 2, 1)
    # (eye-midpoint x, y in the cell, scale) so his eyes land where every other head's eyes are; the two drawings match
    for n, cell, ex, ey in (("courtnee", cs[0], 385, 277), ("courtnee-bald", cs[1], 373.5, 277)):
        save(place(cell, .895, ex, ey, EYEX, EYEY, (HEADW, HEADH)), "head-" + n)
    save(place(lipmask(cs[0], 385, 413, 88, 15), .895, 385, 277, EYEX, EYEY, (HEADW, HEADH)), "lips-courtnee", q=70)
    f = cs[0].crop((150, 40, 620, 580)); save(f, "face-courtnee", 200)

# glasses: the frames of Erica's and Caleb's glasses as their own picture, so the salon can put them back on top of the makeup
def glasses(cell, box, dark, face=None):
    import numpy as np
    a = np.array(cell).astype(float); R, G, B = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = np.maximum(np.maximum(R, G), B), np.minimum(np.minimum(R, G), B); lum = (mx + mn) / 510; sat = (mx - mn) / np.maximum(mx, 1)
    yy, xx = np.mgrid[0:R.shape[0], 0:R.shape[1]]
    inb = (xx >= box[0]) & (xx <= box[2]) & (yy >= box[1]) & (yy <= box[3])
    inface = (((xx - face[0]) / face[2]) ** 2 + ((yy - face[1]) / face[3]) ** 2 <= 1) if face else True   # dark lines count only on the face (not her hair)
    m = inb & ((lum < .3) if dark else (((sat < .2) & (lum > .62)) | ((lum < .25) & inface)))
    al = Image.fromarray((m * 255).astype("uint8")).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    o = cell.copy(); o.putalpha(Image.composite(cell.getchannel("A"), Image.new("L", cell.size, 0), al.point(lambda v: 255 if v > 90 else 0))); return o
im = load("family-salon.png")
if im:
    cs = cells(clean(im), 4, 1)
    # the box is in the finished head picture (720x760), around the frames
    for n, box, dark, face in (("erica", (212, 258, 504, 370), False, (369, 340, 112, 150)), ("caleb", (192, 264, 494, 380), True, None)):
        i, ex, ey, k = FAM[n][:4]
        save(glasses(place(cs[i], k, ex, ey, EYEX, EYEY, (HEADW, HEADH)), box, dark, face), "glasses-" + n, q=88)

# polish round: Claire's glove as its own grey layer, so the game can tint it to the glove color picked in My Style.
# Found by color (the brown blob) inside a box on each finished sprite; the layer sits exactly over the sprite.
def glove_layer(name, box):
    import numpy as np
    p = os.path.join(out, name + ".webp")
    if not os.path.exists(p): return
    im = Image.open(p).convert("RGBA"); a = np.array(im).astype(float); R, G, B, A = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    mx, mn = np.maximum(np.maximum(R, G), B), np.minimum(np.minimum(R, G), B); lum = (mx + mn) / 510; sat = (mx - mn) / np.maximum(mx, 1)
    yy, xx = np.mgrid[0:R.shape[0], 0:R.shape[1]]
    inb = (xx >= box[0]) & (xx <= box[2]) & (yy >= box[1]) & (yy <= box[3]) & (A > 128)
    brown = inb & (R > G) & (G > B) & (sat > .38) & (lum > .14) & (lum < .56) & (G < R * .72)      # leather: darker and redder than her hair or skin
    m = Image.fromarray((brown * 255).astype("uint8")).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7))   # close over the lacing and creases
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0)); g = Image.fromarray(np.clip(lum * 680, 0, 255).astype("uint8"))
    layer = Image.merge("RGBA", (g, g, g, Image.composite(im.getchannel("A"), Image.new("L", im.size, 0), Image.composite(m, Image.new("L", im.size, 0), Image.fromarray((inb * 255).astype("uint8"))))))
    layer = biggest(layer)
    if bbox(layer): save(layer, "glv-" + name, q=88)
for n, box in (("claire-pitch-0", (240, 115, 318, 212)), ("claire-pitch-1", (225, 138, 302, 232)), ("claire-pitch-2", (312, 142, 388, 232)), ("claire-pitch-3", (18, 192, 102, 272)),
               ("claire-uniform", (86, 158, 156, 250)), ("outfit-uniform", (90, 158, 162, 250)), ("outfit-shorts", (90, 158, 162, 250))):
    glove_layer(n, box)

# polish round: painted pitching (and optional batting) poses for everyone. The sheets are 3 across, 2 down, one person per sheet:
#   pitch-<name>.png : ready, wind-up, stride, release, follow-through, reaction after a hit   -> pitch-<name>-0..5
#   bat-<name>.png   : stance, start of swing, contact, follow-through, miss, cheer            -> bat-<name>-0..5
# A sheet that is not in the art folder is skipped and the game keeps its stand-in. Within a sheet every pose keeps its
# real size against the others (the tallest pose becomes 300 px), every pose stands on its lowest foot, and the manifest
# remembers [legs x, height] for each, plus where the loose ball is in the release pose. The loose ball itself is cut away
# (the game throws its own).
from PIL import ImageDraw
def legs_x(c):
    """Middle of the legs across a cropped figure (0..1): the middle of everything in its bottom fifth. Steadier than one
    foot when a pose steps forward, so the body stays put from frame to frame."""
    b = c.crop((0, int(c.height * .8), c.width, c.height)).getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
    return (b[0] + b[2]) / 2 / c.width if b else .5
def loose_ball(cell):
    """The softball painted loose beside the figure in the release pose: (x, y, radius) in cell pixels, or None.
    It is the only bright yellow thing in these pictures."""
    import numpy as np
    a = np.array(cell).astype(int)
    y = (a[..., 3] > 200) & (a[..., 0] > 215) & (a[..., 1] > 195) & (a[..., 2] < 115)
    if y.sum() < 150: return None
    ys, xs = np.nonzero(y); cx, cy = float(np.median(xs)), float(np.median(ys))
    near = (np.abs(xs - cx) < 45) & (np.abs(ys - cy) < 45)
    return float(xs[near].mean()), float(ys[near].mean()), float((near.sum() / math.pi) ** .5)
def pose_sheet(kind, who):
    im = load("%s-%s.png" % (kind, who))
    if not im: return
    cs = cells(clean(im), 3, 2); balls = {}
    if kind == "pitch":                                  # release pose: note where the loose ball is, then rub it out with its glow
        lb = loose_ball(cs[3])
        if lb:
            balls[3] = lb; c3 = cs[3].copy(); al = c3.getchannel("A"); r = lb[2] * 1.45 + 4
            ImageDraw.Draw(al).ellipse((lb[0] - r, lb[1] - r, lb[0] + r, lb[1] + r), fill=0); c3.putalpha(al); cs[3] = c3
    solo = [biggest(c) for c in cs]; bbs = [bbox(c) for c in solo]
    ref = max([b[3] - b[1] for b in bbs if b] or [0])
    if not ref: return
    k = 300 / ref
    for i, (cell, body, b) in enumerate(zip(cs, solo, bbs)):
        if not b: continue
        n = "%s-%s-%d" % (kind, who, i); c = body.crop(b); fx = legs_x(c)
        meta[n] = [round(fx, 4), round(c.height / ref, 4)]
        lb = balls.get(i)
        if lb: meta[n] += [round((lb[0] - (b[0] + fx * c.width)) / ref, 4), round((b[3] - lb[1]) / ref, 4)]     # where the ball leaves the hand: across from the legs, up from the feet
        save(c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS), n, q=84)
for who in ("gideon", "erica", "caleb", "corbin", "courtnee", "claire", "champ"):
    pose_sheet("pitch", who); pose_sheet("bat", who)

open(os.path.join(out, "manifest.js"), "w").write("window.CLAIRE_ART=" + json.dumps(sorted(made)) + ";\nwindow.CLAIRE_META=" + json.dumps(meta) + ";\n")

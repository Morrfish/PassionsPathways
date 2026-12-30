#!/usr/bin/env python3
"""Round 3 art for RICK AND COURTNEE ("more textures and detail"): floor and wall tiles, skies, the storytime
backdrop, sheets of floor decals and the edge strips of the islands.

Usage: python3 -B tools/add_art.py <folder with the PNGs> <game folder>

Unlike cut_art.py this does NOT need the older source pictures: it writes only its own files and then adds
them to sprites/have.js and tex/pack.js, leaving every other line of those two files as it is.
(cut_art.py calls run() too, so a full rebuild keeps these pictures.)

What it does to each kind of picture:
  tex-<name>.png   square tile -> tex/<name>.webp, 512 px. ChatGPT's tiles are checked for a visible join at
                   the edges (the wrap edge compared with the picture's own neighbouring lines); a tile whose
                   join shows is cross-faded at that edge. Tiles that fight the gameplay are calmed down.
  sky-<name>.png   1536 x 1024 panorama -> tex/sky-<name>.webp, 1536 x 768, left and right ends cross-faded
  bg-storytime.png -> sprites/bg-storytime.webp
  decal-<name>.png 2 rows of 3 pictures on magenta -> tex/decal-<name>.webp, one 576 x 384 sheet of six
                   192 px cells with a clean transparent background
  trim-<name>.png  one strip on magenta -> tex/trim-<name>.webp, 1024 x 256, joined left to right
"""
import sys, os, base64, re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

# name: (calm, brightness, saturation, contrast)  calm = how much of the fine detail is blended away
TILES = {
    "sketchpage":   dict(calm=0.30, contrast=0.80),            # doodles stay, but faint: heroes and pickups read first
    "deckplate":    dict(calm=0.15, contrast=0.90),
    "forestfloor":  dict(calm=0.28, contrast=0.88, gain=(0.83, 1.10, 0.90)),      # as painted it is yellow-green and goes olive under the game's light
    "cliff":        dict(),
    "hull":         dict(bright=0.92),
    "mosscobble":   dict(calm=0.30, contrast=0.82, sat=0.72, bright=0.97, nopuddle=True),      # blue puddles would look like the water you fall into
    "canyonroad":   dict(calm=0.15),
    "comicground":  dict(calm=0.10, contrast=0.92),
    "papercrumple": dict(noink=True),                           # the painted ink spots look like enemies and targets
    "plaid":        dict(size=256),
}
SKIES = {"canyon": dict(), "town": dict(), "storm": dict(bright=0.62, contrast=0.8, sat=0.9), "blank": dict(contrast=1.9)}
DECALS = ["desk", "kingdom", "space", "ink"]      # decal-town.png (doors and windows for house fronts) is not used: the houses are shared low-poly props with no flat front to put them on
TRIMS = ["kingdom", "space"]

def load(src, name):
    p = os.path.join(src, name)
    return np.asarray(Image.open(p).convert("RGB"), np.float32) if os.path.exists(p) else None

def join_shows(a, axis):
    """How much stronger the wrap edge is than the picture's own line-to-line change (1 = no visible join)."""
    b = np.moveaxis(a, axis, 0)
    inner = np.mean([np.abs(b[i] - b[i + 1]).mean() for i in range(5, b.shape[0] - 5, 23)])
    return float(np.abs(b[0] - b[-1]).mean() / (inner + 1e-6))

def fade(a, axis, band):
    """Shorten the picture by `band` and cross-fade its first `band` lines from what used to follow its end."""
    a = np.moveaxis(a, axis, 0); n = a.shape[0] - band
    t = np.linspace(0, 1, band, dtype=np.float32); t = (t * t * (3 - 2 * t)).reshape((band,) + (1,) * (a.ndim - 1))
    out = a[:n].copy(); out[:band] = a[n:n + band] * (1 - t) + a[:band] * t
    return np.moveaxis(out, 0, axis)

def tone(a, calm=0, bright=1, sat=1, contrast=1, gain=None, nopuddle=False, **_):
    if nopuddle:        # light blue water -> the grey of wet stone
        g = a.mean(axis=2, keepdims=True); m = np.clip((a[..., 2:3] - a[..., 0:1] - 45) / 30.0, 0, 1)
        a = a * (1 - m) + (g * np.array([0.84, 0.86, 0.92], np.float32)) * m
    if gain is not None: a = a * np.array(gain, np.float32)
    if calm:
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); r = max(4, im.width // 40)
        # blur as if the picture repeats, so calming a tile does not bring back a join at its edges
        big = Image.new("RGB", (im.width * 3, im.height * 3))
        for i in range(3):
            for j in range(3): big.paste(im, (i * im.width, j * im.height))
        soft = np.asarray(big.filter(ImageFilter.GaussianBlur(r)).crop((im.width, im.height, im.width * 2, im.height * 2)), np.float32)
        a = a * (1 - calm) + soft * calm
    if contrast != 1: m = a.mean(axis=(0, 1), keepdims=True); a = m + (a - m) * contrast
    if sat != 1: g = a.mean(axis=2, keepdims=True); a = g + (a - g) * sat
    return np.clip(a * bright, 0, 255)

def no_ink(a):
    """Paint out small dark spots (ink splatters) with the paper around them."""
    lum = a.mean(axis=2); im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    dark = Image.fromarray(np.where(lum < 150, 255, 0).astype(np.uint8)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(3))
    fill = im.filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(14))
    light = np.asarray(Image.fromarray(np.where(lum < 150, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14)), np.float32) / 255 + 1e-3
    # average of the paper only (the dark pixels are left out of the average)
    paper = np.asarray(Image.fromarray(np.clip(np.where(lum[..., None] < 150, 0, a), 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14)), np.float32) / light[..., None]
    m = (np.asarray(dark, np.float32) / 255)[..., None]
    return a * (1 - m) + np.clip(paper, 0, 255) * m

def key_magenta(a):
    """RGBA picture from a sheet on a magenta background: only magenta joined to the outside is background, the
    pink mixed into the outlines is taken back out, and the colour under the transparent part is the edge colour."""
    mag = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    fl = Image.fromarray(np.where(mag > 100, 255, 0).astype(np.uint8)).copy()
    for xy in ((0, 0), (fl.width - 1, 0), (0, fl.height - 1), (fl.width - 1, fl.height - 1)):
        if fl.getpixel(xy) == 255: ImageDraw.floodfill(fl, xy, 128)
    # ... and pure magenta shut inside a picture (the middle of a coffee ring, a loop of cable) is background too
    bg = np.asarray(Image.fromarray(np.where((np.asarray(fl) == 128) | (mag > 170), 255, 0).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    alpha = np.where(bg, np.clip((215 - mag) / 110.0, 0, 1), 1.0).astype(np.float32)
    A = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
    al = np.asarray(A, np.float32) / 255
    M = np.array([255, 0, 255], np.float32); a3 = np.maximum(alpha, 0.25)[..., None]
    rgb = np.where((alpha < 0.995)[..., None], (a - (1 - alpha[..., None]) * M) / a3, a)       # take the magenta back out of the edge
    rgb = np.clip(rgb, 0, 255)
    # spread the edge colours outwards under the transparent part (no pink or dark halo when the picture is scaled)
    solid = al > 0.6; cur = np.where(solid[..., None], rgb, 0); w = solid.astype(np.float32)
    for _ in range(6):
        cb = np.asarray(Image.fromarray(cur.astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)), np.float32)
        wb = np.asarray(Image.fromarray((w * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)), np.float32) / 255
        est = cb / np.maximum(wb, 1e-3)[..., None]; grow = (wb > 0.02) & (w < 0.5)
        cur = np.where(grow[..., None], np.clip(est, 0, 255), cur); w = np.where(grow, 1.0, w)
    rgb = np.where(solid[..., None], rgb, cur)
    return np.dstack([rgb, al * 255]).clip(0, 255).astype(np.uint8)

def runs(mask):
    out, s = [], None
    for i, v in enumerate(list(mask) + [False]):
        if v and s is None: s = i
        if not v and s is not None: out.append((s, i - 1)); s = None
    return out

def run(src, out, log=print):
    """Cut every round 3 picture found in src. Returns (made, packed): keys like "tex/cliff" for have.js / pack.js."""
    SP, TX = os.path.join(out, "sprites"), os.path.join(out, "tex"); made, packed = [], []
    def save(im, folder, name, q=80, pack=True):
        p = os.path.join(folder, name + ".webp"); im.save(p, "WEBP", quality=q, method=6)
        key = os.path.relpath(p, out).replace(os.sep, "/")[:-5]; made.append(key)
        if pack: packed.append(key)
        log("  %-22s %4d x %-4d %6.1f kB" % (key, im.width, im.height, os.path.getsize(p) / 1024))
    for n, o in TILES.items():
        a = load(src, "tex-%s.png" % n)
        if a is None: log("MISSING tex-%s.png" % n); continue
        s = min(a.shape[:2]); a = a[:s, :s]
        for axis in (0, 1):
            j = join_shows(a, axis)
            # the deck plates have a painted seam at their edges on purpose; every other tile is repaired when its join shows
            if j > 2.0 and n != "deckplate": a = fade(a, axis, a.shape[axis] // 10); log("  tex-%s: join repaired (%s, %.1f)" % (n, "top/bottom" if axis == 0 else "left/right", j))
        if o.get("noink"): a = no_ink(a)
        a = tone(a, **o); size = o.get("size", 512)
        save(Image.fromarray(a.astype(np.uint8)).resize((size, size), Image.LANCZOS), TX, n, q=78)
    for n, o in SKIES.items():
        a = load(src, "sky-%s.png" % n)
        if a is None: log("MISSING sky-%s.png" % n); continue
        if a.shape[1] / a.shape[0] < 1.9:              # not 2:1 as the sky ball wants it: the ends are joined, then it is squeezed
            j = join_shows(a, 1); a = fade(a, 1, a.shape[1] // 12); log("  sky-%s: ends joined (%.1f)" % (n, j))
        if n == "blank":                               # pencil lines on white: keep the white, make the lines a little stronger
            a = 255 - (255 - a) * o.get("contrast", 1); a = np.clip(a, 0, 255)
        else: a = tone(a, **o)
        save(Image.fromarray(a.astype(np.uint8)).resize((1536, 768), Image.LANCZOS), TX, "sky-" + n, q=68)
    a = load(src, "bg-storytime.png")
    if a is not None: save(Image.fromarray(a.astype(np.uint8)).resize((1152, 768), Image.LANCZOS), SP, "bg-storytime", q=76, pack=False)
    else: log("MISSING bg-storytime.png")
    for n in DECALS:
        a = load(src, "decal-%s.png" % n)
        if a is None: log("MISSING decal-%s.png" % n); continue
        im = Image.fromarray(key_magenta(a), "RGBA"); al = np.asarray(im.getchannel("A")) > 100
        ys = [r for r in runs(al.mean(axis=1) > 0.004) if r[1] - r[0] > 60]
        if len(ys) != 2: log("!! decal-%s.png: could not find 2 rows - skipped" % n); continue
        sheet = Image.new("RGBA", (576, 384), (0, 0, 0, 0)); ok = True
        for r, (y0, y1) in enumerate(ys):
            xs = [q for q in runs(al[y0:y1 + 1].mean(axis=0) > 0.004) if q[1] - q[0] > 12]
            # pieces closer together than 40 px belong to one picture (drips beside a puddle, a trail of drops)
            merged = []
            for q in xs:
                if merged and q[0] - merged[-1][1] < 40: merged[-1] = (merged[-1][0], q[1])
                else: merged.append(q)
            if len(merged) != 3: log("!! decal-%s.png row %d: found %d pictures, not 3 - skipped" % (n, r, len(merged))); ok = False; break
            for c, (x0, x1) in enumerate(merged):
                cell = im.crop((max(0, x0 - 3), max(0, y0 - 3), min(im.width, x1 + 4), min(im.height, y1 + 4)))
                bb = cell.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox(); cell = cell.crop(bb)
                k = 182 / max(cell.size); cell = cell.resize((max(1, round(cell.width * k)), max(1, round(cell.height * k))), Image.LANCZOS)
                sheet.paste(cell, (c * 192 + (192 - cell.width) // 2, r * 192 + (192 - cell.height) // 2))
        if ok: save(sheet, TX, "decal-" + n, q=82)
    for n in TRIMS:
        a = load(src, "trim-%s.png" % n)
        if a is None: log("MISSING trim-%s.png" % n); continue
        rgba = key_magenta(a); al = rgba[..., 3] > 100; ys = [r for r in runs(al.mean(axis=1) > 0.002) if r[1] - r[0] > 40]
        if not ys: log("!! trim-%s.png: no strip found - skipped" % n); continue
        y0, y1 = ys[0][0], ys[-1][1]; strip = rgba[max(0, y0 - 2):y1 + 3].astype(np.float32)
        # the strip repeats (stripes, tufts): cut it where its end matches its start best, then cross-fade that join
        j = join_shows(strip, 1); wd = strip.shape[1]; band = wd // 16
        d = [float(np.abs(strip[:, :band] - strip[:, p:p + band]).mean()) for p in range(int(wd * 0.75), wd - band)]
        strip = fade(strip[:, :int(wd * 0.75) + int(np.argmin(d)) + band], 1, band)
        log("  trim-%s: strip %d x %d as painted (grid.js TRIM holds width / height), ends joined (%.1f)" % (n, strip.shape[1], strip.shape[0], j))
        im = Image.fromarray(strip.clip(0, 255).astype(np.uint8), "RGBA").resize((1024, 256), Image.LANCZOS)
        save(im, TX, "trim-" + n, q=82)
    return made, packed

def patch(out, made, packed):
    """Add the new pictures to sprites/have.js and tex/pack.js without touching their other lines."""
    hp = os.path.join(out, "sprites", "have.js"); txt = open(hp).read()
    m = re.search(r"window\.RICK_HAVE=\[(.*?)\];", txt, re.S); have = re.findall(r'"([^"]+)"', m.group(1))
    have = sorted(set(have) | set(made))
    open(hp, "w").write(txt[:m.start()] + "window.RICK_HAVE=[" + ", ".join('"%s"' % h for h in have) + "];" + txt[m.end():])
    pp = os.path.join(out, "tex", "pack.js"); lines = open(pp).read().split("\n"); keep = []
    mine = set(packed)
    for ln in lines:
        k = re.match(r'"([^"]+)":"data:', ln)
        if k and k.group(1) in mine: continue
        keep.append(ln)
    end = max(i for i, ln in enumerate(keep) if ln.startswith("};"))
    new = ['"%s":"data:image/webp;base64,%s",' % (k, base64.b64encode(open(os.path.join(out, k + ".webp"), "rb").read()).decode()) for k in packed]
    open(pp, "w").write("\n".join(keep[:end] + new + keep[end:]))

if __name__ == "__main__":
    src, out = sys.argv[1], sys.argv[2]
    made, packed = run(src, out); patch(out, made, packed)
    print(len(made), "pictures;", "pack.js is %.2f MB" % (os.path.getsize(os.path.join(out, "tex", "pack.js")) / 1e6))

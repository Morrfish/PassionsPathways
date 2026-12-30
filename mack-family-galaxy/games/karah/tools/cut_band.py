#!/usr/bin/env python3
"""The 2D band for the stage: cuts the illustrated musicians into paper-puppet pieces.
Called by cut_art.py (band(load, save, cells, out)). Writes tex/k-*.webp (Karah's poses, her outfits, the strumming
forearm of each outfit), tex/band-<who>*.webp (each family member's body with the forearms cut away, and the two forearms),
the instruments again under tex/, and tex/band.js (KG.BAND: where every piece goes, in units of the body's height,
x to the right and y up from the middle of the feet)."""
import os, math, json
from PIL import Image, ImageDraw, ImageFilter, ImageChops

# ---- family, front view of the turnaround sheets. Numbers are pixels on the sheet.
# eL/hL: elbow and hand of the arm on the left of the picture, eR/hR the right one. cut: the line between arm and body
# (two points, top then bottom) for each side. r: half the width of the sleeve at the elbow. ymax: below the hands.
# inst: [height of the instrument picture in sheet pixels, where its middle sits (x, y), how steeply the neck points up]
FAMILY = {
    "felix":    dict(sheet="family-turnaround-a.png", cell=0, eL=(126, 219), hL=(93, 292), eR=(270, 219), hR=(304, 292), cutL=((148, 150), (148, 330)), cutR=((246, 150), (246, 330)), r=24, ymax=327, inst=(270, (190, 270), 30)),
    "oliver":   dict(sheet="family-turnaround-a.png", cell=2, eL=(881, 212), hL=(846, 297), eR=(1039, 212), hR=(1076, 297), cutL=((904, 150), (904, 330)), cutR=((1016, 150), (1016, 330)), r=26, ymax=327, inst=(300, (952, 274), 30)),
    "eli":      dict(sheet="family-turnaround-a.png", cell=4, eL=(119, 702), hL=(82, 797), eR=(279, 702), hR=(316, 797), cutL=((147, 650), (147, 840)), cutR=((254, 650), (254, 840)), r=26, ymax=827, inst=(300, (190, 772), 28)),
    "laurel":   dict(sheet="family-turnaround-a.png", cell=6, eL=(888, 697), hL=(844, 797), eR=(1038, 697), hR=(1084, 797), cutL=((911, 640), (911, 840)), cutR=((1016, 640), (1016, 840)), r=24, ymax=827, inst=(290, (955, 752), 26)),
    "rick":     dict(sheet="family-turnaround-b.png", cell=0, eL=(124, 209), hL=(91, 294), eR=(304, 209), hR=(336, 294), cutL=((158, 150), (158, 340)), cutR=((269, 150), (269, 340)), r=28, ymax=329, inst=(320, (205, 274), 30)),
    "courtnee": dict(sheet="family-turnaround-b.png", cell=4, eL=(130, 717), hL=(93, 787), eR=(296, 717), hR=(333, 787), cutL=((170, 707), (146, 802)), cutR=((256, 707), (280, 802)), r=34, ymax=822, inst=(310, (198, 768), 0), keys=True),
}
# the axis of each instrument picture, tail to head, as fractions of the picture (x right, y down), and where the
# strumming and the fretting hand may sit along it
def _g(x0, x1=None): return dict(tail=(x0, 1.0), head=(x0 if x1 is None else x1, 0.0), mid=0.27, strum=(0.2, 0.36), fret=(0.58, 0.9))
AXIS = {"default": _g(0.5), "felix": _g(0.29, 0.75), "oliver": _g(0.65), "eli": _g(0.76), "laurel": _g(0.53), "rick": _g(0.58, 0.62),
        "courtnee": dict(tail=(0.06, 0.8), head=(0.95, 0.2), mid=0.5, strum=(0.36, 0.52), fret=(0.78, 0.93))}

# ---- Karah's outfits (3/4 view, hands on hips): the forearm nearest to us is drawn again in front of the bass.
# elbow, hand in pixels inside each outfit's own cut-out; None = no forearm piece (the space suit carries a helmet)
OUTFIT_ARM = [((35, 159), (88, 209)), ((28, 162), (86, 205)), ((35, 159), (95, 209)), ((35, 168), (96, 213)),
              None, ((55, 158), (120, 203)), ((45, 164), (105, 211)), ((95, 168), (165, 203))]
POSES = ["play", "groove", "jump", "victory", "power", "oops"]


def hair_layer(im, height=None):
    """Karah's hair alone, in greys, so the game can colour it (the hair colours on the merch table).
    Hair and skin in shadow have the same colours, so the skin is found first (the lit skin, grown into the shaded
    skin next to it and across the thin shadows under the chin and the hairline) and kept out of the hair."""
    import numpy as np
    if height and im.height > height:                         # at the size the game shows it: the masks are tuned for that
        im = im.resize((max(1, round(im.width * height / im.height)), height), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    mx = a[..., :3].max(-1); mn = a[..., :3].min(-1); d = np.maximum(mx - mn, 1e-6)
    sat = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0)
    hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    H, W = mx.shape; u = max(1.0, H / 460.0)                 # sizes below are for a figure 460 pixels tall
    def img(m): return Image.fromarray((m * 255).astype("uint8"))
    def grow(m, px): return np.asarray(img(m).filter(ImageFilter.MaxFilter(2 * int(round(px)) + 1))) > 0
    def shrink(m, px): return np.asarray(img(m).filter(ImageFilter.MinFilter(2 * int(round(px)) + 1))) > 0
    lit = (al > 0.5) & (mx > 0.8) & (sat < 0.56) & (sat > 0.18) & (hue > 6) & (hue < 36)
    lit = grow(shrink(lit, 3 * u), 3 * u) & lit                 # solid patches only: the face, the neck, hands (not the shine on the hair)
    # every patch of lit skin, filled out to its outline (its convex hull): the shading at the edge of the face, the
    # eyebrows and the mouth are inside it. The patch under the face (the neck) is joined to it, for the shadow of the chin.
    plab = np.zeros((H, W), np.int32); patches = []
    for y0, x0 in zip(*np.nonzero(lit)):
        if plab[y0, x0]: continue
        k = len(patches) + 1; st = [(y0, x0)]; plab[y0, x0] = k; pts = []
        while st:
            y, x = st.pop(); pts.append((x, y))
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < H and 0 <= xx < W and lit[yy, xx] and not plab[yy, xx]: plab[yy, xx] = k; st.append((yy, xx))
        patches.append(pts)
    def hull(pts):
        pts = sorted(set(pts))
        if len(pts) < 3: return pts
        def half(seq):
            o = []
            for p in seq:
                while len(o) >= 2 and (o[-1][0] - o[-2][0]) * (p[1] - o[-2][1]) - (o[-1][1] - o[-2][1]) * (p[0] - o[-2][0]) <= 0: o.pop()
                o.append(p)
            return o
        lo, up = half(pts), half(reversed(pts))
        return lo[:-1] + up[:-1]
    zone = Image.new("L", (W, H), 0); zd = ImageDraw.Draw(zone); boxes2 = []
    for pts in patches:
        if len(pts) < 40 * u * u: continue
        hp = hull(pts)
        if len(hp) >= 3: zd.polygon(hp, fill=255)
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; boxes2.append((min(xs), min(ys), max(xs), max(ys), len(pts)))
    heads = [bx for bx in boxes2 if (bx[1] + bx[3]) / 2 < H * 0.55]
    if heads:
        f = max(heads, key=lambda bx: bx[4]); fh = f[3] - f[1]
        for bx in boxes2:                                         # the neck: the patch just under the face
            if bx is f or bx[1] < f[1] + fh * 0.5 or bx[1] > f[3] + fh * 0.45 or bx[2] < f[0] or bx[0] > f[2]: continue
            zd.rectangle((max(bx[0], f[0]), f[3] - int(fh * 0.25), min(bx[2], f[2]), bx[1] + 2), fill=255)
    skin = grow(np.asarray(zone) > 0, 2 * u)
    # the side of the face that is in shadow: skin colours right next to the lit skin
    shade = (al > 0.5) & (mx > 0.56) & (sat < 0.78) & (hue > 6) & (hue < 36)
    for _ in range(int(round(14 * u))): skin = skin | (grow(skin, 1) & shade)
    if heads:                                                     # the neck under the chin is all in shadow
        nk = np.zeros((H, W), bool); fw = f[2] - f[0]
        nk[int(f[3] - fh * 0.2):int(f[3] + fh * 0.6), int(f[0]):int(f[2] - fw * 0.05)] = True
        skin = skin | (nk & (mx > 0.45) & (sat < 0.85))
    skin = grow(skin, 1)
    m = (al > 0.5) & (hue > 12) & (hue < 40) & (sat > 0.5) & (mx > 0.12) & (mx < 0.9) & ~((sat < 0.6) & (mx > 0.74))
    mk = img(m).filter(ImageFilter.MedianFilter(5))
    m = np.asarray(mk) > 127
    # keep the big lump of hair (and big lumps beside it), drop gold buttons, belts, fretboards
    lab = np.zeros((H, W), np.int32); sizes = [0]; boxes = [None]
    for y0, x0 in zip(*np.nonzero(m)):
        if lab[y0, x0]: continue
        k = len(sizes); st = [(y0, x0)]; lab[y0, x0] = k; n = 0; bx = [x0, y0, x0, y0]
        while st:
            y, x = st.pop(); n += 1
            if x < bx[0]: bx[0] = x
            if x > bx[2]: bx[2] = x
            if y < bx[1]: bx[1] = y
            if y > bx[3]: bx[3] = y
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not lab[yy, xx]: lab[yy, xx] = k; st.append((yy, xx))
        sizes.append(n); boxes.append(bx)
    if len(sizes) < 2: return None
    big = max(range(1, len(sizes)), key=lambda k: sizes[k]); bb = boxes[big]
    keep = np.zeros(len(sizes), bool)
    for k in range(1, len(sizes)):
        bx = boxes[k]
        near = bx[0] <= bb[2] + 8 * u and bx[2] >= bb[0] - 8 * u and bx[1] <= bb[3] + 4 * u and bx[3] >= bb[1] - 8 * u
        # a lump that hangs lower than the big one is hair too when it is dark brown (a gold suit or a belt is bright)
        keep[k] = k == big or (sizes[k] > 60 * u * u and near and bx[3] <= bb[3] + 4 * u)
    m = keep[lab] & ~skin                                       # the lumps are chosen first, then the skin is taken out of them
    lum = (0.3 * r + 0.59 * g + 0.11 * b)
    mean = float(lum[m].mean()) if m.any() else 0.4
    grey = np.clip(lum / max(mean, 0.05) * 0.6, 0, 1)
    alpha = img(m).point(lambda v: v * 235 // 255).filter(ImageFilter.GaussianBlur(0.8 * u))
    alpha = ImageChops.multiply(alpha, img(~grow(skin, 1) | ~skin))       # the soft edge never runs onto the skin
    gi = Image.fromarray((grey * 255).astype("uint8"))
    return Image.merge("RGBA", (gi, gi, gi, alpha))


# ---- drawn poses (second round of art): whole pictures of a musician playing, cheering, and so on. The sheets come
# with a white or a clear background and uneven cells, so the figures are found as blobs, not on a grid.
# name of the sheet -> for each row of figures, (who, state) left to right
DRAWN = {
    "family-playing-a.png": [[("felix", "play"), ("oliver", "play"), ("eli", "play"), ("laurel", "play")],
                             [("felix", "cheer"), ("oliver", "cheer"), ("eli", "cheer"), ("laurel", "cheer")]],
    "family-playing-b.png": [[("rick", "play"), ("rick", "cheer"), ("courtnee", "play"), ("courtnee", "cheer")],
                             [("rick", "oops"), ("courtnee", "oops"), ("rick", "power"), ("courtnee", "power")]],
    "rivals-playing.png":   [[("gremlin", "play"), ("yeti", "play"), ("alien", "play"), ("feedback", "play")],
                             [("gremlin", "oops"), ("yeti", "oops"), ("alien", "oops"), ("feedback", "oops")]],
    "karah-outfit-poses.png": [[("o%d" % i, "cheer") for i in range(8)], [("o%d" % i, "oops") for i in range(8)]],
    # the four kids wincing with their guitars. The fifth figure is Gus wincing behind a toy kit: it is not used (the kit
    # is not the one of drummer.png, so as a fourth drummer picture the kit would change shape on every miss)
    "family-oops.png":      [[("felix", "oops"), ("oliver", "oops"), ("eli", "oops"), ("laurel", "oops"), None]],
}
# how much of the standing height is between the top of the head and the floor in each kind of pose
STAND = {"play": 0.97, "cheer": 1.0, "oops": 0.99, "power": 0.86}
STAND_WHO = {("gremlin", "play"): 1.0, ("yeti", "play"): 1.0, ("alien", "play"): 1.0, ("feedback", "play"): 1.0,
             # the kids' "oops" drawings (family-oops.png) are slimmer, with smaller heads, than their playing ones: shown
             # a little taller, so the head does not shrink when a note is missed
             ("felix", "oops"): 1.07, ("oliver", "oops"): 1.07, ("eli", "oops"): 1.07, ("laurel", "oops"): 1.07}


def cutout(im, pocket=140, grow=5, white=252):
    """A sheet without its background. A white background is flooded away from the edges, the white pockets between
    arms, legs and guitars go too (lumps at least as white as `white`), and the pale rim that is left is made see-through."""
    import numpy as np
    a = np.asarray(im.convert("RGBA")).astype(np.float32)
    if (a[..., 3] < 10).mean() > 0.15:                       # already cut out
        al = np.where(a[..., 3] < 40, 0, a[..., 3]); a[..., 3] = al
        return Image.fromarray(a.astype("uint8"), "RGBA")
    H, W = a.shape[:2]; mn = a[..., :3].min(-1)
    near = Image.fromarray(((mn >= 244) * 255).astype("uint8"))
    big = Image.new("L", (W + 2, H + 2), 255); big.paste(near, (1, 1))
    ImageDraw.floodfill(big, (0, 0), 128)
    bg = np.asarray(big)[1:-1, 1:-1] == 128
    # pockets: lumps of the very same white that the flood could not reach
    pk = (mn >= white) & ~bg
    core = np.asarray(Image.fromarray((pk * 255).astype("uint8")).filter(ImageFilter.MinFilter(grow))) > 0
    lab = np.zeros((H, W), bool)
    seen = np.zeros((H, W), bool)
    for y0, x0 in zip(*np.nonzero(core)):
        if seen[y0, x0]: continue
        st = [(y0, x0)]; seen[y0, x0] = True; pts = []
        while st:
            y, x = st.pop(); pts.append((y, x))
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < H and 0 <= xx < W and pk[yy, xx] and not seen[yy, xx]: seen[yy, xx] = True; st.append((yy, xx))
        if len(pts) >= pocket:
            ys, xs = zip(*pts); lab[list(ys), list(xs)] = True
    bg |= lab
    bgi = Image.fromarray((bg * 255).astype("uint8"))
    rim = (np.asarray(bgi.filter(ImageFilter.MaxFilter(5))) > 0) & ~bg
    alpha = np.where(bg, 0.0, 1.0)
    ra = np.clip((255 - mn) / 110.0, 0, 1)
    alpha = np.where(rim, ra, alpha)
    aa = np.maximum(alpha, 0.02)[..., None]
    rgb = np.where(rim[..., None], np.clip((a[..., :3] - 255 * (1 - aa)) / aa, 0, 255), a[..., :3])
    out = np.dstack([rgb, alpha * 255])
    out[alpha < 0.16] = 0
    return Image.fromarray(out.astype("uint8"), "RGBA")


def blobs(im, rows):
    """The figures on a cut-out sheet: a list of rows, each a list of boxes left to right."""
    import numpy as np
    S = 4
    m = np.asarray(im.getchannel("A").point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.MaxFilter(7)).resize((im.width // S, im.height // S), Image.BOX)) > 20
    H, W = m.shape; seen = np.zeros((H, W), bool); found = []
    for y0, x0 in zip(*np.nonzero(m)):
        if seen[y0, x0]: continue
        st = [(y0, x0)]; seen[y0, x0] = True; n = 0; b = [x0, y0, x0, y0]
        while st:
            y, x = st.pop(); n += 1
            b[0] = min(b[0], x); b[1] = min(b[1], y); b[2] = max(b[2], x); b[3] = max(b[3], y)
            for yy in (y - 1, y, y + 1):
                for xx in (x - 1, x, x + 1):
                    if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not seen[yy, xx]: seen[yy, xx] = True; st.append((yy, xx))
        found.append([n, [b[0] * S, b[1] * S, (b[2] + 1) * S, (b[3] + 1) * S]])
    if not found: return []
    top = max(f[0] for f in found)
    bigs = [f[1] for f in found if f[0] > top * 0.25]; small = [f[1] for f in found if f[0] <= top * 0.25 and f[0] > 6]
    for s in small:                                           # a loose bit (a spark, a drum stick) joins the nearest figure
        cx, cy = (s[0] + s[2]) / 2, (s[1] + s[3]) / 2
        b = min(bigs, key=lambda b: max(b[0] - cx, cx - b[2], 0) + max(b[1] - cy, cy - b[3], 0))
        if max(b[0] - cx, cx - b[2], 0) + max(b[1] - cy, cy - b[3], 0) < 60:
            b[0] = min(b[0], s[0]); b[1] = min(b[1], s[1]); b[2] = max(b[2], s[2]); b[3] = max(b[3], s[3])
    bigs.sort(key=lambda b: (b[1] + b[3]) / 2)
    res = [[bigs[0]]]
    for b in bigs[1:]:
        last = res[-1]; lo = max(q[3] for q in last); mid = (b[1] + b[3]) / 2
        if mid > lo - (lo - min(q[1] for q in last)) * 0.25 and len(res) < rows: res.append([b])
        else: last.append(b)
    for r in res: r.sort(key=lambda b: b[0])
    return res


def figure(im, box):
    c = im.crop(tuple(max(0, v) for v in box))
    b = c.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
    return c.crop(b)


def feet_x(im, part=0.07):
    low = im.crop((0, int(im.height * (1 - part)), im.width, im.height)).getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
    return (low[0] + low[2]) / 2 if low else im.width / 2


def head_top(im, fx):
    """How far down the picture the top of the head is: the highest thing straight above the feet (raised fists and
    guitars are off to the sides)."""
    r = im.height * 0.07
    col = im.crop((int(max(0, fx - r)), 0, int(min(im.width, fx + r)), im.height)).getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
    return col[1] if col else 0


def drawn_sheet(sheet, load, put, meta, only=None):
    """Cut one sheet of DRAWN into tex/p-<who>-<state> (or tex/k-o<n>-<state>) and note the sizes in meta. False: not there.
    only: the names of the figures to take from the sheet (the others on it are left as they are in the game)."""
    rows = DRAWN[sheet]; im = load(sheet)
    if not im: return False
    im = cutout(im); found = blobs(im, len(rows))
    if len(found) != len(rows) or any(len(a) != len(b) for a, b in zip(found, rows)):
        print("LAYOUT?", sheet, [len(r) for r in found], "figures found, wanted", [len(r) for r in rows]); return False
    for names, boxes in zip(rows, found):
        for who_state, box in zip(names, boxes):
            if not who_state: continue
            who, state = who_state
            if only and who not in only: continue
            c = figure(im, box); fx = feet_x(c)
            top = head_top(c, fx) if state == "cheer" else 0
            body = (c.height - top) / STAND_WHO.get((who, state), STAND.get(state, 1.0))    # the standing height, in pixels of this drawing
            rec = {"w": round(c.width / c.height, 4), "fx": round(fx / c.height, 4), "h": round(c.height / body, 4)}
            px = round(440 * c.height / body)
            if who[0] == "o" and who[1:].isdigit():
                i = int(who[1:]); meta["opose"][i] = meta["opose"][i] or {}; meta["opose"][i][state] = rec
                put(c, "k-o%d-%s" % (i, state), px)
                hl = hair_layer(c, px)
                if hl: put(hl, "k-o%d-%s-hair" % (i, state), px, q=70)
            else:
                meta["poses"].setdefault(who, {})[state] = rec
                put(c, "p-%s-%s" % (who, state), px)
    return True


def drawn(load, put, meta):
    meta["poses"] = {}; meta["opose"] = [None] * 8
    for sheet in DRAWN: drawn_sheet(sheet, load, put, meta)
    # the drummer behind the kit: three pictures (sticks up, right stick down, left stick down), lined up on the kit
    im = load("drummer.png")
    if im:
        fr = drummer_sheet(im, put, "drummer", "drummer.png")
        if fr: meta["drummer"] = {"frames": fr}
    rick_drummer(load, put, meta)


def bass_drum(c):
    """The skin of the bass drum in a drummer picture (the biggest cream lump in its lower half): (middle x, middle y, width), or None."""
    import numpy as np
    a = np.asarray(c).astype(int); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    m = (al > 200) & (r > 236) & (g > 210) & (g < 248) & (b > 165) & (b < 228) & (r - b > 22)
    m[:c.height // 2] = False
    m = np.asarray(Image.fromarray((m * 255).astype("uint8")).filter(ImageFilter.MinFilter(9))) > 0    # thin cream things (laces, soles, drum rims) let go of it
    H, W = m.shape; seen = np.zeros((H, W), bool); best = None
    for y0, x0 in zip(*np.nonzero(m)):
        if seen[y0, x0]: continue
        st = [(y0, x0)]; seen[y0, x0] = True; n = 0; bx = [x0, y0, x0, y0]
        while st:
            y, x = st.pop(); n += 1
            bx[0] = min(bx[0], x); bx[1] = min(bx[1], y); bx[2] = max(bx[2], x); bx[3] = max(bx[3], y)
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not seen[yy, xx]: seen[yy, xx] = True; st.append((yy, xx))
        if best is None or n > best[0]: best = (n, bx)
    if not best or best[0] < 400: return None
    bx = best[1]
    return ((bx[0] + bx[2]) / 2.0, (bx[1] + bx[3]) / 2.0, bx[2] - bx[0] + 1)


def drummer_sheet(im, put, name, label, register=False):
    """A sheet of three drummer pictures in a row on white (both sticks up, right stick down, left stick down):
    cut out and saved as <name>-0..2. Returns what the game needs to line them up on the kit, or None.
    register: the three are laid on one canvas with their bass drums on the same spot (and made the same size if the
    kits were drawn at different sizes), so the kit does not move when the picture changes."""
    # small white gaps between the stands and the drums. Rick's sheet has a faint shadow in those gaps, so there the
    # gaps count from a duller white on (his teeth and the shine on the chrome are too small to be taken for gaps)
    im = cutout(im, 24, 3, 246 if register else 252); found = blobs(im, 1)
    if len(found) != 1 or len(found[0]) != 3:
        print("LAYOUT?", label, [len(r) for r in found]); return None
    figs = [figure(im, box) for box in found[0]]
    opaque = lambda c: c.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
    if register:
        bd = [bass_drum(c) for c in figs]
        if any(d is None for d in bd): print("NO BASS DRUM?", label, "- the pictures are lined up on their own edges"); register = False
    if register:
        for i in (1, 2):                                      # the same kit, the same size
            k = bd[0][2] / float(bd[i][2])
            if abs(k - 1) > 0.012:
                figs[i] = figs[i].resize((round(figs[i].width * k), round(figs[i].height * k)), Image.LANCZOS); bd[i] = bass_drum(figs[i])
        left = max(round(d[0]) for d in bd); up = max(round(d[1]) for d in bd)
        W = left + max(c.width - round(d[0]) for c, d in zip(figs, bd)); H = up + max(c.height - round(d[1]) for c, d in zip(figs, bd))
        lay = []
        for c, d in zip(figs, bd):
            o = Image.new("RGBA", (W, H), (0, 0, 0, 0)); o.paste(c, (left - round(d[0]), up - round(d[1]))); lay.append(o)
        print(label, "bass drums at", [(round(d[0]), round(d[1]), d[2]) for d in bd], "->", (left, up), "on", (W, H))
        # the kit: what the picture with both sticks up has in its lower part (an arm reaching out does not count)
        low = opaque(lay[0].crop((0, int(H * 0.72), W, H))); kw = low[2] - low[0]
        rec = {"w": round(W / H, 4), "fx": round((low[0] + low[2]) / 2 / H, 4), "h": round(H / kw, 4)}
        for i, o in enumerate(lay): put(o, "%s-%d" % (name, i), min(H, 440))
        return [dict(rec) for _ in lay]
    fr = []
    for i, c in enumerate(figs):
        low = opaque(c.crop((0, int(c.height * 0.72), c.width, c.height)))
        kw = low[2] - low[0]
        fr.append({"w": round(c.width / c.height, 4), "fx": round((low[0] + low[2]) / 2 / c.height, 4), "h": round(c.height / kw, 4)})   # h: height in kit widths
        put(c, "%s-%d" % (name, i), min(c.height, 420))
    return fr


# ---- Rick on the drums (he drums for the band until he is unlocked as a player; see KG.rickDrums in js/data.js)
# The real drawing is "rick-drummer.png": three pictures in a row on white, laid out like drummer.png. When it is in
# the art folder it is cut like drummer.png, with the three pictures lined up on the bass drum (the arm that comes
# down widens one of them, so their own edges do not line up). Without it a stand-in is put together from the art there is:
# the gremlin's kit with the gremlin taken out, and Rick's cheering picture (fists up) behind it holding two sticks;
# for the two hits one of his arms is turned down at the shoulder.
#   python3 tools/cut_band.py rick-drummer <folder with rick-drummer.png> [game folder]
# cuts only these three pictures (tex/drummer-rick-0..2.webp) and puts them into tex/band.js, tex/pack.js and
# sprites/have.js. (A full run of cut_art.py does the same thing as part of everything else.)
#   python3 tools/cut_band.py sheets family-playing-a.png,family-oops.png <folder>[,<another>...] [game folder]
# does the same for sheets of drawn poses (the names in DRAWN): only those pictures are cut again.
# A sheet can be followed by ":" and the figures to take from it, when a redrawn sheet is better for some of the family only:
#   python3 tools/cut_band.py sheets family-playing-a.png:eli+laurel <folder>
# cuts Eli's and Laurel's playing and cheering pictures from it and leaves Felix's and Oliver's alone.
def rick_drummer(load, put, meta):
    im = load("rick-drummer.png")
    if im:
        fr = drummer_sheet(im, put, "drummer-rick", "rick-drummer.png", register=True)
        if fr: meta["drummerRick"] = {"frames": fr}; return True
    kit, sheet = load("drummer.png"), load("family-playing-b.png")
    if not kit or not sheet: return False
    kit = cutout(kit, 24, 3); kf = blobs(kit, 1); sheet = cutout(sheet); sf = blobs(sheet, 2)
    if len(kf) != 1 or len(kf[0]) != 3 or len(sf) != 2 or len(sf[0]) != 4:
        print("LAYOUT?", "the stand-in for Rick on the drums"); return False
    frames, kw, cx = rick_standin(figure(kit, kf[0][0]), figure(sheet, sf[0][1]))
    fr = []
    for i, c in enumerate(frames):
        fr.append({"w": round(c.width / c.height, 4), "fx": round(cx / c.height, 4), "h": round(c.height / kw, 4)})
        put(c, "drummer-rick-%d" % i, min(c.height, 440))
    meta["drummerRick"] = {"frames": fr, "standin": 1}
    return True


def _poly(size, pts, blur=0.0):
    m = Image.new("L", size, 0); ImageDraw.Draw(m).polygon(pts, fill=255)
    return m.filter(ImageFilter.GaussianBlur(blur)) if blur else m


def kit_alone(g):
    """The gremlin's drum kit (his picture with both sticks up, 498 x 513) without the gremlin: everything above the
    toms is taken away, and what shows of him between the drums is painted as jeans and brown boots."""
    import numpy as np
    W, H = g.size; sx, sy = W / 498.0, H / 513.0
    P = lambda pts: [(x * sx, y * sy) for x, y in pts]
    up = P([(88, 0), (412, 0), (412, 183), (368, 187), (351, 204), (347, 226), (334, 252), (330, 263), (322, 257), (305, 251), (283, 249), (260, 251), (246, 257),
            (241, 268), (236, 268), (232, 257), (215, 250), (188, 247), (160, 250), (143, 257), (138, 265), (150, 240), (156, 228), (155, 214), (140, 201), (118, 191), (88, 183)])
    a = np.asarray(g).astype(np.float32).copy()
    a[..., 3] *= 1 - np.asarray(_poly(g.size, up, 0.7)).astype(np.float32) / 255
    r, gg, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    mx = a[..., :3].max(-1); mn = a[..., :3].min(-1); v = mx / 255; sat = (mx - mn) / np.maximum(mx, 1)
    low = np.asarray(_poly(g.size, P([(136, 333), (400, 333), (400, 475), (96, 475), (96, 436), (128, 420), (128, 398), (136, 395)]))) > 0
    yy, xx = np.mgrid[0:H, 0:W]; yy = yy / sy; xx = xx / sx
    drum = (xx - 238) ** 2 + (yy - 415) ** 2 < 94 ** 2      # the bass drum stays as it is
    green = low & (gg > r * 1.02) & (gg > b * 1.15)
    purple = low & (b > gg * 1.25) & (r > gg * 1.05) & (b < 175) & (sat > 0.3)
    pale = low & ~drum & (yy > 392) & (v > 0.72) & (sat < 0.22) & (r >= gg) & (gg >= b) & (r - b > 10)
    white = (mn >= 238) & ~drum & (al > 0)                  # white paper left between the stands
    wm = np.asarray(Image.fromarray((white * 255).astype("uint8")).filter(ImageFilter.MaxFilter(3))) > 0
    a[..., 3] = np.where(wm & (mn >= 205) & ~drum, 0, a[..., 3])
    lum = (0.3 * r + 0.59 * gg + 0.11 * b) / 255
    def paint(mask, col, gain):
        for i in range(3): a[..., i] = np.where(mask, np.clip(col[i] * (0.35 + lum * gain), 0, 255), a[..., i])
    paint(green, (70, 96, 150), 1.1)                        # his knees: jeans
    paint(purple & (yy <= 396), (58, 80, 128), 2.2)         # the shorts: jeans in the shade
    paint(purple & (yy > 396), (150, 88, 52), 2.4)          # the purple of the sneakers: brown leather
    paint(pale, (214, 180, 132), 0.78)                      # their white: tan soles and toe caps
    return Image.fromarray(a.astype("uint8"), "RGBA")


def drum_stick(size, hand, ang, length=64, back=10, wd=5.2):
    """A drum stick through the fist at `hand`, pointing `ang` degrees (0 = to the right, 90 = down)."""
    S = 4; im = Image.new("RGBA", (size[0] * S, size[1] * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    p0 = ((hand[0] - c * back) * S, (hand[1] - s * back) * S); p1 = ((hand[0] + c * length) * S, (hand[1] + s * length) * S)
    def seg(w, col):
        d.line([p0, p1], fill=col, width=int(w * S))
        for q in (p0, p1): d.ellipse([q[0] - w * S / 2, q[1] - w * S / 2, q[0] + w * S / 2, q[1] + w * S / 2], fill=col)
    seg(wd + 2.6, (48, 26, 14, 255)); seg(wd, (226, 172, 96, 255))
    n = (-s, c); o = wd * 0.22 * S
    d.line([(p0[0] - n[0] * o, p0[1] - n[1] * o), (p1[0] - n[0] * o, p1[1] - n[1] * o)], fill=(250, 216, 150, 255), width=int(wd * 0.3 * S))
    t = wd * 0.95 * S
    d.ellipse([p1[0] - t - 1.3 * S, p1[1] - t - 1.3 * S, p1[0] + t + 1.3 * S, p1[1] + t + 1.3 * S], fill=(48, 26, 14, 255)); d.ellipse([p1[0] - t, p1[1] - t, p1[0] + t, p1[1] + t], fill=(240, 196, 120, 255))
    return im.resize(size, Image.LANCZOS)


# Rick's cheering picture (241 x 470 on the sheet): each arm (poly: the piece that turns, cut: what leaves the body),
# where it hinges at the shoulder, and the middle of the fist
RICK_ARM = {"L": dict(poly=[(0, 0), (46, 0), (50, 55), (66, 63), (73, 80), (75, 98), (80, 108), (82, 128), (73, 160), (48, 142), (18, 108), (-6, 55), (-6, 0)],
                      cut=[(0, 0), (46, 0), (50, 55), (66, 63), (73, 80), (75, 98), (75, 106), (71, 128), (68, 160), (48, 142), (18, 108), (-6, 55), (-6, 0)], piv=(72, 122), fist=(22, 26)),
            "R": dict(poly=[(241, 0), (195, 0), (190, 50), (174, 62), (163, 82), (157, 100), (160, 108), (160, 128), (171, 160), (195, 140), (219, 108), (248, 60), (248, 0)],
                      cut=[(241, 0), (195, 0), (190, 50), (174, 62), (163, 82), (158, 100), (165, 106), (170, 128), (174, 160), (195, 140), (219, 108), (248, 60), (248, 0)], piv=(167, 122), fist=(217, 24))}
# the three pictures: how far each arm is turned (degrees, clockwise), where its stick points, which arm is in front of the kit
RICK_HITS = [dict(L=(0, -108), R=(0, -72), front=""), dict(L=(0, -108), R=(122, 52), front="R"), dict(L=(-72, 150), R=(0, -72), front="L")]


def rick_standin(kit_src, rick, S=1.12, seat=(238, 318), top=60):
    """Rick behind the gremlin's kit, three pictures. Returns (pictures, width of the kit, middle of the kit) in pixels."""
    kit = kit_alone(kit_src); kw, kh = kit.size; size = (kw, kh + top)
    fx, fy = rick.width / 241.0, rick.height / 470.0
    S = S * kw / 498.0; seat = (seat[0] * kw / 498.0, seat[1] * kh / 513.0)
    ox, oy = seat[0] - 120 * S, seat[1] + top - 245 * S      # where the corner of his picture goes
    def R(pts): return [(x * fx, y * fy) for x, y in pts]
    arms = {}
    for k, A in RICK_ARM.items():
        arm = rick.copy(); arm.putalpha(ImageChops.multiply(arm.getchannel("A"), _poly(rick.size, R(A["poly"]), 0.6))); arms[k] = arm
    def torso(without):
        b = rick.copy()
        for k in without:
            A = RICK_ARM[k]; c = R(A["cut"])
            b.putalpha(ImageChops.multiply(b.getchannel("A"), _poly(rick.size, c, 0.6).point(lambda v: 255 - v)))
        return b.crop((0, 0, b.width, int(262 * fy)))         # nothing of him below the belt: the drums stand there
    def place(im, ang=0, piv=None):
        lay = Image.new("RGBA", size, (0, 0, 0, 0))
        sc = im.resize((round(im.width * S / fx), round(im.height * S / fy)), Image.LANCZOS)
        lay.paste(sc, (round(ox), round(oy)))
        if ang: lay = lay.rotate(-ang, resample=Image.BICUBIC, center=(ox + piv[0] * S, oy + piv[1] * S))
        return lay
    def at(p, ang=0, piv=None):
        x, y = ox + p[0] * S, oy + p[1] * S
        if ang:
            cx, cy = ox + piv[0] * S, oy + piv[1] * S; a = math.radians(ang); dx, dy = x - cx, y - cy
            x, y = cx + dx * math.cos(a) - dy * math.sin(a), cy + dx * math.sin(a) + dy * math.cos(a)
        return (x, y)
    kitL = Image.new("RGBA", size, (0, 0, 0, 0)); kitL.alpha_composite(kit, (0, top))
    out = []
    for hit in RICK_HITS:
        res = Image.new("RGBA", size, (0, 0, 0, 0)); moved = [k for k in "LR" if hit[k][0]]
        def arm(k):
            A = RICK_ARM[k]; a, sa = hit[k]
            res.alpha_composite(drum_stick(size, at(A["fist"], a, A["piv"]), sa, 64 * S / 1.12))
            if a: res.alpha_composite(place(arms[k], a, A["piv"]))
        # back to front: the sticks of the raised arms, Rick, an arm that is down behind the kit, the kit, an arm in front of it
        for k in "LR":
            if not hit[k][0]: arm(k)
        res.alpha_composite(place(torso(moved)))
        for k in moved:
            if k not in hit["front"]: arm(k)
        res.alpha_composite(kitL)
        for k in moved:
            if k in hit["front"]: arm(k)
        out.append(res)
    # all three cut to the same box, so they stay lined up
    box = None
    for o in out:
        b = o.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
        box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
    kb = kit.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
    return [o.crop(box) for o in out], kb[2] - kb[0], (kb[0] + kb[2]) / 2 - box[0]


def band(load, save, cells, out):
    TX = os.path.join(out, "tex")
    meta = {"fam": {}, "outfit": [], "pose": {}, "inst": {}, "rival": {}}

    def put(im, name, height=None, q=86):
        save(im, os.path.join(TX, name + ".webp"), height, q=q)

    # ---- Karah's six poses
    cs = cells("karah-poses.png", 3, 2)
    for n, c in zip(POSES, cs):
        if not c: continue
        im = c[0]
        # where her feet are: the middle of the lowest tenth of the picture
        low = im.crop((0, int(im.height * 0.93), im.width, im.height)).getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
        fx = ((low[0] + low[2]) / 2 if low else im.width / 2) / im.height
        meta["pose"][n] = {"w": round(im.width / im.height, 4), "fx": round(fx, 4)}
        put(im, "k-" + n, 460)
        hl = hair_layer(im, 460)
        if hl: put(hl, "k-" + n + "-hair", 460, q=70)
    # how tall she is drawn in each pose compared with standing (the jump is cropped shorter, the victory pose taller)
    rel = {"play": 1.0, "groove": 1.0, "jump": 0.86, "victory": 1.06, "power": 1.04, "oops": 1.0}
    for n in meta["pose"]: meta["pose"][n]["h"] = rel[n]

    # ---- Karah's outfits and the forearm of each
    cs = cells("outfits.png", 4, 2)
    for i, c in enumerate(cs):
        if not c: meta["outfit"].append(None); continue
        im = c[0]; H = im.height
        low = im.crop((0, int(H * 0.93), im.width, H)).getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
        fx = (low[0] + low[2]) / 2 if low else im.width / 2
        m = {"w": round(im.width / H, 4), "fx": round(fx / H, 4)}
        arm = OUTFIT_ARM[i] if i < len(OUTFIT_ARM) else None
        if arm:
            (ex, ey), (hx, hy) = arm
            d = math.hypot(hx - ex, hy - ey); ux, uy = (hx - ex) / d, (hy - ey) / d
            mask = Image.new("L", im.size, 0); dr = ImageDraw.Draw(mask)
            dr.line([(ex + ux * 6, ey + uy * 6), (hx, hy)], fill=255, width=34)
            dr.ellipse([hx - 19 + ux * 5, hy - 21 + uy * 5, hx + 19 + ux * 5, hy + 17 + uy * 5], fill=255)
            mask = mask.filter(ImageFilter.GaussianBlur(1.2))
            piece = im.copy(); piece.putalpha(ImageChops.multiply(im.getchannel("A"), mask))
            b = piece.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
            piece = piece.crop(b)
            m["arm"] = {"w": round(piece.width / H, 4), "h": round(piece.height / H, 4), "px": round((ex - b[0]) / piece.width, 4), "py": round((ey - b[1]) / piece.height, 4),
                        "at": [round((ex - fx) / H, 4), round((H - ey) / H, 4)]}
            m["hand"] = [round((hx - fx) / H, 4), round((H - hy) / H, 4)]
            put(piece, "k-arm-%d" % i, round(piece.height * 440 / H))
        else:
            m["hand"] = [round((70 - fx) / H, 4), round((H - 205) / H, 4)]
        meta["outfit"].append(m)
        put(im, "k-outfit-%d" % i, 440)
        hl = hair_layer(im, 440)
        if hl: put(hl, "k-outfit-%d-hair" % i, 440, q=70)

    # ---- instruments, again as 3D pictures
    for sheet, names in (("basses-a.png", ["bass-%d" % i for i in range(6)]), ("basses-b.png", ["bass-%d" % i for i in range(6, 12)]),
                         ("guitars-family.png", ["inst-" + n for n in ["felix", "oliver", "eli", "laurel", "rick", "courtnee"]])):
        cs = cells(sheet, 3, 2); 
        for n, c in zip(names, cs):
            if not c: continue
            meta["inst"][n] = {"w": round(c[0].width / c[0].height, 4)}
            put(c[0], n, 300)
    cs = cells("guitars-rivals.png", 4, 1)
    for n, c in zip(["gremlin", "yeti", "alien", "feedback"], cs):
        if c: meta["inst"]["inst-" + n] = {"w": round(c[0].width / c[0].height, 4)}
    cs = cells("rivals-turnaround.png", 4, 2)
    for n, c in zip(["gremlin", None, "yeti", None, "alien", None, "feedback", None], cs):
        if n and c: meta["rival"][n] = {"w": round(c[0].width / c[0].height, 4)}
    cs = cells("gear.png", 4, 2)
    if cs[2]: meta["drums"] = {"w": round(cs[2][0].width / cs[2][0].height, 4)}; put(cs[2][0], "drums", 300)

    # ---- the family: body without forearms, and the two forearms
    sheets = {}
    for who, F in FAMILY.items():
        if F["sheet"] not in sheets: sheets[F["sheet"]] = cells(F["sheet"], 4, 2)
        c = sheets[F["sheet"]][F["cell"]]
        if not c: continue
        im, (ox, oy) = c; W, H = im.size
        loc = lambda p: (p[0] - ox, p[1] - oy)
        cx = W / 2
        px = im.load()
        alpha = im.getchannel("A")
        m = {"w": round(W / H, 4), "arms": {}}
        body = im.copy(); bp = body.load()
        pieces = {}
        for side in ("L", "R"):
            e, h = loc(F["e" + side]), loc(F["h" + side]); (c0, c1) = [loc(p) for p in F["cut" + side]]
            d = math.hypot(h[0] - e[0], h[1] - e[1]); ux, uy = (h[0] - e[0]) / d, (h[1] - e[1]) / d
            r = F["r"]; ymax = F["ymax"] - oy
            piece = Image.new("RGBA", im.size, (0, 0, 0, 0)); pp = piece.load()
            for y in range(max(0, int(e[1] - r - 2)), min(H, ymax)):
                t = (y - c0[1]) / (c1[1] - c0[1]); xc = c0[0] + (c1[0] - c0[0]) * t
                rng = range(0, int(xc)) if side == "L" else range(int(xc) + 1, W)
                for x in rng:
                    if px[x, y][3] == 0: continue
                    dot = (x - e[0]) * ux + (y - e[1]) * uy
                    if abs((x - e[0]) * -uy + (y - e[1]) * ux) > r * 1.3 + max(0, dot) * 0.12: continue     # not part of this arm
                    if dot > -2 or math.hypot(x - e[0], y - e[1]) < r:
                        if dot > -r: pp[x, y] = px[x, y]
                    if dot > 2: bp[x, y] = (0, 0, 0, 0)
            b = piece.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
            pc = piece.crop(b)
            pieces[side] = (pc, e, h, d, (ux, uy))
            m["arms"][side] = {"w": round(pc.width / H, 4), "h": round(pc.height / H, 4), "px": round((e[0] - b[0]) / pc.width, 4), "py": round((e[1] - b[1]) / pc.height, 4),
                               "at": [round((e[0] - cx) / H, 4), round((H - e[1]) / H, 4)], "rest": round(math.atan2(-uy, ux), 4), "len": round(d / H, 4)}
            put(pc, "band-%s-a%s" % (who, side.lower()), round(pc.height * 440 / H))
        put(body, "band-" + who, 440)
        # the instrument and where the hands go on it
        ih, (ix, iy), elev = F["inst"]; ic = loc((ix, iy))
        A = AXIS.get(who, AXIS["default"]); iw = meta["inst"]["inst-" + who]["w"] * ih
        ta = (A["tail"][0] * iw, A["tail"][1] * ih); he = (A["head"][0] * iw, A["head"][1] * ih)
        alpha0 = math.atan2(-(he[1] - ta[1]), he[0] - ta[0])            # y up
        rot = math.radians(elev) - alpha0 if not F.get("keys") else math.radians(elev)
        axl = math.hypot(he[0] - ta[0], he[1] - ta[1]); ang = alpha0 + rot
        ax = (math.cos(ang), -math.sin(ang))                             # picture coordinates (y down)
        tail = (ic[0] - ax[0] * axl * A["mid"], ic[1] - ax[1] * axl * A["mid"])
        def on_axis(f): return (tail[0] + ax[0] * axl * f, tail[1] + ax[1] * axl * f)
        def reach(e, L, lo, hi):
            best = None
            for k in range(0, 201):
                f = lo + (hi - lo) * k / 200; p = on_axis(f); dd = abs(math.hypot(p[0] - e[0], p[1] - e[1]) - L)
                if best is None or dd < best[0]: best = (dd, p)
            p = best[1]; dist = math.hypot(p[0] - e[0], p[1] - e[1])
            return math.atan2(-(p[1] - e[1]), p[0] - e[0]), max(0.6, min(1.2, dist / L))
        sa, ss = reach(pieces["L"][1], pieces["L"][3], *A["strum"])
        fa, fs = reach(pieces["R"][1], pieces["R"][3], *A["fret"])
        m["arms"]["L"].update({"play": round(sa, 4), "stretch": round(ss, 3)})
        m["arms"]["R"].update({"play": round(fa, 4), "stretch": round(fs, 3)})
        # middle of the picture, for the game (it turns the picture about its middle)
        mid_pic = (iw / 2, ih / 2); anchor = (ta[0] + (he[0] - ta[0]) * A["mid"], ta[1] + (he[1] - ta[1]) * A["mid"])
        vx, vy = mid_pic[0] - anchor[0], -(mid_pic[1] - anchor[1])       # y up
        mx = (ic[0] - cx) + vx * math.cos(rot) - vy * math.sin(rot); my = (H - ic[1]) + vx * math.sin(rot) + vy * math.cos(rot)
        m["inst"] = {"h": round(ih / H, 4), "at": [round(mx / H, 4), round(my / H, 4)], "rot": round(rot, 4)}
        meta["fam"][who] = m

    drawn(load, put, meta)

    with open(os.path.join(TX, "band.js"), "w") as f:
        f.write("// written by tools/cut_band.py: where the pieces of the 2D band go\n")
        f.write("window.KG = window.KG || {}; KG.BAND = " + json.dumps(meta, separators=(",", ":")) + ";\n")
    return meta


if __name__ == "__main__":
    # python3 tools/cut_band.py rick-drummer <art folder>[,<another>...] [game folder]
    #   Only Rick on the drums: cuts rick-drummer.png (or builds the stand-in when it is not there) into three pictures.
    # python3 tools/cut_band.py sheets <sheet.png>[,<sheet.png>...] <art folder>[,<another>...] [game folder]
    #   Only those sheets of drawn poses (names in DRAWN). "<sheet.png>:eli+laurel" takes only those figures from the sheet.
    # Either way the new pictures are put into tex/band.js, tex/pack.js and sprites/have.js; every other picture is left alone.
    import sys, base64, re
    a = sys.argv[1:]
    if len(a) >= 2 and a[0] == "rick-drummer": which = None; a = a[1:]
    elif len(a) >= 3 and a[0] == "sheets": which = a[1].split(","); a = a[2:]
    else: sys.exit("usage: python3 tools/cut_band.py rick-drummer <art folder>[,<another>...] [game folder]\n"
                   "       python3 tools/cut_band.py sheets <sheet.png>[,...] <art folder>[,<another>...] [game folder]")
    src = a[0]; out = a[1] if len(a) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
    TX = os.path.join(out, "tex"); made = []
    def load(name):
        for d in src.split(","):
            p = os.path.join(d, name)
            if os.path.exists(p): return Image.open(p).convert("RGBA")
        return None
    def put(im, name, height=None, q=86):
        if height and im.height > height: im = im.resize((max(1, round(im.width * height / im.height)), height), Image.LANCZOS)
        im.save(os.path.join(TX, name + ".webp"), "WEBP", quality=q, method=6); made.append("tex/" + name); print("tex/" + name, im.size)
    p = os.path.join(TX, "band.js"); lines = open(p).read().split("\n"); i = [n for n, l in enumerate(lines) if "KG.BAND = " in l][0]
    head, body = lines[i].split("KG.BAND = ", 1); all_ = json.loads(body.rstrip().rstrip(";"))
    if which is None:
        meta = {}
        if not rick_drummer(load, put, meta) or len(made) != 3: sys.exit("nothing cut: no rick-drummer.png (and no drummer.png + family-playing-b.png for the stand-in) in " + src)
        print("the real drawing" if not meta["drummerRick"].get("standin") else "the stand-in (no rick-drummer.png found)")
        all_["drummerRick"] = meta["drummerRick"]
    else:
        all_.setdefault("poses", {}); all_.setdefault("opose", [None] * 8)
        for sheet in which:
            sheet, _, only = sheet.partition(":"); only = set(only.split("+")) if only else None
            if sheet not in DRAWN: sys.exit("not a sheet of drawn poses: " + sheet + " (they are: " + ", ".join(DRAWN) + ")")
            if only and not only <= set(w[0] for r in DRAWN[sheet] for w in r if w): sys.exit("not on " + sheet + ": " + ", ".join(sorted(only)))
            if not drawn_sheet(sheet, load, put, all_, only): sys.exit("nothing cut from " + sheet + " in " + src)
    lines[i] = head + "KG.BAND = " + json.dumps(all_, separators=(",", ":")) + ";"; open(p, "w").write("\n".join(lines))
    p = os.path.join(out, "sprites", "have.js"); t = open(p).read(); m = re.search(r'"([^"]*)"\.split', t)
    names = sorted(set(m.group(1).split(" ")) | set(made)); open(p, "w").write(t[:m.start(1)] + " ".join(names) + t[m.end(1):])
    p = os.path.join(TX, "pack.js"); again = set('"%s.webp"' % n for n in made)
    lines = [l for l in open(p).read().split("\n") if l.split(":", 1)[0] not in again]
    end = [n for n, l in enumerate(lines) if l.startswith('"":""')][0]; rows = lines[2:end]
    for n in made:
        with open(os.path.join(out, n + ".webp"), "rb") as g: rows.append('"%s.webp":"data:image/webp;base64,%s",' % (n, base64.b64encode(g.read()).decode()))
    rows.sort(key=lambda l: l.split('"')[1][:-5])
    open(p, "w").write("\n".join(lines[:2] + rows + lines[end:]))
    print("tex/band.js, tex/pack.js and sprites/have.js updated")

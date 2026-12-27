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


def hair_layer(im):
    """Karah's hair alone, in greys, so the game can colour it (the hair colours on the merch table)."""
    import numpy as np
    a = np.asarray(im).astype(np.float32) / 255
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    mx = a[..., :3].max(-1); mn = a[..., :3].min(-1); d = np.maximum(mx - mn, 1e-6)
    sat = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0)
    hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    m = (al > 0.5) & (hue > 12) & (hue < 40) & (sat > 0.5) & (mx > 0.12) & (mx < 0.9) & ~((sat < 0.6) & (mx > 0.74))
    mk = Image.fromarray((m * 255).astype("uint8")).filter(ImageFilter.MedianFilter(5))
    m = np.asarray(mk) > 127
    # keep the big lump of hair (and big lumps beside it), drop gold buttons, belts, fretboards
    H, W = m.shape; lab = np.zeros((H, W), np.int32); sizes = [0]; boxes = [None]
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
        near = bx[0] <= bb[2] + 8 and bx[2] >= bb[0] - 8 and bx[1] <= bb[3] + 4 and bx[3] >= bb[1] - 8
        keep[k] = k == big or (sizes[k] > 60 and near and bx[3] <= bb[3] + 4)
    m = keep[lab]
    lum = (0.3 * r + 0.59 * g + 0.11 * b)
    mean = float(lum[m].mean()) if m.any() else 0.4
    grey = np.clip(lum / max(mean, 0.05) * 0.6, 0, 1)
    alpha = Image.fromarray((m * 235).astype("uint8")).filter(ImageFilter.GaussianBlur(0.8))
    gi = Image.fromarray((grey * 255).astype("uint8"))
    res = Image.merge("RGBA", (gi, gi, gi, alpha))
    return res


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
        hl = hair_layer(im)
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
        hl = hair_layer(im)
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

    with open(os.path.join(TX, "band.js"), "w") as f:
        f.write("// written by tools/cut_band.py: where the pieces of the 2D band go\n")
        f.write("window.KG = window.KG || {}; KG.BAND = " + json.dumps(meta, separators=(",", ":")) + ";\n")
    return meta

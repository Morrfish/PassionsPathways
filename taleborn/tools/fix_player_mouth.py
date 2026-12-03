"""Redraw the player's mouth on the body base layer (owner 2026-12-03: "the mouth needs adjust a bit on both images").

The first mouth from the cleanup pass sat off to one side, close under the nose, and read as a dark
smudge on the small walking sprite. This script finds the old mouth on PLY-BODY-01 (big pose, and
the facing-down and facing-left walk frames), paints it out with the skin around it, and draws a
clean friendly smile: centred under the nose, a little lower and wider, with soft rounded ends.

Run once; it writes a marker into the PNG so running it again does nothing:

    python3 tools/fix_player_mouth.py
"""
import os

import numpy as np
from PIL import Image, ImageDraw, PngImagePlugin
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
DIR = os.path.join(HERE, "..", "assets", "player")
SS = 8
MARK = "taleborn-mouth"


def eye_info(eyes, box):
    x0, y0, w, h = box
    e = eyes[y0:y0 + h, x0:x0 + w, 3] > 0
    lab, n = ndimage.label(e)
    if n == 0:
        return None
    sizes = ndimage.sum(e, lab, range(1, n + 1))
    top = np.argsort(sizes)[-2:] + 1
    boxes = [ndimage.find_objects((lab == t).astype(int))[0] for t in top]
    xs = sorted((b[1].start + b[1].stop) / 2 for b in boxes)
    bottom = max(b[0].stop for b in boxes)
    eh = np.mean([b[0].stop - b[0].start for b in boxes])
    return xs, bottom, eh, len(boxes)


def find_mouth(a, box, ei):
    """The mouth: a small dark blob under the eyes that is not part of the face outline."""
    x0, y0, w, h = box
    sub = a[y0:y0 + h, x0:x0 + w]
    lum = sub[..., :3].astype(float).mean(-1)
    solid = sub[..., 3] > 200
    dark = (sub[..., 3] > 60) & (lum < 120)
    lab, n = ndimage.label(dark, structure=np.ones((3, 3)))
    xs, bottom, eh, _ = ei
    best = None
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        ys_, xs_ = sl
        if ys_.start < bottom - 1 or ys_.start > bottom + eh * 2.2:
            continue
        hgt, wid = ys_.stop - ys_.start, xs_.stop - xs_.start
        if hgt > eh * 0.9 or wid > w * 0.5:
            continue  # outline / jaw
        # must be surrounded by skin: grow it and check it stays inside the opaque face
        m = lab == i
        ring = ndimage.binary_dilation(m, iterations=2) & ~m
        if not solid[ring].all():
            continue
        if best is None or m.sum() > best[1].sum():
            best = (sl, m)
    return best


def nose_x(a, box, ei, mouth_top):
    """Middle of the little nose (drawn by clean_player_art.py in grey 128,118,124) above the mouth."""
    x0, y0, w, h = box
    xs, bottom, eh, _ = ei
    r0, r1 = int(y0 + bottom - eh * 0.4), int(y0 + mouth_top)
    c0, c1 = int(x0 + xs[0]), int(x0 + xs[1])
    s = a[r0:r1, c0:c1].astype(int)
    m = (abs(s[..., 0] - 128) < 30) & (abs(s[..., 1] - 118) < 30) & (abs(s[..., 2] - 124) < 30) & (s[..., 3] > 150)
    ys, xs_ = np.nonzero(m)
    if len(xs_) < 2:
        return None
    return c0 + xs_.mean() + 0.5


def inpaint(rgb, mask, iters=400):
    """Fill the masked pixels from their neighbours (heat diffusion)."""
    out = rgb.copy()
    known = ~mask
    out[mask] = 0
    for _ in range(iters):
        blur = ndimage.uniform_filter(out, size=(3, 3, 1))
        wk = ndimage.uniform_filter(known.astype(float), size=3)
        upd = mask & (wk > 0)
        fill = blur / np.maximum(wk, 1e-6)[..., None]
        out[upd] = fill[upd]
        known = known | upd
        # keep refining already filled pixels a few rounds so the patch is smooth
    for _ in range(30):
        blur = ndimage.uniform_filter(out, size=(3, 3, 1))
        out[mask] = blur[mask]
    return out


def smile(size, cx, top, hw, depth, thick, profile=False):
    """Anti-aliased smile as an alpha mask (0..1) at source size."""
    W, H = size
    im = Image.new("L", (W * SS, H * SS), 0)
    d = ImageDraw.Draw(im)
    pts = []
    for t in np.linspace(-1, 1, 64):
        x = cx + t * hw
        # a soft U with the ends lifted a touch
        y = top + depth * (1 - t * t) - depth * 0.18 * max(0, abs(t) - 0.75) / 0.25
        if profile:
            y = top + depth * (1 - (t + 1) ** 2 / 4) if t > -1 else top
        pts.append((x * SS, y * SS))
    r = thick * SS / 2
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        d.line([(x1, y1), (x2, y2)], fill=255, width=int(round(thick * SS)))
    for (x, y) in (pts[0], pts[-1]):
        rr = r * 0.85
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=255)
    return np.array(im.resize((W, H), Image.LANCZOS)).astype(float) / 255


def fix(fn):
    path = os.path.join(DIR, fn)
    im = Image.open(path)
    if im.info.get(MARK):
        return False
    a = np.array(im.convert("RGBA"))
    eyes = np.array(Image.open(path.replace("BODY-01", "EYES-01")).convert("RGBA"))
    if fn.endswith("_pose.png"):
        boxes = [((0, 0, 512, 768), False)]
    else:
        boxes = [((c * 128, 0, 128, 192), False) for c in range(3)]
    rgb = a[..., :3].astype(float)
    alpha_new = np.zeros(a.shape[:2])
    color = None
    for box, profile in boxes:
        ei = eye_info(eyes, box)
        if not ei:
            continue
        found = find_mouth(a, box, ei)
        if not found:
            print("  no mouth found in", fn, box)
            continue
        (ys_, xs_), m = found
        x0, y0, w, h = box
        mask = np.zeros(a.shape[:2], bool)
        mask[y0:y0 + h, x0:x0 + w] = ndimage.binary_dilation(m, iterations=1)
        old = a[mask & (a[..., :3].mean(-1) < 120)][:, :3]
        c = old[np.argsort(old.mean(-1))[len(old) // 4]].astype(float)
        color = c if color is None else color
        rgb = inpaint(rgb, mask)
        xs, bottom, eh, _ = ei
        ow, ocx, otop = xs_.stop - xs_.start, x0 + (xs_.start + xs_.stop) / 2, y0 + ys_.start
        if profile:
            # side view: a short upturned curve at the front of the face, same place as before
            hw = max(2.2, ow * 0.5)
            mask_a = smile((a.shape[1], a.shape[0]), x0 + xs_.start + hw * 0.9, otop + 0.3, hw, max(1.0, hw * 0.4), max(1.15, ow * 0.16), True)
        else:
            gap = xs[1] - xs[0]
            eyes_mid = x0 + (xs[0] + xs[1]) / 2
            cx = nose_x(a, box, ei, ys_.start)
            cx = cx if cx is not None else ocx * 0.55 + eyes_mid * 0.45   # centred under the nose
            hw = gap * 0.23
            top = otop + max(0.5, gap * 0.04)                 # a little more room under the nose
            depth = hw * 0.42
            thick = max(1.3, gap * 0.05)
            mask_a = smile((a.shape[1], a.shape[0]), cx, top, hw, depth, thick)
        alpha_new = np.maximum(alpha_new, mask_a)
    rgb = rgb * (1 - alpha_new[..., None]) + color[None, None, :] * alpha_new[..., None]
    a[..., :3] = np.clip(np.round(rgb), 0, 255).astype(np.uint8)
    info = PngImagePlugin.PngInfo()
    info.add_text(MARK, "1")
    Image.fromarray(a, "RGBA").save(path, pnginfo=info, optimize=True)
    return True


if __name__ == "__main__":
    for fn in ("PLY-BODY-01-W_pose.png", "PLY-BODY-01-W.png"):
        print(fn, "fixed" if fix(fn) else "already done")

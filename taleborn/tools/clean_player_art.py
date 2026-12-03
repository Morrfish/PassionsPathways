"""Clean up the layered player art in assets/player (owner 2026-12-01: "the lines are not very clean").

The ChatGPT layers were cut from green guides with hard on/off edges, so outlines look like
stair steps when the big pose is shown in the creator and wardrobe, and some green from the
guide was left on the edges. For every PLY-*.png this script:

  1. removes leftover guide green (grey base layers: everywhere; gear: only on the outer edge),
  2. smooths the dark outlines and the outer edge at 4x and scales back down, so the edges are
     anti-aliased instead of jagged,
  3. adds a small nose to the body base (pose, and the facing-down walk frames) (owner 2026-12-01).

It only touches files whose edges are still hard (no half-transparent pixels), so running it again
does nothing. When ChatGPT redraws a layer, drop the new file in and run it again:

    python3 tools/clean_player_art.py            # all layers
    python3 tools/clean_player_art.py BODY-01    # only files whose name contains BODY-01
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
DIR = os.path.join(HERE, "..", "assets", "player")
SS = 4          # supersampling factor
SIGMA = 3.4     # blur at 4x (a bit under a source pixel)
GREY_BASES = ("PLY-BODY-", "PLY-HAIR-", "PLY-EYES-", "PLY-CLOTH-")


def smoothstep(x, lo, hi):
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def despill(a, whole):
    """Turn leftover guide-green pixels into the dark color under them."""
    r, g, b, al = (a[..., i].astype(np.float32) for i in range(4))
    green = (g - np.maximum(r, b) > (40 if whole else 80)) & (al > 0)
    if not whole:
        inside = ndimage.binary_erosion(al > 0, iterations=1)
        green &= ~inside
    v = (r + b) / 2
    for i in range(3):
        a[..., i] = np.where(green, v, a[..., i])
    return a


def smooth(a):
    h, w = a.shape[:2]
    big = np.repeat(np.repeat(a, SS, 0), SS, 1).astype(np.float32)
    alpha = big[..., 3] / 255
    solid = alpha > 0.5
    # give clear pixels the color of the nearest solid pixel, so a growing edge has a real color
    idx = ndimage.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    rgb = big[..., :3][idx[0], idx[1]]
    lum = rgb.mean(axis=2)
    dark = lum < 75
    if dark.any() and (~dark).any():
        i2 = ndimage.distance_transform_edt(dark, return_distances=False, return_indices=True)
        fill = rgb[i2[0], i2[1]]            # color next to the line
        i3 = ndimage.distance_transform_edt(~dark, return_distances=False, return_indices=True)
        line = rgb[i3[0], i3[1]]            # line color
        m = smoothstep(ndimage.gaussian_filter(dark.astype(np.float32), SIGMA), 0.3, 0.7)[..., None]
        rgb = fill * (1 - m) + line * m
    al = smoothstep(ndimage.gaussian_filter(alpha, SIGMA), 0.3, 0.7)
    return rgb, al


def shrink(rgb, al):
    h, w = al.shape
    pm = np.concatenate([rgb * al[..., None], al[..., None]], axis=2)
    pm = pm.reshape(h // SS, SS, w // SS, SS, 4).mean(axis=(1, 3))
    a = pm[..., 3]
    out = np.zeros(pm.shape, np.float32)
    ok = a > 1e-4
    out[..., :3][ok] = pm[..., :3][ok] / a[ok][:, None]
    out[..., 3] = a * 255
    out[..., 3][out[..., 3] < 6] = 0
    return np.clip(out + 0.5, 0, 255).astype(np.uint8)


def nose_spots(name):
    """Where the nose goes: (cell box, facing-down?) for each face that looks at the viewer."""
    if name.endswith("_pose.png"):
        return [(0, 0, 512, 768)]
    return [(c * 128, 0, 128, 192) for c in range(3)]   # walk row 1 = facing down


def add_nose(path_eyes, name, rgb, al):
    eyes = np.array(Image.open(path_eyes).convert("RGBA"))
    a_eyes = eyes[..., 3] > 0
    body_dark = None
    for (x0, y0, cw, chh) in nose_spots(name):
        e = a_eyes[y0:y0 + chh, x0:x0 + cw]
        lab, n = ndimage.label(e)
        if n < 2:
            continue
        sizes = ndimage.sum(e, lab, range(1, n + 1))
        top = np.argsort(sizes)[-2:] + 1
        boxes = [ndimage.find_objects((lab == t).astype(int))[0] for t in top]
        ex = [(b[1].start + b[1].stop) / 2 for b in boxes]
        eye_bottom = max(b[0].stop for b in boxes)
        eye_h = np.mean([b[0].stop - b[0].start for b in boxes])
        gap = abs(ex[1] - ex[0])
        cx = x0 + (ex[0] + ex[1]) / 2
        # mouth: dark pixels of the body just below the eyes, between them
        if body_dark is None:
            r = rgb[::SS, ::SS].mean(axis=2)
            body_dark = (r < 75) & (al[::SS, ::SS] > 0.5)
        lo_x, hi_x = int(cx - gap * 0.3), int(cx + gap * 0.3)
        mouth_top = None
        for y in range(y0 + eye_bottom + 1, min(y0 + chh, y0 + eye_bottom + int(eye_h * 2.5))):
            if body_dark[y, lo_x:hi_x].sum() >= 2 and body_dark[y, int(cx) - 1:int(cx) + 2].any():
                mouth_top = y
                break
        mx = cx
        if mouth_top is None:
            mouth_top = y0 + eye_bottom + eye_h * 0.9
        else:
            xs = np.nonzero(body_dark[mouth_top:mouth_top + 3, lo_x - int(gap * 0.3):hi_x + int(gap * 0.3)].any(axis=0))[0]
            if len(xs):
                mx = lo_x - int(gap * 0.3) + (xs[0] + xs[-1]) / 2
        # a third of the way from the eyes down to the mouth, between the eye middle and the mouth middle
        ny = y0 + eye_bottom + (mouth_top - y0 - eye_bottom) * 0.3
        size = max(1.4, gap * 0.095)          # half-width of the nose in source pixels
        yield (cx + mx) / 2 + 0.5, ny, size


def process(fn, eyes_for):
    path = os.path.join(DIR, fn)
    im = Image.open(path).convert("RGBA")
    a = np.array(im)
    al0 = a[..., 3]
    if ((al0 > 0) & (al0 < 255)).any():
        return False   # already cleaned
    a = despill(a, fn.startswith(GREY_BASES))
    full = a
    # work only on the part of the sheet that has pixels (whole sheet when the nose is added)
    ys, xs = np.nonzero(al0)
    if len(ys) == 0:
        return False
    pad = 4
    y0, y1 = max(0, ys.min() - pad), min(a.shape[0], ys.max() + pad + 1)
    x0, x1 = max(0, xs.min() - pad), min(a.shape[1], xs.max() + pad + 1)
    if fn.startswith("PLY-BODY-"):
        y0, y1, x0, x1 = 0, a.shape[0], 0, a.shape[1]
    a = a[y0:y1, x0:x1]
    rgb, al = smooth(a)
    if fn.startswith("PLY-BODY-") and eyes_for(fn):
        img = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
        d = ImageDraw.Draw(img)
        alimg = Image.fromarray((al * 255).astype(np.uint8))
        for cx, ny, s in add_nose(eyes_for(fn), fn, rgb, al):
            X, Y, S = cx * SS, ny * SS, s * SS
            wd = max(SS, int(S * 0.6))
            # a small soft button nose: a short curve under the tip, in a shadow grey (tints to a darker skin)
            d.arc([X - S, Y - S, X + S, Y + S], start=30, end=150, fill=(128, 118, 124), width=wd)
        rgb = np.array(img).astype(np.float32)
        al = np.array(alimg).astype(np.float32) / 255
    out = np.zeros_like(full)
    out[y0:y1, x0:x1] = shrink(rgb, al)
    Image.fromarray(out, "RGBA").save(path, optimize=True)
    return True


def eyes_for(fn):
    p = os.path.join(DIR, fn.replace("BODY-01", "EYES-01"))
    return p if os.path.exists(p) else None


def main():
    want = sys.argv[1:]
    files = sorted(f for f in os.listdir(DIR) if f.startswith("PLY-") and f.endswith(".png") and "GUIDE" not in f)
    if want:
        files = [f for f in files if any(w in f for w in want)]

    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor() as ex:
        done = sum(ex.map(process, files, [eyes_for] * len(files)))
    print(f"cleaned {done} of {len(files)} player layers")


if __name__ == "__main__":
    main()

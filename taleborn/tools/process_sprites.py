#!/usr/bin/env python3
"""Turn ChatGPT sprite sheets into game-ready Taleborn sprites.

Default is the HIGH-RES look the user chose (2026-11-28): 1920x1080 game, battle sprites on a 384x384
canvas, party icons on 144x144, full colors and smooth edges. --pixel gives the retro look instead.

Usage:
  python3 -I taleborn/tools/process_sprites.py LINE_ID SRC_DIR OUT_DIR [--battle 384] [--icon 144] [--follow 128] [--pixel --colors 31]

Output: OUT_DIR/front, back, icon (2 frames side by side) and follow (6 frames: down x2, up x2, left x2).
The newest version of each sheet is used automatically (-r3 beats -r2 beats -v3 beats -v2 beats no suffix).

SRC_DIR must contain LINE_ID-F.png, LINE_ID-B.png and LINE_ID-I.png (or LINE_ID-I-v2.png, preferred).
Dex numbers and names come from taleborn/creatures.csv.

What it does:
  1. Removes the white background by flood-filling from the edges, so white INSIDE the outline
     (hair, wraps, highlights) is kept.
  2. Splits each sheet into creatures (battle sheets: left to right; icon sheet: rows, 2 frames per row).
  3. Scales FRONT and BACK of the same creature by the SAME factor, so they match in size.
     Stage 1 fills 62% of the canvas, rising to 100% at stage 5, so evolutions visibly grow.
  4. Downscales with an area average, then snaps front+back (or both icon frames) to ONE shared
     31-color palette + transparency (MAXCOVERAGE keeps small accent colors like gold trim) and hard 1-bit transparency. No blurry edges.
  5. Places every sprite bottom-center on a fixed square canvas (feet on the same baseline = steady pivot).
  6. Icons: both frames get the same scale and are aligned on the feet and the body center, so the only
     motion left is the bounce that was drawn. It also writes an auto-bounce version
     (frame 1 + frame 1 moved down 1 px) that can never jitter.
"""
import argparse
import csv
import json
import os

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
CSV = os.path.join(os.path.dirname(HERE), "creatures.csv")


# ---------- background removal ----------
HOLES = 0  # --clear-holes: also clear enclosed pure-white areas at least this big (0 = off)


def remove_background(img, light=228, chroma=22):
    rgb = np.asarray(img.convert("RGB")).astype(np.int16)
    cand = (rgb.min(2) >= light) & ((rgb.max(2) - rgb.min(2)) <= chroma)
    h, w = cand.shape
    # flood fill from a 1px padded border over "near white" pixels
    pad = np.zeros((h + 2, w + 2), np.uint8)
    pad[1:-1, 1:-1] = np.where(cand, 255, 0)
    pad[0, :] = pad[-1, :] = 255
    pad[:, 0] = pad[:, -1] = 255
    m = Image.fromarray(pad).copy()  # copy: array-backed images ignore floodfill
    ImageDraw.floodfill(m, (0, 0), 128)
    bg = (np.asarray(m) == 128)[1:-1, 1:-1]
    # eat the light anti-aliased halo that touches the background (2 passes)
    for _ in range(2):
        nb = np.zeros_like(bg)
        nb[1:, :] |= bg[:-1, :]; nb[:-1, :] |= bg[1:, :]
        nb[:, 1:] |= bg[:, :-1]; nb[:, :-1] |= bg[:, 1:]
        halo = nb & ~bg & (rgb.min(2) >= 200) & ((rgb.max(2) - rgb.min(2)) <= 30)
        bg |= halo
    bg |= enclosed_white(rgb, bg)
    rgba = np.dstack([rgb.astype(np.uint8), np.where(bg, 0, 255).astype(np.uint8)])
    return rgba


def ringed_by_outline(comp, rgb, width=3, dark=110, need=0.6):
    """True if most of the pixels just outside this white area are the dark outline.
    A gap inside a curled tail is ringed by outline; white fur, masks and highlights are ringed by
    light shading, so they are kept. Eye whites touch a coloured iris, so they are kept too."""
    ys, xs = np.nonzero(comp)
    y0, y1 = max(0, ys.min() - width), min(comp.shape[0], ys.max() + width + 1)
    x0, x1 = max(0, xs.min() - width), min(comp.shape[1], xs.max() + width + 1)
    c = comp[y0:y1, x0:x1]
    grown = c.copy()
    for _ in range(width):
        g = grown.copy()
        g[1:, :] |= grown[:-1, :]; g[:-1, :] |= grown[1:, :]
        g[:, 1:] |= grown[:, :-1]; g[:, :-1] |= grown[:, 1:]
        grown = g
    ring = grown & ~c
    if not ring.any():
        return False
    px = rgb[y0:y1, x0:x1].astype(np.int16)[ring]
    lum = px.mean(1)
    if float(((px.max(1) - px.min(1)) > 60).mean()) > 0.15:
        return False  # eye white next to a coloured iris
    if float((lum < 60).mean()) > 0.85:
        return False  # catch-light inside a black pupil
    return float((lum < dark).mean()) >= need


def has_hole(comp):
    """A white area with something inside it (an eye white around its pupil) is part of the drawing."""
    ys, xs = np.nonzero(comp)
    c = comp[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    pad = np.pad(~c, 1, constant_values=True).astype(np.uint8) * 255
    m = Image.fromarray(pad).copy()
    ImageDraw.floodfill(m, (0, 0), 128)
    inside = (np.asarray(m) == 255).sum()
    return inside > 0.03 * c.sum() + 2


def enclosed_white(rgb, bg, min_area=150):
    """Background trapped inside shapes (e.g. inside a curled tail): a fairly large PURE white area
    that is ringed by the dark outline. White fur, masks, wraps and highlights are kept."""
    # near-white, not just pure white: ChatGPT sheets carry faint noise, so many trapped pockets
    # sit at 236-250 and were missed before (fixed 2026-12-01)
    pure = (rgb.min(2) >= 236) & ((rgb.max(2) - rgb.min(2)) <= 14) & ~bg
    m = Image.fromarray(np.where(pure, 255, 0).astype(np.uint8)).copy()
    out = np.zeros_like(bg)
    arr = np.asarray(m)
    ys, xs = np.nonzero(arr == 255)
    seen = np.zeros_like(bg)
    for y, x in zip(ys, xs):
        if seen[y, x]:
            continue
        ImageDraw.floodfill(m, (int(x), int(y)), 77)
        comp = np.asarray(m) == 77
        seen |= comp
        if comp.sum() >= min_area and not has_hole(comp) and (ringed_by_outline(comp, rgb) or (HOLES and comp.sum() >= HOLES)):
            out |= comp
        m.paste(0, mask=Image.fromarray((comp * 255).astype(np.uint8)))
    return out


def runs(occ, min_gap, min_len):
    """Split a 1D occupancy array into runs separated by >= min_gap empty cells."""
    idx = np.where(occ)[0]
    if len(idx) == 0:
        return []
    out, start, prev = [], idx[0], idx[0]
    for i in idx[1:]:
        if i - prev > min_gap:
            out.append((start, prev + 1)); start = i
        prev = i
    out.append((start, prev + 1))
    return [r for r in out if r[1] - r[0] >= min_len]


def bbox(alpha):
    ys, xs = np.where(alpha > 0)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def components(mask):
    """Label connected pieces of a boolean mask (4-neighbour) using PIL flood fill. Returns a list of masks."""
    m = Image.fromarray(np.where(mask, 255, 0).astype(np.uint8)).copy()
    out = []
    ys, xs = np.nonzero(mask)
    done = np.zeros_like(mask)
    for y, x in zip(ys, xs):
        if done[y, x]:
            continue
        ImageDraw.floodfill(m, (int(x), int(y)), 77)
        comp = np.asarray(m) == 77
        done |= comp
        out.append(comp)
        m.paste(0, mask=Image.fromarray((comp * 255).astype(np.uint8)))
    return out


def drop_cut_fragments(part, cut_lo, cut_hi, axis, keep_frac=0.05):
    """After a forced cut, small pieces touching the cut line belong to the neighbour: remove them."""
    a = part[..., 3] > 0
    total = a.sum()
    if total == 0:
        return part
    for comp in components(a):
        n = comp.sum()
        if n >= keep_frac * total:
            continue
        line = comp.any(axis=1 - axis) if axis == 1 else comp.any(axis=1)
        if (cut_lo and line[0]) or (cut_hi and line[-1]):
            part = part.copy(); part[comp, 3] = 0
    return part


def split_axis(rgba, expected, axis, min_gap=6):
    """Split along columns (axis=1) or rows (axis=0) into `expected` pieces.
    Empty gaps first; if pieces touch, cut at the thinnest line and clean the fragments."""
    a = rgba[..., 3] > 0
    counts = a.sum(0) if axis == 1 else a.sum(1)
    occ = counts > 0
    gap = min_gap
    parts = [(x0, x1, False, False) for x0, x1 in runs(occ, gap, 8)]
    # Too many pieces: only small stray bits (petals, sparks) may be joined to their nearest neighbour.
    # If a real-sized piece would have to be merged, the sheet has the wrong layout: stop, don't guess.
    while len(parts) > expected:
        mass = [int(counts[x0:x1].sum()) for x0, x1, _, _ in parts]
        k = int(np.argmin(mass))
        if mass[k] > 0.15 * float(np.median(mass)):
            raise SystemExit(f"expected {expected} pieces but the sheet has {len(parts)} "
                             f"(axis {'columns' if axis == 1 else 'rows'}); check the sheet layout")
        if k == 0:
            j = 1
        elif k == len(parts) - 1:
            j = k - 1
        else:
            j = k - 1 if parts[k][0] - parts[k - 1][1] <= parts[k + 1][0] - parts[k][1] else k + 1
        lo, hi = min(k, j), max(k, j)
        parts[lo:hi + 1] = [(parts[lo][0], parts[hi][1], parts[lo][2], parts[hi][3])]
    while len(parts) < expected:
        k = max(range(len(parts)), key=lambda j: parts[j][1] - parts[j][0])
        x0, x1, clo, chi = parts[k]
        lo, hi = x0 + (x1 - x0) // 5, x1 - (x1 - x0) // 5
        cut = lo + int(np.argmin(counts[lo:hi]))
        parts[k:k + 1] = [(x0, cut, clo, True), (cut + 1, x1, True, chi)]
    if len(parts) != expected:
        raise SystemExit(f"expected {expected} pieces, found {len(parts)}")
    out = []
    for x0, x1, clo, chi in parts:
        sub = rgba[:, x0:x1] if axis == 1 else rgba[x0:x1]
        if clo or chi:
            sub = drop_cut_fragments(sub, clo, chi, axis)
        out.append(sub)
    return out


def drop_ticks(sub, max_frac=0.02, dark=80):
    """Remove small, dark, detached marks (motion ticks drawn beside a bouncing icon).
    Small colored pieces such as sparkles, petals and raindrops are kept."""
    comps = components(sub[..., 3] > 0)
    if len(comps) < 2:
        return sub
    big = max(c.sum() for c in comps)
    out = sub.copy()
    for c in comps:
        if c.sum() < big * max_frac and sub[..., :3][c].astype(np.float32).mean() < dark:
            out[c, 3] = 0
    return out


def trim(sub):
    bx0, by0, bx1, by1 = bbox(sub[..., 3])
    return sub[by0:by1, bx0:bx1]


def split_row(rgba, expected, min_gap=6):
    return [trim(p) for p in split_axis(rgba, expected, axis=1, min_gap=min_gap)]


def split_grid(rgba, rows, cols):
    row_parts = split_axis(rgba, rows, axis=0)
    hs = [trim(r).shape[0] for r in row_parts]
    if max(hs) > 1.9 * float(np.median(hs)):
        raise SystemExit(f"grid rows are very uneven (heights {hs}): probably rows touching or the wrong "
                         f"number of rows (expected {rows}); check the sheet layout")
    return [[trim(c) for c in split_axis(r, cols, axis=1)] for r in row_parts]


def align_dx(ref, mov, size, search=12):
    """Best horizontal shift so an animation frame lines up with frame 1 (stops side-to-side wobble)."""
    r = place(ref, size)[..., 3] > 128
    best, bdx = None, 0
    for dx in range(-search, search + 1):
        m = place(mov, size, dx=dx)[..., 3] > 128
        score = (r & m).sum() / max(1, (r | m).sum())
        if best is None or score > best:
            best, bdx = score, dx
    return bdx


# ---------- scaling and palette ----------
HD = True  # set by --pixel to False


def area_downscale(rgba, scale):
    """HD (default): high-quality smooth resize that keeps all the drawn detail and soft edges.
    --pixel mode: average colors of opaque pixels only; a pixel is opaque if >= 50% of its area was."""
    h, w = rgba.shape[:2]
    nh, nw = max(1, round(h / scale)), max(1, round(w / scale))
    if HD:
        return np.asarray(Image.fromarray(rgba, "RGBA").resize((nw, nh), Image.LANCZOS)).copy()
    im = Image.fromarray(rgba, "RGBA")
    a = np.asarray(im.split()[3].resize((nw, nh), Image.BOX)).astype(np.float32) / 255
    pre = rgba[..., :3].astype(np.float32) * (rgba[..., 3:4] / 255.0)
    pre_img = [Image.fromarray(pre[..., c].astype(np.float32), "F").resize((nw, nh), Image.BOX) for c in range(3)]
    col = np.dstack([np.asarray(p) for p in pre_img]) / np.maximum(a[..., None], 1e-6)
    out = np.zeros((nh, nw, 4), np.uint8)
    out[..., :3] = np.clip(col, 0, 255).astype(np.uint8)
    out[..., 3] = np.where(a >= 0.5, 255, 0)
    return out


def palettize(*sprites, colors=15):
    """Snap one or more sprites to ONE shared palette (so front and back use identical colors).
    colors=0 (HD default) keeps the full colors."""
    if not colors:
        return list(sprites)
    allpix = np.concatenate([s[s[..., 3] > 0][:, :3] for s in sprites]).reshape(-1, 1, 3)
    pal = Image.fromarray(allpix, "RGB").quantize(colors=colors, method=Image.Quantize.MAXCOVERAGE,
                                                   dither=Image.Dither.NONE)
    outs = []
    for s in sprites:
        opaque = s[..., 3] > 0
        o = s.copy()
        if opaque.any():
            pix = Image.fromarray(s[opaque][:, :3].reshape(-1, 1, 3), "RGB")
            q = pix.quantize(palette=pal, dither=Image.Dither.NONE).convert("RGB")
            o[opaque, :3] = np.asarray(q).reshape(-1, 3)
        outs.append(o)
    return outs


STAGE_FILL = [0.62, 0.74, 0.86, 0.96, 1.0]


def place(sprite, size, baseline_pad=1, dx=0, dy=0):
    canvas = np.zeros((size, size, 4), np.uint8)
    h, w = sprite.shape[:2]
    x = (size - w) // 2 + dx
    y = size - baseline_pad - h + dy
    xs0, ys0 = max(0, -x), max(0, -y)
    xe, ye = min(w, size - x), min(h, size - y)
    canvas[y + ys0:y + ye, x + xs0:x + xe] = sprite[ys0:ye, xs0:xe]
    return canvas


def save(arr, path, scale=1):
    im = Image.fromarray(arr, "RGBA")
    if scale != 1:
        im = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path)


def slug(name):
    return "".join(c for c in name.lower() if c.isalnum())


def line_rows(line_id, alt=False):
    """Look up the creatures of a prompt ID like SAK-01 from the roster CSV order.
    alt=True gives the split-path or multi-form creatures (the -X sheets) instead of the main line."""
    codes = {"SAK": "Sakuraden", "CAP": "Capeworth", "TOO": "Toonvale", "PAN": "Pantheos",
             "RES": "Respawn Reach", "HOL": "Hollowmere", "MAR": "The Midnight Marquee", "ELS": "Elsewhere"}
    code, num = line_id.split("-")[:2]
    rows = [r for r in csv.DictReader(open(CSV)) if r["region"] == codes[code] and r["kind"] != "sovereign"]
    lines = []
    for r in rows:
        if (r["kind"], r["line"]) not in lines:
            lines.append((r["kind"], r["line"]))
    kind, target = lines[int(num) - 1]
    mine = [r for r in rows if r["line"] == target and r["kind"] == kind]
    if alt:
        return [r for r in mine if "(branch)" in r["stage"] or "(form)" in r["stage"]]
    return [r for r in mine if "(" not in r["stage"]][:5]


VERSION_ORDER = ["-r3", "-r2", "-v3", "-v2", ""]  # newest redo wins


def pick(src, line_id, kind):
    """Find the newest version of a sheet, e.g. SAK-01-F-r2.png beats SAK-01-F.png."""
    for v in VERSION_ORDER:
        p = os.path.join(src, f"{line_id}-{kind}{v}.png")
        if os.path.exists(p):
            return p
    return None


def split_uniform(rgba, rows, cols):
    """Split an evenly spaced grid by cell size (for follower sheets, whose auras can touch)."""
    h, w = rgba.shape[:2]
    out = []
    for r in range(rows):
        row = []
        for c in range(cols):
            cell = rgba[r * h // rows:(r + 1) * h // rows, c * w // cols:(c + 1) * w // cols]
            x0, y0, x1, y1 = bbox(cell[..., 3])
            row.append(cell[y0:y1, x0:x1])
        out.append(row)
    return out


FOLLOW_FILL = [0.70, 0.78, 0.86, 0.94, 1.0]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("line_id"); ap.add_argument("src"); ap.add_argument("out")
    ap.add_argument("--battle", type=int, default=384)
    ap.add_argument("--icon", type=int, default=144)
    ap.add_argument("--follow", type=int, default=128)
    ap.add_argument("--colors", type=int, default=0)
    ap.add_argument("--pixel", action="store_true", help="retro mode: hard edges + palette (use with --colors 31)")
    ap.add_argument("--clear-holes", type=int, default=0, metavar="AREA",
                    help="also clear enclosed pure-white areas of at least AREA source pixels, even without a dark "
                         "outline around them (white sky trapped inside a glowing ring)")
    ap.add_argument("--alt", action="store_true",
                    help="process the -XF/-XB/-XI/-XW sheets (split path or multi-form creatures)")
    ap.add_argument("--y", action="store_true",
                    help="process the -YF/-YB/-YI/-YW sheets: alternate finals 5-8 of a line with more than 4 "
                         "(with --alt alone, such a line gives finals 1-4 from the -X sheets)")
    ap.add_argument("--fit-each", action="store_true",
                    help="scale front and back separately (when the two sheets were drawn at different sizes)")
    ap.add_argument("--drop-ticks", action="store_true", help="remove small dark motion ticks beside icons")
    args = ap.parse_args()
    global HD, HOLES
    HD = not args.pixel
    HOLES = args.clear_holes

    creatures = line_rows(args.line_id, alt=args.alt or args.y)
    if args.y:
        creatures = creatures[4:8]
    elif args.alt and len(creatures) > 4 and all("(branch)" in r["stage"] for r in creatures) \
            and len({r["stage"] for r in creatures}) == 1:
        creatures = creatures[:4]  # many equal-rank finals: X sheets hold the first 4, Y sheets the rest
    if not creatures:
        raise SystemExit(f"{args.line_id}: no creatures for this sheet")
    names = [f"{int(r['dex']):03d}_{slug(r['name'])}" for r in creatures]
    # size by the creature's own stage (forms of a multi-form baby are drawn like stage 3)
    lvl = [min(4, int(r["stage"].split()[0]) - (0 if "(form)" in r["stage"] else 1)) for r in creatures]
    report = {"line": args.line_id, "creatures": names, "sources": {}, "battle": [], "icons": [], "follow": []}
    out = lambda kind, n: os.path.join(args.out, kind, f"{n}.png")

    N = len(names)
    X = "Y" if args.y else ("X" if args.alt else "")
    fp, bp = pick(args.src, args.line_id, X + "F"), pick(args.src, args.line_id, X + "B")
    report["sources"].update(F=os.path.basename(fp), B=os.path.basename(bp))
    F = split_row(remove_background(Image.open(fp)), N)
    B = split_row(remove_background(Image.open(bp)), N)
    S = args.battle
    for i, n in enumerate(names):
        # earlier stages are drawn smaller so the line visibly grows (stage 1 = 62% of the canvas)
        inner_i = round((S - 4) * STAGE_FILL[lvl[i]])
        sc = max(max(F[i].shape[:2]), max(B[i].shape[:2])) / inner_i  # same factor for front and back
        scf = max(F[i].shape[:2]) / inner_i if args.fit_each else sc
        scb = max(B[i].shape[:2]) / inner_i if args.fit_each else sc
        fr, bk = palettize(area_downscale(F[i], scf), area_downscale(B[i], scb), colors=args.colors)
        save(place(fr, S), out("front", n)); save(place(bk, S), out("back", n))
        report["battle"].append({"name": n, "height_ratio_back_vs_front": round(B[i].shape[0] / F[i].shape[0], 2)})

    ip = pick(args.src, args.line_id, X + "I")
    report["sources"]["I"] = os.path.basename(ip)
    G = split_grid(remove_background(Image.open(ip)), N, 2)
    S = args.icon
    for i, n in enumerate(names):
        f1, f2 = G[i]
        if args.drop_ticks:
            f1, f2 = trim(drop_ticks(f1)), trim(drop_ticks(f2))
        sc = max(max(f1.shape[:2]), max(f2.shape[:2])) / (S - 2)
        a, b = palettize(area_downscale(f1, sc), area_downscale(f2, sc), colors=args.colors)
        c1 = place(a, S); c2 = place(b, S, dx=align_dx(a, b, S))  # feet aligned; best side-to-side match
        diff = float(((c1[..., 3] > 128) != (c2[..., 3] > 128)).mean())
        save(np.concatenate([c1, c2], 1), out("icon", n))
        report["icons"].append({"name": n, "frame_mismatch_pct": round(diff * 100, 1)})

    wp = pick(args.src, args.line_id, X + "W")
    if wp:
        report["sources"]["W"] = os.path.basename(wp)
        Wg = split_grid(remove_background(Image.open(wp)), N, 6)
        S = args.follow
        for i, n in enumerate(names):
            frames = list(Wg[i])
            # the same creature should be the same height from every direction:
            # rescale the up and left pairs to the height of the down pair
            ref_h = max(frames[0].shape[0], frames[1].shape[0])
            for j in (2, 4):
                pair_h = max(frames[j].shape[0], frames[j + 1].shape[0])
                k = ref_h / pair_h
                if abs(k - 1) > 0.04:
                    for q in (j, j + 1):
                        f = frames[q]
                        frames[q] = np.asarray(Image.fromarray(f, "RGBA").resize(
                            (max(1, round(f.shape[1] * k)), max(1, round(f.shape[0] * k))), Image.LANCZOS))
            big = max(max(f.shape[:2]) for f in frames)
            sc = big / round((S - 4) * FOLLOW_FILL[lvl[i]])  # one scale for all 6 frames
            scaled = palettize(*[area_downscale(f, sc) for f in frames], colors=args.colors)
            save(np.concatenate([place(f, S) for f in scaled], 1), out("follow", n))
            hs = [f.shape[0] for f in frames]
            report["follow"].append({"name": n, "frame_height_spread_pct": round(100 * (max(hs) - min(hs)) / max(hs), 1)})
    else:
        report["follow"] = "missing: no -W sheet yet"

    with open(os.path.join(args.out, "report.json"), "w") as fh:
        json.dump(report, fh, indent=1)
    print(json.dumps(report, indent=1))


if __name__ == "__main__":
    main()

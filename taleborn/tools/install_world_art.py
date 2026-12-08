#!/usr/bin/env python3
"""Cut a ChatGPT world-art image and install it where the game looks for it (game/js/art.js), then refresh art_manifest.js.

Works for everything in WORLD_ART_PROMPTS.md that the game draws today: NPC walking sheets, portraits and battle sprites,
4 x 4 tile kits and object sheets, buildings, single map objects and full-screen story moments. The art ID tells it what
the picture is, where it goes and how big it must be (from world_art.csv), so ChatGPT's file only has to carry the ID
in its name (for example "NPC-PRO-012-W Mrs Bramble.png" or "TILE-PRO-01 v2.png").

Usage:
  python3 -I taleborn/tools/install_world_art.py SRC.png [SRC2.png ...] [--id ART_ID] [--dry-run] [--no-manifest]

  --id       the art ID when the file name doesn't carry it (only with one SRC)
  --dry-run  cut and report, write nothing
  --keep-bg  NPC sheets: keep the white background (default: removed)

What it does per kind:
  npc_walk     3 rows (down, up, left) x 3 columns (stand, step, step). White background removed, every frame scaled by ONE
               shared factor, feet on one baseline, centered in 128 x 192 cells -> 384 x 576. A 1 x 9 strip is accepted too.
  npc_portrait 1 or 3 busts side by side -> each fitted into 512 x 512 (expression sheets become 1536 x 512).
  npc_battle   one full-body sprite -> fitted into 512 x 768, feet on the bottom edge.
  tileset / 4x4 props sheets  cut along the magenta grid lines (or 16 equal cells when there are none) -> 512 x 512.
               Tile kits then get seam-free repeating ground cells (seamless_tiles.py).
  extra kits ("grid of 128 x 128 tiles": water, cliffs, plants, decor, paving, furniture, accent tiles) -> square cells,
               6 columns (5 for decor) found from the sheet's shape, each 128 x 128 (stored for later map hooks).
  building / single props     white margins trimmed, stretched to the exact tile footprint (w*128 x h*128).
  story_moment / opening  cover-cropped to 1920 x 1080.
"""
import argparse
import csv
import os
import re
import subprocess
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from process_sprites import remove_background, split_axis, trim  # noqa: E402
from seamless_tiles import cells_of, kit_cells, make_seamless  # noqa: E402

CELL_W, CELL_H = 128, 192           # one walking frame
PORTRAIT = 512
BATTLE_W, BATTLE_H = 512, 768
TILE = 128
SCREEN = (1920, 1080)
ID_RE = re.compile(r"((?:NPC|TILE|BLD|OBJ|SP|RORY)-[A-Z0-9]+(?:-[A-Z0-9]+)*?-(?:\d+[A-Z]?|[A-Z]?\d+)(?:-(?:W|P|B))?)", re.I)


def load_rows():
    with open(os.path.join(ROOT, "world_art.csv"), newline="", encoding="utf-8") as f:
        return {r["id"]: r for r in csv.DictReader(f)}


def art_id_from_name(name, rows):
    """The longest known art ID found in the file name ("NPC-PRO-012-W_mrs_bramble (1).png" -> NPC-PRO-012-W)."""
    up = os.path.basename(name).upper().replace("_", "-").replace(" ", "-")
    best = None
    for rid in rows:
        if rid.upper() in up and (best is None or len(rid) > len(best)):
            # make sure NPC-PRO-01 doesn't match inside NPC-PRO-012
            i = up.index(rid.upper()) + len(rid)
            if i < len(up) and up[i].isalnum():
                continue
            best = rid
    return best


def opaque(rgba):
    return rgba[..., 3] > 0


def fit(sprite, w, h, scale, anchor="bottom", pad=2):
    """Scale `sprite` by `scale` and place it on a w x h canvas (centered, feet on the bottom edge or centered)."""
    sh, sw = sprite.shape[:2]
    nw, nh = max(1, round(sw * scale)), max(1, round(sh * scale))
    im = Image.fromarray(sprite, "RGBA").resize((nw, nh), Image.LANCZOS)
    canvas = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    x = (w - nw) // 2
    y = h - pad - nh if anchor == "bottom" else (h - nh) // 2
    canvas.alpha_composite(im, (x, max(0, y)) if y >= 0 else (x, 0))
    return canvas


def npc_walk(img, keep_bg=False):
    rgba = np.asarray(img.convert("RGBA")) if keep_bg else remove_background(img)
    if not opaque(rgba).any():
        raise SystemExit("the walking sheet is empty after removing the white background")
    h, w = rgba.shape[:2]
    if w > 2.2 * h:  # one long strip of 9 frames
        frames = [trim(p) for p in split_axis(rgba, 9, axis=1)]
        grid = [frames[0:3], frames[3:6], frames[6:9]]
    else:
        rows = split_axis(rgba, 3, axis=0)
        grid = [[trim(c) for c in split_axis(r, 3, axis=1)] for r in rows]
    flat = [f for row in grid for f in row]
    # one shared scale so the character keeps the same size in every frame
    scale = min((CELL_H - 6) / max(f.shape[0] for f in flat), (CELL_W - 6) / max(f.shape[1] for f in flat))
    sheet = Image.new("RGBA", (CELL_W * 3, CELL_H * 3), (0, 0, 0, 0))
    for r, row in enumerate(grid):
        for c, f in enumerate(row):
            sheet.alpha_composite(fit(f, CELL_W, CELL_H, scale), (c * CELL_W, r * CELL_H))
    heights = [f.shape[0] for f in flat]
    warn = []
    if max(heights) > 1.35 * min(heights):
        warn.append(f"frame heights differ a lot ({min(heights)}..{max(heights)} px): check that every cell shows the whole body")
    return sheet, warn


def busts(img, n, keep_bg=False):
    rgba = np.asarray(img.convert("RGBA")) if keep_bg else remove_background(img)
    if n == 1:
        parts = [trim(rgba)]
    else:
        try:
            parts = [trim(p) for p in split_axis(rgba, n, axis=1)]
        except SystemExit:  # busts touching: cut into n equal cells
            cw = rgba.shape[1] // n
            parts = [trim(rgba[:, k * cw:(k + 1) * cw]) for k in range(n)]
    scale = min(min((PORTRAIT - 8) / p.shape[0], (PORTRAIT - 8) / p.shape[1]) for p in parts)
    sheet = Image.new("RGBA", (PORTRAIT * n, PORTRAIT), (0, 0, 0, 0))
    for k, p in enumerate(parts):
        # shoulders sit on the bottom edge, like the prompt asks
        sheet.alpha_composite(fit(p, PORTRAIT, PORTRAIT, scale, pad=0), (k * PORTRAIT, 0))
    return sheet, []


def battle(img, keep_bg=False):
    rgba = np.asarray(img.convert("RGBA")) if keep_bg else remove_background(img)
    s = trim(rgba)
    scale = min((BATTLE_H - 8) / s.shape[0], (BATTLE_W - 8) / s.shape[1])
    return fit(s, BATTLE_W, BATTLE_H, scale), []


def magenta_lines(rgb, axis):
    """Positions of the magenta grid lines along an axis (columns for axis=1, rows for axis=0)."""
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    mag = (r > 200) & (b > 200) & (g < 90)
    frac = mag.mean(axis=0 if axis == 1 else 1)
    idx = np.where(frac > 0.5)[0]
    lines, start = [], None
    for i in idx:
        if start is None or i > prev + 1:
            if start is not None:
                lines.append((start, prev))
            start = i
        prev = i
    if start is not None:
        lines.append((start, prev))
    return lines


def cells_4x4(img):
    rgb = np.asarray(img.convert("RGB"))
    h, w = rgb.shape[:2]
    warn = []

    def bounds(axis, size):
        ls = magenta_lines(rgb, axis)
        # inner lines only (an outer frame may be drawn too)
        inner = [l for l in ls if l[0] > size * 0.1 and l[1] < size * 0.9]
        if len(inner) == 3:
            edges = [0] + [x for l in inner for x in (l[0], l[1] + 1)] + [size]
            outer = [l for l in ls if l not in inner]
            if any(l[1] < size * 0.1 for l in outer):
                edges[0] = max(l[1] for l in outer if l[1] < size * 0.1) + 1
            if any(l[0] > size * 0.9 for l in outer):
                edges[-1] = min(l[0] for l in outer if l[0] > size * 0.9)
            return [(edges[2 * k], edges[2 * k + 1]) for k in range(4)]
        warn.append(f"no clean magenta grid along {'columns' if axis == 1 else 'rows'} ({len(inner)} inner lines): cut into 4 equal strips")
        step = size / 4
        return [(round(k * step), round((k + 1) * step)) for k in range(4)]

    cols, rows = bounds(1, w), bounds(0, h)
    sheet = Image.new("RGBA", (TILE * 4, TILE * 4), (0, 0, 0, 0))
    src = img.convert("RGBA")
    for r, (y0, y1) in enumerate(rows):
        for c, (x0, x1) in enumerate(cols):
            ins = max(1, round(min(x1 - x0, y1 - y0) * 0.012))  # step inside any anti-aliased magenta fringe
            cell = src.crop((x0 + ins, y0 + ins, x1 - ins, y1 - ins)).resize((TILE, TILE), Image.LANCZOS)
            sheet.paste(cell, (c * TILE, r * TILE))
    a = np.asarray(sheet.convert("RGB")).astype(int)
    left = ((a[..., 0] > 200) & (a[..., 2] > 200) & (a[..., 1] < 90)).mean()
    if left > 0.002:
        warn.append(f"{left:.1%} of the sheet is still magenta: check the cell edges")
    return sheet, warn


def cells_grid(img):
    """Extra kits ("grid of 128 x 128 tiles"): ChatGPT draws them as square cells with thin white gutters, usually 6 columns
    (5 for the decor sheet). The column count is the one that makes the cells square; each cell -> 128 x 128."""
    w, h = img.size
    best = min((abs(h / (w / c) - round(h / (w / c))), k, c) for k, c in enumerate((6, 5, 4, 8)))
    cols = best[2]
    rows = max(1, round(h / (w / cols)))
    cw, ch = w / cols, h / rows
    src = img.convert("RGBA")
    sheet = Image.new("RGBA", (TILE * cols, TILE * rows), (0, 0, 0, 0))
    ins = max(1, round(min(cw, ch) * 0.012))  # step inside the white gutter
    for r in range(rows):
        for c in range(cols):
            box = (round(c * cw) + ins, round(r * ch) + ins, round((c + 1) * cw) - ins, round((r + 1) * ch) - ins)
            sheet.paste(src.crop(box).resize((TILE, TILE), Image.LANCZOS), (c * TILE, r * TILE))
    warn = [] if best[0] < 0.08 else [f"cells are not square ({w}x{h} as {cols} x {rows}): check the cut"]
    return sheet, [f"{cols} x {rows} cells"] + warn


def footprint(row):
    m = re.match(r"(\d+) x (\d+)", row["size"])
    return int(m.group(1)), int(m.group(2))


def flood_bg(img, light=244, chroma=12):
    """Clear only the plain white around a building or object (flood fill from the edges). Unlike the sprite cleaner it
    never touches white inside the picture (window panes, plaster walls, signs)."""
    from PIL import ImageDraw
    rgb = np.asarray(img.convert("RGB")).astype(np.int16)
    cand = (rgb.min(2) >= light) & ((rgb.max(2) - rgb.min(2)) <= chroma)
    h, w = cand.shape
    pad = np.zeros((h + 2, w + 2), np.uint8)
    pad[1:-1, 1:-1] = np.where(cand, 255, 0)
    pad[0, :] = pad[-1, :] = pad[:, 0] = pad[:, -1] = 255
    m = Image.fromarray(pad).copy()
    ImageDraw.floodfill(m, (0, 0), 128)
    bg = (np.asarray(m) == 128)[1:-1, 1:-1]
    return np.dstack([rgb.astype(np.uint8), np.where(bg, 0, 255).astype(np.uint8)])


def building(img, row):
    w, h = footprint(row)
    rgba = flood_bg(img)
    if opaque(rgba).any():
        rgba = trim(rgba)
    return Image.fromarray(rgba, "RGBA").resize((w, h), Image.LANCZOS), []


def moment(img):
    W, H = SCREEN
    im = img.convert("RGB")
    s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x, y = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((x, y, x + W, y + H)), []


def install(src, art_id, rows, dry=False, keep_bg=False):
    row = rows.get(art_id)
    if not row:
        raise SystemExit(f"{art_id}: not in world_art.csv")
    cat, dest = row["category"], os.path.join(ROOT, row["file_name"])
    img = Image.open(src)
    if cat == "npc_walk":
        if "rows x" in row["size"] or "one row of" in row["size"]:
            raise SystemExit(f"{art_id}: multi-character sheets are not used by the game yet; ask ChatGPT for one sheet per person")
        out, warn = npc_walk(img, keep_bg)
    elif cat == "npc_portrait":
        n = 3 if row["size"].startswith("3 x") else (2 if row["size"].startswith("2 x") else 1)
        out, warn = busts(img, n, keep_bg)
    elif cat == "npc_battle":
        out, warn = battle(img, keep_bg)
    elif cat in ("tileset", "props") and row["size"].startswith("grid of"):
        out, warn = cells_grid(img)
    elif cat == "tileset" or (cat == "props" and "4 x 4 cells" in row["size"]):
        out, warn = cells_4x4(img)
        names = cells_of(art_id, kit_cells()) if cat == "tileset" else None
        if names:  # repeating ground cells join without a visible grid (seamless_tiles.py)
            out = make_seamless(out, names)
    elif cat == "ui_card":  # starter picker card: cut off the white, fit to 480 x 720
        rgba = flood_bg(img)
        if opaque(rgba).any():
            rgba = trim(rgba)
        out, warn = Image.fromarray(rgba, "RGBA").resize((480, 720), Image.LANCZOS), []
    elif cat in ("building", "props"):
        out, warn = building(img, row)
    elif cat in ("story_moment", "opening", "battle_bg", "map"):  # full-screen art: cover-crop to 1920 x 1080
        out, warn = moment(img)
    else:
        raise SystemExit(f"{art_id}: category '{cat}' is not handled here (creatures use process_sprites.py)")
    print(f"{art_id}: {os.path.basename(src)} -> {row['file_name']} {out.size[0]}x{out.size[1]}")
    for w in warn:
        print(f"  ! {w}")
    if not dry:
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        out.save(dest)
    return dest


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("src", nargs="+")
    ap.add_argument("--id")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--keep-bg", action="store_true")
    ap.add_argument("--no-manifest", action="store_true")
    a = ap.parse_args()
    rows = load_rows()
    if a.id and len(a.src) > 1:
        raise SystemExit("--id works with one file at a time")
    done, skipped = 0, []
    for src in a.src:
        aid = a.id or art_id_from_name(src, rows)
        if not aid:
            skipped.append(src)
            continue
        install(src, aid, rows, a.dry_run, a.keep_bg)
        done += 1
    for s in skipped:
        print(f"skipped {s}: no art ID in the name (use --id)")
    if done and not a.dry_run and not a.no_manifest:
        subprocess.run([sys.executable, os.path.join(HERE, "build_art_manifest.py")], check=True)


if __name__ == "__main__":
    main()

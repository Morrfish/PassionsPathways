#!/usr/bin/env python3
"""Split ChatGPT's packed family sheets into the usual -F/-B/-I/-W sheets, so process_sprites.py can cut them.

ChatGPT can draw a whole evolution line in two images instead of four or more:

  LINE-BATTLE.png  one ROW per form, in dex order, FOUR evenly spaced cells per row:
                   FRONT | BACK | IDLE 1 | IDLE 2
  LINE-WALK.png    one ROW per form, in dex order, SIX evenly spaced cells per row:
                   DOWN 1 | DOWN 2 | UP 1 | UP 2 | LEFT 1 | LEFT 2

The split path or extra forms of a line use LINE-XBATTLE.png and LINE-XWALK.png (Y sets: -YBATTLE / -YWALK).

Usage:
  python3 -I taleborn/tools/split_family_sheet.py LINE_ID SRC_DIR [--alt | --y]
  python3 -I taleborn/tools/process_sprites.py LINE_ID SRC_DIR OUT_DIR [--alt | --y]

It writes LINE-F.png (fronts in one row), LINE-B.png (backs in one row), LINE-I.png (one row of two idle
frames per form) and LINE-W.png (the walk sheet, rows padded apart) next to the source sheets.
An existing -F/-B/-I/-W sheet is left alone unless --force is given.

Rows and columns are found from the white gutters between the drawings. When a gutter is missing (two
drawings touch), it falls back to an even grid, which is how ChatGPT is asked to lay the sheet out.
"""
import argparse
import csv
import os

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
CSV = os.path.join(os.path.dirname(HERE), "creatures.csv")
GAP = 80  # white space between the drawings in the sheets written for process_sprites.py


def ink(img, light=232):
    """True where the sheet is not background white."""
    a = np.asarray(img.convert("RGB")).astype(int)
    return a.min(2) < light


def bands(occ, want, min_gap):
    """Split one axis into `want` drawn bands at the widest white gutters; even split if there are too few."""
    n = len(occ)
    runs, start = [], None
    for i, v in enumerate(occ):
        if v and start is None:
            start = i
        if not v and start is not None:
            runs.append([start, i]); start = None
    if start is not None:
        runs.append([start, n])
    # merge bands separated by gutters narrower than min_gap
    merged = []
    for r in runs:
        if merged and r[0] - merged[-1][1] < min_gap:
            merged[-1][1] = r[1]
        else:
            merged.append(r)
    if len(merged) > want:  # keep merging across the narrowest gutters until the count is right
        while len(merged) > want:
            gaps = [merged[i + 1][0] - merged[i][1] for i in range(len(merged) - 1)]
            k = int(np.argmin(gaps))
            merged[k] = [merged[k][0], merged[k + 1][1]]
            del merged[k + 1]
    if len(merged) == want:
        cuts = [0] + [(merged[i][1] + merged[i + 1][0]) // 2 for i in range(want - 1)] + [n]
    else:
        cuts = [round(i * n / want) for i in range(want + 1)]
    return list(zip(cuts[:-1], cuts[1:]))


def cells(path, rows, cols):
    """Cut a sheet into rows x cols drawings, each trimmed to its ink with a small white margin."""
    img = Image.open(path).convert("RGB")
    m = ink(img)
    out = []
    for y0, y1 in bands(m.any(1), rows, max(8, m.shape[0] // 200)):
        sub = m[y0:y1]
        row = []
        for x0, x1 in bands(sub.any(0), cols, max(8, m.shape[1] // 200)):
            c = sub[:, x0:x1]
            ys, xs = np.nonzero(c)
            if len(ys) == 0:
                raise SystemExit(f"{os.path.basename(path)}: empty cell (row {len(out) + 1}, col {len(row) + 1})")
            pad = 12
            box = (x0 + max(0, xs.min() - pad), y0 + max(0, ys.min() - pad),
                   x0 + min(x1 - x0, xs.max() + 1 + pad), y0 + min(y1 - y0, ys.max() + 1 + pad))
            row.append(img.crop(box))
        out.append(row)
    return out


def row_sheet(ims):
    """Drawings side by side on white, bottoms aligned."""
    H = max(i.height for i in ims)
    W = sum(i.width for i in ims) + GAP * (len(ims) + 1)
    s = Image.new("RGB", (W, H + 2 * GAP), "white")
    x = GAP
    for i in ims:
        s.paste(i, (x, GAP + H - i.height)); x += i.width + GAP
    return s


def grid_sheet(grid):
    """Rows of drawings, every cell the same size, drawings bottom-centered in their cells."""
    cw = max(i.width for r in grid for i in r)
    ch = max(i.height for r in grid for i in r)
    cols = max(len(r) for r in grid)
    s = Image.new("RGB", (GAP + cols * (cw + GAP), GAP + len(grid) * (ch + GAP)), "white")
    for r, row in enumerate(grid):
        for c, i in enumerate(row):
            x = GAP + c * (cw + GAP) + (cw - i.width) // 2
            y = GAP + r * (ch + GAP) + (ch - i.height)
            s.paste(i, (x, y))
    return s


def forms(line_id, alt=False, y=False):
    """How many forms the sheet holds, using the same rules as process_sprites.py."""
    import importlib.util
    spec = importlib.util.spec_from_file_location("ps", os.path.join(HERE, "process_sprites.py"))
    ps = importlib.util.module_from_spec(spec); spec.loader.exec_module(ps)
    rows = ps.line_rows(line_id, alt=alt or y)
    if y:
        rows = rows[4:8]
    elif alt and len(rows) > 4 and all("(branch)" in r["stage"] for r in rows) and len({r["stage"] for r in rows}) == 1:
        rows = rows[:4]
    return len(rows)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("line_id"); ap.add_argument("src")
    ap.add_argument("--alt", action="store_true"); ap.add_argument("--y", action="store_true")
    ap.add_argument("--force", action="store_true", help="overwrite existing -F/-B/-I/-W sheets")
    a = ap.parse_args()
    X = "Y" if a.y else ("X" if a.alt else "")
    n = forms(a.line_id, a.alt, a.y)
    p = lambda kind: os.path.join(a.src, f"{a.line_id}-{X}{kind}.png")
    if not os.path.exists(p("BATTLE")):
        raise SystemExit(f"missing {os.path.basename(p('BATTLE'))}")
    wrote = []

    def put(kind, img):
        if os.path.exists(p(kind)) and not a.force:
            print(f"kept existing {os.path.basename(p(kind))}"); return
        img.save(p(kind)); wrote.append(os.path.basename(p(kind)))

    g = cells(p("BATTLE"), n, 4)
    put("F", row_sheet([r[0] for r in g]))
    put("B", row_sheet([r[1] for r in g]))
    put("I", grid_sheet([[r[2], r[3]] for r in g]))
    if os.path.exists(p("WALK")):
        put("W", grid_sheet(cells(p("WALK"), n, 6)))
    print(f"{a.line_id}{' ' + X if X else ''}: {n} forms -> {', '.join(wrote) or 'nothing new'}")


if __name__ == "__main__":
    main()

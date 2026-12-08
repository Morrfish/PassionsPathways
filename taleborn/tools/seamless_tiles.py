#!/usr/bin/env python3
"""Make the repeating ground cells of a 4 x 4 tile kit join without visible seams.

ChatGPT draws each 128 x 128 cell as its own little picture, so when the game repeats a grass, path, water or floor
cell across a map, the cell edges do not quite meet and a faint grid shows. This blends a narrow band along each edge
of those cells toward a shared edge, so every cell in a group (for example grass "." and its variant ".2") meets every
other cell in that group, and itself, with no line. The middle of each cell is left exactly as drawn, so objects in a
cell (a manhole, a flower) are untouched.

The cell names come from the KITS table in game/js/art.js, so this stays in step with the game.

Usage:
  python3 -I taleborn/tools/seamless_tiles.py                 # every 4 x 4 kit in assets/tiles/
  python3 -I taleborn/tools/seamless_tiles.py TILE-PAN-01 ...  # just these kits
install_world_art.py runs this on every new 4 x 4 tile kit it cuts.
"""
import os
import re
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BAND = 12  # px of a 128 px cell blended at each edge

# cells that repeat next to each other on a map; each inner list must meet as one surface
GROUPS = [[".", ".2", ","], ['"', '"2'], ["=", "=2"], ["~", "~2"], ["F", "F2"]]
DEEP_CELLS = ["F", "F2", "W", "~", "~2", "K", "c", "down", "up", "switch_off", "switch_on", "gate", "door", "riddle", "rubble", "chest"]


def kit_cells():
    src = open(os.path.join(ROOT, "game", "js", "art.js"), encoding="utf-8").read()
    kits = {}
    for m in re.finditer(r'"(TILE-[A-Z0-9-]+)":\s*(\[[^\]]*\])', src):
        kits[m.group(1)] = [a.replace('\\"', '"') if a else b for a, b in re.findall(r'"((?:[^"\\]|\\.)*)"|\'([^\']*)\'', m.group(2))]
    return kits


def cells_of(kit, kits):
    if kit in kits:
        return kits[kit]
    if kit.startswith("TILE-DEEP-"):
        return DEEP_CELLS
    return None


def _blend(cells, axis):
    """cells: list of HxWx4 float arrays. Blend the two edges along `axis` (1 = left/right, 0 = top/bottom)."""
    n = cells[0].shape[axis]
    for x in range(BAND):
        t = 0.5 * (1 + np.cos(np.pi * x / BAND))  # 1 at the edge, 0 at the inner end of the band
        near = [np.take(c, x, axis=axis) for c in cells]
        far = [np.take(c, n - 1 - x, axis=axis) for c in cells]
        shared = sum(a + b for a, b in zip(near, far)) / (2 * len(cells))
        for c, a, b in zip(cells, near, far):
            ia = [slice(None)] * 3
            ib = [slice(None)] * 3
            ia[axis], ib[axis] = x, n - 1 - x
            c[tuple(ia)] = (1 - t) * a + t * shared
            c[tuple(ib)] = (1 - t) * b + t * shared


def make_seamless(sheet, names):
    """sheet: PIL image of a 4 x 4 kit. names: the 16 cell names. Returns a new PIL image."""
    arr = np.asarray(sheet.convert("RGBA")).astype(np.float64)
    cs = arr.shape[1] // 4
    pos = {nm: i for i, nm in enumerate(names)}
    for group in GROUPS:
        idx = [pos[g] for g in group if g in pos]
        if not idx:
            continue
        cells = [arr[(i // 4) * cs:(i // 4 + 1) * cs, (i % 4) * cs:(i % 4 + 1) * cs].copy() for i in idx]
        _blend(cells, 1)
        _blend(cells, 0)
        for i, c in zip(idx, cells):
            arr[(i // 4) * cs:(i // 4 + 1) * cs, (i % 4) * cs:(i % 4 + 1) * cs] = c
    return Image.fromarray(np.clip(np.rint(arr), 0, 255).astype(np.uint8), "RGBA")


def main():
    kits = kit_cells()
    tiles = os.path.join(ROOT, "assets", "tiles")
    want = sys.argv[1:] or sorted(f[:-4] for f in os.listdir(tiles) if f.startswith("TILE-") and f.endswith(".png"))
    for kit in want:
        path = os.path.join(tiles, kit + ".png")
        names = cells_of(kit, kits)
        if not names or not os.path.exists(path):
            print(f"{kit}: skipped ({'no cell list in art.js' if not names else 'no file'})")
            continue
        im = Image.open(path)
        if im.size[0] != im.size[1]:
            print(f"{kit}: skipped (not a 4 x 4 kit)")
            continue
        make_seamless(im, names).save(path)
        print(f"{kit}: edges blended")


if __name__ == "__main__":
    main()

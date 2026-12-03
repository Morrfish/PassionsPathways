"""Cut single props out of the ChatGPT area/furniture sheets (6 x 4 grids of 128 px cells) into
assets/props/<SHEET-ID>__<name>.png with the white background removed, for the interior and
plaza decor in game/js/art.js (TB.artDecor). Run after a sheet listed here is redrawn, then
python3 tools/build_art_manifest.py.   python3 -I tools/cut_props.py"""
import json
import os
from collections import deque
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TILES = os.path.join(ROOT, "assets", "tiles")
OUT = os.path.join(ROOT, "assets", "props")
C = 128

# sheet file -> [(name, col, row, w, h)]
SHEETS = {
    "prologue/TILE-PRO-INT-02_interior_furniture.png": [
        ("long_desk", 0, 0, 3, 1), ("shop_counter", 3, 0, 3, 1), ("tall_bookshelf", 0, 1, 1, 2), ("bed", 1, 1, 1, 2),
        ("cabinet", 2, 1, 1, 1), ("potted_plant", 3, 1, 1, 1), ("table_lamp", 5, 1, 1, 1), ("fireplace", 2, 2, 1, 1),
        ("writing_desk", 5, 2, 1, 1), ("scroll_rack", 0, 3, 1, 1), ("book_stool", 1, 3, 1, 1), ("page_press", 2, 3, 1, 1)],
    "prologue/TILE-PRO-A01_rise_and_shine_bakery.png": [
        ("big_oven", 0, 2, 2, 2), ("croissant_basket", 2, 2, 1, 1), ("flour_sack", 3, 2, 1, 1), ("mixing_bowl", 4, 2, 1, 1),
        ("bread_rack", 5, 2, 1, 1), ("bell_counter", 2, 3, 1, 1), ("low_bookcase", 3, 3, 1, 1), ("rolling_board", 4, 3, 1, 1),
        ("pastry_case", 5, 3, 1, 1)],
    "prologue/TILE-PRO-A02_library_lab.png": [
        ("grand_bookcase", 0, 2, 2, 2), ("lectern", 2, 2, 1, 1), ("study_desk", 3, 2, 1, 1), ("armillary", 4, 2, 1, 1),
        ("telescope", 5, 2, 1, 1), ("book_cart", 3, 3, 1, 1), ("quill_lamp", 4, 3, 1, 1), ("glass_case", 5, 3, 1, 1)],
    "prologue/TILE-PRO-A03_the_bindery.png": [
        ("binding_press", 0, 2, 2, 2), ("sewing_frame", 2, 2, 1, 1), ("leather_rolls", 3, 2, 1, 1), ("paper_stack", 4, 2, 1, 1),
        ("glue_pot", 5, 2, 1, 1), ("thread_spools", 2, 3, 1, 1), ("book_row", 3, 3, 1, 1), ("book_stand", 4, 3, 1, 1),
        ("hydrangea_pot", 5, 3, 1, 1)],
    "prologue/TILE-PRO-A04_quill_square.png": [("big_fountain", 0, 2, 2, 2)],
    "sakuraden/TILE-SAK-INT-02_interior_furniture.png": [
        ("low_table", 0, 0, 3, 1), ("tansu_counter", 3, 0, 3, 1), ("tall_bookshelf", 0, 1, 1, 2), ("futon", 1, 1, 1, 2),
        ("cabinet", 2, 1, 1, 1), ("bonsai", 3, 1, 1, 1), ("floor_lantern", 5, 1, 1, 1), ("irori_hearth", 2, 2, 1, 1),
        ("tea_table", 5, 2, 1, 1), ("training_dummy", 0, 3, 1, 1), ("bamboo_screen", 1, 3, 1, 1)],
    "sakuraden/TILE-SAK-A18_caf_kumo.png": [
        ("espresso_bar", 0, 2, 2, 2), ("round_table", 5, 2, 1, 1), ("coffee_jar", 2, 3, 1, 1), ("record_player", 3, 3, 1, 1),
        ("chalkboard", 5, 3, 1, 1)],
    "sakuraden/TILE-SAK-A19_tsukiyu_spirit_baths.png": [
        ("wash_bucket", 3, 2, 1, 1), ("towel_basket", 5, 2, 1, 1), ("bath_stool", 3, 3, 1, 1)],
    "sakuraden/TILE-SAK-A07_starfall_academy.png": [
        ("mic_stand", 2, 2, 1, 1), ("speaker", 3, 2, 1, 1), ("notice_board", 5, 2, 1, 1), ("school_bench", 2, 3, 1, 1),
        ("school_desk", 3, 3, 1, 1), ("sakura_planter", 5, 3, 1, 1)],
    "sakuraden/TILE-SAK-A06_kizuna_city.png": [
        ("ramen_cart", 2, 2, 1, 1), ("arcade_cabinet", 3, 2, 1, 1), ("ticket_machine", 2, 3, 1, 1), ("trash_bin", 3, 3, 1, 1)],
}


def light(p):
    r, g, b = p[:3]
    return min(r, g, b) > 222 and max(r, g, b) - min(r, g, b) < 26


def heal_seams(im, w, h):
    """Paint over the pale grid lines that run through a multi-cell prop: find the pale band near each
    cell edge and blend straight across it from the pixels on either side."""
    px = im.load()
    W, H = im.size

    def band(s, n, get):
        bad = [i for i in range(s - 8, s + 9) if 0 <= i < n and sum(light(get(i, j)) for j in range(0, (H if get is gx else W), 3)) * 3 > 0.3 * (H if get is gx else W)]
        return (min(bad) - 1, max(bad) + 1) if bad else None

    def gx(i, j): return px[i, j]
    def gy(i, j): return px[j, i]

    for k in range(1, w):
        b = band(k * C, W, gx)
        if not b: continue
        a, z = b
        for y in range(H):
            l, r = px[a - 1, y], px[z + 1, y]
            for x in range(a, z + 1):
                t = (x - a + 1) / (z - a + 2)
                px[x, y] = tuple(int(l[c] * (1 - t) + r[c] * t) for c in range(4))
    for k in range(1, h):
        b = band(k * C, H, gy)
        if not b: continue
        a, z = b
        for x in range(W):
            u, d = px[x, a - 1], px[x, z + 1]
            for y in range(a, z + 1):
                t = (y - a + 1) / (z - a + 2)
                px[x, y] = tuple(int(u[c] * (1 - t) + d[c] * t) for c in range(4))


def clear_background(im):
    px = im.load()
    W, H = im.size
    seen = bytearray(W * H)
    q = deque()
    for x in range(W):
        q.append((x, 0)); q.append((x, H - 1))
    for y in range(H):
        q.append((0, y)); q.append((W - 1, y))
    while q:
        x, y = q.popleft()
        if x < 0 or y < 0 or x >= W or y >= H or seen[y * W + x]:
            continue
        seen[y * W + x] = 1
        if not light(px[x, y]):
            continue
        px[x, y] = (0, 0, 0, 0)
        q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    # leftover grid-line specks along the edges
    for y in range(H):
        for x in range(W):
            if min(x, y, W - 1 - x, H - 1 - y) < 7:
                p = px[x, y]
                if p[3] and min(p[:3]) > 150 and max(p[:3]) - min(p[:3]) < 45:
                    px[x, y] = (0, 0, 0, 0)
    # soften the cut: pale pixels touching the cleared area become half see-through
    for y in range(H):
        for x in range(W):
            p = px[x, y]
            if p[3] and min(p[:3]) > 200:
                n = sum(1 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + dx < W and 0 <= y + dy < H and px[x + dx, y + dy][3] == 0)
                if n:
                    px[x, y] = (p[0], p[1], p[2], 110)


def catalog_sheets():
    """ChatGPT's TILE-<REALM>-PROPS-0N sheets (tools/interior_props_pack.py): 24 single props each, when the file is in."""
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "interior_props.json")
    if not os.path.exists(path):
        return {}
    with open(path, encoding="utf-8") as f:
        cat = json.load(f)
    return {f"props/{s['id']}.png": [(p["name"], p["col"], p["row"], 1, 1) for p in s["props"]] for s in cat}


def main():
    os.makedirs(OUT, exist_ok=True)
    n = 0
    for rel, props in {**SHEETS, **catalog_sheets()}.items():
        path = os.path.join(TILES, rel)
        if not os.path.exists(path):
            if not rel.startswith("props/"):
                print("missing", rel)
            continue
        sheet = Image.open(path).convert("RGBA")
        sid = os.path.basename(rel)[:-4].split("_")[0]
        for name, c, r, w, h in props:
            im = sheet.crop((c * C, r * C, (c + w) * C, (r + h) * C))
            heal_seams(im, w, h)
            # trim the outer grid line
            im = im.crop((4, 4, w * C - 4, h * C - 4)).resize((w * C, h * C), Image.LANCZOS)
            clear_background(im)
            im.save(os.path.join(OUT, f"{sid}__{name}.png"))
            n += 1
    print(n, "props cut into assets/props/")


if __name__ == "__main__":
    main()

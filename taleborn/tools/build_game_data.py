#!/usr/bin/env python3
"""Build taleborn/game/js/data_creatures.js from creatures.csv + the approved sprites.

Run after the roster or the sprites change:  python3 taleborn/tools/build_game_data.py
Base stats are generated (deterministically) from stage, kind and types, so every creature is playable.
"""
import csv
import hashlib
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ASSETS = os.path.join(ROOT, "assets", "creatures")
OUT = os.path.join(ROOT, "game", "js", "data_creatures.js")

STAGE_TOTAL = {1: 300, 2: 380, 3: 440, 4: 500, 5: 560}
# stat order: hp, atk, def, foc, wil, spd
TYPE_BIAS = {
    "Brawl": (1, 3, 1, -2, 0, 1), "Stone": (2, 2, 3, -2, 0, -3), "Metal": (1, 1, 3, 0, 1, -2),
    "Ki": (1, 3, 0, 1, 0, 2), "Cape": (1, 2, 1, 0, 1, 2), "Gale": (0, 1, -1, 1, 0, 3),
    "Volt": (-1, 0, -1, 3, 0, 3), "Blaze": (0, 1, 0, 3, 0, 1), "Tide": (2, 0, 1, 1, 2, -1),
    "Verdant": (2, 0, 1, 1, 2, -1), "Frost": (0, 0, 1, 2, 2, 0), "Venom": (1, 1, 1, 1, 1, 0),
    "Mind": (-1, -2, 0, 3, 2, 1), "Spirit": (0, 0, 0, 2, 2, 1), "Shadow": (0, 2, 0, 1, 0, 2),
    "Radiant": (1, -1, 0, 3, 2, 0), "Toon": (1, 1, 0, 1, 0, 2), "Divine": (1, 0, 1, 2, 2, 0),
    "Pixel": (0, 1, 1, 1, 0, 2), "Dread": (2, 2, 1, 0, 0, 0), "Fright": (0, 2, 0, 1, 0, 2),
}


def slug(name):
    return "".join(c for c in name.lower().split(" (")[0] if c.isalnum())


def base_stats(row):
    stage = row["stage"]
    if stage == "Sovereign" or stage == "Awakened":
        total = 680
    elif stage == "Origin":
        total = 720
    else:
        n = int(stage.split()[0])
        total = STAGE_TOTAL[n] + (60 if row["kind"] == "paragon" else 0)
    weights = [6.0] * 6
    for i, t in enumerate(row["types"].split("/")):
        for k, b in enumerate(TYPE_BIAS.get(t, (0,) * 6)):
            weights[k] += b * (1.0 if i == 0 else 0.5)
    h = hashlib.md5(row["name"].encode()).digest()
    weights = [max(2.5, w + (h[k] % 5 - 2) * 0.4) for k, w in enumerate(weights)]
    s = sum(weights)
    stats = [max(20, round(total * w / s)) for w in weights]
    return stats


def main():
    rows = list(csv.DictReader(open(os.path.join(ROOT, "creatures.csv"))))
    have = {k: set(os.listdir(os.path.join(ASSETS, k))) if os.path.isdir(os.path.join(ASSETS, k)) else set()
            for k in ("front", "back", "icon", "follow")}
    out = {}
    by_line = {}
    for r in rows:
        dex = r["dex"]
        key = f"{int(dex.split('-')[0]):03d}_{slug(r['name'])}" + ("_a" if dex.endswith("-A") else "")
        stage = r["stage"]
        stage_n = int(stage.split()[0]) if stage[0].isdigit() else (6 if "Awakened" not in stage else 7)
        evo = r["evolves_next"]
        m = re.fullmatch(r"Level (\d+)", evo)
        art = {k: (key + ".png") in have[k] for k in have}
        c = {
            "id": key, "dex": dex, "name": r["name"].split(" (")[0], "types": r["types"].split("/"),
            "region": r["region"], "line": r["line"], "kind": r["kind"], "stage": stage_n,
            "stats": base_stats(r), "evoLevel": int(m.group(1)) if m else None, "evoText": evo,
            "look": r["look"], "art": art,
        }
        out[key] = c
        if "branch" not in stage and stage_n <= 5:
            by_line.setdefault((r["kind"], r["line"]), []).append(key)
    # next stage within each line
    for keys in by_line.values():
        for a, b in zip(keys, keys[1:]):
            out[a]["next"] = b
    # split paths and multi-form evolutions: list them on the creature they evolve from
    alts = {}
    for r in rows:
        if "(branch)" in r["stage"] or "(form)" in r["stage"]:
            alts.setdefault((r["kind"], r["line"]), []).append(r)
    for (kind, line), arows in alts.items():
        main = by_line.get((kind, line), [])
        prev_alt = None
        for r in arows:
            key = f"{int(r['dex']):03d}_{slug(r['name'])}"
            n = int(r["stage"].split()[0])
            if "(form)" in r["stage"] and n == 3:
                out[prev_alt]["next"] = key
                prev_alt = key
                continue
            if "(form)" in r["stage"]:
                src = main[0]
                how = next((p.split(" -> ")[0] for p in out[src]["evoText"].split(": ", 1)[-1].split("; ")
                            if p.endswith(" -> " + out[key]["name"])), "special")
            elif prev_alt and out[prev_alt]["stage"] == n - 1:
                out[prev_alt]["next"] = key
                prev_alt = key
                continue
            else:
                src = main[n - 2] if n - 2 < len(main) else main[-1]
                opts = re.findall(r"\(or (.+?) -> ([^)]+)\)", out[src]["evoText"])
                how = next((m for (m, to) in opts if to.strip() == out[key]["name"]), None)
                if how is None:
                    m = re.search(r"\(or (.+) -> ", out[src]["evoText"])
                    how = m.group(1) if m else "special"
            out[src].setdefault("alts", []).append({"to": key, "how": how})
            prev_alt = key
    js = "// Generated by taleborn/tools/build_game_data.py. Do not edit by hand.\n"
    js += "window.TB = window.TB || {};\nTB.CREATURES = " + json.dumps(out, separators=(",", ":")) + ";\n"
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, "w").write(js)
    print(f"wrote {OUT}: {len(out)} creatures, {sum(1 for c in out.values() if c['art']['front'])} with battle art")


if __name__ == "__main__":
    main()

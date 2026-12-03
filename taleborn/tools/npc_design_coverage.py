"""List the NPCs in WORLD_ART_PROMPTS.md Section 3 that have no hand-written design yet (tools/npc_designs*.py).
Usage: python3 tools/npc_design_coverage.py [REALM]"""
import csv
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import npc_designs  # noqa: E402
import ingame_art  # noqa: E402

SECTION0 = {nid for _, nid, _, _, _ in ingame_art.NEW_NPCS} | {n[1] for n in getattr(ingame_art, "DEEP_NEW", [])} | {n[1] for n in getattr(ingame_art, "SZ_NEW", [])}

rows = csv.DictReader(open(os.path.join(os.path.dirname(HERE), "world_art.csv"), encoding="utf-8"))
want = sys.argv[1:] or None
miss, total = {}, {}
for r in rows:
    if r["category"] != "npc_walk" or not r["id"].endswith("-W") or (want and r["realm"] not in want):
        continue
    if r["id"][:-2] in SECTION0:  # Section 0 game-only people: their looks are written in ingame_art.py
        continue
    total[r["realm"]] = total.get(r["realm"], 0) + 1
    if not npc_designs.design_text(r["name"], r["realm"]):
        miss.setdefault(r["realm"], []).append(r["name"])
for code in total:
    print(f"{code}: {total[code] - len(miss.get(code, []))}/{total[code]} designed", ("missing: " + "; ".join(miss[code])) if code in miss else "")

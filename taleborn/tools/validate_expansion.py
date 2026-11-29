#!/usr/bin/env python3
"""Check an expansion file: python3 taleborn/tools/validate_expansion.py sakuraden"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_roster as B
from expansion import load

TYPES = {"Blaze", "Tide", "Verdant", "Volt", "Frost", "Stone", "Gale", "Brawl", "Venom", "Mind", "Spirit", "Shadow",
         "Metal", "Radiant", "Ki", "Cape", "Toon", "Divine", "Pixel", "Dread", "Fright"}
key = sys.argv[1]
fams = load()[key]
names = {}
for reg in B.REGIONS:
    for (_, _, _, _, st) in B.LINES[reg["key"]]:
        for s in st: names[s[0].lower()] = "original roster"
    for s in B.SOVEREIGNS[reg["key"]]: names[s[0].lower()] = "sovereign"
for b in B.BRANCHES.values():
    for s in b: names[s[0].lower()] = "branch"
for k, fs in load().items():
    if k == key: continue
    for f in fs:
        for s in f["stages"] + f.get("split", {}).get("stages", []) + [(x[1],) for x in f.get("forms", [])] + [(x[4][1],) for x in f.get("forms", []) if len(x) > 4]:
            names[s[0].lower()] = k
err = []
seen = set()
def chk_types(n, t):
    for x in t.split("/"):
        if x not in TYPES: err.append(f"{n}: unknown type {x}")
    if len(t.split("/")) > 2: err.append(f"{n}: more than 2 types")
for f in fams:
    ln = f["line"]; st = f["stages"]
    if st[0][0] != ln: err.append(f"{ln}: line name must equal first stage name")
    if not 1 <= len(st) <= 5: err.append(f"{ln}: 1-5 stages")
    if len(f["evos"]) != len(st) - 1: err.append(f"{ln}: evos must have {len(st)-1} entries")
    allst = list(st) + list(f.get("split", {}).get("stages", [])) + [(x[1], x[2], x[3]) for x in f.get("forms", [])] + [tuple(x[4][1:4]) for x in f.get("forms", []) if len(x) > 4]
    # every path must have at least 3 stages (two evolutions)
    if "forms" in f:
        for x in f["forms"]:
            if len(x) < 5: err.append(f"{ln}: form {x[1]} needs a final stage (baby -> form -> final)")
    else:
        if len(st) < 3: err.append(f"{ln}: needs at least 3 stages (has {len(st)})")
        if "split" in f and f["split"]["at"] + 1 + len(f["split"]["stages"]) < 3:
            err.append(f"{ln}: split path is shorter than 3 stages")
    if "forms" in f and len(st) != 1: err.append(f"{ln}: forms only on a 1-stage line")
    if "split" in f:
        sp = f["split"]
        if not 0 <= sp["at"] < len(st) - 1: err.append(f"{ln}: split.at must be a stage that evolves")
        if sp["at"] + 1 + len(sp["stages"]) > 5: err.append(f"{ln}: split path too long")
    for n, t, look in allst:
        if not re.fullmatch(r"[A-Z][a-z]+(?:[A-Z][a-z]+)?", n): err.append(f"{n}: name should be one made-up word")
        if n.lower() in seen or n.lower() in names: err.append(f"{n}: name already used ({names.get(n.lower(), key)})")
        seen.add(n.lower())
        chk_types(n, t)
        if len(look) < 40: err.append(f"{n}: look too short")
print(f"{key}: {len(fams)} families, {sum(len(f['stages']) + len(f.get('split', {}).get('stages', [])) + sum(2 if len(x) > 4 else 1 for x in f.get('forms', [])) for f in fams)} creatures, "
      f"{sum(1 for f in fams if 'split' in f)} splits, {sum(1 for f in fams if 'forms' in f)} multi-form")
print("\n".join(err) if err else "OK")
sys.exit(1 if err else 0)

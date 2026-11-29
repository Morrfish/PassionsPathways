"""New creature families added on top of the original roster (2026-11-28).

One file per realm: expansion/<realm key>.py defines FAMILIES, a list of dicts:

  dict(
    line="Pipsqueak",                 # the line's name = its first stage's name
    nod="the trope or archetype it riffs on (NEVER a real title or character name)",
    stages=[("Pipsqueak", "Ki", "look..."), ("Squeakblade", "Ki/Metal", "look..."), ...],  # 3 to 5 stages (1 for a multi-form baby)
    evos=["Level 18", "Use a Moon Charm"],   # len(stages) - 1 entries: how stage i becomes stage i+1
    # optional SPLIT: stage index `at` can evolve into the main next stage OR this alternate path
    split=dict(at=1, method="Level 32 at night", stages=[("Altname", "Ki/Shadow", "look..."), ...]),
    # optional MULTI-FORM (like a baby with many evolutions): only for a 1-stage line;
    # each form is (method, name, types, look, FINAL) where FINAL = (method, name, types, look)
    # is the form's own next stage (every path needs at least two evolutions)
    forms=[("Use a Fire Stone", "Formname", "Blaze", "look...", ("Level 40", "Finalname", "Blaze", "look...")), ...],
  )

Kinds are always "standard". Dex numbers are appended after the original roster, so
no existing creature's number, file name or sprite changes.
"""
import importlib

REALMS = ["sakuraden", "capeworth", "toonvale", "pantheos", "respawn", "hollowmere", "marquee"]


def load():
    out = {}
    for key in REALMS:
        try:
            out[key] = importlib.import_module(f"expansion.{key}").FAMILIES
        except ModuleNotFoundError:
            out[key] = []
    return out

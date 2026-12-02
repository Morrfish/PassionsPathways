"""Write the opening's NPC + landscape prompts, in the order to make them, into one file for ChatGPT.
Usage: python3 tools/opening_art_pack.py OUT.md   (reads WORLD_ART_PROMPTS.md; rebuild that first)"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import npc_designs  # noqa: E402

ROOT = os.path.dirname(HERE)
LANDSCAPE = ["TILE-PRO-01", "TILE-PRO-INT-01", "BLD-PRO-01", "BLD-PRO-02", "BLD-PRO-03", "BLD-PRO-04", "BLD-PRO-05", "BLD-PRO-06",
             "BLD-PRO-07", "BLD-PRO-08", "OBJ-PRO-01"]
# in the order the player meets them in the opening, then the rest of the village
PEOPLE = ["NPC-PRO-002", "NPC-PRO-001", "NPC-PRO-003", "NPC-PRO-004", "NPC-PRO-101", "NPC-PRO-102", "NPC-PRO-012", "NPC-PRO-021",
          "NPC-PRO-016", "NPC-PRO-015", "NPC-PRO-007", "NPC-PRO-009", "NPC-PRO-010", "NPC-PRO-013", "NPC-PRO-014", "NPC-PRO-017",
          "NPC-PRO-018", "NPC-PRO-019", "NPC-PRO-020", "NPC-PRO-022", "NPC-PRO-023", "NPC-PRO-024", "NPC-PRO-025", "NPC-PRO-026",
          "NPC-PRO-005", "NPC-PRO-006"]


def blocks(text):
    """art ID -> its whole block (bold title line through the closing code fence)."""
    out = {}
    for m in re.finditer(r"^\*\*([A-Z0-9-]+): .*?^```\n.*?^```\n", text, re.M | re.S):
        out.setdefault(m.group(1), m.group(0))
    return out


def main(dest):
    B = blocks(open(os.path.join(ROOT, "WORLD_ART_PROMPTS.md"), encoding="utf-8").read())
    L = ["# Taleborn: the opening's people and landscape (make these first)", "",
         "ChatGPT has moved from Echoes to NPCs and landscape, starting with the opening (Prologue Village). "
         "Make them top to bottom. Paste the Style Lock from WORLD_ART_PROMPTS.md once at the start of a chat.", "",
         "**Every person is one of a kind.** Each NPC prompt below describes ONE specific person: their role, personality, body, "
         "hair, outfit, props, the silhouette that sets them apart, their own colors and their signature pose. Never reuse a "
         "body, face, hairstyle or outfit from another character, and never make a recolor of a generic villager. Even the two "
         "Redactor grunts in the town fight (Grunt Strike and Grunt Tally) are different people under the same grey uniform.", "",
         "**How to send them:** one person per walking sheet (3 rows x 3 columns), plain white background, and put the art ID "
         "in the file name (for example `NPC-PRO-012-W Mrs Bramble.png`, `TILE-PRO-01.png`). Claude cuts each file to size with "
         "`tools/install_world_art.py` and the game uses it right away.", "",
         "## 1. Landscape: tiles, buildings and objects", ""]
    for i in LANDSCAPE:
        L.append(B[i])
    L += ["## 2. People, in the order you meet them", ""]
    for i in PEOPLE:
        for k in ("-W", "-P", "-B"):
            if i + k in B:
                L.append(B[i + k])
    with open(dest, "w", encoding="utf-8") as f:
        f.write("\n".join(L))
    print(dest, len(LANDSCAPE), "landscape,", len(PEOPLE), "people")


if __name__ == "__main__":
    main(sys.argv[1])

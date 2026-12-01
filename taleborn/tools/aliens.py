#!/usr/bin/env python3
"""The Site Zero visitors: six alien Echo families for Hollowmere (owner request, 2026-12-01).

Each family is an ORIGINAL design that nods to a famous kind of movie or TV alien (the gentle stranded visitor,
the wisecracking sitcom alien, the cloaked hunter, the acid-blooded stalker, the little grey, the big-brained
Martian invader) without copying any character's name, look or signature details.

  python3 tools/aliens.py          adds (or refreshes) their rows at the end of creatures.csv, dex 1709 onward
  build_roster.py keeps the rows (dex >= ALIEN_DEX) on a rebuild and appends prompt_lines() to CREATURE_PROMPTS.md.

Prompt IDs are HOL-58 to HOL-63: they come after Hollowmere's 57 lines in creatures.csv order, which is what
tools/process_sprites.py uses to find the creatures of a sheet.
"""
import csv
import os

HERE = os.path.dirname(os.path.abspath(__file__))
CSV = os.path.join(os.path.dirname(HERE), "creatures.csv")
ALIEN_DEX = 1709
REGION = "Hollowmere"
PALETTE = "misty green, swamp brown, moonlight blue and campfire orange, plus a little alien chrome silver and glowing saucer green"
STAGES = ["1 Seedling", "2 Rookie", "3 Veteran"]

# (line, nod, [(name, types, evolves_next, look), ...])
FAMILIES = [
    ("Glimfinger", "the gentle stranded visitor who only wants to get home", [
        ("Glimfinger", "Mind", "Level 30",
         "small wrinkly sand-brown alien with a long stretchy neck, huge kind dark-blue eyes, a round pot belly, short flat feet and one long fingertip that glows a warm pink-orange like a nightlight"),
        ("Farglimmer", "Mind/Radiant", "Level 52 holding a Homing Beacon",
         "taller gentle alien with a long neck and huge kind eyes, a heart-light glowing red-orange through its chest, three long glowing fingertips, a little scarf knotted from an old patchwork quilt"),
        ("Starwander", "Mind/Radiant", "-",
         "tall serene star-traveller alien with a long graceful neck, a chest-light shining like a lantern, glowing fingertips trailing stardust, a small round seed-pod starship hovering at its shoulder"),
    ]),
    ("Snarfle", "the wisecracking furry sitcom alien who eats everything in the kitchen", [
        ("Snarfle", "Brawl", "Level 32",
         "chubby shaggy cinnamon-brown furry alien with a long ridged snout, a big wet nose, small bright cheeky eyes under bushy brows, a toothy grin and pie crumbs in its fur"),
        ("Snarfalot", "Brawl/Mind", "Level 54",
         "bigger round-bellied shaggy alien with a long ridged snout, wearing a loud short-sleeved shirt printed with little ringed planets, a fork in one paw and a whole pie in the other, mid-wisecrack"),
        ("Snarfmaster", "Brawl/Mind", "-",
         "huge laughing shaggy alien lounging on a tower of pies like a throne, a crown bent out of a shiny pie tin, the loud planet shirt, its ridged snout raised mid-punchline"),
    ]),
    ("Shimmerkit", "the cloaked alien trophy hunter", [
        ("Shimmerkit", "Shadow", "Level 33",
         "small lean reptile-and-beetle alien hunter with mottled olive skin, four little tusk-mandibles around its mouth, big amber eyes and a shimmering see-through patch over half its body like heat haze"),
        ("Cloakstalker", "Shadow/Brawl", "Level 56",
         "tall muscular alien hunter with a mottled olive-and-black hide, four tusk-mandibles, a beetle-shell shoulder plate with three tiny red aiming dots, a cloak of rippling heat haze hiding half its body"),
        ("Apexstalker", "Shadow/Brawl", "-",
         "towering armored alien hunter with a mottled hide, a crest of thick black quills down its back, a half-invisible shimmering cloak, a curved blade on one wrist and a cord of polished meteorite trophies"),
    ]),
    ("Hatchgrip", "the acid-blooded alien stalker that hatches from a leathery egg", [
        ("Hatchgrip", "Venom", "Level 30",
         "pale leathery alien egg with four petal lids open at the top, a small spidery many-fingered critter peeking out, its long thin tail curled around the egg"),
        ("Skittermaw", "Venom/Dread", "Level 55",
         "glossy black skittering alien with a long smooth domed head and no visible eyes, a ribbed spine, a whip tail with a little blade tip, drool that sizzles bright green"),
        ("Acidmaw", "Venom/Dread", "-",
         "huge glossy black alien stalker with a very long smooth crested head, a second small jaw peeking out between its teeth, ribbed bony tubes on its back, a bladed whip tail and sizzling green acid dripping"),
    ]),
    ("Greebit", "the classic little grey from a flying saucer", [
        ("Greebit", "Mind", "Level 31",
         "tiny smooth grey alien with a huge upside-down-teardrop head, enormous glossy black almond eyes, thin little limbs, holding a small blinking probe gadget"),
        ("Greyvoy", "Mind/Metal", "Level 53",
         "grey alien envoy with black almond eyes riding a small hovering silver saucer like a scooter, a pale green tractor beam shining down underneath"),
        ("Saucerain", "Mind/Metal", "-",
         "huge silver flying saucer ringed with blinking colored lights, a glass dome on top where a calm grey alien pilot with black almond eyes sits, a wide green tractor beam below lifting a startled goat-shaped cloud"),
    ]),
    ("Brainbub", "the big-brained Martian invader in a glass helmet", [
        ("Brainbub", "Volt", "Level 32",
         "small green bug-eyed alien with an oversized pink brain showing through a clear glass fishbowl helmet, a skinny body in a shiny red jumpsuit, holding a toy ray gun"),
        ("Domezap", "Mind/Volt", "Level 55",
         "lanky green alien with a huge pulsing exposed brain under a cracked glass dome helmet, bulging eyes, a shiny red suit with a tall collar and a crackling ray gun"),
        ("Cerebrax", "Mind/Volt", "-",
         "giant pulsing brain in a glass dome riding a chrome three-legged walker, tiny green arms waving from the dome, lightning arcing between the walker's legs"),
    ]),
]

COLS = ["dex", "region", "line", "kind", "stage", "name", "types", "evolves_next", "look",
        "front_sprite", "back_sprite", "party_icon", "follower_sprite"]


def rows():
    out, dex = [], ALIEN_DEX
    for line, nod, stages in FAMILIES:
        for k, (name, types, evo, look) in enumerate(stages):
            out.append({"dex": str(dex), "region": REGION, "line": line, "kind": "standard", "stage": STAGES[k], "name": name,
                        "types": types, "evolves_next": evo, "look": look, "front_sprite": "", "back_sprite": "", "party_icon": "", "follower_sprite": ""})
            dex += 1
    return out


def is_alien(r):
    d = str(r["dex"]).split("-")[0]
    return d.isdigit() and int(d) >= ALIEN_DEX


def prompt_lines(STYLE, FRONT, BACK, WALK, first_n=58):
    L = ["## Hollowmere: the Site Zero visitors (added 2026-12-01)", "",
         "_Six alien families found at Site Zero, the secret base past the Pine Barrens. Each one is an ORIGINAL design that nods to a "
         "famous kind of movie alien; do not copy any real character's name, face, costume or signature details. "
         "Made by `tools/aliens.py`._", ""]
    rs = rows()
    for n, (line, nod, _st) in enumerate(FAMILIES, first_n):
        main = [r for r in rs if r["line"] == line]
        pid = f"HOL-{n:02d}"
        parts = " ".join(f"({k+1}) {r['name']} (dex {r['dex']}): {r['look']}." for k, r in enumerate(main))
        many = (f"Evolution sheet: {len(main)} stages of one creature line in a row, left to right, each bigger and more powerful "
                "than the last but clearly the same species.")
        L.append(f"### {pid}: {line} line (alien: {nod})")
        for suf, view, label in (("F", FRONT, "FRONT sprites (facing you)"), ("B", BACK, "BACK sprites (seen from behind)")):
            L.append(f"**{pid}-{suf}: {label}**\n\n```\n{STYLE} {many} {view} Region colors: {PALETTE}. {parts}\n```\n")
        L.append(f"**{pid}-I: Party icons ({len(main)} rows)**\n\n```\nTurn each creature from {pid}-F into a detailed party menu icon (shown fairly small in the game menu) "
                 "(chunky shapes, clear dark outline, readable when small) with a two-frame idle bounce: frame 1 and frame 2 side by side, frame 2 just slightly lower or squashed, same design and colors in both frames, one row per creature, white background.\n```\n")
        rowsdesc = " ".join(f"Row {k+1}: {r['name']}: {r['look']}." for k, r in enumerate(main))
        L.append(f"**{pid}-W: Follower walking sheet ({len(main)} rows)**\n\n```\n{WALK} Match the creatures from {pid}-F exactly. {rowsdesc}\n```\n")
    return L


def write_csv():
    old = list(csv.DictReader(open(CSV, newline="")))
    ticks = {r["dex"]: r for r in old if is_alien(r)}
    keep = [r for r in old if not is_alien(r)]
    new = []
    for r in rows():
        t = ticks.get(r["dex"])
        if t:
            for c in COLS[9:]:
                r[c] = t.get(c, "")
        new.append(r)
    with open(CSV, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=COLS, extrasaction="ignore", lineterminator="\r\n")
        w.writeheader()
        for r in keep + new:
            w.writerow(r)
    print(f"creatures.csv: {len(new)} Site Zero visitors, dex {ALIEN_DEX}-{ALIEN_DEX + len(new) - 1}")


if __name__ == "__main__":
    write_csv()

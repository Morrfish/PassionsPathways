#!/usr/bin/env python3
"""Taleborn world art (everything that is not a creature) -> WORLD_ART_PROMPTS.md + world_art.csv.

Run:  python3 taleborn/tools/build_world_art.py

It reads the story files (taleborn/story/*.md), the game code (game/js/style.js for the
character creator and the starting gear) and tools/build_roster.py (realm palettes,
Sovereigns, Paragons) and writes one copy-paste ChatGPT prompt per image, in the same
style as CREATURE_PROMPTS.md.

What is gathered automatically:
  * NPCs: every `> **NAME:**` speaker in the story files, merged with the NPC
    headings (#### Name — place), NPC tables (| **Name** | ...), bold intros and stage
    directions that describe them. Creatures, signs, captions and narrators are skipped.
  * Route trainers: `**BATTLE:** Class Name (...)` lines and `- **CLASS NAME**` bullets
    become shared trainer-class sheets.
  * Areas: every map table (| Place | ... |, | New area |, | Film set |, | Spot |, ...).
  * Buildings: bold names inside the map tables' "what's there" cells, plus landmark and
    dungeon areas.
  * Gear: every realm gear table (| Gear | Slot | ...) and TB.GEAR in style.js.
  * Items: the key/held/evolution item table in 09_ITEMS_AND_EVOLUTION_GUIDE.md and every
    realm item table (| Item | ... |, | Thing | Kind | ... |).
Hand-written here: the UI kit, the player paper-doll, the main cast's looks, effects,
the core tileset recipe, battle-background types, maps, covers and credits.

Never put a real franchise, studio or character name into a prompt.
"""
import csv
import os
import re
import sys
from collections import OrderedDict, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
STORY = os.path.join(ROOT, "story")
sys.path.insert(0, HERE)
import build_roster as BR  # noqa: E402  (REGIONS, CODES, SOVEREIGNS, LINES, ORIGIN)
import landmarks  # noqa: E402
import npc_designs  # noqa: E402  (hand-written unique NPC looks)
LANDMARKS = landmarks.LANDMARKS

OUT_MD = os.path.join(ROOT, "WORLD_ART_PROMPTS.md")
OUT_CSV = os.path.join(ROOT, "world_art.csv")

# ---------------------------------------------------------------------------
# Realms
# ---------------------------------------------------------------------------
REALM_FILES = {"PRO": "01_PROLOGUE_HUB_AND_FINALE.md", "SAK": "02_SAKURADEN.md", "CAP": "03_CAPEWORTH.md",
               "TOO": "04_TOONVALE.md", "PAN": "05_PANTHEOS.md", "RES": "06_RESPAWN_REACH.md",
               "HOL": "07_HOLLOWMERE.md", "MAR": "08_MIDNIGHT_MARQUEE.md"}
REALM = OrderedDict()
REALM["PRO"] = dict(code="PRO", key="prologue", name="Prologue Village", theme="the hub village, the Margin and the Grand Anthology",
                    palette="cozy storybook colors: cream paper, ink blue, wheat gold, soft meadow green and rose pink")
for reg in BR.REGIONS:
    c = BR.CODES[reg["key"]]
    REALM[c] = dict(code=c, key=reg["key"], name=reg["name"], theme=reg["theme"], palette=reg["palette"])
REALM_STYLE = {
    "PRO": "a cozy storybook village: thatched and shingled cottages, cobbled paths, a fountain, ink-blue flowers, paper and quill motifs everywhere",
    "SAK": "an anime-inspired land: cherry blossoms that never stop falling, pagodas, dojos, torii gates, stone lanterns, bamboo, rice paddies, and a neon city of tower blocks and monorails",
    "CAP": "a comic-book city: bold ink outlines, halftone dot shading, skyscrapers, rooftops with water towers, rainy crime alleys, a science district, harbor docks",
    "TOO": "a cartoon world laid out by animation era: 1910s-1930s black-and-white rubber-hose towns first, then 1940s color splashes, 1950s desert roads, 1990s seafloor towns and finally a shiny modern animated-movie studio. Squash-and-stretch shapes, wobbly lines",
    "PAN": "a realm of myths: marble temples, gold leaf, a ring of sky bridges between districts of many cultures (Greek, Egyptian, Norse, Chinese folklore, Celtic, Mesoamerican and the Wayfarer Isles), always drawn respectfully",
    "RES": "a video-game world: chunky 8-bit plains with floating blocks and pipes, a mushroom forest, a racetrack town, a block-built mining town, a neon arcade city, a castle town with checkpoint flags and a glitchy broken zone",
    "HOL": "a foggy cryptid country: pine woods, a misty loch, swamps, log-cabin towns, a crooked gothic village with a castle and storm tower, a snowy mountain, campfire light",
    "MAR": "a horror-movie realm of floating cloud islands under a blood-red moon, each island a movie set (summer camp, suburb, dollhouse, carnival, video store, farmhouse and cornfield, mall, arctic outpost, beach town), joined by rope bridges and cable cars. Spooky-fun, never gory",
}

# ---------------------------------------------------------------------------
# Fixed numbers from the game code
# ---------------------------------------------------------------------------
SCREEN = "1920 x 1080"
TILE_ART = 128   # art px per tile (the game's tile is 64 world px, shown at 1.5x zoom = 96 screen px)
FRAME_W, FRAME_H = 128, 192
PORTRAIT = 512
BATTLE_W, BATTLE_H = 512, 768
ICON = 128

TYPES = ["Blaze", "Tide", "Verdant", "Volt", "Frost", "Stone", "Gale", "Brawl", "Venom", "Mind", "Spirit", "Shadow",
         "Metal", "Radiant", "Ki", "Cape", "Toon", "Divine", "Pixel", "Dread", "Fright"]
TYPE_COLORS = {"Blaze": "#f0603a", "Tide": "#3c8ef0", "Verdant": "#4cb85a", "Volt": "#f2c232", "Frost": "#7fd8f0",
               "Stone": "#a8845a", "Gale": "#9bc7d8", "Brawl": "#c8503c", "Venom": "#a056c8", "Mind": "#f06aa8",
               "Spirit": "#8a7ae0", "Shadow": "#4a4466", "Metal": "#9aa6b4", "Radiant": "#ffd36a", "Ki": "#ff8a2a",
               "Cape": "#e03a4a", "Toon": "#222222", "Divine": "#e8c050", "Pixel": "#3cd07a", "Dread": "#5a6a4a",
               "Fright": "#b0203a"}
TYPE_FX = {
    "Blaze": ("a swirling burst of orange and red flame with flying embers", "a little flame wisp"),
    "Tide": ("a curling ocean wave that crashes and sprays foam and droplets", "a water droplet"),
    "Verdant": ("a whirl of green leaves, a lashing vine and a blooming flower burst", "a sprouting leaf"),
    "Volt": ("a jagged yellow lightning bolt that strikes and crackles into sparks", "a lightning bolt"),
    "Frost": ("icy shards forming a frost crystal that shatters into snowflakes", "a snowflake crystal"),
    "Stone": ("chunky boulders and pebbles slamming down with a dust cloud", "a rock"),
    "Gale": ("pale blue wind slices and a spinning mini tornado with swirling leaves", "a wind swirl"),
    "Brawl": ("a big impact punch star with speed lines and a shockwave ring", "a fist"),
    "Venom": ("bubbling purple poison splashing with toxic bubbles", "a poison bubble"),
    "Mind": ("pink psychic rings pulsing outward with sparkles and a glowing eye shape", "a glowing spiral"),
    "Spirit": ("violet ghost flames and floating paper charms circling, then bursting", "a ghost flame"),
    "Shadow": ("a dark purple-black shadow claw slash with smoky trails", "a crescent shadow"),
    "Metal": ("spinning steel gears and bright metal sparks from a grinding strike", "a gear"),
    "Radiant": ("a beam of golden light with prism rays and falling star sparkles", "a star"),
    "Ki": ("a golden-orange energy aura flare and a glowing palm-strike shockwave", "a ki flame"),
    "Cape": ("a heroic red-and-gold dash streak with a comic-book impact burst (no letters)", "a shield shape"),
    "Toon": ("a cartoon cream pie splat, a falling anvil bonk and bouncy stars (black and white with pops of color)", "a cartoon star"),
    "Divine": ("a sacred golden sunburst with laurel shapes and a halo ring", "a halo"),
    "Pixel": ("chunky green and white 8-bit pixel blocks exploding outward like a retro hit effect", "a pixel heart"),
    "Dread": ("a misty green fog claw swipe with glowing eyes in the mist", "a claw mark"),
    "Fright": ("a red flash jump-scare burst with a shadowy screaming-mask silhouette and film scratches (not gory)", "a cracked mask"),
}

# ---------------------------------------------------------------------------
# Prompt text blocks
# ---------------------------------------------------------------------------
STYLE_LOCK = """For this whole chat you are making art for my original monster-collecting RPG "Taleborn: The Six Realms". It must match the creature sprites we already made (detailed pixel art, crisp dark outlines).
Style rules for EVERY image:
- Detailed high-resolution pixel art, Game Boy Advance / DS era monster-RPG look, remastered for a 1920x1080 screen (clean pixel clusters, no blur, no painterly smudging, no 3D render look)
- Crisp dark outlines (dark plum, not pure black), 3-4 step shading, rich but limited palette
- Plain solid white background, unless the prompt asks for a full scene or a solid black background (so the background can be removed)
- No text, letters, numbers, logos or watermarks in the image (the game prints every word itself), unless the prompt asks for lettering
- Everything is an ORIGINAL design. Never copy an existing game, cartoon, comic or movie character, costume, emblem or logo, even when a description sounds like a famous trope
- Follow the grid layout in the prompt exactly: same-size cells, evenly spaced, nothing touching or crossing a cell edge
Reply "Ready" and wait for my first request."""

BASE = ("Detailed high-resolution pixel art game asset in the style of a Game Boy Advance / DS era monster-collecting RPG, "
        "matching the Taleborn creature sprites. ORIGINAL design, not a copy of any existing character, game or logo. "
        "Rich but limited palette (up to about 30 colors), crisp dark plum outline, 3-4 step shading, "
        "plain solid white background, no text, no letters, no numbers, no border, no watermark.")
BASE_BLACK = ("Detailed high-resolution pixel art game effect in the style of a Game Boy Advance / DS era monster-collecting RPG, "
              "matching the Taleborn creature sprites. ORIGINAL design. Bright glowing colors on a plain solid BLACK background "
              "(the game turns black into transparency and adds the glow), no text, no letters, no border, no watermark.")
BASE_SCENE = ("Detailed high-resolution pixel art scene in the style of a Game Boy Advance / DS era monster-collecting RPG, "
              "matching the Taleborn creature sprites. ORIGINAL design. Rich but limited palette, crisp dark outlines, "
              "3-4 step shading, clean pixel clusters, no blur. No characters or creatures unless asked, no text, no letters, "
              "no numbers, no UI, no border, no watermark.")
BASE_TILE = ("Detailed high-resolution pixel art TILESET sheet for a top-down monster-collecting RPG in the style of the "
             "Game Boy Advance / DS era, matching the Taleborn creature sprites. Seen from the classic high top-down 3/4 "
             "overhead camera (you see the tops of things and a little of their front). Rich but limited palette, crisp dark "
             "outlines on objects (ground tiles have no outlines), 3-4 step shading, no text, no letters, no characters. "
             "Lay everything out on an even square grid on a plain white background: every tile the same square size, "
             "a thin white gap between tiles, ground tiles must tile seamlessly with their neighbours.")
BASE_UI = ("Detailed high-resolution pixel art user-interface piece for a Game Boy Advance / DS era style monster-collecting RPG "
           "shown on a 1920x1080 screen, matching the Taleborn creature sprites. Theme: a magic storybook (cream paper, ink, "
           "gold trim, a little ribbon). Crisp dark plum outline, 3-4 step shading, flat clean shapes that stay readable. "
           "Plain solid white background around the piece, NO text, NO letters, NO numbers, NO icons unless asked "
           "(the game prints all words). Straight edges must be perfectly straight and the piece perfectly symmetrical "
           "unless told otherwise.")
ORIGINAL_NPC = ("If this character is a nod to a famous character type, keep only the general idea and invent everything else: "
                "a new outfit, new colors, a new hairstyle and new props, with no signature costume, emblem, logo or color combination "
                "of any existing character.")
WALK_1 = ("Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like "
          "the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body, "
          "readable at small size. GRID: 3 ROWS x 3 COLUMNS, every cell the same size and 2 wide by 3 tall, the character centered "
          "in each cell with the feet on the same baseline near the bottom of the cell. Row 1: facing DOWN (toward the viewer). "
          "Row 2: facing UP (back to the viewer). Row 3: facing LEFT (the game mirrors it to make RIGHT). Columns: (1) standing still, "
          "(2) walking, left foot forward, (3) walking, right foot forward. Same outfit, colors and size in every frame. "
          "No shadow under the feet (the game adds one).")
WALK_N = ("Overworld walking sprite sheet for a top-down monster-collecting RPG, seen from a high top-down 3/4 overhead camera like "
          "the classic handheld monster RPGs. Chunky proportions: big head (about one third of the body height), short body. "
          "GRID: {n} ROWS x 9 COLUMNS, ONE ROW PER CHARACTER, every cell the same size (2 wide by 3 tall), feet on the same "
          "baseline in every cell. Columns in this order: facing DOWN standing, DOWN step left foot, DOWN step right foot, "
          "facing UP standing, UP step left, UP step right, facing LEFT standing, LEFT step left, LEFT step right "
          "(the game mirrors LEFT to make RIGHT). No shadows. Keep each character's outfit identical across its row.")
PORTRAIT_1 = ("Dialogue portrait for the text box: head-and-shoulders bust, body turned 3/4 toward the RIGHT of the image "
              "(the portrait sits at the left end of the dialogue box and looks into it), eyes toward the viewer, clear readable "
              "face, chunky RPG proportions that match the overworld sprite. Fill most of a square, top of the head near the top "
              "edge, shoulders cut off by the bottom edge. Plain white background, no frame.")
PORTRAIT_3 = ("Dialogue portrait expression sheet: the SAME head-and-shoulders bust 3 times side by side in 3 equal square cells, "
              "body turned 3/4 toward the RIGHT, identical outfit, framing and size in all three; only the face and a small "
              "gesture change. Plain white background, no frames. Cells: (1) neutral, (2) {e2}, (3) {e3}.")
PORTRAIT_N = ("Dialogue portrait sheet: {n} DIFFERENT characters' head-and-shoulders busts side by side in {n} equal square cells, "
              "each turned 3/4 toward the RIGHT, eyes toward the viewer, same framing and size for all, plain white background, no frames.")
BATTLE_1 = ("Full-body trainer battle sprite: the whole character from head to feet, 3/4 front view turned toward the LEFT "
            "(they stand on the enemy side of the battle screen and face the player), a confident signature pose, "
            "chunky RPG proportions matching the overworld sprite, plain white background, no shadow.")
BATTLE_N = ("Full-body trainer battle sprite sheet: {n} DIFFERENT characters side by side in {n} equal tall cells, each from head "
            "to feet, 3/4 front view turned toward the LEFT, confident pose, same scale and the same foot baseline, plain white "
            "background, no shadows.")

# ---------------------------------------------------------------------------
# Small helpers
# ---------------------------------------------------------------------------
# Build notes ("*Built in the game ...*") describe code, not people or places. Keep them out of the prompts.
BUILD_NOTE = re.compile(r"^[>\s]*\**\s*Built in the game\b")
# Split text into sentences without breaking after a title such as "Dr." or "Mrs.".
SENT_SPLIT = re.compile(r"(?<!\bDr)(?<!\bMr)(?<!\bMs)(?<!\bMrs)(?<!\bSt)(?<!\bLt)(?<!\bSgt)(?<!\bJr)(?<!\bProf)(?<!\bCapt)(?<=[.!?])\s+")


# ---- the Redactor attack on the Library-Lab (owner 2026-12-03 fixes; shared with tools/ingame_art.py) ----
PROF_INKWELL_LOOK = ("Professor Odessa Inkwell (a WOMAN in her forties, never a man, no beard, no grey hair: tall and lanky, deep brown "
                     "skin, a huge cloud of black curls piled into a lopsided bun stabbed through with three pencils and a quill, round "
                     "gold-rimmed glasses slipping down her nose, ink smudges on her fingers and cheek, a long ink-blue scholar's coat "
                     "covered in yellow sticky notes over a cream turtleneck, hugging an armful of leather books)")
LAB_DEBRIS_LOOK = ("the room is wrecked: shattered glass shards glinting all over the floor, the desk and the book stand, bent and "
                   "snapped pieces of the brass dome frame lying on the tiles, toppled candle stands and lanterns, fallen books and "
                   "spilled scrolls, loose torn pages, splintered wood, dangling rope ends and cracked floor tiles; glass dust still "
                   "drifting in the sunbeams")
EDITOR_PEN_STAFF_LOOK = ("holding the giant red pen upright like a walking staff in his right hand with a natural, correct grip: palm "
                         "facing the pen, fingers wrapped around the front of the barrel and the thumb around the back, knuckles "
                         "toward the viewer, wrist straight; the gold nib points DOWN to the floor with one drop of red ink and the "
                         "gold cap end is at the top above his hand (never a backwards or twisted hand, never upside down)")
EDITOR_PEN_SLASH_LOOK = ("both gloved hands wrapped around the barrel of the giant red pen the right way, like gripping a sword: "
                         "thumbs on top, fingers curled underneath, the gold nib leading the slash and the gold cap end behind his "
                         "hands (never a backwards or twisted grip)")

def read(fname):
    with open(os.path.join(STORY, fname), encoding="utf-8") as f:
        return ["" if BUILD_NOTE.match(ln) else ln for ln in f.read().splitlines()]


def slug(s):
    s = s.lower().replace("&", "and").replace("'", "").replace("’", "")
    s = re.sub(r"[^a-z0-9]+", "_", s).strip("_")
    return s[:48] or "x"


def plain(s):
    s = re.sub(r"`([^`]*)`", r"\1", s)
    s = s.replace("**", "").replace("__", "")
    s = re.sub(r"(?<!\w)\*(?!\s)([^*]+?)\*(?!\w)", r"\1", s)
    s = s.replace("*", "")
    s = re.sub(r"\s+", " ", s).strip()
    return s


def clip(s, n):
    s = s.strip()
    if len(s) <= n:
        return s
    cut = s[:n]
    k = max(cut.rfind(". "), cut.rfind("; "))
    if k > n * 0.5:
        return cut[:k + 1]
    return cut.rsplit(" ", 1)[0] + "..."


def nice_name(upper):
    t = upper.title()
    t = re.sub(r"'S\b", "'s", t)
    t = re.sub(r"\bMc(\w)", lambda m: "Mc" + m.group(1).upper(), t)
    for a, b in (("Dr.", "Dr."), ("Mr.", "Mr."), ("Mrs.", "Mrs."), ("Lt.", "Lt."), ("Sgt.", "Sgt."), ("Jr.", "Jr."),
                 ("Dj ", "DJ "), ("Mc ", "MC "), ("Npc", "NPC"), ("Ii", "II")):
        t = t.replace(a, b)
    return t


def table_rows(lines):
    """Yield (line_no, header_cells, row_cells) for every markdown table row."""
    header = None
    for i, ln in enumerate(lines):
        s = ln.strip()
        if s.startswith("|") and s.endswith("|"):
            cells = [c.strip() for c in s.strip("|").split("|")]
            if header is None:
                header = cells
                continue
            if all(re.fullmatch(r":?-{2,}:?", c) for c in cells if c):
                continue
            yield i, header, cells
        else:
            header = None


def bolds(s):
    return [b.strip() for b in re.findall(r"\*\*([^*]+?)\*\*", s)]


CREATURES = set()
with open(os.path.join(ROOT, "creatures.csv"), encoding="utf-8") as _f:
    for _r in csv.DictReader(_f):
        CREATURES.add(_r["name"].upper())

# ---------------------------------------------------------------------------
# Prompt registry
# ---------------------------------------------------------------------------
PROMPTS = []   # dicts: sec, id, title, text, files [(id, category, realm, name, size, path)], note
SECTIONS = OrderedDict([
    ("0", "In the game now (make these first)"), ("1", "UI kit"), ("2", "Player (layered paper-doll)"), ("3", "NPCs and trainers"), ("4", "Tilesets"),
    ("5", "Buildings and props"), ("6", "Battle backgrounds"), ("7", "Items, badges and gear icons"),
    ("8", "Effects"), ("9", "World map, realm maps, Lorebook covers and credits"),
])


def add(sec, pid, title, text, files, note="", realm="ALL", group=""):
    PROMPTS.append(dict(sec=sec, id=pid, title=title, text=text.strip(), files=files, note=note, realm=realm, group=group))


def f1(fid, cat, realm, name, size, path):
    return (fid, cat, realm, name, size, path)


# ===========================================================================
# 1. UI KIT
# ===========================================================================
def build_ui():
    S = "1"
    ui = []  # (id, title, size, file, prompt, note)

    def u(pid, title, size, fname, desc, note="", cat="ui"):
        path = f"assets/ui/{pid}_{fname}.png"
        add(S, pid, title, f"{BASE_UI} {desc}", [f1(pid, cat, "ALL", title, size, path)], note=note, group="UI")

    u("UI-01", "Dialogue box (9-slice frame)", "1680 x 260 (9-slice, margins 48 px all sides)", "dialogue_box",
      "A wide rounded rectangle text box shaped like a page of thick cream storybook paper (#fffaf2) with a dark plum outer border "
      "about 8 px thick at final size, rounded corners, and a thin rose-pink inner line set in from the border. Tiny gold quill "
      "flourishes in the four corners only. The middle is plain, flat cream so text stays readable. Draw it wide (about 6.5 : 1). "
      "Corners and edges must be cleanly separable for 9-slice scaling: all decoration lives in the corners, the straight edges "
      "are plain and repeatable.",
      note="9-slice: left/right/top/bottom margin 48 px; the centre and edges stretch. Text area starts 60 px in from the left. "
           "In the game the box sits at x=120, y=780, 1680 x 260.")
    u("UI-02", "Name plate (9-slice)", "320 x 60 (9-slice, margins 24 / 18)", "name_plate",
      "A small rounded tab in dark plum (#3a2a48) with a thin gold edge line, like a bookmark ribbon tab sticking up from the top "
      "of a page. Plain flat middle for white text.",
      note="9-slice margins: 24 px left/right, 18 px top/bottom. Sits on the dialogue box's top edge, 40 px from its left.")
    u("UI-03", "Next-page arrow (bounce, 2 frames)", "2 frames of 48 x 48 (sheet 96 x 48)", "next_arrow",
      "Two frames side by side of a small downward-pointing triangle arrow in rose pink (#e0507a) with a tiny quill-nib shape, "
      "frame 2 a few pixels lower.")
    u("UI-04", "Choice menu frame (9-slice)", "480 x 400 (9-slice, margins 40 px)", "choice_menu",
      "A tall rounded cream paper panel with the same dark plum border and corner flourishes as the dialogue box, plain centre.",
      note="9-slice margins 40 px. Rows are 74 px tall; the highlight bar is UI-05.")
    u("UI-05", "Menu highlight bar (9-slice) and cursor", "bar 448 x 66 (9-slice 20 px); cursor 48 x 48", "menu_highlight",
      "Two pieces side by side: (1) a soft pink (#ffe0ec) rounded highlight bar with a slightly darker pink edge, plain middle; "
      "(2) a pointing cursor: a small quill pen pointing to the right, gold and plum.")
    u("UI-06", "List panel (9-slice) and scroll bar", "panel 1600 x 940 (9-slice 48 px); scroll bar 24 x 300 + thumb 24 x 64", "list_panel",
      "A big rounded cream paper panel like an open notebook page with faint blue ruled lines in the middle (very faint so text "
      "stays readable), dark plum border, a red ribbon bookmark hanging from the top-right corner. Next to it: a thin vertical "
      "scroll track and a separate rounded scroll thumb shaped like a small ink drop.",
      note="Used for the Echoes list, Bag, Lorebook list, Wardrobe and Save screens.")
    u("UI-07", "Buttons: normal, hover, pressed (9-slice)", "3 states of 400 x 80 (9-slice 28 px)", "buttons",
      "Three rounded pill buttons stacked vertically, same size: (1) normal: cream with plum border; (2) hover: warm pink "
      "(#e0507a) with a thin gold inner line and a soft glow; (3) pressed: darker pink, shifted 4 px down, inner shadow at the top. "
      "Plain middles for text.")
    u("UI-08", "Small round icon buttons", "6 icons of 96 x 96", "round_buttons",
      "Six round badge buttons in a row with simple symbols and no letters: back arrow, close X, menu (three lines), gear cog "
      "(options), a little book (Lorebook), a bag. Cream face, plum outline, gold rim.")
    u("UI-09", "HP and EXP bar frames + fills", "HP frame 404 x 36, HP fill 320 x 24 (green/yellow/red), EXP frame 320 x 8 + fill", "bars",
      "A sheet of bar pieces on white: (1) a long dark plum (#3a2a48) rounded HP bar holder with a small empty plate on its left end "
      "(the game prints HP there), (2) three separate rounded fill strips of the same length: green (#4cc86a), yellow (#f2c232), "
      "red (#ef4a4a), each with a light top highlight line, (3) a very thin rounded EXP holder and a thin blue (#5aa8f0) fill strip. "
      "Fill strips have flat ends so the game can crop them.",
      note="Fills are cropped from the right by the game. In battle: HP fill 320 x 24, EXP 320 x 8.")
    u("UI-10", "Battle status boxes (enemy and player)", "enemy 640 x 130, player 640 x 170 (9-slice 32 px)", "battle_hp_boxes",
      "Two rounded cream info panels with plum borders and a small torn-page corner on one side: a shorter one for the enemy "
      "and a taller one for the player's Echo. Plain flat areas for the name, level, HP bar and type badges.",
      note="Enemy box top-left of the screen, player box lower right, above the command box.")
    u("UI-11", "Battle command grid (4 cells) and move cells", "cell 820 x 104 (9-slice 18 px) in normal and selected states", "battle_commands",
      "Two wide rounded rectangle cells stacked: (1) normal: warm grey-cream (#f4eee6) with a light tan border; (2) selected: pink "
      "(#ffe0ec) with a thick rose border (#e0507a) and a tiny gold sparkle in the corner. Plain middles. The game lays out a 2 x 2 "
      "grid of them for Fight / Echoes / Bag / Run and the 4 moves.")
    u("UI-12", "Bond hearts and Echo ball markers", "heart 40 x 40 (full, half, empty); party pips 32 x 32 (healthy, hurt, fainted, empty)", "bond_party_pips",
      "A row of small icons: three hearts (full red-pink, half, empty outline) and four tiny round party pips shaped like ink drops "
      "(full color, cracked, grey with an X shape, empty ring).")
    u("UI-13", "Party slot panels", "6 slots of 760 x 150 (normal, selected, fainted)", "party_slots",
      "Three rounded wide card panels stacked: normal cream card, selected pink card with gold edge, fainted card in faded grey. "
      "Each has an empty round space on the left for the Echo icon and plain space for text and an HP bar.")
    u("UI-14", "Lorebook page layout", "1600 x 940 (left page + right page)", "lorebook_pages",
      "An open magic book seen straight on, filling the image: two cream pages with a gold-edged spine down the middle, little "
      "corner flourishes, a blank framed window on the left page for the Echo art, empty ruled areas on the right page for the "
      "entry text, and six colored ribbon tabs on the right edge (pink, red, black-and-white, gold, green, dark blue) plus a "
      "seventh tab that is blank and locked with a tiny padlock. No writing on the pages.")
    u("UI-15", "Lorebook markers", "6 icons of 64 x 64", "lorebook_markers",
      "Six small icons in a row: seen (an open eye made of ink), Inscribed (a quill tick inside a circle), shiny (a sparkle star), "
      "Sovereign (a tiny crown seal), Paragon (an egg with a star), locked (a padlock).")
    u("UI-16", "Shop screen panels", "item list 1000 x 820 (9-slice 40); price tag 220 x 64; coin icon 48 x 48", "shop",
      "A shop counter panel: a wooden-framed cream list board with a small striped awning across the top edge, a separate "
      "price tag shape (a little paper tag with a string hole), and a gold coin icon stamped with a quill (no letters).")
    u("UI-17", "Wardrobe screen", "background 1920 x 1080; 6 slot frames of 140 x 140; mirror frame 640 x 760", "wardrobe",
      "A cozy dressing-room screen background: a tall wooden standing mirror frame on the left (the mirror glass is plain pale blue "
      "so the game can draw the player inside), a coat rack and fabric bolts at the edges, cream wallpaper with tiny quill pattern. "
      "Below it, separately on white, six square slot frames with faint grey hint symbols: hat, shirt, pants, shoe, necklace charm, backpack.",
      note="The player preview is drawn in the mirror at 5x. Slot order: Head, Top, Bottom, Shoes, Accessory, Back.")
    u("UI-18", "Character creator panels", "preview frame 640 x 760; option row 960 x 78 (normal + selected, 9-slice 22); arrows 64 x 64; swatch ring 48 x 48", "creator",
      "Pieces for the 'Create your Echoweaver' screen: a tall cream preview card with a soft spotlight circle on the floor, two option "
      "row bars (normal cream, selected dark plum with gold edge), left and right chevron arrow buttons, and a round color swatch "
      "ring (the game fills its middle).",
      note="Rows: Body, Skin tone, Hair style, Hair color, Eye color, Shirt, Pants, Shoes. The background is UI-19.")
    u("UI-19", "Character creator background", "1920 x 1080", "creator_bg",
      "A soft gradient storybook backdrop from pink (#ffe6f0) at the top to pale blue (#dcecff) at the bottom, with faint floating "
      "paper pages, quills and sparkles around the edges, the middle kept calm and empty. Full image, no white border.")
    u("UI-20", "Rune Ring (catch minigame)", "ring 520 x 520; needle 40 x 240; target zone arc; 3 success marks 60 x 60; miss splat 200 x 200", "rune_ring",
      "The pieces of a capture minigame on white, separated: (1) a big circular ring of glowing ink runes (abstract rune shapes, not "
      "real letters), dark plum with gold glow, the centre empty; (2) a separate needle shaped like a long quill pen; (3) a separate "
      "glowing curved arc segment (a quarter of the ring) in bright gold for the target zone; (4) three round success marks: "
      "empty socket, glowing filled gold; (5) a black ink splat for a miss.",
      note="In battle the ring is centred at (960, 380) with radius 230. The game rotates the needle and the zone.")
    for i, t in enumerate(TYPES, 1):
        pass
    u("UI-21", "Type badges (21, blank)", "21 badges of 120 x 36 (sheet 7 x 3)", "type_badges",
      "A 7 x 3 grid of 21 identical rounded pill badges, each a flat colored pill with a slightly darker outline, a thin light "
      "highlight along the top and a tiny symbol on the LEFT end only (no letters, the game prints the type name). Row 1: "
      + ", ".join(f"{t} {TYPE_COLORS[t]} ({TYPE_FX[t][1]})" for t in TYPES[:7]) + ". Row 2: "
      + ", ".join(f"{t} {TYPE_COLORS[t]} ({TYPE_FX[t][1]})" for t in TYPES[7:14]) + ". Row 3: "
      + ", ".join(f"{t} {TYPE_COLORS[t]} ({TYPE_FX[t][1]})" for t in TYPES[14:]) + ".",
      note="Claude slices this into assets/ui/types/<type>.png. Toon is near-black with a white symbol.")
    u("UI-22", "Status condition badges (blank)", "9 badges of 120 x 36", "status_badges",
      "Nine small rounded pill badges in a row, each a flat color with a tiny symbol on the left, no letters: Burn (orange, flame), "
      "Freeze (ice blue, snowflake), Paralysis (yellow, zigzag), Poison (purple, bubble), Sleep (navy, crescent moon), Confusion "
      "(pink, swirl), Fear (dark red, cracked mask), Sanity (teal, spiral eye), Fainted (grey, X-shaped quill marks).")
    u("UI-23", "Cursors and arrows", "8 icons of 64 x 64", "cursors",
      "Eight small UI icons in a row: a quill pointer cursor, a hand pointer, up arrow, down arrow, left chevron, right chevron, a "
      "small 'talk' speech-bubble marker (empty bubble), and a little exclamation-mark-free alert sparkle.")
    u("UI-24", "Pause menu panel", "520 x 760 (9-slice 40) + 6 menu icons of 72 x 72", "pause_menu",
      "A tall cream page panel with a ribbon at the top, plus six separate icons in a row with no letters: Echoes (a paw print in "
      "an ink drop), Bag (a satchel), Wardrobe (a coat hanger), Lorebook (a glowing book), Save (a feather quill over a page), "
      "Close (a closing book).")
    u("UI-25", "Hero / Villain meter (Capeworth)", "560 x 64 bar + 2 end icons of 64 x 64 + marker 32 x 48", "align_meter",
      "A horizontal meter bar with a gradient from heroic sky blue on the left to villain purple-green on the right, comic halftone "
      "dots, a shield icon for the left end and a grinning mask icon for the right end (original designs, no famous emblems), "
      "and a small arrow marker.")
    u("UI-26", "Redemption bar (Capeworth reform)", "320 x 24 fill + 404 x 36 holder", "redemption_bar",
      "A bar holder like the HP bar but with comic-book star bursts at the ends, plus a separate golden-white fill strip with "
      "halftone sparkle.")
    u("UI-27", "High Score overlay (Respawn Reach)", "1920 x 1080 frame overlay + 8 digit cells of 64 x 96", "high_score",
      "An arcade cabinet bezel frame around the edge of the screen with neon pink and cyan lights and chunky pixel corners, the "
      "middle completely empty (pure white so the game can cut it out), plus separately a row of blank glowing score digit cells "
      "(empty rectangles, no numbers).")
    u("UI-28", "Evidence Lens viewfinder (Hollowmere)", "1920 x 1080 overlay + shutter frames 4 x 480 x 270", "evidence_lens",
      "An old film camera viewfinder overlay: dark rounded vignette edges, thin white corner brackets, a centre focus circle, "
      "a little film counter area (no numbers). The middle is fully empty white so the game can see through it. Separately, "
      "four small frames of a shutter iris closing.")
    u("UI-29", "Riddle stone tablet (Pantheos)", "1200 x 700 (9-slice 80)", "riddle_tablet",
      "A wide carved marble tablet with gold-leaf border patterns mixing laurel, lotus and knotwork motifs respectfully, a flat "
      "smooth middle for the riddle text.")
    u("UI-30", "Lantern oil meter and scare flash (Midnight Marquee)", "meter 120 x 360 + flame 3 frames 64 x 64; scare frame 1920 x 1080", "lantern_meter",
      "A tall glass lantern-shaped meter (empty glass in the middle so the game draws the oil level) with a brass frame, three "
      "small flame frames for the top, and separately a full-screen red-black jump-scare flash frame with film scratches around "
      "the edges and an empty centre. Spooky-fun, not gory.")
    u("UI-31", "Chapter Seals case", "1600 x 940", "seals_case",
      "An open velvet-lined book case seen straight on: the left page has 24 round empty badge sockets in 6 rows of 4 (one row per "
      "realm, each row trimmed in that realm's color: pink, red, black-and-white, gold, green, dark blue); the right page has 4 "
      "ticket-shaped sockets and one larger film-reel-shaped socket, all empty.")
    u("UI-32", "Pageturner device (phone)", "620 x 920 device + 3 call-screen states", "pageturner",
      "The player's phone, the Pageturner: a little device shaped like a thick open book page standing upright, cream and gold "
      "with a ribbon strap, a screen window in the middle (plain pale blue, empty), three small round buttons below. Next to it: "
      "the same device ringing (wobble lines and a glowing edge), and a small 64 x 64 icon version.",
      note="The call portrait of the caller is drawn into the screen window.")
    u("UI-33", "Save / load slot cards", "3 states of 1200 x 200 (9-slice 40)", "save_slots",
      "Three rounded wide save-file cards: empty (dashed outline), filled (cream with a tiny wax seal on the left), selected "
      "(pink with gold edge). Plain areas for text.")
    u("UI-34", "Options sliders and toggles", "slider 600 x 40 + knob 48 x 48; toggle 120 x 60 on/off", "options",
      "A slider track like a ruler with a round ink-drop knob, and a two-state toggle switch (off: grey, on: pink with a sparkle).")
    u("UI-35", "Notice banner (area name)", "900 x 120 (9-slice 60 / 30)", "area_banner",
      "A ribbon banner like a bookmark ribbon with folded ends, deep plum with gold edges, plain middle for the area name.")
    u("UI-36", "Item get / reward burst", "720 x 720", "reward_burst",
      "A soft radiating burst of golden light rays and little paper confetti around an empty circle in the middle (the item is "
      "drawn there).")
    u("UI-37", "Title logo emblem (no letters)", "1400 x 900", "title_emblem",
      "The game's title emblem with NO letters: a magic open book floating and glowing, pages fanning, six glowing realm symbols "
      "rising from it in an arc (a cherry blossom, a comic-book star burst, a cartoon white-gloved hand shape that is not any famous "
      "character, a golden laurel sun, a green pixel heart, a dark-blue foggy moon over pines), a giant quill feather behind the book, "
      "and very faintly in clouds above the arc a hidden seventh symbol: a small red film reel. Empty space under the book where "
      "the game will place the TALEBORN letters.")
    u("UI-38", "Title logo letters 'TALEBORN'", "1400 x 360", "title_letters",
      "EXCEPTION to the no-text rule: custom pixel-art lettering of exactly the word TALEBORN (T-A-L-E-B-O-R-N, 8 letters, check the "
      "spelling) in chunky storybook letters, cream with a thick dark plum outline, gold inner shading, the O drawn as an ink drop, "
      "a little quill tail on the N. Only that one word, nothing else.",
      note="The subtitle 'The Six Realms' / 'The Seven Realms' is printed by the game font so it can change after the credits.")
    u("UI-39", "Title screen background", "1920 x 1080", "title_bg",
      f"{BASE_SCENE} Title screen backdrop: a wide sky above a hexagon of six floating storybook islands (one per realm: pink "
      "cherry blossoms, a comic city, a black-and-white cartoon hill fading into color, golden temples, green pixel hills, foggy "
      "blue pines), the Prologue Village meadow in the foreground, storm clouds at the very top with a faint red glow. Keep the "
      "upper middle calm for the logo.", cat="ui_scene")
    u("UI-40", "Loading and page-turn transition", "1920 x 1080 x 6 frames (page turn) + spinner 6 x 96 x 96", "page_turn",
      "Six frames in a 3 x 2 grid of a giant book page turning across the screen from right to left (cream paper with a soft shadow), "
      "and separately a small loading spinner: a quill drawing a circle, six frames in a row.",
      note="Used between maps and when entering battles.")
    u("UI-41", "Battle intro swipe", "1920 x 1080 x 4 frames", "battle_swipe",
      "Four frames of an ink-splash wipe: black ink splashes in from the left and covers the screen, with a few gold sparkles.")
    u("UI-42", "Trainer card", "1200 x 760 (9-slice 60)", "trainer_card",
      "A Echoweaver ID card: cream card with a ribbon band, an empty portrait window on the left, empty lines for text on the right, "
      "and a row of 6 small empty badge sockets at the bottom.")
    u("UI-43", "Emote bubbles (overworld)", "8 bubbles of 96 x 96", "emotes",
      "Eight small speech bubbles that pop over a character's head: exclamation shape made of a quill stroke (no letters), question "
      "curl, three dots, heart, music note, anger vein, sweat drop, light-bulb idea.")
    u("UI-44", "Textbox portrait frame", "560 x 560 (9-slice 40)", "portrait_frame",
      "A square portrait frame like a framed picture on a book page: cream mat, thin gold frame, plum outline, empty middle.",
      note="The 512 x 512 NPC portraits sit inside it, at the left end of the dialogue box.")
    u("UI-45", "Map screen frame and pins", "frame 1920 x 1080 overlay; pins 64 x 64 (you are here, town, route, dungeon, locked)", "map_pins",
      "A parchment map border overlay (edges only, middle pure white) with torn edges and a compass rose in one corner, plus five "
      "separate map pins: a glowing quill 'you are here' marker, a house pin, a path dot, a cave pin, a padlocked pin.")
    # Starter picker cards (owner 2026-12-03: the card backgrounds should be more than plain rectangles).
    # One card per element; the game (game/js/cards.js) draws the pedestal, glow, name plate and words on top.
    u("UI-46", "Starter picker card: Fire", "480 x 720", "card_fire",
      "A tall trading-card style background for choosing a partner Echo (portrait, 2 : 3). Shape: a card with small scooped "
      "(inward-curved) corners, a thick dark plum outer border, a thin glowing inner trim line set in from the border, and a small "
      "diamond gem in each corner and one at the top middle. Inside the frame, a full painted scene: deep ember red at the top fading to bright orange at the bottom, glowing embers and sparks drifting up, soft flame tongues licking along the bottom edge, warm sun-ray burst behind the middle. Keep the middle "
      "of the card open and a bit brighter, with a round stone pedestal top (an oval, seen from slightly above) about one third "
      "of the way up from the bottom where the creature will stand. Leave the bottom quarter calmer and darker for a name plate. "
      "No creature, no name plate, no text. Clean smooth lines, not pixelated.",
      cat="ui_card", note="Drawn by game/js/cards.js in both starter pickers (the Professor's trio and Grandpa's six pages).")
    u("UI-47", "Starter picker card: Water", "480 x 720", "card_water",
      "A tall trading-card style background for choosing a partner Echo (portrait, 2 : 3). Shape: a card with small scooped "
      "(inward-curved) corners, a thick dark plum outer border, a thin glowing inner trim line set in from the border, and a small "
      "diamond gem in each corner and one at the top middle. Inside the frame, a full painted scene: deep ocean blue at the top fading to bright aqua, slanted light rays from the top, round bubbles rising, layered rolling waves along the bottom edge. Keep the middle "
      "of the card open and a bit brighter, with a round stone pedestal top (an oval, seen from slightly above) about one third "
      "of the way up from the bottom where the creature will stand. Leave the bottom quarter calmer and darker for a name plate. "
      "No creature, no name plate, no text. Clean smooth lines, not pixelated.",
      cat="ui_card", note="Drawn by game/js/cards.js in both starter pickers (the Professor's trio and Grandpa's six pages).")
    u("UI-48", "Starter picker card: Grass", "480 x 720", "card_grass",
      "A tall trading-card style background for choosing a partner Echo (portrait, 2 : 3). Shape: a card with small scooped "
      "(inward-curved) corners, a thick dark plum outer border, a thin glowing inner trim line set in from the border, and a small "
      "diamond gem in each corner and one at the top middle. Inside the frame, a full painted scene: deep forest green fading to fresh leaf green, little leaves drifting down, soft rolling hills and a fringe of grass blades along the bottom edge. Keep the middle "
      "of the card open and a bit brighter, with a round stone pedestal top (an oval, seen from slightly above) about one third "
      "of the way up from the bottom where the creature will stand. Leave the bottom quarter calmer and darker for a name plate. "
      "No creature, no name plate, no text. Clean smooth lines, not pixelated.",
      cat="ui_card", note="Drawn by game/js/cards.js in both starter pickers (the Professor's trio and Grandpa's six pages).")
    u("UI-49", "Starter picker card: Mystery (???)", "480 x 720", "card_mystery",
      "A tall trading-card style background for choosing a partner Echo (portrait, 2 : 3). Shape: a card with small scooped "
      "(inward-curved) corners, a thick dark plum outer border, a thin glowing inner trim line set in from the border, and a small "
      "diamond gem in each corner and one at the top middle. Inside the frame, a full painted scene: deep purple night fading to violet, a swirl of tiny pale-yellow stars, two small zigzag lightning crackles, a few faint lavender question-mark-shaped curls (shapes only, no real letters). Keep the middle "
      "of the card open and a bit brighter, with a round stone pedestal top (an oval, seen from slightly above) about one third "
      "of the way up from the bottom where the creature will stand. Leave the bottom quarter calmer and darker for a name plate. "
      "No creature, no name plate, no text. Clean smooth lines, not pixelated.",
      cat="ui_card", note="Drawn by game/js/cards.js in both starter pickers (the Professor's trio and Grandpa's six pages).")
    u("UI-50", "Starter picker card: Ki (Sakuraden)", "480 x 720", "card_ki",
      "A tall trading-card style background for choosing a partner Echo (portrait, 2 : 3). Shape: a card with small scooped "
      "(inward-curved) corners, a thick dark plum outer border, a thin glowing inner trim line set in from the border, and a small "
      "diamond gem in each corner and one at the top middle. Inside the frame, a full painted scene: plum to rose pink, a big soft rising sun glow behind the middle, cherry-blossom petals drifting, dark mountain silhouettes along the bottom. Keep the middle "
      "of the card open and a bit brighter, with a round stone pedestal top (an oval, seen from slightly above) about one third "
      "of the way up from the bottom where the creature will stand. Leave the bottom quarter calmer and darker for a name plate. "
      "No creature, no name plate, no text. Clean smooth lines, not pixelated.",
      cat="ui_card", note="Drawn by game/js/cards.js in both starter pickers (the Professor's trio and Grandpa's six pages).")
    u("UI-51", "Starter picker card: Cape (Capeworth)", "480 x 720", "card_cape",
      "A tall trading-card style background for choosing a partner Echo (portrait, 2 : 3). Shape: a card with small scooped "
      "(inward-curved) corners, a thick dark plum outer border, a thin glowing inner trim line set in from the border, and a small "
      "diamond gem in each corner and one at the top middle. Inside the frame, a full painted scene: comic-book navy to hero red, a yellow comic burst of rays behind the middle, halftone dots getting bigger toward the bottom, a few white speed lines. Keep the middle "
      "of the card open and a bit brighter, with a round stone pedestal top (an oval, seen from slightly above) about one third "
      "of the way up from the bottom where the creature will stand. Leave the bottom quarter calmer and darker for a name plate. "
      "No creature, no name plate, no text. Clean smooth lines, not pixelated.",
      cat="ui_card", note="Drawn by game/js/cards.js in both starter pickers (the Professor's trio and Grandpa's six pages).")
    u("UI-52", "Starter picker card: Toon (Toonvale)", "480 x 720", "card_toon",
      "A tall trading-card style background for choosing a partner Echo (portrait, 2 : 3). Shape: a card with small scooped "
      "(inward-curved) corners, a thick dark plum outer border, a thin glowing inner trim line set in from the border, and a small "
      "diamond gem in each corner and one at the top middle. Inside the frame, a full painted scene: old black-and-white cartoon film: dark grey with a bright spotlight glow in the middle, film-strip sprocket holes running down the left and right edges, faint film scratches. Keep the middle "
      "of the card open and a bit brighter, with a round stone pedestal top (an oval, seen from slightly above) about one third "
      "of the way up from the bottom where the creature will stand. Leave the bottom quarter calmer and darker for a name plate. "
      "No creature, no name plate, no text. Clean smooth lines, not pixelated.",
      cat="ui_card", note="Drawn by game/js/cards.js in both starter pickers (the Professor's trio and Grandpa's six pages).")
    u("UI-53", "Starter picker card: Divine (Pantheos)", "480 x 720", "card_divine",
      "A tall trading-card style background for choosing a partner Echo (portrait, 2 : 3). Shape: a card with small scooped "
      "(inward-curved) corners, a thick dark plum outer border, a thin glowing inner trim line set in from the border, and a small "
      "diamond gem in each corner and one at the top middle. Inside the frame, a full painted scene: sky blue fading to warm gold, holy light rays from the top, small golden motes, fluffy white clouds along the bottom. Keep the middle "
      "of the card open and a bit brighter, with a round stone pedestal top (an oval, seen from slightly above) about one third "
      "of the way up from the bottom where the creature will stand. Leave the bottom quarter calmer and darker for a name plate. "
      "No creature, no name plate, no text. Clean smooth lines, not pixelated.",
      cat="ui_card", note="Drawn by game/js/cards.js in both starter pickers (the Professor's trio and Grandpa's six pages).")
    u("UI-54", "Starter picker card: Pixel (Respawn Reach)", "480 x 720", "card_pixel",
      "A tall trading-card style background for choosing a partner Echo (portrait, 2 : 3). Shape: a card with small scooped "
      "(inward-curved) corners, a thick dark plum outer border, a thin glowing inner trim line set in from the border, and a small "
      "diamond gem in each corner and one at the top middle. Inside the frame, a full painted scene: dark navy fading to teal green, a faint square grid, stepped blocky green hills along the bottom, a few floating green and yellow square pixels. Keep the middle "
      "of the card open and a bit brighter, with a round stone pedestal top (an oval, seen from slightly above) about one third "
      "of the way up from the bottom where the creature will stand. Leave the bottom quarter calmer and darker for a name plate. "
      "No creature, no name plate, no text. Clean smooth lines, not pixelated.",
      cat="ui_card", note="Drawn by game/js/cards.js in both starter pickers (the Professor's trio and Grandpa's six pages).")
    u("UI-55", "Starter picker card: Dread (Hollowmere)", "480 x 720", "card_dread",
      "A tall trading-card style background for choosing a partner Echo (portrait, 2 : 3). Shape: a card with small scooped "
      "(inward-curved) corners, a thick dark plum outer border, a thin glowing inner trim line set in from the border, and a small "
      "diamond gem in each corner and one at the top middle. Inside the frame, a full painted scene: near-black green fading to misty grey-green, dark pine tree silhouettes along the bottom, soft drifting fog, a few glowing yellow-green fireflies. Keep the middle "
      "of the card open and a bit brighter, with a round stone pedestal top (an oval, seen from slightly above) about one third "
      "of the way up from the bottom where the creature will stand. Leave the bottom quarter calmer and darker for a name plate. "
      "No creature, no name plate, no text. Clean smooth lines, not pixelated.",
      cat="ui_card", note="Drawn by game/js/cards.js in both starter pickers (the Professor's trio and Grandpa's six pages).")


# ===========================================================================
# 2. PLAYER (layered paper-doll)
# ===========================================================================
PLAYER_RULES = f"""**How the player layers work (read once before making any PLY prompt).**

* **One body, tinted.** Players pick 3 bodies, 7 skin tones, 8 hair styles, 8 hair colors, 6 eye colors and shirt/pants/shoe colors
  (see `game/js/style.js`). Drawing every combination is impossible, so the player is a paper doll: separate transparent layers that
  stack. **Approach chosen:** ONE neutral-grey Classic body is drawn. The game tints it with the chosen skin tone (multiply), and
  hair, eye irises, shirt, pants and shoes are drawn in neutral grey and tinted the same way. **Slim and Sturdy are not drawn
  separately:** Claude's script makes them from Classic by squeezing (x 0.86) or widening (x 1.16) everything below the chin
  around the centre line, exactly like the game code does now. The same squeeze is applied to every clothing and gear layer,
  so every layer fits all three bodies.
* **Neutral grey means:** light grey #d8d8d8 for the lit side, #b4b4b4 mid, #8c8c8c shade, #646464 deep shade, outline dark plum #2a2030.
  No color at all in tinted layers. Gear layers are drawn in their real colors (they are not tinted; dyes are a hue shift in code).
* **Fixed canvases (final size, after Claude's processing):**
  * Overworld frame **{FRAME_W} x {FRAME_H} px**; walking sheet = 3 rows (down, up, left) x 3 columns (stand, step L, step R) =
    **{FRAME_W*3} x {FRAME_H*3} px**. Right = mirrored left.
  * Anchors in every overworld frame: body centre line **x = 64**; feet baseline **y = 184**; head centre **(64, 58)**, head about 68 px wide;
    chin **y = 92**; shoulders **y = 100**; waist **y = 132**; knees **y = 160**. Walking frames bob the whole body up 4 px on steps.
  * Battle / menu pose (used in the Wardrobe mirror, the character creator, the trainer card and the battle intro):
    **{BATTLE_W} x {BATTLE_H} px**, 3/4 front view facing right, standing, arms relaxed. Anchors: centre **x = 256**, feet **y = 740**,
    head centre **(256, 175)**, chin **y = 265**, shoulders **y = 300**, waist **y = 450**, knees **y = 590**.
* **Stacking order (back to front):** Back gear (behind, when facing down or left) → hair-back part (long, braids, ponytail) →
  body (tinted skin) → eyes → pants/bottom → shoes → shirt/top → accessory → hair-front → head gear → back gear when facing up
  (in front). Each layer prompt says which part it is.
* **How ChatGPT keeps the layers lined up:** after the body (PLY-BODY-01-W / -P) is approved, Claude makes two GUIDE images,
  `PLY-GUIDE-W.png` and `PLY-GUIDE-P.png`: the approved body filled flat chroma green (#00ff00) with thin magenta cell lines.
  **Every other PLY prompt is an image EDIT: upload the matching guide first**, then paste the prompt. ChatGPT draws only the new
  layer on top of the green body and leaves the green and the cell lines untouched. Claude's script finds the green body in
  each cell, shifts the drawing so the green lines up with the master body pixel-for-pixel, then deletes the green, leaving a
  perfectly aligned transparent layer. If a layer drifts, ask: *"Redo it on the guide, keep the green body exactly where it is."*
* **Clean lines (owner 2026-12-01):** every player layer needs clean, smooth, even outlines with no stair-step jaggies, no stray
  pixels and no green left from the guide; the pose is shown big in the character creator. After installing a layer Claude runs
  `python3 tools/clean_player_art.py`, which removes guide green, anti-aliases the edges and adds the small nose to the body.
* **No hat to start (owner 2026-12-01):** a new Echoweaver starts bareheaded. The Echoweaver Cap is in the Wardrobe from the start
  but is not worn until the player puts it on.
* Files: `assets/player/<ID>.png` (overworld sheet) and `assets/player/<ID>_pose.png` (battle/menu pose); Claude adds
  `_slim` / `_sturdy` versions."""

HAIR = [("short", "Short", "short neat hair with a soft side-swept fringe"),
        ("spiky", "Spiky", "spiky hair with 5 chunky upward points (rounded and friendly, not one famous hero's flame shape)"),
        ("long", "Long", "long straight hair falling past the shoulders, split into a part behind the head (back layer) and the fringe (front layer)"),
        ("ponytail", "Ponytail", "hair pulled back into a high bouncy ponytail with a small fringe"),
        ("buns", "Twin buns", "two round buns on top of the head with a short fringe"),
        ("curly", "Curly", "big soft curly hair, rounded puffy shape"),
        ("braids", "Braids", "two long braids hanging over the shoulders (back layer) and a short fringe (front layer)"),
        ("buzz", "Buzz", "very short buzz cut that hugs the head")]


def build_player(gear_all):
    S = "2"
    add(S, "PLY-BODY-01-W", "Classic body base, overworld walking sheet",
        f"{WALK_1} Character: a neutral-grey base kid body for a character creator (no hair, no clothes worn on top yet): a round head "
        "with simple ears, a small simple nose (a short soft curve just below eye level in the front views, a gentle bump in the side "
        "view, none from the back), a small friendly mouth, NO eyes (the eyes are a separate layer; leave smooth skin where they go), short "
        "neck, simple arms and hands, legs, and a plain fitted sleeveless top and shorts in the SAME grey as the skin so the "
        "silhouette stays clean. Bare feet. Colors: ONLY neutral greys (#d8d8d8 light, #b4b4b4 mid, #8c8c8c shade) with a dark "
        "plum outline, so the game can tint it to any skin tone. Friendly, gender-neutral proportions, about 10 to 12 years old. "
        "Clean, smooth, even outlines with no stair-step jaggies or stray pixels, and NO hat (the player starts bareheaded).",
        [f1("PLY-BODY-01-W", "player_layer", "ALL", "Classic body (tinted to 7 skin tones; slim and sturdy derived)",
            f"{FRAME_W*3} x {FRAME_H*3} (9 frames of {FRAME_W} x {FRAME_H})", "assets/player/PLY-BODY-01-W.png")],
        note="Make this first and get it approved. Claude builds PLY-GUIDE-W from it.", group="Body")
    add(S, "PLY-BODY-01-P", "Classic body base, battle/menu pose",
        f"{BASE} Full-body character-creator base pose: the same neutral-grey kid body as PLY-BODY-01-W (round head, ears, a small "
        "simple nose, small mouth, NO eyes, plain fitted sleeveless top and shorts in the same grey, bare feet), standing in a relaxed 3/4 front view "
        "turned toward the RIGHT, arms slightly away from the body so sleeves can be drawn over them, feet slightly apart. Only "
        "neutral greys and a dark plum outline. Clean, smooth, even outlines with no stair-step jaggies (this pose is shown big in "
        "the character creator), no hat. Tall image, about 2 : 3, the figure filling the height.",
        [f1("PLY-BODY-01-P", "player_layer", "ALL", "Classic body pose", f"{BATTLE_W} x {BATTLE_H}", "assets/player/PLY-BODY-01-W_pose.png")],
        note="Upload PLY-BODY-01-W first so ChatGPT matches it. Claude builds PLY-GUIDE-P from it.", group="Body")
    guide_w = "EDIT of the uploaded guide image PLY-GUIDE-W (3 x 3 cells, a flat green body in every cell). Keep the image size, the cells and the green body exactly where they are. Draw ONLY the following on top of the green body in every one of the 9 frames, matching each frame's direction and step:"
    guide_p = "EDIT of the uploaded guide image PLY-GUIDE-P (one flat green body in the battle/menu pose). Keep the image size and the green body exactly where it is. Draw ONLY the following on top of it:"
    gray = "Draw it ONLY in neutral greys (#d8d8d8, #b4b4b4, #8c8c8c, #646464) with a dark plum outline, no other colors, so the game can tint it. "

    def layer(pid, title, what, colored=False, note="", group=""):
        tint = "" if colored else gray
        add(S, pid + "-W", title + ", overworld layer", f"{BASE} {guide_w} {what} {tint}Leave everything else untouched.",
            [f1(pid + "-W", "player_layer", "ALL", title, f"{FRAME_W*3} x {FRAME_H*3}", f"assets/player/{pid}-W.png")], note=note, group=group)
        add(S, pid + "-P", title + ", pose layer", f"{BASE} {guide_p} {what} {tint}Leave everything else untouched.",
            [f1(pid + "-P", "player_layer", "ALL", title + " (pose)", f"{BATTLE_W} x {BATTLE_H}", f"assets/player/{pid}-W_pose.png")], note=note, group=group)

    layer("PLY-EYES-01", "Eyes", "a pair of friendly eyes on the face (none in the UP-facing row; one eye toward the front in the LEFT row): "
          "pure white eye whites, dark plum lashes/outline and a round iris in mid grey #8c8c8c with a white shine dot. Eyebrows in dark grey.",
          note="Only the iris grey is tinted (6 eye colors); the whites stay white.", group="Face")
    for k, (hid, hname, hdesc) in enumerate(HAIR, 1):
        layer(f"PLY-HAIR-{k:02d}", f"Hair style {k}: {hname}", f"the hair only: {hdesc}. Seen from the back in the UP row, from the side in the LEFT row.",
              note="Tinted to 8 hair colors (Chestnut, Black, Blond, Ginger, Silver, Pink, Teal, Violet). Claude splits any part that hangs behind the body into a back layer.",
              group="Hair")
    layer("PLY-CLOTH-01", "Base shirt (tinted)", "a plain short-sleeved crew-neck t-shirt over the torso and upper arms, simple folds, a hem at the waist.",
          note="Tinted to the 8 shirt colors. Worn when the Top slot is empty.", group="Clothes")
    layer("PLY-CLOTH-02", "Base pants (tinted)", "plain long pants with a waistband, covering the legs to the ankles, simple knee folds.",
          note="Tinted to the 6 pants colors. Worn when the Bottom slot is empty.", group="Clothes")
    layer("PLY-CLOTH-03", "Base shoes (tinted)", "simple sneakers with a light sole stripe (the sole may stay light grey).",
          note="Tinted to the 5 shoe colors. Worn when the Shoes slot is empty.", group="Clothes")
    for g in gear_all:
        slot = g["slot"]
        where = {"Head": "on the head (over the hair; hats hide the hair top)", "Top": "on the torso and arms (over the shirt)",
                 "Bottom": "on the hips and legs", "Shoes": "on the feet", "Accessory": "as a small accessory (neck, wrist, belt or chest)",
                 "Back": "on the back (it shows behind the body facing down and left, and covers the back facing up)",
                 "Full Outfit": "as a full outfit covering the torso, arms, hips and legs"}.get(slot, "on the body")
        look = g["look"] or f"a {g['name'].lower()} in {REALM[g['realm']]['name']} style (design it from its name; in the game it gives: {g.get('power') or 'a small bonus'})"
        layer(f"PLY-{g['id']}", f"Gear: {g['name']} ({slot})",
              f"ONLY the {g['name']}, worn {where}: {look}. Realm style: {REALM[g['realm']]['name']} ({REALM[g['realm']]['palette']}). "
              f"An original design, no famous character's costume or emblem. Draw it in full color.",
              colored=True, note=f"Gear piece {g['id']} ({REALM[g['realm']]['name']}). Icon: {g['id']} in Section 7.", group="Gear " + REALM[g["realm"]]["name"])


# ===========================================================================
# 3. NPCs
# ===========================================================================
# Hand-written looks for the main cast and the bosses (tier: main = 3 expressions + battle sprite).
CAST = [
    # key, display, realm, tier, look, (expression 2, expression 3), aliases
    ("GRANDPA WREN", "Grandpa Wren", "PRO", "main", "a big, warm man in his late sixties with a bushy white mustache, rosy cheeks, a flour-dusted cream apron over a mustard knit sweater with rolled sleeves, a little bread-loaf pin, sturdy brown boots", ("laughing at his own bread pun", "worried"), ["GRANDPA"]),
    ("PROFESSOR ODESSA INKWELL", "Professor Odessa Inkwell", "PRO", "main", "a scatterbrained woman scholar in her forties, long coat covered in ink stains and sticky notes, round glasses, a messy bun stuck through with pencils, ink on her fingers, carrying a giant quill and an armful of books", ("excited 'Footnote!' with a finger up", "frozen in worry"), ["PROFESSOR", "PROFESSOR INKWELL", "INKWELL"]),
    ("SAGE", "Sage", "PRO", "main", "the rival and best friend, about 11, a cocky grin, messy dark hair, an oversized purple hoodie with the sleeves pushed up, a pen tucked behind one ear, ripped-knee jeans, high-top sneakers, a satchel with a glowing book", ("smug 'Plot twist!' grin with a finger gun", "upset, eyes watery but trying to hide it"), []),
    ("LEXA", "Lexa", "PRO", "main", "the Grand Champion and Sage's older sister, a tall calm young woman, long grey coat with six small cloth patches (one per realm), hands in her pockets, a neat low ponytail, sharp but kind eyes", ("rare small smile", "stern"), ["GRAND CHAMPION LEXA"]),
    ("HAZEL", "Hazel", "PRO", "named", "Sage and Lexa's mother, a cheerful mom in a cardigan and gardening apron, purple hair clip like Sage's hoodie color, laugh lines", ("laughing", "worried"), []),
    ("THE EDITOR", "The Editor", "PRO", "main", "the villain: a tall thin figure in an immaculate white suit and long white gloves, a smooth mask shaped like a blank sheet of paper with one folded corner (no face features except two thin eye slits), carrying a giant red pen like a staff. Polite, sad, chilling", ("raising the red pen", "mask cracked at the corner"), ["EDITOR"]),
    ("EDMUND", "Edmund Blank (unmasked)", "PRO", "main", "the Editor without his mask: a gaunt man in his sixties with neat grey hair, tired kind eyes and deep worry lines, the white suit rumpled, a small owl feather pinned to the lapel", ("tearful smile", "ashamed, looking down"), ["EDMUND BLANK"]),
    ("REDACTOR GRUNT", "Redactor Grunt", "PRO", "class", "henchman of the Redactors: grey hoodie with a thick black bar printed across the chest, grey cargo pants, a grey face mask over the nose and mouth, hood up, carrying an Eraser (a big staff with a pink rubber-eraser tip). Silly, not scary", ("smug", "panicking"), ["GRUNT", "REDACTOR GRUNTS"]),
    ("KAGE", "Admin Kage", "SAK", "main", "Redactor Admin of Sakuraden: the grey Redactor uniform with the black chest bar, plus a dark navy ninja hood and a long navy scarf, a forehead plate that is plain (no symbol), arm wraps, a serious, lonely young face", ("scowling", "flustered, cheeks red"), ["ADMIN KAGE", "REDACTED KAGE"]),
    ("NULL", "Admin Null", "CAP", "main", "Redactor Admin of Capeworth: the grey uniform under a dramatic black villain cape with a high stiff collar, a monocle, slicked-back hair, gloves, a theatrical villain pose", ("monologuing with a raised fist", "furious at being interrupted"), ["ADMIN NULL"]),
    ("SMUDGE", "Admin Smudge", "TOO", "main", "Redactor Admin of Toonvale: a black-and-white version of the Redactor uniform smeared with ink smudges, gloomy droopy eyes, a flat cap, never smiling, drawn in greys like an old cartoon", ("deadpan frown", "finally laughing"), ["ADMIN SMUDGE", "REDACTED SMUDGE"]),
    ("OBLIVIA", "Admin Oblivia", "PAN", "main", "Redactor Admin of Pantheos: long priest-like grey robes crossed with black redaction bars, a tall plain headpiece, a lantern-staff, calm cold eyes", ("cold smile", "respectful nod"), ["ADMIN OBLIVIA"]),
    ("UNDO", "Admin Undo", "RES", "main", "Redactor Admin of Respawn Reach: the grey uniform with a big gamer headset, fingerless gloves, a hoodie with a curved back-arrow logo (an original undo arrow, no letters), a sulky teen face", ("smug cheater grin", "rage-quit tantrum"), ["ADMIN UNDO"]),
    ("SHUSH", "Admin Shush", "HOL", "main", "Redactor Admin of Hollowmere: a long beige trench coat over the grey uniform, a wide-brimmed hat, an old camera on a strap, a nervous thin face, a finger to his lips", ("'nothing to see here' smirk", "terrified of the dark"), ["ADMIN SHUSH", "REDACTED SHUSH", "SHUSH, NIGHT GUIDE"]),
    # Sakuraden
    ("SENSEI HAYATE", "Sensei Hayate", "SAK", "main", "Chapter Master: an older martial-arts master in a white training gi with a black belt and a faded red headband, grey topknot, calm eyes, wrapped wrists", ("shouting a battle cry", "proud smile"), ["HAYATE"]),
    ("CAPTAIN RIN", "Captain Rin", "SAK", "main", "Chapter Master: a teen mecha pilot in a sleek white-and-pink pilot suit with gold trim (original design), a helmet held under one arm, short bob hair, determined but nervous", ("determined salute", "scared"), ["RIN"]),
    ("MIRA STARLIGHT", "Mira Starlight", "SAK", "main", "Chapter Master: a magical idol singer with a star-tipped wand-microphone, a pink-and-cyan stage dress with ribbons (not a sailor-suit uniform), long twin tails with star clips", ("winking with a peace sign", "sad and alone on stage"), ["MIRA"]),
    ("KURO THE RONIN", "Kuro the Ronin", "SAK", "main", "Chapter Master: a masked wandering swordsman, a wide straw travel hat, a half mask over the lower face, a dark indigo kimono with a worn grey cloak, a sheathed sword, a small spirit bell at his belt", ("mask off, smiling", "intense duel stare"), ["KURO"]),
    ("SHOGUN AKARI", "Shogun Akari", "SAK", "main", "Realm Champion: a regal warrior woman in red-and-gold lacquered armor with a folding war fan, long black hair tied high, a calm commanding face", ("fan snapped open, fierce", "warm approving smile"), ["AKARI"]),
    ("TARO", "Taro", "SAK", "named", "Hayate's only student, a scrappy boy about 11 in a dojo uniform with a red headband, bandaged knuckles, fists clenched", ("fired-up grin", "about to cry"), []),
    # Capeworth
    ("CAPTAIN VALOR", "Captain Valor", "CAP", "main", "Chapter Master: the city's oldest hero, a broad older man in a blue-and-gold bodysuit with a big flowing cape (original: no letter or famous symbol on the chest, just a simple gold sunburst), a silver pompadour, a big jaw", ("heroic pose, fist up", "embarrassed without his cape"), ["VALOR"]),
    ("THE NIGHTJAR", "The Nightjar", "CAP", "main", "Chapter Master: a masked detective vigilante in a dark grey trench-cloak with a feathered half-mask shaped like a nightjar bird's face markings (not bat ears), a wide-brim hat, gloves, a magnifier on a cord", ("narrow-eyed deduction", "rare small smile"), ["NIGHTJAR"]),
    ("DR. VOLTA", "Dr. Volta", "CAP", "main", "Chapter Master: a jumpy young inventor in a lab coat with rolled sleeves, hair standing straight up with static, rocket roller skates, one big copper electric gauntlet", ("eureka spark", "nervous sweat"), ["VOLTA"]),
    ("QUEEN MAYHEM", "Queen Mayhem", "CAP", "main", "Chapter Master: a reformed villain queen, a purple-and-green jester crown with bells, a long coat lined with playing-card patterns, a fan of cards in one hand, a wicked but kind grin", ("cackling", "offended"), ["MAYHEM"]),
    ("COMMISSIONER STEELE", "Commissioner Steele", "CAP", "main", "Realm Champion: a stern police chief with a grey mustache, a long tan trench coat, a mirror-polished badge, holding a signal lamp", ("barking orders", "rare proud nod"), ["STEELE"]),
    # Toonvale
    ("MAYOR GIGGLESWORTH", "Mayor Gigglesworth", "TOO", "main", "Chapter Master: a black-and-white rubber-hose cartoon mayor drawn in greys, a tall top hat, a bow tie, a round nose, a mayor's sash, bendy noodle arms with plain round hands (no famous white gloves and shorts), a big grin", ("belly laugh", "worried he's old-fashioned"), ["GIGGLESWORTH"]),
    ("PROFESSOR WACKOFF", "Professor Wackoff", "TOO", "main", "Chapter Master: a wild-haired cartoon inventor with smoking goggles, a scorched lab coat covered in patches, gadget belts and a backfiring remote", ("manic idea", "covered in soot after a backfire"), ["WACKOFF"]),
    ("CAPTAIN BARNACLE", "Captain Barnacle", "TOO", "main", "Chapter Master: a cartoon sea captain with a huge curly beard, a captain's hat, a navy coat with barnacles on it, a big anchor, a ship's wheel (no pipe, no famous sailor look)", ("booming laugh", "seasick"), ["BARNACLE"]),
    ("MADAME MYSTERY", "Madame Mystery", "TOO", "main", "Chapter Master: a fortune teller with a tall turquoise turban shaped like a little rounded bus, a shawl of stars, big hoop earrings, a glowing crystal ball, a shy little sheet-ghost floating near her shoulder", ("dramatic 'I see...' pose", "startled"), []),
    ("DIRECTOR REEL", "Director Reel", "TOO", "main", "Realm Champion: a film director with a beret, a striped shirt, a scarf, a megaphone and a clapper board (blank), a big expressive cartoon face", ("yelling 'Action!' through the megaphone", "moved to tears"), ["REEL"]),
    # Pantheos
    ("ORACLE DELPHINE", "Oracle Delphine", "PAN", "main", "Chapter Master: a Greek-inspired oracle in a white chiton with a gold laurel wreath, long dark curls, a bronze mirror, eyes hidden by a soft light blindfold of fabric", ("seeing a vision", "laughing"), ["DELPHINE"]),
    ("PHARAOH SEFU", "Pharaoh Sefu", "PAN", "main", "Chapter Master: a young boy-king with a blue-and-gold striped royal headcloth, a broad collar necklace, a crook, brave but afraid of the dark", ("brave declaration", "scared in the dark"), ["SEFU"]),
    ("SKALD BJORN", "Skald Bjorn", "PAN", "main", "Chapter Master: a huge Norse-inspired poet-warrior with a braided red beard, a fur cloak, a small harp on his back, a booming laugh", ("bellowing a saga", "lost his beard comb"), ["BJORN"]),
    ("PRIESTESS ITZEL", "Priestess Itzel", "PAN", "main", "Chapter Master: a Mesoamerican-inspired sky priestess with a green quetzal-feather headdress, jade jewelry, a woven cape, a serene face (respectful, no sacred-object copying)", ("calling the wind", "smiling"), ["ITZEL"]),
    ("HIGH ARCHON SELENE", "High Archon Selene", "PAN", "main", "Realm Champion: a tall robed leader in white and deep blue robes with gold trim, a staff topped with a sun on one side and a moon on the other, silver hair", ("wise smile", "solemn"), ["SELENE"]),
    # Respawn Reach
    ("SPEEDRUNNER ZIP", "Speedrunner Zip", "RES", "main", "Chapter Master: a hyper speedrunner teen with a headset, a stopwatch on a lanyard, a sporty jacket with go-fast stripes, running shoes with little flame-like stripes (original)", ("checking the stopwatch, grinning", "frustrated"), ["ZIP"]),
    ("BUILDER BEX", "Builder Bex", "RES", "main", "Chapter Master: a builder girl in orange overalls and a yellow hard hat, a pickaxe-hammer, block dust on her cheeks, slightly blocky stylized proportions (not the famous blocky miner look: no square head, no cyan shirt)", ("proud of a build", "patiently explaining"), ["BEX"]),
    ("ARCADE KING PIX", "Arcade King Pix", "RES", "main", "Chapter Master: a flashy arcade champion with a crown made of gold coins, a neon jacket, fingerless gloves, sunglasses pushed up", ("showboating", "shocked at losing"), ["PIX"]),
    ("DUNGEON MASTER LYLE", "Dungeon Master Lyle", "RES", "main", "Chapter Master: a robed tabletop game master with a long purple robe covered in little dice patterns, a big polyhedral die on a staff, round glasses, a friendly beard", ("rolling a die dramatically", "stern 'fair play' look"), ["LYLE"]),
    ("PLAYER ZERO", "Player Zero", "RES", "main", "Realm Champion: a mysterious gamer in a hooded black-and-green jacket whose face is a blur of soft pixels, glowing green controller in hand", ("pixels glitching", "face pixels clearing into a shy smile"), []),
    # Hollowmere
    ("RANGER HOLLIS", "Ranger Hollis", "HOL", "main", "Chapter Master: a forest ranger in her sixties, flannel shirt, ranger hat, binoculars, a notched walking stick", ("pointing out tracks", "fond memory smile"), ["HOLLIS"]),
    ("PROFESSOR FOGG", "Professor Philippa Fogg", "HOL", "main", "Chapter Master: a cheerful lochologist in tweed and green wellies, a rain slicker, binoculars and a thermos of tea", ("'Splendid!' delight", "staring into the fog"), ["FOGG", "PROFESSOR PHILIPPA FOGG"]),
    ("COUNTESS VESPER", "Countess Vesper", "HOL", "main", "Chapter Master: a tall pale theatrical noblewoman, a high collar, a black cape lined with purple, dark hair in a dramatic updo, a soup ladle like a scepter (original, not any famous vampire's look)", ("dramatic 'darling' pose", "pleased sip of soup"), ["VESPER"]),
    ("DR. ADA GALVANI", "Dr. Ada Galvani", "HOL", "main", "Chapter Master: a scientist with brass goggles, a scorched lab coat, frizzy hair standing up from static, lightning-rod tools", ("'Sparks!' excited", "apologizing to a machine"), ["GALVANI", "ADA"]),
    ("OLD MAN BARROW", "Old Man Barrow", "HOL", "main", "Realm Champion: a huge old mountain man with a white beard down to his belt, a patched wool coat, a lantern and an old camera", ("telling a campfire tale", "booming laugh"), ["BARROW"]),
    # Midnight Marquee
    ("SCOUT CALLOWAY", "Scout Calloway", "MAR", "main", "Night Master: a camp counselor in a torn camp shirt and shorts, a flashlight, a whistle, a bandana, brave and jumpy", ("telling a ghost story with the flashlight under the chin", "screaming"), ["CALLOWAY"]),
    ("MADAME MARIONETTE", "Madame Marionette", "MAR", "main", "Night Master: an elegant doll collector in a Victorian lace dress with puppet strings on her fingertips, porcelain-pale makeup, a doll on her arm", ("eerie sweet smile", "lonely"), ["MARIONETTE"]),
    ("PROFESSOR STATIC", "Professor Static", "MAR", "main", "Night Master: a video store owner in a cardigan holding a VHS-style tape, glasses that reflect TV static", ("rewinding dramatically", "spooked"), ["STATIC"]),
    ("BONNIE GRAVES", "Bonnie Graves", "MAR", "main", "Night Master: a tough mall survivor in a varsity jacket, a hockey stick, a backpack and knee pads", ("battle-ready smirk", "tired relief"), ["BONNIE"]),
    ("THE PROJECTIONIST", "The Projectionist", "MAR", "main", "the final post-game boss, Edmund controlled by darkness: a tall figure in a long dark coat, his mask a film reel with one empty frame, a beam of projector light from behind his head, splicing film with a giant red pen", ("beam flaring", "mask cracking"), ["PROJECTIONIST"]),
    ("MISS MATINEE", "Miss Matinee", "MAR", "named", "the ticket-booth clerk of the Lobby: a prim usher woman in a red velvet usher uniform with gold buttons and a pillbox hat, a ticket punch", ("cheerful", "spooked"), []),
]
CAST_KEYS = {}
for _c in CAST:
    CAST_KEYS[_c[0]] = _c
    for _a in _c[6]:
        CAST_KEYS[_a] = _c
GLOBAL_CAST = {"SAGE", "LEXA", "GRANDPA WREN", "GRANDPA", "PROFESSOR INKWELL", "PROFESSOR ODESSA INKWELL", "EDMUND", "EDMUND BLANK",
               "THE EDITOR", "EDITOR", "KAGE", "ADMIN KAGE", "REDACTED KAGE", "NULL", "ADMIN NULL", "SMUDGE", "ADMIN SMUDGE",
               "REDACTED SMUDGE", "OBLIVIA", "ADMIN OBLIVIA", "UNDO", "ADMIN UNDO", "SHUSH", "ADMIN SHUSH", "REDACTED SHUSH",
               "SHUSH, NIGHT GUIDE", "THE PROJECTIONIST", "PROJECTIONIST", "REDACTOR GRUNT", "SHOGUN AKARI", "COMMISSIONER STEELE",
               "DIRECTOR REEL", "HIGH ARCHON SELENE", "PLAYER ZERO", "OLD MAN BARROW", "GRAND CHAMPION LEXA"}

NONPERSON_EXACT = {"NOTE", "ANONYMOUS NOTE", "SIGN", "SHRINE", "BOOK", "TREE", "UPSIDE-DOWN TREE", "STATUE", "STONE STATUE",
                   "NOTICE BOARD", "TOP SCORES", "THE END", "BOTH", "KIDS", "SPORE KIDS", "NURSERY-RHYME KIDS", "TWIN GIRLS",
                   "MARCHING BAND", "GRUB HENCHMEN", "SEAGULL", "ALLEY CAT", "SQUARE COW", "WRATH SHARD", "REJECTED-DRAFT ECHO",
                   "HUSH", "GERTRUDE", "GERTRUDE THE BOOKSHELF", "THE PHONE", "PLAYER", "STARTER", "LEAD", "STATUE PLAQUE",
                   "SIGN AT THE BOTTOM", "BUS SHELTER SIGN", "TOWN HALL SIGN", "SHIP", "RADIO", "TV", "SPEAKER", "INTERCOM",
                   "LOUDSPEAKER", "COMPUTER", "SCREEN", "MIRROR", "PORTRAIT", "PAINTING", "ECHO", "WILD ECHO", "ALL", "CHORUS",
                   "AUDIENCE", "CROWD", "EVERYONE", "SAGE AND {PLAYER}", "SHRINE BELL", "BELL", "GHOST", "DOLL", "DOLLS",
                   "THE COAT", "TAPE", "VHS", "MUSIC BOX", "ANNOUNCEMENT", "PA", "PA SYSTEM", "RECORDING", "OLD RECORDING",
                   "LETTER", "DIARY", "JOURNAL", "PLAQUE", "STONE", "TABLET", "THE GAME", "GAME", "TEXT", "TITLE CARD"}
NONPERSON_WORDS = {"VOICE", "CABINET", "MACHINE", "PLAQUE", "RIDDLE", "RIDDLE-STONE", "NOTICEBOARD", "TUTORIAL", "PROMPT",
                   "SYSTEM", "PHONE", "CAPTION", "NARRATION", "NARRATOR", "BATTLE", "TALEBORN:", "STATUE", "SIGN", "RESULT",
                   "REWARD", "CHOICE", "CHOOSES", "OPTION"}
GENERIC = set("""GRUNT GRUNTS REDACTOR REDACTORS STUDENT STUDENTS ACADEMY KID KIDS GUARD GUARDS CASTLE CITIZEN CITIZENS OWNER STALL
CUSTOMER BAKER'S LOBBY NURSE INK SHOP CLERK KEEPER YOUNG ECHOWEAVER OLD MAN LADY WOMAN GIRL BOY FAN FANS DETECTIVE DOCK WORKER
WORKERS FERRY FISHERMAN GAZETTE REPORTER GOSSIP HEALING INN HOTLINE OPERATOR NERVOUS SHOPKEEPER NEWSIE SCIENTIST SENTINEL CUSTODIAN
STREET MUSICIAN TELEPORTER TECH TIP-GIVER WALLET WITNESS SUB-PROOFER ROBOT GYM CHAIN BOSS TRAINER ARCADE BASEMENT BEAT CANYON
DECK DRONE PILOT GLITCHED NPC HOLLOW KEEP LOST MANOR MINE MOUNTAIN PLAINS RAID HALL SKYWAY SPOREWOOD TEMPLE YARD VILLAGER VILLAGERS
OLD-TIME LOANSTER SHROOMY PINE BARRENS HIKER TRAVELING SALESMAN WAITING TOURIST PAINTED BAKER CHILD MAYOR NIGHTWATCHMAN
WASHERWOMAN GRUMPY GUEST GUESTS PILGRIM MONK PRIEST PRIESTESS ACOLYTE GRANDMA GRANDPA GRANNY AUNTIE UNCLE MOM DAD MOTHER FATHER
CAPTAIN SAILOR POLICE OFFICER COP SIDEKICK HENCHMAN HENCHMEN VENDOR MERCHANT FARMER SHEPHERD SCRIBE HOPLITE VIKING DRUID CAMPER
COUNSELOR BABYSITTER USHER TICKET TAKER POPCORN SELLER LUMBERJACK INNKEEPER RANGER RESEARCHER TECHNICIAN ASSISTANT INTERN LAB
STATION ATTENDANT CONDUCTOR DRIVER COOK CHEF WAITER WAITRESS SERVER BARISTA LIBRARIAN TEACHER PRINCIPAL JANITOR GARDENER
FISHER DIVER SURFER SKATER RUNNER RACER GAMER STREAMER HUNTER WATCHER GUIDE TOUR SPECTATOR SPECTATORS CHEERLEADER BAND MEMBER
LOCAL LOCALS NEIGHBOR STRANGER TRAVELER VISITOR MESSENGER COURIER POSTMAN MAIL CARRIER CLOWN PERFORMER ACTOR ACTRESS EXTRA EXTRAS
CREW CREWMATE DECKHAND SOLDIER KNIGHT SQUIRE PAGE HERALD CROWD DOCTOR PATIENT BUTLER MAID PORTER BELLHOP CONCIERGE CLEANER
SECURITY NIGHT DAY MORNING SHIFT HEAD CHIEF SENIOR JUNIOR LITTLE BIG TALL SHORT FRIENDLY SCARED SLEEPY ANGRY HAPPY SAD
REDACTED COPY COPIES BOUNCER RECEPTIONIST SECRETARY CLERKS SHOPPER SHOPPERS CAMPERS TRAINEE TRAINEES ROOKIE VETERAN ELDER ELDERS
""".split())


def clean_speaker(raw):
    """Return (name, role) for a dialogue speaker label, or None if it isn't a person."""
    n = raw.strip().rstrip(":").strip()
    n = re.sub(r"\s*\([^)]*\)", "", n).strip().rstrip(":").strip()
    if not n or "{" in n or "/" in n:
        return None
    if n != n.upper() or not re.search(r"[A-Z]{2}", n):
        return None
    role = ""
    if "," in n:
        parts = [p.strip() for p in n.split(",")]
        if len(parts) == 2 and len(parts[0].split()) >= 2 and len(parts[1].split()) <= 3 and " AND " not in parts[1]:
            role, n = parts
            if n in ("NIGHT GUIDE",):
                n, role = role, n
        else:
            return None
    if " AND " in n or "&" in n:
        return None
    n = re.sub(r"\s+(\d+|[A-Z])$", "", n).strip()
    if n in NONPERSON_EXACT or any(w in NONPERSON_WORDS for w in n.split()):
        return None
    if n.startswith("IF ") or n.endswith("'S VOICE") or n.startswith("ROUND ") or n.startswith("PART "):
        return None
    if n in CREATURES:
        return None
    return n, role


def is_generic(n):
    return all(w in GENERIC or re.fullmatch(r"\d+|[A-Z]", w) for w in n.split())


LOOK_WORDS = re.compile(r"\b(wear|wears|wearing|coat|hat|hair|haired|cape|robe|robes|dress|jacket|helmet|mask|scarf|apron|uniform|"
                        r"armor|armour|beard|bearded|mustache|glasses|goggles|spectacles|tall|tiny|huge|hoodie|"
                        r"cloak|suit|gi|headband|crown|boots|kimono|overalls|vest|sweater|cardigan|shawl|bun|braid|braids|ponytail|"
                        r"carries|carrying|holds|holding|tweed|flannel|cap|bandana|visor|apron|sash|turban|veil|tattoo|scar|"
                        r"freckles|pale|white-haired|pigtails|hood|hooded|clipboard|staff|cane|wheelchair|"
                        r"skates|headset|backpack|satchel|lantern|camera|binoculars|eyepatch|monocle|wig|bow|tie|belt)\b", re.I)


class NPC:
    def __init__(self, key, realm):
        self.key = key
        self.realm = realm
        self.display = nice_name(key)
        self.lines = 0
        self.desc = []      # look / who they are
        self.role = ""
        self.where = ""
        self.battles = False
        self.first_section = ""
        self.trainer_bullet = False
        self.cast = None
        self.inline_battle = False
        self.has_profile = False

    def add_desc(self, s, front=False):
        s = plain(s)
        if not s or s in self.desc:
            return
        if front:
            self.desc.insert(0, s)
        else:
            self.desc.append(s)


def name_pattern(variants):
    pats = []
    for v in variants:
        v = v.strip()
        if not v:
            continue
        cands = {v, v.upper(), nice_name(v.upper())}
        for c in cands:
            pats.append(re.escape(c))
    return re.compile(r"(?<![\w'])(" + "|".join(sorted(set(pats), key=len, reverse=True)) + r")(?![\w'])")


def extract_npcs():
    by_realm = OrderedDict((c, OrderedDict()) for c in REALM)
    generic_roles = defaultdict(lambda: defaultdict(int))  # realm -> role -> lines
    trainers = defaultdict(OrderedDict)                    # realm -> class -> [names]
    SPK = re.compile(r"^>\s*\*\*([^*]+?)\*\*")
    for code, fname in REALM_FILES.items():
        lines = read(fname)
        reg = by_realm[code]
        section = ""
        battle_names = set()
        bullet_trainers = OrderedDict()
        for ln in lines:
            if ln.startswith("#"):
                section = plain(ln.lstrip("#"))
            m = re.match(r"^>?\s*\*\*BATTLE:\*\*\s*([^(;:—]+)", ln.strip())
            if m:
                for part in re.split(r",| and | vs\.? ", m.group(1)):
                    nm = plain(part).strip(" .:")
                    if nm and len(nm) < 40:
                        battle_names.add(nm.upper())
            m = re.match(r"^\s*-\s+\*\*([A-Z][A-Z .'\-]+[A-Z])\*\*\s*(?:,[^(]*)?\(\s*[A-Z][\w'-]+(?: [A-Z][\w'-]+)? (?:Lv|A Lv)", ln)
            if m:
                bullet_trainers[m.group(1).strip()] = plain(ln)
                battle_names.add(m.group(1).strip())
            m = SPK.match(ln.strip())
            if not m:
                continue
            res = clean_speaker(m.group(1))
            if not res:
                continue
            n, role = res
            pm = re.search(r"\(([^)`]+)\)", m.group(1))
            par = pm.group(1).strip() if pm else ""
            if par and (not par[0].isupper() or re.match(r"(If|After|Before|Defeat|Win|Lose|Again|Later|Singing|Whisper|Part|Round|Day|Night|Early|Mid|Late|Optional|Repeat|First|Second|Third|Final|Each|Every|Any|On|At|When|While|To|Off|Over|Under|Under|Quietly|Loudly|Shouting)\b", par) or "_" in par):
                par = ""
            if n in CAST_KEYS:
                c = CAST_KEYS[n]
                if c[2] == code:
                    n = c[0]
                elif n in GLOBAL_CAST or c[0] in GLOBAL_CAST:
                    continue  # the main cast lives in its own realm
            elif n in GLOBAL_CAST:
                continue
            if is_generic(n):
                generic_roles[code][n] += 1
                continue
            if n not in reg:
                reg[n] = NPC(n, code)
                reg[n].first_section = section
                if role:
                    reg[n].role = nice_name(role)
            reg[n].lines += 1
            if par and not reg[n].where:
                reg[n].where = par
            if "**BATTLE:**" in ln:
                reg[n].inline_battle = True
        for b in bullet_trainers:
            res = clean_speaker(b)
            if not res:
                continue
            n = res[0]
            if n not in reg and not is_generic(n):
                reg[n] = NPC(n, code)
                reg[n].first_section = "route trainers"
            if n in reg:
                reg[n].trainer_bullet = True
                reg[n].add_desc(bullet_trainers[b].split(":")[0])
        # merge short speaker names into the longer full name ("TORIDE" -> "WARDKEEPER TORIDE")
        keys = list(reg.keys())
        for a in keys:
            if a in CAST_KEYS:
                continue
            aw = a.split()
            cands = [b for b in keys if b != a and b in reg and len(b.split()) > len(aw)
                     and all(w in b.split() for w in aw) and not is_generic(b)]
            if not cands:
                continue
            best = max(len(b) for b in cands)
            top = [b for b in cands if len(b) == best]
            if len({frozenset(b.split()) for b in top}) != 1:
                continue
            b = top[0]
            if a in reg and b in reg:
                reg[b].lines += reg[a].lines
                reg[b].trainer_bullet |= reg[a].trainer_bullet
                if not reg[b].first_section:
                    reg[b].first_section = reg[a].first_section
                del reg[a]
        # cast entries that never spoke in this file still get registered (e.g. silent bosses)
        for c in CAST:
            if c[2] == code and c[0] not in reg:
                reg[c[0]] = NPC(c[0], code)
        # battles
        for n, npc in reg.items():
            v = {n, npc.display.upper()} | ({a for a in CAST_KEYS[n][6]} if n in CAST_KEYS and CAST_KEYS[n][2] == code else set())
            if npc.inline_battle or any(x in battle_names for x in v) or any(bn.endswith(" " + n) or bn == n for bn in battle_names):
                npc.battles = True
        # descriptions from the text
        harvest(lines, reg, code)
        # trainer classes for bullet / battle-only minor trainers
        for n, npc in list(reg.items()):
            if n in CAST_KEYS:
                continue
            words = n.split()
            if npc.battles and len(words) >= 2 and npc.lines <= 4 and not npc.has_profile and \
               (npc.trainer_bullet or "trainer" in npc.first_section.lower()):
                cls = nice_name(" ".join(words[:-1]))
                trainers[code].setdefault(cls, []).append(npc)
                del reg[n]
    for code in by_realm:
        for n, npc in by_realm[code].items():
            if n in CAST_KEYS and CAST_KEYS[n][2] == code:
                c = CAST_KEYS[n]
                npc.cast = c
                npc.display = c[1]
                npc.add_desc(c[4], front=True)
    return by_realm, generic_roles, trainers


TITLE_WORDS = set("""grandma grandpa granny master captain ramen mr. mrs. ms. officer professor doctor dr. sensei auntie uncle chef mayor
nurse lady lord sir madame miss smith priest priestess elder abuela babushka mama papa aunt nana coach judge agent inspector commissioner
chief sergeant sgt. lt. ranger farmer fisher potter baker weaver weatherwife keeper foreman shrine-keeper bridgewarden oracle pharaoh
skald queen king prince princess count countess baron duke duchess sister brother father mother deputy constable sheriff old little
young big tante tío tia oma opa nonna lolo lola obaachan ojiisan señora señor don doña""".split())
TITLE_END = re.compile(r"(keeper|smith|master|warden|herd|wife|maker|monger|seller|mistress|guard|-captain)$", re.I)


def harvest(lines, reg, code=""):
    """Collect who-they-are and look text for every NPC in one file."""
    for npc in reg.values():
        npc.has_profile = False
    if not reg:
        return
    pats = {}
    text = "\n".join(l for l in lines if not re.match(r"^>\s*\*\*[^*]+\*\*\s*\S", l.strip()) or "*(" in l)
    for n, npc in reg.items():
        variants = [n, npc.display]
        mine = n in CAST_KEYS and CAST_KEYS[n][2] == code
        if mine:
            variants += [CAST_KEYS[n][1]] + CAST_KEYS[n][6]
        pats[n] = name_pattern(variants)
        if not mine and len(n.split()) == 1:
            nm = nice_name(n)
            counts = defaultdict(int)
            for m in re.finditer(r"(?<![\w'])([A-Z][\w.'-]+) " + re.escape(nm) + r"(?![\w'])", text):
                t = m.group(1)
                if t.isupper() or (t.endswith(".") and t.lower() not in TITLE_WORDS):
                    continue
                if t.lower() in TITLE_WORDS or TITLE_END.search(t) or "-" in t:
                    counts[t] += 1
            if counts:
                best = max(counts, key=counts.get)
                npc.display = f"{best} {nm}"
                pats[n] = name_pattern(variants + [npc.display])
    cur_header = None
    prev_table = False
    for i, ln in enumerate(lines):
        s = ln.strip()
        if s.startswith("|"):
            if not prev_table:
                cur_header = [c.strip() for c in s.strip("|").split("|")]
            prev_table = True
        else:
            prev_table = False
        if not s:
            continue
        if (" is " in s or ", a" in s or " was " in s) and not s.startswith("|") and not re.match(r"^>\s*\*\*[^*]+\*\*", s):
            if True:
                txt = plain(s.lstrip("> -"))
                for sent in SENT_SPLIT.split(txt):
                    if '"' in sent or len(sent) > 260:
                        continue
                    for n, p in pats.items():
                        m = p.search(sent)
                        if m and re.match(r"(,| is| was)\s(a|an|the|one|his|her|their)\b", sent[m.end():]) and len(reg[n].desc) < 4:
                            reg[n].add_desc(sent.strip("() "))
                            reg[n].has_profile = True
        if s.startswith("####") or s.startswith("### "):
            head = plain(s.lstrip("#"))
            left = re.split(r" — | - ", head)[0]
            if ("," in left or " and " in left) and not re.match(r"^[A-Z]{3}-", left):
                hits = [n for n, p in pats.items() if p.search(left)]
                if len(hits) >= 2:
                    italic = []
                    for j in range(i + 1, min(i + 5, len(lines))):
                        t = lines[j].strip()
                        if t.startswith("*") and not t.startswith("**") and not t.startswith("*(") and len(t) > 12:
                            italic.append(t)
                        elif t.startswith(">") or t.startswith("#") or t.startswith("|"):
                            break
                    where = head[len(left):].strip(" —-")
                    for n in hits:
                        for t in italic:
                            reg[n].add_desc(t)
                            reg[n].has_profile = True
                        if where and not reg[n].where:
                            reg[n].where = clip(where, 120)
                    continue
            head_name = re.split(r" — | - | \(|, |: ", head)[0].strip()
            for n, p in pats.items():
                m = p.search(head_name)
                if not m or len(head_name) > 45:
                    continue
                pre, post = head_name[:m.start()], head_name[m.end():].strip()
                if pre and not re.fullmatch(r"(?:[A-Z][\w.'-]*\s){1,3}", pre):
                    continue
                is_cast = n in CAST_KEYS and CAST_KEYS[n][2] == code
                if post and (is_cast or len(post.split()) > 1 or not post[:1].isupper()):
                    continue
                npc = reg[n]
                rest = head[len(head_name):].strip(" —-:,")
                rest = re.sub(r"^\(|\)$", "", rest)
                if rest and not re.match(r"^[A-Z]{3}-|^(added )?after\b|^from\b|^\(|^bonus", rest, re.I):
                    npc.where = npc.where or clip(rest, 120)
                full = head_name
                if not is_cast and len(full) > len(npc.display) and not re.match(r"^[A-Z]{3}-", full):
                    npc.display = nice_name(full.upper()) if full.isupper() else full
                for j in range(i + 1, min(i + 5, len(lines))):
                    t = lines[j].strip()
                    if t.startswith("*") and not t.startswith("**") and not t.startswith("*(") and len(t) > 12:
                        npc.add_desc(t)
                        npc.has_profile = True
                    elif t.startswith(">") or t.startswith("#") or t.startswith("|"):
                        break
                break
        elif s.startswith("|"):
            cells = [c.strip() for c in s.strip("|").split("|")]
            hdr = cur_header
            if not hdr or not re.match(r"(npc|name|character|who|admin|person|master|trainer|cast)", plain(hdr[0]).lower()):
                continue
            for ci, c in enumerate(cells[:2]):
                bs = bolds(c)
                if not bs:
                    continue
                for n, p in pats.items():
                    hit = []
                    for b in bs:
                        mm = p.search(b)
                        if not mm or len(b) > 40 or len(b.split()) > 4:
                            continue
                        if p.fullmatch(b) or mm.end() == len(b) or (mm.start() == 0 and re.fullmatch(r"\s[A-Z][\w'-]+", b[mm.end():])):
                            hit.append(b)
                    if hit:
                        bs = hit
                        npc = reg[n]
                        others = [plain(x) for k, x in enumerate(cells) if k != ci and x and not re.fullmatch(r"[A-Z]{3}-\S+.*", plain(x))
                                  and not (k < len(hdr) and re.search(r"line|quest|uses|gives|sample", hdr[k], re.I))]
                        txt = "; ".join(o for o in others if o)
                        if txt:
                            npc.add_desc(txt)
                            npc.has_profile = True
                        full = bs[0]
                        if len(full) > len(npc.display):
                            npc.display = nice_name(full.upper()) if full.isupper() else full
                        break
        elif s.startswith("**") or s.startswith("- **"):
            bs = bolds(s)
            if not bs:
                continue
            for n, p in pats.items():
                if p.fullmatch(bs[0]):
                    npc = reg[n]
                    rest = plain(s.split("**", 2)[-1]) if s.startswith("**") else plain(s.split("**", 2)[-1])
                    rest = rest.strip(" —-:,.")
                    if len(rest) > 15 and not rest.startswith("("):
                        if rest[0].islower():
                            rest = f"{bs[0]} {rest}"
                        npc.add_desc(clip(rest, 300))
                        if not re.search(r"\bLv\b", s):
                            npc.has_profile = True
                    break
        elif s.startswith("> *(") or s.startswith("*("):
            if not LOOK_WORDS.search(s):
                continue
            txt = plain(s.lstrip("> "))
            for n, p in pats.items():
                if p.search(txt):
                    for sent in SENT_SPLIT.split(txt.strip("()")):
                        m = p.search(sent)
                        if m and LOOK_WORDS.search(sent) and len(reg[n].desc) < 4 and '"' not in sent and ":" not in sent[:m.start()]:
                            reg[n].add_desc(sent.strip("() "))
                    # a stage direction that names the person right after describing them: "...This is TARO"
            # also: "This is NAME" introductions
            m = re.search(r"\bThis is ([A-Z][A-Z .'\-]+)[,.]", txt)
            if m:
                who = m.group(1).strip()
                if who in reg:
                    reg[who].add_desc(txt.split("This is")[0].strip("() ").strip(), front=True)
                    reg[who].has_profile = True


# --------------------------------------------------------------------------
def npc_text(npc, rname):
    parts = []
    if npc.role:
        parts.append(npc.role)
    if npc.where:
        parts.append("found at " + npc.where)
    who = "; ".join(parts)
    desc = " ".join(d if d.endswith((".", "!", "?")) else d + "." for d in npc.desc).rstrip(".")
    desc = clip(desc, 520)
    sec = npc.first_section
    sec = re.sub(r"^[A-Z]{3}-[A-Z0-9]+(\s*\([^)]*\))?:?\s*", "", sec)
    sec = re.sub(r"\s*\([^)]*\)", "", sec).replace('"', "").strip()
    if not desc:
        desc = f"(no look given in the story; first appears in '{sec}'). Invent a fitting look for a {rname} local"
    elif not npc.cast and sec:
        desc += f" (first appears in '{sec}')"
    return who, desc


def build_npcs(by_realm, generic_roles, trainers):
    S = "3"
    stats = defaultdict(int)
    for code, reg in by_realm.items():
        R = REALM[code]
        rname, pal = R["name"], R["palette"]
        style = f"Realm: {rname} ({REALM_STYLE[code]}). Realm colors: {pal}."
        if code == "TOO":
            style += " Characters from the black-and-white areas (Flickerlot, Gigglesburg, Whistle Lane, the Velvet Crackle) are drawn in greys only, like an old cartoon."
        # people with a Section 0 art ID of their own (tools/npc_designs.py OPENING_NEW) are not numbered again here
        npcs = [x for x in reg.values() if (code, x.display) not in npc_designs.SECTION0_PEOPLE]
        order = {"main": 0, "named": 1, "class": 2}
        npcs.sort(key=lambda x: (order.get(x.cast[3], 1) if x.cast else 3, -x.lines))
        major, minor = [], []
        for npc in npcs:
            if npc.cast or npc.lines >= 8 or (npc.has_profile and npc.lines >= 2) or (npc.has_profile and npc.battles):
                major.append(npc)
            else:
                minor.append(npc)
        num = 0
        import ingame_art
        taken = {n[1] for n in ingame_art.NEW_NPCS}  # Section 0 owns these IDs; skip them so nobody loses a prompt

        def next_num(n):
            n += 1
            while f"NPC-{code}-{n:03d}" in taken:
                n += 1
            return n
        for npc in major:
            num = next_num(num)
            nid = f"NPC-{code}-{num:03d}"
            who, desc = npc_text(npc, rname)
            desc = npc_designs.design_text(npc.display, code) or desc
            tier = npc.cast[3] if npc.cast else "named"
            label = npc.display
            body = f"Character: {label}" + (f", {who}" if who else "") + f". Look and personality (from the story): {desc}."
            base_dir = f"assets/npcs/{R['key']}"
            if tier == "class":
                add(S, nid + "-W", f"{label}: walking sheet (2 looks)",
                    f"{WALK_N.format(n=2)} Two variants of the same henchman class, one per row: row 1 a taller grunt, row 2 a shorter, rounder grunt. "
                    f"{body} {style} {ORIGINAL_NPC}",
                    [f1(nid + "-W", "npc_walk", code, label, f"2 rows x 9 frames of {FRAME_W} x {FRAME_H}", f"{base_dir}/{nid}-W_{slug(label)}.png")],
                    realm=code, group=rname)
                add(S, nid + "-P", f"{label}: portraits (2 looks)", f"{BASE} {PORTRAIT_N.format(n=2)} {body} {style}",
                    [f1(nid + "-P", "npc_portrait", code, label, f"2 x {PORTRAIT} x {PORTRAIT}", f"{base_dir}/{nid}-P_{slug(label)}.png")], realm=code, group=rname)
                add(S, nid + "-B", f"{label}: battle sprites (2 looks)", f"{BASE} {BATTLE_N.format(n=2)} {body} {style}",
                    [f1(nid + "-B", "npc_battle", code, label, f"2 x {BATTLE_W} x {BATTLE_H}", f"{base_dir}/{nid}-B_{slug(label)}.png")], realm=code, group=rname)
                stats[code] += 1
                continue
            add(S, nid + "-W", f"{label}: walking sheet", f"{WALK_1} {body} {style} {ORIGINAL_NPC}",
                [f1(nid + "-W", "npc_walk", code, label, f"{FRAME_W*3} x {FRAME_H*3} (9 frames of {FRAME_W} x {FRAME_H})", f"{base_dir}/{nid}-W_{slug(label)}.png")],
                realm=code, group=rname)
            if tier == "main" or (npc.cast and npc.cast[5]):
                e2, e3 = npc.cast[5]
                add(S, nid + "-P", f"{label}: portrait expressions", f"{BASE} {PORTRAIT_3.format(e2=e2, e3=e3)} {body} {style} {ORIGINAL_NPC}",
                    [f1(nid + "-P", "npc_portrait", code, label + " (neutral, " + e2 + ", " + e3 + ")", f"3 x {PORTRAIT} x {PORTRAIT} (sheet {PORTRAIT*3} x {PORTRAIT})", f"{base_dir}/{nid}-P_{slug(label)}.png")],
                    realm=code, group=rname, note="Make -W first, then -P in the same chat so the faces match.")
            else:
                add(S, nid + "-P", f"{label}: portrait", f"{BASE} {PORTRAIT_1} {body} {style} {ORIGINAL_NPC}",
                    [f1(nid + "-P", "npc_portrait", code, label, f"{PORTRAIT} x {PORTRAIT}", f"{base_dir}/{nid}-P_{slug(label)}.png")],
                    realm=code, group=rname)
            if npc.battles or tier == "main":
                add(S, nid + "-B", f"{label}: battle sprite", f"{BASE} {BATTLE_1} {body} {style} {ORIGINAL_NPC}",
                    [f1(nid + "-B", "npc_battle", code, label, f"{BATTLE_W} x {BATTLE_H}", f"{base_dir}/{nid}-B_{slug(label)}.png")],
                    realm=code, group=rname)
            stats[code] += 1
        # minor named NPCs with a hand-written design (tools/npc_designs.py) get their own sheets, like everyone else
        designed = [npc for npc in minor if npc_designs.design_text(npc.display, code)]
        minor = [npc for npc in minor if not npc_designs.design_text(npc.display, code)]
        for npc in designed:
            num = next_num(num)
            nid = f"NPC-{code}-{num:03d}"
            who, _ = npc_text(npc, rname)
            label = npc.display
            body = f"Character: {label}" + (f", {who}" if who else "") + f". Look and personality: {npc_designs.design_text(label, code)}."
            base_dir = f"assets/npcs/{R['key']}"
            add(S, nid + "-W", f"{label}: walking sheet", f"{WALK_1} {body} {style} {ORIGINAL_NPC}",
                [f1(nid + "-W", "npc_walk", code, label, f"{FRAME_W*3} x {FRAME_H*3} (9 frames of {FRAME_W} x {FRAME_H})", f"{base_dir}/{nid}-W_{slug(label)}.png")],
                realm=code, group=rname)
            add(S, nid + "-P", f"{label}: portrait", f"{BASE} {PORTRAIT_1} {body} Match the walking sheet {nid}-W. {style} {ORIGINAL_NPC}",
                [f1(nid + "-P", "npc_portrait", code, label, f"{PORTRAIT} x {PORTRAIT}", f"{base_dir}/{nid}-P_{slug(label)}.png")],
                realm=code, group=rname, note="Make -W first, then -P in the same chat so the faces match.")
            if npc.battles:
                add(S, nid + "-B", f"{label}: battle sprite", f"{BASE} {BATTLE_1} {body} Match the walking sheet {nid}-W. {style} {ORIGINAL_NPC}",
                    [f1(nid + "-B", "npc_battle", code, label, f"{BATTLE_W} x {BATTLE_H}", f"{base_dir}/{nid}-B_{slug(label)}.png")],
                    realm=code, group=rname)
            stats[code] += 1
        # minor named NPCs: 4 per shared sheet, each still has its own ID and file
        for gi in range(0, len(minor), 4):
            grp = minor[gi:gi + 4]
            gnum = gi // 4 + 1
            gid = f"NPC-{code}-G{gnum:02d}"
            ids = []
            rows = []
            for k, npc in enumerate(grp, 1):
                num = next_num(num)
                nid = f"NPC-{code}-{num:03d}"
                ids.append((nid, npc))
                who, desc = npc_text(npc, rname)
                rows.append(f"({k}) {npc.display}" + (f", {who}" if who else "") + f": {clip(desc, 260)}")
            n = len(grp)
            base_dir = f"assets/npcs/{R['key']}"
            add(S, gid + "-W", f"Group {gnum}: walking sheet ({', '.join(x.display for _, x in ids)})",
                f"{WALK_N.format(n=n)} Row order: " + " ".join(rows) + f" {style} {ORIGINAL_NPC}",
                [f1(nid + "-W", "npc_walk", code, npc.display, f"9 frames of {FRAME_W} x {FRAME_H} (one row of the {gid}-W sheet)", f"{base_dir}/{nid}-W_{slug(npc.display)}.png") for nid, npc in ids],
                realm=code, group=rname, note="Claude cuts one row per character into its own file.")
            add(S, gid + "-P", f"Group {gnum}: portraits", f"{BASE} {PORTRAIT_N.format(n=n)} Left to right: " + " ".join(rows) + f" Match the characters from {gid}-W. {style}",
                [f1(nid + "-P", "npc_portrait", code, npc.display, f"{PORTRAIT} x {PORTRAIT}", f"{base_dir}/{nid}-P_{slug(npc.display)}.png") for nid, npc in ids],
                realm=code, group=rname)
            bat = [(nid, npc) for nid, npc in ids if npc.battles]
            if bat:
                brows = [r for (nid, npc), r in zip(ids, rows) if npc.battles]
                add(S, gid + "-B", f"Group {gnum}: battle sprites", f"{BASE} {BATTLE_N.format(n=len(bat))} Left to right: " + " ".join(brows) + f" Match the characters from {gid}-W. {style}",
                    [f1(nid + "-B", "npc_battle", code, npc.display, f"{BATTLE_W} x {BATTLE_H}", f"{base_dir}/{nid}-B_{slug(npc.display)}.png") for nid, npc in bat],
                    realm=code, group=rname)
            stats[code] += n
        # shared trainer classes and townsfolk: no longer made in any realm. Every person is one of a kind (owner, 2026-12-01/02),
        # so a new person gets a hand-written design in tools/npc_designs*.py instead of a generic class look.
        if code in npc_designs.NO_SHARED_CLASSES:
            continue
        classes = []
        for cls, members in trainers.get(code, {}).items():
            where = sorted({clip(re.sub(r"^[A-Z .'\-]+,?\s*", "", " ".join(m.desc)).split("(")[0].strip(" ,;"), 60) for m in members if m.desc} - {""})
            classes.append((cls, "trainer", [m.display for m in members], "; ".join(where)[:160]))
        for role, cnt in sorted(generic_roles.get(code, {}).items(), key=lambda x: -x[1]):
            if role in ("REDACTOR GRUNT", "GRUNT", "REDACTOR", "REDACTOR GRUNTS", "GRUNTS"):
                continue
            classes.append((nice_name(role), "townsfolk", [], ""))
        # every realm gets 6 plain townsfolk for filling streets
        for extra in ("Townsperson (adult)", "Townsperson (elder)", "Townsperson (kid)", "Shopper", "Worker", "Traveler"):
            classes.append((extra, "townsfolk", [], ""))
        seen = set()
        uniq = []
        for c in classes:
            k = c[0].lower()
            if k not in seen:
                seen.add(k)
                uniq.append(c)
        for gi in range(0, len(uniq), 4):
            grp = uniq[gi:gi + 4]
            gnum = gi // 4 + 1
            gid = f"NPC-{code}-C{gnum:02d}"
            rows, files_w, files_p = [], [], []
            for k, (cls, kind, members, where) in enumerate(grp, 1):
                cid = f"{gid}-{k}"
                used = f" (used by {', '.join(members[:8])}{'...' if len(members) > 8 else ''})" if members else ""
                wh = f", seen at {where}" if where else ""
                rows.append(f"({k}) a generic {cls} {'trainer' if kind == 'trainer' else 'local'} of {rname}{wh}{used}: design a look that says '{cls}' at a glance")
                files_w.append(f1(cid + "-W", "npc_class_walk", code, cls, f"9 frames of {FRAME_W} x {FRAME_H}", f"assets/npcs/{R['key']}/classes/{cid}-W_{slug(cls)}.png"))
                files_p.append(f1(cid + ("-B" if kind == "trainer" else "-P"), "npc_class_battle" if kind == "trainer" else "npc_class_portrait", code, cls,
                                  f"{BATTLE_W} x {BATTLE_H}" if kind == "trainer" else f"{PORTRAIT} x {PORTRAIT}",
                                  f"assets/npcs/{R['key']}/classes/{cid}-{'B' if kind == 'trainer' else 'P'}_{slug(cls)}.png"))
            n = len(grp)
            add(S, gid + "-W", f"Shared classes {gnum}: walking sheet ({', '.join(c[0] for c in grp)})",
                f"{WALK_N.format(n=n)} Generic, reusable characters (many NPCs share them). Row order: " + " ".join(rows) + f". {style} {ORIGINAL_NPC}",
                files_w, realm=code, group=rname + " (shared classes)")
            add(S, gid + "-B", f"Shared classes {gnum}: battle sprites / portraits",
                f"{BASE} {BATTLE_N.format(n=n)} Match the characters from {gid}-W, left to right: " + " ".join(rows) + f". {style}",
                files_p, realm=code, group=rname + " (shared classes)",
                note="Trainer classes use these as battle sprites; townsfolk use the head of the same image as their portrait (Claude crops it).")
    return stats


# ===========================================================================
# Areas, buildings
# ===========================================================================
AREA_HEADERS = {"place", "new area", "area", "film set", "spot", "landmark"}
SKIP_HEADER_WORDS = ("echoes", "rings", "at noon", "clue", "offering", "trainer")


def extract_areas():
    areas = OrderedDict((c, []) for c in REALM)
    for code, fname in REALM_FILES.items():
        lines = read(fname)
        seen = set()
        for i, header, cells in table_rows(lines):
            h = [x.lower().strip("* ") for x in header]
            hi = 1 if h and h[0] == "#" else 0
            if len(h) <= hi or h[hi] not in AREA_HEADERS:
                continue
            if any(any(w in x for w in SKIP_HEADER_WORDS) for x in h):
                continue
            if len(cells) <= hi:
                continue
            raw = cells[hi]
            if not bolds(raw):
                if code != "PAN":
                    continue
            name = plain(raw)
            name = re.sub(r"\s*\((route|town|landmark|dungeon|river village)\)", "", name, flags=re.I).strip()
            name = re.sub(r"^Route [A-Z]?\d+:\s*", "", name)
            if not name or name.lower() in seen or len(name) > 70:
                continue
            seen.add(name.lower())
            rest = {h[k] if k < len(h) else str(k): cells[k] for k in range(len(cells)) if k != hi}
            kind = ""
            for k in ("kind", "what it is", "era / look", "district", "island", "where"):
                if k in rest:
                    kind = plain(rest[k])
                    break
            desc = " ".join(plain(v) for k, v in rest.items() if k not in ("opens", "needs", "how you get there", "how to get in", "#"))
            bold_in = []
            for k, v in rest.items():
                if k in ("opens", "needs", "#"):
                    continue
                bold_in += bolds(v)
            what = [plain(v) for k, v in rest.items() if k not in ("opens", "needs", "how you get there", "how to get in", "#", "kind", "tradition", "era / look", "counts as", "reached from", "where it attaches", "where it joins the map", "opens with", "district", "island")]
            desc = (kind + ". " if kind and len(kind) < 60 else "") + "; ".join(w for w in what if w)
            areas[code].append(dict(name=name, kind=kind, desc=clip(desc, 420), bolds=bold_in, realm=code, what=what,
                                    bw=("black-and-white" in desc.lower() or "black and white" in desc.lower() or "sepia" in desc.lower())))
    # hub extras (not in map tables)
    areas["PRO"] += [
        dict(name="The Margin", kind="Between the realms", desc="The blank white space between the Realms: endless white paper ground with faint blue ruled lines, floating torn page edges, pencil-sketch outlines of paths, ink-drop stepping stones, six colored doorways glowing in the distance", bolds=[], realm="PRO", bw=False),
        dict(name="The Cutting Room", kind="Dungeon", desc="The Editor's hideout inside the Margin: a huge endless editing room, floors of giant white pages, film strips and paper ribbons hanging from a dark ceiling, a central film reel hub with six cut rooms shaped like scraps of each Admin's realm (a torn dojo, a cardboard city, a smeared cartoon set, a cracked temple, a corrupted level, a foggy fake forest)", bolds=[], realm="PRO", bw=False),
        dict(name="The Grand Anthology", kind="League", desc="The league: a library-palace built like a giant open book on a plaza; an Anthology Lobby with an usher, an Ink clerk and a nurse; six champion chapter rooms (one per realm style) and the Grand Champion's room at the top looking out over the six realms floating in the Margin", bolds=[], realm="PRO", bw=False),
    ]
    return areas


BUILDING_WORDS = re.compile(r"\b(castle|tower|spire|lighthouse|academy|school|lab|labs|laboratory|museum|manor|mansion|hall|longhall|temple|"
                            r"pyramid|ziggurat|pagoda|dojo|shrine|gate|torii|arch|inn|shop|store|caf[eé]|diner|bakery|house|cottage|cabin|"
                            r"hut|shack|stall|booth|studio|studios|theater|theatre|cinema|bijou|factory|works|workshop|forge|office|"
                            r"station|church|chapel|observatory|pavilion|dome|bank|courthouse|firehouse|garage|hangar|arcade|palace|"
                            r"keep|mill|barn|farmhouse|mall|hotel|video|clubhouse|boathouse|institute|well|fountain|bridge|baths|"
                            r"bathhouse|market|library|parlor|parlour|pizzeria|inn|tavern|saloon|post|clocktower|monument|statue|"
                            r"stage|bandstand|ship|airship|ferry|tram|stones|circle|cairn|oak|tree|altar|dais|lagoon|reef|"
                            r"cistern|vault|tent|camp|tower|toll)\b", re.I)


def describe(name, lines, limit=2):
    """Up to `limit` sentences from the story text that describe a named place."""
    out = []
    pat = re.compile(r"(?<![\w'])" + re.escape(re.sub(r"^the ", "", name, flags=re.I)) + r"(?![\w'])", re.I)
    for ln in lines:
        s = ln.strip()
        if not s or s.startswith(("#", "|")) or re.match(r"^>\s*\*\*[^*]+\*\*", s) or s.startswith("**Where") or s.startswith("**Reward"):
            continue
        txt = plain(s.lstrip("> -"))
        for sent in SENT_SPLIT.split(txt.strip("()")):
            if pat.search(sent) and 30 <= len(sent) <= 260 and '"' not in sent and not re.search(r"`|_DONE|SEAL_|\b[A-Z]{3}-[A-Z]?\d|\b(open|opens|closed|Needs|Trigger)\b|[A-Z]{3,} [A-Z]{3,}", sent) \
                    and re.search(r"\b(is|stands|sits|built|shaped|looks|made of|tower|towers|rises|full of|covered|painted|glows|glowing|floats|hangs|old|tall|tiny|huge|giant|round|wooden|stone|glass|neon)\b", sent):
                if sent not in out:
                    out.append(sent.strip("() "))
                if len(out) >= limit:
                    return " ".join(out)
    return " ".join(out)


def footprint(name):
    n = name.lower()
    if n == "fountain of first words":
        return 4, 3, 1  # the big 4 x 3 fountain filling the middle of Quill Square (maps.js, 2026-12-03)
    if re.search(r"tower|spire|lighthouse|clocktower|bell spire|obelisk", n):
        return 4, 3, 6
    if re.search(r"castle|palace|pyramid|ziggurat|cathedral|stadium|anthology", n):
        return 12, 7, 6
    if re.search(r"manor|mansion|academy|school|museum|mall|hotel|studios|studio|factory|works|institute|observatory|temple|hall|longhall|hangar|keep|arcade|courthouse|library", n):
        return 9, 6, 4
    if re.search(r"stall|booth|cart|well|fountain|statue|sign|altar|dais|cairn|toll|tent|kiosk|bench|mailbox", n):
        return 2, 2, 2
    if re.search(r"gate|torii|arch|bridge|stones|circle", n):
        return 4, 2, 3
    if re.search(r"shop|store|caf|diner|bakery|house|cottage|cabin|hut|shack|inn|office|parlor|pizzeria|garage|forge|post|clubhouse|boathouse|barn|farmhouse|church|chapel|bank|firehouse|baths|bathhouse|dojo|shrine|pagoda|pavilion|video|tavern|saloon|mill", n):
        return 5, 4, 3
    return 6, 4, 3


def STD_BUILDINGS(code):
    """Buildings every town needs, plus Prologue Village's own list (from maps.js and the hub map)."""
    std = [("Healing Inn", "every town", "the realm's Healing Inn: free healing, warm windows, a heart-and-quill sign shape (no letters)"),
           ("Ink Shop", "every town", "the realm's Ink Shop: ink bottles in the window, an ink-drop sign shape (no letters)"),
           ("Small house A", "towns", "a typical small home of this realm"),
           ("Small house B", "towns", "a second typical home, different roof and color"),
           ("Large house", "towns", "a bigger two-story home of this realm"),
           ("Rift Gate arrival point", "where the Margin opens", "the realm's Rift Gate arrival structure in this realm's style, with a glowing portal space")]
    if code == "TOO":
        std += [("Healing Inn (black-and-white era)", "Gigglesburg", "the Healing Inn of the black-and-white cartoon towns"),
                ("Ink Shop (black-and-white era)", "Gigglesburg", "the Ink Shop of the black-and-white cartoon towns"),
                ("Small house (black-and-white era)", "Gigglesburg", "a bouncy rubber-hose cartoon cottage")]
    if code == "RES":
        std.insert(0, ("Joystick Palace", "Coin-Op City", "the biggest arcade in Coin-Op City: a palace-shaped building made of giant arcade cabinets with a neon crown sign shape (no letters)"))
    if code == "PRO":
        std = [("Rise & Shine Bakery", "Prologue Village", "Grandpa Wren's bakery and the player's home: a two-story cottage with a big bread-loaf sign shape, a striped awning, warm ovens glowing, the player's window upstairs"),
               ("Library-Lab", "Prologue Village", "Professor Inkwell's round library with a glass dome, book-spine pillars and a telescope"),
               ("Clocktower and Noticeboard", "Quill Square", "a tall slim village clocktower with a quill-shaped clock hand and a wooden noticeboard at its foot"),
               ("Ink Shop", "Prologue Village", "a small blue-roofed shop with ink bottles in the window (Dot's shop)"),
               ("Healing Inn", "Prologue Village", "a pink-roofed cozy inn (Nurse Comfort)"),
               ("The Bindery", "Prologue Village", "Old Spine's bookbinding workshop, a brown-roofed cottage with book-press machinery"),
               ("Sage's house", "Prologue Village", "Sage and Lexa's family home, purple roof, a trophy glinting in the window"),
               ("Rift Gate", "Prologue Village", "a tall stone arch with seven sockets in an arc (six glow, the seventh is dark red), a swirling white-pink portal between its pillars"),
               ("Fountain of First Words", "Quill Square", "a big round stone fountain filling the middle of the square (4 tiles wide, 3 deep), a wide basin with a tall center spout whose water sparkles like ink"),
               ("Story Stones", "south of the village", "a small circle of standing stones where kids play"),
               ("Barter Bea's trade cart", "Rift Gate", "a colorful trader's cart with a canopy")] + std[2:5]
    return std


def build_buildings(areas, npc_names):
    S = "5"
    texts = {c: read(f) for c, f in REALM_FILES.items()}
    out = OrderedDict((c, []) for c in REALM)
    for code, alist in areas.items():
        seen = set()

        def push(name, where, desc, fp=None):
            k = name.lower().strip()
            k = re.sub(r"^the ", "", k)
            k = re.sub(r"^[a-z]+'s ", "", k)
            if k in seen or len(name) < 3 or len(name) > 60:
                return
            if name.upper() in npc_names or name.upper() in CREATURES:
                return
            if re.search(r"chapter master|realm champion|\bseal\b|\bLv\b|SEAL_|_DONE|\bM\d\d\b|\(|\)", name):
                return
            seen.add(k)
            out[code].append(dict(name=name, where=where, desc=desc, fp=fp))
        std = STD_BUILDINGS(code)
        for name, where, desc in std:
            push(name, where, desc)
        for a in alist:
            cands = [plain(b).strip(" .,:;") for b in a["bolds"]]
            for body in (a.get("what", []) if code != "PRO" else []):
                body = re.sub(r"\([^)]*\)", "", body)
                for ph in re.split(r"(?<!No)[,;.]|\band\b|\bwith\b|:", body):
                    ph = re.sub(r"\s+landmark$", "", ph.strip())
                    ph = re.sub(r"^(the|a|an|its|their|his|her)\s+", "", ph, flags=re.I)
                    w = ph.split()
                    if not w or not ph[0].isupper() or len(w) > 5 or re.search(r"\d", ph):
                        continue
                    if not BUILDING_WORDS.fullmatch(w[-1].strip("'\"")) or re.match(r"(Under|Behind|Reached|Front|Mountain|Near|Isle|Town|Village|Big|A|An|House-fixing)\b", ph):
                        continue
                    if len(w) >= 2:
                        cands.append(ph)
            for bn in cands:
                if BUILDING_WORDS.search(bn) and bn.lower() != a["name"].lower():
                    push(bn, a["name"], a["desc"])
            if BUILDING_WORDS.search(a["name"]) and not re.search(
                    r"\b(route|span|road|lane|woods|forest|pines|bog|fields|plains|steps|pass|moor|highlands|bay|harbor|harbour|flats|mesa|canyon|gorge|caves?|isle|isles|village|town|city|district|suburbs?|hill|cove|point|landing|crossing)\b",
                    a["name"], re.I):
                push(a["name"], a["name"], a["desc"])
    for code in out:
        for name, where, desc, fp in LANDMARKS.get(code, []):
            push(name, where, desc, fp)
    total = 0
    import ingame_art
    reserved = ingame_art.section0_ids()  # Section 0 owns these IDs; Section 5 numbers around them
    norm = lambda t: re.sub(r"^the ", "", t.lower().strip())
    in_game = {(b[0].split("-")[1], norm(b[2])) for b in ingame_art.BUILDINGS} | {(o[0].split("-")[1], norm(o[1])) for o in ingame_art.OBJECTS}
    for code, blist in out.items():
        R = REALM[code]
        blist[:] = [b for b in blist if (code, norm(b["name"])) not in in_game]  # already in Section 0
        n = 0
        for b in blist:
            n += 1
            while f"BLD-{code}-{n:02d}" in reserved:
                n += 1
            bid = f"BLD-{code}-{n:02d}"
            w, h, up = b.get("fp") or footprint(b["name"])
            door = (w + 1) // 2
            size = f"{w * TILE_ART} x {(h + up) * TILE_ART} ({w} x {h} tile footprint + {up} tiles of roof/height)"
            bw = code == "TOO" and re.search(r"gigglesburg|flickerlot|whistle|velvet|inkspill", (b["where"] + b["name"]).lower())
            own = describe(b["name"], texts[code]) if b["where"] not in ("every town", "towns", "where the Margin opens") else ""
            story = (own + " Around it: " if own else "") + clip(b["desc"], 300)
            look = "Draw it in greys only, like a 1920s-30s black-and-white cartoon." if bw else ""
            txt = (f"{BASE} Building exterior for the overworld map, seen from the classic high top-down 3/4 overhead camera "
                   f"(you see the roof and the whole front wall). It sits on a grid of square tiles: footprint {w} tiles wide x {h} tiles deep, "
                   f"the roof and upper parts may rise up to {up} more tiles above. The bottom edge of the drawing is the ground line, "
                   f"perfectly straight and level, with no ground, grass or shadow around the building. DOOR: one door, 1 tile wide, on the front "
                   f"(bottom) wall in tile column {door} counted from the left (draw it clearly, it is where the player walks in). "
                   f"Building: {b['name']} ({R['name']}, at {b['where']}). {'From the story' if own or b['where'] not in ('every town', 'towns', 'where the Margin opens') else 'What it is'}: {story}. "
                   f"Realm style: {REALM_STYLE[code]}. Realm colors: {R['palette']}. Signs are blank shapes (no letters). {look}")
            add(S, bid, b["name"], txt, [f1(bid, "building", code, b["name"], size, f"assets/buildings/{R['key']}/{bid}_{slug(b['name'])}.png")],
                realm=code, group=R["name"], note=f"Door: bottom row, column {door} of {w}.")
            total += 1
        # interior prop sheets
        props = INTERIOR_PROPS.get(code, [])
        for k, (pname, plist) in enumerate(props, 1):
            pid = f"BLD-{code}-PROP-{k:02d}"
            add(S, pid, f"Interior props: {pname}",
                f"{BASE} Sheet of interior furniture and props for indoor maps, seen from the classic high top-down 3/4 overhead camera, "
                f"evenly spaced in a grid, each object sized to whole tiles (1 tile = a square cell; list says the size). {pname}, {R['name']} style "
                f"({REALM_STYLE[code]}). Realm colors: {R['palette']}. Objects: {plist}. No floor under the objects, no shadows.",
                [f1(pid, "props", code, "Interior props: " + pname, f"grid of objects on {TILE_ART} px tiles", f"assets/buildings/{R['key']}/{pid}_{slug(pname)}.png")],
                realm=code, group=R["name"] + " interior props")
    return out


INTERIOR_PROPS = {
    "PRO": [("Shared shop and inn furniture (all realms)", "Healing Inn counter (3x1) with a glowing healing machine of book pages (2x1), Ink Shop counter (3x1), ink shelf (2x1) with ink bottles, potted plant (1x1), rug (3x2), door mat (1x1), staircase up and down (1x2 each), PC-style Lorebook storage desk (1x1), waiting bench (2x1), wall clock (1x1)"),
            ("Bakery and home", "bread oven (2x2) glowing, bread shelf (2x1), bakery counter with buns (3x1), flour sacks (1x1), kitchen table with chairs (2x2), bed (1x2), bookcase (1x2), the player's desk (2x1), TV-less radio (1x1), window frames (1x1)"),
            ("Library-Lab", "tall bookshelf (1x2) and a version drawn as a white pencil sketch, starter pedestal (1x1) with a glowing page, glass Index Page case (1x1), the Professor's messy desk (2x1), globe (1x1), telescope (1x2), ladder (1x2), piles of books (1x1), Lorebook archive cabinet (2x2)")],
    "SAK": [("Dojo and homes", "tatami floor mat (1x1), sliding paper door panel (1x2), training sandbag (1x2), weapon rack (2x1), scroll on wall (1x1), low table with tea set (2x1), futon (1x2), paper lantern (1x1), bonsai (1x1), kotatsu table (2x2)"),
            ("Neon Hangar and city", "mecha console (2x1), robot arm (2x2), crates (1x1), monitor wall (3x1), arcade cabinet (1x2), ramen counter with stools (3x1), vending machine (1x2), school desk and chair (1x1), chalkboard (3x1), lockers (1x2)")],
    "CAP": [("Hero and lab", "big monitor wall (3x2), lab bench with gadgets (2x1), Tesla coil (1x2), trophy case (2x1), comic book rack (2x1), costume mannequin (1x2), police desk (2x1), filing cabinet (1x2), evidence board (2x1), holding cell bars (1x1)")],
    "TOO": [("Cartoon home and studio", "wobbly armchair (1x1), cartoon TV (1x1), rubbery lamp (1x2), piano (2x1), film projector (1x1), director's chair (1x1), paint cans (1x1), animation desk with light table (2x1), WACKO crate (1x1, a blank stamped label), theater seats (3x1), stage curtain (3x2). Give a black-and-white version of the first five")],
    "PAN": [("Temple and hall", "marble column (1x2), brazier with fire (1x1), offering bowl on a stand (1x1), scroll shelf (2x2), mosaic floor piece (2x2), throne (2x2), statue plinth (1x2), loom (2x1), longhall table with benches (3x2), lotus pond tile (2x2)")],
    "RES": [("Arcade and inn", "arcade cabinet in 4 colors (1x2 each), claw machine (2x2), prize counter (3x1), save crystal (1x2) glowing, pixel bed (1x2), block crafting table (1x1), treasure chest closed and open (1x1), ? block (1x1), pipe (1x2), checkpoint flag (1x2)")],
    "HOL": [("Cabin, diner and castle lab", "log cabin bunk (1x2), wood stove (1x1), mounted antlers (1x1), diner booth (2x1), diner counter with stools (3x1), Wall of Fame photo board (3x1, blurry photos), castle candelabra (1x1), gothic armchair (1x1), lab table with sparking machine (2x1), lightning coil (1x2), soup pot (1x1)")],
    "MAR": [("Movie-set interiors", "creaky bunk bed (1x2), campfire ring (2x2), VHS shelves (2x2), dollhouse dolls on a shelf (2x1), carnival prize booth (3x1), farmhouse rocking chair (1x1), mall bench and fountain (2x2), concession counter (3x1), velvet theater seats (3x1), old film projector (1x2), ticket booth window (2x1). Spooky-fun, never gory")],
}


# ===========================================================================
# 4. TILESETS
# ===========================================================================
LEGEND = [(".", "Grass", "TILE-xxx-01"), (",", "Flowers on grass", "TILE-xxx-01"), ('"', "Tall grass (wild Echoes, 2-frame sway)", "TILE-xxx-01"),
          ("=", "Path", "TILE-xxx-01"), ("~", "Water (3-frame animation)", "TILE-xxx-02"), ("#", "Tree", "TILE-xxx-04"),
          ("s", "Blossom tree (Sakuraden)", "TILE-SAK-04"), ("b", "Erased tree (white pencil sketch)", "TILE-MGN-01"),
          ("f", "Fence", "TILE-xxx-05"), ("x", "Margin edge (blank paper)", "TILE-MGN-01"), ("F", "Wooden floor", "TILE-xxx-INT-01"),
          ("c", "Carpet", "TILE-xxx-INT-01"), ("m", "Mat / tatami", "TILE-xxx-INT-01"), ("W", "Inside wall", "TILE-xxx-INT-01"),
          ("|", "Wall pillar / divider", "TILE-xxx-INT-01"), ("T", "Table / counter", "TILE-xxx-INT-02"), ("K", "Bookshelf", "TILE-xxx-INT-02"),
          ("G", "Gertrude the bookshelf (normal and sketch)", "BLD-PRO-PROP-03"), ("P", "Starter pedestal", "BLD-PRO-PROP-03"),
          ("O", "Oven", "BLD-PRO-PROP-02"), ("B", "Bed", "TILE-xxx-INT-02"), ("q", "Fountain", "BLD-PRO (Fountain of First Words)"),
          ("L", "Stone lantern / street lamp (glow flicker)", "TILE-xxx-05"), ("n", "Signpost", "TILE-xxx-05"),
          ("h", "Bamboo thicket (needs Cut)", "TILE-SAK-04"), ("R", "Rift Gate (2 tiles)", "BLD-PRO (Rift Gate)"),
          ("Y", "Object spot (drawn by a building or prop sprite)", "Section 5")]

CORE_SETS = [
    ("01", "Ground, paths and grass", "plain ground grass in 4 subtle variants, a flower tile in 2 variants with realm flowers, TALL GRASS where wild Echoes hide (2 frames: still and swaying), a dirt/stone PATH as a full autotile set (centre, 4 edges, 4 outer corners, 4 inner corners), a second ground type (sand, snow, paving or moss, whatever fits the realm) with its own edge set, small pebbles and leaf litter decals"),
    ("02", "Water (animated)", "deep water centre and shallow water centre, each in 3 animation frames side by side (gentle ripple loop), shoreline edges and corners as an autotile set, a waterfall in 3 frames (2 tiles tall), floating lily pads or realm floaters, a wooden dock piece, stepping stones, a surf-able wave tile"),
    ("03", "Cliffs, ledges and stairs", "cliff face (top edge, middle, bottom) in an autotile set, one-way ledge you hop down (left, middle, right), stone stairs up a cliff, a cave entrance (2x2), a climbable wall or vine (needs Climb), a dark hole, rocks and a boulder"),
    ("04", "Trees and big plants", "the realm's typical tree in 4 variants (each 2 tiles wide x 2 tiles tall), a tree-line edge piece for map borders, a bush, a small cuttable bush or thicket (needs Cut, plus a 'cut' stump), tall reeds, and the realm's special plants"),
    ("05", "Fences, signs, lamps and decor", "fence pieces (horizontal, vertical, corners, gate), a signpost (blank board), a lamp or lantern (2 frames: glow flicker), a bench, a mailbox, crates, barrels, a flower pot, a small statue, a well-like water feature, a noticeboard (blank), and 4 decor objects that only this realm has"),
    ("06", "Town paving, walls and bridges", "town plaza paving in an autotile set, low stone wall pieces, hedge pieces, a wooden bridge (horizontal and vertical), a stone bridge, a road with a curb, a market awning tile, and doorstep and window-box decals"),
]
REALM_SPECIALS = {
    "PRO": "ink-blue flowers, quill-feather grass tufts, toadstools, apple trees, paper-lantern lamps, a crayon-drawn hopscotch decal",
    "SAK": "cherry-blossom trees (pink, petals falling), bamboo thicket (needs Cut), stone toro lanterns, rice-paddy water tiles, torii-red fences, paper lanterns, maple trees, neon city paving",
    "CAP": "city sidewalk and asphalt with crosswalk stripes, fire hydrants, newspaper boxes (blank), rooftop gravel and water towers, fire escapes, alley puddles, park trees with halftone shading",
    "TOO": "bouncy cartoon trees with faces (friendly), rubber-hose flowers, desert road with painted cliffs, seafloor sand with coral and kelp, mystery-cartoon fog trees, film-strip bridge pieces",
    "PAN": "marble paving, olive trees, cypress, desert sand and reeds, snowy fjord pines, peach trees, oak and standing stones, jungle palms, cloud-edge tiles for the sky bridge",
    "RES": "chunky 8-bit grass, ? blocks, green pipes, gold ring pickups, giant mushrooms, block-built dirt and ore, racetrack asphalt with boost pads, neon arcade floor, checkpoint flags, glitch tiles that flicker (3 frames)",
    "HOL": "foggy pines, swamp water and reeds, cattails, mossy logs, loch shore pebbles, snowy rocks, gothic iron fences, gravestones (friendly), campfire (3 frames)",
    "MAR": "cloud-island edges floating in a stormy sky, rope bridge pieces, cable-car pylons, dead cornstalks, carnival ticket litter, film-strip fences, red-moon-lit grass, cobwebs (cute), jack-o'-lanterns",
}


PRO_OBJECT_AREAS = {"Ink Shop", "Healing Inn", "Sage's house", "Clocktower and Noticeboard", "Rift Gate", "Story Stones"}


def build_tiles(areas):
    S = "4"
    for code in ["PRO", "MGN", "SAK", "CAP", "TOO", "BW", "PAN", "RES", "HOL", "MAR"]:
        if code == "MGN":
            R = dict(code="MGN", key="margin", name="The Margin", palette="blank white paper, faint blue ruled lines, pencil grey, a little gold ink")
            what = ("The Margin, the blank space between the realms: white paper ground with faint ruled lines, a pencil-sketch path autotile set, "
                    "ink-drop stepping stones, torn page edges as a map border (the 'x' tile), an erased tree drawn as a white pencil sketch (the 'b' tile), "
                    "an erased bush and erased fence in sketch style, the colored glowing doorway frames to each realm (6 small portals: pink, red, "
                    "black-and-white, gold, green, dark blue, plus one dark-red sealed one), floating paper scraps, and a 'blank sketch' version of grass, "
                    "path and water (white with grey pencil lines) used when the Redactors erase an area")
            add(S, "TILE-MGN-01", "The Margin and erased (sketch) tiles", f"{BASE_TILE} {what}. Each tile is a square cell; trees and portals take 2x2 cells.",
                [f1("TILE-MGN-01", "tileset", "PRO", "Margin and erased tiles", f"grid of {TILE_ART} x {TILE_ART} tiles", "assets/tiles/margin/TILE-MGN-01_margin.png")],
                realm="PRO", group="The Margin")
            continue
        if code == "BW":
            what = ("Toonvale's early cartoon areas (Inkspill Landing, Gigglesburg, Whistle Lane, Flickerlot, the Velvet Crackle) drawn ONLY in greys "
                    "like a 1920s-30s black-and-white rubber-hose cartoon with film grain: grass, flowers that bounce, tall grass (2 frames), path autotile, "
                    "water (3 frames), dancing trees with friendly faces (2x2, 2 frames), cliffs, fences, a lamp post, a signpost, a bandstand step, "
                    "a film-scratch decal. Also the SAME grass, path and tree in a 'color splash' version (grey with bright paint splashes) for "
                    "Technicolor Crossing where color is arriving")
            add(S, "TILE-TOO-BW-01", "Toonvale black-and-white tileset", f"{BASE_TILE} {what}. Each tile is a square cell; trees take 2x2 cells.",
                [f1("TILE-TOO-BW-01", "tileset", "TOO", "Toonvale black-and-white tiles", f"grid of {TILE_ART} x {TILE_ART} tiles", "assets/tiles/toonvale/TILE-TOO-BW-01_black_and_white.png")],
                realm="TOO", group="Toonvale")
            continue
        R = REALM[code]
        for num, title, what in CORE_SETS:
            tid = f"TILE-{code}-{num}"
            txt = (f"{BASE_TILE} {R['name']} {title}: {what}. Realm look: {REALM_STYLE[code]}. Realm specials to include where they fit: "
                   f"{REALM_SPECIALS[code]}. Realm colors: {R['palette']}. Each tile is one square cell; big objects use 2x2 cells.")
            add(S, tid, f"{R['name']}: {title}", txt,
                [f1(tid, "tileset", code, f"{R['name']} {title}", f"grid of {TILE_ART} x {TILE_ART} tiles", f"assets/tiles/{R['key']}/{tid}_{slug(title)}.png")],
                realm=code, group=R["name"])
        for num, title, what in (("INT-01", "Interior floors, walls, doors and windows", "wooden floor in 2 variants, stone or tile floor, carpet with edges (autotile), a mat or tatami tile, inside wall (top, middle, bottom trim), wall corners, a wall pillar, a door in the back wall, an exit doormat at the bottom, windows with daylight and night versions, wallpaper in the realm style, stairs going up and down"),
                                 ("INT-02", "Interior furniture", "table and counter pieces (left, middle, right), chair, bookshelf (1x2) full of books, bed (1x2), cupboard, potted plant, rug, lamp, fireplace or stove, wall picture (no text), clock, and 4 furniture pieces only this realm has")):
            tid = f"TILE-{code}-{num}"
            add(S, tid, f"{R['name']}: {title}",
                f"{BASE_TILE} {R['name']} {title}: {what}. Realm look: {REALM_STYLE[code]}. Realm colors: {R['palette']}. Each tile is one square cell.",
                [f1(tid, "tileset", code, f"{R['name']} {title}", f"grid of {TILE_ART} x {TILE_ART} tiles", f"assets/tiles/{R['key']}/{tid}_{slug(title)}.png")],
                realm=code, group=R["name"])
        alist = [a for a in areas.get(code, []) if not (code == "PRO" and a["name"] in PRO_OBJECT_AREAS)]
        for n, a in enumerate(alist, 1):
            tid = f"TILE-{code}-A{n:02d}"
            bw = code == "TOO" and a["bw"]
            extra = " Draw it in greys only (black-and-white cartoon era), matching TILE-TOO-BW-01." if bw else ""
            txt = (f"{BASE_TILE} Area accent tiles for {a['name']} in {R['name']} ({a['kind'] or 'area'}): the ground, path, wall, plant and decor "
                   f"tiles that make this place look different from the rest of the realm (it reuses the realm's core tiles TILE-{code}-01 to -06 for "
                   f"everything else). From the story: {clip(a['desc'], 420)}. Include about 24 tiles: 2 ground variants with edges, its special path "
                   f"or floor, its walls or borders, 6 to 10 decor objects (1x1 or 2x2) that only this place has. Realm colors: {R['palette']}.{extra}")
            add(S, tid, f"{R['name']}: {a['name']} accent tiles", txt,
                [f1(tid, "tileset", code, f"{a['name']} accent tiles", f"grid of {TILE_ART} x {TILE_ART} tiles", f"assets/tiles/{R['key']}/{tid}_{slug(a['name'])}.png")],
                realm=code, group=R["name"] + " areas")


# ===========================================================================
# 6. BATTLE BACKGROUNDS
# ===========================================================================
AREA_TYPES = [
    ("cave", "cave, tunnel or mine", r"cave|caves|tunnel|mine|grotto|cistern|underdeep|sewer|crypt|starwell|deep|reject pile|loop below|saltdeep"),
    ("swamp", "swamp or bog", r"bog|swamp|bayou|marsh|mire"),
    ("snow", "snowy mountain", r"snow|frost|ice|floe|arctic|yukimi|winter|fjord|frostfang|glacier|jinglemoor|skaldhall"),
    ("desert", "desert or canyon", r"desert|canyon|mesa|sand|dune|gulch|sunreed|pyramid|drive-in|badlands|billabong"),
    ("water", "shore, harbor or water", r"harbor|harbour|bay|beach|lake|loch|river|cove|sea|reef|lagoon|pond|docks|pier|isle|atoll|kelp|bubbleton|seafloor|thunderhead|undertow|grotto|falls|lido"),
    ("sky", "sky, bridge or rooftop", r"sky|bridge|cloud|span|rooftop|roof|keystone|tower top|heights|orbit|neon skyway|ferry"),
    ("forest", "forest or woods", r"forest|woods|pines|grove|bamboo|jungle|orchard|wood|steamwood|hollow|oak|birch|stickwood|sporewood|mistwood"),
    ("mountain", "mountain path or peak", r"peak|mountain|steps|summit|pass|ridge|highlands|cliff|terraces|hill"),
    ("indoor", "indoors (hall, lab, shop or house)", r"academy|school|lab|museum|hall|studio|studios|manor|mall|store|video|hotel|factory|castle|house|temple|palace|arcade|diner|works|dome|office|hangar|keep|pagoda|dojo|library|baths|pizzeria|theater|cinema|room|vault|tower|spire|lighthouse|inn|shop"),
    ("town", "town street or plaza", r"town|city|village|plaza|street|alley|suburb|market|square|lane|row|landing|crossing|lot|camp|ward|ranch|outpost|carnival|cul-de-sac|backlot|farmhouse|cornfield"),
    ("field", "grassy field or route", r"."),
]


def area_type(a):
    for text in (a["name"], a["kind"][:80]):
        n = text.lower()
        for key, label, pat in AREA_TYPES[:-1]:
            if re.search(r"\b(?:" + pat + r")\b", n):
                return key
        if re.search(r"(burg|ton|ville|crook|by)\b", n):
            return "town"
    return "field"


def build_battle_bgs(areas, story_text):
    S = "6"
    pads = ("Leave two flat, clear oval ground pads where creatures stand, with nothing on them: the ENEMY pad centred at about 71% across "
            "and 40% down (an oval about 31% of the width wide and 13% of the height tall), and the PLAYER pad centred at about 24% across and "
            "65% down (an oval about 37% wide and 13% tall), the player pad bigger because it is closer. The bottom 28% of the image will be "
            "covered by the command box, so keep it simple ground. The top-left and lower-right corners will hold info boxes, so keep them calm. "
            "Full-bleed image, landscape 16:9, no characters, no creatures, no text.")
    count = 0
    for code, alist in areas.items():
        R = REALM[code]
        types = OrderedDict()
        for a in alist:
            t = area_type(a)
            types.setdefault(t, []).append(a)
        n = 0
        for t, members in types.items():
            label = dict((k, l) for k, l, _ in AREA_TYPES)[t]
            names = ", ".join(m["name"] for m in members[:8])
            descs = " ".join(clip(m["desc"], 140) for m in members[:3])
            n += 1
            bid = f"BG-{code}-{n:02d}"
            night_only = code == "MAR"
            txt = (f"{BASE_SCENE} Battle background for a monster-collecting RPG, 1920 x 1080, {R['name']}: a {label} scene. "
                   f"Used for: {names}. From the story: {descs} Realm look: {REALM_STYLE[code]}. Realm colors: {R['palette']}. "
                   f"{'It is always night here: a blood-red moon in a stormy purple sky. ' if night_only else 'Daytime. '}{pads}")
            add(S, bid, f"{R['name']}: {label}" + (" (night)" if night_only else " (day)"), txt,
                [f1(bid, "battle_bg", code, f"{label} ({names[:60]})", SCREEN, f"assets/battle_bg/{R['key']}/{bid}_{t}.png")],
                realm=code, group=R["name"])
            count += 1
            outdoor = t not in ("cave", "indoor")
            needs_night = outdoor and not night_only and any(
                re.search(re.escape(m["name"].split(" and ")[0]) + r"[^.\n]{0,80}\bnight\b|\bnight\b[^.\n]{0,80}" + re.escape(m["name"].split(" and ")[0]),
                          story_text[code], re.I) for m in members)
            if code == "HOL" and outdoor:
                needs_night = True
            if needs_night:
                add(S, bid + "-N", f"{R['name']}: {label} (night)",
                    f"{BASE_SCENE} NIGHT version of {bid}: exactly the same layout, ground pads and landmarks as {bid}, but at night: deep blue "
                    f"sky with stars and a moon, cool moonlight, warm lamp or lantern glows where the place has lights. {pads}",
                    [f1(bid + "-N", "battle_bg", code, f"{label} night", SCREEN, f"assets/battle_bg/{R['key']}/{bid}-N_{t}_night.png")],
                    realm=code, group=R["name"], note=f"Upload {bid} first and ask for the night version so the layout matches.")
                count += 1
    # special arenas
    arenas = ARENAS + [(f"BG-SOV-{i:02d}", f"Sovereign Trial arena: {nm}", code, f"the place where the Sovereign {nm} ({nod}) is faced, themed on its look ({look}); the creature itself is NOT in the picture")
                       for i, (nm, code, nod, look) in enumerate(sovereign_list(), 1)]
    for bid, title, code, desc in arenas:
        R = REALM[code]
        add(S, bid, title, f"{BASE_SCENE} Battle background for a monster-collecting RPG, 1920 x 1080: {desc}. Realm colors: {R['palette']}. {pads}",
            [f1(bid, "battle_bg", code, title, SCREEN, f"assets/battle_bg/special/{bid}_{slug(title)}.png")], realm=code, group="Special arenas")


def sovereign_list():
    out = []
    for key, pair in BR.SOVEREIGNS.items():
        code = BR.CODES[key]
        for s in pair:
            out.append((s[0], code, s[2], s[3]))
    o = BR.ORIGIN
    out.append((o[0], "PRO", o[2], o[3]))
    return out


ARENAS = [
    ("BG-ARN-SAK-1", "Ippo Dojo (Sensei Hayate)", "SAK", "inside a traditional wooden dojo with tatami, paper doors, a hanging scroll (blank) and a training sandbag, warm afternoon light"),
    ("BG-ARN-SAK-2", "Neon Hangar launch bay (Captain Rin)", "SAK", "a giant mecha hangar launch bay with neon cyan lights, scaffolding and a huge robot silhouette in the back"),
    ("BG-ARN-SAK-3", "Starfall Academy stage (Mira Starlight)", "SAK", "a concert stage with spotlights, star-shaped lights and pink-cyan curtains"),
    ("BG-ARN-SAK-4", "The Spirit Gate at dusk (Kuro the Ronin)", "SAK", "a shrine courtyard in front of a great red spirit gate at dusk, lanterns lit, falling petals"),
    ("BG-ARN-CAP-1", "Valor Dome (Captain Valor)", "CAP", "a heroic arena dome with comic-book spotlights, banners of plain color, cheering silhouettes"),
    ("BG-ARN-CAP-2", "The Roost clocktower (The Nightjar)", "CAP", "inside an old clocktower at night with big gears, rain on the clock face and a searchlight beam"),
    ("BG-ARN-CAP-3", "Volta Labs (Dr. Volta)", "CAP", "a secret science lab with Tesla coils, sparks and glowing tubes"),
    ("BG-ARN-CAP-4", "Mayhem Manor ballroom (Queen Mayhem)", "CAP", "a reformed villain's manor ballroom with playing-card floor tiles, purple-green lights and a jester-crown chandelier"),
    ("BG-ARN-TOO-1", "Gigglesburg bandstand (Mayor Gigglesworth)", "TOO", "a black-and-white 1930s cartoon town square with a bandstand, everything bouncing to music, film grain. Greys only"),
    ("BG-ARN-TOO-2", "The WACKO Factory floor (Professor Wackoff)", "TOO", "a zany cartoon factory with conveyor belts, crates with blank stamped labels and gadgets that backfire"),
    ("BG-ARN-TOO-3", "The sunken ship deck (Captain Barnacle)", "TOO", "the deck of an old sunken ship on a bright cartoon seafloor, lantern fish and bubbles"),
    ("BG-ARN-TOO-4", "Spookington Manor seance room (Madame Mystery)", "TOO", "a foggy mystery-cartoon mansion parlor with a seance table, sliding bookcases and friendly ghosts"),
    ("BG-ARN-PAN-1", "The Oracle's Spring (Oracle Delphine)", "PAN", "a marble spring sanctuary with laurel trees and shimmering water"),
    ("BG-ARN-PAN-2", "Hall of Scales (Pharaoh Sefu)", "PAN", "a torch-lit Egyptian-inspired hall with great scales and lapis-and-gold columns"),
    ("BG-ARN-PAN-3", "The Longhall (Skald Bjorn)", "PAN", "a Norse-inspired longhall with a firepit, carved pillars and a saga wall"),
    ("BG-ARN-PAN-4", "The Wind Temple (Priestess Itzel)", "PAN", "a Mesoamerican-inspired wind temple top above the clouds with feather banners"),
    ("BG-ARN-RES-1", "Turbo Loop track (Speedrunner Zip)", "RES", "a pixel racetrack with loops, boost pads and a grandstand"),
    ("BG-ARN-RES-2", "Blockton build site (Builder Bex)", "RES", "a block-built canyon arena with scaffolds and ore"),
    ("BG-ARN-RES-3", "Coin-Op championship floor (Arcade King Pix)", "RES", "a neon arcade championship stage with giant cabinets"),
    ("BG-ARN-RES-4", "Checkpoint Keep tabletop hall (Dungeon Master Lyle)", "RES", "a castle hall laid out like a giant game board with dice"),
    ("BG-ARN-HOL-1", "Ranger Station clearing (Ranger Hollis)", "HOL", "a misty pine clearing beside a ranger lookout tower"),
    ("BG-ARN-HOL-2", "Loch Morrow boathouse dock (Professor Fogg)", "HOL", "a foggy loch dock by an old boathouse with sonar gear"),
    ("BG-ARN-HOL-3", "Castle Nocturne great hall (Countess Vesper)", "HOL", "a candle-lit gothic castle hall with tall windows and a moon"),
    ("BG-ARN-HOL-4", "The Stormtower Castle Lab (Dr. Ada Galvani)", "HOL", "a stormy tower-top lab with lightning rods and sparking machines"),
    ("BG-ARN-MAR-1", "Camp Blackwater campfire (Scout Calloway)", "MAR", "a summer-camp campfire by a dark lake at night under the blood moon"),
    ("BG-ARN-MAR-2", "Dollhouse Manor nursery (Madame Marionette)", "MAR", "a giant dollhouse room with one wall missing, toy furniture and puppet strings"),
    ("BG-ARN-MAR-3", "Static Video back room (Professor Static)", "MAR", "a 1980s video rental store with shelves of tapes and TVs showing static"),
    ("BG-ARN-MAR-4", "Deadmart Mall food court (Bonnie Graves)", "MAR", "an empty mall food court with flickering signs (blank) and a fountain"),
    ("BG-ARN-MAR-5", "Projection Tower roof (The Projectionist)", "MAR", "the top of a lighthouse-shaped projection booth in a thunderstorm, a giant beam pointing down at six glowing realms below"),
    ("BG-ARN-PRO-1", "Anthology chapter room: Sakuraden (Shogun Akari)", "PRO", "a grand book-palace chamber themed like a castle keep throne room with cherry blossoms"),
    ("BG-ARN-PRO-2", "Anthology chapter room: Capeworth (Commissioner Steele)", "PRO", "a book-palace chamber themed like a rooftop at night with a signal lamp"),
    ("BG-ARN-PRO-3", "Anthology chapter room: Toonvale (Director Reel)", "PRO", "a book-palace chamber themed like a movie studio soundstage"),
    ("BG-ARN-PRO-4", "Anthology chapter room: Pantheos (High Archon Selene)", "PRO", "a book-palace chamber themed like a sun-and-moon temple"),
    ("BG-ARN-PRO-5", "Anthology chapter room: Respawn Reach (Player Zero)", "PRO", "a book-palace chamber themed like the inside of a giant game screen"),
    ("BG-ARN-PRO-6", "Anthology chapter room: Hollowmere (Old Man Barrow)", "PRO", "a book-palace chamber themed like a campfire under foggy pines"),
    ("BG-ARN-PRO-7", "The Last Chapter (Grand Champion Lexa)", "PRO", "the top of the Grand Anthology: a balcony of giant open book pages looking out over the six realms floating in the Margin"),
    ("BG-ARN-PRO-8", "Professor's Library-Lab (first battle)", "PRO", "inside a round library with a glass dome and bookshelves"),
    ("BG-ARN-PRO-9", "Prologue Village meadow", "PRO", "a sunny meadow with ink-blue flowers outside the village"),
    ("BG-ARN-PRO-10", "The Blank Village (Interlude II double battle)", "PRO", "Prologue Village drained to blank white paper, everything a grey pencil sketch"),
    ("BG-ARN-PRO-11", "The Cutting Room central reel (the Editor)", "PRO", "a vast editing room of white page floors, a giant film reel hub, hanging film strips"),
    ("BG-ARN-PRO-12", "The Margin", "PRO", "endless white paper with faint ruled lines, pencil sketches of paths and six glowing doorways far away"),
]


# ===========================================================================
# 7. ITEMS and GEAR
# ===========================================================================
def gear_from_style_js():
    out = []
    path = os.path.join(ROOT, "game", "js", "style.js")
    txt = open(path, encoding="utf-8").read()
    for m in re.finditer(r'(\w+): \{ name: "([^"]+)", slot: "(\w+)", desc: "([^"]+)"', txt):
        realm = "PRO" if m.group(1) in ("pf_cap", "pf_jacket", "baker_scarf", "ink_satchel", "merchant_badge", "cargo_shorts") else "SAK"
        out.append(dict(name=m.group(2), slot=m.group(3), look="", power=m.group(4), realm=realm))
    return out


def extract_gear():
    gear = OrderedDict()
    for g in gear_from_style_js():
        gear[g["name"].lower()] = g
    sources = list(REALM_FILES.items())
    if os.path.exists(os.path.join(STORY, "10_GAME_SYSTEMS.md")):
        sources.append(("SYS", "10_GAME_SYSTEMS.md"))
    names_by_realm = {"sakuraden": "SAK", "capeworth": "CAP", "toonvale": "TOO", "pantheos": "PAN", "respawn": "RES",
                      "hollowmere": "HOL", "marquee": "MAR", "midnight": "MAR", "starter": "PRO"}
    for code0, fname in sources:
        lines = read(fname)
        text = "\n".join(lines)
        sub = {}
        cur = code0
        for i, ln in enumerate(lines):
            if code0 == "SYS" and (ln.startswith("**") or ln.startswith("#")):
                for k, v in names_by_realm.items():
                    if k in ln.lower():
                        cur = v
                        break
            sub[i] = cur
        for i, header, cells in table_rows(lines):
            code = sub.get(i, code0)
            if code == "SYS":
                continue
            h = [x.lower().strip("* ") for x in header]
            if "gear" not in h or "slot" not in h:
                continue
            gi, si = h.index("gear"), h.index("slot")
            if len(cells) <= max(gi, si):
                continue
            name = plain(cells[gi])
            slot = plain(cells[si]).replace("Full suit", "Full Outfit")
            if not name or name.lower() in ("gear",) or "→" in name:
                continue
            if slot not in ("Head", "Top", "Bottom", "Shoes", "Accessory", "Back", "Full Outfit"):
                if "full" in slot.lower():
                    slot = "Full Outfit"
                else:
                    continue
            look = ""
            for lk in ("looks like", "look"):
                if lk in h and len(cells) > h.index(lk):
                    look = plain(cells[h.index(lk)])
            if not look:
                m = re.search(r"\*\*" + re.escape(name) + r"\*\*\s*\((Head|Top|Bottom|Shoes|Accessory|Back|Full[^)]*)\)\.\s*([^*\n]+)", text)
                if m:
                    look = plain(m.group(2)).strip()
            power = ""
            for pk in ("power-up", "effect"):
                if pk in h and len(cells) > h.index(pk):
                    power = clip(plain(cells[h.index(pk)]), 140)
            key = name.lower()
            if key in gear:
                if look and not gear[key]["look"]:
                    gear[key]["look"] = look
                continue
            gear[key] = dict(name=name, slot=slot, look=clip(look, 240), realm=code, power=power)
    counters = defaultdict(int)
    out = []
    for g in gear.values():
        counters[g["realm"]] += 1
        g["id"] = f"GEAR-{g['realm']}-{counters[g['realm']]:02d}"
        out.append(g)
    return out


SKIP_ITEMS = {"wardrobe", "flags", "offerings", "gift echoes", "free dock", "moon room", "inn phone", "starter house", "tm-scrolls",
              "taleshard echo", "headband", "pageturner", "evidence lens, zoom strap", "calm tea", "chain mode", "chain yank", "warp button"}


def split_names(nm):
    parts = [p.strip() for p in re.split(r"\s+\+\s+|\s*/\s*", nm) if p.strip()]
    if len(parts) > 1 and len(parts[-1].split()) >= 2 and all(len(p.split()) == 1 for p in parts[:-1]):
        suffix = parts[-1].split()[-1]
        parts = [p + " " + suffix if len(p.split()) == 1 else p for p in parts]
    return parts


ITEM_BASE = [
    ("Plain Ink", "ink", "PRO", "a small round black ink pot with a cork and a paper label (blank)"),
    ("Fine Ink", "ink", "PRO", "a blue ink pot with a ribbon tied around the neck"),
    ("Gilded Ink", "ink", "PRO", "a gold-trimmed ink pot with a shine"),
    ("Master Ink", "ink", "PRO", "a rainbow-swirl ink pot with a tiny crown stopper"),
    ("Sakura Ink", "ink", "SAK", "a pink ink pot with a cherry blossom on the cork"),
    ("Comic Ink", "ink", "CAP", "a red ink pot with halftone dots and a comic star burst"),
    ("Toon Ink", "ink", "TOO", "a black-and-white ink pot with big cartoon eyes"),
    ("Ichor Ink", "ink", "PAN", "a glowing gold ink pot with a meander pattern band"),
    ("Pixel Ink", "ink", "RES", "a green ink pot made of chunky 8-bit pixels"),
    ("Moonblood Ink", "ink", "HOL", "a dark red ink pot with a silver crescent moon"),
    ("Reel Ink", "ink", "MAR", "a sepia ink pot with a little film reel on the label"),
    ("Honey Bun", "healing", "PRO", "Grandpa's glazed honey bun"),
    ("Tonic", "healing", "PRO", "a small round potion bottle with green liquid and a quill-shaped stopper"),
    ("Super Tonic", "healing", "PRO", "a bigger tonic bottle with blue liquid"),
    ("Max Tonic", "healing", "PRO", "a tall tonic bottle with gold liquid"),
    ("Complete Tonic", "healing", "PRO", "a sparkling rainbow tonic bottle"),
    ("Grand Tonic", "healing", "PAN", "an amphora-shaped tonic with gold liquid"),
    ("Revive Quill", "healing", "PRO", "a glowing feather quill with a soft halo"),
    ("Grand Revive Quill", "healing", "PRO", "a large golden glowing quill"),
    ("Burn Salve", "healing", "PRO", "a small tin of cooling blue salve"),
    ("Thaw Tea", "healing", "PRO", "a steaming cup of orange tea"),
    ("Wake Bell", "healing", "PRO", "a little brass hand bell"),
    ("Antidote", "healing", "PRO", "a small vial of green antidote with a leaf"),
    ("Calm Charm", "healing", "PRO", "a soft blue charm that cures fear"),
    ("Clarity Tea", "healing", "PRO", "a clear cup of pale tea with a spiral of steam"),
    ("Bond Treat", "healing", "PRO", "a heart-shaped cookie"),
    ("Repel Spray", "healing", "PRO", "a spray bottle with a little 'no entry' swirl"),
    ("Rice Ball", "healing", "SAK", "a triangle rice ball wrapped in seaweed"),
    ("Lorebook", "key", "PRO", "the player's glowing magic book with a quill bookmark"),
    ("Index Page", "key", "PRO", "a golden glowing page covered in a map of tiny glowing dots (no letters)"),
    ("The Pageturner", "key", "PRO", "a little page-shaped phone device, cream and gold"),
    ("Night Ferry Ticket", "key", "PRO", "a worn paper ticket edged in red (no writing)"),
    ("Gauntlet Case", "key", "CAP", "a glass-and-gold case with six empty gem slots that a creature can hold"),
]


def extract_items(gear_names, npc_names):
    items = OrderedDict()

    def put(name, kind, realm, desc):
        name = plain(name).strip(" .,:;")
        name = re.sub(r"^\d+\s+", "", name)
        if not name or name.lower() in SKIP_ITEMS or '"' in name or "," in name or name.startswith(("Moves:", "The seven")):
            return
        if len(name) > 48 or "→" in name or re.match(r"^(Level|Lv|Max Bond|Trade|Knows|Hold|Win|Walk|Lose|Surf|Use)\b", name):
            return
        if name.lower() in gear_names or name.upper() in CREATURES or name.upper() in npc_names:
            return
        if kind != "base" and re.search(r"\b(move|tutor|lessons?|club|quest|chapter|weather|calendar|phone calls|alignment|"
                                        r"steps|crits?|battles?|wins?|levels?)\b", name, re.I):
            return
        if kind == "base":
            kind = "item"
        key = name.lower()
        if key in items:
            return
        items[key] = dict(name=name, kind=kind, realm=realm, desc=clip(plain(desc), 200))
    for n, k, r, d in ITEM_BASE:
        put(n, "base", r, d)
        items[n.lower()]["kind"] = k
    # 09 guide: key, held and evolution items
    g = read("09_ITEMS_AND_EVOLUTION_GUIDE.md")
    fmap = {"`01`": "PRO", "`02`": "SAK", "`03`": "CAP", "`04`": "TOO", "`05`": "PAN", "`06`": "RES", "`07`": "HOL", "`08`": "MAR"}
    head_realm = {}
    cur = "PRO"
    names_by_realm = {"Sakuraden": "SAK", "Capeworth": "CAP", "Toonvale": "TOO", "Pantheos": "PAN", "Respawn Reach": "RES",
                      "Hollowmere": "HOL", "The Midnight Marquee": "MAR", "Midnight Marquee": "MAR"}
    for i, ln in enumerate(g):
        if ln.startswith("### "):
            t = plain(ln[4:]).split(" (")[0].strip()
            cur = names_by_realm.get(t, cur)
        head_realm[i] = cur
    for i, header, cells in table_rows(g):
        if not header or header[0].lower() != "item":
            continue
        realm = fmap.get(cells[-1].split(",")[0].strip(), head_realm.get(i, "PRO"))
        first = cells[0]
        if re.search(r"\((move|tab|sound|system)\b", first, re.I):
            continue
        names = bolds(first)
        if not names:
            names = [x.strip() for x in re.split(r",| and ", plain(first))]
        for nm in names:
            for part in split_names(nm):
                put(part, "item", realm, cells[1] if len(cells) > 1 else "")
        rest = re.sub(r"\*\*[^*]+\*\*", "", first)
        m = re.search(r"\(([^)]*)\)", rest)
        if m and "+" in first:
            for part in m.group(1).split(","):
                put(part, "offering", realm, "an offering")
    # realm item tables
    for code, fname in REALM_FILES.items():
        lines = read(fname)
        for i, header, cells in table_rows(lines):
            h0 = plain(header[0]).lower()
            if h0 not in ("item", "thing", "item / method", "items"):
                continue
            hl = [x.lower() for x in header]
            if h0 == "thing":
                kind_col = hl.index("kind") if "kind" in hl else (hl.index("type") if "type" in hl else None)
                if kind_col is None or len(cells) <= kind_col or not re.search(r"item|tool|held|key|treat|offering|gag", cells[kind_col], re.I):
                    continue
            first = cells[0]
            if re.search(r"\((move|tab|sound|system)\b", first, re.I):
                continue
            if "kind" in hl and len(cells) > hl.index("kind") and re.search(r"system|move|flag|place", cells[hl.index("kind")], re.I):
                continue
            names = bolds(first) or [plain(first)]
            desc = " ".join(plain(c) for c in cells[1:3])
            for nm in names:
                for part in split_names(nm):
                    put(part, "item", code, desc)
    # crests, eggs, taleshards, seals
    for nm, code, nod, look in sovereign_list():
        put(f"{nm}'s Crest", "crest", code, f"a round medallion showing the symbol of {nm} ({nod}): {look}")
    for key, lines_ in BR.LINES.items():
        for ln in lines_:
            if ln[1] == "paragon":
                code = BR.CODES[key]
                put(f"Paragon Egg ({ln[0]})", "egg", code, f"an egg patterned like the {ln[0]} line: {ln[4][0][2]}")
    for nm, code, col in (("Blossom Taleshard", "SAK", "pink"), ("Valor Taleshard", "CAP", "red"), ("Laughter Taleshard", "TOO", "black-and-white with a rainbow glint"),
                          ("Legend Taleshard", "PAN", "gold"), ("Continue Taleshard", "RES", "green, blinking like a save icon"),
                          ("Mystery Taleshard", "HOL", "dark blue, foggy inside"), ("Midnight Taleshard", "MAR", "blood-moon red")):
        put(nm, "taleshard", code, f"a glowing crystal shard, {col}")
        put(nm.replace("Taleshard", "Taleshard Echo"), "taleshard", code, f"a smaller glowing copy of the {col} crystal shard in a little gold clasp")
    return list(items.values())


SEALS = {
    "SAK": [("Fist Seal", "a fist"), ("Gear Seal", "a gear"), ("Star Seal", "a star"), ("Blade Seal", "a sword")],
    "CAP": [("Valor Seal", "a shield"), ("Roost Seal", "a nightjar bird"), ("Spark Seal", "a lightning spark"), ("Mayhem Seal", "a jester crown")],
    "TOO": [("Giggle Seal", "a laughing mouth"), ("Backfire Seal", "a puff of smoke"), ("Barnacle Seal", "an anchor"), ("Séance Seal", "a crystal ball")],
    "PAN": [("Laurel Seal", "a laurel wreath"), ("Scarab Seal", "a scarab"), ("Rune Seal", "a rune stone (abstract, not a real letter)"), ("Plume Seal", "a feather")],
    "RES": [("Split Seal", "a split stopwatch"), ("Block Seal", "a block"), ("Token Seal", "an arcade token"), ("Boss Key Seal", "a key")],
    "HOL": [("Trail Seal", "a footprint"), ("Ripple Seal", "a water ripple"), ("Fang Seal", "a fang"), ("Storm Seal", "a lightning rod")],
    "MAR": [("Campfire Stub", "a campfire"), ("Puppet Stub", "puppet strings"), ("Rewind Stub", "a rewind arrow"), ("Survivor Stub", "a hockey stick"), ("The Final Reel", "a golden film reel")],
}


ITEM_NO = [0]


def build_items(items, gear):
    S = "7"
    for code in REALM:
        R = REALM[code]
        mine = [it for it in items if it["realm"] == code]
        for n0 in range(0, len(mine), 12):
            chunk = mine[n0:n0 + 12]
            sid = f"ITEM-{code}-S{n0 // 12 + 1:02d}"
            files, rows = [], []
            for it in chunk:
                ITEM_NO[0] += 1
                iid = f"ITEM-{ITEM_NO[0]:04d}"
                it["id"] = iid
                files.append(f1(iid, "item_icon", code, it["name"], f"{ICON} x {ICON}", f"assets/items/{iid}_{slug(it['name'])}.png"))
                d = it["desc"]
                if it["kind"] not in ("ink", "healing", "crest", "egg", "taleshard", "key", "offering") or not d:
                    d = f"design it from its name (in the game: {d or 'a story item'})"
                rows.append(f"({len(rows) + 1}) {it['name']}: {d}")
            add(S, sid, f"{R['name']} items {n0 // 12 + 1} ({chunk[0]['id']} to {chunk[-1]['id']})",
                f"{BASE} Sheet of item icons for the bag menu: a grid of 4 COLUMNS x 3 ROWS of equal square cells (fill left to right, top to "
                f"bottom, leave unused cells empty), one item centred in each cell, each a clear readable object at small size, slight 3/4 "
                f"view, no labels. Realm style: {R['name']} ({R['palette']}). Items: " + " ".join(rows),
                files, realm=code, group="Items")
    # badges
    for code, lst in SEALS.items():
        R = REALM[code]
        sid = f"ITEM-BADGE-{code}"
        files = [f1(f"{sid}-{k}", "badge", code, nm, f"{ICON} x {ICON}", f"assets/items/badges/{sid}-{k}_{slug(nm)}.png") for k, (nm, _) in enumerate(lst, 1)]
        what = "ticket-stub shaped badges (a torn movie ticket with a symbol, no writing), the last one a larger golden film reel medal" if code == "MAR" else "round enamel badges with a gold rim"
        add(S, sid, f"{R['name']} {'Ticket Stubs' if code == 'MAR' else 'Chapter Seals'}",
            f"{BASE} {len(lst)} {what}, side by side in equal square cells, each a different symbol, realm colors {R['palette']}: "
            + "; ".join(f"({k}) {nm}: {sym}" for k, (nm, sym) in enumerate(lst, 1)) + ". Shiny, like a collectible pin.",
            files, realm=code, group="Badges")
    # gear icons
    for code in REALM:
        mine = [g for g in gear if g["realm"] == code]
        for n0 in range(0, len(mine), 12):
            chunk = mine[n0:n0 + 12]
            sid = f"GEAR-{code}-S{n0 // 12 + 1:02d}"
            rows = [f"({k}) {g['name']} ({g['slot']}): {g['look'] or 'design it from its name; it gives: ' + (g.get('power') or 'a small bonus')}" for k, g in enumerate(chunk, 1)]
            files = [f1(g["id"], "gear_icon", code, g["name"] + " (" + g["slot"] + ")", f"{ICON} x {ICON}", f"assets/gear/{g['id']}_{slug(g['name'])}.png") for g in chunk]
            add(S, sid, f"{REALM[code]['name']} gear icons {n0 // 12 + 1}",
                f"{BASE} Sheet of wearable-gear icons for the Wardrobe menu: a grid of 4 COLUMNS x 3 ROWS of equal square cells (fill left to "
                f"right, leave unused cells empty), each piece of clothing or gear shown on its own (not worn), slight 3/4 view, centred. "
                f"Original designs, no famous costume or emblem. Realm style: {REALM[code]['name']} ({REALM[code]['palette']}). Pieces: " + " ".join(rows),
                files, realm=code, group="Gear icons", note="The worn versions are the PLY-GEAR layers in Section 2.")


# ===========================================================================
# 8. EFFECTS
# ===========================================================================
def build_fx():
    S = "8"
    for t in TYPES:
        fid = f"FX-{t.upper()}"
        add(S, fid, f"{t} attack effect",
            f"{BASE_BLACK} Battle attack effect animation for {t}-type moves: 6 frames in a row of equal square cells, left to right: wind-up, "
            f"launch, travel, impact, burst, fade. The effect: {TYPE_FX[t][0]}. Main color {TYPE_COLORS[t]}. Each frame centred in its cell, "
            f"nothing touching the cell edges.",
            [f1(fid, "fx", "ALL", f"{t} attack", "6 frames of 384 x 384 (sheet 2304 x 384)", f"assets/fx/{fid}.png")], group="Attacks")
    other = [
        ("FX-HIT", "Hit sparks", "3 small hit effects, 4 frames each, in 3 rows: normal hit (white star spark), super-effective hit (big gold burst), critical hit (red-gold starburst with speed lines)", "3 rows x 4 frames of 256 x 256"),
        ("FX-STAT", "Stat up / down", "2 rows of 6 frames: stat UP (rising arrows of light, warm red-orange), stat DOWN (falling arrows of light, cool blue)", "2 rows x 6 frames of 256 x 256"),
        ("FX-HEAL", "Heal sparkle", "6 frames of soft green-white healing sparkles and a rising plus-shaped glimmer (no letters)", "6 frames of 256 x 256"),
        ("FX-FAINT", "Faint puff", "6 frames of a soft grey-white puff of paper scraps and dust", "6 frames of 256 x 256"),
        ("FX-INK-SWIRL", "Inscription ink swirl", "8 frames: black-and-gold ink swirls around a creature-sized circle and is pulled into a glowing book page", "8 frames of 384 x 384"),
        ("FX-INK-SPLASH", "Catch success ink splash", "6 frames of a big black ink splash that turns into gold sparkles and a sealed wax-seal star", "6 frames of 384 x 384"),
        ("FX-INK-MISS", "Catch miss smudge", "4 frames of an ink splat smudging and dripping away", "4 frames of 384 x 384"),
        ("FX-LEVELUP", "Level-up", "6 frames of a rising column of golden light, little stars and page scraps flying up", "6 frames of 384 x 384"),
        ("FX-ASCEND", "Ascension (evolution) sparkle", "8 frames: book pages flip around a glowing silhouette, white light builds up, then a big burst of sparkles and petals", "8 frames of 512 x 512"),
        ("FX-AWAKEN", "Sovereign Awakening burst", "8 frames of a huge radiant shockwave with a rotating halo of runes (abstract shapes, not real letters)", "8 frames of 512 x 512"),
        ("FX-COMEBACK", "Comeback flare", "6 frames of a fiery golden-orange aura flaring up from the ground (an underdog power-up)", "6 frames of 384 x 384"),
        ("FX-PACT", "Pact glow", "8 frames of two crests circling and merging into a ribbon of light", "8 frames of 384 x 384"),
        ("FX-ERASE", "Erased to sketch", "8 frames: color drains out of a shape from the edges inward, leaving white paper with grey pencil lines, eraser crumbs flying", "8 frames of 384 x 384"),
        ("FX-RESTORE", "Restored with ink", "8 frames: bright color ink floods back into a white pencil sketch shape with sparkles", "8 frames of 384 x 384"),
        ("FX-SHINY", "Shiny sparkle", "4 frames of a quick star twinkle cluster", "4 frames of 192 x 192"),
        ("FX-RIFT", "Rift portal", "8 frames of a swirling white-pink portal ring opening, loopable middle frames 4 to 8", "8 frames of 512 x 512"),
        ("FX-GRASS", "Tall grass rustle and creature appear", "2 rows: (1) 4 frames of tall grass leaves flicking up, (2) 4 frames of a '!' shaped light burst without letters (a bright exclamation-shaped spark)", "2 rows x 4 frames of 192 x 192"),
        ("FX-WATER", "Water splash and surf ripple", "2 rows: (1) 4 frames of a small splash, (2) 4 frames of expanding ripple rings", "2 rows x 4 frames of 192 x 192"),
        ("FX-DUST", "Footstep dust and jump landing", "2 rows: (1) 3 frames of a small dust puff, (2) 4 frames of a landing dust ring", "2 rows x 4 frames of 128 x 128"),
        ("FX-SCARE", "Jump-scare flash (Midnight Marquee)", "4 frames: a red flash, a shadow silhouette lunging (spooky-fun, not gory), film scratches, fade", "4 frames of 960 x 540"),
        ("FX-CAMERA", "Evidence Lens flash", "4 frames of a camera flash burst and a polaroid-style white frame snapping", "4 frames of 384 x 384"),
        ("FX-REDEEM", "Reform / redemption burst (Capeworth)", "6 frames of a comic-book star burst turning from purple to heroic gold with halftone dots (no letters)", "6 frames of 384 x 384"),
        ("FX-CHASE", "Chase gags (Toonvale)", "4 rows of 4 frames: banana peel slip spin, painted tunnel opening, giant magnet pull lines, anvil falling with a bonk star", "4 rows x 4 frames of 256 x 256"),
    ]
    for fid, title, desc, size in other:
        base = BASE if fid in ("FX-INK-SPLASH", "FX-INK-MISS", "FX-FAINT", "FX-ERASE", "FX-CHASE", "FX-DUST") else BASE_BLACK
        add(S, fid, title, f"{base} Battle/overworld effect animation, equal cells in a neat grid, each frame centred: {desc}.",
            [f1(fid, "fx", "ALL", title, size, f"assets/fx/{fid}.png")], group="Battle and field effects")
    status = [("Burn", "a small orange flame flickering"), ("Freeze", "an ice crystal glinting"), ("Paralysis", "a yellow zigzag spark"),
              ("Poison", "purple bubbles rising"), ("Sleep", "a crescent moon with floating z-shaped puffs (not letters, soft curls)"),
              ("Confusion", "a pink swirl with little birds circling"), ("Fear", "a cracked dark-red mask shivering"),
              ("Sanity", "a teal spiral eye wobbling"), ("Fainted", "a grey soft X made of two quill strokes")]
    add("8", "FX-STATUS", "Status condition icons (animated)",
        f"{BASE} 9 rows x 3 columns: 9 status icons, each as a 3-frame loop for showing above a creature: "
        + "; ".join(f"row {k}: {n} ({d})" for k, (n, d) in enumerate(status, 1)) + ". Each frame in an equal square cell.",
        [f1("FX-STATUS", "fx", "ALL", "Status icons", "9 rows x 3 frames of 96 x 96", "assets/fx/FX-STATUS.png")], group="Status")
    weather = [("FX-WX-RAIN", "Rain", "thin slanted light-blue rain streaks and small splash dots, as a seamless repeating texture, 4 frames"),
               ("FX-WX-STORM", "Thunderstorm", "heavy rain streaks plus 3 separate lightning-flash frames (white bolts)"),
               ("FX-WX-SNOW", "Snow", "soft white snowflakes of 3 sizes, seamless repeating texture, 4 frames drifting down"),
               ("FX-WX-BLIZZARD", "Blizzard", "dense sideways snow and white wind streaks, seamless, 4 frames"),
               ("FX-WX-FOG", "Fog", "soft wispy white fog bands, seamless left-to-right, 4 frames (drawn in white-grey so the game uses it as a transparent overlay)"),
               ("FX-WX-WIND", "Wind", "pale wind swirl lines and a few leaves, 4 frames"),
               ("FX-WX-SAND", "Sandstorm", "golden dust streaks and grains, 4 frames"),
               ("FX-WX-PETALS", "Falling petals", "pink cherry petals of 3 sizes tumbling, 4 frames (Sakuraden)"),
               ("FX-WX-BLOODMOON", "Blood moon", "a large blood-red full moon with a soft glow (separate piece) and a red vignette gradient frame for the screen edges (separate piece)"),
               ("FX-WX-NIGHT", "Night and dusk lights", "soft round light glows in warm lantern orange, cool moon blue and dusk pink, 3 sizes each, for the game's day/night lighting")]
    for fid, title, desc in weather:
        add("8", fid, f"Weather: {title}", f"{BASE_BLACK} Full-screen weather overlay piece for a 1920x1080 game: {desc}. Frames side by side in equal cells; textures must tile seamlessly.",
            [f1(fid, "fx_weather", "ALL", title, "4 frames of 960 x 540 (tiled 2x2 by the game)", f"assets/fx/weather/{fid}.png")], group="Weather overlays")


# ===========================================================================
# 9. MAPS, COVERS, CREDITS
# ===========================================================================
def build_maps(areas):
    S = "9"
    add(S, "MAP-WORLD-01", "World map (six realms)",
        f"{BASE_SCENE} World map illustration drawn like a page in an old storybook atlas, top-down: Prologue Village in the centre and "
        "the six realms around it as a hexagon of islands floating in white blank paper (the Margin), joined by dotted ink paths: Sakuraden "
        "(pink blossoms and a neon city), Capeworth (a comic city), Toonvale (a black-and-white cartoon land fading into color), Pantheos "
        "(golden temples on a ring of sky bridges), Respawn Reach (green 8-bit hills), Hollowmere (foggy pines and a loch). Storm clouds at the "
        "top edge with the faintest red glow. No labels.",
        [f1("MAP-WORLD-01", "map", "ALL", "World map", SCREEN, "assets/maps/MAP-WORLD-01_world.png")], group="Maps")
    add(S, "MAP-WORLD-02", "World map (seven realms, post-game)",
        f"{BASE_SCENE} The same world map as MAP-WORLD-01 but after the credits: the storm clouds at the top have parted and the Midnight "
        "Marquee, a cluster of floating cloud islands under a blood-red moon, glows above the hexagon. No labels.",
        [f1("MAP-WORLD-02", "map", "ALL", "World map with the Marquee", SCREEN, "assets/maps/MAP-WORLD-02_world_seven.png")],
        note="Upload MAP-WORLD-01 first so the layout matches.", group="Maps")
    for code, R in REALM.items():
        names = [a["name"] for a in areas.get(code, [])]
        add(S, f"MAP-{code}-01", f"{R['name']} realm map",
            f"{BASE_SCENE} Town-map screen for {R['name']}: a top-down illustrated map like a storybook atlas page, showing these places as "
            f"small pictures joined by paths and routes (no labels, the game adds name pins): {', '.join(names[:28])}. Realm look: "
            f"{REALM_STYLE[code]}. Realm colors: {R['palette']}. Paper texture border.",
            [f1(f"MAP-{code}-01", "map", code, f"{R['name']} map", SCREEN, f"assets/maps/MAP-{code}-01_{R['key']}.png")], realm=code, group="Maps")
    covers = [("COV-01", "Lorebook front cover", "the player's Lorebook closed, seen straight on: a thick leather-and-cloth book, gold corner caps, a glowing quill emblem in the middle, six small colored gems in an arc and a seventh empty socket above them, a ribbon bookmark"),
              ("COV-02", "Lorebook back cover and spine", "the back cover and spine of the same Lorebook, plain leather with gold tooling"),
              ("COV-03", "Lorebook seventh-page (Quillion) cover", "a golden glowing final page with the outline of a great feathered serpent-bird made of pages and ink, seven colored feathers")]
    for code, R in REALM.items():
        if code == "PRO":
            continue
        covers.append((f"COV-{code}", f"Lorebook chapter divider: {R['name']}", f"a decorative chapter title page for {R['name']} (no words): a framed vignette of the realm ({REALM_STYLE[code]}) inside a border in its colors ({R['palette']})"))
    for cid, title, desc in covers:
        add(S, cid, title, f"{BASE} {desc}. Fill the image, portrait 3:4, no letters.",
            [f1(cid, "cover", "ALL", title, "1200 x 1600", f"assets/ui/covers/{cid}_{slug(title)}.png")], group="Lorebook covers")
    credits = [("CRD-01", "Credits: the journey begins", "the player and their starter Echo stepping out of the Rift Gate at dawn, Grandpa and the Professor waving"),
               ("CRD-02", "Credits: Sakuraden", "the player and Taro sharing ramen under falling cherry blossoms, Hayate smiling in the dojo doorway"),
               ("CRD-03", "Credits: Capeworth", "a city parade with confetti, Captain Valor's cape restored, the Nightjar watching from a rooftop"),
               ("CRD-04", "Credits: Toonvale", "the black-and-white town bursting into color as Admin Smudge laughs for the first time"),
               ("CRD-05", "Credits: Pantheos", "the Hall of Many Voices with a hundred lamps lit and banners of every culture"),
               ("CRD-06", "Credits: Respawn Reach", "a pixel sunset over the plains with a 'continue' heart blinking in the sky (no letters)"),
               ("CRD-07", "Credits: Hollowmere", "a campfire on a foggy hill with Old Man Barrow telling a story and cryptids peeking from the trees"),
               ("CRD-08", "Credits: Sage and the player", "Sage and the player sitting on a hill above Prologue Village at sunset, starters asleep beside them"),
               ("CRD-09", "Credits: Lexa", "Lexa looking out over the six realms from the top of the Grand Anthology, coat blowing"),
               ("CRD-10", "Post-credits: the red beam", "a red beam shooting up from the Grand Anthology into storm clouds where a shadowy floating island appears"),
               ("CRD-11", "True ending: Edmund and Hush", "an old man in a rumpled white suit hugging a small round owl-like Echo on a cloud island at sunrise, Grandpa Wren beside them"),
               ("CRD-12", "True ending: Quillion", "a great feathered serpent-bird of pages and ink unfolding its wings over all seven realms, the player writing on the last page")]
    # Opening picture book (owner 2026-11-29): Grandpa Wren reads it right after the Redactors attack; see story/01 PRO-M04.
    OPN_STYLE = ("Full-screen storybook illustration, 1920 x 1080, drawn like a painted page in a cozy old picture book but in the "
                 "same detailed pixel art style as the game: warm candlelight colors, soft paper texture at the edges. "
                 "Characters and creatures may appear. No text, no letters, no speech bubbles.")
    opening = [
        ("OPN-01", "Opening 1: Quillion writes the Realms", "a great feathered serpent-bird made of pages and ink, its quill-crest glowing gold, writing glowing lines across a night sky; six small worlds bloom out of the lines like pop-up book pages (cherry blossoms, a comic-book city, a black-and-white cartoon town, golden cloud temples, green pixel hills, a foggy pine forest)"),
        ("OPN-02", "Opening 2: the first Echoes", "crowds of people from the six worlds laughing, cheering and gasping over stories by firelight and lamplight; small glowing creatures of every kind step out of the light rising from them, blinking, newly made"),
        ("OPN-03", "Opening 3: the Everbook", "a giant open book on a carved wooden stand in a round stone hall with a glass dome, taller than a grown-up; every page shows a different creature drawn in living ink that seems to move; gold ribbon bookmark, a gold clasp, and a single glowing golden map page at the front"),
        ("OPN-04", "Opening 4: two young Echoweavers", "two teenage best friends standing in front of a tall stone arch carved with feathers (the Rift Gate), grinning, packs on their backs; one is big and broad with a mop of brown hair and an apron tied round his waist; the other is thin with neat dark hair, his face turned away toward the arch, a tiny round owl chick on his shoulder"),
        ("OPN-05", "Opening 5: the journey", "a storybook montage of the same two friends travelling through six worlds in panels that blend together: cherry blossoms, a comic-book city rooftop, a black-and-white cartoon street, golden temples above clouds, chunky green pixel hills, a foggy pine forest; friendly creatures of every kind walking with them"),
        ("OPN-06", "Opening 6: the sky opens", "a stormy night above a small cozy village on a green island; a jagged crack of red light opens in the clouds, showing a dark floating island; the tiny owl flies up into the red light while the thin friend reaches after it from a hilltop; the crack is closing"),
        ("OPN-07", "Opening 7: the friend walks away", "the thin friend, now a young man in a pale coat, walking away into a blank white papery nothingness with his back turned and a long shadow; the big friend stands at the stone arch holding a loaf of bread, watching him go, sad"),
        ("OPN-08", "Opening 8: six saved pages", "close-up of an old man's big floury hands holding six small glowing book pages, each with a sleeping baby creature curled on it: a little monkey in a training gi, a puppy with a tiny cape, a black-and-white cartoon mouse with a bow tie, a baby goat with a tiny storm cloud over its head, a small red-capped mushroom creature, and a pair of huge furry feet poking out from under a page"),
        ("OPN-09", "Opening 9: the attack", "bright morning over a cozy village: a library's glass dome shatters from above and glass shards rain down, the first ones already smashing on the stone floor; figures in grey hoodies with a thick black bar across the chest drop down on ropes; a tall figure in a white suit with a smooth blank-paper mask stands over a huge open book under the broken dome, " + EDITOR_PEN_STAFF_LOOK + "; two children and " + PROF_INKWELL_LOOK + " duck behind a desk"),
        ("OPN-10", "Opening 10: the Everbook is torn", "inside the glass-domed library a moment after the break-in: " + LAB_DEBRIS_LOOK + "; the masked figure in the white suit slashes the giant red pen across the huge book and it tears, " + EDITOR_PEN_SLASH_LOOK + "; thousands of white pages burst up through the broken dome like a flock of birds and stream away across a daytime sky toward a glowing stone arch on the horizon; two children and " + PROF_INKWELL_LOOK + " crouch behind the wreckage"),
        ("OPN-11", "Opening 11: the town goes blank", "a cozy village of bakeries and cottages in daylight; the pet creatures in the windows and on the rooftops have become flat white pencil sketches, blank and confused; grey-hooded figures run through the streets; the far edges of the island have faded to unfinished white paper like an unfinished drawing"),
    ]
    # Rory (owner 2026-11-29): a nod to the classic anime "kid trainer from another world" type, but an ORIGINAL character.
    # He gives the joke trio back in side quest PRO-S04 "The Classic Comeback".
    RORY = ("Rory, a cheerful 14-year-old traveler from another world: messy dark-brown hair sticking out under a teal cap worn "
            "forward with a small white feather badge on the front, a sleeveless forest-green zip vest over a mustard-yellow t-shirt, "
            "olive cargo shorts, tall striped socks, scuffed orange high-top sneakers, fingerless brown gloves, an enormous "
            "overstuffed canvas backpack with a frying pan and a rolled sleeping bag tied on, a sticking plaster on one cheek, big determined grin.")
    add(S, "RORY-01", "Rory: overworld sheet", f"{BASE} {WALK_1} {RORY} {ORIGINAL_NPC}",
        [f1("RORY-01", "npc", "PRO", "Rory (walk)", "3 x 3 cells of 64 x 96", "assets/npcs/PRO/RORY-01_rory.png")], group="Rory, the traveler from elsewhere",
        note="Rory appears in Prologue Village after the first Seal (side quest PRO-S04).")
    add(S, "RORY-02", "Rory: battle sprite", f"{BASE} {BATTLE_1} {RORY} {ORIGINAL_NPC}",
        [f1("RORY-02", "trainer", "PRO", "Rory (battle)", "384 x 512", "assets/trainers/RORY-02_rory.png")], group="Rory, the traveler from elsewhere")
    add(S, "RORY-03", "Rory: portrait", f"{BASE} {PORTRAIT_1} {RORY} {ORIGINAL_NPC}",
        [f1("RORY-03", "npc_portrait", "PRO", "Rory", f"{PORTRAIT} x {PORTRAIT}", "assets/npcs/PRO/RORY-03-P_rory.png")], group="Rory, the traveler from elsewhere")
    for cid, title, desc in opening:
        add(S, cid, title, f"{OPN_STYLE} {desc}.",
            [f1(cid, "opening", "PRO", title, SCREEN, f"assets/opening/{cid}_{slug(title)}.png")], group="Opening story panels",
            note="Shown full screen while Grandpa tells the story after the attack (story/01 PRO-M04). Make these right after the player layers.")
    for cid, title, desc in credits:
        add(S, cid, title, f"{BASE_SCENE} Credits illustration, 1920 x 1080, warm storybook mood: {desc}. Characters may appear here. No text.",
            [f1(cid, "credits", "ALL", title, SCREEN, f"assets/credits/{cid}_{slug(title)}.png")], group="Credits art")


# ===========================================================================
# Output
# ===========================================================================
def write(npc_stats, by_realm, areas, gear, items, notes):
    total_prompts = len(PROMPTS)
    total_files = sum(len(p["files"]) for p in PROMPTS)
    per_sec = OrderedDict((s, [0, 0]) for s in SECTIONS)
    for p in PROMPTS:
        per_sec[p["sec"]][0] += 1
        per_sec[p["sec"]][1] += len(p["files"])
    L = ["# Taleborn: ChatGPT World Art Prompts (everything except creatures)", "",
         "_Generated by `tools/build_world_art.py` from the story files, `game/js/style.js` and `tools/build_roster.py`. "
         "Re-run it after the story changes; do not edit this file by hand._", "",
         f"**{total_prompts} prompts in all, making {total_files} game images.** Creature prompts are in `CREATURE_PROMPTS.md`.", "",
         "| Section | Prompts | Game images |", "|---|---|---|"]
    for s, (np_, nf) in per_sec.items():
        L.append(f"| {s}. {SECTIONS[s]} | {np_} | {nf} |")
    L.append(f"| **Total** | **{total_prompts}** | **{total_files}** |")
    L += ["", "## How to work through this", "",
          "1. **Start every new ChatGPT chat with the Style Lock below**, then paste prompts one at a time. You can say *\"Make prompt UI-01\"*, but pasting the text is more reliable.",
          "2. **Order:** start with **Section 0** (everything the game draws today, in shapes it can use at once), then (a) **UI kit** (Section 1) so every screen has its frames; (b) **player layers** (Section 2): body first, then the guides Claude makes, then eyes, hair, base clothes and gear; "
          "(c) **Prologue Village**: its tiles (TILE-PRO and TILE-MGN), buildings (BLD-PRO) and NPCs (NPC-PRO), then its battle backgrounds; "
          "(d) then **realm by realm in story order**: Sakuraden, Capeworth, Toonvale, Pantheos, Respawn Reach, Hollowmere, then the Midnight Marquee. "
          "Inside each realm: tiles, buildings, the main cast and Chapter Masters, the rest of the NPCs, battle backgrounds, items and gear icons. Effects (Section 8) and maps, covers and credits (Section 9) can be done any time.",
          "3. **Prompt IDs:** `UI-01` user interface; `PLY-...` player layers; `NPC-SAK-012-W / -P / -B` = an NPC's walking sheet, portrait and battle sprite "
          "(every person has a sheet of their own, drawn from a hand-written design: no two people share a look); "
          "`TILE-SAK-01` core tiles, `TILE-SAK-A07` area accent tiles, `TILE-SAK-INT-01` interiors; `BLD-CAP-03` building, `BLD-CAP-PROP-01` interior props; "
          "`BG-HOL-02` battle background (`-N` night version, `BG-ARN-...` Chapter Master, Champion and story arenas, `BG-SOV-...` Sovereign Trial arenas); "
          "`ITEM-0123` item icon (made on sheets `ITEM-SAK-S01`), `ITEM-BADGE-...` Chapter Seals and Ticket Stubs, `GEAR-TOO-07` gear icon (sheets `GEAR-TOO-S01`); "
          "`FX-BLAZE` effects; `MAP-...`, `COV-...`, `CRD-...` maps, covers and credits.",
          "4. **Save each image with its prompt ID as the file name** (e.g. `NPC-SAK-012-W.png`, `TILE-SAK-01.png`) and put it in the Drive Inbox as usual. "
          "Claude's processing cuts sheets apart, removes the white (or black) background and resizes everything to the **final size** listed, saving it under the file name shown.",
          "5. **Sizes:** the game runs at **1920 x 1080**. ChatGPT can't hit exact pixel sizes, so the prompts describe the layout (grid, cells, proportions) and Claude resizes. "
          f"Tiles are drawn at **{TILE_ART} x {TILE_ART}** per tile (the game's 64 px tile, shown at 1.5x zoom = 96 px on screen). People walk in **{FRAME_W} x {FRAME_H}** frames "
          f"(1 tile wide, 1.5 tiles tall). Portraits are **{PORTRAIT} x {PORTRAIT}**, battle sprites **{BATTLE_W} x {BATTLE_H}**, item and gear icons **{ICON} x {ICON}**, battle backgrounds 1920 x 1080.",
          "6. **Backgrounds:** solid things on plain **white**; glowing effects and weather on plain **black** (Claude turns black into transparency). Scenes (battle backgrounds, maps, credits) are full images.",
          "7. **Same chat for matching pieces:** make an NPC's `-W` first, then `-P` and `-B` in the same chat. For night backgrounds, upload the day version first.",
          "8. If something comes out wrong, say e.g. *\"Redo only row 2, keep everything else the same.\"* If a design looks too much like a famous character, ask for a new outfit and colors.",
          "", "## Style Lock (paste first in every new chat)", "", "```", STYLE_LOCK, "```", ""]
    L += ["## Tile legend (map characters in `game/js/world.js` / `maps.js`)", "",
          "| Map char | What it is | Art comes from |", "|---|---|---|"]
    for ch, what, src in LEGEND:
        L.append(f"| `{ch}` | {what} | {src} (xxx = the realm code) |")
    L += ["", "Realm codes: PRO = Prologue Village (and the Grand Anthology), MGN = the Margin, SAK, CAP, TOO, PAN, RES, HOL, MAR.", ""]
    L += ["## Realm palettes (from `tools/build_roster.py`)", "", "| Realm | Colors | Look |", "|---|---|---|"]
    for c, R in REALM.items():
        L.append(f"| {R['name']} ({c}) | {R['palette']} | {REALM_STYLE[c]} |")
    L.append("")
    if notes:
        L += ["## Notes from the generator", ""] + [f"- {n}" for n in notes] + [""]
    for s, title in SECTIONS.items():
        mine = [p for p in PROMPTS if p["sec"] == s]
        L += [f"## {s}. {title}", ""]
        if s == "2":
            L += [PLAYER_RULES, ""]
        if s == "0":
            import ingame_art
            L += ingame_art.intro_lines(globals())
        group = None
        for p in mine:
            if p["group"] != group:
                group = p["group"]
                if group:
                    L += [f"### {group}", ""]
            fl = p["files"]
            if len(fl) == 1:
                meta = f"Final size: {fl[0][4]}. File: `{fl[0][5]}`"
            else:
                meta = f"Makes {len(fl)} files: " + "; ".join(f"`{f[0]}` {f[3]} ({f[4]}) -> `{f[5]}`" for f in fl)
            L.append(f"**{p['id']}: {p['title']}**  ")
            L.append(meta + ("  " if p["note"] else ""))
            if p["note"]:
                L.append(f"_{p['note']}_")
            L += ["", "```", p["text"], "```", ""]
    with open(OUT_MD, "w", encoding="utf-8") as f:
        f.write("\n".join(L))
    with open(OUT_CSV, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["id", "category", "realm", "name", "size", "file_name", "done"])
        for p in PROMPTS:
            for fid, cat, realm, name, size, path in p["files"]:
                w.writerow([fid, cat, realm, name, size, path, ""])
    return per_sec, total_prompts, total_files


def main():
    by_realm, generic_roles, trainers = extract_npcs()
    npc_names = set()
    for reg in by_realm.values():
        for n, npc in reg.items():
            npc_names.add(n)
            npc_names.add(npc.display.upper())
    for c in CAST:
        npc_names.add(c[1].upper())
    areas = extract_areas()
    gear = extract_gear()
    items = extract_items({g["name"].lower() for g in gear}, npc_names)
    story_text = {c: "\n".join(read(f)) for c, f in REALM_FILES.items()}
    build_ui()
    build_player(gear)
    npc_stats = build_npcs(by_realm, generic_roles, trainers)
    build_tiles(areas)
    build_buildings(areas, npc_names)
    build_battle_bgs(areas, story_text)
    build_items(items, gear)
    build_fx()
    build_maps(areas)
    # Section 0: what the game draws today, in game-ready shapes; its IDs replace the older entries
    import ingame_art
    ingame_art.build(globals())
    own = ingame_art.section0_ids()
    for p in PROMPTS:
        if p["sec"] != "0":
            p["files"] = [f for f in p["files"] if f[0] not in own]
    PROMPTS[:] = [p for p in PROMPTS if p["files"]]
    # sort prompts by section, keeping the build order inside each section
    order = {s: i for i, s in enumerate(SECTIONS)}
    PROMPTS.sort(key=lambda p: order[p["sec"]])
    notes = []
    no_look = sum(1 for reg in by_realm.values() for npc in reg.values() if not npc.desc)
    notes.append(f"{sum(len(r) for r in by_realm.values())} named NPCs found ({no_look} with no look in the story text: their prompts ask ChatGPT to invent one that fits).")
    ntr = sum(len(m) for t in trainers.values() for m in t.values())
    ncl = sum(len(t) for t in trainers.values())
    notes.append(f"{ntr} minor route trainers were folded into {ncl} shared trainer classes; generic speakers (\"STALL OWNER\", \"CITIZEN\") are shared townsfolk.")
    notes.append(f"{sum(len(a) for a in areas.values())} map areas, {len(gear)} gear pieces and {len(items)} items were read from the story tables.")
    notes.append("Slim and Sturdy bodies, tinted colors, shiny palettes, night tints, the 'Redacted Copy' look (an Admin drawn as white paper) and the Hollowmere blur are done in code, not drawn.")
    per_sec, tp, tf = write(npc_stats, by_realm, areas, gear, items, notes)
    for s, (a, b) in per_sec.items():
        print(f"{s}. {SECTIONS[s]}: {a} prompts, {b} images")
    print("total:", tp, "prompts,", tf, "images")
    print("npcs per realm:", {c: len(r) for c, r in by_realm.items()})
    print("trainer classes:", {c: len(t) for c, t in trainers.items()})
    print("areas:", {c: len(a) for c, a in areas.items()}, "gear:", len(gear), "items:", len(items))


if __name__ == "__main__":
    main()

"""Section 0 of WORLD_ART_PROMPTS.md: everything the game draws RIGHT NOW (Prologue Village + Sakuraden),
in formats the game can slice and use as soon as the art lands (game/js/art.js reads the same IDs).

Owner request 2026-11-30: "we need all of the images/sprites for all npc characters as well as all landscape,
including buildings, furniture... and any big time animations... include anything i'm missing including UI,
everything in the game should be created by ChatGPT."

Called from build_world_art.main() with that module's globals, so it shares the style blocks and the registry.
Section 0 wins: any ID defined here is removed from the later sections, so the CSV keeps one row per ID.
"""
import npc_designs  # hand-written unique NPC looks (tools/npc_designs.py)

GRID_NOTE = ("LAYOUT: one square image split into a 4 x 4 grid of 16 equal square cells by thin straight solid MAGENTA (#ff00ff) "
             "lines (the game cuts along them). Nothing touches or crosses a magenta line. Cells are read left to right, top to bottom.")

MAGENTA_OK = "Do not use magenta anywhere else in the picture."


def kit_text(B, realm_style, ground_note, cells):
    lines = " ".join(f"({i}) {c}" for i, c in enumerate(cells, 1))
    base = B['BASE_TILE'].split(" Lay everything out")[0]
    return (f"{base} {GRID_NOTE} Every cell is ONE 1 x 1 map tile seen from the high top-down 3/4 camera. "
            f"Ground cells (grass, path, water, floors, walls) fill their whole cell edge to edge with no outline and must tile "
            f"seamlessly with copies of themselves on all four sides. Object cells (trees, lamps, furniture) stand on {ground_note} "
            f"that fills the rest of the cell, so they can be placed straight onto the map. {realm_style} Cells: {lines}. {MAGENTA_OK}")


# ---------------------------------------------------------------------------
# Tile kits: (id, title, realm, ground under objects, 16 cells, map chars per cell for art.js)
# ---------------------------------------------------------------------------
KITS = [
    ("TILE-PRO-01", "Prologue Village outdoor tile kit", "PRO", "the village's soft meadow grass", [
        "meadow grass, plain", "meadow grass with a few tiny pebbles and clover", "grass with small pink, yellow, white and lilac flowers",
        "tall wild grass where wild Echoes hide, blades leaning left", "the same tall grass, blades leaning right (2nd animation frame)",
        "warm sandy dirt path", "the same path with a few flat stones", "pond water with two white ripple lines",
        "the same water, ripples shifted (2nd animation frame)", "a round leafy green tree, trunk at the bottom centre, canopy filling the cell",
        "a short wooden rail fence running left to right", "an iron street lamp with a warm glowing lantern",
        "a small wooden signpost with a blank board", "a round stone fountain seen from above, water splashing up (frame 1)",
        "the same fountain, splash at a different height (frame 2)",
        "blank white paper with faint blue ruled lines: the unfinished edge of the world"],
     [".", ".2", ",", '"', '"2', "=", "=2", "~", "~2", "#", "f", "L", "n", "q", "q2", "x"]),
    ("TILE-SAK-01", "Sakuraden outdoor tile kit", "SAK", "the bright spring grass of Sakuraden", [
        "bright spring grass, plain", "spring grass with a few fallen pink petals", "grass with pink and white wildflowers and petals",
        "tall wild grass where wild Echoes hide, blades leaning left", "the same tall grass, blades leaning right (2nd animation frame)",
        "pale packed-earth path with fallen petals", "the same path with flat stepping stones", "clear stream or rice-paddy water with ripples",
        "the same water, ripples shifted (2nd animation frame)", "a cherry blossom tree in full pink bloom, trunk at the bottom centre",
        "the same cherry tree drawn ONLY as blank white pencil lines on white, no colour at all (an erased tree)",
        "a dense bamboo thicket blocking the way (it can be cut down)", "a low woven bamboo fence running left to right",
        "a stone toro lantern with a warm glow", "a small wooden signpost with a blank board",
        "blank white paper with faint blue ruled lines: the unfinished edge of the world"],
     [".", ".2", ",", '"', '"2', "=", "=2", "~", "~2", "s", "b", "h", "f", "L", "n", "x"]),
    ("TILE-PRO-INT-01", "Prologue Village interior tile kit (bakery, inn, shop, Library-Lab)", "PRO", "warm honey wooden floorboards", [
        "warm honey wooden floorboards", "the same floor with a knot and a scuff", "cream plaster wall seen from the front, with a skirting board",
        "plain wall top (the thick top edge of a wall seen from above)", "a red-rose woven rug (tiles into a big rug)",
        "a sturdy wooden counter / table, top seen from above", "a tall bookshelf packed with colourful books",
        "the same bookshelf where every book is a blank white pencil sketch, no colour", "a brick bread oven with a glowing fire",
        "a cosy single bed with a white pillow and a rose quilt", "an empty carved stone display stand (where a giant book used to lie)",
        "a glass display case on a little stand holding a glowing golden page", "a potted leafy plant",
        "a wall window with sunlight and a flower box", "a round wooden stool", "a small side table with a lamp and a teacup"],
     ["F", "F2", "W", "|", "c", "T", "K", "G", "O", "B", "P", "case", "pot", "win", "stool", "side"]),
    ("TILE-SAK-INT-01", "Sakuraden interior tile kit (homes, inn, shop, ramen bar, shrine, dojo)", "SAK", "smooth pale wooden floorboards", [
        "smooth pale wooden floorboards", "the same floor with a knot", "a paper shoji wall panel with a dark wooden frame",
        "plain wall top (the thick top edge of a wall seen from above)", "a deep-red floor cushion rug area (tiles into a big rug)",
        "a low dark wooden table / counter, top seen from above", "a wooden shelf with pottery, scrolls and folded cloth",
        "a folded futon bed with a patterned blanket", "a tatami mat with a dark cloth border", "a square tatami training mat (dojo floor)",
        "a sunken irori hearth with a hanging kettle and glowing coals", "a hanging paper lantern on a low stand",
        "a straw training dummy / sandbag on a wooden post", "a small potted bonsai", "a tokonoma alcove with a hanging scroll (blank scroll)",
        "a noren cloth doorway curtain (blank, no letters)"],
     ["F", "F2", "W", "|", "c", "T", "K", "B", "m", "m2", "O", "lamp", "Y", "pot", "alcove", "noren"]),
    ("TILE-CAP-01", "Capeworth outdoor tile kit (comic-book city)", "CAP", "grey city sidewalk paving", [
        "a patch of bright city-park grass", "the same grass with a dropped comic page and a daisy", "tall speech-balloon grass where wild Echoes hide: small white speech bubbles sprouting like weeds, leaning left",
        "the same balloon grass leaning right (2nd animation frame)", "grey sidewalk paving slabs with a thick comic ink outline", "the same paving with a round manhole cover",
        "harbor or river water with Ben-Day dot shading and two white ripple lines", "the same water, ripples shifted (2nd animation frame)", "a round park tree with a bold ink outline, trunk at the bottom centre",
        "an art-deco street lamp with a warm glowing globe", "a small signpost with a blank board", "a round stone fountain with a little caped-hero statue, water splashing (frame 1)",
        "the same fountain, splash at a different height (frame 2)", "a solid block of red brick wall or a stack of crates (blocks the way)", "a short black iron railing fence running left to right",
        "blank white paper with faint blue ruled lines: the unfinished edge of the world"],
     [".", ".2", '"', '"2', "=", "=2", "~", "~2", "#", "L", "n", "q", "q2", "|", "f", "x"]),
    ("TILE-CAP-INT-01", "Capeworth interior tile kit (shops, labs, the Roost, Mayhem Manor, the Sentinel)", "CAP", "polished checkerboard lino floor", [
        "polished checkerboard lino floor (black and white, comic-book style)", "the same floor with a scuff and a dropped comic", "a cream city wall seen from the front, with a skirting board and a framed poster (blank)",
        "plain wall top (the thick top edge of a wall seen from above)", "a bold blue carpet runner (tiles into a long runner)", "a sturdy shop counter / lab bench, top seen from above",
        "a tall shelf packed with comic long-boxes and gadgets", "a cosy single bed with a striped blanket", "a grey metal lab console with blinking buttons",
        "the same console with different buttons lit (2nd frame)", "a brick fireplace with a glowing fire", "a hanging spotlight on a stand",
        "a gumball machine", "a potted rubber plant", "a big round wall clock", "a blank framed newspaper front page"],
     ["F", "F2", "W", "|", "c", "T", "K", "B", "m", "m2", "O", "lamp", "Y", "pot", "alcove", "noren"]),
]

# ---------------------------------------------------------------------------
# Buildings exactly as the maps place them: (id, map, label, w, h, door column (1-based), look, roof, wall)
# ---------------------------------------------------------------------------
BUILDINGS = [
    ("BLD-PRO-01", "village", "Rise & Shine", 6, 4, 4, "Grandpa Wren's cosy bakery: a big shop window full of bread, a striped awning, a chimney puffing, a wooden bread-loaf sign (blank)", "warm orange", "cream"),
    ("BLD-PRO-02", "village", "Library-Lab", 7, 6, 4, "Professor Inkwell's round library with a huge glass dome on top, tall arched windows, ivy, a brass telescope poking out", "lavender-purple dome glass", "pale lilac stone"),
    ("BLD-PRO-03", "village", "Clocktower", 3, 6, 0, "a tall narrow stone clocktower with a big round clock face (no numbers, just tick marks), a little bell under a pointed roof, a noticeboard at its foot", "slate blue-grey", "sandstone"),
    ("BLD-PRO-04", "village", "Ink Shop", 4, 3, 3, "a small shop with a bottle-shaped hanging sign (blank), ink bottles in the window", "bright blue", "cream"),
    ("BLD-PRO-05", "village", "Healing Inn", 5, 3, 3, "a friendly inn with a heart-shaped hanging sign (blank), flower boxes, a bench by the door", "soft pink", "cream"),
    ("BLD-PRO-06", "village", "Bindery", 4, 3, 3, "a book-binder's workshop with stacks of leather-bound books in the window and a book-press visible inside", "tan brown", "cream"),
    ("BLD-PRO-07", "village", "Sage's House", 5, 3, 3, "the rival's family cottage, a bit messy: a bike leaning on the wall, a kite stuck on the roof", "purple", "cream"),
    ("BLD-SAK-09", "petalfall", "Ippo Dojo", 9, 5, 5, "a wide traditional martial-arts dojo with a sweeping dark tiled roof, big wooden sliding doors, a training yard rope and a blank wooden plaque over the door", "dark indigo tiles", "white plaster and dark timber"),
    ("BLD-SAK-10", "petalfall", "Fumiko", 5, 4, 3, "Grandma Fumiko's little house, cherry saplings in pots by the door, a garden bench", "terracotta tiles", "white plaster and timber"),
    ("BLD-SAK-01", "petalfall", "Healing Inn", 6, 4, 3, "a ryokan-style healing inn with paper lanterns and a pink noren curtain at the door (blank)", "rose-red tiles", "white plaster and timber"),
    ("BLD-SAK-02", "petalfall", "Ink Shop", 5, 4, 3, "a small shop with a blue noren curtain (blank) and ink pots on a display shelf", "bright blue tiles", "white plaster and timber"),
    ("BLD-SAK-29", "petalfall", "Ramen Daisuke", 6, 4, 3, "a ramen bar with red paper lanterns, steam from a vent, a red noren curtain (blank), a bicycle parked outside", "red tiles", "white plaster and timber"),
    ("BLD-SAK-30", "petalfall", "Tailors", 5, 4, 3, "Tailor Nuiko's shop: bolts of patterned cloth in the window, a sewing-needle shaped hanging sign (blank)", "magenta-pink tiles", "white plaster and timber"),
    ("BLD-SAK-11", "petalfall", "Twelve Stones", 6, 5, 4, "a small hilltop shrine hall with a vermilion torii in front, rope and paper streamers, stone steps, a stone animal statue each side", "deep violet tiles", "warm cream and vermilion"),
    ("BLD-SAK-12", "petalfall", "Genji", 5, 4, 3, "Old Man Genji's tidy house, a bonsai on the step, a hanging wind chime", "brown thatch-like tiles", "white plaster and timber"),
    ("BLD-SAK-13", "petalfall", "Haru & Natsu", 5, 4, 3, "the twins' family house, two kites and two small bikes by the door, a trading-card box on the step", "sunny orange tiles", "white plaster and timber"),
    ("BLD-SAK-14", "petalfall", "Farmhouse", 5, 4, 3, "Farmer Isamu's farmhouse with sacks of rice, a hand cart and hanging onions", "moss-green tiles", "white plaster and timber"),
    # Kizuna City (Sakuraden chapter 2, built 2026-11-30): a neon city of tower blocks and monorails
    ("BLD-SAK-61", "kizuna", "Neon Hangar", 10, 7, 6, "a huge mecha hangar: a curved steel roof, a giant rolling hangar door half open with a sleeping robot's glowing eyes inside, warning stripes, a launch ramp on the roof", "gunmetal grey", "pale steel with yellow-and-black stripes"),
    ("BLD-SAK-62", "kizuna", "Healing Inn", 5, 5, 3, "a modern city clinic-inn with a glowing heart-shaped neon sign (blank) and sliding glass doors", "rose-pink", "white tile"),
    ("BLD-SAK-63", "kizuna", "Ink Shop", 5, 5, 3, "a city shop with a blue neon ink-drop sign (blank), shelves of ink bottles behind a glass front", "electric blue", "white tile"),
    ("BLD-SAK-64", "kizuna", "Hero Office", 7, 6, 4, "a smart little government office with a star emblem over the door (blank), flags, a stack of paperwork visible in the window", "navy", "light grey stone"),
    ("BLD-SAK-65", "kizuna", "Monorail Station", 8, 6, 5, "an elevated monorail station with a glass canopy, a sleek white monorail track on pillars running along the roof, stairs up to the platform", "dark slate", "pale grey concrete and glass"),
    ("BLD-SAK-66", "kizuna", "Pipi's Garage", 6, 5, 3, "a cluttered mechanic's garage under a monorail track: a rolled-up shutter, tyres, tool boards, a half-built robot arm outside", "sunny yellow", "cream with grease stains"),
    ("BLD-SAK-67", "kizuna", "Noodles", 5, 4, 3, "a narrow noodle stall shop with red paper lanterns, a steaming counter and a blank flickering neon sign", "red", "warm cream"),
    ("BLD-SAK-68", "kizuna", "Arcade", 7, 5, 4, "a loud game arcade: a purple neon front, a blank glowing marquee, rows of cabinets visible through the doors, a claw machine by the entrance", "violet", "lavender with neon trim"),
    ("BLD-SAK-69", "kizuna", "Café Kumo", 5, 4, 3, "a tiny cosy night café with a cloud-shaped sign (blank), warm lamplight, two little outdoor tables", "coffee brown", "cream"),
    ("BLD-SAK-70", "kizuna", "Court Gym", 7, 5, 4, "a city basketball gym with a big arched roof, a hoop painted on the wall, sneakers hanging from a wire", "orange-red", "sand-colored brick"),
    ("BLD-SAK-71", "kizuna", "Broadcast Tower", 5, 6, 3, "the base of a tall broadcast tower: a glass lobby, satellite dishes, a red blinking antenna going up out of frame", "dark indigo", "silver-grey"),
    ("BLD-SAK-72", "kizuna", "Apartments", 7, 5, 4, "a friendly apartment block: balconies with laundry and potted plants, air-conditioner units, a lit stairwell", "blue-grey", "pale cream"),
    ("BLD-SAK-73", "kizuna", "Starfall Academy", 4, 5, 2, "the side gate of a big high school: a gate pillar with a blank school crest, cherry trees behind the wall, a clock on a tower peeking over", "vermilion", "cream plaster"),
    ("BLD-SAK-74", "shiokaze", "Healing Inn", 5, 4, 2, "a seaside inn with a heart-shaped hanging sign (blank), blue shutters, a shell wind chime by the door", "soft pink", "white plaster"),
    ("BLD-SAK-75", "shiokaze", "Ink Shop", 5, 4, 2, "a harbor ink shop with a bottle-shaped sign (blank), jars of sea-green ink in the window, a coil of rope by the door", "bright blue", "white plaster"),
    ("BLD-SAK-76", "shiokaze", "Sun-Dango", 5, 4, 2, "a cheerful sweets shop with a big sun-shaped sign (blank), skewers of dango in the window, a striped orange awning, flour on the step", "sunny orange", "cream plaster"),
    ("BLD-SAK-77", "shiokaze", "Post Office", 5, 4, 2, "a small harbor post office with a red postbox out front, a tiny broom rack for hedgehog couriers, a bell over the door", "post-box red", "cream plaster"),
    ("BLD-SAK-78", "shiokaze", "Favor Board", 5, 4, 2, "a wooden shack on the docks with a big noticeboard covered in pinned posters (blank), crates and a lantern", "weathered brown", "driftwood planks"),
    ("BLD-SAK-79", "shiokaze", "Harbor Master", 6, 4, 3, "a tidy harbor office with a little lookout tower, a flag pole, life rings on the wall and a big ship's bell", "navy blue", "white planks"),
    ("BLD-SAK-80", "shiokaze", "Nanami's Boathouse", 6, 4, 3, "a ramshackle boathouse on stilts with a pirate flag (plain skull-free design), a big bathtub with a sail parked inside the open doors", "red", "sea-worn planks"),
    ("BLD-SAK-81", "yuugure", "Tea House", 6, 4, 3, "an old wooden tea house with paper lanterns, a noren curtain over the door (blank), a bench and a steaming kettle outside", "dark brown", "warm wood and paper"),
    ("BLD-SAK-82", "yuugure", "Forge", 5, 4, 2, "a swordsmith's forge with a glowing furnace mouth, an anvil out front, smoke from a stone chimney and blades cooling in a water trough", "charcoal grey", "stone and timber"),
    ("BLD-SAK-83", "yuugure", "Spirit Baths", 7, 5, 3, "a tall bathhouse with steam rising from the roof, red bridges, a big round lantern and a curtain at the door; faint friendly spirit shapes in the windows", "indigo", "cream plaster and red trim"),
    ("BLD-SAK-84", "yuugure", "Shrine Office", 5, 4, 2, "a small shrine office with a red roof, an omamori charm counter at the window and a rope with paper streamers over the door", "vermilion", "white plaster"),
    ("BLD-SAK-85", "yuugure", "Healing Inn", 5, 4, 2, "a cosy town inn with a heart-shaped lantern sign (blank), sliding doors and a little garden", "soft pink", "cream wood"),
    ("BLD-SAK-86", "yuugure", "Ink Shop", 5, 4, 2, "a town ink shop with a bottle-shaped sign (blank), incense smoke curling from the doorway", "bright blue", "cream wood"),
    ("BLD-SAK-87", "yuugure", "Homes", 7, 4, 3, "a row of three old wooden townhouses with sliding doors, potted plants and wind chimes", "brown tile", "dark timber"),
    ("BLD-SAK-88", "yuugure", "Sunflower Shed", 4, 3, 2, "a little garden shed covered in sunflowers taller than its roof, watering cans by the door", "sunflower yellow", "pale planks"),
    ("BLD-SAK-89", "hinode", "Hinode Castle", 10, 6, 6, "a grand Japanese-style castle keep on a stone base: three tiers of sweeping red roofs with gold trim and golden fish ornaments on the ridge, white plaster walls, a big wooden gate door at the bottom centre", "vermilion red with gold trim", "white plaster and grey stone base"),
    ("BLD-SAK-90", "hinode", "Healing Inn", 5, 4, 3, "a friendly castle-town inn with a heart-shaped hanging sign (blank), red lanterns either side of the door, a bench out front", "soft pink", "cream plaster"),
    ("BLD-SAK-91", "hinode", "Ink Shop", 5, 4, 3, "a neat castle-town ink shop with a bottle-shaped sign (blank) and a crest banner (blank) over the door, pink ink bottles in the window", "bright blue", "cream wood"),
    ("BLD-SAK-92", "hinode", "Mochi Shop", 5, 4, 3, "a sweet little mochi shop with a striped pink-and-white awning, a tray of round strawberry mochi in the window, a paper lantern shaped like a mochi", "candy pink", "white plaster"),
    ("BLD-SAK-93", "ichiban", "Tofu Shop", 5, 4, 3, "a quiet old tofu shop at the foot of a mountain stair: wooden tubs of water by the door, steam from the window, a noren curtain (blank)", "pale grey tile", "weathered cream wood"),
    ("BLD-SAK-94", "finalarc", "Blank Pagoda", 8, 6, 5, "a five-tier pagoda built into a snowy cliff, drawn only in white pencil lines like an unfinished sketch, every door covered by a thick black bar", "pure white (sketch lines)", "white with black-bar doors"),
    ("BLD-SAK-95", "finalarc", "Sakura Spire", 6, 3, 4, "a small shrine of pink glass and cherry blossom branches on a snowy summit, a warm pink glow inside, petals drifting from the roof", "pink glass", "pale pink and white"),
]

# Map objects drawn on top of the tiles: (id, title, w tiles, h tiles, desc, file)
OBJECTS = [
    ("BLD-PRO-08", "Rift Gate", 2, 3, "the Rift Gate: a tall stone arch, 2 tiles wide, carved with seven big tail feathers around the curve (one of them cracked and faintly red), weathered lilac-grey stone, a soft swirl of golden light filling the opening"),
    ("BLD-SAK-07", "Rift Gate torii", 2, 3, "the Sakuraden end of the Rift Gate: a bright vermilion torii gate, 2 tiles wide, black top beam, a faint pink glow and petals drifting inside the opening"),
    ("OBJ-SAK-01", "Village well", 1, 1, "a round stone well with a little red wooden roof and a rope bucket"),
    ("OBJ-SAK-02", "Scarecrow", 1, 2, "a scarecrow in a tiny red martial-arts gi with a straw hat, arms on a cross pole, tall and thin"),
    ("OBJ-PRO-01", "Lab display case", 1, 1, "a small glass display case on a wooden stand, empty inside, a blue cushion on its floor (the game draws the golden page resting on the cushion, not floating)"),
]

STATUES = ("OBJ-SAK-03", "Twelve zodiac stones",
           "TWELVE small grey stone animal statues on low square pedestals, one per cell in this order: rat, ox, tiger, rabbit, dragon, snake, horse, "
           "goat, monkey, rooster, dog, boar. Same size, same pedestal and same stone colour in every cell, each fills most of its cell. "
           "The last 4 cells: (13) a white four-point sparkle (a hidden item glint), (14) the same sparkle smaller (2nd frame), "
           "(15) a round tan sandbag hanging on a post, (16) empty white.")

# ---------------------------------------------------------------------------
# People in the game: npc id -> (art ID, name). Existing IDs reuse their Section 3 prompt; NEW ones are written here.
# ---------------------------------------------------------------------------
EXISTING_NPCS = [
    ("sage_square, sage_gate", "NPC-PRO-001", "Sage (rival)"), ("grandpa, grandpa_gate", "NPC-PRO-002", "Grandpa Wren"),
    ("prof, prof_gate", "NPC-PRO-003", "Professor Odessa Inkwell"), ("(story: the attack)", "NPC-PRO-004", "The Editor"),
    ("(later story battles; the opening's two grunts have their own art below)", "NPC-PRO-008", "Redactor Grunt"), ("rory", "RORY-01..03", "Rory (already made)"),
    ("elder", "NPC-PRO-012", "Mrs. Bramble"), ("kid1", "NPC-PRO-021", "Pip"),
    ("pv_inn_k", "NPC-PRO-016", "Nurse Comfort"), ("pv_shop_k", "NPC-PRO-015", "Dot"),
    ("(story: Blossom Road)", "NPC-SAK-001", "Admin Kage"), ("hayate", "NPC-SAK-002", "Sensei Hayate"),
    ("taro, taro_road, taro_g", "NPC-SAK-007", "Taro"), ("fumiko_out, fumiko_in", "NPC-SAK-009", "Grandma Fumiko"),
    ("kotone", "NPC-SAK-011", "Card-Keeper Kotone"), ("daisuke", "NPC-SAK-023", "Ramen Daisuke"),
    ("ine", "NPC-SAK-031", "Granny Ine"), ("nuiko", "NPC-SAK-056", "Tailor Nuiko"), ("ryo", "NPC-SAK-057", "Gate Keeper Ryo"),
    ("mochizuki", "NPC-SAK-060", "Stonekeeper Mochizuki"), ("sak_inn_k", "NPC-SAK-066", "Innkeeper Hana"),
]

# New people (only in the game so far). (npc ids, ID, name, battles?, look)
NEW_NPCS = [
    ("sak_shop_k", "NPC-SAK-101", "Clerk Kenji", False, "a cheerful young shop clerk in a blue happi coat over a white shirt, white apron, short black hair, a pencil behind one ear"),
    ("mio", "NPC-SAK-102", "Trade Kid Mio", False, "a bouncy 9-year-old girl in a yellow hoodie with a melon-bun keychain, brown pigtails, a satchel of trade cards"),
    ("emi", "NPC-SAK-103", "Tip-Giver Emi", False, "a know-it-all 10-year-old girl in a yellow cardigan and red headband, holding a little notebook of tips"),
    ("genji, genji_out", "NPC-SAK-104", "Old Man Genji", True, "a wiry, very old man with a long white moustache and a bald head, brown jinbei jacket, wooden cane he never actually leans on, big mischievous grin"),
    ("isamu, isamu_out", "NPC-SAK-105", "Farmer Isamu", True, "a broad cheerful farmer in a green work shirt, rolled-up brown trousers, a straw sugegasa hat, a hand pressed to his sore back"),
    ("isamu_wife", "NPC-SAK-106", "Mrs. Isamu", False, "a brisk, kindly farm wife in a moss-green kimono-style work jacket and headscarf, sleeves tied back, grey bun"),
    ("haru", "NPC-SAK-107", "Kid Haru", True, "a sporty 9-year-old boy twin in a yellow t-shirt and shorts, brown spiky hair, a plaster on his knee"),
    ("natsu", "NPC-SAK-108", "Kid Natsu", True, "Haru's twin sister: a pink hoodie, purple bob haircut, a fan of trading cards in her hand"),
    ("br_ken", "NPC-SAK-109", "Dojo Student Ken", True, "a serious teen martial-arts student in a white gi and a green belt, short black hair, fists ready"),
    ("br_aoi", "NPC-SAK-110", "School Kid Aoi", True, "a schoolgirl in a navy sailor-style uniform (original design) with a big backpack, black ponytail"),
    ("br_jiro", "NPC-SAK-111", "Fisher Boy Jiro", True, "a sunburnt boy in a light-blue tank top, khaki shorts, a straw hat and a bamboo fishing rod"),
    ("br_momo", "NPC-SAK-112", "Petal Kid Momo", True, "a small kid in a yellow raincoat covered in stuck-on cherry petals, holding a petal-filled jar"),
    ("br_sho", "NPC-SAK-113", "Ronin-in-Training Sho", True, "a skinny teen in a too-big dark grey hakama and a wooden practice sword, trying very hard to look cool"),
    ("br_ayame", "NPC-SAK-114", "Swordswoman Ayame", True, "a calm young swordswoman in a violet haori over black hakama, long black hair tied high, a sheathed wooden sword"),
    ("tp_yuna", "NPC-SAK-115", "Challenger Yuna", True, "an eager teen trainer in a blue jacket and a yellow cap worn backwards, black hair"),
    ("tp_kota", "NPC-SAK-116", "Challenger Kota", True, "a loud teen trainer in an orange track jacket, red-brown messy hair, sneakers"),
    ("tp_hina", "NPC-SAK-117", "Challenger Hina", True, "a cool teen trainer in a green windbreaker and a dark green beanie, black bob"),
    ("tp_renji", "NPC-SAK-118", "Challenger Renji", True, "a dramatic schoolboy in a navy school blazer (original design) with the collar popped, one hand over his face in a pose"),
    ("keiko", "NPC-SAK-119", "Student Keiko", True, "a dojo student in a white gi and blue belt, a short ponytail and a fierce stare"),
    ("daigo", "NPC-SAK-120", "Student Daigo", True, "a big gentle dojo student in a white gi top and black hakama, red-brown buzz cut"),
    ("yumi", "NPC-SAK-121", "Student Yumi", True, "a quiet dojo student in a dark grey gi, black hair in a long braid, arms folded"),
    ("villager1", "NPC-SAK-122", "Villager Sora", False, "a cheerful young woman in an orange kimono-style top and dark trousers, shoulder-length red-brown hair"),
    ("villager2", "NPC-SAK-123", "Villager Tomo", False, "a gloomy young man in a cream work shirt and dark trousers, messy brown hair, a broom in hand"),
    ("ramen_kid", "NPC-SAK-124", "Noodle Fan", False, "a little kid in a navy school uniform with a bib on, holding chopsticks up proudly"),
    # Kagemori Forest and Kizuna City (Sakuraden chapter 2, built 2026-11-30)
    ("momo_n, momo_c", "NPC-SAK-125", "Ninja Momo", False, "a tiny 7-year-old ninja girl in a purple ninja outfit and a blue headband, trying to hide behind a thin bamboo stalk"),
    ("kf_hayato", "NPC-SAK-126", "Ninja Hayato", True, "a teen ninja in a dark navy outfit with a red headband, striking a 'hidden' pose in plain sight"),
    ("hiker", "NPC-SAK-127", "Lost Hiker", False, "a happy lost hiker with a huge backpack, a green bucket hat, a crumpled map held upside down"),
    ("tobi", "NPC-SAK-128", "Ninja Grandpa Tobi", False, "a tiny old ninja grandpa in a faded brown ninja outfit, a long white beard tucked into his belt, a rice cracker in hand"),
    ("riko", "NPC-SAK-129", "Ninja Riko", False, "a cheeky teen ninja girl in a plum outfit with a whoopee cushion tucked in her belt"),
    ("daiki", "NPC-SAK-130", "Tip-Giver Daiki", False, "a 10-year-old boy in a yellow t-shirt and baseball cap, a notebook of mech facts under his arm"),
    ("nori", "NPC-SAK-131", "Mecha Cadet Nori", False, "a small kid in an orange pilot jumpsuit two sizes too big and a white cadet helmet"),
    ("kz_noriko", "NPC-SAK-132", "Mecha Cadet Noriko", True, "a determined teen girl in an orange cadet flight suit, white helmet under her arm, black hair in a bun"),
    ("kz_shop_k", "NPC-SAK-133", "Ink Shop Owner Jun", False, "a friendly city shopkeeper in a blue apron over a white shirt, glasses on his forehead"),
    ("kz_noodle_cook", "NPC-SAK-134", "Noodle Cook Hanae", False, "a cheerful cook in a white headscarf and red apron, a ladle in hand"),
    ("kumo_poet", "NPC-SAK-135", "Night-Owl Poet", False, "a sleepy young poet in a purple coat with a notebook and a cup of coffee"),
    ("kz_announcer", "NPC-SAK-136", "Announcer Sumi", False, "a polished TV announcer in a white suit jacket with a microphone"),
    ("kz_tower_cam", "NPC-SAK-137", "Camera Operator Ken", True, "a camera operator in an orange jacket, a big shoulder camera, headphones around his neck"),
    ("apt_mom", "NPC-SAK-138", "Mrs. Aoki", False, "a practical mum in a green cardigan, a laundry basket on her hip"),
    ("kz_apt_kid", "NPC-SAK-139", "Kid Ren", True, "a boy in a navy school uniform holding a tiny homemade cleaning robot"),
    ("kz_shiro", "NPC-SAK-140", "Gamer Shiro-kun", True, "a teen gamer in a purple hoodie and teal headset cap, a handheld game in one hand, very serious"),
    ("kz_prize", "NPC-SAK-141", "Prize Clerk", False, "an arcade prize-counter clerk in a striped vest and visor, holding a single bolt like a trophy"),
    ("kz_junpei", "NPC-SAK-142", "Baller Junpei", True, "a tall teen basketball player in a red jersey and white shorts, spinning a ball on one finger"),
    ("kz_gym_kid", "NPC-SAK-143", "Bench Kid", False, "a small kid in a too-big red jersey sitting on a bench, swinging his legs"),
    ("kz_plat1", "NPC-SAK-144", "Commuter Hideo", True, "a tired office worker in a white shirt and loose tie, briefcase, checking his watch"),
    ("kz_plat2", "NPC-SAK-145", "Student Megu", True, "a schoolgirl in a navy blazer uniform (original design) with a star keychain on her bag"),
    ("kz_plat3", "NPC-SAK-146", "Off-Duty Pilot Kai", True, "a young pilot in an orange flight jacket over a t-shirt, goggles pushed up on his head"),
    ("gonta", "NPC-SAK-147", "Mechanic Gonta", True, "a big friendly mechanic in blue overalls, a giant wrench on his shoulder, oil on his cheek"),
    ("saya", "NPC-SAK-148", "Engineer Saya", True, "a sharp engineer in a blue work suit with a tool belt, safety goggles, blueprints rolled under her arm"),
    ("sf_ai", "NPC-SAK-149", "Fan Club President Ai", False, "a bubbly teen girl in a navy blazer school uniform (original design) with a homemade STARLIGHT SQUAD sash and two glow sticks"),
    ("sf_goro", "NPC-SAK-150", "Janitor Goro", False, "a kind older janitor in a blue-grey work uniform and apron, a mop in one hand and a Mira fan-club badge pinned on proudly"),
    ("sf_rui", "NPC-SAK-151", "Idol Trainee Rui", True, "a sparkly teen idol trainee in a pink practice jacket and white skirt, purple twin tails, a toy microphone"),
    ("sf_tomo", "NPC-SAK-152", "Sleepy Student Tomo", True, "a drowsy schoolboy in a rumpled navy blazer uniform (original design), messy brown hair, a pillow-shaped bag, half-closed eyes"),
    ("sf_nao", "NPC-SAK-153", "Guitarist Nao", True, "a cool teen guitarist in a navy school uniform with the blazer tied around her waist, an electric guitar on her back, red sneakers"),
    ("kanoko", "NPC-SAK-154", "Tea Club President Kanoko", False, "a sweet teen girl in a green cardigan over a school uniform, holding a strawberry cake box with a ribbon"),
    ("riko_d", "NPC-SAK-155", "Dancer Riko", True, "a teen backup dancer in a teal crop jacket and black leggings, pink hair in a high ponytail, star stickers on her cheeks"),
    ("suzune", "NPC-SAK-156", "Dancer Suzune", True, "a teen backup dancer in a yellow sequined jacket and black dance pants, brown bob haircut, mid-spin"),
    ("taku", "NPC-SAK-157", "Stage Manager Taku", True, "a busy teen stage manager in all black with a headset and a clipboard, drumsticks tucked in his back pocket"),
    ("sf_lib_kid", "NPC-SAK-158", "Bookworm Kid", False, "a small student in a navy uniform hugging a huge book about legendary dragons, round glasses"),
    ("sf_gym_kid", "NPC-SAK-159", "Volleyball Rookie", False, "a short first-year volleyball player in a blue gym uniform with knee pads, holding a volleyball"),
    ("sf_roof_fan", "NPC-SAK-160", "Starlight Squad Member", False, "a teen fan in a pink Starlight Squad t-shirt waving two glow sticks, a headband with star antennae"),
    ("kimi", "NPC-SAK-161", "Fisherwoman Kimi", False, "a sun-tanned fisherwoman in yellow oilskins and rubber boots, a fish basket with an otter peeking out"),
    ("shiro_old", "NPC-SAK-162", "Old Captain Shiro", False, "a jolly old sea captain with a white beard, a patched captain's coat and a bouncy step"),
    ("ben", "NPC-SAK-163", "Seagull-Watcher Ben", False, "a young sailor in a white cap and striped shirt, binoculars, a notebook full of tally marks"),
    ("sh_mina", "NPC-SAK-164", "Swimmer Mina", True, "a sporty teen swimmer in a sky-blue swimsuit and swim cap, goggles on her forehead"),
    ("sh_hajime", "NPC-SAK-165", "Surf Cook Hajime", True, "a laid-back surfer cook in a white chef jacket over board shorts, a surfboard under one arm and a ladle in the other"),
    ("sh_meg", "NPC-SAK-166", "Spelunker Meg", True, "a cheerful cave explorer in a brown jacket and yellow helmet with a headlamp, rope over her shoulder"),
    ("sh_inn_k", "NPC-SAK-167", "Inn Nurse Kai", False, "a seaside nurse in a pink uniform with a seashell hair clip, holding a basket of seashells"),
    ("sh_shop_k", "NPC-SAK-168", "Ink Shop Owner Tama", False, "a shopkeeper in a blue apron with salt-stained sleeves, holding a jar of sea-green ink"),
    ("jo", "NPC-SAK-169", "Harbor Master Jo", False, "a no-nonsense harbor master in a navy coat and white cap, a clipboard and whistle"),
    ("sh_deckhand", "NPC-SAK-170", "Deckhand Tora", True, "a scrappy young pirate deckhand in a red bandana and striped shirt, a mop held like a sword"),
    ("oki", "NPC-SAK-171", "Hiker Oki", False, "a kind hiker in an orange jacket and green hat, holding out a scarf for a cold little pup"),
    ("mt_riku", "NPC-SAK-172", "Tunnel Delver Riku", True, "a map-obsessed cave explorer in a yellow helmet with a headlamp, a huge hand-drawn map unrolled"),
    ("mt_kaito", "NPC-SAK-173", "Cave Diver Kaito", True, "a cave diver in a sky-blue wetsuit with a waterproof lantern and flippers on his back"),
    ("mt_shizuka", "NPC-SAK-174", "Miner Shizuka", True, "a tough miner in a brown work suit and yellow helmet, a pickaxe on her shoulder, a glowing ore in one hand"),
    ("yu_inn_k", "NPC-SAK-175", "Inn Nurse Aya", False, "a gentle nurse in a pink kimono-style uniform holding a lantern"),
    ("yu_shop_k", "NPC-SAK-176", "Ink Shop Owner Bunta", False, "a round shopkeeper in a brown apron with sticks of incense behind both ears"),
    ("chiyo", "NPC-SAK-177", "Tea House Owner Chiyo", False, "a warm tea-house owner in an indigo kimono and white apron, a teapot in each hand"),
    ("jun_story", "NPC-SAK-178", "Storyteller Boy Jun", False, "a small boy in a green yukata with big eyes, holding a flashlight under his chin"),
    ("yu_daigo", "NPC-SAK-179", "Ronin Daigo", True, "a silent young ronin in a dark grey kimono and straw hat, hand resting on a sheathed sword"),
    ("yu_lantern_kid", "NPC-SAK-180", "Lantern Kid", False, "a little kid in a yellow yukata holding a paper lantern with a big painted wish on it"),
    ("hotaru", "NPC-SAK-181", "Shrine Acolyte Hotaru", True, "a teen shrine acolyte in a white top and red hakama, a bamboo broom and a firefly charm"),
    ("jubei", "NPC-SAK-182", "Wandering Ronin Jubei", True, "a weathered wandering swordsman in a travel-worn kimono and wide straw hat, a long scarf and walking staff"),
    ("yu_spirit", "NPC-SAK-183", "Faceless Guest", False, "a tall gentle bathhouse spirit with a plain white mask-like face and a dark robe, holding a tiny bar of soap"),
    ("hn_walker", "NPC-SAK-184", "Townsperson (Hinode)", False, "a cheerful castle-town woman in a blue kimono with a basket of mochi on one arm"),
    ("hn_fisher", "NPC-SAK-185", "Pond Keeper", False, "an old man in a grey jinbei with a bag of bread crumbs, feeding koi, a little round hat"),
    ("hn_inn_k", "NPC-SAK-186", "Inn Nurse Chiharu", False, "a calm young nurse in a pink kimono-style uniform with a white apron and a red-cross hair clip"),
    ("hn_shop_k", "NPC-SAK-187", "Quartermaster Bunzo", False, "a stocky castle quartermaster in a dark blue haori with a crest (blank), an abacus in one hand and pink ink on his fingers"),
    ("hn_mochik", "NPC-SAK-188", "Mochi Maker Fuku", False, "a round-faced young mochi maker in a pink happi coat and white apron, a wooden mallet over her shoulder, flour on her cheeks"),
    ("kenzo", "NPC-SAK-189", "Armor Polisher Kenzo", False, "a meticulous man in a grey work kimono with a polishing cloth and a tiny tin of wax, his reflection-shiny bald head"),
    ("hn_guard2", "NPC-SAK-190", "Castle Guard", False, "a young castle guard in red lacquered armor and a black kabuto-style helmet, holding a long spear upright, trying very hard to look serious"),
    ("ic_ken", "NPC-SAK-191", "Dojo Student Ken", True, "a sweaty teenage boy in a white karate gi with a black belt and a red sweatband, mid-jog"),
    ("ic_aya", "NPC-SAK-192", "Dojo Student Aya", True, "a sporty teenage girl in a white gi with red trousers, a high ponytail and taped fists, bouncing on her toes"),
    ("ic_goro", "NPC-SAK-193", "Old Sensei Goro", True, "a tiny very old martial-arts teacher in a faded cream gi, long white eyebrows, a walking stick he uses as a training staff"),
    ("ic_riko", "NPC-SAK-194", "Ninja Riko", True, "a relaxed kid ninja in a navy outfit with the mask pulled down, sitting cross-legged admiring the view, a bento box beside her"),
    ("ic_kaze", "NPC-SAK-195", "Drift Kid Kaze", True, "a speedy kid in a racing jacket and wooden geta sandals, goggles on his forehead, a scarf flying behind him"),
    ("ic_climber", "NPC-SAK-196", "Weary Climber", False, "a tired hiker in a big backpack sitting on a step, fanning himself with a rice-ball wrapper"),
    ("maru", "NPC-SAK-197", "Climbing Guard Maru", False, "a stout mountain guard in a red padded winter coat and fur hat, a lantern pole in one hand, snow on his shoulders"),
    ("fa_seiji", "NPC-SAK-198", "Mountain Monk Seiji", True, "a calm mountain monk in orange robes with a straw rain cape and prayer beads, snowflakes on his shaved head"),
    ("fa_nao", "NPC-SAK-199", "Climber Nao", True, "an energetic rock climber in an orange jacket and red helmet, coils of rope over one shoulder, chalky hands"),
]
# the opening's two Redactor grunts are their own people (owner 2026-12-01: every NPC has a unique design); text in npc_designs.py
NEW_NPCS += [(ids, nid, name, battles, npc_designs.design_text(name)) for ids, nid, name, battles in npc_designs.OPENING_NEW
]

# ---------------------------------------------------------------------------
# Big story moments (full-screen keyframes shown behind the dialogue; the game adds shake, flashes, zooms and particles)
# (id, title, where in the story, picture)
# SP-PRO-01, -03 and -06 reuse the opening panels OPN-09, OPN-10 and OPN-11, so they have no prompt here.
# OPN-09 and OPN-10 are being redrawn (owner 2026-12-03): female Professor, wrecked room, correct pen grip.
# ---------------------------------------------------------------------------
MOMENTS = [
    ("SP-SAK-08", "Master Oboro returns", "SAK-M03 (Kagemori Forest)", "a misty bamboo clearing: a white pencil-sketch old ninja woman on a log, holding a teacup, floods back into color from her feet up as a drop of glowing ink touches her; three tiny ninja kids leap toward her for a hug"),
    ("SP-SAK-09", "Kizuna City goes dark", "SAK-M04 (Lights Out)", "a neon city of tower blocks at night: neon signs dying one by one, black ink creeping along glowing power lines, a girl in a white mecha plugsuit with red hair running toward the viewer with a helmet under her arm"),
    ("SP-SAK-10", "Bolt flies again", "SAK-C2 (Captain Rin's flight)", "a big friendly white mecha with a glowing heart-shaped reactor soaring through a ring of fireworks above a neon city, a red-haired girl pilot whooping in the open cockpit, the player in the back seat"),
    ("SP-SAK-11", "The Gear Seal", "after beating Captain Rin", "close-up of a gloved pilot's hand holding out a round bronze seal medallion with a gear emblem, a hangar full of sleeping robots behind, sparks and neon reflections"),
    ("SP-SAK-12", "Kage on the Sovereign Bell", "SAK-M05 (Starfall rooftop)", "a school rooftop at sunset with a chain-link fence and pink sky: a lean hooded ninja figure in a grey Redactor uniform stands on top of a huge bronze bell frame, arms crossed, scarf fluttering; the bell drips with black ink; two kids face him from below"),
    ("SP-SAK-13", "The Sovereign Bell rings", "SAK-M05 (after beating Kage)", "a huge bronze bell on a school rooftop swinging as black ink drips away, golden sound rings rippling out over a neon city and cherry trees; far away on a misty mountain peak two glowing eyes open"),
    ("SP-SAK-14", "Mira's concert", "SAK-C3 (the concert)", "night on a packed school rooftop: a girl idol with long golden hair in a pink and white stage outfit sings into a microphone on a small stage of lanterns, a crowd of students waving glow sticks, a big friendly white mecha swaying in the back, sparkles everywhere"),
    ("SP-SAK-15", "The Star Seal", "after beating Mira Starlight", "close-up of a girl idol's hand in a white glove holding out a round bronze seal medallion with a star emblem, stage lights and glow sticks blurred behind, glitter falling"),
    ("SP-SAK-16", "Kuro under the Spirit Gate", "SAK-C4 (meeting Kuro)", "a huge black torii gate on a hilltop framed by a burning orange dusk sky, a masked swordsman in a straw hat sitting cross-legged beneath it with a cold cup of tea, lanterns glowing on the steps below"),
    ("SP-SAK-17", "Kuro and Sora", "SAK-C4 (the reunion)", "dusk on the stone steps of a shrine: a swordsman with his mask in his hand smiling with a tiny tear, sitting beside a cheerful baker in a flour-dusted apron holding out a box of sun-shaped dango, an orange sky and a black torii behind"),
    ("SP-SAK-18", "The Blade Seal", "after beating Kuro the Ronin", "close-up of a swordsman's hand presenting a round bronze seal medallion with a crossed-blades emblem on a folded black cloth, falling maple leaves and dusk light"),
    ("SP-SAK-19", "Sage at the trailhead", "SAK-M06 (the climb)", "night at the foot of a snowy mountain trail: a kid rival in an oversized purple hoodie sits on a rock holding out a rice ball, snow mixed with cherry petals falling, a row of stone lanterns blanked pure white leading up the trail"),
    ("SP-SAK-20", "The Sovereigns frozen in ink", "SAK-M06 (the Sakura Spire)", "a shrine of pink glass on a mountain top: a hooded young ninja raises a staff dripping black ink; in the sky behind, a white winged lion with a red scarf and a horned shadow beast in a royal cape are wrapped in ribbons of black ink, frozen half-sketched in midair; a pink crystal floats in the centre"),
    ("SP-SAK-21", "Kage unhooded", "SAK-M06 (after the last battle)", "close-up on a snowy shrine floor: a kid ninja pulls down a grey hood, revealing an ordinary face with red eyes from crying and a scrappy ponytail, a small uncertain smile; a cracked staff lies on the floor"),
    ("SP-SAK-22", "Color returns to the mountain", "SAK-M06 (the Taleshard is saved)", "black ink shattering like glass around a white winged lion and a horned shadow beast as they land either side of a glowing pink crystal; below, every lantern down the whole snowy mountain lights up at once in warm gold"),
    ("SP-SAK-23", "Lexa on the ledge", "SAK-M06 (the cameo)", "a tall calm figure in a long dark coat stands on a snowy cliff ledge looking up at storm clouds; high in the clouds a tiny red light flickers; footprints in the snow"),
    ("SP-SAK-24", "Shogun Akari's throne room", "SAK-M07", "a red-and-gold throne room with paper screens painted with cranes: a confident young woman warrior in red-and-gold armor sits on a low throne with a folding fan, a tray of strawberry mochi beside her, a small cat curled near the throne"),
    ("SP-SAK-25", "Shoukai's Crest", "the Training Montage (Ichiban Steps summit)", "sunrise at the top of a thousand stone steps: a red scarf tied to the last stone lantern flutters in the wind, holding a glowing golden crest; golden light floods over the mountains and clouds"),
    ("SP-SAK-26", "Shoukai lands", "SAK-T1 (Shoukai's Trial)", "a huge white winged lion with a flowing red scarf and a glowing emblem on its chest lands on a mountain summit at sunrise, petals and wind swirling, the sun behind it like a halo, roaring"),
    ("SP-SAK-27", "Maouryn's tower", "SAK-T2 (Maouryn's Trial)", "night on a pagoda roof opened to the sky: a floating dark violet crown and a pair of crimson eyes in the storm clouds, a horned shadow beast in a royal cape rising behind, purple lightning"),
    ("SP-PRO-02", "The Editor lands", "PRO-M03", "low angle: a tall thin figure in an immaculate white suit and long white gloves lands silently in the broken library, a smooth mask like a blank sheet of paper with one folded corner and two thin eye slits, {EDITOR_PEN_STAFF_LOOK}; grey-hooded grunts kneel around him; {LAB_DEBRIS_LOOK}"),
    ("SP-PRO-04", "The classic partners turn to sketches", "PRO-M03", "three small starter creatures (a little fire one, a little water one, a little grass one) flicker into flat white pencil sketches with no colour and bolt out of an open library door, scared, skittering over broken glass; a fourth small yellow static fluffball dives into a child's bag; {LAB_DEBRIS_LOOK}; {PROF_INKWELL_LOOK} reaches after them"),
    ("SP-PRO-05", "The Index Page is taken", "PRO-M03", "close-up: a white-gloved hand tucks a single glowing golden map page into a white suit coat; behind, ropes lead up through the broken glass dome into a bright sky; below, {LAB_DEBRIS_LOOK}"),
    ("SP-PRO-07", "The first page restored", "PRO-M05, first Inscription", "a small round owl creature drawn only in white pencil lines floods with colour from the feet up as golden ink swirls around it; a glowing book page floats above, words of light writing themselves onto it"),
    ("SP-PRO-08", "The Rift Gate wakes", "PRO-M05 end", "a tall stone arch carved with seven tail feathers at the north edge of a village: six feathers light up gold one by one, a swirl of golden light and turning pages opens inside the arch; a grandfather baker, a scholar and two kids stand in front, hair blown back"),
    ("SP-PRO-09", "Sage jumps through", "PRO-M05 end", "a cocky kid in an oversized purple hoodie takes a running leap into the swirling golden portal inside the stone arch, whooping, one arm thrown up; pages whirl around"),
    ("SP-PRO-10", "Through the Gate", "PRO-M05 end, travel", "a tunnel of pure white light made of endless turning book pages rushing past the viewer, a tiny silhouette of a child falling forward through it"),
    ("SP-SAK-01", "Arrival in Sakuraden", "Torii Path arrival", "a child tumbles out of a glowing vermilion torii gate onto a petal-covered path; cherry blossom trees everywhere, a pagoda town far below on a hillside, petals swirling"),
    ("SP-SAK-02", "The blank blossoms", "SAK-M02", "a long road lined with cherry trees: halfway along, the trees are bone-white, drawn only in pencil lines with no colour, like an unfinished drawing; petals stop falling where the white begins"),
    ("SP-SAK-03", "Admin Kage drops in", "SAK-M02", "a lean ninja-like figure in a dark hood over a grey Redactor uniform with a black bar across the chest drops silently from the top of a blank white tree, scarf trailing, eyes narrowed"),
    ("SP-SAK-04", "Smoke bomb", "SAK-M02", "a big puff of grey smoke with a few black paper scraps where a ninja figure just was, on a road of white sketched trees; two kids coughing"),
    ("SP-SAK-05", "Fumiko's trees bloom again", "Blossom Road restored", "a row of white sketch-line cherry trees bursting back into pink colour from the roots up, petals exploding into the air; a tiny old woman with a cane wiping a happy tear"),
    ("SP-SAK-06", "Sensei Hayate's challenge", "the Fist Seal battle", "inside a wooden dojo hall: a powerful old martial-arts master with a long white beard and a white gi steps forward and bows, energy rippling, his students lined up kneeling along the walls"),
    ("SP-SAK-07", "The Fist Seal", "after beating Hayate", "close-up of an old master's hands presenting a round bronze seal medallion with a fist emblem on a red silk cushion, warm light, petals falling"),
    ("SP-ALL-01", "Seal earned (generic)", "any Chapter Seal", "a glowing round seal medallion spinning in golden light above an open book whose pages flutter, sparkles all around (no emblem: the game draws the seal icon on it)"),
    ("SP-ALL-02", "Ascension", "evolution", "a creature-shaped silhouette of pure white light in a column of golden ink swirls and floating pages, rays bursting outward (the game draws the creatures on top)"),
]

UI_MAP = [
    ("Dialogue box and name plate", "UI-01, UI-02, UI-03, UI-44"), ("Yes/No and menu choices", "UI-04, UI-05, UI-23"),
    ("Pause menu", "UI-24"), ("Party screen", "UI-13, UI-09, UI-12"), ("Bag and shop", "UI-06, UI-16"),
    ("Lorebook", "UI-14, UI-15, COV-01"), ("Wardrobe", "UI-17"), ("Character creator", "UI-18, UI-19"),
    ("Battle screen", "UI-09, UI-10, UI-11, UI-21, UI-22, UI-41, battle backgrounds BG-PRO / BG-SAK / BG-ARN"),
    ("Inscribing (Rune Ring)", "UI-20, FX-INK-SWIRL, FX-INK-SPLASH, FX-INK-MISS"), ("Area name banner", "UI-35"),
    ("Item get / notices", "UI-36"), ("Title screen", "UI-37, UI-38, UI-39"), ("Save slots and options", "UI-33, UI-34"),
    ("Journal / Training Scroll", "UI-06, UI-31"), ("Grandpa's six-page starter picker and the lab trio picker", "UI-46 to UI-55 (one themed card per element)"),
    ("Battle hits, faint, level-up, heal, stat changes", "FX-HIT, FX-FAINT, FX-LEVELUP, FX-HEAL, FX-STAT, FX-<TYPE>"),
    ("Evolution", "FX-ASCEND + SP-ALL-02"), ("Rift travel", "FX-RIFT"), ("Tall grass, water, footsteps", "FX-GRASS, FX-WATER, FX-DUST"),
    ("Emotes over heads (Challenger spots you)", "UI-43"),
]


# Capeworth Section 0 data (appended into tools/ingame_art.py)
CAP_BUILDINGS = [
    ("cap_plaza", "Healing Inn", 5, 4, "a bright city clinic with a big red cross-shaped awning (blank), glass doors and a bench out front", "cherry red", "white tile"),
    ("cap_plaza", "Valor Dome", 10, 6, "a huge gold-and-red sports dome with a giant shield crest over the entrance (blank), spotlights on the roof rim, banners of a caped hero", "red and gold", "golden yellow"),
    ("cap_plaza", "Ink Shop", 5, 4, "a corner shop with a big comic-style ink-drop sign (blank), a striped awning and ink bottles stacked in the window", "bright blue", "pale blue"),
    ("cap_plaza", "Steele Tower", 5, 7, "a tall art-deco police headquarters tower with a searchlight on top, blue lamps by the doors and a big blank badge emblem", "slate blue", "light grey stone"),
    ("cap_plaza", "Holy Rolls", 5, 4, "a cosy corner bakery with a striped orange awning, giant cinnamon rolls in the window and a chalkboard easel (blank)", "orange", "cream"),
    ("cap_plaza", "Back Issues", 5, 4, "a cramped comic book shop with posters of heroes plastering the windows (shapes only, no words), a spinner rack by the door", "purple", "lavender"),
    ("cap_plaza", "Capeworth Gazette", 6, 4, "a newspaper office with a big printing-press chimney, bundles of papers stacked by the door and a blank masthead sign", "charcoal", "pale grey"),
    ("cap_plaza", "Newsstand", 4, 3, "a little green newsstand kiosk with magazines clipped all over it and a striped awning", "green", "cream"),
    ("cap_plaza", "Fitzgerald Apartments", 7, 5, "a brick apartment block with fire escapes zig-zagging down the front, flower boxes and a cat sitting in one window", "rust brown", "red brick"),
    ("cap_alley", "The Roost", 6, 7, "an old stone clocktower with a huge glowing clock face, gargoyles on its corners and rain streaking down; a tiny bat-shaped weathervane on top", "dark violet", "weathered grey stone"),
    ("cap_alley", "Healing Inn", 5, 4, "a narrow back-alley clinic with a flickering red neon cross (blank) and puddles at the step", "rose red", "rain-dark plaster"),
    ("cap_alley", "Ink Shop", 5, 4, "a tiny alley shop with a dripping blue awning, umbrellas in a bucket and ink bottles in the window", "blue", "rain-dark plaster"),
    ("cap_alley", "Gadget Pawn", 5, 4, "a pawn shop crammed with grappling hooks, smoke pellets and gadgets, three gold balls hanging over the door, barred windows", "dark green", "tan brick"),
    ("cap_alley", "Fumble's Store", 5, 4, "a nervous little corner store with a rolled-up security shutter and a hand-drawn 'please don't rob me' style sign (blank)", "orange", "beige"),
    ("cap_alley", "Pruitt Walk-Ups", 7, 5, "a rainy row of narrow walk-up apartments with stoops, steaming vents and laundry lines strung between windows", "plum", "dusty pink brick"),
    ("cap_sparkton", "Volta Labs", 10, 6, "a gleaming science lab with a glass dome, a Tesla coil on the roof crackling with sparks, pipes and a big lightning-bolt emblem (blank)", "electric blue", "white panels"),
    ("cap_sparkton", "Healing Inn", 5, 4, "a modern white clinic with a glowing red cross (blank) and a little charging-station bench", "red", "white"),
    ("cap_sparkton", "Ink Shop", 5, 4, "a tidy science-district shop with a bright blue ink-drop sign (blank) and hard hats on a shelf in the window", "blue", "pale grey"),
    ("cap_sparkton", "Swap-Shop", 5, 4, "a cheerful trading post with roller skates hanging by the door, boxes of odds and ends and a big swap-arrows sign (blank)", "orange", "cream"),
    ("cap_sparkton", "Test Range", 7, 5, "a test range hangar with a red-and-white target painted on the big door and scorch marks on the walls", "red", "light grey metal"),
    ("cap_harbor", "Glint Museum", 7, 5, "a grand museum with columns, a gem-shaped skylight on the roof and banners of glittering jewels", "violet", "cream marble"),
    ("cap_harbor", "Harbor Master", 5, 4, "a small harbor office with a lookout window, life rings on the wall and a flag pole", "navy", "white boards"),
    ("cap_harbor", "Dockside Inn", 5, 4, "a seaside inn with a red cross (blank), lobster pots by the door and a seagull on the roof", "rose red", "weathered blue boards"),
    ("cap_harbor", "The Cancelled Issue", 8, 6, "an abandoned printing plant with chained doors, broken windows, a cold chimney and torn posters peeling off the walls; faint black ink seeps from under the door", "black", "dirty grey concrete"),
    ("cap_isle", "Mayhem Manor", 10, 7, "a grand purple gothic mansion with towers, a skull-shaped door knocker, bats-and-crowns ironwork and cheerful flower boxes (it's a school now)", "deep purple", "lilac stone"),
    ("cap_isle", "Healing Inn", 5, 4, "a little purple clinic with a red cross (blank) and a hand-painted 'no traps' style sign (blank)", "purple", "lilac"),
    ("cap_isle", "Ink Shop", 5, 4, "a slightly sinister-looking shop with a crooked awning and a cheerful 'fair prices' style sign (blank)", "purple", "grey stone"),
]
_EXIST = {"null": "NPC-CAP-001", "mayhem": "NPC-CAP-002", "valor": "NPC-CAP-003", "nightjar": "NPC-CAP-004", "volta": "NPC-CAP-005", "steele": "NPC-CAP-006",
          "dash": "NPC-CAP-008", "gus": "NPC-CAP-009", "bree": "NPC-CAP-010", "robbie": "NPC-CAP-011", "opal": "NPC-CAP-012", "gary": "NPC-CAP-016",
          "fanfare": "NPC-CAP-018", "benedetta": "NPC-CAP-021", "ohmar": "NPC-CAP-047", "sally": "NPC-CAP-048", "grey": "NPC-CAP-052", "money": "NPC-CAP-054", "ponder": "NPC-CAP-055"}
CAP_EXISTING = [  # game npc ids -> existing Section 3 art; speaker names
    ("ci_null, sn_null", "null", ["ADMIN NULL"]), ("mayhem, mi_mayhem1", "mayhem", ["QUEEN MAYHEM"]), ("valor", "valor", ["CAPTAIN VALOR", "CAPTAIN VALOR (behind the door)"]),
    ("nightjar", "nightjar", ["THE NIGHTJAR"]), ("volta", "volta", ["DR. VOLTA", "DR. VOLTA (loudspeaker)"]), ("steele", "steele", ["COMMISSIONER STEELE", "COMMISSIONER STEELE (Pageturner)"]),
    ("ga_dash, cp_dash", "dash", ["DASH DAWSON"]), ("cp_gus", "gus", ["GUS PANELLI"]), ("cp_bree, cd_bree", "bree", ["OFFICER BREE BRIGHTLY", "DOME TRAINER OFFICER BREE"]),
    ("ga_robbie, gr_robbie", "robbie", ["ROBBIE ROOK"]), ("hb_opal", "opal", ["CURATOR OPAL GLINT"]), ("ci_gary", "gary", ["REDACTOR GRUNT GARY"]),
    ("mi_fanfare", "fanfare", ["THE GREAT FANFARE"]), ("benedetta", "benedetta", ["BAKER BENEDETTA"]), ("sp_ohmar", "ohmar", ["INTERN OHMAR"]),
    ("sp_sally", "sally", ["SWAP-SHOP SALLY"]), ("ga_grey", "grey", ["INSPECTOR GREY"]), ("cp_money", "money", ["MR. MONEYBAGS"]), ("mi_ponder", "ponder", ["PROFESSOR PONDER"]),
]
# (game ids, name, speaker names, battles, look)
CAP_NEW = [
    ("cap_dot", "Parking Attendant Dot", ["PARKING ATTENDANT DOT"], False, "a cheerful older woman in an orange safety vest and a peaked cap, a ticket punch on a lanyard, sitting-booth posture"),
    ("co_max", "Rookie Hero Max", ["ROOKIE HERO MAX"], True, "a teenage boy in a homemade red superhero suit with a yellow lightning stripe and a too-big cape, fists on hips"),
    ("co_sue", "Sidekick Sue", ["SIDEKICK SUE"], True, "an eager girl in a sky-blue sidekick costume with yellow boots, a domino mask and a utility pouch"),
    ("co_lou", "Billboard Painter Lou", ["BILLBOARD PAINTER LOU"], True, "a paint-splattered man in white overalls and a yellow cap, a long roller brush over his shoulder"),
    ("co_rita", "Night-Shift Cop Rita", ["NIGHT-SHIFT COP RITA"], True, "a sharp police officer in a navy uniform and peaked cap, a flashlight in one hand, a thermos of coffee in the other"),
    ("cp_tommy", "Kid Fan Tommy", ["KID FAN TOMMY"], True, "a small boy in a Captain Valor fan t-shirt and a cardboard cape, holding a signed photo"),
    ("cp_jo", "Jogger Jo", ["JOGGER JO"], True, "a fit jogger in an orange tracksuit and sweatband, earbuds in, mid-stride"),
    ("cp_inn_k", "Nurse Patch", ["NURSE PATCH"], False, "a bubbly city nurse in a white uniform with a superhero-red cross, a bandage on her own cheek"),
    ("cp_shop_k", "Penny", ["PENNY"], False, "a friendly shopkeeper girl in a blue apron with comic-book pins all over it"),
    ("chatterly", "Mr. Chatterly", ["MR. CHATTERLY"], False, "a talkative old newsstand vendor in a green visor and cardigan, newspapers under both arms"),
    ("fitzgerald", "Mrs. Fitzgerald", ["MRS. FITZGERALD"], False, "a sweet old lady in a lilac cardigan with cat hair on it, holding a can of cat food and a sandwich crust"),
    ("cp_editor", "Gazette Editor", ["EDITOR", "GAZETTE EDITOR"], False, "a gruff newspaper editor with rolled-up sleeves, a pencil behind each ear and a cold cup of coffee"),
    ("cp_reception", "Steele Tower Receptionist", ["RECEPTIONIST"], False, "a prim police receptionist with a headset and a clipboard, hair in a tight bun"),
    ("cd_june", "Cadet June", ["CADET JUNE"], True, "a young hero cadet in a yellow and navy training uniform with a cadet badge and a lasso at her belt"),
    ("cd_marcus", "Cadet Marcus", ["CADET MARCUS"], True, "a big, earnest hero cadet in a yellow and navy training uniform, a shield strapped to his back"),
    ("cp_domeguard", "Dome Cadet", ["DOME CADET"], False, "a hero cadet in a yellow and navy uniform standing guard with arms folded, a whistle around the neck"),
    ("cp_fan", "Glitter Card Fan", ["FAN"], False, "a little kid holding a handmade get-well card covered in glitter, crayon on their fingers"),
    ("cb_kevin", "Youngster Kevin", ["YOUNGSTER KEVIN"], True, "a little boy with a bath towel tied on as a cape, a colander helmet and a big grin"),
    ("cb_june", "Cosplayer June", ["COSPLAYER JUNE"], True, "a teen cosplayer in a homemade spider costume with eight foam legs, one leg falling off"),
    ("cb_ty", "River Fisher Ty", ["RIVER FISHER TY"], True, "a laid-back angler in a bucket hat and vest, a fishing rod with a speech-balloon float"),
    ("cb_mo", "Mail Carrier Mo", ["MAIL CARRIER MO"], True, "a brisk mail carrier in a blue uniform and shorts, a bulging mail bag and a rain hat"),
    ("ga_kwan", "Chef Kwan", ["CHEF KWAN"], False, "a stocky noodle chef in a white jacket and red headband, a ladle in one hand, steam around him"),
    ("ga_sax, gr_sax", "Sax Sanchez", ["STREET MUSICIAN SAX SANCHEZ", "SAX SANCHEZ"], True, "a gloomy street musician in a purple suit and fedora, a battered gold saxophone, rain dripping off the hat brim"),
    ("ga_pete, gr_pete", "Lil' Pete", ["NEWSIE LIL' PETE"], True, "a small loud newsie kid in a flat cap and suspenders, a stack of papers held over his head"),
    ("ga_rosa", "Rosa", ["ROSA"], False, "a starry-eyed girl in a yellow raincoat clutching a homemade Nightjar mask"),
    ("ga_gubbins", "Mrs. Gubbins", ["MRS. GUBBINS"], False, "a worried mum in a headscarf and apron holding a grey hoodie she's been knitting"),
    ("ga_kat", "Pickpocket Kat", ["PICKPOCKET KAT"], True, "a sly girl in a purple hoodie and fingerless gloves, twirling someone's wallet"),
    ("ga_bruno", "Bouncer Bruno", ["BOUNCER BRUNO"], True, "a huge bouncer in a black t-shirt and sunglasses at night, arms folded, a tiny clipboard"),
    ("ga_inn_k", "Nurse Mona", ["NURSE MONA"], False, "a warm night-shift nurse with a cardigan over her uniform and a mug of cocoa"),
    ("ga_shop_k", "Mr. Inkwell", ["MR. INKWELL"], False, "a droopy shopkeeper surrounded by unsold umbrellas, ink stains on his fingers"),
    ("ga_fumbler", "Mr. Fumble", ["MR. FUMBLE"], False, "a jittery shopkeeper with round glasses and a sweater vest, clutching his till"),
    ("ga_pruitt", "Mrs. Pruitt", ["MRS. PRUITT"], False, "a gossipy neighbour in hair curlers and a floral robe, leaning out with a teacup"),
    ("rr_dex", "Rooftop Runner Dex", ["ROOFTOP RUNNER DEX"], True, "a parkour kid in a sky-blue hoodie and taped sneakers, mid-leap pose"),
    ("rr_mort", "Wannabe Villain Mort", ["WANNABE VILLAIN MORT"], True, "a skinny teen in a too-big purple villain cape and a curly drawn-on mustache, practicing an evil laugh"),
    ("rr_paige", "Parkour Paige", ["PARKOUR PAIGE"], True, "a sporty girl in a blue tracksuit with chalky hands and a ponytail, crouched on a ledge"),
    ("rr_walt", "Window Washer Walt", ["WINDOW WASHER WALT"], True, "a window washer in blue overalls and a yellow hard hat, squeegee and bucket, a safety rope"),
    ("sp_gen1", "Lab Assistant Newt", ["LAB ASSISTANT NEWT"], True, "a nervous lab assistant in a white coat and goggles, clutching a clipboard of safety rules"),
    ("sp_gen2", "Lab Assistant Voltaire", ["LAB ASSISTANT VOLTAIRE"], True, "a dramatic lab assistant in a white coat with static-frizzed hair, rubber gloves"),
    ("sp_gen3", "Lab Assistant Hertz", ["LAB ASSISTANT HERTZ"], True, "a tall lab assistant in a white coat with a hard hat and a big wrench"),
    ("sp_quark", "Dr. Quark", ["DR. QUARK"], False, "a small bespectacled scientist peering at a Pebblox through a magnifying glass"),
    ("sp_bolte", "Bolt-E", ["BOLT-E"], False, "a friendly boxy grey robot with a screen face showing a smile, one antenna, wheels for feet"),
    ("sp_ada", "Ada-Mae", ["ADA-MAE"], False, "a little girl in safety goggles holding a smoking model volcano"),
    ("sp_fizz", "Professor Fizz", ["PROFESSOR FIZZ"], False, "an eccentric professor in a white coat holding a glass jar with a tiny lightning bolt inside"),
    ("sp_inn_k", "Nurse Ampere", ["NURSE AMPERE"], False, "a peppy nurse with a lightning-bolt hair clip and a stethoscope"),
    ("sp_shop_k", "Clerk Nils", ["CLERK NILS"], False, "a calm shop clerk wearing a volt-proof rubber cap and a blue apron"),
    ("sp_thrust, sl_max", "Max Thrust", ["MAX THRUST", "TEST PILOT MAX THRUST"], True, "a cocky test pilot in a red flight suit and silver helmet, a glowing repulsor glove on one hand"),
    ("sl_igor", "Lab Assistant Igor", ["LAB ASSISTANT IGOR-NOT-THAT-IGOR"], True, "a tall polite lab assistant in a crisp white coat (no hunch at all), neat hair, a tray of test tubes"),
    ("sl_priya", "Intern Priya", ["INTERN PRIYA"], True, "a bright-eyed intern in an oversized lab coat with rolled sleeves and a lanyard, notebook in hand"),
    ("hb_lou", "Big Lou", ["BIG LOU"], False, "a huge crane operator in an orange hi-vis vest and hard hat, a lunchbox in one hand"),
    ("hb_benny", "Dock Worker Benny", ["DOCK WORKER BENNY"], False, "a stocky dockworker in a knit cap and suspenders, packing peanuts stuck to his sweater"),
    ("hb_sal", "Old Salt Sal", ["OLD SALT SAL"], False, "a weathered old fisherman in a yellow sou'wester and a white beard, a bent fishing rod"),
    ("hb_ruth", "Captain Ruth", ["CAPTAIN RUTH"], False, "a no-nonsense ferry captain in a navy coat and white captain's hat, a ticket punch on a cord"),
    ("hb_milo", "Milo", ["MILO"], False, "a kid in rolled-up jeans proudly holding a grumpy shiny rock creature"),
    ("hb_greta", "Sailor Greta", ["SAILOR GRETA"], True, "a burly sailor woman in a striped shirt and navy cap, an anchor tattoo, a coil of rope"),
    ("hb_hank", "Scientist Hank", ["SCIENTIST HANK"], True, "a cheerful scientist in a lab coat over a Hawaiian shirt, holding a beaker"),
    ("hb_inn_k", "Nurse Marina", ["NURSE MARINA"], False, "a seaside nurse with a sailor collar and a towel over one arm"),
    ("hb_ines", "Harbor Master Ines", ["HARBOR MASTER INES"], False, "a sharp harbor master with binoculars, a navy jacket and a clipboard of shipping lists"),
    ("mi_whisper", "Madame Whisper", ["MADAME WHISPER"], False, "a dramatic gossip in a feathered hat and long gloves, hand cupped to whisper"),
    ("mi_lulu", "Academy Student Lulu", ["ACADEMY STUDENT LULU"], False, "a mischievous student in a purple academy blazer, hiding a whoopee cushion behind her back"),
    ("mi_vex", "Academy Student Vex", ["ACADEMY STUDENT VEX"], False, "a former villain teen in a purple academy blazer holding a bunch of purple flowers"),
    ("mi_pemberton", "Pemberton", ["PEMBERTON"], False, "a nervous, skinny student in a purple academy blazer with ink-stained fingers and a sketchbook"),
    ("mi_brick, mi_brick2", "Academy Student Brick", ["ACADEMY STUDENT BRICK", "ACADEMY STUDENT"], True, "a very big, gentle student in a stretched purple academy blazer, practicing a polite bow"),
    ("mi_clarice", "Academy Student Clarice", ["ACADEMY STUDENT CLARICE"], True, "a theatrical student in a purple academy blazer and a little cape, one finger raised mid-speech"),
    ("mm_jax", "Reformed Jester Jax", ["REFORMED JESTER JAX"], True, "a lanky ex-villain jester in a red and purple motley suit and bell hat, juggling, an academy badge pinned on"),
    ("mm_lola", "Reformed Safecracker Lola", ["REFORMED SAFECRACKER LOLA"], True, "a cool ex-safecracker in a black turtleneck and purple academy blazer, a stethoscope around her neck, a stack of books"),
    ("mm_gemma", "Head Prefect Gemma", ["HEAD PREFECT GEMMA"], True, "a strict head prefect with a gold badge, purple academy blazer and cap, a hall-pass clipboard"),
    ("mi_inn_k", "Nurse Villainelle", ["NURSE VILLAINELLE"], False, "a reformed-villain nurse in a purple uniform with a pointy collar and a kind smile"),
    ("mi_shop_k", "Snidely Jr.", ["SNIDELY JR."], False, "a thin shopkeeper with a curly mustache he's trying to make look friendly, a purple waistcoat"),
    ("sn_mop", "Mr. Mopsworth", ["MR. MOPSWORTH"], False, "a space custodian in a silver jumpsuit with a mop and a bucket that floats slightly"),
]
CAP_MOMENTS = [
    ("SP-CAP-01", "A new hero arrives", "CAP-M01 (arrival)", "night over a comic-book city of tall art-deco towers and glowing billboards: a parking-garage rooftop with a giant searchlight whose red shield symbol is flickering to blank white, a yellow caption box hanging in the sky (blank), the young hero seen from behind"),
    ("SP-CAP-02", "The cape comes back", "CAP-C1 (Captain Valor)", "a broad grey-haired hero in a red suit holding up a white cape that floods back into bright red from the hem up, a kid with a glittery card cheering, Ben-Day dots and action lines"),
    ("SP-CAP-03", "The Valor Seal", "after beating Captain Valor", "close-up of a big gloved hand presenting a round bronze seal medallion with a shield emblem, a dome of spotlights and confetti behind"),
    ("SP-CAP-04", "The capes go blank", "CAP-M02 (start)", "a sunny city plaza where every hero statue's cape is blank white paper, citizens pointing and whispering, a kid reporter with a too-big camera running toward the viewer"),
    ("SP-CAP-05", "The Nightpip in the pipe", "CAP-M02 (the rescue)", "a rainy neon alley at night: a tiny bat Echo peeking out of a gutter pipe with half its little cape erased white, a kid reporter gasping, puddles reflecting comic panels"),
    ("SP-CAP-06", "A wild rival appears", "CAP-M07 (Sage on the bridge)", "a bridge made of floating white speech balloons over a river, a grinning kid rival leaping into a fighting pose with a comic 'WHAM' burst behind them (no letters, just the burst shape)"),
    ("SP-CAP-07", "A figure on the gargoyle", "CAP-M08 (Lexa)", "midnight rain on a city rooftop: a tall woman in a long dark coat stands on a stone gargoyle with her back to us, coat whipping in the wind, lightning splitting the sky"),
    ("SP-CAP-08", "Pip the babysitter", "the Nightjar's quest", "deep in dark storm drains: a grumpy old bat Echo sitting on a pipe with its wings wrapped around three tiny shivering bat babies, a flashlight beam finding them"),
    ("SP-CAP-09", "The Roost Seal", "after beating the Nightjar", "close-up of a gloved hand in a dark cowl's shadow presenting a round bronze seal medallion with a bat-wing emblem, clock gears turning behind, rain on the glass"),
    ("SP-CAP-10", "Lights out in Sparkton", "CAP-M03", "a science district at night as every streetlight goes dark, sparks fly from a lab with a glass dome and a Tesla coil, grunts in grey hoodies carrying off a giant glowing coil"),
    ("SP-CAP-11", "The Spark Seal", "after beating Dr. Volta", "a frizzy-haired inventor in a lab coat and rocket skates holding out a round bronze seal medallion with a lightning-bolt emblem, crackling electricity everywhere"),
    ("SP-CAP-12", "The Hero Day Parade", "CAP-M04", "a huge parade in a city plaza: balloons, a marching band with tubas, a float shaped like a giant sandwich, and every giant screen showing a man's monocle"),
    ("SP-CAP-13", "Tea with the Queen", "CAP-C4 (Mayhem Manor)", "a purple gothic parlour: a tall woman in a crown and black-and-red diamond gown pouring tea with a sly smile, a forged playing card with a grinning crown on the table"),
    ("SP-CAP-14", "The Mayhem Seal", "after beating Queen Mayhem", "a gloved hand with long nails presenting a round bronze seal medallion with a three-toothed grin emblem, purple curtains and playing cards fluttering"),
    ("SP-CAP-15", "11:59 at the harbor", "CAP-M05 (start)", "midnight docks with cargo cranes, an abandoned printing plant oozing black ink from under its door, a queen in a crown and a kid rival dropping from a crane"),
    ("SP-CAP-16", "The newspaper throne", "CAP-M05 (Admin Null)", "a dim office with a throne made of stacked newspapers; a thin man in a grey suit with a monocle and cape slowly turns his swivel chair toward the viewer"),
    ("SP-CAP-17", "The Sentinel", "CAP-M06 (arrival)", "a silver orbiting watchtower high above a comic-book planet, stars all around, a small figure appearing in a beam of teleporter light"),
    ("SP-CAP-18", "The stone guardians", "CAP-M06 (Sovereigns' Hall)", "a hall among the stars: two giant cracked white statues, a golden lion-knight with a cape of light and an iron-masked overlord in a hooded cloak, flanking an empty pedestal"),
    ("SP-CAP-19", "The Blackout Beam", "CAP-M06 (the deck)", "a huge cannon on an observation deck aimed down at a city on a planet, a red crystal glowing inside it, dawn breaking over the planet's edge, a monocled villain with his arms raised"),
    ("SP-CAP-20", "Capeworth breathes again", "CAP-M06 (the shard returns)", "the red Taleshard glowing on its pedestal as a golden lion-knight and an iron-masked overlord step out of cracked statues, whole and shining; far below, a city's searchlight blazes red"),
    ("SP-CAP-21", "The Falling City", "CAP-T1 (Aegisor's Trial)", "a golden winged lion-knight with a cape of light rising over a model city whose towers are falling like debris, a shield emblem blazing on its chest"),
    ("SP-CAP-22", "The Offer", "CAP-T2 (Malefax's Trial)", "an iron-masked overlord in a green hooded cloak holding out a gauntlet full of crackling green power toward the viewer, as if offering a gift"),
]

# ---------------------------------------------------------------------------
# Capeworth (built 2026-11-30): buildings from BLD-CAP-60 so Section 5's own Capeworth list keeps most of its numbers,
# new people from NPC-CAP-100 (Section 3 stops at NPC-CAP-085)
# ---------------------------------------------------------------------------
BUILDINGS += [(f"BLD-CAP-{60 + i}", mp, label, w, h, w // 2 + 1, look, roof, wall) for i, (mp, label, w, h, look, roof, wall) in enumerate(CAP_BUILDINGS)]
NEW_NPCS += [(ids, f"NPC-CAP-{100 + i}", name, battles, look) for i, (ids, name, _sp, battles, look) in enumerate(CAP_NEW)]
MOMENTS += CAP_MOMENTS
EXISTING_NPCS += [(ids, _EXIST[k], who[0].title()) for ids, k, who in CAP_EXISTING]


# ---------------------------------------------------------------------------
# Toonvale (built 2026-11-30): kits, buildings from BLD-TOO-60, new people from NPC-TOO-100 (Section 3 stops at NPC-TOO-061)
# ---------------------------------------------------------------------------
KITS += [
    ("TILE-TOO-01", "Toonvale outdoor tile kit (cartoon world, every animation era)", "TOO", "a bouncy cartoon dirt road", [
        "a patch of bright cartoon grass with a thick ink outline", "the same grass with a little smiling daisy", "pale sand with a few tiny shells (beaches, the seafloor, the canyon)",
        "tall cartoon grass where wild Echoes hide, tufts with rubber-hose wiggles", "the same tall grass leaning right (2nd animation frame)", "a bouncy cartoon dirt road with ink-line edges",
        "the same road with a pothole shaped like a cartoon splat", "cartoon water with a white wavy highlight", "the same water, highlight shifted (2nd animation frame)",
        "a round cartoon tree with a face-like knot and springy trunk (blocks the way)", "a solid block of painted wooden fence or wall (blocks the way)", "a curly cartoon street lamp",
        "a small signpost with a blank board", "a round town fountain with a spouting fish statue", "a woven welcome mat or shrine floor tile",
        "blank white paper with faint pencil guide lines: the unfinished edge of the world"],
     [".", ".2", ",", '"', '"2', "=", "=2", "~", "~2", "#", "|", "L", "n", "q", "m", "x"]),
    ("TILE-TOO-INT-01", "Toonvale interior tile kit (shops, the factory, the Manor, the studios)", "TOO", "springy cartoon floorboards", [
        "springy cartoon floorboards with thick ink outlines", "the same floor with a banana peel on it", "a cartoon wall seen from the front, with wobbly wainscoting",
        "plain wall top (the thick top edge of a wall seen from above)", "a red carpet runner (tiles into a long runner)", "a shop counter or desk, top seen from above",
        "a tall bookshelf or prop shelf stuffed with film cans and gag props", "a cosy single bed with a polka-dot blanket", "a round woven rug",
        "a cartoon fireplace with a smiling fire", "a film projector on a stand", "a potted cactus with a cartoon face",
        "a big round wall clock with bendy hands", "a window with checked curtains", "a three-legged stool", "a little side table with a gramophone"],
     ["F", "F2", "W", "|", "c", "T", "K", "B", "m", "O", "proj", "pot", "clock", "win", "stool", "side"]),
]
TOO_BUILDINGS = [
    ("too_giggles", "Healing Inn", 5, 4, "a rubber-hose cartoon clinic drawn in black-and-white greys, a big round door, bouncy windows and a blank sign", "charcoal grey", "white"),
    ("too_giggles", "Ink Shop", 5, 4, "a little 1930s corner shop in greys, a giant ink bottle on the roof and a striped awning", "dark grey", "light grey"),
    ("too_giggles", "Gag Shop", 4, 4, "a tiny joke shop in greys with a whoopee cushion on the roof, a rubber chicken in the window and a boxing-glove-on-a-spring door knocker", "dark grey", "pale grey"),
    ("too_giggles", "Town Hall", 7, 7, "a grand black-and-white rubber-hose town hall with a clock tower whose clock has a face, columns that bend a little, and a giant gramophone horn on the roof", "charcoal", "light grey stone"),
    ("too_giggles", "The Bandstand", 6, 6, "a round black-and-white bandstand with a striped canopy, music notes painted on its rails and big brass horns poking out", "light grey stripes", "mid grey"),
    ("too_giggles", "Nana Nib's", 5, 4, "a crooked little cottage in greys made of sketch lines, a pencil-shaped chimney and an old animation desk on the porch", "grey", "off-white"),
    ("too_giggles", "Milk Depot", 5, 4, "a black-and-white dairy with a giant milk bottle on the roof and a cow-spotted door", "white", "light grey"),
    ("too_giggles", "Newsreel", 4, 3, "a narrow black-and-white newspaper office with a film camera on the roof and stacks of papers by the door", "near black", "pale grey"),
    ("too_giggles", "Crank's Porch", 5, 4, "a grumpy old black-and-white house with a big rocking chair on the porch and a hand-cranked gramophone", "dark grey", "grey-beige"),
    ("too_giggles", "Firehouse", 7, 5, "a black-and-white cartoon firehouse with a tall bell tower, a big arched garage door and a coiled hose", "dark grey", "pale grey"),
    ("too_tech", "Healing Inn", 5, 4, "a candy-colored 1940s clinic with a pink scalloped awning and round porthole windows", "bubblegum pink", "white"),
    ("too_tech", "Ink Shop", 5, 4, "a bright 1940s corner shop with a giant blue ink-drop sign (blank) and paint-splash windows", "bright blue", "pale blue"),
    ("too_tech", "The Bijou", 8, 6, "a cozy old movie palace with a marquee of round bulbs (blank), red velvet ropes, gold trim and a ticket booth", "red", "golden yellow"),
    ("too_tech", "Foley Shed", 5, 4, "a sound-effects workshop shed with a megaphone on the roof, coconut halves, slide whistles and a thunder sheet hanging outside", "purple", "lavender white"),
    ("too_tech", "Pigment & Paint", 5, 4, "a paint shop with giant paint cans stacked on the roof, rainbow drips running down the walls", "green", "mint white"),
    ("too_tech", "Crossing Flats", 6, 4, "a cheerful two-storey 1940s apartment block with window boxes and laundry lines", "orange", "cream"),
    ("too_gulch", "Healing Inn", 5, 4, "a desert frontier clinic with a pink roof, a hitching post and a cactus in a pot", "pink", "sandy white"),
    ("too_gulch", "Ink Shop", 5, 4, "a frontier general store with a blue roof, barrels on the porch and a blank hanging sign", "blue", "pale sand"),
    ("too_gulch", "Post Office", 6, 4, "a desert post office with a mail-sorting tower, a mailbag chute and a weather vane shaped like an envelope", "blue", "pale blue"),
    ("too_gulch", "Gale's House", 5, 4, "a tiny house tied down with ropes against the wind, a windsock on top and shutters flapping", "sky blue", "white"),
    ("too_gulch", "One-Nail House", 4, 3, "a shack held together by one single giant nail, leaning dangerously", "brown", "tan planks"),
    ("too_gulch", "WACKO Factory", 11, 7, "a huge cartoon gadget factory with smokestacks puffing shaped smoke, giant gears, springs, a rocket strapped to the side and a blank logo sign", "red", "steel grey"),
    ("too_gulch", "Testing Range", 5, 5, "a sandbagged test bunker with scorch marks, a red warning light and a target board", "yellow", "sandbag tan"),
    ("too_bubble", "Healing Inn", 5, 4, "an undersea clinic made of a pink coral shell with bubble windows", "coral pink", "pearl white"),
    ("too_bubble", "Ink Shop", 5, 4, "an undersea shop made from a giant blue clam, a squid-ink bottle sign (blank)", "blue", "pale blue"),
    ("too_bubble", "Bubble Bar", 5, 4, "an undersea juice bar shaped like a soap bubble with straws poking out of the roof", "pink", "aqua white"),
    ("too_bubble", "Bubbleton Bank", 6, 5, "a tiny undersea bank with gold columns, a vault door and coins stacked like towers", "gold", "sandstone"),
    ("too_bubble", "Conch House", 5, 4, "a cottage built inside a big spiral conch shell with a round door", "pale pink", "cream"),
    ("too_bubble", "Old Shipwreck Arena", 10, 6, "a sunken pirate ship turned into a battle arena, mast snapped, portholes glowing with lantern-fish, barnacles everywhere", "dark wood brown", "weathered planks"),
    ("too_mistwood", "Snack Club", 6, 4, "a clubhouse shaped like a groovy painted van with flowers, a snack box on the roof and a magnifying-glass sign (blank)", "green", "sky blue"),
    ("too_village", "Healing Inn", 5, 4, "a spooky-cute clinic with a purple roof, candle windows and a friendly jack-o'-lantern by the door", "purple", "lavender white"),
    ("too_village", "Moss's Shop", 5, 4, "a mossy little shop with ghost-repellent spray cans in the window", "moss green", "pale green"),
    ("too_village", "Gift Shop", 5, 3, "a spooky souvenir shop with ghost-shaped mugs in the window and a bat-shaped sign (blank)", "violet", "pink-white"),
    ("too_village", "FOR SALE", 5, 4, "an empty little house with a big FOR SALE board out front (blank board) and dusty windows", "slate grey", "lilac grey"),
    ("too_village", "Spookington Manor", 12, 8, "a huge crooked haunted mansion with towers, a widow's walk, a creaky front door, glowing round windows and bats circling one turret", "dark purple", "dusty mauve"),
    ("too_studios", "Healing Inn", 5, 4, "a shiny modern 3D-cartoon clinic with soft rounded edges and a glowing sign (blank)", "hot pink", "white"),
    ("too_studios", "Gift Shop", 5, 4, "a studio souvenir shop with giant plush toys in the window and a star-shaped sign (blank)", "sunny yellow", "cream"),
    ("too_studios", "Sound Stage One", 8, 6, "a big modern sound stage with a huge sliding door, a red 'recording' light and the number 1 painted in a circle", "bright blue", "pale blue"),
    ("too_studios", "Cutting Room", 6, 4, "a little editing building with film strips hanging from the eaves and a giant pair of scissors on the roof", "violet", "lavender white"),
    ("too_studios", "Sound Stage Zero", 10, 6, "a grey locked-up sound stage with chains on the big door, a dark 'recording' light and a 0 painted in a circle", "grey", "pale grey"),
]
_TEX = {"smudge": "NPC-TOO-001", "wackoff": "NPC-TOO-002", "mayor": "NPC-TOO-003", "mystery": "NPC-TOO-004", "barnacle": "NPC-TOO-005", "reel": "NPC-TOO-006",
        "gertie": "NPC-TOO-007", "nana": "NPC-TOO-009", "pip": "NPC-TOO-010", "shelby": "NPC-TOO-016", "flicker": "NPC-TOO-017", "parcel": "NPC-TOO-028",
        "marla": "NPC-TOO-034", "sheets": "NPC-TOO-035", "coins": "NPC-TOO-040"}
TOO_EXISTING = [
    ("sp_smudge, ls_smudge, gr_smudge, gr_smudge2", "smudge", ["ADMIN SMUDGE", "SMUDGE"]), ("wackoff, wf_wackoff_tied", "wackoff", ["PROFESSOR WACKOFF"]),
    ("tg_mayor_out, mayor", "mayor", ["MAYOR GIGGLESWORTH"]), ("sm_mystery, mystery", "mystery", ["MADAME MYSTERY"]), ("bb_barnacle, barnacle", "barnacle", ["CAPTAIN BARNACLE"]),
    ("reel", "reel", ["DIRECTOR REEL"]), ("gertie", "gertie", ["GAGSMITH GERTIE"]), ("nana", "nana", ["NANA NIB"]), ("tg_pip, bb_pip", "pip", ["PIP NEWSREEL", "PIP NEWSREEL (in a tiny submarine)"]),
    ("shelby", "shelby", ["SHELBY CLUE"]), ("flicker", "flicker", ["FLICKER"]), ("parcelpete, cg_pete_out", "parcel", ["POSTMASTER PARCEL PETE"]), ("marla", "marla", ["MERCH MARLA"]),
    ("sheetsworth (drawn ghost)", "sheets", ["SHEETSWORTH"]), ("coinsworth", "coins", ["CORNELIUS COINSWORTH"]),
]
BW = "drawn in black-and-white greys like a 1930s cartoon"
TOO_NEW = [
    ("too_pete", "Projectionist Pete", ["PROJECTIONIST PETE"], False, f"a little old projectionist in a cardigan and flat cap with a film reel under one arm, {BW}"),
    ("id_vera", "Vaudeville Kid Vera", ["VAUDEVILLE KID VERA"], True, f"a peppy kid in a straw boater hat and striped vest mid soft-shoe dance, {BW}"),
    ("id_hops", "Hobo Hops", ["HOBO HOPS"], True, f"a cheerful rubber-hose tramp in a patched coat with a bindle on a stick and a squashed hat, {BW}"),
    ("id_percy", "Pie-Thrower Percy", ["PIE-THROWER PERCY"], True, f"a grinning prankster in a baker's cap holding a cream pie ready to throw, {BW}"),
    ("id_sam", "Silent Sam", ["SILENT SAM"], True, f"a silent-film mime in a striped shirt and white gloves with a painted face, {BW}"),
    ("tg_timmy", "Tiny Timmy Toot", ["TINY TIMMY TOOT"], True, f"a small boy in a sailor cap tooting a toy trumpet, {BW}"),
    ("tg_greta", "Gossip Greta", ["GOSSIP GRETA"], True, f"a nosy lady in a feathered hat holding an old candlestick telephone, {BW}"),
    ("tg_tess", "Tip-Giver Tess", ["TIP-GIVER TESS"], True, f"a smart girl in a newsboy cap with a notepad and a pencil behind her ear, {BW}"),
    ("tg_folk1, tg_folk2", "Gigglesburg Townsfolk", ["TOWNSFOLK"], False, f"a rubber-hose townsperson with pie-cut eyes, a bowler hat and white gloves, {BW}"),
    ("tg_inn_k", "Nurse Belle", ["NURSE BELLE"], False, f"a cheerful cartoon nurse with a big bow in her hair and a heart-shaped hat, {BW}"),
    ("tg_shop_k", "Hank the Shopkeeper", ["HANK"], False, f"a round shopkeeper in an apron and sleeve garters with a handlebar moustache, {BW}"),
    ("tg_spindle", "Clerk Spindle", ["CLERK SPINDLE"], False, f"a tall thin town clerk in a visor and waistcoat holding a giant ledger, {BW}"),
    ("milkman", "The Whistling Milkman", ["THE WHISTLING MILKMAN"], False, f"a milkman in a white uniform and cap carrying a crate of bottles, always whistling, {BW}"),
    ("tg_editor", "Editor Flicker", ["EDITOR FLICKER"], False, f"a newspaper editor with a green visor, rolled-up sleeves and a cigar-shaped pencil, {BW}"),
    ("tg_crank", "Old Man Crank", ["OLD MAN CRANK"], True, f"a grumpy old man with bushy eyebrows, a cane and a hand-cranked gramophone, {BW}"),
    ("tg_smokey", "Firefighter Smokey", ["FIREFIGHTER SMOKEY"], False, f"a soot-faced cartoon firefighter in a helmet and long coat holding a dripping hose, {BW}"),
    ("bs_usher", "Band Usher", ["BAND USHER"], False, f"a stiff band usher in a marching-band jacket and plumed shako hat, {BW}"),
    ("bs_toots", "Tuba Player Toots", ["TUBA PLAYER TOOTS"], True, f"a puffy-cheeked bandsman nearly swallowed by a giant tuba, {BW}"),
    ("bs_bellows", "Fire Chief Bellows", ["FIRE CHIEF BELLOWS"], True, f"a big-bellied fire chief with a walrus moustache and a brass horn, {BW}"),
    ("bs_bob", "Bandleader Bob", ["BANDLEADER BOB"], True, f"a strutting bandleader with a baton, a tall plumed hat and gold braid, {BW}"),
    ("wl_trudy", "Tree Hugger Trudy", ["TREE HUGGER TRUDY"], True, f"a kind girl in a flowery dress hugging a smiling cartoon tree trunk, {BW}"),
    ("wl_benny", "Bugle Boy Benny", ["BUGLE BOY BENNY"], True, f"a boy scout in shorts and a campaign hat blowing a bugle, {BW}"),
    ("wl_uma", "Unicyclist Uma", ["UNICYCLIST UMA"], True, f"a circus girl balancing on a unicycle while juggling, {BW}"),
    ("wl_lefty", "Lumberjack Lefty", ["LUMBERJACK LEFTY"], True, f"a burly lumberjack in a checked shirt with a big bushy beard and a toy axe, {BW}"),
    ("tc_felix", "Film Buff Felix", ["FILM BUFF FELIX"], True, "a skinny teen movie fan in a purple sweater with 3D glasses and a bucket of popcorn, bright 1940s cartoon colors"),
    ("tc_pia", "Painter's Apprentice Pia", ["PAINTER'S APPRENTICE PIA"], True, "a girl in paint-splattered overalls and a red beret holding a dripping brush, bright 1940s cartoon colors"),
    ("tc_kid", "Technicolor Kid", ["KID"], False, "a small kid in a pink shirt and propeller beanie, bright 1940s cartoon colors"),
    ("tc_inn_k", "Nurse Prism", ["NURSE PRISM"], False, "a cheerful nurse whose uniform shimmers in rainbow stripes, 1940s cartoon colors"),
    ("tc_shop_k", "Kelly the Shopkeeper", ["KELLY"], False, "a perky shopkeeper in a candy-striped apron and paper hat, 1940s cartoon colors"),
    ("tc_moviegoer", "Moviegoer", ["MOVIEGOER"], False, "a lady in a purple hat and coat clutching a ticket stub, 1940s cartoon colors"),
    ("fran", "Foley Fran", ["FOLEY FRAN"], False, "a sound-effects artist in big headphones, coconut halves in one hand and a slide whistle in the other, 1940s cartoon colors"),
    ("tc_hue", "Mr. Hue", ["MR. HUE"], False, "a dapper paint seller with a rainbow-striped bow tie and paint-swatch fan, 1940s cartoon colors"),
    ("tc_tenant", "Granny Tint", ["GRANNY TINT"], False, "a sweet granny in a straw hat and green cardigan knitting a rainbow scarf, 1940s cartoon colors"),
    ("grit", "Grit McGuffin", ["GRIT McGUFFIN"], False, "a dusty old desert prospector with a scraggly beard, a battered hat and a pickaxe, 1950s cartoon western colors"),
    ("dc_cody", "Cowpoke Cody", ["COWPOKE CODY"], True, "a young cowboy in a too-big hat and chaps riding a toy hobby horse, 1950s cartoon western colors"),
    ("dc_rosa", "Stunt Rider Rosa", ["STUNT RIDER ROSA"], True, "a daring stunt rider in a fringed jacket and goggles, 1950s cartoon western colors"),
    ("dc_hattie", "Prospector Hattie", ["PROSPECTOR HATTIE"], True, "an old lady prospector with a gold pan and a mule-ear hat, 1950s cartoon western colors"),
    ("dc_pam", "Painter Pam", ["PAINTER PAM"], True, "a sly road painter in overalls with a roller painting a fake road onto a cliff, 1950s cartoon western colors"),
    ("cg_miner", "Gulch Miner", ["MINER"], False, "a miner with a lamp helmet and a coal-dusted face, 1950s cartoon western colors"),
    ("cg_dot", "WACKO Intern Dot", ["WACKO INTERN DOT"], False, "a nervous intern in a lab coat three sizes too big with safety goggles, 1950s cartoon colors"),
    ("cg_inn_k", "Nurse Clifford", ["NURSE CLIFFORD"], False, "a calm male nurse in a cowboy-style nurse hat, 1950s cartoon western colors"),
    ("cg_shop_k", "Slim the Shopkeeper", ["SLIM"], False, "a lanky general-store keeper chewing a piece of straw, 1950s cartoon western colors"),
    ("gale", "Old Lady Gale", ["OLD LADY GALE"], False, "a tiny old lady with her hair and shawl blown sideways by a permanent wind, 1950s cartoon colors"),
    ("cg_nailman", "Hank Hangwell", ["HANK HANGWELL"], False, "a carpenter with one huge hammer and one single giant nail, 1950s cartoon colors"),
    ("wf_springman, wf_tester2, wf_tester3, tr_usher", "WACKO Tester", ["WACKO TESTER"], False, "a factory tester in a scorched lab coat, crash helmet and singed eyebrows, 1950s cartoon colors"),
    ("tr_springs", "Safety Inspector Springs", ["SAFETY INSPECTOR SPRINGS"], True, "a fussy safety inspector in a hard hat with a clipboard, standing on springs, 1950s cartoon colors"),
    ("tr_rita", "Rocket Rider Rita", ["ROCKET RIDER RITA"], True, "a daredevil girl in a leather flying cap riding a strapped-on rocket, 1950s cartoon colors"),
    ("tr_dud", "Head Tester Dud", ["HEAD TESTER DUD"], True, "a soot-covered head tester with frazzled hair and a fizzling bomb, 1950s cartoon colors"),
    ("wf_brenda, gr_brenda", "Redactor Grunt Brenda", ["REDACTOR GRUNT BRENDA"], True, "a Redactor grunt in the grey hooded uniform with a ponytail, secretly holding a tiny coiled spring"),
    ("wf_chuck", "Redactor Grunt Chuck", ["REDACTOR GRUNT CHUCK"], True, "a big Redactor grunt in the grey hooded uniform, chewing gum, arms folded"),
    ("kh_sid", "Snorkeler Sid", ["SNORKELER SID"], True, "a kid in a snorkel, mask and flippers, 1990s cartoon seafloor colors"),
    ("kh_pearl", "Pearl Diver Pearl", ["PEARL DIVER PEARL"], True, "a diver girl with a pearl necklace and a shell bag, 1990s cartoon seafloor colors"),
    ("kh_jo", "Jellyfish Jockey Jo", ["JELLYFISH JOCKEY JO"], True, "a rider in a sailor outfit perched on a saddle made for jellyfish, 1990s cartoon seafloor colors"),
    ("kh_kip", "Kelp Farmer Kip", ["KELP FARMER KIP"], True, "a seafloor farmer in a yellow slicker and straw hat holding a bundle of kelp, 1990s cartoon colors"),
    ("bb_coralkid", "Coral Kid", ["CORAL KID"], False, "a little kid with coral-pink shirt and a fish-bowl helmet, 1990s cartoon seafloor colors"),
    ("bb_mabel", "Sailor Mabel", ["SAILOR MABEL"], True, "a sailor in a white cap and navy bell-bottoms, 1990s cartoon seafloor colors"),
    ("bb_inn_k", "Nurse Coraline", ["NURSE CORALINE"], False, "an undersea nurse with a coral hairband and a bubble stethoscope, 1990s cartoon colors"),
    ("bb_shop_k", "Mr. Krill", ["MR. KRILL"], False, "a twitchy little shopkeeper in a red apron with antenna-like eyebrows, 1990s cartoon colors"),
    ("suds", "Coach Suds", ["COACH SUDS"], False, "a bouncy coach made of pink soap bubbles with a whistle and a headband, 1990s cartoon colors"),
    ("conch", "Mrs. Conch", ["MRS. CONCH"], False, "a sweet old lady in a shell-print dress and a sun hat, 1990s cartoon colors"),
    ("sa_usher", "Deckhand", ["DECKHAND"], False, "a scruffy deckhand in a striped shirt with a mop, 1990s cartoon colors"),
    ("sa_dory", "Deckhand Dory-Not-That-One", ["DECKHAND DORY-NOT-THAT-ONE"], True, "a forgetful-looking deckhand in a sailor cap with a notepad of reminders, 1990s cartoon colors"),
    ("sa_lulu", "Lifeguard Lulu", ["LIFEGUARD LULU"], True, "a lifeguard in a red swimsuit with a whistle and a flotation ring, 1990s cartoon colors"),
    ("sa_finn", "First Mate Finnegan", ["FIRST MATE FINNEGAN"], True, "a salty first mate with a peg leg made of driftwood and a captain's spyglass, 1990s cartoon colors"),
    ("pr_percy", "Pineapple Percy", ["PINEAPPLE PERCY"], False, "an excitable reef kid in karate headgear and a pineapple-print shirt, 1990s cartoon colors"),
    ("mw_olive", "Owl Watcher Olive", ["OWL WATCHER OLIVE"], True, "a quiet girl in a green coat with binoculars and an owl feather in her hat, spooky cartoon colors"),
    ("mw_gwen", "Ghost Tour Guide Gwen", ["GHOST TOUR GUIDE GWEN"], True, "a tour guide in a purple cape holding a lantern and a little flag, spooky cartoon colors"),
    ("mw_fred", "Foggy Fred", ["FOGGY FRED"], True, "a sleepy man in a trench coat with fog curling off his hat, spooky cartoon colors"),
    ("mw_lanky", "Lanky", ["LANKY"], False, "a tall lanky teen in a green shirt with a scruffy goatee, a sandwich in each hand, spooky cartoon colors"),
    ("mv_kid", "Jumpy Kid", ["JUMPY KID"], False, "a nervous kid mid-jump with hair standing on end, spooky cartoon colors"),
    ("mv_inn_k", "Nurse Holloway", ["NURSE HOLLOWAY"], False, "a pale calm nurse in a lavender uniform with a candle-shaped badge, spooky cartoon colors"),
    ("moss", "Shopkeeper Moss", ["SHOPKEEPER MOSS"], False, "an elderly shopkeeper with a mossy green cardigan and a can of ghost repellent, spooky cartoon colors"),
    ("mv_giftk", "Gift Shop Lady", ["GIFT SHOP LADY"], False, "a chatty shop lady in a ghost-print sweater holding a ghost-shaped mug, spooky cartoon colors"),
    ("mv_agent", "Real Estate Agent", ["REAL ESTATE AGENT"], False, "a slick real estate agent in a green blazer with a FOR SALE sign under one arm, spooky cartoon colors"),
    ("sm_cook, sp_butler, sp_usher", "The Butler", ["THE BUTLER"], True, "a tall gloomy butler in a black tailcoat with grey hair and a silver tray, spooky cartoon colors"),
    ("sp_grumble", "Groundskeeper Grumble", ["GROUNDSKEEPER GRUMBLE"], True, "a hunched groundskeeper with a rake and a lantern, muttering, spooky cartoon colors"),
    ("sp_gigi", "Ghost-Hunter Gigi", ["GHOST-HUNTER GIGI"], True, "a ghost hunter in a green jumpsuit with a beeping ghost meter and a vacuum backpack, spooky cartoon colors"),
    ("ls_pencil", "Pencil in a Golf Cart", ["PENCIL IN A GOLF CART"], False, "a living yellow pencil with a face, little arms and an eraser hat, sitting in a tiny golf cart, shiny modern 3D-cartoon look"),
    ("ls_stunt", "Stunt Double Dex", ["STUNT DOUBLE DEX"], True, "a stunt double in a red jumpsuit and white crash helmet covered in bandages, shiny modern 3D-cartoon look"),
    ("ls_voice", "Voice Actor Viv", ["VOICE ACTOR VIV"], True, "a voice actor with big headphones around her neck and a microphone, teal top, shiny modern 3D-cartoon look"),
    ("ls_paulie", "Prop Master Paulie", ["PROP MASTER PAULIE"], True, "a prop master in a tool vest stuffed with rubber chickens and fake anvils, shiny modern 3D-cartoon look"),
    ("ls_inn_k", "Nurse Storyboard", ["NURSE STORYBOARD"], False, "a nurse with a clipboard of storyboard sketches and a pencil behind her ear, shiny modern 3D-cartoon look"),
    ("ls_editor", "Film Editor", ["FILM EDITOR"], False, "a film editor with film strips draped over the shoulders and a pair of big scissors, shiny modern 3D-cartoon look"),
]
TOO_MOMENTS = [
    ("SP-TOO-01", "Welcome to Toonvale", "TOO-M01 (arrival)", "an old film countdown circle 3-2-1 fading into a black-and-white rubber-hose cartoon world: a giant tipped-over inkwell spilling a road of ink, bouncy trees swaying, the young hero seen from behind"),
    ("SP-TOO-02", "The Laugh Track heist", "TOO-M01 (the Town Hall roof)", "a black-and-white cartoon town square at noon, two grunts in grey hoodies on the Town Hall roof wrestling a big film reel while townsfolk point up"),
    ("SP-TOO-03", "Catch that laugh!", "TOO-M02 (the Chase)", "a black-and-white country lane with zoom lines: a scrawny coyote pup with a bandaged nose running flat out, a film reel tied to its back, dust cloud behind"),
    ("SP-TOO-04", "The town laughs again", "TOO-M02 (the Laugh Track returns)", "a black-and-white cartoon mayor in a top hat threading a reel into a giant gramophone, a huge wave of musical notes and laughter bursting from its horn over the whole town"),
    ("SP-TOO-05", "The Giggle Seal", "after beating Mayor Gigglesworth", "a white-gloved cartoon hand presenting a round bronze seal medallion with a grinning-mouth emblem, confetti and a brass band behind, all in black-and-white"),
    ("SP-TOO-06", "Color pours in", "Technicolor Crossing (first visit)", "a cartoon crossroads where the black-and-white world bursts into color like paint spilled from a bucket: red roofs, blue sky, yellow road, green grass"),
    ("SP-TOO-07", "Eureka-ka-BOOM!", "TOO-M03 (the factory saved)", "a wild-haired cartoon inventor with smoking goggles leaping for joy as a giant gadget machine fires off fireworks shaped like springs and stars"),
    ("SP-TOO-08", "The Backfire Seal", "after beating Professor Wackoff", "a scorched gloved hand presenting a round bronze seal medallion with an exploding-bolt emblem, smoke rings and springs flying"),
    ("SP-TOO-09", "The reef blooms", "TOO-M04 (Pineapple Reef saved)", "an underwater cartoon reef bursting from sketch-white back into vivid color around a giant pineapple house whose leaves wave, fish doing happy flips"),
    ("SP-TOO-10", "The Barnacle Seal", "after beating Captain Barnacle", "a weathered sea captain's hand presenting a round bronze seal medallion with a barnacle emblem, a sunken ship deck lit by lantern-fish"),
    ("SP-TOO-11", "The drop-off", "after the Barnacle Seal", "an old sea captain in a brass diving helmet and the young hero stepping off an undersea cliff into the deep, glowing jellyfish lighting the dark like a night sky"),
    ("SP-TOO-12", "Spookington Manor", "TOO-M05 (the front door)", "a crooked haunted mansion at night in purple fog, the front door creaking open by itself, a lady in a purple shawl with a crystal-ball necklace waiting in the doorway"),
    ("SP-TOO-13", "The Inkwell Spire", "TOO-M05 (the climb)", "a spiral stair of ink-drawn steps rising into clouds to a tower shaped like a fountain pen, a great pale inkwell serpent with a pen-nib head coiled around a nib-shaped shrine, a blank white circle crater beside the tower"),
    ("SP-TOO-14", "The Séance Seal", "after beating Madame Mystery", "a ringed hand presenting a round bronze seal medallion with a crystal-ball emblem, question-mark candles flickering, a tiny bedsheet ghost peeking from a curtain"),
    ("SP-TOO-15", "The projector flips on", "TOO-M06 (the Grey Room)", "a silent grey film vault: a projector flips on and floods a blank screen with light, frozen grey cartoon sketches on the shelves starting to wobble, a half-drawn rabbit's ears flying off"),
    ("SP-TOO-16", "Smudge laughs", "TOO-M06 (the laugh)", "a gloomy ink-smudged villain in a grey hood doubled over laughing, his flat mouth bent into a curve, a crystal shard bursting into full rainbow color, color spilling over the grey shelves"),
    ("SP-TOO-17", "The Pen rises", "TOO-M06 (the shard returns)", "atop a fountain-pen tower in the clouds, a great inkwell serpent with a pen-nib head rises bright and full of color, drawing a crooked smiling sun in the air"),
    ("SP-TOO-18", "The first title card", "TOO-T1 (the Nib Crest)", "a hand-drawn old cartoon title card with big curly blank lettering shapes, a silver pen nib floating where the dot of an 'i' would be, film crackle and a vignette"),
    ("SP-TOO-19", "Hold the Line", "TOO-T1 (Inkara's Trial)", "the inkwell serpent with a pen-nib head drawing a circle of rainbow light around the hero's team, their outlines glowing and flickering like sketches"),
    ("SP-TOO-20", "The Eraser comes home", "TOO-T2 (Erazor)", "a giant pink-and-grey rubber eraser beast curled in a blank white crater, crumbs drifting, the inkwell serpent swooping down to curl around it"),
]
BUILDINGS += [(f"BLD-TOO-{60 + i}", mp, label, w, h, w // 2 + 1, look, roof, wall) for i, (mp, label, w, h, look, roof, wall) in enumerate(TOO_BUILDINGS)]
NEW_NPCS += [(ids, f"NPC-TOO-{100 + i}", name, battles, look) for i, (ids, name, _sp, battles, look) in enumerate(TOO_NEW)]
MOMENTS += TOO_MOMENTS
EXISTING_NPCS += [(ids, _TEX[k], who[0].title()) for ids, k, who in TOO_EXISTING]


# ---------------------------------------------------------------------------
# Pantheos (built 2026-11-30): kits, buildings from BLD-PAN-60, new people from NPC-PAN-100 (Section 3 stops at NPC-PAN-073)
# ---------------------------------------------------------------------------
KITS += [
    ("TILE-PAN-01", "Pantheos outdoor tile kit (sky districts and the Sky Bridge)", "PAN", "warm white marble paving", [
        "short sunny grass with a few tiny white flowers", "the same grass with a small olive-leaf sprig", "tall golden grass where wild Echoes hide",
        "the same tall grass leaning right (2nd animation frame)", "warm white marble paving with thin gold seams", "the same paving with a faint carved meander border",
        "clear blue-green water with a gold glint", "the same water, glint shifted (2nd animation frame)", "a round cypress or olive tree (blocks the way)",
        "a low carved stone railing or wall with blank carved panels (blocks the way)", "a bronze brazier lamp on a short pillar", "a small signpost with a blank board",
        "a round marble fountain basin", "a woven reed mat (a shrine floor tile)", "a smooth river stone (blocks the way)",
        "soft white cloud tops seen from above: the open sky beyond the bridge railing"],
     [".", ".2", '"', '"2', "=", "=2", "~", "~2", "#", "|", "L", "n", "q", "m", "s", "x"]),
    ("TILE-PAN-INT-01", "Pantheos interior tile kit (halls, temples, inns, shops)", "PAN", "polished pale stone floor", [
        "polished pale stone floor in big square slabs", "the same floor with a small mosaic star", "a plastered wall seen from the front with a painted border band",
        "plain wall top (the thick top edge of a wall seen from above)", "a long woven runner rug in red and gold (tiles into a runner)", "a wooden counter or table, top seen from above",
        "a tall shelf of scrolls, tablets and clay jars", "a simple bed with a striped wool blanket", "a round woven mat",
        "a stone hearth or fire pit with a low fire", "clear spring water in a stone channel", "the same water, ripple shifted (2nd animation frame)",
        "a big painted clay amphora", "a tall window with a sky view", "a bronze hanging oil lamp", "a little side table with a bowl of fruit"],
     ["F", "F2", "W", "|", "c", "T", "K", "B", "m", "O", "~", "~2", "pot", "win", "lamp", "side"]),
]
PAN_BUILDINGS = [
    ("pan_concordia", "Shrine of First Offerings", 5, 4, "a small round marble shrine with slim columns, an offering table out front and garlands of olive and flowers", "gold", "warm white marble"),
    ("pan_concordia", "Ink Shop", 5, 4, "a tidy marble-and-plaster shop with a blue awning and ink pots on a shelf by the door", "blue", "pale lavender white"),
    ("pan_concordia", "Hall of Many Voices", 10, 6, "a grand round council hall with a shallow gold dome, a ring of columns and six different district banners hanging between them", "gold", "warm white marble"),
    ("pan_concordia", "Healing Inn", 5, 4, "a friendly marble healing inn with a red tiled roof and a laurel wreath over the door", "terracotta red", "warm white"),
    ("pan_concordia", "Pilgrims' Hostel", 5, 4, "a plain cosy stone hostel with walking staffs leaning by the door and travel bags on hooks", "brown wood", "sand-colored plaster"),
    ("pan_concordia", "Bakery of Many Breads", 5, 4, "a warm bakery with a bread oven chimney and baskets of six different breads in the window", "orange", "cream plaster"),
    ("pan_concordia", "Scribes' Library", 6, 4, "a quiet library with tall narrow windows, scroll cases visible inside and a reading bench out front", "slate blue", "pale stone"),
    ("pan_concordia", "Lamp-Lighters' Tower", 4, 4, "a slim tower with a lantern room on top and a ladder of brass hooks for lamps", "dark indigo", "sand-colored stone"),
    ("pan_delphos", "Healing Inn", 5, 4, "a Greek-inspired whitewashed inn with a blue door, a blue roof and potted olive trees", "blue", "whitewash"),
    ("pan_delphos", "Agora Ink Shop", 5, 4, "a market-stall shop under a green striped awning with amphorae of ink by the door", "green", "pale stone"),
    ("pan_delphos", "Potters' Row", 6, 4, "a potters' workshop with a kiln chimney, painted pots drying on shelves out front and a potter's wheel by the door", "terracotta", "sand plaster"),
    ("pan_delphos", "Open-Air Theater", 6, 5, "a small half-round stone theater seen from behind its stage wall, columns on the stage front and theater masks carved (blank-eyed, smiling and sad)", "pale stone", "warm white"),
    ("pan_delphos", "Oracle's Spring", 8, 9, "a misty spring sanctuary on a hill: white columns in a ring around steaming water, laurel trees, wide stone steps up to the entrance", "white marble", "pale blue-grey stone"),
    ("pan_sunreed", "Healing Inn", 5, 4, "an Egyptian-inspired mud-brick inn with a flat roof, blue painted door frame and potted palms", "lapis blue", "sand"),
    ("pan_sunreed", "Ink Shop", 5, 4, "a flat-roofed shop with a striped linen awning and reed pens in jars by the door", "gold", "pale sand"),
    ("pan_sunreed", "Hall of Scales", 6, 9, "a tall Egyptian-inspired hall with painted lotus columns, a great bronze balance scale above the doorway and lapis-and-gold bands", "gold", "warm sandstone"),
    ("pan_sunreed", "Senet House", 5, 4, "a little game house with a big painted board-game grid on the wall and benches out front", "brown", "pale sand"),
    ("pan_sunreed", "Henu's Bakery", 5, 4, "a mud-brick bakery with a round bread oven on the roof and flatbreads cooling on a rack", "orange", "cream"),
    ("pan_sunreed", "The Great Pyramid", 7, 7, "a stepped stone pyramid with a small square doorway at the base, gold capstone at the top, carvings blank", "gold capstone", "golden sandstone"),
    ("pan_jade", "Healing Inn", 5, 4, "a Chinese-inspired inn with a red tiled roof with upturned eaves and red lanterns by the door", "red", "warm white"),
    ("pan_jade", "Ink Shop", 5, 4, "a small shop with a green tiled roof, ink sticks and brushes displayed by the door", "jade green", "pale cream"),
    ("pan_jade", "Osmanthus Tea House", 5, 4, "a tea house with a golden roof, round moon window, tea kettles steaming and little osmanthus flowers by the door", "gold", "cream"),
    ("pan_jade", "Moon Pavilion Observatory", 8, 7, "a tall round pavilion with a dark blue tiled roof, a brass star-globe on top and a balcony ringed with lanterns", "midnight blue", "pale grey-white"),
    ("pan_jade", "Auntie Fang's Mooncakes", 5, 4, "a cosy bakery with an orange roof, a big round mooncake sign (blank) and steaming bamboo baskets", "orange", "cream"),
    ("pan_jade", "Calligraphy Hall", 5, 4, "a quiet hall with a black tiled roof, long blank paper scrolls hanging by the door and an inkstone table", "black", "pale paper white"),
    ("pan_skald", "The Longhall", 10, 7, "a Norse-inspired wooden longhall with a turf-and-shingle roof, gable ends carved with simple knotwork, shields along the walls and a big double door", "dark brown shingles", "honey-colored timber"),
    ("pan_skald", "Healing Inn", 5, 4, "a snowy timber cottage inn with a steep roof, smoke from the chimney and a warm lit window", "brown", "pale timber"),
    ("pan_skald", "Ink Shop", 5, 4, "a little timber shop with a blue steep roof, snow on top and runes (blank) on the door frame", "blue", "pale timber"),
    ("pan_skald", "Rune Forge", 6, 5, "a stone forge with a glowing furnace mouth, anvil out front and a chimney puffing sparks", "dark slate", "grey stone"),
    ("pan_skald", "Winter Shrine", 5, 4, "a small snowy shrine of pale stone with icicles on the eaves and a little bell", "icy white", "pale blue-white stone"),
    ("pan_glen", "Healing Inn", 5, 4, "a Celtic-inspired thatched stone cottage inn with a green door and a knotwork sign (blank)", "green thatch", "grey stone"),
    ("pan_glen", "Harper's Cottage", 5, 4, "a little thatched cottage with a harp-shaped weather vane and flower boxes", "brown thatch", "cream stone"),
    ("pan_glen", "General Store", 5, 4, "a stone shop with a mossy roof, sacks of oats and baskets of apples by the door", "moss green", "grey stone"),
    ("pan_feather", "Healing Inn", 5, 4, "a Mesoamerican-inspired inn with a flat roof, turquoise painted bands and potted maize plants", "turquoise", "cream plaster"),
    ("pan_feather", "Ink Shop", 5, 4, "a flat-roofed shop with a red striped awning and woven baskets of ink pots", "red", "warm cream"),
    ("pan_feather", "The Wind Temple", 8, 7, "a stepped stone temple open to the sky at the top, wide stairs up the front, feather banners and wind chimes on the upper arches (no idols, no sacred carvings)", "sandstone", "pale sandstone"),
    ("pan_feather", "Feather Market", 6, 4, "a lively market hall with a green awning and racks of bright feathers and woven cloth", "green", "warm cream"),
    ("pan_feather", "The Ballcourt", 7, 5, "a long stone ballcourt seen from the end, two sloped side walls with a stone ring high on each, spectator steps", "tan stone", "pale sandstone"),
    ("pan_feather", "The Sun Pyramid", 7, 7, "a broad stepped stone pyramid with a stair up the front and a small flat-roofed room at the top (no idols, no sacred carvings)", "golden stone", "warm sandstone"),
]
_PEX = {"selene": "NPC-PAN-001", "oblivia": "NPC-PAN-002", "bjorn": "NPC-PAN-003", "delphine": "NPC-PAN-004", "sefu": "NPC-PAN-005", "itzel": "NPC-PAN-006",
        "thea": "NPC-PAN-007", "meri": "NPC-PAN-011", "aoife": "NPC-PAN-014", "xochitl": "NPC-PAN-015", "hector": "NPC-PAN-016", "ingrid": "NPC-PAN-017",
        "yaretzi": "NPC-PAN-018", "kallias": "NPC-PAN-020", "chen": "NPC-PAN-027", "meilin": "NPC-PAN-034", "kostas": "NPC-PAN-035", "wei": "NPC-PAN-040",
        "ione": "NPC-PAN-042", "rowan": "NPC-PAN-047", "ulf": "NPC-PAN-048", "sigrun": "NPC-PAN-051", "amun": "NPC-PAN-058", "tiye": "NPC-PAN-059",
        "henu": "NPC-PAN-060", "tawy": "NPC-PAN-061", "paneb": "NPC-PAN-062", "citlali": "NPC-PAN-066", "kleon": "NPC-PAN-068", "torvald": "NPC-PAN-069",
        "toon": "NPC-PAN-070", "theo": "NPC-PAN-071", "lysander": "NPC-PAN-072", "ptolemy": "NPC-PAN-073"}
PAN_EXISTING = [
    ("pc_selene", "selene", ["HIGH ARCHON SELENE", "SELENE"]), ("pc_oblivia, ks_oblivia, lr_oblivia", "oblivia", ["ADMIN OBLIVIA", "OBLIVIA"]),
    ("lh_bjorn", "bjorn", ["SKALD BJORN", "BJORN"]), ("os_delphine", "delphine", ["ORACLE DELPHINE", "DELPHINE"]), ("hs_sefu, pp_sefu", "sefu", ["PHARAOH SEFU", "SEFU"]),
    ("wt_itzel", "itzel", ["PRIESTESS ITZEL", "ITZEL"]), ("pc_thea", "thea", ["SHRINE KEEPER THEA", "THEA"]), ("su_meri", "meri", ["SCRIBE MERI"]),
    ("gl_aoife", "aoife", ["HARPER AOIFE"]), ("fs_xochitl", "xochitl", ["ABUELA XOCHITL"]), ("sl_warden", "hector", ["BRIDGEWARDEN HECTOR"]),
    ("sk_ingrid", "ingrid", ["SMITH INGRID"]), ("fs_yaretzi", "yaretzi", ["COACH YARETZI"]), ("pc_kallias", "kallias", ["OLD KALLIAS"]),
    ("jm_chen", "chen", ["GRANNY CHEN"]), ("jm_meilin", "meilin", ["ASTRONOMER MEI LIN"]), ("pd_kostas", "kostas", ["POTTER KOSTAS"]),
    ("sn_wei", "wei", ["LANTERN-MAKER WEI"]), ("pd_ione", "ione", ["POTTER IONE"]), ("gl_rowan", "rowan", ["OAK-KEEPER ROWAN"]),
    ("sk_ulf", "ulf", ["RUNE-CARVER ULF"]), ("sk_sigrun_w", "sigrun", ["WEATHERWIFE SIGRUN"]), ("su_amun", "amun", ["OLD FISHERMAN AMUN"]),
    ("su_tiye", "tiye", ["GUARD TIYE"]), ("su_henu", "henu", ["BAKER HENU"]), ("su_tawy", "tawy", ["GOATHERD TAWY"]), ("su_paneb", "paneb", ["LITTLE PANEB"]),
    ("pc_citlali", "citlali", ["VISITOR CITLALI OF FEATHERSTEP"]), ("pc_kleon", "kleon", ["VISITOR KLEON OF DELPHOS"]), ("sk_torvald", "torvald", ["FISHERMAN TORVALD"]),
    ("pc_toon", "toon", ["TRAVELER FROM TOONVALE"]), ("pc_kidtheo", "theo", ["KID THEO"]), ("pc_lysander", "lysander", ["ACOLYTE LYSANDER"]), ("pc_ptolemy", "ptolemy", ["ELDER PTOLEMY"]),
]
GR = "Greek-inspired, white and blue linen with olive-green trim"
EG = "Egyptian-inspired, white linen with gold and lapis-blue trim"
NO = "Norse-inspired, warm wool and fur in brown, cream and red"
CN = "Chinese-folklore-inspired, red, gold and black cloth"
CE = "Celtic-inspired, green and saffron wool with knotwork trim"
ME = "Mesoamerican-inspired, woven cotton in turquoise, red and cream, drawn respectfully with no sacred regalia"
PAN_NEW = [
    ("pt_ianus", "Gatekeeper Ianus", ["GATEKEEPER IANUS"], False, f"a kindly old gatekeeper with a short grey beard, a big ring of bronze keys and a lantern, {GR}"),
    ("ps_theo", "Pilgrim Theo", ["PILGRIM THEO"], True, "a young pilgrim with a wide sun hat, a walking staff and a travel satchel, simple tan clothes"),
    ("ps_daphne", "Olive-Picker Daphne", ["OLIVE-PICKER DAPHNE"], True, f"a sunny girl with a basket of olives on her hip and a green headscarf, {GR}"),
    ("ps_arne", "Young Skald Arne", ["YOUNG SKALD ARNE"], True, f"a lanky teen poet with a scruffy blond beard starting, a small lyre on his back, {NO}"),
    ("ps_wen", "Lantern-Seller Wen", ["LANTERN-SELLER WEN"], True, f"a cheerful lantern seller with a pole of paper lanterns over her shoulder, a yellow apron, {CN}"),
    ("pc_phoebe", "Gossip Phoebe", ["GOSSIP PHOEBE"], False, f"a chatty woman with a water jug and a big knowing smile, {GR}"),
    ("pc_ama", "Kid Ama", ["KID AMA"], False, f"a small curious kid with a blue headband and a toy reed boat, {EG}"),
    ("pc_hermia", "Tip-Giver Hermia", ["TIP-GIVER HERMIA"], False, "a bookish woman with round glasses, a wax writing tablet and a lilac shawl"),
    ("pc_selim", "Redactor-Watcher Selim", ["REDACTOR-WATCHER SELIM"], False, "a jumpy lookout in a travel cloak and sun hat holding a spyglass, always glancing over his shoulder"),
    ("pc_meret", "Visitor Meret of Sunreed", ["VISITOR MERET OF SUNREED"], True, f"a confident young traveler with a blue-striped headcloth and a reed fan, {EG}"),
    ("pc_ulf", "Visitor Ulf of Skaldhall", ["VISITOR ULF OF SKALDHALL"], True, f"a broad young traveler with a short blond beard, a round wooden shield on his back, {NO}"),
    ("pc_mei", "Visitor Xiao Mei of Jade Moon", ["VISITOR XIAO MEI OF JADE MOON"], True, f"a lively girl with twin buns, a paper fan and a yellow sash, {CN}"),
    ("pc_aoife", "Visitor Aoife of Glenmorrow", ["VISITOR AOIFE OF GLENMORROW"], True, f"a freckled red-haired girl with a walking stick and a bag of apples, {CE}"),
    ("pc_inn_k, pd_inn_k, su_inn_k, jm_inn_k, sk_inn_k, gl_inn_k, fs_inn_k", "Healer of the Span", ["HEALER"], False,
     "a kind healer of the Sky Bridge order in a white robe with a gold sash and a pink sun-and-moon badge, hair in a neat bun, holding a little salve jar"),
    ("pc_shop_k, pd_shop_k, su_shop_k, jm_shop_k, sk_shop_k, gl_shop_k, fs_shop_k", "Ink Clerk of the Span", ["CLERK"], False,
     "a friendly shop clerk of the Sky Bridge guild in a blue tunic and white apron with a quill behind one ear"),
    ("pc_hostkeep", "Hostel-Keeper Myron", ["HOSTEL-KEEPER MYRON"], False, "a plump smiling hostel keeper with a broom and a ring of room keys"),
    ("pc_pilgrim", "Pilgrim Pelagia", ["PILGRIM PELAGIA"], True, "a tough old pilgrim woman in a sun hat with a walking staff covered in charms from every district"),
    ("pc_baker", "Baker Anthousa", ["BAKER ANTHOUSA"], False, "a flour-dusted baker in a white cap and red apron carrying a tray of six different breads"),
    ("pc_menna", "Scribe Menna", ["SCRIBE MENNA"], False, "a careful library scribe with round glasses, ink-stained fingers and an armful of scrolls"),
    ("pc_lamplighter", "Lamp-Lighter Orestes", ["LAMP-LIGHTER ORESTES"], False, "a tall quiet lamp-lighter in a white tunic carrying a long brass lighting pole with a tiny flame"),
    ("sl_petra", "Scholar Petra", ["SCHOLAR PETRA"], True, f"a brisk scholar with spectacles, a stack of scrolls and a stylus, {GR}"),
    ("sl_nikos", "Runner Nikos", ["RUNNER NIKOS"], True, f"a fast young runner with a laurel headband and sandals, mid-stride, {GR}"),
    ("pd_damon", "Owl-Keeper Damon", ["OWL-KEEPER DAMON"], False, f"a calm young man with a leather glove and a little owl perched on it, {GR}"),
    ("pd_chloe", "Olive Farmer Chloe", ["OLIVE FARMER CHLOE"], False, f"a sturdy farmer in a straw hat with an olive-picking rake, {GR}"),
    ("pd_zeno", "Philosopher Zeno", ["PHILOSOPHER ZENO"], False, f"a thoughtful old man with a long white beard, a walking stick and one finger raised mid-question, {GR}"),
    ("pd_iris", "Kid Iris", ["KID IRIS"], False, f"a small girl with a flower crown and a toy wooden horse, {GR}"),
    ("pd_thalia", "Gossip Thalia", ["GOSSIP THALIA"], False, f"a dramatic woman with a theater mask on a stick held up to her face, {GR}"),
    ("pd_kyros", "Discus Thrower Kyros", ["DISCUS THROWER KYROS"], True, f"a strong athlete with a bronze discus and a gold headband, {GR}"),
    ("pd_xanthe", "Theater-Girl Xanthe", ["THEATER-GIRL XANTHE"], False, f"a bouncy girl in a costume cape holding a comedy mask, {GR}"),
    ("pd_chorus", "Chorus Leader Melpo", ["CHORUS LEADER MELPO"], True, f"a theatrical chorus leader with arms raised mid-song and a long draped mantle, {GR}"),
    ("os_usher, hs_herald, lh_herald, wt_herald", "Hall Herald", ["HALL HERALD", "TEMPLE GREETER"], False, "a polite herald in a plain white tunic with a gold cord and a short bronze trumpet"),
    ("os_irene, os_niko", "Spring Acolyte", ["ACOLYTE IRENE", "ACOLYTE NIKO"], True, f"a young acolyte in a white robe with a laurel sprig behind one ear and a water bowl, {GR}"),
    ("os_aphra", "Sibyl Aphra", ["SIBYL APHRA"], True, f"a mysterious young seer with spectacles, a hooded lilac mantle and a scroll of riddles, {GR}"),
    ("sr_khafre", "Boatman Khafre", ["BOATMAN KHAFRE"], True, f"a strong boatman with a long pole and a linen headcloth, {EG}"),
    ("sr_nebet", "Scribe Apprentice Nebet", ["SCRIBE APPRENTICE NEBET"], True, f"a girl with a reed pen behind her ear and a palette of ink cakes, {EG}"),
    ("su_djedi, su_djedi2", "Ferryman Djedi", ["FERRYMAN DJEDI"], False, f"an old ferryman with a long pole, a wide straw hat and a gentle grin, {EG}"),
    ("su_wab", "Gossip Wab", ["GOSSIP WAB"], False, f"a chatty man carrying a basket of figs on his head, {EG}"),
    ("su_ahmose", "Senet Player Ahmose", ["SENET PLAYER AHMOSE"], True, f"a smug young board-game champion holding a little wooden game box, {EG}"),
    ("su_hapi", "Reed-Cutter Hapi", ["REED-CUTTER HAPI"], True, f"a reed-cutter with a bundle of tall reeds on his back, {EG}"),
    ("hs_khay", "Scribe Khay", ["SCRIBE KHAY"], True, f"a serious scribe with glasses, a writing board and a reed pen, {EG}"),
    ("hs_neb", "Tomb Guard Neb", ["TOMB GUARD NEB"], True, f"a stiff guard with a tall staff and a blue-striped headcloth, very serious, {EG}"),
    ("hs_tiye", "Vizier Tiye", ["VIZIER TIYE"], True, f"a stern grown-up royal advisor with a long white robe, a gold collar and a scroll of laws, {EG}"),
    ("os_grunt, pp_grunt, lc_dave, lc_relax, lc_door", "Redactor Grunt of Pantheos", ["REDACTOR GRUNT"], True,
     "a Redactor grunt in a long grey priest-like hooded robe with black redaction bars sewn across the sleeves, holding a big rubber-tipped eraser"),
    ("sn_lan", "Kite-Flyer Lan", ["KITE-FLYER LAN"], True, f"a boy holding the string of a fish-shaped kite, {CN}"),
    ("jm_xiu", "Kid Xiu", ["KID XIU"], False, f"a little kid holding a rabbit-shaped paper lantern, {CN}"),
    ("jm_meimei", "Gossip Mei-Mei", ["GOSSIP MEI-MEI"], False, f"a chatty auntie with a fan and a basket of peaches, {CN}"),
    ("jm_jun", "Kid Jun", ["KID JUN"], True, f"a cheeky boy with a wooden toy sword and a topknot, {CN}"),
    ("jm_ying", "Terrace Farmer Ying", ["TERRACE FARMER YING"], True, f"a farmer in a wide conical straw hat carrying a hoe, {CN}"),
    ("jm_liang", "Tea Seller Grandpa Liang", ["TEA SELLER GRANDPA LIANG"], False, f"a smiling grandpa with a long thin beard and a steaming teapot, {CN}"),
    ("jm_fang", "Auntie Fang", ["AUNTIE FANG"], False, f"a round jolly baker in a white cap and red apron holding a tray of mooncakes, {CN}"),
    ("jm_bo", "Calligrapher Bo", ["CALLIGRAPHER BO"], False, f"a calm calligrapher holding a huge brush, ink on his sleeve, {CN}"),
    ("jm_inkstone", "Student Lihua", ["STUDENT LIHUA"], True, f"a studious girl with glasses holding an inkstone and practice paper, {CN}"),
    ("ks_calla", "Bridgewarden Calla", ["BRIDGEWARDEN CALLA"], True, "a tough bridgewarden in a white tunic with a bronze breastplate and a long warden's staff topped with a small bell"),
    ("su_leif", "Snowball Kid Leif", ["SNOWBALL KID LEIF"], True, f"a small kid in a fur hat with a snowball in each mitten, {NO}"),
    ("su_halvard", "Ski-Runner Halvard", ["SKI-RUNNER HALVARD"], True, f"a lean skier with wooden skis over one shoulder and a blond beard, {NO}"),
    ("sk_freya, sk_erik", "Skaldhall Kids", ["KID FREYA", "KID ERIK"], False, f"a rosy-cheeked kid in a fur-trimmed cap with a wooden toy shield, {NO}"),
    ("sk_halla", "Gossip Halla", ["GOSSIP HALLA"], False, f"a big-voiced woman with braids and a pail of milk, {NO}"),
    ("sk_gudrun", "Shield-Bearer Gudrun", ["SHIELD-BEARER GUDRUN"], True, f"a tall strong woman with blond braids and a big round painted shield, {NO}"),
    ("sk_bragi", "Wandering Skald Bragi", ["WANDERING SKALD BRAGI"], True, f"a roaming poet with a travel-worn cloak, a lyre and a long blond beard, {NO}"),
    ("lh_astrid", "Shield-Maiden Astrid", ["SHIELD-MAIDEN ASTRID"], True, f"a confident young warrior with a braid, a round shield and a wooden practice sword, {NO}"),
    ("lh_olaf", "Runesmith Olaf", ["RUNESMITH OLAF"], True, f"a burly smith with a leather apron, a hammer and a rune stone, {NO}"),
    ("lh_sigrun", "Saga-Keeper Sigrun", ["SAGA-KEEPER SIGRUN"], True, f"a wise silver-haired woman holding a carved story staff, {NO}"),
    ("so_fergus", "Bard Fergus", ["BARD FERGUS"], True, f"a jolly bard with a small harp and a feathered cap, {CE}"),
    ("so_niamh", "Beekeeper Niamh", ["BEEKEEPER NIAMH"], True, f"a beekeeper in a straw hat with a woven skep beehive, {CE}"),
    ("gl_dougal", "Shepherd Dougal", ["SHEPHERD DOUGAL"], False, f"a shepherd in a flat cap with a crook and a bundle of wool, {CE}"),
    ("gl_ciara, gl_rory", "Glenmorrow Kids", ["KID CIARA", "KID RORY"], False, f"a freckled kid with a daisy chain and muddy boots, {CE}"),
    ("gl_maeve", "Gossip Maeve", ["GOSSIP MAEVE"], False, f"a red-haired woman with a shawl and a basket of wool, {CE}"),
    ("gl_cormac", "Stone-Walker Cormac", ["STONE-WALKER CORMAC"], True, f"a red-haired young hiker with a walking staff and a map of standing stones, {CE}"),
    ("sp_tlaloc", "Feather-Merchant Tlaloc", ["FEATHER-MERCHANT TLALOC"], True, f"a trader with a backpack frame full of bright feathers, {ME}"),
    ("sp_yaotl", "Night-Runner Yaotl", ["NIGHT-RUNNER YAOTL"], True, f"a swift runner with a dark cloak and a woven headband, {ME}"),
    ("fs_mateo", "Cacao Seller Don Mateo", ["CACAO SELLER DON MATEO"], False, f"a cheerful older man with a cup of frothy hot cacao and a white cap, {ME}"),
    ("fs_tonatiuh, fs_nayeli", "Featherstep Kids", ["KID TONATIUH", "KID NAYELI"], False, f"a laughing kid flying a little feather kite, {ME}"),
    ("fs_paloma", "Gossip Paloma", ["GOSSIP PALOMA"], False, f"a chatty woman with a rebozo shawl and a basket of maize, {ME}"),
    ("fs_cuauh", "Terrace Farmer Cuauh", ["TERRACE FARMER CUAUH"], False, f"a farmer in a straw hat with a digging stick and a bag of seed corn, {ME}"),
    ("fs_itza", "Mosaic Apprentice Ixchel", ["MOSAIC APPRENTICE IXCHEL"], True, f"a girl with a tray of turquoise and shell mosaic tiles, {ME}"),
    ("fs_tecuani", "Feather-Seller Tecuani", ["FEATHER-SELLER TECUANI"], False, f"a stall keeper with a fan of green and red feathers, {ME}"),
    ("wt_tochtli", "Ballplayer Tochtli", ["BALLPLAYER TOCHTLI"], True, f"a sporty ballplayer with hip pads and a rubber ball, {ME}"),
    ("wt_xochi", "Feather-Weaver Xochi", ["FEATHER-WEAVER XOCHI"], True, f"a weaver with a small loom strapped to her back and feathers in her hair, {ME}"),
    ("wt_ehecatl", "Wind-Keeper Ehecatl", ["WIND-KEEPER EHECATL"], True, f"a calm young man holding a string of clay wind chimes, {ME}"),
]
PAN_MOMENTS = [
    ("SP-PAN-01", "Arrival in Pantheos", "PAN-M01 (through the Rift Gate)", "the hero stepping through a glowing Rift Gate onto warm white marble terraces, a switchback stair climbing through the clouds, golden temples floating in the sky like lanterns"),
    ("SP-PAN-02", "The names fade", "PAN-M01 (the Sky Bridge railing)", "the start of a great Sky Bridge of white stone and gold arching off a plaza into the clouds, carved names on its railing fading to blank white one by one, a worried shrine keeper pointing"),
    ("SP-PAN-03", "The Hall of Many Voices", "PAN-M02 (meeting Selene)", "a round council hall with six different district banners hanging from the dome, sunlight slanting in, a tall silver-haired woman in white and deep blue robes with a sun-and-moon staff turning from a window"),
    ("SP-PAN-04", "The Oracle's Spring", "Delphos (meeting Delphine)", "a misty spring among white columns and laurel trees, a young oracle in a laurel crown staring into the steam, comically holding a glowing book upside down"),
    ("SP-PAN-05", "The Laurel Seal", "after beating Oracle Delphine", "a hand presenting a round bronze seal medallion with a laurel wreath emblem, steam from the spring glowing gold behind"),
    ("SP-PAN-06", "Erasing the river stones", "PAN-M03 (Sunreed)", "two grey-hooded grunts with big rubber-tipped erasers rubbing carvings off a row of stone markers beside a glittering river, the carvings turning blank white"),
    ("SP-PAN-07", "The Hall of Scales", "Sunreed (meeting Sefu)", "a hall of painted lotus pillars beside a starry river, a twelve-year-old boy-king in a blue-and-gold striped headcloth sitting bravely on a high chair, a small jackal-pup Echo peeking out from behind it"),
    ("SP-PAN-08", "The last lamp", "the Great Pyramid (lamp nine)", "pitch dark inside a pyramid chamber, a boy-king's face lit by one tiny match-flare as he reaches toward the last oil lamp, the hero and a jackal-pup close beside him"),
    ("SP-PAN-09", "The Scarab Seal", "after beating Pharaoh Sefu", "a small hand presenting a round bronze seal medallion with a scarab emblem, lamplight glowing on gold columns"),
    ("SP-PAN-10", "The Keystone Arch", "PAN-M04 (Oblivia appears)", "the tallest arch of the Sky Bridge in howling wind, half its railing blank white, a figure in long grey robes with black bars sewn across her sleeves standing at the top with a lantern-staff"),
    ("SP-PAN-11", "The Longhall", "Skaldhall (meeting Bjorn)", "a long wooden hall with a glowing fire pit and shields on the walls, a huge red-bearded poet-warrior sitting with a harp he isn't playing, a small wolf-pup Echo asleep on his boot"),
    ("SP-PAN-12", "The Rune Seal", "after beating Skald Bjorn", "a huge hand presenting a round bronze seal medallion with a single rune emblem, firelight and sparks flying in the longhall"),
    ("SP-PAN-13", "The silent temple", "Featherstep (meeting Itzel)", "a stepped stone temple top open to a still sky at the cliff edge, kites lying limp on the stones, a young woman in a green feather cape sitting very still with her eyes closed, listening"),
    ("SP-PAN-14", "The wind returns", "Featherstep (the chimes)", "clay wind chimes swinging in temple arches, a gust sweeping over a sky town, dozens of bright kites lifting at once while children cheer"),
    ("SP-PAN-15", "The Plume Seal", "after beating Priestess Itzel", "a hand presenting a round bronze seal medallion with a feather emblem, kites and feathers swirling up into blue sky"),
    ("SP-PAN-16", "A watcher at dusk", "the Span of Plumes (Lexa)", "a sunset over a sky bridge, the sky going gold then rose, a tall figure in a long dark coat leaning on the railing, a large Echo shape resting beside her in shadow"),
    ("SP-PAN-17", "Sun and stars at once", "PAN-M06 (the shard is taken)", "a high altar on a sky arch under a broken sky showing the sun and stars at the same time, two great Echoes (a falcon-lion of light with a mirror face, and a night-cloaked figure full of galaxies) bound in grey ink and fading to sketches, a grey-robed woman holding a glowing golden crystal shard"),
    ("SP-PAN-18", "The Lamp Room", "the Lethe Cistern (Oblivia)", "a dark round underground hall ringed with a hundred unlit lamps, fog on the floor, a grey-robed woman standing alone in the center holding a golden crystal shard and an unlit taper"),
    ("SP-PAN-19", "The Legend Taleshard returns", "PAN-M07 (the shard comes home)", "the hero setting a glowing golden crystal shard on a high sky altar, gold light flooding the sky, the falcon-lion of light and the night-cloaked Echo shaking off grey ink, stars falling like snow over a marble city"),
    ("SP-PAN-20", "Noon on the Dais", "Solarchon's Trial", "a round gold platform at noon under a white-gold sky, a great falcon-lion Echo of light with a blazing mirror face landing on it, the hero raising a sun-shaped crest"),
    ("SP-PAN-21", "Midnight at the Starwell", "Nyxarion's Trial", "a round shaft of night sky opening beneath a stone arch, a tall graceful night Echo rising from it with a cloak full of galaxies, the hero holding up a moon-shaped crest"),
]
BUILDINGS += [(f"BLD-PAN-{60 + i}", mp, label, w, h, w // 2 + 1, look, roof, wall) for i, (mp, label, w, h, look, roof, wall) in enumerate(PAN_BUILDINGS)]
NEW_NPCS += [(ids, f"NPC-PAN-{100 + i}", name, battles, look) for i, (ids, name, _sp, battles, look) in enumerate(PAN_NEW)]
MOMENTS += PAN_MOMENTS
EXISTING_NPCS += [(ids, _PEX[k], who[0].title()) for ids, k, who in PAN_EXISTING]



# ---------------------------------------------------------------------------
# Respawn Reach (built 2026-11-30): kits, buildings from BLD-RES-60, new people from NPC-RES-140 (Section 3 stops at NPC-RES-139)
# ---------------------------------------------------------------------------
KITS += [
    ("TILE-RES-01", "Respawn Reach outdoor tile kit (8-bit plains, towns, racetrack, mine, arcade city, glitch fields)", "RES", "chunky 8-bit grass", [
        "short chunky 8-bit grass with square pixel tufts", "the same grass with a tiny square flower", "tall chunky pixel grass where wild Echoes hide",
        "the same tall grass leaning right (2nd animation frame)", "a sandy pixel dirt path with square pebbles", "the same path with a faint checker pattern",
        "bright blue pixel water with square ripples", "the same water, ripples shifted (2nd animation frame)", "a round square-leafed pixel tree (blocks the way)",
        "a plain block wall of stacked square stones (blocks the way; it also works as dark mine rock)", "a small signpost with a blank board", "a square stone fountain with pixel water",
        "a green warp pipe seen from above (blocks the way)", "a floating ? block, golden with a blank face (the game draws the ? mark)", "a cracked flickering glitch tile in magenta, black and green",
        "pure white blank-paper void (the edge of the map)"],
     [".", ".2", '"', '"2', "=", "=2", "~", "~2", "#", "|", "n", "q", "P", "qb", "glitch", "x"]),
    ("TILE-RES-INT-01", "Respawn Reach interior tile kit (inns, shops, arcades, garages, castle halls)", "RES", "clean square floor tiles", [
        "clean light square floor tiles with thin grout lines", "the same floor with one checkered tile", "a plain wall seen from the front with a pixel trim band",
        "plain wall top (the thick top edge of a wall seen from above)", "a long runner carpet in bright primary blue (tiles into a runner)", "a wooden counter or desk, top seen from above",
        "a tall shelf of game cartridges, boxes and tools", "a simple pixel bed with a striped blanket", "a square welcome mat",
        "a solid square block (an obstacle, like a stone or a crate)", "an arcade cabinet seen from the front, screen dark", "a potted square bush",
        "a square window with a pixel sky", "a hanging square lamp", "a little side table with a game controller on it", "pure white blank-paper void"],
     ["F", "F2", "W", "|", "c", "T", "K", "B", "m", "Y", "cab", "pot", "win", "lamp", "side", "x"]),
]
RES_BUILDINGS = [
    ("res_spawn", "Save Point Inn", 5, 4, "a cheerful square 8-bit inn with a big green save crystal sign (blank) and square windows", "red", "warm white"),
    ("res_spawn", "Ink Shop", 5, 4, "a tidy square shop with a blue awning and chunky ink bottles in the window", "blue", "pale blue-white"),
    ("res_spawn", "Item Shop", 5, 4, "a square shop with a golden awning and crates stacked by the door, an infinity-shaped knot carved over the door (no letters)", "gold", "cream"),
    ("res_spawn", "Mayor's House", 6, 5, "a big square house with a purple roof, a little flagpole and a square garden", "purple", "lilac white"),
    ("res_spawn", "House", 4, 3, "a tiny square 8-bit cottage with one square window", "green", "warm white"),
    ("res_spawn", "House", 4, 3, "a tiny square 8-bit cottage with a flower box", "orange", "warm white"),
    ("res_spawn", "Square Cow Barn", 7, 5, "a big red pixel barn with a hay loft, square doors and a square cow weathervane", "red", "cream planks"),
    ("res_spawn", "Bug Report Office", 5, 4, "a small dark office with a magnifying-glass sign (blank) and papers pinned to the outside wall", "charcoal", "pale grey"),
    ("res_spawn", "Options Menu Hall", 6, 4, "a neat hall with three big slider bars painted on the front wall like settings sliders", "slate grey", "pale grey-white"),
    ("res_spawn", "Tutorial School", 6, 5, "a square school with a clock (no numbers), a bell and a chalkboard by the door", "sky blue", "white"),
    ("res_sporeburg", "Healing Inn", 5, 4, "a house built inside a giant hollow mushroom, round door, red cap with white spots as the roof", "red mushroom cap", "cream stalk"),
    ("res_sporeburg", "Ink Shop", 5, 4, "a mushroom house with a blue cap roof and ink bottles on a little round shelf", "blue mushroom cap", "cream stalk"),
    ("res_sporeburg", "Elder Truffle's", 6, 5, "a wide old mushroom house with a brown cap roof, moss, a round door and a little porch", "brown mushroom cap", "cream stalk"),
    ("res_sporeburg", "Cap House", 4, 3, "a small mushroom cottage with a yellow cap roof", "yellow mushroom cap", "cream stalk"),
    ("res_sporeburg", "Cap House", 4, 3, "a small mushroom cottage with a pink cap roof", "pink mushroom cap", "cream stalk"),
    ("res_turbo", "Pit Stop Inn", 5, 4, "a racing-themed inn with a checkered flag stripe and a tire stack by the door", "red", "warm white"),
    ("res_turbo", "Ink Shop", 5, 4, "a shop with a speed-stripe awning and ink bottles shaped like fuel cans", "blue", "warm white"),
    ("res_turbo", "Grandstand", 8, 5, "a race grandstand building with tiered seats on top under a striped canopy and a big blank scoreboard", "gold", "white"),
    ("res_turbo", "Pit Garage", 6, 4, "a dark racing garage with a big roll-up door half open, tool racks and tires inside", "charcoal", "light grey"),
    ("res_turbo", "Gears' Tune-Ups", 5, 3, "a small mechanic's workshop with a wrench sign (blank) and an oil can by the door", "steel grey", "pale grey"),
    ("res_turbo", "Racer Flat", 4, 3, "a little flat with racing posters (blank) in the window", "orange", "warm white"),
    ("res_blockton", "Block Inn", 5, 4, "an inn built entirely from big square stone and wood blocks, a red block roof", "red blocks", "light stone blocks"),
    ("res_blockton", "Ink Shop", 5, 4, "a block-built shop with a blue block roof and a crate of ink bottles", "blue blocks", "light stone blocks"),
    ("res_blockton", "Architect's Office", 5, 4, "a block-built office with rolled blueprints in the window and a square compass sign (blank)", "grey blocks", "light stone blocks"),
    ("res_blockton", "Dirt House", 4, 3, "a lumpy little house built out of dirt blocks, very rustic", "dirt blocks", "dirt blocks"),
    ("res_blockton", "Builders' Hall", 6, 4, "a block-built guild hall with a hard hat sign (blank) and scaffolding on one side", "yellow blocks", "light stone blocks"),
    ("res_coinop", "Continue Inn", 5, 4, "a neon-lit arcade-city inn with a glowing pink outline and a blank neon sign", "neon pink", "dark navy"),
    ("res_coinop", "Ink Shop", 5, 4, "a neon shop with glowing cyan trim and ink bottles lit from below", "neon cyan", "dark navy"),
    ("res_coinop", "Joystick Palace", 8, 6, "a grand arcade palace shaped a little like a giant arcade cabinet, a big joystick on the roof, gold trim and neon lights", "gold", "deep purple"),
    ("res_coinop", "Claw Parlor", 5, 4, "an arcade shop with a giant claw sign (blank) and plushies in the window", "red", "dark navy"),
    ("res_coinop", "Prize Counter", 5, 4, "a prize shop with shelves of plushies and bouncy balls behind glass and a ticket sign (blank)", "gold", "dark navy"),
    ("res_coinop", "High Score Hall", 6, 4, "an arcade hall with a huge blank scoreboard on the front and blinking lights", "blue", "dark navy"),
    ("res_coinop", "Gamer Pad", 4, 3, "a small apartment with a glowing screen in the window and cables hanging out", "purple", "dark navy"),
    ("res_keep", "Checkpoint Inn", 5, 4, "a cosy castle-town inn with a little checkpoint flag on the roof", "red", "pale castle stone"),
    ("res_keep", "Ink Shop", 5, 4, "a castle-town shop with a drawbridge-style door and a blue roof", "blue", "pale castle stone"),
    ("res_keep", "Rhoda's Workshop", 5, 4, "a cluttered retro game workshop with old cartridges and floppy disks in the window", "orange", "pale castle stone"),
    ("res_keep", "Lockett's Chests", 4, 4, "a tiny shop with treasure chests stacked outside and a key-shaped sign (blank)", "brown", "pale castle stone"),
    ("res_keep", "The Den", 8, 6, "a small dramatic dungeon keep with a foam-padded spiky gate, banners and a skull-shaped door knocker (cute, not scary)", "dark purple slate", "grey castle stone"),
    ("res_keep", "Lever Hall", 5, 4, "a little stone dungeon entrance with a big lever by the door", "grey slate", "grey castle stone"),
    ("res_keep", "Riddle Rooms", 5, 4, "a little stone dungeon entrance with three tiny doors painted on the front", "grey slate", "grey castle stone"),
    ("res_keep", "Dark Cellar", 5, 4, "a low stone cellar entrance with steps going down and an unlit torch", "black slate", "grey castle stone"),
]
_REX = {"undo": "NPC-RES-001", "zip": "NPC-RES-002", "bex": "NPC-RES-003", "pix": "NPC-RES-004", "lyle": "NPC-RES-005", "rhoda": "NPC-RES-008", "joy": "NPC-RES-009",
        "hana": "NPC-RES-011", "vox": "NPC-RES-030", "moxie": "NPC-RES-031", "truffle": "NPC-RES-043", "bales": "NPC-RES-052", "hartley": "NPC-RES-057", "dawdle": "NPC-RES-058"}
RES_EXISTING = [
    ("db_undo", "undo", ["ADMIN UNDO"]), ("tp_zip", "zip", ["SPEEDRUNNER ZIP"]), ("bt_bex", "bex", ["BUILDER BEX"]), ("pa_pix", "pix", ["ARCADE KING PIX"]),
    ("dn_lyle", "lyle", ["DUNGEON MASTER LYLE"]), ("rh_rhoda", "rhoda", ["RETRO RHODA"]), ("co_joy_o, pa_joy", "joy", ["GRANNY JOY"]), ("pl_hana", "hana", ["HI-SCORE HANA"]),
    ("tl_vox, tg_vox", "vox", ["ANNOUNCER VOX"]), ("mn_moxie", "moxie", ["MINER MOXIE"]), ("sb_truffle", "truffle", ["ELDER TRUFFLE"]), ("sp_bales", "bales", ["FARMER BALES"]),
    ("res_inn_k", "hartley", ["INNKEEPER HARTLEY"]), ("bh_dawdle", "dawdle", ["GRANDPA DAWDLE"]),
]
PX = "chunky retro 8-bit video game style clothes"
RES_NEW = [
    ("res_sb_inn_k, res_tl_inn_k, res_bt_inn_k, res_co_inn_k, res_ck_inn_k", "Respawn Reach Inn Nurse", ["NURSE PORTOBELLA", "NURSE PITSTOP", "NURSE MORTAR", "NURSE PLAYER-TWO", "NURSE RESPAWNA"], False, f"a friendly inn nurse in a white cap with a green plus made of pixels and a square heart badge, {PX}"),
    ("res_shop_k, res_sb_shop_k, res_tl_shop_k, res_bt_shop_k, res_ck_shop_k", "Respawn Reach Ink Clerk", ["CLERK BUTTON", "INK SHOP CLERK REVV", "INK SHOP CLERK GRAVEL", "INK SHOP CLERK MOAT"], False, f"a shop clerk in a blue apron with a pixel ink-bottle pin, {PX}"),
    ("rs_frames", "Speedrun Kid Frames", ["SPEEDRUN KID FRAMES"], True, "a hyper kid with a stopwatch, a red cap on backwards and a green t-shirt"),
    ("rs_bea", "Button-Masher Bea", ["BUTTON-MASHER BEA"], True, "a girl in a pink hoodie with a teal beanie, holding an old controller and pressing every button"),
    ("rs_carl", "Completionist Carl", ["COMPLETIONIST CARL"], True, "a boy with a huge checklist clipboard, a yellow shirt and a pencil behind his ear"),
    ("rs_npc", "NPC NPC", ["NPC NPC"], True, "a perfectly average kid in plain clothes with a name tag that is blank, standing very straight like a background character"),
    ("sp_dev", "Kid Dev", ["KID (DEV)"], False, "a small kid in a big cardigan holding a pixel notebook of game ideas"),
    ("sp_ringman", "Ring Counter Rick", ["RING COUNTER RICK"], False, "an excited man with a bag of spinning gold rings and a counter clicker"),
    ("sp_grandson", "Speedy Sammy", ["SPEEDY SAMMY"], True, "the mayor's grandson in running shoes and a sweatband, always mid-sprint"),
    ("sp_itemk", "Clerk Infinity", ["CLERK INFINITY"], False, "a calm shop clerk in a golden apron with an infinity knot pin (no letters)"),
    ("sp_mayor", "Mayor Square", ["MAYOR SQUARE"], False, "a round-faced mayor in a purple suit with a very square top hat"),
    ("sp_mom", "Dev's Mom", ["MOM (OF DEV)"], False, "a kind mom in an apron with a pixel heart on it"),
    ("sp_gamerdad", "Retired Pro Pedro", ["RETIRED PRO PEDRO"], False, "a retired pro gamer dad with a faded team jersey and a headset around his neck"),
    ("sp_pat", "Barn Kid Pixel Pat", ["BARN KID PIXEL PAT", "BARN KID PIXEL PAT"], True, "a farm kid in overalls and a straw hat with a square cow plush"),
    ("sp_bugsby", "Bug Reporter Bugsby", ["BUG REPORTER BUGSBY"], True, "a nerdy reporter with round glasses, a magnifying glass and a notepad full of bug reports"),
    ("sp_opt1", "Text Speed Tess", ["TEXT SPEED TESS"], False, "a girl in a grey uniform holding a slider bar like a staff"),
    ("sp_opt2", "Volume Vernon", ["VOLUME VERNON"], False, "a boy in a grey uniform with a big volume knob badge and earmuffs"),
    ("sp_teacher", "Teacher Tutoria", ["TEACHER TUTORIA"], True, "a cheerful teacher with a pointer stick, a cardigan and a pop-up-shaped hair clip"),
    ("sp_pupil", "Pupil Pixel", ["PUPIL PIXEL"], False, "a little student with a backpack and a pencil, looking confused"),
    ("pl_cora", "Coin Collector Cora", ["COIN COLLECTOR CORA"], True, "a girl in a pink jacket with a pouch overflowing with gold coins"),
    ("pl_brandt", "Block-Bopper Brandt", ["BLOCK-BOPPER BRANDT"], True, "a jumpy boy in a red cap and green shirt, fist raised to bop a block"),
    ("pl_skip", "Speedrunner-in-Training Skip", ["SPEEDRUNNER-IN-TRAINING SKIP"], True, "a young challenger in a racing jacket two sizes too big, with a toy stopwatch"),
    ("sw_morella, sb_moss, sb_chanty, sb_sleepy", "Mushroom Villager", ["MUSHROOM PICKER MORELLA", "VILLAGER (MOSS)", "VILLAGER (CHANTERELLE)", "SLEEPY SHIITAKE"], True, "a Sporeburg villager with a red-and-white mushroom cap hat, a cream tunic and brown boots"),
    ("sw_vern", "Vine Swinger Vern", ["VINE SWINGER VERN"], True, "an adventurous boy with a vine rope over his shoulder and leaves in his hair"),
    ("sw_spencer", "Spore Scout Spencer", ["SPORE SCOUT SPENCER"], True, "a scout with a sash of mushroom badges and a little backpack"),
    ("sb_kid", "Spore Kid", ["SPORE KID"], False, "a tiny kid in a mushroom cap hat that's too big"),
    ("sb_porcini", "Cap Collector Porcini", ["CAP COLLECTOR PORCINI"], True, "a hat collector wearing three mushroom caps stacked on his head"),
    ("sb_granny", "Granny Chanterelle", ["GRANNY CHANTERELLE"], False, "a tiny old lady with a golden mushroom cap bonnet and knitting"),
    ("tl_tick", "Timekeeper Tick", ["TIMEKEEPER TICK"], False, "a race official with a huge stopwatch, a whistle and a checkered vest"),
    ("tl_gus", "Gossip Gus", ["GOSSIP GUS"], False, "a chatty race fan in a yellow shirt with binoculars"),
    ("tl_rhea, tl_drift", "Racer", ["RACER RHEA", "RIVAL RACER DRIFT"], True, "a racer in a white racing suit with red stripes and a red helmet under one arm"),
    ("tl_loopy", "Stunt Rider Loopy", ["STUNT RIDER LOOPY"], True, "a dizzy stunt rider in a pink jumpsuit with a teal helmet and stars around her head"),
    ("tl_fan", "Race Fan Fern", ["RACE FAN FERN"], True, "a little race fan with a giant foam finger"),
    ("tg_teddy, tp_teddy", "Teddy", ["TEDDY"], False, "Zip's little brother, a small boy in a red helmet holding a glittery hand-made sign (blank)"),
    ("tl_piston, tt_gears", "Pit Mechanic", ["PIT CREW PISTON", "PIT MECHANIC GEARS"], True, "a pit mechanic in blue coveralls and a grey apron, a wrench in hand and oil on one cheek"),
    ("tl_laps", "Team Manager Laps", ["TEAM MANAGER LAPS"], True, "a brisk team manager with a clipboard, a headset and a tidy jacket"),
    ("tf_nan", "Nana Nitro", ["NANA NITRO"], False, "a sprightly grandma in a vintage racing scarf and goggles"),
    ("bt_morta, bt_plank, bt_slate, bt_bricks, bt_stack", "Blockton Builder", ["MASON MORTA", "CARPENTER PLANK", "ROOFER SLATE", "FOREWOMAN BRICKS", "CRANE OPERATOR STACK", "HALL FOREMAN"], True, "a builder in an orange safety vest and a yellow hard hat with a big square hammer"),
    ("bt_cube", "Apprentice Cube", ["APPRENTICE CUBE"], True, "a young apprentice builder with a hard hat too big for her and one block under her arm"),
    ("bt_stevie_o", "Block Kid Stevie", ["BLOCK KID STEVIE"], False, "a muddy kid holding a dirt block proudly"),
    ("ba_arlo", "Architect Arlo", ["ARCHITECT ARLO"], False, "an architect with square glasses, a ruler and rolled blueprints"),
    ("bs_mom", "Stevie's Mom", ["STEVIE'S MOM"], False, "a tired but loving mom with a broom and a dusty apron"),
    ("mn_digby, mn_clay, mn_opal, mn_bud", "Deep Mine Miner", ["MINER DIGBY", "MINER CLAY", "MINER OPAL", "OLD MINER BUD"], True, "a miner with a yellow helmet lamp, brown work clothes and a square pickaxe"),
    ("mn_cobble, mn_shaft", "Mine Hiker", ["HIKER COBBLE", "SPELUNKER SHAFT"], True, "a hiker-spelunker with a big backpack, rope and a headlamp"),
    ("co_glitter", "Gossip Glitter", ["GOSSIP GLITTER"], False, "a sparkly gossip in a glittery jacket and big sunglasses"),
    ("co_kai", "Gamer Kai", ["GAMER KAI"], True, "a gamer with a red cap, a green hoodie and a handheld console"),
    ("co_jade", "Joypad Jade", ["JOYPAD JADE"], True, "a girl with neon pink hair, a cyan jacket and a joypad on a strap"),
    ("co_cole", "Coin-Slot Cole", ["COIN-SLOT COLE"], True, "a boy with jingling pockets full of quarters and a yellow shirt"),
    ("co_noah", "Night Owl Noah", ["NIGHT OWL NOAH"], True, "a shy kid in owl-ear pajamas holding a flashlight"),
    ("co_bit, co_gigi", "Arcade Gamer", ["CHIPTUNE BITSY", "GAMER GIRL GIGI"], True, "an arcade gamer girl with a teal beanie, a pink jacket and big headphones"),
    ("cl_kid, pa_fan2", "Arcade Kid", ["CLAW KID", "PLUSHIE KID"], False, "a small kid hugging a plushie, wide-eyed in front of the arcade"),
    ("pr_trixie", "Trader Trixie", ["TRADER TRIXIE"], False, "a prize-counter clerk with neon hair, a ticket roll and a bouncy ball"),
    ("hs_board", "Scorekeeper", ["SCOREKEEPER"], False, "a serious scorekeeper with a clipboard and a visor"),
    ("pa_coinslot", "Champ of Floor 1 Coinslot", ["CHAMP OF FLOOR 1 COINSLOT"], True, "a cocky floor champion with a coin-shaped medal and a red cap"),
    ("pa_grabby", "Claw Machine Queen Grabby", ["CLAW MACHINE QUEEN GRABBY"], True, "a queen of the claw machine with a claw-shaped tiara and an armful of plushies"),
    ("pa_ace", "High-Score Holder Ace", ["HIGH-SCORE HOLDER ACE"], True, "a cool teen with a number-2 jersey and a trophy"),
    ("mz_a, mz_b, gf_alpha, gf_beta, gf_louise", "Respawn Reach Grunt", ["REDACTOR GRUNT (MAZE A)", "REDACTOR GRUNT (MAZE B)", "GRUNT (ALPHA)", "GRUNT (BETA)", "LOST GRUNT (LOU-ISE)", "GRUNT 1", "GRUNT 2"], True, "a Redactor grunt in the grey uniform with a cheap gamer headset, holding a hand-made sign that is blank"),
    ("ck_fern, ck_ned, ck_gwen", "Keep Knight", ["FLAG KEEPER FERN", "KNIGHT SQUIRE NED", "KNIGHT GWEN"], True, "a friendly castle-town knight in shiny grey armor with a small checkpoint flag pin"),
    ("ck_kid1, ck_kid2, ck_kid3", "Cheat Code Kid", ["KID (PIP)", "GAMER (DOT)", "GAMER (MAX)"], False, "a kid holding a napkin with scribbles on it, looking a little guilty"),
    ("ck_bard", "Bard Ballad", ["BARD BALLAD"], True, "a bard with a lute, a feathered cap and a big grin"),
    ("lk_lockett", "Lockett", ["LOCKETT"], False, "an old chest-keeper with a huge ring of keys"),
    ("rh_tam", "Tam", ["TAM"], False, "an old retired adventurer with a creaky tail-shaped scarf and a walking stick"),
    ("dn_stealtha", "Rogue Stealtha", ["ROGUE STEALTHA"], True, "a sneaky rogue in a dark green hood and soft boots, half in shadow"),
    ("dn_healia", "Cleric Healia", ["CLERIC HEALIA"], True, "a gentle cleric in white robes with a lavender hood and a healing staff with a green pixel gem"),
    ("dn_checksum", "Paladin Sir Checksum", ["PALADIN SIR CHECKSUM"], True, "a proud paladin in polished armor with a shield marked with a check mark"),
    ("gf_glitched", "Glitched NPC", ["GLITCHED NPC (???)"], False, "a villager whose edges flicker into pixels, colors slightly wrong"),
    ("gf_glitchkid", "Speedglitcher Skip-2", ["SPEEDGLITCHER SKIP-2"], True, "a kid half-flickering, a racing jacket with glitchy magenta pixels"),
    ("tips_speaker", "TIPS", ["TIPS"], False, "a floating rectangular tutorial pop-up box with a blue border and two dot eyes, no body"),
]
RES_MOMENTS = [
    ("SP-RES-01", "Press Start", "RES-M01 (arrival at the Start Screen)", "the hero on pixel stepping stones over a dark void, a giant floating sign blinking PRESS START (only those two words), the world filling in one row of pixels at a time"),
    ("SP-RES-02", "A grey hoodie on the roof", "RES-M01 (Spawn Point)", "a square 8-bit town around a grey blank save crystal, a crowd looking up at a figure in a grey hoodie with a gamer headset on the inn roof, a small blue-bordered pop-up box with eyes hovering beside the hero"),
    ("SP-RES-03", "The Turbo Loop", "RES-M04 (the Grand Prix)", "a huge racetrack town with loops, boost pads and a packed grandstand, a little round Echo rolling at full speed through a loop, speed lines everywhere"),
    ("SP-RES-04", "Undo on the grid", "RES-M04 (Admin Undo arrives)", "a racer in a grey hoodie and gamer headset rolling onto the starting grid on an armored Echo, smirking, other racers staring"),
    ("SP-RES-05", "Speedrunner Zip", "RES-C1 (the pit garage)", "a speedrunner girl in goggles and a scarf blurring across a racing garage, shown in four places at once, a little Echo curled up and sulking on a workbench"),
    ("SP-RES-06", "Go Zip go", "RES-C1 (Teddy's cheer)", "a small boy in a helmet holding up a huge glittery sign (blank), a speedrunner girl skidding to a stop with smoking shoes, a round Echo uncurling and rolling in happy circles"),
    ("SP-RES-07", "The Split Seal", "after beating Speedrunner Zip", "a hand presenting a round bronze seal medallion with a lightning-split emblem, a checkered flag waving behind"),
    ("SP-RES-08", "The sketched castle", "RES-C2 (Blockton)", "a giant block-built castle in a cube town, the left half solid stone blocks, the right half a white pencil sketch, a builder girl in a hard hat looking up at it sadly"),
    ("SP-RES-09", "The Block Seal", "after beating Builder Bex", "a hand presenting a round bronze seal medallion with a single block emblem, the castle filling in with color behind"),
    ("SP-RES-10", "Coin-Op City", "RES-M05 (arrival)", "a neon arcade city at night, cabinets lining every street, signs glowing pink and cyan, every screen reading a countdown that has gone blank"),
    ("SP-RES-11", "LXA", "RES-M05 (the Lexa cameo)", "a young woman in a long dark coat standing in front of an arcade cabinet, her face lit by the screen, a huge blank score glowing, not looking away"),
    ("SP-RES-12", "The Arcade King", "RES-C3 (the Joystick Palace)", "a throne built from old arcade cabinets, a teen in a paper crown and sunglasses slumped on it, not playing anything"),
    ("SP-RES-13", "The Token Seal", "after beating Arcade King Pix", "a hand presenting a round bronze seal medallion with a coin emblem, neon lights and confetti behind"),
    ("SP-RES-14", "The hardest dungeon", "RES-C4 (the Den)", "a stone dungeon hall with foam spike traps and swinging foam axes, a robed game master with a dice-patterned robe spreading his arms proudly"),
    ("SP-RES-15", "The Boss Key Seal", "after beating Dungeon Master Lyle", "a hand presenting a round bronze seal medallion with a key emblem, torchlight and a little hint sign behind"),
    ("SP-RES-16", "Stuck in a tree", "RES-M06 (the Glitch Fields)", "a broken glitchy field with upside-down trees and a grey checkerboard sky, a purple hoodie stuck halfway inside a tree with only the legs kicking"),
    ("SP-RES-17", "The Debug Room", "RES-M07 (Admin Undo)", "a grey void with floating menu boxes (blank), a sulky teen in a grey hoodie and gamer headset on a floating chair, a green crystal above him blinking dimly"),
    ("SP-RES-18", "The Continue Taleshard returns", "RES-M07 (the shard comes home)", "the hero at the top of a tall spire setting a green crystal on a pedestal, green light bursting out, save crystals lighting up green across a pixel world far below"),
    ("SP-RES-19", "Extra Life and Fatal Error", "RES-M07 (the Sovereigns appear)", "two huge Echoes in the sky above a spire: a phoenix of green and gold pixels trailing heart icons, and a kraken of checkerboard squares and broken code with flickering tentacles"),
    ("SP-RES-20", "Three lives", "Respawnix's Trial", "a pixel phoenix bursting out of green light at the top of a spire, three hearts floating above it, the hero holding a green heart-shaped crest"),
    ("SP-RES-21", "AN ERROR HAS OCCURRED", "Nullcrash's Trial", "a dark room turning bright blue, a checkerboard kraken rising out of the floor, floating text boxes and screen tears everywhere, the hero holding a cracked buzzing medallion"),
]
BUILDINGS += [(f"BLD-RES-{60 + i}", mp, label, w, h, w // 2 + 1, look, roof, wall) for i, (mp, label, w, h, look, roof, wall) in enumerate(RES_BUILDINGS)]
NEW_NPCS += [(ids, f"NPC-RES-{140 + i}", name, battles, look) for i, (ids, name, _sp, battles, look) in enumerate(RES_NEW) if ids != "tips_speaker"]
MOMENTS += RES_MOMENTS
EXISTING_NPCS += [(ids, _REX[k], who[0].title()) for ids, k, who in RES_EXISTING]

# ---------------------------------------------------------------------------
# Hollowmere (built 2026-11-30): kits, buildings from BLD-HOL-60, new people from NPC-HOL-114 (Section 3 stops at NPC-HOL-113)
# ---------------------------------------------------------------------------
KITS += [
    ("TILE-HOL-KIT-01", "Hollowmere outdoor tile kit (foggy pine woods, log-cabin towns, the loch, the gorge, the crag, drowned Old Morrow)", "HOL", "damp mossy forest grass", [
        "short damp mossy grass with a few pine needles", "the same grass with a tiny white night-flower", "tall dark ferny grass where wild Echoes hide",
        "the same tall grass leaning right (2nd animation frame)", "a muddy forest trail with roots and pine needles", "the same trail with a faint boot print",
        "dark green-grey loch water with a soft fog sheen", "the same water, ripples shifted (2nd animation frame)", "a tall dark pine tree seen from above (blocks the way)",
        "a mossy grey rock cliff or old stone wall (blocks the way; it also works as drowned stone underwater)", "an old iron gas lamp post with a warm yellow glow (blocks the way)", "a small weathered wooden signpost with a blank board",
        "an old round stone well with a mossy rim (blocks the way)", "a strip of wooden dock planks over water (you can walk on it)", "a big mossy boulder (blocks the way)",
        "pure white blank-paper void (the edge of the map)"],
     [".", ".2", '"', '"2', "=", "=2", "~", "~2", "#", "|", "L", "n", "q", "m", "s", "x"]),
    ("TILE-HOL-KIT-INT-01", "Hollowmere interior tile kit (cabins, diner, institute, castle halls, crypts, the tower lab)", "HOL", "warm wooden plank floor", [
        "warm wooden plank floor, a little worn", "the same floor with a knot in one plank", "a log-cabin or old stone wall seen from the front, with a dark wood trim band",
        "wall top (the thick top edge of a wall seen from above, dark timber or castle stone)", "a long runner carpet in deep tartan red (tiles into a runner)", "a heavy wooden counter or desk, top seen from above, with a lantern",
        "a tall bookshelf of field journals, jars and blurry photos", "a cosy quilted bed with a patchwork blanket", "a braided rag rug",
        "a glass specimen tank of green loch water (blocks the way)", "the same tank, bubbles shifted (2nd animation frame)", "a potted fern",
        "a small square window with fog and moonlight outside", "a hanging oil lantern", "a little side table with a mug of cocoa on it", "pure white blank-paper void"],
     ["F", "F2", "W", "|", "c", "T", "K", "B", "m", "~", "~2", "pot", "win", "lamp", "side", "x"]),
]
HOL_BUILDINGS = [
    ("hol_pinecrook", "Ranger Station", 6, 4, "a sturdy log ranger station with a fire-lookout bell, a flagpole and a carved bear by the door", "moss green", "honey logs"),
    ("hol_pinecrook", "Sighting Diner", 6, 4, "a 1950s roadside diner with chrome trim, a neon coffee cup sign (blank) and a big window covered in blurry photos", "red", "cream"),
    ("hol_pinecrook", "Gizzard's Ink & Bait", 5, 4, "a crooked bait-and-ink shack with fishing nets, a cooler and ink bottles in the window", "navy", "weathered pine"),
    ("hol_pinecrook", "Snug Bear Inn", 5, 4, "a cosy two-storey log inn with a red heart-shaped sign (blank), smoke from the chimney and a porch swing", "brick red", "golden logs"),
    ("hol_pinecrook", "General Store", 4, 4, "a little general store with a porch, barrels and a hand-painted sign (blank)", "brown", "tan boards"),
    ("hol_pinecrook", "Log Cabin", 4, 3, "a small log cabin with a porch light and a stack of firewood", "dark brown", "honey logs"),
    ("hol_pinecrook", "Radio KFOG", 5, 4, "a small radio station shack with a tall red-and-white antenna on the roof and an ON AIR light (blank)", "charcoal", "pale grey boards"),
    ("hol_pinecrook", "Post Office", 5, 4, "a tidy little post office with a blue mailbox, a flag and a brass bell by the door", "slate blue", "cream"),
    ("hol_pinecrook", "Log Cabin", 4, 3, "a small log cabin with a moose-antler rack over the door", "dark red-brown", "golden logs"),
    ("hol_pinecrook", "Town Hall", 7, 5, "a wooden town hall with a little bell tower and a big wooden sign board on the front (blank)", "dark brown", "light timber"),
    ("hol_pinecrook", "Lumberyard", 8, 5, "a big open-sided lumberyard barn with stacked logs, a saw and a crane hook", "rusty brown", "grey-brown planks"),
    ("hol_morrowby", "Lochside Inn", 5, 4, "a stone lochside inn with a slate roof, a lantern and a blue door", "slate blue", "pale grey stone"),
    ("hol_morrowby", "Ink & Notebooks", 5, 4, "a narrow stone shop with waterproof notebooks and ink bottles in a bay window", "plum", "pale stone"),
    ("hol_morrowby", "Fogg Institute of Lochology", 7, 5, "a gothic little boathouse-turned-institute with a telescope on the roof, a weather vane shaped like a fin and a brass plaque (blank)", "dark brown", "grey-brown stone"),
    ("hol_morrowby", "Fish Market", 6, 4, "an open fish market hall with striped awnings, ice crates and gulls on the roof", "teal", "white-washed boards"),
    ("hol_morrowby", "Kettleby Barn", 7, 4, "a red barn with a tiny model town peeking out of the open doors", "barn red", "tan planks"),
    ("hol_morrowby", "Fisher's Cottage", 4, 3, "a small stone fisher's cottage with nets drying on the wall", "blue-grey", "pale stone"),
    ("hol_morrowby", "Net Loft", 4, 3, "a tall narrow net loft with a pulley and coils of rope", "rust", "pale stone"),
    ("hol_morrowby", "Morrowby Lighthouse", 3, 6, "a tall red-and-white striped lighthouse with a glass lamp room on top and a foghorn", "red", "white"),
    ("hol_barrens", "Thirteen Pines", 6, 4, "a long farmhouse with thirteen little boots on the porch and a scorched fence post", "brown", "pale tan boards"),
    ("hol_barrens", "Totally a Weather Station", 5, 4, "a suspicious white prefab hut with a tiny weather vane, too many floodlights and a satellite dish", "bright white", "white"),
    ("hol_graven", "Castle Nocturne", 10, 6, "a towering gothic castle on a crag with spires, stained-glass windows, bats (cute) and a huge iron door", "deep purple-black slate", "dark grey stone"),
    ("hol_graven", "The Stormtower", 3, 5, "a tall narrow stone tower with a copper lightning coil on top crackling with sparks", "charcoal", "dark stone"),
    ("hol_graven", "Hilde's Bakery", 5, 4, "a warm bakery with a pretzel sign (blank), crooked chimney and bread in the window", "rust orange", "cream plaster"),
    ("hol_graven", "Old Tom's House", 4, 3, "a narrow crooked house with a twisty outdoor staircase", "slate grey", "grey plaster"),
    ("hol_graven", "Odile's House", 4, 3, "a small crooked house with a cape drying on the line and bat bunting", "plum", "pale grey plaster"),
    ("hol_graven", "Crag Inn", 5, 4, "a crooked gothic inn with a heart-shaped sign (blank) and candles in the windows", "wine red", "pale grey stone"),
    ("hol_graven", "Gravenhollow Ink", 5, 4, "a tiny gothic ink shop with a raven weathervane and dark ink bottles in the window", "indigo", "grey stone"),
]
_HEX = {"barrow": "NPC-HOL-001", "shush": "NPC-HOL-002", "hollis": "NPC-HOL-003", "fogg": "NPC-HOL-004", "vesper": "NPC-HOL-005", "galvani": "NPC-HOL-006", "marge": "NPC-HOL-007",
        "dot": "NPC-HOL-013", "nell": "NPC-HOL-016", "mabel": "NPC-HOL-019", "gizzard": "NPC-HOL-020", "sven": "NPC-HOL-025", "angus": "NPC-HOL-026", "fergus": "NPC-HOL-032",
        "bea": "NPC-HOL-034", "larkin": "NPC-HOL-042", "ezra": "NPC-HOL-044", "lou": "NPC-HOL-045", "greaves": "NPC-HOL-064", "wick": "NPC-HOL-066", "odile": "NPC-HOL-067",
        "skip": "NPC-HOL-069", "tilly": "NPC-HOL-070", "ros": "NPC-HOL-071", "hilde": "NPC-HOL-072", "tom": "NPC-HOL-073", "benny": "NPC-HOL-077", "ray": "NPC-HOL-078",
        "gladys": "NPC-HOL-079", "hank": "NPC-HOL-080", "lkid": "NPC-HOL-090", "june": "NPC-HOL-091", "paddy": "NPC-HOL-092", "oona": "NPC-HOL-093", "rowan": "NPC-HOL-094",
        "betty": "NPC-HOL-095", "seamus": "NPC-HOL-096", "moira": "NPC-HOL-097", "morwenna": "NPC-HOL-098", "milo": "NPC-HOL-103", "ole": "NPC-HOL-104"}
HOL_EXISTING = [
    ("br_barrow", "barrow", ["OLD MAN BARROW"]), ("wp_shush, ws_shush, lv_shush, dh_shush, ll_shush", "shush", ["SHUSH", "ADMIN SHUSH"]), ("pc_hollis", "hollis", ["HOLLIS", "RANGER HOLLIS"]),
    ("mb_fogg, mb_fogg2", "fogg", ["FOGG", "PROFESSOR FOGG"]), ("cn_vesper", "vesper", ["VESPER", "COUNTESS VESPER"]), ("lb_galvani, gh_galvsign", "galvani", ["GALVANI", "DR. ADA GALVANI"]),
    ("pc_marge, pc_marge2", "marge", ["MARGE"]), ("mb_dot", "dot", ["DOT KETTLEBY"]), ("wp_nell", "nell", ["BOG FISHER NELL"]), ("gg_mabel", "mabel", ["MABEL"]),
    ("pc_gizzard2, hol_inkbait_k", "gizzard", ["GIZZARD"]), ("br_climber", "sven", ["SUMMIT CLIMBER SVEN"]), ("mb_angus, gh_angus", "angus", ["FERRYMAN ANGUS"]),
    ("mb_fergus", "fergus", ["FERGUS"]), ("hol_inn_k", "bea", ["INNKEEPER BEA"]), ("pb_larkin", "larkin", ["MA LARKIN"]), ("wp_ezra", "ezra", ["FARMER EZRA COYLE"]),
    ("br_lou", "lou", ["AUNT LOU"]), ("gh_greaves, cn_greaves", "greaves", ["GREAVES"]), ("ll_wick", "wick", ["WICK PENHALLOW"]), ("gh_odile", "odile", ["LITTLE ODILE"]),
    ("pc_skip", "skip", ["KID SKIP"]), ("pc_tilly", "tilly", ["SCOUT TILLY"]), ("wp_ros", "ros", ["SCOUT ROSALIND"]), ("gh_hilde", "hilde", ["BAKER HILDE"]),
    ("gh_tom", "tom", ["OLD TOM GRUBB"]), ("speaker only", "benny", ["SCOUT BENNY"]), ("pc_ray", "ray", ["DEPUTY RAY"]), ("pc_gladys", "gladys", ["GOSSIP GLADYS"]),
    ("pc_hank", "hank", ["OLD HANK"]), ("pb_kid7", "lkid", ["LARKIN KID 7"]), ("pc_june", "june", ["KID JUNE"]), ("mb_paddy", "paddy", ["FISHMONGER PADDY"]),
    ("hol_minn_k", "oona", ["INNKEEPER OONA"]), ("hol_mshop_k", "rowan", ["INK SHOP CLERK ROWAN"]), ("mb_betty", "betty", ["TOURIST BETTY"]), ("mb_seamus", "seamus", ["OLD SEAMUS"]),
    ("mb_moira", "moira", ["KID MOIRA"]), ("hol_ginn_k", "morwenna", ["INNKEEPER MORWENNA"]), ("wp_milo", "milo", ["CROW-COUNTER MILO"]), ("pc_foreman", "ole", ["LUMBERYARD FOREMAN OLE"]),
]
HOL_PRO = {"gg_sage, mb_sage": "NPC-PRO-001", "ll_lexa": "NPC-PRO-005",
           "ll_grunt, wp_gruntc, mb_gruntd, mb_grunte, mb_gruntf, pb_gruntg, ws_grunth, ws_grunti, cr_gruntj, cr_gruntk, om_grunts, om_grunts2, om_gruntsafter": "NPC-PRO-008"}
WD = "warm woolly flannel-and-boots small-town-in-the-woods clothes"
HOL_NEW = [
    ("lr_gus", "Bus Driver Gus", ["BUS DRIVER GUS"], False, "a sleepy bus driver with a flat cap, a thermos of coffee and a fleece-lined jacket"),
    ("lr_hiker", "Waiting Hiker", ["WAITING HIKER"], False, f"a patient hiker with a huge backpack, sitting on it, {WD}"),
    ("lr_sales", "Traveling Salesman", ["TRAVELING SALESMAN"], False, "a fast-talking salesman in a checked suit with a suitcase full of flashlights and bigfoot keychains"),
    ("lr_fish1, lr_fish2, lr_fish3", "Road Fisher", ["FISHER"], False, f"a fisher in a bucket hat and waders with a rod and a tackle box, {WD}"),
    ("lr_kayla", "Cryptid Hunter Kayla", ["CRYPTID HUNTER KAYLA"], True, "a determined young cryptid hunter with a camera, a headlamp and a vest covered in pins of blurry monsters"),
    ("lr_brad", "Scout Troop Leader Brad", ["SCOUT TROOP LEADER BRAD"], True, "a cheerful scout troop leader in khaki shorts, a neckerchief and a sash full of badges"),
    ("lr_bev", "Birdwatcher Bev", ["BIRDWATCHER BEV"], True, "an older birdwatcher with huge binoculars, a sun hat and a field guide"),
    ("lr_noah", "Night Hiker Noah", ["NIGHT HIKER NOAH"], True, "a night hiker with a red-light headlamp, reflective strips and a thermos"),
    ("hol_store_k", "Storekeeper Etta", ["STOREKEEPER ETTA"], False, f"a brisk storekeeper with a pencil behind her ear and a canvas apron, {WD}"),
    ("pc_mae", "Trail Captain Mae", ["TRAIL CAPTAIN MAE"], True, "a confident ranger trail captain with a campaign hat, a whistle and a coiled rope"),
    ("pc_oakley, pc_pip", "Junior Ranger", ["JUNIOR RANGER OAKLEY", "JUNIOR RANGER PIP"], True, "a keen junior ranger in an oversized ranger shirt, a little campaign hat and a compass on a string"),
    ("pc_dottie", "Waitress Dottie", ["WAITRESS DOTTIE"], True, "a diner waitress in a pink uniform and apron, pencil in her hair, carrying a coffee pot"),
    ("pc_dj, pc_djbattle", "DJ Foggy Fran", ["RADIO DJ FOGGY FRAN", "DJ FOGGY FRAN"], True, "a late-night radio DJ with big headphones, a cosy cardigan and a mug that says nothing"),
    ("pc_postie", "Postmaster Pearl", ["POSTMASTER PEARL"], False, "a tidy postmaster with a blue cap, a mail bag and a magnifying glass for messy handwriting"),
    ("pc_mayor", "Mayor Pruitt", ["MAYOR PRUITT"], False, "a small-town mayor in a red flannel suit jacket with a sash and a pine-cone pin"),
    ("wp_dale", "Hiker Dale", ["HIKER DALE"], True, f"a hiker with trekking poles and a bandana, {WD}"),
    ("wp_kevin", "Crypto-Kid Kevin", ["CRYPTO-KID KEVIN"], True, "a kid in a tinfoil-trimmed cap with a homemade monster-detector made from a toaster"),
    ("mb_kieran", "Kayak Kid Kieran", ["KAYAK KID KIERAN"], True, "a kid in a life jacket carrying a kayak paddle, hair wet from the loch"),
    ("mb_lorna", "Loch Watcher Lorna", ["LOCH WATCHER LORNA"], True, "a tartan-scarfed loch watcher with a spyglass and a flask of tea"),
    ("mb_niall", "Net Mender Niall", ["NET MENDER NIALL"], True, "a broad fisherman in a cable-knit jumper holding a fishing net and a big wooden needle"),
    ("mb_granny", "Granny Mairi", ["GRANNY MAIRI"], False, "a tiny granny in a tartan shawl with knitting and a cup of tea"),
    ("mb_finn", "Sailor Finn", ["SAILOR FINN"], True, "a young sailor in a striped jumper and a knit cap, a coil of rope over his shoulder"),
    ("mb_abe", "Lighthouse Keeper Abe", ["LIGHTHOUSE KEEPER ABE"], True, "an old lighthouse keeper with a white beard, a yellow oilskin coat and a lantern"),
    ("mb_marina", "Diver Marina", ["DIVER MARINA"], True, "a diver in an old-fashioned brass diving helmet tucked under her arm and a rubber suit"),
    ("mb_len", "Grad Student Len", ["GRAD STUDENT LEN"], True, "a tired grad student with a clipboard, coffee and a sweater with a fin on it"),
    ("gg_cass", "Cliff Climber Cass", ["CLIFF CLIMBER CASS"], True, "a rock climber with chalk bag, harness, rope and a helmet"),
    ("gg_millie", "Moth-Watcher Millie", ["MOTH-WATCHER MILLIE"], True, "a moth-watcher with a butterfly net, a lantern and moth-shaped hair clips"),
    ("gg_bart", "Bridge Painter Bart", ["BRIDGE PAINTER BART"], True, "a bridge painter in silver-splattered overalls with a long-handled roller"),
    ("pb_hiker", "Pine Barrens Hiker", ["PINE BARRENS HIKER"], True, f"a sandy-booted hiker with a sun hat and a map, {WD}"),
    ("pb_birder", "Night Birder Noreen", ["NIGHT BIRDER NOREEN"], True, "a night birder with a red flashlight, owl-patterned scarf and a little notebook"),
    ("gh_hugo", "Lampwright Hugo", ["LAMPWRIGHT HUGO"], False, "an old lampwright with shaky hands, round spectacles, a leather apron and a box of lantern glass"),
    ("gh_gossip", "Crag Gossip", ["CRAG GOSSIP"], False, "a gothic villager in a black lace shawl, whispering behind her hand"),
    ("hol_gshop_k", "Ink Seller Ignatz", ["INK SELLER IGNATZ"], False, "a thin ink seller with a pointed beard, a velvet waistcoat and ink-stained fingers"),
    ("cn_ashby", "Ghostly Guest Lord Ashby", ["GHOSTLY GUEST LORD ASHBY"], True, "a polite see-through ghost lord in an old powdered wig and long coat, a teacup in hand, friendly and pale blue"),
    ("cn_marguerite", "Cook Marguerite", ["COOK MARGUERITE"], True, "a castle cook in a big white hat and apron, a soup ladle like a sword"),
    ("cn_hobbes", "Under-Butler Hobbes", ["UNDER-BUTLER HOBBES"], True, "a nervous young under-butler in a tailcoat carrying a candelabra"),
    ("st_fritz", "Lab Assistant Fritz", ["LAB ASSISTANT FRITZ"], True, "a jittery lab assistant with goggles, rubber gloves and frizzy static hair"),
    ("st_voltaire", "Electrician Voltaire", ["ELECTRICIAN VOLTAIRE"], True, "a dapper electrician with a tool belt, a waxed moustache and rubber boots"),
    ("st_igor", "Assistant Igor", ["ASSISTANT IGOR (YES, THAT ONE)"], True, "a cheerful lab assistant in a long coat with a lantern, a big grin and a slightly hunched, friendly posture"),
    ("br_kid", "Campfire Kid", ["CAMPFIRE KID"], False, "a little kid in a puffy jacket holding a marshmallow on a stick"),
    ("br_yeti", "Yeti Spotter Yvonne", ["YETI SPOTTER YVONNE"], True, "a mountain spotter in a furry parka with snow goggles and a camera with a giant lens"),
]
HOL_MOMENTS = [
    ("SP-HOL-01", "Next bus: eventually", "HOL-M01 (arrival)", "a lonely bus shelter in thick fog on a pine-forest road at night, a flickering sign, something big crunching through the pines behind it, two eyes in the trees"),
    ("SP-HOL-02", "Painting over the sign", "HOL-M01 (Pinecrook)", "a log-cabin town at night with porch lights, two grunts in grey hoodies painting black ink over a big wooden town sign, townsfolk watching from porches"),
    ("SP-HOL-03", "The Sighting Diner", "HOL-M01 (the diner)", "a 1950s diner whose every wall is covered in framed blurry photos of shapes in the woods, a friendly waitress pouring coffee, a pie case glowing"),
    ("SP-HOL-04", "The Ranger Station", "HOL-M01 (Ranger Hollis)", "a cosy ranger station with maps, a stuffed owl and a coffee pot, a ranger in her sixties in a flannel shirt and ranger hat talking on an old radio"),
    ("SP-HOL-05", "The Trail Seal", "after beating Ranger Hollis", "a hand presenting a round bronze seal medallion with a footprint emblem, pine trees and fog behind"),
    ("SP-HOL-06", "Flashlights on", "HOL-M02 (Whispering Pines)", "a dark pine clearing full of crates of photos, a tall figure in a trench coat covered in dozens of flashlights that all switch on at once"),
    ("SP-HOL-07", "Vacuuming the loch", "HOL-M03 (Morrowby)", "a Scottish-style loch village with fishing boats and gulls, three huge grey machines sucking the fog off the water like vacuum cleaners"),
    ("SP-HOL-08", "A tartan fin", "HOL-M03 (the fog comes back)", "a great soft wall of fog rolling back over a loch, villagers cheering on the shore, a green fin with a tartan pattern breaking the water"),
    ("SP-HOL-09", "Fogg Institute", "HOL-C2 (Professor Fogg)", "a cluttered boathouse lab full of photos of fog, a whiteboard, a delighted older woman scientist in tweed holding up a slightly blurry photo of a fin"),
    ("SP-HOL-10", "The Ripple Seal", "after beating Professor Fogg", "a hand presenting a round bronze seal medallion with a ripple emblem, a misty loch behind"),
    ("SP-HOL-11", "The Silver Bridge", "HOL-M04 (Sage on the bridge)", "dusk on a tall old iron bridge over a gorge with lamps along its rails, red moth-eyes in the girders, a kid in a purple hoodie holding a camera upside down"),
    ("SP-HOL-12", "Totally a weather station", "HOL-M04 (the blueprint)", "the inside of a suspicious hut with a big map of a castle and a blueprint on the table, a trench-coated figure with his back to us, every flashlight on his coat lit"),
    ("SP-HOL-13", "A table for forty", "HOL-C3 (Countess Vesper)", "a huge dusty castle hall with a long table set for forty, one bowl of soup at the far end, a pale elegant countess in a high collar sipping alone"),
    ("SP-HOL-14", "A full table", "HOL-C3 (the dinner)", "the same castle hall full of laughing villagers: a baker passing bread, a little girl in a cape, an old man counting stairs, candles everywhere"),
    ("SP-HOL-15", "The Fang Seal", "after beating Countess Vesper", "a hand presenting a round bronze seal medallion with a fang emblem, candlelight and stained glass behind"),
    ("SP-HOL-16", "Blazing white", "HOL-M05 (floodlights)", "a gothic hill village at midnight blasted with white floodlights on every rooftop aimed at a castle, villagers squinting, a moth bumping a lamp"),
    ("SP-HOL-17", "The Lantern Vault", "HOL-M05 (the vault)", "a round stone room with an old iron lantern holding a dark blue crystal with fog inside, the room staying shadowy, a trench-coated figure reaching for it with shaking hands"),
    ("SP-HOL-18", "Just a log", "HOL-M05 (the Taleshard is stolen)", "a loch shore with the fog thinning away, a wild loch Echo flickering into a blank white sketch with a label on it"),
    ("SP-HOL-19", "A fish sandwich", "after the Taleshard comes home", "morning on a wooden dock, a kid in a purple hoodie sitting with feet over the water eating a fish sandwich, fog on the loch"),
    ("SP-HOL-20", "The last lamp", "HOL lane (Lexa)", "a foggy lane of gas lamps at night, a tall young woman in a long coat standing very still under the last lamp, a grey moth on her glove"),
    ("SP-HOL-21", "The Castle Lab", "HOL-C4 (Dr. Galvani)", "a mad-science tower lab crackling with copper coils, a cheerful scientist in goggles and a lab coat, a little stitched-up Echo warming on the bench"),
    ("SP-HOL-22", "Old Morrow", "HOL-M06 (the dive)", "a drowned town at the bottom of a loch, old street lamps glowing faintly, fish swimming through windows, a tall bell tower, a brass dive bell settling"),
    ("SP-HOL-23", "Sitting in the dark", "HOL-M06 (the Dream Hall)", "a round drowned hall, a lonely man in a trench coat sitting on the floor hugging a glowing blue crystal, all his flashlights dead"),
    ("SP-HOL-24", "The pinecone", "HOL-M06 (the dream)", "a dream made of fog: a little boy at a cabin window at night, outside a small shaggy nervous Echo holding up a pinecone as a gift"),
    ("SP-HOL-25", "One above, one below", "HOL-M06 (the Sovereigns appear)", "above, a tall bat-lord in a high-collared cape with crimson eyes and a castle silhouette; below, through a dark glass floor, a vast octopus-headed sleeper with folded wings, eyes half open"),
    ("SP-HOL-26", "The Mystery Taleshard returns", "HOL-M06 (the shard comes home)", "the hero setting a dark blue crystal into an old iron lantern, the stone vault going beautifully dim, fog curling out"),
    ("SP-HOL-27", "The campfire legend", "Barrow's Rest", "a big campfire under the stars with log benches, an old storyteller with a beard and cocoa, kids and shy Echoes at the edge of the light"),
    ("SP-HOL-28", "The Midnight Masquerade", "HOL-S07 (the Masquerade)", "a candlelit castle ballroom full of masked guests dancing, a countess laughing, a man in a fedora mask, a giant chandelier"),
    ("SP-HOL-29", "The five bells", "the Bell Tower of Old Morrow", "a drowned bell tower with five old bells ringing together, sound rings going down into the dark, a dark green carved stone rising from the water"),
    ("SP-HOL-30", "Before dawn", "Sanguinar's Trial", "a moonlit ballroom with tall windows, a huge shadow pouring down from the rafters into a courtly bat-lord bowing, a clock near dawn"),
    ("SP-HOL-31", "The Dreamer in the Deep", "Cthaloth's Trial", "a dark glass floor with stars drifting in the water below, one vast gold eye opening beneath it, dream shapes of a pie, a fin, a thumb and a pinecone floating around"),
]
BUILDINGS += [(f"BLD-HOL-{60 + i}", mp, label, w, h, w // 2 + 1, look, roof, wall) for i, (mp, label, w, h, look, roof, wall) in enumerate(HOL_BUILDINGS)]
NEW_NPCS += [(ids, f"NPC-HOL-{114 + i}", name, battles, look) for i, (ids, name, _sp, battles, look) in enumerate(HOL_NEW)]
MOMENTS += HOL_MOMENTS
EXISTING_NPCS += [(ids, _HEX[k], who[0].title()) for ids, k, who in HOL_EXISTING]
EXISTING_NPCS += [(ids, aid, {"NPC-PRO-001": "Sage", "NPC-PRO-005": "Lexa", "NPC-PRO-008": "Redactor Grunt"}[aid]) for ids, aid in HOL_PRO.items()]


# Interlude III and the Grand Anthology finale (game/js/interludes3.js, game/js/anthology.js)
FIN_MOMENTS = [
    ("SP-PRO-21", "Six lights at the Rift Gate", "PRO-M08", "night at a tall stone arch carved with seven tail feathers at the edge of a cosy village: six small glowing creatures (pink, red, black-and-white, gold, green, dark blue) rise out of a child's bag into the air; an old baker, a scatterbrained professor and a kid in a purple hoodie stare up"),
    ("SP-PRO-22", "The Editor takes the Taleshards", "PRO-M08", "a tall thin figure in an immaculate white suit and a blank paper mask raises a giant glowing red fountain pen; six coloured beams of light bend toward its nib out of a white void, six glowing crystal shards flying into his gloved hand"),
    ("SP-PRO-23", "The Cutting Room", "PRO-M08", "a vast dim room whose floor is giant white pages, film strips and paper ribbons hanging from a dark ceiling, six doorways branching off a central reel of film, a kid in a purple hoodie and a young hero standing small in the middle"),
    ("SP-PRO-24", "Erazor in chains", "PRO-M10", "a huge pink-and-grey eraser beast crouched in ribbons of red ink chains, everything behind it erased to blank white, crumbs swirling around it like snow, a white-suited masked man beside it holding a red pen"),
    ("SP-PRO-25", "The chains break", "PRO-M10", "the red ink chains on a huge pink-and-grey eraser beast snap apart in a burst of red droplets; the beast rises to full height with its eyes clear and calm, rubbing out the broken chains as they fall"),
    ("SP-PRO-26", "Dawn at the bakery", "PRO-M10 end", "dawn over a cosy village bakery, warm orange light, an old baker, a professor hugging a big living book, a kid in a purple hoodie and a shy figure in a grey hood sitting on the step together, six glowing shards safe in a case"),
    ("SP-PRO-27", "The bookends open", "PRO-M11", "two giant stone bookends sliding apart at the top of a white road in a blank white void; beyond them a tower shaped like a giant standing book with seven coloured bands on its spine; a kid in a purple hoodie steps aside grinning"),
    ("SP-PRO-28", "Lexa on the Top Page", "PRO-M19", "a round room at the top of a tower whose walls are huge open book pages, the sky above; a tall calm young woman in a long grey coat turns from looking down at six coloured floating islands far below"),
    ("SP-PRO-29", "The grey coat", "PRO-M19", "the tall young woman takes off her long grey coat and drapes it over the shoulders of a teary kid in a purple hoodie; both trying very hard not to cry; open book-page walls and evening sky behind"),
    ("SP-PRO-30", "Into the Hall of Stories", "PRO-M19 end", "a giant glowing book opens in a golden hall; a young hero and a team of creatures are being drawn onto its page in ink lines, then filling with colour, the page starting to turn"),
    ("SP-PRO-31", "The Editor returns", "PRO-M21", "a stormy night at the top of a book-shaped tower, every light red; white paper strips swirling in; a man in a torn white suit steps out, his blank paper mask cracked down the middle, his red pen glowing brighter than ever"),
    ("SP-PRO-32", "The beam", "PRO-M21", "a man in a torn white suit stabs a giant red pen into the floor of a tower top; a pillar of red light bursts straight up through the storm clouds; a kid in a purple hoodie and a woman in grey shield their eyes"),
    ("SP-PRO-33", "The Midnight Marquee rises", "PRO-M21", "storm clouds tearing open like paper; behind them under a huge red moon, a cluster of floating islands with swaying rope bridges and, on the highest, a tall old movie palace whose marquee sign is lighting up bulb by bulb: NOW SHOWING"),
    ("SP-PRO-34", "The Night Ferry", "PRO-M21", "a ghostly airship with tattered sails and glowing green lanterns sailing out of the clouds and docking against the open wall of a tower top at night, a worn red-edged paper ticket held up in the foreground"),
]
MOMENTS += FIN_MOMENTS

# the Midnight Marquee and the true ending (marquee.js .. marquee4.js)
MAR_MOMENTS = [
    ("SP-MAR-01", "The Night Ferry arrives", "MAR-M01", "midnight fog on a long wooden dock; an old airship with a patched red velvet balloon and glowing red lamps slides out of storm clouds; a gangplank drops toward a young hero holding up a paper ticket"),
    ("SP-MAR-02", "The Marquee islands", "MAR-M01", "view from an airship deck breaking through clouds: a huge low red moon over floating islands, each a different spooky movie set (a lakeside camp, a suburb, a carnival, a mall, a cornfield), a grand movie-palace lobby glowing in the middle; a kid in a purple hoodie gripping the rail in awe"),
    ("SP-MAR-03", "Coming soon: THE END", "MAR-M03", "a giant cinema screen in a red-and-gold lobby showing a figure in a long coat inside a projection booth, lit from behind by a blinding beam, his mask made of a film reel with one empty frame for a face"),
    ("SP-MAR-04", "Lights out at camp", "MAR-M02", "a dark summer camp by an ink-black lake, cabins with dark windows; a huge bear-like shape in a cracked goalie mask between the pine trees; a flashlight beam hits a young hero holding a small lantern"),
    ("SP-MAR-05", "A marshmallow for the bear", "MAR-C1", "a campfire bursting from pencil-sketch lines into warm orange colour; a huge bear in a cracked goalie mask sitting gently on a log holding a marshmallow stick; a tough camp counselor in a ranger hat and a young hero beside it, dawn turning the sky pink"),
    ("SP-MAR-06", "The tea party", "MAR-C2", "a blank white pencil-sketch nursery; a tiny rag doll creature holds up a sketched teacup; a stiff elegant lady in lace with a fan kneels to take it while dozens of porcelain dolls peek around the doorframe"),
    ("SP-MAR-07", "The hair clip", "MAR-C3", "an old stone well in a misty field at night; a gentle ghostly creature with long wet hair over its face holds out a tangle of videotape ribbon; a skinny man in big glasses and a patched cardigan hides behind a young hero"),
    ("SP-MAR-08", "The checkout", "MAR-C4", "a dim shopping mall; a blank white sketched checkout counter fills with colour under a lantern's light; a kid in a purple hoodie stands on the counter surrounded by shuffling zombie-bunny creatures holding coupons; a woman in a hard hat and a pocket vest"),
    ("SP-MAR-09", "The Booth", "MAR-M06", "a round dark projection booth, a giant clattering projector shooting a beam out of a window down through clouds; film reels spinning on the walls; a man in a long coat and a film-reel mask splicing film with a giant red pen"),
    ("SP-MAR-10", "The mask falls", "MAR-M06", "a cracked film-reel mask falling in two pieces to the floor of a projection booth; a long-armed faceless shadow letting go of a kneeling man's shoulder; underneath the mask a tired old man with grey stubble staring at his own hands"),
    ("SP-MAR-11", "Two old friends", "MAR-M07", "a grand red-carpet lobby by an airship dock; a short round old baker in a flour-dusted apron hugs a tall thin old man in a long coat; flour everywhere; a lady at a ticket booth dabbing her eyes"),
    ("SP-MAR-12", "Hush", "MAR-M07", "a pitch-dark empty room lit only by a lantern held by an old man, a baker and a young hero together; in the middle an old rotary phone, and beside it a small owl chick with a long drooping white ghost face and a curly phone-cord tail, holding the receiver in one claw"),
    ("SP-MAR-13", "The Tower roof", "MAR-M08", "the windy roof of a tall projection tower under an enormous red moon; a blood-red crystal floating above a pedestal, wrapped in a long-armed shadow wearing many masks; at the far edge a brave doe-like creature in a torn jacket with a glowing lantern hanging from its antlers"),
    ("SP-MAR-14", "Sunrise", "MAR-M08", "the first sunrise over floating cloud islands, pink and gold light spilling across them; a long-armed shadow creature sitting down at the edge of a tower roof letting go of a red crystal that floats toward a young hero"),
    ("SP-MAR-15", "The Final Girl's Pact", "MAR-T1", "a red-carpet lobby at dawn; a brave doe-like creature with a lantern on its antlers bows its head to a young hero holding up a small lantern; the two flames glow as one, gold writing appearing on an open book between them"),
    ("SP-MAR-16", "Roll credits", "MAR-T2", "a projection booth filled with warm soft light; a tall long-armed shadow creature whose many masks have stopped changing, showing a plain tired shadowy face that is almost smiling; an old man and a small ghost-faced owl chick watching from the projector"),
    ("SP-MAR-17", "The hill above the village", "MAR-M09", "night on a grassy hill above a cosy village; a picnic blanket and a basket of bread rolls; an old baker, a tall old man with a small owl chick on his shoulder, a scatterbrained professor, a kid in a purple hoodie and a calm young woman in a grey coat, all looking at a glowing book floating open"),
    ("SP-MAR-18", "Quillion", "MAR-M09", "ink rising off the last page of a glowing open book into a vast gentle feathered serpent-bird made of book pages and ink, a giant quill for a crest and seven coloured tail feathers, coiling above a hill under the stars; small figures looking up"),
    ("SP-MAR-19", "Every story gets its ending", "MAR-M09", "a sunrise montage of floating spooky islands made happy: a masked bear roasting a perfect marshmallow, a lace-dressed lady playing tea party on the floor with dolls, a mall's grand opening with bunny creatures, a doe-like creature's lantern catching the sun on a tower roof while a shadow creature rests"),
    ("SP-MAR-20", "Plot twist!", "MAR-M09", "a group photo on a hill at night, flash going off: an old baker, an old man in a long coat, a small ghost-faced owl chick on a young hero's head, a small round starter creature leaping up, a kid in a purple hoodie holding up a phone, a calm young woman in grey almost smiling, a page-and-ink serpent-bird curled around them all"),
]
MOMENTS += MAR_MOMENTS

# Paragon Eggs and hatching (eggs.js, eggs2.js, eggs3.js)
EGG_ART = [
    # (id, egg name, realm, look) -> assets/eggs/<id>_<slug>.png ; the game draws the egg procedurally until the file lands
    ("EGG-SAK-01", "Starbead Egg", "SAK", "a warm orange egg that glows softly from inside, with one small red five-point star shining through the shell near the top and faint cherry-blossom petal shapes in the shell"),
    ("EGG-CAP-01", "Cindrel Egg", "CAP", "a red-gold egg with a curling flame pattern in bright gold lines, the top warmer and brighter, like an ember that never goes out, a few tiny sparks floating around it"),
    ("EGG-CAP-02", "Calmlet Egg", "CAP", "a soft mint-green egg with gentle wavy calm lines around it like ripples on a pond, sleeping peacefully, one tiny hairline dent where something inside once bumped it"),
    ("EGG-TOO-01", "Doodlet Egg", "TOO", "a cream paper-white egg covered in loose black pencil scribbles and sketch lines, one little stick-wing doodle on the side, drawn in the thick bouncy ink outline of an old cartoon"),
    ("EGG-PAN-01", "Quetzlet Egg", "PAN", "a jade-green egg with a gold mosaic band of tiny tiles around its middle and six small coloured feather shapes (grey, white, black, red-crowned white, gold, violet) set into the band"),
    ("EGG-RES-01", "Bitling Egg", "RES", "a chunky pixel-art egg made of big visible square pixels, teal and magenta with a little blinking 8-bit cursor on the shell, like a sprite from an old game cartridge"),
    ("EGG-HOL-01", "Kaijuvi Egg", "HOL", "a big heavy grey-and-blue speckled egg with three tiny spiky ridges along its back, a faint blue glow from the speckles, and a small scuff on the bottom from rolling about"),
    ("EGG-MAR-01", "Finlet Egg", "MAR", "a storm-grey speckled egg with a small fin-shaped ridge on top, faint white-blue lightning glow inside the shell, a few wisps of cloud curling around its base"),
]
EGG_FX = [
    ("EGG-FX-01", "Hatching: crack frames", "4 frames side by side, each 512 x 512 (sheet 2048 x 512), of ONE plain neutral pale egg shape (no pattern, the game tints and overlays it): 1 a single thin crack, 2 three cracks spreading, 3 a big zigzag crack with light shining through, 4 the top of the shell lifting off with bright light pouring out. Only the cracks and light, on a transparent background", "2048 x 512"),
    ("EGG-FX-02", "Hatching: light burst", "one bright soft white-gold burst of light with long thin rays and a few floating sparkles and tiny shell pieces flying outward, centered, on a transparent background", "1024 x 1024"),
    ("EGG-UI-01", "Egg icon (bag and Paragon Notes)", "one small generic pale egg with a soft shine and a tiny gold star sticker on it, centered, on a transparent background, readable at 48 x 48", "256 x 256"),
]
EGG_NEW = [
    ("eg_fumiko", "NPC-SAK-200", "Grandma Fumiko", False, "a tiny, sprightly old woman with white hair in a bun held by a cherry-blossom pin, a pink-and-plum kimono with a short apron, a wooden cane and a little notebook of clues; she does heroic poses and her back cracks"),
    ("eg_ember", "NPC-CAP-169", "Ember Okafor", False, "a retired hero in her forties with short natural hair, a faded red-gold flight jacket with a phoenix patch, a scarf, warm sad eyes; she holds a big egg wrapped in a blanket"),
    ("eg_serene", "NPC-CAP-170", "Dr. Mira Serene", False, "a soft-spoken scientist with a long white lab coat over a mint-green sweater, round glasses, hair in a calm low bun, a clipboard held against her chest, a finger always near her lips (shh)"),
    ("eg_gangs", "NPC-CAP-171", "Street Tough", False, "a loud teenage street tough in a sleeveless denim jacket covered in patches, spiky hair, arms crossed, standing in a parking spot like he owns it"),
    ("eg_bully", "NPC-CAP-172", "Rooftop Bully Brad", True, "a big smirking teenage bully in a backwards cap and an oversized sports jersey, chewing gum, cracking his knuckles"),
    ("eg_gavelle", "NPC-CAP-173", "Judge Verity Gavelle", False, "a strict but fair older judge in a black robe with a white lace collar, silver hair in a tight bun, holding a wooden gavel she taps on everything"),
    ("eg_pencilworth", "NPC-TOO-183", "Miss Pencilworth", False, "a tiny old animator lady in a black beret and a paint-smudged smock over a striped shirt, a pencil worn down to a stub behind one ear, drawn in thick bouncy cartoon ink lines"),
    ("eg_shoreham", "NPC-MAR-100", "Mayor Shoreham", False, "a cheerful beach-town mayor in a loud yellow Hawaiian shirt, a white sun hat, blue shorts, a mayor's sash, a huge forced smile, pointing AWAY from the sea"),
    ("eg_marlo", "NPC-MAR-101", "Lifeguard Marlo Pike", False, "a no-nonsense lifeguard in a red lifeguard swimsuit-top and white shorts, mirrored sunglasses, a whistle on a cord, a red rescue float under one arm"),
    ("eg_mullins", "NPC-MAR-102", "Gaffer Mullins", False, "a weathered old fisherman with a white beard, a yellow rain hat and slicker over a navy sweater, rubber boots, a coil of rope and a small barrel on his shoulder"),
    ("th_kai", "NPC-MAR-103", "Cloud Surfer Kai", True, "a laid-back surfer with sun-bleached blond hair, a teal rash guard and orange board shorts, carrying a surfboard with a cloud painted on it"),
    ("th_vera", "NPC-MAR-104", "Beach Volley Vera", True, "a sporty beach volleyball player in a white tank top, red visor and blue shorts, auburn ponytail, a volleyball under her arm"),
]
NEW_NPCS += [(ids, nid, name, battles, look) for ids, nid, name, battles, look in EGG_NEW]
EGG_MOMENTS = [
    ("SP-EGG-01", "The wish", "SAK-P", "night over a small village of cherry trees and wind chimes; seven glowing orange beads spin in a ring above an old stone wishing well; high above, a huge long green sky dragon coils through gathering clouds, too big to see all of it; a tiny old woman with a cane and a young hero look up, one small light drifting down toward them"),
    ("SP-EGG-02", "Five beacons", "CAP-P", "night over a comic-book city by the sea; five old hero towers each burning with a bright beacon fire, their ribbons of flame drawing one giant firebird across the sky; on a rocky lighthouse point a woman in a faded flight jacket holds up a glowing red-gold egg"),
    ("SP-EGG-03", "The quietest room", "CAP-P2", "a dim, perfectly quiet laboratory with padded walls and soft green light; a scientist in a lab coat with a finger to her lips kneels beside a cracked-open containment pod; inside, a mint-green egg glows gently; a young hero standing very still"),
    ("SP-EGG-04", "The finished sketch", "TOO-P", "a tiny cottage full of yellowed animation drawings; an old lady in a beret draws furiously with a pencil stub; the lines on her page lift off as a little cartoon dragon that curls up into a round scribble-covered egg floating above the paper"),
    ("SP-EGG-05", "The feathered mosaic", "PAN-P", "dawn on top of a stepped stone sun pyramid; an old woman in an embroidered shawl sets six coloured feathers into a gold-and-jade mosaic of a feathered serpent; the mosaic shines and the serpent's coils fold into a jade egg with a gold band"),
    ("SP-EGG-06", "Press start", "RES-P", "a cluttered retro game workshop full of old arcade cabinets and cartridges; a woman with headphones slots a glowing cartridge into a chunky old console; pixels pour out of the screen and stack themselves into a big pixel-art egg on the workbench"),
    ("SP-EGG-07", "The stomper", "HOL-P", "night in a round crater whose rocks glow faintly blue; in the middle, a nest of warm stones holds a big grey-and-blue speckled egg with tiny teacup-sized three-toed tracks going round and round it; a small hoofed cryptid creature bolts away; a young hero with a camera peeks over the rim"),
    ("SP-EGG-08", "Eye of the storm", "MAR-P", "inside a huge thunderstorm over a sea of grey clouds; a small white cloud-boat with a lifeguard at the wheel and an old fisherman with barrels; a colossal ancient sky shark with glowing red eyes, crackling with lightning, circles a tiny cloud island where a driftwood nest holds one egg; a young hero holds up a lantern as lightning strikes it white-blue"),
]
MOMENTS += EGG_MOMENTS

# ---------------------------------------------------------------------------------------------
# The Depths and the Myths (game/js/depths*.js, myths.js; story/11_DEPTHS_AND_MYTHS.md)
# Every Depths place has its own 4x4 kit: floor, wall and water tiles plus that place's stairs, switches, gates and chests.
# ---------------------------------------------------------------------------------------------
DEEP_CHARS = ["F", "F2", "W", "~", "~2", "K", "c", "down", "up", "switch_off", "switch_on", "gate", "door", "riddle", "rubble", "chest"]


def deep_cells(floor, wall, water, deco, carpet, stairs, switch, gate, door, riddle, rubble, chest):
    return [f"{floor}, plain", f"the same {floor} with a small variation (a crack, a scuff, a few specks)",
            f"a solid {wall}, seen from above so it reads as a wall block",
            f"{water}", f"the same {water.split(',')[0]}, shifted a little (2nd animation frame)",
            f"{deco} (a solid decoration block nobody can walk through)", f"{carpet}",
            f"{stairs} going DOWN (dark steps sinking toward the bottom of the cell)", f"{stairs} going UP (steps rising toward the top of the cell)",
            f"{switch}, OFF", f"the same {switch.split(',')[0]}, ON and glowing",
            f"{gate}, shut", f"{door} with a big keyhole, shut", f"{riddle}", f"{rubble} blocking the way (a strong Echo can smash it)", f"{chest}, shut"]


DEEP_KITS = [
    ("TILE-DEEP-SAK-01", "Depths: Kizuna Broadcast Tower kit", "SAK", "grey office carpet tiles", deep_cells(
        "grey office carpet tile", "concrete wall with a strip of neon light", "a puddle of spilled coffee with a wobbling reflection", "a rack of old TV monitors showing static",
        "a red cable-run strip on the floor", "a metal service stair", "a big studio lever with a red handle", "a steel blast shutter", "a door marked STAFF ONLY",
        "a TV screen on a stand showing a quiz question mark", "a heap of fallen studio lights and cables", "a silver equipment flight case")),
    ("TILE-DEEP-SAK-02", "Depths: the Rerun Archive kit", "SAK", "dusty film-vault floor", deep_cells(
        "dusty dark-red vault floorboard", "shelf of stacked film canisters", "a pool of glowing TV static", "a tall cabinet of video tapes",
        "a worn red cinema carpet strip", "a narrow archive stair", "a big channel dial on a pedestal", "a curtain of tangled tape ribbon", "an archive door with a numbered plate",
        "an old television on a stand showing a test card", "a fallen stack of tape boxes", "a battered steel film can trunk")),
    ("TILE-DEEP-SAK-03", "Depths: Skull Cove Grotto kit", "SAK", "wet sea-cave sand", deep_cells(
        "wet sea-cave sand with shells", "dark sea-cave rock wall with barnacles", "sea water in a cave pool, foam lines", "a big coral and rock pillar",
        "a strip of old ship planks laid as a path", "rough rock steps", "a rusty ship's wheel set into the rock", "a rusted iron portcullis", "a pirate door studded with nails",
        "a carved skull-shaped stone plaque", "a fallen pile of rocks and driftwood", "a pirate treasure chest with iron bands")),
    ("TILE-DEEP-CAP-01", "Depths: the Reject Pile kit", "CAP", "grey print-works concrete floor", deep_cells(
        "grey concrete floor with ink spatters", "a wall of stacked rejected comic pages in bales", "a spreading puddle of red correction ink", "a huge printing press roller",
        "a paper conveyor belt strip", "an iron print-works stair", "a big rubber stamp lever", "a wire cage gate stamped REJECTED", "a steel door with a red APPROVED slot",
        "a speech-bubble sign with a blank question", "a heap of crumpled rejected pages", "a filing crate stamped PROOF")),
    ("TILE-DEEP-CAP-02", "Depths: the Forge kit", "CAP", "black iron foundry floor plates", deep_cells(
        "black iron floor plate with rivets", "a soot-black brick furnace wall", "a channel of glowing orange molten metal", "an anvil on a stone block",
        "a metal grate walkway over embers", "an iron foundry stair", "a big brass burner valve wheel", "red-hot iron bars", "a heavy riveted forge door",
        "a cast-iron plaque with a temperature dial", "a heap of cooled slag", "a soot-covered tool chest")),
    ("TILE-DEEP-CAP-03", "Depths: the Freezer Docks kit", "CAP", "frosted warehouse concrete", deep_cells(
        "frosted concrete floor", "a wall of frozen shipping crates", "slushy icy water with floating ice chunks", "a frozen block of ice with a fish inside",
        "a yellow-striped forklift lane", "a frosty metal stair", "a big red freezer lever", "a frozen roller shutter", "a walk-in freezer door",
        "a frosted control panel with a question on its screen", "a pile of icy crates", "an insulated cold-box crate")),
    ("TILE-DEEP-TOO-01", "Depths: the Rerun Vault kit", "TOO", "a springy film-strip floor", deep_cells(
        "black-and-white film-strip floor tile", "a wall of cartoon reel cans", "a puddle of runny cartoon paint", "a giant cartoon film projector",
        "a red velvet carpet strip with gold edges", "a bouncy cartoon staircase", "a cartoon plunger switch", "a cartoon iron gate with googly-eyed bars", "a round cartoon vault door",
        "a cartoon signboard with a big question mark", "a heap of cartoon junk (anvils, pies, bent springs)", "a cartoon treasure chest")),
    ("TILE-DEEP-TOO-02", "Depths: Base Bucket kit", "TOO", "a polished secret-agent floor", deep_cells(
        "polished secret-agent base floor tile", "a wall of hidden gadget panels", "a puddle of soapy mop water", "a gadget display case",
        "a red spy-carpet runner", "a mop-closet elevator stair", "a big red button on a pedestal", "laser bars (red lines)", "a door with a bucket logo",
        "a spy terminal with a password question", "a heap of broken training-robot parts", "a spy briefcase on the floor")),
    ("TILE-DEEP-TOO-03", "Depths: Fiddlesnoot's Face kit", "TOO", "purple mad-scientist lab floor", deep_cells(
        "purple lab floor tile", "a wall shaped like part of a giant frowning face", "bubbling green lab goo", "a tesla coil",
        "a checkered lab walkway", "a spiral lab stair", "a lab lever with a skull handle", "a gate shaped like gritted teeth", "a door shaped like a nostril",
        "a monitor showing the doctor's frowning face asking a question", "a pile of broken henchbots", "a lab supply crate")),
    ("TILE-DEEP-TOO-04", "Depths: the Scrap Lot kit", "TOO", "cracked studio backlot asphalt", deep_cells(
        "cracked backlot asphalt", "a wall of stacked old cartoon set flats", "an oily rain puddle", "a broken giant cartoon prop",
        "a painted backlot road line", "a scaffold stair", "an old studio light switch box", "a chain-link fence gate", "a prop warehouse door",
        "a director's chair with a script on it", "a heap of old props", "a prop trunk")),
    ("TILE-DEEP-PAN-01", "Depths: the Seven Gates kit", "PAN", "lapis-blue starlit stone floor", deep_cells(
        "lapis-blue stone floor flecked with tiny stars", "a wall of carved blue-and-gold brick", "still black water reflecting stars", "a carved winged guardian statue",
        "a gold mosaic path", "a spiral stone stair", "a bronze star-lamp lever", "a bronze gate with seven rays", "a heavy stone door with a gold star",
        "a clay tablet on a stand with old wedge marks", "a heap of fallen blue bricks", "a gold-banded offering chest")),
    ("TILE-DEEP-PAN-02", "Depths: the Saltdeep kit", "PAN", "white salt-crusted cave floor", deep_cells(
        "white salt-crusted cave floor", "a wall of glittering salt crystal", "salty blue water with white foam", "a pillar of salt",
        "a reed mat path", "salt-cut stone steps", "a brass water-sluice wheel", "a gate of salt crystal", "a reed door bound with rope",
        "a stone tablet with a riddle in wedge marks", "a heap of salt rocks", "a reed basket chest")),
    ("TILE-DEEP-PAN-03", "Depths: Ironpath Forest kit", "PAN", "mossy forest path", deep_cells(
        "mossy forest path", "a wall of huge iron-bark tree trunks", "a forest stream", "a carved wooden totem",
        "a log-plank path", "root steps going down a bank", "a carved stone route-marker you can turn", "a tangle of iron vines", "a wooden gate with a lock",
        "a carved signpost with a riddle", "a fallen log jam", "a woodcarver's chest")),
    ("TILE-DEEP-RES-01", "Depths: the Lag Temple kit", "RES", "chunky 8-bit temple stone", deep_cells(
        "chunky grey 8-bit temple stone", "a 8-bit temple brick wall", "8-bit blue water", "a pixel stone knight statue",
        "a pixel blue carpet runner", "pixel temple stairs", "a pixel lever", "pixel iron bars", "a pixel boss door",
        "a pixel tablet with a question mark", "pixel rubble blocks", "a pixel treasure chest")),
    ("TILE-DEEP-RES-02", "Depths: the Underdeep kit", "RES", "dark blue-grey cave stone", deep_cells(
        "dark blue-grey cave stone with tiny glowing specks", "a cave wall of dark rock", "still dark underground water with pale ripples", "a tall glowing crystal growth",
        "a path of pale flagstones", "a cave stair", "an old bug-kingdom lantern post, unlit", "a sunken stone gate", "a door carved like a bug's shell",
        "a carved mask plaque", "a humming crystal growth", "a moss-covered chest")),
    ("TILE-DEEP-HOL-01", "Depths: the Glint Mine kit", "HOL", "packed brown mine floor with tracks", deep_cells(
        "packed brown mine floor with a strip of mine-cart track", "a mine wall with timber props and silver specks", "an underground puddle", "a mine cart full of silver ore",
        "a neat grey office carpet (the Redactors' Fact-Check Station)", "a timber mine stair", "an old mine signal lever", "a mine gate of wooden bars", "a steel office door with a nameplate",
        "a grey filing cabinet with a form clipped to the lock", "a cave-in of rocks and timbers", "a miner's tin box")),
    ("TILE-DEEP-HOL-02", "Depths: the Loch Below kit", "HOL", "wet dark-green cellar stone", deep_cells(
        "wet dark-green cellar stone", "a damp stone wall with old rope coils", "black loch water with silver ripples", "an old herring barrel",
        "an old wet harbour street cobble", "slick stone steps", "an old iron sluice wheel", "a rusted sluice gate", "an old harbour door with a rusty lock",
        "a weathered stone with old carved letters", "a heap of fallen cellar stones", "a lighthouse keeper's sea chest")),
    ("TILE-DEEP-HOL-03", "Depths: Sublevel Thirteen kit", "HOL", "grey government-office floor tiles", deep_cells(
        "grey government-office floor tile", "a wall of grey filing cabinets marked EXPLAINED", "a puddle under a leaky pipe", "a glass holding pen under a floodlight",
        "a blue corridor carpet strip", "a concrete stair with a yellow handrail", "a floodlight switch box", "a steel roller shutter marked HOLDING", "a steel door with a badge reader",
        "a computer terminal with a question on the screen", "a heap of fallen files and boxes", "a grey lockbox")),
    ("TILE-DEEP-MAR-01", "Depths: the Puzzle Works kit", "MAR", "brass-and-wood clockwork factory floor", deep_cells(
        "brass-and-wood factory floor", "a wall of turning brass gears", "a vat of bright lime-green slime", "a giant wind-up clock",
        "a red-and-white striped carnival walkway", "a clockwork spiral stair", "a big clock to wind (hands pointing anywhere)", "a gear gate", "a door with a giant keyhole and a jester face",
        "a mirror door or a speaker box with a question", "a heap of confetti-covered junk", "a jack-in-the-box chest")),
    ("TILE-DEEP-MAR-02", "Depths: the Old Mesa Mine kit", "MAR", "red-rock mine floor", deep_cells(
        "red-rock mine floor with a mine-cart track", "a red-rock mine wall with pink sugar crystals", "a pool of pink glittery water", "a pink sugar crystal cluster",
        "a mine-cart track", "a timber mine stair", "an old mine bell lever", "a wooden mine gate", "a mine door with a heart painted on it",
        "a sign with a sorting question", "a cave-in of pink sugar rock", "a sack of candy hearts in a crate")),
    ("TILE-DEEP-MAR-03", "Depths: the Cutting Room Floor kit", "MAR", "floor carpeted with old cut film", deep_cells(
        "floor carpeted with tangled strips of old cut film", "a wall of stacked film cans and hanging film strips", "a pool of dark spilled developer liquid", "an old film-editing table",
        "a red carpet strip, frayed", "a narrow stair in the dark", "a film frame on a stand that lights up when played", "a curtain of film strips stitched shut", "a projection-room door",
        "a clapperboard with a question chalked on it", "a hedge-thick tangle of old film", "a film-can chest")),
]
KITS += [k if len(k) == 6 else k + (DEEP_CHARS,) for k in DEEP_KITS]

DEEP_SHEETS = [
    ("OBJ-DEEP-01", "Depths: shared objects", "Cell by cell: 1 an open treasure chest with a soft glow inside; 2 a smooth round healing stone glowing soft green; 3 a small old brass key, glinting; "
     "4 a dark cave mouth in rock, two cells tall (cells 4 and 8 together make one 1 x 2 picture, the cave opening at the bottom); 5 a stone stairway going down into the ground with a little rail, two cells tall (5 and 9); "
     "6 a heavy wooden door in a stone frame with a lamp over it, two cells tall (6 and 10); cells 7, 8 (bottom of the cave), 9 (bottom of the stairs), 10 (bottom of the door), 11, 12, 13, 14, 15, 16: leave 7 and 11 to 16 plain transparent. "
     "All seen from the high top-down 3/4 RPG camera, on transparent backgrounds, no ground."),
    ("OBJ-MYTH-01", "Myth story-stones", "Each cell (1 to 8) is ONE standing story-stone, about as tall as a child, seen from the high top-down 3/4 RPG camera, carved with a glowing round sigil: "
     "1 Sakuraden (pale stone with a cherry-blossom sigil), 2 Capeworth (a stone like a comic panel with a star burst), 3 Toonvale (a bouncy cartoon stone with an ink splash), "
     "4 Pantheos (white marble with a gold laurel), 5 Respawn Reach (a chunky pixel stone with a heart), 6 Hollowmere (a mossy rune stone with a crescent moon), "
     "7 the Midnight Marquee (a dark stone like a film reel with a red star), 8 Quillion (a pale cream stone with a single feather quill). "
     "9 a soft round golden glow, transparent in the middle, the size of a stone (drawn over a stone when its chapter is ready to read); "
     "10 a small bright rune mark (drawn over a stone whose chapter is already told); cells 11 to 16 plain transparent. Transparent backgrounds, no ground."),
]

D3 = "Look: "
DEEP_NEW = [
    # Sakuraden
    ("dp_oto, dp_oto_arc", "NPC-SAK-300", "Oto", False, "the night-shift station manager of the Kizuna Broadcast Tower: a young woman in a mustard-yellow cardigan over a dark top, short black hair under a dark cap, a headset round her neck and a clipboard of programme schedules"),
    ("dp_hiatus_roof, dp_hiatus_host", "NPC-SAK-301", "Hiatus", True, "a soft-spoken Redactor TV host in a grey hooded jacket and a pale grey cap, a test-card badge on the chest, holding an old microphone, tired kind eyes, a little grey and washed-out like a paused screen"),
    ("dp_laughtrack", "NPC-SAK-302", "Grunt Laugh-Track", True, "a Redactor grunt in a grey hoodie and a yellow cap carrying a small tape player that plays canned laughter, grinning too wide"),
    ("dp_mika", "NPC-SAK-303", "Mechanic Mika", False, "a cheerful young mechanic in orange coveralls with the sleeves tied round her waist, dark hair under a navy cap, a big wrench and an oil smudge on her nose"),
    ("dp_kamejii", "NPC-SAK-304", "Old Shieldbearer Kamejii", False, "a very old castle guard with a long white beard, olive lacquered armour worn over a robe, and a round shield shaped like a turtle shell"),
    ("dp_kenta", "NPC-SAK-305", "Kenta", False, "a quiet teenage boy in all black, a black jacket and trousers, messy black hair, hands in his pockets, looking at the floor"),
    ("dp_bilge1, dp_bilge2, dp_bilge3", "NPC-SAK-306", "Bilge Boss Barnaby", True, "a loud cartoon pirate in a blue-and-white striped shirt, a red bandana, ginger hair and beard, a wooden spoon for a sword"),
    # Capeworth
    ("dp_prim_top, dp_prim_plaza", "NPC-CAP-300", "Proofreader Prim", True, "a prim Redactor proofreader in a neat grey suit and a red beret, dark hair in a tight bun, red pencils behind both ears, glasses on a chain"),
    ("dp_sp_dock1, dp_sp_dock2", "NPC-CAP-301", "Sub-Proofer", True, "a Redactor sub-proofer in a grey hoodie with a red cap and a big red pencil, nervous, clutching a style guide"),
    ("dp_dimmer_press", "NPC-CAP-302", "Agent Dimmer", True, "a whispering Redactor agent in a black suit and a dark hat, a dimmer switch on his belt, always half in shadow"),
    ("dp_forgeworth", "NPC-CAP-303", "Dr. Ingot Forgeworth", False, "a huge quiet metallurgist with a dark beard, a brown shirt under a thick leather apron, welding goggles pushed up on his head, a thermometer in his breast pocket"),
    ("dp_clem", "NPC-CAP-304", "Corporal Clem Hartley", False, "a kind old soldier with a white moustache and beard, a navy coat with brass buttons, a red beret and a long knitted scarf he never takes off"),
    ("dp_frosty", "NPC-CAP-305", "Redactor Grunt (Frosty)", True, "a Redactor grunt in a grey hoodie with an icy-blue hood and frost on his eyebrows, shivering"),
    # Toonvale
    ("dp_stet_chair, dp_stet_register, dp_stet_grey, dp_stet_archivist", "NPC-TOO-300", "Supervisor Stet", True, "a stiff Redactor supervisor in a grey suit with a ruler-straight grey tie and a grey hat, grey hair, holding a memo, drawn in thick bouncy cartoon ink lines but with all the colour drained out"),
    ("dp_mop_base, dp_mop", "NPC-TOO-301", "Mister Mop", False, "a cartoon janitor who is secretly a spy: blue overalls, a grey cap, a big brown moustache, a mop he holds like a sword, sunglasses peeking out of a pocket"),
    ("dp_fiddlesnoot", "NPC-TOO-302", "Doctor Fiddlesnoot", True, "a cartoon mad scientist in a white lab coat and a purple top hat, wild green hair, a permanent frown, huge goggles"),
    ("dp_beep", "NPC-TOO-303", "Beep Bolton", False, "an old studio prop robot: a boxy cream-coloured metal body, a little antenna, two round light-bulb eyes, wheels for feet, in old cartoon style"),
    ("dp_marla", "NPC-TOO-304", "Merch Marla", False, "a bubbly studio gift-shop seller with a pink shirt covered in cartoon pins, yellow pigtails and a tray of toys"),
    ("dp_tobias", "NPC-TOO-305", "Toymaker Tobias", False, "a jolly old toymaker with a white beard, a red shirt, navy trousers and a navy cap, little tools in every pocket"),
    ("dp_sid", "NPC-TOO-306", "Silent Sid", False, "a silent-film comic in black-and-white: a black suit, a bowler hat and a tiny moustache, drawn in 1920s cartoon greys"),
    ("dp_ff_hench1, dp_ff_hench2, dp_ff_hench3, dp_ff_hench4", "NPC-TOO-307", "Henchbot", True, "a clunky grey cartoon henchman robot with a dome head, claw hands and a tiny evil-lab logo on its chest"),
    # Pantheos
    ("dp_belit", "NPC-PAN-300", "Tablet-Keeper Belit", False, "a precise old scribe in a lapis-blue wrapped robe with gold trim and a blue headcloth, a clay tablet and a reed stylus in her hands, Mesopotamian-inspired"),
    ("dp_ennu", "NPC-PAN-301", "Star-Reader Ennu", False, "a dreamy young star-reader in a periwinkle-blue robe with little stars sewn on it, dark hair, holding a star chart, looking up"),
    ("dp_vell", "NPC-PAN-302", "Censor Vell", True, "a tidy, lonely Redactor censor in a dark-grey high-collared coat and a dark cap, very straight posture, a black-bar censor stamp in one hand"),
    ("dp_kunle, dp_ip_kunle", "NPC-PAN-303", "Smith Kunle", False, "a big friendly blacksmith with dark skin and a short black beard, a green tunic under a leather apron, an iron hammer over his shoulder, West-African-inspired forest smith"),
    # Respawn Reach
    ("dp_buffering", "NPC-RES-300", "Sir Buffering", True, "a giant stone knight sitting on a throne, frozen mid-yawn, grey armour, a spinning loading-wheel icon floating over its head, chunky 8-bit style"),
    ("dp_lt_dex, dp_ud_miner", "NPC-RES-301", "Knight Dex", True, "a pixel-art temple knight in blue-grey armour and a silver helmet, moving a little late like a laggy sprite"),
    ("dp_wick", "NPC-RES-302", "Lamplighter Wick", False, "a glowing firefly creature-person with a yellow-glowing tail, a dark coat, a pencil behind its ear and a huge roll of map paper, humming"),
    ("dp_tock", "NPC-RES-303", "Chronicler Tock", False, "a clockwork historian in a brass-gold coat with a little clock face on the chest, a quill, ticking between words, 8-bit style"),
    # Hollowmere
    ("dp_verity, dp_verity_office", "NPC-HOL-300", "Agent Verity", True, "a tidy Redactor agent in an ironed grey hoodie, neat grey bun, reading glasses on a chain, a red pen behind her ear and a clipboard she never puts down"),
    ("dp_dash", "NPC-HOL-301", "Dash Huxley", False, "a cryptid-hunting TV host in a giant safari hat, a khaki shirt with many pockets, a big grin, pointing at an invisible camera"),
    ("dp_priya", "NPC-HOL-302", "Priya Natarajan", False, "a calm young camera operator with long black hair, a teal jacket, a big old video camera on her shoulder, dry expression"),
    ("dp_gm_miner, dp_lb_diver", "NPC-HOL-303", "Old Miner Percy", True, "a weathered old miner in a brown flannel shirt, grey trousers and a yellow hard hat with a lamp, a pick over his shoulder"),
    # the Midnight Marquee
    ("dp_hap", "NPC-MAR-300", "Hap Hollister", False, "the last miner of the Old Mesa Mine: a cheerful man in a red shirt and blue overalls, a yellow hard hat with a little heart drawn on it, humming"),
    ("dp_pw_clown, dp_pw_testpilot", "NPC-MAR-301", "Confetti Clown Pip", True, "a sad-happy carnival clown in a white suit with big blue pompoms, a red wig, a yellow cone hat, holding a broom full of confetti"),
    ("dp_cr_usher, dp_cr_projector", "NPC-MAR-302", "Lost Usher Ned Jr.", True, "a young cinema usher in a dark-red uniform with gold buttons and a pillbox cap, holding a dim flashlight"),
]
NEW_NPCS += DEEP_NEW
DEEP_SPEAKERS = {"OTO": "NPC-SAK-300", "HIATUS": "NPC-SAK-301", "GRUNT LAUGH-TRACK": "NPC-SAK-302", "MECHANIC MIKA": "NPC-SAK-303", "OLD SHIELDBEARER KAMEJII": "NPC-SAK-304",
                 "KENTA": "NPC-SAK-305", "BILGE BOSS BARNABY": "NPC-SAK-306", "PRIM": "NPC-CAP-300", "PROOFREADER PRIM": "NPC-CAP-300", "SUB-PROOFER": "NPC-CAP-301",
                 "AGENT DIMMER": "NPC-CAP-302", "FORGEWORTH": "NPC-CAP-303", "DR. INGOT FORGEWORTH": "NPC-CAP-303", "CLEM": "NPC-CAP-304", "CORPORAL CLEM HARTLEY": "NPC-CAP-304",
                 "SUPERVISOR STET": "NPC-TOO-300", "MISTER MOP": "NPC-TOO-301", "AGENT MOP": "NPC-TOO-301", "DOCTOR FIDDLESNOOT": "NPC-TOO-302", "BEEP BOLTON": "NPC-TOO-303",
                 "MERCH MARLA": "NPC-TOO-304", "TOYMAKER TOBIAS": "NPC-TOO-305", "SILENT SID": "NPC-TOO-306", "BELIT": "NPC-PAN-300", "TABLET-KEEPER BELIT": "NPC-PAN-300",
                 "ENNU": "NPC-PAN-301", "VELL": "NPC-PAN-302", "CENSOR VELL": "NPC-PAN-302", "KUNLE": "NPC-PAN-303", "SMITH KUNLE": "NPC-PAN-303", "SIR BUFFERING": "NPC-RES-300",
                 "LAMPLIGHTER WICK": "NPC-RES-302", "CHRONICLER TOCK": "NPC-RES-303", "VERITY": "NPC-HOL-300", "AGENT VERITY": "NPC-HOL-300", "DASH HUXLEY": "NPC-HOL-301",
                 "PRIYA": "NPC-HOL-302", "HAP HOLLISTER": "NPC-MAR-300"}

DEEP_MOMENTS = [
    ("SP-RES-50", "Sir Buffering", "RES-D1", "the bottom of a dark 8-bit temple lit by flickering frames of light; a giant stone knight on a throne, frozen mid-yawn, a spinning loading wheel above its head; a young hero and their creature standing very still, waiting"),
    ("SP-HOL-50", "The Consensus Press", "HOL-D1", "a campfire in a forest clearing burning a flat dull grey; a huge iron rubber stamp hanging over it from a crane; hikers on log benches staring blankly; a tidy woman in a grey hoodie with a clipboard steps into the firelight"),
    ("SP-HOL-51", "Every teller tells it different", "HOL-D1 end", "the same campfire bursting into every colour at once; a cracked iron stamp above it; a tidy woman in a grey hoodie telling a story with her hands, an old storyteller, a man in a safari hat and a calm camerawoman all laughing; a child clapping"),
    ("SP-HOL-52", "The Loch Lady sings", "HOL-D2", "a vast dark sea cave half full of still black water; a gentle long-necked loch creature with three humps rises out of the fog, colour flooding back into her from the nose down; a small figure on the shore holding a brass fog horn"),
    ("SP-HOL-53", "The thing in the dark", "HOL-D3", "a pitch-dark basement room; a nervous man in a trench coat covered in flashlights switches off the last one; two soft gold eyes and huge furry moth wings unfold gently out of the dark around him like a blanket"),
    ("SP-MAR-50", "The Gamewright", "MAR-D1", "a clockwork factory stage with a red curtain opening; on a throne of gears and timers sits a giant puppet creature in a red cloak, clapping slowly; confetti falling; a young hero covered in whipped cream holding a tiny wind-up hamster creature"),
    ("SP-MAR-51", "The Valentine Dance", "MAR-D2", "night by a cornfield fence strung with lights; little masked mole creatures with headlamps hand out candy hearts; a masked mole dances with a scarecrow; a happy miner in a hard hat with a heart on it; an old record player"),
    ("SP-MAR-52", "Snip learns to join", "MAR-D3", "a long low room carpeted with cut film; a tall tired old man in a rumpled white suit kneels and draws a red line joining two film strips; a small dark creature with scissor-shaped ears watches, holding a bundle of film endings; a ghost-faced owl chick on the old man's shoulder"),
]
MOMENTS += DEEP_MOMENTS

# ---------- Site Zero, the secret base past the Pine Barrens (owner 2026-12-01; game/js/sitezero.js) ----------
SZ_KITS = [
    ("TILE-DEEP-HOL-04", "Depths: Site Zero kit", "HOL", "pale grey concrete base floor", deep_cells(
        "pale grey concrete floor with painted yellow hazard lines", "a wall of grey steel panels with rivets and a blinking red light", "a pool of glowing green coolant", "a tall glass specimen tube full of green light",
        "a yellow-and-black hazard stripe walkway", "a steel stair going down with a yellow rail", "a big wall power panel with a lever", "a heavy steel blast door", "a steel security door with a card reader",
        "a security terminal screen showing a question", "a heap of crumpled steel crates", "a grey government footlocker")),
]
KITS += [k + (DEEP_CHARS,) for k in SZ_KITS]
SZ_NEW = [
    ("dp_sz_lorna", "NPC-HOL-304", "Stargazer Lorna", False, "a kind old woman in a blue quilted coat and wool trousers, short white hair, round glasses, a thermos in one hand and a small brass telescope under her arm"),
    ("dp_sz_guard1, dp_sz_guard2, dp_sz_agent", "NPC-HOL-305", "Agent in Grey", True, "a government agent in a plain grey suit and narrow grey tie, black sunglasses even at night, a tiny earpiece, standing very straight"),
    ("dp_sz_pike", "NPC-HOL-306", "Director Halden Pike", True, "a stern older man in a perfect dark charcoal suit, grey hair cut perfectly flat, rimless glasses, holding a big red rubber stamp that says EXPLAINED"),
    ("dp_sz_sci, dp_sz_mech", "NPC-HOL-307", "Site Zero Scientist", True, "a nervous lab scientist in a long white coat over a grey shirt, safety goggles pushed up into messy brown hair, a clipboard covered in redacted lines"),
]
NEW_NPCS += SZ_NEW
SZ_SPEAKERS = {"STARGAZER LORNA": "NPC-HOL-304", "AGENT IN GREY": "NPC-HOL-305", "AGENTS IN GREY": "NPC-HOL-305", "SEARCHLIGHT GUARD GUS": "NPC-HOL-305",
               "SEARCHLIGHT GUARD GWEN": "NPC-HOL-305", "AGENT IN GREY NUMBER 9": "NPC-HOL-305", "DIRECTOR PIKE": "NPC-HOL-306", "LAB SCIENTIST DR. PRIM": "NPC-HOL-307", "HANGAR MECHANIC MOE": "NPC-HOL-307"}
SZ_MOMENTS = [
    ("SP-HOL-54", "Finger to finger", "HOL-D4", "night in a shallow crater of faintly glowing blue rocks in a pine forest; a small wrinkly sand-brown alien with a long neck and huge kind eyes reaches out one glowing pink-orange fingertip; a child reaches back; their fingertips almost touch; a thin green trail in the sky where it fell"),
    ("SP-HOL-55", "Hangar Zero", "HOL-D4", "a vast dim aircraft hangar at night; a silver flying saucer the size of a bus half under a canvas tarp, little green lights blinking around its rim; searchlights crossing through the high windows; a small figure with their Echoes stepping in"),
    ("SP-HOL-56", "The Hunter's fight", "HOL-D4", "a red-lit containment hall with claw marks on the walls; a huge glossy black alien stalker with a long smooth head rears up dripping green; beside a child and their Echoes, a tall half-invisible alien hunter shimmers into view, three red aiming dots on its shoulder"),
    ("SP-HOL-57", "Going home", "HOL-D4 end", "night over the crater in the pine barrens; a seed-pod shaped ship glowing soft orange hovers silently above; long-necked aliens with glowing fingertips wave from its open door; a little beacon made of a radio dial, a music box and a shiny pie tin shines a beam up; an old woman with a thermos waves both arms; a child waves goodbye"),
    ("SP-HOL-58", "Abduction Night", "HOL-D6", "night over a log farmhouse in the pine barrens; a huge silver saucer with colored lights hovers over the yard and a green tractor beam lifts a small horse-headed bat-winged creature off the ground; a child and their Echoes stand in the beam's edge; faces of many kids pressed to the farmhouse windows; red eyes watching from a distant bridge"),
]
MOMENTS += SZ_MOMENTS


def build(G):
    add, f1, slug = G["add"], G["f1"], G["slug"]
    BASE, BASE_SCENE, WALK_1, PORTRAIT_1, BATTLE_1, ORIGINAL_NPC = (G[k] for k in ("BASE", "BASE_SCENE", "WALK_1", "PORTRAIT_1", "BATTLE_1", "ORIGINAL_NPC"))
    REALM_STYLE, REALM = G["REALM_STYLE"], G["REALM"]
    FRAME_W, FRAME_H, PORTRAIT, BATTLE_W, BATTLE_H, SCREEN = (G[k] for k in ("FRAME_W", "FRAME_H", "PORTRAIT", "BATTLE_W", "BATTLE_H", "SCREEN"))
    S = "0"
    style = lambda c: f"Realm: {REALM[c]['name']} ({REALM_STYLE[c]}). Realm colors: {REALM[c]['palette']}."

    # tiles
    for kid, title, code, ground, cells, chars in KITS:
        add(S, kid, title, kit_text(G, style(code), ground, cells),
            [f1(kid, "tileset", code, title, "4 x 4 cells of 128 x 128 (sheet 512 x 512)", f"assets/tiles/{kid}.png")],
            realm=code, group="A. Tile kits (every map tile in the game)",
            note="Map chars, cell by cell: " + " ".join(f"{i}=`{c}`" for i, c in enumerate(chars, 1)) + ". The game swaps its drawn tiles for these the moment the file lands.")
    add(S, STATUES[0], STATUES[1], f"{G['BASE']} {GRID_NOTE} {STATUES[2]} {style('SAK')} {MAGENTA_OK}",
        [f1(STATUES[0], "props", "SAK", STATUES[1], "4 x 4 cells of 128 x 128 (sheet 512 x 512)", f"assets/objects/{STATUES[0]}.png")],
        realm="SAK", group="A. Tile kits (every map tile in the game)", note="Used by the Twelve Stones shrine, hidden-item sparkles and the dojo sandbags.")

    # buildings and objects
    for bid, mp, label, w, h, door, look, roof, wall in BUILDINGS:
        code = bid.split("-")[1]
        dtxt = (f"The front door is in the BOTTOM row of the building, in tile column {door} of {w} counting from the left, and opens straight toward the viewer."
                if door else "It has no door on this side.")
        shape = {"SAK": "a sweeping curved Japanese-style tiled roof", "CAP": "a bold comic-book city roofline (flat roofs, cornices, water tanks or a spire, thick ink outlines and Ben-Day dot shading)", "TOO": "a bouncy cartoon roofline with thick ink outlines (walls and roofs bend a little, like rubber-hose animation; black-and-white towns stay in greys)", "PAN": "a roof in the style of its own district (marble and terracotta, flat mud-brick, steep timber with snow, upturned tiled eaves, thatch, or flat stone), always respectful and with no idols or sacred symbols", "RES": "a chunky retro video-game roofline (pixel-block edges, bright flat colors, a little 8-bit glow, sometimes a floating coin or checkpoint flag on top)", "HOL": "a steep, mossy, slightly crooked storybook roofline (log-cabin shingles, slate or gothic spires, a little fog clinging to the eaves, warm lamplit windows)"}.get(code, "a storybook pitched roof")
        add(S, bid, f"{label} (building, {w} x {h} tiles)",
            f"{BASE} One single building, alone, seen from the classic high top-down 3/4 RPG town camera (you see the roof from above and the front wall). "
            f"The picture's shape is exactly {w} wide by {h} tall (one map tile = one square; imagine a {w} x {h} grid of squares). The building fills the picture edge to edge "
            f"left to right, the roof at the top, the front wall reaching the very bottom edge (no ground, no shadow, nothing outside the building). {dtxt} "
            f"It is {look}, with {shape} in {roof} and walls in {wall}. Any sign or plaque is BLANK (the game writes the name). {style(code)}",
            [f1(bid, "building", code, label, f"{w*128} x {h*128} ({w} x {h} tile footprint)", f"assets/buildings/{bid}_{slug(label)}.png")],
            realm=code, group="B. Buildings and map objects", note=f"Placed on map `{mp}`.")
    for oid, title, w, h, desc in OBJECTS:
        code = "SAK" if "SAK" in oid else "PRO"
        add(S, oid, f"{title} ({w} x {h} tiles)",
            f"{BASE} One single map object, alone, seen from the high top-down 3/4 RPG camera: {desc}. The picture's shape is exactly {w} wide by {h} tall "
            f"(one map tile = one square). The object stands with its base on the bottom edge of the picture and fills the width. No ground, no shadow. {style(code)}",
            [f1(oid, "props", code, title, f"{w*128} x {h*128}", f"assets/objects/{oid}_{slug(title)}.png")], realm=code, group="B. Buildings and map objects")

    # people
    for ids, nid, name, battles, look in NEW_NPCS:
        body = f"Character: {name}. Look: {look}."
        if npc_designs.UNIQUE_RULE[:40] not in body:
            body += " " + npc_designs.UNIQUE_RULE  # every person is one of a kind (tools/npc_designs.py)
        code = nid.split("-")[1]
        base_dir = {"SAK": "assets/npcs/sakuraden", "CAP": "assets/npcs/capeworth", "TOO": "assets/npcs/toonvale", "PAN": "assets/npcs/pantheos", "RES": "assets/npcs/respawn", "HOL": "assets/npcs/hollowmere", "MAR": "assets/npcs/marquee"}.get(code, "assets/npcs/prologue")
        add(S, nid + "-W", f"{name}: walking sheet", f"{BASE} {WALK_1} {body} {style(code)} {ORIGINAL_NPC}",
            [f1(nid + "-W", "npc_walk", code, name, f"{FRAME_W*3} x {FRAME_H*3} (9 frames of {FRAME_W} x {FRAME_H})", f"{base_dir}/{nid}-W_{slug(name)}.png")],
            realm=code, group="C. People in the game who had no prompt yet", note=f"Game NPC id: {ids}.")
        add(S, nid + "-P", f"{name}: portrait", f"{BASE} {PORTRAIT_1} {body} Match the walking sheet {nid}-W. {style(code)}",
            [f1(nid + "-P", "npc_portrait", code, name, f"{PORTRAIT} x {PORTRAIT}", f"{base_dir}/{nid}-P_{slug(name)}.png")],
            realm=code, group="C. People in the game who had no prompt yet")
        if battles:
            add(S, nid + "-B", f"{name}: battle sprite", f"{BASE} {BATTLE_1} {body} Match the walking sheet {nid}-W. {style(code)}",
                [f1(nid + "-B", "npc_battle", code, name, f"{BATTLE_W} x {BATTLE_H}", f"{base_dir}/{nid}-B_{slug(name)}.png")],
                realm=code, group="C. People in the game who had no prompt yet")

    # story moments
    for sid, title, when, pic in MOMENTS:
        if "_LOOK}" in pic:  # the Library-Lab attack shares its looks with the opening panels (build_world_art.py)
            pic = pic.format(**{k: G[k] for k in ("PROF_INKWELL_LOOK", "LAB_DEBRIS_LOOK", "EDITOR_PEN_STAFF_LOOK", "EDITOR_PEN_SLASH_LOOK")})
        add(S, sid, title,
            f"{BASE_SCENE} Full-screen story moment for a cutscene, 1920 x 1080 (16:9 wide), dramatic camera angle and strong lighting, like a key frame from an anime "
            f"opening but in the game's pixel art. Characters and creatures may appear. Keep the bottom quarter of the picture calmer (the dialogue box covers it). {pic}.",
            [f1(sid, "story_moment", sid.split("-")[1], title, SCREEN, f"assets/story/{sid}_{slug(title)}.png")],
            realm=sid.split("-")[1], group="D. Big story moments", note=f"Shown during: {when}.")

    # Paragon Eggs and hatching
    for eid, name, code, look in EGG_ART:
        add(S, eid, name,
            f"{BASE} One single egg, alone, centered, standing upright, on a transparent background (no ground, no shadow, nothing else). The egg fills about 80% of the picture's height. "
            f"It is {look}. A Paragon Egg: a little magical, clearly special, cute rather than scary. {style(code)}",
            [f1(eid, "egg", code, name, "512 x 512", f"assets/eggs/{eid}_{slug(name)}.png")],
            realm=code, group="E. Paragon Eggs and hatching", note="Shown in the hatching scene and the Paragon Notes. The game draws a stand-in egg until this lands.")
    for did, title, desc in DEEP_SHEETS:
        add(S, did, title, f"{BASE} {GRID_NOTE} {desc} {MAGENTA_OK}",
            [f1(did, "props", "ALL", title, "4 x 4 cells of 128 x 128 (sheet 512 x 512)", f"assets/objects/{did}.png")],
            realm="ALL", group="F. The Depths and the Myths", note="Used by every Depths place (chests, heal stones, keys, entrances) and by the Myth story-stones.")
    for fid, title, desc, size in EGG_FX:
        add(S, fid, title, f"{BASE} {desc}. Soft, glowing, readable on both a dark night scene and a bright day scene.",
            [f1(fid, "fx", "ALL", title, size, f"assets/eggs/{fid}_{slug(title)}.png")], realm="ALL", group="E. Paragon Eggs and hatching",
            note="Used by the hatching scene for every Paragon Egg (wobble, crack, flash, reveal).")


def intro_lines(G):
    L = ["Everything below is what the game draws **today** (Prologue Village, Sakuraden, Capeworth, Toonvale, Pantheos, Respawn Reach and Hollowmere), in shapes the game can cut up and use the moment the file lands "
         "(the game keeps its drawn stand-ins until then). Make this section first, top to bottom.", "",
         "**People already in Section 3 that the game uses now** (make these from Section 3; the game picks them up by these IDs):", "",
         "| In the game | Art ID | Who |", "|---|---|---|"]
    for ids, aid, who in EXISTING_NPCS:
        L.append(f"| `{ids}` | {aid} | {who} |")
    L += ["", "**Screens and animations already covered by Sections 1 and 8** (the game uses these IDs):", "", "| Screen or moment | Art IDs |", "|---|---|"]
    for what, ids in UI_MAP:
        L.append(f"| {what} | {ids} |")
    L += ["", "**Every creature** (front, back, icon and follower sprites) is in `CREATURE_PROMPTS.md`.", ""]
    return L


def section0_ids():
    ids = {k[0] for k in KITS} | {b[0] for b in BUILDINGS} | {o[0] for o in OBJECTS} | {STATUES[0]} | {d[0] for d in DEEP_SHEETS}
    return ids

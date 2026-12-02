"""Hand-written character designs for NPCs (owner, 2026-12-01: every NPC must have a UNIQUE design that comes from who they are,
never a shared generic body, a recolor or a template). build_world_art.py and ingame_art.py use these instead of the look they
scrape from the story, so the prompts ChatGPT gets describe one specific person: role, personality, body, face and hair, outfit,
props, the silhouette that tells them apart, their own colors, and the pose that shows their personality.

Started with the opening (Prologue Village). Add a realm's cast here as ChatGPT reaches it, and keep story/0N_*.md "Look:" lines
in step with the text below (story/01_PROLOGUE_HUB_AND_FINALE.md has a Look line for every Prologue Village person).
"""

# The rule every NPC prompt carries.
UNIQUE_RULE = ("This is ONE specific person with their OWN design: do not reuse a body, face, hairstyle, outfit or color scheme from any other "
               "Taleborn character, and do not make them a recolor of a generic villager. Their silhouette alone should tell them apart from "
               "everyone else in their realm.")

# name as the generator knows it -> design. Keys: role, personality, body, outfit, props, silhouette, colors, pose.
DESIGNS = {
    # ------------------------------------------------------------------ Prologue Village: the main cast
    "Sage": dict(
        role="the player's rival and best friend, about 11 (any gender; the player can rename them)",
        personality="cocky, fast-talking, all energy, secretly soft-hearted; says 'Plot twist!' and gives everyone nicknames",
        body="wiry and small, always leaning forward mid-motion, warm light-brown skin, a few freckles across the nose, a big lopsided grin",
        outfit="an OVERSIZED royal-purple hoodie with the sleeves shoved up to the elbows and the hood down, ripped-knee faded jeans, scuffed white high-top sneakers with purple laces, a cross-body canvas satchel with the corner of a glowing book peeking out",
        props="a ballpoint pen tucked behind one ear",
        hair="messy dark plum-black hair that sticks straight up at the front in one big cowlick",
        silhouette="a big baggy hoodie on top of skinny legs, the cowlick, the satchel strap across the chest",
        colors="royal purple, faded denim blue, white",
        pose="a finger-gun 'Plot twist!' with a wink, weight on one foot"),
    "Grandpa Wren": dict(
        role="the player's grandfather, the village baker and a retired Echoweaver legend, late sixties",
        personality="big-hearted, warm, full of bread puns, tougher than he looks; calls the player 'sprout'",
        body="tall, broad and barrel-chested with big floury hands, pale rosy skin, red cheeks, a huge bushy white walrus mustache that hides his mouth",
        hair="bald on top with fluffy white tufts over the ears",
        outfit="a flour-dusted cream baker's apron over a mustard-yellow cable-knit sweater with rolled sleeves, brown work trousers, sturdy brown boots, a little enamel bread-loaf pin on the apron strap",
        props="a wooden rolling pin",
        silhouette="the widest person in the village: a round barrel body, the mustache and the apron",
        colors="mustard yellow, flour cream, bread-crust brown",
        pose="holding the rolling pin up like a knight's sword, chin up, mustache bristling"),
    "Professor Odessa Inkwell": dict(
        role="the village scholar who runs the Library-Lab and guards the Everbook, in her forties",
        personality="brilliant, scatterbrained and kind; talks to her bookshelf, shouts 'Footnote!' when she has an idea",
        body="tall and lanky with long arms, deep brown skin, a wide excited smile, ink smudges on her fingers and one on her cheek",
        hair="a huge cloud of black curls piled into a lopsided bun stabbed through with three pencils and a quill",
        outfit="a long ink-blue scholar's coat to the shins, splattered with ink and covered in yellow sticky notes, a cream turtleneck, mustard-and-cream striped stockings, mismatched shoes (one brown, one green)",
        props="round gold-rimmed glasses slipping down her nose, a giant feather quill and an armful of leather books",
        silhouette="tall and thin with a flaring coat, the big bun on top, books hugged to the chest",
        colors="ink blue, sticky-note yellow, cream",
        pose="one finger shooting up for 'Footnote!', books about to topple out of the other arm"),
    "The Editor": dict(
        role="the masked villain who leads the Redactors",
        personality="polite, quiet, sad and chilling; never hurries",
        body="very tall and very thin, perfectly straight posture, no skin showing at all",
        hair="hidden",
        outfit="an immaculate tailored white three-piece suit, long white gloves, white shoes, a smooth mask shaped like a blank sheet of paper with one folded-down corner and only two thin eye slits",
        props="a giant red pen held like a staff, its nib dripping one drop of red ink",
        silhouette="a tall white needle of a figure with the red pen as the only color",
        colors="paper white, correction red, a touch of black in the eye slits",
        pose="hands folded on top of the red pen, head tilted slightly, perfectly still"),
    "Lexa": dict(
        role="the Grand Champion and Sage's older sister, about 20",
        personality="calm, guarded, few words, protective of Sage in a way she never says out loud",
        body="tall and composed, warm light-brown skin like Sage, sharp but kind dark eyes",
        hair="dark plum-black hair in a neat low ponytail, one strand loose",
        outfit="a long charcoal-grey coat to the calves with six small cloth patches on the sleeve (red, blue, yellow, gold, green and grey, one per Realm), a thin purple scarf (the family color), black trousers, dark boots",
        props="none in her hands: they stay in her coat pockets",
        silhouette="a long straight grey column of a coat, hands in pockets",
        colors="charcoal grey, family purple, six small patch colors",
        pose="standing straight with hands in pockets, a rare small nod"),
    "Edmund Blank (unmasked)": dict(
        role="the Editor without his mask: Grandpa Wren's lost partner, in his sixties",
        personality="tired, ashamed, gentle; a good man who made a terrible choice",
        body="gaunt and stooped, pale skin, deep worry lines, tired kind grey eyes",
        hair="neat grey hair, thinning, combed back",
        outfit="the white suit rumpled and creased, tie loosened, gloves off, a small brown-and-cream owl feather pinned to the lapel",
        props="the paper mask held loosely in one hand",
        silhouette="the Editor's tall frame but bent, with the mask hanging at his side",
        colors="off-white, owl-feather brown, grey",
        pose="looking down at the mask in his hand"),
    "Hazel": dict(
        role="Sage and Lexa's mother, at Sage's house",
        personality="cheerful, a born worrier who laughs at her own worrying",
        body="short and round, warm light-brown skin, laugh lines, rosy cheeks",
        hair="a curly dark plum-black bob held back with a big purple hair clip (Sage's hoodie color)",
        outfit="a sage-green knitted cardigan over a flowery gardening apron with dirt on the knees, rolled jeans, green rubber garden clogs",
        props="a garden trowel and a pair of gloves sticking out of the apron pocket",
        silhouette="short and round with a curly bob and a big apron pocket",
        colors="sage green, flower-print pink, family purple",
        pose="one hand on her cheek mid-worry, already laughing"),
    "Redactor Grunt": dict(
        role="the uniform every Redactor henchman wears (each grunt in the game is still a different person under it)",
        personality="silly, not scary",
        body="varies per grunt",
        hair="under the hood",
        outfit="a grey hoodie with a thick black bar printed across the chest, grey cargo pants, a grey face mask over nose and mouth",
        props="an Eraser: a long staff with a pink rubber-eraser tip",
        silhouette="hood up, black chest bar, eraser staff",
        colors="pencil grey, black, eraser pink",
        pose="eraser staff held across the body"),
    # ------------------------------------------------------------------ Prologue Village: townsfolk
    "Old Spine": dict(
        role="the village bookbinder and move tutor at the Bindery",
        personality="dry, precise, secretly funny; 'Stitch it, glue it, press it, done'",
        body="very old, very thin and ruler-straight, pale papery skin, a long white goatee",
        hair="bald and shiny",
        outfit="half-moon reading glasses on a chain, a dark green waistcoat with sleeve garters over a white shirt, a stiff brown leather bookbinder's apron with an awl, needles and spools of red thread in its pockets",
        props="a small brass glue pot with a brush",
        silhouette="a perfectly vertical stick of a man, the longest goatee in the village",
        colors="bottle green, leather brown, thread red",
        pose="standing bolt upright, peering over the half-moon glasses"),
    "Granny Tallow": dict(
        role="the village's oldest storyteller, in a rocking chair outside the Healing Inn",
        personality="dreamy and spooky-sweet; starts every line with 'Back in my day...'",
        body="tiny and hunched, very old, dark brown wrinkled skin, bright clever eyes",
        hair="a silver braid so long it reaches her knees",
        outfit="a patchwork quilt shawl in faded rose, cream and blue wrapped around her whole body, thick woolly socks, soft slippers",
        props="a small brass lantern with a stubby candle, and knitting needles",
        silhouette="a little triangle of quilt with the long braid and the lantern",
        colors="faded quilt rose and blue, candle-wax yellow, silver",
        pose="holding up the lantern as if about to tell a ghost story"),
    "Rory": dict(
        role="a cheerful teenage traveler from another world who stumbled through a crack in the air",
        personality="enthusiastic, generous, never stops moving",
        body="a lean teen, already drawn (RORY-01..03): match the existing Rory art exactly",
        hair="dark brown under the cap",
        outfit="a teal cap, a green vest over a white tee, blue jeans",
        props="an enormous travel backpack",
        silhouette="the enormous backpack",
        colors="teal, green, blue",
        pose="already drawn"),
    "Mrs. Bramble": dict(
        role="the village gossip, in Quill Square by her garden",
        personality="nosy, dramatic, loving; 'You didn't hear it from me, but...'",
        body="plump and middle-aged, pale pink skin, a pointed nose, eyebrows raised high",
        hair="a towering ginger beehive with a sprig of blackberry bramble (leaves and two berries) tucked into it",
        outfit="a rose-pink floral dress, a lavender cardigan, pearl-button earrings, small heeled shoes",
        props="pruning shears she forgets she's holding",
        silhouette="a tall beehive on a round body, one hand always cupped to her mouth",
        colors="rose pink, lavender, ginger orange",
        pose="leaning in with one hand cupped to her mouth to share a secret"),
    "Barter Bea": dict(
        role="the traveling trader with a trade cart at the Rift Gate",
        personality="loud, fair, a born haggler; 'Swapsies! Fair and square!'",
        body="sturdy and broad-shouldered, thirties, deep brown skin, a gap-toothed grin",
        hair="tucked under a tall wrapped headscarf in teal and orange",
        outfit="a patchwork vest with a dozen bulging pockets full of trinkets, rolled-up sleeves, wide orange trousers, walking boots, a stack of jangly bangles on both wrists",
        props="a little brass balance scale held up in one hand",
        silhouette="a tall headwrap above a wide pocket-covered vest",
        colors="teal, sunset orange, brass gold",
        pose="holding up the balance scale with a wink"),
    "Mayor Tuck": dict(
        role="the village mayor, usually by the Fountain",
        personality="pompous but sweet; gives tiny speeches to nobody",
        body="short and egg-shaped with tiny legs, pale skin, enormous rosy cheeks, clean-shaven, a double chin",
        hair="a few combed-over grey strands under the hat",
        outfit="a very tall black top hat that is far too big for him, an ink-blue tailcoat, a wheat-gold mayoral sash (blank, no words), striped trousers, shiny shoes",
        props="a rolled-up speech scroll and a pocket watch on a chain",
        silhouette="an egg with a tower of a top hat",
        colors="ink blue, wheat gold, black",
        pose="one arm raised mid-speech, scroll unrolling to the floor"),
    "Dot": dict(
        role="the Ink Shop clerk",
        personality="crisp, precise, deadpan; ends sentences with 'Full stop.'",
        body="slim and neat, twenties, light skin, a small serious mouth",
        hair="a glossy black blunt bob with perfectly straight bangs, round like a full stop",
        outfit="a crisp white shirt with round black buttons like dots, a navy shop apron with a small ink-bottle pocket, black slacks, polished black shoes, big round black stud earrings",
        props="a receipt pad and a rubber stamp",
        silhouette="a neat rectangle topped by a perfectly round bob",
        colors="black, white, navy",
        pose="stamping a receipt with one decisive thump"),
    "Nurse Comfort": dict(
        role="the nurse who runs the Healing Inn",
        personality="soft, motherly, endlessly patient; 'There, there. The chapter's not over.'",
        body="big, soft and pillowy, sixties, dark brown skin, a gentle wide smile, half-closed kind eyes",
        hair="a round grey-streaked puff under a small rose-pink cap folded like a paper page",
        outfit="a pastel-pink nurse's smock (no cross symbol), a cream quilted cardigan over it, fluffy slippers",
        props="a plump white pillow tucked under one arm and a little cup of warm tea",
        silhouette="a big soft cloud shape, the folded-page cap on top",
        colors="pastel pink, cream, warm brown",
        pose="hugging the pillow with her head tilted kindly"),
    "Fisher Juno": dict(
        role="the angler at the Mill Pond",
        personality="easygoing tall-tale teller; always talking about 'the one that got away'",
        body="lanky young man in his twenties, sun-tanned light skin, freckled shoulders, a lazy smile",
        hair="shaggy sandy-blond hair poking out under the hat",
        outfit="a floppy olive bucket hat stuck full of bright fishing lures, a yellow rain slicker over denim overalls, green rubber waders",
        props="a very long bendy fishing rod",
        silhouette="a long thin figure with an even longer rod",
        colors="slicker yellow, olive green, denim",
        pose="hands spread wide apart: 'it was THIS long'"),
    "Wick": dict(
        role="one of the Story Stones kids, about 8",
        personality="a know-it-all whose 'facts' are always wrong",
        body="small and skinny, light-brown skin, a big confident smile with a missing front tooth",
        hair="tall springy black curls",
        outfit="thick square black glasses that are too big, a tan explorer's vest with far too many pockets and pencils, a striped green tee, shorts, knee socks",
        props="a cardboard tube 'telescope' and a little notebook of 'facts'",
        silhouette="tall curly hair above giant square glasses",
        colors="explorer tan, stripe green, black",
        pose="one finger raised to share a 'Fact:'"),
    "Postie Pell": dict(
        role="the mail carrier who walks Bakery Lane",
        personality="cheerful, accidentally rhymes, then apologizes",
        body="tall and gangly with very long legs, forties, medium-brown skin, bushy sideburns",
        hair="short and black under the cap",
        outfit="an ink-blue mail carrier's jacket with brass buttons, matching shorts, long blue socks, a peaked cap with a little quill feather in the band",
        props="an ENORMOUS overstuffed leather mail satchel bursting with letters, nearly dragging on the ground",
        silhouette="a beanpole leaning sideways under a giant satchel",
        colors="mail blue, brass, satchel tan",
        pose="tipping the cap while the satchel spills letters"),
    "Tansy": dict(
        role="one of the Story Stones kids, about 7",
        personality="very shy and gentle, secretly the bravest",
        body="tiny, pale skin with pink cheeks, big worried eyes",
        hair="long pale-blond hair that falls over one eye",
        outfit="a huge floppy straw sunhat with a white daisy, a pale-yellow dress, a mint-green cardigan with sleeves too long for her hands, red-strap sandals",
        props="a worn plush owl hugged to her chest",
        silhouette="a giant sunhat on a very small body",
        colors="pale yellow, mint green, straw",
        pose="peeking out from under the hat brim, hugging the plush owl"),
    "Pip": dict(
        role="the bossy leader of the Story Stones kids, about 9",
        personality="bossy, loud, sure she's in charge",
        body="short and sturdy, rosy pale skin, a gap-toothed grin, scraped knees",
        hair="short bouncy auburn curls under a paper crown she made herself",
        outfit="a teal tea-towel tied on as a cape, a wheat-gold short-sleeved dungaree dress over a white tee, mismatched knee socks, muddy boots",
        props="a long stick she uses as a royal pointer",
        silhouette="paper crown, cape and hands on hips",
        colors="teal, wheat gold, white",
        pose="hands on hips, pointer stick aimed at you, chin up"),
    "Mr. Marginalia": dict(
        role="the Anthology usher at the Grand Anthology",
        personality="formal and grand, then embarrassed when he sounds scary",
        body="short and round, older, pale skin, a bald shiny head, enormous bristly white eyebrows",
        hair="none, just the eyebrows",
        outfit="a burgundy usher's uniform with gold page-edge trim and two rows of brass buttons, a small burgundy pillbox cap, white gloves",
        props="a long golden ribbon bookmark he holds like a velvet rope",
        silhouette="a short round usher with a pillbox cap and a ribbon rope",
        colors="burgundy, gold, white",
        pose="one hand sweeping out in a grand welcome"),
    "Rowan": dict(
        role="a young would-be Echoweaver, about 10",
        personality="eager, wants to pick all six starters",
        body="small and bouncy, light-brown skin, a huge gap-toothed grin",
        hair="a spiky black ponytail on top of the head",
        outfit="a bright orange windbreaker covered in six homemade cardboard badges, green shorts, scuffed sneakers",
        props="a toy butterfly net and a homemade cardboard Lorebook",
        silhouette="a little figure waving a butterfly net",
        colors="bright orange, grass green, cardboard brown",
        pose="jumping with the net raised high"),
    "Farmer Brisket": dict(
        role="the apple farmer on Orchard Path",
        personality="slow, warm, proud of his apples",
        body="huge and muscular, older, ruddy pale skin, a big bushy ginger beard going grey",
        hair="bald under a frayed straw hat",
        outfit="a red-and-cream plaid shirt with rolled sleeves, faded denim overalls, muddy boots",
        props="a full bushel basket of red apples on one shoulder",
        silhouette="a giant square farmer with a basket on his shoulder",
        colors="plaid red, denim, straw",
        pose="holding out one shiny apple"),
    "Elias": dict(
        role="the Clocktower keeper",
        personality="punctual, a little fussy, kind",
        body="thin and slightly hunched, older, olive skin, a neat grey moustache",
        hair="long grey hair in a low ponytail",
        outfit="a brass jeweller's eye loupe over one eye, a dark brown waistcoat hung with three pocket watches on chains, a cream shirt, brown trousers, a tool belt of tiny screwdrivers",
        props="a giant brass clock key on a ring",
        silhouette="a hunched figure with the big clock key and dangling watch chains",
        colors="brass, chocolate brown, cream",
        pose="checking a pocket watch against the clock"),
    "Anthology Ink Clerk": dict(
        role="the Ink seller in the Grand Anthology lobby",
        personality="polished, upbeat salesperson",
        body="tall and slim, twenties, dark brown skin, a bright smile",
        hair="a neat high-top fade",
        outfit="a burgundy vest with gold trim (Anthology staff colors), a gold bow tie, a crisp white shirt, black trousers",
        props="a silver tray of glowing Ink bottles (plain, fine and gilded)",
        silhouette="tall and slim with the high-top and the tray held up",
        colors="burgundy, gold, Ink blue",
        pose="presenting the tray with a little bow"),
    # ------------------------------------------------------------------ game-only: the two grunts in the opening town fight
    "Grunt Strike": dict(
        role="the first Redactor grunt you battle in the opening town fight",
        personality="a lanky show-off teen who thinks he's very cool; says 'Redacted!'",
        body="tall and gangly teen, pale skin with a sharp grin, long arms",
        hair="spiky bleached hair with black tips (his hood is pushed back so everyone can see it)",
        outfit="the Redactor uniform worn his own way: grey hoodie with the black chest bar and the sleeves rolled up, the grey mask pulled down under his chin, grey cargo pants, bright white sneakers",
        props="a long Eraser staff with a pink rubber tip that he twirls like a baton",
        silhouette="tall and lanky, spiky hair, the staff resting across his shoulders",
        colors="pencil grey, black, eraser pink, bleach blond",
        pose="twirling the eraser staff behind his back with a smug grin"),
    "Grunt Tally": dict(
        role="the second Redactor grunt in the opening town fight",
        personality="a short, greedy page-hoarder who won't give a single page back",
        body="short and round young woman, light-brown skin, big gleeful eyes, a greedy grin",
        hair="two short dark puffs poking out of the hood",
        outfit="the Redactor uniform worn her own way: grey hoodie with the hood UP and round goggles pushed up on it, every pocket stuffed with stolen pages poking out, grey mask, baggy cargo pants tucked into boots, mismatched mittens (one pink, one grey)",
        props="a giant lumpy burlap sack of pages bigger than she is, and a short stubby eraser tucked in her belt",
        silhouette="a tiny round figure dragging a sack twice her size",
        colors="pencil grey, burlap tan, eraser pink",
        pose="hugging the bulging sack and sticking out her tongue"),
}

# Game-only people in the opening that need art IDs of their own (Section 0, "C. People in the game who had no prompt yet").
OPENING_NEW = [
    ("grunt_strike (story: town fight, battle 1)", "NPC-PRO-101", "Grunt Strike", True),
    ("grunt_tally (story: town fight, battle 2)", "NPC-PRO-102", "Grunt Tally", True),
]


FIELDS = ("role", "personality", "body", "hair", "outfit", "props", "silhouette", "colors", "pose")


def _load(table):
    """Turn "role | personality | body | hair | outfit | props | silhouette | colors | pose" strings into design dicts."""
    out = {}
    for name, line in table.items():
        parts = [p.strip() for p in line.split(" | ")]
        if len(parts) != len(FIELDS):
            raise ValueError(f"{name}: expected {len(FIELDS)} fields, got {len(parts)}")
        out[name] = dict(zip(FIELDS, parts))
    return out


import importlib  # noqa: E402

REALM_DESIGNS = {"PRO": DESIGNS}
for _code in ("SAK", "CAP", "TOO", "PAN", "RES", "HOL", "MAR"):
    try:
        _mod = importlib.import_module("npc_designs_" + _code.lower())
    except ImportError:
        continue
    REALM_DESIGNS[_code] = _load(getattr(_mod, _code))

# realm code -> the names designed for that realm (the same name can be a different person in another realm,
# like Pip the Story Stones kid here and Grunt Pip in Sakuraden)
BY_REALM = {code: set(d) for code, d in REALM_DESIGNS.items()}

SECTION0_PEOPLE = {("PRO", name) for _, _, name, _ in OPENING_NEW}


def design_text(name, realm="PRO"):
    """The 'Look and personality' text for a prompt, or None when this person has no hand-written design yet."""
    d = REALM_DESIGNS.get(realm, {}).get(name)
    if not d:
        return None
    parts = [f"{d['role']}. Personality: {d['personality']}", f"Body and face: {d['body']}"]
    if d.get("hair"):
        parts.append(f"Hair: {d['hair']}")
    parts += [f"Outfit: {d['outfit']}", f"Props: {d['props']}", f"Silhouette that sets them apart: {d['silhouette']}",
              f"Their own colors: {d['colors']}", f"Signature pose (battle sprite and portrait): {d['pose']}"]
    return ". ".join(p.rstrip(".") for p in parts) + ". " + UNIQUE_RULE.rstrip(".")  # callers add the final full stop


def look_line(name, realm="PRO"):
    """One short line for the story chapters' 'Look:' notes."""
    d = REALM_DESIGNS[realm][name]
    hair = f"; {d['hair']}" if d.get("hair") and d["hair"] not in ("hidden", "none, just the eyebrows") else ""
    return f"{d['body']}{hair}; {d['outfit']}; {d['props']}. Silhouette: {d['silhouette']}. Colors: {d['colors']}."

# Realms where no NPC uses a shared generic "class" look (no Townsperson/Shopper/Worker sheets are made for them).
NO_SHARED_CLASSES = {"PRO", "SAK", "CAP", "TOO", "PAN", "RES", "HOL", "MAR"}  # every realm: no shared "class" sheets, everyone is one of a kind

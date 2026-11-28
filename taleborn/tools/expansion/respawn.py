"""Respawn Reach (Video Game Realm) expansion: 50 new families.

Every creature is an original animal that riffs on a video game archetype.
Nods describe the archetype in words only.
"""

FAMILIES = [
    # 1. Arcade: the barrel-hurling ape on the girders
    dict(
        line="Barrelump",
        nod="the giant arcade ape who hurls rolling barrels down slanted girders at a jumping carpenter",
        stages=[
            ("Barrelump", "Brawl", "chubby brown baby wombat hugging a tiny wooden keg, standing on a red pixel girder with a little rivet hat"),
            ("Girderwomb", "Brawl/Pixel", "stocky wombat stomping on tilted red steel girders, a keg on each shoulder and pixel sparks at its feet"),
            ("Kegtyrant", "Brawl/Stone", "huge chest-pounding wombat atop a towering girder stack, flinging flaming barrels with 8-bit smoke trails"),
        ],
        evos=["Level 20", "Win 10 battles in Blockton holding 25 Barrel Staves"],
    ),
    # 2. Arcade: the descending rows of pixel aliens
    dict(
        line="Invadink",
        nod="the rows of blocky aliens that march sideways and step down toward the player's cannon",
        stages=[
            ("Invadink", "Pixel", "tiny green pixel squid with four blocky tentacles, hopping side to side in two-frame animation on a black screen"),
            ("Marchquid", "Pixel/Volt", "neon-teal pixel squid leading a row of smaller copies, zigzag laser bolts dropping from its tentacles"),
            ("Swarmsquid", "Pixel/Volt", "magenta pixel squid stepping down a starry CRT screen with a whole formation of squids glowing behind it"),
            ("Mothersquid", "Pixel/Shadow", "giant saucer-shaped pixel squid mothership flashing a mystery score, raining blocky laser zigzags"),
            ("Armadasquid", "Pixel/Shadow", "colossal neon pixel squid emperor filling the whole CRT screen, endless squid fleets marching from its crown"),
        ],
        evos=["Level 16", "Level 32 at night", "Score 30,000 in a Coin-Op City cabinet", "Clear 10 waves in a row with no misses (New Game+ only)"],
    ),
    # 3. Arcade: road-and-river crossing hopper
    dict(
        line="Hopduck",
        nod="the little hopper that must cross a busy highway and a river of drifting logs to reach home",
        stages=[
            ("Hopduck", "Tide", "fluffy yellow pixel duckling hopping across a striped road between tiny blocky cars, one webbed foot raised"),
            ("Logleaper", "Tide/Gale", "lanky orange duck leaping from floating log to floating log, a lily pad hat and pixel water ripples"),
            ("Crossdrake", "Tide/Pixel", "proud teal drake standing in a safe home slot above a neon highway and river, five little ducklings behind it"),
        ],
        evos=["Walk 2,000 steps on Level 1-1 Plains", "Level 34"],
    ),
    # 4. Arcade: the insect fighter boss with the capture beam
    dict(
        line="Beamzing",
        nod="the swooping insect-alien boss of the space shooter that steals the player's fighter with a tractor beam",
        stages=[
            ("Beamzing", "Gale", "small pixel dragonfly in red and blue with glowing compound eyes, diving in a swooping arc"),
            ("Swoopfly", "Gale/Pixel", "bigger dragonfly flying in loop formations with wings of flickering neon segments"),
            ("Captivore", "Gale/Mind", "regal violet dragonfly boss shining a blue tractor-beam cone from its jaws, a captured tiny ship in the beam"),
        ],
        evos=["Level 22", "Level 40 holding a Dual Fighter chip"],
    ),
    # 5. Arcade: the cursing hopper on the pyramid of cubes
    dict(
        line="Snoutle",
        nod="the big-snouted hopper who changes the colors of a cube pyramid and swears in symbols when caught",
        stages=[
            ("Snoutle", "Pixel", "round teal elephant shrew with a huge tube snout hopping on an isometric cube, a tiny @!#? speech bubble"),
            ("Cubesnoot", "Pixel/Mind", "springy teal elephant shrew on top of a color-flipped cube pyramid, glowing cubes and a floating disc beside it"),
            ("Pyramisnoot", "Pixel/Mind", "tall teal elephant shrew crowned with a tiny cube pyramid, every cube flashing a new color as its trumpet snout honks"),
            ("Discsnorkel", "Pixel/Gale", "grand teal elephant shrew riding a spinning rainbow disc high over a vast glowing cube pyramid, a giant @!#? bubble trailing"),
        ],
        evos=["Score 10,000 in Stack Attack", "Level 36", "Level up in the Bonus Basement holding a Spin Disc"],
    ),
    # 6. Arcade: vector ship that splits rocks
    dict(
        line="Vectink",
        nod="the triangle ship of the vector-graphics shooter that splits drifting rocks into smaller and smaller pieces",
        stages=[
            ("Vectink", "Pixel", "tiny wireframe cuttlefish drawn in glowing white vector lines, thrusting a little flame from its mantle"),
            ("Wedgecuttle", "Pixel/Stone", "wedge-shaped wireframe cuttlefish firing dotted beams that crack outlined boulders into halves"),
            ("Hyperspacid", "Pixel/Mind", "huge vector cuttlefish of white and cyan lines blinking in and out of hyperspace among shattered rock outlines"),
        ],
        evos=["Level 24", "Use a Warp Button"],
    ),
    # 7. Arcade: single-stage paddle ball
    dict(
        line="Paddlay",
        nod="the very first two-paddle tennis blip game",
        stages=[
            ("Paddlay", "Pixel", "flat white rectangular manta ray beating a square pixel ball back and forth across a dashed center line"),
            ("Rallyray", "Pixel", "wider white pixel manta ray with paddle-flat fins, returning two square balls at once with a bright blip"),
            ("Spinray", "Pixel/Gale", "white pixel manta ray twisting mid-swing so the square ball curves, dotted spin trails curling off its fin tips"),
            ("Volleyray", "Pixel/Volt", "big glowing manta ray hovering at the net line, fins crackling as it smashes pixel balls into a scoreboard"),
            ("Courtmanta", "Pixel/Volt", "colossal white manta ray filling a whole pixel court, two giant paddle fins framing a blazing 21-0 scoreboard overhead"),
        ],
        evos=["Level 14", "Level up while it knows a Gale-type move", "Level 34", "Win 5 battles in a row in the Bonus Basement"],
    ),
    # 8. Platformer: robot hero who copies bosses' weapons
    dict(
        line="Copikid",
        nod="the little robot hero with an arm cannon who copies the weapon of every robot boss he beats",
        stages=[
            ("Copikid", "Metal", "small orange robot chameleon with one arm ending in a round buster cannon and color-shifting armor panels"),
            ("Blastercham", "Metal/Pixel", "robot chameleon striking a pose, armor flickering through boss color palettes, pellets puffing from its cannon"),
            ("Weaponeon", "Metal/Volt", "armored chameleon with a charging cannon glowing white, eight boss emblems spinning around its curled tail"),
            ("Arsenacham", "Metal/Radiant", "grand robot chameleon in gold-trimmed armor with a giant charge cannon and a ring of copied weapons behind it"),
            ("Omnicham", "Metal/Radiant", "towering final robot chameleon in white-gold armor, every boss weapon fused into one huge prism cannon"),
        ],
        evos=["Level 18", "Level up after earning 4 Respawn Reach Chapter Seals", "Use a Copy Chip (Lv 50+)", "Defeat every Respawn Reach Chapter Master again in New Game+"],
    ),
    # 9. Platformer: the round inhaler that copies powers
    dict(
        line="Puffgulp",
        nod="the round puffball who inhales enemies to copy their powers and floats by puffing up",
        stages=[
            ("Puffgulp", "Gale", "round sky-blue pufferfish with stubby fins and huge sparkling eyes, cheeks puffed full of air"),
            ("Swallowpuff", "Gale/Toon", "sky-blue pufferfish inhaling a swirling vortex of stars, wearing a tiny copied fire crown"),
            ("Copypuffer", "Gale/Pixel", "big floating pufferfish riding a warp star, wearing a rotating set of copied hats from sword to spark"),
        ],
        evos=["Level 18", "Use a Puff Star (Lv 36+)"],
    ),
    # 10. Platformer: spinning marsupial who breaks crates
    dict(
        line="Cratequoll",
        nod="the goofy spinning marsupial who smashes crates and is guarded by a floating magic mask",
        stages=[
            ("Cratequoll", "Brawl", "hyper spotted quoll in a tiny crash helmet, half-buried in broken wooden crates"),
            ("Twistquoll", "Brawl/Gale", "spotted quoll spinning like a tornado through crates, a feathered stone mask floating beside it"),
            ("Vortexquoll", "Brawl/Gale", "muscular quoll in a whirlwind spin smashing crate towers, a glowing masked guardian shielding it"),
        ],
        evos=["Break 100 crates in Blockton", "Level 38 holding 3 Guardian Feathers"],
    ),
    # 11. Indie platformer: climber and her dark reflection (SPLIT)
    dict(
        line="Summitpika",
        nod="the anxious mountain climber whose dark reflection first fights her, then becomes her partner",
        stages=[
            ("Summitpika", "Gale", "tiny pika with a long teal scarf and a backpack, clinging to a pixel cliff ledge, snowflakes drifting"),
            ("Dashpika", "Gale/Pixel", "pika mid air-dash with its scarf flashing from teal to pink, a strawberry pinned on its pack"),
            ("Peakpika", "Gale/Radiant", "brave pika on a summit flag beside a smiling violet twin, both scarves glowing in the sunrise"),
        ],
        evos=["Level 18", "Level 36 with max Bond"],
        split=dict(at=1, method="Level 36 at night holding a Mirror Shard", stages=[
            ("Mirrorpika", "Gale/Shadow", "violet shadow pika with red eyes and a scarf like smoke, dashing through a cracked mirror"),
        ]),
    ),
    # 12. Run-and-gun: rubber-hose cartoon brothers and the devil's contract (SPLIT)
    dict(
        line="Thimblet",
        nod="the 1930s rubber-hose cartoon brother who lost a bet with the devil and must collect soul contracts",
        stages=[
            ("Thimblet", "Toon", "rubber-hose 1930s chipmunk with a thimble on its head, pie-cut eyes and finger-gun pose, grainy film look"),
            ("Fingershot", "Toon/Pixel", "chipmunk running and gunning with glowing finger shots, thimble hat tipped, sepia film grain"),
            ("Bosschip", "Toon/Radiant", "triumphant chipmunk tearing up a stack of contracts, golden thimble crown, jazz notes swirling"),
        ],
        evos=["Level 20", "Win 5 Coin-Op City battles in a row and refuse the Devil's Contract"],
        split=dict(at=1, method="Use a Devil's Contract", stages=[
            ("Hellhench", "Toon/Shadow", "chipmunk henchman with little horns and a red thimble, grinning crookedly while holding a casino contract"),
        ]),
    ),
    # 13. Exploration platformer: tiny bug knight vessel vs. the void (SPLIT)
    dict(
        line="Paleskate",
        nod="the tiny masked bug knight of a ruined underground kingdom, a hollow vessel who can seal the plague or become the void",
        stages=[
            ("Paleskate", "Spirit", "tiny water strider with a smooth porcelain face mask with one crescent crest and a short grey cloak"),
            ("Nailstrider", "Spirit/Metal", "water strider knight skating on dark water holding a thin needle-blade, crescent mask gleaming"),
            ("Vesselskate", "Spirit/Metal", "cloaked strider knight with a cracked mask and a glowing white soul orb, ruins and lanterns behind it"),
            ("Sealstrider", "Spirit/Radiant", "noble strider knight wrapped in pale light, sealing a writhing orange haze with its needle-blade raised"),
        ],
        evos=["Level 18", "Level 34 in the Lag Temple", "Level 48 holding a Pale Charm"],
        split=dict(at=2, method="Level 48 in the Glitch Fields at midnight", stages=[
            ("Voidskater", "Shadow/Dread", "colossal shadow strider made of living black void with many tendril legs, only its crescent mask glowing"),
        ]),
    ),
    # 14. Exploration platformer: bounty hunter and the dark clone that took her form (SPLIT)
    dict(
        line="Shellshot",
        nod="the armored bounty hunter who curls into a ball, and the glowing dark clone made of a corrupting substance that copies her",
        stages=[
            ("Shellshot", "Metal", "little hermit crab in a magenta biomechanical shell with a stubby claw cannon and a green glass visor"),
            ("Morphermit", "Metal/Pixel", "hermit crab curled into a glowing rolling shell ball, missile hatches open on its armored shell"),
            ("Plasmermit", "Metal/Volt", "armored hermit crab blasting a charged plasma beam from its claw, shell plated with silver and magenta"),
            ("Huntermit", "Metal/Radiant", "legendary hermit crab hunter in gleaming gold-magenta shell armor, visor shining, starship lights behind it"),
        ],
        evos=["Level 18", "Level 36", "Use a Heat Coil (Lv 52+)"],
        split=dict(at=1, method="Level 36 holding a Void Shard in the Glitch Fields", stages=[
            ("Phazermit", "Metal/Shadow", "black-shelled clone hermit crab streaked with glowing violet veins, its visor a cold violet slit"),
            ("Voidermit", "Shadow/Pixel", "towering violet-black clone crab dripping glowing corruption, its claw cannon crackling with void beams"),
        ]),
    ),
    # 15. Action: whip-wielding vampire hunter
    dict(
        line="Whipgoose",
        nod="the whip-cracking family of vampire hunters climbing a monster-filled castle",
        stages=[
            ("Whipgoose", "Brawl", "small mongoose in a leather vest twirling a short chain whip, a candle flickering on a stone ledge"),
            ("Chainmongo", "Brawl/Radiant", "mongoose hunter cracking a long chain whip, holy water flasks and a thrown axe on its belt"),
            ("Nightbane", "Radiant/Spirit", "heroic mongoose in a long hunter's coat with a glowing morning-star whip, a moonlit gothic castle behind"),
        ],
        evos=["Level 22", "Level up in Checkpoint Keep at night holding a Holy Flask"],
    ),
    # 16. Action-adventure: sun goddess wolf with a celestial brush
    dict(
        line="Inkfox",
        nod="the sun goddess in the form of a white wolf who paints miracles onto the world with a celestial brush",
        stages=[
            ("Inkfox", "Divine", "white fox kit with soft indigo ink markings and a tail shaped like a calligraphy brush"),
            ("Brushkit", "Divine/Verdant", "white fox painting a glowing indigo circle in the air with its brush tail, flowers blooming where ink lands"),
            ("Solarbrush", "Divine/Radiant", "majestic white fox with a fiery sun disc on its back and indigo ink swirls, painting a sunrise across the sky"),
        ],
        evos=["Level 24 during the day", "Use a Sun Brush (Lv 44+)"],
    ),
    # 17. RPG: the smiling slime that kings merge into
    dict(
        line="Dropple",
        nod="the cheerful teardrop slime of the classic console RPG series, which can merge into a king or turn into rare runaway metal",
        stages=[
            ("Dropple", "Tide", "smiling peach-colored teardrop jelly with a curled tip and a wide happy grin, bouncing on 8-bit grass"),
            ("Peachlump", "Tide/Pixel", "larger peach jelly with a tiny leaf sprout on its tip, three smaller jellies bouncing around it"),
            ("Royaljel", "Tide/Radiant", "huge peach jelly wearing a jeweled crown, made of eight smaller jellies merged together"),
            ("Chromajel", "Metal/Pixel", "shining chrome jelly with a smug grin and a crown, dashing away so fast it leaves silver after-images"),
        ],
        evos=["Level 15", "Level up with 7 other Dropple line Echoes in the party (Lv 32+)", "Win 3 battles in a row by fleeing first (Lv 50+)"],
    ),
    # 18. RPG: the riding bird that says 'kweh'
    dict(
        line="Moachick",
        nod="the big yellow riding bird of the long-running fantasy RPG series, bred in many colors",
        stages=[
            ("Moachick", "Gale", "fluffy teal moa chick with a stubby beak and huge feet, a tiny saddle blanket on its back"),
            ("Ridermoa", "Gale/Brawl", "tall teal moa with a feathered crest and a saddle, sprinting with a dust trail"),
            ("Goldmoa", "Gale/Radiant", "magnificent gold-and-teal racing moa with a jeweled bridle, crossing water and mountains in one stride"),
        ],
        evos=["Feed it 30 Pixel Berries", "Win the Turbo Loop Moa Derby"],
    ),
    # 19. RPG: cursed knight in amphibian form
    dict(
        line="Newtknight",
        nod="the knight cursed into an amphibian who carries a broken legendary sword in the time-travel RPG",
        stages=[
            ("Newtknight", "Tide", "small newt in a tattered cape gripping a broken sword hilt, a tiny dented helmet on its head"),
            ("Bladenewt", "Tide/Metal", "newt swordsman in a blue cape lifting a reforged blade that glows with ancient light"),
            ("Valornewt", "Tide/Radiant", "legendary newt knight with a royal cape, a shining restored sword held high across a time portal"),
        ],
        evos=["Level 28", "Use a Hero Medal at the Lag Temple"],
    ),
    # 20. Indie RPG: mercy or no mercy (SPLIT)
    dict(
        line="Sparelamb",
        nod="the indie RPG where every monster can be spared, with a kind ending for mercy and a dark ending for killing everyone",
        stages=[
            ("Sparelamb", "Spirit", "tiny ghostly white lamb with a glowing heart-shaped core in its chest, standing in a black battle box"),
            ("Mercylamb", "Spirit/Pixel", "pale lamb with a golden heart core and a small white flag of truce floating in front of it"),
            ("Kindram", "Spirit/Radiant", "gentle glowing ram with a bright golden heart and a ring of happy pixel monsters around it under a sunrise"),
        ],
        evos=["Level 16", "Level 32 after running from 30 wild battles without fainting any Echo"],
        split=dict(at=1, method="Level 32 after defeating 100 wild Echoes without catching any", stages=[
            ("Dustram", "Shadow/Dread", "hollow-eyed grey ram with a cracked red heart, standing in drifting dust with a cold grin"),
        ]),
    ),
    # 21. RPG: suburban psychic kid with a bat
    dict(
        line="Psypossum",
        nod="the psychic suburban kid with a baseball bat on a quirky road-trip RPG to save the world",
        stages=[
            ("Psypossum", "Mind", "small possum kit in an orange beanie with a wooden bat, a tiny backpack and a psychic sparkle"),
            ("Battypossum", "Mind/Brawl", "possum kid swinging a bat with a psychic flash, a yo-yo and a yellow backpack on its back"),
            ("Rockinpossum", "Mind/Radiant", "possum hero levitating in a swirl of rainbow psychic light, bat glowing, a little alien meteor behind"),
        ],
        evos=["Level 20", "Level up after calling your mom (talk to the Save Point Inn phone) at Lv 40+"],
    ),
    # 22. RPG: space commander, paragon or renegade (SPLIT)
    dict(
        line="Commandfal",
        nod="the starship commander whose choices make them a paragon hero or a ruthless renegade",
        stages=[
            ("Commandfal", "Gale", "small falcon chick in a navy space cadet jacket with a tiny comm earpiece"),
            ("Ensignfal", "Gale/Metal", "sharp falcon in a navy armored space suit with a red-white stripe on one arm"),
            ("Captainfal", "Gale/Metal", "veteran falcon officer in heavy navy armor, a holographic wrist tool glowing orange"),
            ("Paragonfal", "Gale/Radiant", "noble falcon commander in shining white-and-navy armor, glowing blue scars healed, a fleet behind it"),
        ],
        evos=["Level 18", "Level 34", "Level 52 after choosing the kind answer in 10 NPC choices"],
        split=dict(at=2, method="Level 52 after choosing the harsh answer in 10 NPC choices", stages=[
            ("Renegfal", "Gale/Shadow", "scarred falcon commander in black-and-red armor with glowing red facial cracks and a cold glare"),
        ]),
    ),
    # 23. Fighting: wandering martial artist and the dark power (SPLIT)
    dict(
        line="Jabrimp",
        nod="the wandering martial artist who throws energy fireballs and struggles against a murderous dark power inside him",
        stages=[
            ("Jabrimp", "Ki", "small mantis shrimp in a charcoal gi with a blue sash, rainbow shell glinting, tiny fists up"),
            ("Pulseshrimp", "Ki/Brawl", "mantis shrimp martial artist firing a blue energy ball from cupped claws, gi sleeves torn"),
            ("Risingshrimp", "Ki/Brawl", "mantis shrimp soaring in a rising uppercut with a blue flame trail, a long sash flowing"),
            ("Masterimp", "Ki/Radiant", "calm master mantis shrimp meditating under a waterfall, a white-blue aura and a frayed sash"),
        ],
        evos=["Level 16", "Level 32", "Win 20 battles in Turbo Loop with max Bond"],
        split=dict(at=2, method="Level 45 at midnight after losing 3 battles in a row", stages=[
            ("Darkshrimp", "Ki/Shadow", "mantis shrimp with darkened shell, glowing red eyes and a crackling purple aura, a burning kanji-like mark on its back"),
        ]),
    ),
    # 24. Fighting: the undead spear ninja of the gory tournament
    dict(
        line="Stingnin",
        nod="the undead ninja of the gory tournament fighter who yanks foes in with a spear on a chain and breathes hellfire",
        stages=[
            ("Stingnin", "Venom", "small hornet in a charcoal ninja hood with ember-orange stripes and a stinger on a short chain"),
            ("Chainhornet", "Venom/Blaze", "hornet ninja hurling its stinger-spear on a long chain, skull-shaped embers flickering"),
            ("Hellhornet", "Blaze/Dread", "fearsome hornet ninja with a flaming bare-skull face, chain spear blazing, standing in hellfire"),
        ],
        evos=["Level 25", "Level up in the Glitch Fields after winning with a finishing move (a 1-hit KO)"],
    ),
    # 25. Fighting: underdog boxer versus giants
    dict(
        line="Jabrat",
        nod="the tiny underdog boxer who climbs the ranks by beating giant, silly champions",
        stages=[
            ("Jabrat", "Brawl", "tiny kangaroo rat in oversized orange boxing gloves and a black tank top, hopping on its toes"),
            ("Uppercat", "Brawl/Pixel", "kangaroo rat boxer throwing a star uppercut, pixel stars bursting from its glove"),
            ("Titlerat", "Brawl/Radiant", "champion kangaroo rat raising a huge golden title belt over its head under arena lights"),
        ],
        evos=["Level 22", "Beat a trainer whose lead Echo is 15 levels higher"],
    ),
    # 26. Shooter: armored super soldier
    dict(
        line="Plateram",
        nod="the silent armored super soldier of the sci-fi shooter, fighting an alien alliance on a ring world",
        stages=[
            ("Plateram", "Metal", "small ram lamb in slate-grey armor plates with a rounded teal visor over its eyes"),
            ("Visoram", "Metal/Volt", "armored ram with a teal visor and energy shield shimmering, a rifle strapped on its back"),
            ("Ringram", "Metal/Volt", "heavy armored ram charging horns-first, shield flaring blue, a giant ring world arching in the sky"),
            ("Legionram", "Metal/Radiant", "legendary armored ram in battle-scarred slate armor, teal visor reflecting stars, standing on a crashed ship"),
            ("Mythram", "Metal/Divine", "titanic armored ram in ancient silver star-age plating, teal visor blazing, a ring world arching behind its horns"),
        ],
        evos=["Level 18", "Level 34", "Level up holding a Shield Core after 50 wins", "Level 70"],
    ),
    # 27. Shooter: demon-slaying marine
    dict(
        line="Riptoat",
        nod="the furious demon-slaying space marine who tears through hell with a shotgun and a chainsaw",
        stages=[
            ("Riptoat", "Brawl", "angry little stoat in dented rust-red armor with a tiny shotgun, scowling"),
            ("Shredstoat", "Brawl/Blaze", "stoat in rust-red power armor revving a chainsaw tail, demon horns as trophies on its belt"),
            ("Rampstoat", "Brawl/Blaze", "terrifying armored stoat with a glowing blade on its wrist, stomping through hellfire and thick pixel smoke"),
        ],
        evos=["Level 25", "Level 45 holding a Hellforge Shard"],
    ),
    # 28. Puzzle: the test chamber portal gun and the companion cube
    dict(
        line="Portamouse",
        nod="the silent test subject with a portal gun, a heart-stamped companion cube and a sarcastic testing AI",
        stages=[
            ("Portamouse", "Mind", "white lab mouse in an orange jumpsuit holding a tiny device that opens teal and amber rings"),
            ("Wormouse", "Mind/Pixel", "lab mouse leaping through a teal ring and out an amber ring, a grey heart-stamped cube beside it"),
            ("Testmouse", "Mind/Metal", "lab mouse with spring heel boots standing among glowing portals, a robotic eye watching from above"),
        ],
        evos=["Level 24", "Clear 19 test rooms at Coin-Op City Science Arcade"],
    ),
    # 29. Puzzle: four-of-a-color blob chains
    dict(
        line="Blobslug",
        nod="the chain-reaction puzzle game where four same-colored blobs pop and drop combos",
        stages=[
            ("Blobslug", "Tide", "round squishy red sea slug with frilly gills and big happy eyes, bouncing on a puzzle grid"),
            ("Chainslug", "Tide/Mind", "sea slug linked to three matching blue and green sea slugs, all glowing before a chain pops"),
            ("Combudi", "Tide/Mind", "big rainbow sea slug made of many colored blobs, a floating 7-CHAIN counter flashing overhead"),
        ],
        evos=["Level 20", "Score a 5-chain in the Stack Attack minigame"],
    ),
    # 30. Puzzle: slingshot birds versus pigs
    dict(
        line="Slingpuff",
        nod="the furious round birds launched from a slingshot to knock down towers of egg-stealing pigs",
        stages=[
            ("Slingpuff", "Gale", "round grumpy puffin with thick eyebrows sitting in a wooden slingshot pouch"),
            ("Towerpuff", "Gale/Stone", "big round furious puffin cannonballing into a wobbly wooden tower, planks flying"),
            ("Siegepuff", "Gale/Stone", "huge armored puffin with thunderous eyebrows perched on a giant slingshot fort, a toppled stone castle smoking below"),
        ],
        evos=["Knock down 50 towers (win 50 battles with a physical move)", "Level 42"],
    ),
    # 31. Indie: single-stage endless flapper
    dict(
        line="Flapfin",
        nod="the impossibly hard one-tap mobile game about flapping between pipes",
        stages=[
            ("Flapfin", "Gale", "tiny orange goldfish with stubby feathered wings flapping wildly between striped pixel columns"),
            ("Pipefin", "Gale/Pixel", "plump orange goldfish with bigger feathered wings gliding through a gap in green pipes, a score counter ticking above"),
            ("Gapfin", "Gale/Pixel", "sleek orange goldfish with sharp swept wings threading three pipe gaps at once, a gold medal blinking on its fin"),
            ("Skyfinnow", "Gale/Radiant", "majestic orange goldfish with wide golden wings soaring above a whole forest of pipes, sunrise pixels glittering behind it"),
        ],
        evos=["Level 18", "Score 100 pipes in the Pipe Garden flap course", "Level up after walking 3,000 steps with it leading your party"],
    ),
    # 32. Racing: hover machines at impossible speed
    dict(
        line="Hoverbel",
        nod="the futuristic hover-car racing league at blistering speed on twisting tracks above cities",
        stages=[
            ("Hoverbel", "Volt", "sleek little catfish with jet fins and a hover glow under its belly, whiskers streaming"),
            ("Jetcatfin", "Volt/Gale", "chrome-blue jet catfish skimming a neon track, boost flames blazing from its tail"),
            ("Boltcatfin", "Volt/Metal", "huge armored hover catfish breaking the sound barrier, energy strip glowing pink and blue"),
        ],
        evos=["Level 24", "Win the Turbo Loop Grand Prix in under 2 minutes"],
    ),
    # 33. Horror: the relentless tyrant in the trench coat
    dict(
        line="Stalkhorn",
        nod="the unstoppable hulking bio-weapon in a trench coat who stalks survivors through a zombie-infested police station",
        stages=[
            ("Stalkhorn", "Venom", "squat grey rhino calf in an oversized brown trench coat, stomping heavy boots"),
            ("Coatrhino", "Venom/Brawl", "towering grey rhino in a long trench coat and fedora, breaking through a wall"),
            ("Tyrhino", "Venom/Fright", "hulking rhino with its coat torn open, a glowing mutated heart and claws, stalking through rain"),
            ("Mutarhino", "Venom/Dread", "monstrous mutated rhino with tentacle growths, exposed veins glowing green, a rocket launcher on one arm"),
        ],
        evos=["Level 20", "Level 38 at night", "Use a Virus Vial (Lv 55+)"],
    ),
    # 34. Horror: the executioner of the foggy town
    dict(
        line="Fogmantis",
        nod="the faceless executioner with a giant metal helmet and great knife who stalks a fog-covered town",
        stages=[
            ("Fogmantis", "Fright", "pale mantis hatchling in grey fog with a rusted iron cage-helm over its head"),
            ("Cagemantis", "Fright/Metal", "lanky mantis in a heavy rusted iron cage-helm, dragging one giant scythe arm through ash"),
            ("Headsmantis", "Fright/Dread", "enormous mantis brute with a towering rusted cage-helm dragging a huge rusted anchor, sirens wailing in the fog"),
        ],
        evos=["Level 26 in fog", "Level 46 when the air-raid siren plays (midnight)"],
    ),
    # 35. Horror: the haunted pizzeria animatronic
    dict(
        line="Animabadger",
        nod="the haunted pizzeria animatronics who roam at night while a guard watches the cameras",
        stages=[
            ("Animabadger", "Metal", "cute animatronic badger mascot with a party hat and a microphone, plastic eyes a bit off"),
            ("Showbadger", "Metal/Fright", "worn animatronic badger on a dim stage, fur torn at the joints, eyes glowing in the dark"),
            ("Nightbadger", "Metal/Fright", "creepy animatronic badger leaning into a security camera view, endoskeleton teeth showing"),
            ("Springbadger", "Metal/Dread", "rotting golden-suited animatronic badger with wires and springs bursting, static on the screen"),
            ("Phantobadger", "Fright/Spirit", "ghostly burnt animatronic badger flickering on a static-filled monitor, hollow glowing eyes and smoke curling"),
        ],
        evos=["Level 20", "Level up between midnight and 6 AM", "Survive 5 nights (level up 5 nights in a row) in Coin-Op City", "Level up at 3 AM on a new moon"],
    ),
    # 36. Dark fantasy action RPG: link the fire or start the age of dark (SPLIT)
    dict(
        line="Ashboar",
        nod="the cursed undead knight of the punishing dark fantasy action RPG who rests at bonfires and chooses to link the fire or let it die",
        stages=[
            ("Ashboar", "Stone", "small hollow-eyed boar piglet in rusty knight armor sitting by a sword stuck in a bonfire"),
            ("Hollowboar", "Stone/Spirit", "gaunt armored boar with ashen grey bristles, a battered shield and a flask of orange flame"),
            ("Emberboar", "Stone/Blaze", "seasoned boar knight in ornate battered armor, a greatsword wreathed in embers, ash falling"),
            ("Flamelord", "Blaze/Radiant", "mighty boar lord whose armor is cracked with golden firelight, kneeling to link a giant flame"),
        ],
        evos=["Level 20 at the Save Point Inn", "Level 38 after fainting 10 times in battle", "Use an Ember of Kindling"],
        split=dict(at=2, method="Use a Dark Sigil at night", stages=[
            ("Darkboar", "Stone/Shadow", "boar lord in black armor with a dark ring hole in its chest, a dying flame in its hand"),
        ]),
    ),
    # 37. Indie: horrible prankster goose
    dict(
        line="Honkgoose",
        nod="the horrible goose who terrorizes a quiet village by stealing things and honking",
        stages=[
            ("Honkgoose", "Toon", "smug white goose waddling off with a gardener's key in its beak, mid honk, a straw hat on its head"),
            ("Honkander", "Toon/Gale", "bigger smug white goose sprinting through a garden with a rake, a bell and a sandwich, honk lines flying"),
            ("Havocgoose", "Toon/Dread", "towering white goose wearing a stolen crown of keys and hats, wings spread wide over a panicked village, one enormous honk"),
        ],
        evos=["Level 20", "Level up in Harvest Hollow while holding an item it stole in battle"],
    ),
    # 38. Farming: little forest spirits and community bundles
    dict(
        line="Bundlet",
        nod="the shy little forest spirits who restore an old community center in the cozy farming game",
        stages=[
            ("Bundlet", "Verdant", "tiny round leaf spirit with a sprout on top and dot eyes, holding a bundle of parsnips"),
            ("Bundlebloom", "Verdant/Spirit", "glowing green leaf spirit carrying a wrapped bundle, a ring of tiny colored spirits dancing"),
            ("Hallkeeper", "Verdant/Spirit", "large round leaf spirit with a leafy roof-shaped crown, cradling a glowing community hall lantern, spirits on its arms"),
            ("Bloomwarden", "Verdant/Divine", "grand tree-sized leaf spirit with a flowering canopy and a golden star sprout, a whole valley of colored spirits circling"),
        ],
        evos=["Give it 6 different berries, flowers or fish (Level 25+)", "Level up after the Harvest Hollow Community Hall is restored", "Level 55 at dawn"],
    ),
    # 39. Life sim: gibberish neighbors and the mood gem
    dict(
        line="Moodkat",
        nod="the life simulation game where people speak gibberish and show their mood with a gem floating overhead",
        stages=[
            ("Moodkat", "Mind", "little meerkat in pajamas with a floating green diamond above its head, a speech bubble of gibberish"),
            ("Homekat", "Mind/Toon", "meerkat in a cardigan rearranging furniture, mood diamond glowing, a pool ladder missing behind it"),
            ("Buildkat", "Mind/Radiant", "proud meerkat family leader in front of a dream house, a big shining diamond above its head"),
        ],
        evos=["Level 20 with max Bond", "Level up after fixing 5 houses for Spawn Point NPCs"],
    ),
    # 40. Life sim: the cheerful landlord and house loans
    dict(
        line="Loanster",
        nod="the cheerful shopkeeper landlord who sells you a house on a never-ending loan in the island life game",
        stages=[
            ("Loanster", "Toon", "chubby hamster in a tiny apron with a leaf tucked behind its ear and a ledger"),
            ("Shopster", "Toon/Metal", "hamster shopkeeper behind a counter in a sweater vest, a big bell bag of coins at its side"),
            ("Mortgaster", "Toon/Radiant", "grand hamster tycoon in a fancy suit with a giant golden bell bag and a row of houses behind it"),
        ],
        evos=["Level up holding 10,000 coins (Lv 20+)", "Pay off a 100,000-coin loan at the Spawn Point Ink Shop"],
    ),
    # 41. Sandbox: rolling sticky ball of the cosmos
    dict(
        line="Rollbeet",
        nod="the tiny prince of all the cosmos who rolls a sticky ball bigger and bigger to make new stars",
        stages=[
            ("Rollbeet", "Stone", "tiny green dung beetle pushing a sticky ball with a thumbtack and an eraser stuck in it"),
            ("Clumpbeet", "Stone/Toon", "dung beetle pushing a ball of toys, pencils and a cat stuck to it, music notes bouncing"),
            ("Cosmobeet", "Stone/Mind", "big dung beetle rolling a ball made of houses, trees and cars, its antenna crowned with stars"),
            ("Starbeet", "Stone/Radiant", "regal beetle pushing a glowing new star made from a whole rolled-up city into the night sky"),
            ("Galaxbeet", "Stone/Divine", "cosmic beetle with a starfield shell rolling a whole glowing galaxy, a tiny crown of planets on its antennae"),
        ],
        evos=["Level 16", "Level up holding 500 small items (any held objects count, Lv 30+)", "Use a Royal Rainbow (Lv 50+)", "Level up on top of Continue Spire at night"],
    ),
    # 42. Rhythm: arrow-stepping dance pad
    dict(
        line="Steplet",
        nod="the arcade dance game where you step on glowing arrows to fast songs",
        stages=[
            ("Steplet", "Pixel", "small hare with springy feet standing on a pad of four glowing arrows, headphones on its ears"),
            ("Arrowhare", "Pixel/Gale", "hare dancing on neon arrow panels, legs a blur, scrolling arrows rising behind it"),
            ("Perfectare", "Pixel/Radiant", "superstar hare spinning on a glowing dance stage, a giant PERFECT x100 combo flashing"),
        ],
        evos=["Win 10 battles holding a Dance Pad", "Score a 100-combo in the Joystick Palace Dance cabinet"],
    ),
    # 43. Rhythm: the rapping hero who learns from masters
    dict(
        line="Lyrebeat",
        nod="the rhythm game where a cheerful young rapper learns from quirky masters and believes in himself",
        stages=[
            ("Lyrebeat", "Toon", "small brown lyrebird in a little beanie with a microphone, tail feathers curled like a music staff"),
            ("Rhymebird", "Toon/Mind", "lyrebird rapper with a gold chain and its lyre-shaped tail fanned like a stage backdrop, notes flying"),
            ("Anthemlyre", "Toon/Radiant", "regal lyrebird headliner on a glowing stage, its giant golden lyre tail lit like a speaker wall, a crowd of notes cheering"),
        ],
        evos=["Win 10 battles with sound moves (Lv 30+)", "Level 45 holding a Gold Mic"],
    ),
    # 44. Strategy/MMO: the prince corrupted by a cursed runeblade (SPLIT)
    dict(
        line="Prinlion",
        nod="the heroic paladin prince of the fantasy strategy saga who takes up a cursed runeblade and becomes an undead frost king",
        stages=[
            ("Prinlion", "Radiant", "white-maned lion cub in a small silver paladin tabard holding a tiny hammer"),
            ("Paladion", "Radiant/Metal", "young lion in silver-and-blue paladin armor, warhammer glowing with holy light"),
            ("Crusalion", "Radiant/Metal", "noble lion paladin in a heavy cloak on a snowy cliff, a hammer of light raised, a cursed sword buried in ice nearby"),
            ("Sunmane", "Radiant/Divine", "majestic lion king in shining gold armor, mane blazing like the sun, the cursed sword shattered at its feet"),
        ],
        evos=["Level 18", "Level 34", "Level 55 with max Bond"],
        split=dict(at=2, method="Use a Cursed Runeblade", stages=[
            ("Lichlion", "Frost/Shadow", "frozen undead lion king in spiked icy armor, eyes glowing blue, a runed sword whispering frost"),
            ("Frostthrone", "Frost/Shadow", "colossal undead lion seated on a frozen throne, a crown of ice spikes and a runeblade of blue fire"),
        ]),
    ),
    # 45. MMO: the guy who charged into the raid shouting his own name
    dict(
        line="Chargelet",
        nod="the infamous MMO raider who charges in yelling his own name before the group finishes the plan",
        stages=[
            ("Chargelet", "Brawl", "tiny bantam chick in a bucket helmet, flapping into battle with a wooden sword and a chicken-leg snack"),
            ("Raidrooster", "Brawl/Metal", "reckless rooster knight in plate armor charging alone at a dragon, shouting with its beak wide open"),
            ("Warcrower", "Brawl/Metal", "battle-scarred rooster warlord in dented plate with a raid banner on its back, crowing so loud the banner ripples"),
            ("Mythroost", "Brawl/Radiant", "legendary golden-plumed rooster champion in shining armor atop a defeated dragon, beak open in a victory crow of light"),
        ],
        evos=["Win a battle using the first move every turn 25 times", "Level 40 with 2 or more other Brawl-type Echoes in your party", "Level up after your first raid is done"],
    ),
    # 46. Stealth: the cardboard box soldier and his clone brother (SPLIT)
    dict(
        line="Boxtortle",
        nod="the gruff stealth soldier who hides in a cardboard box, and his cloned twin brother who turned against him",
        stages=[
            ("Boxtortle", "Shadow", "little box turtle peeking out from under a cardboard box with a periscope, a dark bandana trailing"),
            ("Sneaktortle", "Shadow/Metal", "box turtle in a grey sneaking suit pressing against a wall, a ! alert mark popping over a guard"),
            ("Ghosttortle", "Shadow/Metal", "veteran box turtle in a sneaking suit with a long bandana, a giant walking tank looming behind it"),
        ],
        evos=["Level up after winning 10 battles without being hit", "Level 42"],
        split=dict(at=1, method="Trade it holding a Clone Gene", stages=[
            ("Twintortle", "Shadow/Blaze", "smug twin box turtle with swept-back blond-tipped crest and a long coat, standing on a tank"),
        ]),
    ),
    # 47. Shooter: underwater dystopia guardian - rescue or harvest (SPLIT)
    dict(
        line="Drillatee",
        nod="the armored diving-suit guardian and the tiny girl he protects in the underwater city, where you rescue or harvest the girls",
        stages=[
            ("Drillatee", "Tide", "chubby manatee calf in a small brass diving helmet with glowing round porthole windows"),
            ("Diveatee", "Tide/Metal", "manatee in a heavy brass diving suit with a drill arm, a tiny glowing sprite riding its back"),
            ("Guardatee", "Tide/Radiant", "huge brass-suited manatee guardian with warm golden portholes, sheltering a crowd of little sprites"),
        ],
        evos=["Level 22", "Level 40 after rescuing 7 Echoes (release 7 Echoes caught in Respawn Reach)"],
        split=dict(at=1, method="Use a Harvest Vial", stages=[
            ("Plasmatee", "Tide/Venom", "hulking manatee in a rusted brass suit with red glowing portholes and a dripping spliced-gene drill"),
        ]),
    ),
    # 48. Party: crewmate or impostor (SPLIT)
    dict(
        line="Crewpole",
        nod="the spaceship party game where crewmates finish tasks while a hidden impostor sabotages them",
        stages=[
            ("Crewpole", "Pixel", "little tadpole in a round bubble space helmet with a backpack oxygen tank, waving a task tablet"),
            ("Taskfrog", "Pixel/Mind", "young spacefaring frog in a puffy suit with a bubble helmet, a completed task checklist glowing"),
            ("Bridgefrog", "Pixel/Radiant", "tall frog captain in a gleaming star-badged spacesuit at a ship's wheel of screens, every task light on the console green"),
        ],
        evos=["Level 24 during the day", "Level 42 on the Orbit Deck bridge"],
        split=dict(at=0, method="Level 24 at night holding a Sabotage Chip", stages=[
            ("Sustoad", "Pixel/Shadow", "shifty spacesuit toad with a bubble helmet hiding a mouth full of needle teeth, venting through a grate"),
            ("Ventoad", "Shadow/Venom", "huge sly spacesuit toad bursting from a floor vent, cracked bubble helmet, long tongue and red emergency lights spinning"),
        ], evos=["Win 3 battles in a row at night"]),
    ),
    # 49. Roguelike: underworld prince escaping again and again
    dict(
        line="Embraven",
        nod="the prince of the underworld who keeps dying and trying again to escape his father's realm in the mythic roguelike",
        stages=[
            ("Embraven", "Blaze", "young raven with a laurel of tiny flames on its head and feet trailing embers"),
            ("Runraven", "Blaze/Shadow", "raven prince in a red cape with a short blade, flame laurel bright, boon symbols orbiting it"),
            ("Boonraven", "Blaze/Divine", "raven prince dashing through red underworld halls, wings wreathed in gifts of light from gods"),
            ("Escaraven", "Blaze/Divine", "regal raven prince standing on the surface under a sunrise, flaming laurel crown and a three-headed dog's collar in its talon"),
        ],
        evos=["Level 18", "Win 5 battles in a row without healing", "Win 10 battles in a row without healing (New Game+ only)"],
    ),
    # 50. Job-class RPG: the blank Player 1 sprite (MULTI-FORM)
    dict(
        line="Blankit",
        nod="the blank player-one hero of job-class fantasy RPGs who becomes a warrior, mage, thief or healer depending on the class chosen",
        stages=[
            ("Blankit", "Pixel", "featureless grey placeholder kitten made of plain pixels with a floating blinking P1 marker over its head"),
        ],
        evos=[],
        forms=[
            ("Use a Knight Crest", "Valorkit", "Metal/Brawl", "pixel kitten knight in heavy blue plate armor with a big sword and a kite shield", ("Level 40", "Aegiskit", "Metal/Radiant", "pixel kitten paladin in gleaming gold-trimmed plate with a tower shield and a glowing greatsword, a cape snapping behind")),
            ("Use an Arcane Scroll", "Spellkit", "Mind/Blaze", "pixel kitten mage in a pointed blue straw hat and robe, eyes glowing yellow, a fire spell in its paw", ("Level up while it knows 4 Mind or Blaze moves", "Sagekit", "Mind/Blaze", "pixel kitten archmage in a tall starry hat and long robe, eyes blazing gold, three spell circles orbiting its paws")),
            ("Use a Shade Cloak", "Sneakit", "Shadow/Pixel", "pixel kitten rogue in a dark green hood with twin daggers and a jingling stolen coin purse", ("Level 38 at night", "Shadekit", "Shadow/Pixel", "pixel kitten master thief in a flowing black hood, twin glowing daggers and a cloak of flickering missing pixels")),
            ("Use a Mend Charm", "Healkit", "Radiant/Spirit", "pixel kitten healer in a white robe with red trim, a staff topped with a glowing heart", ("Level up with max Bond", "Saintkit", "Radiant/Divine", "pixel kitten high healer in white and gold vestments, a halo of hearts and a tall staff raining soft light")),
            ("Use a Longbow Token", "Archkit", "Verdant/Gale", "pixel kitten ranger in a leaf cloak drawing a longbow, a feather in its cap", ("Level up after walking 3,000 steps with it leading your party", "Wildkit", "Verdant/Gale", "pixel kitten master ranger in a mossy cloak with a great antler bow, a hawk companion on its shoulder")),
            ("Use a Lute Pick", "Bardkit", "Toon/Mind", "pixel kitten bard in a plumed hat strumming a lute, glowing music notes buffing friends", ("Win 10 battles in a row", "Maestrokit", "Toon/Mind", "pixel kitten maestro in a grand feathered hat, a golden lute and a baton conducting a swirling orchestra of notes")),
            ("Use Monk Wraps", "Fistkit", "Ki/Brawl", "pixel kitten monk with bandaged paws and a topknot, mid flying kick in an orange gi", ("Win 20 battles using only physical moves", "Zenkit", "Ki/Brawl", "pixel kitten grandmaster in a flowing saffron gi, floating cross-legged, a ring of chi fists glowing around it")),
            ("Use a Summon Gem", "Callkit", "Divine/Pixel", "pixel kitten summoner with a horn headband and a giant spectral beast rising behind it", ("Level 50 in New Game+", "Eidolkit", "Divine/Pixel", "pixel kitten grand summoner with a jeweled horn crown, three towering spectral beasts rising from a glowing gate")),
        ],
    ),
]

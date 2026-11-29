"""The Midnight Marquee: 50 new horror-movie families (expansion, 2026-11-28).

Spooky-fun only: no gore, no wounds, nobody gets hurt. Every nod describes an archetype
in words and never names a real film, character or studio.
"""

FAMILIES = [
    # 1 silent-film shadow vampire
    dict(
        line="Gauntmole",
        nod="the gaunt silent-film vampire whose long-fingered shadow creeps up the staircase",
        stages=[
            ("Gauntmole", "Fright/Shadow", "tiny bald sepia mole-rat with pointed ears, two buck fangs and very long thin fingers, flickering like old film"),
            ("Staircreep", "Fright/Shadow", "tall hunched sepia mole-rat climbing a crooked stair, its long-fingered shadow stretching far ahead of it on the wall"),
            ("Nocturat", "Fright/Shadow", "towering gaunt mole-rat lord in a stiff black coat on the deck of a ghost ship, a giant shadow hand cast across the full moon"),
        ],
        evos=["Level 30 at night", "Use a Silent Reel at midnight"],
    ),
    # 2 caped count of the castle
    dict(
        line="Squidcount",
        nod="the elegant caped count who rises from his coffin in a cobwebbed castle",
        stages=[
            ("Squidcount", "Fright/Tide", "small midnight-purple vampire squid with a tiny high collar and webbed arms like a little cape, two sleepy red eyes"),
            ("Capelagic", "Fright/Tide", "vampire squid in a velvet cape-web lined blood-moon red, drifting out of a coffin-shaped seashell"),
            ("Countacle", "Fright/Tide", "dashing vampire squid with slicked-back fins, a medallion and a sweeping red-lined cape, bowing in a cobwebbed sea cave"),
            ("Duskcastle", "Fright/Shadow", "grand vampire squid floating above a stormy cliff, its cape-web spread wide as a swarm of little bats circles it"),
            ("Bloodmoorn", "Fright/Shadow", "colossal vampire squid count wrapped around a floating gothic castle under a huge blood-red moon, eyes glowing"),
        ],
        evos=["Level 16", "Level 30 inside a coffin (rest it in the Green Room overnight)", "Level 42 at midnight", "Level up during a blood moon"],
    ),
    # 3 bandaged tomb mummy
    dict(
        line="Wrapkit",
        nod="the bandage-wrapped tomb king who wakes when someone reads the forbidden scroll",
        stages=[
            ("Wrapkit", "Fright/Stone", "small sand cat loosely wrapped in old linen bandages, one curious eye peeking out, a tiny gold scarab on its collar"),
            ("Tombpaw", "Fright/Stone", "sleek sand cat in neat glowing bandages walking out of a painted sarcophagus, trailing loose linen and golden dust"),
            ("Sarcophex", "Fright/Divine", "towering cat pharaoh wrapped in golden-trimmed bandages and a striped headdress, a glowing scroll floating before it"),
        ],
        evos=["Level 22", "Use an Ancient Scroll in a dark place"],
    ),
    # 4 unseen man of glass
    dict(
        line="Glassprig",
        nod="the scientist who drank a formula that made him unseen, known only by his floating clothes",
        stages=[
            ("Glassprig", "Fright/Mind", "see-through glass frog, its tiny heart and bones faintly visible, wearing a small floating plaid scarf"),
            ("Unseenewt", "Fright/Mind", "almost invisible glass frog shown only by a floating bowler hat, a plaid scarf and two empty gloves"),
            ("Vanishire", "Fright/Spirit", "tall shimmering glass frog in a floating long coat and hat over an empty space, laughing as papers swirl around it"),
        ],
        evos=["Level 25", "Level up while it has evasion raised in a dark place"],
    ),
    # 5 cursed moon-wolf (SPLIT: the beast vs. the gentle soul)
    dict(
        line="Moonpup",
        nod="the cursed man who turns into a wolf-beast under the full moon and hates what he becomes",
        stages=[
            ("Moonpup", "Fright", "fluffy sepia coyote pup with a crescent-moon patch on its forehead, a tiny woolen cap, ears twitching at the moon"),
            ("Howlhide", "Fright/Brawl", "lanky coyote in a torn country shirt, fur bristling and eyes glowing yellow as a full moon rises behind it"),
            ("Lunarage", "Fright/Brawl", "huge shaggy coyote beast standing tall in a foggy forest, howling at a giant full moon, wisps of silver light in its fur"),
        ],
        evos=["Level 20", "Level 36 during a full moon"],
        split=dict(at=1, method="Level 36 at dawn with max Bond (it chooses to stay itself)", stages=[
            ("Dawnhowl", "Fright/Radiant", "calm coyote with silver-tipped fur sitting on a hill at sunrise, the moon patch glowing softly gold"),
        ]),
    ),
    # 6 lagoon gill-creature (SPLIT: the misunderstood guardian vs. the captured, sequel creature)
    dict(
        line="Gillotl",
        nod="the gill-creature of a hidden jungle lagoon, a lonely misunderstood swimmer who only wanted to be left alone",
        stages=[
            ("Gillotl", "Fright/Tide", "small dark-green axolotl with frilly gills, webbed claws and big round shy eyes, peeking out of lagoon weeds"),
            ("Lagoonhand", "Fright/Tide", "scaly green axolotl standing on two legs in a misty swamp, webbed hand reaching up out of dark water"),
            ("Murkregal", "Tide/Spirit", "tall graceful axolotl guardian of a moonlit lagoon, gills glowing like lanterns, water lilies in its frills"),
        ],
        evos=["Level 22", "Level up in Thunderhead Bay with max Bond"],
        split=dict(at=1, method="Trade it (it is taken away to the aquarium, like in the sequel)", stages=[
            ("Tankrage", "Fright/Brawl", "angry axolotl bursting out of a cracked aquarium tank, gills flared, water splashing, tank sign hanging crooked"),
            ("Landgill", "Fright/Metal", "axolotl who learned to walk on land, wearing an ill-fitting sepia suit, gills tucked in, looking sadly at the sea"),
        ]),
    ),
    # 7 masked composer of the opera house (SPLIT: redeemed artist vs. the villain)
    dict(
        line="Maskwhit",
        nod="the masked composer who haunts the cellars beneath the grand opera house",
        stages=[
            ("Maskwhit", "Fright/Mind", "little nightjar bird with a golden quarter-mask over one eye, humming a tune, a tiny velvet curtain cape"),
            ("Arianight", "Fright/Mind", "elegant nightjar in a long velvet cape singing on an opera balcony, golden quarter-mask gleaming under a chandelier"),
            ("Crescendusk", "Fright/Spirit", "grand nightjar maestro gliding across an underground lake on a gondola, organ pipes rising behind it like a throne"),
        ],
        evos=["Level 24", "Level 40 while knowing the move Organ Dirge"],
        split=dict(at=1, method="Level up in the Lobby with max Bond after a duet (it lets go of the mask)", stages=[
            ("Encorelle", "Spirit/Radiant", "kind nightjar with no mask, bowing on a lit stage as rose petals fall, its golden mask set gently aside"),
        ]),
    ),
    # 8 split-personality potion (SPLIT: calm tonic vs. wild tonic)
    dict(
        line="Tonicub",
        nod="the polite doctor whose potion turns him into his wild, rude other self",
        stages=[
            ("Tonicub", "Mind", "neat little ferret in a tiny lab coat and round glasses, holding a bubbling purple test tube"),
            ("Dapperret", "Mind/Radiant", "dapper ferret doctor in a sepia frock coat and top hat, calmly stirring a glowing gold tonic"),
            ("Physicorn", "Mind/Radiant", "distinguished ferret professor in a grand Victorian laboratory, shelves of calm golden potions glowing around it"),
        ],
        evos=["Use a Calm Tonic", "Level 38 during the day"],
        split=dict(at=0, method="Use a Wild Tonic", stages=[
            ("Snarlret", "Fright/Brawl", "scruffy hunched ferret with wild fur and a crooked grin, the lab coat torn, a cracked green bottle in its paw"),
            ("Foggrime", "Fright/Dread", "huge shaggy ferret brute stalking a gaslit cobblestone street in the fog, coat in tatters, eyes glowing green"),
        ]),
    ),
    # 9 sleepwalker in the showman's cabinet
    dict(
        line="Napsloth",
        nod="the sleepwalker kept in a showman's cabinet in a crooked, painted silent-film town",
        stages=[
            ("Napsloth", "Fright/Mind", "pale sepia sloth fast asleep in a tall wooden cabinet, dark rings around its eyes, zigzag painted shadows behind it"),
            ("Somnamble", "Fright/Mind", "tall thin sloth in a black leotard sleepwalking along a crooked painted rooftop, arms stretched out, eyes shut"),
            ("Zigzaggard", "Mind/Shadow", "towering sloth sleepwalker gliding through a twisted painted town of slanted houses and jagged shadows"),
        ],
        evos=["Level up while it is Asleep", "Use a Silent Reel"],
    ),
    # 10 clay giant (single stage)
    dict(
        line="Mudwarden",
        nod="the clay giant shaped from riverbank mud and woken by a glowing word to guard its town",
        stages=[
            ("Mudwarden", "Stone/Fright", "huge river-clay tortoise with a cracked stone shell like old rooftops and a glowing letter tile shining on its brow"),
            ("Kilnshell", "Stone/Fright", "towering kiln-baked tortoise with a shell of fired red roof tiles, chimney puffs rising from it and three glowing letter tiles on its brow"),
            ("Wardstead", "Stone/Radiant", "mountain-sized clay tortoise carrying a whole sleepy little town on its tiled shell, a great glowing word blazing on its brow like a lighthouse"),
        ],
        evos=["Level 38 on the Silent Backlot", "Level up while it knows Name Call"],
    ),
    # 11 giant atomic desert ants
    dict(
        line="Antomic",
        nod="the giant ants that grew huge after atomic tests in the desert",
        stages=[
            ("Antomic", "Venom/Volt", "small sandy ant with a faint green glow, twitching antennae picking up a geiger-counter click"),
            ("Formigant", "Venom/Volt", "dog-sized glowing ant marching out of a desert sand hole, antennae crackling with green sparks"),
            ("Mandimesa", "Venom/Fright", "car-sized ant with enormous pincers looming over a 1950s desert road sign, glowing faintly green"),
            ("Queenucle", "Venom/Fright", "colossal winged queen ant rising above a desert mesa under searchlights, glowing atomic green in black-and-white film grain"),
        ],
        evos=["Level 18", "Level 32 in a sandy place", "Level 48 after winning 30 battles"],
    ),
    # 12 creeping space jelly
    dict(
        line="Gloopling",
        nod="the creeping jelly from space that grows bigger with everything it swallows",
        stages=[
            ("Gloopling", "Venom", "tiny wobbly blob of blood-moon red jelly with two little eyes, glistening as it slides out of a fallen meteorite"),
            ("Oozeplop", "Venom/Fright", "bigger wobbling red jelly oozing under a diner door, half-swallowed soda bottles floating inside it"),
            ("Gelatonne", "Venom/Fright", "huge glossy red jelly mound flowing over a small-town movie theater, popcorn and tickets floating inside"),
            ("Absorbath", "Venom/Fright", "gigantic wobbling crimson jelly covering a whole town square, faint glowing eyes inside, fire-hose ice turning its edges to frost"),
        ],
        evos=["Level 15", "Level up after eating 20 treats", "Level 50"],
    ),
    # 13 teleporter fly (SPLIT: the original film vs. the remake)
    dict(
        line="Buzzlet",
        nod="the scientist whose teleport pod mixed him up with a housefly",
        stages=[
            ("Buzzlet", "Fright/Volt", "tiny housefly with huge red compound eyes and a little lab coat, sitting on a brass teleport button"),
            ("Telepod", "Fright/Volt", "housefly riding inside a round glass teleport pod, sparks crackling, one human-style glove on a front leg"),
            ("Swapwing", "Fright/Volt", "tall housefly scientist in a sepia lab, giant compound eyes glowing, a tiny voice in a web calling for help"),
        ],
        evos=["Level 20", "Use a Classic Reel (the original version)"],
        split=dict(at=1, method="Use a Remake Reel (the remake version)", stages=[
            ("Slowmorph", "Fright/Venom", "bigger housefly halfway changed, wiry bristles sprouting from a lab shirt, crawling on the ceiling of a loft lab"),
            ("Fusionfly", "Fright/Venom", "huge sleek fly-creature fused with a chrome teleport pod, glowing violet wings spread, sad big eyes"),
        ]),
    ),
    # 14 giant growing woman of the drive-in poster
    dict(
        line="Pearlmouse",
        nod="the woman who grew fifty feet tall after a close encounter and went stomping into town",
        stages=[
            ("Pearlmouse", "Brawl", "small field mouse in a sundress and a pearl necklace, looking up at a glowing satellite in the night sky"),
            ("Towermouse", "Brawl/Fright", "mouse twice the height of a house, pearl necklace now like boulders, peering into a motel window"),
            ("Colossmouse", "Brawl/Fright", "enormous mouse in a flowing sundress striding over a tiny 1950s highway, pearls the size of cars, drive-in poster colors"),
        ],
        evos=["Level 28 at night under a clear sky", "Level up holding a Giant Pearl"],
    ),
    # 15 replacement seed pods
    dict(
        line="Podling",
        nod="the alien seed pods that grow perfect sleeping copies of people in a quiet town",
        stages=[
            ("Podling", "Verdant/Mind", "little green seed pod with leafy eyelids, splitting open to show a sleepy face inside"),
            ("Duplipod", "Verdant/Mind", "big glossy greenhouse pod splitting open to reveal a calm, perfect, blank-eyed copy, pointing and shrieking"),
            ("Orchardupe", "Verdant/Mind", "huge vine-wrapped pod tree heavy with glossy sleeping pods, each one humming the same calm lullaby under a quiet town moon"),
        ],
        evos=["Level up while another party member is Asleep, with the pod in the party", "Level 42 in Dreamlane at night"],
    ),
    # 16 giant desert spider of the B-movie
    dict(
        line="Webbadune",
        nod="the giant desert tarantula from the lab that grew to the size of a barn",
        stages=[
            ("Webbadune", "Venom/Stone", "fuzzy sepia tarantula spiderling with eight shiny black eyes, sitting in a lab dish in the desert"),
            ("Mesaweb", "Venom/Stone", "horse-sized fuzzy tarantula crawling over a desert ridge at dusk, tumbleweed caught in its fur"),
            ("Canyonarach", "Venom/Fright", "mountain-sized tarantula rising over a desert highway at night, eight eyes reflecting headlights and the moon"),
        ],
        evos=["Level 20", "Level 44 in a sandy place at night"],
    ),
    # 17 fear-fed spine creature (the gimmick theater)
    dict(
        line="Tinglepede",
        nod="the creature that lives in your spine and grows when you're scared, stopped only by screaming",
        stages=[
            ("Tinglepede", "Fright/Volt", "small sepia centipede with a crackling white glow along its back, tiny buzzers on every leg"),
            ("Shivermaw", "Fright/Volt", "long armored centipede rattling under theater seats, buzzing sparks jumping between its legs into the audience"),
            ("Screamcoil", "Fright/Volt", "giant coiled centipede wrapped around a whole theater balcony, every seat buzzing with its sparks as the audience shrieks and laughs"),
            ("Gimmickrail", "Fright/Volt", "colossal glowing centipede curled around a drive-in movie screen at midnight, lightning crackling from its legs to every car speaker below"),
        ],
        evos=["Level up after its side is hit by 20 Fear moves (scream at the screen!)", "Level 40", "Level up at the Starlite Drive-In at midnight"],
    ),
    # 18 ghost-viewer glasses
    dict(
        line="Peeperier",
        nod="the haunted mansion of a dozen ghosts that you can only see through special viewer glasses",
        stages=[
            ("Peeperier", "Spirit/Mind", "tiny tarsier with huge round eyes wearing red-and-blue paper viewer glasses, little ghosts reflected in the lenses"),
            ("Spectacler", "Spirit/Mind", "tarsier in a velvet smoking jacket holding up big viewer goggles, faint ghosts drifting around it"),
            ("Dozenghast", "Spirit/Fright", "grand tarsier in a glowing goggle crown, a ring of twelve friendly little ghosts circling it, making thirteen"),
        ],
        evos=["Use Ghost Glasses", "Level up with 12 Spirit-type Echoes inscribed in the Lorebook"],
    ),
    # 19 wax museum
    dict(
        line="Waxolotl",
        nod="the wax museum where the lifelike figures seem a little too lifelike",
        stages=[
            ("Waxolotl", "Blaze/Fright", "little salamander made of creamy candle wax with a tiny lit wick on its head, wax drips like freckles"),
            ("Tallowisp", "Blaze/Fright", "salamander of melting wax posing on a museum pedestal with a velvet rope, flame flickering on its crown"),
            ("Museumolt", "Blaze/Spirit", "grand wax salamander curator in a candlelit gallery of still wax statues that turn their heads when you look away"),
        ],
        evos=["Level 26", "Level up at the Lobby at midnight"],
    ),
    # 20 the cursed shadow-cat woman
    dict(
        line="Pantherin",
        nod="the shy woman who fears she turns into a shadowy panther when her feelings run high",
        stages=[
            ("Pantherin", "Shadow", "small black panther kitten in a 1940s scarf, green eyes, its own shadow slightly too big"),
            ("Stalkitten", "Shadow/Fright", "sleek panther padding beside a dark swimming pool, only its shadow on the wall shows claws and a snarl"),
            ("Noirpanther", "Shadow/Fright", "elegant huge black panther in moonlit film-noir shadows, green eyes glowing, a silk scarf trailing behind"),
        ],
        evos=["Level up with high Bond at night", "Level 40 in a dark place"],
    ),
    # 21 the flocking birds
    dict(
        line="Perchcrow",
        nod="the seaside town where every bird in town suddenly gathers on the jungle gym and attack",
        stages=[
            ("Perchcrow", "Gale/Fright", "small crow sitting very still on a schoolyard jungle gym, head tilted, watching you with one shiny eye"),
            ("Flockrow", "Gale/Fright", "crow with two smaller crows perched on its wings, crowding along a telephone wire over a seaside town"),
            ("Gatherave", "Gale/Fright", "big crow leading a whirling dark flock past a lighthouse, feathers swirling like a storm cloud"),
            ("Murderwing", "Gale/Dread", "huge crow made of a hundred smaller crows, shaped like one giant bird, perched over a farmhouse roof"),
            ("Skyflockor", "Gale/Dread", "colossal crow formed by a sky-covering flock blotting out the sunset over a whole coastal town, eyes like two lighthouse beams"),
        ],
        evos=["Level 15", "Level 28 with 2 Gale types in the party", "Level 42", "Level up during a thunderstorm in Thunderhead Bay"],
    ),
    # 22 the glowing-eyed children
    dict(
        line="Lambsight",
        nod="the strange quiet children with pale hair and glowing eyes who all think together",
        stages=[
            ("Lambsight", "Mind/Fright", "fluffy white lamb with neat pale wool and softly glowing silver eyes, standing very still and calm"),
            ("Flockmind", "Mind/Fright", "lamb with brilliant glowing eyes, four identical lamb silhouettes behind it all staring the same direction"),
            ("Hivewool", "Mind/Dread", "tall regal lamb with a cloud of pale wool and blazing eyes, a ring of glowing-eyed lambs linked by light around it"),
        ],
        evos=["Level 25 with 2 Mind types in the party", "Level 45"],
    ),
    # 23 the shy prom queen with mind powers (SPLIT: gentle crowning vs. prom-night fury)
    dict(
        line="Cygnelle",
        nod="the shy teen with mind powers whose prom night goes terribly wrong",
        stages=[
            ("Cygnelle", "Mind", "small grey cygnet with downy feathers looking shyly down, a few little objects floating around it"),
            ("Promswan", "Mind/Fright", "young white swan in a pastel prom gown and glittery tiara, gym-floor balloons floating up around it"),
            ("Tiaragale", "Mind/Fright", "furious swan levitating above a gym stage, prom streamers whirling, doors slamming shut by themselves, eyes wide"),
        ],
        evos=["Level 18", "Level 36 at the Lobby on a blood moon night"],
        split=dict(at=1, method="Level 36 with max Bond (you stand by it at the prom)", stages=[
            ("Crowncygne", "Mind/Radiant", "graceful white swan queen in a glowing tiara, floating gently over a starry dance floor, smiling"),
            ("Promregent", "Mind/Divine", "majestic swan queen on a throne of floating prom flowers and lights, everyone applauding"),
        ]),
    ),
    # 24 the snowbound hotel, the twins and the hedge maze
    dict(
        line="Twinhog",
        nod="the snowbound mountain hotel with the twins in the hallway, the hedge maze and the haunted typewriter",
        stages=[
            ("Twinhog", "Frost/Fright", "two identical baby hedgehogs holding paws in frosty knit scarves, snowflakes drifting around them"),
            ("Hedgemaze", "Frost/Fright", "hedgehog twins grown into one creature whose quills are a frosted hedge maze, footprints winding through the snow"),
            ("Typewrath", "Frost/Fright", "big frosty hedgehog clacking a typewriter on its back, endless pages of the same line spilling into the snow"),
            ("Overlodge", "Frost/Spirit", "towering ice hedgehog whose back is a whole snowbound mountain hotel, glowing windows and a ballroom of ghost dancers"),
        ],
        evos=["Level 20 in snow", "Level up with the Snowbound Room Key held", "Level 50 at the Arctic Outpost set"],
    ),
    # 25 the glowing ghost-ship fog
    dict(
        line="Fogcrab",
        nod="the glowing fog that rolls in over a seaside town carrying the ghost sailors of an old shipwreck",
        stages=[
            ("Fogcrab", "Tide/Spirit", "small hermit crab living in a rusty ship lantern, glowing fog leaking out of its shell"),
            ("Mistclaw", "Tide/Spirit", "hermit crab wearing a broken ship hull as its shell, ghostly sailor lights glowing in the portholes"),
            ("Wreckhaze", "Tide/Fright", "huge hermit crab carrying a whole glowing ghost ship as its shell, a bank of glowing fog rolling ahead of it"),
        ],
        evos=["Level 24 in fog or rain", "Level up at Thunderhead Bay at midnight"],
    ),
    # 26 the flying silver sphere of the mortuary
    dict(
        line="Chromadil",
        nod="the flying silver sphere that zips down the halls of a creepy mortuary, and the tall undertaker who sends it",
        stages=[
            ("Chromadil", "Metal/Fright", "tiny armadillo whose shell is polished mirror-chrome, rolled into a gleaming ball that hovers a little off the ground"),
            ("Spherollo", "Metal/Fright", "chrome armadillo ball zipping down a marble hallway, little whirring fins popping out of its shell"),
            ("Undertaller", "Metal/Dread", "very tall gaunt armadillo in an undertaker's suit, chrome spheres orbiting it in a silent marble mortuary"),
        ],
        evos=["Level 22", "Level 44 at a graveyard or in a dark place"],
    ),
    # 27 the jealous haunted car
    dict(
        line="Fenderbug",
        nod="the jealous vintage car that drives itself and fixes its own dents",
        stages=[
            ("Fenderbug", "Metal/Fright", "small beetle shaped like a midnight-purple 1950s car with sepia chrome fins, glowing headlight eyes"),
            ("Tailfinor", "Metal/Fright", "big shiny beetle-car with purple paint and sweeping tail fins, headlights blazing and the radio playing oldies by itself"),
            ("Chromeroar", "Metal/Dread", "enormous gleaming beetle-car with a grille like a grin, chrome fins sweeping like wings, headlights flaring as it rolls itself out of a dark garage"),
        ],
        evos=["Level 30 after its dents heal on their own (restore it from 1 HP 10 times)", "Use a Remake Reel (the sequel!)"],
    ),
    # 28 the masked miner of the valentine town
    dict(
        line="Minemole",
        nod="the gas-masked miner who returns to the little mining town every Valentine's Day",
        stages=[
            ("Minemole", "Stone/Fright", "little mole in a round miner's helmet with a lamp, a small gas mask around its neck, holding a candy heart"),
            ("Shaftmask", "Stone/Fright", "mole in grey coveralls and a gas mask, helmet lamp glowing, carrying a heart-shaped candy box down a mine shaft"),
            ("Valentunnel", "Stone/Dread", "huge mole miner looming out of a dark mine tunnel, lamp beam sweeping, paper valentine hearts swirling around it"),
        ],
        evos=["Level 22 in a cave", "Level up holding a Candy Heart on February 14 (in-game)"],
    ),
    # 29 the spirit you call in the mirror (bees)
    dict(
        line="Mirrorbee",
        nod="the spirit you summon by saying its name five times in the mirror, who arrives with a swarm of bees",
        stages=[
            ("Mirrorbee", "Fright/Mind", "plump honeybee peeking out of a small hand mirror, one tiny honey drop on its antenna"),
            ("Hivegleam", "Fright/Mind", "honeybee in a long sepia coat buzzing out of a bathroom mirror, a small cloud of bees humming around it"),
            ("Swarmglass", "Fright/Spirit", "towering bee spirit in a long coat inside a giant ornate mirror, a whirling golden swarm shaped like its silhouette"),
        ],
        evos=["Level 22", "Use the move Mirror Call 5 times in one battle"],
    ),
    # 30 the cute pet with three rules (SPLIT: obey the rules vs. feed it after midnight)
    dict(
        line="Glidget",
        nod="the cute little pet with three rules: no bright light, never get it wet, and never feed it after midnight",
        stages=[
            ("Glidget", "Toon", "tiny fluffy sugar glider with big moist purple eyes and floppy ears, humming a little song"),
            ("Snugglider", "Toon/Radiant", "cuddly sugar glider in a tiny knitted scarf gliding over a snowy town at Christmas, eyes sparkling"),
            ("Yulegleam", "Toon/Radiant", "big fluffy sugar glider in a cozy knitted cape gliding over a snowy town square, soft fairy-light sparkles trailing from its ears"),
        ],
        evos=["Level 30 with max Bond during the day (but never in bright sunlight)", "Level up after walking 3,000 steps with it leading the party"],
        split=dict(at=0, method="Level up after midnight holding a Midnight Snack", stages=[
            ("Mischglide", "Toon/Fright", "scaly grinning sugar glider with long ears and a spiky mohawk, swinging from a chandelier, popcorn flying"),
            ("Prankmaw", "Toon/Dread", "big scaly glider gang leader in sunglasses at a ruined movie theater, a crowd of little copies laughing behind it"),
        ]),
    ),
    # 31 the giant underground worms
    dict(
        line="Burrowl",
        nod="the giant underground worms that hunt by sound in a tiny desert town",
        stages=[
            ("Burrowl", "Stone/Fright", "small sandy worm-mole poking its head out of the dirt, three little tongue feelers waving"),
            ("Quakeworm", "Stone/Fright", "long armored sand worm bursting out of the desert floor, a ring of feeler-tongues listening for footsteps"),
            ("Rumblemaw", "Stone/Fright", "huge armored sandworm tunneling under a desert road, the ground cracking in a line behind it"),
            ("Dunebellow", "Stone/Dread", "colossal sandworm queen rising out of a canyon, rocks pouring off its armored back, feelers as long as trees"),
        ],
        evos=["Level 18 in a sandy place", "Level 34", "Level up after winning 10 battles without moving first"],
    ),
    # 32 the giant harmless mascot
    dict(
        line="Mallowpup",
        nod="the harmless thought that becomes a giant smiling marshmallow mascot stomping through the city",
        stages=[
            ("Mallowpup", "Toon/Fright", "squishy white marshmallow seal pup with a tiny purple bow, round cheerful face and toasted edges"),
            ("Puffsquish", "Toon/Fright", "big bouncy marshmallow seal with a giant grin waddling between city cars, little toasted brown spots"),
            ("Stompuff", "Toon/Fright", "skyscraper-sized smiling marshmallow seal stomping down a city avenue at night, sticky goo on its flippers"),
        ],
        evos=["Level 20", "Level up after thinking of something harmless (use the move Happy Thought)"],
    ),
    # 33 the afterlife prankster you call three times
    dict(
        line="Afterbug",
        nod="the rude afterlife prankster who appears when you say his name three times",
        stages=[
            ("Afterbug", "Spirit/Toon", "small dung beetle with mossy green fuzz in a purple-and-sepia checkered jacket, grinning"),
            ("Bioscarab", "Spirit/Toon", "dung beetle in a big checkered suit popping out of a model town, an afterlife rulebook under its arm"),
            ("Waitroomor", "Spirit/Toon", "towering beetle showman in a checkered suit in a crowded afterlife waiting room, taking a number and laughing"),
        ],
        evos=["Level 22", "Use the move Name Call 3 times in a row"],
    ),
    # 34 the singing hungry plant
    dict(
        line="Snapsprout",
        nod="the singing flower-shop plant that keeps asking to be fed",
        stages=[
            ("Snapsprout", "Verdant/Toon", "small potted venus flytrap with lipsticked lips and big leaves, wiggling hungrily in a coffee can"),
            ("Feedleaf", "Verdant/Toon", "taller flytrap with a toothy grin singing into a microphone vine, leaves bopping in a flower shop window"),
            ("Chompetal", "Verdant/Fright", "huge flytrap filling the whole flower shop, vines snaking out the door, mouth open in a big song"),
            ("Floracroon", "Verdant/Fright", "gigantic crooning flytrap towering over the city skyline, spotlight on it, a chorus of little pod plants singing backup"),
        ],
        evos=["Level 16", "Level up after eating 20 treats", "Level 50 while knowing the move Showstopper"],
    ),
    # 35 the rolling killer tomatoes (comedy)
    dict(
        line="Tomatumble",
        nod="the low-budget comedy where tomatoes roll around attacking the city",
        stages=[
            ("Tomatumble", "Verdant/Toon", "small shiny red tomato with a leafy cap, tiny angry eyebrows, rolling across a picnic blanket"),
            ("Saucerush", "Verdant/Toon", "huge red tomato rolling down a hill, a pile of smaller grumpy tomatoes bouncing after it"),
            ("Vinevalanche", "Verdant/Toon", "giant red tomato tumbling down a farm road wrapped in curling green vines, a rolling wave of grumpy little tomatoes behind it"),
            ("Tumbletide", "Verdant/Brawl", "house-sized tomato with fierce leafy eyebrows bowling through a cardboard city set, tiny tomatoes riding on its vines like a parade"),
            ("Saucelossus", "Verdant/Toon", "colossal shiny tomato as tall as a water tower, crowned with a leafy cap, a whole marching army of grumpy tomatoes rolling at its feet"),
        ],
        evos=["Level 25 with 2 other Tomatumble-line Echoes in the party", "Level 36 in the Tomato Patch", "Level 48", "Level up after winning 15 battles with it in the lead"],
    ),
    # 36 the croaking cursed-house ghost and its cat
    dict(
        line="Croakchild",
        nod="the pale croaking ghost child and black cat of the cursed house, whose curse clings to anyone who enters",
        stages=[
            ("Croakchild", "Spirit/Fright", "small chalk-white tree frog with huge dark eyes and a black kitten tail, making a low croaking rattle"),
            ("Stairsulk", "Spirit/Fright", "pale tree frog crawling slowly down a dark wooden staircase, long black hair hanging over its face"),
            ("Clingcurse", "Spirit/Dread", "tall white frog ghost in a dim house, peeking from under every blanket, black cat eyes glowing in the closet"),
        ],
        evos=["Level 26 in a house", "Level 46 after visiting 10 houses in the Marquee"],
    ),
    # 37 the ghosts that come through the internet
    dict(
        line="Screenmoth",
        nod="the lonely ghosts that slip into the world through the internet and rooms sealed with red tape",
        stages=[
            ("Screenmoth", "Pixel/Spirit", "small grey moth with dim blue-screen wings glowing like an old monitor, a few pixels flickering off it"),
            ("Dialupwing", "Pixel/Spirit", "moth flickering inside a chunky old computer monitor, a webcam image of an empty room on its wings"),
            ("Tapesealed", "Pixel/Dread", "huge moth ghost spreading out of a door sealed with red tape, its body fading into static and shadow"),
        ],
        evos=["Level up at Static Video", "Level 44 while holding a Roll of Red Tape"],
    ),
    # 38 the snow woman of the ghost-story anthology
    dict(
        line="Snowvixen",
        nod="the pale snow woman of the old ghost-story anthology who spares a young woodcutter in a blizzard",
        stages=[
            ("Snowvixen", "Frost/Spirit", "white arctic fox kit with frosty blue eyes and a tiny kimono sash, its breath sparkling with snow"),
            ("Blizzarine", "Frost/Spirit", "elegant white fox in a flowing ice-blue kimono drifting through a snowy forest, breath freezing the air"),
            ("Yukimantle", "Frost/Spirit", "tall graceful white fox spirit in a long kimono of snowflakes, standing in a painted blizzard"),
        ],
        evos=["Level 24 in snow", "Use a Moon Charm at midnight"],
    ),
    # 39 the hungry country house and its white cat (single stage)
    dict(
        line="Portrapuss",
        nod="the psychedelic country house where a fluffy white cat lives in a painting and the piano bites",
        stages=[
            ("Portrapuss", "Toon/Spirit", "fluffy white cat lounging inside an ornate picture frame, glowing green eyes, a toothy grand piano behind it"),
            ("Framewhisk", "Toon/Spirit", "fluffy white cat stepping halfway out of a tall gilded frame, swirling psychedelic colors behind it and piano keys grinning at its paws"),
            ("Parlorpurr", "Toon/Mind", "big fluffy white cat lounging on a velvet chaise in a swirling rainbow parlor, every painting on the walls showing its glowing green eyes"),
            ("Manoryowl", "Spirit/Toon", "giant fluffy white cat curled around an entire country house, its tail wrapping the roof and the grand piano playing itself in its paws"),
        ],
        evos=["Level 30 in the Portrait Gallery", "Level up with max Bond at midnight", "Level 55 during a blood moon"],
    ),
    # 40 the found-footage woods and stick figures
    dict(
        line="Twigfawn",
        nod="the found-footage woods where lost campers find stick figures hanging in the trees",
        stages=[
            ("Twigfawn", "Verdant/Fright", "small fawn made of twigs and moss, a stick-figure charm hanging from its antler nub, a camcorder strap round its neck"),
            ("Stickstag", "Verdant/Fright", "deer of tied branches standing in dark woods at night, shaky camcorder light on it, stick figures dangling"),
            ("Corneroot", "Verdant/Dread", "towering stick-figure stag facing the corner of an old cabin cellar, the woods twisting into a dark ring around it"),
        ],
        evos=["Level 22 in a forest at night", "Level up with the lantern out after 3 nights"],
    ),
    # 41 the night-vision home camera ghost
    dict(
        line="Nightlens",
        nod="the home security camera footage where doors open by themselves at 3 AM",
        stages=[
            ("Nightlens", "Pixel/Spirit", "tiny bush baby with enormous green night-vision eyes perched on a camcorder tripod, a red REC light blinking"),
            ("Tripodeer", "Pixel/Spirit", "bush baby standing on a tall tripod in a dark bedroom, green night-vision glow, the door behind it slowly opening"),
            ("Footagaunt", "Pixel/Dread", "huge pale bush baby ghost glimpsed only in green static, timestamp 3:00 AM glowing, sheets lifting off the bed"),
        ],
        evos=["Level 20 at night", "Level up at exactly 3 AM (3:00-3:59 on the clock)"],
    ),
    # 42 the boy who sees ghosts (SPLIT: the twist ending)
    dict(
        line="Seelemur",
        nod="the quiet boy who sees ghosts, and the twist ending that changes everything",
        stages=[
            ("Seelemur", "Mind", "small ring-tailed lemur in a sweater with huge worried eyes, hiding in a blanket fort, whispering"),
            ("Glimpsur", "Mind/Spirit", "lemur kneeling by a church-candle fort, breath fogging in the cold air, pale ghosts waiting politely nearby"),
            ("Sightmentor", "Mind/Radiant", "grown wise lemur who helps lost ghosts move on, lit by warm lamp light, a line of grateful spirits behind it"),
        ],
        evos=["Level 22 in a cold place", "Level 42 with max Bond"],
        split=dict(at=1, method="Level up after the Twist Ending story event at the Hilltop Haunted House", stages=[
            ("Twistghast", "Spirit/Fright", "lemur ghost in a sepia suit who only just realized it was a ghost all along, faded, with a gentle shocked look"),
            ("Revealemur", "Spirit/Dread", "luminous lemur spirit at peace, a wedding ring glowing on its tail, fading into soft morning light"),
        ]),
    ),
    # 43 the slow walker that always follows
    dict(
        line="Trailsnail",
        nod="the slow-walking curse that follows you forever, always walking straight toward you",
        stages=[
            ("Trailsnail", "Shadow/Fright", "small grey snail with a calm blank face, a faint shadow trail behind it, always pointed at you"),
            ("Pursuell", "Shadow/Fright", "snail with a tall dark spiral shell sliding steadily down an empty suburban street at dusk"),
            ("Stillstride", "Shadow/Fright", "big snail with a spooky smooth face and a shell like an old house, gliding through a school hallway, never hurrying"),
            ("Endlesshell", "Shadow/Dread", "huge snail whose spiral shell is made of looping streets, a glowing trail circling the whole town"),
            ("Neverslow", "Shadow/Dread", "colossal snail under a violet dusk sky, shadowy copies of it walking in from every direction across the clouds"),
        ],
        evos=["Level 15", "Walk 5,000 steps with it in the party", "Level 40", "Walk 20,000 steps with it in the party"],
    ),
    # 44 the sound-hunting creatures in a silent world
    dict(
        line="Hushear",
        nod="the blind creatures that hunt anything that makes a sound, so a family lives in total silence",
        stages=[
            ("Hushear", "Stone/Fright", "small eyeless pangolin with huge layered ear flaps, curled up and listening in the quiet"),
            ("Silencale", "Stone/Fright", "lanky armored pangolin with ear flaps unfolding like petals, standing frozen in a silent cornfield"),
            ("Quietfold", "Stone/Dread", "huge armored pangolin with giant ear petals spread wide, stalking across a moonlit farm, sand paths underfoot"),
        ],
        evos=["Level 22", "Level up after winning 10 battles without using sound moves"],
    ),
    # 45 the birthday time loop (SPLIT: the masked killer vs. the final girl who becomes the hunter)
    dict(
        line="Loopossum",
        nod="the birthday time loop where the same day repeats until she unmasks the baby-faced killer",
        stages=[
            ("Loopossum", "Fright", "small opossum in a grinning paper birthday-cake mask and party hat, holding a single glowing candle"),
            ("Partymask", "Fright/Dread", "opossum in a hooded sepia jacket and cake mask, lurking behind a college bell tower with party streamers"),
            ("Repeatdusk", "Fright/Dread", "tall opossum in a cake mask surrounded by floating clocks all stuck at the same hour, birthday balloons drifting"),
        ],
        evos=["Level 20 on your birthday (in-game)", "Level 40"],
        split=dict(at=1, method="Faint and be revived 9 times in one in-game day (it learns from every loop)", stages=[
            ("Loopbreaker", "Brawl/Radiant", "bold opossum holding the cracked cake mask up like a trophy, clock hands spinning free behind it"),
            ("Sunrisossum", "Brawl/Radiant", "heroic opossum in a party crown waking up to a brand new sunrise, a calendar finally turned to the next day"),
        ]),
    ),
    # 46 the misunderstood backwoods friends (SPLIT: the friendly truth vs. the campfire rumor)
    dict(
        line="Woodchum",
        nod="the friendly backwoods buddies on a fishing trip who get mistaken for killers by panicking campers",
        stages=[
            ("Woodchum", "Verdant/Brawl", "chubby woodchuck in a trucker cap and plaid overalls, waving hello with a fishing pole"),
            ("Cabinchuck", "Verdant/Brawl", "big woodchuck in overalls fixing up an old cabin, a friendly grin, a bucket of berries in its paw"),
            ("Neighborbuck", "Verdant/Radiant", "huge kindly woodchuck sitting on a porch swing with a guitar, lantern lit, campers sitting safely around it"),
        ],
        evos=["Level 20", "Level 38 with max Bond"],
        split=dict(at=1, method="Level up with low Bond after hearing the Campfire Rumor (it becomes what everyone feared)", stages=[
            ("Rumorchuck", "Fright/Brawl", "scowling woodchuck in a work shirt standing in the dark woods, only its glowing eyes lit by a flashlight"),
            ("Myththicket", "Fright/Dread", "giant shadowy woodchuck as tall as the pine trees, made from every scary campfire tale, mist curling around it"),
        ]),
    ),
    # 47 MULTI-FORM: the ticket stub (the meta horror movie with a monster for every nightmare)
    dict(
        line="Stubbit",
        nod="the meta horror movie where a hidden control room keeps every kind of monster in its own elevator box",
        stages=[
            ("Stubbit", "Fright", "tiny paper movie-ticket stub creature with a torn edge, a perforated grin and two stubby feet, ADMIT ONE across its belly"),
        ],
        evos=[],
        forms=[
            ("Watch a Slasher Reel", "Stubslash", "Fright/Brawl", "ticket stub creature in a plain painted mask and work coveralls, standing still at the end of a dim hallway", ("Level 36 at night", "Matineemask", "Fright/Brawl", "tall ticket stub creature in a plain painted mask and long work coat, its torn edge fluttering as it stands under a flickering EXIT sign")),
            ("Watch a Creature Reel", "Stubscale", "Fright/Tide", "ticket stub creature with webbed fins and scaly green paper skin, rising out of a puddle", ("Level 36 in fog or rain", "Lagoonticket", "Fright/Tide", "big scaly green ticket stub creature with sweeping fins and gills, rising from a misty lagoon with ADMIT ONE glowing on its chest")),
            ("Watch a Ghost Reel", "Stubwhisp", "Fright/Spirit", "see-through glowing ticket stub floating in a white sheet, two eye holes and a soft wail", ("Level up at midnight", "Stubshroud", "Fright/Spirit", "towering glowing ticket stub draped in a long flowing sheet, drifting through a dark theater as dozens of tiny paper ghosts follow it")),
            ("Watch a Witch Reel", "Stubhex", "Fright/Mind", "ticket stub creature in a crooked pointed hat stirring a tiny bubbling cauldron of green light", ("Level 36 while it knows Mirror Call", "Stubcoven", "Fright/Mind", "tall ticket stub creature in a sweeping pointed hat and starry cloak, stirring a huge cauldron as glowing green ticket confetti swirls up")),
            ("Watch a Vampire Reel", "Stubfang", "Fright/Shadow", "ticket stub creature in a red-lined black cape with two little paper fangs, hanging upside down", ("Level up during a blood moon", "Stubcastle", "Fright/Shadow", "grand ticket stub creature in a high-collared red-lined cape, paper fangs gleaming, a little cardboard castle and paper bats behind it")),
            ("Watch a Space Reel", "Stubstar", "Fright/Volt", "ticket stub creature in a glass fishbowl helmet with antennae, riding a tiny spinning silver saucer", ("Level up at the Starlite Drive-In", "Stubsaucer", "Fright/Volt", "big ticket stub creature in a gleaming bubble helmet piloting a full-size silver saucer, ray-gun sparkles crackling from its antennae")),
            ("Watch a Comedy Reel", "Stubgiggle", "Fright/Toon", "ticket stub creature in a rubber monster mask with googly eyes, laughing in a tub of popcorn", ("Level up with max Bond", "Stubjamboree", "Fright/Toon", "big ticket stub creature in a giant wobbly monster suit with googly eyes, surfing a wave of popcorn while a crowd of little stubs cheers")),
            ("Watch a Footage Reel", "Stubstatic", "Fright/Pixel", "ticket stub creature filmed in shaky green night vision, a red REC dot blinking on its forehead", ("Level 36 at Vault Video", "Stubsignal", "Fright/Pixel", "tall ticket stub creature made of rolling green night-vision static, a camcorder lens eye and REC lights blinking all over its paper body")),
        ],
    ),
    # 48 the pop-up book monster
    dict(
        line="Popagloom",
        nod="the creepy pop-up storybook whose monster won't go away once you've let it in",
        stages=[
            ("Popagloom", "Fright/Shadow", "small paper praying mantis folded out of a dark pop-up book page, long paper fingers, a creepy rhyme printed on its back"),
            ("Foldwhisper", "Fright/Shadow", "tall paper mantis in a folded cloak stepping out of a pop-up book, its long shadow-fingers tapping on the bedroom door"),
            ("Cellarfold", "Fright/Dread", "huge paper mantis living peacefully in a basement, a little bowl of worms beside it, still a bit spooky"),
        ],
        evos=["Use a Pop-Up Book at night", "Level up with max Bond (you learn to live with it)"],
    ),
    # 49 the flying-saucer sky animal (single stage)
    dict(
        line="Saucermanta",
        nod="the flying-saucer-shaped sky animal hiding in one cloud that never moves, which swallows anything that looks at it",
        stages=[
            ("Saucermanta", "Gale/Fright", "huge disc-shaped sky manta ray hiding in a single still cloud, unfurling into a giant square flag-like shape of shimmering white cloth"),
            ("Nimbusray", "Gale/Fright", "vast cloud-white manta spreading shimmering cloth wings across the whole sky, a ring of tiny floodlight eyes glowing along its rim"),
            ("Horizonray", "Gale/Dread", "sky-filling manta whose shimmering cloth wings stretch from horizon to horizon at sunset, the drive-in lights twinkling far below it"),
        ],
        evos=["Level 50 under a clear sky", "Level up after finishing Red Carpet Night (MAR-X05)"],
    ),
    # 50 the horned holiday punisher
    dict(
        line="Belljingle",
        nod="the horned holiday goat-demon who visits naughty houses at Christmas",
        stages=[
            ("Belljingle", "Frost/Dread", "small shaggy goat kid with curly horns and a string of brass sleigh bells, a little sack over its shoulder"),
            ("Naughtyhorn", "Frost/Dread", "tall shaggy goat on two legs in a snowstorm, long horns, bells clanging, a bulging sack and a bundle of birch twigs"),
            ("Yuletower", "Frost/Fright", "towering horned goat looming over a snowy rooftop on a blood-moon Christmas Eve, gingerbread helpers marching behind it"),
        ],
        evos=["Level 25 in snow", "Level up on Christmas Eve (in-game Dec 24) after losing a battle"],
    ),
]

"""Hollowmere expansion: 50 new creature families (Cryptids & Monsters Realm, signature type Dread).

Palette: misty green, swamp brown, moonlight blue, campfire orange. Every family nods to a different
public-domain cryptid, folklore monster or classic literary monster, kept family-friendly spooky.
"""

FAMILIES = [
    # 1. Wendigo-type: a hunger curse that can be lifted (SPLIT: cursed vs freed)
    dict(
        line="Gnawfawn",
        nod="the antlered, ever-hungry winter spirit of north-woods legend (wendigo-type), told here as a curse that can be lifted",
        stages=[
            ("Gnawfawn", "Frost", "gaunt little white fawn with frost-tipped antler nubs, hollow moonlight-blue eyes and a tummy that rumbles in the snow"),
            ("Hungerhorn", "Frost/Dread", "lanky pale deer-creature with branching icy antlers, shaggy ribbed fur and breath that freezes into curling mist"),
            ("Famishade", "Frost/Dread", "towering thin antlered stalker of the snowy pines, frost trailing from its long claws and blue fog pooling around its hooves"),
            ("Wintermaw", "Frost/Dread", "colossal antlered winter spirit whose antlers hold a whole frozen forest, a blizzard swirling from its open jaws under a pale moon"),
        ],
        evos=["Level 20", "Level 36 in a blizzard on Frostpeak", "Level 54"],
        split=dict(at=1, method="Level 36 at max Bond after sharing a meal at the Barrow's Rest campfire (the hunger curse breaks)", stages=[
            ("Hearthstag", "Frost/Radiant", "sturdy white stag with a full fluffy winter coat, its antlers wrapped in a warm orange campfire glow"),
            ("Kindlehorn", "Blaze/Frost", "great white elk spirit whose antlers burn like a gentle campfire, melting the snow into wildflowers beneath it"),
        ]),
    ),
    # 2. Kappa
    dict(
        line="Dishlet",
        nod="the kappa, the Japanese river imp with a water-filled dish on its head who must bow back when you bow to it",
        stages=[
            ("Dishlet", "Tide", "tiny green turtle-backed imp with a shallow dish of water on its head, a duck beak and webbed little hands"),
            ("Sumoshell", "Tide/Brawl", "stout turtle-shelled river imp crouched in a sumo stance, its head-dish brimming and sloshing, beak grinning"),
            ("Brookbeak", "Tide/Brawl", "muscular mossy river imp bowing politely, water pouring from its head-dish into a stream that coils around its arms"),
            ("Torrentkap", "Tide/Brawl", "giant river-guardian imp with a shell like a mossy boulder, a waterfall spilling endlessly from the great dish on its head"),
        ],
        evos=["Level 18", "Level up at Gloomwater Bog holding a Fresh Cucumber", "Level 48 after bowing (using Bow) 30 times"],
    ),
    # 3. Tanuki
    dict(
        line="Leafpup",
        nod="the tanuki, Japan's cheerful shapeshifting raccoon dog who balances a leaf on its head to change shape",
        stages=[
            ("Leafpup", "Verdant", "round brown raccoon-dog pup with a black eye mask, a green leaf balanced on its head and a bushy striped tail"),
            ("Fibnuki", "Verdant/Mind", "chubby raccoon-dog in a straw hat, half-disguised as a teakettle with its striped tail still poking out"),
            ("Drumbelly", "Verdant/Mind", "big-bellied raccoon-dog drumming on its round tummy under the moon, a swirl of leaves turning into lanterns around it"),
            ("Grandnuki", "Mind/Verdant", "huge jolly raccoon-dog elder in a leaf cloak, a whole illusion village of glowing lanterns rising from its giant leaf"),
        ],
        evos=["Level 17", "Use a Shifting Leaf", "Level 50 under a full moon"],
    ),
    # 4. Bunyip
    dict(
        line="Billabub",
        nod="the bunyip, the booming swamp creature of Australian billabong legend",
        stages=[
            ("Billabub", "Tide", "small furry swamp-brown water pup with seal flippers, a dog-like snout and reeds stuck in its whiskers"),
            ("Reedbellow", "Tide/Dread", "shaggy dark water beast half-hidden in reeds, cheeks puffed as it booms a deep call across the misty swamp"),
            ("Boomwallow", "Tide/Dread", "huge tusked swamp monster rising from a misty billabong, mud and lilies sliding off its shaggy back as it bellows"),
        ],
        evos=["Level 22", "Level up in Gloomwater Bog at night"],
    ),
    # 5. Mokele-mbembe
    dict(
        line="Mokelet",
        nod="mokele-mbembe, the long-necked river-blocking beast said to live in the swamps of the Congo Basin",
        stages=[
            ("Mokelet", "Stone", "little grey-green long-necked river reptile with stubby elephant-like legs and river pebbles on its back"),
            ("Damneck", "Stone/Tide", "long-necked swamp reptile lying across a river like a living dam, water rushing around its mossy grey body"),
            ("Basinsaur", "Stone/Tide", "enormous sauropod-like river guardian wading through jungle swamp, vines on its neck and a waterfall off its tail"),
        ],
        evos=["Level 25", "Level 46 after using Surf 50 times"],
    ),
    # 6. Selkie (SPLIT: returns to the sea vs chooses the shore)
    dict(
        line="Pelkit",
        nod="the selkie, the seal of Scottish and Irish island tales that sheds its skin to walk on land",
        stages=[
            ("Pelkit", "Tide", "round grey seal pup with huge dark eyes and a silvery pelt that looks one size too big"),
            ("Skinseal", "Tide/Spirit", "sleek seal whose silvery pelt slips off one shoulder like a coat, a shy glowing paw-hand peeking out"),
            ("Tidemantle", "Tide/Spirit", "graceful moonlit seal spirit wrapped tightly in its shimmering pelt, gliding through waves of blue mist"),
            ("Selkiara", "Tide/Spirit", "majestic seal queen of the moonlit sea with a pelt like a flowing silver gown and a crown of pearly sea foam"),
        ],
        evos=["Level 20", "Level 38 on the Morrowby shore under a full moon (it keeps its coat and returns to the sea)", "Level 55"],
        split=dict(at=1, method="Use a Sealskin Coat at the Morrowby Lighthouse (it chooses the shore)", stages=[
            ("Hearthseal", "Tide/Radiant", "seal-folk Echo standing on two feet, its pelt worn as a hooded cloak, holding a warm orange fishing lantern"),
            ("Harborkeep", "Tide/Radiant", "tall seal-folk keeper in a silver sealskin cloak, a lighthouse lamp glowing in its paws to guide boats home"),
        ]),
    ),
    # 7. Banshee (SPLIT: warning guardian vs mourning wail)
    dict(
        line="Wailette",
        nod="the banshee, the keening spirit of Irish family legend who cries out before a misfortune",
        stages=[
            ("Wailette", "Spirit", "small pale ghost wisp with long silver hair, a tattered grey shawl and a wide open mouth mid-cry"),
            ("Keenwisp", "Spirit/Dread", "floating ghostly figure in a hooded green cloak, silver hair streaming, her cry rippling the fog like water"),
            ("Dirgeveil", "Spirit/Dread", "tall mourning spirit in a flowing grey veil drifting over a misty moor, her wail shattering moonlight into shards"),
        ],
        evos=["Level 22 at night", "Level 40 in Gravenhollow at night"],
        split=dict(at=1, method="Level 40 at max Bond (it wails to warn, not to frighten)", stages=[
            ("Wardkeen", "Spirit/Radiant", "gentle guardian spirit in a glowing white shawl, her silver hair lit like a lighthouse beam sweeping through the fog"),
        ]),
    ),
    # 8. Golem
    dict(
        line="Claylet",
        nod="the clay golem of Prague legend, a guardian brought to life by a word written on its brow",
        stages=[
            ("Claylet", "Stone", "small lumpy river-clay figure with thumbprint dents and a single glowing letter pressed into its forehead"),
            ("Kilnguard", "Stone/Brawl", "sturdy baked-clay guardian with cracked orange kiln-fired arms and a glowing rune on its brow"),
            ("Runebrow", "Stone/Mind", "tall clay sentinel covered in carved glowing runes, a rolled paper scroll tucked into a slot in its forehead"),
            ("Clayward", "Stone/Mind", "massive clay protector standing at a town gate, runes glowing moonlight blue across its body and lanterns hung on its arms"),
            ("Templem", "Stone/Mind", "colossal ancient clay guardian whose body is a whole old stone town wall, a great glowing word blazing on its brow"),
        ],
        evos=["Level 18", "Use a Word Scroll", "Level 42", "Level 58 at max Bond"],
    ),
    # 9. Wyvern
    dict(
        line="Wyvlet",
        nod="the wyvern, the two-legged, sting-tailed dragon of European heraldry",
        stages=[
            ("Wyvlet", "Gale", "little two-legged dragonling with bat-like wings, a curled barbed tail and swamp-green scales"),
            ("Stingwing", "Gale/Venom", "lean wyvern swooping with its barbed tail raised, venom glowing green at the tip, leathery wings spread"),
            ("Heraldrake", "Gale/Venom", "proud two-legged dragon perched on a castle battlement like a crest, tattered banners caught on its wings"),
            ("Bannerwyrm", "Venom/Gale", "giant heraldic wyvern circling Castle Nocturne's towers, wings painted like great banners and a glowing venom tail"),
        ],
        evos=["Level 20", "Level 36", "Level 56 at Castle Nocturne"],
    ),
    # 10. Kelpie (SPLIT: wild water horse vs bridled)
    dict(
        line="Kelpfoal",
        nod="the kelpie, the shape-shifting water horse of Scottish lochs that can be tamed with its own bridle",
        stages=[
            ("Kelpfoal", "Tide", "dripping dark-green foal with a mane of tangled pondweed and shiny wet hooves leaving puddles"),
            ("Lochmare", "Tide/Dread", "sleek black-green water horse rising from the loch, weedy mane streaming and eyes glowing pale green in the fog"),
            ("Mistcharger", "Tide/Dread", "wild water horse galloping across the surface of a foggy loch, its body half made of crashing waves"),
            ("Floodsteed", "Tide/Dread", "colossal storm-dark water horse whose mane is a rushing flood, lightning-lit waves rearing behind it"),
        ],
        evos=["Level 24 in fog", "Level 44 at Loch Morrow at night", "Level 58"],
        split=dict(at=1, method="Use a Silver Bridle (it is tamed)", stages=[
            ("Bridlemere", "Tide/Radiant", "proud water horse wearing a gleaming silver bridle, its mane flowing like a clear stream and a saddle of shells"),
            ("Brookcourser", "Tide/Radiant", "noble river horse in silver tack galloping over moonlit water, every hoofbeat blooming into white water lilies"),
        ]),
    ),
    # 11. Jackalope
    dict(
        line="Antlerhop",
        nod="the jackalope, the antlered jackrabbit of Wild West tall tales",
        stages=[
            ("Antlerhop", "Verdant", "fluffy brown jackrabbit kit with tall ears and two tiny forked antlers sprouting between them"),
            ("Jackhorn", "Verdant/Brawl", "muscular long-eared jackrabbit with a big rack of deer antlers, leaping over sagebrush at sunset"),
            ("Sagerack", "Verdant/Brawl", "big rangy jackalope whose branching antlers sprout sagebrush and desert blossoms, thumping a hind foot like a drum"),
            ("Mesacrown", "Verdant/Stone", "legendary giant jackalope standing on a red mesa under a full moon, its antlers spreading like a sunset-lit tree of sandstone"),
        ],
        evos=["Level up at dusk in Whispering Pines", "Level 36", "Level up on Redrock Mesa during a full moon"],
    ),
    # 12. Thunderbird
    dict(
        line="Rumblet",
        nod="the thunderbird, the great storm-bringing sky bird of many Indigenous North American stories, shown as a respectful sky guardian",
        stages=[
            ("Rumblet", "Volt", "fluffy storm-grey eaglet with tiny crackling wingtips and a puff of rain cloud for a crest"),
            ("Stormbeak", "Volt/Gale", "young storm eagle with zigzag wing markings, sparks crackling off its feathers as it rides the wind"),
            ("Skyclap", "Volt/Gale", "huge eagle whose wingbeats clap like thunder, lightning flickering between its long flight feathers"),
            ("Cloudthrone", "Volt/Gale", "colossal sky-guardian eagle wrapped in storm clouds, its wings stretching across the whole sky, eyes flashing lightning"),
        ],
        evos=["Level 22", "Level up during a thunderstorm in Gravenhollow", "Level 58"],
    ),
    # 13. Ogopogo
    dict(
        line="Humplet",
        nod="Ogopogo, the many-humped lake serpent said to swim in Okanagan Lake, Canada",
        stages=[
            ("Humplet", "Tide", "small green lake serpent pup whose wavy back makes three cute humps above the water"),
            ("Coilhump", "Tide/Dread", "long lake serpent with a horse-like head and a row of humps rolling across the misty water"),
            ("Lakewinder", "Tide/Dread", "enormous many-humped serpent looping across a whole foggy lake, its horse-like head rising under the moon"),
        ],
        evos=["Level 20", "Level 46 in the fog called by the Fog Horn"],
    ),
    # 14. Fresno nightcrawler
    dict(
        line="Strollet",
        nod="the Fresno nightcrawler, the pale walking-trousers figure caught strolling past a security camera",
        stages=[
            ("Strollet", "Spirit", "small pale glowing figure that is just two long white legs with a tiny round top, waddling across a lawn"),
            ("Nightstrider", "Spirit/Shadow", "tall white stilt-legged figure striding silently down a moonlit street, its little head bobbing high above"),
            ("Moonstilt", "Spirit/Shadow", "towering pale stilt-legged spirit stepping over rooftops in long glowing strides, moonlight shining through its slim white legs"),
        ],
        evos=["Level 30 at night on Lamplight Lane", "Level up after walking 3,000 steps together with it leading the party"],
    ),
    # 15. La Llorona (SPLIT: moves on vs lingers)
    dict(
        line="Tearlet",
        nod="La Llorona, the weeping woman of Mexican folklore who wanders the riverbanks at night, searching",
        stages=[
            ("Tearlet", "Spirit", "little ghostly willow sprite in a white lace veil, glowing moonlight-blue tears dripping into the reeds"),
            ("Rivermourn", "Spirit/Tide", "veiled ghost spirit drifting along a misty riverbank, long willow-branch sleeves trailing in the water"),
            ("Wailwillow", "Spirit/Dread", "tall weeping willow ghost whose branches are a long white veil, her tears filling the river with blue fog"),
        ],
        evos=["Level 24 near water at night", "Level 42 at night in the rain"],
        split=dict(at=1, method="Use a Found Locket after reuniting the lost ducklings at Gloomwater Bog (it finds what it sought and moves on)", stages=[
            ("Dawnveil", "Spirit/Radiant", "serene white-veiled spirit glowing gold at sunrise, her tears turned to drifting fireflies, smiling at last"),
        ]),
    ),
    # 16. Werewolf / loup-garou (SPLIT: full-moon beast vs tamed)
    dict(
        line="Lupling",
        nod="the werewolf and the loup-garou of European and Louisiana bayou folklore, a beast that changes under the full moon",
        stages=[
            ("Lupling", "Dread", "scruffy brown wolf pup in a too-big plaid shirt, ears perked toward a crescent moon"),
            ("Moonruff", "Dread/Brawl", "half-wolf youngster with a shaggy mane bursting out of a torn plaid shirt, eyes glowing gold at the moon"),
            ("Garoulf", "Dread/Brawl", "towering two-legged wolf beast howling on a foggy bayou dock, full moon blazing behind its bristling mane"),
            ("Garoumane", "Dread/Shadow", "colossal shadow-furred wolf lord whose mane swirls like storm clouds, a giant full moon caught in its eyes"),
        ],
        evos=["Level 20 at night", "Level 38 under a full moon", "Level 55"],
        split=dict(at=1, method="Level 38 under a new moon holding a Moonsilver Collar (it is tamed)", stages=[
            ("Hearthwolf", "Brawl/Radiant", "big friendly wolf wearing a shining moonsilver collar, curled up beside a cozy porch lamp"),
            ("Lanternwolf", "Brawl/Radiant", "noble guardian wolf with a moonsilver collar and a lantern hung from it, leading lost hikers through the pines"),
        ]),
    ),
    # 17. Will-o'-the-wisp
    dict(
        line="Bogglim",
        nod="the will-o'-the-wisp, the drifting marsh light that leads travelers astray in British folklore",
        stages=[
            ("Bogglim", "Blaze", "tiny floating ball of flickering pale-green flame with two bright eyes, bobbing over a bog"),
            ("Marshflick", "Blaze/Spirit", "playful wisp of green-and-orange flame trailing sparks through the reeds, grinning like a lantern"),
            ("Lurelight", "Blaze/Spirit", "tall wispy flame spirit holding out a beckoning flame-hand, little ghost lights trailing behind it"),
            ("Wanderflame", "Blaze/Spirit", "grand marsh-fire spirit made of dozens of swirling wisp lights, a whole misty bog glowing beneath it"),
        ],
        evos=["Level 18 in fog", "Level 34 in Gloomwater Bog at night", "Level 52"],
    ),
    # 18. Cadejo (SPLIT: day protector vs night tester)
    dict(
        line="Cadepup",
        nod="the cadejo of Central American folklore: a white spirit dog that guards night walkers, and a black one that tests them",
        stages=[
            ("Cadepup", "Spirit", "shaggy spirit puppy, half white and half black, with glowing ember eyes and little goat-like hooves"),
            ("Paleguard", "Spirit/Radiant", "tall white spirit dog with goat hooves and glowing eyes, walking beside a lantern-lit dirt road"),
            ("Dawnhound", "Spirit/Radiant", "great white guardian hound blazing with soft dawn light, chains of flowers around its neck, eyes like stars"),
        ],
        evos=["Level 30 during the day", "Level 52"],
        split=dict(at=0, method="Level 30 at night", stages=[
            ("Duskcadejo", "Spirit/Dread", "lanky black spirit dog with goat hooves and ember-red eyes, rattling chains as it trots through the dark"),
            ("Gloamhound", "Shadow/Dread", "huge shadow-black hound with burning orange eyes and smoky fur, its rattling chains echoing down a moonlit road"),
        ]),
    ),
    # 19. Flatwoods monster
    dict(
        line="Spadelet",
        nod="the Flatwoods monster of West Virginia, the spade-hooded figure with glowing eyes and a hissing mist",
        stages=[
            ("Spadelet", "Metal", "small metallic figure with a big spade-shaped hood, round glowing eyes and a tiny pleated skirt"),
            ("Hoodhiss", "Metal/Venom", "tall green metal figure with a spade-shaped hood and claw hands, hissing a purple mist into the woods"),
            ("Spadecowl", "Metal/Venom", "towering hovering figure with an enormous ace-of-spades hood, glowing orange eyes and a cloud of eerie mist"),
        ],
        evos=["Level 24", "Level up in Ember Crater at night"],
    ),
    # 20. Dover Demon (single stage)
    dict(
        line="Doverling",
        nod="the Dover Demon of Massachusetts, the big-headed little figure with glowing orange eyes seen on a stone wall",
        stages=[
            ("Doverling", "Mind", "thin pale peach creature with a huge melon-shaped head, glowing orange eyes, crouched on a mossy stone wall"),
            ("Wallperch", "Mind", "lanky pale creature with long spindly fingers gripping the top of a stone wall, its melon head glowing a soft orange"),
            ("Glowgourd", "Mind/Dread", "tall thin figure with a lantern-bright melon head, orange eyes casting two beams across the foggy farm fields"),
            ("Orangaze", "Mind/Dread", "great pale watcher perched on an ancient stone wall under the stars, its huge head glowing like a harvest moon"),
        ],
        evos=["Level 24", "Level up at night knowing Warning Cry", "Level 52"],
    ),
    # 21. Mongolian death worm
    dict(
        line="Grubzap",
        nod="the Mongolian death worm (olgoi-khorkhoi), the red desert worm said to spit venom and shoot sparks",
        stages=[
            ("Grubzap", "Venom", "chubby little red sand worm with no eyes, a round mouth and tiny sparks fizzing off its body"),
            ("Dunesquirm", "Venom/Volt", "long bright-red worm bursting from desert sand, crackling with blue electricity and dripping green venom"),
            ("Gobicoil", "Venom/Volt", "enormous crimson sand worm coiling over a dune, lightning crackling along its segments under a moonlit sky"),
        ],
        evos=["Level 22", "Level 44 in Ember Crater"],
    ),
    # 22. Kraken
    dict(
        line="Krakit",
        nod="the kraken, the island-sized sea beast of Scandinavian sailor tales",
        stages=[
            ("Krakit", "Tide", "little deep-blue squid with huge round eyes and tentacles curled around a toy ship's wheel"),
            ("Shipgrip", "Tide/Brawl", "big squid gripping an old rowboat in its tentacles, barnacles on its mantle and eyes glowing in the dark water"),
            ("Deepcoil", "Tide/Shadow", "giant shadowy squid rising from the black depths, tentacles wrapped around a sunken bell tower"),
            ("Shoalgrasp", "Tide/Shadow", "vast kraken with a mossy mantle mistaken for an island, pine trees and a tiny lighthouse growing on its back"),
            ("Isleclutch", "Tide/Shadow", "colossal kraken whose tentacles stretch across the whole sea, an entire foggy island town riding on its back"),
        ],
        evos=["Level 22", "Level up in Old Morrow", "Level 46", "Level 62"],
    ),
    # 23. Hodag
    dict(
        line="Hodlet",
        nod="the hodag, the horned, grinning swamp-forest beast of Wisconsin lumberjack legend",
        stages=[
            ("Hodlet", "Verdant", "stocky green pup with a frog-like grinning face, two tiny horns and a row of soft spikes down its back"),
            ("Spikegrin", "Verdant/Brawl", "squat horned beast with an enormous toothy grin, a spiked tail and a stink cloud around its paws"),
            ("Timberhorn", "Verdant/Venom", "huge spike-backed forest beast with bull horns and a wide grin, stomping out of a lumber camp, pine logs scattered"),
        ],
        evos=["Level 20", "Level 42 in Whispering Pines"],
    ),
    # 24. Snallygaster
    dict(
        line="Snallet",
        nod="the snallygaster, the metal-beaked dragon-bird of Maryland that farmers painted hex stars to ward off",
        stages=[
            ("Snallet", "Gale", "little reptilian chick with stubby wings, one big eye and a shiny silver beak"),
            ("Hexbeak", "Gale/Metal", "half-bird half-dragon with a gleaming steel beak, swooping over a barn painted with a colorful hex star"),
            ("Gasterwing", "Gale/Metal", "large dragon-bird with steel-tipped feathers and long tentacle-like whiskers, shrieking like a train whistle"),
            ("Chromegaster", "Metal/Gale", "giant chrome-beaked dragon-bird blotting out the moon, polished metal wings flashing like mirrors"),
        ],
        evos=["Level 20", "Level 40 at Thirteen Pines", "Level 56"],
    ),
    # 25. Wampus cat
    dict(
        line="Wampkit",
        nod="the wampus cat, the yellow-eyed phantom cat of Appalachian mountain tales",
        stages=[
            ("Wampkit", "Shadow", "lanky black kitten with oversized glowing yellow eyes and a long crooked tail"),
            ("Hollerpaw", "Shadow/Dread", "sleek shadowy cat slinking along a misty ridge, yellow eyes glowing and a yowl echoing through the holler"),
            ("Ridgeprowl", "Shadow/Dread", "huge smoky panther-cat stalking the mountain ridges, eyes blazing like twin yellow lanterns in the fog"),
        ],
        evos=["Level 19", "Level 40 at night in Whispering Pines"],
    ),
    # 26. Lizard Man of Scape Ore Swamp
    dict(
        line="Scapeling",
        nod="the Lizard Man of Scape Ore Swamp, South Carolina's three-toed green swamp prowler",
        stages=[
            ("Scapeling", "Venom", "small upright green lizard with three-toed feet, bright red eyes and swamp mud on its knees"),
            ("Mirescale", "Venom/Dread", "tall scaly green swamp prowler with three-fingered claws, dripping with mud and glowing red eyes in the rain"),
            ("Bogclaw", "Venom/Brawl", "hulking muscular lizard man bursting out of the swamp, three huge claws raised and moss hanging from its scales"),
        ],
        evos=["Level 22 in the rain", "Level 44"],
    ),
    # 27. Loveland frogman
    dict(
        line="Wandtad",
        nod="the Loveland frogman of Ohio, the upright frog said to wave a sparking wand by the river",
        stages=[
            ("Wandtad", "Tide", "little upright green tadpole-frog holding a tiny twig wand with a spark on the end"),
            ("Sparkcroak", "Tide/Volt", "four-foot upright frog in a leafy cape waving a crackling wand, little lightning sparks over the river"),
            ("Riverwand", "Tide/Volt", "tall regal frog wizard on a riverbank, its glowing wand calling lightning down into the misty water"),
        ],
        evos=["Level 18", "Level up during a thunderstorm while surfing"],
    ),
    # 28. Grootslang
    dict(
        line="Trunklet",
        nod="the grootslang, the elephant-headed great snake said to guard a gem-filled cave in South Africa",
        stages=[
            ("Trunklet", "Stone", "small grey snake with a baby elephant's head, floppy ears and a tiny curled trunk"),
            ("Gemcoil", "Stone/Dread", "long elephant-headed serpent with short tusks, coiled around a pile of glittering gems in a cave"),
            ("Cavetusk", "Stone/Dread", "massive grey snake with a huge elephant head and long tusks, its body winding deep into a shining crystal cave"),
            ("Hoardslang", "Stone/Dread", "colossal elephant-headed serpent whose scales are studded with diamonds, guarding a bottomless cavern of treasure"),
        ],
        evos=["Level 26", "Use a Cave Diamond", "Level 58"],
    ),
    # 29. Tsuchinoko
    dict(
        line="Tsuchibun",
        nod="the tsuchinoko, the chubby bottle-shaped snake of Japanese folklore that rolls down hills and chirps",
        stages=[
            ("Tsuchibun", "Venom", "plump little snake shaped like a fat bottle with a tiny tail, chirping with its mouth wide open"),
            ("Rollsnake", "Venom/Brawl", "big round snake curled into a wheel and rolling downhill, chubby belly and a gleeful face"),
            ("Chirpwheel", "Venom/Brawl", "hefty bottle-shaped snake spinning like a cartwheel, chirping a cheerful tune as it bounces over rocks"),
            ("Barrelcoil", "Venom/Stone", "huge barrel-bodied snake with a pebbly stone-plated belly, rolling downhill like a boulder with a big happy grin"),
            ("Hillhoop", "Venom/Stone", "legendary giant hoop snake curled around a whole mountain path, rumbling chirps echoing off the snowy peaks"),
        ],
        evos=["Level up after rolling down the Frostpeak trail (use Roll Out there)", "Level 34", "Win 3 battles in a row with it leading the party", "Level 58"],
    ),
    # 30. Mapinguari
    dict(
        line="Mossloth",
        nod="the mapinguari, the shaggy one-eyed giant sloth of Amazon rainforest legend with a mouth on its belly",
        stages=[
            ("Mossloth", "Verdant", "small mossy sloth with one big sleepy eye, long curved claws and tiny ferns growing on its back"),
            ("Bellymaw", "Verdant/Brawl", "shaggy upright sloth beast with one glowing eye and a big grinning mouth on its round belly"),
            ("Jungloth", "Verdant/Dread", "giant one-eyed sloth guardian of the rainforest, vines and orchids draped over it, rain streaming off its fur"),
        ],
        evos=["Level 24", "Level 46 in the rain"],
    ),
    # 31. Alicanto
    dict(
        line="Glintchick",
        nod="the alicanto, the glowing metal-eating bird of Chilean miners' tales that leads travelers to silver",
        stages=[
            ("Glintchick", "Metal", "tiny shimmering chick with silvery feathers, glowing eyes and a crumb of gold ore in its beak"),
            ("Silverlure", "Metal/Radiant", "long-legged bird with feathers of polished silver, its wings shining like a lantern in a dark mine"),
            ("Alicantra", "Metal/Radiant", "majestic radiant bird with wings of gold and silver plates, lighting up a whole cavern of glittering ore"),
        ],
        evos=["Level up in Ember Crater after eating a Silver Nugget", "Level 48"],
    ),
    # 32. Peluda
    dict(
        line="Velulet",
        nod="the peluda (La Velue), the shaggy, quill-shooting little dragon of French river legend",
        stages=[
            ("Velulet", "Venom", "small fuzzy green dragon with a turtle-like head and soft quills hidden in its shaggy fur"),
            ("Quillfur", "Venom/Blaze", "shaggy green dragon with poison-tipped quills bristling through its fur and smoke curling from its nostrils"),
            ("Shagdrake", "Blaze/Venom", "huge long-furred river dragon firing glowing quills, steam rising off the river around its snake-like tail"),
        ],
        evos=["Level 20", "Level 40 near water at night"],
    ),
    # 33. Tarasque (SPLIT: rampaging vs tamed)
    dict(
        line="Tarakit",
        nod="the tarasque, the turtle-shelled river dragon of Provence that was tamed with a song and a ribbon",
        stages=[
            ("Tarakit", "Stone", "little six-legged dragon hatchling with a spiky turtle shell and a lion-like snub face"),
            ("Shellsnap", "Stone/Blaze", "stocky six-legged dragon with a spiked shell and a scaly tail, smoke snorting from its lion muzzle"),
            ("Rampashell", "Stone/Blaze", "huge spiked-shell dragon stomping across a riverbank, smoke and embers pouring from its roaring mouth"),
            ("Volcarasque", "Stone/Blaze", "colossal turtle-shelled dragon whose spiked shell is a smoking volcano, lava glowing between its plates"),
        ],
        evos=["Level 22", "Level 44 in Ember Crater", "Level 60"],
        split=dict(at=1, method="Level 44 at max Bond after hearing a lullaby at the Barrow's Rest campfire (tamed with a ribbon)", stages=[
            ("Ribbonrask", "Stone/Radiant", "calm six-legged shelled dragon with a blue silk ribbon tied around its neck, flowers growing on its shell"),
            ("Songshell", "Stone/Radiant", "gentle giant shelled dragon carrying a village on its flowered back, a long silk ribbon trailing like a banner"),
        ]),
    ),
    # 34. Cockatrice
    dict(
        line="Glarechick",
        nod="the cockatrice, the rooster-headed serpent of medieval bestiaries whose stare turns things to stone",
        stages=[
            ("Glarechick", "Stone", "fluffy grey chick with a tiny red comb, a scaly snake tail and wide staring golden eyes"),
            ("Gazecoil", "Stone/Venom", "rooster-headed serpent with bat-like wings, its glowing golden stare turning nearby leaves to stone"),
            ("Petrifowl", "Stone/Venom", "large cockatrice with a crimson comb and long serpent body, surrounded by stone statues of startled crows"),
        ],
        evos=["Level 20", "Level up holding a Hand Mirror"],
    ),
    # 35. Gargoyle
    dict(
        line="Spoutling",
        nod="the gargoyle, the stone rain-spout guardian of old cathedrals said to wake at night",
        stages=[
            ("Spoutling", "Stone", "small grumpy stone imp with stubby wings, perched on a ledge with rainwater pouring out of its mouth"),
            ("Gutterwing", "Stone/Gale", "winged stone gargoyle shaking off moss as it takes flight in the rain, glowing eyes in its craggy face"),
            ("Cornicegard", "Stone/Shadow", "large horned gargoyle crouched on a castle corner, moonlight on its weathered wings and a lantern in its claws"),
            ("Spireward", "Stone/Shadow", "giant gargoyle guardian wrapped around a cathedral spire, its stone wings shielding the town below"),
        ],
        evos=["Level 20 in the rain", "Level up at Castle Nocturne at night", "Level 54"],
    ),
    # 36. Bridge troll
    dict(
        line="Mossnose",
        nod="the bridge troll of Scandinavian folk tales who turns to stone if the sunrise catches him",
        stages=[
            ("Mossnose", "Stone", "little lumpy troll with a huge mossy nose, pebble teeth and a tuft of grass for hair"),
            ("Tollhulk", "Stone/Brawl", "big shaggy troll sitting under a stone bridge with a toll jar, mushrooms growing on its shoulders"),
            ("Dawnrock", "Stone/Brawl", "towering half-stone troll frozen mid-stride at sunrise, pine trees growing from its mountain-like back"),
        ],
        evos=["Level 24 under the Silver Bridge", "Level 50 at dawn"],
    ),
    # 37. Brownie / boggart (SPLIT: helper vs prankster)
    dict(
        line="Crumbkin",
        nod="the brownie and the boggart of British homes: a helpful house sprite who turns prankster if teased",
        stages=[
            ("Crumbkin", "Mind", "tiny shaggy brown house sprite in a patched apron, holding a broom bigger than itself"),
            ("Tidybrow", "Mind/Verdant", "cheerful little brown sprite sweeping a cabin floor at night, a bowl of cream beside it and a candle glowing"),
            ("Hearthkeep", "Mind/Verdant", "wise old house sprite with a long bushy beard, sitting by a crackling hearth surrounded by mended things"),
        ],
        evos=["Max Bond (leave it a bowl of cream at the Snug Bear Inn)", "Level 40"],
        split=dict(at=0, method="Level 25 with LOW Bond (someone teased it)", stages=[
            ("Bogglart", "Mind/Dread", "scruffy brown sprite with a crooked grin, knocking over pots and pulling blankets off sleeping campers"),
            ("Rattleshade", "Shadow/Dread", "shadowy prankster sprite rattling every door and shutter of a cabin at night, eyes glowing in the dark"),
        ]),
    ),
    # 38. Baba Yaga's mortar and pestle
    dict(
        line="Pestlet",
        nod="Baba Yaga's flying mortar and pestle from Slavic fairy tales",
        stages=[
            ("Pestlet", "Stone", "little stone bowl creature with stubby legs, a pestle for a tail and two beady eyes peeking over the rim"),
            ("Broomgrind", "Stone/Gale", "flying stone mortar creature steering with its pestle tail, a birch broom sweeping its tracks behind it"),
            ("Yagavault", "Gale/Mind", "great old iron-banded flying mortar zooming over a moonless forest, a whirlwind of leaves and crows behind it"),
        ],
        evos=["Level 22", "Level up in Whispering Pines on a moonless night"],
    ),
    # 39. Jekyll and Hyde (SPLIT: calm draught vs wild draught)
    dict(
        line="Vialet",
        nod="the gentle doctor and his wild other self from the classic Victorian novella Dr. Jekyll and Mr. Hyde",
        stages=[
            ("Vialet", "Mind", "small spectacled badger cub in a tiny waistcoat, carrying a bubbling green glass vial"),
            ("Phialbrock", "Mind/Venom", "badger in a long lab coat and spectacles mixing glowing potions, one eye flickering a wild red"),
            ("Serenbrock", "Mind/Radiant", "calm distinguished badger doctor in a top coat, holding a glowing golden remedy, gaslit fog behind him"),
        ],
        evos=["Level 20", "Use a Calm Draught"],
        split=dict(at=1, method="Use a Wild Draught at midnight", stages=[
            ("Fogbrute", "Brawl/Dread", "hunched shaggy badger brute with wild red eyes and a torn lab coat, prowling a foggy gaslit street"),
            ("Gaslurk", "Shadow/Dread", "huge shadowy badger beast looming over flickering gas lamps, broken vials glowing on its belt"),
        ]),
    ),
    # 40. Grendel
    dict(
        line="Fenlet",
        nod="Grendel, the lonely fen-dwelling monster of the Old English poem Beowulf",
        stages=[
            ("Fenlet", "Shadow", "small hunched shaggy creature with long arms and big sad eyes, peeking out of a misty fen"),
            ("Moorgrumble", "Shadow/Brawl", "tall shaggy moor monster with long clawed arms covering its ears against the noise of a distant feast hall"),
            ("Fenhulk", "Shadow/Brawl", "huge shaggy monster striding out of a foggy marsh at night, swamp water streaming from its long arms"),
        ],
        evos=["Level 26", "Level 46 in Gloomwater Bog at night"],
    ),
    # 41. Jabberwock
    dict(
        line="Burblet",
        nod="the Jabberwock, the whiffling, burbling dragon of Lewis Carroll's nonsense poem",
        stages=[
            ("Burblet", "Gale", "gangly little dragon with buck teeth, big flame-orange eyes, a long neck and a waistcoat"),
            ("Whifflewyrm", "Gale/Dread", "tall gangly dragon whiffling through a tulgey wood, eyes of flame, antennae and a lanky waistcoat"),
            ("Frabjowyrm", "Gale/Dread", "towering whiffling dragon in a grand tattered waistcoat, flame-orange eyes blazing and great leathery wings stirring the tulgey wood"),
        ],
        evos=["Level up in Whispering Pines at dusk", "Listen to a story at the Barrow's Rest campfire, then level up"],
    ),
    # 42. Dahu
    dict(
        line="Tiltkid",
        nod="the dahu, the Alpine goat whose legs are shorter on one side so it can only circle the mountain one way",
        stages=[
            ("Tiltkid", "Stone", "fluffy mountain goat kid leaning sideways because its left legs are much shorter than its right legs"),
            ("Lopsidram", "Stone/Gale", "shaggy mountain ram walking around a steep snowy slope, short legs uphill and long legs downhill"),
            ("Slopecrest", "Stone/Gale", "powerful lopsided ram with curling horns, striding sideways along an icy ridge as snow whirls off its shaggy coat"),
            ("Spiralhorn", "Stone/Gale", "legendary giant lopsided ram circling the snowy summit forever one way, its spiral horns wrapped in wind and cloud"),
        ],
        evos=["Level 28 on Frostpeak", "Level up during a blizzard on Frostpeak", "Level 54"],
    ),
    # 43. Squonk
    dict(
        line="Sobling",
        nod="the squonk, the shy warty Pennsylvania forest creature that weeps itself into a puddle when seen",
        stages=[
            ("Sobling", "Tide", "small lumpy pinkish-brown creature covered in warts, big wet eyes always welling up with tears"),
            ("Weepwart", "Tide/Spirit", "shy warty creature hiding behind a hemlock, half melted into a puddle of glowing tears"),
            ("Puddlemourn", "Tide/Spirit", "large gentle squonk sitting in a moonlit pool of its own tears, small smile at last, fireflies around it"),
        ],
        evos=["Level 22 in the rain", "Max Bond (it stops hiding)"],
    ),
    # 44. Hidebehind (single stage)
    dict(
        line="Lurktrunk",
        nod="the hidebehind of North American logging tall tales, which always hides behind whatever you look past",
        stages=[
            ("Lurktrunk", "Shadow", "thin shadowy creature with bark-like skin and huge eyes, peeking out from behind a pine trunk"),
            ("Barkpeek", "Shadow", "tall bark-skinned shadow creature with long thin arms, only its huge glowing eyes showing from behind a mossy log"),
            ("Pinelurk", "Shadow/Verdant", "towering shadowy forest giant hiding behind a whole stand of pines, fog drifting around its bark skin and moon-bright eyes"),
        ],
        evos=["Level 26", "Level up in fog in Whispering Pines"],
    ),
    # 45. Drop bear
    dict(
        line="Dropkoa",
        nod="the drop bear, Australia's campfire tall tale of koala-like beasts that drop from trees onto campers",
        stages=[
            ("Dropkoa", "Brawl", "fluffy grey koala cub clinging to a eucalyptus branch with an innocent face and surprisingly big claws"),
            ("Gumdropper", "Brawl/Verdant", "stocky koala-beast leaping from a gum tree with paws spread wide, leaves flying"),
            ("Canopounce", "Brawl/Verdant", "huge muscular koala-like beast crouched on a thick branch above a campfire trail, eyes glinting in the dark"),
        ],
        evos=["Level 20", "Level 42 in Whispering Pines"],
    ),
    # 46. Gremlin
    dict(
        line="Fizzgrem",
        nod="the gremlin, the mischievous gadget-wrecking imp of old aviators' folklore",
        stages=[
            ("Fizzgrem", "Volt", "tiny big-eared imp with goggles, a screwdriver and sparks popping from its fingertips"),
            ("Wrenchgrem", "Volt/Metal", "wiry imp in a pilot's cap riding on a propeller, unscrewing bolts with a giant wrench and grinning"),
            ("Boltbaron", "Volt/Metal", "stocky gremlin in a patched flight jacket and goggles, tinkering on a sparking gadget made of a hundred stolen bolts"),
            ("Hangarking", "Volt/Gale", "grand gremlin chief riding a rattling homemade flying machine, lightning crackling off its propellers and a bolt crown on its head"),
        ],
        evos=["Level 24 at the Castle Lab", "Level 40 at max Bond", "Level up in the Stormtower hangar after HOL-M06 is complete"],
    ),
    # 47. Ningen
    dict(
        line="Floeling",
        nod="the ningen, the huge pale whale-like figure sailors claimed to see in Antarctic waters",
        stages=[
            ("Floeling", "Frost", "small smooth white seal-like creature with stubby arms and a blank round face, floating on an ice floe"),
            ("Palefloe", "Frost/Tide", "large pale whale-like figure with long arms drifting just under icy water, two dark eyes on a smooth face"),
            ("Rimewalker", "Frost/Tide", "towering ghost-white sea figure wading through frozen waters at night, icebergs shining around it"),
        ],
        evos=["Level 26 in snow", "Level 48 at night"],
    ),
    # 48. Nian
    dict(
        line="Nianlet",
        nod="the Nian, the horned beast of Chinese New Year legend that is scared off by red banners and firecrackers",
        stages=[
            ("Nianlet", "Blaze", "chubby lion-like cub with a single horn, a fluffy mane and a slightly worried face"),
            ("Bannerhorn", "Blaze/Brawl", "lion-like beast with a curved horn and a red-and-gold mane, firecracker sparks crackling at its paws"),
            ("Crackleox", "Blaze/Brawl", "huge horned festival beast wreathed in red paper lanterns and fireworks, mane blazing like a bonfire"),
        ],
        evos=["Level 20", "Level 42 holding a Red Banner during a new moon"],
    ),
    # 49. Umibozu
    dict(
        line="Mistbald",
        nod="the umibozu, the giant smooth-headed sea spirit of Japanese sailor tales that rises from calm night seas",
        stages=[
            ("Mistbald", "Tide", "small round black sea spirit with a smooth bald dome head and two big glowing eyes, bobbing in the water"),
            ("Loomhead", "Tide/Shadow", "huge smooth black head rising out of a calm dark sea, glowing eyes and long shadowy arms"),
            ("Seadome", "Tide/Shadow", "colossal dark sea spirit towering over a fishing boat, its dome head blotting out the moon"),
        ],
        evos=["Level 30 at Loch Morrow at night", "Level 55"],
    ),
    # 50. Fairy changeling (MULTI-FORM)
    dict(
        line="Kindlekin",
        nod="the fairy changeling of Irish and Scottish folklore, swapped in from the hollow hills, shown here as a friendly mimic that becomes whichever legend it hears",
        stages=[
            ("Kindlekin", "Dread", "small fuzzy grey creature like a puff of campfire smoke, huge curious eyes and wiggly ears always listening"),
        ],
        evos=[],
        forms=[
            ("Hear the big-footed ape story at the Barrow's Rest campfire", "Hushfoot", "Dread/Brawl", "smoky grey changeling with huge furry feet and long shaggy arms, leaving glowing footprints in the pine needles", ("Level 40", "Bigshroud", "Dread/Brawl", "towering smoky ape-like changeling striding through the pines, glowing footprints trailing behind it and starlight caught in its shaggy fur")),
            ("Hear the loch monster story at the Barrow's Rest campfire", "Mistneck", "Dread/Tide", "smoky changeling with a long curving neck and flippers, a little hump of fog trailing behind it", ("Level up in fog at Loch Morrow", "Lochveil", "Dread/Tide", "great smoky loch serpent changeling rising from the misty water, its long neck and humps made of swirling silver fog")),
            ("Hear the red-eyed bridge omen story at the Barrow's Rest campfire", "Lampwing", "Dread/Gale", "smoky changeling with dusty moth wings and two glowing red eyes, fluttering toward a lamp", ("Level up at night on the Silver Bridge", "Glarewing", "Dread/Gale", "huge smoky moth changeling with dusty wings as wide as a bridge, two red eyes glowing like warning lamps in the night")),
            ("Hear the Pine Barrens devil story at the Barrow's Rest campfire", "Emberhoof", "Dread/Blaze", "smoky changeling with little hooves, bat wings and a forked tail, campfire embers in its breath", ("Level 38 at max Bond", "Pyrehoof", "Dread/Blaze", "tall smoky changeling with hooves, broad bat wings and a forked tail, campfire sparks swirling around it like fireflies")),
            ("Hear the lightning-stitched giant story at the Barrow's Rest campfire", "Sparkstitch", "Dread/Volt", "smoky changeling stitched with glowing thread, two crackling bolts on its neck", ("Level up during a thunderstorm in Gravenhollow", "Boltstitch", "Dread/Volt", "big smoky stitched giant changeling with glowing seams, lightning arcing between the two great bolts on its neck")),
            ("Hear the spiny goat-sucker story at the Barrow's Rest campfire", "Quillhop", "Dread/Venom", "smoky changeling with a row of glowing quills down its back, hopping like a kangaroo", ("Level up in the rain", "Spinebound", "Dread/Venom", "tall smoky changeling bounding high through the rain, a crest of long glowing quills fanning down its back like a crown")),
            ("Hear the story of the Mystery Taleshard at the Barrow's Rest campfire after HOL-M06", "Foglore", "Dread/Mind", "smoky changeling swirling with dark-blue fog, a tiny lantern glowing inside its chest, every shape at once", ("Level up after HOL-S33 is complete", "Mythmantle", "Dread/Mind", "grand smoky changeling cloaked in deep-blue fog, a bright lantern in its chest and the shadows of every legend shifting across its body")),
        ],
    ),
]

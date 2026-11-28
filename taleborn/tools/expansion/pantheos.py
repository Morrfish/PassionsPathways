"""Pantheos expansion: 50 new families nodding to gods, heroes and mythic beings of many lands.

Every creature is an original animal-spirit design that borrows a deity's sacred animal,
symbols or story beats. Figures from living faiths (Hindu, Yoruba, Shinto, Andean,
Hawaiian, Maori/Polynesian, Akan) are drawn as dignified guardian creatures.
"""

FAMILIES = [
    # ---------------------------------------------------------------- MULTI-FORM
    dict(
        line="Hearthling",
        nod="Hestia, keeper of the hearth fire lit first in every temple (Greek)",
        stages=[("Hearthling", "Blaze",
                 "tiny round flame spirit with a marble-white face, sitting in a gold offering bowl, sparks drifting up like seeds")],
        evos=[],
        forms=[
            ("Offer an Olive Sprig at the Laurel Agora shrine in Delphos Rise", "Laurelflame", "Blaze/Divine",
             "flame spirit crowned with a laurel wreath, burning in a white marble tripod bowl, gold-leaf sparks swirling",
             ("Level 36", "Agorapyre", "Blaze/Divine",
              "towering hearth spirit blazing in a columned marble altar-bowl, a laurel crown of white-gold fire and olive-leaf sparks circling it")),
            ("Offer Gold Leaf at the Sunreed Riverbank shrine", "Lotusflare", "Blaze/Tide",
             "flame spirit floating on a blue lotus lamp on a starry river, lapis eye markings around its glow",
             ("Level up on the Sunreed Riverbank while it rains", "Lapislume", "Blaze/Tide",
              "grand lotus-lamp spirit drifting on a rain-dimpled river, lapis markings glowing and a ring of floating lamps trailing behind it")),
            ("Offer a Bright Feather at the Skaldhall Gate shrine", "Runeblaze", "Blaze/Frost",
             "flame spirit in a carved rune-stone brazier, frost crystals ringing its blue-white fire",
             ("Level up during a blizzard", "Skaldpyre", "Blaze/Frost",
              "great rune-brazier spirit roaring with blue-white fire, standing stones of carved runes orbiting it in a swirl of snow")),
            ("Offer an Osmanthus Blossom at the Jade Moon Terraces shrine", "Lanternwisp", "Blaze/Radiant",
             "flame spirit glowing inside a red paper lantern with jade tassels, osmanthus petals floating around it",
             ("Level 30 under a full moon", "Moonlantern", "Blaze/Radiant",
              "tall lantern spirit of red silk and jade, glowing like a small moon, strings of lesser lanterns and osmanthus petals swaying around it")),
            ("Offer Honeycomb at the Glenmorrow Stones shrine", "Oakember", "Blaze/Verdant",
             "flame spirit nestled in an oak-root hearth ringed with knotwork embers and curling ivy",
             ("Walk 3,000 steps with it leading", "Knotblaze", "Blaze/Verdant",
              "broad hearth spirit rising from a living oak trunk, knotwork embers flowing down its bark and ivy flowering in its warm glow")),
            ("Offer Honeycomb at the Featherstep Market shrine", "Plumeflare", "Blaze/Gale",
             "flame spirit in a stepped jade brazier, red and green feathers of fire fanning out like a headdress",
             ("Level up while it knows a Gale-type move", "Plumecrown", "Blaze/Gale",
              "soaring flame spirit atop a stepped jade pyramid-brazier, a vast fan of red and green fire-feathers spread behind it like wings")),
            ("Level up at the Starwell at midnight", "Vigilflame", "Shadow/Divine",
             "flame spirit with a starry violet fire in an obsidian bowl, keeping a quiet watch through the night",
             ("Level 42", "Nightvigil", "Shadow/Divine",
              "solemn guardian flame burning in a tall obsidian lampstand, a cloak of starry violet fire draped around it as it keeps the long watch")),
            ("Max Bond, then level up at the Shrine of First Offerings in Concordia", "Concordflame", "Blaze/Divine",
             "great hearth spirit with six-colored fire, a marble ring carved with every district's symbols around its bowl",
             ("Level up after the Many Voices, One Sky quest (PAN-M14)", "Unityhearth", "Blaze/Divine",
              "radiant great hearth spirit whose six-colored fire weaves into one white flame, every district's banner hung from its carved marble ring")),
        ],
    ),

    # ---------------------------------------------------------------- GREEK
    dict(
        line="Lyrtle",
        nod="Hermes, swift messenger of the gods who made the first lyre from a tortoise shell (Greek)",
        stages=[
            ("Lyrtle", "Gale", "tiny tortoise with a lyre-shaped shell strung with gold strings and little winged booties"),
            ("Wingtoe", "Gale/Mind", "quick tortoise with buzzing winged sandals, a messenger satchel and a humming lyre shell"),
            ("Caducell", "Gale/Divine", "sleek sky tortoise in a winged helmet, lyre shell ringing, tail ending in a twin-serpent staff"),
            ("Heraldon", "Gale/Divine", "radiant messenger tortoise racing across clouds on golden winged sandals, lyre shell bursting with light"),
        ],
        evos=["Level 18", "Use a Winged Sandal", "Level 48 on any Span of the Sky Bridge"],
    ),
    dict(
        line="Foamfoal",
        nod="Poseidon, sea god of horses and earthquakes, and his hippocamps (Greek)",
        stages=[
            ("Foamfoal", "Tide", "sea-green foal with a fish tail, a seafoam mane and a tiny coral trident on its brow"),
            ("Surgallop", "Tide", "horse-fish galloping over waves with a spraying foam mane and a lapis-blue shell bridle"),
            ("Hippotrid", "Tide/Divine", "great hippocamp with a three-pronged coral horn and scale armor of lapis and gold, waves at its hooves"),
            ("Quakemane", "Tide/Stone", "colossal sea stallion stamping up earthquakes, whitecap mane, golden trident crown and marble reef armor"),
        ],
        evos=["Level 20", "Use a Trident Shell", "Level 52 while it rains"],
    ),
    dict(
        line="Tripup",
        nod="Cerberus, the three-headed hound who guards the gate of the underworld (Greek)",
        stages=[
            ("Tripup", "Shadow", "fluffy black puppy with three heads, each in a different gold collar, one tail wagging wildly"),
            ("Gatehound", "Shadow/Blaze", "three-headed hound guarding a small bronze gate, ember eyes and a snake for a tail"),
            ("Kerberax", "Shadow/Divine", "huge three-headed guardian hound in marble-and-gold collars, serpent mane, flames at the underworld gate"),
        ],
        evos=["Level 19", "Level 40 inside the Lethe Cistern"],
    ),
    dict(
        line="Dormkin",
        nod="Persephone, goddess of spring who ate pomegranate seeds and became queen of the underworld (Greek)",
        stages=[
            ("Dormkin", "Verdant", "sleepy dormouse with a pomegranate-red tail and tiny spring blossoms tucked in its fur"),
            ("Blossmouse", "Verdant/Radiant", "dormouse in a wreath of spring flowers carrying a little basket of wheat and poppies"),
            ("Springreign", "Verdant/Divine", "graceful dormouse queen in petal robes, flowers blooming where she steps, a gold-leaf crown"),
            ("Evergrain", "Verdant/Divine", "towering dormouse goddess of spring in a mantle of wheat and blossoms, the four seasons turning in her eyes"),
        ],
        evos=["Level 16", "Level 34 in the daytime at the Olive Terraces", "Max Bond + Level 52"],
        split=dict(evos=["Level 52"], at=1, method="Use a Pomegranate Seed, then level up inside the Lethe Cistern (it chooses the underworld)", stages=[
            ("Pomgloom", "Shadow/Verdant", "dormouse in a dark pomegranate cloak with glowing red seeds, pale flowers sprouting in shadow"),
            ("Underqueen", "Shadow/Divine", "regal dormouse queen of the underworld on a throne of roots and pomegranates, a starlit crown"),
        ]),
    ),
    dict(
        line="Lyraven",
        nod="Apollo's white raven, whose feathers were turned black for bringing bad news (Greek)",
        stages=[
            ("Lyraven", "Radiant", "snow-white raven chick with gold-tipped feathers and a tiny laurel sprig in its beak"),
            ("Sunquill", "Radiant/Mind", "white raven with a lyre-shaped tail and gold-leaf wing edges, carrying a rolled message"),
            ("Augurine", "Radiant/Divine", "majestic white raven with a sunburst halo, laurel crown and a lyre tail glowing gold"),
        ],
        evos=["Level 18", "Level 34 in the daytime"],
        split=dict(evos=["Level 48"], at=1, method="Level 34 at night after losing a battle (it brings bad news and its feathers darken)", stages=[
            ("Gossicrow", "Shadow/Mind", "raven scorched from white to black, sharp gold eyes, whispering into a bundle of rumor scrolls"),
            ("Blackaugur", "Shadow/Divine", "great black raven seer with a dark sun halo, feathers shimmering lapis, a cracked golden lyre tail"),
        ]),
    ),
    dict(
        line="Forgewt",
        nod="Hephaestus, smith of the gods who was cast down from the mountain and forged his own greatness (Greek)",
        stages=[
            ("Forgewt", "Blaze", "little orange newt with a tiny hammer-shaped tail, ember spots and soot on its nose"),
            ("Bellowmander", "Blaze/Metal", "salamander with bellows-like lungs puffing sparks and riveted bronze plates on its back"),
            ("Olympyre", "Blaze/Divine", "gold-plated salamander smith on a marble anvil high in the clouds, wearing a crown of sparks"),
        ],
        evos=["Level 17", "Level 34 on the Keystone Arch"],
        split=dict(evos=["Level 48"], at=1, method="Lose a battle on the Keystone Arch, then level up at the Rune Forge (it is cast down and builds anew)", stages=[
            ("Castforge", "Metal/Blaze", "sturdy salamander with a bronze leg brace it forged itself, sparks flying from its hammer tail"),
            ("Volcanvil", "Metal/Stone", "massive salamander smith inside a volcano, little bronze automaton helpers beside its magma anvil"),
        ]),
    ),
    dict(
        line="Gorgling",
        nod="Medusa, the temple priestess whose snake hair was a curse or a protective blessing (Greek)",
        stages=[
            ("Gorgling", "Venom", "small green lizard with a mane of tiny wriggling snakes and big shy golden eyes"),
            ("Snakelock", "Venom/Stone", "lizard with a full mane of hissing snakes, its stare leaving little pebbles of stone"),
            ("Aegisaur", "Stone/Divine", "guardian lizard with gold-shielded scales, its snake mane forming a protective halo, kind eyes"),
            ("Wardgorga", "Stone/Divine", "towering temple-guardian lizard whose snake mane fans like a golden shield over marble steps"),
        ],
        evos=["Level 18", "Use a Mirror Shield", "Level 50 at the Oracle's Spring"],
        split=dict(evos=["Level 50"], at=1, method="Level 38 at night inside the Lethe Cistern (the curse takes hold)", stages=[
            ("Petrisk", "Stone/Dread", "lizard with blazing green eyes and a crown of hissing snakes, little stone statues frozen around it"),
            ("Stonestare", "Stone/Dread", "huge snake-maned lizard in a cave of statues, its glowing gaze turning the air itself to grey stone"),
        ]),
    ),
    dict(
        line="Cloudcolt",
        nod="Pegasus, the winged horse whose hoof struck open a spring (Greek)",
        stages=[
            ("Cloudcolt", "Gale", "white foal with stubby feathered wings and a mane like a fluffy puff of cloud"),
            ("Springwing", "Gale/Divine", "winged white horse with gold-leaf feathers, a spring of water bursting where its hoof lands"),
            ("Starsteed", "Gale/Radiant", "great winged stallion soaring among constellations, wings of marble white edged in gold"),
        ],
        evos=["Level 22 at the Oracle's Spring", "Max Bond, then level up at night"],
    ),
    dict(
        line="Nemeling",
        nod="Heracles, the mortal hero of twelve labors who was raised up to become a god (Greek)",
        stages=[
            ("Nemeling", "Brawl", "stout lion cub wearing an oversized lion-pelt hood and dragging a tiny wooden club"),
            ("Laborlion", "Brawl", "muscular young lion with a club, a lion-pelt cloak and twelve knotted cords on its belt"),
            ("Twelvemane", "Brawl/Radiant", "towering lion hero glowing gold, twelve trophies on its belt, mane like a laurel crown"),
            ("Apotheon", "Brawl/Divine", "starry demigod lion standing among constellations, a club of light and a marble-and-gold pelt cape"),
        ],
        evos=["Level 18", "Win 12 battles in a row (its twelve labors)", "Use an Ambrosia Cup on the Keystone Arch"],
        split=dict(at=2, method="Level 55 at max Bond without ever using an Ambrosia Cup (it chooses to stay mortal with you)", stages=[
            ("Earthmane", "Brawl/Stone", "grey-maned old lion hero resting on its worn club, scarred and laurel-crowned, proud and fully mortal"),
        ]),
    ),

    # ---------------------------------------------------------------- ROMAN
    dict(
        line="Doormarm",
        nod="Janus, two-faced god of doorways and beginnings (Roman)",
        stages=[("Doormarm", "Mind/Spirit",
                 "two-faced marmot, one face young and one old, curled around a marble doorway arch holding a gold key"),
                ("Lintelmarm", "Mind/Spirit", "sturdier two-faced marmot perched on a carved door lintel, one face watching sunrise and one sunset, a ring of gold keys on its tail"),
                ("Archmarm", "Mind/Spirit", "tall two-faced marmot standing inside its own marble archway, laurel growing up the pillars and a bronze key in each forepaw"),
                ("Yearturner", "Mind/Divine", "noble two-faced marmot robed in a calendar of twelve carved stones, one face young and one wise, swinging a great gold key"),
                ("Aeonarch", "Mind/Divine", "majestic two-faced guardian marmot within a towering arch of white marble and gold, one doorway showing dawn and the other dusk"),
               ],
        evos=["Level 16", "Level up at the Twofold Arch at dawn (05:00-06:59)", "Level up on the first day of a new in-game month", "Level 56"],
    ),

    # ---------------------------------------------------------------- NORSE
    dict(
        line="Fibfin",
        nod="Loki, the shapeshifting trickster who hid as a salmon: helper of the gods or bringer of chaos (Norse)",
        stages=[
            ("Fibfin", "Tide/Toon", "silvery salmon fry with a sly grin, mismatched eyes and a tail that keeps changing color"),
            ("Shiftsalm", "Tide/Mind", "salmon half-shapeshifting into a mare, a fly and a seal all at once, giggling bubbles"),
            ("Giftrick", "Mind/Divine", "salmon trickster in a green-and-gold cloak, carrying the gifts it tricked from smiths: a ring, a spear, a golden wig"),
        ],
        evos=["Level 18", "Max Bond + Level 36"],
        split=dict(evos=["Level 50"], at=1, method="Level 36 at night after using 30 status moves (its chaotic side wins)", stages=[
            ("Chaosalm", "Shadow/Toon", "dark salmon trickster with flame-red fins, a cracked grin and wriggling net-shaped shadows"),
            ("Ruinfin", "Shadow/Dread", "huge storm-dark salmon leaping through a burning net, wild grin, sparks of chaos raining down"),
        ]),
    ),
    dict(
        line="Ambkit",
        nod="Freyja, goddess of love whose tears were amber and whose chariot was drawn by cats (Norse)",
        stages=[
            ("Ambkit", "Radiant", "fluffy grey kitten with sparkling amber-gold tears on its cheeks and a flower behind one ear"),
            ("Amberlynx", "Radiant/Divine", "lynx-like forest cat with a glowing amber necklace and a cloak of falcon feathers"),
            ("Folkvara", "Radiant/Divine", "majestic gold-and-grey forest cat pulling a twin-cat chariot, falcon-feather cloak, shining amber necklace"),
        ],
        evos=["Level 18", "Level 44 while holding an Amber Necklace"],
    ),
    dict(
        line="Gjallamb",
        nod="Heimdall, watchman of the rainbow bridge who will sound the great horn (Norse)",
        stages=[
            ("Gjallamb", "Radiant", "white lamb with rainbow-striped wool and a little curled horn it toots proudly"),
            ("Watchram", "Radiant/Gale", "ram standing sentry with keen gold eyes and a rainbow scarf, a carved horn at its side"),
            ("Prismhorn", "Radiant/Divine", "tall guardian ram in rune-etched gold armor on a rainbow bridge, its great horn raised"),
            ("Dawnwarden", "Radiant/Divine", "colossal shining ram guarding a rainbow bridge, its horn call shaking the clouds, eyes seeing a hundred leagues"),
        ],
        evos=["Level 16", "Level 33 on the Span of Runes", "Win 30 battles on the Sky Bridge"],
    ),
    dict(
        line="Ringeel",
        nod="Jormungandr, the world serpent that circles the whole sea (Norse)",
        stages=[
            ("Ringeel", "Tide", "little sea serpent biting its own tail to make a ring, sea-green scales and round curious eyes"),
            ("Tidecoil", "Tide/Venom", "long sea serpent coiled in loops, frothy waves along its spines, venom-green fangs"),
            ("Brinewyrm", "Tide/Venom", "giant sea serpent rising from a stormy sea, barnacled scales and a crest of whitecaps"),
            ("Abyssring", "Tide/Shadow", "titanic sea serpent sinking into the dark deep, ring-shaped scars glowing lapis along its length"),
            ("Oceanouros", "Tide/Divine", "endless serpent circling the whole sea, tail in its jaws, waves cresting over its gold-tipped spines"),
        ],
        evos=["Level 20", "Level 38 while it rains", "Level 52 at night", "Level 64"],
    ),
    dict(
        line="Eightrot",
        nod="Sleipnir, the eight-legged steed who gallops between worlds (Norse)",
        stages=[
            ("Eightrot", "Gale", "grey foal with eight little legs tripping over each other and rune marks on its flanks"),
            ("Runestrider", "Gale/Spirit", "swift grey horse on eight legs with glowing runes, galloping through a gap between worlds"),
            ("Yggstride", "Gale/Divine", "huge silver-grey eight-legged stallion leaping between world-tree branches, mane like northern lights"),
        ],
        evos=["Walk 10,000 steps with it leading", "Level 46 on the Span of Runes"],
    ),

    # ---------------------------------------------------------------- EGYPTIAN
    dict(
        line="Kittari",
        nod="Bastet and Sekhmet, the gentle cat and the fierce lioness: two faces of one goddess (ancient Egypt)",
        stages=[
            ("Kittari", "Radiant", "slim black kitten with a gold earring, lapis eye lines and a tiny rattling sistrum"),
            ("Sistrapaw", "Radiant", "elegant cat shaking a gold sistrum, wearing a broad collar of lapis and gold beads"),
            ("Gildpurr", "Radiant/Divine", "graceful temple cat guardian in a gold collar and lapis earrings, sheltering a basket of kittens"),
        ],
        evos=["Level 18", "Max Bond, then level up in Sunreed"],
        split=dict(evos=["Level 48"], at=1, method="Level 34 at noon after winning 10 battles in a row (its fierce face awakens)", stages=[
            ("Ragemane", "Blaze/Brawl", "lioness with a blazing red mane and a sun disk on her brow, breathing desert heat"),
            ("Sunfury", "Blaze/Divine", "mighty lioness warrior with a flaring sun-disk crown and red linen sash, a desert wind of fire around her"),
        ]),
    ),
    dict(
        line="Inkibis",
        nod="Thoth, the ibis-headed scribe of the gods and keeper of writing (ancient Egypt)",
        stages=[
            ("Inkibis", "Mind", "little white ibis chick with a curved reed-pen beak dripping a single drop of ink"),
            ("Scribis", "Mind", "ibis scribe holding a palette and papyrus scroll, crescent-moon marks on its black wingtips"),
            ("Moonscribe", "Mind/Divine", "tall ibis sage in lapis and white linen, writing on a glowing scroll beneath a crescent moon"),
        ],
        evos=["Level 18", "Use a Reed Pen in the Hall of Scales"],
    ),
    dict(
        line="Wedjling",
        nod="Horus, the falcon sky god whose eyes were the sun and the moon (ancient Egypt)",
        stages=[
            ("Wedjling", "Gale", "falcon chick with a painted eye marking on one cheek and a tiny red-and-white crown"),
            ("Eyehawk", "Gale/Radiant", "sleek falcon with lapis-blue wings, a glowing eye marking and a red-and-white double crown"),
            ("Wedjafal", "Gale/Divine", "great sky falcon whose wings span the horizon, one eye shining like the sun and one like the moon"),
        ],
        evos=["Level 17", "Use an Eye Amulet at dawn"],
    ),
    dict(
        line="Reedsnap",
        nod="Sobek, the crocodile god of the Nile and its life-giving floods (ancient Egypt)",
        stages=[
            ("Reedsnap", "Tide", "baby crocodile with bright green scales and a tiny gold armband, snapping at river reeds"),
            ("Riverjaw", "Tide/Stone", "strong crocodile with lapis-blue back plates and a gold sun-disk headdress"),
            ("Floodlord", "Tide/Divine", "massive crocodile river guardian in a tall feathered crown, a flooding starry river greening fields behind it"),
        ],
        evos=["Level 20", "Level 44 on the Sunreed riverbank while it rains"],
    ),
    dict(
        line="Snugpo",
        nod="Taweret, the hippo goddess who protects mothers and babies (ancient Egypt)",
        stages=[
            ("Snugpo", "Tide", "chubby baby hippo wearing a little protective amulet and a lion-pelt bib"),
            ("Guardpota", "Tide/Divine", "upright hippo guardian with lioness paws, a crocodile-scale cape and a protection knot held high"),
            ("Cradlequeen", "Tide/Divine", "towering hippo matron with lioness paws and a crocodile-scale mantle, a ring of glowing protection knots circling sleeping baby Echoes at her feet"),
        ],
        evos=["Max Bond", "Level 44 while it rains"],
    ),

    # ---------------------------------------------------------------- HINDU (dignified guardians)
    dict(
        line="Tuskbloom",
        nod="Ganesha, the elephant-headed remover of obstacles and patron of writing (Hindu)",
        stages=[
            ("Tuskbloom", "Mind", "gentle elephant calf with a lotus on its forehead, one tusk shaped like a quill and a mouse friend"),
            ("Pathtusk", "Mind/Stone", "young elephant clearing fallen rocks from a path with its trunk, red and gold saddlecloth, mouse riding on top"),
            ("Vighnaward", "Mind/Divine", "wise, serene elephant guardian seated on a lotus, writing a great book with its quill tusk, mouse at its feet"),
        ],
        evos=["Level 18", "Offer Honeycomb at the Hall of Many Voices, then level up"],
    ),
    dict(
        line="Pawanlet",
        nod="Hanuman, the devoted monkey hero who leapt the sea and carried a mountain of healing herbs (Hindu)",
        stages=[
            ("Pawanlet", "Ki", "small golden langur monkey with a long curling tail and a little red-and-gold mace"),
            ("Skyleaper", "Ki/Gale", "golden monkey leaping across the sea, mace over its shoulder, tail streaming like a banner"),
            ("Mountbearer", "Ki/Divine", "mighty golden monkey guardian flying with a mountain of glowing herbs in one hand, calm devoted eyes"),
        ],
        evos=["Level 18", "Max Bond + Level 40"],
    ),
    dict(
        line="Vahakit",
        nod="Garuda, king of birds and the mount of Vishnu (Hindu and Buddhist)",
        stages=[
            ("Vahakit", "Gale", "golden eaglet with red-tipped wings and a tiny jeweled crown perched on its head"),
            ("Sunpinion", "Gale/Radiant", "great eagle with gold and crimson plumage, wings that roar like a rising wind"),
            ("Skymount", "Gale/Divine", "immense golden eagle guardian with outspread crimson wings, a jeweled crown, carrying a lotus throne"),
        ],
        evos=["Level 20", "Level 50 at the Wind Temple"],
    ),

    # ---------------------------------------------------------------- CHINESE
    dict(
        line="Pebblape",
        nod="Sun Wukong, the stone-born Monkey King: rebel of heaven or enlightened pilgrim (Chinese, Journey to the West)",
        stages=[
            ("Pebblape", "Stone", "tiny macaque hatching from a round stone egg, crumbs of rock still on its head"),
            ("Staffape", "Ki/Stone", "monkey spinning a red-and-gold staff that grows and shrinks, riding a small curly cloud"),
            ("Cloudsage", "Ki/Divine", "golden monkey in pilgrim robes on a somersault cloud, golden headband glowing, staff calmly planted"),
        ],
        evos=["Level 17", "Level 36 while holding a Golden Headband"],
        split=dict(evos=["Level 50"], at=1, method="Level 36 after eating an Elixir Peach from the Peach Orchard without asking (it makes havoc in heaven)", stages=[
            ("Havocape", "Ki/Toon", "wild monkey king in a plumed golden helmet, staff smashing clouds, peach pits scattered everywhere"),
            ("Uproarcus", "Ki/Brawl", "giant monkey king leading a heavenly uproar, dozens of its own shapes flickering around a pillar-tall staff"),
        ]),
    ),
    dict(
        line="Lotalotl",
        nod="Nezha, the boy guardian reborn from a lotus who rides wind-fire wheels (Chinese)",
        stages=[
            ("Lotalotl", "Tide", "pink axolotl with lotus-petal gills, a red silk sash and a tiny gold ring on one arm"),
            ("Wheelotl", "Blaze/Tide", "axolotl rolling on two flaming wind-fire wheels, red sash fluttering and gold ring spinning"),
            ("Pyrolotus", "Blaze/Divine", "fierce lotus-bodied axolotl guardian on blazing wheels, a fire-tipped spear and streaming red silk"),
        ],
        evos=["Level 17", "Level 38 at the Jade Moon Terraces lotus pond"],
    ),
    dict(
        line="Gatecarp",
        nod="the Dragon Kings of the four seas, and the carp that leaps the Dragon Gate (Chinese)",
        stages=[
            ("Gatecarp", "Tide", "little gold koi with long whisker barbels and a tiny pearl on its forehead"),
            ("Leapkoi", "Tide/Gale", "koi leaping up a waterfall, fins stretching into wing-like fans and small horns budding"),
            ("Gatefin", "Tide/Gale", "young carp-dragon with a koi body, a short whiskered snout and new horns glittering at the Dragon Gate"),
            ("Rainwyrm", "Tide/Divine", "jade-green dragon with koi scales and long whiskers, holding a pearl and calling down rain"),
            ("Seathrone", "Tide/Divine", "majestic dragon king of the sea coiled around a coral palace, pearl in its claw, a robe of waves"),
        ],
        evos=["Level 20", "Level 32 at a waterfall on the Span of Lanterns", "Level 44 while it rains", "Use a Dragon Pearl"],
    ),
    dict(
        line="Pebbleshell",
        nod="Nuwa, who mended the broken sky with five colored stones and propped it on a great turtle (Chinese)",
        stages=[
            ("Pebbleshell", "Stone", "small turtle carrying five little colored stones in the gaps of its shell"),
            ("Pillartort", "Stone/Divine", "giant tortoise whose legs are stone pillars holding up a patched rainbow sky, five stones glowing in its shell"),
            ("Skymender", "Stone/Divine", "colossal tortoise whose pillar legs and mountain shell hold up a whole mended sky, five-colored light streaming through the rainbow seams"),
        ],
        evos=["Level 40 after you give it all five kinds of Offering", "Level 54"],
    ),

    # ---------------------------------------------------------------- JAPANESE
    dict(
        line="Ricekit",
        nod="Inari's white fox messengers of rice and harvest (Japanese)",
        stages=[
            ("Ricekit", "Verdant", "white fox kit with a red bib, a rice-stalk tail tip and a little key held in its mouth"),
            ("Ricegard", "Verdant/Spirit", "white fox in a red bib guarding a red shrine gate, rice sheaves and a jewel-key beside it"),
            ("Harvestvix", "Verdant/Divine", "noble white fox messenger with several flowing tails and a glowing wish-jewel, red gates in a row behind"),
        ],
        evos=["Level 18", "Level 40 after making 9 Offerings with it in your party"],
    ),
    dict(
        line="Breamlet",
        nod="Ebisu, the laughing god of fishermen and good fortune (Japanese)",
        stages=[
            ("Breamlet", "Tide", "rosy red sea bream fry with a big happy smile and a fin shaped like a tiny fishing rod"),
            ("Luckbream", "Tide/Radiant", "plump, beaming red sea bream in a tall cap, holding a fishing rod and a bundle of lucky coins"),
            ("Bountybream", "Tide/Radiant", "big jolly red sea bream riding a wave of gold coins, cap tipped back, its rod bent with a catch of shining good luck"),
            ("Fortunafin", "Tide/Radiant", "grand laughing sea bream on a treasure-boat of coral, rod held high, lucky coins and rice bales spilling over the bow in the sunrise"),
        ],
        evos=["Catch 30 Echoes with it in your party", "Level 36", "Level up while holding a Gold Leaf at Ebb Cove at sunrise (05:00-06:59)"],
    ),

    # ---------------------------------------------------------------- CELTIC
    dict(
        line="Imbolamb",
        nod="Brigid, goddess of the hearth fire, healing wells and poetry (Irish)",
        stages=[
            ("Imbolamb", "Blaze", "white lamb with a little ember glowing in its wool and a woven rush charm on its collar"),
            ("Wellewe", "Blaze/Tide", "young ewe with flame-tipped fleece standing beside a holy well, horns curled like a harp"),
            ("Brightfleece", "Blaze/Divine", "radiant sheep in a mantle of fire and water, a smith's hammer charm, a harp and a well at its hooves"),
        ],
        evos=["Level 16", "Level 36 at dawn in Glenmorrow"],
    ),
    dict(
        line="Fatecaw",
        nod="the Morrigan, shapeshifting crow queen of fate (Irish)",
        stages=[
            ("Fatecaw", "Shadow", "little black crow chick with violet eye markings and three tiny feathers in its crest"),
            ("Fordcrow", "Shadow/Tide", "crow washing a tiny suit of armor at a river ford, eerie violet eyes glowing"),
            ("Trimorrow", "Shadow/Divine", "great crow queen whose shadow splits into three crows, a black feather cloak, foretelling battles"),
        ],
        evos=["Level 18", "Level 40 at night at the Standing Stones"],
    ),
    dict(
        line="Hushcyg",
        nod="the Children of Lir, turned into swans for nine hundred years (Irish)",
        stages=[
            ("Hushcyg", "Tide", "small grey cygnet with a golden harp-shaped crest, singing a soft lullaby"),
            ("Songswan", "Tide/Spirit", "white swan in a silver collar whose song makes everyone nearby fall gently asleep"),
            ("Mistswan", "Frost/Spirit", "ancient snow-white swan drifting on a frozen sea, silver collar, a mournful beautiful song"),
        ],
        evos=["Level 18", "Level 36 in a blizzard"],
        split=dict(at=1, method="Level 36 after hearing the Harper's Dawn Song at the Harper's Cottage (the curse breaks)", stages=[
            ("Lirsong", "Spirit/Divine", "radiant swan spirit shedding its feathers into light, its wings forming a golden harp"),
        ]),
    ),
    dict(
        line="Cauldcub",
        nod="the Dagda, the good god with the bottomless cauldron, the living harp and the great club (Irish)",
        stages=[
            ("Cauldcub", "Stone", "round brown bear cub sitting in a little iron cauldron, hugging a tiny harp"),
            ("Cauldrursa", "Stone/Brawl", "big bear stirring an always-full cauldron, a huge oak club slung across its back"),
            ("Goodbruin", "Stone/Divine", "towering kindly bear chieftain with a bottomless cauldron, a harp that changes the seasons and a great club"),
        ],
        evos=["Level 20", "Use a Bottomless Ladle"],
    ),

    # ---------------------------------------------------------------- AZTEC / MAYA
    dict(
        line="Obsicub",
        nod="Tezcatlipoca, the jaguar lord of night and the smoking mirror (Aztec)",
        stages=[
            ("Obsicub", "Shadow", "black jaguar cub with an obsidian mirror spot on one paw, a wisp of smoke curling from it"),
            ("Smokejag", "Shadow/Mind", "sleek jaguar with smoky rosettes and an obsidian mirror reflecting the night sky"),
            ("Obsidjag", "Shadow/Divine", "great night jaguar whose fur is a starry sky, a smoking obsidian mirror set on its chest"),
        ],
        evos=["Level 18 at night", "Level 42 at the Sun Pyramid at midnight"],
    ),
    dict(
        line="Vesperpup",
        nod="Xolotl, the dog god of the evening star who guides the sun through the underworld (Aztec)",
        stages=[
            ("Vesperpup", "Volt/Spirit", "hairless grey puppy with a tuft of hair on its head and ears that spark like the evening star"),
            ("Starguide", "Volt/Divine", "lean hairless dog with a turquoise collar and lightning ears, carrying the sun's ember through the dark"),
            ("Duskherald", "Volt/Divine", "tall regal hairless hound crowned by a blazing evening star, turquoise collar crackling as it leads the sun's ember across a starry sky"),
        ],
        evos=["Level 34 at dusk", "Level 50 during a new moon"],
    ),
    dict(
        line="Gogglet",
        nod="Tlaloc, the goggle-eyed rain god with jars of storms (Aztec)",
        stages=[
            ("Gogglet", "Tide", "little blue tree frog with ring-shaped goggle eyes and a tuft of rain cloud on its head"),
            ("Stormtoad", "Tide/Volt", "chunky blue frog with goggle-ring eyes and little jaguar fangs, a jade jar of rain on its back"),
            ("Jadedeluge", "Tide/Divine", "massive turquoise rain frog on a mountaintop, four jade jars pouring rain and lightning around it"),
        ],
        evos=["Level 18", "Level 38 during a thunderstorm in Featherstep"],
    ),
    dict(
        line="Twindillo",
        nod="the Hero Twins of the ballgame, who outwitted the underworld and rose as the sun and moon (Maya)",
        stages=[
            ("Twindillo", "Brawl", "tiny two-headed armadillo, one head gold-striped and one silver-striped, curled up like a rubber ball"),
            ("Courtroll", "Brawl/Ki", "two-headed armadillo bouncing around a ballcourt in padded hip guards, gold and silver bands on its shell"),
            ("Sunarmadil", "Radiant/Divine", "radiant two-headed armadillo with a shell like a golden sun, rising from the ballcourt into the sky"),
        ],
        evos=["Level 18", "Level 38 at the Ballcourt in the daytime"],
        split=dict(at=1, method="Level 38 at the Ballcourt at night", stages=[
            ("Moonarmadil", "Mind/Divine", "silver two-headed armadillo with a full-moon shell glowing softly over a ballcourt at night"),
        ]),
    ),

    # ---------------------------------------------------------------- YORUBA (dignified guardians)
    dict(
        line="Cowricalf",
        nod="Yemoja, mother of the waters and protector of children (Yoruba)",
        stages=[
            ("Cowricalf", "Tide", "gentle baby manatee with a string of white cowrie shells and blue-and-white wave stripes"),
            ("Tidemana", "Tide/Spirit", "graceful manatee in blue and white wearing a seven-strand cowrie necklace, cradling little fish"),
            ("Deepmatron", "Tide/Divine", "vast serene manatee holding the whole sea, blue-and-white beads, fans of silver water, sea creatures sheltered beneath"),
        ],
        evos=["Level 20", "Max Bond, then level up on the River of Stars"],
    ),
    dict(
        line="Machetail",
        nod="Ogun, the orisha of iron who clears the path through the wilderness (Yoruba)",
        stages=[
            ("Machetail", "Metal", "sturdy iron-grey puppy with a leaf-shaped blade tail and green palm fronds on its collar"),
            ("Trailhound", "Metal/Verdant", "iron-plated hound cutting a path through jungle with its blade tail, green and black bead collar"),
            ("Pathforger", "Metal/Divine", "mighty iron guardian hound clearing roads through forest and mountain, sparks at its paws"),
        ],
        evos=["Level 18", "Walk 12,000 steps with it leading"],
    ),
    dict(
        line="Mellotter",
        nod="Oshun, the orisha of sweet rivers, love and honey (Yoruba)",
        stages=[
            ("Mellotter", "Tide", "little golden river otter with a tiny brass bangle, nibbling a piece of honeycomb"),
            ("Brassotter", "Tide/Radiant", "elegant golden otter with jingling brass bangles and a hand mirror, river flowers in its fur"),
            ("Goldstream", "Tide/Divine", "radiant golden otter guardian of the sweet river, a brass fan and mirror, honey glowing in a gourd"),
        ],
        evos=["Offer Honeycomb at the Sunreed Riverbank shrine", "Max Bond"],
    ),

    # ---------------------------------------------------------------- POLYNESIAN
    dict(
        line="Hookpip",
        nod="Maui, the demigod who fished up islands, slowed the sun and once became a pigeon (Polynesian)",
        stages=[
            ("Hookpip", "Gale", "little green-and-white wood pigeon chick holding a tiny bone fishhook in its beak"),
            ("Sunsnarer", "Gale/Brawl", "plump pigeon with a fishhook-shaped crest and a flax rope lasso, chasing the sun"),
            ("Islandhook", "Gale/Divine", "great pigeon hauling an island from the sea on a giant fishhook, flax ropes and a slowed sun behind"),
        ],
        evos=["Level 18", "Level 44 at dawn"],
    ),
    dict(
        line="Nenember",
        nod="Pele, goddess of volcanoes and fire (Hawaiian)",
        stages=[
            ("Nenember", "Blaze", "fluffy black-and-gold gosling of cooled lava with glowing cracks and fine golden glass-hair threads"),
            ("Magmagoose", "Blaze/Stone", "goose with lava-rock feathers and red glowing seams, steam rising from its wings"),
            ("Calderose", "Blaze/Divine", "majestic volcanic goose with wings of flowing lava, long golden glass-hair plumes, a glowing crater behind"),
        ],
        evos=["Level 18", "Use a Lava Pearl"],
    ),

    # ---------------------------------------------------------------- MESOPOTAMIAN
    dict(
        line="Starcub",
        nod="Inanna (Ishtar), queen of heaven who descended through seven gates to the underworld and returned (Mesopotamian)",
        stages=[
            ("Starcub", "Radiant", "golden lion cub with an eight-pointed star on its forehead and a mane of lapis beads"),
            ("Lapislion", "Radiant/Divine", "lioness wearing seven lapis jewels and a tall crown, an eight-pointed star shining above"),
            ("Queenstar", "Radiant/Divine", "majestic star lioness queen of heaven in a lapis crown, rosettes in her mane, the evening star blazing"),
        ],
        evos=["Level 18", "Level 42 in the daytime"],
        split=dict(evos=["Level 52"], at=1, method="Level 42 after descending into the Starwell (it leaves its seven jewels at seven gates)", stages=[
            ("Underlion", "Shadow/Spirit", "bare lioness with glowing star scars, the shadows of seven gates behind her, underworld eyes"),
            ("Netherqueen", "Shadow/Divine", "lioness returned from the underworld in a crown of night, half starlight and half shadow, seven gates open"),
        ]),
    ),
    dict(
        line="Primordrake",
        nod="Tiamat, the primordial dragon of the salt sea (Babylonian)",
        stages=[("Primordrake", "Tide/Dread",
                 "huge sea dragon of the first ocean, swirling horns and scales of churning salt-blue and sweet-water green"),
                ("Brinemother", "Tide/Dread", "vast sea dragon coiled through a storm-dark ocean, horns crowned in lightning and salt and sweet waters braiding along her scales"),
                ("Firstdeep", "Tide/Divine", "immense primordial sea dragon whose body is the whole churning first ocean, starlight in her horns and new islands rising where she breathes"),
               ],
        evos=["Level up in the Saltdeep during a thunderstorm", "Max Bond, then level up"],
    ),
    dict(
        line="Cuneibull",
        nod="the Lamassu, winged bull guardians of palace gates (Assyrian)",
        stages=[("Cuneibull", "Stone/Divine",
                 "winged bull guardian carved in white stone, a curled lapis beard, horned cap and five sturdy legs"),
                ("Palacegard", "Stone/Divine", "towering winged bull guardian of white and lapis stone, great feathered wings spread wide and a crown of horns above its carved beard"),
                ("Gatecolossus", "Stone/Divine", "colossal winged bull guardian as tall as a palace gate, lapis beard in perfect curls and wings carved with starry cuneiform-like lines"),
               ],
        evos=["Win 30 battles on the Sky Bridge with it in your party", "Level 58 at the Lapis Ziggurat"],
    ),

    # ---------------------------------------------------------------- SLAVIC
    dict(
        line="Cluckhut",
        nod="Baba Yaga's walking hut on chicken legs (Slavic folklore)",
        stages=[
            ("Cluckhut", "Toon/Fright", "tiny log hut on scrawny chicken legs, a smoking chimney and a doorstep shaped like a mortar"),
            ("Mortarhen", "Fright/Verdant", "hut on big hen legs spinning in place, a mortar and pestle flying around it, birch moss on its roof"),
            ("Witchroost", "Fright/Shadow", "towering walking hut-bird on huge chicken legs, glowing lanterns on its fence, mortar and broom orbiting it"),
        ],
        evos=["Level 20", "Level 42 at midnight at the Standing Stones"],
    ),
    dict(
        line="Glowpheas",
        nod="the Firebird, whose glowing feather begins every quest (Slavic folklore)",
        stages=[
            ("Glowpheas", "Blaze", "golden pheasant chick whose feathers glow like embers even in daylight"),
            ("Plumeblaze", "Blaze/Radiant", "pheasant with a long fiery tail of gold and red eye-feathers, each one lit like a lantern"),
            ("Zharplume", "Blaze/Divine", "majestic firebird with a cascading tail of glowing gold-red plumes, a golden apple in its beak"),
        ],
        evos=["Level 18", "Offer a Bright Feather at night"],
    ),

    # ---------------------------------------------------------------- INCA / ANDEAN
    dict(
        line="Woolsprout",
        nod="Pachamama, Mother Earth of the Andes (Inca and Andean)",
        stages=[
            ("Woolsprout", "Verdant", "fluffy baby alpaca with potato-flower tufts and a little woven rainbow blanket"),
            ("Terrapaca", "Verdant/Stone", "alpaca whose wool grows tiny terraced fields of corn, braided tassels in its ears"),
            ("Earthfleece", "Verdant/Divine", "giant gentle alpaca whose back is a terraced mountain of crops and flowers, condors circling above"),
        ],
        evos=["Level 18", "Offer Gold Leaf at the Keystone Arch shrine, then level up"],
    ),

    # ---------------------------------------------------------------- AKAN
    dict(
        line="Webtale",
        nod="Anansi, the spider who won all the world's stories from the sky god (Akan, West Africa)",
        stages=[
            ("Webtale", "Mind", "small brown spider with a striped hat and a tiny bundle of story scrolls on its back"),
            ("Riddlespin", "Mind/Toon", "clever spider weaving webs shaped like words, a calabash of stories slung on its back"),
            ("Skeinsage", "Mind/Divine", "grand spider sage in bright woven silk, a web holding every story in the sky, its calabash glowing gold"),
        ],
        evos=["Level 17", "Level 40 after hearing every tale on the Storyteller's Steps"],
    ),
]

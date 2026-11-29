"""Capeworth expansion: 50 new creature families (Heroes & Villains Realm).

Every creature is an original animal design that riffs on a comic-book ARCHETYPE.
No real character, title or publisher names appear here. Palette: comic-book
primaries, halftone dots, bold ink outlines.
"""

FAMILIES = [
    # 1
    dict(
        line="Foalwarden",
        nod="the immortal island warrior princess with a rope that forces the truth and bullet-deflecting bracers",
        stages=[
            ("Foalwarden", "Cape", "small teal-maned foal with bronze wrist cuffs and a laurel-leaf circlet, a coil of glowing golden rope at its hip, halftone background"),
            ("Bracemare", "Cape/Brawl", "young teal-maned mare rearing up, crossing bronze bracers to bounce sparks, golden rope looped over one shoulder, laurel circlet"),
            ("Lassonne", "Cape/Brawl", "athletic warrior mare in teal and bronze armor whirling a glowing golden rope overhead, laurel circlet shining, bold ink outlines"),
            ("Amazonyx", "Cape/Divine", "tall armored mare queen in teal and bronze with a winged laurel helm, golden rope crackling with light, round bronze shield"),
            ("Truthmare", "Divine/Cape", "towering radiant mare goddess in gleaming bronze armor, mane of teal fire, an endless golden rope of light circling her like a halo"),
        ],
        evos=["Level 16", "Level 30", "Use a Truth Cord", "Max Bond with Hero alignment"],
    ),
    # 2
    dict(
        line="Dashkit",
        nod="the scarlet speedster scientist who outruns lightning and races through time",
        stages=[
            ("Dashkit", "Volt", "tiny cheetah cub in orange-and-violet running goggles, little comet-streak stripes on its cheeks, kicking up dust"),
            ("Blurrcat", "Volt/Cape", "lean cheetah in a violet speed suit with an orange comet-streak chest stripe, afterimages trailing behind it"),
            ("Velocheet", "Volt/Cape", "streamlined cheetah blur in violet and orange crackling with lightning, racing on a glowing time-tunnel road with clocks spinning past"),
        ],
        evos=["Walk 10,000 steps with it leading the party", "Level 38 during a thunderstorm"],
    ),
    # 3 SPLIT: hero turned villain (corrupted by fear)
    dict(
        line="Glimmet",
        nod="the test pilot given a willpower ring, who later fell to a fear entity and became a cosmic villain (splits by alignment)",
        stages=[
            ("Glimmet", "Radiant", "tiny firefly with a glowing violet-blue abdomen and aviator goggles pushed up on its head"),
            ("Oathfly", "Radiant/Cape", "firefly in a midnight-blue flight suit with a glowing violet ring on one leg, a little lamp-shaped light swirling around it"),
            ("Willglow", "Radiant/Cape", "heroic firefly in a navy suit projecting a giant violet-blue light construct of a fist, lamp glowing at its side"),
            ("Oathbeacon", "Radiant/Cape", "HERO PATH: cosmic firefly knight blazing violet-blue light, a squadron of light-construct jets forming around it in space"),
        ],
        evos=["Level 18", "Use a Willpower Lamp", "Level 48 with Hero alignment"],
        split=dict(at=2, method="Level 48 with Villain alignment holding a Dread Lamp", stages=[
            ("Fearglow", "Radiant/Dread", "VILLAIN PATH: firefly turned sickly ochre and grey, a giant insect-shaped fear entity of yellow smoke wrapped around it, cracked goggles"),
        ]),
    ),
    # 4
    dict(
        line="Finling",
        nod="the undersea king with a trident who talks to sea creatures",
        stages=[
            ("Finling", "Tide", "small coral-pink seahorse with navy fins and a tiny shell crown, blowing a bubble"),
            ("Tridentide", "Tide/Cape", "seahorse in coral scale armor holding a little three-pronged spear, schools of fish following it"),
            ("Reefmonarch", "Tide/Cape", "regal coral-and-navy seahorse in scale armor with a flowing kelp cape, raising a golden three-pronged spear"),
            ("Abyssovereign", "Tide/Divine", "colossal seahorse emperor on a throne of coral, golden trident raised, whales and krakens bowing in the deep"),
        ],
        evos=["Level 20", "Level up at Halftone Harbor", "Use a Trident Shard"],
    ),
    # 5
    dict(
        line="Shellsoldier",
        nod="the frail wartime volunteer made into a super-soldier who fights with a round shield",
        stages=[
            ("Shellsoldier", "Brawl", "skinny little tortoise in an oversized army helmet, shell painted navy with a silver compass-rose emblem"),
            ("Serumshell", "Brawl/Cape", "suddenly muscular tortoise in a navy and silver uniform, holding its round shell-plate shield up, compass-rose emblem"),
            ("Bulwarkle", "Brawl/Cape", "heroic tortoise throwing a round silver shell-shield that ricochets off walls, navy uniform with a compass-rose chest emblem"),
            ("Vanguardon", "Brawl/Metal", "veteran tortoise commander in battered navy armor, a dented silver shell-shield on its arm, leading a charge"),
            ("Paragonshell", "Cape/Metal", "legendary giant tortoise with a gleaming silver shell-shield, compass-rose emblem blazing, a city skyline and flags behind it"),
        ],
        evos=["Use a Vigor Serum", "Level 30", "Win 13 battles in a row", "Level 55 with Hero alignment"],
    ),
    # 6
    dict(
        line="Grumpod",
        nod="the gentle scientist who turns into a giant rage monster when angry",
        stages=[
            ("Grumpod", "Brawl", "small mild-mannered magenta toad in round glasses and a lab coat, a nervous frown, fists clenched"),
            ("Ragetoad", "Brawl", "huge bulging purple-magenta toad bursting out of a torn lab coat, ragged teal shorts, stomping a crater"),
            ("Smashquake", "Brawl/Stone", "towering purple-magenta toad behemoth clapping its hands into a shockwave, ragged teal shorts, rubble flying"),
        ],
        evos=["Win a battle while under 10% HP", "Level 45"],
    ),
    # 7
    dict(
        line="Clawgrit",
        nod="the gruff short-tempered mutant with a healing factor and unbreakable metal claws",
        stages=[
            ("Clawgrit", "Brawl", "scrappy honey badger cub with amber and charcoal fur, tiny stubby claws, a stubborn scowl"),
            ("Ferrobadger", "Brawl/Metal", "honey badger with amber-charcoal fur and twin steel claws popping from each paw, leather jacket"),
            ("Ragebadger", "Brawl/Metal", "snarling honey badger in an amber and charcoal suit with spiked fur, three gleaming steel claws on each paw"),
            ("Adamaul", "Metal/Brawl", "battle-scarred honey badger warrior healing mid-fight, unbreakable steel claws crossed in an X, smoke around it"),
            ("Healfang", "Metal/Ki", "legendary ageless honey badger samurai in amber armor with a steel skeleton glowing through, claws like six katanas"),
        ],
        evos=["Level 16", "Level 30", "Use an Unbreakable Alloy at Volta Labs", "Level 55 with max Bond"],
    ),
    # 8
    dict(
        line="Squallet",
        nod="the white-haired weather goddess mutant who commands storms and lightning",
        stages=[
            ("Squallet", "Gale", "small crowned crane chick with a white crest plume and glowing white eyes, a tiny raincloud above its head"),
            ("Tempestra", "Gale/Volt", "elegant crowned crane with a long white crest and a black flowing cape, lightning arcing between its wings"),
            ("Monsoonne", "Gale/Volt", "majestic crowned crane goddess floating inside a hurricane eye, white crest blazing, wings summoning lightning"),
        ],
        evos=["Level 22 during rain", "Level 40 during a thunderstorm"],
    ),
    # 9
    dict(
        line="Pangolord",
        nod="the warrior king of a hidden high-tech nation, protected by a living metal suit",
        stages=[
            ("Pangolord", "Metal", "small pangolin prince curled in violet-shimmering metal scales, a tiny gold beaded collar"),
            ("Vibrascale", "Metal/Brawl", "pangolin with scales that glow violet when struck, gold beaded collar and a royal sash, crouched to pounce"),
            ("Kinglet", "Metal/Cape", "pangolin warrior king with violet-glowing metal scales, a gold beaded necklace and a draped royal cape"),
            ("Herbking", "Metal/Cape", "pangolin king after a sacred herb ritual, violet energy pulsing across its plated scales, glowing spirit eyes"),
            ("Throneclad", "Metal/Divine", "majestic giant pangolin monarch on a futuristic throne, scales of living violet metal, ancestor spirits behind it"),
        ],
        evos=["Level 18", "Level 32", "Use a Royal Herb at the Glint Museum", "Max Bond"],
    ),
    # 10
    dict(
        line="Gabblotl",
        nod="the wisecracking scarred mercenary who regenerates from anything and knows he is in a comic",
        stages=[
            ("Gabblotl", "Toon", "giggling magenta axolotl in a grey hooded ninja mask with goofy eyes, two toy swords, speech bubbles"),
            ("Mercalotl", "Toon/Brawl", "magenta and grey axolotl mercenary crossing two katanas, regrowing a leg, winking at the viewer"),
            ("Quipster", "Toon/Brawl", "chaotic magenta axolotl antihero in grey tactical gear, katanas and taco in hand, breaking out of the comic panel"),
        ],
        evos=["Lose 10 battles", "Level 40 knowing the move Fourth Wall"],
    ),
    # 11
    dict(
        line="Kidbolt",
        nod="the young boy who says a magic word and becomes a grown-up superhero",
        stages=[
            ("Kidbolt", "Cape", "small goat kid in a hoodie and sneakers looking up at a stormy sky, a tiny cloud-shaped badge"),
            ("Wordgoat", "Volt/Cape", "huge grown-up goat hero in a sky-blue and silver suit with a long scarf, cloud-shaped emblem, struck by lightning"),
            ("Stormgallant", "Volt/Cape", "towering goat champion in a sky-blue and silver suit with a storm-grey cape, curled horns crackling, riding a thundercloud over the skyline"),
        ],
        evos=["Use a Thunder Word", "Level 46 during a thunderstorm"],
    ),
    # 12 SPLIT: villain spy who reformed
    dict(
        line="Minkspy",
        nod="the red-haired super-spy raised as an assassin who defected to join the heroes (splits by alignment)",
        stages=[
            ("Minkspy", "Shadow", "sleek little mink with a red fur crest and a black jumpsuit, a red diamond belt buckle, peeking from a vent"),
            ("Stingmink", "Shadow/Brawl", "agile mink with a red fur crest in a black catsuit, glowing wrist stingers and a red diamond buckle, mid-flip"),
            ("Defectra", "Shadow/Cape", "HERO PATH: confident mink agent in black tactical gear with a teal team patch, wrist stingers sparking, red diamond buckle"),
            ("Valormink", "Brawl/Cape", "HERO PATH: veteran mink hero in black and teal armor leaping in front of her team, red crest flying, stingers blazing"),
        ],
        evos=["Level 20", "Level 36 with Hero alignment", "Max Bond"],
        split=dict(at=1, method="Level 36 with Villain alignment", stages=[
            ("Ledgermink", "Shadow/Venom", "VILLAIN PATH: cold mink assassin in black with a red diamond mask visor, poisoned wrist stingers, ballet-pose silhouette"),
            ("Shroudmink", "Shadow/Venom", "VILLAIN PATH: deadly shadow mink in a long black coat with red diamond emblems, a dossier of ledgers swirling around her"),
        ]),
    ),
    # 13
    dict(
        line="Quiverling",
        nod="the never-miss trick-arrow archer with no powers on a team of gods and monsters",
        stages=[
            ("Quiverling", "Gale", "tiny teal-and-orange kingfisher with a toy bow and a quiver of suction-cup arrows, squinting to aim"),
            ("Trickfisher", "Gale/Cape", "kingfisher archer in a teal hooded vest drawing a bow, a quiver of gadget arrows: boxing glove, net, gum"),
            ("Bullseyer", "Gale/Cape", "veteran kingfisher archer with a hearing aid and teal sunglasses, firing three trick arrows at once from a rooftop"),
        ],
        evos=["Level 20", "Land 30 critical hits"],
    ),
    # 14
    dict(
        line="Pipshrew",
        nod="the ex-burglar in a shrinking suit who talks to ants and can also grow giant",
        stages=[
            ("Pipshrew", "Metal", "tiny shrew in an orange and graphite helmet with antennae, riding on the back of a beetle"),
            ("Shrinkshrew", "Metal/Cape", "shrew in an orange and graphite suit shrinking to the size of a crumb, a size-dial belt glowing"),
            ("Gigashrew", "Metal/Brawl", "skyscraper-sized shrew hero in an orange and graphite suit, size-dial belt maxed, stepping over a bridge"),
        ],
        evos=["Knows the move Shrink Down", "Level 40 holding a Size Dial"],
    ),
    # 15
    dict(
        line="Lemyst",
        nod="the arrogant surgeon who lost his hands' skill and became the sorcerer supreme",
        stages=[
            ("Lemyst", "Mind", "small ring-tailed lemur in a surgeon's cap with bandaged paws, wide golden eyes"),
            ("Runelemur", "Mind/Spirit", "lemur in blue monk robes drawing glowing orange spell circles in the air with its paws"),
            ("Cloaklemur", "Mind/Spirit", "lemur mage in navy robes with a floating crimson collared cloak that moves by itself, amber eye amulet"),
            ("Arcanemur", "Mind/Spirit", "master sorcerer lemur with a stiff high-collared cloak, amber eye amulet open and glowing, mirror shards around it"),
            ("Sorcerine", "Spirit/Divine", "supreme lemur sorcerer floating cross-legged before a mandala of spinning orange spell rings, many astral copies"),
        ],
        evos=["Level 18", "Level 30 at night", "Use a Mystic Eye Amulet", "Level 56 at Phoenix Point under a full moon"],
    ),
    # 16 SPLIT: villain who reformed
    dict(
        line="Quillode",
        nod="the master of magnetism, a survivor who became a mutant supremacist villain and later reformed to teach (splits by alignment)",
        stages=[
            ("Quillode", "Metal", "small echidna with metallic quills that float bolts and paperclips around it, a little copper visor"),
            ("Magnechid", "Metal/Mind", "echidna in a navy suit and copper crested helm-visor, metal quills hovering, crushing a car with a gesture"),
            ("Polarion", "Metal/Mind", "VILLAIN PATH: imposing echidna in a long navy cape and copper crested helm lifting a steel bridge into the sky"),
            ("Ironquill", "Metal/Dread", "VILLAIN PATH: towering echidna overlord in a navy and copper helm on a floating asteroid fortress of twisted metal"),
        ],
        evos=["Level 24", "Level 42", "Level 54 with Villain alignment"],
        split=dict(at=1, method="Level 42 with Hero alignment", stages=[
            ("Mentorquill", "Metal/Cape", "HERO PATH: older echidna in a tweed coat with copper helm under his arm, metal quills shielding a group of students"),
            ("Magnetutor", "Mind/Cape", "HERO PATH: wise echidna headmaster in a navy cape over a tweed coat, magnetic field glowing around a school building"),
        ]),
    ),
    # 17 single
    dict(
        line="Telepakari",
        nod="the bald psychic professor in a wheelchair who runs a school for gifted mutants",
        stages=[
            ("Telepakari", "Mind", "wise bald red-faced uakari monkey in a grey suit on a hovering chair, violet psychic rings around its head"),
            ("Psiakari", "Mind/Cape", "stately red-faced uakari in a charcoal suit on a gleaming hover throne, a halo of linked violet thought-rings reaching every student's mind"),
            ("Omnikari", "Mind/Radiant", "serene giant uakari mentor floating above a glowing chair, a vast violet dome of thought-light shielding a whole school of young Echoes"),
        ],
        evos=["Level 38", "Level up inside the Thinking Tower"],
    ),
    # 18
    dict(
        line="Siphunk",
        nod="the southern mutant who absorbs powers and memories with a touch and has a white streak in her hair",
        stages=[
            ("Siphunk", "Venom", "shy little skunk in oversized green-yellow gloves, a white streak down its head, keeping its paws to itself"),
            ("Drainskunk", "Venom/Cape", "skunk in a leather bomber jacket and long gloves, glowing with a stolen power aura, white streak blowing"),
            ("Absorbuna", "Venom/Cape", "powerful flying skunk heroine in a bomber jacket, auras of many borrowed powers swirling around her white-streaked crest"),
        ],
        evos=["Level 22", "Knows moves of 4 different types"],
    ),
    # 19
    dict(
        line="Visorsier",
        nod="the stern team leader whose eyes fire uncontrollable optic beams held back by a ruby visor",
        stages=[
            ("Visorsier", "Radiant", "tiny tarsier with huge eyes covered by an amber wraparound visor, a glow leaking from the edges"),
            ("Beamsier", "Radiant/Cape", "tarsier in a navy and gold team suit firing an amber beam from its visor, one finger on the side switch"),
            ("Opticommand", "Radiant/Cape", "commanding tarsier leader in navy and gold armor, visor blasting a wide amber beam, team insignia on its belt"),
        ],
        evos=["Level 20", "Level 36 with a full party of 6"],
    ),
    # 20 SPLIT: herald who rebelled
    dict(
        line="Glidefin",
        nod="the shining herald who surfs the cosmos for a world-devouring giant and finally rebels to protect a planet (splits by alignment)",
        stages=[
            ("Glidefin", "Gale", "small chrome-blue flying fish skimming over waves on its wing-fins, tiny stars in its eyes"),
            ("Starskim", "Metal/Gale", "gleaming chrome-blue flying fish riding a comet-shaped skimboard through space, cosmic sparkles trailing"),
            ("Heraldfin", "Metal/Divine", "HERO PATH: noble chrome flying fish on a starlit skimboard shielding a blue planet from a wave of cosmic fire"),
        ],
        evos=["Level 24", "Level 44 with Hero alignment"],
        split=dict(at=1, method="Level 44 with Villain alignment on the Sentinel", stages=[
            ("Voidherald", "Metal/Dread", "VILLAIN PATH: tarnished dark-silver flying fish on a cracked skimboard, eyes of void, leading a planet-eater's shadow to a world"),
        ]),
    ),
    # 21
    dict(
        line="Molesense",
        nod="the blind lawyer by day whose other senses make him a radar-guided street vigilante",
        stages=[
            ("Molesense", "Brawl", "little star-nosed mole in a tiny suit and round dark glasses, its pink star nose twitching"),
            ("Radarmole", "Brawl/Shadow", "star-nosed mole in a maroon bandana blindfold and maroon suit, spinning a fighting cane, sound-ripple rings"),
            ("Alleyward", "Brawl/Shadow", "fearless star-nosed mole vigilante in dark maroon armor on a rainy rooftop, twin batons, radar rings glowing"),
        ],
        evos=["Level 20 at night", "Level up in Gutter Alley during rain"],
    ),
    # 22
    dict(
        line="Cinderdingo",
        nod="the stunt rider who made a deal and turns into a flaming spirit of vengeance on a motorcycle",
        stages=[
            ("Cinderdingo", "Blaze", "small sandy dingo pup in a leather jacket, smoke curling from its ears, a toy chain at its side"),
            ("Chaindingo", "Blaze/Spirit", "dingo biker whose head is wreathed in blue spirit flame, swinging a glowing chain, leather jacket studs"),
            ("Penancer", "Spirit/Blaze", "towering dingo rider with a head of roaring blue spirit flame on a blazing wheeled motorbike, burning chain"),
        ],
        evos=["Level 24 at night", "Level up holding a Penance Chain while riding 1,000 steps"],
    ),
    # 23 SPLIT: sidekick who became his own hero
    dict(
        line="Wrenlet",
        nod="the acrobat boy-wonder sidekick who grew up and became a hero in his own city (splits by choice)",
        stages=[
            ("Wrenlet", "Gale", "tiny wren in an orange vest and a little teal domino mask, doing a cartwheel on a trapeze bar"),
            ("Sidewren", "Gale/Cape", "acrobat wren in an orange and teal sidekick suit with a short yellow cape and domino mask, mid-flip"),
            ("Partnerwren", "Gale/Cape", "LOYAL PATH: confident wren beside a big-shadow mentor's silhouette, orange and teal suit, grapple gun"),
            ("Ladderwren", "Cape/Shadow", "LOYAL PATH: veteran wren leading a whole team of young sidekicks, orange and teal armor, cape snapping"),
        ],
        evos=["Level 16", "Level 34 with Nightpip's line in the party", "Max Bond"],
        split=dict(at=1, method="Level 34 at Halftone Harbor with no other Cape type in the party", stages=[
            ("Soarwing", "Gale/Shadow", "SOLO PATH: grown-up wren in a sleek midnight-purple suit with a gold swallow stripe, twin fighting sticks, no cape"),
            ("Skystride", "Gale/Cape", "SOLO PATH: legendary wren acrobat in midnight purple and gold diving between skyscrapers of its own city"),
        ]),
    ),
    # 24 SPLIT: hero turned villain
    dict(
        line="Possumlaw",
        nod="the city's honest district attorney who was scarred and became a coin-flipping two-sided villain (splits by alignment)",
        stages=[
            ("Possumlaw", "Mind", "neat little opossum in a cream suit and tie holding a law book and a silver coin, earnest smile"),
            ("Verdictpos", "Mind/Cape", "confident opossum lawyer in a cream suit at a courtroom podium, flipping a shiny silver coin"),
            ("Justicepos", "Mind/Radiant", "HERO PATH: heroic opossum prosecutor with balanced scales of light, an unscratched silver coin, cream suit"),
        ],
        evos=["Level 22", "Level 40 with Hero alignment"],
        split=dict(at=1, method="Level 40 with Villain alignment holding a Scorched Coin", stages=[
            ("Coinflux", "Mind/Shadow", "VILLAIN PATH: opossum split down the middle, one half cream suit, the other half scorched charcoal fur, flipping a scarred coin"),
        ]),
    ),
    # 25
    dict(
        line="Puffbrella",
        nod="the short umbrella-wielding crime boss in a top hat who runs the city's underworld",
        stages=[
            ("Puffbrella", "Tide", "chubby little puffin in a bowler hat holding a closed striped umbrella, a smug look"),
            ("Mobsterpuff", "Tide/Shadow", "rotund puffin crime boss in a pinstripe suit and bowler hat, umbrella-cane shooting gas, waddling with goons"),
            ("Bossbrella", "Tide/Shadow", "portly puffin underworld boss in a velvet tailcoat and tall bowler, twin umbrella-canes fanned out, a ring of loyal goon puffins bowing"),
            ("Tycoonpuff", "Tide/Shadow", "enormous puffin tycoon in a gold-trimmed tuxedo atop a harbor yacht, a giant striped umbrella crackling with storm gas over the docks"),
        ],
        evos=["Level 32 at Halftone Harbor at night", "Level 44 with Villain alignment", "Level up holding a Gilded Umbrella"],
    ),
    # 26
    dict(
        line="Ringburgle",
        nod="the cat-themed jewel thief who balances between villain and hero",
        stages=[
            ("Ringburgle", "Shadow", "small ringtail with a striped tail and night-vision goggles, clutching a sparkly gem"),
            ("Prowltail", "Shadow/Cape", "sleek ringtail cat burglar in a teal scarf and night-vision monocle, swinging from a rooftop by its striped tail"),
            ("Heistress", "Shadow/Cape", "glamorous ringtail master thief in a teal cape with a lockpick fan, a bag of glittering jewels over her shoulder"),
        ],
        evos=["Level 20 at night", "Level up at the Glint Museum at night"],
    ),
    # 27
    dict(
        line="Vinegecko",
        nod="the botanist turned plant-controlling eco-villain with poisonous kisses",
        stages=[
            ("Vinegecko", "Verdant", "small leaf-tailed gecko wrapped in curling vines, a single red rose on its head"),
            ("Thornlizard", "Verdant/Venom", "leaf-tailed gecko in a dress of ivy leaves, thorny vines lashing from its tail, toxic pollen sparkles"),
            ("Florakine", "Verdant/Venom", "towering leaf-tailed gecko queen on a throne of giant carnivorous plants, roses and toxic pink pollen everywhere"),
        ],
        evos=["Level 22", "Level up holding a Toxic Bloom"],
    ),
    # 28
    dict(
        line="Chillpup",
        nod="the heartbroken cryo-scientist who must stay frozen in a refrigerated suit",
        stages=[
            ("Chillpup", "Frost", "small harbor seal pup with frosty whiskers and a little frosted visor, an icicle on its nose"),
            ("Cryoseal", "Frost/Metal", "harbor seal in a chunky refrigerated suit with a frosted visor and coolant backpack, holding a freeze ray"),
            ("Glaciarch", "Frost/Metal", "grim seal in a towering refrigerated mech suit, frosted visor glowing blue, freezing the harbor solid"),
        ],
        evos=["Level 24 during snow", "Use a Coolant Core"],
    ),
    # 29
    dict(
        line="Burlacrow",
        nod="the psychology professor who dresses as a scarecrow and sprays fear gas",
        stages=[
            ("Burlacrow", "Fright", "small crow wearing a stitched burlap sack hood with button eyes, straw poking out, holding a tiny scythe"),
            ("Dreadcrow", "Fright/Venom", "crow in a ragged burlap hood and tattered coat puffing green fear gas from a syringe glove"),
            ("Panicrow", "Fright/Venom", "huge crow in a burlap hood with glowing eyes, giant scythe, nightmare-gas swirling into shapes of fears"),
        ],
        evos=["Level 24 at night", "Inflict 25 status conditions"],
    ),
    # 30
    dict(
        line="Puzzlerot",
        nod="the puzzle-obsessed genius villain who leaves riddles at every crime scene",
        stages=[
            ("Puzzlerot", "Mind", "small violet parrot holding a jigsaw puzzle piece in its beak, a tiny bowler hat"),
            ("Enigmaw", "Mind/Toon", "lanky violet parrot in a bowler hat and purple waistcoat with a puzzle-piece cane, puzzle pieces floating around"),
            ("Riddlecrest", "Mind/Toon", "tall violet parrot with a puzzle-piece crest in a green tailcoat stitched with puzzle seams, juggling glowing riddle cards in a spiral"),
            ("Mazewing", "Mind/Toon", "violet parrot mastermind whose wings unfold into shifting hedge-maze patterns, a puzzle-piece cane lighting up each wrong turn"),
            ("Paradoxaw", "Mind/Shadow", "grand violet parrot riddle-lord in a puzzle-piece cloak, floating inside an impossible staircase of jigsaw pieces that fold back on themselves"),
        ],
        evos=["Solve all the Back Issues riddle boards and level up", "Level 38", "Win 20 battles with it leading", "Level 55"],
    ),
    # 31
    dict(
        line="Blinkaye",
        nod="the blue-furred, tailed teleporting acrobat with a devilish look and a kind heart",
        stages=[
            ("Blinkaye", "Shadow", "little indigo aye-aye with three-fingered hands and a long tail, vanishing in a puff of smoke"),
            ("Poofaye", "Shadow/Spirit", "acrobatic indigo aye-aye in a red-and-black circus vest, clinging upside down by its tail, teleport smoke rings"),
            ("Vanishaye", "Shadow/Spirit", "graceful indigo aye-aye acrobat in a red-and-black ringmaster coat, blinking between a dozen smoky doorways at once, tail curled like a hook"),
        ],
        evos=["Level 30 at night", "Walk 5,000 steps with it leading"],
    ),
    # 32
    dict(
        line="Frostbill",
        nod="the cheerful teen mutant who turns his body into ice and slides on ice ramps",
        stages=[
            ("Frostbill", "Frost", "tiny penguin with frost on its flippers, sliding on its belly over a short ice ramp, big grin"),
            ("Slidequin", "Frost/Cape", "penguin made half of clear ice surfing along a twisting ice ramp it creates, frosty spikes on its head"),
            ("Glacierking", "Frost/Cape", "penguin hero of pure glowing ice crystal, building giant ice bridges across the city, snowflakes everywhere"),
        ],
        evos=["Level 18", "Level 36 during a blizzard"],
    ),
    # 33
    dict(
        line="Flareamander",
        nod="the hot-headed teen member of a superhero family who bursts into flame and flies",
        stages=[
            ("Flareamander", "Blaze", "small red-orange salamander with flame-tipped toes, a big cocky grin, tiny sparks around it"),
            ("Pyromander", "Blaze/Gale", "salamander completely ablaze and flying, a fiery trail spelling a number in the sky"),
            ("Blazemander", "Blaze/Gale", "lean salamander wrapped in white-hot flame, flying loops over the city, a family-team patch glowing on its chest through the fire"),
            ("Novamander", "Blaze/Radiant", "blazing salamander hero burning like a small sun, fiery wings stretched over the skyline, its flame trail drawing a ring around the whole team"),
        ],
        evos=["Level 28 knowing the move Ember Rise", "Level 42", "Level up with Ferretch's and Rubbledillo's lines in the party"],
    ),
    # 34
    dict(
        line="Rubbledillo",
        nod="the gruff pilot turned into a lumpy rock-skinned brute with a heart of gold",
        stages=[
            ("Rubbledillo", "Stone", "small armadillo with slate-blue craggy rock plates, a little blue cap, rolled up into a ball"),
            ("Bricklo", "Stone/Brawl", "big lumpy slate-blue rock armadillo in a team jacket, cracking its knuckles, rubble around its feet"),
            ("Boulderbrute", "Stone/Brawl", "massive slate-blue rock armadillo rolling into a stone wall, team jacket torn, fists the size of boulders"),
        ],
        evos=["Level 20", "Level 42 with Flareamander's line in the party"],
    ),
    # 35
    dict(
        line="Ferretch",
        nod="the stretchy genius scientist leader of a superhero family of explorers",
        stages=[
            ("Ferretch", "Mind", "small ferret in a tiny teal lab coat and goggles, its body already a bit too long"),
            ("Elastoret", "Mind/Cape", "ferret stretching its body across a laboratory to grab three beakers at once, teal team suit"),
            ("Pliamind", "Mind/Cape", "genius ferret stretched into a giant net around a falling rocket, teal team suit, equations floating"),
        ],
        evos=["Level 22", "Level up at Volta Labs"],
    ),
    # 36
    dict(
        line="Clearfrog",
        nod="the family's quiet powerhouse who turns invisible and projects force fields",
        stages=[
            ("Clearfrog", "Mind", "small glass frog with see-through green skin and visible heart, a soft shimmering bubble around it"),
            ("Glassprite", "Mind/Radiant", "glass frog fading in and out of view, projecting a glimmering force-field dome over its friends"),
            ("Aegifrog", "Mind/Radiant", "graceful glass frog heroine almost invisible except for glowing outlines, holding up giant force-field walls"),
        ],
        evos=["Level 22", "Max Bond"],
    ),
    # 37 SPLIT: destined doom beast who chose to be a hero
    dict(
        line="Calfdoom",
        nod="the demon child summoned to end the world who grew up to hunt monsters with a stone fist instead (splits by alignment)",
        stages=[
            ("Calfdoom", "Dread", "small copper-brown bull calf with filed-down horn stubs, one oversized stone hoof, a little trench coat"),
            ("Stonehoof", "Dread/Brawl", "copper-brown bull investigator in a tattered duster, punching with a huge stone hoof, horn stubs smoking"),
            ("Hornhunter", "Brawl/Cape", "HERO PATH: rugged bull monster-hunter in a tattered duster with a revolver and stone gauntlet hoof, filed horns"),
            ("Fistwarden", "Brawl/Radiant", "HERO PATH: legendary bull hero holding back a tide of monsters with a glowing stone hoof, duster flying, horns filed"),
        ],
        evos=["Level 22", "Level 40 with Hero alignment", "Max Bond"],
        split=dict(at=1, method="Level 40 with Villain alignment in the Cancelled Issue", stages=[
            ("Doomhorn", "Dread/Blaze", "VILLAIN PATH: bull whose horns have grown back huge and burning, crown of fire, stone hoof glowing like a key"),
            ("Endbringer", "Dread/Blaze", "VILLAIN PATH: colossal fire-horned bull beast of the apocalypse, stone hoof cracking the sky, burning crown"),
        ]),
    ),
    # 38
    dict(
        line="Glidegrim",
        nod="the murdered soldier sent back from the underworld as an antihero with chains and a living cape",
        stages=[
            ("Glidegrim", "Shadow", "small dark flying squirrel with glowing amber eyes, its gliding skin flapping like a ragged little cape"),
            ("Chainglider", "Shadow/Dread", "flying squirrel with a ragged crimson living cape for gliding skin, rusty chains wrapped around its arms"),
            ("Hellglide", "Shadow/Dread", "flying squirrel antihero in black armor with spikes, huge tattered crimson living cape, chains whipping"),
            ("Necrosquirrel", "Dread/Shadow", "towering flying squirrel warlord in black and white armor, an enormous living crimson cape with eyes, amber glare"),
            ("Underlord", "Dread/Cape", "giant flying squirrel king of the underworld on a throne of chains, its crimson cape filling the whole sky"),
        ],
        evos=["Level 18 at night", "Level 32", "Knows the move Chain Lash", "Defeat 100 Dread-type foes"],
    ),
    # 39 single
    dict(
        line="Vinewraith",
        nod="the masked jungle guardian whose mantle passes from parent to child, so people think he never dies",
        stages=[
            ("Vinewraith", "Shadow", "clouded leopard in a skin-tight indigo bodysuit and black domino mask, a paw-print ring, jungle vines behind it"),
            ("Mantlewraith", "Shadow/Verdant", "broad clouded leopard in an indigo bodysuit and long dark hooded mantle, black domino mask, vines coiling at its feet under a moonlit canopy"),
            ("Eternwraith", "Shadow/Spirit", "legendary clouded leopard guardian in an indigo bodysuit and mask, faint ghostly leopards of past guardians standing behind it in the vines"),
        ],
        evos=["Level 40 at night", "Level up after finishing The Proof Copy arc (CAP-S45)"],
    ),
    # 40
    dict(
        line="Songale",
        nod="the martial-artist heroine whose sonic scream shatters steel",
        stages=[
            ("Songale", "Gale", "small brown nightingale in a tiny leather jacket, beak open in a loud chirp with sound rings"),
            ("Shriekgale", "Gale/Brawl", "nightingale in a denim-blue bomber jacket, high kick, sonic rings shattering a window"),
            ("Sonicrest", "Gale/Brawl", "powerful nightingale heroine unleashing a sonic wave that rips up the street, blue bomber jacket flying"),
        ],
        evos=["Level 22", "Knows the move Sonic Cry"],
    ),
    # 41 SPLIT: corrupted vs purified
    dict(
        line="Hoodlynx",
        nod="the quiet empath sorceress, daughter of a demon lord, who fights the darkness inside her (splits corrupted or purified)",
        stages=[
            ("Hoodlynx", "Mind", "little lynx kitten in a deep indigo hooded cloak, a glowing rune mark on its forehead, reading a book"),
            ("Empalynx", "Mind/Shadow", "lynx in an indigo hooded cloak floating cross-legged, dark soul-shaped energy coiling from its paws"),
            ("Haloynx", "Mind/Radiant", "PURIFIED PATH: lynx in a pure white hooded cloak, the rune mark glowing white, a soul-shaped bird of light rising"),
            ("Dawnlynx", "Radiant/Spirit", "PURIFIED PATH: serene lynx sorceress in white and gold, giant bird of light behind her, darkness sealed away"),
        ],
        evos=["Level 22", "Level 40 with Hero alignment holding a Hero Snack", "Max Bond"],
        split=dict(at=1, method="Level 40 with Villain alignment at night", stages=[
            ("Hexlynx", "Mind/Dread", "CORRUPTED PATH: lynx in a crimson-lined black cloak with four glowing red eyes, dark energy horns"),
            ("Demonlynx", "Dread/Shadow", "CORRUPTED PATH: giant shadow lynx with four red eyes and a cloak of living darkness, a demon throne behind it"),
        ]),
    ),
    # 42
    dict(
        line="Crackleglide",
        nod="the teen who gained electric powers in a gang-war gas cloud and rides a flying lid",
        stages=[
            ("Crackleglide", "Volt", "small sugar glider with fur standing up from static, sparks popping, wearing a baseball cap backwards"),
            ("Zapglider", "Volt/Cape", "sugar glider in a long coat and cap riding a hovering metal trash-can lid, electric arcs between its paws"),
            ("Shocksurge", "Volt/Cape", "sugar glider hero crackling with electric field lines, surfing a lid through Sparkton's power lines"),
        ],
        evos=["Level 20 in Sparkton", "Level 38 during a thunderstorm"],
    ),
    # 43
    dict(
        line="Lunamoth",
        nod="the mercenary revived by a moon god who fights in white with crescent darts and has several identities",
        stages=[
            ("Lunamoth", "Spirit", "small pale-green luna moth wrapped in white bandage-like silk, tiny crescent darts in its feelers"),
            ("Crescentmoth", "Spirit/Cape", "luna moth vigilante in a white hooded cloak throwing silver crescent darts across a moonlit rooftop"),
            ("Moonsentry", "Spirit/Divine", "towering luna moth in white wrappings and a hooded cape, a giant glowing moon behind it, three masks orbiting"),
        ],
        evos=["Level 22 at night", "Level up under a full moon on Rooftop Run"],
    ),
    # 44
    dict(
        line="Molegrand",
        nod="the bald billionaire genius who hates the strongest hero and builds a power suit to beat him",
        stages=[
            ("Molegrand", "Mind", "small naked mole rat in a tiny business suit and tie, holding a briefcase, a scheming smirk"),
            ("Tycoonmole", "Mind/Metal", "naked mole rat billionaire in a gold and charcoal suit atop a corporate tower, a glowing rock in a case"),
            ("Powermole", "Metal/Mind", "naked mole rat in a bulky gold and charcoal power-armor suit, chest cannon charging, cape-shaped thrusters"),
            ("Megacorp", "Metal/Dread", "giant naked mole rat in an enormous gold and charcoal war-suit, a skyline of its own towers glowing behind it"),
        ],
        evos=["Level 24 holding a Hero Day Fund coin", "Level 38 at Steele Tower", "Use an Arc Core with Villain alignment"],
    ),
    # 45
    dict(
        line="Cardcraw",
        nod="the charming bayou thief who charges playing cards with explosive kinetic energy",
        stages=[
            ("Cardcraw", "Volt", "small red crawfish holding a single glowing cyan card in one claw, a tiny patchwork bandana"),
            ("Chargecraw", "Volt/Shadow", "swaggering crawfish in a long patchwork duster, flicking glowing cyan cards that explode, spinning a staff"),
            ("Kineticraw", "Volt/Shadow", "dashing crawfish gambler in a patchwork duster, a fan of blazing cyan cards in each claw, glowing eyes"),
        ],
        evos=["Level 24", "Level up at Mayhem Isle's Boardwalk of Bad Ideas"],
    ),
    # 46 single
    dict(
        line="Bulldozhorn",
        nod="the unstoppable brute in a magic domed helmet who cannot be stopped once he starts running",
        stages=[
            ("Bulldozhorn", "Brawl", "massive rhinoceros in a riveted bronze domed helmet and studded armor, charging through a brick wall"),
            ("Rampahorn", "Brawl/Metal", "colossal rhinoceros in a bronze domed helmet with glowing rune rivets, studded plate armor, leaving a trench of rubble behind its charge"),
            ("Colossahorn", "Brawl/Metal", "gigantic armored rhinoceros with a towering bronze dome helm and horn, shockwaves rippling ahead of each step, a whole wall bursting apart"),
        ],
        evos=["Level 38", "Win 13 battles in a row with it leading"],
    ),
    # 47
    dict(
        line="Mossgator",
        nod="the scientist who died in a swamp and was reborn as a plant elemental guarding the green",
        stages=[
            ("Mossgator", "Verdant", "small alligator hatchling with moss sprouting from its back, little mushrooms on its tail"),
            ("Bogroot", "Verdant/Spirit", "hulking alligator made of moss, roots and swamp mud, glowing orange eyes, fireflies in its vines"),
            ("Mireguard", "Verdant/Spirit", "towering alligator plant elemental of vines and roots, a whole swamp growing from its body, glowing orange eyes"),
        ],
        evos=["Level 24 during rain", "Level up holding a Toxic Bloom with max Bond"],
    ),
    # 48 SPLIT: brainwashed vs freed
    dict(
        line="Pupsoldier",
        nod="the wartime hero's teen partner, captured, brainwashed into a metal-armed assassin, then freed (splits corrupted or freed)",
        stages=[
            ("Pupsoldier", "Brawl", "small grey wolf pup in a tiny navy soldier cap and scarf, saluting proudly"),
            ("Ironpaw", "Brawl/Metal", "grey wolf soldier with a gleaming silver prosthetic foreleg banded with a red ring, a dark tactical jacket"),
            ("Thawolf", "Brawl/Metal", "FREED PATH: grey wolf with silver foreleg and shaggy hair, tearing off a muzzle mask, navy jacket, determined eyes"),
            ("Redeemfang", "Metal/Cape", "FREED PATH: grey wolf hero in navy armor with a silver foreleg raised beside a round shield, mask gone, a team patch"),
        ],
        evos=["Level 20", "Level 38 with Hero alignment", "Max Bond"],
        split=dict(at=1, method="Level 38 with Villain alignment during a blizzard", stages=[
            ("Frostasset", "Metal/Frost", "BRAINWASHED PATH: grey wolf in black tactical gear with a muzzle mask and goggles, silver foreleg, frost on its fur"),
            ("Coldwolf", "Metal/Frost", "BRAINWASHED PATH: silent grey wolf assassin rising from a frosted cryo-pod, silver foreleg glowing cold blue"),
        ]),
    ),
    # 49 SPLIT: hero turned villain (lost to chaos magic)
    dict(
        line="Hexkit",
        nod="the reality-warping chaos witch who joined the heroes but broke the world in grief (splits by alignment)",
        stages=[
            ("Hexkit", "Mind", "small red fox kit with a circlet of glowing hex runes, crimson sparks dancing between its paws"),
            ("Chaosvix", "Mind/Spirit", "red fox sorceress in a crimson hooded coat, crimson hex sparks warping the air into ribbons"),
            ("Wardvixen", "Mind/Cape", "HERO PATH: red fox heroine in a crimson coat with a team patch, crimson hex energy shielding her friends"),
            ("Realmvix", "Spirit/Cape", "HERO PATH: majestic red fox witch rewriting a broken skyline back together with gentle crimson hex light"),
        ],
        evos=["Level 22", "Level 40 with Hero alignment", "Max Bond"],
        split=dict(at=1, method="Level 40 with Villain alignment holding a Wild Card", stages=[
            ("Unravix", "Mind/Dread", "VILLAIN PATH: grieving red fox witch in a jagged crimson crown of runes, reality cracking like glass around her"),
            ("Ruinvixen", "Dread/Spirit", "VILLAIN PATH: towering red fox chaos witch remaking the city into a dream of her own, crimson storm, many faces"),
        ]),
    ),
    # 50 MULTI-FORM
    dict(
        line="Dialchin",
        nod="the ordinary kid with a strange dial that turns him into a different hero every time he spins it",
        stages=[
            ("Dialchin", "Cape", "small grey chinchilla in a striped T-shirt wearing a big old rotary-phone dial as a pendant, curious eyes"),
        ],
        evos=[],
        forms=[
            ("Use a Glowing Isotope", "Isotchin", "Volt/Cape", "chinchilla hero glowing neon green-yellow from radiation, a hazard-stripe suit, dial pendant crackling", ("Level 40", "Fissionchin", "Volt/Cape", "towering chinchilla hero made of crackling neon green-yellow energy, hazard-stripe suit blazing, dial pendant pulsing like a reactor core")),
            ("Use a Spell Scroll", "Spellchin", "Spirit/Cape", "chinchilla mage in a starry violet cloak and pointy hood, dial pendant glowing with rune circles", ("Level up knowing 3 Spirit-type moves", "Runechin", "Spirit/Cape", "chinchilla archmage in a flowing starry violet robe, floating amid orbiting rune circles, dial pendant opened into a spell wheel")),
            ("Use an Arc Core", "Techchin", "Metal/Cape", "chinchilla in chunky silver and red mech armor with rocket boots, dial pendant built into the chestplate", ("Level 38 at Volta Labs", "Mechachin", "Metal/Cape", "chinchilla pilot inside a towering silver and red battle mech with jet wings, dial pendant glowing in the cockpit")),
            ("Level up on the Sentinel", "Cosmichin", "Radiant/Cape", "chinchilla hero with fur full of galaxies, floating in space with a cosmic aura, dial pendant shining like a star", ("Level 45 at night", "Galaxchin", "Radiant/Cape", "majestic chinchilla of living starlight with a cape made of a spiral galaxy, planets circling it, dial pendant blazing like a sun")),
            ("Use a Moon Charm at night", "Wolfchin", "Dread/Brawl", "chinchilla cursed into a shaggy moonlit beast with claws and a torn shirt, dial pendant glowing silver", ("Defeat 100 Dread-type foes", "Direchin", "Dread/Brawl", "massive moonlit chinchilla beast with silver-tipped fur and huge claws, howling on a rooftop, dial pendant glowing like a full moon")),
            ("Level up with max Bond", "Mightchin", "Brawl/Cape", "huge muscle-bound chinchilla strongman in a red and white leotard and short cape, dial pendant on its belt", ("Level 44", "Titanchin", "Brawl/Cape", "giant chinchilla strongman in a red and white leotard and flowing cape, holding a bridge overhead, dial pendant shining on a champion belt")),
            ("Level up at Phoenix Point during a thunderstorm", "Stormchin", "Gale/Volt", "chinchilla hero riding a lightning cloud, goggles and scarf whipping, dial pendant spinning with sparks", ("Ride 1,000 Hoverbike steps with it leading", "Tempestchin", "Gale/Volt", "chinchilla hero at the heart of a roaring storm cloud, lightning lances in both paws, scarf whipping, dial pendant spinning like a turbine")),
            ("Level up with Villain alignment", "Rogachin", "Shadow/Cape", "sneering chinchilla in a black and green villain cloak with a mask, dial pendant spun backwards, dark sparks", ("Level up with Villain alignment after finishing CAP-S40", "Despochin", "Shadow/Cape", "imperious chinchilla overlord in a sweeping black and green cloak and crowned mask, dial pendant spun backwards into a dark vortex")),
        ],
    ),
]

"""Sakuraden expansion: 50 new families (Anime Realm, signature type Ki).

Palette: cherry-blossom pink, neon cyan, ink black and gold.
Every family is an ORIGINAL animal design that nods to an anime archetype or premise.
No real titles or character names appear in this file. See expansion/__init__.py for the schema.
"""

FAMILIES = [
    # 1. Shonen battle (dark): walled city, titan shifter, SPLIT by the choice it makes
    dict(
        line="Kabebit",
        nod="the walled-city boy who can become a towering giant, and who may choose a terrible freedom",
        stages=[
            ("Kabebit", "Brawl", "small grey badger cub in a short cyan scout cloak with a gold gear clasp, clutching two toy grappling hooks, fierce glare"),
            ("Kabeguard", "Brawl/Ki", "lean grey badger scout in a cyan cloak and ink-black harness, twin hooked blades on gold cords, leaping between rooftops"),
            ("Kyojinx", "Ki/Stone", "towering muscular grey badger giant with pink-hot glowing seams in its skin, steam rising off its shoulders, torn cyan cloak scrap, roaring"),
            ("Liberadger", "Ki/Radiant", "colossal grey badger guardian standing behind a stone city wall with its arms spread to shield it, gold steam halo, cyan cloak flying like a banner"),
        ],
        evos=["Level 18", "Win a battle while it is under 25% HP (it awakens in anger)", "Level 50 with Hero alignment (it chooses to protect the walls)"],
        split=dict(at=2, method="Level 50 with Villain alignment (it chooses a terrible freedom)", stages=[
            ("Rumbadger", "Stone/Dread", "enormous skeletal-spined grey badger titan pouring ink-black smoke, a march of small stone giants behind it, blank glowing gold eyes"),
        ]),
    ),
    # 2. Shonen battle: demon-hunting swordsman and his demon sister, SPLIT human vs demon side
    dict(
        line="Kizutachi",
        nod="the gentle demon-hunting swordsman whose little sister became a demon but kept her human heart",
        stages=[
            ("Kizutachi", "Ki", "small cream stoat kit in a cyan-and-gold wave-pattern kimono, a little pink lacquered box strapped to its back, wooden sword in paw"),
            ("Nagaretachi", "Ki/Tide", "stoat swordsman in a wave-pattern kimono swinging an ink-black blade that trails a swirling ribbon of cyan water"),
            ("Hinotachi", "Ki/Blaze", "stoat swordsman with a sakura-shaped flame mark on its brow, blade wrapped in a dancing gold sun-fire, kimono flaring"),
            ("Taiyotachi", "Ki/Radiant", "grand stoat swordmaster under a rising sun, blade blazing gold, wave kimono turned to sunrise colors, the pink box on its back"),
        ],
        evos=["Level 20 in daytime (it stays human)", "Use a Sun Hanafuda", "Level 54 at dawn"],
        split=dict(at=0, method="Level 20 at night after you choose to shelter the wounded demon in Kagemori Forest", stages=[
            ("Onitachi", "Shadow/Ki", "cream stoat with two small pink horns and glowing pink slit eyes, a sakura twig held in its teeth, curled half inside a pink lacquered box"),
            ("Asahitachi", "Shadow/Radiant", "stoat demon standing unafraid in morning sunlight, gold-tipped horns, flowing pink kimono, the sakura twig fallen at its feet, smiling"),
        ], evos=["Max Bond, then level up at dawn (it conquers the sun)"]),
    ),
    # 3. Shonen battle: powerless kid inherits a stacked hero power
    dict(
        line="Tsugibun",
        nod="the powerless kid who inherits a great hero's stacked power and pushes it until his bones crack",
        stages=[
            ("Tsugibun", "Ki", "small cream rabbit kit with scuffed gold sneakers and a cyan notebook full of hero sketches, bandaged ears, eager eyes"),
            ("Inheribit", "Ki/Brawl", "rabbit in a cyan-and-ink hero jumpsuit with gold knee pads, faint cyan lightning crackling over its legs mid-kick"),
            ("Sparkhare", "Ki/Volt", "muscular rabbit hero with glowing cyan lightning veins in its fur, one arm in a cracked bandage cast, torn pink scarf"),
            ("Symbolhare", "Ki/Brawl", "towering rabbit hero in a gleaming gold-and-ink costume, huge smile, fist raised to the sky like a symbol of peace"),
            ("Heirleap", "Ki/Radiant", "radiant rabbit hero in a pink-and-gold cape, fist blazing, eight faint phantom shapes of past heroes standing behind it"),
        ],
        evos=["Level 16", "Land 20 super-effective hits", "Level 40 while holding a Hero License", "Level 60 with max Bond (the torch is passed)"],
    ),
    # 4. Shonen battle: the blindfolded strongest sorcerer
    dict(
        line="Mugenko",
        nod="the blindfolded strongest sorcerer whose endless barrier stops every blow just short of him",
        stages=[
            ("Mugenko", "Mind", "fluffy white snow leopard cub with a pink silk blindfold, a tiny cyan sphere of air hovering in front of its paw"),
            ("Mugenhyo", "Mind/Ki", "lean white snow leopard in an ink-black high-collared coat and pink blindfold, an attack frozen in midair before its face"),
            ("Mugentei", "Ki/Mind", "towering white snow leopard lifting its pink blindfold to reveal glowing neon-cyan eyes, a gold-and-cyan void swirling in its paw"),
        ],
        evos=["Level 25", "Win 5 battles without it taking any damage"],
    ),
    # 5. Shonen battle: the fishing-rod boy, SPLIT grief vs joy
    dict(
        line="Tsurikko",
        nod="the cheerful fishing-rod boy whose grief forces him into a grown-up form of terrible power",
        stages=[
            ("Tsurikko", "Ki", "small red panda kit in a cyan vest and shorts, a bamboo fishing rod over its shoulder, bright grin"),
            ("Janpanda", "Ki/Brawl", "red panda in a cyan vest winding up a rock-paper-scissors punch, its fist glowing gold, fishing rod on its back"),
            ("Hikaripanda", "Ki/Radiant", "red panda hunter laughing on a sunny hilltop, fishing rod over its shoulder, gold aura bursting around it like confetti"),
        ],
        evos=["Level 18", "Level 40 with max Bond (it grows up in joy)"],
        split=dict(at=1, method="Level 40 in the same battle that one of your other Echoes fainted (it grows up in grief)", stages=[
            ("Nagekipanda", "Ki/Dread", "suddenly grown, towering red panda with a mane of ink-black fur down to its heels, blank furious eyes, crackling dark aura"),
        ]),
    ),
    # 6. Shonen battle: alchemist brothers, metal arm and soul in armor
    dict(
        line="Rengolin",
        nod="the alchemist brothers: one with a metal arm, the other a soul bound inside a suit of armor",
        stages=[
            ("Rengolin", "Metal", "small pangolin kit with one shiny brass foreleg and an ink-black jacket, clapping its paws over a glowing chalk circle"),
            ("Transgolin", "Metal/Mind", "pangolin in a long cyan coat with gold trim, brass arm raised as stone spikes burst from a glowing pink circle"),
            ("Armogolin", "Metal/Spirit", "giant hollow suit of pangolin-shaped plate armor with a glowing pink seal at its neck, gentle cyan eyes inside the helm"),
        ],
        evos=["Level 20", "Trade it while it holds an Equivalence Scale (an equal exchange)"],
    ),
    # 7. Shonen battle: bloodline heroes with fighting spirits behind them
    dict(
        line="Kakkingo",
        nod="the bloodline heroes who strike dramatic poses while fighting spirits stand behind them and punch",
        stages=[
            ("Kakkingo", "Ki", "pink flamingo chick striking a twisted dramatic pose, a gold sakura birthmark on its shoulder, tiny ink-black cap"),
            ("Gogomingo", "Ki/Spirit", "flamingo in a long ink-black school coat with gold chains, a muscular cyan spirit fighter looming behind it"),
            ("Standingo", "Spirit/Ki", "towering flamingo in a wild dramatic pose, its huge cyan-and-gold spirit partner unleashing a flurry of punches"),
        ],
        evos=["Level 22", "Level up while holding a Spirit Arrowhead"],
    ),
    # 8. Shonen comedy: the hero who wins with one punch (single stage)
    dict(
        line="Ippanmo",
        nod="the bald hero so strong he ends every fight with a single punch and is bored about it",
        stages=[
            ("Ippanmo", "Brawl", "round pink naked mole rat with a shiny bald head, gold rubber gloves, short pink cape and a totally bored deadpan face"),
            ("Ippanken", "Brawl", "taller pink mole rat with a broad chest, scuffed gold gloves and a frayed pink cape snapping in the wind, yawning mid-stride"),
            ("Ippanrai", "Brawl/Ki", "muscular pink mole rat wrapped in a crackling gold ki aura, gloves glowing white-hot, cape torn into ribbons, face still totally bored"),
            ("Ippanzen", "Ki/Brawl", "towering serene mole rat seated cross-legged on a split boulder, gold gloves resting on its knees, a sunrise-colored aura flaring behind its bored eyes"),
        ],
        evos=["Level 30", "Win 20 battles with a single hit (Training Diary)", "Level 60 after the Final Arc is cleared"],
    ),
    # 9. Shonen: quiet psychic whose feelings count up to 100
    dict(
        line="Shizupuff",
        nod="the quiet psychic boy whose bottled-up feelings count up to an explosion at one hundred percent",
        stages=[
            ("Shizupuff", "Mind", "small calm cyan pufferfish with a neat ink-black bowl-cut fin crest, a tiny gold gauge on its side sitting empty"),
            ("Kanjopuff", "Mind/Tide", "half-inflated cyan pufferfish with spoons floating around it, its side gauge glowing pink and filling up"),
            ("Hyakupuff", "Mind/Ki", "huge fully inflated pufferfish blazing with a swirling pink-and-cyan psychic aura, glowing spines, eyes calm and blank"),
        ],
        evos=["Level 26", "Level up after it has been hit by 100 attacks (its feelings reach one hundred)"],
    ),
    # 10. Shonen: delinquent spirit detective with a finger blast
    dict(
        line="Yankatoo",
        nod="the slick-haired delinquent who died saving a kid and came back as a spirit detective firing blasts from one finger",
        stages=[
            ("Yankatoo", "Spirit", "small white cockatoo chick with a slicked-back pink pompadour crest and an open cyan school jacket, wingtip pointed like a finger"),
            ("Reikatoo", "Spirit/Ki", "cockatoo in a cyan student uniform pointing one wingtip, a glowing cyan spirit orb charging at the tip, cocky smirk"),
            ("Makaitoo", "Ki/Spirit", "tall cockatoo with a long pink crest flowing down its back, glowing gold markings, firing a huge cyan spirit blast from one wingtip"),
        ],
        evos=["Faint once, then win a battle (it comes back from the other side)", "Level 45 at the Spirit Gate"],
    ),
    # 11. Fantasy adventure: half-demon dog boy, SPLIT by whether it holds its fang sword
    dict(
        line="Kibamaru",
        nod="the half-demon dog boy whose demon blood takes over whenever he loses his great fang sword",
        stages=[
            ("Kibamaru", "Shadow", "small ink-black dhole pup with gold eyes, fuzzy triangle ears, a cyan haori and a cord of pink sakura beads around its neck"),
            ("Kibanyou", "Shadow/Ki", "dhole wanderer in a cyan haori swinging a chipped fang cleaver bigger than itself, pink bead cord bouncing"),
            ("Kibagami", "Ki/Metal", "grand dhole in a long cyan haori, its fang cleaver transformed into a massive glowing gold blade, standing guard"),
        ],
        evos=["Level 16", "Level 38 while holding a Fang Cleaver (it stays itself)"],
        split=dict(at=1, method="Level 38 while holding no item (its demon blood takes over)", stages=[
            ("Kibaryoma", "Shadow/Dread", "wild ink-black dhole with jagged violet cheek stripes, blood-red eyes and long claws, no sword, crouched to pounce"),
        ]),
    ),
    # 12. Mecha (real robot): prototype war machine and masked rival
    dict(
        line="Kuwabot",
        nod="the teen who stumbles into a prototype war machine and duels a masked ace rival",
        stages=[
            ("Kuwabot", "Metal", "little ink-black stag beetle sitting in a round pink cockpit pod with tiny thrusters, small gold mandible crest"),
            ("Kuwasuit", "Metal/Gale", "stag beetle sealed inside a pink-and-ink humanoid war suit with a beam rifle and round shield, gold mandible crest"),
            ("Kuwarex", "Metal/Volt", "towering beetle war suit with a cyan beam saber, winged thruster pack and flared gold mandible crest, mid-charge"),
            ("Kuwazenith", "Metal/Radiant", "colossal gold-and-pink beetle mech with a halo of floating cyan beam blades, wings of light spread over the stars"),
        ],
        evos=["Level 22 at the Neon Hangar", "Defeat 5 trainers whose lead Echo is a Metal-type", "Level 55 with max Bond"],
    ),
    # 13. Mecha (psychological): biomech giant that goes berserk
    dict(
        line="Syncotl",
        nod="the reluctant boy pilot whose biomechanical giant goes berserk and howls when its power runs out",
        stages=[
            ("Syncotl", "Metal", "small pink axolotl in a sleek cyan pilot suit, a long ink-black power cable trailing from its back like a tail"),
            ("Kidotl", "Metal/Dread", "lanky axolotl in ink-black-and-pink armor plates with a single horn on its helm, power cable plugged into its back"),
            ("Bousotl", "Dread/Metal", "berserk giant axolotl with its armor cracked open, jaw unhinged in a howl, glowing cyan eyes, power cable snapped"),
        ],
        evos=["Level 30 with max Bond (the sync rises)", "Use up all the PP of one move in a battle, then win (it goes berserk)"],
    ),
    # 14. Kids sci-fi: robot from the future with a gadget pocket
    dict(
        line="Dougukoa",
        nod="the round robot cat from the future who pulls amazing gadgets out of his belly pocket",
        stages=[
            ("Dougukoa", "Metal", "round little robot koala with pink-and-white metal fur, a cyan gadget satchel and a tiny gold gear charm on its ear"),
            ("Miraikoa", "Metal/Mind", "robot koala pulling a huge glowing gadget out of its satchel, a ring of tiny helper drones buzzing around it"),
            ("Jikukoa", "Mind/Metal", "big robot koala riding a flying carpet of gold gears through a swirling time tunnel, its satchel spilling stars"),
        ],
        evos=["Level 20", "Level up while holding a Time Gear"],
    ),
    # 15. Mecha + idol: transforming jet and the song that ends the war
    dict(
        line="Tsubajet",
        nod="the ace pilot of a jet that transforms into a robot, while a pop idol's song ends the war",
        stages=[
            ("Tsubajet", "Gale", "small swallow chick in a tiny flight helmet, cyan-and-pink jet fins on its wings, goggles pushed up"),
            ("Swiftroid", "Gale/Metal", "swallow half-transformed into a robot, wings folding into arms, missiles spiraling out in pink contrails"),
            ("Hanegaroid", "Metal/Gale", "sleek swallow battle robot standing tall, wing cannons glowing cyan, gold tail fins flared"),
            ("Utawing", "Gale/Radiant", "huge transforming swallow mech with its cockpit open, a tiny pink idol microphone on its shoulder, notes of light around it"),
        ],
        evos=["Level 24", "Level 38", "Level up while a Radiant-type that knows a sound move is in the party (her song)"],
    ),
    # 16. Samurai: the hip-hop wandering samurai
    dict(
        line="Spinoose",
        nod="the hip-hop wandering samurai trio searching for the samurai who smells of sunflowers",
        stages=[
            ("Spinoose", "Brawl", "scrappy mongoose kit in a pink haori and cyan bandana, spinning on its head in a breakdance with a wooden sword"),
            ("Scratchoose", "Brawl/Ki", "mongoose samurai in a breakdance spin-kick, katana flashing, gold sandals, a sunflower tucked in its scarf"),
            ("Himawoose", "Ki/Gale", "tall mongoose ronin in a long pink coat, katana held behind its back, a field of gold sunflowers spiraling around it"),
        ],
        evos=["Level 20", "Level up in Yuugure Shrine Town while holding a Sunflower Seed"],
    ),
    # 17. Magical girl (dark): wish contract, SPLIT hope vs despair
    dict(
        line="Mahoram",
        nod="the kind girl offered a wish contract by a cute creature, where hope can curdle into a witch of despair",
        stages=[
            ("Mahoram", "Radiant", "fluffy pink lamb with a cyan ribbon, a tiny gold egg-shaped gem on its collar, wide hopeful eyes"),
            ("Kiboram", "Radiant/Mind", "lamb in a frilly pink-and-white magical dress with a bow made of light, its gold collar gem glowing"),
            ("Hikariram", "Radiant/Divine", "lamb goddess in a flowing white-and-gold gown, pink wool streaming like hair, huge feathered wings of light, bow raised"),
        ],
        evos=["Level 22 after you accept the wish contract at the Wishing Well", "Level 42 while holding a Bright Wishgem (hope)"],
        split=dict(at=1, method="Level 42 while holding a Clouded Wishgem (despair)", stages=[
            ("Zetsuboram", "Dread/Shadow", "monstrous ink-black ram witch with a cracked gold gem for a heart, a warped candy-colored maze behind it, horns tangled in thorny ribbons"),
        ]),
    ),
    # 18. Magical girl: hand-holding fist-fighting duo
    dict(
        line="Futapen",
        nod="two ordinary girls who hold hands to transform into fist-fighting magical heroines",
        stages=[
            ("Futapen", "Radiant", "two tiny penguin chicks, one pink and one cyan, holding flippers, wearing matching gold heart brooches"),
            ("Kyuapen", "Radiant/Brawl", "two penguins in frilly pink and cyan fighting dresses, flippers clasped, their free flippers balled into glowing fists"),
            ("Kirapen", "Radiant/Ki", "two grand penguin heroines back to back in gold-trimmed gowns, joined flippers firing a rainbow-gold beam"),
        ],
        evos=["Max Bond", "Level 40 while another Radiant-type is in the party"],
    ),
    # 19. Magical girl: card captor, MULTI-FORM by which card it is sealed with
    dict(
        line="Fudalet",
        nod="the schoolgirl who captures magical cards, each one an elemental spirit with its own form",
        stages=[
            ("Fudalet", "Radiant", "tiny pink sugar glider curled up inside a glowing gold-and-cyan card, a sakura-tipped tail, sleepy sparkly eyes"),
        ],
        evos=[],
        forms=[
            ("Use a Wind Card", "Fudakaze", "Gale", "pink sugar glider spirit with cyan wind-ribbon wings, gliding on a swirl of petals, a gold card on its chest", ("Level 36", "Arashifuda", "Gale/Radiant", "larger sugar glider spirit riding a cyclone of sakura petals, four cyan wind-ribbon wings fanned wide, the gold card on its chest shining")),
            ("Use a Wave Card", "Fudamizu", "Tide", "sugar glider spirit made of flowing cyan water with a pink fin-like tail, a gold card on its chest", ("Level up in rainy weather", "Umifuda", "Tide/Radiant", "graceful sugar glider spirit of rolling cyan waves with a long pink fin tail and a foam crown, the gold card on its chest shining")),
            ("Use a Flame Card", "Fudahomura", "Blaze", "sugar glider spirit with blazing gold-and-pink flame fur and ember wings, a gold card on its chest", ("Level 36 in daytime", "Kaenfuda", "Blaze/Radiant", "blazing sugar glider spirit with a mane of gold-and-pink fire and wide phoenix-like ember wings, the gold card on its chest shining")),
            ("Use an Earth Card", "Fudaiwa", "Stone", "sturdy sugar glider spirit with pink crystal plates on its back, standing on a floating rock, a gold card on its chest", ("Level up at the Ichiban Steps", "Daichifuda", "Stone/Radiant", "sturdy sugar glider spirit armored in pink crystal plates, riding a floating island of rock and roots, the gold card on its chest shining")),
            ("Use a Thunder Card", "Fudarai", "Volt", "sugar glider spirit crackling with cyan lightning, zigzag gold tail, fur standing on end, a gold card on its chest", ("Level up in a thunderstorm", "Ikazufuda", "Volt/Radiant", "sugar glider spirit wreathed in a storm of cyan lightning bolts, its zigzag gold tail splitting into three, the gold card on its chest shining")),
            ("Level up at night while holding a Shadow Card", "Fudakage", "Shadow", "ink-black sugar glider spirit with a cloak of shadow wings and glowing pink eyes, a gold card on its chest", ("Level 40 on a new-moon night", "Yamifuda", "Shadow/Mind", "ink-black sugar glider spirit wrapped in a great cloak of starless shadow, glowing pink eyes and a halo of dark cards, the gold card on its chest shining")),
            ("Level up while it snows holding a Snow Card", "Fudayuki", "Frost", "white sugar glider spirit with frosty cyan wings and a snowflake crown, flakes swirling, a gold card on its chest", ("Level 40 in Yukimi Highlands", "Hyoufuda", "Frost/Radiant", "regal white sugar glider spirit with crystal ice wings and a tall snowflake crown, a blizzard swirling at its feet, the gold card on its chest shining")),
            ("Max Bond in daytime", "Fudahikari", "Radiant", "glowing gold-and-pink sugar glider spirit with angel-feather wings and a sakura halo, a gold card on its chest", ("Use a Star Card", "Hoshifuda", "Radiant/Divine", "radiant gold-and-pink sugar glider spirit with six angel-feather wings and a ring of seven tiny orbiting cards, the gold card on its chest shining")),
        ],
    ),
    # 20. Sports: the short spiker who jumps highest
    dict(
        line="Tobikko",
        nod="the short volleyball spiker who jumps higher than anyone, paired with a genius setter",
        stages=[
            ("Tobikko", "Gale", "tiny sandy jerboa with huge springy back feet, an ink-black-and-pink team jersey, hugging a gold volleyball"),
            ("Tobiace", "Gale/Brawl", "jerboa in an ink-black team jersey leaping high above a net, one paw raised to spike a gold volleyball"),
            ("Tobisora", "Gale/Ki", "jerboa ace hanging at the peak of an enormous jump, gold volleyball blazing, cyan wings of wind trailing its feet"),
        ],
        evos=["Level 18", "Win 10 Double Battles"],
    ),
    # 21. Sports: the delinquent rebound king
    dict(
        line="Dankuroo",
        nod="the red-haired delinquent who joins the basketball team to impress a girl and becomes a rebound king",
        stages=[
            ("Dankuroo", "Brawl", "lanky kangaroo joey with a spiky pink buzz-cut tuft, ink-black tank top, spinning a gold basketball on one claw"),
            ("Rebakuroo", "Brawl/Ki", "tall kangaroo in a cyan-and-ink jersey leaping for a rebound, tail braced, wild grin"),
            ("Tensaikuroo", "Ki/Brawl", "towering kangaroo slamming a gold ball through a hoop, sweatband on its brow, bandaged back, pink fighting-spirit flames"),
        ],
        evos=["Level 22", "Win 10 battles where it was the last Echo you sent out"],
    ),
    # 22. Thriller: the notebook that kills and the apple-eating death god
    dict(
        line="Ringobat",
        nod="the honor student who finds a death god's notebook and decides to become the god of a new world",
        stages=[
            ("Ringobat", "Shadow", "small ink-black fruit bat hugging a shiny pink apple and a blank gold-edged notebook, curious grin"),
            ("Shinikomori", "Shadow/Mind", "lanky fruit bat with ragged wings and gold-ringed eyes, scribbling in an ink-black notebook with a quill"),
            ("Shinikabat", "Shadow/Dread", "tall gaunt fruit bat god with a crown of black feathers, a notebook floating open beside it, wide unsettling grin, apple core in claw"),
        ],
        evos=["Level 26 at night", "Level up at midnight while holding a Black Ledger"],
    ),
    # 23. Sports: anxious figure skater and his idol coach
    dict(
        line="Koorine",
        nod="the anxious figure skater coached by his flamboyant idol, gliding toward a gold medal",
        stages=[
            ("Koorine", "Frost", "fluffy grey cygnet in tiny gold skates and a cyan scarf, wobbling nervously on a patch of ice"),
            ("Swanspin", "Frost/Ki", "graceful swan in a sparkling ink-black and pink costume, spinning on one gold skate blade"),
            ("Kinswan", "Frost/Radiant", "majestic white swan in mid-leap of a quadruple jump, gold medal glowing on its chest, cyan ice crystals spiraling"),
        ],
        evos=["Level 24 with max Bond", "Level up while it snows"],
    ),
    # 24. Sports/racing: the sleepy delivery boy who drifts mountain passes
    dict(
        line="Togeko",
        nod="the sleepy tofu delivery boy who drifts down mountain passes in his dad's old car",
        stages=[
            ("Togeko", "Gale", "sleepy cyan gecko yawning, a full cup of water balanced on its back and a little pink tofu box in its tail"),
            ("Togedrift", "Gale/Volt", "gecko sliding sideways on four paws down a mountain road, gold sparks off its claws, the water cup unspilled"),
            ("Togekami", "Gale/Ki", "sleek racing gecko streaking around a hairpin turn trailing pink-and-cyan light, cool half-lidded eyes"),
        ],
        evos=["Level 20 at dawn (the morning delivery)", "Level up on the Ichiban Steps at night"],
    ),
    # 25. Slice of life: after-school light music club
    dict(
        line="Kekihamu",
        nod="the after-school light music club who mostly drink tea and eat cake, then rock out",
        stages=[
            ("Kekihamu", "Toon", "round cream hamster nibbling a strawberry shortcake, a pink guitar strapped on that is bigger than it is"),
            ("Gitahamu", "Toon/Radiant", "hamster in a school blazer with a cyan tie strumming a pink guitar, a teacup resting on the amp beside it"),
            ("Rokkuhamu", "Radiant/Toon", "hamster rock star leaping on stage with its pink guitar under a gold spotlight, tea set and cake stacked on the amp"),
        ],
        evos=["Feed it 10 Moon Mochi", "Level up on Mira's stage at Starfall Academy"],
    ),
    # 26. Slice of life: winter camping girls (2 stages)
    dict(
        line="Campmot",
        nod="the girls who go winter camping alone or together, cooking noodles by a lake with a mountain view",
        stages=[
            ("Campmot", "Blaze", "chubby marmot in a puffy pink down coat and cyan beanie, holding a steaming cup of noodles by a tiny campfire"),
            ("Yamamot", "Blaze/Stone", "marmot lounging in a camping chair by a big crackling fire, gold lantern hanging from a tent pole, snowy mountains behind"),
            ("Takibimot", "Blaze/Stone", "big marmot in a patched pink parka grilling skewers over a ring of mountain stones, a cyan thermos on its hip, snowy pines all around"),
            ("Hoshimot", "Blaze/Radiant", "grand marmot wrapped in a starry pink blanket beside a roaring gold bonfire on a summit, cyan meteors streaking across the night sky above"),
        ],
        evos=["Walk 5,000 steps with it leading, then level up at night by Blossom Road", "Level 40", "Level up on Final Arc Peak on a meteor-shower night"],
    ),
    # 27. Comedy: fake spy family with a mind-reading kid
    dict(
        line="Kokorisu",
        nod="the spy dad, assassin mom and mind-reading little girl pretending to be a normal family",
        stages=[
            ("Kokorisu", "Mind", "tiny chipmunk with fuzzy cyan cheek fur and two little pink acorn barrettes, clutching a peanut, smug wide eyes"),
            ("Supairisu", "Mind/Shadow", "chipmunk in a tiny ink-black trench coat and hat, eyes glowing cyan as it reads thoughts, peanut bandolier"),
            ("Kazokurisu", "Mind/Radiant", "chipmunk in an elegant ink-black school uniform with gold trim and a gold star badge, smirking, telepathic sparkles"),
        ],
        evos=["Level 20", "Use a Stellar Badge"],
    ),
    # 28. Slice of life (spirits): book of names and its greedy guardian (2 stages)
    dict(
        line="Yuujinuki",
        nod="the boy who inherited a book of spirit names, guarded by a greedy lucky-charm cat spirit",
        stages=[
            ("Yuujinuki", "Spirit", "round ceramic tanuki figurine with pink swirl cheeks, a sake bottle and a tiny book of names tied to its back"),
            ("Ookinuki", "Spirit/Divine", "huge ghostly white tanuki beast with long flowing fur, pink-and-gold markings, the little book of names floating beside it"),
            ("Shinkinuki", "Divine/Spirit", "colossal white tanuki guardian crowned with floating gold paper charms, the book of names open and glowing, pink spirit fireflies orbiting its belly"),
        ],
        evos=["Level up at the Spirit Gate while holding a Book of Names", "Level up at dusk after 50 in-game days in your party"],
    ),
    # 29. Isekai (VR): trapped in a deadly game, two swords
    dict(
        line="Nitoret",
        nod="the black-clad swordsman trapped inside a deadly virtual game, fighting with two swords",
        stages=[
            ("Nitoret", "Pixel", "small ink-black civet in a pixel-edged coat, a glowing cyan health bar floating over its head, one short sword"),
            ("Nitoblade", "Pixel/Ki", "civet swordsman in a long ink-black coat dual-wielding a black blade and a cyan crystal blade"),
            ("Nitolord", "Pixel/Metal", "towering civet in a gold-trimmed black longcoat, two swords crossed, a floating pixel castle behind it"),
        ],
        evos=["Level 25", "Win 30 battles, then level up at the Kizuna City arcade"],
    ),
    # 30. Isekai (dark): returns by death, reliving the day
    dict(
        line="Kaerimu",
        nod="the boy dropped into a fantasy world who returns by death, reliving the same day until he saves everyone",
        stages=[
            ("Kaerimu", "Shadow", "small grey dormouse in an ink-black tracksuit with pink trim, clutching a cracked gold hourglass"),
            ("Modorimu", "Shadow/Mind", "tired-eyed dormouse with a ghostly ink-black hand wrapped around its heart, gold hourglass at its hip"),
            ("Jikanmu", "Mind/Spirit", "determined dormouse hero standing inside a ring of a hundred faded copies of itself, hourglass glowing cyan"),
        ],
        evos=["Faint 5 times (it always comes back)", "Level 45"],
    ),
    # 31. Isekai: reincarnated slime who eats skills and builds a nation
    dict(
        line="Purumu",
        nod="the office worker reborn as a cute slime who eats skills and builds a monster nation",
        stages=[
            ("Purumu", "Tide", "small pink jelly blob with a sakura leaf stuck on top, big dot eyes, wobbling happily"),
            ("Kuipuru", "Tide/Mind", "pink jelly blob stretching wide to swallow a glowing skill orb, gold sparks swirling inside its body"),
            ("Kunipuru", "Tide/Ki", "pink jelly blob wearing a tiny gold crown and a cyan sash, little monster-village flags planted around it"),
            ("Maopuru", "Tide/Shadow", "pink jelly lord shaped like a tall cloaked figure of jelly, ink-black-and-gold coat, glowing cyan eyes"),
            ("Tenpuru", "Divine/Tide", "vast shimmering pink jelly deity with a gold halo and sakura-leaf crown, tiny galaxies floating inside its body"),
        ],
        evos=["Level 15", "Learn 8 different moves (it eats their skills)", "Level up at Hinode Castle with a full party of six (it founds a nation)", "Level 60 at night"],
    ),
    # 32. Isekai comedy: the explosion-once-a-day mage (2 stages)
    dict(
        line="Bakuzura",
        nod="the useless adventuring party led by a mage who can cast one giant explosion a day and then collapses",
        stages=[
            ("Bakuzura", "Blaze", "tiny round quail chick in a floppy ink-black witch hat with gold trim and a pink eyepatch, waving a stubby staff"),
            ("Daibakuzura", "Blaze/Mind", "quail mage in a cyan cloak and enormous witch hat, staff raised as a giant pink explosion blossoms behind it"),
            ("Bakuhana", "Blaze/Mind", "tall quail archmage in a gold-trimmed pink robe, its huge hat smoldering with embers, staff topped with a blooming firework crystal"),
            ("Bakuseiza", "Blaze/Radiant", "quail archmage floating on a cushion of smoke, a ring of cyan magic circles spinning around it, hat brim sparkling like a starry sky"),
            ("Bakuteiou", "Blaze/Divine", "enormous regal quail in a sweeping ink-black-and-gold mantle, staff crowned with a miniature sun, a colossal pink blast blooming behind it"),
        ],
        evos=["Knock itself out with its own move 10 times", "Level 38", "Level up while knowing Grand Kaboom at night", "Use a Crimson Fuse"],
    ),
    # 33. Isekai: betrayed shield hero, SPLIT compassion vs wrath
    dict(
        line="Tatekame",
        nod="the betrayed hero summoned with only a shield, tempted by a cursed shield of wrath",
        stages=[
            ("Tatekame", "Stone", "small tortoise with a round shield-shaped shell rimmed in gold, a short cyan cape and a grumpy scowl"),
            ("Gokame", "Stone/Metal", "tortoise warrior holding up a big gem-studded shield shell like a wall, cyan cape, a little gold coin pouch"),
            ("Jihikame", "Stone/Radiant", "tortoise hero whose gleaming pink-and-gold shield shell blooms into a dome of light protecting its friends"),
        ],
        evos=["Level 18", "Level 40 with max Bond (it learns to trust again)"],
        split=dict(at=1, method="Level 40 while holding a Wrath Shard", stages=[
            ("Ikarikame", "Stone/Dread", "tortoise with a jagged ink-black-and-crimson shell wreathed in black flames, glowing furious gold eyes"),
        ]),
    ),
    # 34. Horror: the hand taken over by a parasite
    dict(
        line="Kiseikani",
        nod="the teen whose right hand was taken over by a calm, talking alien parasite",
        stages=[
            ("Kiseikani", "Venom", "small pink fiddler crab whose one oversized claw has a single curious cyan eye and a tiny mouth"),
            ("Kiseiclaw", "Venom/Mind", "crab whose giant claw stretches into a blade-like shape, the eye on it chatting calmly"),
            ("Kyoseikani", "Venom/Fright", "big armored crab with its claw split into many whirling silver blades, both crab and claw staring coldly"),
        ],
        evos=["Level 22", "Level 40 at night"],
    ),
    # 35. Horror: half-ghoul college boy
    dict(
        line="Mukaru",
        nod="the shy college boy turned half-ghoul, with one crimson eye and a coffee shop for a hideout",
        stages=[
            ("Mukaru", "Shadow", "small ink-black centipede curled around a steaming coffee cup, one eye glowing pink"),
            ("Kakumuka", "Shadow/Fright", "centipede with a gold-stitched half-mask over its mouth, four pink crystal tentacle tails rising behind it"),
            ("Shiromuka", "Fright/Shadow", "huge pale centipede with snow-white plates and a gold half-mask, many pink crystal tentacles fanned out like wings"),
        ],
        evos=["Level 25 at night", "Level up in Kizuna City while holding a Dark Roast Bean"],
    ),
    # 36. Romance comedy: the palm-sized tiger (2 stages)
    dict(
        line="Tenotora",
        nod="the tiny fierce girl nicknamed the palm-sized tiger and the gentle boy with a scary face",
        stages=[
            ("Tenotora", "Brawl", "palm-sized tiger cub with pink-cream stripes and a long fluffy ink-black mane, gripping a wooden sword, furious scowl"),
            ("Koitora", "Brawl/Radiant", "small but proud tiger in a school uniform with a gold heart hairpin, wooden sword over its shoulder, blushing"),
            ("Sotsutora", "Brawl/Radiant", "proud tiger in a flowing cyan graduation sash, its wooden sword lacquered gold, long mane tied with the gold heart pin, fierce but smiling"),
        ],
        evos=["Max Bond on a snowy night", "Level 42 with a Dread-type in the party"],
    ),
    # 37. Romance drama: the zodiac curse and the cat left out
    dict(
        line="Hagureko",
        nod="the family cursed to turn into zodiac animals when hugged, and the cat left out of the zodiac",
        stages=[
            ("Hagureko", "Spirit", "lonely orange-and-cream kitten with a pink-and-gold bead bracelet, sitting outside a ring of twelve tiny animal statues"),
            ("Juunineko", "Spirit/Brawl", "lean martial-arts cat in a cyan gi with the bead bracelet, glaring, a rice ball in one paw"),
            ("Tomoneko", "Spirit/Radiant", "calm cat with warm glowing gold fur, the bead bracelet gone, hugging a rice ball with a pink plum on top"),
        ],
        evos=["Level 24", "Max Bond in Petalfall Village (the curse breaks)"],
    ),
    # 38. Fantasy (slow life): elf mage who outlives her party
    dict(
        line="Tabijika",
        nod="the elf mage who outlives her hero party and slowly learns what their short journey meant",
        stages=[
            ("Tabijika", "Mind", "small silver fawn with long pointed ears, a cyan travel cloak and a gold-ringed staff, quietly yawning"),
            ("Eienjika", "Mind/Spirit", "elegant silver deer mage in a long ink-black and gold coat, staff glowing, tiny pink flowers blooming at its hooves"),
            ("Kiokujika", "Mind/Spirit", "silver deer sorceress with four small friendship charms hung from its antlers, a soft cyan spell drifting from its staff"),
            ("Sennenjika", "Mind/Radiant", "ancient silver stag sorceress with four faded charms on its antlers, casting a sea of pink flowers from its staff"),
        ],
        evos=["Level 20", "Level 34 after it has been in your party for 100 in-game days", "Max Bond + Level 60"],
    ),
    # 39. Cooking: cooking duels at a top culinary school
    dict(
        line="Hochoret",
        nod="the diner's son who wins cooking duels with dishes so delicious the judges are blown away",
        stages=[
            ("Hochoret", "Blaze", "small ferret in a cyan bandana and apron, flipping a frying pan with a sizzling omelet in it"),
            ("Shefuret", "Blaze/Ki", "ferret chef in an ink-black chef coat with gold buttons, two knives flashing, presenting a steaming bowl with a bow"),
            ("Gokuret", "Blaze/Radiant", "master ferret chef lifting the lid off a glowing golden dish, a blast of pink delicious aura sending petals flying"),
        ],
        evos=["Level 20", "Win the cook-off at Ramen Daisuke's stall after Ramen Rush"],
    ),
    # 40. Cooking (fantasy): adventurers who cook the dungeon's monsters
    dict(
        line="Nabezumi",
        nod="the adventurers who cook and eat the monsters of the dungeon to survive",
        stages=[
            ("Nabezumi", "Verdant", "tiny brown shrew wearing an upturned cooking pot as a helmet, carrying a ladle and a skewered walking mushroom"),
            ("Nabeyoroi", "Verdant/Brawl", "shrew adventurer in pot-helmet and frying-pan shield armor, a bubbling stew on its back, cyan scarf"),
            ("Nabeou", "Verdant/Stone", "grand shrew dungeon chef with a huge cauldron backpack and a gold axe-ladle, a tiny dragon tail roasting on a spit"),
        ],
        evos=["Defeat 30 wild Echoes in the Moonless Tunnel", "Level 44"],
    ),
    # 41. Idol: school idols save their school
    dict(
        line="Mejiru",
        nod="the school idol group formed to save their school from closing",
        stages=[
            ("Mejiru", "Radiant", "tiny pink-tinted white-eye songbird in a school blazer, holding a heart-shaped flyer in its beak"),
            ("Mejistar", "Radiant/Gale", "white-eye idol in a frilly cyan-and-pink stage outfit, one wing raised, singing on a small stage"),
            ("Mejidiva", "Radiant/Ki", "white-eye idol center in a gold-and-pink gown, eight small backup songbirds behind it, confetti falling"),
        ],
        evos=["Level 20 at Starfall Academy", "Level up with a full party of six (the group is complete)"],
    ),
    # 42. Idol (dark): reborn twins, SPLIT stage vs revenge
    dict(
        line="Hoshizara",
        nod="the reborn idol twins with star-shaped eyes: one chases the stage, the other chases revenge",
        stages=[
            ("Hoshizara", "Radiant", "fluffy white harp seal pup with glowing star-shaped pupils, a tiny pink idol bow and a cyan glow stick"),
            ("Butaizara", "Radiant/Ki", "seal idol in a sparkling pink-and-gold stage dress, one star eye glowing gold, microphone in its flipper"),
            ("Ichibanzara", "Radiant/Divine", "top-star seal idol on a huge stage, both gold star eyes blazing, a sea of fans' glow sticks below"),
        ],
        evos=["Level 30 with max Bond (it chooses the stage)", "Level 50 after you win the Starfall Talent Show"],
        split=dict(at=0, method="Level 30 at night while holding a Black Star Pin (it chooses revenge)", stages=[
            ("Fukushuzara", "Shadow/Mind", "sleek seal in an ink-black hoodie with one star eye glowing dark pink, a cold calculating stare"),
            ("Kurozara", "Shadow/Dread", "seal in a long ink-black coat with a black star burning in its eye, shadowy stage curtains parting behind it"),
        ], evos=["Level 50 at night"]),
    ),
    # 43. Samurai: reverse-blade wanderer, SPLIT vow vs manslayer
    dict(
        line="Sakasagi",
        nod="the wandering ex-assassin with a reverse-edged sword, sworn never to kill again",
        stages=[
            ("Sakasagi", "Brawl", "small grey heron chick with a long ponytail of pink plumes, holding a wooden sword the wrong way round"),
            ("Rurosagi", "Brawl/Metal", "wandering heron in a cyan kimono and gold hakama, katana held edge-backward, a tiny notch in its beak"),
            ("Mamorisagi", "Metal/Radiant", "serene heron swordsman sheathing its reverse-edged blade, pink plume ponytail flowing, rescued villagers behind it"),
        ],
        evos=["Level 18", "Level 42 while holding a Reverse-Edge Blade (it keeps its vow)"],
        split=dict(at=1, method="Level 42 at night after it has knocked out 100 foes (the old killer returns)", stages=[
            ("Hitokirisagi", "Metal/Shadow", "heron with cold gold eyes in an ink-black kimono, blade flipped to its true edge, a pale moon behind it"),
        ]),
    ),
    # 44. Historical: revenge-raised warrior turned farmer, SPLIT redemption vs revenge
    dict(
        line="Ikusapuff",
        nod="the young warrior raised on revenge who lays down his blades and becomes a farmer with no enemies",
        stages=[
            ("Ikusapuff", "Brawl", "fierce little puffin with twin short daggers, an ink-black-and-pink beak and a scruffy cyan cape"),
            ("Senpuff", "Brawl/Gale", "lean puffin warrior leaping off a longship, daggers drawn, scars across its wings"),
            ("Nouenpuff", "Verdant/Ki", "calm puffin farmer in a simple linen tunic, daggers set aside, planting a field of pink sprouts under a gold sun"),
            ("Yasurapuff", "Verdant/Radiant", "wise puffin standing empty-handed on a hill above a peaceful village, a land with no enemies blooming around it"),
        ],
        evos=["Level 18", "Lose 5 battles, then level up in the Petalfall rice paddies (it lays down its blades)", "Max Bond + Level 55"],
        split=dict(at=1, method="Level 38 while holding a Vengeance Dagger", stages=[
            ("Fukushupuff", "Brawl/Shadow", "grim puffin berserker with notched daggers and a torn ink-black cape, empty eyes, standing on a smoky battlefield"),
        ]),
    ),
    # 45. Space: jazz-scored bounty hunter
    dict(
        line="Tabirou",
        nod="the lanky bounty hunter on a battered spaceship, with a jazz soundtrack and a genius dog aboard",
        stages=[
            ("Tabirou", "Gale", "lanky maned-wolf pup in a loose ink-black suit and pink shirt, holding a toy ray gun, lazy smile"),
            ("Karirou", "Gale/Brawl", "maned wolf bounty hunter in a rumpled ink-black suit doing a fluid martial-arts kick, ray pistol in paw"),
            ("Ginkarou", "Gale/Metal", "maned wolf in a long ink-black coat walking away from a burning starship, gold hunter's badge, stars behind"),
        ],
        evos=["Level 25", "Level up at Shiokaze Harbor while holding a Bounty Poster"],
    ),
    # 46. Space: the old battleship rebuilt to cross the galaxy
    dict(
        line="Kujirakko",
        nod="the rusted old battleship rebuilt to cross the galaxy and save a dying Earth",
        stages=[
            ("Kujirakko", "Tide", "small grey whale calf with a tiny battleship bridge tower on its back and a single gold cannon"),
            ("Kujirakan", "Tide/Metal", "whale battleship with a cyan-lit bridge tower, triple pink cannon turrets and a huge cannon in its bow"),
            ("Ginkujira", "Metal/Radiant", "colossal starship whale sailing through space, its gold bow cannon charged and blazing, stars streaming past"),
        ],
        evos=["Surf 10,000 steps", "Level 50 on Final Arc Peak (it launches)"],
    ),
    # 47. Ghibli-style: giant forest spirit at the rainy bus stop
    dict(
        line="Moriwom",
        nod="the giant fluffy forest spirit who waits at the country bus stop in the rain",
        stages=[
            ("Moriwom", "Verdant", "tiny moss-green wombat with a pink-cream belly and an acorn sprouting on its head, sleepy smile"),
            ("Amawom", "Verdant/Spirit", "round moss-green wombat with acorn sprouts on its back, splashing happily through rain puddles among glowing fireflies"),
            ("Kamiwom", "Verdant/Divine", "giant fluffy moss-green wombat spirit with a forest growing on its back, ringing a wind chime as sprouts burst into trees"),
        ],
        evos=["Level up in rainy weather", "Level up on Blossom Road under a full moon"],
    ),
    # 48. Ghibli-style: the lonely masked bathhouse spirit (single stage)
    dict(
        line="Omotekura",
        nod="the lonely masked spirit at the spirit bathhouse who offers gold and cannot speak",
        stages=[
            ("Omotekura", "Spirit/Shadow", "shy see-through ink-black jellyfish spirit wearing a pink-and-gold mask, offering a pile of gold flakes from its tentacles"),
            ("Kamenkura", "Spirit/Shadow", "taller see-through jellyfish spirit with a cracked pink-and-gold mask, long ribbon tentacles trailing gold flakes, a faint smile painted on"),
            ("Tomokura", "Spirit/Radiant", "grand glowing jellyfish spirit, its mask lifted to show kind gold eyes, tentacles holding little lanterns for a ring of tiny spirit friends"),
        ],
        evos=["Level 34 at night", "Max Bond, then level up with a full party of six (it finally has friends)"],
    ),
    # 49. Ghibli-style: the wizard's walking castle with a fire demon
    dict(
        line="Yadoshiro",
        nod="the vain wizard's walking castle with a chatty fire demon in its hearth",
        stages=[
            ("Yadoshiro", "Stone", "small hermit crab living in a teacup-sized clay cottage shell, a flicker of flame in its little chimney"),
            ("Yadojo", "Stone/Blaze", "hermit crab hauling a ramshackle castle shell of turrets and pipes, a grinning fire spirit glowing in a window"),
            ("Yadotenshu", "Blaze/Gale", "towering hermit-crab walking castle on long crab legs, pink smoke from its chimneys, flame heart blazing, gold doors"),
        ],
        evos=["Level 26", "Level up while holding a Falling Star Ember"],
    ),
    # 50. Ghibli-style: the young delivery witch (2 stages)
    dict(
        line="Hokihari",
        nod="the young witch who flies a broom delivering parcels in a seaside town with her black cat",
        stages=[
            ("Hokihari", "Gale", "little hedgehog in an ink-black witch dress with a big cyan ribbon, clutching a tiny broom and a pink parcel"),
            ("Takuhari", "Gale/Radiant", "hedgehog witch flying a broom over a seaside town with a parcel and a gold lantern, cyan ribbon streaming"),
            ("Kazehari", "Gale/Radiant", "bigger hedgehog witch riding a long broom loaded with parcels, its quills tied back with the cyan ribbon, a gold bell jingling on the bristles"),
            ("Sorahari", "Gale/Spirit", "grand hedgehog witch soaring above the clouds on a gleaming broom, a cloak of cyan wind and pink paper cranes delivering letters around it"),
        ],
        evos=["Max Bond, then level up at Shiokaze Harbor", "Level 36", "Level up in windy weather while holding a Courier Broom Charm"],
    ),
]

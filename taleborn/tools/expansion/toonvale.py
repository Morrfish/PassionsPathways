"""Toonvale expansion: 50 new families, each a playful riff on a different cartoon archetype.

Every creature is an original animal or creature. Nods describe the archetype in words only.
"""

FAMILIES = [
    # ---------------------------------------------------------------- 1910s-1930s
    dict(
        line="Shysaur",
        nod="the bashful trained dinosaur of the earliest vaudeville cartoon, who does tricks on command and sulks when scolded",
        stages=[
            ("Shysaur", "Stone/Toon", "chubby striped duck-billed dinosaur calf with big shy eyes, drawn in scratchy hand-inked lines on cream paper, a bit of wobble in every line"),
            ("Vaudesaur", "Stone/Toon", "long-tailed striped duck-billed dinosaur balancing a ball on its bill on a little vaudeville stage, scratchy inked lines, a tiny bow tie"),
            ("Encorasaur", "Stone/Radiant", "towering striped duck-billed dinosaur taking a deep bow under a spotlight, roses landing at its feet, a velvet stage curtain behind it"),
        ],
        evos=["Level 20", "Win 20 battles while it leads the party (it takes a bow every time)"],
    ),
    dict(
        line="Blotpole",
        nod="the cartoon clown who climbs out of the animator's inkwell to cause trouble on the drawing desk",
        stages=[
            ("Blotpole", "Toon/Shadow", "little ink-black tadpole wriggling out of a tipped inkwell, a white clown ruff around its neck and two pie-cut eyes, drip trail behind it"),
            ("Inkcroak", "Toon/Shadow", "lanky ink-black frog with a white clown ruff and three pom-pom buttons, hopping across a drawing desk leaving inky footprints"),
            ("Nibhopper", "Toon/Shadow", "ink-black frog clown riding a dipping fountain pen like a pogo stick, splattering ink, white ruff flapping"),
            ("Wellwarden", "Shadow/Radiant", "giant ink-black frog clown rising out of a towering crystal inkwell, ruff of white paper, ink rivers swirling into drawings around it"),
        ],
        evos=["Level 16 at Inkspill Landing", "Level 32", "Use a Bottomless Inkwell (Nana Nib's pencil cup, Gigglesburg)"],
    ),
    dict(
        line="Satchkit",
        nod="the grinning silent-era cartoon cat who pulls anything he needs out of a magic bag of tricks",
        stages=[
            ("Satchkit", "Toon", "black-and-white striped skunk kit with a huge toothy grin, dragging a patched carpetbag bigger than itself, flickery silent-film grain"),
            ("Tricksatch", "Toon/Mind", "striped skunk with a lavender bow pulling a ladder, a pie and a balloon out of its patched carpetbag, wide grin, film grain"),
            ("Grabbagger", "Toon/Mind", "grand striped skunk magician whose carpetbag yawns open into a starry hole, endless props spilling out, top-to-tail grin"),
        ],
        evos=["Level 18", "Level up holding a Giant Magnet (it stuffs the magnet in the bag, then the bag gets magnetic)"],
    ),
    dict(
        line="Luckleveret",
        nod="the lucky cartoon rabbit who was lost to another studio for decades and finally came home",
        stages=[
            ("Luckleveret", "Toon", "skinny 1920s black-and-white mountain hare leveret with long floppy ears, a horseshoe necklace and a striped scarf, rubber-hose limbs"),
            ("Charmleveret", "Toon/Radiant", "springy mountain hare with long ears tied in a bow, a lucky horseshoe necklace and a four-leaf clover tucked in its striped scarf, sepia tint"),
            ("Homeleveret", "Toon/Radiant", "full-color mountain hare dancing on a welcome mat with a glowing horseshoe necklace and striped scarf, a doorway light behind it"),
            ("Heirloomhare", "Radiant/Toon", "grand golden mountain hare in a long striped scarf standing on a pedestal of old film reels, horseshoe halo, every era of color in its fur"),
        ],
        evos=[
            "Level 15",
            "Level 30 in Gigglesburg after Erazor has come home (lost things come home together)",
            "Max Bond",
        ],
        split=dict(at=1, method="Level 30 at the Erasure Crater before Erazor has come home (it wanders into the blank and is forgotten)", stages=[
            ("Blankleveret", "Toon/Shadow", "faded grey mountain hare drawn in half-erased pencil, its horseshoe necklace rusted and its scarf missing stripes, standing in white emptiness"),
            ("Forgothare", "Shadow/Spirit", "tall ghostly hare made of smudged eraser crumbs and broken film strips, rusted horseshoe crown, wandering a wasteland of forgotten drawings"),
        ]),
    ),
    dict(
        line="Crooneal",
        nod="the 1930s jazz-age flapper cartoon star with the huge eyes and curls who sings in a baby-doll squeak",
        stages=[
            ("Crooneal", "Toon", "black-and-white harp seal pup with enormous lashed eyes and one kiss-curl of fur, a tiny cloche hat and a pearl strand, singing into a big old microphone"),
            ("Jazzeal", "Toon/Tide", "two-tone technicolor harp seal in a mint beaded cloche hat and long pearls, crooning into a chrome microphone, music notes bubbling up"),
            ("Divaseal", "Toon/Radiant", "glamorous full-color harp seal on a crescent-moon stage swing, sequined teal cloche, triple pearls and a golden microphone, spotlight sparkles"),
        ],
        evos=["Level 17", "Level up in Gigglesburg while the Laugh Track gramophone is playing again (after the laughs are restored)"],
    ),
    dict(
        line="Swabling",
        nod="the squinting sailor who gulps a can of greens to get giant forearms and win every brawl",
        stages=[
            ("Swabling", "Tide", "squat little mantis shrimp with one squinting eye, tiny forearms and a white sailor cap, chewing a kelp-stalk like a pipe"),
            ("Kelpuncher", "Tide/Brawl", "mantis shrimp with bulging striped forearms tattooed with anchors, one squinting eye and a sailor cap, puffing bubbles from a kelp-stalk pipe"),
            ("Anchorfist", "Tide/Brawl", "burly mantis shrimp with forearms as big as barrels, swinging a ship's anchor, sailor cap and kelp-stalk pipe, ocean spray"),
            ("Brinebrawn", "Tide/Brawl", "hulking mantis shrimp sea captain with gigantic anchor-tattooed forearms, a navy pea coat and a captain's cap, a green kelp can bursting in its claw"),
            ("Tidewhalloper", "Tide/Radiant", "titanic glowing mantis shrimp admiral bursting from a whirlpool, rainbow shell, fists like battleships, kelp leaves swirling like a hurricane"),
        ],
        evos=[
            "Level 16",
            "Use a Can of Sea Kelp (Bubbleton Ink Shop): it squeezes the can and gulps it in one go",
            "Win a battle against a higher-level Brawl-type Echo",
            "Level 55 at Pineapple Reef",
        ],
    ),
    dict(
        line="Huffcub",
        nod="the hungry fairy-tale wolf of the 1930s storybook short who huffs and puffs at the pigs' houses",
        stages=[
            ("Huffcub", "Gale", "scrappy spotted hyena pup in a ragged little top hat, cheeks puffed out like balloons, pastel 1930s storybook colors"),
            ("Puffyena", "Gale/Toon", "lanky spotted hyena in a ragged top hat and patched vest, blowing a gust that peels straw off a little roof, cheeks ballooned"),
            ("Blowhouser", "Gale/Brawl", "huge spotted hyena with bellows-shaped lungs and a tattered top hat, a hurricane huff flattening a brick wall, sly toothy grin"),
        ],
        evos=["Level 18", "Knows the move Huff and Puff"],
    ),
    # ---------------------------------------------------------------- golden-age theatrical
    dict(
        line="Hoopeck",
        nod="the cackling, crazy woodpecker who drills holes in everything and laughs his signature laugh",
        stages=[
            ("Hoopeck", "Verdant/Toon", "cocky cinnamon hoopoe chick with a fanned black-and-white barred crest, buck-toothed beak and a cackling open mouth"),
            ("Cackledrill", "Verdant/Toon", "cinnamon hoopoe drilling a hole through a tree in a blur, barred crest standing straight up, sawdust and laughing sound-effect lettering"),
            ("Woodcackler", "Gale/Toon", "giant cinnamon hoopoe whirling like a drill bit through a forest, crest spinning like a propeller, a ring of cackle letters around it"),
        ],
        evos=["Level 18", "Land 30 critical hits"],
    ),
    dict(
        line="Radigope",
        nod="the wisecracking carrot-chomping rabbit who always wins and keeps popping out of the wrong hole",
        stages=[
            ("Radigope", "Toon", "lanky sandy-gold pocket gopher with half-lidded eyes and buck teeth, casually chomping a pink radish, one foot tapping"),
            ("Burrowise", "Toon/Stone", "sandy-gold gopher leaning on a dirt mound out of a tunnel, chewing a pink radish, holding a crumpled map upside down"),
            ("Tunnelwit", "Stone/Toon", "smug sandy-gold gopher in a tiny painted-on disguise mustache popping out of five tunnel holes at once, radish in hand"),
            ("Maestrogope", "Toon/Radiant", "grand sandy-gold gopher conducting an orchestra with a radish baton, long tailcoat and wild windblown hair-tuft, opera stage"),
            ("Encoregope", "Toon/Radiant", "legendary sandy-gold gopher bowing on a golden radish-shaped stage, a cape of film strips, a crowd of defeated hunters applauding"),
        ],
        evos=[
            "Level 16",
            "Level up at Technicolor Crossing (it pops out of the wrong hole and decides it likes it)",
            "Defeat 15 Echoes that are higher level than it",
            "Level 56 at the Bijou Cinema (it takes a final curtain call)",
        ],
    ),
    dict(
        line="Bobkit",
        nod="the housecat who forever chases a clever little mouse and always ends up flattened by a frying pan",
        stages=[
            ("Bobkit", "Toon", "lanky tawny bobcat kit with ear tufts and a stubby tail, its face squashed flat in the shape of a frying pan, stars circling"),
            ("Pouncebob", "Toon/Brawl", "tawny bobcat mid-pounce with claws out and an enormous grin, a mousetrap snapped on its tail, ear tufts flying"),
            ("Skilletlynx", "Toon/Metal", "big tawny bobcat wearing a dented frying pan as a helmet and holding a cast-iron skillet like a shield, bandaged tail"),
        ],
        evos=["Level 18", "Lose 5 battles to smaller Echoes, then level up (it gets outsmarted, gets up, tries again)"],
    ),
    dict(
        line="Cagepeep",
        nod="the big-headed little canary who keeps thinking he sees a hungry cat",
        stages=[
            ("Cagepeep", "Toon/Gale", "tiny lilac finch chick with an enormous round head, huge innocent green eyes and three feathers on top, sitting on a swing perch"),
            ("Belfinch", "Gale/Toon", "lilac finch with a huge round head riding a swinging golden birdcage like a flying ship, innocent wide eyes, a mallet hidden behind its back"),
            ("Gildcaptain", "Gale/Toon", "lilac finch in a tiny captain's hat steering a great flying birdcage-galleon with yellow silk sails, its mallet now the ship's wheel"),
            ("Aviarkeep", "Gale/Metal", "regal lilac finch atop a towering golden aviary-fortress drifting through the clouds, a giant mallet on its back, eyes still sweetly innocent"),
        ],
        evos=["Defeat 15 Brawl-type Echoes (it always beats the big bruisers)", "Level 34", "Level up during a windstorm (its cage-ship catches the gale)"],
    ),
    dict(
        line="Glumrus",
        nod="the deadpan, sad-eyed little hound who is somehow always already waiting wherever the villain runs",
        stages=[
            ("Glumrus", "Tide/Toon", "small grey walrus pup with heavy sleepy eyelids, saggy jowls, short tusks and a tiny knit beanie, completely unimpressed"),
            ("Mopetusk", "Tide/Toon", "sleepy-eyed grey walrus in a knit beanie waving one flipper limply, popping out of a mailbox, a tree and a fish bowl at once"),
            ("Yawnolith", "Tide/Stone", "enormous sleepy-eyed grey walrus asleep on an iceberg, tusks like pillars, knit beanie, still somehow everywhere at once"),
        ],
        evos=["Level 20", "Level 40 after winning a battle as the last Echo standing (it was there the whole time)"],
    ),
    dict(
        line="Gobblurt",
        nod="the loudmouth southern rooster who never stops talking, I say, never stops talking",
        stages=[
            ("Gobblurt", "Toon", "chesty bronze turkey poult with a too-big wattle, a tiny string tie and a puffed-out chest, beak open mid-holler"),
            ("Boomgobble", "Toon/Gale", "big bronze turkey with a fanned tail and a string tie, leaning in to shout, sound-wave lines knocking a fence over"),
            ("Hornblare", "Gale/Brawl", "towering bronze turkey on a farmhouse porch with a megaphone beak, fanned tail like a stage curtain, booming text lettering"),
        ],
        evos=["Level 18", "Level up in Gigglesburg at dawn (it wakes the whole town)"],
    ),
    dict(
        line="Zapcocoon",
        nod="the tiny helmeted alien who wants to blow up the Earth because it blocks his view of Venus",
        stages=[
            ("Zapcocoon", "Volt", "tiny pale-green moon-moth caterpillar in a goldfish-bowl space helmet holding a toy ray gun, big round eyes peeking out"),
            ("Kaboomoth", "Volt/Toon", "pale-green moon moth with long trailing wing tails, a goldfish-bowl helmet and a chunky ray gun, tiny red cape, sparks"),
            ("Modulamoth", "Volt/Pixel", "grand pale-green moon moth on a hovering saucer with a ticking ray-cannon aimed at a cartoon planet, bubble helmet glinting"),
        ],
        evos=["Level 22", "Level up holding a Space Modulator (a ticking gizmo from the WACKO Factory)"],
    ),
    dict(
        line="Wispjel",
        nod="the friendly little ghost who only wants to make friends but scares everyone away",
        stages=[
            ("Wispjel", "Spirit/Tide", "round little white jellyfish ghost with soft trailing tendrils, a big friendly smile and rosy cheeks, waving hello"),
            ("Huggenjel", "Spirit/Toon", "white jellyfish ghost floating with tendrils open for a hug, rosy cheeks, tiny friends peeking out from behind its bell"),
            ("Glowmedusa", "Spirit/Radiant", "huge glowing white jellyfish ghost drifting over a moonlit manor, a crowd of little creatures riding on its tendrils, warm smile"),
        ],
        evos=["Max Bond (it only wanted a friend)", "Level 40 in Spookington Manor"],
    ),
    dict(
        line="Earpotto",
        nod="the baby circus elephant with giant ears who learns to fly with a magic feather",
        stages=[
            ("Earpotto", "Gale/Toon", "chubby lavender baby hippo with gigantic floppy ears dragging on the ground and a tiny clown collar, shy teary eyes"),
            ("Flapotamus", "Gale/Toon", "lavender baby hippo flapping its huge ears in mid-air, clutching a black crow feather in its mouth, circus tent behind"),
            ("Skypotamus", "Gale/Radiant", "big lavender hippo soaring over a circus big top on enormous ear-wings, a ringmaster's sash, confetti and spotlights"),
        ],
        evos=["Use a Magic Feather (Bandleader Bob, Gigglesburg)", "Level 40 (it learns it never needed the feather)"],
    ),
    dict(
        line="Stringecko",
        nod="the wooden puppet boy whose nose grows when he lies and who wishes to become real",
        stages=[
            ("Stringecko", "Verdant/Toon", "little pine-wood gecko puppet with jointed limbs, painted freckles, a tiny feathered cap and puppet strings, curious eyes"),
            ("Fibbeko", "Verdant/Toon", "wooden gecko puppet whose tail has grown long and leafy from fibbing, strings tangled, tiny feathered cap, guilty grin"),
            ("Heartgecko", "Verdant/Radiant", "real living green gecko with soft scales, puppet strings cut and floating away as sparkles, feathered cap, a glowing heart"),
        ],
        evos=["Level 18", "Max Bond and never fled a battle with it (its tail stops growing and it becomes real)"],
        split=dict(at=1, method="Level 30 after fleeing 20 battles with it in the party (it skips school at the carnival)", stages=[
            ("Brayko", "Toon/Shadow", "wooden gecko puppet sprouting fuzzy grey donkey ears and a tufted tail, sheepish grin, carnival lights behind"),
            ("Muleko", "Shadow/Brawl", "big grey wooden mule-gecko with donkey ears and hooves, puppet strings dragging, braying at a rollercoaster"),
        ]),
    ),
    # ---------------------------------------------------------------- Saturday morning TV, 1950s-1980s
    dict(
        line="Snackbadge",
        nod="the picnic-basket-stealing park bear who is smarter than the average",
        stages=[
            ("Snackbadge", "Toon", "stout honey-brown badger cub in a red-checked kerchief and a battered straw sunhat, eyeing a picnic basket"),
            ("Basketbadger", "Toon/Brawl", "honey-brown badger tiptoeing away with three picnic baskets, red-checked kerchief, straw sunhat, a ranger whistle in the distance"),
            ("Parkpilfer", "Toon/Mind", "big honey-brown badger in a red-checked kerchief flying a contraption made of picnic baskets and a tablecloth over a forest park"),
        ],
        evos=["Level 18", "Steal 15 held items with the move Snatch"],
    ),
    dict(
        line="Cavedillo",
        nod="the stone-age dad who drives a foot-powered rock car home when the quarry whistle blows",
        stages=[
            ("Cavedillo", "Stone/Toon", "round tan armadillo pup with a zebra-striped hide sash and a big friendly bone-club, stone-age doodle style"),
            ("Pedalillo", "Stone/Brawl", "tan armadillo pedaling a log-wheeled stone car with its feet, zebra-striped sash, bone-club tucked behind its ear"),
            ("Quarryking", "Stone/Brawl", "hulking tan armadillo riding a brontosaurus-neck crane at a rock quarry, zebra-striped sash and a bone crown, happy holler"),
        ],
        evos=["Level 16", "Level 34 in the evening in Dustdevil Canyon (the quarry whistle blows)"],
    ),
    dict(
        line="Tiptoenet",
        nod="the cool, silent, slinky cat burglar who tiptoes to a jazzy theme",
        stages=[
            ("Tiptoenet", "Toon/Shadow", "long slinky mint-green genet with half-closed cool eyes, a long ringed tail and an endless tiptoe stride, never says a word"),
            ("Slinkgenet", "Toon/Shadow", "taller mint-green genet tiptoeing along a rooftop ledge on the very tips of its toes, ringed tail curled like a question mark, cool half-lidded eyes"),
            ("Nocturnet", "Shadow/Toon", "grand mint-green genet gliding through moonlit streets in impossibly long silent strides, ringed tail trailing stardust, a smug cool smile"),
        ],
        evos=["Level 24", "Level up in Technicolor Crossing at night (its jazzy theme plays from nowhere)"],
    ),
    dict(
        line="Sourpine",
        nod="the grumpy hermit who steals a whole town's holiday, until his small heart grows three sizes",
        stages=[
            ("Sourpine", "Toon/Venom", "small sour-faced mustard-yellow porcupine with drooping quills, narrowed red eyes, a sly too-wide smile and a raggedy plum scarf"),
            ("Grumbquill", "Venom/Toon", "mustard-yellow porcupine sneaking with a lumpy sack over its shoulder, raggedy plum scarf, quills bristling, sly grin"),
            ("Snatchquill", "Venom/Shadow", "huge mustard-yellow porcupine on a mountaintop sled piled with stolen gifts, quills like icicles, wicked grin, plum scarf whipping"),
        ],
        evos=["Level 20", "Level 38 during snowfall with low Bond"],
        split=dict(at=1, method="Level up during snowfall at max Bond (its heart grows three sizes)", stages=[
            ("Heartquill", "Toon/Radiant", "mustard-yellow porcupine with soft fluffy quills and a glowing heart three sizes too big, hugging a returned gift"),
            ("Giftpine", "Radiant/Toon", "big beaming mustard-yellow porcupine carving a holiday feast for a whole village, quills hung with ribbons, warm glow"),
        ]),
    ),
    dict(
        line="Glimmerkid",
        nod="the stop-motion holiday reindeer whose glowing nose got him teased, then made him leader of the sleigh",
        stages=[
            ("Glimmerkid", "Radiant/Frost", "fuzzy white mountain-goat kid with a round glowing amber nose like a lantern, shy eyes and stubby horns, stop-motion felt texture"),
            ("Fogbeacon", "Radiant/Frost", "white mountain goat leaping through thick fog, its amber nose beaming a lighthouse ray, felt-and-wire stop-motion look"),
            ("Sleighleader", "Radiant/Gale", "proud white mountain goat pulling a starry sleigh through a snowstorm, nose blazing gold, jingle-bell harness"),
        ],
        evos=[
            "Level 20 while every other Echo in the party is higher level (they never let it play)",
            "Level up in fog on Mistwood Lane",
        ],
    ),
    dict(
        line="Lumpnewt",
        nod="the bendy clay boy who walks right into storybooks with his pony pal",
        stages=[
            ("Lumpnewt", "Toon/Stone", "orange modeling-clay newt with a lopsided bump on its head, visible thumbprints and wobbly bendable legs, stop-motion clay texture"),
            ("Moldamander", "Stone/Toon", "tall orange clay salamander stretching into shapes, stepping out of an open storybook, thumbprints and clay seams showing"),
            ("Kilnamander", "Stone/Toon", "big kiln-fired orange clay salamander with a glossy glazed shine, its head bump grown into a proud crest, thumbprints baked in"),
            ("Fablemander", "Stone/Mind", "towering orange clay salamander striding out of a giant storybook, a clay pony pal riding its back, whole storybook scenes sculpted along its body"),
        ],
        evos=["Level up holding a Storybook (Bijou Cinema lobby): it walks into the pages", "Level 36", "Level up at max Bond at the Bijou Cinema (it takes you into the story)"],
    ),
    dict(
        line="Capshrew",
        nod="the little blue village folk who live in mushroom houses and sing all day",
        stages=[
            ("Capshrew", "Verdant/Toon", "tiny tangerine shrew in a floppy white-dotted toadstool cap and leaf trousers, waving, mushroom-house village behind"),
            ("Sporeshrew", "Verdant/Toon", "tangerine shrew in a tall floppy toadstool cap carrying a basket of berries, whistling, little mushroom chimneys smoking"),
            ("Elderspore", "Verdant/Mind", "wise old tangerine shrew with a long white whisker beard and a grand plum-colored toadstool cap, holding a spell book"),
        ],
        evos=["Level 16", "Level up with two other Capshrew-line Echoes in the party (the whole village)"],
    ),
    dict(
        line="Draftgolin",
        nod="the little rolled-up bill on the capitol steps singing about how he hopes to become a law",
        stages=[
            ("Draftgolin", "Mind", "small cream-colored pangolin whose scales are rolled parchment, a red ribbon around its middle, sitting hopefully on stone steps"),
            ("Quorumgolin", "Mind/Toon", "parchment-scaled pangolin climbing tall stone steps with a satchel of signatures, red ribbon, determined little face"),
            ("Lawgolin", "Mind/Radiant", "grand golden parchment pangolin unrolled into a glowing charter, wax seals for buttons, standing atop the capitol steps"),
        ],
        evos=["Level 18", "Level up at Gigglesburg Town Hall at max Bond (it becomes a law)"],
        split=dict(at=1, method="Level up at Gigglesburg Town Hall with low Bond (it gets vetoed)", stages=[
            ("Vetogolin", "Mind/Shadow", "crumpled grey parchment pangolin with a big red VETO stamp across its back, sulking on the bottom step"),
        ]),
    ),
    dict(
        line="Hutchling",
        nod="the daydreaming beagle who sleeps on top of his doghouse and pretends to be a flying ace",
        stages=[
            ("Hutchling", "Toon/Gale", "fluffy white lop-eared rabbit kit asleep on the green-shingled roof of its hutch, a tiny leather flying cap slipping over one eye"),
            ("Acelop", "Gale/Toon", "white lop-eared rabbit in a leather flying cap and goggles sitting on its hutch roof like a cockpit, long ears flapping like a scarf"),
            ("Skyhutch", "Gale/Metal", "heroic white lop rabbit flying its hutch through the clouds with a propeller on the front, flying cap, smoke puffs"),
        ],
        evos=["Level 18 while it leads the party", "Defeat 10 Gale-type Echoes"],
    ),
    dict(
        line="Napybara",
        nod="the lazy lasagna-loving comic-strip cat who hates Mondays",
        stages=[
            ("Napybara", "Toon", "chubby sleepy capybara pup with heavy-lidded eyes and a smug little smile, curled on a cushion, a lasagna smear on its cheek"),
            ("Lasagnabara", "Toon/Blaze", "plump capybara holding a steaming pan of lasagna, smug half-lidded eyes, a napkin bib, cushion nearby"),
            ("Couchbara", "Toon/Stone", "huge smug capybara sunk deep into a giant armchair, a tower of lasagna pans beside it, an alarm clock flattened under one paw"),
        ],
        evos=["Feed it 5 Hot Lasagnas (Healing Inn kitchen, Gigglesburg)", "Level up on a Monday (it hates it, then sleeps it off)"],
    ),
    dict(
        line="Sproutshell",
        nod="the bumbling cyborg detective whose hat sprouts gadgets while his niece and dog do the real work",
        stages=[
            ("Sproutshell", "Metal/Toon", "little teal hermit crab in a grey snail shell with a tiny spring and a magnifier sprouting from the top, eager eyes"),
            ("Springsnoop", "Metal/Mind", "teal hermit crab whose shell pops open into a toolbox of arms: a spring, a flashlight, an umbrella and a mitt, confused face"),
            ("Helipincer", "Metal/Gale", "big teal hermit crab flying by a helicopter rotor sprouting from its shell, gadget arms everywhere, clueless proud grin"),
        ],
        evos=["Level 20", "Use a Fold-Out Shell (WACKO Factory testing range)"],
    ),
    dict(
        line="Morphlet",
        nod="the pear-shaped shapeshifting blob family who turn into anything, each child a different color and talent",
        stages=[
            ("Morphlet", "Toon", "small cream-colored pear-shaped blob with dot eyes and a little smile, stretching part of its body into a staircase"),
        ],
        evos=[],
        forms=[
            ("Use a Coral Paintbrush", "Paintblob", "Toon/Verdant", "fuzzy charcoal-grey pear blob shaping its body into an easel, paint smears on its belly, holding a brush in one stretch", ("Level 40", "Muralblob", "Toon/Verdant", "big charcoal-grey pear blob stretched into a whole painted wall, a bright mural of the realm across its body, a brush in every stretch")),
            ("Level up at the WACKO Factory", "Gearblob", "Toon/Metal", "sky-blue pear blob in round goggles shaping one arm into a wrench and the other into a beaker", ("Level up holding a Space Modulator", "Gizmoblob", "Toon/Metal", "large sky-blue pear blob in goggles shaped into a whirring workshop, gears, wrenches and bubbling beakers sprouting from its body")),
            ("Level up at the Bijou Cinema while it knows a sound move", "Tuneblob", "Toon/Mind", "mint-green pear blob shaping itself into a tuba, music notes floating out of its bell", ("Level up at max Bond while it knows Torch Song", "Bandblob", "Toon/Mind", "big mint-green pear blob shaped into a whole marching band at once, tuba, drum and trumpets, music notes swirling around it")),
            ("Level up in Bubbleton", "Tideblob", "Toon/Tide", "aqua pear blob shaped like a little submarine with a periscope tuft, fish friends swimming around it", ("Level up during rain", "Fleetblob", "Toon/Tide", "large aqua pear blob shaped into a grand submarine with portholes and twin periscopes, a whole school of fish escorting it")),
            ("Level up holding a Storybook", "Readblob", "Mind/Toon", "tangerine pear blob in reading glasses shaping itself into a bookshelf, a book open on its tummy", ("Level 42", "Tomeblob", "Mind/Toon", "tall tangerine pear blob in reading glasses shaped into a towering library, ladders on its sides, books flying open around it")),
            ("Level up at Spookington Manor at night", "Shadeblob", "Toon/Shadow", "midnight-purple pear blob shaped like a creaky haunted armchair, glowing eyes in the cushion", ("Level up at Spookington Manor during fog", "Hauntblob", "Toon/Shadow", "large midnight-purple pear blob shaped into a whole creaky haunted parlor, glowing eyes in every portrait and cushion")),
            ("Level up at Lightbox Studios", "Shineblob", "Toon/Radiant", "glossy gold pear blob with soft 3D shine shaping itself into a movie camera, lens-flare sparkles", ("Win 20 battles with it leading the party", "Glamblob", "Toon/Radiant", "big glossy gold pear blob shaped into a premiere stage with spotlights and a red carpet, lens flares bursting from its shine")),
            ("Level up on Whistle Lane at dawn", "Bloomblob", "Verdant/Toon", "sunny-yellow pear blob shaped like a flowerpot, birds and rabbits napping in the flowers growing from its head", ("Walk 5,000 steps with it leading the party", "Meadowblob", "Verdant/Toon", "big sunny-yellow pear blob shaped into a rolling meadow hill, trees and flowers on its head, birds, rabbits and deer resting on it")),
        ],
    ),
    # ---------------------------------------------------------------- 1990s-2000s TV
    dict(
        line="Bravotter",
        nod="the fearless diapered baby who leads his playpen pals on adventures (and the later show where they all grew up)",
        stages=[
            ("Bravotter", "Tide/Toon", "brave baby river otter in a loose cloth diaper and a yellow-striped onesie, one tuft of fur on top, gripping a toy screwdriver"),
            ("Toddlotter", "Tide/Toon", "toddler river otter climbing out of a playpen with a toy screwdriver, diaper and yellow-striped onesie, determined scowl"),
            ("Adventotter", "Toon/Brawl", "still-a-baby river otter standing on a toy-block tower leading a crew of toddlers, screwdriver held high like a sword, diaper cape"),
        ],
        evos=["Level 16", "Level 34 at max Bond (it stays a brave baby forever)"],
        split=dict(at=1, method="Level 34 holding a School Yearbook (Lightbox Studios gift shop): it grows up", stages=[
            ("Teenotter", "Tide/Mind", "lanky teenage river otter in a yellow-striped hoodie and sneakers, the old toy screwdriver clipped to its belt, confident smile"),
        ]),
    ),
    dict(
        line="Ovalpuff",
        nod="the football-headed city kid who sits on his front stoop and helps every neighbor",
        stages=[
            ("Ovalpuff", "Tide/Toon", "wide football-shaped pufferfish with a tiny tilted red knit cap and a plaid scarf, kind patient eyes"),
            ("Stoopuffer", "Tide/Mind", "football-shaped pufferfish sitting on a stone stoop of a seafloor apartment, red knit cap and plaid scarf, neighbors leaning out of windows"),
            ("Blockpuffer", "Tide/Mind", "huge football-shaped pufferfish carrying a whole row of tiny seafloor apartments on its back, red knit cap and plaid scarf, every neighbor waving"),
        ],
        evos=["Complete 10 side quests with it in the party (it helps every neighbor)", "Level 40"],
    ),
    dict(
        line="Goggalago",
        nod="the boy genius with a secret laboratory whose big sister keeps wrecking it",
        stages=[
            ("Goggalago", "Mind/Metal", "tiny bushbaby with enormous round eyes behind thick goggles, a crisp white lab coat and rubber boots, clutching a beaker"),
            ("Labgalago", "Mind/Metal", "bushbaby in goggles and lab coat typing at a giant glowing computer in a secret lab, a ballet slipper stuck on a lever"),
            ("Megalago", "Metal/Mind", "bushbaby genius piloting a towering robot suit shaped like itself, goggles glowing, lab coat flapping from the cockpit"),
        ],
        evos=["Level 20", "Level 42 at the WACKO Factory"],
    ),
    dict(
        line="Scarmander",
        nod="the banished, scarred fire prince hunting for his honor, who finally turned good",
        stages=[
            ("Scarmander", "Blaze", "small red fire salamander with a pale scar ring around one eye, a little flame topknot and a sulky frown"),
            ("Exilander", "Blaze/Shadow", "lean red fire salamander in a hooded traveler's cloak, scar around one eye, flame topknot, glaring from a ship's deck"),
            ("Tyrantander", "Blaze/Dread", "huge armored red salamander with blue-hot flames and a spiked crown, scar glowing, the throne of a burning city behind"),
        ],
        evos=["Level 18", "Level 40 with a high Villain meter"],
        split=dict(at=1, method="Level 40 with a high Hero meter while an older Blaze-type Echo is in the party (it listens to its uncle over a cup of tea)", stages=[
            ("Honormander", "Blaze/Radiant", "red fire salamander standing tall with a calm warm smile, scar no longer hidden, gold-orange flames, a tea cup at its feet"),
            ("Dawnmander", "Blaze/Divine", "noble red salamander with a sunrise-colored flame mane and dragon-swirl fire, scar proud, bowing to a rising sun"),
        ]),
    ),
    dict(
        line="Wishfin",
        nod="the fairy godparents who grant a lonely kid's wishes and hide as goldfish in his fishbowl",
        stages=[
            ("Wishfin", "Tide/Toon", "chubby goldfish with tiny dragonfly wings and a floating star-tipped wand, bubbly grin, in a little round fishbowl"),
            ("Crownfin", "Toon/Mind", "goldfish with dragonfly wings, a hovering little crown and a star wand, poofing a giant cake into existence"),
            ("Grantfin", "Toon/Radiant", "grand golden goldfish with shimmering wings and a floating crown, a rule book under one fin, wishes swirling in sparkles"),
        ],
        evos=["Level 20 while you have under 500 coins (someone needs a wish)", "Use a Wand Star"],
    ),
    dict(
        line="Agentidna",
        nod="the blank-faced family pet who is secretly an agent fighting a goofy mad scientist",
        stages=[
            ("Agentidna", "Toon/Shadow", "spiny chocolate echidna with an amber snout and a blank vacant stare, waddling on all fours making a little chattering sound"),
            ("Fedoridna", "Shadow/Brawl", "chocolate echidna standing upright with a sharp glare in a grey trench coat and spy hat, a grappling hook ready"),
            ("Gadgetidna", "Shadow/Metal", "chocolate echidna agent in a trench coat and spy hat with a jet-pack, a wristwatch radio and a utility belt of gadgets, sharp glare"),
            ("Spymasteridna", "Shadow/Brawl", "commanding chocolate echidna in a long grey trench coat atop a secret hideout control chair, spy hat tilted, a wall of monitors glowing behind"),
        ],
        evos=["Level up holding a Spy Fedora (hidden behind the WACKO Factory's secret elevator)", "Defeat 10 Metal-type Echoes (it foils the mad scientist's machines)", "Level 52"],
    ),
    dict(
        line="Zipperbot",
        nod="the malfunctioning alien robot sidekick in a dog costume who loves snacks and sometimes snaps into duty mode",
        stages=[
            ("Zipperbot", "Metal/Toon", "tiny silver robot in a baggy lime-green frog costume with a visible zipper, lemon-yellow eyes, tongue lolling, holding a taco"),
            ("Dutybot", "Metal/Dread", "silver robot with its frog costume unzipped, eyes glowing red, standing at stiff attention, rocket boots blazing"),
            ("Commandroid", "Metal/Dread", "towering silver robot with red glowing eyes, the frog costume worn as a tattered cape, arm cannons unfolded, still secretly clutching a taco"),
        ],
        evos=["Level up at night with low Bond (its eyes flash red: duty mode)", "Level up during a thunderstorm (lightning overcharges it)"],
    ),
    # ---------------------------------------------------------------- modern TV and streaming
    dict(
        line="Hoarhoot",
        nod="the crown-cursed ice wizard who kidnaps princesses, but was once a kind scholar and was finally freed of the crown",
        stages=[
            ("Hoarhoot", "Frost", "fluffy snowy-owl chick with a long white beard-like ruff, big round worried eyes and a tiny silver crown with three teal gems"),
            ("Crownhoot", "Frost/Mind", "snowy owl in a wizard's blue robe, beard ruff to its feet, silver crown with glowing teal gems, ice sparks crackling from its wings"),
            ("Blizzarch", "Frost/Mind", "big snowy owl flying with a flock of penguin-like snowbirds, crown gems blazing, mumbling, a blizzard trailing behind"),
            ("Hoarmonarch", "Frost/Shadow", "giant snowy owl on an ice-castle throne, crown grown huge and spiky with teal gems, frosty eyes swirling, icicle beard"),
        ],
        evos=["Level 18", "Use a Gem Crown", "Level 50 during a blizzard"],
        split=dict(at=2, method="Level up at Inkwell Spire at max Bond after Erazor has come home (the crown's spell is erased)", stages=[
            ("Scholowl", "Frost/Radiant", "gentle snowy owl in round spectacles and a tweed scarf holding an old book, the cursed crown resting harmlessly beside it, kind smile"),
        ]),
    ),
    dict(
        line="Deltray",
        nod="the one-eyed triangle dream demon of the mystery-shack summer who makes deals in your dreams",
        stages=[
            ("Deltray", "Mind/Shadow", "small flat triangular mint-teal manta ray with one huge eye in its middle and stubby fin-arms, a crooked crown of flickering zigzags"),
            ("Pyramanta", "Mind/Shadow", "triangular mint-teal manta with one huge eye, gliding inside a dream bubble, offering a fin to shake, zigzag crown flickering"),
            ("Dreamanta", "Mind/Dread", "colossal triangular manta with one blazing eye splitting the sky, reality cracking into zigzags around it, zigzag crown"),
        ],
        evos=["Level 25 while it is asleep (it gets into your dreams)", "Level 50 at midnight under a new moon"],
    ),
    dict(
        line="Quokkit",
        nod="the blue heeler puppy who turns every afternoon into an imaginative family game",
        stages=[
            ("Quokkit", "Toon", "cheerful tawny-orange quokka joey with a huge smile, playing with a red balloon, flat bright modern cartoon colors"),
            ("Keepyokka", "Toon/Gale", "tawny-orange quokka mid-jump keeping a red balloon off the floor, couch cushions everywhere, big grin"),
            ("Imaginokka", "Toon/Mind", "tall tawny-orange quokka in a cardboard crown and a towel cape, a whole pretend world of cardboard castles popping up around it"),
        ],
        evos=["Level 16", "Play any minigame 10 times with it in the party"],
    ),
    dict(
        line="Antlerret",
        nod="the antlered deer-fox companion of the blue-haired adventurer girl from the troll-filled mountains",
        stages=[
            ("Antlerret", "Verdant/Spirit", "small sandy-grey ferret with tiny rust-tipped branching antlers and big gentle eyes, curled on a mossy rock"),
            ("Bramblerret", "Verdant/Spirit", "sandy-grey ferret with taller rust-tipped antlers bounding over a mountain stream, leaves caught in its antlers"),
            ("Elkerret", "Verdant/Spirit", "proud sandy-grey ferret the size of a deer with grand rust-tipped antlers, a troll-shaped boulder behind it, northern lights above"),
        ],
        evos=["Level 18 on Whistle Lane", "Level 40 at dawn"],
    ),
    # ---------------------------------------------------------------- stop-motion
    dict(
        line="Browkit",
        nod="the silent, brainy stop-motion dog who saves his cheese-loving inventor master by laying train track ahead of himself",
        stages=[
            ("Browkit", "Toon/Mind", "silent caramel beaver kit with expressive thick eyebrows and no mouth showing, holding knitting needles, clay stop-motion thumbprints"),
            ("Knitbeaver", "Mind/Toon", "caramel beaver raising one thick eyebrow while reading a newspaper, knitting a scarf with its tail, clay stop-motion texture"),
            ("Railbeaver", "Mind/Metal", "caramel beaver riding a toy train and laying the track down just ahead of itself at top speed, eyebrows raised, clay texture"),
        ],
        evos=["Level 22", "Win a battle while it is under 10% HP (it lays the track just in time)"],
    ),
    # ---------------------------------------------------------------- classic and CGI films
    dict(
        line="Swimwhim",
        nod="the forgetful, cheerful reef fish who just keeps swimming",
        stages=[
            ("Swimwhim", "Tide", "sunny-yellow seahorse with violet fins and big hopeful eyes, a blank thought bubble floating over its head"),
            ("Keepswim", "Tide/Toon", "sunny-yellow seahorse zooming through a kelp forest with a determined smile, violet fins blurred, a trail of question marks"),
            ("Currentwhim", "Tide/Toon", "bigger sunny-yellow seahorse riding a swirling ocean current like a slide, violet fins wide, grinning, little fish friends hitching a ride"),
            ("Reefwhimsy", "Tide/Toon", "grand sunny-yellow seahorse leading a parade of reef fish through a coral arch, violet fins like banners, a thought bubble with one clear idea"),
            ("Memorimerrow", "Tide/Mind", "majestic sunny-yellow seahorse with long flowing violet fins, its thought bubble now full of shining memories of every friend it ever met"),
        ],
        evos=["Walk 10,000 steps with it leading the party (it just keeps swimming)", "Level 32", "Level up in the Kelp Highway", "Level up at max Bond (it finally remembers your name)"],
    ),
    dict(
        line="Tuskjerbo",
        nod="the prehistoric saber-toothed squirrel forever chasing one nut through the ice age",
        stages=[
            ("Tuskjerbo", "Frost/Toon", "scrawny frost-grey jerboa with two huge saber tusks, bulging frantic eyes and a long tufted tail, clutching a frozen pine cone"),
            ("Sabrejerbo", "Frost/Toon", "wiry frost-grey jerboa with longer saber tusks, frantic bulging eyes, clinging to a frozen pine cone while an icy crack opens under its feet"),
            ("Glaciertusk", "Frost/Stone", "big frost-grey jerboa with huge icicle tusks, frozen fur armor and a tufted tail, hugging a pine cone on top of a cracking glacier"),
            ("Epochjerbo", "Frost/Radiant", "giant frost-grey jerboa with towering crystal tusks, glowing proudly as it finally holds its golden pine cone high above the ice age"),
        ],
        evos=["Level 20", "Level 36 during a blizzard", "Level up at the Pinecone Glacier at max Bond (it finally keeps the pine cone)"],
    ),
    dict(
        line="Wingpop",
        nod="the toy space hero who thinks he is a real spaceman and learns he can only fall with style",
        stages=[
            ("Wingpop", "Metal/Toon", "plastic-looking rhinoceros beetle toy with a white-and-tangerine spacesuit shell, a pull-string on its back and folded wing flaps"),
            ("Glidebeetle", "Metal/Gale", "white-and-tangerine toy beetle with wing flaps popped open, gliding off a bedroom shelf, heroic pose, toy shine"),
            ("Cosmobeetle", "Metal/Gale", "big white-and-tangerine beetle with jet-pack wings blazing, a laser on its wrist, rocketing past a mobile of toy planets"),
        ],
        evos=["Level 18", "Level up at the top of the Anvil Tower (it falls with style)"],
    ),
    dict(
        line="Bogling",
        nod="the grumpy swamp ogre who is like an onion: he has layers",
        stages=[
            ("Bogling", "Verdant", "stout mossy-brown warthog piglet with curly ears, layered onion-skin tusks and a grumpy scowl, mud on its snout"),
            ("Layerboar", "Verdant/Venom", "mossy-brown warthog peeling an onion with its tusks, curly ears, grumpy but secretly smiling, swamp reeds behind"),
            ("Swamphog", "Verdant/Brawl", "big mossy-brown warthog in a leather vest bursting out of an outhouse door, layered onion tusks, mud splashing"),
            ("Bogwarden", "Verdant/Brawl", "huge mossy-brown warthog king with a crown of cattails, onion-layer armor and a happy roar, a cozy swamp cottage behind"),
        ],
        evos=["Level 16", "Level up while it is poisoned (it likes the mud)", "Max Bond (it finally lets someone in)"],
    ),
    dict(
        line="Cubeshell",
        nod="the lonely trash-compacting robot who keeps a tiny plant safe on an empty Earth",
        stages=[
            ("Cubeshell", "Metal", "rusty boxy tortoise whose square shell is a cube of squashed trash, big sad round eyes and stubby feet, a sprout in an old boot beside it"),
            ("Sproutcube", "Metal/Verdant", "rusty boxy tortoise with a little green sprout growing from the top of its trash-cube shell, gazing up at the stars"),
            ("Gardenhull", "Verdant/Metal", "towering tortoise whose square shell has become a glass greenhouse full of trees and flowers, rusty plates, gentle eyes"),
        ],
        evos=["Level up holding a Tiny Sprout (it keeps it safe)", "Level 45 at max Bond"],
    ),
    dict(
        line="Gloomvark",
        nod="the supervillain who planned to steal the moon, then adopted three girls and turned good",
        stages=[
            ("Gloomvark", "Shadow/Toon", "lanky charcoal-grey aardvark pup with a long pointed snout, hunched shoulders, a mustard-and-maroon zigzag scarf and a tiny freeze ray"),
            ("Heistvark", "Shadow/Metal", "tall charcoal-grey aardvark in a long coat and zigzag scarf, unrolling a blueprint of the moon, tiny goggled grub henchmen around it"),
            ("Moonvark", "Dread/Metal", "giant charcoal-grey aardvark in a rocket-ship coat holding a shrunken moon in its palm, zigzag scarf, sinister grin"),
        ],
        evos=["Level 20", "Level 42 with a high Villain meter"],
        split=dict(at=1, method="Level up at max Bond with three Stage I Echoes in the party (it adopts them)", stages=[
            ("Papavark", "Toon/Radiant", "charcoal-grey aardvark in a cozy cardigan and zigzag scarf reading a bedtime storybook to three little kits, big soft smile"),
        ]),
    ),
    dict(
        line="Scaryak",
        nod="the big furry top scarer whose company switched from collecting screams to collecting laughs",
        stages=[
            ("Scaryak", "Toon/Fright", "shaggy amber-orange yak calf with lilac tiger stripes, little curved horns and a big toothy roar that is mostly cute"),
            ("Screamyak", "Fright/Toon", "shaggy amber yak with lilac stripes bursting through a bedroom closet door, horns lowered, roaring, a scream canister on its belt"),
            ("Nightmarak", "Fright/Dread", "enormous shaggy amber yak with long lilac stripes and curled horns looming in a doorway at night, eyes glowing, thunderous roar"),
        ],
        evos=["Level 20", "Level 42 at night"],
        split=dict(at=1, method="Use a Laugh Canister (filled at the Laugh Track gramophone, Gigglesburg)", stages=[
            ("Gigglyak", "Toon/Radiant", "shaggy amber yak with lilac stripes doing a goofy pratfall in a doorway, a glowing laugh canister on its belt"),
            ("Chortlyak", "Radiant/Toon", "giant cuddly amber yak with lilac stripes juggling glowing laugh canisters for a crowd of giggling kids, huge grin"),
        ]),
    ),
    dict(
        line="Experibat",
        nod="the destructive alien lab experiment who crash-lands on a tropical island and learns that family means nobody gets left behind",
        stages=[
            ("Experibat", "Toon/Venom", "small scarlet bat pup with four stubby arms, a numbered lab ear-tag and a wild toothy grin, scorched crash crater behind"),
            ("Rampabat", "Venom/Toon", "scarlet bat with four arms juggling a stolen car, a lamp and a toaster, numbered ear-tag, chaotic grin"),
            ("Wreckbat", "Venom/Brawl", "huge scarlet bat with four muscular arms ripping through a city skyline, glowing lab tag, wings like torn sails"),
        ],
        evos=["Level 18", "Level 36 with low Bond"],
        split=dict(at=1, method="Max Bond with a full party of six (it finds its family)", stages=[
            ("Kinbat", "Toon/Radiant", "scarlet bat with four arms wrapped around a family photo, a flower lei over its numbered tag, happy teary eyes"),
            ("Familibat", "Radiant/Toon", "big scarlet bat spreading its wings like a beach umbrella over a whole crowd of friends, flower lei, sunset beach"),
        ]),
    ),
    dict(
        line="Lampkit",
        nod="the wisecracking wish-granting lamp spirit with cosmic power and a tiny living space, who wished to be free",
        stages=[
            ("Lampkit", "Toon/Spirit", "tiny rose-gold fox kit made of curling smoke from the waist down, peeking out of a dented copper teakettle, golden cuffs on its paws"),
            ("Wishvixen", "Spirit/Mind", "rose-gold smoke fox swirling out of a copper teakettle doing impressions, golden cuffs, a ring of sparkle smoke"),
            ("Cosmovix", "Mind/Spirit", "colossal rose-gold smoke fox filling the sky with fireworks, golden cuffs chained to a tiny copper teakettle below"),
        ],
        evos=["Level 20", "Level 45 after it has used the move Grant Wish 3 times"],
        split=dict(at=1, method="Use a Freedom Wish (Director Reel's prize, Lightbox Studios): you spend your last wish on it", stages=[
            ("Freevix", "Spirit/Gale", "rose-gold fox now with solid legs, broken golden cuffs flying off its paws, backpack on, ready to see the world"),
        ]),
    ),
]

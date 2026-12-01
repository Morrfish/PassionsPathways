#!/usr/bin/env python3
"""Taleborn creature data -> ROSTER.md, CREATURE_PROMPTS.md, creatures.csv.

Edit the data here, then run:  python3 taleborn/tools/build_roster.py
All creatures are ORIGINAL designs that nod to a trope/archetype. Never put a
real franchise or character name into a prompt.
"""
import csv
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from expansion import load as _load_expansion  # noqa: E402
from expansion.late import LATE  # noqa: E402

EXPANSION = _load_expansion()

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)

STAGES = ["Seedling", "Rookie", "Veteran", "Elite", "Ascended"]

REGIONS = [
    dict(key="sakuraden", name="Sakuraden", theme="Anime Realm", genre="Ki",
         palette="cherry-blossom pink, neon cyan, ink black and gold"),
    dict(key="capeworth", name="Capeworth", theme="Heroes & Villains Realm", genre="Cape",
         palette="comic-book primaries (red, blue, yellow), halftone dots, bold ink outlines"),
    dict(key="toonvale", name="Toonvale", theme="Cartoon Realm", genre="Toon",
         palette="bright saturated cartoon colors with thick black outlines"),
    dict(key="pantheos", name="Pantheos", theme="Gods & Goddesses Realm", genre="Divine",
         palette="marble white, gold leaf, lapis blue, jade green and sunset red"),
    dict(key="respawn", name="Respawn Reach", theme="Video Game Realm", genre="Pixel",
         palette="8-bit primaries, neon arcade glow, CRT scanline feel"),
    dict(key="hollowmere", name="Hollowmere", theme="Cryptids & Monsters Realm", genre="Dread",
         palette="misty green, swamp brown, moonlight blue and campfire orange"),
    dict(key="marquee", name="The Midnight Marquee", theme="Horror Movie Realm (floating sky realm, post-game)", genre="Fright",
         palette="blood-moon red, midnight purple, old-film sepia and flickering projector white"),
]

# Each line: (line_name, kind, archetype_nod, [4 evolution methods], [5 stages of (name, types, look)])
# kind: "starter", "standard" or "paragon"
LINES = {
"sakuraden": [
 ("Kipkip", "starter", "spiky-haired martial artist who powers up with golden auras",
  ["Level 14", "Level 28", "Comeback: win a battle while it is under 10% HP (Lv 40+)", "Level 55 after the 'Limit Break' story chapter"],
  [("Kipkip", "Ki", "tiny monkey cub with a clear monkey muzzle and big round monkey ears, one soft flame-shaped tuft of fur on its head, oversized orange wristbands, curly tail, determined grin"),
   ("Kiyaru", "Ki", "lean young monkey with a clear monkey muzzle and round ears, orange training gi with crimson trim and a small pink sakura emblem on the chest, black belt with a gold knot, fur tuft swept BACK like a small flame (not upright spikes), wrapped fists"),
   ("Kaizenka", "Ki/Brawl", "muscular monkey fighter with a strong monkey muzzle and round ears, torn orange gi with crimson trim and sakura emblem, black belt with a gold knot, faint white aura, battle scar across the muzzle, longer swept-back flame-shaped mane of fur"),
   ("Goldenrai", "Ki/Brawl", "powered-up monkey with a monkey muzzle whose mane becomes a flame-shaped crimson-and-gold blaze sweeping BACKWARD like fire (not upright spikes), glowing amber eyes, crackling crimson-gold aura, orange gi with crimson trim"),
   ("Zenkaiyo", "Ki/Radiant", "ultimate monkey with a calm monkey muzzle and round ears, long flowing silver-blue glowing mane, black and gold robe with a pink sakura panel, prayer-bead necklace, translucent blue aura and floating sparks")]),
 ("Kunikit", "standard", "ninja with a sealed fox spirit and shadow clones",
  ["Level 16", "Level 30 at night", "Knows the move Clone Dance", "Walk 10,000 steps with it leading"],
  [("Kunikit", "Shadow", "one-tailed fox kit with a navy scarf and a toy throwing knife in its mouth, big ears"),
   ("Shinobix", "Shadow/Ki", "two-tailed fox in a navy ninja wrap and metal forehead plate, crouched on a scroll"),
   ("Kagetsune", "Shadow/Ki", "four-tailed fox ninja making a hand sign, two smoky shadow copies beside it"),
   ("Hakuretsu", "Shadow/Ki", "seven-tailed fox with red swirl markings, a spinning wind orb in its paw, torn cloak"),
   ("Kyubirai", "Shadow/Spirit", "colossal nine-tailed fox spirit wreathed in red-orange flame with sage-like eye markings")]),
 ("Mechakko", "standard", "giant-robot anime and combining super robots",
  ["Level 20", "Use a Core Drive", "Level up at the Neon Hangar", "Level up with another Metal-type in the party (they combine)"],
  [("Mechakko", "Metal", "small round robot cub with one antenna, glowing visor eye, stubby arms, white, pink and gold plating"),
   ("Pilodyne", "Metal/Volt", "bipedal robot with a tiny cockpit dome on its chest, shoulder fins, V-shaped head crest"),
   ("Frameheart", "Metal/Volt", "sleek mech with a glowing heart reactor, energy saber at its hip, folded thruster wings"),
   ("Titanframe", "Metal/Volt", "towering pink, white and gold battle mech with a giant drill arm and an energy cape"),
   ("Gattaigon", "Metal/Radiant", "huge combined super robot built from five vehicles, galaxy-pattern chest core, enormous drill sword")]),
 ("Mewlet", "standard", "transforming magical-girl heroines with moon wands",
  ["Max Bond", "Level 30 at night", "Use a Moon Locket", "Level 52 while holding a Star Brooch"],
  [("Mewlet", "Radiant", "soft lilac kitten with cream muzzle and paws, a small pink crescent with a tiny cyan star on its forehead (NOT a black cat, NOT a gold crescent), pink bow and bell, sparkly eyes"),
   ("Ribbonette", "Radiant/Mind", "lilac cat standing on hind legs with a sailor-collar ribbon and a tiny star wand, pink crescent-and-cyan-star forehead mark"),
   ("Lunastra", "Radiant/Mind", "elegant lilac cat in a ribbon dress with long pink twin-tail fur and a glowing moon tiara"),
   ("Prismheart", "Radiant/Mind", "lilac cat warrior with crystal wings, heart-shaped scepter, swirling ribbons and sparkles"),
   ("Seraphine", "Radiant/Gale", "celestial lilac cat goddess in a gown of light with a crescent halo and giant feathered wings")]),
 ("Fledgedge", "standard", "soul-reaping swordsmen with oversized blades",
  ["Level 18", "Land 30 critical hits", "Level up at the Spirit Gate at dusk", "Level 52"],
  [("Fledgedge", "Spirit", "fluffy black crow chick with a too-big samurai topknot, carrying a wooden sword"),
   ("Ravenin", "Spirit/Brawl", "wandering crow swordsman in a tattered black kimono and straw hat, katana at its side"),
   ("Kurozan", "Spirit/Brawl", "tall crow swordsman with a huge cleaver-like blade, white sash, glowing blue eyes"),
   ("Tsukikage", "Spirit/Brawl", "crow warrior with a cracked white bone mask, black flame wings, blade wrapped in spirit energy"),
   ("Soulrend", "Spirit/Shadow", "towering crow reaper in a long coat of black feathers holding two moonlit blades")]),
 ("Ottskip", "standard", "rubber-limbed pirate captain hunting a legendary treasure",
  ["Level 15", "Surf 5,000 steps", "Use a Strange Fruit", "Max Bond + Level 55"],
  [("Ottskip", "Tide", "baby sea otter in a small straw hat with a TEAL band and a sakura flower, hugging a shell like treasure"),
   ("Buccotter", "Tide/Brawl", "otter in an ink-black vest with gold trim and a pink sash, teal-banded straw hat, stretching one arm extra long"),
   ("Stretchcap", "Tide/Brawl", "pirate otter with rubbery stretched limbs, a small notch in one ear (no face scar), skull-and-bones sash"),
   ("Kaizotter", "Tide/Brawl", "otter captain with a long red coat draped on its shoulders, tricorn hat with a pink feather, ear notch, cutlass, wild grin"),
   ("Solbuccan", "Tide/Radiant", "warm golden-cream-furred laughing otter sun-spirit, swirling clouds, sun halo, glowing eyes, bouncy rubbery pose")]),
 ("Starbead", "paragon", "a wish-granting sky dragon born from seven blossom orbs",
  ["Level 30", "Level 45", "Collect all 7 Blossom Beads hidden in Sakuraden", "Level 70"],
  [("Starbead", "Ki", "pearly pink-and-cyan glass orb holding a small gold sakura blossom, a tiny jade-teal serpent curled within (no star, not orange)"),
   ("Wishwyrm", "Ki/Gale", "small jade-teal serpent dragon with long whiskers and cyan eyes, hugging its blossom orb"),
   ("Ryuuden", "Ki/Gale", "long jade-teal dragon coiling through pink clouds, gold antlers and bright cyan eyes"),
   ("Skycoil", "Ki/Gale", "enormous jade-teal sky dragon in storm clouds with seven pearly blossom orbs orbiting it"),
   ("Eternoryu", "Ki/Radiant", "colossal jade-and-gold eternal sky dragon with cyan eyes, seven glowing blossom orbs in a ring around it (plain white background, no sky backdrop)")]),
],
"capeworth": [
 ("Capup", "starter", "the caped flying strongman",
  ["Level 16", "Level 32", "Level up in daytime holding a Sun Crystal", "Level 55 with Hero alignment"],
  [("Capup", "Cape", "puppy with a red cape, shield emblem on its chest and a curl of fur on its forehead"),
   ("Valorpup", "Cape/Gale", "young dog flying fists-first with its cape billowing"),
   ("Steelhound", "Cape/Metal", "muscular hound with steel-blue fur, glowing heat-vision eyes, big chest emblem"),
   ("Skyguardian", "Cape/Gale", "heroic dog floating above a city in sunlight, cape torn from battle"),
   ("Omnihound", "Cape/Radiant", "godlike gold and blue hero dog radiating solar energy, emblem glowing like a star")]),
 ("Nightpip", "standard", "the dark-knight vigilante detective",
  ["Level 18 at night", "Use a Utility Belt", "Win 10 battles at night", "Level 50"],
  [("Nightpip", "Shadow", "tiny bat with pointed ear-cowl, little grey cape and a serious frown"),
   ("Gadgebat", "Shadow/Cape", "bat wearing a yellow utility belt, grappling hook in its claw, a yellow crescent-moon-and-star chest emblem (NO bat-shaped logo)"),
   ("Vigilbat", "Shadow/Cape", "armored bat in a black cowl and scalloped cape with glowing white eyes, crescent-moon-and-star chest emblem (NO bat-shaped logo)"),
   ("Cowlord", "Shadow/Metal", "heavy armored bat knight with gadget gauntlets and a rain-soaked cape"),
   ("Duskwarden", "Shadow/Cape", "giant mech-armored bat guardian perched on a gargoyle, a searchlight in the sky behind it showing a crescent moon and star (NO bat-shaped logo)")]),
 ("Webbit", "standard", "the friendly wall-crawling hero and his black-goo rival (branches by alignment)",
  ["Level 15", "Level 28", "Level 42: Hero alignment -> Amazarach, Villain alignment -> Symbiax", "Level 56"],
  [("Webbit", "Venom", "small red and blue spider with a solid red head, a yellow zigzag visor stripe and round glossy blue spider eyes (no web-line mask, no white lens eyes), sitting in a web"),
   ("Swingling", "Venom/Cape", "spider swinging on a web line, mask-like face pattern"),
   ("Arachnero", "Venom/Cape", "athletic spider hero with a red-blue web pattern, crouched on a wall"),
   ("Amazarach", "Venom/Radiant", "HERO PATH: spider hero in sleek red-gold armor with four mechanical legs"),
   ("Spectacurach", "Cape/Radiant", "HERO PATH: avatar of every spider hero, multiverse portals behind it")]),
 ("Gigglet", "standard", "the chaotic clown-prince villain and his jester partner",
  ["Level 20", "Inflict 25 status conditions", "Use a Wild Card", "Level 54 with Villain alignment"],
  [("Gigglet", "Mind", "hyena pup with a green tuft of fur, purple bow tie and a huge grin"),
   ("Cackleyena", "Mind/Venom", "hyena in a purple suit jacket holding a joy buzzer, pale face markings"),
   ("Jestrix", "Mind/Venom", "lanky hyena jester fanning out playing cards, red smile markings"),
   ("Harlequeen", "Mind/Venom", "chaotic hyena in red and black harlequin diamonds swinging a giant mallet"),
   ("Chaosjest", "Mind/Shadow", "towering hyena ringmaster of chaos, top hat, cards swirling, toxic green smoke")]),
 ("Pebblox", "standard", "a stone titan whose fist grows a new crystal for every realm it conquers",
  ["Level 22", "Level 36", "Hold Taleshards from 5 realms", "Level up holding all 6 Taleshards (one per realm)"],
  [("Pebblox", "Stone", "small purple rock creature with a smooth jaw and a rocky fist with one empty crystal hollow"),
   ("Gemfist", "Stone/Brawl", "rock golem whose rocky fist has two crystals growing out of it like a geode (no gold glove)"),
   ("Titanox", "Stone/Brawl", "massive purple stone brute, all stone with gold bands on wrists and ankles, four geode crystals growing from its fist"),
   ("Gauntlord", "Stone/Mind", "colossal stone titan with a crown of jagged crystal spikes (no horned helm), five crystals blazing from its rocky fist"),
   ("Infinitox", "Stone/Mind", "cosmic stone titan with six glowing crystal Taleshards growing from its raised rocky fist (no finger snap), crystal-spike crown, galaxy cape")]),
 ("Tinkerbeetle", "standard", "the genius in red-and-gold powered armor",
  ["Level 17", "Use an Arc Core", "Knows the move Repulse Beam", "Trade it (a 'tech upgrade')"],
  [("Tinkerbeetle", "Metal", "small beetle in welding goggles holding a wrench, sparks flying"),
   ("Rivetle", "Metal/Volt", "beetle in a clunky grey prototype armor shell with a glowing chest light"),
   ("Armorantle", "Metal/Volt", "sleek red and gold armored beetle with glowing palms and a chest reactor"),
   ("Repulsor", "Metal/Gale", "flying armored beetle with jet boots and shoulder missile pods"),
   ("Markomega", "Metal/Volt", "nanotech armored beetle with energy wings and a ring of floating drones")]),
 ("Cindrel", "paragon", "the psychic heroine consumed by a cosmic firebird",
  ["Level 30", "Level 45", "Max Bond while it knows a Mind move", "Level 70"],
  [("Cindrel", "Blaze", "small ember bird chick with a glowing red crest, eyes closed"),
   ("Pyrelet", "Blaze/Mind", "young firebird with a green-gold mask pattern and a telekinetic glow"),
   ("Mindflare", "Blaze/Mind", "elegant phoenix with wings of fire and debris floating around it"),
   ("Phoenixa", "Blaze/Mind", "huge golden phoenix with raptor-shaped flame wings and blazing white eyes"),
   ("Cosmiflare", "Blaze/Radiant", "cosmic phoenix of white and crimson fire with galaxies in its feathers")]),
],
"toonvale": [
 ("Squeakit", "starter", "rubber-hose cartoon mice through every era of animation",
  ["Level 15", "Level 30", "Use a Remaster Reel", "Max Bond + Level 55"],
  [("Squeakit", "Toon", "1930s black-and-white rubber-hose cartoon mouse with pie-cut eyes, a bow tie and patched overalls, film grain (an original mouse: NOT round black disc ears, NO white gloves, NO button shorts)"),
   ("Toonmouse", "Toon", "1940s technicolor cartoon mouse with a striped sailor shirt, a newsboy cap and big sneakers, bouncy squash-and-stretch pose (NOT red shorts, NOT yellow shoes, NO white gloves)"),
   ("Saturdaze", "Toon/Gale", "1990s Saturday-morning cartoon mouse in sneakers and a backwards cap, thick outlines, attitude"),
   ("Pixmouse", "Toon/Radiant", "modern 3D-animated-movie mouse with soft fur, huge shiny eyes and soft lighting"),
   ("Animagnus", "Toon/Radiant", "mouse whose body shifts between every animation style, film-reel cape, director's megaphone")]),
 ("Pupyote", "standard", "the scheming coyote who mail-orders gadgets to catch a speedy bird",
  ["Level 18", "Lose 10 battles with it in the party (it never gives up)", "Use a Mail-Order Crate", "Level 52"],
  [("Pupyote", "Toon", "scrawny coyote pup with a bandaged nose holding a fork and napkin"),
   ("Schemeote", "Toon/Metal", "coyote with blueprints and a lit dynamite stick, sly grin"),
   ("Rocketyote", "Toon/Metal", "coyote strapped to a backfiring rocket wearing roller skates and goggles"),
   ("Contraptor", "Toon/Metal", "coyote piloting a clanky catapult-mech built from crates stamped WACKO"),
   ("Supergeniote", "Toon/Mind", "coyote in a lab coat with a giant brain-dome helmet, gadgets orbiting, anvil hovering overhead")]),
 ("Spongelet", "standard", "the cheerful undersea sponge fry cook",
  ["Level 16", "Knows the move Bubble Blow", "Level up at Pineapple Reef", "Level 50"],
  [("Spongelet", "Tide", "tiny round lumpy sea sponge (rounded, NOT square) with big green eyes and a gap-toothed grin, bubbles around it"),
   ("Soakster", "Tide/Toon", "round sea sponge in a fry-cook paper hat and a striped apron holding a spatula (NO white shirt and red tie)"),
   ("Bubblebod", "Tide/Toon", "sponge in karate headgear blowing giant shaped bubbles"),
   ("Absorbo", "Tide/Toon", "huge waterlogged sponge giant with coral armor and a pineapple-shaped helmet"),
   ("Oceanspong", "Tide/Radiant", "majestic sponge king with a trident-spatula and jellyfish crown, waves around it")]),
 ("Snackpup", "standard", "the cowardly mystery-solving Great Dane",
  ["Feed it 10 Mystery Snacks", "Level 28 at night", "Level up in Hollowmere (it unmasks a monster)", "Level 52"],
  [("Snackpup", "Toon", "gangly grey-and-white harlequin Great Dane puppy with a bone-shaped tag on a green collar, nervous face (NOT brown with black spots, NO diamond tag)"),
   ("Mysterhound", "Toon/Mind", "lanky harlequin Great Dane holding a magnifying glass, knees knocking"),
   ("Sleuthane", "Toon/Spirit", "harlequin Great Dane detective in a deerstalker hat with a flashlight, a bedsheet ghost nearby"),
   ("Unmaskane", "Toon/Spirit", "brave harlequin Great Dane ripping a rubber mask off a fake ghost"),
   ("Mythdane", "Spirit/Toon", "legendary ghost-hunting harlequin Great Dane with a spectral glow and a giant-sandwich shield")]),
 ("Spinnip", "standard", "the hungry whirlwind-spinning devil",
  ["Level 18", "Level up in windy weather", "Use spinning moves 50 times", "Level 50"],
  [("Spinnip", "Gale", "stocky brown devil-imp with tiny horns, a huge mouth and drool"),
   ("Twisterdevil", "Gale/Brawl", "devil spinning into a mini tornado, legs blurred"),
   ("Whirlspin", "Gale/Brawl", "big-jawed devil inside a dust cyclone with debris flying"),
   ("Cyclonemaw", "Gale/Brawl", "tornado-shaped beast with a giant toothy mouth in its center"),
   ("Vortexx", "Gale/Toon", "grinning storm titan made of spinning cartoon wind lines, sucking up the landscape")]),
 ("Duckat", "standard", "the miserly money-swimming duck tycoon",
  ["Level 15", "Level up while you have 50,000 coins", "Use a Lucky Dime", "Level 50"],
  [("Duckat", "Metal", "duckling with a monocle and a tiny bowler hat holding one gold coin (NO round spectacles, NO top hat)"),
   ("Penniquack", "Metal/Gale", "duck in a green-and-gold checked waistcoat with a pocket watch and a coin purse, coins jingling (NO blue frock coat, NO spats, NO cane)"),
   ("Tycoonard", "Metal/Gale", "rich duck surfing a wave of gold coins on a silver tray"),
   ("Vaultduck", "Metal/Stone", "armored duck with a bank-vault door for a chest, stacks of gold"),
   ("Fortunquack", "Metal/Radiant", "golden duck emperor on a treasure-chest throne, coins raining down")]),
 ("Doodlet", "paragon", "a pencil sketch that comes to life as an animated dragon",
  ["Level 30", "Level 45", "Use a Golden Pencil", "Level 70"],
  [("Doodlet", "Toon", "rough pencil scribble of a baby dragon on paper with eraser smudges and stick wings"),
   ("Sketchwyrm", "Toon/Mind", "cleaner pencil-line dragon with construction lines and guide circles still visible"),
   ("Inkdrake", "Toon/Shadow", "fully inked black-line dragon with ink splatter drips and bold outlines"),
   ("Animadrake", "Toon/Blaze", "colored cel-shaded dragon breathing paint-colored fire, motion lines"),
   ("Magnumopus", "Toon/Radiant", "masterpiece dragon in a golden frame, painted in every art style, quill-feather wings")]),
],
"pantheos": [
 ("Bleatbolt", "starter", "thunder gods of many lands: sky father, hammer god, drum-beating storm spirit",
  ["Level 16", "Level 32 during a thunderstorm", "Use a Storm Hammer", "Level 55 on the Sky Bridge"],
  [("Bleatbolt", "Divine", "baby goat with lightning-bolt horns and a tiny storm cloud over its head"),
   ("Thundram", "Divine/Volt", "young ram with a red cape, crackling horns and a small hammer charm"),
   ("Stormhorn", "Divine/Volt", "mighty goat pulling a chariot, hammer-shaped horns, wild white beard"),
   ("Raikram", "Volt/Gale", "storm ram with a ring of thunder drums floating behind it, eagle-feather mane"),
   ("Allthunder", "Divine/Volt", "colossal sky-father goat with a lightning bolt, hammer and drum ring, golden laurel")]),
 ("Duatpup", "standard", "the jackal-headed guide of the dead (ancient Egypt)",
  ["Level 17 at dusk", "Level up inside the Great Pyramid", "Use a Feather of Truth", "Level 50"],
  [("Duatpup", "Spirit", "black jackal puppy with a gold collar and blue eyeliner markings"),
   ("Sandjackal", "Spirit/Stone", "jackal in a gold-striped headdress with an ankh charm"),
   ("Embalmor", "Spirit/Divine", "tall jackal priest wrapped in linen strips holding a crook and flail"),
   ("Anubix", "Spirit/Divine", "regal jackal guardian in gold armor holding golden scales"),
   ("Scalesoul", "Spirit/Divine", "towering judge of souls weighing a heart against a feather under a starry desert sky")]),
 ("Hootlet", "standard", "the owl of the goddess of wisdom and strategy (ancient Greece)",
  ["Level 16", "Win 20 battles", "Use an Olive Branch", "Max Bond + Level 52"],
  [("Hootlet", "Mind", "round grey owlet wearing a tiny bronze helmet"),
   ("Strateowl", "Mind/Metal", "owl holding a scroll and a spear-quill, olive-leaf crown"),
   ("Aegowl", "Mind/Metal", "warrior owl with a round shield bearing a snake-haired face emblem"),
   ("Wisdomhelm", "Mind/Metal", "armored owl general in a crested bronze helm with spear and battle plans"),
   ("Palladion", "Mind/Divine", "giant marble-and-gold owl guardian statue with shield and olive branches, glowing wise eyes")]),
 ("Mochibun", "standard", "the jade rabbit who makes the elixir on the moon (Chinese legend)",
  ["Max Bond", "Level 30 at night", "Use an Elixir Peach", "Level 52 under a full moon"],
  [("Mochibun", "Radiant", "white rabbit with jade-green ear tips holding a tiny mortar"),
   ("Mortarabbit", "Radiant/Mind", "rabbit pounding a glowing mortar and pestle, moon-shaped tail"),
   ("Jadehare", "Radiant/Mind", "elegant jade-white hare in silk robes with flowing sleeves and floating herbs"),
   ("Lunarch", "Radiant/Divine", "moon-palace hare with cinnamon-tree branches and a crescent staff"),
   ("Moonelixa", "Radiant/Divine", "celestial hare riding a crescent moon with a glowing elixir and silk streamers")]),
 ("Gleipup", "standard", "the giant chained wolf of the end of the world (Norse)",
  ["Level 18", "Level up in a blizzard", "Faint 3 times, then win a battle (it breaks its chains)", "Level 54"],
  [("Gleipup", "Frost", "grey wolf pup with a thin broken silk ribbon around its neck"),
   ("Chainfang", "Frost/Shadow", "wolf straining against glowing chains, frosty breath"),
   ("Fenrisk", "Frost/Shadow", "massive wolf with ice-crusted fur and broken chain links dangling"),
   ("Ragnarow", "Frost/Shadow", "giant wolf howling at a darkened sun, jaws dripping frost"),
   ("Worldmaw", "Frost/Divine", "world-sized wolf with starry fur and shattered chains, jaws stretching earth to sky")]),
 ("Fawnling", "standard", "the antlered lord of the wild forest (Celtic)",
  ["Level 15", "Walk 8,000 steps with it leading", "Level up at the Sacred Oak at dawn", "Level 50"],
  [("Fawnling", "Verdant", "spotted fawn with tiny glowing antler nubs and moss on its back"),
   ("Antlerkin", "Verdant/Divine", "young stag with ivy-wrapped antlers and a gold torc necklace"),
   ("Grovestag", "Verdant/Divine", "stag with tree-branch antlers full of birds and leaves"),
   ("Wildking", "Verdant/Divine", "upright horned forest lord in a cloak of leaves holding a golden torc"),
   ("Cernunnox", "Verdant/Divine", "ancient god-stag whose antlers form a forest canopy with animals sheltering beneath")]),
 ("Quetzlet", "paragon", "the feathered serpent of the Mesoamerican skies",
  ["Level 30", "Level 45", "Level up at dawn atop the Sun Pyramid", "Level 70"],
  [("Quetzlet", "Gale", "small green serpent with a tuft of long quetzal feathers, curled in a jade egg"),
   ("Plumeserp", "Gale/Divine", "winged serpent with emerald and red feathers and stepped-pyramid patterns on its scales"),
   ("Featherwyrm", "Gale/Divine", "long feathered serpent dragon coiled around a carved temple pillar"),
   ("Sunserpent", "Gale/Blaze", "giant feathered serpent with a sun disk behind its head and wind spirals"),
   ("Quetzalcoron", "Gale/Divine", "colossal rainbow-feathered sky serpent wrapped around the sun, gold and jade ornaments")]),
],
"respawn": [
 ("Shroomy", "starter", "the jumping hero who grows with every power-up",
  ["Use a Grow Shroom (Lv 15+)", "Use a Flame Bloom (Lv 30+)", "Use an Invinci-Star (Lv 42+)", "Use a Hero Leaf (Lv 55+)"],
  [("Shroomy", "Pixel", "small red-capped mushroom sprite with white spots, bushy mustache and tiny overalls"),
   ("Jumpcap", "Pixel/Brawl", "taller mushroom in blue overalls mid-jump with a fist raised"),
   ("Flarecap", "Pixel/Blaze", "white and red mushroom tossing a bouncing fireball"),
   ("Starcap", "Pixel/Radiant", "rainbow-flashing invincible mushroom surrounded by star sparkles"),
   ("Legendcap", "Pixel/Radiant", "giant mushroom hero with a cape, striped raccoon-like tail and a golden crown cap")]),
 ("Rollpip", "standard", "the blue speedster who collects golden rings",
  ["Walk 3,000 steps with it leading", "Level 30", "Win 10 battles in 3 turns or fewer", "Level up holding 50 Gold Rings"],
  [("Rollpip", "Gale", "small blue pangolin with red sneakers, half curled into a ball"),
   ("Dashadillo", "Gale/Volt", "pangolin sprinting with speed lines and spiky blue scales"),
   ("Spindash", "Gale/Volt", "pangolin spinning as a bladed blue ball with a shockwave ring"),
   ("Boostgolin", "Gale/Volt", "sleek blue pangolin with jet sneakers and a trail of golden rings"),
   ("Hyperolin", "Gale/Radiant", "glowing golden pangolin with swept-up spikes and seven gems orbiting")]),
 ("Questlet", "standard", "the green-capped sword-and-shield adventurer and his fairy",
  ["Level 16", "Open 20 treasure chests", "Clear the Lag Temple dungeon", "Use an Ancient Blade (Lv 50+)"],
  [("Questlet", "Verdant", "little green gecko in a pointed green cap with a wooden sword and a fairy light hovering by it"),
   ("Wanderko", "Verdant/Metal", "gecko in a green tunic carrying a shield and bow"),
   ("Bladesong", "Verdant/Metal", "gecko knight drawing a glowing sacred sword, a small flute on its belt"),
   ("Keeperko", "Metal/Radiant", "armored gecko hero with a bird-crest shield and three golden triangles glowing on its hand"),
   ("Courageko", "Metal/Radiant", "legendary gecko champion riding a lizard steed, glowing sword raised, golden relic above")]),
 ("Pixcube", "standard", "the block-building survival world",
  ["Level 15", "Level up in the Deep Mine", "Level up holding 64 Ore Blocks", "Level 50"],
  [("Pixcube", "Stone", "tiny cube creature made of a grass-topped dirt block with square eyes"),
   ("Blockbuddy", "Stone/Pixel", "cube creature with a pickaxe arm and stone texture"),
   ("Cubolem", "Stone/Pixel", "blocky iron golem holding a single flower"),
   ("Craftitan", "Stone/Metal", "huge blocky titan of blue diamond-ore blocks with a crafting-table chest"),
   ("Bedrockon", "Stone/Pixel", "colossal world-cube of bedrock and glowing ore with lava cracks and pixel trees on its shoulders")]),
 ("Chompip", "standard", "the maze-running pellet eater and its ghosts",
  ["Feed it 100 berries", "Level 30 at night", "Use a Power Pellet", "Level 52"],
  [("Chompip", "Pixel", "round yellow pixel creature with a big wedge-shaped chomping mouth"),
   ("Mazemaw", "Pixel/Shadow", "yellow chomper with a little ghost following it and a maze pattern on its belly"),
   ("Pelletron", "Pixel/Spirit", "chomper glowing blue with power while scared pixel ghosts orbit it"),
   ("Ghostgobbler", "Pixel/Spirit", "huge chomper with four colorful ghost tails"),
   ("Arcadivore", "Pixel/Spirit", "giant arcade-cabinet monster with a chomping screen mouth and joystick antennae")]),
 ("Quadlet", "standard", "the falling-block puzzle game",
  ["Level 15", "Score 10,000 in the Stack Attack minigame", "Trade it", "Level 50"],
  [("Quadlet", "Pixel", "T-shaped creature made of four blocks with pixel eyes"),
   ("Stackit", "Pixel/Mind", "creature made of stacked colorful four-block pieces"),
   ("Lineclear", "Pixel/Mind", "block-stack creature with one flashing row about to clear"),
   ("Combotron", "Pixel/Mind", "tall tower of blocks with floating combo-multiplier numbers"),
   ("Tetramax", "Pixel/Volt", "huge puzzle-grid giant with flashing lines, music notes and a crown of falling blocks")]),
 ("Bitling", "paragon", "the final-boss dragon that gains better graphics every console generation",
  ["Level 30", "Level 45", "Use a Render Core", "Level 70"],
  [("Bitling", "Pixel", "extremely blocky 8-bit baby dragon with only 4 colors and chunky pixels"),
   ("Bytewyrm", "Pixel/Blaze", "16-bit dragon with more colors and detail and small wings"),
   ("Polydrake", "Pixel/Blaze", "low-poly 3D-style dragon made of flat triangular facets"),
   ("Raytrake", "Pixel/Blaze", "high-definition sleek dragon with shiny reflections and glow"),
   ("Maxrez", "Pixel/Radiant", "ultra-detailed final-boss dragon with a giant health bar floating above it")]),
],
"hollowmere": [
 ("Footling", "starter", "the big-footed ape of the deep woods and its snowy mountain cousin",
  ["Level 16", "Level 32", "Level up on Frostpeak (snowy mountain)", "Level 55 after the 'Last Sighting' story chapter"],
  [("Footling", "Dread", "small shaggy brown ape-child with huge feet and pine needles in its fur"),
   ("Shagfoot", "Dread/Brawl", "lanky hairy forest ape caught mid-stride like a blurry photo"),
   ("Sasquatchet", "Dread/Brawl", "big muscular forest giant carrying a log, footprint trail behind it"),
   ("Yetimount", "Frost/Dread", "white-furred mountain ape with icicle claws and snowy breath"),
   ("Gigantopith", "Stone/Dread", "colossal ancient ape with mossy boulder shoulders and trees growing from its back")]),
 ("Ripplet", "standard", "the long-necked monster of the Scottish loch",
  ["Level 15", "Level up in fog", "Level up in Loch Morrow at night", "Level 52"],
  [("Ripplet", "Tide", "baby long-necked lake reptile peeking out of water with round flippers"),
   ("Lochling", "Tide/Dread", "green plesiosaur with a tartan-patterned fin"),
   ("Nessaur", "Tide/Dread", "long-necked lake monster with humps showing above the water"),
   ("Plesiosovran", "Tide/Dread", "huge dark lake monster rising from fog with glowing eyes"),
   ("Lochleviath", "Tide/Dread", "ancient lake leviathan with castle ruins on its back, wrapped in mist")]),
 ("Mothlet", "standard", "the red-eyed winged omen of the bridge",
  ["Level 15", "Level up at night near a street lamp", "Level up on the Silver Bridge", "Level 50"],
  [("Mothlet", "Gale", "fuzzy grey moth larva with two glowing red dots for eyes"),
   ("Glowmoth", "Gale/Dread", "dusty-winged moth drawn to a lamp"),
   ("Pleasantwing", "Gale/Dread", "tall humanoid moth with folded wings and red eyes standing on a bridge"),
   ("Mothmaw", "Gale/Dread", "giant dark winged figure with huge glowing red eyes"),
   ("Omenmoth", "Gale/Mind", "colossal prophecy moth with wings patterned with eyes and stars, red light beams")]),
 ("Chupip", "standard", "the spiny goat-sucker of the countryside",
  ["Level 17", "Drain 1,000 HP total with draining moves", "Level 34 at night", "Level 52"],
  [("Chupip", "Venom", "small spiny lizard-dog pup with big red eyes"),
   ("Spinechupa", "Venom/Shadow", "hairless grey creature with quills along its back and fangs"),
   ("Chupacabrix", "Venom/Shadow", "kangaroo-like hopping cryptid with a spiked back and glowing eyes"),
   ("Barbfiend", "Venom/Shadow", "larger spike-backed beast with dripping venomous barbs"),
   ("Nightchupa", "Venom/Dread", "huge alpha cryptid under a red moon with glowing spines and fangs")]),
 ("Stitchit", "standard", "the stitched-together creature brought to life by lightning",
  ["Level up during a thunderstorm", "Level 30", "Use a Lightning Rod", "Level 52 at the Castle Lab"],
  [("Stitchit", "Volt", "small patchwork doll creature with stitches and two neck bolts"),
   ("Boltneck", "Volt/Stone", "green patchwork golem kid with a flat head and sparking bolts"),
   ("Patchlem", "Volt/Stone", "tall stitched giant in a too-small coat, arms held forward"),
   ("Reanimator", "Volt/Dread", "hulking creature crackling with lab lightning and dragging chains"),
   ("Prometheon", "Volt/Dread", "towering electrified giant with a storm crown, sad thoughtful face, lab machines fused to its body")]),
 ("Hoofkit", "standard", "the winged devil of the pine barrens, the 13th child",
  ["Level 16", "Level up in the Pine Barrens at night", "Win 13 battles in a row", "Level 50"],
  [("Hoofkit", "Blaze", "small hooved creature with bat wings and a goat-like face"),
   ("Pinewing", "Blaze/Dread", "flying horse-headed creature with leathery wings, pine forest behind"),
   ("Leedsfiend", "Blaze/Dread", "taller screeching devil-beast with a forked tail and glowing eyes"),
   ("Barrenshade", "Blaze/Dread", "big winged hooved cryptid with flames from its nostrils"),
   ("Infernohorn", "Blaze/Dread", "giant horned beast of the pine barrens with flaming wings")]),
 ("Kaijuvi", "paragon", "the atomic-breathing king of giant monsters",
  ["Level 30", "Level 45", "Use an Atomic Core", "Level 70"],
  [("Kaijuvi", "Stone", "baby grey lizard with tiny dorsal spikes and an oversized head"),
   ("Lizaurus", "Stone/Blaze", "upright reptile with jagged spines glowing blue"),
   ("Megasaur", "Stone/Blaze", "tall giant-monster lizard with radiation-blue dorsal plates"),
   ("Atomaw", "Stone/Blaze", "giant monster breathing a blue atomic beam over city ruins"),
   ("Kaijuggernaut", "Stone/Dread", "colossal king of monsters with red-glowing spines and magma cracks")]),
],
"marquee": [
 ("Campcub", "standard", "the masked slasher of the summer-camp lake who always comes back for a sequel",
  ["Level 18", "Level up at Camp Blackwater lake", "Faint 5 times (it always comes back)", "Level 55 on a Friday night"],
  [("Campcub", "Fright", "tiny black bear cub with a cracked white goalie mask pushed up on its head, faded camp T-shirt"),
   ("Lakelurk", "Fright/Tide", "dripping-wet bear rising out of a dark lake, goalie mask pulled down, holding a broken oar"),
   ("Grizzlemask", "Fright/Brawl", "hulking bear in a torn work jacket and goalie mask, carrying a camp lantern"),
   ("Unstoppabear", "Fright/Brawl", "huge masked bear wrapped in broken chains, walking slowly and never stopping"),
   ("Sequelbear", "Fright/Spirit", "towering ghostly masked bear glowing green, roman numerals like 'PART VII' floating around it")]),
 ("Napcoon", "standard", "the dream stalker in a striped sweater with a clawed glove",
  ["Level 16", "Level up while another party member is asleep", "Level 34 at midnight", "Use a Broken Music Box"],
  [("Napcoon", "Fright", "sleepy raccoon kit in a red-and-green striped sweater, one paw with long metal claw-tips"),
   ("Dozeclaw", "Fright/Mind", "raccoon in a battered brown hat and striped sweater, scraping its claw glove along a wall"),
   ("Nightmaroon", "Fright/Mind", "tall thin raccoon stepping out of a swirling dream cloud, glowing claw glove"),
   ("Dreamslash", "Fright/Shadow", "giant raccoon whose body melts into a nightmare of stairs and doors, grinning"),
   ("Slumberfiend", "Fright/Shadow", "colossal dream-lord raccoon looming over a sleeping town, claws like crescent moons")]),
 ("Dollypop", "standard", "the possessed toy doll that turns on its owner",
  ["Level 15", "LOW Bond: level up when it is unhappy with you", "Level 32 at midnight", "Level 52 inside the Dollhouse Manor"],
  [("Dollypop", "Fright", "cute little rag doll with button eyes, freckles and red yarn hair, a tiny smile"),
   ("Cracklette", "Fright/Toon", "porcelain doll with a hairline crack across its face and a lopsided grin"),
   ("Porcelurk", "Fright/Spirit", "tall porcelain doll in a frilly dress with glowing eyes and a music-box key in its back"),
   ("Marionix", "Fright/Spirit", "life-size puppet doll dangling from ghostly strings, head tilted"),
   ("Dollmother", "Fright/Spirit", "giant doll queen in a dollhouse-shaped dress, smaller dolls peeking from its windows")]),
 ("Croakle", "standard", "the grinning sewer clown with red balloons",
  ["Level 15", "Level up holding 3 Red Balloons", "Level up at the Carnival of Grins at night", "Level 54 after 27 in-game days"],
  [("Croakle", "Fright", "small green frog with a red clown nose and a white ruffled collar"),
   ("Balloonatic", "Fright/Gale", "frog clown floating up holding a bunch of red balloons, silver suit"),
   ("Grinmire", "Fright/Venom", "clown frog peeking out of a storm drain with an enormous toothy grin"),
   ("Carnivoad", "Fright/Venom", "big circus clown toad in a baggy silver suit with orange pom-poms and yellow eyes"),
   ("Bigtopor", "Fright/Shadow", "giant clown toad whose body is a striped circus tent, glowing eyes in the dark entrance, balloons everywhere")]),
 ("Fuzzlet", "standard", "the long-haired ghost who crawls out of a cursed TV",
  ["Level 16", "Level up next to the Old Well", "Use a Cursed Tape, then wait 7 in-game days", "Level 52"],
  [("Fuzzlet", "Fright", "tiny ghost jellyfish made of TV static with a few strands of long black hair"),
   ("Wellwisp", "Fright/Tide", "pale jellyfish ghost rising from an old stone well, long wet black hair hiding its face"),
   ("Tapehaunt", "Fright/Spirit", "ghost with hair-like tentacles tangled with old videotape ribbon"),
   ("Screencrawl", "Fright/Volt", "long-haired ghost crawling halfway out of a boxy old TV screen, static flickering"),
   ("Broadcurse", "Fright/Volt", "giant ghost made of a hundred flickering TV screens, black hair flowing between them")]),
 ("Sawlet", "standard", "the masked chainsaw maniac of the lonely farmhouse (spooky, not gory)",
  ["Level 17", "Level up at the Old Farmhouse", "Use the move Rev Up 30 times", "Level 50"],
  [("Sawlet", "Fright", "piglet with a patched leather face mask and tiny buzzing saw-tooth tusks"),
   ("Revhog", "Fright/Metal", "boar in a butcher's apron with rumbling motor-tusks and smoke puffs"),
   ("Chainsnout", "Fright/Metal", "big boar with chain-saw-blade tusks spinning, stomping through a cornfield"),
   ("Leatherhide", "Fright/Metal", "hulking masked boar spinning in a circle at sunset waving its motor-tusks"),
   ("Sawtusk", "Fright/Metal", "colossal iron boar tyrant with engine smokestacks on its back and roaring saw-tusks")]),
 ("Tickit", "standard", "the puzzle-trap puppet who wants to play a game",
  ["Solve 5 trap puzzles in The Puzzle Works", "Level 30", "Use a Rusty Key", "Level 52"],
  [("Tickit", "Fright", "wind-up toy hamster with red spiral cheeks and a white face, riding a tiny tricycle"),
   ("Gearsqueak", "Fright/Metal", "clockwork hamster running in a rusty wheel full of gears and locks"),
   ("Trapwheel", "Fright/Metal", "hamster puppet inside a giant spinning cage of gears and keys"),
   ("Puzzlecage", "Fright/Mind", "tall puppet with a cage for a body holding a tape recorder, puzzle pieces floating"),
   ("Gamewright", "Fright/Mind", "giant puppet game-master in a red cloak sitting on a throne of traps and timers")]),
 ("Dialhoot", "standard", "the ghost-masked phone caller who asks your favorite scary movie",
  ["Level 15", "Get 10 phone calls with it in the party", "Win on the very first turn 10 times (a surprise attack)", "Level 50"],
  [("Dialhoot", "Fright", "owl chick with a long drooping white ghost-face and a curly old phone cord tail"),
   ("Ringeye", "Fright/Gale", "owl in a black hooded cloak holding a ringing phone"),
   ("Shriekmask", "Fright/Gale", "tall owl with a long melting-scream white face, cloak flaring"),
   ("Phantomcaller", "Fright/Shadow", "shadowy owl stalker with glowing scream-face mask and phone wires for feathers"),
   ("Lastcall", "Fright/Shadow", "giant cloaked owl whose wings are filled with ringing phones and screaming white masks")]),
 ("Creaklet", "standard", "the haunted house and its poltergeists",
  ["Level 16", "Level up with 3 Spirit types in the party", "Level 34 at midnight", "Level 52"],
  [("Creaklet", "Fright", "tiny haunted doghouse creature with glowing window-eyes and a creaky door mouth"),
   ("Spookshack", "Fright/Stone", "small crooked cabin on chicken-like legs, ghostly lights inside"),
   ("Hauntstead", "Fright/Spirit", "old farmhouse creature with floating furniture orbiting it, screaming windows"),
   ("Poltermanor", "Fright/Spirit", "big Victorian mansion monster with a staircase tongue and flickering chandeliers"),
   ("Mansionmaw", "Fright/Spirit", "colossal living mansion on a hill under a red moon, every window an eye")]),
 ("Shamblebun", "standard", "the shambling zombie horde that keeps growing",
  ["Level 15", "Level up with another Shamblebun-line in the party (the horde grows)", "Level up in Deadmart Mall", "Level 52"],
  [("Shamblebun", "Fright", "single green zombie bunny with a stitched ear, arms out, slow walk"),
   ("Hordelings", "Fright/Venom", "three zombie bunnies shuffling together in a group"),
   ("Swarmbun", "Fright/Venom", "crowd of six zombie bunnies climbing over each other"),
   ("Mallhorde", "Fright/Venom", "zombie bunny horde riding a rolling shopping cart, mall signs behind them"),
   ("Apocalypsebun", "Fright/Venom", "giant zombie bunny made of hundreds of tiny zombie bunnies, ruined city behind it")]),
 ("Huskling", "standard", "the shape-copying thing from the frozen research base",
  ["Level 18 in snow", "Level up holding a Mimic Seed", "Level up at the Arctic Outpost set", "Level 50"],
  [("Huskling", "Fright", "fluffy husky puppy with one odd-looking eye and a tendril for a tongue"),
   ("Mimicur", "Fright/Frost", "husky whose face splits open into flower-like petals"),
   ("Splitwolf", "Fright/Frost", "wolf-shape with extra legs and tendrils sprouting, half-copying a nearby creature"),
   ("Thingamajig", "Fright/Frost", "lumpy shapeshifter blob with parts of many animals"),
   ("Assimilatrix", "Fright/Mind", "giant shapeshifting horror that copies whatever it faces, frozen base in the background")]),
 ("Jackolette", "standard", "the pumpkin-headed stalker of the haunted harvest and the headless rider",
  ["Level 15", "Level up in the Cornfield at dusk", "Use a Jack-o'-Lantern Candle", "Level 50 on Halloween night (Oct 31 in-game)"],
  [("Jackolette", "Fright", "small pumpkin creature with a carved grin and a candle glowing inside"),
   ("Gourdghast", "Fright/Verdant", "pumpkin-headed scarecrow with straw hands and a tattered coat"),
   ("Cornstalker", "Fright/Verdant", "tall pumpkin creature creeping through a cornfield, vines for arms"),
   ("Hollowhead", "Fright/Blaze", "headless rider on a dark horse holding up a flaming jack-o'-lantern"),
   ("Harvest King", "Fright/Blaze", "giant pumpkin king in a crown of autumn leaves, crows and lanterns around it")]),
 ("Finlet", "paragon", "the giant shark from the summer beach movie, now swimming through storm clouds",
  ["Level 30", "Level 45", "Level up during a thunderstorm in the sky", "Level 70"],
  [("Finlet", "Fright", "tiny grey shark pup with a giant dorsal fin, peeking out of a cloud"),
   ("Stormfin", "Fright/Gale", "young shark swimming through rain clouds, just its fin showing"),
   ("Cloudjaw", "Fright/Gale", "great white shark leaping out of clouds with its huge jaws open"),
   ("Voltjaw", "Fright/Volt", "giant shark crackling with lightning in a swirling storm"),
   ("Skymegalodon", "Fright/Volt", "colossal ancient megalodon circling the floating realm, storm swirling, eyes glowing red")]),
],
}

# Extra branch stages (villain path for Webbit)
BRANCHES = {
    "Webbit": [
        ("Symbiax", "Venom/Shadow", "VILLAIN PATH: spider covered in glossy black living goo with clusters of glowing red slit eyes, small mandibles and jagged red crack lines (no big fanged grin, no long tongue)"),
        ("Voidmaw", "Venom/Shadow", "VILLAIN PATH: hulking black goo-spider monster with tendrils and many glowing red eye clusters, red crack lines (no fanged grins, no tongue)"),
    ]
}

# Sovereigns (legendaries): base form + Awakened form
SOVEREIGNS = {
"sakuraden": [
 ("Shoukai", "Ki/Radiant", "The Protagonist", "winged white lion with a flowing red scarf, glowing chest emblem and spiky golden mane",
  "True Ending Form", "mane becomes a sun crown and the scarf turns into wings of flame"),
 ("Maouryn", "Shadow/Ki", "The Demon Lord", "horned shadow emperor beast in a tattered royal cape with crimson eyes and a floating dark crown",
  "Final Boss Form", "giant multi-armed silhouette in cracked armor leaking violet light")],
"capeworth": [
 ("Aegisor", "Cape/Radiant", "The Ultimate Hero", "golden armored lion-knight statue come to life with a shield emblem chest and cape of light",
  "Crisis Form", "cape becomes a field of stars and the shield splits into orbiting plates"),
 ("Malefax", "Cape/Shadow", "The Ultimate Villain", "iron-masked armored overlord in a green hooded cloak with sorcery glowing in its gauntlets",
  "Doomsday Form", "mask cracked, a throne of dark energy rising behind it")],
"toonvale": [
 ("Inkara", "Toon/Radiant", "The Pen", "great inkwell serpent with a fountain-pen nib for a head, drawing rainbow lines in the air",
  "Final Cut Form", "body ringed by a glowing animation-cel halo and film strips"),
 ("Erazor", "Toon/Shadow", "The Eraser", "giant pink and grey rubber eraser beast, everything behind it erased to blank white, crumbs swirling",
  "Delete Form", "body becomes a hollow white void drawn only as an outline")],
"pantheos": [
 ("Solarchon", "Blaze/Divine", "Sun Above", "radiant sun-disk falcon-lion with a halo of rays, golden mask and bronze mirror",
  "Eclipse Form", "sun covered by a black disc with a wild corona of flame"),
 ("Nyxarion", "Shadow/Divine", "Night Below", "star-veiled moth-serpent goddess of night with crescent horns and a cloak of stars",
  "Eclipse Form", "the night sky opens into a full galaxy behind her")],
"respawn": [
 ("Respawnix", "Blaze/Pixel", "The Extra Life", "phoenix made of green and gold pixels trailing extra-life heart icons",
  "New Game+ Form", "rainbow pixel wings and a crown, counters spinning"),
 ("Nullcrash", "Pixel/Shadow", "The Fatal Error", "corrupted data kraken with missing-texture checkerboard skin and tentacles of glitched code",
  "Blue Screen Form", "body breaks into scrambled floating squares over a blue error screen")],
"hollowmere": [
 ("Sanguinar", "Dread/Shadow", "The Count", "vampire bat-lord in a high-collared cape with crimson eyes, castle silhouette behind",
  "Blood Moon Form", "huge red moon behind it, wings made of a swarm of bats"),
 ("Cthaloth", "Dread/Tide", "The Dreamer in the Deep", "tentacled winged sea horror with an octopus head rising from a sunken city",
  "Dreaming Form", "cosmic tentacles reaching from a starry void")],
"marquee": [
 ("Lastlight", "Radiant/Fright", "The Final Girl", "brave doe-like guardian with a lantern hanging from its antlers, torn jacket, determined eyes",
  "Sunrise Form", "dawn breaks behind it and the lantern becomes a blazing sun"),
 ("Bogeyreign", "Fright/Shadow", "The Boogeyman", "tall faceless shadow with long arms, wearing a mask that keeps changing, stepping out from under a bed",
  "Every Mask Form", "a huge cloak covered in hundreds of different scary masks")],
}

ORIGIN = ("Quillion", "Radiant/Mind", "The First Storyteller",
          "great feathered serpent-bird made of book pages and ink, a giant quill as its crest, seven colored tail feathers (one per realm)",
          "Epilogue Form", "pages unfold into vast wings showing scenes from all seven realms")

STYLE = ("Detailed pixel art battle sprite in the style of a Game Boy Advance / DS era monster-collecting RPG. "
         "ORIGINAL creature design, not a copy of any existing character. Rich but limited palette (up to about 30 colors), "
         "crisp dark outline, 3-4 step shading, plain white background, no text, no border.")


def build():
    rows = []
    dex = 0
    for reg in REGIONS:
        for (lname, kind, nod, evos, stages) in LINES[reg["key"]]:
            branch = BRANCHES.get(lname, [])
            for i, (name, types, look) in enumerate(stages):
                dex += 1
                rows.append(dict(dex=dex, region=reg["name"], line=lname, kind=kind, stage=f"{i+1} {STAGES[i]}",
                                 name=name, types=types, evolves_next=(evos[i] if i < 4 else "-"),
                                 look=look, nod=nod))
            for j, (name, types, look) in enumerate(branch):
                dex += 1
                rows.append(dict(dex=dex, region=reg["name"], line=lname, kind=kind, stage=f"{4+j} {STAGES[3+j]} (branch)",
                                 name=name, types=types, evolves_next=(evos[3] if j == 0 else "-"),
                                 look=look, nod=nod))
        for (name, types, title, look, aw_name, aw_look) in SOVEREIGNS[reg["key"]]:
            dex += 1
            rows.append(dict(dex=dex, region=reg["name"], line=name, kind="sovereign", stage="Sovereign",
                             name=name, types=types, evolves_next="Awaken via Pact (see design doc)",
                             look=look, nod=title))
            rows.append(dict(dex=f"{dex}-A", region=reg["name"], line=name, kind="sovereign", stage="Awakened",
                             name=f"{name} ({aw_name})", types=types, evolves_next="-",
                             look=aw_look + f" (awakened form of: {look})", nod=title))
    dex += 1
    n, t, title, look, aw, awl = ORIGIN
    origin_dex = dex
    rows.append(dict(dex=dex, region="All Realms", line=n, kind="origin", stage="Origin", name=n, types=t,
                     evolves_next="Awaken after Pacts with all 14 Sovereigns", look=look, nod=title))
    rows.append(dict(dex=f"{dex}-A", region="All Realms", line=n, kind="origin", stage="Awakened",
                     name=f"{n} ({aw})", types=t, evolves_next="-", look=awl + f" (awakened form of: {look})", nod=title))
    # ---- expansion families (added 2026-11-28): numbered after everything above ----
    for reg in REGIONS:
        for f in EXPANSION.get(reg["key"], []):
            st, evos, sp, forms = f["stages"], f["evos"], f.get("split"), f.get("forms", [])
            for i, (name, types, look) in enumerate(st):
                dex += 1
                if forms:
                    nxt = "Several evolutions: " + "; ".join(f"{m} -> {fn}" for (m, fn, *_) in forms)
                elif i < len(st) - 1:
                    nxt = evos[i] + (f" (or {sp['method']} -> {sp['stages'][0][0]})" if sp and sp["at"] == i else "")
                else:
                    nxt = "-"
                rows.append(dict(dex=dex, region=reg["name"], line=f["line"], kind="standard", stage=f"{i+1} {STAGES[i]}",
                                 name=name, types=types, evolves_next=nxt, look=look, nod=f["nod"], family="new"))
            if sp:
                for j, (name, types, look) in enumerate(sp["stages"]):
                    dex += 1
                    k = sp["at"] + 1 + j
                    main_evo = evos[k] if k < len(evos) else "Level 50"
                    nxt = (sp.get("evos", [])[j] if j < len(sp["stages"]) - 1 and j < len(sp.get("evos", [])) else
                           (main_evo if j < len(sp["stages"]) - 1 else "-"))
                    rows.append(dict(dex=dex, region=reg["name"], line=f["line"], kind="standard", stage=f"{k+1} {STAGES[k]} (branch)",
                                     name=name, types=types, evolves_next=nxt, look="SPLIT PATH: " + look, nod=f["nod"], family="new"))
            for fm in forms:
                (m, name, types, look) = fm[:4]
                fin = fm[4] if len(fm) > 4 else None  # optional final stage: (method, name, types, look)
                dex += 1
                rows.append(dict(dex=dex, region=reg["name"], line=f["line"], kind="standard", stage="2 Rookie (form)",
                                 name=name, types=types, evolves_next=(fin[0] if fin else "-"), look=look, nod=f["nod"], family="new"))
                if fin:
                    dex += 1
                    rows.append(dict(dex=dex, region=reg["name"], line=f["line"], kind="standard", stage="3 Veteran (form)",
                                     name=fin[1], types=fin[2], evolves_next="-", look=fin[3], nod=f["nod"], family="new"))
    # ---- late additions (added 2026-11-29): numbered after everything above ----
    for reg in REGIONS:
        for f in LATE.get(reg["key"], []):
            st, evos, finals = f["stages"], f["evos"], f.get("finals", [])
            for i, (name, types, look) in enumerate(st):
                dex += 1
                if i < len(st) - 1:
                    nxt = evos[i]
                    if finals and i == len(st) - 2:
                        nxt += "".join(f" (or {m} -> {fn})" for (m, fn, _t, _l) in finals)
                else:
                    nxt = "-"
                rows.append(dict(dex=dex, region=reg["name"], line=f["line"], kind=f.get("kind", "standard"),
                                 stage=f"{i+1} {STAGES[i]}", name=name, types=types, evolves_next=nxt, look=look,
                                 nod=f["nod"], family="late"))
            k = len(st) - 1
            for (m, name, types, look) in finals:
                dex += 1
                rows.append(dict(dex=dex, region=reg["name"], line=f["line"], kind=f.get("kind", "standard"),
                                 stage=f"{k+1} {STAGES[k]} (branch)", name=name, types=types, evolves_next="-",
                                 look="SPLIT PATH: " + look, nod=f["nod"], family="late"))
    return rows


# Every line evolves at its own levels (owner 2026-11-30: "every Echo should not evolve at the same level
# number"). The design tables above use round numbers (16, 18, 20, 34, 50...); here each line gets its own
# fixed nudge, a bit bigger at later stages (starters keep their hand-picked levels), so two lines rarely share a level. Order inside a line is kept.
LEVEL_RE = re.compile(r"(Level |Lv )(\d+)")


def vary_levels(rows):
    import hashlib
    for r in rows:
        if r["kind"] in ("starter", "sovereign", "origin") or r["region"] == "Elsewhere":
            continue
        h = int(hashlib.md5(r["line"].encode()).hexdigest(), 16)
        st = int(str(r["stage"]).split()[0])
        base = [-3, -2, -1, 1, 2, 3, 4, -4][h % 8]
        off = base if st <= 1 else round(base * 1.5) + ((h >> 8) % 3 - 1) * (st >= 3)

        def nudge(m):
            n = int(m.group(2))
            return m.group(1) + str(max(5, min(95, n + off))) if n >= 10 else m.group(0)
        r["evolves_next"] = LEVEL_RE.sub(nudge, r["evolves_next"])
    return rows


def write_csv(rows):
    path = os.path.join(OUT, "creatures.csv")
    cols = ["dex", "region", "line", "kind", "stage", "name", "types", "evolves_next", "look",
            "front_sprite", "back_sprite", "party_icon", "follower_sprite"]
    # keep the ticks already made in the checklist columns
    done = {}
    keep = []  # hand-added rows (region "Elsewhere": the Professor's joke trio, owner 2026-11-29) survive a rebuild
    if os.path.exists(path):
        import aliens  # the Site Zero visitors (owner 2026-12-01), dex 1709+, also hand-kept
        keep = [r for r in csv.DictReader(open(path)) if r["region"] == "Elsewhere" or aliens.is_alien(r)]
        for old in csv.DictReader(open(path)):
            done[old["dex"]] = {c: old.get(c, "") for c in cols[9:]}
    with open(path, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore")
        w.writeheader()
        for r in rows:
            if str(r["dex"]) in done and any(done[str(r["dex"])].values()):
                w.writerow({**r, **done[str(r["dex"])]})
                continue
            w.writerow({**r, "front_sprite": "", "back_sprite": "", "party_icon": "", "follower_sprite": ("n/a (battle-only form)" if r["stage"] == "Awakened" else "")})
        for r in keep:
            w.writerow(r)


def write_roster(rows):
    L = ["# Taleborn Lorebook (Creature Roster)", "",
         "_Generated by `tools/build_roster.py`. Edit the script, not this file._", ""]
    for reg in REGIONS:
        L += [f"## {reg['name']}: {reg['theme']}", f"Signature type: **{reg['genre']}**", ""]
        for (lname, kind, nod, evos, stages) in LINES[reg["key"]]:
            tag = {"starter": " (Starter)", "paragon": " (PARAGON)"}.get(kind, "")
            L += [f"### {lname} line{tag}", f"_Nod: {nod}_", "",
                  "| # | Stage | Name | Type | Evolves by | Look |", "|---|---|---|---|---|---|"]
            for r in rows:
                if r["line"] == lname and r["kind"] == kind:
                    L.append(f"| {r['dex']} | {r['stage']} | **{r['name']}** | {r['types']} | {r['evolves_next']} | {r['look']} |")
            L.append("")
        for f in EXPANSION.get(reg["key"], []):
            tag = " (MULTI-FORM)" if f.get("forms") else (" (SPLIT)" if f.get("split") else "")
            L += [f"### {f['line']} line{tag}", f"_Nod: {f['nod']}_", "",
                  "| # | Stage | Name | Type | Evolves by | Look |", "|---|---|---|---|---|---|"]
            for r in rows:
                if r.get("family") == "new" and r["line"] == f["line"] and r["region"] == reg["name"]:
                    L.append(f"| {r['dex']} | {r['stage']} | **{r['name']}** | {r['types']} | {r['evolves_next']} | {r['look']} |")
            L.append("")
        for f in LATE.get(reg["key"], []):
            tag = " (PARAGON, SPLIT)" if f.get("kind") == "paragon" else " (SPLIT)"
            L += [f"### {f['line']} line{tag}", f"_Nod: {f['nod']}_", "",
                  "| # | Stage | Name | Type | Evolves by | Look |", "|---|---|---|---|---|---|"]
            for r in rows:
                if r.get("family") == "late" and r["line"] == f["line"] and r["region"] == reg["name"]:
                    L.append(f"| {r['dex']} | {r['stage']} | **{r['name']}** | {r['types']} | {r['evolves_next']} | {r['look']} |")
            L.append("")
        L += ["### Sovereigns", "", "| # | Name | Title | Type | Look |", "|---|---|---|---|---|"]
        for r in rows:
            if r["region"] == reg["name"] and r["kind"] == "sovereign":
                L.append(f"| {r['dex']} | **{r['name']}** | {r['nod']} | {r['types']} | {r['look']} |")
        L.append("")
    L += ["## The Origin", "", "| # | Name | Title | Type | Look |", "|---|---|---|---|---|"]
    for r in rows:
        if r["kind"] == "origin":
            L.append(f"| {r['dex']} | **{r['name']}** | {r['nod']} | {r['types']} | {r['look']} |")
    with open(os.path.join(OUT, "ROSTER.md"), "w") as f:
        f.write("\n".join(L) + "\n")


CODES = {"sakuraden": "SAK", "capeworth": "CAP", "toonvale": "TOO", "pantheos": "PAN",
         "respawn": "RES", "hollowmere": "HOL", "marquee": "MAR"}

FRONT = ("FRONT view: each creature faces the viewer in a 3/4 front pose, the way a wild or enemy creature "
         "is shown on the right side of the battle screen.")
WALK = ("Overworld FOLLOWER walking sprite sheet for a top-down monster-collecting RPG, the small version of the creature "
        "that walks behind the player on the map. Seen from a high top-down 3/4 overhead camera, chunky and cute proportions "
        "(big head, small body), same colors and markings as its battle sprite, crisp dark outline, plain white background, no text. "
        "Grid layout: one ROW per creature, 6 COLUMNS per row in this order: walking DOWN step 1, walking DOWN step 2, "
        "walking UP step 1, walking UP step 2, walking LEFT step 1, walking LEFT step 2 (the game mirrors LEFT to make RIGHT). "
        "Every frame the same size, evenly spaced, feet on the same line.")
BACK = ("BACK view: each creature is seen from BEHIND in a 3/4 rear pose, slightly over its shoulder, the way the "
        "player's own creature is shown on the lower left of the battle screen. Same design, colors and size as its front view.")


def write_prompts(rows):
    L = ["# Taleborn: ChatGPT Creature Prompts", "",
         "_Generated by `tools/build_roster.py`._", "",
         "Every creature gets **two battle sprites**: a **FRONT** sprite (facing you, used when it is the wild or enemy "
         "creature) and a **BACK** sprite (seen from behind, used when it is your creature). Each line also gets party icons and a "
         "**follower** walking sheet (the little version that walks behind the player on the map).", "",
         "**Prompt IDs:** every prompt has an ID such as `SAK-01-F`. The letters are the realm, the number is the line, "
         "and the last letter is **F** = front sheet, **B** = back sheet, **I** = party icons, **W** = overworld follower (walking) sheet. In ChatGPT you can just say "
         "*\"Make prompt SAK-01-F\"*, or paste the prompt text yourself (more reliable).", "",
         "**Order for each line:** F first, then B in the same chat (so ChatGPT matches the designs), then I, then W.", ""]
    count = 0
    for reg in REGIONS:
        code = CODES[reg["key"]]
        L += [f"## {reg['name']} ({reg['theme']})", ""]
        for n, (lname, kind, nod, evos, stages) in enumerate(LINES[reg["key"]], 1):
            mine = [r for r in rows if r["line"] == lname and r["kind"] == kind]
            main = [r for r in mine if "branch" not in r["stage"]]
            alt = [r for r in mine if "branch" in r["stage"]]
            def sheet(pid, items, view, label):
                parts = " ".join(f"({k+1}) {r['name']} (dex {r['dex']}): {r['look']}." for k, r in enumerate(items))
                return (f"**{pid}: {label}**\n\n```\n{STYLE} Evolution sheet: {len(items)} stages of one creature line in a row, "
                        f"left to right, each bigger and more powerful than the last but clearly the same species. {view} "
                        f"Region colors: {reg['palette']}. {parts}\n```\n")
            tag = " (Paragon)" if kind == "paragon" else (" (Starter)" if kind == "starter" else "")
            pid = f"{code}-{n:02d}"
            L.append(f"### {pid}: {lname} line{tag}")
            L.append(sheet(pid + "-F", main, FRONT, "FRONT sprites (facing you)"))
            L.append(sheet(pid + "-B", main, BACK, "BACK sprites (seen from behind)"))
            count += 2
            if alt:
                br = main[:3] + alt
                L.append(sheet(pid + "-VF", br, FRONT, "Villain branch FRONT sprites (stages 1-3 + villain 4-5; you only need to keep 4-5)"))
                L.append(sheet(pid + "-VB", br, BACK, "Villain branch BACK sprites (keep stages 4-5)"))
                count += 2
            L.append(f"**{pid}-I: Party icons**\n\n```\nTurn each creature from {pid}-F into a detailed party menu icon (shown fairly small in the game menu) "
                     "(chunky shapes, clear dark outline, readable when small) with a two-frame idle bounce: frame 1 and frame 2 side by side, frame 2 just slightly lower or squashed, same design and colors in both frames, white background.\n```\n")
            rowsdesc = " ".join(f"Row {k+1}: {r['name']}: {r['look']}." for k, r in enumerate(main))
            L.append(f"**{pid}-W: Follower walking sheet (5 rows)**\n\n```\n{WALK} Match the creatures from {pid}-F exactly. {rowsdesc}\n```\n")
            count += 2
            if alt:
                altdesc = " ".join(f"Row {k+1}: {r['name']}: {r['look']}." for k, r in enumerate(alt))
                L.append(f"**{pid}-VW: Villain branch follower walking sheet (2 rows)**\n\n```\n{WALK} Match the creatures from {pid}-VF exactly. {altdesc}\n```\n")
                count += 1
        base_n = len(LINES[reg["key"]])
        for n, f in enumerate(EXPANSION.get(reg["key"], []), base_n + 1):
            mine = [r for r in rows if r.get("family") == "new" and r["line"] == f["line"] and r["region"] == reg["name"]]
            main = [r for r in mine if "(" not in r["stage"]]
            alt = [r for r in mine if "(branch)" in r["stage"] or "(form)" in r["stage"]]
            pid = f"{code}-{n:02d}"
            def sheet2(pid_, items, view, label, what):
                parts = " ".join(f"({k+1}) {r['name']} (dex {r['dex']}): {r['look']}." for k, r in enumerate(items))
                return (f"**{pid_}: {label}**\n\n```\n{STYLE} {what} {view} Region colors: {reg['palette']}. {parts}\n```\n")
            many = f"Evolution sheet: {len(main)} stages of one creature line in a row, left to right, each bigger and more powerful than the last but clearly the same species." if len(main) > 1 else "One creature, centered."
            tag = " (MULTI-FORM)" if f.get("forms") else (" (SPLIT)" if f.get("split") else "")
            L.append(f"### {pid}: {f['line']} line{tag}")
            L.append(sheet2(pid + "-F", main, FRONT, "FRONT sprites (facing you)", many))
            L.append(sheet2(pid + "-B", main, BACK, "BACK sprites (seen from behind)", many))
            L.append(f"**{pid}-I: Party icons ({len(main)} rows)**\n\n```\nTurn each creature from {pid}-F into a detailed party menu icon (shown fairly small in the game menu) "
                     "(chunky shapes, clear dark outline, readable when small) with a two-frame idle bounce: frame 1 and frame 2 side by side, frame 2 just slightly lower or squashed, same design and colors in both frames, one row per creature, white background.\n```\n")
            rowsdesc = " ".join(f"Row {k+1}: {r['name']}: {r['look']}." for k, r in enumerate(main))
            L.append(f"**{pid}-W: Follower walking sheet ({len(main)} rows)**\n\n```\n{WALK} Match the creatures from {pid}-F exactly. {rowsdesc}\n```\n")
            count += 4
            if alt:
                if f.get("forms"):
                    what = (f"Evolution-forms sheet: {len(alt)} DIFFERENT evolved forms of the same baby creature ({main[0]['name']}), "
                            "side by side in a row, each the same size, each clearly descended from the baby but themed differently.")
                    lab = "evolved forms"
                else:
                    what = (f"Split-path sheet: {len(alt)} stage(s) of the ALTERNATE evolution path of {f['line']} in a row, left to right, "
                            "each bigger than the last; same species as the main line but changed by its story.")
                    lab = "split path"
                L.append(sheet2(pid + "-XF", alt, FRONT, f"FRONT sprites, {lab}", what))
                L.append(sheet2(pid + "-XB", alt, BACK, f"BACK sprites, {lab}", what))
                L.append(f"**{pid}-XI: Party icons, {lab} ({len(alt)} rows)**\n\n```\nTurn each creature from {pid}-XF into a detailed party menu icon with a two-frame idle bounce, one row per creature, frame 2 slightly lower, white background.\n```\n")
                altdesc = " ".join(f"Row {k+1}: {r['name']}: {r['look']}." for k, r in enumerate(alt))
                L.append(f"**{pid}-XW: Follower walking sheet, {lab} ({len(alt)} rows)**\n\n```\n{WALK} Match the creatures from {pid}-XF exactly. {altdesc}\n```\n")
                count += 4
        for n, f in enumerate(LATE.get(reg["key"], []), base_n + len(EXPANSION.get(reg["key"], [])) + 1):
            mine = [r for r in rows if r.get("family") == "late" and r["line"] == f["line"] and r["region"] == reg["name"]]
            main = [r for r in mine if "(" not in r["stage"]]
            alt = [r for r in mine if "(branch)" in r["stage"]]
            pid = f"{code}-{n:02d}"
            def sheet3(pid_, items, view, label, what):
                parts = " ".join(f"({k+1}) {r['name']} (dex {r['dex']}): {r['look']}." for k, r in enumerate(items))
                return (f"**{pid_}: {label}**\n\n```\n{STYLE} {what} {view} Region colors: {reg['palette']}. {parts}\n```\n")
            tag = " (Paragon, SPLIT INTO MANY FINALS)" if f.get("kind") == "paragon" else " (SPLIT)"
            L.append(f"### {pid}: {f['line']} line{tag}")
            L.append(f"_{len(main)} main stages on the F/B/I/W sheets. The {len(alt)} alternate final forms all evolve from "
                     f"{main[-2]['name']} and are drawn on the -X sheets (up to 4) and -Y sheets (the rest), one creature per slot._\n")
            many = (f"Evolution sheet: {len(main)} stages of one creature line in a row, left to right, each bigger and more "
                    "powerful than the last but clearly the same species.")
            L.append(sheet3(pid + "-F", main, FRONT, "FRONT sprites (facing you)", many))
            L.append(sheet3(pid + "-B", main, BACK, "BACK sprites (seen from behind)", many))
            L.append(f"**{pid}-I: Party icons ({len(main)} rows)**\n\n```\nTurn each creature from {pid}-F into a detailed party menu icon (shown fairly small in the game menu) "
                     "(chunky shapes, clear dark outline, readable when small) with a two-frame idle bounce: frame 1 and frame 2 side by side, frame 2 just slightly lower or squashed, same design and colors in both frames, one row per creature, white background.\n```\n")
            rowsdesc = " ".join(f"Row {k+1}: {r['name']}: {r['look']}." for k, r in enumerate(main))
            L.append(f"**{pid}-W: Follower walking sheet ({len(main)} rows)**\n\n```\n{WALK} Match the creatures from {pid}-F exactly. {rowsdesc}\n```\n")
            count += 4
            for letter, part in (("X", alt[:4]), ("Y", alt[4:8])):
                if not part:
                    continue
                what = (f"Alternate-finals sheet: {len(part)} DIFFERENT final forms of the same creature, side by side in a row, "
                        f"each the same size as the main final stage, each clearly the same species as {main[-2]['name']} "
                        "(the stage they all evolve from) but changed by a different kind of rage. Not an evolution sequence: equal rank, equal size.")
                L.append(sheet3(f"{pid}-{letter}F", part, FRONT, f"FRONT sprites, alternate finals ({letter})", what))
                L.append(sheet3(f"{pid}-{letter}B", part, BACK, f"BACK sprites, alternate finals ({letter})", what))
                L.append(f"**{pid}-{letter}I: Party icons, alternate finals ({len(part)} rows)**\n\n```\nTurn each creature from {pid}-{letter}F into a detailed party menu icon with a two-frame idle bounce, one row per creature, frame 2 slightly lower, white background.\n```\n")
                d = " ".join(f"Row {k+1}: {r['name']}: {r['look']}." for k, r in enumerate(part))
                L.append(f"**{pid}-{letter}W: Follower walking sheet, alternate finals ({len(part)} rows)**\n\n```\n{WALK} Match the creatures from {pid}-{letter}F exactly. {d}\n```\n")
                count += 4
        L += [f"### {reg['name']} Sovereigns (legendaries)", ""]
        sov = [x for x in rows if x["region"] == reg["name"] and x["kind"] == "sovereign" and x["stage"] == "Sovereign"]
        for k, r in enumerate(sov, 1):
            aw = next(x for x in rows if x["dex"] == f"{r['dex']}-A")
            awl = aw['look'].split(' (awakened')[0]
            pid = f"{code}-S{k}"
            body = (f"A legendary creature, larger and more detailed than normal, majestic pose. Region colors: {reg['palette']}. "
                    f"{r['name']} (dex {r['dex']}): {r['look']}. Draw two versions side by side: left = normal form, right = awakened form: {awl}.")
            L.append(f"**{pid}-F: {r['name']}, {r['nod']}: FRONT (normal + awakened)**\n\n```\n{STYLE} {FRONT} {body}\n```\n")
            L.append(f"**{pid}-B: {r['name']}: BACK (normal + awakened)**\n\n```\n{STYLE} {BACK} {body}\n```\n")
            L.append(f"**{pid}-I: {r['name']}: party icons**\n\n```\nTurn both forms from {pid}-F into detailed party icons (shown fairly small in the game menu), with a two-frame idle bounce (frame 2 slightly lower), same design in both frames, white background.\n```\n")
            L.append(f"**{pid}-W: {r['name']}: follower walking sheet (normal form, 1 row)**\n\n```\n{WALK} Match {r['name']} from {pid}-F exactly (normal form only). Row 1: {r['name']}: {r['look']}.\n```\n")
            count += 4
    o = [x for x in rows if x["kind"] == "origin"]
    body = (f"The final, most powerful creature in the game. {o[0]['name']} (dex {o[0]['dex']}): {o[0]['look']}. "
            f"Draw two versions side by side: left = normal form, right = awakened form: {o[1]['look'].split(' (awakened')[0]}.")
    L += ["## The Origin", "",
          f"**ORI-1-F: {o[0]['name']}, {o[0]['nod']}: FRONT (normal + awakened)**\n\n```\n{STYLE} {FRONT} {body}\n```\n",
          f"**ORI-1-B: {o[0]['name']}: BACK (normal + awakened)**\n\n```\n{STYLE} {BACK} {body}\n```\n",
          f"**ORI-1-I: {o[0]['name']}: party icons**\n\n```\nTurn both forms from ORI-1-F into detailed party icons (shown fairly small in the game menu), with a two-frame idle bounce (frame 2 slightly lower), same design in both frames, white background.\n```\n",
          f"**ORI-1-W: {o[0]['name']}: follower walking sheet (normal form, 1 row)**\n\n```\n{WALK} Match {o[0]['name']} from ORI-1-F exactly (normal form only). Row 1: {o[0]['name']}: {o[0]['look']}.\n```\n"]
    count += 4
    import aliens
    al = aliens.prompt_lines(STYLE, FRONT, BACK, WALK)
    count += 4 * len(aliens.FAMILIES)
    L += al
    L.insert(4, f"**{count} prompts in all.**\n")
    with open(os.path.join(OUT, "CREATURE_PROMPTS.md"), "w") as f:
        f.write("\n".join(L) + "\n")


if __name__ == "__main__":
    rows = vary_levels(build())
    write_csv(rows)
    write_roster(rows)
    write_prompts(rows)
    kinds = {}
    for r in rows:
        kinds[r["kind"]] = kinds.get(r["kind"], 0) + 1
    print("total designs:", len(rows), kinds)

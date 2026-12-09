// Specimen Zero — species, abilities and level story data.
(function () {
  const B = MODELS.BLD;

  const ABILITIES = {
    flight: { name: 'Flight', icon: '🪽', desc: 'Hold SPACE in the air to fly' },
    leap: { name: 'Leap', icon: '🦘', desc: 'Jumps go three times higher' },
    dash: { name: 'Dash', icon: '💨', desc: 'Run 60% faster' },
    cling: { name: 'Cling', icon: '🕸️', desc: 'Climb walls twice as fast' },
    brute: { name: 'Brute', icon: '💪', desc: 'Absorb things 30% bigger than you, take less damage' },
  };

  // size = length/height in metres.  spd = speed multiplier.  aggr = bites back.
  const SPECIES = {
    // ---------------------------------------------------------------- LAB
    gnat: { name: 'Gnat', emoji: '🦟', size: 0.004, fly: true, spd: 1.3, build: B.bug({ body: 0x3a3a3a, eye: 0x552222, wings: true, long: 1.1 }), fact: 'Gnats beat their wings about 1,000 times every second.' },
    fly: { name: 'Housefly', emoji: '🪰', size: 0.008, fly: true, spd: 1.4, ability: 'flight', build: B.bug({ body: 0x2b2b2b, body2: 0x4a4a40, eye: 0xb01818, wings: true }), fact: 'Houseflies taste with their feet!' },
    ant: { name: 'Ant', emoji: '🐜', size: 0.007, spd: 1.2, build: B.ant({ body: 0x3a1a10 }), fact: 'An ant can carry 50 times its own body weight.' },
    ladybug: { name: 'Ladybug', emoji: '🐞', size: 0.012, spd: 0.8, build: B.beetle({ shell: 0xd8261b, spots: true, line: true }), fact: 'A ladybug can eat 5,000 aphids in its life.' },
    spider: { name: 'Jumping Spider', emoji: '🕷️', size: 0.02, spd: 1.0, aggr: true, ability: 'cling', build: B.spider({ body: 0x2a2420, body2: 0x3a302a, mark: 0xdddddd }), fact: 'Jumping spiders can leap 50 times their body length.' },
    cricket: { name: 'Cricket', emoji: '🦗', size: 0.032, spd: 1.0, ability: 'leap', build: B.cricket({ body: 0x5a4020 }), fact: 'Crickets hear with ears on their front legs.' },
    roach: { name: 'Cockroach', emoji: '🪳', size: 0.04, spd: 1.5, ability: 'dash', build: B.bug({ body: 0x5a2c12, body2: 0x6a3414, head: 0x3a1c0a, long: 1.3, ant: true, legc: 0x3a1c0a }), fact: 'Cockroaches can run 50 body lengths per second.' },
    beetle: { name: 'Rhino Beetle', emoji: '🪲', size: 0.055, spd: 0.7, ability: 'brute', build: B.beetle({ shell: 0x2a1c12, head: 0x1a120a, horn: true }), fact: 'Rhino beetles can lift 850 times their own weight.' },
    moth: { name: 'Moth', emoji: '🦋', size: 0.06, fly: true, spd: 1.2, ability: 'flight', build: B.bug({ body: 0x8a7a60, wing: 0xb8a888, wings: true, ant: true }), fact: 'Moths use the moon to steer at night.' },
    mouse: { name: 'Lab Mouse', emoji: '🐁', size: 0.09, spd: 1.2, build: B.quad({ body: [0.3, 0.28, 0.6], leg: 0.08, col: 0xf2f0ec, head: 0.3, snout: 0.22, ears: 'round', earc: 0xf4b8c0, tail: 'thin', tailLen: 0.7, tailUp: -0.1, tailc: 0xf4b8c0 }), fact: 'Mice talk to each other in squeaks too high for us to hear.' },
    hamster: { name: 'Hamster', emoji: '🐹', size: 0.11, spd: 0.8, build: B.quad({ body: [0.55, 0.45, 0.65], leg: 0.06, col: 0xe0a55a, belly: 0xfff2dc, head: 0.42, snout: 0.15, ears: 'round', earc: 0xf0b0a0 }), fact: 'Hamsters stuff food in cheek pouches that reach their shoulders.' },
    roomba: { name: 'Robot Vacuum', emoji: '🤖', size: 0.34, spd: 0.35, aggr: true, build: B.roomba({}), fact: 'Robot vacuums map a room with bump sensors and lasers.' },
    labrat: { name: 'Lab Rat', emoji: '🐀', size: 0.24, spd: 0.85, aggr: true, build: B.quad({ body: [0.3, 0.28, 0.65], leg: 0.08, col: 0x9a9a98, head: 0.3, snout: 0.25, ears: 'round', earc: 0xe0a0a8, tail: 'thin', tailLen: 0.8, tailUp: -0.1, tailc: 0xe0a0a8 }), fact: 'Rats laugh when they are tickled.' },

    // ---------------------------------------------------------------- CITY
    sparrow: { name: 'Sparrow', emoji: '🐦', size: 0.14, fly: true, spd: 1.2, ability: 'flight', build: B.bird({ col: 0x8a6440, belly: 0xd8c8b0, head: 0x6a4a30, wing: 0x7a5434 }), fact: 'Sparrows take dust baths to keep their feathers clean.' },
    rat: { name: 'Sewer Rat', emoji: '🐀', size: 0.25, spd: 0.85, aggr: true, build: B.quad({ body: [0.3, 0.28, 0.65], leg: 0.08, col: 0x5a4a40, head: 0.3, snout: 0.25, ears: 'round', earc: 0xd09090, tail: 'thin', tailLen: 0.8, tailUp: -0.1, tailc: 0xc09090 }), fact: 'A rat can tread water for three days.' },
    pigeon: { name: 'Pigeon', emoji: '🕊️', size: 0.3, fly: true, spd: 1.1, ability: 'flight', build: B.bird({ col: 0x8a90a0, head: 0x4a6a6a, wing: 0x9aa0b0, beak: 0x333333 }), fact: 'Pigeons can find their way home from 1,000 miles away.' },
    squirrel: { name: 'Squirrel', emoji: '🐿️', size: 0.35, spd: 1.3, ability: 'cling', build: B.quad({ body: [0.3, 0.32, 0.5], leg: 0.1, col: 0x9a5a2a, belly: 0xe8d0b0, head: 0.3, snout: 0.12, ears: 'point', tail: 'bushy', tailLen: 0.6, tailUp: 1.2 }), fact: 'Squirrels plant thousands of trees by forgetting where they buried nuts.' },
    chihuahua: { name: 'Chihuahua', emoji: '🐕', size: 0.4, spd: 1.1, build: B.quad({ body: [0.32, 0.3, 0.55], leg: 0.2, col: 0xd8b080, head: 0.36, snout: 0.12, ears: 'big', tail: 'thin', tailLen: 0.3, tailUp: 0.9 }), fact: 'Chihuahuas are the smallest dog breed in the world.' },
    cat: { name: 'Alley Cat', emoji: '🐈', size: 0.55, spd: 0.85, aggr: true, ability: 'dash', build: B.quad({ body: [0.3, 0.3, 0.7], leg: 0.25, col: 0x6a6a6a, stripes: 0x3a3a3a, head: 0.3, snout: 0.08, ears: 'point', tail: 'thin', tailLen: 0.6, tailUp: 1.0 }), fact: 'Cats spend about 70% of their lives asleep.' },
    raccoon: { name: 'Raccoon', emoji: '🦝', size: 0.7, spd: 0.8, ability: 'brute', build: B.quad({ body: [0.45, 0.4, 0.7], leg: 0.15, col: 0x7a7470, head: 0.36, snout: 0.15, mask: 0x222222, ears: 'point', tail: 'ringed', tailLen: 0.5, tailUp: 0.3, tailc: 0x8a8480 }), fact: 'Raccoons can open jars, latches and even doors.' },
    dog: { name: 'Guard Dog', emoji: '🐕‍🦺', size: 0.95, spd: 0.85, aggr: true, build: B.quad({ body: [0.32, 0.35, 0.75], leg: 0.38, col: 0x3a2a1a, belly: 0x9a6a3a, head: 0.3, snout: 0.25, ears: 'point', tail: 'thin', tailLen: 0.4, tailUp: 0.7 }), fact: "A dog's nose is 10,000 times better than yours." },

    // ---------------------------------------------------------------- JUNGLE
    frog: { name: 'Poison Dart Frog', emoji: '🐸', size: 0.25, spd: 1.0, ability: 'leap', build: B.frog({ col: 0x2a8ad8, spots: 0x111111, eye: 0x111111 }), fact: 'Their bright colours warn: "Do not eat me!"' },
    gecko: { name: 'Gecko', emoji: '🦎', size: 0.3, spd: 1.4, ability: 'cling', build: B.lizard({ col: 0x6ab83a, belly: 0xd8e8a0, snout: 0.05 }), fact: 'Geckos stick to walls with millions of tiny hairs on their toes.' },
    toucan: { name: 'Toucan', emoji: '🐦', size: 0.55, fly: true, spd: 1.1, ability: 'flight', build: B.bird({ col: 0x151515, belly: 0xffe8a0, head: 0x151515, beak: 0xff8a1a, bigBeak: true }), fact: "A toucan's giant beak is light because it is full of air pockets." },
    parrot: { name: 'Macaw', emoji: '🦜', size: 0.6, fly: true, spd: 1.2, ability: 'flight', build: B.bird({ col: 0xd8241b, belly: 0xffcc22, head: 0xd8241b, wing: 0x1a5ad8, beak: 0xeeeeee, tailc: 0x1a5ad8 }), fact: 'Macaws can live to be 80 years old.' },
    monkey: { name: 'Spider Monkey', emoji: '🐒', size: 0.75, spd: 1.2, ability: 'cling', build: B.ape({ col: 0x5a3a20, face: 0xd8b088, tail: true, ears: true, stocky: 0.8 }), fact: 'Spider monkeys use their tails like a fifth hand.' },
    sloth: { name: 'Sloth', emoji: '🦥', size: 0.8, spd: 0.35, build: B.ape({ col: 0x8a7a5a, face: 0xd8c8a0, stocky: 1.0 }), fact: 'Sloths only come down from trees about once a week.' },
    capybara: { name: 'Capybara', emoji: '🦫', size: 1.1, spd: 0.8, build: B.quad({ body: [0.55, 0.5, 0.85], leg: 0.2, col: 0x8a5a30, head: 0.38, snout: 0.25, ears: 'round', snoutc: 0x7a4a28 }), fact: 'Capybaras are the largest rodents on Earth.' },
    snake: { name: 'Boa Constrictor', emoji: '🐍', size: 1.3, spd: 0.75, aggr: true, build: B.snake({ col: 0x7a6a3a, band: 0x3a2a1a }), fact: 'Boas can go months without eating.' },
    jaguar: { name: 'Jaguar', emoji: '🐆', size: 1.5, spd: 0.85, aggr: true, ability: 'dash', build: B.quad({ body: [0.38, 0.38, 0.85], leg: 0.32, col: 0xd8a040, belly: 0xf4e0b0, spots: 0x2a1a0a, head: 0.32, snout: 0.1, ears: 'round', tail: 'thin', tailLen: 0.6, tailUp: 0.2 }), fact: 'Jaguars are great swimmers and hunt in rivers.' },
    gorilla: { name: 'Gorilla', emoji: '🦍', size: 1.75, spd: 0.7, aggr: true, ability: 'brute', build: B.ape({ col: 0x2a2a2e, face: 0x4a4a4e, chest: 0x3a3a40, stocky: 1.3 }), fact: 'A gorilla is about 10 times stronger than a human.' },
    croc: { name: 'Crocodile', emoji: '🐊', size: 2.6, spd: 0.7, aggr: true, ability: 'brute', build: B.lizard({ col: 0x4a5a2a, belly: 0xa8a870, snout: 0.35, ridges: 0x3a4a1a, eye: 0xd8c020 }), fact: 'Crocodiles have been around since the dinosaurs.' },

    // ---------------------------------------------------------------- MUSEUM
    kid: { name: 'School Kid', emoji: '🧒', size: 1.25, spd: 1.0, build: B.human({ kid: true, shirt: 0xe84a3a, pants: 0x2a4a8a, hair: 0x2a1a0a }), fact: 'Kids have about 300 bones. Adults only have 206!' },
    visitor: { name: 'Museum Visitor', emoji: '🧍', size: 1.72, spd: 0.8, build: B.human({ shirt: 0x3a8a5a, pants: 0x4a4a4a, hair: 0x8a5a2a }), fact: 'The human brain uses 20% of the body\'s energy.' },
    scientist: { name: 'Scientist', emoji: '🧑‍🔬', size: 1.75, spd: 0.8, build: B.human({ shirt: 0x6a8ac8, coat: 0xf4f4f4, sleeve: 0xf4f4f4, pants: 0x2a2a3a, hair: 0x222222 }), fact: 'Scientists test ideas with experiments — just like the ones that made you.' },
    janitor: { name: 'Janitor', emoji: '🧹', size: 1.75, spd: 0.7, build: B.human({ shirt: 0x5a6a4a, pants: 0x5a6a4a, hair: 0x9a9a9a }), fact: 'Museums are cleaned every single night.' },
    guard: { name: 'Night Guard', emoji: '💂', size: 1.85, spd: 0.85, aggr: true, stun: true, build: B.human({ shirt: 0x2a3a6a, pants: 0x1a2a4a, hat: 0x1a2a4a, badge: 0xf0c020 }), fact: 'Guards walk about 10 miles every night shift.' },
    mammoth: { name: 'Mammoth Model', emoji: '🦣', size: 3.3, static: true, ability: 'brute', build: B.quad({ body: [1.0, 0.9, 1.3], leg: 0.55, col: 0x6a4a2a, head: 0.6, ears: 'round', trunk: true, tusks: true, legw: 0.28, tail: 'thin', tailLen: 0.3 }), fact: 'Woolly mammoths lived until about 4,000 years ago.' },
    trex: { name: 'T. rex Skeleton', emoji: '🦖', size: 3.8, static: true, ability: 'brute', build: B.trex({}), fact: 'A T. rex tooth could be as long as a banana.' },

    // ---------------------------------------------------------------- METROPOLIS
    person: { name: 'Pedestrian', emoji: '🚶', size: 1.75, spd: 0.9, build: B.human({ shirt: 0xd8a02a, pants: 0x2a3a5a, hair: 0x4a2a1a }), fact: 'About 8 billion people live on Earth.' },
    cop: { name: 'Police Officer', emoji: '👮', size: 1.85, spd: 0.9, build: B.human({ shirt: 0x1a2a5a, pants: 0x1a1a2a, hat: 0x1a1a2a, badge: 0xf0c020 }), fact: 'The first police force started in London in 1829.' },
    car: { name: 'Car', emoji: '🚗', size: 4.5, spd: 1.2, road: true, ability: 'dash', build: B.car({ col: 0x2a6ad8 }), fact: 'There are over 1.4 billion cars in the world.' },
    taxi: { name: 'Taxi', emoji: '🚕', size: 4.6, spd: 1.2, road: true, ability: 'dash', build: B.car({ col: 0xffcc1a, sign: true }), fact: 'New York has about 13,000 yellow cabs.' },
    police: { name: 'Police Car', emoji: '🚓', size: 4.8, spd: 1.3, road: true, aggr: true, build: B.car({ col: 0xf4f4f4, top: 0x1a1a2a, siren: true }), fact: 'Police cars are built to drive fast for a long time.' },
    tree: { name: 'City Tree', emoji: '🌳', size: 7, static: true, noForm: true, build: B.tree({}), fact: 'One tree can make enough oxygen for two people.' },
    truck: { name: 'Box Truck', emoji: '🚚', size: 9.5, spd: 0.9, road: true, build: B.truck({ col: 0xd84a2a }), fact: 'A big truck can carry the weight of 20 cars.' },
    tank: { name: 'Army Tank', emoji: '🪖', size: 8.5, spd: 0.75, aggr: true, ability: 'brute', build: B.tank({ col: 0x5a6a3a }), fact: 'Tanks can weigh as much as 60 tonnes.' },
    bus: { name: 'City Bus', emoji: '🚌', size: 12, spd: 0.9, road: true, build: B.bus({ col: 0x2a9a5a }), fact: 'A city bus can carry about 80 people.' },
    heli: { name: 'Helicopter', emoji: '🚁', size: 13, fly: true, spd: 0.8, aggr: true, ability: 'flight', build: B.heli({ col: 0x3a4a5a }), fact: 'Helicopters can fly straight up, backwards and sideways.' },
    house: { name: 'House', emoji: '🏠', size: 9.5, static: true, noForm: true, build: B.house({ col: 0xe8d8b8 }), fact: 'The oldest houses ever found are about 10,000 years old.' },
    building: { name: 'Office Building', emoji: '🏢', size: 40, static: true, building: true, fact: 'The tallest building on Earth is over 800 metres tall.' },
    skytower: { name: 'Sky Tower', emoji: '🗼', size: 125, static: true, final: true, build: B.tower({}), fact: 'Tall towers sway in the wind so they do not snap.' },

    // ---------------------------------------------------------------- MOTHERSHIP
    zib: { name: 'Zib', emoji: '👁️', size: 0.18, fly: true, spd: 1.3, ability: 'flight', build: B.eyeball({ float: true, iris: 0x3affb8, lid: 0x6a3aa8 }), fact: 'Zibs see in 12 colours — five more than any creature on Earth.' },
    glorp: { name: 'Glorp', emoji: '🟢', size: 0.3, spd: 0.8, build: B.slime({ col: 0x6aff3a, col2: 0x9aff6a, core: 0xffff8a, eyes: 3 }), fact: 'A glorp is one giant cell. It splits in two when it gets too big.' },
    crawlbot: { name: 'Crawl-Bot', emoji: '🤖', size: 0.45, spd: 1.1, aggr: true, ability: 'cling', build: B.spider({ body: 0x8a96a8, body2: 0x5a6478, mark: 0xff3a3a }), fact: 'Crawl-Bots patrol the air ducts and zap anything that is not on the crew list.' },
    tentacat: { name: 'Tentacat', emoji: '🐙', size: 0.65, spd: 1.0, aggr: true, ability: 'dash', build: B.quad({ body: [0.3, 0.3, 0.7], leg: 0.22, col: 0x8a3ad8, stripes: 0x3affd8, head: 0.32, snout: 0.06, ears: 'big', earc: 0x3affd8, tail: 'thin', tailLen: 0.9, tailUp: 1.3, tailc: 0x3affd8 }), fact: 'Aliens keep tentacats as pets. They purr through their ears.' },
    brainjelly: { name: 'Brain Jelly', emoji: '🪼', size: 0.9, fly: true, spd: 0.7, build: B.jelly({ col: 0xff8ad8, core: 0xffd8f0, brain: 0xff5aa8, ten: 0xc84aa8 }), fact: 'Brain jellies talk to each other by flashing thoughts as light.' },
    grey: { name: 'Grey Alien', emoji: '👽', size: 1.25, spd: 0.9, build: B.grey({ col: 0x9ac8b0, antenna: true }), fact: 'Greys have been studying Earth for 200 years. They mostly watch cat videos.' },
    alienguard: { name: 'Alien Trooper', emoji: '🛸', size: 2.0, spd: 0.9, aggr: true, stun: true, build: B.grey({ col: 0x7aa890, suit: 0x2a2a4a, armor: 0x4a4a7a, glow: 0xff3a6a, eye: 0xff2a4a }), fact: 'Troopers wear armour made from a metal that does not exist on Earth.' },

    // ---------------------------------------------------------------- FUNGORIA
    sporebunny: { name: 'Spore Bunny', emoji: '🐇', size: 0.8, spd: 1.3, ability: 'leap', build: B.quad({ body: [0.38, 0.38, 0.55], leg: 0.14, col: 0xd8a8ff, belly: 0xf4e0ff, head: 0.34, snout: 0.08, ears: 'big', earc: 0x8affd8, tail: 'bushy', tailLen: 0.18, tailUp: 1.2, tailc: 0x8affd8 }), fact: 'Spore bunnies sneeze glowing spores that grow into new mushrooms.' },
    shroomling: { name: 'Shroomling', emoji: '🍄', size: 1.3, spd: 0.9, build: B.shroom({ cap: 0xff4a8a, spots: 0xfff0a0, stem: 0xf0e0d0 }), fact: 'Shroomlings walk to sunny spots, then plant their feet and nap for a month.' },
    crystalsnail: { name: 'Crystal Snail', emoji: '🐌', size: 1.8, spd: 0.4, ability: 'brute', build: B.snail({ body: 0x5ad8c8, crystal: 0xb88aff, crystal2: 0x8af0ff, eye: 0xffffff }), fact: 'Crystal snails grow their shells by eating rocks.' },
    jellyfloat: { name: 'Sky Jelly', emoji: '🪼', size: 2.4, fly: true, spd: 0.8, ability: 'flight', build: B.jelly({ col: 0x5ae8ff, core: 0xd8ffff, rim: 0x3aa8ff, ten: 0x8af0ff }), fact: 'Sky jellies float on clouds of gas lighter than air.' },
    stalkeye: { name: 'Stalk-Eye', emoji: '👁️', size: 3.2, spd: 0.85, aggr: true, build: B.eyeball({ iris: 0xff3a5a, leg: 0x3a8a5a }), fact: 'A Stalk-Eye can see you from 3 kilometres away — and it never blinks.' },
    fungcrab: { name: 'Fungus Crab', emoji: '🦀', size: 4.5, spd: 0.8, aggr: true, ability: 'brute', build: B.crab({ col: 0x6a3a8a, claw: 0x8a4aa8, back: 0xff6ab8, eye: 0x3affd8 }), fact: 'Fungus crabs farm mushrooms on their own backs.' },
    mossback: { name: 'Mossback', emoji: '🦕', size: 6.5, spd: 0.55, build: B.quad({ body: [0.7, 0.55, 1.2], leg: 0.35, col: 0x3a8a6a, belly: 0x8ad8a8, spots: 0xff8ad8, head: 0.34, snout: 0.2, neck: 0.5, ears: 'round', earc: 0xff8ad8, tail: 'thin', tailLen: 0.9, tailUp: -0.2 }), fact: 'Mossbacks are so slow that mushrooms grow on them while they walk.' },
    sporebeast: { name: 'Spore Beast', emoji: '🐺', size: 9, spd: 0.85, aggr: true, ability: 'dash', build: B.quad({ body: [0.45, 0.45, 0.95], leg: 0.38, col: 0x2a1a4a, spots: 0x3affb8, belly: 0x4a2a6a, head: 0.38, snout: 0.25, ears: 'point', earc: 0x3affb8, mane: 0x3affb8, tail: 'bushy', tailLen: 0.6, tailUp: 0.4, tailc: 0x3affb8 }), fact: 'Spore beasts glow brighter the hungrier they get.' },

    // ---------------------------------------------------------------- MAGMOR
    emberbug: { name: 'Ember Bug', emoji: '🔥', size: 2.5, fly: true, spd: 1.2, ability: 'flight', build: B.bug({ body: 0x3a1a10, body2: 0xff6a1a, head: 0x2a120a, eye: 0xffe84a, wings: true, wing: 0xffb84a }), fact: 'Ember bugs warm their eggs in lava.' },
    lavanewt: { name: 'Lava Newt', emoji: '🦎', size: 4, spd: 1.3, ability: 'cling', build: B.lizard({ col: 0xd83a1a, belly: 0xffb84a, snout: 0.1, ridges: 0xffe84a, eye: 0xffffff }), fact: 'Lava newts swim through lava like it is warm bathwater.' },
    magmaslug: { name: 'Magma Slug', emoji: '🐌', size: 6, spd: 0.45, build: B.snail({ body: 0xff7a2a, shell: 0x3a2a2a, shell2: 0xff4a1a, eye: 0xffe84a }), fact: 'Magma slugs leave a trail of glass where they crawl.' },
    firebird: { name: 'Fire Bird', emoji: '🐦‍🔥', size: 7, fly: true, spd: 1.2, ability: 'flight', build: B.bird({ col: 0xff4a1a, belly: 0xffd84a, head: 0xff8a1a, wing: 0xffb82a, beak: 0x3a1a0a, tailc: 0xffe84a }), fact: 'Fire birds are born from sparks and never touch the ground.' },
    rockgolem: { name: 'Rock Golem', emoji: '🗿', size: 11, spd: 0.65, aggr: true, ability: 'brute', build: B.golem({ col: 0x4a3a3a, col2: 0x5a4a44, glow: 0xff6a1a }), fact: 'Rock golems are alive rocks. Their hearts are little suns.' },
    magmacrab: { name: 'Magma Crab', emoji: '🦀', size: 14, spd: 0.75, aggr: true, build: B.crab({ col: 0x2a1a1a, claw: 0xff4a1a, back: 0xff8a1a, backKind: 'cone4', eye: 0xffe84a }), fact: 'Magma crabs snap their claws hard enough to make sparks.' },
    lavaworm: { name: 'Lava Worm', emoji: '🪱', size: 18, spd: 0.8, aggr: true, build: B.snake({ col: 0xff5a1a, band: 0x3a1a0a }), fact: 'Lava worms tunnel through rock that is hotter than an oven.' },

    // ---------------------------------------------------------------- VOID HIVE
    starmite: { name: 'Star Mite', emoji: '👁️', size: 13, fly: true, spd: 1.15, build: B.eyeball({ float: true, iris: 0xffd84a, lid: 0x3a1a6a, white: 0xf0e8ff, leg: 0x8a5ad8 }), fact: 'Star mites are one giant eye — they stare at stars until they get dizzy.' },
    moonslug: { name: 'Moon Slime', emoji: '🫧', size: 19, spd: 0.7, build: B.slime({ col: 0x8affd8, col2: 0x3a8aa8, core: 0xffffff, eyes: 2 }), fact: 'Moon slimes eat space dust and glow brighter the more they eat.' },
    voidsquid: { name: 'Void Squid', emoji: '🦑', size: 30, fly: true, spd: 1.0, build: B.squid({ col: 0x3a1a6a, ten: 0x6a3aa8, glow: 0x8affd8, eye: 0xff3aff }), fact: 'Void squids swim through space by squirting starlight.' },
    comethound: { name: 'Comet Hound', emoji: '☄️', size: 40, spd: 1.0, aggr: true, ability: 'dash', build: B.quad({ body: [0.38, 0.38, 0.95], leg: 0.36, col: 0x8af0ff, stripes: 0x3a6aff, head: 0.32, snout: 0.25, ears: 'point', earc: 0xffffff, tail: 'bushy', tailLen: 0.8, tailUp: 0.2, tailc: 0xffffff }), fact: 'Comet hounds chase asteroids the way dogs chase sticks.' },
    starurchin: { name: 'Star Urchin', emoji: '✴️', size: 55, spd: 0.25, build: B.urchin({ col: 0x2a1a4a, spike: 0xffd84a, tip: 0xff5ad8 }), fact: 'Star urchins roll from planet to planet over millions of years.' },
    saucer: { name: 'Flying Saucer', emoji: '🛸', size: 70, fly: true, spd: 1.1, aggr: true, ability: 'flight', build: B.saucer({ col: 0x8a96a8, dome: 0x8af0ff }), fact: 'Flying saucers are piloted by Greys — the same ones from the mothership.' },
    hivedrone: { name: 'Hive Drone', emoji: '🐝', size: 90, fly: true, spd: 1.0, aggr: true, build: B.bug({ body: 0x2a0a3a, body2: 0xc83aff, head: 0x1a0a2a, eye: 0x8affd8, wings: true, wing: 0xd8a8ff, stripes: 0x8affd8 }), fact: 'Hive drones serve the Hive Moon and protect it from anything that wants to eat it.' },
    spacewhale: { name: 'Space Whale', emoji: '🐋', size: 120, fly: true, spd: 0.6, build: B.whale({ col: 0x2a3a8a, belly: 0x8aa8ff, glow: 0xffe84a, fin: 0x4a5aaa }), fact: 'Space whales sing songs that travel between galaxies.' },
    hivemoon: { name: 'The Hive Moon', emoji: '🌑', size: 350, static: true, final: true, build: B.hive({ col: 0x3a1a4a, col2: 0x5a2a6a, pit: 0x12061a, spire: 0xc83aff, glow: 0x8affd8 }), fact: 'The Hive Moon is the home of every alien you have met. Now it is home to you.' },
  };
  for (const k in SPECIES) SPECIES[k].id = k;

  const LEVELS = [
    {
      id: 'lab', name: 'The Lab', num: 1, start: 0.01, goal: 0.14, diff: { grow: 1, pred: 1, chase: 1.15, dmg: 1, flee: 1 },
      story: 'Deep inside Helix Labs, a test tube cracks open. Something small, dark and hungry oozes out across the lab bench. That is you — <b>Specimen Zero</b>. You can cover and absorb any creature smaller than you, and every one makes you bigger.',
      obj0: 'Find a <b>fly</b> and cover it! Walk right into it.',
      obj: 'Grow to <b>14 cm</b>, then squeeze out through the <b>floor vent</b>.',
      exitLabel: 'FLOOR VENT', next: 'You slip through the vent and drop into the city…',
    },
    {
      id: 'city', name: 'The City', num: 2, start: 0.14, goal: 0.9, diff: { grow: 0.7, pred: 1.7, chase: 1.3, dmg: 1.4, flee: 1.2 },
      story: 'You squeezed through the vent and splashed out into the city. The alleys are full of bigger critters — and some of them <b>bite back</b>. Watch for red dots on your radar.',
      obj: 'Grow to <b>90 cm</b>, then hide in the back of the <b>Zoo Truck</b>.',
      exitLabel: 'ZOO TRUCK', next: 'The truck rumbles off… all the way to a rainforest rescue centre.',
    },
    {
      id: 'jungle', name: 'The Jungle', num: 3, start: 0.9, goal: 1.6, diff: { grow: 0.5, pred: 2, chase: 1.35, dmg: 1.5, flee: 1.25 },
      story: 'The zoo truck was headed for a rainforest rescue centre — and you rolled right out into the jungle. Monkeys in the trees, frogs on the ground, jaguars in the shadows. The jungle is <b>full of DNA</b>.',
      obj: 'Grow to <b>1.6 m</b>, then sneak into the <b>Research Crate</b> at the temple.',
      exitLabel: 'RESEARCH CRATE', next: 'The crate is sealed, loaded and shipped to the Natural History Museum…',
    },
    {
      id: 'museum', name: 'The Museum', num: 4, start: 1.6, goal: 3.0, needExhibits: 4, diff: { grow: 0.5, pred: 2, chase: 1.35, dmg: 1.55, flee: 1.25 },
      story: 'The scientists shipped you to the Natural History Museum. Bad idea. In the <b>Hall of Forms</b> stand empty pedestals. Choose a form with <b>Q</b>, stand on a pedestal and press <b>E</b> to recreate a creature you absorbed — it comes alive as a goo replica and hunts for you!',
      obj: 'Grow to <b>3 m</b> and recreate <b>4 exhibits</b>, then break out the <b>Front Doors</b>.',
      exitLabel: 'FRONT DOORS', next: 'You burst through the museum doors into the heart of the city…',
    },
    {
      id: 'metro', name: 'The Metropolis', num: 5, start: 3.0, goal: 115, final: true, finalLabel: 'Sky Tower 125 m', diff: { grow: 0.6, pred: 1.8, chase: 1.4, dmg: 1.6, flee: 1.25 },
      story: 'Nothing can stop you now. Cars, buses, trees, whole buildings… In the middle of the city stands the <b>Sky Tower</b>. Grow big enough to swallow it.',
      obj: 'Absorb cars, buses and buildings. Then absorb the <b>Sky Tower</b>!',
      exitLabel: '', next: 'You swallow the Sky Tower whole… and a shadow falls over the city. A giant <b>alien mothership</b> beams you up and blasts you with a <b>shrink ray</b>!',
    },
    {
      id: 'ship', name: 'The Mothership', num: 6, start: 0.5, goal: 2.4, diff: { grow: 0.5, pred: 2.2, chase: 1.45, dmg: 1.6, flee: 1.3 },
      story: 'The aliens shrank you down to 50 cm and locked you in their <b>specimen bay</b>. Their ship is full of creatures from a hundred planets — zibs, glorps, tentacats, brain jellies… <b>Crawl-Bots</b> and <b>Alien Troopers</b> patrol the halls, and if the crew sees you eating, they sound the <b>alarm</b>.',
      obj: 'Grow to <b>2.4 m</b>, then launch the <b>Escape Pod</b> in the hangar.',
      exitLabel: 'ESCAPE POD', next: 'The escape pod blasts off and crash-lands on a glowing purple planet…',
    },
    {
      id: 'fungoria', name: 'Planet Fungoria', num: 7, start: 2.4, goal: 8, grav: 0.6, diff: { grow: 0.45, pred: 2.2, chase: 1.5, dmg: 1.7, flee: 1.3 },
      story: 'You crash on <b>Fungoria</b>, a planet covered in giant glowing mushrooms. The <b>gravity is low</b> — every jump goes way higher. Spore bunnies hop, sky jellies drift by… and <b>Stalk-Eyes</b> and <b>Spore Beasts</b> hunt in the dark.',
      obj: 'Grow to <b>8 m</b>, then climb into the <b>Old Rocket</b> on the crystal hill.',
      exitLabel: 'OLD ROCKET', next: 'The old rocket coughs, sputters… and blasts you toward a planet made of fire.',
    },
    {
      id: 'magmor', name: 'Planet Magmor', num: 8, start: 8, goal: 26, grav: 1.25, diff: { grow: 0.42, pred: 2.4, chase: 1.55, dmg: 1.8, flee: 1.35 },
      story: '<b>Magmor</b> is a planet of volcanoes and rivers of <b>lava</b>. The gravity is heavy and the ground is hot. <b>Don\'t touch the lava</b> — it burns your goo away! Rock Golems, Magma Crabs and giant Lava Worms rule this world.',
      obj: 'Grow to <b>26 m</b>, then dive into the <b>Wormhole</b> on top of the volcano.',
      exitLabel: 'WORMHOLE', next: 'The wormhole spits you out in deep space, next to the alien home world: the <b>Hive Moon</b>.',
    },
    {
      id: 'void', name: 'The Void Hive', num: 9, start: 26, goal: 330, final: true, last: true, grav: 0.45, finalLabel: 'Hive Moon 350 m', diff: { grow: 0.5, pred: 2.2, chase: 1.55, dmg: 1.8, flee: 1.3 },
      story: 'You are floating on an asteroid field in deep space. Ahead hangs the <b>Hive Moon</b>, home of the aliens. Space whales, comet hounds, flying saucers and Hive Drones fill the void. This is it: grow big enough to <b>swallow the Hive Moon</b> and become the biggest thing in the universe.',
      obj: 'Absorb space creatures and asteroids. Then absorb the <b>Hive Moon</b>!',
      exitLabel: '', next: '',
    },
    {
      id: 'vr', name: 'VR Arena', num: 10, start: 1.0, goal: 4, endless: true,
      story: 'Welcome to the simulation. Data-creatures spawn <b>forever</b>. Absorb them to grow — when you reach <b>4× your size, the whole room expands</b> and everything is giant again. <b>Red glowing viruses</b>, bigger creatures and speeding vehicles will hurt you and make you smaller. How big can you get?',
      obj: 'Endless! Grow to <b>4×</b> to make the room expand. Avoid red viruses.',
      exitLabel: '', next: '',
    },
  ];

  const TIERS = [[0.015, 'Speck'], [0.06, 'Bug'], [0.3, 'Critter'], [1.2, 'Beast'], [2.5, 'Apex'], [10, 'Giant'], [40, 'Colossus'], [110, 'Titan'], [1e9, 'World-Eater']];

  // stars, collectibles and the style collection
  const EXTRAS = {
    par: { lab: 240, city: 420, jungle: 420, museum: 480, metro: 660, ship: 420, fungoria: 480, magmor: 540, void: 780 },
    hats: [
      { id: 'goggles', level: 'lab', name: 'Lab Goggles', icon: '🥽', how: 'Find all 3 DNA vials in The Lab' },
      { id: 'cap', level: 'city', name: 'Street Cap', icon: '🧢', how: 'Find all 3 DNA vials in The City' },
      { id: 'flowers', level: 'jungle', name: 'Flower Crown', icon: '🌺', how: 'Find all 3 DNA vials in The Jungle' },
      { id: 'crown', level: 'museum', name: 'Royal Crown', icon: '👑', how: 'Find all 3 DNA vials in The Museum' },
      { id: 'veins', level: 'metro', name: 'Glowing Veins', icon: '⚡', how: 'Find all 3 DNA vials in The Metropolis' },
      { id: 'antenna', level: 'ship', name: 'Alien Antennae', icon: '📡', how: 'Find all 3 DNA vials on The Mothership' },
      { id: 'mushcap', level: 'fungoria', name: 'Mushroom Cap', icon: '🍄', how: 'Find all 3 DNA vials on Planet Fungoria' },
      { id: 'horns', level: 'magmor', name: 'Lava Horns', icon: '😈', how: 'Find all 3 DNA vials on Planet Magmor' },
      { id: 'astro', level: 'void', name: 'Space Helmet', icon: '🧑‍🚀', how: 'Find all 3 DNA vials in The Void Hive' },
      { id: 'halo', level: 'vr', name: 'Neon Halo', icon: '😇', how: 'Reach Stage 3 in the VR Arena' },
    ],
    skins: [
      { id: 'navy', name: 'Classic Navy', color: 0x1c2438 },
      { id: 'toxic', level: 'lab', name: 'Toxic Green', color: 0x1a4a12, how: 'Absorb every creature in The Lab' },
      { id: 'crimson', level: 'city', name: 'Crimson', color: 0x4a0a12, how: 'Absorb every creature in The City' },
      { id: 'emerald', level: 'jungle', name: 'Jungle Emerald', color: 0x0a3a2e, how: 'Absorb every creature in The Jungle' },
      { id: 'royal', level: 'museum', name: 'Royal Purple', color: 0x2e0e50, how: 'Absorb every creature in The Museum' },
      { id: 'gold', level: 'metro', name: 'Molten Gold', color: 0x6a4a08, how: 'Absorb every creature in The Metropolis' },
      { id: 'alien', level: 'ship', name: 'Alien Lime', color: 0x2a5a08, how: 'Absorb every creature on The Mothership' },
      { id: 'spore', level: 'fungoria', name: 'Spore Teal', color: 0x0a4a5a, how: 'Absorb every creature on Planet Fungoria' },
      { id: 'magma', level: 'magmor', name: 'Magma', color: 0x6a1a04, how: 'Absorb every creature on Planet Magmor' },
      { id: 'cosmic', level: 'void', name: 'Cosmic Violet', color: 0x3a0a5a, how: 'Absorb every creature in The Void Hive' },
    ],
    bosses: {
      lab: { id: 'scientist', name: 'Dr. Helix', size: 1.8, hp: 8, attack: 'freeze', intro: 'The head scientist is back with a freeze-spray. Dodge the ice blasts and hit Dr. Helix with your form action (F) or a tentacle grab!' },
      city: { id: 'cop', name: 'Animal Control', size: 1.9, hp: 9, attack: 'net', tint: 0x6a7a3a, intro: 'Animal Control is here with a net gun! Don\'t get netted — hit back with F or a tentacle grab.' },
      jungle: { id: 'croc', name: 'King Croc', size: 5.5, hp: 10, attack: 'charge', intro: 'The King Croc charges in a straight line. Dodge it and it slams into walls — hit it while it\'s dizzy for double damage!' },
      museum: { id: 'guard', name: 'Guard-Bot 9000', size: 6, hp: 12, attack: 'laser', metal: true, intro: 'The museum\'s security robot fires laser bolts. Keep moving and strike back!' },
      ship: { id: 'alienguard', name: 'Captain Zorbax', size: 5, hp: 14, attack: 'laser', tint: 0x8a2a5a, intro: 'Captain Zorbax blocks the hangar with a laser blaster! Dodge the bolts and hit back with F or a tentacle grab.' },
      fungoria: { id: 'shroomling', name: 'The Spore Queen', size: 22, hp: 15, attack: 'freeze', tint: 0xc83aff, intro: 'The Spore Queen rises from the ground! Her spore clouds slow you down — keep moving and strike!' },
      magmor: { id: 'lavaworm', name: 'Magma Wyrm', size: 60, hp: 16, attack: 'charge', intro: 'The Magma Wyrm charges across the rock! Make it crash into a wall, then hit it while it is dizzy.' },
      void: { id: 'spacewhale', name: 'Void Leviathan', size: 280, hp: 18, attack: 'missile', at: 170, tint: 0x2a0a3a, intro: 'The Void Leviathan guards the Hive Moon and fires comet missiles! Take it down before you can absorb the moon.' },
      metro: { id: 'heli', name: 'Army Gunship', size: 36, hp: 14, attack: 'missile', at: 22, intro: 'An Army Gunship is shielding the Sky Tower! Missiles incoming — take it down before you can absorb the tower.' },
    },
    wanted: {
      city: { witness: ['chihuahua', 'cat', 'dog', 'pigeon', 'squirrel'], heat: 0.55, hunters: [[1, 'cop'], [2, 'cop'], [3, 'police'], [4, 'cop', 'swat'], [5, 'cop', 'swat']] },
      museum: { witness: ['kid', 'visitor', 'scientist', 'janitor', 'guard'], heat: 0.6, hunters: [[1, 'guard'], [2, 'cop'], [3, 'cop', 'swat'], [4, 'cop', 'swat'], [5, 'guard', 'swat']] },
      ship: { witness: ['grey', 'zib', 'brainjelly'], heat: 0.6, hunters: [[1, 'crawlbot'], [2, 'crawlbot'], [2, 'alienguard'], [3, 'alienguard'], [4, 'alienguard', 'swat'], [5, 'alienguard', 'swat']] },
      metro: { witness: ['person', 'cop', 'car', 'taxi', 'police', 'bus', 'truck'], heat: 0.4, hunters: [[1, 'cop'], [1, 'police'], [2, 'police'], [3, 'cop', 'swat'], [3, 'tank'], [4, 'tank'], [5, 'heli']] },
    },
  };

  window.GAMEDATA = { ABILITIES, SPECIES, LEVELS, TIERS, EXTRAS };
})();

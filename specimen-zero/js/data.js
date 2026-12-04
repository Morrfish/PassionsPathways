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
  };
  for (const k in SPECIES) SPECIES[k].id = k;

  const LEVELS = [
    {
      id: 'lab', name: 'The Lab', num: 1, start: 0.01, goal: 0.14,
      story: 'Deep inside Helix Labs, a test tube cracks open. Something small, dark and hungry oozes out across the lab bench. That is you — <b>Specimen Zero</b>. You can cover and absorb any creature smaller than you, and every one makes you bigger.',
      obj0: 'Find a <b>fly</b> and cover it! Walk right into it.',
      obj: 'Grow to <b>14 cm</b>, then squeeze out through the <b>floor vent</b>.',
      exitLabel: 'FLOOR VENT', next: 'You slip through the vent and drop into the city…',
    },
    {
      id: 'city', name: 'The City', num: 2, start: 0.14, goal: 0.9,
      story: 'You squeezed through the vent and splashed out into the city. The alleys are full of bigger critters — and some of them <b>bite back</b>. Watch for red dots on your radar.',
      obj: 'Grow to <b>90 cm</b>, then hide in the back of the <b>Zoo Truck</b>.',
      exitLabel: 'ZOO TRUCK', next: 'The truck rumbles off… all the way to a rainforest rescue centre.',
    },
    {
      id: 'jungle', name: 'The Jungle', num: 3, start: 0.9, goal: 1.6,
      story: 'The zoo truck was headed for a rainforest rescue centre — and you rolled right out into the jungle. Monkeys in the trees, frogs on the ground, jaguars in the shadows. The jungle is <b>full of DNA</b>.',
      obj: 'Grow to <b>1.6 m</b>, then sneak into the <b>Research Crate</b> at the temple.',
      exitLabel: 'RESEARCH CRATE', next: 'The crate is sealed, loaded and shipped to the Natural History Museum…',
    },
    {
      id: 'museum', name: 'The Museum', num: 4, start: 1.6, goal: 3.0, needExhibits: 4,
      story: 'The scientists shipped you to the Natural History Museum. Bad idea. In the <b>Hall of Forms</b> stand empty pedestals. Choose a form with <b>Q</b>, stand on a pedestal and press <b>E</b> to recreate a creature you absorbed — it comes alive as a goo replica and hunts for you!',
      obj: 'Grow to <b>3 m</b> and recreate <b>4 exhibits</b>, then break out the <b>Front Doors</b>.',
      exitLabel: 'FRONT DOORS', next: 'You burst through the museum doors into the heart of the city…',
    },
    {
      id: 'metro', name: 'The Metropolis', num: 5, start: 3.0, goal: 115, final: true,
      story: 'Nothing can stop you now. Cars, buses, trees, whole buildings… In the middle of the city stands the <b>Sky Tower</b>. Grow big enough to swallow it.',
      obj: 'Absorb cars, buses and buildings. Then absorb the <b>Sky Tower</b>!',
      exitLabel: '', next: '',
    },
    {
      id: 'vr', name: 'VR Arena', num: 6, start: 1.0, goal: 4, endless: true,
      story: 'Welcome to the simulation. Data-creatures spawn <b>forever</b>. Absorb them to grow — when you reach <b>4× your size, the whole room expands</b> and everything is giant again. <b>Red glowing viruses</b>, bigger creatures and speeding vehicles will hurt you and make you smaller. How big can you get?',
      obj: 'Endless! Grow to <b>4×</b> to make the room expand. Avoid red viruses.',
      exitLabel: '', next: '',
    },
  ];

  const TIERS = [[0.015, 'Speck'], [0.06, 'Bug'], [0.3, 'Critter'], [1.2, 'Beast'], [2.5, 'Apex'], [10, 'Giant'], [40, 'Colossus'], [110, 'Titan'], [1e9, 'World-Eater']];

  // stars, collectibles and the style collection
  const EXTRAS = {
    par: { lab: 240, city: 360, jungle: 360, museum: 420, metro: 600 },
    hats: [
      { id: 'goggles', level: 'lab', name: 'Lab Goggles', icon: '🥽', how: 'Find all 3 DNA vials in The Lab' },
      { id: 'cap', level: 'city', name: 'Street Cap', icon: '🧢', how: 'Find all 3 DNA vials in The City' },
      { id: 'flowers', level: 'jungle', name: 'Flower Crown', icon: '🌺', how: 'Find all 3 DNA vials in The Jungle' },
      { id: 'crown', level: 'museum', name: 'Royal Crown', icon: '👑', how: 'Find all 3 DNA vials in The Museum' },
      { id: 'veins', level: 'metro', name: 'Glowing Veins', icon: '⚡', how: 'Find all 3 DNA vials in The Metropolis' },
      { id: 'halo', level: 'vr', name: 'Neon Halo', icon: '😇', how: 'Reach Stage 3 in the VR Arena' },
    ],
    skins: [
      { id: 'navy', name: 'Classic Navy', color: 0x1c2438 },
      { id: 'toxic', level: 'lab', name: 'Toxic Green', color: 0x1a4a12, how: 'Absorb every creature in The Lab' },
      { id: 'crimson', level: 'city', name: 'Crimson', color: 0x4a0a12, how: 'Absorb every creature in The City' },
      { id: 'emerald', level: 'jungle', name: 'Jungle Emerald', color: 0x0a3a2e, how: 'Absorb every creature in The Jungle' },
      { id: 'royal', level: 'museum', name: 'Royal Purple', color: 0x2e0e50, how: 'Absorb every creature in The Museum' },
      { id: 'gold', level: 'metro', name: 'Molten Gold', color: 0x6a4a08, how: 'Absorb every creature in The Metropolis' },
    ],
    bosses: {
      lab: { id: 'scientist', name: 'Dr. Helix', size: 1.8, hp: 8, attack: 'freeze', intro: 'The head scientist is back with a freeze-spray. Dodge the ice blasts and hit Dr. Helix with your form action (F) or a tentacle grab!' },
      city: { id: 'cop', name: 'Animal Control', size: 1.9, hp: 9, attack: 'net', tint: 0x6a7a3a, intro: 'Animal Control is here with a net gun! Don\'t get netted — hit back with F or a tentacle grab.' },
      jungle: { id: 'croc', name: 'King Croc', size: 5.5, hp: 10, attack: 'charge', intro: 'The King Croc charges in a straight line. Dodge it and it slams into walls — hit it while it\'s dizzy for double damage!' },
      museum: { id: 'guard', name: 'Guard-Bot 9000', size: 6, hp: 12, attack: 'laser', metal: true, intro: 'The museum\'s security robot fires laser bolts. Keep moving and strike back!' },
      metro: { id: 'heli', name: 'Army Gunship', size: 36, hp: 14, attack: 'missile', at: 22, intro: 'An Army Gunship is shielding the Sky Tower! Missiles incoming — take it down before you can absorb the tower.' },
    },
    wanted: {
      city: { witness: ['chihuahua', 'cat', 'dog', 'pigeon', 'squirrel'], heat: 0.55, hunters: [[1, 'cop'], [2, 'cop'], [3, 'police'], [4, 'cop', 'swat'], [5, 'cop', 'swat']] },
      museum: { witness: ['kid', 'visitor', 'scientist', 'janitor', 'guard'], heat: 0.6, hunters: [[1, 'guard'], [2, 'cop'], [3, 'cop', 'swat'], [4, 'cop', 'swat'], [5, 'guard', 'swat']] },
      metro: { witness: ['person', 'cop', 'car', 'taxi', 'police', 'bus', 'truck'], heat: 0.4, hunters: [[1, 'cop'], [1, 'police'], [2, 'police'], [3, 'cop', 'swat'], [3, 'tank'], [4, 'tank'], [5, 'heli']] },
    },
  };

  window.GAMEDATA = { ABILITIES, SPECIES, LEVELS, TIERS, EXTRAS };
})();

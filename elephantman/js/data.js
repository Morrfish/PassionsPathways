/* Elephantman Smashes the World: levels, story, upgrades and move unlocks. */
window.EM_DATA = (function () {
  const LEVELS = [
    {
      id: 'hometown', name: 'Hometown Havoc', place: 'Millbrook, USA',
      sky: [0x2b3a67, 0xf29e4c], fog: 0x6b5a6e, ground: 0x4c6b3a, road: 0x3a3a40,
      light: 0xffd8a0, sun: [-60, 50, -80],
      styles: [ [0xb8a58a, 0xffe7a0], [0x9c6b54, 0xffd890], [0xd8d0c0, 0xfff0b8], [0x7a8a9a, 0xe8f0ff] ],
      grid: 7, block: 34, hMin: 8, hMax: 22, density: 0.85,
      landmark: 'watertower',
      goal: { type: 'smash', count: 12, text: 'Smash 12 buildings in Millbrook' },
      enemies: ['police'], heatMax: 2, boss: null,
      intro: 'Learn to smash. Punch buildings until their health bars run out.',
      bonus: [{ type: 'scared', n: 15, text: 'Send 15 people running' }, { type: 'topples', n: 10, text: 'Knock over 10 lamps or trees' }, { type: 'combo', n: 5, text: 'Reach a x5 combo' }]
    },
    {
      id: 'neon', name: 'Bigger Games, Higher Stakes', place: 'The Neon Strip',
      sky: [0x10062a, 0x7a1a6a], fog: 0x2a0a3a, ground: 0x2a1a30, road: 0x1a1420,
      light: 0xff8ad8, sun: [40, 60, -60], night: true,
      styles: [ [0x30204a, 0xff4ad8], [0x4a1020, 0xffd040], [0x203a5a, 0x40e8ff], [0x5a4a20, 0xfff080] ],
      grid: 8, block: 36, hMin: 14, hMax: 40, density: 0.9,
      landmark: 'casino',
      goal: { type: 'targets', count: 5, text: 'Wreck all 5 of Ace Malone\'s casinos' },
      enemies: ['police', 'swat'], heatMax: 3, boss: null,
      intro: 'Ace Malone\'s casinos are lit up in gold. Bring them down.',
      bonus: [{ type: 'fistHits', n: 15, text: 'Land 15 Car Fist punches' }, { type: 'throwHits', n: 8, text: 'Hit 8 things with thrown cars' }, { type: 'time', n: 240, text: 'Win in under 4:00' }]
    },
    {
      id: 'bigcity', name: 'Concrete Jungle', place: 'Metro City',
      sky: [0x5a7aa8, 0xd8e4f0], fog: 0x9aa8b8, ground: 0x5a5a5a, road: 0x2e2e32,
      light: 0xfff4e0, sun: [70, 80, 40],
      styles: [ [0x8a8f98, 0xcfe4ff], [0x6a5a50, 0xffe8b0], [0xb0b4bc, 0xa8d0ff], [0x3a4250, 0x90c0ff] ],
      grid: 9, block: 34, hMin: 20, hMax: 60, density: 0.95,
      landmark: 'spire',
      goal: { type: 'boss', count: 1, text: 'Defeat the Bulldozer mega-tank' },
      enemies: ['police', 'swat', 'army', 'tank'], heatMax: 4,
      boss: { kind: 'tank', name: 'BULLDOZER Mega-Tank', hp: 1600, scale: 2.6 },
      intro: 'General Grimes sends the army. Their mega-tank is rolling in.',
      bonus: [{ type: 'roarBest', n: 5, text: 'Stun 5 enemies with one roar' }, { type: 'landmark', n: 1, text: 'Topple the Metro Spire' }, { type: 'kills', n: 25, text: 'Beat 25 enemies' }]
    },
    {
      id: 'neotokyo', name: 'Neon Thunder', place: 'Neo Harbor',
      sky: [0x081028, 0x2a5a9a], fog: 0x14203a, ground: 0x1a2030, road: 0x101420,
      light: 0x8ad0ff, sun: [-50, 70, 50], night: true,
      styles: [ [0x1a2a4a, 0x40ffd8], [0x3a1a3a, 0xff60a0], [0x2a2a2a, 0xfff060], [0x203040, 0x80c0ff] ],
      grid: 9, block: 32, hMin: 18, hMax: 55, density: 0.95,
      landmark: 'pagoda',
      goal: { type: 'boss', count: 1, text: 'Defeat the KAIJU-BUSTER mech' },
      enemies: ['swat', 'army', 'tank', 'heli'], heatMax: 5,
      boss: { kind: 'mech', name: 'KAIJU-BUSTER Mech', hp: 2400, scale: 3 },
      intro: 'A giant robot built just for you. Time to show it who the real giant is.',
      bonus: [{ type: 'combo', n: 8, text: 'Reach a x8 combo' }, { type: 'poundHits', n: 10, text: 'Ground pound 10 things' }, { type: 'nohurt', n: 150, text: 'Take less than 150 damage' }]
    },
    {
      id: 'riviera', name: 'Sky Hornet', place: 'Port Lumière',
      sky: [0xe88a6a, 0xffe0b0], fog: 0xd8a890, ground: 0x7a8a5a, road: 0x6a5a50,
      light: 0xffe0c0, sun: [-80, 30, 0],
      styles: [ [0xe8d8b8, 0xfff0d0], [0xd8b890, 0xffe8b0], [0xc8c0b0, 0xfff4e0], [0xa8b8c8, 0xfff0e0] ],
      grid: 9, block: 34, hMin: 12, hMax: 34, density: 0.9,
      landmark: 'irontower',
      goal: { type: 'boss', count: 1, text: 'Swat the SKY HORNET gunship' },
      enemies: ['army', 'tank', 'heli'], heatMax: 5,
      boss: { kind: 'gunship', name: 'SKY HORNET Gunship', hp: 2600, scale: 3 },
      intro: 'The Sky Hornet hunts from above. Throw cars at it, or leap and punch.',
      bonus: [{ type: 'throwHits', n: 12, text: 'Hit 12 things with thrown cars' }, { type: 'scared', n: 30, text: 'Send 30 people running' }, { type: 'smashed', n: 20, text: 'Smash 20 buildings' }]
    },
    {
      id: 'island', name: 'All In', place: 'Ace\'s Island',
      sky: [0x1a0a0a, 0xa83a1a], fog: 0x3a1a10, ground: 0x6a5a3a, road: 0x2a2020,
      light: 0xffa060, sun: [0, 40, -90], night: true,
      styles: [ [0x2a2a30, 0xff5030], [0x4a3a20, 0xffd040], [0x1a1a1a, 0xff3030], [0x3a3a40, 0xffc080] ],
      grid: 9, block: 36, hMin: 18, hMax: 50, density: 0.9,
      landmark: 'vault',
      goal: { type: 'boss', count: 1, text: 'Beat Ace Malone in the TITAN mech' },
      enemies: ['swat', 'army', 'tank', 'heli'], heatMax: 5,
      boss: { kind: 'titan', name: 'ACE MALONE in the TITAN', hp: 4200, scale: 4 },
      intro: 'Ace has bet everything on the Titan. Time to call his bluff.',
      bonus: [{ type: 'time', n: 300, text: 'Win in under 5:00' }, { type: 'combo', n: 10, text: 'Reach a x10 combo' }, { type: 'topples', n: 25, text: 'Knock over 25 lamps or trees' }]
    }
  ];

  /* Story panels: shown before each level (index) and after the final level ('end'). */
  const STORY = {
    0: [
      ['Millbrook, Friday night', 'It was supposed to be a costume party. You showed up in an inflatable elephant suit, painted green, ready to win the costume contest.'],
      ['The storm', 'Then a green meteor tore out of the clouds and hit the water tower. The Jumbo-Gamma fused you to the suit. Muscle. Trunk. Four tons of attitude.'],
      ['Elephantman', 'Every time you get mad, you get stronger. And the sheriff just called you a "party animal." Time to show Millbrook what a party animal can do.']
    ],
    1: [
      ['Somebody wants you', 'Casino billionaire Ace Malone saw the news. He wants the Jumbo-Gamma power for himself, and he paid the police to bring you in.'],
      ['The Neon Strip', 'Bigger games. Higher stakes. Same guy. Ace\'s five casinos are lit in gold. Wreck them and his money dries up.'],
      ['New move: Car Fists', 'Grab a car with your trunk, then crush it onto your hands. Car Fists hit three times harder until they wear out.']
    ],
    2: [
      ['Project PACHYDERM', 'Ace isn\'t working alone. General Grimes runs a secret army project to capture you, and Ace is paying for all of it.'],
      ['Metro City', 'The army has rolled into Metro City with the BULLDOZER, a tank the size of a house. It\'s waiting for you downtown.'],
      ['New move: Trumpet Roar', 'Let out an elephant trumpet so loud it knocks soldiers flat and cracks every window around you.']
    ],
    3: [
      ['Neo Harbor', 'Grimes has a backup plan: the KAIJU-BUSTER, a battle mech built from your own Jumbo-Gamma readings.'],
      ['It learns', 'The mech copies your stomp. So stomp harder. Leap, then slam down from the sky.'],
      ['New move: JUMBO RAGE', 'Fill the Rage meter, then unleash it. You grow huge, take less damage and hit twice as hard.']
    ],
    4: [
      ['Port Lumière', 'Ace is running. He\'s headed to his private island and he\'s sent the SKY HORNET gunship to cover his escape.'],
      ['Up high', 'You can\'t punch what you can\'t reach. Throw cars, leap high and flap those big ears to glide into it.']
    ],
    5: [
      ['Ace\'s Island', 'The vault. The labs. And the TITAN, a giant mech powered by stolen Jumbo-Gamma. Ace climbs inside.'],
      ['All in', '"You can\'t beat the house, big guy." Ace has never met an elephant who doesn\'t forget a grudge.']
    ],
    end: [
      ['Fold', 'The Titan crashes into the vault and a mountain of casino chips spills into the sea. Ace Malone crawls out and the real police take him away.'],
      ['Project PACHYDERM is over', 'General Grimes salutes. "We had you all wrong, big guy." The army helps rebuild every city.'],
      ['Same guy', 'Back home in Millbrook, the water tower is fixed and the costume contest is back on. Guess who wins. THE END... for now.']
    ]
  };

  /* Moves. unlock = level index where the move first becomes available. */
  const MOVES = [
    { id: 'punch', name: 'Smash Punch', key: 'Click / J', pad: 'X', unlock: 0 },
    { id: 'grab', name: 'Trunk Grab & Throw', key: 'E', pad: 'B', unlock: 0 },
    { id: 'charge', name: 'Stampede Charge', key: 'Shift', pad: 'RB', unlock: 0 },
    { id: 'jump', name: 'Leap / Ground Pound / Ear Glide', key: 'Space', pad: 'A', unlock: 0 },
    { id: 'carfists', name: 'Car Fists', key: 'F', pad: 'Y', unlock: 1 },
    { id: 'roar', name: 'Trumpet Roar', key: 'R', pad: 'LB', unlock: 2 },
    { id: 'rage', name: 'JUMBO RAGE', key: 'Q', pad: 'RT', unlock: 3 }
  ];

  /* Upgrades bought with Smash Bucks between levels. */
  const UPGRADES = [
    { id: 'fist', name: 'Iron Fists', desc: 'Punch damage +25% each level', max: 5, cost: [150, 300, 550, 900, 1400] },
    { id: 'hide', name: 'Thick Hide', desc: 'Max health +20% each level', max: 5, cost: [150, 300, 550, 900, 1400] },
    { id: 'stampede', name: 'Stampede', desc: 'Charge hits harder and lasts longer', max: 4, cost: [200, 400, 700, 1100] },
    { id: 'trunk', name: 'Trunk Strength', desc: 'Thrown objects do more damage', max: 4, cost: [200, 400, 700, 1100] },
    { id: 'stomp', name: 'Earthquake Stomp', desc: 'Bigger ground pound radius and damage', max: 4, cost: [200, 400, 700, 1100] },
    { id: 'roar', name: 'Mega Trumpet', desc: 'Roar reaches farther and recharges faster', max: 3, cost: [300, 600, 1000], needs: 2 },
    { id: 'rage', name: 'Bottomless Rage', desc: 'JUMBO RAGE lasts longer', max: 3, cost: [400, 800, 1200], needs: 3 },
    { id: 'fists', name: 'Scrap Gauntlets', desc: 'Car Fists last more punches', max: 3, cost: [250, 500, 800], needs: 1 }
  ];

  return { LEVELS, STORY, MOVES, UPGRADES };
})();

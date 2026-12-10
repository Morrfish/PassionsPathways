// Wildkin Outpost: game data (elements, moves, critters, crops, zones, rivals)
'use strict';

const ELEMENTS = {
  leaf:  { name: 'Leaf',  col: '#5cc94a', icon: '🍃', strong: ['tide', 'stone'] },
  tide:  { name: 'Tide',  col: '#3fa9f5', icon: '💧', strong: ['ember', 'stone'] },
  ember: { name: 'Ember', col: '#ff7a2f', icon: '🔥', strong: ['leaf', 'shade'] },
  spark: { name: 'Spark', col: '#ffd23a', icon: '⚡', strong: ['tide', 'shade'] },
  stone: { name: 'Stone', col: '#b49a74', icon: '🪨', strong: ['ember', 'spark'] },
  shade: { name: 'Shade', col: '#9a6cff', icon: '🌙', strong: ['leaf', 'stone'] },
  wild:  { name: 'Wild',  col: '#d8d0c0', icon: '🐾', strong: [] },
};

function typeMult(atkEl, defEl) {
  let m = 1;
  if (ELEMENTS[atkEl] && ELEMENTS[atkEl].strong.includes(defEl)) m *= 1.6;
  if (ELEMENTS[defEl] && ELEMENTS[defEl].strong.includes(atkEl)) m *= 0.6;
  return m;
}

// fx: heal | buff (atk up) | guard (def up) | weaken (foe def down) | burn | stun | drain
const MOVES = {
  tackle:    { name: 'Tackle',       el: 'wild',  pow: 36, acc: 100 },
  scratch:   { name: 'Scratch',      el: 'wild',  pow: 40, acc: 95 },
  roar:      { name: 'Big Roar',     el: 'wild',  pow: 0,  acc: 100, fx: 'buff', desc: 'Raise your attack' },
  curl:      { name: 'Curl Up',      el: 'wild',  pow: 0,  acc: 100, fx: 'guard', desc: 'Raise your defense' },
  leafdart:  { name: 'Leaf Dart',    el: 'leaf',  pow: 42, acc: 100 },
  vinelash:  { name: 'Vine Lash',    el: 'leaf',  pow: 62, acc: 92 },
  sapsip:    { name: 'Sap Sip',      el: 'leaf',  pow: 40, acc: 100, fx: 'drain', desc: 'Steals health' },
  bloom:     { name: 'Bloom Burst',  el: 'leaf',  pow: 88, acc: 85 },
  splash:    { name: 'Bubble Pop',   el: 'tide',  pow: 42, acc: 100 },
  tidecrash: { name: 'Tide Crash',   el: 'tide',  pow: 64, acc: 92 },
  mist:      { name: 'Healing Mist', el: 'tide',  pow: 0,  acc: 100, fx: 'heal', desc: 'Heal 35% health' },
  maelstrom: { name: 'Maelstrom',    el: 'tide',  pow: 88, acc: 85 },
  ember:     { name: 'Ember Flick',  el: 'ember', pow: 42, acc: 100 },
  scorch:    { name: 'Scorch',       el: 'ember', pow: 50, acc: 95, fx: 'burn', desc: 'May burn the foe' },
  flamedash: { name: 'Flame Dash',   el: 'ember', pow: 66, acc: 92 },
  inferno:   { name: 'Inferno',      el: 'ember', pow: 90, acc: 85 },
  zap:       { name: 'Zap',          el: 'spark', pow: 42, acc: 100 },
  jolt:      { name: 'Static Jolt',  el: 'spark', pow: 48, acc: 95, fx: 'stun', desc: 'May stun the foe' },
  voltfang:  { name: 'Volt Fang',    el: 'spark', pow: 66, acc: 92 },
  thunder:   { name: 'Thunderclap',  el: 'spark', pow: 90, acc: 85 },
  pebble:    { name: 'Pebble Toss',  el: 'stone', pow: 42, acc: 100 },
  harden:    { name: 'Rock Shell',   el: 'stone', pow: 0,  acc: 100, fx: 'guard', desc: 'Raise your defense' },
  rockslam:  { name: 'Rock Slam',    el: 'stone', pow: 66, acc: 90 },
  quake:     { name: 'Quake',        el: 'stone', pow: 90, acc: 85 },
  shadow:    { name: 'Shadow Nip',   el: 'shade', pow: 42, acc: 100 },
  hex:       { name: 'Moon Hex',     el: 'shade', pow: 0,  acc: 95, fx: 'weaken', desc: 'Lower foe defense' },
  nightbite: { name: 'Night Bite',   el: 'shade', pow: 66, acc: 92 },
  eclipse:   { name: 'Eclipse',      el: 'shade', pow: 90, acc: 85 },
  aurora:    { name: 'Aurora Beam',  el: 'spark', pow: 100, acc: 95 },
  starfall:  { name: 'Starfall',     el: 'shade', pow: 100, acc: 95 },
};

// art: type quad|frog|fly|bird ; body [rx,ry]; head r; leg length
// evo: species stage 2 is the same entry with stage:2 (art2 overrides merge onto art)
const SPECIES = {
  axolittle: {
    name: 'Axolittle', evoName: 'Axolumen', el: 'tide', rarity: 1,
    base: { hp: 62, atk: 48, def: 50, spd: 52 },
    learn: [[1, 'tackle'], [1, 'splash'], [5, 'mist'], [9, 'tidecrash'], [16, 'maelstrom']],
    evo: { lv: 10, pw: 4 },
    dex: 'Smiles even when it is grumpy. Its frilly gills taste the water for danger.',
    art: { type: 'quad', col: '#2b3442', belly: '#e9eef5', acc: '#6fc6ff', eye: 'big', ears: 'none', tail: 'paddle', extras: ['gills', 'spots'], body: [44, 20], head: 27, leg: 11, headY: -38 },
    art2: { col: '#1d2a3c', acc: '#8fe4ff', extras: ['gills', 'spots', 'glowgill', 'aura'] },
  },
  bandleaf: {
    name: 'Bandleaf', evoName: 'Grovebandit', el: 'leaf', rarity: 1,
    base: { hp: 60, atk: 52, def: 48, spd: 56 },
    learn: [[1, 'scratch'], [1, 'leafdart'], [5, 'sapsip'], [9, 'vinelash'], [16, 'bloom']],
    evo: { lv: 10, pw: 4 },
    dex: 'Steals berries from camps and cries when caught. The leaf on its head never falls off.',
    art: { type: 'quad', col: '#9a8670', belly: '#e9dcc6', acc: '#7ed957', eye: 'big', ears: 'round', tail: 'ringed', extras: ['mask', 'leaf', 'scarf'], body: [34, 26], head: 30, leg: 16 },
    art2: { col: '#7f6a54', extras: ['mask', 'leaf', 'leafcape', 'scarf', 'aura'] },
  },
  fangpaw: {
    name: 'Fangpaw', evoName: 'Sabrevolt', el: 'spark', rarity: 2,
    base: { hp: 58, atk: 62, def: 44, spd: 60 },
    learn: [[1, 'scratch'], [1, 'zap'], [6, 'roar'], [10, 'voltfang'], [18, 'thunder']],
    evo: { lv: 13, pw: 6 },
    dex: 'A grumpy little sabre cub. Static crackles off its stripes when it is annoyed.',
    art: { type: 'quad', col: '#d9735a', belly: '#f2efe8', acc: '#ffe08a', eye: 'slit', ears: 'pointy', tail: 'thin', extras: ['stripes', 'fangs', 'crest', 'claws'], body: [38, 25], head: 29, leg: 20 },
    art2: { col: '#c95f4c', extras: ['stripes', 'fangs', 'crest', 'claws', 'sparks', 'aura'] },
  },
  emberkit: {
    name: 'Emberkit', evoName: 'Pyrefox', el: 'ember', rarity: 1,
    base: { hp: 56, atk: 58, def: 44, spd: 62 },
    learn: [[1, 'scratch'], [1, 'ember'], [5, 'scorch'], [9, 'flamedash'], [16, 'inferno']],
    evo: { lv: 10, pw: 4 },
    dex: 'Its tail is a real flame. It naps next to campfires and thinks they are its parents.',
    art: { type: 'quad', col: '#f08a3c', belly: '#fff1dc', acc: '#ffd04a', eye: 'big', ears: 'pointy', tail: 'flame', extras: ['whiskers'], body: [34, 22], head: 28, leg: 18 },
    art2: { col: '#e06a2a', extras: ['whiskers', 'flameback', 'aura'] },
  },
  pebblet: {
    name: 'Pebblet', evoName: 'Bouldrake', el: 'stone', rarity: 1,
    base: { hp: 70, atk: 46, def: 64, spd: 34 },
    learn: [[1, 'tackle'], [1, 'pebble'], [5, 'harden'], [9, 'rockslam'], [16, 'quake']],
    evo: { lv: 11, pw: 5 },
    dex: 'Rolls into a ball and pretends to be a rock. It is very good at it.',
    art: { type: 'quad', col: '#a89b8a', belly: '#e8dcc8', acc: '#7c6f60', eye: 'big', ears: 'round', tail: 'stub', extras: ['shell'], body: [38, 26], head: 24, leg: 12 },
    art2: { col: '#8d8070', extras: ['shell', 'horns', 'crystals', 'aura'] },
  },
  glimmoth: {
    name: 'Glimmoth', evoName: 'Voltmoth', el: 'spark', rarity: 2,
    base: { hp: 52, atk: 56, def: 42, spd: 70 },
    learn: [[1, 'tackle'], [1, 'zap'], [6, 'jolt'], [11, 'voltfang'], [18, 'thunder']],
    evo: { lv: 12, pw: 5 },
    dex: 'Fluttering dust from its wings glows for hours. Campers use it as a night light.',
    art: { type: 'fly', col: '#f2e6c8', belly: '#fff8e8', acc: '#ffd23a', eye: 'big', ears: 'none', tail: 'none', extras: ['wings', 'antennae', 'fluff'], body: [22, 26], head: 22, leg: 0 },
    art2: { acc: '#ffea4a', extras: ['wings', 'antennae', 'fluff', 'sparks', 'aura'] },
  },
  mossip: {
    name: 'Mossip', evoName: 'Mossmajor', el: 'leaf', rarity: 1,
    base: { hp: 66, atk: 50, def: 54, spd: 44 },
    learn: [[1, 'tackle'], [1, 'leafdart'], [5, 'curl'], [9, 'vinelash'], [16, 'bloom']],
    evo: { lv: 11, pw: 4 },
    dex: 'Moss grows on its back. Little flowers bloom there when it is happy.',
    art: { type: 'frog', col: '#6bbf6a', belly: '#e8f5c8', acc: '#3e8f45', eye: 'big', ears: 'none', tail: 'none', extras: ['moss'], body: [38, 26], head: 28, leg: 12 },
    art2: { col: '#4ea457', extras: ['moss', 'flowers', 'crown', 'aura'] },
  },
  duskhoot: {
    name: 'Duskhoot', evoName: 'Nocthorn', el: 'shade', rarity: 2,
    base: { hp: 60, atk: 56, def: 50, spd: 56 },
    learn: [[1, 'tackle'], [1, 'shadow'], [6, 'hex'], [11, 'nightbite'], [18, 'eclipse']],
    evo: { lv: 13, pw: 6 },
    dex: 'It stares at you without blinking. It is not being rude. It is just thinking.',
    art: { type: 'bird', col: '#5a4a7a', belly: '#d8cce8', acc: '#ffcf5a', eye: 'owl', ears: 'tuft', tail: 'none', extras: [], body: [30, 34], head: 0, leg: 6 },
    art2: { col: '#3e3260', extras: ['horns', 'stars', 'aura'] },
  },
  puddlepup: {
    name: 'Puddlepup', evoName: 'Torrentter', el: 'tide', rarity: 1,
    base: { hp: 64, atk: 54, def: 48, spd: 54 },
    learn: [[1, 'tackle'], [1, 'splash'], [6, 'roar'], [10, 'tidecrash'], [17, 'maelstrom']],
    evo: { lv: 11, pw: 5 },
    dex: 'Splashes in every puddle it finds. It holds hands with its friends while sleeping.',
    art: { type: 'quad', col: '#7a5a44', belly: '#f0e2cc', acc: '#5ab8ff', eye: 'big', ears: 'round', tail: 'thick', extras: ['whiskers'], body: [40, 21], head: 26, leg: 12 },
    art2: { col: '#5e4434', extras: ['whiskers', 'waves', 'aura'] },
  },
  cindermole: {
    name: 'Cindermole', evoName: 'Magmole', el: 'ember', rarity: 2,
    base: { hp: 68, atk: 58, def: 56, spd: 38 },
    learn: [[1, 'scratch'], [1, 'ember'], [6, 'harden'], [11, 'flamedash'], [18, 'inferno']],
    evo: { lv: 13, pw: 6 },
    dex: 'Digs warm tunnels under volcanoes. Its pink nose is always a little bit hot.',
    art: { type: 'quad', col: '#4a3a3a', belly: '#8a6a5a', acc: '#ff6a3a', eye: 'small', ears: 'none', tail: 'stub', extras: ['digclaws', 'snout', 'embers'], body: [38, 24], head: 25, leg: 12 },
    art2: { extras: ['digclaws', 'snout', 'embers', 'flameback', 'aura'] },
  },
  gloomcat: {
    name: 'Gloomcat', evoName: 'Umbralynx', el: 'shade', rarity: 2,
    base: { hp: 56, atk: 62, def: 44, spd: 66 },
    learn: [[1, 'scratch'], [1, 'shadow'], [6, 'hex'], [10, 'nightbite'], [17, 'eclipse']],
    evo: { lv: 12, pw: 6 },
    dex: 'Only its glowing eyes show at night. It purrs so quietly that only moths can hear.',
    art: { type: 'quad', col: '#2e2a3e', belly: '#4a4462', acc: '#b98aff', eye: 'glow', ears: 'pointy', tail: 'thin', extras: ['whiskers', 'moonmark'], body: [34, 22], head: 26, leg: 18 },
    art2: { extras: ['whiskers', 'moonmark', 'tufts', 'stars', 'aura'] },
  },
  burrowbun: {
    name: 'Burrowbun', evoName: 'Cragbun', el: 'stone', rarity: 1,
    base: { hp: 60, atk: 54, def: 56, spd: 58 },
    learn: [[1, 'tackle'], [1, 'pebble'], [5, 'curl'], [9, 'rockslam'], [16, 'quake']],
    evo: { lv: 10, pw: 4 },
    dex: 'Its long ears are tipped with pebbles. It thumps the ground to call its friends.',
    art: { type: 'quad', col: '#c9b8a0', belly: '#fbf4e8', acc: '#8a7a68', eye: 'big', ears: 'long', tail: 'fluffy', extras: ['pebbletips'], body: [30, 24], head: 27, leg: 13 },
    art2: { col: '#b5a28a', extras: ['pebbletips', 'crystals', 'aura'] },
  },
  aurorath: {
    name: 'Aurorath', evoName: 'Aurorath', el: 'spark', rarity: 5, legend: true,
    base: { hp: 84, atk: 78, def: 70, spd: 74 },
    learn: [[1, 'voltfang'], [1, 'nightbite'], [1, 'aurora'], [1, 'starfall']],
    evo: null,
    dex: 'The starlit stag of the old forest. It only appears to the greatest Wildkin keeper.',
    art: { type: 'quad', col: '#e8f0ff', belly: '#ffffff', acc: '#9ae6ff', eye: 'glow', ears: 'pointy', tail: 'fluffy', extras: ['antlers', 'stars', 'aura', 'mane'], body: [40, 26], head: 26, leg: 26 },
  },
};
const SPECIES_ORDER = ['axolittle', 'bandleaf', 'emberkit', 'puddlepup', 'mossip', 'pebblet', 'burrowbun', 'fangpaw', 'glimmoth', 'cindermole', 'gloomcat', 'duskhoot', 'aurorath'];
const STARTERS = ['axolittle', 'bandleaf', 'emberkit'];

const CROPS = {
  sunberry:   { name: 'Sunberry',     el: 'leaf',  grow: 40,  seed: 5,  sell: 9,  col: '#ff4a6a', icon: '🍓', unlock: 0 },
  tidebulb:   { name: 'Tidebulb',     el: 'tide',  grow: 60,  seed: 8,  sell: 14, col: '#4ac0ff', icon: '🫐', unlock: 0 },
  emberpep:   { name: 'Ember Pepper', el: 'ember', grow: 75,  seed: 10, sell: 17, col: '#ff6a1a', icon: '🌶️', unlock: 1 },
  glowcap:    { name: 'Glowcap',      el: 'spark', grow: 90,  seed: 12, sell: 21, col: '#ffe44a', icon: '🍄', unlock: 2 },
  stoneroot:  { name: 'Stoneroot',    el: 'stone', grow: 110, seed: 14, sell: 25, col: '#c8a070', icon: '🥔', unlock: 3 },
  duskplum:   { name: 'Dusk Plum',    el: 'shade', grow: 130, seed: 16, sell: 30, col: '#8a4aff', icon: '🍇', unlock: 4 },
};
const CROP_ORDER = ['sunberry', 'tidebulb', 'emberpep', 'glowcap', 'stoneroot', 'duskplum'];

const ZONES = [
  { id: 'woods', name: 'Mossy Woods',    lv: [2, 5],   need: 0, pool: ['bandleaf', 'mossip', 'burrowbun', 'pebblet', 'axolittle'], sky: ['#9fe0a8', '#e8f6d0'], ground: '#6cb85a', accent: '#3f8a3a' },
  { id: 'shore', name: 'Tidepool Shore', lv: [5, 9],   need: 2, pool: ['puddlepup', 'axolittle', 'glimmoth', 'pebblet', 'mossip'], sky: ['#8fd8ff', '#e6f8ff'], ground: '#e6d29a', accent: '#4aa8d8' },
  { id: 'ridge', name: 'Ember Ridge',    lv: [8, 13],  need: 4, pool: ['emberkit', 'cindermole', 'fangpaw', 'burrowbun', 'pebblet'], sky: ['#ffb27a', '#ffe8c8'], ground: '#a8704a', accent: '#ff7a2f' },
  { id: 'hollow', name: 'Shade Hollow',  lv: [12, 17], need: 6, pool: ['duskhoot', 'gloomcat', 'glimmoth', 'fangpaw', 'cindermole'], sky: ['#4a3a7a', '#a890d8'], ground: '#4a5a6a', accent: '#b98aff' },
  { id: 'peak', name: 'Storm Peak',      lv: [16, 24], need: 8, pool: ['fangpaw', 'glimmoth', 'duskhoot', 'gloomcat', 'cindermole', 'puddlepup'], sky: ['#6a7a9a', '#d8e0f0'], ground: '#8a8a9a', accent: '#ffd23a', evoChance: 0.35 },
];

const RIVALS = [
  { name: 'Pip',     title: 'Camp Kid',         col: '#ff8a5a', team: [['bandleaf', 4, 0], ['burrowbun', 4, 0]], coins: 80 },
  { name: 'Marisol', title: 'Pond Watcher',     col: '#3fa9f5', team: [['axolittle', 6, 1], ['puddlepup', 7, 1]], coins: 120 },
  { name: 'Theo',    title: 'Bug Catcher',      col: '#ffd23a', team: [['glimmoth', 8, 1], ['mossip', 8, 2], ['glimmoth', 9, 2]], coins: 160 },
  { name: 'Rocky',   title: 'Hiker',            col: '#b49a74', team: [['pebblet', 10, 2], ['burrowbun', 10, 3], ['pebblet', 11, 3]], coins: 200 },
  { name: 'Juno',    title: 'Fire Dancer',      col: '#ff7a2f', team: [['emberkit', 12, 3], ['cindermole', 12, 3], ['emberkit', 13, 4]], coins: 260 },
  { name: 'Wren',    title: 'Night Ranger',     col: '#9a6cff', team: [['duskhoot', 14, 4], ['gloomcat', 14, 4], ['glimmoth', 15, 5]], coins: 320 },
  { name: 'Hal',     title: 'Storm Chaser',     col: '#ffd23a', team: [['fangpaw', 16, 5], ['glimmoth', 16, 5, 2], ['fangpaw', 17, 6, 2]], coins: 400 },
  { name: 'Odessa',  title: 'Lab Scientist',    col: '#2ad8a8', team: [['axolittle', 18, 7, 2], ['cindermole', 18, 7, 2], ['bandleaf', 19, 7, 2]], coins: 480 },
  { name: 'Vex',     title: 'Shadow Captain',   col: '#7a4aff', team: [['gloomcat', 21, 8, 2], ['duskhoot', 21, 8, 2], ['fangpaw', 22, 8, 2]], coins: 560 },
  { name: 'Sterling', title: 'Arena Champion',  col: '#ffcf3a', team: [['pebblet', 24, 10, 2], ['emberkit', 24, 10, 2], ['puddlepup', 25, 10, 2], ['fangpaw', 26, 10, 2]], coins: 1000 },
];
const RANKS = ['Rookie', 'Bronze I', 'Bronze II', 'Bronze III', 'Silver I', 'Silver II', 'Silver III', 'Gold I', 'Gold II', 'Gold III', 'Champion'];

// building upgrade costs
const UPGRADES = {
  lab:  { name: 'Charge Lab', max: 5, cost: [0, 250, 600, 1200, 2200] },   // max power = 2 + level*3 -> 5,8,11,14,17
  farm: { name: 'Farm Plots', max: 6, cost: [0, 0, 150, 350, 700, 1200] }, // number of plots
  tent: { name: 'Rest Tent',  max: 3, cost: [0, 300, 900] },
};

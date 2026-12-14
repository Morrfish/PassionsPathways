// Mr. Morris's Game Studio: starter games. Each one is a complete, playable game that
// students can pull apart and change.
(function () {
  'use strict';
  const A = window.GS_ART, C = window.GS_CAT;

  let seq = 0;
  const id = p => p + Date.now().toString(36) + (++seq).toString(36);

  function thing(name, art, extra) {
    const s = A.size(art);
    return Object.assign({ id: id('t'), name, kind: 'sprite', art, w: s.w, h: s.h, tile: false, layer: 1, powers: [] }, extra || {});
  }
  function power(type, settings) { return Object.assign(C.newPower(C.POWER_BY[type]), settings || {}); }
  function step(list, type, params) { return Object.assign(C.newStep(list === 'when' ? C.WHEN_BY[type] : C.DO_BY[type]), params || {}); }
  const W = (type, p) => step('when', type, p);
  const D = (type, p) => step('do', type, p);
  function item(t, x, y, w, h) { const it = { id: id('i'), thing: t.id, x, y }; if (w) it.w = w; if (h) it.h = h; return it; }
  function base(title, levels, things, rules, counters, extra) {
    return Object.assign({ v: 1, id: id('g'), title, width: 800, height: 450, things, levels, rules: rules.map(r => Object.assign({ id: id('r') }, r)), counters: counters || [], art: {} }, extra || {});
  }

  function blank() {
    return base('My Game', [{ id: id('l'), name: 'Level 1', bg: '#8fd3ff', w: 800, h: 450, items: [] }], [], [], [{ name: 'Score', start: 0, show: true }]);
  }

  function platformer() {
    const player = thing('Player', 'hero', { powers: [power('platformer'), power('camera'), power('stay', { bottom: false })] });
    const ground = thing('Ground', 'grass', { tile: true, w: 48, h: 48, layer: 0, powers: [power('solid')] });
    const brick = thing('Brick', 'brick', { tile: true, w: 48, h: 48, layer: 0, powers: [power('solid')] });
    const coin = thing('Coin', 'coin', { powers: [power('float')] });
    const slime = thing('Slime', 'slime', { powers: [power('patrol', { speed: 70 })] });
    const spikes = thing('Spikes', 'spikes', { tile: true, layer: 0 });
    const flag = thing('Flag', 'flag');
    const cloud = thing('Cloud', 'cloud', { layer: 0 });
    const bush = thing('Bush', 'bush', { layer: 0 });
    const G = 402; // top of the ground
    const coinsRow = (x, y, n) => Array.from({ length: n }, (_, i) => item(coin, x + i * 48, y));
    const l1 = { id: id('l'), name: 'Level 1', bg: '#8fd3ff', w: 2400, h: 450, items: [
      item(cloud, 120, 60), item(cloud, 620, 110), item(cloud, 1180, 50), item(cloud, 1760, 95), item(cloud, 2150, 60),
      item(bush, 260, G - 24), item(bush, 1180, G - 24), item(bush, 2050, G - 24),
      item(ground, 0, G, 960, 48), item(ground, 1104, G, 576, 48), item(ground, 1824, G, 576, 48),
      item(brick, 384, 312, 144, 48), item(brick, 1248, 312, 144, 48), item(brick, 1440, 216, 96, 48),
      ...coinsRow(400, 262, 3), ...coinsRow(700, 350, 3), ...coinsRow(1260, 262, 3), ...coinsRow(1452, 166, 2), ...coinsRow(1900, 350, 4),
      item(slime, 640, G - 30), item(slime, 1350, G - 30), item(slime, 2000, G - 30),
      item(spikes, 1584, G - 30, 48, 30),
      item(flag, 2300, G - 48),
      item(player, 80, 300),
    ] };
    const l2 = { id: id('l'), name: 'Level 2', bg: '#ffb88a', w: 2000, h: 450, items: [
      item(cloud, 200, 70), item(cloud, 900, 50), item(cloud, 1500, 90),
      item(ground, 0, G, 480, 48), item(ground, 624, G, 384, 48), item(ground, 1152, G, 288, 48), item(ground, 1584, G, 416, 48),
      item(brick, 480, 300, 144, 48), item(brick, 1008, 260, 144, 48), item(brick, 1440, 300, 144, 48),
      ...coinsRow(496, 250, 3), ...coinsRow(1024, 210, 3), ...coinsRow(1456, 250, 3), ...coinsRow(700, 350, 3),
      item(slime, 800, G - 30), item(slime, 1250, G - 30), item(slime, 1700, G - 30),
      item(spikes, 336, G - 30, 96, 30), item(spikes, 1296, G - 30, 48, 30),
      item(flag, 1900, G - 48),
      item(player, 60, 300),
    ] };
    const ouch = [D('add', { n: -1, counter: 'Lives' }), D('respawn', { a: player.id }), D('sound', { sound: 'hit' }), D('shake')];
    const rules = [
      { when: [W('start')], do: [D('message', { text: 'Get to the flag!', sec: 2 })] },
      { when: [W('jumps', { a: player.id })], do: [D('sound', { sound: 'jump' })] },
      { when: [W('touch', { a: player.id, b: coin.id })], do: [D('remove', { a: coin.id }), D('add', { n: 1, counter: 'Score' }), D('sound', { sound: 'coin' })] },
      { when: [W('touch', { a: player.id, b: slime.id }), W('falling', { a: player.id })], do: [D('remove', { a: slime.id }), D('jump', { a: player.id }), D('add', { n: 5, counter: 'Score' }), D('sound', { sound: 'pop' })] },
      { when: [W('touch', { a: player.id, b: slime.id })], do: ouch.map(s => Object.assign({}, s)) },
      { when: [W('touch', { a: player.id, b: spikes.id })], do: ouch.map(s => Object.assign({}, s)) },
      { when: [W('leaves', { a: player.id })], do: ouch.map(s => Object.assign({}, s)) },
      { when: [W('check', { counter: 'Lives', op: '≤', n: 0 })], do: [D('gameOver', { text: 'Game over!\nScore: {Score}' })] },
      { when: [W('touch', { a: player.id, b: flag.id })], do: [D('sound', { sound: 'powerup' }), D('next')] },
    ];
    return base('Jump and Run', [l1, l2], [player, ground, brick, coin, slime, spikes, flag, cloud, bush], rules,
      [{ name: 'Score', start: 0, show: true }, { name: 'Lives', start: 3, show: true }]);
  }

  function maze() {
    const player = thing('Explorer', 'explorer', { powers: [power('topdown', { speed: 200 })] });
    const wall = thing('Wall', 'stone', { tile: true, w: 48, h: 48, layer: 0, powers: [power('solid')] });
    const gem = thing('Gem', 'gem', { powers: [power('float', { height: 4 })] });
    const ghost = thing('Ghost', 'ghost', { powers: [power('chase', { speed: 70 })] });
    ghost.powers[0].target = player.id;
    const items = [
      item(wall, 0, 0, 800, 24), item(wall, 0, 426, 800, 24), item(wall, 0, 0, 24, 450), item(wall, 776, 0, 24, 450),
      item(wall, 120, 96, 48, 192), item(wall, 264, 24, 48, 144), item(wall, 264, 264, 240, 48), item(wall, 408, 96, 192, 48),
      item(wall, 600, 192, 48, 168), item(wall, 120, 360, 192, 48), item(wall, 456, 360, 48, 66), item(wall, 696, 96, 80, 48),
    ];
    [[60, 60], [200, 60], [340, 60], [520, 200], [700, 60], [700, 300], [540, 380], [380, 200], [60, 300], [200, 320], [360, 380], [680, 390]]
      .forEach(([x, y]) => items.push(item(gem, x, y)));
    items.push(item(ghost, 700, 230), item(player, 48, 200));
    const rules = [
      { when: [W('start')], do: [D('message', { text: 'Grab every gem!\nWatch out for the ghost.', sec: 2.5 })] },
      { when: [W('touch', { a: player.id, b: gem.id })], do: [D('remove', { a: gem.id }), D('add', { n: 1, counter: 'Gems' }), D('sound', { sound: 'coin' })] },
      { when: [W('count', { a: gem.id, op: '=', n: 0 })], do: [D('win', { text: 'You got all the gems!' })] },
      { when: [W('touch', { a: ghost.id, b: player.id })], do: [D('add', { n: -1, counter: 'Lives' }), D('respawn', { a: player.id }), D('respawn', { a: ghost.id }), D('sound', { sound: 'hit' }), D('shake')] },
      { when: [W('check', { counter: 'Lives', op: '≤', n: 0 })], do: [D('gameOver', { text: 'The ghost got you!' })] },
    ];
    return base('Gem Maze', [{ id: id('l'), name: 'Maze', bg: '#2f3651', w: 800, h: 450, items }], [player, wall, gem, ghost], rules,
      [{ name: 'Gems', start: 0, show: true }, { name: 'Lives', start: 3, show: true }]);
  }

  function shooter() {
    const laser = thing('Laser', 'laser');
    const ship = thing('Ship', 'ship', { powers: [power('topdown', { speed: 300 }), power('stay'), power('shooter', { key: 'Space', dir: 'up', speed: 600, wait: 0.22 })] });
    ship.powers[2].shot = laser.id;
    const rock = thing('Rock', 'rock', { powers: [power('mover', { dir: 'down', speed: 140 }), power('spin', { speed: 90 })] });
    const star = thing('Star', 'twinkle', { layer: 0 });
    const items = [];
    for (let i = 0; i < 28; i++) items.push(item(star, (i * 137) % 780 + 10, (i * 89) % 430 + 10));
    items.push(item(ship, 376, 360));
    const rules = [
      { when: [W('start')], do: [D('message', { text: 'Arrows to fly, Space to shoot!', sec: 2.5 })] },
      { when: [W('every', { sec: 0.9 })], do: [D('createEdge', { a: rock.id, edge: 'top' })] },
      { when: [W('shoots', { a: ship.id })], do: [D('sound', { sound: 'laser' })] },
      { when: [W('touch', { a: laser.id, b: rock.id })], do: [D('remove', { a: laser.id }), D('remove', { a: rock.id }), D('add', { n: 10, counter: 'Score' }), D('sound', { sound: 'boom' })] },
      { when: [W('touch', { a: rock.id, b: ship.id })], do: [D('remove', { a: rock.id }), D('add', { n: -1, counter: 'Shields' }), D('sound', { sound: 'hit' }), D('shake')] },
      { when: [W('check', { counter: 'Shields', op: '≤', n: 0 })], do: [D('gameOver', { text: 'Your ship broke!\nScore: {Score}' })] },
      { when: [W('check', { counter: 'Score', op: '≥', n: 300 })], do: [D('win', { text: 'Space is safe!\nScore: {Score}' })] },
    ];
    return base('Space Blaster', [{ id: id('l'), name: 'Space', bg: '#0b0d2b', w: 800, h: 450, items }], [ship, laser, rock, star], rules,
      [{ name: 'Score', start: 0, show: true }, { name: 'Shields', start: 3, show: true }]);
  }

  function clicker() {
    const bug = thing('Bat', 'bat', { powers: [power('bounce', { speed: 160 })] });
    const label = { id: id('t'), name: 'Timer label', kind: 'text', text: 'Time: {Time}', size: 26, color: '#ffffff', fixed: true, layer: 2, w: 140, h: 32, powers: [] };
    const tree = thing('Tree', 'tree', { layer: 0 });
    const items = [item(tree, 60, 280, 144, 144), item(tree, 600, 270, 150, 150), item(label, 640, 10)];
    for (let i = 0; i < 4; i++) items.push(item(bug, 150 + i * 140, 100 + (i % 2) * 120));
    const rules = [
      { when: [W('start')], do: [D('message', { text: 'Click the bats!', sec: 2 })] },
      { when: [W('clicked', { a: bug.id })], do: [D('remove', { a: bug.id }), D('add', { n: 1, counter: 'Score' }), D('sound', { sound: 'pop' }), D('createEdge', { a: bug.id, edge: 'anywhere' })] },
      { when: [W('every', { sec: 1 })], do: [D('add', { n: -1, counter: 'Time' })] },
      { when: [W('every', { sec: 4 })], do: [D('createEdge', { a: bug.id, edge: 'anywhere' })] },
      { when: [W('check', { counter: 'Time', op: '≤', n: 0 })], do: [D('win', { text: 'Time is up!\nYou got {Score} bats.' })] },
    ];
    return base('Bat Clicker', [{ id: id('l'), name: 'Night', bg: '#3b2a63', w: 800, h: 450, items }], [bug, label, tree], rules,
      [{ name: 'Score', start: 0, show: true }, { name: 'Time', start: 30, show: false }]);
  }

  function rpg() {
    const hero = thing('Hero', 'hero', { powers: [power('topdown', { speed: 200 }), power('attack', { counter: 'XP', points: 2 }),
      power('health', { max: 5, out: 'game over' }), power('xp', { counter: 'XP', level: 'Level', need: 10 }), power('camera'), power('stay', { bottom: true })] });
    const wall = thing('Wall', 'stone', { tile: true, w: 48, h: 48, layer: 0, powers: [power('solid')] });
    const tree = thing('Tree', 'tree', { layer: 0, powers: [power('solid')] });
    const coin = thing('Coin', 'coin', { powers: [power('float', { height: 3 }), power('collect', { who: hero.id, counter: 'Coins' })] });
    const potion = thing('Potion', 'potion', { powers: [power('item', { who: hero.id, heal: 2, words: 'Glug! +2 health', sound: 'powerup' })] });
    const key = thing('Gold key', 'key', { powers: [power('item', { who: hero.id, usedUp: false })] });
    const slime = thing('Slime', 'slime', { powers: [power('chase', { target: hero.id, speed: 60, range: 220 }), power('battle', { who: hero.id, hp: 4, attack: 1, power: 2, counter: 'XP', points: 3, words: 'A {name} blocks the way!', music: 'boss' })] });
    const bat = thing('Big Bat', 'bat', { w: 72, h: 60, powers: [power('wobble'), power('battle', { who: hero.id, hp: 8, attack: 1, power: 2, counter: 'XP', points: 6, words: 'The {name} swoops down!' })] });
    const door = thing('Door', 'door', { powers: [power('door', { who: hero.id, item: key.id, counter: null, need: 1, use: false })] });
    const elder = thing('Elder', 'villager');
    const seller = thing('Shopkeeper', 'villager', { powers: [power('shop', { who: hero.id, money: 'Coins', words: 'Potions! Fresh potions!', item1: potion.id, price1: 3, item2: null, item3: null })] });
    const chest = thing('Treasure', 'chest', { powers: [power('goal', { who: hero.id, then: 'win the game' })] });
    const items = [
      // outer walls of a 1600 x 900 world
      item(wall, 0, 0, 1600, 48), item(wall, 0, 852, 1600, 48), item(wall, 0, 0, 48, 900), item(wall, 1552, 0, 48, 900),
      // the treasure room in the top right, with one door
      item(wall, 1200, 48, 48, 240), item(wall, 1200, 336, 352, 48),
      item(door, 1200, 288, 48, 48), item(chest, 1400, 150),
      item(tree, 300, 500), item(tree, 420, 620), item(tree, 800, 160), item(tree, 900, 700), item(tree, 1100, 520),
      item(elder, 220, 160), item(seller, 600, 160),
      item(slime, 700, 450), item(slime, 1000, 760), item(slime, 1350, 650),
      item(bat, 1300, 520), item(potion, 160, 760),
      item(hero, 120, 260),
    ];
    [[260, 320], [500, 300], [700, 600], [860, 400], [1000, 250], [1160, 760], [1450, 760], [560, 780], [380, 420]].forEach(([x, y]) => items.push(item(coin, x, y)));
    const Q = 'Beat the Big Bat';
    const rules = [
      { when: [W('start')], do: [D('music', { music: 'adventure' }), D('message', { text: 'Arrows walk. Touch a monster (or hit it with Space\nfor a first strike) to start a battle. Talk with E.', sec: 3 })] },
      { when: [W('start'), W('hasSave')], do: [D('message', { text: 'Press L to load your saved game', sec: 3 })] },
      { when: [W('near', { a: hero.id, dist: 70, b: elder.id }), W('keyPressed', { key: 'E' }), W('check', { counter: 'Step', op: '=', n: 0 })],
        do: [D('ask', { text: 'A Big Bat stole the key to our treasure! Will you beat it?', choices: 'Yes, I will!|Not now', counter: 'Answer' })] },
      { when: [W('check', { counter: 'Answer', op: '=', n: 1 })], do: [D('set', { counter: 'Answer', n: 0 }), D('set', { counter: 'Step', n: 1 }), D('startQuest', { text: Q }), D('talk', { name: 'Elder', text: 'Thank you! It hides in the east. Buy potions from the shop first.' })] },
      { when: [W('check', { counter: 'Answer', op: '=', n: 2 })], do: [D('set', { counter: 'Answer', n: 0 }), D('talk', { name: 'Elder', text: 'Come back if you change your mind.' })] },
      { when: [W('near', { a: hero.id, dist: 70, b: elder.id }), W('keyPressed', { key: 'E' }), W('check', { counter: 'Step', op: '≥', n: 1 })],
        do: [D('talk', { name: 'Elder', text: 'The key opens the treasure room in the north-east.' })] },
      { when: [W('beaten', { a: bat.id })], do: [D('finishQuest', { text: Q }), D('set', { counter: 'Step', n: 2 }), D('giveItem', { n: 1, a: key.id }), D('message', { text: 'The bat dropped a Gold key!', sec: 2.5 })] },
      { when: [W('keyPressed', { key: 'P' })], do: [D('saveGame'), D('message', { text: 'Game saved!', sec: 1.5 })] },
      { when: [W('keyPressed', { key: 'L' }), W('hasSave')], do: [D('loadGame')] },
    ];
    return base('Hero\'s Quest', [{ id: id('l'), name: 'Village', bg: '#6cbf5a', w: 1600, h: 900, items }],
      [hero, wall, tree, coin, potion, key, slime, bat, door, elder, seller, chest], rules,
      [{ name: 'Coins', start: 0, show: true }, { name: 'XP', start: 0, show: true }, { name: 'Level', start: 1, show: true }, { name: 'Step', start: 0, show: false }, { name: 'Answer', start: 0, show: false }]);
  }

  function maze3d() {
    const laser = thing('Laser', 'laser');
    const player = thing('You', 'explorer', { w: 32, h: 32, powers: [power('fps3d'), power('shooter', { key: 'Space', dir: 'facing', speed: 650, wait: 0.3 }), power('health', { max: 5, out: 'game over' })] });
    player.powers[1].shot = laser.id;
    const wall = thing('Wall', 'brick', { tile: true, w: 64, h: 64, layer: 0, powers: [power('solid')] });
    const ghost = thing('Ghost', 'ghost', { powers: [power('chase', { target: player.id, speed: 70, range: 400 }), power('hurts', { who: player.id }), power('breakable', { by: laser.id, hits: 2, counter: 'Score', points: 10 })] });
    const coin = thing('Coin', 'coin', { powers: [power('float', { height: 3 }), power('collect', { who: player.id, counter: 'Score', amount: 5 })] });
    const flag = thing('Exit', 'portal', { powers: [power('goal', { who: player.id, then: 'win the game' })] });
    // the maze, drawn as text: # wall, . floor, P player, G ghost, C coin, E exit
    const map = [
      '#############',
      '#P..#.....C.#',
      '#.#.#.###.#.#',
      '#.#...#C..#.#',
      '#.#####.###.#',
      '#C..G.#...#G#',
      '###.#.###.#.#',
      '#...#...#...#',
      '#.#####.#.###',
      '#..C..G.#..E#',
      '#############',
    ];
    const S = 64, items = [];
    map.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        let run = 0; // join walls in a row into one long piece
        if (row[x] === '#') { while (row[x + run] === '#') run++; items.push(item(wall, x * S, y * S, run * S, S)); x += run - 1; continue; }
        const at = (t, w) => items.push(item(t, x * S + (S - w) / 2, y * S + (S - w) / 2));
        if (row[x] === 'P') at(player, 32);
        if (row[x] === 'G') at(ghost, 48);
        if (row[x] === 'C') at(coin, 36);
        if (row[x] === 'E') at(flag, 48);
      }
    });
    const rules = [
      { when: [W('start')], do: [D('music', { music: 'spooky' }), D('message', { text: 'Find the exit portal!\nW/Up walks, Left/Right turn, Space shoots.', sec: 3.5 })] },
      { when: [W('shoots', { a: player.id })], do: [D('sound', { sound: 'laser' })] },
    ];
    return base('3D Maze Blaster', [{ id: id('l'), name: 'Maze', bg: '#151a33', w: map[0].length * S, h: map.length * S, items }], [player, laser, wall, ghost, coin, flag], rules,
      [{ name: 'Score', start: 0, show: true }]);
  }

  function tamer() {
    const hero = thing('Trainer', 'explorer', { powers: [power('topdown', { speed: 210 }), power('camera'), power('stay', { bottom: true })] });
    const wall = thing('Wall', 'stone', { tile: true, w: 48, h: 48, layer: 0, powers: [power('solid')] });
    const tree = thing('Tree', 'tree', { layer: 0, powers: [power('solid')] });
    const mon = (name, art, hp, attack, extra) => thing(name, art, { powers: [power('battle', Object.assign({ who: hero.id, hp, attack, power: 2, counter: 'Coins', points: 3, words: 'A wild {name} jumped out!', music: 'boss', catch: true }, extra || {}))] });
    const flicker = mon('Flicker', 'fireball', 10, 2), blobby = mon('Blobby', 'slime', 11, 2), shroomy = mon('Shroomy', 'mushroom', 12, 2);
    const flapper = mon('Flapper', 'bat', 6, 1), pip = mon('Pip', 'bird', 5, 1), zap = mon('Zapling', 'alien', 8, 2), spook = mon('Spook', 'ghost', 9, 2, { music: 'spooky' });
    const grass = (m1, m2, m3) => thing('Tall grass', 'tallgrass', { tile: true, w: 48, h: 48, layer: 0, powers: [power('encounter', { who: hero.id, chance: 22, m1: m1.id, m2: m2.id, m3: m3 ? m3.id : null })] });
    const grassA = grass(flapper, pip), grassB = grass(zap, pip, spook), grassC = grass(spook, zap, flapper);
    grassB.name = 'Deep grass'; grassC.name = 'Spooky grass';
    const orb = thing('Catch Orb', 'orb', { powers: [power('item', { who: hero.id, catches: true, sound: 'magic' })] });
    const potion = thing('Potion', 'potion', { powers: [power('item', { who: hero.id, heal: 5, words: 'Your monster feels better!', sound: 'powerup' })] });
    const coin = thing('Coin', 'coin', { powers: [power('float', { height: 3 }), power('collect', { who: hero.id, counter: 'Coins' })] });
    const healer = thing('Healer Hana', 'villager');
    const prof = thing('Professor Pine', 'villager');
    const seller = thing('Shopkeeper', 'villager', { powers: [power('shop', { who: hero.id, money: 'Coins', words: 'Catch Orbs and Potions!', item1: orb.id, price1: 3, item2: potion.id, price2: 4, item3: null })] });
    const coach = thing('Coach Rex', 'robot', { w: 60, h: 60, powers: [power('battle', { who: hero.id, hp: 24, attack: 3, power: 2, counter: 'Coins', points: 10, words: '{name}: Show me what your team can do!', music: 'boss', catch: false, run: false })] });
    const sign = thing('Sign', 'sign', { layer: 0 });
    const items = [
      item(wall, 0, 0, 1600, 48), item(wall, 0, 912, 1600, 48), item(wall, 0, 0, 48, 960), item(wall, 1552, 0, 48, 960),
      item(grassA, 576, 96, 384, 240), item(grassB, 576, 576, 384, 288), item(grassC, 1104, 288, 288, 384),
      item(tree, 480, 420), item(tree, 1000, 420), item(tree, 1020, 120), item(tree, 1440, 120), item(tree, 1440, 760), item(tree, 330, 800),
      item(wall, 1392, 336, 48, 288),
      item(prof, 140, 120), item(healer, 140, 420), item(seller, 300, 420), item(sign, 1300, 700),
      item(coach, 1470, 450),
      item(hero, 220, 200),
    ];
    [[420, 160], [480, 700], [700, 400], [1060, 800], [1250, 220], [180, 700]].forEach(([x, y]) => items.push(item(coin, x, y)));
    const rules = [
      { when: [W('start')], do: [D('music', { music: 'adventure' }), D('giveItem', { n: 5, a: orb.id }), D('giveItem', { n: 2, a: potion.id })] },
      { when: [W('after', { sec: 0.6 }), W('teamCount', { op: '=', n: 0 })], do: [D('ask', { text: 'Professor Pine: Welcome! Pick your first monster partner.', choices: 'Flicker (fire)|Blobby (water)|Shroomy (leaf)', counter: 'Answer' })] },
      { when: [W('check', { counter: 'Answer', op: '=', n: 1 })], do: [D('set', { counter: 'Answer', n: 0 }), D('giveMonster', { a: flicker.id })] },
      { when: [W('check', { counter: 'Answer', op: '=', n: 2 })], do: [D('set', { counter: 'Answer', n: 0 }), D('giveMonster', { a: blobby.id })] },
      { when: [W('check', { counter: 'Answer', op: '=', n: 3 })], do: [D('set', { counter: 'Answer', n: 0 }), D('giveMonster', { a: shroomy.id })] },
      { when: [W('after', { sec: 1.2 })], do: [D('message', { text: 'Walk in the tall grass to find wild monsters.\nCatch them, then beat Coach Rex!', sec: 3.5 })] },
      { when: [W('near', { a: hero.id, dist: 70, b: healer.id }), W('keyPressed', { key: 'E' })], do: [D('healTeam'), D('talk', { name: 'Healer Hana', text: 'All better! Your monsters are ready to go.' })] },
      { when: [W('near', { a: hero.id, dist: 70, b: prof.id }), W('keyPressed', { key: 'E' })], do: [D('talk', { name: 'Professor Pine', text: 'Weaken a wild monster first, then throw a Catch Orb. Talk to Hana to heal your team.' })] },
      { when: [W('caught', { a: flapper.id })], do: [D('add', { n: 1, counter: 'Caught' })] },
      { when: [W('caught', { a: pip.id })], do: [D('add', { n: 1, counter: 'Caught' })] },
      { when: [W('caught', { a: zap.id })], do: [D('add', { n: 1, counter: 'Caught' })] },
      { when: [W('caught', { a: spook.id })], do: [D('add', { n: 1, counter: 'Caught' })] },
      { when: [W('beaten', { a: coach.id })], do: [D('win', { text: 'You beat Coach Rex!\nYou are the Monster Champion!' })] },
      { when: [W('keyPressed', { key: 'P' })], do: [D('saveGame'), D('message', { text: 'Game saved!', sec: 1.5 })] },
      { when: [W('keyPressed', { key: 'L' }), W('hasSave')], do: [D('loadGame')] },
    ];
    return base('Monster Tamer', [{ id: id('l'), name: 'Meadow Town', bg: '#7cc96a', w: 1600, h: 960, items }],
      [hero, wall, tree, grassA, grassB, grassC, orb, potion, coin, prof, healer, seller, coach, sign, flicker, blobby, shroomy, flapper, pip, zap, spook], rules,
      [{ name: 'Coins', start: 10, show: true }, { name: 'Caught', start: 0, show: true }, { name: 'Answer', start: 0, show: false }]);
  }

  // A loop track for the racing games: walls round the edge and in the middle, and 10 checkpoints going clockwise.
  function track(wallT, gate, extra, ground) {
    const items = [item(wallT, 0, 0, 1600, 48), item(wallT, 0, 952, 1600, 48), item(wallT, 0, 0, 48, 1000), item(wallT, 1552, 0, 48, 1000), item(wallT, 300, 300, 1000, 400)];
    if (ground) { // road and red-and-white curbs, flat on the ground (the 3D view paints them on the floor)
      [[48, 48, 1504, 252], [48, 700, 1504, 252], [48, 300, 252, 400], [1300, 300, 252, 400]].forEach(([x, y, w, h]) => items.push(item(ground.road, x, y, w, h)));
      [[48, 48, 1504, 16], [48, 936, 1504, 16], [48, 48, 16, 904], [1536, 48, 16, 904], [284, 284, 1032, 16], [284, 700, 1032, 16], [284, 300, 16, 400], [1300, 300, 16, 400]].forEach(([x, y, w, h]) => items.push(item(ground.curb, x, y, w, h)));
    }
    const across = [[800, 48, 32, 252], [1400, 48, 32, 252], [1300, 380, 252, 32], [1300, 620, 252, 32], [1400, 700, 32, 252], [800, 700, 32, 252], [200, 700, 32, 252], [48, 620, 252, 32], [48, 380, 252, 32], [200, 48, 32, 252]];
    across.forEach(([x, y, w, h], i) => items.push(item(gate(i + 1), x, y, w, h)));
    return items.concat(extra || []);
  }
  function gates(laps, end) {
    const made = {};
    return { list: () => Object.values(made), make: n => made[n] || (made[n] = thing(n === 1 ? 'Finish line' : 'Checkpoint ' + n, 'finish', { tile: true, w: 32, h: 32, layer: 0, powers: [power('raceGate', { order: n, laps, end: end || 'show the result' })] })) };
  }

  // First-person driving: the 3D view sits on the player's car.
  // 3D racing: a chase camera just behind the kart, above the low grass banks.
  const view3D = () => power('fps3d', { fov: 72, wall: 18, view: 'behind (chase camera)', eye: 44, floor: '#4f9a3c', sky: '#8fd3ff', fog: 15, mouse: false, map: true, cross: false, hand: 'steering wheel' });
  const groundTiles = () => ({ road: thing('Road', 'road', { tile: true, w: 48, h: 48, layer: 0 }), curb: thing('Curb', 'curb', { tile: true, w: 48, h: 48, layer: 0 }) });
  function grandPrix(three) {
    const player = thing('Racer', 'car', { powers: [power('car', { speed: 360, turn: three ? 150 : 210 }), three ? view3D() : power('camera')] });
    const wall = thing('Grass', 'grass', { tile: true, w: 48, h: 48, layer: 0, powers: [power('solid')] });
    const pad = thing('Speed pad', 'spring', { layer: 0, powers: [power('speedPad', { who: player.id, times: 1.5, sec: 1.2 })] });
    const ai = (name, art, skill) => thing(name, art, { powers: [power('aiRacer', { speed: 340, turn: 200, skill })] });
    const blue = ai('Blue Bolt', 'carBlue', 'hard'), green = ai('Green Machine', 'carGreen', 'normal'), yellow = ai('Yellow Flash', 'carYellow', 'easy');
    const g = gates(3), ground = three ? groundTiles() : null;
    const items = track(wall, g.make, [
      item(pad, 1100, 150), item(pad, 500, 820),
      item(yellow, 600, 90), item(green, 600, 190), item(blue, 700, 70), item(player, 700, 170),
    ], ground);
    const rules = [
      { when: [W('start')], do: [D('music', { music: 'racing' })] },
      { when: [W('after', { sec: 3.2 })], do: [D('message', { text: 'Up = drive, Left/Right = steer.\n3 laps!', sec: 2.5 })] },
    ];
    const track1 = { id: id('l'), name: 'Speedway', bg: '#5d6069', w: 1600, h: 1000, items };
    rules.forEach(r => r.when.unshift(W('levelIs', { level: track1.id })));
    const cars = carChoices(three, 360), pickL = selectLevel('Choose your car', [{ as: player, choices: cars }], track1);
    const swaps = swapColours(player, cars, { carBlue: [blue], carGreen: [green], carYellow: [yellow] });
    return base(three ? '3D Grand Prix' : 'Grand Prix', [pickL.level, track1], [player, blue, green, yellow, wall, pad, ...g.list()].concat(ground ? [ground.road, ground.curb] : [], cars.map(c => c[0]), pickL.things), pickL.rules.concat(swaps, rules), []);
  }

  function kartBattle(three) {
    const fire = thing('Fireball', 'fireball', { w: 30, h: 30, powers: [power('spin', { speed: 540 })] });
    const shell = thing('Spike rock', 'rock', { w: 30, h: 30, powers: [power('spin', { speed: 360 })] });
    const box = thing('Power-up box', 'itembox', { w: 40, h: 40, powers: [power('itemBox', { item1: fire.id, item2: shell.id, item3: null, boost: true, back: 3 }), power('float', { height: 3 }), power('rainbow', { speed: 0.4 })] });
    const wall = thing('Grass', 'grass', { tile: true, w: 48, h: 48, layer: 0, powers: [power('solid')] });
    const crate = thing('Crate', 'crate', { tile: true, w: 48, h: 48, layer: 0, powers: [power('solid')] });
    // Level 1: a race with power-ups.
    const racer = thing('Kart', 'car', { powers: [power('car', { speed: 350, turn: three ? 150 : 210 }), three ? view3D() : power('camera')] });
    const ai = (name, art, mode, skill, hp) => thing(name, art, { powers: [power('aiRacer', { speed: 340, turn: 200, mode, skill })].concat(hp ? [power('health', { max: hp, out: 'delete it', safe: 0.6 })] : []) });
    const r1 = ai('Blue Kart', 'carBlue', 'race the track', 'hard'), r2 = ai('Green Kart', 'carGreen', 'race the track', 'normal'), r3 = ai('Purple Kart', 'carPurple', 'race the track', 'normal');
    const g = gates(2, 'nothing (I will use a rule)'), ground = three ? groundTiles() : null;
    const boxes = (x, ys) => ys.map(y => item(box, x, y));
    const race = track(wall, g.make, [
      ...boxes(1100, [80, 154, 228]), ...boxes(500, [732, 806, 880]), ...boxes(110, [480]), ...boxes(1426, [480]),
      item(r3, 600, 90), item(r2, 600, 190), item(r1, 700, 70), item(racer, 700, 170),
    ], ground);
    // Level 2: battle arena, last kart driving wins.
    const fighter = thing('Battle Kart', 'car', { powers: [power('car', { speed: 330, turn: three ? 160 : 230 }), power('health', { max: 3, out: 'game over', safe: 0.8 })].concat(three ? [view3D()] : []) });
    const b1 = ai('Blue Battler', 'carBlue', 'battle: chase the nearest kart', 'normal', 3), b2 = ai('Green Battler', 'carGreen', 'battle: chase the nearest kart', 'normal', 3), b3 = ai('Yellow Battler', 'carYellow', 'battle: chase the nearest kart', 'easy', 3);
    const arena = [
      ...(ground ? [item(ground.road, 24, 24, 752, 402)] : []),
      item(wall, 0, 0, 800, 24), item(wall, 0, 426, 800, 24), item(wall, 0, 0, 24, 450), item(wall, 776, 0, 24, 450),
      item(crate, 352, 177, 96, 96), item(crate, 160, 110, 48, 48), item(crate, 592, 110, 48, 48), item(crate, 160, 292, 48, 48), item(crate, 592, 292, 48, 48),
      ...[[100, 205], [660, 205], [380, 60], [380, 350], [270, 205], [490, 205]].map(([x, y]) => item(box, x, y)),
      item(fighter, 60, 60), item(b1, 700, 60), item(b2, 700, 360), item(b3, 60, 360),
    ];
    const rules = [
      { when: [W('levelIs', { level: 'L1' }), W('start')], do: [D('music', { music: 'racing' })] },
      { when: [W('levelIs', { level: 'L1' }), W('after', { sec: 3.2 })], do: [D('message', { text: 'Drive through 🎁 boxes, then press Space to fire!', sec: 2.5 })] },
      { when: [W('finishes', { a: racer.id })], do: [D('message', { text: 'Race over! Now: BATTLE ARENA!', sec: 2 }), D('next')] },
      { when: [W('levelIs', { level: 'L2' }), W('start')], do: [D('music', { music: 'boss' }), D('message', { text: 'Last kart driving wins!\nGrab boxes and hit the others 3 times.', sec: 3 })] },
      { when: [W('levelIs', { level: 'L2' }), W('count', { a: b1.id, op: '=', n: 0 }), W('count', { a: b2.id, op: '=', n: 0 }), W('count', { a: b3.id, op: '=', n: 0 })], do: [D('win', { text: '🏆 Last kart driving!' })] },
    ];
    const l1 = { id: id('l'), name: 'Kart Race', bg: '#5d6069', w: 1600, h: 1000, items: race };
    const l2 = { id: id('l'), name: 'Battle Arena', bg: '#6b5a8a', w: 800, h: 450, items: arena };
    rules.forEach(r => r.when.forEach(w => { if (w.type === 'levelIs') w.level = w.level === 'L1' ? l1.id : l2.id; }));
    if (three) l2.bg = '#b9a6e0';
    // Pick a kart: it races in the Kart Race, and the Battle Kart turns into the same one in the arena.
    const cars = carChoices(three, 350), pickL = selectLevel('Choose your kart', [{ as: racer, choices: cars }], l1);
    const swaps = swapColours(racer, cars, { carBlue: [r1, b1], carGreen: [r2, b2], carPurple: [r3], carYellow: [b3] });
    const arenaPick = cars.filter(([c]) => c.art !== 'car').map(([c]) => ({ when: [W('levelIs', { level: l2.id }), W('start'), W('chosen', { a: racer.id, b: c.id })], do: [D('turnInto', { a: fighter.id, b: c.id })] }));
    return base(three ? '3D Kart Battle' : 'Kart Battle', [pickL.level, l1, l2], [racer, fighter, r1, r2, r3, b1, b2, b3, box, fire, shell, wall, crate, ...g.list()].concat(ground ? [ground.road, ground.curb] : [], cars.map(c => c[0]), pickL.things), pickL.rules.concat(swaps, arenaPick, rules), []);
  }

  // Clicker / idle game: click the big gem, buy helpers that mine for you, prices go up each time.
  function gemTycoon() {
    const txt = (name, text, size, color, x, y, w, h) => ({ id: id('t'), name, kind: 'text', text, size, color, fixed: true, layer: 3, w, h, powers: [] });
    const gem = thing('Giant gem', 'gem', { w: 200, h: 200, powers: [power('pulse')] });
    const star = thing('Lucky star', 'star', { w: 60, h: 60, layer: 2, powers: [power('float', { height: 8 }), power('spin', { speed: 90 }), power('lifetime', { sec: 6, fade: true })] });
    const gemsLabel = txt('Gems label', '💎 {Gems} gems', 40, '#ffffff', 0, 0, 380, 52);
    const rateLabel = txt('Rate label', '{PerSec} a second  ·  {PerClick} a click', 18, '#d9ccff', 0, 0, 380, 26);
    const goalLabel = txt('Goal label', 'Goal: 10000 gems', 16, '#ffe066', 0, 0, 240, 22);
    const shop = [
      ['Pick button', '#6c5ce7', '⛏️ Sharper pick: +1 a click\nCost: {PickCost}', 'PickCost', 'PerClick', 1, 1.6],
      ['Mole button', '#00a8a8', '🐹 Mole miner: +1 a second\nCost: {MoleCost}', 'MoleCost', 'PerSec', 1, 1.15],
      ['Drill button', '#e17055', '🔩 Gem drill: +8 a second\nCost: {DrillCost}', 'DrillCost', 'PerSec', 8, 1.15],
      ['Factory button', '#d63384', '🏭 Crystal factory: +50 a second\nCost: {FactoryCost}', 'FactoryCost', 'PerSec', 50, 1.15],
    ];
    const things = [gem, star, gemsLabel, rateLabel, goalLabel];
    const items = [item(gem, 110, 150), item(gemsLabel, 40, 30), item(rateLabel, 44, 84), item(goalLabel, 44, 112)];
    const rules = [
      { when: [W('start')], do: [D('music', { music: 'happy' }), D('message', { text: 'Click the giant gem!\nBuy helpers to mine for you.', sec: 3 })] },
      { when: [W('clicked', { a: gem.id })], do: [D('addCounter', { from: 'PerClick', times: 1, counter: 'Gems' }), D('burst', { effect: 'sparkle', a: gem.id }), D('sound', { sound: 'pop' })] },
      { when: [W('every', { sec: 1 })], do: [D('addCounter', { from: 'PerSec', times: 1, counter: 'Gems' })] },
    ];
    shop.forEach(([name, color, label, cost, adds, n, grow], i) => {
      const y = 40 + i * 98;
      const btn = { id: id('t'), name, kind: 'sprite', art: 'shape:box', color, w: 340, h: 84, tile: false, layer: 1, powers: [] };
      const words = txt(name.replace('button', 'words'), label, 18, '#ffffff', 0, 0, 320, 70);
      things.push(btn, words);
      items.push(item(btn, 430, y), item(words, 444, y + 12));
      // Too dear first, so a buy that makes the next one too dear doesn't also say "not enough".
      rules.push({ when: [W('clicked', { a: btn.id }), W('checkCounter', { counter: 'Gems', op: '<', other: cost })], do: [D('message', { text: 'Not enough gems yet!', sec: 1 }), D('sound', { sound: 'bonk' })] });
      rules.push({ when: [W('clicked', { a: btn.id }), W('checkCounter', { counter: 'Gems', op: '≥', other: cost })], do: [D('addCounter', { from: cost, times: -1, counter: 'Gems' }), D('add', { n, counter: adds }), D('multiply', { counter: cost, n: grow }), D('burst', { effect: 'stars', a: btn.id }), D('sound', { sound: 'coin' })] });
    });
    rules.push(
      { when: [W('every', { sec: 12 }), W('chance', { pct: 60 })], do: [D('createEdge', { a: star.id, edge: 'anywhere' })] },
      { when: [W('clicked', { a: star.id })], do: [D('remove', { a: star.id }), D('addCounter', { from: 'PerSec', times: 30, counter: 'Gems' }), D('add', { n: 50, counter: 'Gems' }), D('burst', { effect: 'confetti', a: star.id }), D('sound', { sound: 'powerup' }), D('message', { text: '⭐ Lucky star! Bonus gems!', sec: 1.5 })] },
      { when: [W('check', { counter: 'Gems', op: '≥', n: 10000 })], do: [D('win', { text: '💎 You built a gem empire!' })] },
    );
    return base('Gem Tycoon', [{ id: id('l'), name: 'The Mine', bg: '#2d1f4f', w: 800, h: 450, items }], things, rules,
      [{ name: 'Gems', start: 0, show: false }, { name: 'PerClick', start: 1, show: false }, { name: 'PerSec', start: 0, show: false },
        { name: 'PickCost', start: 15, show: false }, { name: 'MoleCost', start: 25, show: false }, { name: 'DrillCost', start: 300, show: false }, { name: 'FactoryCost', start: 2500, show: false }]);
  }

  // Escape room: click things to find clues, open the safe with the code, take the key to the door.
  function escapeRoom() {
    const wallT = thing('Wall', 'brick', { tile: true, w: 48, h: 48, layer: 0 });
    const floorT = thing('Floor', 'dirt', { tile: true, w: 48, h: 48, layer: 0 });
    const door = thing('Door', 'door', { w: 96, h: 144 });
    const shelf = thing('Bookshelf', 'bookshelf', { w: 144, h: 192 });
    const painting = thing('Painting', 'painting', { w: 120, h: 96 });
    const clock = thing('Clock', 'clock', { w: 80, h: 80 });
    const safe = thing('Safe', 'safe', { w: 96, h: 96 });
    const rug = thing('Rug', 'rug', { w: 192, h: 72, tile: false, layer: 0 });
    const note = thing('Note', 'note', { w: 40, h: 36, layer: 2 });
    const key = thing('Gold key', 'key');
    const clock2 = { id: id('t'), name: 'Time label', kind: 'text', text: '⏳ {Time}', size: 26, color: '#ffffff', fixed: true, layer: 3, w: 120, h: 34, powers: [] };
    const items = [
      item(wallT, 0, 0, 800, 300), item(floorT, 0, 300, 800, 150),
      item(door, 640, 156), item(shelf, 40, 108), item(painting, 230, 50), item(note, 270, 80), item(clock, 520, 40),
      item(safe, 470, 204), item(rug, 250, 340), item(clock2, 660, 10),
    ];
    const talk = text => D('talk', { name: 'You', text });
    const rules = [
      { when: [W('start')], do: [D('music', { music: 'spooky' }), D('hide', { a: note.id }), talk('The door slammed shut behind me!|I have to find a way out before time runs out.|(Click on things to look at them.)')] },
      { when: [W('every', { sec: 1 })], do: [D('add', { n: -1, counter: 'Time' })] },
      { when: [W('check', { counter: 'Time', op: '≤', n: 0 })], do: [D('gameOver', { text: "⌛ Time's up! You're stuck in the study." })] },
      // Clues.
      // (The note comes first: the click that slides the painting away must not also read it.)
      { when: [W('clicked', { a: note.id })], do: [talk('The note says: "Time first, then the books, then look under your feet."')] },
      { when: [W('clicked', { a: painting.id }), W('check', { counter: 'Moved', op: '=', n: 0 })], do: [D('moveTo', { a: painting.id, x: 350, y: 60 }), D('show', { a: note.id }), D('set', { counter: 'Moved', n: 1 }), D('sound', { sound: 'swoosh' }), talk('The painting slid sideways... there is a note behind it!')] },
      { when: [W('clicked', { a: clock.id })], do: [D('sound', { sound: 'click' }), talk('The clock has stopped. Both hands point at the 7.')] },
      { when: [W('clicked', { a: shelf.id })], do: [D('sound', { sound: 'step' }), talk('One book is upside down. Its title is "3 Little Owls".')] },
      { when: [W('clicked', { a: rug.id })], do: [D('sound', { sound: 'swoosh' }), talk('I lift the rug. Someone scratched a 1 into the floor.')] },
      // The safe.
      { when: [W('clicked', { a: safe.id }), W('check', { counter: 'Open', op: '=', n: 0 })], do: [D('ask', { text: 'The safe has a 3-number lock. Which code?', choices: '173|731|317|137|Walk away', counter: 'Answer' })] },
      { when: [W('check', { counter: 'Answer', op: '=', n: 2 })], do: [D('set', { counter: 'Answer', n: 0 }), D('set', { counter: 'Open', n: 1 }), D('setPicture', { a: safe.id, art: 'chest' }), D('giveItem', { n: 1, a: key.id }), D('burst', { effect: 'sparkle', a: safe.id }), D('sound', { sound: 'magic' }), talk('Click! The safe opened. There is a gold key inside!')] },
      { when: [W('check', { counter: 'Answer', op: '=', n: 5 })], do: [D('set', { counter: 'Answer', n: 0 })] },
      { when: [W('check', { counter: 'Answer', op: '≥', n: 1 })], do: [D('set', { counter: 'Answer', n: 0 }), D('add', { n: -20, counter: 'Time' }), D('flash', { color: '#ff3355' }), D('sound', { sound: 'alarm' }), D('message', { text: 'Wrong code! -20 seconds', sec: 1.5 })] },
      { when: [W('clicked', { a: safe.id }), W('check', { counter: 'Open', op: '=', n: 1 })], do: [talk('The safe is empty now.')] },
      // The door.
      { when: [W('clicked', { a: door.id }), W('hasItem', { n: 1, a: key.id })], do: [D('sound', { sound: 'door' }), D('win', { text: '🔓 You escaped with {Time} seconds left!' })] },
      { when: [W('clicked', { a: door.id }), W('check', { counter: 'Open', op: '=', n: 0 })], do: [D('sound', { sound: 'bonk' }), talk("It's locked. I need a key.")] },
    ];
    return base('Escape the Study', [{ id: id('l'), name: 'The Study', bg: '#3a2a22', w: 800, h: 450, items }], [wallT, floorT, door, shelf, painting, clock, safe, rug, note, key, clock2], rules,
      [{ name: 'Time', start: 180, show: false }, { name: 'Answer', start: 0, show: false }, { name: 'Open', start: 0, show: false }, { name: 'Moved', start: 0, show: false }]);
  }

  // ---------- character / car select screens ----------
  const uiThing = (kind, name, extra) => Object.assign({ id: id('t'), name, kind, fixed: true, layer: 3, powers: [] }, extra);
  const words = (name, text, size, color) => ({ id: id('t'), name, kind: 'text', text, size, color, fixed: true, layer: 3, w: 300, h: size + 8, powers: [] });
  const pickCard = (choice, as, text, w, h) => uiThing('button', choice.name + ' card', { style: 'card', text, size: 16, color: '#ffffff', bg: '#3b2a8a', w, h, pick: choice.id, pickAs: as.id, sound: 'select' });
  // A select level: rows of { label, as, choices: [[thing, 'line 2']] }, then a Go button to goTo.
  function selectLevel(title, rows, goTo) {
    const things = [], items = [], rules = [];
    const head = words(title, title, 36, '#ffe14a');
    things.push(head); items.push(item(head, Math.round(400 - title.length * 10), 12));
    const cw = 112, ch = rows.length > 1 ? 122 : 170, rowH = ch + 40;
    let y = rows.length > 1 ? 64 : 90;
    rows.forEach(r => {
      if (r.label) { const lab = words(r.label + ' label', r.label, 22, '#ffffff'); things.push(lab); items.push(item(lab, 30, y)); }
      const n = r.choices.length, gw = n * (cw + 12) - 12, x0 = Math.round((800 - gw) / 2);
      r.choices.forEach(([c, line2], i) => {
        const card = pickCard(c, r.as, c.name + (line2 ? '\n' + line2 : ''), cw, ch);
        if (r.label) card.name = c.name + ' card (' + r.label + ')';
        things.push(card); items.push(item(card, x0 + i * (cw + 12), y + 30));
      });
      y += rowH;
    });
    const go = uiThing('button', 'Go button', { text: '▶ Go!', size: 26, color: '#ffffff', bg: '#1fb86b', style: 'rounded', w: 200, h: 54, sound: 'start' });
    things.push(go); items.push(item(go, 300, 388));
    const level = { id: id('l'), name: title, bg: '#22184f', w: 800, h: 450, items, menu: true };
    rules.push({ when: [W('clicked', { a: go.id })], do: [D('goLevel', { level: goTo.id })] });
    return { level, things, rules };
  }
  // The five cars to pick from. Computer drivers with the same colour change to red when you take theirs.
  function carChoices(three, base) {
    const t = n => (three ? Math.round(n * 0.72) : n);
    const car = (name, art, speed, turn) => thing(name, art, { powers: [power('car', { speed, turn: t(turn) })] });
    return [
      [car('Red Racer', 'car', base, 210), 'All-round'],
      [car('Blue Comet', 'carBlue', base + 45, 180), 'Fastest'],
      [car('Green Gecko', 'carGreen', base - 20, 260), 'Best steering'],
      [car('Yellow Zip', 'carYellow', base + 20, 200), 'Quick'],
      [car('Purple Storm', 'carPurple', base + 10, 225), 'Sporty'],
    ];
  }
  function swapColours(as, choices, byArt) {
    // byArt: { carBlue: [thing, …] } computer cars that share a colour with a choice.
    return choices.filter(([c]) => byArt[c.art] && byArt[c.art].length).map(([c]) => ({
      when: [W('start'), W('chosen', { a: as.id, b: c.id })],
      do: byArt[c.art].map(o => D('setPicture', { a: o.id, art: 'car' })),
    }));
  }

  function brawl() {
    const fire = thing('Fireball', 'fireball', { w: 28, h: 28 });
    const laser = thing('Laser', 'laser');
    const hero = thing('Hero', 'hero', { powers: [power('fighter', { special: fire.id })] });
    const robo = thing('Robo', 'robot', { powers: [power('fighter', { controls: 'computer', special: laser.id, weight: 1.2, skill: 'normal' })] });
    const ice = thing('Ice shard', 'iceshard', { w: 28, h: 28 });
    const star = thing('Throwing star', 'shuriken', { w: 26, h: 26, powers: [power('spin', { speed: 720 })] });
    const magic = thing('Magic bolt', 'magicbolt', { w: 30, h: 30 });
    const fighterT = (name, art, f) => thing(name, art, { powers: [power('fighter', f)] });
    const nova = fighterT('Nova', 'heroine', { speed: 320, jump: 680, weight: 0.85, special: ice.id });
    const sir = fighterT('Sir Clank', 'knight', { speed: 220, jump: 580, power: 1.35, weight: 1.4 });
    const kage = fighterT('Kage', 'ninja', { speed: 340, jump: 740, power: 0.9, weight: 0.8, special: star.id });
    const mystic = fighterT('Mystic', 'wizard', { speed: 250, jump: 620, power: 0.9, weight: 0.9, special: magic.id });
    const roster = [[hero, 'All-round'], [nova, 'Fast'], [sir, 'Strong'], [kage, 'Jumps high'], [mystic, 'Magic'], [robo, 'Heavy']];
    const ground = thing('Stage', 'grass', { tile: true, w: 48, h: 48, layer: 0, powers: [power('solid')] });
    const dirt = thing('Stage bottom', 'dirt', { tile: true, w: 48, h: 48, layer: 0 });
    const cloudP = thing('Cloud platform', 'cloud', { w: 120, h: 36, layer: 0, powers: [power('platform')] });
    const cloud = thing('Cloud', 'cloud', { layer: 0 });
    const items = [
      item(cloud, 40, 40), item(cloud, 640, 70), item(cloud, 380, 20),
      item(ground, 160, 320, 480, 48), item(dirt, 184, 368, 432, 48), item(dirt, 232, 416, 336, 48),
      item(cloudP, 190, 215), item(cloudP, 490, 215), item(cloudP, 340, 120),
      item(hero, 230, 260), item(robo, 520, 260),
    ];
    const rules = [
      { when: [W('start')], do: [D('music', { music: 'boss' }), D('message', { text: 'Knock your rival off the stage!\nArrows move · Up jumps · Space hits · K special', sec: 3.5 })] },
    ];
    const stage = { id: id('l'), name: 'Sky Island', bg: '#7ec8ff', w: 800, h: 450, items };
    rules.forEach(r => r.when.unshift(W('levelIs', { level: stage.id })));
    const pickL = selectLevel('Choose your fighter', [{ label: 'You', as: hero, choices: roster }, { label: 'Rival', as: robo, choices: roster }], stage);
    return base('Brawl Stage', [pickL.level, stage], [hero, robo, nova, sir, kage, mystic, ground, dirt, cloudP, cloud, fire, laser, ice, star, magic, ...pickL.things], pickL.rules.concat(rules), []);
  }

  // ---------- 2-4 players on one computer ----------
  const P1 = 'player 1 (WASD, F hits, G special)', P2 = 'player 2 (arrows, K hits, L special)';
  const P3 = 'player 3 (controller 3, or the computer)', P4 = 'player 4 (controller 4, or the computer)';
  // Four fighters. Players 1 and 2 share the keyboard (or use controllers 1 and 2); players 3 and 4 need
  // controllers and are played by the computer until theirs is plugged in.
  function brawlParty() {
    const fire = thing('Fireball', 'fireball', { w: 28, h: 28 });
    const laser = thing('Laser', 'laser');
    const ice = thing('Ice shard', 'iceshard', { w: 28, h: 28 });
    const star = thing('Throwing star', 'shuriken', { w: 26, h: 26, powers: [power('spin', { speed: 720 })] });
    const magic = thing('Magic bolt', 'magicbolt', { w: 30, h: 30 });
    const fighterT = (name, art, f) => thing(name, art, { powers: [power('fighter', Object.assign({ stocks: 3, skill: 'normal' }, f))] });
    const hero = fighterT('Hero', 'hero', { controls: P1, special: fire.id });
    const nova = fighterT('Nova', 'heroine', { controls: P2, speed: 320, jump: 680, weight: 0.85, special: ice.id });
    const sir = fighterT('Sir Clank', 'knight', { controls: P3, speed: 220, jump: 580, power: 1.35, weight: 1.4 });
    const kage = fighterT('Kage', 'ninja', { controls: P4, speed: 340, jump: 740, power: 0.9, weight: 0.8, special: star.id });
    const mystic = fighterT('Mystic', 'wizard', { controls: 'computer', speed: 250, jump: 620, power: 0.9, weight: 0.9, special: magic.id });
    const robo = fighterT('Robo', 'robot', { controls: 'computer', special: laser.id, weight: 1.2 });
    const roster = [[hero, 'All-round'], [nova, 'Fast'], [sir, 'Strong'], [kage, 'Jumps high'], [mystic, 'Magic'], [robo, 'Heavy']];
    const ground = thing('Stage', 'grass', { tile: true, w: 48, h: 48, layer: 0, powers: [power('solid')] });
    const dirt = thing('Stage bottom', 'dirt', { tile: true, w: 48, h: 48, layer: 0 });
    const cloudP = thing('Cloud platform', 'cloud', { w: 120, h: 36, layer: 0, powers: [power('platform')] });
    const cloud = thing('Cloud', 'cloud', { layer: 0 });
    const stage = { id: id('l'), name: 'Party Island', bg: '#7ec8ff', bg2: '#ffd6a5', w: 800, h: 450, items: [
      item(cloud, 40, 40), item(cloud, 640, 70), item(cloud, 380, 20),
      item(ground, 112, 320, 576, 48), item(dirt, 160, 368, 480, 48), item(dirt, 208, 416, 384, 48),
      item(cloudP, 150, 215), item(cloudP, 530, 215), item(cloudP, 340, 120),
      item(hero, 180, 260), item(nova, 320, 260), item(sir, 450, 260), item(kage, 590, 260),
    ] };
    // The select screen: a row of small cards for each player.
    const things = [], items = [], rules = [];
    const head = words('Choose your fighters', 'CHOOSE YOUR FIGHTERS', 30, '#ffe14a');
    things.push(head); items.push(item(head, 236, 6));
    const tip = words('Tip', 'Players 1-2: keyboard or controllers · Players 3-4: controllers (or the computer)', 15, '#ffffff');
    tip.w = 640; things.push(tip); items.push(item(tip, 130, 40));
    [hero, nova, sir, kage].forEach((as, r) => {
      const y = 64 + r * 82, lab = words('P' + (r + 1) + ' label', 'P' + (r + 1), 26, ['#ff4d5e', '#3d8bff', '#2fd36b', '#ffc915'][r]);
      things.push(lab); items.push(item(lab, 22, y + 22));
      roster.forEach(([c, line2], i) => {
        const card = uiThing('button', c.name + ' card (P' + (r + 1) + ')', { style: 'card', text: c.name, size: 13, color: '#ffffff', bg: '#3b2a8a', w: 104, h: 74, pick: c.id, pickAs: as.id, sound: 'select' });
        things.push(card); items.push(item(card, 76 + i * 114, y));
      });
    });
    const go = uiThing('button', 'Fight button', { text: '⚔ FIGHT!', size: 24, color: '#ffffff', bg: '#e8590c', style: 'rounded', w: 200, h: 48, sound: 'start' });
    things.push(go); items.push(item(go, 300, 396));
    const pickL = { id: id('l'), name: 'Choose your fighters', bg: '#22184f', bg2: '#3d0f3a', w: 800, h: 450, items, menu: true };
    rules.push(
      { when: [W('levelIs', { level: pickL.id }), W('start')], do: [D('music', { music: 'arcade' })] },
      { when: [W('clicked', { a: go.id })], do: [D('goLevel', { level: stage.id })] },
      { when: [W('levelIs', { level: stage.id }), W('start')], do: [D('music', { music: 'battle' }), D('message', { text: 'Last one on the island wins!', sec: 2.5 })] },
    );
    return base('Brawl Party', [pickL, stage], [hero, nova, sir, kage, mystic, robo, ground, dirt, cloudP, cloud, fire, laser, ice, star, magic].concat(things), rules, []);
  }

  // A race on one screen for 2-4 players (players 3 and 4 join when their controller is plugged in).
  function partyRace() {
    const car = (name, art, player) => thing(name, art, { player, powers: [power('car', { speed: 300, turn: 230 })] });
    const red = car('Red Racer', 'car', 1), blue = car('Blue Comet', 'carBlue', 2), green = car('Green Gecko', 'carGreen', 3), yellow = car('Yellow Zip', 'carYellow', 4);
    const cpu = thing('Purple Storm', 'carPurple', { powers: [power('aiRacer', { speed: 270, turn: 220, skill: 'normal' })] });
    const wall = thing('Grass', 'grass', { tile: true, w: 48, h: 48, layer: 0, powers: [power('solid')] });
    const road = thing('Road', 'road', { tile: true, w: 48, h: 48, layer: 0 });
    const tree = thing('Tree', 'tree', { layer: 2 });
    const g = gates(3);
    const items = [
      item(road, 24, 24, 752, 402),
      item(wall, 0, 0, 800, 24), item(wall, 0, 426, 800, 24), item(wall, 0, 0, 24, 450), item(wall, 776, 0, 24, 450),
      item(wall, 180, 150, 440, 150),
      item(g.make(1), 380, 24, 16, 126), item(g.make(2), 620, 217, 156, 16), item(g.make(3), 400, 300, 16, 126), item(g.make(4), 24, 217, 156, 16),
      item(tree, 230, 170), item(tree, 330, 200), item(tree, 450, 175), item(tree, 540, 205),
      item(red, 430, 36), item(blue, 430, 96), item(green, 500, 36), item(yellow, 500, 96), item(cpu, 300, 66),
    ];
    const lvl = { id: id('l'), name: 'Party Track', bg: '#4f9a3c', w: 800, h: 450, items };
    const rules = [
      { when: [W('start')], do: [D('music', { music: 'racing' })] },
      { when: [W('after', { sec: 3.2 })], do: [D('message', { text: 'P1: WASD   P2: arrows   P3/P4: controllers\n3 laps!', sec: 3 })] },
    ];
    return base('Party Race', [lvl], [red, blue, green, yellow, cpu, wall, road, tree].concat(g.list()), rules, []);
  }

  // Jump and Run for 2-4 players: everyone shares the screen, the lives and the score.
  function buddyRun() {
    const P = platformer();
    const hero = P.things.find(t => t.name === 'Player');
    hero.name = 'Player 1'; hero.player = 1;
    const more = [['Player 2', 'heroine', 2], ['Player 3', 'knight', 3], ['Player 4', 'ninja', 4]].map(([name, art, n]) => {
      const t = thing(name, art, { player: n, powers: [power('platformer'), power('camera'), power('stay', { bottom: false })] });
      return t;
    });
    P.things.push(...more);
    P.levels.forEach(L => {
      const at = L.items.find(i => i.thing === hero.id);
      more.forEach((t, k) => L.items.push(item(t, at.x + 50 * (k + 1), at.y)));
    });
    // Every rule about Player 1 is copied for the other players.
    const extra = [];
    P.rules.forEach(r => {
      const txt = JSON.stringify([r.when, r.do]);
      if (!txt.includes(hero.id)) return;
      more.forEach(t => { const [w, d] = JSON.parse(txt.split(hero.id).join(t.id)); extra.push({ id: id('r'), when: w, do: d }); });
    });
    P.rules = P.rules.concat(extra);
    P.rules[0].do = [D('message', { text: 'Everyone to the flag!\nP1: WASD + Space   P2: arrows + Enter', sec: 3 })];
    P.title = 'Buddy Run';
    return P;
  }

  // Title screen, settings screen and a pause button: shows off buttons, sliders and switches.
  function menus() {
    const ui = (kind, name, extra) => Object.assign({ id: id('t'), name, kind, fixed: true, layer: 3, powers: [] }, extra);
    const txt = (name, text, size, color, w, h) => ({ id: id('t'), name, kind: 'text', text, size, color, fixed: true, layer: 3, w, h, powers: [] });
    const btn = (name, text, bg, w, h, extra) => ui('button', name, Object.assign({ text, size: 24, color: '#ffffff', bg, style: 'rounded', w, h, sound: 'click' }, extra || {}));
    const title = txt('Title', 'STAR HOPPER', 64, '#ffe14a', 600, 80);
    const tagline = txt('Tagline', 'Hop across the clouds and grab every star!', 22, '#ffffff', 600, 34);
    const playB = btn('Play button', '▶ Play', '#1fb86b', 240, 60, { size: 28 });
    const setB = btn('Settings button', '⚙️ Settings', '#6a2fd6', 240, 54, { style: 'pill' });
    const helpB = btn('How to play button', '❓ How to play', '#2f7de1', 240, 54, { style: 'pill' });
    const head = txt('Settings title', 'Settings', 48, '#ffffff', 400, 60);
    const lbl = (name, text) => txt(name, text, 24, '#ffffff', 220, 34);
    const musicL = lbl('Music label', '🎵 Music'), soundL = lbl('Sound label', '🔊 Sounds'), fullL = lbl('Full screen label', '🖥️ Full screen'), livesL = lbl('Lives label', '❤️ Lives');
    const musicS = ui('slider', 'Music slider', { counter: '@music', min: 0, max: 100, step: 1, bg: '#1de9c8', w: 260, h: 34 });
    const soundS = ui('slider', 'Sound slider', { counter: '@sound', min: 0, max: 100, step: 1, bg: '#ffb84a', w: 260, h: 34 });
    const fullSw = ui('switch', 'Full screen switch', { counter: '@fullscreen', bg: '#1de9c8', w: 96, h: 42 });
    const livesS = ui('slider', 'Lives slider', { counter: 'Lives to start', min: 1, max: 9, step: 1, bg: '#ff5a7a', w: 260, h: 34 });
    const backB = btn('Back button', '◀ Back', '#55507a', 180, 52);
    const howText = txt('How to play text', 'Arrow keys or A / D to move\nUp, W or Space to jump\nGrab the stars, jump on the blobs\nReach the flag to win!\nPress P or click ⏸ to pause', 26, '#ffffff', 600, 200);
    const pauseB = btn('Pause button', '⏸', '#2b2350', 56, 52, { size: 26 });
    const hud = txt('Lives and stars', '❤️ {Lives}   ⭐ {Stars}', 26, '#ffffff', 260, 36);
    const player = thing('Player', 'hero', { powers: [power('platformer'), power('camera'), power('stay', { bottom: false })] });
    const ground = thing('Ground', 'grass', { tile: true, w: 48, h: 48, layer: 0, powers: [power('solid')] });
    const brick = thing('Brick', 'brick', { tile: true, w: 48, h: 48, layer: 0, powers: [power('solid')] });
    const star = thing('Star', 'star', { powers: [power('float')] });
    const slime = thing('Blob', 'slime', { powers: [power('patrol', { speed: 70 })] });
    const flag = thing('Flag', 'flag');
    const cloud = thing('Cloud', 'cloud', { layer: 0 });
    const G = 402, cx = w => (800 - w) / 2;
    const titleL = { id: id('l'), name: 'Title screen', bg: '#2a1f5c', w: 800, h: 450, items: [
      item(cloud, 40, 30), item(cloud, 680, 160), item(cloud, 330, 400),
      item(title, 175, 40), item(tagline, 170, 120),
      item(playB, cx(240), 180), item(setB, cx(240), 258), item(helpB, cx(240), 330),
    ] };
    const settingsL = { id: id('l'), name: 'Settings', bg: '#1d2a4f', w: 800, h: 450, items: [
      item(head, 300, 24),
      item(musicL, 150, 108), item(musicS, 390, 108),
      item(soundL, 150, 168), item(soundS, 390, 168),
      item(livesL, 150, 228), item(livesS, 390, 228),
      item(fullL, 150, 290), item(fullSw, 390, 286),
      item(backB, cx(180), 370),
    ] };
    const helpHead = txt('How to play title', 'How to play', 48, '#ffffff', 400, 60);
    const helpL = { id: id('l'), name: 'How to play', bg: '#1f3b3a', w: 800, h: 450, items: [
      item(helpHead, 262, 24), item(howText, 190, 100), item(backB, cx(180), 370),
    ] };
    const stars = (x, y, n) => Array.from({ length: n }, (_, i) => item(star, x + i * 48, y));
    const gameL = { id: id('l'), name: 'Level 1', bg: '#8fd3ff', w: 2000, h: 450, items: [
      item(cloud, 150, 60), item(cloud, 700, 100), item(cloud, 1300, 50), item(cloud, 1800, 90),
      item(ground, 0, G, 864, 48), item(ground, 1008, G, 992, 48),
      item(brick, 400, 312, 144, 48), item(brick, 1200, 290, 144, 48),
      ...stars(412, 262, 3), ...stars(700, 350, 3), ...stars(1212, 240, 3), ...stars(1600, 350, 4),
      item(slime, 650, G - 30), item(slime, 1500, G - 30),
      item(flag, 1900, G - 48),
      item(player, 80, 300),
      item(hud, 12, 10), item(pauseB, 732, 10),
    ] };
    const rules = [
      { when: [W('clicked', { a: playB.id })], do: [D('goLevel', { level: gameL.id })] },
      { when: [W('clicked', { a: setB.id })], do: [D('goLevel', { level: settingsL.id })] },
      { when: [W('clicked', { a: helpB.id })], do: [D('goLevel', { level: helpL.id })] },
      { when: [W('clicked', { a: backB.id })], do: [D('goLevel', { level: titleL.id })] },
      { when: [W('clicked', { a: pauseB.id })], do: [D('pause')] },
      { when: [W('start'), W('check', { counter: 'Lives to start', op: '≥', n: 1 })], do: [D('set', { counter: 'Lives', n: 0 }), D('addCounter', { from: 'Lives to start', times: 1, counter: 'Lives' })] },
      { when: [W('jumps', { a: player.id })], do: [D('sound', { sound: 'jump' })] },
      { when: [W('touch', { a: player.id, b: star.id })], do: [D('remove', { a: star.id }), D('add', { n: 1, counter: 'Stars' }), D('sound', { sound: 'coin' })] },
      { when: [W('touch', { a: player.id, b: slime.id }), W('falling', { a: player.id })], do: [D('remove', { a: slime.id }), D('jump', { a: player.id }), D('sound', { sound: 'pop' })] },
      { when: [W('touch', { a: player.id, b: slime.id })], do: [D('add', { n: -1, counter: 'Lives' }), D('respawn', { a: player.id }), D('sound', { sound: 'hit' })] },
      { when: [W('leaves', { a: player.id })], do: [D('add', { n: -1, counter: 'Lives' }), D('respawn', { a: player.id }), D('sound', { sound: 'hit' })] },
      { when: [W('check', { counter: 'Lives', op: '≤', n: 0 })], do: [D('gameOver', { text: 'Game over!\nStars: {Stars}' })] },
      { when: [W('touch', { a: player.id, b: flag.id })], do: [D('sound', { sound: 'powerup' }), D('win', { text: 'You win!\nStars: {Stars}' })] },
    ];
    return base('Star Hopper', [titleL, settingsL, helpL, gameL],
      [title, tagline, playB, setB, helpB, head, helpHead, musicL, soundL, livesL, fullL, musicS, soundS, livesS, fullSw, backB, howText, pauseB, hud, player, ground, brick, star, slime, flag, cloud],
      rules, [{ name: 'Lives to start', start: 3, show: false }, { name: 'Lives', start: 3, show: false }, { name: 'Stars', start: 0, show: false }], { pauseMenu: true });
  }

  const LIST = [
    { key: 'platformer', name: 'Jump and Run', icon: '🏃', desc: 'Run, jump on slimes, grab coins and reach the flag. 2 levels.', make: platformer },
    { key: 'maze', name: 'Gem Maze', icon: '💎', desc: 'Seen from above. Collect every gem before the ghost catches you.', make: maze },
    { key: 'shooter', name: 'Space Blaster', icon: '🚀', desc: 'Fly your ship and blast the falling space rocks.', make: shooter },
    { key: 'rpg', name: 'Hero\'s Quest', icon: '🗡️', desc: 'Top-down RPG: turn-based battles, a quest, a shop, the bag, levelling up and saving.', make: rpg },
    { key: 'maze3d', name: '3D Maze Blaster', icon: '🕶️', desc: 'First-person 3D: find the exit and blast the ghosts.', make: maze3d },
    { key: 'tamer', name: 'Monster Tamer', icon: '🐾', desc: 'Catch wild monsters in the tall grass, train your team in turn-based battles, and beat Coach Rex.', make: tamer },
    { key: 'grandprix', name: 'Grand Prix', icon: '🏎️', desc: 'Race 3 laps against 3 computer drivers. Lap counter, places and a 3-2-1 start.', make: grandPrix },
    { key: 'kartbattle', name: 'Kart Battle', icon: '🎁', desc: 'Kart race with power-up boxes (fireballs, boosts), then a last-kart-driving battle arena.', make: kartBattle },
    { key: 'grandprix3d', name: '3D Grand Prix', icon: '🏁', desc: 'The Grand Prix seen from the driver\'s seat, in first-person 3D, with a steering wheel.', make: () => grandPrix(true) },
    { key: 'kartbattle3d', name: '3D Kart Battle', icon: '🕹️', desc: 'Kart Battle in first-person 3D: race with power-ups, then the battle arena.', make: () => kartBattle(true) },
    { key: 'tycoon', name: 'Gem Tycoon', icon: '💎', desc: 'Clicker game: click the giant gem, buy helpers that mine for you, reach 10,000 gems.', make: gemTycoon },
    { key: 'escape', name: 'Escape the Study', icon: '🔐', desc: 'Escape room: click things to find clues, crack the safe, find the key before time runs out.', make: escapeRoom },
    { key: 'brawl', name: 'Brawl Stage', icon: '🥊', desc: 'Fighting game: hit to build up damage %, then knock your rival off the stage. 1 or 2 players.', make: brawl },
    { key: 'brawlparty', name: 'Brawl Party', icon: '🎉', desc: '2-4 players: everyone picks a fighter, last one on the island wins. Players 3 and 4 use game controllers.', make: brawlParty },
    { key: 'partyrace', name: 'Party Race', icon: '🏁', desc: '2-4 players race 3 laps on one screen. Players 1-2 on the keyboard, 3-4 on controllers.', make: partyRace },
    { key: 'buddyrun', name: 'Buddy Run', icon: '🤝', desc: 'Jump and Run for 2-4 players together: shared screen, lives and score.', make: buddyRun },
    { key: 'menus', name: 'Title Screen and Menus', icon: '🔘', desc: 'A title screen with Play, Settings and How to play buttons; volume sliders and switches; a pause button. Copy the menus into any game.', make: menus },
    { key: 'clicker', name: 'Bat Clicker', icon: '🦇', desc: 'Click the bouncing bats before the timer runs out.', make: clicker },
    { key: 'blank', name: 'Empty game', icon: '⬜', desc: 'Start from nothing and build it your way.', make: blank },
  ];

  window.GS_TEMPLATES = { LIST, make: key => (LIST.find(t => t.key === key) || LIST[LIST.length - 1]).make(), newId: id };
})();

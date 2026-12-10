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

  const LIST = [
    { key: 'platformer', name: 'Jump and Run', icon: '🏃', desc: 'Run, jump on slimes, grab coins and reach the flag. 2 levels.', make: platformer },
    { key: 'maze', name: 'Gem Maze', icon: '💎', desc: 'Seen from above. Collect every gem before the ghost catches you.', make: maze },
    { key: 'shooter', name: 'Space Blaster', icon: '🚀', desc: 'Fly your ship and blast the falling space rocks.', make: shooter },
    { key: 'clicker', name: 'Bat Clicker', icon: '🦇', desc: 'Click the bouncing bats before the timer runs out.', make: clicker },
    { key: 'blank', name: 'Empty game', icon: '⬜', desc: 'Start from nothing and build it your way.', make: blank },
  ];

  window.GS_TEMPLATES = { LIST, make: key => (LIST.find(t => t.key === key) || LIST[LIST.length - 1]).make(), newId: id };
})();

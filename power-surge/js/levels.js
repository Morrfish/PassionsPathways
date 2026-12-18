/* POWER SURGE: eras, weapons, enemies and level layouts.
   A level is a grid of cells. Each cell has a floor height; '#' is a wall and '~' is a pit. */
(function () {
  'use strict';
  const PS = window.PS = window.PS || {};

  /* ---- the seven eras ---- */
  PS.ERAS = [
    { id: 1, year: '1977', name: 'THE WOODGRAIN AGE', genre: 'Arcade Shooter', res: 100, style: 'flat', sky: 0x000000, fog: 0, hud: 'e1',
      goal: 'Clear every wave of invaders', tip: 'One screen. One blaster. Shoot everything that moves!' },
    { id: 2, year: '1985', name: 'THE 8-BIT KINGDOM', genre: 'Platformer', res: 150, style: 'pix', sky: 0x5c94fc, fog: 0, hud: 'e2',
      goal: 'Jump the pits and reach the goal flag', tip: 'SPACE jumps. Hold SHIFT to run for the long jumps!' },
    { id: 3, year: '1991', name: 'THE 16-BIT REALM', genre: 'Fantasy RPG', res: 224, style: 'pix', sky: 0x1a1030, fog: 26, fogc: 0x1a1030, ceil: true, hud: 'e3',
      goal: 'Find the key and defeat the Dark Knight', tip: 'An RPG! Find the KEY, open the big door, beat the boss.' },
    { id: 4, year: '1996', name: 'THE POLYGON AGE', genre: '3D Collect-a-thon', res: 300, style: 'poly', sky: 0x243a2e, fog: 20, fogc: 0x243a2e, ceil: true, hud: 'e4',
      goal: 'Collect the 5 Poly Stars', tip: 'Real 3D! It is foggy because the console cannot draw very far.' },
    { id: 5, year: '2005', name: 'THE HD ERA', genre: 'Sci-Fi Shooter', res: 720, style: 'hd', sky: 0x05070c, fog: 46, fogc: 0x05070c, ceil: true, hud: 'e5', shield: true,
      goal: 'Destroy the 3 reactor cores', tip: 'You have a SHIELD now. Take cover and it recharges.' },
    { id: 6, year: '2017', name: 'THE ONLINE ERA', genre: 'Battle Royale', res: 0, style: 'toon', sky: 0x7ec8ff, fog: 90, fogc: 0xa8dcff, hud: 'e6', shield: true,
      goal: 'Be the last one standing', tip: 'Stay inside the storm circle. Open chests for gear!' },
    { id: 7, year: '20XX', name: 'THE VIRTUAL FRONTIER', genre: 'VR', res: 0, style: 'neon', sky: 0x04000c, fog: 0, hud: 'e7', shield: true,
      goal: 'Survive the beat, then face the Glitch King', tip: 'Look at your hands. This is as real as games get.' }
  ];

  /* ---- weapons: one from each era, and they all come with you ---- */
  PS.WEAPONS = [
    { id: 1, name: 'PIXEL BLASTER', era: 1, rate: 3.2, dmg: 14, ammo: Infinity, kind: 'proj', speed: 22, color: 0xffffff, size: 0.34, sfx: 'blaster' },
    { id: 2, name: 'EMBER FLINGER', era: 2, rate: 2.6, dmg: 26, ammo: 40, max: 80, give: 20, kind: 'proj', speed: 17, color: 0xff7a1a, size: 0.42, grav: 14, bounce: 3, sfx: 'ember' },
    { id: 3, name: "HERO'S BLADE", era: 3, rate: 2.2, dmg: 55, ammo: Infinity, kind: 'melee', range: 4.2, beam: { speed: 24, dmg: 24, color: 0x8be9ff, size: 0.6 }, sfx: 'blade' },
    { id: 4, name: 'POLY SCATTERGUN', era: 4, rate: 1.25, dmg: 11, pellets: 8, spread: 0.075, ammo: 16, max: 48, give: 10, kind: 'hit', sfx: 'shotgun' },
    { id: 5, name: 'PLASMA RIFLE', era: 5, rate: 10, dmg: 10, ammo: 120, max: 300, give: 60, kind: 'proj', speed: 46, color: 0x5cf0ff, size: 0.22, spread: 0.012, sfx: 'plasma' },
    { id: 6, name: 'BOOM LAUNCHER', era: 6, rate: 0.9, dmg: 80, ammo: 8, max: 24, give: 5, kind: 'proj', speed: 26, color: 0xffd43b, size: 0.5, splash: 4.5, sfx: 'rocket' },
    { id: 7, name: 'PHOTON GAUNTLETS', era: 7, rate: 7, dmg: 17, ammo: 100, max: 100, regen: 14, kind: 'proj', speed: 30, color: 0xff4df0, size: 0.3, homing: 5, sfx: 'photon' }
  ];

  /* ---- enemies ---- */
  PS.ENEMIES = {
    // 1977
    invader:    { hp: 22, speed: 2.6, fly: 3.0, r: 0.7, h: 1.2, size: 1.7, sprite: 'invader', shot: { rate: 2.6, speed: 9, dmg: 8, color: 0xffffff }, pref: 9, score: 100, awake: true },
    chomper:    { hp: 30, speed: 4.0, r: 0.6, h: 1.2, size: 1.4, sprite: 'chomper', melee: 10, score: 150, awake: true },
    mothership: { hp: 280, speed: 2.2, fly: 4.6, r: 1.7, h: 1.7, size: 4.6, sprite: 'mothership', shot: { rate: 1.1, speed: 10, dmg: 9, n: 3, color: 0xff5ad0 }, pref: 10, score: 1000, awake: true, big: true },
    // 1985
    blockhead:  { hp: 34, speed: 2.2, r: 0.6, h: 1.3, size: 1.5, sprite: 'blockhead', melee: 12, score: 100 },
    hopper:     { hp: 30, speed: 3.0, r: 0.6, h: 1.2, size: 1.4, sprite: 'hopper', melee: 12, hop: true, score: 150 },
    wingbird:   { hp: 24, speed: 3.6, fly: 2.3, r: 0.6, h: 1.0, size: 1.5, sprite: 'wingbird', melee: 10, dive: true, score: 150 },
    // 1991
    slime:      { hp: 55, speed: 2.5, r: 0.7, h: 1.1, size: 1.6, sprite: 'slime', melee: 12, score: 120 },
    skeleton:   { hp: 48, speed: 2.0, r: 0.55, h: 1.8, size: 2.1, sprite: 'skeleton', shot: { rate: 2.0, speed: 12, dmg: 11, color: 0xf2e9c8 }, pref: 8, score: 180 },
    bat:        { hp: 24, speed: 4.6, fly: 2.0, r: 0.5, h: 0.8, size: 1.3, sprite: 'bat', melee: 8, dive: true, score: 100 },
    knight:     { hp: 650, speed: 3.3, r: 1.1, h: 3.2, size: 4.2, sprite: 'knight', melee: 22, shot: { rate: 3.2, speed: 11, dmg: 13, n: 5, color: 0xb04dff }, score: 2500, boss: 'THE DARK KNIGHT', must: true, big: true },
    // 1996
    zombie:     { hp: 90, speed: 1.8, r: 0.6, h: 1.9, mesh: 'zombie', melee: 18, score: 200 },
    hound:      { hp: 45, speed: 5.6, r: 0.6, h: 1.0, mesh: 'hound', melee: 11, score: 200 },
    eye:        { hp: 55, speed: 1.6, fly: 1.9, r: 0.6, h: 1.0, mesh: 'eye', shot: { rate: 1.9, speed: 13, dmg: 11, color: 0xff3b3b }, pref: 9, score: 250 },
    // 2005
    trooper:    { hp: 70, speed: 3.0, r: 0.55, h: 1.9, mesh: 'trooper', shot: { rate: 1.5, speed: 24, dmg: 8, burst: 3, color: 0xff9a3b }, pref: 10, strafe: true, score: 250 },
    brute:      { hp: 200, speed: 3.7, r: 0.85, h: 2.5, mesh: 'brute', melee: 24, score: 500, big: true },
    drone:      { hp: 36, speed: 4.0, fly: 2.6, r: 0.5, h: 0.7, mesh: 'drone', shot: { rate: 1.6, speed: 18, dmg: 7, color: 0xff5a5a }, pref: 7, score: 200 },
    reactor:    { hp: 240, speed: 0, r: 1.0, h: 2.8, mesh: 'reactor', still: true, must: true, score: 800 },
    // 2017
    rival:      { hp: 85, speed: 3.7, r: 0.55, h: 1.9, mesh: 'rival', shot: { rate: 1.3, speed: 26, dmg: 8, burst: 2, color: 0xfff06a }, pref: 11, strafe: true, must: true, score: 400, aggro: 26 },
    // 20XX
    beatcube:   { hp: 20, speed: 6.5, fly: 1.4, r: 0.6, h: 1.0, mesh: 'cube', melee: 10, dive: true, kamikaze: true, score: 100, awake: true },
    firewall:   { hp: 95, speed: 2.2, fly: 2.4, r: 0.8, h: 1.4, mesh: 'firewall', shot: { rate: 1.5, speed: 16, dmg: 10, n: 3, color: 0x3bffb0 }, pref: 10, score: 400, awake: true },
    glitch:     { hp: 1600, speed: 3.0, fly: 3.4, r: 2.0, h: 3.6, mesh: 'glitch', shot: { rate: 1.3, speed: 15, dmg: 11, n: 5, color: 0xffe14d }, pref: 13, score: 10000, boss: 'THE GLITCH KING', must: true, awake: true, big: true }
  };

  /* ---- little level builder ---- */
  function Grid(w, h, fill) {
    this.w = w; this.h = h; this.g = []; this.ents = [];
    for (let z = 0; z < h; z++) this.g.push(new Array(w).fill(fill || '.'));
  }
  Grid.prototype.set = function (x, z, c) { if (x >= 0 && z >= 0 && x < this.w && z < this.h) this.g[z][x] = c; return this; };
  Grid.prototype.rect = function (x0, z0, x1, z1, c) { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) this.set(x, z, c); return this; };
  Grid.prototype.border = function () { for (let x = 0; x < this.w; x++) { this.set(x, 0, '#'); this.set(x, this.h - 1, '#'); } for (let z = 0; z < this.h; z++) { this.set(0, z, '#'); this.set(this.w - 1, z, '#'); } return this; };
  Grid.prototype.put = function (c, x, z, o) { this.ents.push(Object.assign({ c: c, x: x, z: z }, o || {})); return this; };
  Grid.prototype.many = function (c, list) { for (const p of list) this.put(c, p[0], p[1]); return this; };

  const L = PS.LEVELS = [];

  /* 1: 1977, one-screen arcade arena */
  (function () {
    const g = new Grid(21, 21).border();
    for (const x of [5, 10, 15]) g.rect(x - 1, 13, x + 1, 13, '2');   // bunkers
    g.put('P', 10, 17, { yaw: 0 }).put('h', 3, 17).put('h', 17, 17);
    L.push({ grid: g, waves: [
      [['invader', 8]],
      [['invader', 7], ['chomper', 4]],
      [['mothership', 1], ['invader', 6], ['chomper', 4]]
    ], spawnZ: [2, 8] });
  })();

  /* 2: 1985, a side-scroller you run through in first person */
  (function () {
    const g = new Grid(74, 11).border();
    g.put('P', 2, 5, { yaw: -Math.PI / 2 }).put('W', 5, 5);
    g.rect(10, 1, 10, 9, '~');
    g.many('c', [[7, 5], [8, 5], [12, 5], [13, 5], [14, 5]]).many('A', [[14, 3], [16, 7]]);
    g.rect(19, 1, 20, 9, '~');
    g.rect(24, 3, 24, 7, '1').rect(25, 3, 25, 7, '2').rect(26, 1, 30, 9, '3');
    g.many('c', [[27, 5], [28, 5], [29, 5]]).many('B', [[28, 3], [28, 7]]).put('m', 22, 5);
    g.rect(31, 1, 37, 9, '~');
    g.rect(32, 4, 33, 6, '3').rect(36, 4, 37, 6, '3');
    g.rect(38, 1, 42, 9, '3').put('h', 40, 5).many('C', [[34, 2], [35, 8]]);
    g.rect(43, 1, 43, 9, '2').rect(44, 1, 44, 9, '1');
    g.many('A', [[48, 3], [49, 7], [51, 5]]).many('c', [[46, 5], [47, 5], [48, 5]]);
    g.rect(53, 1, 54, 9, '~');
    g.rect(57, 1, 57, 3, '2').rect(57, 7, 57, 9, '2');
    g.many('B', [[59, 4], [60, 6]]).many('C', [[58, 5], [62, 3]]).put('m', 56, 5);
    g.rect(63, 1, 64, 9, '~');
    g.many('c', [[66, 5], [67, 5], [68, 5]]).put('A', 67, 3).put('A', 67, 7);
    g.put('X', 71, 5);
    L.push({ grid: g });
  })();

  /* 3: 1991, an RPG dungeon with a key, a locked door and a boss */
  (function () {
    const g = new Grid(33, 33, '#');
    g.rect(13, 26, 19, 31, '.');                       // start room
    g.rect(15, 21, 17, 25, '.');                       // hall north
    g.rect(11, 14, 21, 20, '.');                       // hub
    g.rect(22, 16, 25, 18, '.').rect(26, 13, 31, 21, '.');   // east: key room
    g.rect(7, 16, 10, 18, '.').rect(1, 13, 6, 21, '.');      // west: healing spring
    g.rect(15, 11, 17, 13, '.');                       // door hall
    g.rect(9, 1, 23, 9, '.');                          // boss room
    g.set(16, 10, '.');
    g.rect(28, 16, 29, 18, '1');
    g.set(13, 16, '2').set(19, 16, '2').set(13, 19, '2').set(19, 19, '2');
    g.set(11, 3, '3').set(21, 3, '3').set(11, 7, '3').set(21, 7, '3');
    g.put('P', 16, 29, { yaw: 0 }).put('W', 16, 27);
    g.put('D', 16, 10).put('k', 29, 17);
    g.many('A', [[14, 16], [18, 17], [16, 19], [3, 15], [4, 19]]);
    g.many('B', [[27, 14], [30, 20], [27, 20], [12, 15], [20, 15]]);
    g.many('C', [[16, 23], [23, 17], [8, 17], [30, 14]]);
    g.many('h', [[2, 17], [16, 12], [10, 2]]).many('m', [[5, 14], [22, 2]]);
    g.many('T', [[13, 25], [19, 25], [11, 13], [21, 13], [9, 10], [23, 10]]);
    g.put('Z', 16, 4);
    L.push({ grid: g, exitAt: [16, 2] });
  })();

  /* 4: 1996, foggy low-poly halls with stars to collect */
  (function () {
    const g = new Grid(35, 35, '#');
    g.rect(14, 28, 20, 33, '.');                       // start
    g.rect(16, 23, 18, 27, '.');
    g.rect(12, 12, 22, 22, '.');                       // great hall
    g.rect(23, 16, 26, 18, '.').rect(27, 11, 33, 23, '.');   // east wing
    g.rect(8, 16, 11, 18, '.').rect(1, 11, 7, 23, '.');      // west wing
    g.rect(16, 8, 18, 11, '.').rect(10, 1, 24, 7, '.');      // north gallery
    // platforms to climb (3D platformer)
    g.rect(15, 15, 19, 19, '1').rect(16, 16, 18, 18, '2').set(17, 17, '4').set(16, 17, '3');
    g.rect(30, 12, 32, 14, '2').rect(31, 13, 32, 13, '4').set(29, 13, '1');
    g.rect(1, 20, 3, 22, '2').set(4, 21, '1').set(2, 21, '4').set(2, 20, '3');
    g.rect(28, 19, 29, 20, '~').rect(31, 19, 32, 20, '~');
    g.set(13, 3, '2').set(21, 3, '2').rect(16, 2, 18, 3, '1');
    g.put('P', 17, 31, { yaw: 0 }).put('W', 17, 29);
    g.many('s', [[17, 17], [32, 13], [2, 21], [17, 2], [30, 22]]);
    g.many('A', [[13, 14], [21, 20], [29, 16], [4, 13], [12, 4], [22, 5], [5, 17]]);
    g.many('B', [[17, 25], [28, 22], [3, 18], [20, 13]]);
    g.many('C', [[14, 20], [31, 17], [6, 14], [17, 5]]);
    g.many('h', [[13, 21], [33, 22], [11, 6]]).many('m', [[21, 13], [1, 12], [23, 2], [33, 12]]);
    L.push({ grid: g, need: 5, exitAt: [17, 21] });
  })();

  /* 5: 2005, a space station full of cover and corridors */
  (function () {
    const g = new Grid(39, 31, '#');
    g.rect(1, 13, 6, 17, '.');                         // airlock (start)
    g.rect(7, 14, 31, 16, '.');                        // main spine
    g.rect(10, 4, 16, 13, '.').rect(10, 17, 16, 26, '.');    // labs
    g.rect(22, 2, 30, 11, '.').rect(24, 12, 26, 13, '.');    // reactor A
    g.rect(22, 19, 30, 28, '.').rect(24, 17, 26, 18, '.');   // reactor B
    g.rect(32, 9, 37, 21, '.');                        // reactor C hall
    // crates for cover
    g.many2 = function (c, list) { for (const p of list) this.set(p[0], p[1], c); return this; };
    g.many2('2', [[9, 14], [13, 16], [18, 15], [21, 14], [28, 16], [12, 8], [14, 8], [12, 21], [14, 22], [24, 8], [28, 8], [24, 22], [28, 22], [33, 13], [36, 13], [33, 17], [36, 17]]);
    g.many2('1', [[10, 14], [19, 15], [13, 9], [13, 21], [25, 8], [27, 22], [34, 13], [35, 17]]);
    g.put('P', 3, 15, { yaw: -Math.PI / 2 }).put('W', 5, 15);
    g.put('R', 26, 5).put('R', 26, 25).put('R', 35, 15);
    g.many('A', [[12, 15], [20, 16], [27, 14], [11, 6], [15, 11], [11, 24], [15, 19], [23, 9], [29, 9], [23, 21], [29, 21], [33, 11], [36, 19], [33, 19], [36, 11]]);
    g.many('B', [[13, 5], [13, 25], [26, 9], [26, 21], [34, 15]]);
    g.many('C', [[16, 15], [24, 15], [26, 3], [26, 27], [35, 10], [35, 20]]);
    g.many('h', [[10, 4], [10, 26], [22, 2], [30, 28], [37, 9]]).many('m', [[16, 4], [16, 26], [30, 2], [22, 28], [37, 21], [7, 15]]);
    g.many('T', [[8, 14], [14, 14], [20, 14], [26, 14], [13, 4], [13, 26], [26, 2], [26, 28], [37, 15]]);
    L.push({ grid: g, exitAt: [3, 15] });
  })();

  /* 6: 2017, an island, eleven rivals and a closing storm */
  (function () {
    const g = new Grid(45, 45).border();
    const R = (function (s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(4242);
    const huts = [[8, 8], [34, 9], [9, 33], [35, 34], [22, 21], [22, 8], [8, 21], [36, 22], [21, 36]];
    for (const p of huts) {                               // little buildings with a doorway
      g.rect(p[0], p[1], p[0] + 3, p[1] + 3, '#').rect(p[0] + 1, p[1] + 1, p[0] + 2, p[1] + 2, '.');
      g.set(p[0] + 1, p[1] + 3, '.').set(p[0] + 3, p[1] + 1, '.');
      g.put('q', p[0] + 1, p[1] + 1);
    }
    for (let i = 0; i < 46; i++) {                        // crates and rocks
      const x = 2 + Math.floor(R() * 41), z = 2 + Math.floor(R() * 41);
      if (g.g[z][x] === '.' && !(Math.abs(x - 22) < 3 && Math.abs(z - 40) < 3)) g.set(x, z, R() < 0.5 ? '2' : (R() < 0.5 ? '1' : '4'));
    }
    for (let i = 0; i < 40; i++) {                        // trees
      const x = 2 + Math.floor(R() * 41), z = 2 + Math.floor(R() * 41);
      if (g.g[z][x] === '.' && !(Math.abs(x - 22) < 3 && Math.abs(z - 40) < 3)) { g.set(x, z, 'Y'); g.put('t', x, z); }
    }
    g.rect(20, 38, 24, 42, '.');
    g.put('P', 22, 40, { yaw: 0 }).put('W', 22, 38);
    const rivals = [[6, 5], [38, 5], [5, 40], [40, 40], [22, 3], [3, 22], [41, 23], [14, 14], [30, 15], [14, 29], [31, 30]];
    for (const p of rivals) { g.rect(p[0] - 1, p[1] - 1, p[0] + 1, p[1] + 1, '.'); g.put('A', p[0], p[1]); }
    g.many('m', [[22, 30], [12, 22], [32, 22], [22, 14]]).many('h', [[17, 25], [28, 26], [22, 18]]);
    g.rect(19, 25, 21, 27, '.');
    for (const e of g.ents) if (e.c === 'h' || e.c === 'm') g.set(e.x, e.z, '.');
    g.ents = g.ents.filter(e => e.c !== 't' || g.g[e.z][e.x] === 'Y');
    L.push({ grid: g, storm: { x: 20, z: 26, r0: 70, r1: 9, time: 170 }, exitAt: [20, 26] });
  })();

  /* 7: 20XX, a VR arena, then the Glitch King */
  (function () {
    const g = new Grid(27, 27).border();
    for (const p of [[7, 7], [19, 7], [7, 19], [19, 19]]) g.set(p[0], p[1], '#');
    g.many2 = function (c, list) { for (const q of list) this.set(q[0], q[1], c); return this; };
    g.many2('2', [[13, 8], [13, 18], [8, 13], [18, 13]]);
    g.put('P', 13, 22, { yaw: 0 }).put('W', 13, 20);
    g.many('h', [[3, 3], [23, 3], [3, 23], [23, 23]]).many('m', [[13, 3], [3, 13], [23, 13], [13, 24]]);
    L.push({ grid: g, waves: [
      [['beatcube', 10]],
      [['beatcube', 10], ['firewall', 3]],
      [['glitch', 1]]
    ], spawnZ: [2, 9] });
  })();
})();

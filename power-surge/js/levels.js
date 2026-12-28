/* POWER SURGE: eras, weapons, enemies and level layouts.
   A level is a grid of cells. Each cell has a floor height; '#' is a wall and '~' is a pit. */
(function () {
  'use strict';
  const PS = window.PS = window.PS || {};

  /* ---- the seven eras ---- */
  PS.ERAS = [
    { id: 1, year: '1977', name: 'THE WOODGRAIN AGE', genre: 'Arcade Shooter', res: 100, style: 'flat', sky: 0x000000, fog: 0, hud: 'e1',
      goal: 'Beat all eight arcade rounds', tip: 'Every round the arena turns into a different arcade classic. Read the goal at the top!' },
    { id: 2, year: '1985', name: 'THE 8-BIT KINGDOM', genre: 'Platformer', res: 150, style: 'pix', sky: 0x5c94fc, fog: 0, hud: 'e2',
      goal: 'Finish the quests and reach the flag', tip: 'SPACE jumps, SHIFT runs. Smash gold crates, blast cracked walls and bounce on the springs!' },
    { id: 3, year: '1991', name: 'THE 16-BIT REALM', genre: 'Fantasy RPG', res: 224, style: 'pix', sky: 0x1a1030, fog: 26, fogc: 0x1a1030, ceil: true, hud: 'e3',
      goal: 'Find two keys and defeat the Dark Knight', tip: 'An RPG! Press E to talk to the Elder. Monsters drop gold for the shop.' },
    { id: 4, year: '1996', name: 'THE POLYGON AGE', genre: '3D Collect-a-thon', res: 300, style: 'poly', sky: 0x243a2e, fog: 20, fogc: 0x243a2e, ceil: true, hud: 'e4',
      goal: 'Collect the 8 Poly Stars', tip: 'Real 3D! Find the stars, win the ring race and break the cages.' },
    { id: 5, year: '2005', name: 'THE HD ERA', genre: 'Sci-Fi Shooter', res: 720, style: 'hd', sky: 0x05070c, fog: 46, fogc: 0x05070c, ceil: true, hud: 'e5', shield: true,
      goal: 'Destroy the 5 reactor cores', tip: 'You have a SHIELD now. Press E at the terminals to open the blast door.' },
    { id: 6, year: '2017', name: 'THE ONLINE ERA', genre: 'Battle Royale', res: 0, style: 'toon', sky: 0x7ec8ff, fog: 90, fogc: 0xa8dcff, hud: 'e6', shield: true,
      goal: 'Mine, craft, build, then be the last one standing', tip: 'Shoot trees and rocks to mine them. Press E at the crafting table to craft!' },
    { id: 7, year: '20XX', name: 'THE VIRTUAL FRONTIER', genre: 'VR', res: 0, style: 'neon', sky: 0x04000c, fog: 0, hud: 'e7', shield: true,
      goal: 'Survive the beat, then face the Glitch King', tip: 'Look at your hands. Every round is a different VR game!' }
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
    ball:       { hp: 60, speed: 9, fly: 0.5, r: 0.6, h: 1.0, size: 1.3, sprite: 'ball', melee: 9, bounce: true, score: 200, awake: true },
    rock:       { hp: 40, speed: 3.2, fly: 0.6, r: 0.9, h: 1.6, size: 2.3, sprite: 'rock', melee: 12, bounce: true, split: 'pebble', score: 150, awake: true },
    pebble:     { hp: 14, speed: 5.5, fly: 0.5, r: 0.5, h: 0.9, size: 1.1, sprite: 'rock', melee: 7, bounce: true, score: 80, awake: true },
    car:        { hp: 1e9, speed: 7, r: 0.9, h: 1.2, size: 2.0, sprite: 'car', melee: 16, bounce: true, axis: true, hazard: true, score: 0, awake: true },
    imp:        { hp: 40, speed: 3.3, r: 0.55, h: 1.2, size: 1.5, sprite: 'imp', melee: 12, hazard: true, score: 150, awake: true },
    bug:        { hp: 18, speed: 5.2, r: 0.5, h: 0.8, size: 1.2, sprite: 'bug', melee: 8, score: 120, awake: true },
    // 1985
    cannon:     { hp: 60, speed: 0, still: true, r: 0.7, h: 1.4, size: 1.8, sprite: 'cannon', shot: { rate: 2.2, speed: 10, dmg: 10, color: 0xffb03b }, score: 200 },
    kingblock:  { hp: 520, speed: 2.6, r: 1.3, h: 3.4, size: 4.6, sprite: 'blockhead', melee: 20, hop: true, shot: { rate: 3, speed: 10, dmg: 10, n: 3, color: 0xff7a1a }, score: 2000, boss: 'KING BLOCKHEAD', big: true, aggro: 20 },
    blockhead:  { hp: 34, speed: 2.2, r: 0.6, h: 1.3, size: 1.5, sprite: 'blockhead', melee: 12, score: 100 },
    hopper:     { hp: 30, speed: 3.0, r: 0.6, h: 1.2, size: 1.4, sprite: 'hopper', melee: 12, hop: true, score: 150 },
    wingbird:   { hp: 24, speed: 3.6, fly: 2.3, r: 0.6, h: 1.0, size: 1.5, sprite: 'wingbird', melee: 10, dive: true, score: 150 },
    // 1991
    slime:      { hp: 55, speed: 2.5, r: 0.7, h: 1.1, size: 1.6, sprite: 'slime', melee: 12, score: 120 },
    skeleton:   { hp: 48, speed: 2.0, r: 0.55, h: 1.8, size: 2.1, sprite: 'skeleton', shot: { rate: 2.0, speed: 12, dmg: 11, color: 0xf2e9c8 }, pref: 8, score: 180 },
    bat:        { hp: 24, speed: 4.6, fly: 2.0, r: 0.5, h: 0.8, size: 1.3, sprite: 'bat', melee: 8, dive: true, score: 100 },
    knight:     { hp: 650, speed: 3.3, r: 1.1, h: 3.2, size: 4.2, sprite: 'knight', melee: 22, shot: { rate: 3.2, speed: 11, dmg: 13, n: 5, color: 0xb04dff }, score: 2500, boss: 'THE DARK KNIGHT', must: true, big: true },
    champion:   { hp: 380, speed: 4.4, r: 0.8, h: 2.4, size: 3.0, sprite: 'champion', melee: 18, score: 1500, boss: 'THE CHAMPION', big: true, aggro: 13 },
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
    glitch:     { hp: 2400, speed: 3.0, fly: 3.4, r: 2.0, h: 3.6, mesh: 'glitch', shot: { rate: 1.3, speed: 15, dmg: 11, n: 5, color: 0xffe14d }, pref: 13, score: 10000, boss: 'THE GLITCH KING', must: true, awake: true, big: true }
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

  PS.Grid = Grid;
  const L = PS.LEVELS = [];
  const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  Grid.prototype.cells = function (c, list) { for (const p of list) this.set(p[0], p[1], c); return this; };
  /* a little tower to climb: 5x5 of low blocks, 3x3 higher, a step and a top */
  Grid.prototype.tower = function (cx, cz) { return this.rect(cx - 2, cz - 2, cx + 2, cz + 2, '1').rect(cx - 1, cz - 1, cx + 1, cz + 1, '2').set(cx - 1, cz, '3').set(cx, cz, '4'); };

  /* 1: 1977, one arcade cabinet that keeps changing games: eight rounds, eight arenas */
  (function () {
    const N = 27, P = (g) => g.put('P', 13, 22, { yaw: 0 });
    const rounds = [
      { name: 'INVADER GRID', goal: 'Shoot down the invaders', foes: [['invader', 9]],
        pal: { floor: ['#060a2a', '#3b6bff'], wall: ['#1a0a04', '#ff8a3a'], block: ['#04200c', '#5cff5c'] },
        build(g) { for (const x of [6, 13, 20]) g.rect(x - 1, 17, x + 1, 17, '2'); for (const x of [9, 17]) g.set(x, 12, '2'); } },
      { name: 'PADDLE COURT', goal: 'Pop the bouncing balls', foes: [['ball', 4], ['invader', 3]],
        pal: { floor: ['#030303', '#e8e8e8'], wall: ['#0a0a0a', '#ffffff'], block: ['#0a1404', '#9cff6a'] },
        build(g) { for (let x = 2; x <= 24; x += 2) g.set(x, 13, '2'); g.rect(11, 4, 15, 4, '3').rect(11, 20, 15, 20, '2'); } },
      { name: 'MAZE CHASE', goal: 'Grab the glowing dots', k: 'dot', n: 20, clear: false, foes: [['imp', 4]], spawnZ: [2, 3],
        pal: { floor: ['#00020e', '#2a3cff'], wall: ['#000a3a', '#3b8bff'], block: ['#000a3a', '#5ca8ff'] },
        build(g) {
          const R = rng(77);
          for (let z = 5; z <= 19; z += 2) for (let x = 3; x <= 23; x += 2) { g.set(x, z, '3'); const d = R(); if (d < 0.4) g.set(x + 1, z, '3'); else if (d < 0.7 && z < 19) g.set(x, z + 1, '3'); }
          const seen = {}, q = [[13, 22]]; seen[13 + ',' + 22] = 1; const ok = [];
          while (q.length) { const c = q.shift(); for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = c[0] + d[0], z = c[1] + d[1], k = x + ',' + z; if (seen[k] || g.g[z][x] !== '.') continue; seen[k] = 1; q.push([x, z]); if (z < 20 && z > 3 && (x + z) % 2 === 0) ok.push([x, z]); } }
          for (const cn of [[1, 4], [25, 4], [1, 18], [25, 18]]) {        // four big power orbs, one near each corner
            let bi = -1, bd = 1e9; ok.forEach((c, i) => { const d = Math.abs(c[0] - cn[0]) + Math.abs(c[1] - cn[1]); if (d < bd) { bd = d; bi = i; } });
            if (bi >= 0) { const c = ok.splice(bi, 1)[0]; g.put('p', c[0], c[1]); }
          }
          for (let i = 0; i < 28 && ok.length; i++) { const c = ok.splice(Math.floor(R() * ok.length), 1)[0]; g.put('d', c[0], c[1]); }
        } },
      { name: 'ROCK FIELD', goal: 'Blast the space rocks (they split!)', foes: [['rock', 6], ['invader', 3]],
        pal: { floor: ['#05010c', '#7a4dff'], wall: ['#12061e', '#b07dff'], block: ['#141414', '#cfcfcf'] },
        build(g) { g.cells('4', [[5, 6], [21, 6], [13, 10], [7, 16], [19, 16]]); } },
      { name: 'BRICK BREAKER', goal: 'Smash the brick wall', k: 'brk_brick', n: 30, clear: false, foes: [['ball', 2], ['invader', 5]], spawnZ: [2, 4],
        pal: { floor: ['#0a0206', '#ff4d9a'], wall: ['#1a0410', '#ff7ab8'], block: ['#101010', '#ffffff'] },
        build(g) { const cols = [0xff5a5a, 0xffb03b, 0xfff06a, 0x5cff5c, 0x5cc8ff]; for (let z = 6; z <= 10; z++) for (let x = 2; x <= 24; x++) g.put('b', x, z, { t: 'brick', col: cols[z - 6] }); } },
      { name: 'BUG GARDEN', goal: 'Squash every bug', foes: [['bug', 12], ['chomper', 4]],
        pal: { floor: ['#021004', '#3bd05a'], wall: ['#0a2a0a', '#8aff6a'], block: ['#2a0a1a', '#ff5ab0'] },
        build(g) { const R = rng(31); for (let i = 0; i < 46; i++) { const x = 2 + Math.floor(R() * 23), z = 3 + Math.floor(R() * 16); g.set(x, z, '2'); } } },
      { name: 'TRAFFIC DASH', goal: 'Cross the road and grab the trophies', k: 'cup', n: 4, clear: false, foes: [['invader', 3]], spawnZ: [2, 3],
        pal: { floor: ['#0c0c0c', '#ffd43b'], wall: ['#1a1400', '#ffe98a'], block: ['#001a1a', '#3bd0ff'] },
        start: [13, 22], build(g) { let i = 0; for (let z = 7; z <= 17; z += 2) { for (const x of [2 + (i * 3) % 6, 10 + (i * 5) % 6, 18 + (i * 4) % 6]) g.put('V', x, z, { dir: i % 2 ? 1 : -1 }); i++; } for (const c of [[13, 3], [21, 8], [5, 12], [18, 16]]) g.put('o', c[0], c[1]); g.rect(1, 19, 25, 19, '1'); } },
      { name: 'MOTHERSHIP', goal: 'Destroy the motherships', foes: [['mothership', 2], ['invader', 8], ['chomper', 4]],
        pal: { floor: ['#100008', '#ff3b3b'], wall: ['#200010', '#ff5ad0'], block: ['#201400', '#ffd43b'] },
        build(g) { for (const x of [6, 13, 20]) g.rect(x - 1, 16, x + 1, 16, '2'); } }
    ];
    const g = new Grid(N, N).border(); rounds[0].build(g); P(g);
    L.push({ grid: g, rounds: rounds, spawnZ: [2, 10], start: [13, 22] });
  })();

  /* 2: 1985, a long side-scroller you run through in first person */
  (function () {
    const LEN = 284, g = new Grid(LEN, 21).border(); g.rect(1, 10, LEN - 2, 19, '#'); let x = 9, n = 0; const spots = [];
    const Z = [3, 7, 5, 2, 8, 4, 6];
    const foes = (list, len) => list.split('').forEach((c, i) => { let fx = x + 1 + Math.floor((i + 0.5) * (len - 2) / list.length), fz = Z[(n++) % 7]; if (g.g[fz][fx] === '~') fz = 5; while (g.g[fz][fx] === '~') fx++; g.put(c, fx, fz); });
    const coins = (len) => { for (let i = 1; i < len - 1; i += 2) g.put('c', x + i, 5); };
    const flat = (len, list) => { foes(list || '', len); if (len > 5) coins(len); if (len >= 7) { spots.push(x + 3); g.put('b', x + 2, 2, { t: 'bonus' }); if (len >= 8) g.put('b', x + len - 3, 8, { t: 'bonus' }); } x += len; };
    const pit = (w) => { g.rect(x, 1, x + w - 1, 9, '~'); x += w; };
    const hop = (k) => { g.put('j', x - 1, 3, { t: 'jump' }); for (let i = 0; i < k; i++) { g.rect(x, 1, x + 3, 9, '~').rect(x + 2, 3, x + 3, 7, '.'); if (i % 2) g.put('C', x + 1, 5); else g.put('c', x + 2, 5); x += 4; } pit(2); };
    const bridge = (len, list) => { g.rect(x, 1, x + len - 1, 9, '~').rect(x, 4, x + len - 1, 6, '.'); foes(list || '', len); coins(len); x += len; };
    const hill = (k, len, list, gap) => { for (let i = 1; i <= k; i++) { g.rect(x, 1, x, 9, '' + i); x++; } g.rect(x, 1, x + len - 1, 9, '' + k); if (gap) g.rect(x + Math.floor(len / 2) - 1, 1, x + Math.floor(len / 2), 9, '~'); foes(list || '', len); x += len; for (let i = k - 1; i >= 1; i--) { g.rect(x, 1, x, 9, '' + i); x++; } };
    const pillars = (len, list) => { for (let i = 1; i < len - 1; i += 3) for (const z of [2, 5, 8]) g.set(x + i + (z === 5 ? 1 : 0), z, '2'); foes(list || '', len); g.put('U', x + len - 1, 5); x += len; };
    const gift = () => { g.put('h', x - 2, 3).put('m', x - 2, 7); };
    g.put('P', 2, 5, { yaw: -Math.PI / 2 }).put('W', 5, 5);
    // world 1-1
    pit(1); flat(8, 'AA'); pit(2); flat(7, 'AB'); hill(3, 8, 'BB'); gift();
    // world 1-2
    hop(3); flat(8, 'AAC'); bridge(10, 'CC'); flat(6, 'B'); pillars(11, 'ABA'); gift();
    // world 1-3
    pit(2); hill(4, 12, 'BCB', true); flat(6, 'AA'); hop(4); flat(8, 'ABC'); gift();
    // world 1-4
    bridge(14, 'CAC'); pit(2); pillars(12, 'BBA'); hill(5, 10, 'CC', true); flat(6, 'A'); gift();
    // world 1-5: the last stretch
    hop(5); flat(8, 'AABB'); bridge(12, 'CCC'); pit(2); flat(10, 'ABCAB'); gift();
    flat(4);
    // the fortress at the end: King Blockhead guards the flag
    g.rect(x, 1, x + 13, 9, '.').cells('2', [[x + 3, 2], [x + 3, 8], [x + 9, 2], [x + 9, 8]]).put('Z', x + 9, 5).put('h', x + 1, 2).put('m', x + 1, 8);
    const exit = [x + 12, 5];
    if (x + 15 > LEN - 1) throw new Error('level 2 too long: ' + x);
    g.rect(x + 14, 1, LEN - 2, 9, '#');
    // three hidden caves under the road, each behind a cracked wall, each with a crystal shard
    for (const cx of [spots[1], spots[Math.floor(spots.length / 2)], spots[spots.length - 2]]) {
      g.rect(cx - 3, 12, cx + 3, 18, '.').set(cx, 11, '.').set(cx, 10, '.').put('b', cx, 10, { t: 'crack' });
      g.put('S', cx, 16).put('A', cx - 2, 14).put('A', cx + 2, 15).put('B', cx, 13).put('h', cx - 3, 18).put('m', cx + 3, 18).put('T', cx - 3, 12).put('T', cx + 3, 12);
    }
    L.push({ grid: g, exitAt: exit });
  })();

  /* 3: 1991, an RPG dungeon: two keys, two locked doors and a boss */
  (function () {
    const g = new Grid(49, 49, '#');
    g.rect(21, 43, 27, 47, '.').rect(23, 38, 25, 42, '.');           // start room and hall
    g.rect(18, 30, 30, 37, '.');                                     // hub
    g.rect(11, 33, 17, 34, '.').rect(3, 28, 10, 38, '.');            // west: slime pit (key 1)
    g.rect(6, 39, 7, 39, '.').rect(3, 40, 10, 46, '.');              // crypt
    g.rect(31, 33, 37, 34, '.').rect(38, 28, 46, 39, '.');           // east: skeleton barracks
    g.set(24, 29, '.').rect(23, 24, 25, 28, '.');                    // door 1 and stair hall
    g.rect(16, 16, 32, 23, '.');                                     // great chamber
    g.rect(9, 19, 15, 20, '.').rect(2, 12, 8, 24, '.');              // library (key 2)
    g.rect(33, 19, 39, 20, '.').rect(40, 12, 46, 24, '.');           // armoury
    g.set(24, 15, '.').rect(22, 11, 26, 14, '.');                    // door 2 and antechamber
    g.rect(14, 1, 34, 10, '.');                                      // throne room
    g.cells('2', [[20, 32], [28, 32], [20, 35], [28, 35], [19, 18], [29, 18], [19, 21], [29, 21], [24, 19], [5, 31], [8, 35], [41, 31], [44, 36]]);
    g.cells('3', [[17, 3], [31, 3], [17, 8], [31, 8], [24, 6]]);
    g.rect(3, 13, 4, 14, '1').rect(42, 14, 44, 15, '1');
    g.put('P', 24, 45, { yaw: 0 }).put('W', 24, 43);
    g.put('k', 4, 29).put('D', 24, 29).put('k', 3, 13).put('D', 24, 15);
    g.many('A', [[21, 33], [27, 33], [24, 31], [22, 36], [5, 30], [8, 32], [5, 36], [8, 37], [40, 30], [44, 33], [20, 19], [28, 19], [22, 22], [26, 17], [18, 22], [4, 18], [6, 22], [42, 18], [44, 22], [41, 21], [45, 16]]);
    g.many('B', [[40, 36], [44, 29], [42, 33], [45, 38], [39, 32], [18, 17], [30, 17], [24, 17], [30, 22], [18, 20], [3, 16], [7, 14], [5, 20], [7, 23], [23, 12], [25, 12]]);
    g.many('C', [[24, 40], [14, 33], [34, 34], [4, 42], [8, 44], [5, 45], [9, 41], [6, 33], [24, 26], [21, 20], [27, 21], [12, 19], [36, 20], [43, 13], [41, 23]]);
    g.many('h', [[4, 46], [9, 46], [46, 28], [40, 13], [46, 13], [24, 13], [15, 2]]).many('m', [[3, 40], [46, 39], [46, 24], [40, 24], [33, 2], [2, 24]]);
    g.many('T', [[21, 42], [27, 42], [18, 29], [30, 29], [22, 23], [26, 23], [16, 15], [32, 15], [13, 11], [35, 11]]);
    g.put('Z', 24, 4).put('Y', 43, 18);
    g.put('u', 22, 45, { t: 'elder' }).put('u', 29, 31, { t: 'shop' }).put('j', 17, 20, { t: 'dash' }).put('j', 31, 19, { t: 'dash' });
    for (let x = 17; x <= 31; x += 2) g.put('G', x, 16).put('G', x, 23);
    L.push({ grid: g, exitAt: [24, 2] });
  })();

  /* 4: 1996, foggy low-poly halls with eight stars to collect */
  (function () {
    const g = new Grid(57, 57, '#');
    g.rect(25, 50, 31, 55, '.').rect(27, 45, 29, 49, '.');           // start
    g.rect(20, 30, 36, 44, '.');                                     // great hall
    g.rect(12, 36, 19, 38, '.').rect(2, 30, 11, 44, '.');            // west wing
    g.rect(5, 45, 7, 47, '.').rect(2, 48, 12, 55, '.');              // south-west pool
    g.rect(37, 36, 44, 38, '.').rect(45, 30, 54, 44, '.');           // east wing
    g.rect(48, 45, 50, 47, '.').rect(44, 48, 54, 55, '.');           // south-east pool
    g.rect(27, 24, 29, 29, '.').rect(16, 12, 40, 23, '.');           // north hall
    g.rect(10, 17, 15, 18, '.').rect(2, 10, 9, 24, '.');             // north-west tower
    g.rect(41, 17, 46, 18, '.').rect(47, 10, 54, 24, '.');           // north-east tower
    g.rect(27, 9, 29, 11, '.').rect(22, 2, 34, 8, '.');              // far gallery
    g.tower(28, 36).tower(6, 34).tower(50, 34).tower(28, 17).tower(5, 14).tower(51, 14);
    g.rect(4, 50, 10, 53, '~').rect(6, 51, 8, 52, '.');              // island in the pit
    g.rect(46, 50, 52, 53, '~').rect(48, 51, 50, 52, '2');
    g.cells('2', [[22, 32], [34, 32], [22, 42], [34, 42], [18, 14], [38, 14], [18, 21], [38, 21], [24, 4], [32, 4]]);
    g.rect(27, 3, 29, 4, '1').set(28, 3, '2');
    g.put('P', 28, 53, { yaw: 0 }).put('W', 28, 51);
    g.many('s', [[28, 36], [6, 34], [50, 34], [28, 17], [5, 14], [51, 14], [7, 51], [49, 51]]);
    g.many('A', [[23, 34], [33, 38], [24, 41], [32, 33], [4, 31], [9, 40], [3, 42], [47, 32], [52, 41], [46, 42], [19, 14], [36, 20], [22, 20], [34, 14], [3, 21], [8, 11], [48, 22], [53, 11], [24, 6], [32, 6], [3, 49], [11, 54], [45, 49], [53, 54]]);
    g.many('B', [[28, 47], [15, 37], [41, 37], [28, 27], [12, 18], [43, 18], [28, 10], [6, 46], [49, 46], [26, 32], [30, 22]]);
    g.many('C', [[21, 37], [35, 37], [8, 37], [47, 37], [20, 17], [36, 17], [6, 20], [50, 20], [28, 5], [6, 54], [50, 54]]);
    g.many('h', [[20, 44], [36, 30], [2, 44], [54, 30], [16, 23], [40, 12], [22, 2], [2, 24], [54, 24]]).many('m', [[36, 44], [20, 30], [11, 30], [45, 44], [40, 23], [16, 12], [34, 2], [9, 10], [47, 10], [12, 48], [44, 48]]);
    [[22, 31], [28, 31], [34, 31], [35, 37], [34, 43], [28, 44], [22, 43], [21, 37]].forEach((c, i) => g.put('O', c[0], c[1], { i: i }));
    g.put('b', 30, 7, { t: 'cage' }).put('b', 3, 23, { t: 'cage' }).put('b', 53, 23, { t: 'cage' });
    L.push({ grid: g, need: 8, exitAt: [28, 46] });
  })();

  /* 5: 2005, a long space station: five reactor cores */
  (function () {
    const g = new Grid(61, 41, '#');
    g.rect(1, 17, 6, 23, '.').rect(7, 19, 53, 21, '.');              // airlock and spine
    g.rect(10, 6, 18, 16, '.').rect(13, 17, 15, 18, '.');            // lab (core A)
    g.rect(10, 24, 18, 34, '.').rect(13, 22, 15, 23, '.');           // hangar (core B)
    g.rect(24, 3, 34, 15, '.').rect(28, 16, 30, 18, '.');            // engine room (core C)
    g.rect(24, 25, 34, 37, '.').rect(28, 22, 30, 24, '.');           // cargo bay (core D)
    g.rect(40, 8, 44, 16, '.').rect(41, 17, 43, 18, '.');            // stores
    g.rect(40, 24, 44, 32, '.').rect(41, 22, 43, 23, '.');
    g.rect(47, 8, 58, 32, '.');                                      // main reactor hall (core E)
    g.cells('2', [[9, 19], [12, 21], [17, 20], [21, 19], [23, 21], [27, 19], [33, 21], [36, 19], [39, 21], [45, 20], [12, 9], [16, 9], [12, 13], [16, 13], [12, 27], [16, 27], [12, 31], [16, 31], [26, 9], [32, 9], [26, 12], [32, 12], [26, 28], [32, 28], [26, 31], [32, 31], [49, 12], [56, 12], [49, 28], [56, 28], [50, 18], [50, 22], [49, 20]]);
    g.cells('1', [[10, 19], [18, 20], [22, 19], [34, 21], [37, 19], [13, 9], [13, 31], [27, 9], [31, 31], [50, 12], [55, 28], [51, 18], [51, 22]]);
    g.cells('4', [[28, 11], [30, 11], [28, 29], [30, 29], [52, 15], [52, 25]]);
    g.put('P', 3, 20, { yaw: -Math.PI / 2 }).put('W', 5, 20);
    g.many('R', [[14, 8], [14, 32], [29, 5], [29, 35], [55, 20]]);
    g.many('A', [[11, 20], [16, 19], [20, 21], [25, 20], [31, 19], [35, 20], [38, 21], [44, 19], [11, 11], [17, 11], [11, 14], [17, 7], [11, 29], [17, 29], [11, 26], [17, 33], [25, 7], [33, 7], [25, 13], [33, 13], [25, 33], [33, 33], [25, 27], [33, 27], [48, 10], [57, 10], [48, 30], [57, 30], [53, 17], [53, 23], [48, 20], [41, 10], [43, 30]]);
    g.many('B', [[14, 11], [14, 29], [29, 8], [29, 32], [52, 20], [54, 13], [54, 27]]);
    g.many('C', [[14, 20], [23, 20], [30, 20], [40, 20], [14, 14], [14, 26], [29, 12], [29, 28], [51, 9], [51, 31], [57, 20], [42, 13], [42, 27]]);
    g.many('h', [[10, 6], [10, 34], [24, 3], [34, 37], [40, 8], [44, 32], [47, 8], [58, 32], [42, 15]]).many('m', [[18, 6], [18, 34], [34, 3], [24, 37], [44, 8], [40, 32], [58, 8], [47, 32], [7, 20], [42, 25], [36, 21]]);
    g.many('T', [[8, 20], [19, 20], [29, 20], [39, 20], [14, 11], [14, 29], [29, 9], [29, 31], [52, 20]]);
    g.put('u', 17, 15, { t: 'term' }).put('u', 17, 25, { t: 'term' }).put('u', 42, 9, { t: 'term' });
    g.put('u', 33, 14, { t: 'crew' }).put('u', 25, 36, { t: 'crew' }).put('u', 42, 31, { t: 'crew' });
    for (const z of [19, 20, 21]) g.put('b', 46, z, { t: 'gate' });
    L.push({ grid: g, exitAt: [57, 31] });
  })();

  /* 6: 2017, a big island, nineteen rivals and a closing storm */
  (function () {
    const N = 65, g = new Grid(N, N).border(), R = rng(4242), cx = 32, sz = 58;
    const inR = (x, z, a, b, c, d) => x >= a && x <= c && z >= b && z <= d;
    const startZone = (x, z) => (Math.abs(x - cx) < 4 && Math.abs(z - sz) < 4) || inR(x, z, 3, 36, 10, 43) || inR(x, z, 51, 13, 63, 27) || inR(x, z, 17, 27, 23, 33) || inR(x, z, 41, 49, 47, 55);
    const huts = [[8, 8], [28, 6], [50, 9], [9, 28], [50, 28], [30, 22], [18, 18], [42, 18], [8, 48], [52, 48], [20, 40], [42, 40], [30, 50], [16, 56], [46, 56]];
    for (const p of huts) {                               // little buildings with two doorways
      g.rect(p[0], p[1], p[0] + 3, p[1] + 3, '#').rect(p[0] + 1, p[1] + 1, p[0] + 2, p[1] + 2, '.');
      g.set(p[0] + 1, p[1] + 3, '.').set(p[0] + 3, p[1] + 1, '.');
      g.put('q', p[0] + 1, p[1] + 1);
    }
    for (let i = 0; i < 110; i++) {                       // crates and rocks
      const x = 2 + Math.floor(R() * (N - 4)), z = 2 + Math.floor(R() * (N - 4));
      if (g.g[z][x] === '.' && !startZone(x, z)) { if (R() < 0.4) { g.set(x, z, 'B'); g.put('b', x, z, { t: 'stone' }); } else g.set(x, z, R() < 0.5 ? '2' : (R() < 0.5 ? '1' : '4')); }
    }
    for (let i = 0; i < 90; i++) {                        // trees
      const x = 2 + Math.floor(R() * (N - 4)), z = 2 + Math.floor(R() * (N - 4));
      if (g.g[z][x] === '.' && !startZone(x, z)) { g.set(x, z, 'B'); g.put('b', x, z, { t: 'tree' }); }
    }
    g.rect(cx - 2, sz - 2, cx + 2, sz + 2, '.');
    g.put('P', cx, sz, { yaw: 0 }).put('W', cx, sz - 2);
    const rivals = [[5, 5], [32, 3], [59, 5], [4, 32], [60, 33], [5, 60], [59, 60], [16, 12], [46, 13], [14, 34], [50, 36], [22, 26], [42, 27], [24, 46], [40, 46], [32, 14], [12, 44], [54, 42], [32, 40]];
    for (const p of rivals) { g.rect(p[0] - 1, p[1] - 1, p[0] + 1, p[1] + 1, '.'); g.put('A', p[0], p[1]); }
    g.many('m', [[32, 48], [16, 32], [48, 32], [32, 20], [24, 34], [40, 34], [10, 54], [54, 54]]).many('h', [[26, 38], [38, 38], [32, 28], [12, 20], [52, 20], [32, 54]]);
    g.rect(30, 31, 34, 35, '.');
    for (const e of g.ents) if (e.c === 'h' || e.c === 'm') g.set(e.x, e.z, '.');
    g.ents = g.ents.filter(e => e.c !== 'b' || g.g[e.z][e.x] === 'B');
    for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (g.g[z][x] === 'B') g.set(x, z, '.');
    g.put('u', 30, 56, { t: 'craft' });
    for (const c of [[5, 38], [7, 38], [6, 40], [8, 41], [5, 42], [9, 39]]) g.put('b', c[0], c[1], { t: 'ore' });      // the ore mine
    g.rect(53, 15, 62, 25, '~').rect(56, 18, 59, 22, '.');                                                             // a ravine with a treasure islet
    for (const x of [53, 54, 55]) g.put('u', x, 20, { t: 'build' });
    g.put('u', 58, 20, { t: 'gold' });
    g.tower(20, 30).tower(44, 52).put('u', 20, 30, { t: 'beacon' }).put('u', 44, 52, { t: 'beacon' });
    L.push({ grid: g, storm: { x: 32, z: 33, r0: 100, r1: 10, time: 300 }, exitAt: [32, 33] });
  })();

  /* 7: 20XX, a VR headset that keeps loading new games: five rounds, then the Glitch King */
  (function () {
    const N = 33, base = (g) => { for (const p of [[8, 8], [24, 8], [8, 24], [24, 24]]) g.set(p[0], p[1], '#'); g.many('h', [[3, 3], [29, 3], [3, 29], [29, 29]]).many('m', [[16, 3], [3, 16], [29, 16], [16, 30]]); };
    const rounds = [
      { name: 'BEAT ALLEY', goal: "Slice beat cubes with the HERO'S BLADE (key 3)", k: 'kill_blade', n: 8, clear: false, foes: [['beatcube', 10]],
        pal: { floor: '#3bd0ff', wall: '#ff3bd0', block: '#fff06a' },
        build(g) { base(g); g.rect(11, 6, 11, 22, '2').rect(21, 6, 21, 22, '2'); } },
      { name: 'FIREWALL', goal: 'Delete the firewalls', foes: [['firewall', 4], ['beatcube', 8]],
        pal: { floor: '#3bffb0', wall: '#ff7a3b', block: '#ffffff' },
        build(g) { base(g); g.cells('2', [[16, 8], [16, 24], [8, 16], [24, 16], [12, 12], [20, 12], [12, 20], [20, 20]]); } },
      { name: 'PUZZLE ROOM', goal: 'Light the four pylons in order: 1, 2, 3, 4', k: 'use_pylon', n: 4, clear: false, foes: [['beatcube', 6]],
        pal: { floor: '#b07dff', wall: '#3bd0ff', block: '#ff4df0' },
        build(g) { base(g); g.rect(13, 13, 19, 19, '1'); [[26, 6], [6, 26], [6, 6], [26, 26]].forEach((c, i) => g.put('u', c[0], c[1], { t: 'pylon', i: i })); } },
      { name: 'SKY CLIMB', goal: 'Climb the towers and grab the data gems', k: 'gem', n: 5, clear: false, foes: [['firewall', 3], ['beatcube', 4]],
        pal: { floor: '#fff06a', wall: '#3bd0ff', block: '#ff7ab8' },
        build(g) { base(g); for (const c of [[8, 14], [24, 14], [16, 8], [10, 22], [22, 22]]) { g.tower(c[0], c[1]); g.put('G', c[0], c[1]); } } },
      { name: 'OVERLOAD', goal: 'Survive the overload', foes: [['beatcube', 16], ['firewall', 5]],
        pal: { floor: '#ff3b5c', wall: '#ffd43b', block: '#3bd0ff' },
        build(g) { base(g); g.cells('2', [[16, 12], [16, 20], [12, 16], [20, 16]]); } },
      { name: 'THE THRONE ROOM', goal: 'Defeat the Glitch King', foes: [['glitch', 1]],
        pal: { floor: '#3bd0ff', wall: '#ff3bd0', block: '#fff06a' },
        build(g) { base(g); g.set(16, 12, '#').set(16, 20, '#'); g.cells('2', [[16, 8], [16, 24], [8, 16], [24, 16], [12, 12], [20, 12], [12, 20], [20, 20]]); } }
    ];
    const g = new Grid(N, N).border(); rounds[0].build(g); g.put('P', 16, 28, { yaw: 0 }).put('W', 16, 26);
    L.push({ grid: g, rounds: rounds, spawnZ: [2, 11], start: [16, 28] });
  })();
})();

/* Grimvale: the arenas. Each map is a list of boxes on a flat floor.
   B(x, z, wide, deep, tall, color, lift) puts a box centered at x, z. sym() also puts a copy on the other side (turned around the middle),
   so both teams get the same map. Team 0 starts on the left (-x), team 1 on the right (+x). */
(function () {
  'use strict';
  const GC = window.GC = window.GC || {};
  const GROW = [3, 2];   /* [end to end, side to side] */
  function make(def) {
    const boxes = [];
    /* Every arena is drawn small in this file and then grown: positions and footprints are multiplied by `grow`, more from end to end
       than from side to side (heights stay,
       so steps can still be climbed). Change GROW to resize all arenas at once, or give one arena its own `grow`. */
    const g = def.grow || GROW, KX = g[0], K = g[1], P2 = p => [p[0] * KX, p[1] * K];
    def.grow = (KX + K) / 2;   /* the cart's pace follows this */
    def.half = P2(def.half).map(Math.round); def.spawns = def.spawns.map(P2);
    if (def.flags) def.flags = def.flags.map(f => [Math.round(f[0] * (def.flagGrow || Math.min(KX, 2.2))), f[1] * K]);   /* flags sit a little forward of the starts, so a carry is not the whole arena */ if (def.path) def.path = def.path.map(P2);
    if (def.point) def.point = { x: def.point.x * KX, z: def.point.z * K, r: def.point.r * (1 + (K - 1) * .5) };
    const put = (x, z, w, d, h, c, y) => { boxes.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: y || 0, y1: (y || 0) + h, c: c }); };
    const B = (x, z, w, d, h, c, y) => put(x * KX, z * K, w * KX, d * K, h, c, y);
    const sym = (x, z, w, d, h, c, y) => { B(x, z, w, d, h, c, y); B(-x, -z, w, d, h, c, y); };
    const hx = def.half[0], hz = def.half[1], W = def.wall;
    put(0, -hz - 1, hx * 2 + 4, 2, 9, W); put(0, hz + 1, hx * 2 + 4, 2, 9, W); put(-hx - 1, 0, 2, hz * 2 + 4, 9, W); put(hx + 1, 0, 2, hz * 2 + 4, 9, W);
    def.build(B, sym);
    def.boxes = boxes;
    /* a grid the computer players use to find their way: a square is blocked if something taller than a step stands in it */
    const nx = hx * 2, nz = hz * 2, grid = new Uint8Array(nx * nz);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const cx = -hx + i + .5, cz = -hz + j + .5;
      for (const b of boxes) if (b.y1 > .6 && b.y0 < 1.9 && cx + .9 > b.x0 && cx - .9 < b.x1 && cz + .9 > b.z0 && cz - .9 < b.z1) { grid[i + j * nx] = 1; break; }
    }
    def.nav = { nx, nz, grid, ox: -hx, oz: -hz };
    return def;
  }
  const stairs = (sym, x, z, dir, w, top) => { for (let i = 1; i <= 3; i++) sym(x + dir * (i - 1) * .8, z, .8, w, top * i / 4, 0x556070); };

  GC.MAPS = {
    /* Neon Arcade: Hold the Point, Team Battle */
    arcade: make({
      name: 'Neon Arcade', skyPic: 'neon', modes: ['control', 'tdm'], tex: 'neon', floor: 'grid', half: [38, 26], sky: 0x1a1036, fog: 0x2a1850, ground: 0x241a44, line: 0x7a4dff, wall: 0x3a2a66,
      spawns: [[-33, 0], [33, 0]], point: { x: 0, z: 0, r: 6 },
      build(B, sym) {
        sym(-26, 0, 1.5, 14, 4, 0x4a3a8a);                       /* a wall in front of each start */
        sym(-15, 0, 1.5, 9, 3, 0xff4fd8); sym(-15, -15, 5, 5, 3, 0x18b8a6); sym(-15, 15, 5, 5, 3, 0x18b8a6);
        sym(-8, -8, 2, 2, 5, 0xffc93c); sym(-8, 8, 2, 2, 5, 0xffc93c);   /* four pillars around the point */
        sym(0, -19, 14, 6, 1.6, 0x4a3a8a); stairs(sym, -9, -19, 1, 6, 1.6); stairs(sym, 9, -19, -1, 6, 1.6); /* side stages */
        sym(0, -18.5, 3, 2, 1.4, 0xff4fd8, 1.6);
        sym(-22, -19, 3, 3, 2.4, 0xff4fd8); sym(-24, 12, 3, 6, 2.4, 0x18b8a6); sym(-5, -12.5, 4, 1.2, 1.5, 0x7a4dff);
      }
    }),
    /* Castle Courts: Capture the Flag */
    castle: make({
      name: 'Castle Courts', skyPic: 'meadow', flagGrow: 2, modes: ['ctf'], tex: 'brick', floor: 'grass', half: [46, 22], sky: 0x7fb4e8, fog: 0x9cc4ec, ground: 0x4f7a45, line: 0x6a9a5a, wall: 0x7d7468,
      spawns: [[-43, 0], [43, 0]], flags: [[-30, 0], [30, 0]],
      build(B, sym) {
        sym(-38, -8, 1.5, 6, 5, 0x8a8175); sym(-38, 8, 1.5, 6, 5, 0x8a8175);       /* the gate house */
        sym(-30, -12, 6, 1.5, 4, 0x8a8175); sym(-30, 12, 6, 1.5, 4, 0x8a8175);
        sym(-23, 0, 1.5, 8, 3, 0x9a9184);
        sym(-16, -13, 5, 5, 3.5, 0x6b6257); sym(-16, 13, 5, 5, 3.5, 0x6b6257); sym(-14, -4, 3, 3, 2, 0xb5895a);
        sym(-7, 8, 1.5, 10, 4, 0x8a8175); sym(-7, -16, 3, 3, 2.2, 0xb5895a);
        B(0, 0, 6, 6, 4.5, 0x6b6257); B(0, 0, 3, 3, 2, 0x3559c7, 4.5);          /* the middle tower */
        sym(0, -14, 8, 3, 1.5, 0x9a9184); stairs(sym, -6, -14, 1, 3, 1.5);
      }
    }),
    /* Canyon Line: Push the Cart. Team 0 pushes from the left to the right. */
    canyon: make({
      name: 'Canyon Line', skyPic: 'canyon', modes: ['escort'], tex: 'rock', floor: 'sand', half: [50, 24], sky: 0xf2b872, fog: 0xf0c491, ground: 0xb5764a, line: 0xc98a5a, wall: 0x8a4f33,
      spawns: [[-46, 0], [46, 0]],
      path: [[-38, 0], [-20, 0], [-20, -12], [0, -12], [0, 12], [22, 12], [22, 0], [37, 0]], checkpoint: 4,
      build(B) {
        B(-42, -9, 1.5, 8, 5, 0x9a5a3a); B(-42, 9, 1.5, 8, 5, 0x9a5a3a); B(42, -10, 1.5, 9, 5, 0x9a5a3a); B(42, 10, 1.5, 9, 5, 0x9a5a3a);
        B(-29, 8, 8, 6, 4, 0x8a4f33); B(-29, -9, 6, 6, 3, 0xa8653f); B(-11, -1, 9, 13, 5, 0x8a4f33); B(-12, -19, 4, 4, 2.5, 0xb5895a);
        B(-26, -19, 5, 3, 2.2, 0xb5895a); B(-7, 14, 5, 5, 3, 0xa8653f); B(-16, 18, 4, 4, 2.2, 0xb5895a);
        B(10, 0, 9, 13, 5, 0x8a4f33); B(9, -17, 6, 4, 3, 0xa8653f); B(11, 19, 5, 3, 2.2, 0xb5895a); B(5, -6, 2, 2, 2.2, 0xb5895a);
        B(31, 10, 7, 6, 4, 0x8a4f33); B(30, -9, 5, 5, 3, 0xa8653f); B(22, -13, 5, 4, 2.5, 0xb5895a); B(34, -18, 4, 4, 2.2, 0xb5895a);
        B(-5, 5, 2, 2, 2.2, 0xb5895a); B(16, 5.5, 2, 2, 2.2, 0xb5895a); B(-34, -16, 3, 3, 2.2, 0xb5895a); B(28, 19, 4, 3, 2.2, 0xb5895a);
      }
    }),
    /* Pixel Port: Hold the Point, Team Battle, Capture the Flag */
    port: make({
      name: 'Pixel Port', skyPic: 'sea', modes: ['control', 'tdm', 'ctf'], tex: 'metal', floor: 'concrete', half: [36, 26], sky: 0x86c5e8, fog: 0xa9d6ee, ground: 0x6f7780, line: 0x5b626a, wall: 0x4f5a66,
      spawns: [[-32, 0], [32, 0]], point: { x: 0, z: 0, r: 6 }, flags: [[-24, 0], [24, 0]],
      build(B, sym) {
        sym(-28.5, 0, 1.5, 12, 4, 0x4f5a66);
        sym(-18, -9, 2.6, 7, 2.8, 0xd9482b); sym(-18, 10, 7, 2.6, 2.8, 0x2b7fd9); sym(-9, -16, 7, 2.6, 2.8, 0xe0a52b); sym(-9, -16, 7, 2.6, 2.6, 0x2bb673, 2.8);   /* shipping boxes */
        sym(-12, 1, 1.3, 1.3, 7, 0xf2c230); sym(-8, 7, 2.4, 2.4, 2.2, 0xb5895a); sym(-3, -10, 2, 2, 2, 0xb5895a); sym(-7.5, -4, 1.5, 3, 1.6, 0xb5895a);
        sym(0, -22, 16, 6, 1.4, 0x5b626a); stairs(sym, -10, -22, 1, 6, 1.4); stairs(sym, 10, -22, -1, 6, 1.4);                                               /* the docks */
        sym(-3, -22, 2.6, 2.6, 2.2, 0xd9482b, 1.4); sym(-23, -18, 3, 3, 2.4, 0xb5895a); sym(-24, 17, 6, 2.6, 2.8, 0xd9482b);
      }
    }),
    /* Paper Dojo: a small arena for Hold the Point and Team Battle */
    dojo: make({
      name: 'Paper Dojo', skyPic: 'petals', modes: ['control', 'tdm'], tex: 'wood', floor: 'tatami', half: [24, 18], sky: 0xf2c9a0, fog: 0xf2d6b8, ground: 0xc9b27a, line: 0x8a7a4a, wall: 0x7a4a2e,
      spawns: [[-20, 0], [20, 0]], point: { x: 0, z: 0, r: 5 },
      build(B, sym) {
        sym(-15, 0, 1.2, 8, 3.5, 0xf2ead8); sym(-8, -9, 5, 1.2, 3.5, 0xf2ead8); sym(-8, 9, 5, 1.2, 3.5, 0xf2ead8);
        sym(-6, -4.5, 1.2, 1.2, 6, 0xb5342a); sym(-6, 4.5, 1.2, 1.2, 6, 0xb5342a);
        sym(0, -13, 6, 2.5, 1.2, 0x7a4a2e); sym(-17, -12, 3, 3, 2, 0x8a5a33); sym(-11, 14, 2, 2, 1.6, 0x8a5a33); sym(-1, 11, 1.5, 4, 2.4, 0xf2ead8);
      }
    }),
    /* Jungle Ruins: Capture the Flag, Hold the Point (on top of the middle) is not offered: the point would be out of reach for computer players */
    ruins: make({
      name: 'Jungle Ruins', skyPic: 'jungle', flagGrow: 2, modes: ['ctf', 'tdm'], tex: 'stone', floor: 'grass', half: [44, 24], sky: 0x9fd4c0, fog: 0xb5dccb, ground: 0x3f6b3a, line: 0x4f7a45, wall: 0x6b7a5a,
      spawns: [[-40, 0], [40, 0]], flags: [[-31, 0], [31, 0]],
      build(B, sym) {
        sym(-36, -9, 1.5, 7, 5, 0x8a927a); sym(-36, 9, 1.5, 7, 5, 0x8a927a); sym(-24, 0, 2, 9, 3, 0x9aa28a);
        sym(-28, -15, 6, 5, 4, 0x7a826a); sym(-28, 15, 6, 5, 4, 0x7a826a);
        sym(-17, -7, 2.6, 2.6, 6, 0xa8b098); sym(-17, 7, 2.6, 2.6, 6, 0xa8b098); sym(-12, -18, 8, 3, 2.5, 0x8a927a); sym(-11, 2, 2.5, 8, 3.5, 0x8a927a);
        B(0, 0, 10, 10, 2, 0x8a927a); B(0, 0, 5, 5, 2.4, 0xa8b098, 2); stairs(sym, -7, 0, 1, 4, 2);                                                         /* the stepped temple */
        sym(-5, -14, 2.2, 2.2, 2.2, 0xa8b098); sym(-3, 17, 5, 2, 2.5, 0x7a826a); sym(-20, 18, 3, 3, 2.2, 0xa8b098);
      }
    }),
    /* Snowline Depot: Push the Cart */
    snowline: make({
      name: 'Snowline Depot', skyPic: 'snow', modes: ['escort'], tex: 'ice', floor: 'snow', half: [48, 24], sky: 0xcfe6f5, fog: 0xdcecf7, ground: 0xe6eef5, line: 0xc6d6e2, wall: 0x7d94a8,
      spawns: [[-44, 8], [44, 2]],
      path: [[-37, 8], [-24, 8], [-24, -10], [-6, -10], [-6, 4], [12, 4], [12, -12], [30, -12], [30, 2], [38, 2]], checkpoint: 5,
      build(B) {
        B(-40, -5, 1.5, 10, 5, 0x7d94a8); B(41, -9, 1.5, 9, 5, 0x7d94a8); B(41, 13, 1.5, 9, 5, 0x7d94a8);
        B(-31, -2, 7, 8, 4, 0x9a5a3a); B(-15, 0, 9, 10, 5, 0x6f8598); B(-15, -18, 6, 4, 3, 0xb5895a); B(-32, -17, 5, 5, 2.5, 0xb5895a); B(-14, 14, 5, 5, 3, 0x9a5a3a); B(-30, 17, 4, 4, 2.2, 0xb5895a);
        B(3, -3, 9, 7, 5, 0x6f8598); B(2, 13, 6, 5, 3, 0x9a5a3a); B(3, -18, 5, 4, 2.5, 0xb5895a); B(-6, 10, 2, 2, 2.2, 0xb5895a); B(12, 10, 2, 2, 2.2, 0xb5895a);
        B(21, -3, 8, 8, 5, 0x6f8598); B(21, 12, 6, 6, 3, 0x9a5a3a); B(22, -20, 5, 3, 2.5, 0xb5895a); B(36, -18, 4, 4, 2.2, 0xb5895a); B(35, 13, 5, 5, 3, 0x9a5a3a);
      }
    }),
    /* Gloomwood: Hold the Point, Team Battle, Capture the Flag, at night */
    gloomwood: make({
      name: 'Gloomwood', skyPic: 'moon', dim: .75, modes: ['control', 'tdm', 'ctf'], tex: 'stone', floor: 'grass', half: [40, 24], sky: 0x141a30, fog: 0x2a3350, ground: 0x2f4a3a, line: 0x3f5a4a, wall: 0x4a4f66,
      spawns: [[-36, 0], [36, 0]], point: { x: 0, z: 0, r: 6 }, flags: [[-28, 0], [28, 0]],
      build(B, sym) {
        sym(-32.5, 0, 1.5, 10, 4, 0x6a708a);
        sym(-22, -10, 5, 5, 3.5, 0x5a607a); sym(-22, 11, 2.5, 2.5, 2.2, 0x8a6a4a); sym(-14, 0, 2, 7, 3, 0x7a8098);
        sym(-13, -17, 6, 3, 2.5, 0x5a607a); sym(-12, 14, 3, 6, 3, 0x6a708a);
        sym(-7, -7, 1.6, 1.6, 6, 0x9aa0b8); sym(-7, 7, 1.6, 1.6, 6, 0x9aa0b8);                                   /* old pillars around the point */
        sym(0, -14, 3, 3, 2.2, 0x8a6a4a); sym(-3, -20.5, 8, 2, 1.4, 0x5a607a); sym(-27, -18, 3, 3, 2.2, 0x8a6a4a);
      }
    }),
    /* Star Station: a small arena for Hold the Point and Team Battle */
    station: make({
      name: 'Star Station', skyPic: 'space', dim: .9, modes: ['control', 'tdm'], tex: 'metal', floor: 'tiles', half: [32, 22], sky: 0x05060f, fog: 0x141a2e, ground: 0x39424f, line: 0x58e0ff, wall: 0x2d3a4a,
      spawns: [[-28, 0], [28, 0]], point: { x: 0, z: 0, r: 5.5 },
      build(B, sym) {
        sym(-23, 0, 1.5, 10, 4, 0x4a5a70); sym(-15, -10, 4, 4, 3, 0x58e0ff); sym(-15, 10, 4, 4, 3, 0xff8a2a);
        sym(-9, 0, 1.4, 5, 2.6, 0x6a7a90); sym(-6, -15, 8, 2, 3.2, 0x4a5a70); sym(-5, 9, 2, 2, 5, 0xe8e8f2);
        sym(0, -18.5, 10, 5, 1.4, 0x4a5a70); stairs(sym, -7, -18.5, 1, 5, 1.4); stairs(sym, 7, -18.5, -1, 5, 1.4);
        sym(-24, -16, 3, 3, 2.2, 0xb5895a); sym(-20, 17, 5, 2.4, 2.6, 0x6a7a90);
      }
    }),
    /* Coral Cove: Capture the Flag, Team Battle */
    cove: make({
      name: 'Coral Cove', skyPic: 'tropic', flagGrow: 1.9, modes: ['ctf', 'tdm'], tex: 'coral', floor: 'beach', half: [42, 24], sky: 0x5cc8e8, fog: 0xa8e4ee, ground: 0xe0cf9a, line: 0xc9b680, wall: 0x3f8a8a,
      spawns: [[-38, 0], [38, 0]], flags: [[-29, 0], [29, 0]],
      build(B, sym) {
        sym(-34, -8, 1.5, 7, 5, 0x4f9a9a); sym(-34, 8, 1.5, 7, 5, 0x4f9a9a); sym(-25, -13, 6, 5, 3.5, 0xe8736a); sym(-24, 12, 3, 3, 2.2, 0xb5895a);
        sym(-20, -4, 2, 5, 3, 0x5fb0a8); sym(-14, -6, 5, 5, 4, 0xf0a05a); sym(-13, 16, 7, 3, 2.5, 0xe8736a); sym(-8, 6, 2.4, 2.4, 2.2, 0xb5895a); sym(-6, -16, 3, 6, 3, 0x5fb0a8);
        B(0, 0, 4, 4, 3.5, 0x8a7ac0); sym(0, -11, 2.5, 2.5, 2.2, 0xb5895a);                                        /* the big rock in the middle */
      }
    }),
    /* Ember Forge: Push the Cart */
    forge: make({
      name: 'Ember Forge', skyPic: 'volcano', dim: .85, modes: ['escort'], tex: 'rock', floor: 'ash', half: [50, 24], sky: 0x1a0806, fog: 0x4a1c10, ground: 0x3a302c, line: 0xff6a1a, wall: 0x4a3a36,
      spawns: [[-46, -6], [46, 10]],
      path: [[-38, -6], [-22, -6], [-22, 10], [-4, 10], [-4, -8], [14, -8], [14, 10], [38, 10]], checkpoint: 4,
      build(B) {
        B(-41, 5, 1.5, 9, 5, 0x5a4640); B(41, -2, 1.5, 9, 5, 0x5a4640); B(41, 20, 1.5, 6, 5, 0x5a4640);
        B(-31, 3, 8, 8, 4, 0x6a4a3a); B(-30, -16, 5, 5, 3, 0x8a4a2a); B(-30, 17, 4, 4, 2.2, 0xb5895a);
        B(-13, 1, 9, 9, 5, 0x5a4640); B(-14, -15, 5, 4, 2.5, 0x8a4a2a); B(-13, 18, 6, 4, 3, 0x6a4a3a); B(-4, -14, 2, 2, 2.2, 0xb5895a);
        B(5, 2, 9, 9, 5, 0x5a4640); B(5, -17, 6, 4, 3, 0x6a4a3a); B(4, 17, 5, 5, 2.5, 0x8a4a2a); B(14, 15, 2, 2, 2.2, 0xb5895a);
        B(22, 0, 8, 9, 5, 0x5a4640); B(22, 18, 5, 4, 2.5, 0x8a4a2a); B(23, -15, 6, 5, 3, 0x6a4a3a); B(37, -14, 4, 4, 2.2, 0xb5895a); B(33, -3, 5, 5, 3, 0x6a4a3a);
      }
    }),
    /* Market Row: Push the Cart */
    market: make({
      name: 'Market Row', skyPic: 'town', modes: ['escort'], tex: 'brick', floor: 'cobble', half: [48, 22], sky: 0xf0a868, fog: 0xf2d2a8, ground: 0x9a8f80, line: 0x6a6258, wall: 0x8a5a4a,
      spawns: [[-44, 6], [44, -6]],
      path: [[-37, 6], [-26, 6], [-26, -9], [-8, -9], [-8, 8], [10, 8], [10, -6], [37, -6]], checkpoint: 4,
      build(B) {
        B(-40, -5, 1.5, 9, 5, 0x9a6a5a); B(41, 3, 1.5, 8, 5, 0x9a6a5a); B(41, -15, 1.5, 7, 5, 0x9a6a5a);
        B(-34, -4, 7, 8, 4, 0xc9a070); B(-33, 16, 6, 5, 3, 0xa8584a); B(-17, 0, 9, 9, 5, 0xd9b888); B(-17, -18, 6, 4, 3, 0xa8584a); B(-18, 14, 5, 5, 2.5, 0x6a8ab0);
        B(1, -1, 9, 9, 5, 0xc9a070); B(1, 17, 6, 4, 3, 0x6a8ab0); B(0, -16, 5, 5, 2.5, 0xa8584a); B(-8, 14, 2, 2, 2.2, 0xb5895a); B(10, -12, 2, 2, 2.2, 0xb5895a);
        B(20, 4, 8, 8, 4, 0xd9b888); B(20, -16, 7, 4, 3, 0x6a8ab0); B(31, 5, 5, 6, 3.5, 0xa8584a); B(33, -17, 4, 4, 2.2, 0xb5895a); B(22, 16, 4, 4, 2.2, 0xb5895a); B(34, 15, 5, 3, 2.5, 0xc9a070);
      }
    }),
    /* Training Room */
    range: make({
      name: 'Training Room', grow: [1.4, 1.4], modes: ['range'], tex: 'metal', floor: 'tiles', half: [24, 16], sky: 0x20303c, fog: 0x2a3e4c, ground: 0x2c3f4a, line: 0x4fb3d9, wall: 0x3a5564,
      spawns: [[-19, 0], [19, 0]],
      build(B, sym) { B(0, -10, 5, 1.5, 3, 0x4fb3d9); B(0, 10, 5, 1.5, 3, 0x4fb3d9); B(-6, 0, 2, 2, 2, 0xffc93c); B(8, 5, 3, 3, 1.2, 0x556070); B(8, -5, 3, 3, 2.4, 0x556070); }
    })
  };

  /* base: the mode whose arenas, drawing and computer-player goals this one shares. rules: small changes read by sim.js. */
  GC.MODES = {
    escort: { name: 'Push the Cart', icon: '🛒', group: 'Objective', text: 'Blue pushes the cart to the end of the line by standing near it. Red stops them until time runs out.' },
    tug: { name: 'Tug of War', icon: '🪢', group: 'Objective', base: 'escort', text: 'The cart starts in the middle. Blue pushes it one way and Red pushes it back. Get it to the far end.' },
    control: { name: 'Hold the Point', icon: '🎯', group: 'Objective', text: 'Stand on the middle point to take it, then hold it until your team reaches 100%.' },
    roam: { name: 'Roaming Point', icon: '🧭', group: 'Objective', base: 'control', text: 'Hold the Point, but the point jumps to a new place every 45 seconds.' },
    ctf: { name: 'Capture the Flag', icon: '🚩', group: 'Objective', text: 'Grab the other team\'s flag and carry it back to yours. First to 3.' },
    quickflag: { name: 'Flag Frenzy', icon: '🏁', group: 'Objective', base: 'ctf', rules: { respawn: 3, flagTo: 5, anyScore: true }, text: 'Fast flags: quick comebacks, you can score even while your flag is gone. First to 5.' },
    tdm: { name: 'Team Battle', icon: '⚔️', group: 'Battle', text: 'First team to 25 knockouts wins.' },
    elim: { name: 'Last Team Standing', icon: '💀', group: 'Battle', base: 'tdm', rules: { respawn: 1e9 }, text: 'Nobody comes back until the round ends. Knock out the whole other team. First to 3 rounds.' },
    coins: { name: 'Coin Rush', icon: '🪙', group: 'Battle', base: 'tdm', text: 'Knocked-out heroes drop coins. Walk over coins to bank them. First team to 60.' },
    mystery: { name: 'Mystery Heroes', icon: '🎲', group: 'Twist', base: 'tdm', rules: { mystery: 1 }, text: 'Team Battle, but you come back as a surprise hero every time.' },
    moon: { name: 'Moon Jump', icon: '🌙', group: 'Twist', base: 'tdm', rules: { grav: .35 }, text: 'Team Battle with very low gravity. Jump high and float.' },
    turbo: { name: 'Turbo Powers', icon: '⚡', group: 'Twist', base: 'tdm', rules: { cd: .3, ult: 3 }, text: 'Team Battle where powers recharge three times as fast.' },
    glass: { name: 'Glass Cannons', icon: '💥', group: 'Twist', base: 'tdm', rules: { dmg: 2.5, koTo: 35 }, text: 'Team Battle where every hit does much more damage. First to 35.' },
    swift: { name: 'Speed Demons', icon: '💨', group: 'Twist', base: 'tdm', rules: { speed: 1.5 }, text: 'Team Battle where everyone runs much faster.' },
    range: { name: 'Training Room', icon: '🎓', group: 'Practice', text: 'Try every hero on targets that do not fight back. Powers recharge fast.' }
  };
  const baseOf = mode => (GC.MODES[mode] || {}).base || mode;
  /* the arenas a mode can be played in, and picking one ('random' or missing picks any of them) */
  GC.mapsFor = mode => Object.keys(GC.MAPS).filter(k => GC.MAPS[k].modes.indexOf(baseOf(mode)) >= 0);
  GC.pickMap = (mode, want) => { const l = GC.mapsFor(mode); return l.indexOf(want) >= 0 ? want : l[Math.random() * l.length | 0]; };
})();

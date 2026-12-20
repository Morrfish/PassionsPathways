/* Genre Clash: the arenas. Each map is a list of boxes on a flat floor.
   B(x, z, wide, deep, tall, color, lift) puts a box centered at x, z. sym() also puts a copy on the other side (turned around the middle),
   so both teams get the same map. Team 0 starts on the left (-x), team 1 on the right (+x). */
(function () {
  'use strict';
  const GC = window.GC = window.GC || {};
  function make(def) {
    const boxes = [];
    const B = (x, z, w, d, h, c, y) => { boxes.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: y || 0, y1: (y || 0) + h, c: c }); };
    const sym = (x, z, w, d, h, c, y) => { B(x, z, w, d, h, c, y); B(-x, -z, w, d, h, c, y); };
    const hx = def.half[0], hz = def.half[1], W = def.wall;
    B(0, -hz - 1, hx * 2 + 4, 2, 7, W); B(0, hz + 1, hx * 2 + 4, 2, 7, W); B(-hx - 1, 0, 2, hz * 2 + 4, 7, W); B(hx + 1, 0, 2, hz * 2 + 4, 7, W);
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
      name: 'Neon Arcade', half: [38, 26], sky: 0x1a1036, fog: 0x2a1850, ground: 0x241a44, line: 0x7a4dff, wall: 0x3a2a66,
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
      name: 'Castle Courts', half: [46, 22], sky: 0x7fb4e8, fog: 0x9cc4ec, ground: 0x4f7a45, line: 0x6a9a5a, wall: 0x7d7468,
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
      name: 'Canyon Line', half: [50, 24], sky: 0xf2b872, fog: 0xf0c491, ground: 0xb5764a, line: 0xc98a5a, wall: 0x8a4f33,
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
    /* Training Room */
    range: make({
      name: 'Training Room', half: [24, 16], sky: 0x20303c, fog: 0x2a3e4c, ground: 0x2c3f4a, line: 0x4fb3d9, wall: 0x3a5564,
      spawns: [[-19, 0], [19, 0]],
      build(B, sym) { B(0, -10, 5, 1.5, 3, 0x4fb3d9); B(0, 10, 5, 1.5, 3, 0x4fb3d9); B(-6, 0, 2, 2, 2, 0xffc93c); B(8, 5, 3, 3, 1.2, 0x556070); B(8, -5, 3, 3, 2.4, 0x556070); }
    })
  };

  GC.MODES = {
    escort: { name: 'Push the Cart', map: 'canyon', icon: '🛒', text: 'Blue pushes the cart to the end of the line by standing near it. Red stops them until time runs out.' },
    control: { name: 'Hold the Point', map: 'arcade', icon: '🎯', text: 'Stand on the middle point to take it, then hold it until your team reaches 100%.' },
    ctf: { name: 'Capture the Flag', map: 'castle', icon: '🚩', text: 'Grab the other team\'s flag and carry it back to yours. First to 3.' },
    tdm: { name: 'Team Battle', map: 'arcade', icon: '⚔️', text: 'First team to 25 knockouts wins.' },
    range: { name: 'Training Room', map: 'range', icon: '🎓', text: 'Try every hero on targets that do not fight back. Powers recharge fast.' }
  };
})();

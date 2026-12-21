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

  /* An arena drawn as a floor plan. The plan starts as solid rock; `plan(p)` carves it out on a grid of squares (4 units each):
       p.f(c0, r0, c1, r1)        floor
       p.s(ch, c0, r0, c1, r1)    something on the floor:  O tall block   o crate   w low wall   = ledge (1.6 high)   1 2 3 steps up to a ledge
                                  d doorway (a beam overhead)   # solid again
     Columns run left to right, rows top to bottom. Everything is copied to the other side, turned around the middle, so both teams get
     the same arena: only the left half needs drawing. spawn, flag, path, kit and roam are squares [column, row] on the left side. */
  const CELL = 4;
  function plan(def) {
    const W = def.size[0], H = def.size[1], cx = (W - 1) / 2, cz = (H - 1) / 2, g = [];
    for (let r = 0; r < H; r++) g.push(new Array(W).fill('#'));
    const set = (ch, c, r) => { if (c < 0 || r < 0 || c >= W || r >= H) return; g[r][c] = ch; g[H - 1 - r][W - 1 - c] = ch; };
    const rect = (ch, a, b, c, d) => { if (c == null) { c = a; d = b; } for (let r = Math.min(b, d); r <= Math.max(b, d); r++) for (let q = Math.min(a, c); q <= Math.max(a, c); q++) set(ch, q, r); };
    def.plan({ f: (a, b, c, d) => rect('.', a, b, c, d), s: rect });
    const pos = q => [(q[0] - cx) * CELL, (q[1] - cz) * CELL], mir = q => [W - 1 - q[0], H - 1 - q[1]], both = l => (l || []).reduce((o, q) => o.concat([pos(q), pos(mir(q))]), []);
    def.rows = g.map(r => r.join('')); def.grow = [1, 1]; def.half = [W * CELL / 2, H * CELL / 2];
    def.spawns = [pos(def.spawn), pos(mir(def.spawn))];
    if (def.flag) def.flags = [pos(def.flag), pos(mir(def.flag))];
    def.point = { x: 0, z: 0, r: def.pointR || 9 };
    if (def.cart) { const l = def.cart, mid = l[l.length - 1], onMid = mid[0] === cx && mid[1] === cz, back = (onMid ? l.slice(0, -1) : l).slice().reverse().map(mir); def.path = l.concat(back).map(pos); def.checkpoint = l.length - 1; }
    def.kits = both(def.kit); if (def.roam) def.roamSpots = [[0, 0]].concat(both(def.roam));
    const C = def.cols || {}, kinds = { '#': [7.5, def.wall], O: [4.2, C.O || def.wall], w: [1.3, C.w || def.wall], '=': [1.6, C.e || 0x556070], 1: [.4, C.e || 0x556070], 2: [.8, C.e || 0x556070], 3: [1.2, C.e || 0x556070] };
    def.build = B => {
      const used = g.map(r => r.map(() => false));
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
        const ch = g[r][c]; if (used[r][c] || ch === '.') continue;
        const x = (c - cx) * CELL, z = (r - cz) * CELL;
        if (ch === 'o') { B(x, z, 2.6, 2.6, 1.5, C.o || 0xb5895a); continue; }
        if (ch === 'd') { B(x, z, CELL, CELL, 3.7, def.wall, 3.8); continue; }
        let c1 = c; while (c1 + 1 < W && g[r][c1 + 1] === ch && !used[r][c1 + 1]) c1++;
        let r1 = r; for (;;) { if (r1 + 1 >= H) break; let ok = true; for (let q = c; q <= c1; q++) if (g[r1 + 1][q] !== ch || used[r1 + 1][q]) { ok = false; break; } if (!ok) break; r1++; }
        for (let rr = r; rr <= r1; rr++) for (let q = c; q <= c1; q++) used[rr][q] = true;
        const k = kinds[ch]; if (k) B((c + c1) / 2 * CELL - cx * CELL, (r + r1) / 2 * CELL - cz * CELL, (c1 - c + 1) * CELL, (r1 - r + 1) * CELL, k[0], k[1]);
      }
    };
    make(def); def.grow = 2.5;   /* the cart's pace */
    return def;
  }
  const S = (p, ch, list) => list.forEach(q => p.s(ch, q[0], q[1], q[2], q[3]));

  GC.MAPS = {
    /* Neon Arcade: Hold the Point, Team Battle. A yard behind a gate, a hall along the top and a lane along the bottom, all meeting in the middle hall. */
    arcade: plan({
      name: 'Neon Arcade', skyPic: 'neon', modes: ['control', 'tdm'], tex: 'neon', floor: 'grid', sky: 0x1a1036, fog: 0x2a1850, ground: 0x241a44, line: 0x7a4dff, wall: 0x3a2a66, cols: { O: 0xff4fd8, o: 0x18b8a6, w: 0x7a4dff, e: 0x4a3a8a },
      size: [57, 27], spawn: [3, 13], kit: [[14, 4], [16, 22]], roam: [[12, 13]],
      plan(p) {
        p.f(1, 10, 6, 16); p.f(7, 12, 8, 14); p.s('d', 7, 12, 7, 14);                       /* start room and its door */
        p.f(3, 5, 5, 9); p.f(3, 3, 21, 5); p.f(19, 6, 20, 8);                               /* the top hall */
        p.f(9, 8, 15, 18); S(p, 'O', [[12, 9, 12, 10], [12, 16, 12, 17]]); S(p, 'o', [[10, 12], [14, 15], [10, 17]]);
        p.f(9, 19, 11, 23); p.f(9, 21, 22, 23); p.f(21, 19, 22, 20);                        /* the bottom lane */
        p.f(16, 12, 18, 14); p.s('d', 17, 12, 17, 14);                                      /* the gate */
        p.f(19, 8, 28, 18); S(p, 'O', [[23, 10], [23, 16]]); S(p, 'w', [[25, 11, 26, 11]]); S(p, 'o', [[21, 13], [26, 16]]);
        p.s('1', 21, 8); p.s('2', 22, 8); p.s('3', 23, 8); p.s('=', 24, 8, 28, 8);          /* a ledge over the point */
      }
    }),
    /* Castle Courts: Capture the Flag. The flag sits in a walled court; a rampart hall and a cellar lane go around the gate. */
    castle: plan({
      name: 'Castle Courts', skyPic: 'meadow', modes: ['ctf'], tex: 'brick', floor: 'grass', sky: 0x7fb4e8, fog: 0x9cc4ec, ground: 0x4f7a45, line: 0x6a9a5a, wall: 0x7d7468, cols: { O: 0x6b6257, w: 0x9a9184, e: 0x8a8175 },
      size: [57, 27], spawn: [3, 13], flag: [11, 13], kit: [[21, 3], [15, 23]],
      plan(p) {
        p.f(1, 9, 5, 17); p.f(6, 11, 7, 15);
        p.f(8, 7, 14, 19); S(p, 'O', [[9, 8], [9, 18], [13, 8], [13, 18]]); p.s('w', 13, 12, 13, 14);
        p.f(15, 12, 17, 14); p.s('d', 16, 12, 16, 14);                                      /* the gate */
        p.f(10, 3, 12, 6); p.f(10, 2, 22, 4); p.f(20, 5, 22, 8);                            /* the rampart hall */
        p.f(10, 20, 12, 23); p.f(10, 22, 19, 24); p.f(17, 19, 19, 21);                      /* the cellar lane */
        p.f(18, 9, 28, 18); p.f(17, 17, 19, 18); p.s('#', 27, 12, 28, 14);                  /* the field, with the keep in the middle */
        S(p, 'o', [[22, 11], [22, 16], [25, 9]]); S(p, 'O', [[24, 13]]); S(p, 'w', [[20, 12, 20, 14]]);
      }
    }),
    /* Canyon Line: Push the Cart. The track bends up through a pass and back down to the middle. A storeroom cuts the corner and a gully runs underneath. */
    canyon: plan({
      name: 'Canyon Line', skyPic: 'canyon', modes: ['escort'], tex: 'rock', floor: 'sand', sky: 0xf2b872, fog: 0xf0c491, ground: 0xb5764a, line: 0xc98a5a, wall: 0x8a4f33, cols: { O: 0xa8653f, w: 0x9a5a3a, e: 0x9a5a3a },
      size: [57, 27], spawn: [3, 13], cart: [[8, 13], [13, 13], [13, 6], [21, 6], [21, 13], [28, 13]], kit: [[9, 3], [12, 20]],
      plan(p) {
        p.f(1, 10, 5, 16); p.f(6, 12, 14, 14); p.f(12, 5, 14, 14); p.f(12, 5, 22, 7); p.f(20, 5, 22, 14); p.f(20, 12, 28, 14);   /* the track */
        p.f(2, 5, 4, 9); p.f(2, 2, 12, 4);                                                  /* over the top */
        p.f(15, 9, 19, 11); p.s('d', 15, 10); p.s('d', 19, 10); p.s('#', 15, 9); p.s('#', 15, 11); p.s('#', 19, 9); p.s('#', 19, 11);   /* the storeroom */
        p.f(6, 15, 8, 21); p.f(6, 19, 18, 21); p.f(16, 16, 26, 18); p.f(23, 15, 25, 15);    /* the gully */
        p.f(23, 8, 28, 11); p.f(25, 7, 28, 7);                                              /* open ground by the middle */
        S(p, 'o', [[10, 12], [12, 9], [17, 5], [20, 10], [24, 14], [20, 17], [10, 20]]); S(p, 'O', [[18, 7], [25, 9], [22, 17]]); S(p, 'w', [[26, 12, 26, 12]]);
      }
    }),
    /* Pixel Port: Hold the Point, Team Battle, Capture the Flag. Two gates out of the container yard, a quay along the top and a warehouse along the bottom. */
    port: plan({
      name: 'Pixel Port', skyPic: 'sea', modes: ['control', 'tdm', 'ctf'], tex: 'metal', floor: 'concrete', sky: 0x86c5e8, fog: 0xa9d6ee, ground: 0x6f7780, line: 0x5b626a, wall: 0x4f5a66, cols: { O: 0xd9482b, o: 0xb5895a, w: 0x2b7fd9, e: 0x5b626a },
      size: [57, 27], spawn: [3, 13], flag: [10, 13], kit: [[17, 3], [13, 23]], roam: [[22, 9]],
      plan(p) {
        p.f(1, 10, 5, 16); p.f(6, 12, 6, 14);
        p.f(7, 6, 14, 20); S(p, 'O', [[9, 8, 11, 9], [9, 17, 11, 18], [13, 12, 13, 14]]); S(p, 'o', [[8, 12], [12, 6], [12, 20]]);
        p.f(15, 8, 17, 10); p.s('d', 16, 8, 16, 10); p.f(15, 16, 17, 18); p.s('d', 16, 16, 16, 18);    /* two gates */
        p.f(8, 2, 22, 4); p.f(8, 5, 9, 5); p.f(20, 5, 22, 7);                               /* the quay */
        p.f(8, 22, 20, 24); p.f(8, 21, 9, 21); p.f(18, 19, 20, 21);                         /* the warehouse */
        p.f(18, 7, 28, 19); S(p, 'O', [[21, 12, 22, 14], [26, 8, 26, 9]]); S(p, 'o', [[24, 11], [24, 16], [19, 13]]); S(p, 'w', [[25, 13, 25, 13]]);
        p.s('1', 22, 19); p.s('2', 23, 19); p.s('3', 24, 19); p.s('=', 25, 19, 28, 19);
      }
    }),
    /* Paper Dojo: a small arena for Hold the Point and Team Battle. A garden room each side of a hall, with paper-walled side rooms. */
    dojo: plan({
      name: 'Paper Dojo', skyPic: 'petals', modes: ['control', 'tdm'], tex: 'wood', floor: 'tatami', sky: 0xf2c9a0, fog: 0xf2d6b8, ground: 0xc9b27a, line: 0x8a7a4a, wall: 0x7a4a2e, cols: { O: 0xa8653f, w: 0xe8dcc0, e: 0x8a6a4a },
      size: [41, 21], spawn: [3, 10], kit: [[10, 2], [10, 18]],
      plan(p) {
        p.f(1, 8, 5, 12); p.f(6, 9, 6, 11); p.s('d', 6, 9, 6, 11);
        p.f(7, 5, 11, 15); S(p, 'w', [[9, 8, 9, 8], [9, 12, 9, 12]]); p.s('O', 10, 10);
        p.f(8, 1, 15, 3); p.f(8, 4, 9, 4); p.f(14, 4, 15, 5);                               /* the top room */
        p.f(8, 17, 15, 19); p.f(8, 16, 9, 16); p.f(14, 15, 15, 16);                         /* the bottom room */
        p.f(12, 9, 13, 11); p.s('d', 12, 9, 12, 11);
        p.f(14, 5, 20, 15); S(p, 'O', [[16, 7], [16, 13]]); S(p, 'w', [[18, 9, 18, 9]]); S(p, 'o', [[19, 13]]);
      }
    }),
    /* Jungle Ruins: Capture the Flag, Team Battle. The flag is in a temple room with three ways in; the middle is a broken plaza with a raised walk. */
    ruins: plan({
      name: 'Jungle Ruins', skyPic: 'jungle', modes: ['ctf', 'tdm'], tex: 'stone', floor: 'grass', sky: 0x9fd4c0, fog: 0xb5dccb, ground: 0x4a7a4a, line: 0x6a9a6a, wall: 0x6b7060, cols: { O: 0x7d8270, w: 0x8a8f7a, e: 0x7d8270 },
      size: [57, 27], spawn: [3, 6], flag: [11, 13], kit: [[18, 4], [8, 22]],
      plan(p) {
        p.f(1, 3, 5, 9); p.f(6, 5, 8, 7); p.f(2, 10, 4, 12);                                /* the start is in a corner */
        p.f(2, 12, 6, 14); p.f(7, 10, 14, 16); S(p, 'O', [[8, 10], [8, 16], [14, 10], [14, 16]]);   /* the temple room */
        p.f(9, 4, 20, 6); p.f(10, 7, 12, 9); p.f(18, 7, 20, 9);                             /* the top walk */
        p.f(15, 12, 17, 14); p.s('d', 16, 12, 16, 14);
        p.f(10, 17, 12, 20); p.f(6, 20, 21, 23); p.f(19, 18, 21, 19);                       /* the low path */
        p.f(18, 8, 28, 19); S(p, 'O', [[22, 11, 22, 12], [25, 15, 25, 16]]); S(p, 'w', [[20, 14, 20, 16], [27, 10, 27, 10]]); S(p, 'o', [[24, 9], [21, 18], [27, 17]]);
        p.s('1', 23, 8); p.s('2', 24, 8); p.s('3', 25, 8); p.s('=', 26, 8, 28, 8);
      }
    }),
    /* Snowline Depot: Push the Cart. The track dips down through the yard and climbs back to the middle; sheds on both sides of every bend. */
    snowline: plan({
      name: 'Snowline Depot', skyPic: 'snow', modes: ['escort'], tex: 'ice', floor: 'snow', sky: 0xcfe6f5, fog: 0xdcecf7, ground: 0xe6eef5, line: 0xb8d0e0, wall: 0x7f9fb5, cols: { O: 0x5f8fb5, w: 0x9fc0d5, e: 0x6f8fa5 },
      size: [57, 27], spawn: [3, 13], cart: [[8, 13], [12, 13], [12, 20], [20, 20], [20, 13], [28, 13]], kit: [[10, 5], [16, 24]],
      plan(p) {
        p.f(1, 10, 5, 16); p.f(6, 12, 13, 14); p.f(11, 12, 13, 21); p.f(11, 19, 21, 21); p.f(19, 12, 21, 21); p.f(19, 12, 28, 14);   /* the track */
        p.f(6, 5, 8, 11); p.f(6, 4, 18, 6); p.f(16, 7, 18, 11); p.f(16, 9, 18, 11);         /* the top sheds */
        p.f(14, 15, 18, 17); p.s('d', 14, 16); p.s('d', 18, 16); p.s('#', 14, 15); p.s('#', 14, 17); p.s('#', 18, 15); p.s('#', 18, 17);   /* the hut inside the bend */
        p.f(2, 17, 4, 23); p.f(2, 22, 10, 24); p.f(8, 22, 24, 24); p.f(22, 15, 24, 24);     /* the back road */
        p.f(22, 8, 28, 11); p.f(19, 9, 21, 11);
        S(p, 'o', [[9, 12], [11, 17], [16, 19], [19, 16], [25, 12], [12, 5], [14, 23]]); S(p, 'O', [[24, 9], [17, 21], [23, 19]]); S(p, 'w', [[26, 14, 26, 14]]);
      }
    }),
    /* Gloomwood: Hold the Point, Team Battle, Capture the Flag. A crypt each side, a hedge maze of pillars in the middle, a chapel walk on top. */
    gloomwood: plan({
      name: 'Gloomwood', skyPic: 'moon', dim: .75, modes: ['control', 'tdm', 'ctf'], tex: 'stone', floor: 'grass', sky: 0x141a30, fog: 0x2a3550, ground: 0x2a3a2e, line: 0x4a5a4a, wall: 0x4a4f5a, cols: { O: 0x5a5f6a, w: 0x6a6f7a, e: 0x5a5f6a },
      size: [57, 27], spawn: [3, 20], flag: [10, 13], kit: [[20, 3], [16, 23]], roam: [[22, 10]],
      plan(p) {
        p.f(1, 17, 5, 23); p.f(2, 14, 4, 16); p.f(6, 19, 8, 21);                            /* the start is in a corner */
        p.f(2, 10, 13, 15); S(p, 'O', [[6, 10], [6, 15]]); p.s('w', 12, 12, 12, 14);        /* the crypt */
        p.f(9, 16, 11, 21); p.f(9, 19, 20, 23); p.f(18, 17, 20, 18);                        /* the low road */
        p.f(14, 12, 16, 14); p.s('d', 15, 12, 15, 14);
        p.f(8, 3, 10, 9); p.f(8, 2, 23, 4); p.f(21, 5, 23, 7);                              /* the chapel walk */
        p.f(17, 8, 28, 18); S(p, 'O', [[20, 10], [20, 16], [24, 12], [24, 14]]); S(p, 'o', [[22, 13], [26, 9], [18, 13]]); S(p, 'w', [[27, 16, 27, 17]]);
      }
    }),
    /* Star Station: Hold the Point, Team Battle. Two decks join each start to the reactor room; a maintenance tunnel loops behind. */
    station: plan({
      name: 'Star Station', skyPic: 'space', dim: .9, modes: ['control', 'tdm'], tex: 'metal', floor: 'tiles', sky: 0x05060f, fog: 0x141a2e, ground: 0x2a3040, line: 0x4fb3d9, wall: 0x3a4660, cols: { O: 0x4fb3d9, w: 0x556a8a, e: 0x4a5670 },
      size: [51, 25], spawn: [3, 12], kit: [[13, 2], [10, 18]], roam: [[19, 12]],
      plan(p) {
        p.f(1, 9, 5, 15); p.f(6, 6, 8, 8); p.f(4, 6, 5, 8); p.f(6, 16, 8, 18); p.f(4, 16, 5, 18);     /* two ways out of the start */
        p.f(9, 5, 15, 9); p.f(9, 15, 15, 19); S(p, 'O', [[12, 7], [12, 17]]);              /* the two decks */
        p.f(11, 10, 13, 14); p.s('d', 12, 10); p.s('d', 12, 14);                            /* a room between them */
        p.f(16, 6, 17, 8); p.s('d', 16, 6, 16, 8); p.f(16, 16, 17, 18); p.s('d', 16, 16, 16, 18);
        p.f(9, 1, 20, 3); p.f(9, 4, 10, 4); p.f(19, 4, 20, 5);                              /* the tunnel */
        p.f(18, 5, 25, 19); S(p, 'O', [[21, 9], [21, 15]]); S(p, 'w', [[23, 11, 23, 11]]); S(p, 'o', [[19, 9], [24, 17]]);
        p.s('1', 20, 19); p.s('2', 21, 19); p.s('3', 22, 19); p.s('=', 23, 19, 25, 19);
      }
    }),
    /* Coral Cove: Capture the Flag, Team Battle. The flag is on a beach behind a reef wall; a sea cave and a cliff path lead around it. */
    cove: plan({
      name: 'Coral Cove', skyPic: 'tropic', modes: ['ctf', 'tdm'], tex: 'coral', floor: 'beach', sky: 0x5cc8e8, fog: 0xa8e4ee, ground: 0xe8d8a8, line: 0xd8c898, wall: 0x3f9a9a, cols: { O: 0xe87a6a, w: 0x4fb0a8, e: 0x4fa0a0 },
      size: [57, 27], spawn: [3, 13], flag: [12, 13], kit: [[20, 4], [14, 22]],
      plan(p) {
        p.f(1, 10, 5, 16); p.f(6, 9, 7, 10); p.f(6, 16, 7, 17);
        p.f(8, 8, 15, 18); S(p, 'O', [[10, 11], [10, 15]]); S(p, 'w', [[14, 12, 14, 14]]); S(p, 'o', [[12, 9], [12, 17]]);   /* the beach */
        p.f(16, 9, 18, 10); p.f(16, 16, 18, 17);                                            /* two gaps in the reef */
        p.f(9, 3, 11, 7); p.f(9, 2, 23, 4); p.f(21, 5, 23, 7);                              /* the cliff path */
        p.f(9, 19, 11, 23); p.f(9, 21, 21, 23); p.f(19, 20, 21, 20);                        /* the sea cave */
        p.f(19, 8, 28, 19); S(p, 'O', [[22, 12, 22, 14], [26, 10]]); S(p, 'o', [[24, 8], [24, 17], [20, 13]]); S(p, 'w', [[27, 15, 27, 16]]);
      }
    }),
    /* Ember Forge: Push the Cart. The track runs along the top to the furnace, then down to the middle. A slag tunnel and a tool room cut across. */
    forge: plan({
      name: 'Ember Forge', skyPic: 'volcano', dim: .85, modes: ['escort'], tex: 'rock', floor: 'ash', sky: 0x1a0806, fog: 0x4a1c10, ground: 0x3a2a26, line: 0x6a3a2a, wall: 0x4a2a22, cols: { O: 0x8a3a1a, w: 0x6a3a2a, e: 0x5a3a30 },
      size: [57, 27], spawn: [3, 6], cart: [[8, 6], [18, 6], [18, 13], [28, 13]], kit: [[8, 14], [20, 21]],
      plan(p) {
        p.f(1, 3, 5, 9); p.f(6, 5, 19, 7); p.f(17, 5, 19, 14); p.f(17, 12, 28, 14);         /* the track */
        p.f(2, 10, 4, 15); p.f(2, 13, 12, 15); p.f(10, 8, 12, 15);                          /* the slag tunnel */
        p.f(10, 16, 12, 22); p.f(10, 20, 24, 22); p.f(22, 15, 24, 22);                      /* the long way round */
        p.f(13, 9, 16, 11); p.s('d', 13, 10); p.s('d', 16, 10); p.s('#', 13, 9); p.s('#', 13, 11); p.s('#', 16, 9); p.s('#', 16, 11);   /* the tool room */
        p.f(20, 2, 26, 4); p.f(20, 5, 21, 5); p.f(24, 5, 26, 11); p.f(20, 8, 28, 11);       /* the furnace floor */
        S(p, 'o', [[9, 5], [14, 7], [17, 10], [22, 12], [26, 14], [11, 18], [17, 21]]); S(p, 'O', [[22, 9], [25, 3], [23, 18]]); S(p, 'w', [[27, 9, 27, 10]]);
      }
    }),
    /* Market Row: Push the Cart. The street doglegs between shop fronts; back alleys and shops with two doors run along both sides. */
    market: plan({
      name: 'Market Row', skyPic: 'town', modes: ['escort'], tex: 'brick', floor: 'cobble', sky: 0xf0a868, fog: 0xf2d2a8, ground: 0x9a8f80, line: 0x7a6f60, wall: 0xa8654a, cols: { O: 0xc98a5a, w: 0xb5895a, e: 0x8a7a6a },
      size: [57, 27], spawn: [3, 18], cart: [[8, 18], [15, 18], [15, 10], [22, 10], [22, 13], [28, 13]], kit: [[10, 5], [20, 23]],
      plan(p) {
        p.f(1, 15, 5, 21); p.f(6, 17, 16, 19); p.f(14, 9, 16, 19); p.f(14, 9, 23, 11); p.f(21, 9, 23, 14); p.f(21, 12, 28, 14);   /* the street */
        p.f(2, 9, 4, 14); p.f(2, 4, 12, 6); p.f(2, 7, 4, 8); p.f(10, 7, 12, 10); p.f(10, 9, 13, 10);   /* the top alley */
        p.f(7, 11, 12, 15); p.s('#', 7, 11, 12, 11); p.f(9, 16, 10, 16); p.s('d', 9, 16, 10, 16); p.f(13, 13, 13, 14); p.s('d', 13, 13, 13, 14); p.f(7, 12, 12, 15);   /* a shop */
        p.f(8, 20, 10, 24); p.f(8, 22, 24, 24); p.f(18, 16, 20, 21); p.f(17, 15, 20, 15); p.f(22, 16, 26, 21); p.f(21, 18, 21, 19);   /* the bottom alley and the yard */
        p.f(13, 3, 26, 5); p.f(24, 6, 26, 8); p.f(24, 9, 28, 11);                           /* over the roofs side */
        S(p, 'o', [[10, 17], [14, 14], [18, 9], [21, 12], [25, 14], [14, 23], [24, 19]]); S(p, 'O', [[19, 4], [26, 10], [9, 13]]); S(p, 'w', [[27, 12, 27, 12]]);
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

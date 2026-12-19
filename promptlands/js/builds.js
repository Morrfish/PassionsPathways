/* Promptlands: ready-made buildings. Each one is a recipe that lists its blocks.
   PL.BUILDS[key] = { name, icon, pal: [what each block is made of], cells() -> [[x, y, z, which pal], ...] }
   x runs left to right, y goes up, z goes away from you. A pal entry that starts with @ is a block every world has; anything else is words for the Forge. */
(function () {
  'use strict';
  const PL = window.PL;
  function maker() {                       // a little box of building tools
    const m = new Map(), k = (x, y, z) => x + ',' + y + ',' + z;
    const T = {
      put(x, y, z, p) { if (p == null) m.delete(k(x, y, z)); else m.set(k(x, y, z), [x, y, z, p]); },
      box(x0, y0, z0, x1, y1, z1, p) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) T.put(x, y, z, p); },
      walls(x0, y0, z0, x1, y1, z1, p) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) if (x === x0 || x === x1 || z === z0 || z === z1) T.put(x, y, z, p); },
      done() {                             // slide everything so the smallest corner is 0,0,0
        const a = [...m.values()]; let mx = 1e9, my = 1e9, mz = 1e9; a.forEach(c => { mx = Math.min(mx, c[0]); my = Math.min(my, c[1]); mz = Math.min(mz, c[2]); });
        return a.map(c => [c[0] - mx, c[1] - my, c[2] - mz, c[3]]);
      }
    };
    return T;
  }
  const shapes = {
    castle() {                             // 0 wall, 1 floor, 2 window, 3 lamp, 4 flag
      const T = maker(); T.box(0, 0, 0, 8, 0, 8, 1); T.walls(0, 1, 0, 8, 5, 8, 0);
      for (let i = 0; i <= 8; i += 2) { T.put(i, 6, 0, 0); T.put(i, 6, 8, 0); T.put(0, 6, i, 0); T.put(8, 6, i, 0); }
      [[0, 0], [6, 0], [0, 6], [6, 6]].forEach(c => { T.walls(c[0], 1, c[1], c[0] + 2, 8, c[1] + 2, 0); [[0, 0], [2, 0], [0, 2], [2, 2]].forEach(o => T.put(c[0] + o[0], 9, c[1] + o[1], 0)); T.put(c[0] + 1, 8, c[1] + 1, 3); });
      T.box(4, 1, 0, 4, 2, 0, null); [3, 5].forEach(x => { T.put(x, 4, 0, 2); T.put(x, 4, 8, 2); T.put(0, 4, x, 2); T.put(8, 4, x, 2); });
      T.put(4, 5, 1, 3); T.put(4, 5, 7, 3); T.box(4, 6, 0, 4, 8, 0, 0); T.box(5, 8, 0, 6, 8, 0, 4); return T.done();
    },
    pyramid() {                            // 0 stone, 1 cap, 2 lamp
      const T = maker(); for (let y = 0; y < 6; y++) T.box(y, y, y, 10 - y, y, 10 - y, y === 5 ? 1 : 0);
      T.box(5, 0, 0, 5, 1, 4, null); T.box(4, 0, 4, 6, 2, 6, null); T.put(5, 2, 5, 2); T.put(4, 0, 5, 1); T.put(6, 0, 5, 1); return T.done();
    },
    house() {                              // 0 wall, 1 floor, 2 corner posts, 3 window, 4 roof, 5 lamp
      const T = maker(); T.box(0, 0, 0, 6, 0, 5, 1); T.walls(0, 1, 0, 6, 3, 5, 0); [[0, 0], [6, 0], [0, 5], [6, 5]].forEach(c => T.box(c[0], 1, c[1], c[0], 3, c[1], 2));
      T.box(3, 1, 0, 3, 2, 0, null); [1, 5].forEach(x => { T.put(x, 2, 0, 3); T.put(x, 2, 5, 3); }); T.put(0, 2, 2, 3); T.put(0, 2, 3, 3); T.put(6, 2, 2, 3); T.put(6, 2, 3, 3);
      for (let i = 0; i < 4; i++) { T.box(i - 1, 4 + i, -1, i - 1, 4 + i, 6, 4); T.box(7 - i, 4 + i, -1, 7 - i, 4 + i, 6, 4); if (i < 3) { T.box(i + 1, 4 + i, 0, 5 - i, 4 + i, 0, 0); T.box(i + 1, 4 + i, 5, 5 - i, 4 + i, 5, 0); } }
      T.box(3, 7, -1, 3, 7, 6, 4); T.put(3, 4, 0, 3); T.put(3, 3, 2, 5); T.box(5, 7, 4, 5, 9, 4, 2); return T.done();
    },
    tower() {                              // 0 wall, 1 floor, 2 roof, 3 window, 4 lamp
      const T = maker(), ring = (y, p) => { for (let x = 0; x < 5; x++) for (let z = 0; z < 5; z++) if ((x === 0 || x === 4 || z === 0 || z === 4) && !((x === 0 || x === 4) && (z === 0 || z === 4))) T.put(x, y, z, p); };
      T.box(1, 0, 1, 3, 0, 3, 1); for (let y = 0; y <= 9; y++) ring(y, 0); T.box(2, 1, 0, 2, 2, 0, null); [4, 7].forEach(y => { T.put(2, y, 0, 3); T.put(2, y, 4, 3); T.put(0, y, 2, 3); T.put(4, y, 2, 3); });
      T.box(1, 5, 1, 3, 5, 3, 1); T.put(2, 5, 2, null); for (let x = -1; x <= 5; x++) for (let z = -1; z <= 5; z++) if (!((x === -1 || x === 5) && (z === -1 || z === 5))) T.put(x, 10, z, 0);
      T.box(0, 11, 0, 4, 11, 4, 2); T.box(1, 12, 1, 3, 12, 3, 2); T.box(1, 13, 1, 3, 13, 3, 2); T.put(2, 14, 2, 2); T.put(2, 15, 2, 2); T.put(2, 16, 2, 4); T.put(2, 9, 2, 4); return T.done();
    },
    ship() {                               // 0 hull, 1 mast, 2 sail, 3 flag, 4 lamp
      const T = maker(); T.box(2, 0, 1, 10, 0, 3, 0); T.walls(1, 1, 0, 11, 1, 4, 0); T.box(2, 1, 1, 10, 1, 3, 0); T.walls(0, 2, 0, 12, 2, 4, 0); T.put(13, 2, 2, 0); T.put(13, 3, 2, 0); T.put(14, 3, 2, 0);
      T.box(0, 3, 0, 2, 3, 4, 0); T.box(1, 2, 1, 2, 2, 3, 0); T.box(6, 2, 2, 6, 10, 2, 1); T.box(7, 4, 0, 7, 8, 4, 2); T.put(7, 4, 0, null); T.put(7, 4, 4, null); T.box(4, 11, 2, 6, 11, 2, 3); T.box(5, 10, 2, 5, 10, 2, 3);
      T.box(10, 2, 2, 10, 5, 2, 1); T.box(11, 3, 1, 11, 4, 3, 2); T.put(0, 4, 2, 4); return T.done();
    },
    graveyard() {                          // 0 stone, 1 fence, 2 crypt, 3 lamp, 4 tree
      const T = maker(); for (let x = 0; x <= 10; x++) for (let z = 0; z <= 8; z++) if (x === 0 || x === 10 || z === 0 || z === 8) T.put(x, 0, z, 1); for (let x = 0; x <= 10; x += 2) { T.put(x, 1, 0, 1); T.put(x, 1, 8, 1); } for (let z = 0; z <= 8; z += 2) { T.put(0, 1, z, 1); T.put(10, 1, z, 1); }
      T.put(5, 0, 0, null); T.put(5, 1, 0, null); T.put(4, 1, 0, 1); T.put(6, 1, 0, 1); T.put(4, 2, 0, 3); T.put(6, 2, 0, 3);
      [[2, 2], [2, 5], [4, 3], [4, 6]].forEach((g, i) => { T.box(g[0], 0, g[1], g[0], 1, g[1], 0); if (i % 2) T.put(g[0], 2, g[1], 0); });
      T.walls(6, 0, 4, 8, 2, 6, 2); T.box(6, 3, 4, 8, 3, 6, 2); T.put(7, 4, 5, 2); T.put(7, 0, 4, null); T.put(7, 1, 4, null); T.put(7, 1, 5, 3);
      T.box(8, 0, 2, 8, 4, 2, 4); T.put(7, 3, 2, 4); T.put(6, 4, 2, 4); T.put(9, 4, 2, 4); T.put(9, 5, 2, 4); T.put(8, 5, 1, 4); return T.done();
    },
    dojo() {                               // 0 wall, 1 floor, 2 posts, 3 roof, 4 lamp
      const T = maker(); T.box(0, 0, 0, 8, 0, 6, 1); [0, 4, 8].forEach(x => [0, 6].forEach(z => T.box(x, 1, z, x, 3, z, 2))); T.box(1, 1, 6, 7, 3, 6, 0); T.box(0, 1, 1, 0, 3, 5, 0); T.box(8, 1, 1, 8, 3, 5, 0); T.put(0, 2, 3, null); T.put(8, 2, 3, null);
      T.box(-1, 4, -1, 9, 4, 7, 3); T.walls(-2, 4, -2, 10, 4, 8, 3); T.box(1, 5, 1, 7, 5, 5, 3); T.box(0, 6, 0, 8, 6, 6, 3); T.box(2, 7, 2, 6, 7, 4, 3); T.box(3, 8, 3, 5, 8, 3, 3);
      [[-2, -2], [10, -2], [-2, 8], [10, 8]].forEach(c => T.put(c[0], 5, c[1], 3)); T.put(2, 3, 0, 4); T.put(6, 3, 0, 4); return T.done();
    },
    rocket() {                             // 0 body, 1 nose and fins, 2 window, 3 fire
      const T = maker(), plus = (y, p) => { T.box(1, y, 1, 3, y, 3, p); };
      for (let y = 2; y <= 10; y++) plus(y, 0); T.put(2, 11, 1, 1); T.put(1, 11, 2, 1); T.put(3, 11, 2, 1); T.put(2, 11, 3, 1); T.put(2, 11, 2, 1); T.put(2, 12, 2, 1); T.put(2, 13, 2, 1);
      [[0, 2], [4, 2], [2, 0], [2, 4]].forEach(c => { T.box(c[0], 0, c[1], c[0], 3, c[1], 1); }); T.put(2, 7, 1, 2); T.put(2, 8, 1, 2); T.put(1, 7, 2, 2); T.put(3, 7, 2, 2); T.box(1, 5, 1, 3, 5, 3, 1); T.box(2, 3, 2, 2, 9, 2, null);
      T.put(2, 1, 2, 3); T.put(2, 0, 2, 3); T.put(2, 3, 1, null); T.put(2, 4, 1, null); return T.done();
    },
    igloo() {                              // 0 snow, 1 ice, 2 lamp
      const T = maker(); for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) for (let y = 0; y <= 5; y++) { const d = Math.sqrt(x * x + z * z + y * y * 1.1); if (d >= 3.6 && d < 4.7) T.put(x, y, z, 0); }
      T.box(-1, 0, -7, 1, 2, -5, 0); T.box(0, 0, -7, 0, 1, -4, null); T.put(-4, 1, 0, 1); T.put(4, 1, 0, 1); T.put(0, 1, 4, 1); T.put(0, 3, 0, 2); return T.done();
    },
    pumpkin() {                            // 0 skin, 1 stem, 2 glow
      const T = maker(); for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) for (let y = 0; y <= 6; y++) { const d = Math.sqrt(x * x + z * z + (y - 3) * (y - 3) * 1.5); if (d >= 3.1 && d < 4.2) T.put(x, y, z, 0); }
      T.box(0, 7, 0, 0, 8, 0, 1); T.put(1, 8, 0, 1); const face = [[-2, 4], [2, 4], [-2, 2], [-1, 1], [0, 1], [1, 1], [2, 2], [0, 3]];
      face.forEach(f => { for (let z = -4; z <= -3; z++) if (T) T.put(f[0], f[1], z, null); T.put(f[0], f[1], -3, 2); }); T.put(0, 0, -4, null); T.put(0, 1, -4, null); T.put(0, 1, -3, null); T.put(0, 0, -3, null); return T.done();
    },
    den() {                                // 0 rock, 1 moss, 2 fire
      const T = maker(); for (let x = -5; x <= 5; x++) for (let z = -4; z <= 4; z++) for (let y = 0; y <= 4; y++) { const d = Math.sqrt(x * x * .7 + z * z + y * y * 1.4); if (d >= 3 && d < 4.3) T.put(x, y, z, (x * 7 + z * 13 + y * 5) % 4 === 0 ? 1 : 0); }
      T.box(-1, 0, -5, 1, 2, -3, null); T.put(-2, 0, -4, 0); T.put(2, 0, -4, 0); T.put(-2, 1, -4, 0); T.put(2, 1, -4, 0); T.put(0, 0, 1, 2); T.put(3, 4, 1, 0); T.put(-3, 4, 0, 1); T.put(4, 0, -4, 0); T.put(-5, 0, 3, 0); return T.done();
    },
    tent() {                               // 0 cloth, 1 stripe, 2 flag, 3 lamp
      const T = maker(), ring = (y, r) => { for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) { const d = Math.sqrt(x * x + z * z); if (d >= r - .5 && d < r + .5) T.put(x, y, z, Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI / 6)) % 2); } };
      for (let y = 0; y <= 2; y++) ring(y, 5); ring(3, 5); ring(3, 4); ring(4, 3); ring(5, 2); ring(6, 1); T.put(0, 6, 0, 0); T.box(0, 7, 0, 0, 9, 0, 1); T.put(1, 9, 0, 2); T.put(2, 9, 0, 2); T.put(1, 8, 0, 2);
      T.box(-1, 0, -5, 1, 1, -5, null); T.put(0, 2, -5, null); T.put(0, 3, 0, 3); return T.done();
    },
    treehouse() {                          // 0 trunk, 1 planks, 2 leaves, 3 lamp
      const T = maker(); T.box(0, 0, 0, 1, 6, 1, 0); T.box(-2, 6, -2, 3, 6, 3, 1); T.walls(-2, 7, -2, 3, 8, 3, 1); T.box(0, 7, -2, 0, 8, -2, null); T.put(-2, 8, 0, null); T.put(3, 8, 1, null);
      for (let x = -3; x <= 4; x++) for (let z = -3; z <= 4; z++) { T.put(x, 9, z, 2); if (x > -3 && x < 4 && z > -3 && z < 4) T.put(x, 10, z, 2); if (x > -1 && x < 2 && z > -1 && z < 2) T.put(x, 11, z, 2); }
      T.put(1, 8, 1, 3); for (let y = 0; y <= 5; y++) T.put(0, y, -1, 1); return T.done();
    }
  };
  const B = (name, icon, shape, pal) => ({ name, icon, pal, cells: shapes[shape] });
  PL.BUILDS = {
    castle: B('Stone Castle', '🏰', 'castle', ['@stone', '@planks', '@glass', '@lamp', 'red cloth']),
    darkcastle: B('Midnight Castle', '🦇', 'castle', ['dark purple brick', 'dark wood planks', 'red glowing glass', '@lamp', 'black cloth']),
    lab: B('Thunder Tower', '⚡', 'tower', ['grey metal plates', '@stone', 'dark metal', 'green glowing glass', 'yellow glowing lightning']),
    pyramid: B('Sand Pyramid', '🔺', 'pyramid', ['@sandstone', 'shiny gold', '@lamp']),
    cottage: B('Crooked Cottage', '🏚️', 'house', ['mossy green wood planks', '@planks', '@log', 'orange glowing glass', 'dark purple roof tiles', '@lamp']),
    cabin: B('Log Cabin', '🛖', 'house', ['@planks', '@planks', '@log', '@glass', 'red roof tiles', '@lamp']),
    wizard: B('Wizard Tower', '🧙', 'tower', ['@stone', '@planks', 'blue roof tiles', 'purple glowing glass', 'yellow glowing star']),
    coral: B('Coral Tower', '🐚', 'tower', ['pink coral', '@sand', 'teal shell tiles', '@glass', 'blue glowing pearl']),
    ship: B('Sailing Ship', '⛵', 'ship', ['@planks', '@log', 'white cloth', 'red cloth', '@lamp']),
    longship: B('Dragon Longship', '🐉', 'ship', ['dark wood planks', '@log', 'red striped cloth', 'shiny gold', '@lamp']),
    graveyard: B('Spooky Graveyard', '🪦', 'graveyard', ['@stone', 'dark wood planks', '@dbrick', 'green glowing lantern', '@log']),
    dojo: B('Mountain Dojo', '⛩️', 'dojo', ['white paper wall', '@planks', 'red wood', 'dark grey roof tiles', '@lamp']),
    rocket: B('Star Rocket', '🚀', 'rocket', ['white metal plates', 'red metal', '@glass', 'orange glowing fire']),
    igloo: B('Snow Igloo', '🧊', 'igloo', ['@snow', '@ice', '@lamp']),
    pumpkin: B('Giant Pumpkin', '🎃', 'pumpkin', ['orange pumpkin', 'green vine', 'yellow glowing candle']),
    den: B('Rocky Den', '🪨', 'den', ['@stone', 'mossy green stone', 'orange glowing fire']),
    tent: B('Big Top Tent', '🎪', 'tent', ['red cloth', 'white cloth', 'yellow cloth', '@lamp']),
    treehouse: B('Tree House', '🌳', 'treehouse', ['@log', '@planks', '@leaves', '@lamp'])
  };
})();

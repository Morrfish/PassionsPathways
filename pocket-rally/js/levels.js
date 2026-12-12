/* Pocket Rally levels.
   A track is a list of pieces laid end to end:
   B(len, opts)        a raised garden bed (opts: w, surf, walls, shift, seeds, obs, cp, finish, dy)
   C(deg, len, opts)   a curving bed, deg > 0 turns right
   G(len, opts)        a gap with a jump pad before it (opts: dy = height change, seeds)
   P(offsets, opts)    bouncy flower pots, one per offset (sideways shift of each pot)
   Obstacles (obs): {t:'veg', kind:'tomato'|'cabbage'|'pumpkin', at, x}, {t:'roll', at},
   {t:'snail', at, x}, {t:'spray', at, side}, {t:'mud', at, len, x, w}, {t:'boost', at, x}
   'at' is how far along the piece (0 to 1), 'x' is sideways (+ is right). */
(function () {
  const B = (len, o) => Object.assign({ k: 'bed', len }, o);
  const C = (deg, len, o) => Object.assign({ k: 'curve', deg, len }, o);
  const G = (len, o) => Object.assign({ k: 'gap', len }, o);
  const P = (offsets, o) => Object.assign({ k: 'pots', offsets }, o);
  const veg = (kind, at, x) => ({ t: 'veg', kind, at, x });

  window.LEVELS = [
    {
      name: 'Seedling Row', theme: 'greenhouse', blurb: 'Learn to steer and jump.',
      track: [
        B(40, { seeds: 'line' }),
        B(30, { seeds: 'zig', obs: [veg('tomato', 0.6, -2)] }),
        G(7, { seeds: true }),
        B(36, { cp: true, seeds: 'line', obs: [{ t: 'boost', at: 0.3, x: 0 }] }),
        C(40, 34, { seeds: 'line' }),
        B(28, { seeds: 'left', obs: [veg('cabbage', 0.55, 1.8)] }),
        G(9, { seeds: true }),
        B(30, { cp: true, seeds: 'zig' }),
        C(-40, 34, { seeds: 'line' }),
        B(26, { seeds: 'right', obs: [veg('tomato', 0.5, -1.8)] }),
        G(8, { dy: -1, seeds: true }),
        B(36, { finish: true, seeds: 'line' })
      ]
    },
    {
      name: 'Tomato Tumble', theme: 'greenhouse', blurb: 'Giant tomatoes roll across the beds.',
      track: [
        B(34, { seeds: 'line' }),
        B(36, { seeds: 'zig', obs: [{ t: 'roll', at: 0.45 }, veg('tomato', 0.85, 2)] }),
        G(8, { seeds: true }),
        B(40, { cp: true, seeds: 'line', obs: [{ t: 'roll', at: 0.35 }, { t: 'roll', at: 0.7 }] }),
        C(-45, 36, { seeds: 'line', obs: [veg('cabbage', 0.5, 2)] }),
        G(9, { dy: 1, seeds: true }),
        B(34, { cp: true, seeds: 'zig', obs: [{ t: 'boost', at: 0.2 }, { t: 'roll', at: 0.65 }] }),
        C(45, 36, { seeds: 'line' }),
        B(40, { seeds: 'zig', obs: [veg('tomato', 0.3, -2), veg('tomato', 0.55, 2), veg('tomato', 0.8, -2)] }),
        G(10, { dy: -1, seeds: true }),
        B(40, { cp: true, seeds: 'line', obs: [{ t: 'roll', at: 0.3 }, { t: 'roll', at: 0.55 }, { t: 'roll', at: 0.8 }] }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      name: 'Sprinkler Sprint', theme: 'greenhouse', blurb: 'Watch out for the water spray!',
      track: [
        B(36, { seeds: 'line' }),
        B(40, { seeds: 'zig', obs: [{ t: 'spray', at: 0.5, side: 1 }] }),
        G(8, { seeds: true }),
        B(40, { cp: true, w: 7, seeds: 'left', obs: [{ t: 'spray', at: 0.35, side: -1 }, { t: 'spray', at: 0.75, side: 1 }] }),
        C(50, 40, { w: 7, seeds: 'line' }),
        B(30, { w: 6, walls: false, surf: 'plank', seeds: 'line', obs: [{ t: 'boost', at: 0.3 }] }),
        G(9, { seeds: true }),
        B(44, { cp: true, seeds: 'zig', obs: [{ t: 'spray', at: 0.3, side: 1 }, veg('cabbage', 0.55, -2), { t: 'spray', at: 0.8, side: -1 }] }),
        C(-50, 40, { seeds: 'line' }),
        G(8, { dy: 1, seeds: true }),
        B(40, { cp: true, w: 7, seeds: 'line', obs: [{ t: 'spray', at: 0.4, side: -1 }, { t: 'roll', at: 0.75 }] }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      name: 'Pot Hop', theme: 'dusk', blurb: 'Bounce across the flower pots.',
      track: [
        B(36, { seeds: 'line' }),
        G(6, { seeds: true }),
        P([0, 0, 0, 0], { seeds: true }),
        B(30, { cp: true, seeds: 'zig' }),
        G(7),
        P([0, 1.5, 3, 1.5, 0], { seeds: true }),
        B(30, { cp: true, seeds: 'line', obs: [veg('pumpkin', 0.6, 1.6)] }),
        C(45, 30, { seeds: 'line' }),
        G(7),
        P([0, -2, 0, 2, 0, -2], { seeds: true }),
        B(32, { cp: true, seeds: 'line', obs: [{ t: 'boost', at: 0.4 }] }),
        G(10, { dy: -1, seeds: true }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      name: 'Lawn Launch', theme: 'garden', blurb: 'Big jumps across the lawn trays.',
      track: [
        B(40, { surf: 'grass', seeds: 'line', obs: [{ t: 'boost', at: 0.5 }] }),
        G(11, { dy: 1, seeds: true }),
        B(30, { surf: 'grass', seeds: 'zig' }),
        G(12, { dy: 1, seeds: true }),
        B(34, { cp: true, surf: 'grass', seeds: 'line', obs: [veg('cabbage', 0.5, -2)] }),
        C(-50, 40, { surf: 'grass', seeds: 'line' }),
        G(12, { dy: -2, seeds: true }),
        B(30, { cp: true, surf: 'grass', w: 6, seeds: 'line', obs: [{ t: 'boost', at: 0.3 }] }),
        G(12, { dy: 1.5, seeds: true }),
        B(28, { surf: 'grass', seeds: 'zig', obs: [{ t: 'roll', at: 0.6 }] }),
        C(55, 40, { surf: 'grass', seeds: 'line' }),
        G(11, { dy: -1, seeds: true }),
        B(30, { cp: true, surf: 'grass', seeds: 'line' }),
        G(12, { dy: 1, seeds: true }),
        B(34, { finish: true, surf: 'grass', seeds: 'line' })
      ]
    },
    {
      name: 'Snail Trail', theme: 'garden', blurb: 'Muddy beds, slow snails and skinny planks.',
      track: [
        B(36, { seeds: 'line', obs: [{ t: 'snail', at: 0.6, x: 1.8 }] }),
        B(40, { seeds: 'zig', obs: [{ t: 'mud', at: 0.4, len: 8, x: -2, w: 4 }, { t: 'snail', at: 0.75, x: 2 }] }),
        G(7, { seeds: true }),
        B(30, { cp: true, w: 4, walls: false, surf: 'plank', seeds: 'line' }),
        B(30, { w: 4, walls: false, surf: 'plank', shift: 2, seeds: 'line' }),
        G(8, { seeds: true }),
        B(40, { cp: true, seeds: 'zig', obs: [{ t: 'mud', at: 0.3, len: 10, x: 0, w: 8 }, { t: 'snail', at: 0.55, x: -2 }, { t: 'snail', at: 0.8, x: 2 }] }),
        C(-45, 36, { w: 5, walls: false, surf: 'plank', seeds: 'line' }),
        G(8, { seeds: true }),
        B(40, { cp: true, seeds: 'line', obs: [{ t: 'mud', at: 0.5, len: 8, x: 2, w: 4 }, { t: 'snail', at: 0.3, x: -1 }, veg('pumpkin', 0.75, -2)] }),
        C(45, 36, { w: 5, walls: false, surf: 'plank', seeds: 'line' }),
        B(30, { finish: true, seeds: 'line', obs: [{ t: 'snail', at: 0.4, x: 1.5 }] })
      ]
    },
    {
      name: 'Hose Highway', theme: 'dusk', blurb: 'Ride the twisty garden hose.',
      track: [
        B(30, { seeds: 'line' }),
        B(24, { w: 3.6, walls: false, surf: 'hose', seeds: 'line' }),
        C(40, 30, { w: 3.6, surf: 'hose', seeds: 'line' }),
        C(-60, 36, { w: 3.6, surf: 'hose', seeds: 'line' }),
        C(30, 24, { w: 3.6, surf: 'hose', seeds: 'line' }),
        B(30, { cp: true, seeds: 'zig', obs: [{ t: 'spray', at: 0.5, side: 1 }] }),
        G(8, { seeds: true }),
        B(20, { cp: true, w: 3.6, walls: false, surf: 'hose', seeds: 'line' }),
        C(-50, 34, { w: 3.6, surf: 'hose', seeds: 'line' }),
        C(70, 40, { w: 3.6, surf: 'hose', seeds: 'line' }),
        C(-30, 24, { w: 3.6, surf: 'hose', seeds: 'line' }),
        B(30, { cp: true, seeds: 'line', obs: [{ t: 'boost', at: 0.3 }] }),
        G(10, { seeds: true }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      name: 'Grand Greenhouse', theme: 'night', blurb: 'The final race. Everything at once!',
      track: [
        B(36, { seeds: 'line', obs: [{ t: 'boost', at: 0.6 }] }),
        G(10, { seeds: true }),
        B(36, { seeds: 'zig', obs: [{ t: 'roll', at: 0.4 }, { t: 'spray', at: 0.75, side: -1 }] }),
        C(50, 36, { seeds: 'line' }),
        G(7),
        P([0, 2, 0, -2], { seeds: true }),
        B(34, { cp: true, seeds: 'line', obs: [{ t: 'snail', at: 0.4, x: -1.5 }, { t: 'mud', at: 0.7, len: 8, x: 1.5, w: 5 }] }),
        B(26, { w: 4, walls: false, surf: 'plank', seeds: 'line' }),
        G(9, { dy: 1, seeds: true }),
        B(40, { cp: true, seeds: 'zig', obs: [veg('tomato', 0.25, 2), { t: 'roll', at: 0.5 }, veg('cabbage', 0.75, -2)] }),
        C(-50, 34, { w: 3.6, surf: 'hose', seeds: 'line' }),
        C(40, 30, { w: 3.6, surf: 'hose', seeds: 'line' }),
        B(34, { cp: true, surf: 'grass', seeds: 'line', obs: [{ t: 'spray', at: 0.35, side: 1 }, { t: 'spray', at: 0.7, side: -1 }] }),
        G(8),
        P([0, -1.5, -3, -1.5, 0], { seeds: true }),
        B(30, { cp: true, seeds: 'line', obs: [{ t: 'boost', at: 0.5 }] }),
        G(12, { dy: -2, seeds: true }),
        B(40, { finish: true, seeds: 'zig', obs: [{ t: 'roll', at: 0.35 }, { t: 'roll', at: 0.6 }] })
      ]
    }
  ];
})();

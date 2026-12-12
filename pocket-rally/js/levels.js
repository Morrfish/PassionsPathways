/* Pocket Rally levels: 8 worlds x 4 tracks.
   A track is a list of pieces laid end to end:
   B(len, opts)        a straight platform (opts: w, surf, walls, shift, seeds, obs, cp, finish, dy)
   C(deg, len, opts)   a curving platform, deg > 0 turns right
   G(len, opts)        a gap with a jump pad before it (opts: dy = height change, seeds)
   P(offsets, opts)    bouncy things, one per offset (sideways shift of each)
   surf: 'soil' is each world's main surface, 'grass' its second one, 'plank' a skinny
   board with no walls, 'hose' a narrow round rail (hose, baguette, pipe, pencil, rail).
   Obstacles (obs): {t:'veg', kind:'A'|'B'|'C', at, x} big objects (small, medium, large),
   {t:'roll', at} rolling ball, {t:'snail', at, x} crawling critter, {t:'spray', at, side}
   sprayer or fan, {t:'mud', at, len, x, w} sticky puddle, {t:'boost', at, x}.
   'at' is how far along the piece (0 to 1), 'x' is sideways (+ is right).
   'seeds' places coins: 'line', 'zig', 'left', 'right' (or true over gaps and bouncers). */
(function () {
  const B = (len, o) => Object.assign({ k: 'bed', len }, o);
  const C = (deg, len, o) => Object.assign({ k: 'curve', deg, len }, o);
  const G = (len, o) => Object.assign({ k: 'gap', len }, o);
  const P = (offsets, o) => Object.assign({ k: 'pots', offsets }, o);
  const o = (kind, at, x) => ({ t: 'veg', kind, at, x });
  const roll = at => ({ t: 'roll', at });
  const crawl = (at, x) => ({ t: 'snail', at, x });
  const spray = (at, side) => ({ t: 'spray', at, side });
  const mud = (at, len, x, w) => ({ t: 'mud', at, len, x, w });
  const boost = (at, x) => ({ t: 'boost', at, x: x || 0 });
  const H = { w: 3.6, surf: 'hose', seeds: 'line' };       // narrow rail
  const PL = (w, x) => Object.assign({ w: w || 4, walls: false, surf: 'plank', seeds: 'line' }, x);

  window.LEVELS = [
    /* ---------------- THE GARDEN ---------------- */
    {
      world: 'garden', name: 'Seedling Row', blurb: 'Learn to steer and jump.',
      track: [
        B(40, { seeds: 'line' }),
        B(30, { seeds: 'zig', obs: [o('A', 0.6, -2)] }),
        G(7, { seeds: true }),
        B(36, { cp: true, seeds: 'line', obs: [boost(0.3)] }),
        C(40, 34, { seeds: 'line' }),
        B(28, { seeds: 'left', obs: [o('B', 0.55, 1.8)] }),
        G(9, { seeds: true }),
        B(30, { cp: true, seeds: 'zig' }),
        C(-40, 34, { seeds: 'line' }),
        B(26, { seeds: 'right', obs: [o('A', 0.5, -1.8)] }),
        G(8, { dy: -1, seeds: true }),
        B(36, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'garden', name: 'Tomato Tumble', blurb: 'Giant tomatoes roll across the beds.',
      track: [
        B(34, { seeds: 'line' }),
        B(36, { seeds: 'zig', obs: [roll(0.45), o('A', 0.85, 2)] }),
        G(8, { seeds: true }),
        B(40, { cp: true, seeds: 'line', obs: [roll(0.35), roll(0.7)] }),
        C(-45, 36, { seeds: 'line', obs: [o('B', 0.5, 2)] }),
        G(9, { dy: 1, seeds: true }),
        B(34, { cp: true, seeds: 'zig', obs: [boost(0.2), spray(0.65, 1)] }),
        C(45, 36, { seeds: 'line' }),
        B(40, { seeds: 'zig', obs: [o('A', 0.25, -2), o('A', 0.45, 2), o('A', 0.65, -2)] }),
        G(10, { dy: -1, seeds: true }),
        B(40, { cp: true, seeds: 'line', obs: [roll(0.3), roll(0.55), crawl(0.8, 1.5)] }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'garden', name: 'Pot Hop', mood: 'dusk', blurb: 'Bounce across the flower pots.',
      track: [
        B(36, { seeds: 'line' }),
        G(6, { seeds: true }),
        P([0, 0, 0, 0], { seeds: true }),
        B(30, { cp: true, seeds: 'zig', obs: [mud(0.5, 8, 0, 8)] }),
        G(7),
        P([0, 1.5, 3, 1.5, 0], { seeds: true }),
        B(30, { cp: true, seeds: 'line', obs: [o('C', 0.6, 1.6)] }),
        C(45, 30, { seeds: 'line' }),
        G(7),
        P([0, -2, 0, 2, 0, -2], { seeds: true }),
        B(32, { cp: true, seeds: 'line', obs: [boost(0.4)] }),
        G(10, { dy: -1, seeds: true }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'garden', name: 'Hose Highway', env: 'yard', blurb: 'Ride the twisty garden hose.',
      track: [
        B(30, { surf: 'grass', seeds: 'line' }),
        B(24, Object.assign({ walls: false }, H)),
        C(40, 30, H), C(-60, 36, H), C(30, 24, H),
        B(30, { cp: true, surf: 'grass', seeds: 'zig', obs: [spray(0.5, 1), crawl(0.8, -1.5)] }),
        G(8, { seeds: true }),
        B(20, Object.assign({ cp: true, walls: false }, H)),
        C(-50, 34, H), C(70, 40, H), C(-30, 24, H),
        B(30, { cp: true, surf: 'grass', seeds: 'line', obs: [boost(0.3)] }),
        G(12, { dy: 1, seeds: true }),
        B(30, { finish: true, surf: 'grass', seeds: 'line' })
      ]
    },

    /* ---------------- BAMBOO JUNGLE ---------------- */
    {
      world: 'jungle', name: 'Bamboo Trail', blurb: 'A dirt trail through the bamboo.',
      track: [
        B(36, { seeds: 'line' }),
        B(32, { seeds: 'zig', obs: [o('A', 0.4, 2), o('B', 0.75, -2)] }),
        G(8, { seeds: true }),
        B(36, { cp: true, surf: 'grass', seeds: 'line', obs: [boost(0.3), crawl(0.65, 1.5)] }),
        C(-40, 34, { seeds: 'line' }),
        B(30, { seeds: 'right', obs: [o('C', 0.5, -2)] }),
        G(9, { seeds: true }),
        B(34, { cp: true, seeds: 'zig', obs: [mud(0.5, 6, 0, 8)] }),
        C(40, 34, { surf: 'grass', seeds: 'line' }),
        B(28, { seeds: 'line', obs: [o('A', 0.4, 2)] }),
        G(10, { dy: -1, seeds: true }),
        B(34, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'jungle', name: 'Stream Leap', blurb: 'Jump the streams and splash through the shallows.',
      track: [
        B(36, { seeds: 'line', obs: [boost(0.5)] }),
        G(11, { dy: 1, seeds: true }),
        B(30, { seeds: 'zig', obs: [mud(0.5, 8, 0, 8)] }),
        G(12, { seeds: true }),
        B(34, { cp: true, surf: 'grass', seeds: 'line', obs: [spray(0.5, 1)] }),
        C(-50, 40, { seeds: 'line' }),
        G(12, { dy: -2, seeds: true }),
        B(30, { cp: true, w: 6, seeds: 'line', obs: [boost(0.3)] }),
        G(12, { dy: 1.5, seeds: true }),
        B(30, { seeds: 'zig', obs: [roll(0.6)] }),
        C(55, 40, { surf: 'grass', seeds: 'line', obs: [spray(0.5, -1)] }),
        G(11, { dy: -1, seeds: true }),
        B(34, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'jungle', name: 'Mushroom Bounce', mood: 'dusk', blurb: 'Boing across giant red mushrooms.',
      track: [
        B(34, { seeds: 'line' }),
        G(6, { seeds: true }),
        P([0, 1.5, 0, -1.5], { seeds: true }),
        B(30, { cp: true, seeds: 'zig', obs: [crawl(0.5, 0)] }),
        C(45, 30, { surf: 'grass', seeds: 'line' }),
        G(7),
        P([0, 2, 3, 2, 0], { seeds: true }),
        B(32, { cp: true, seeds: 'line', obs: [o('B', 0.5, -2)] }),
        G(7),
        P([0, -2, 0, 2, 0, -2], { seeds: true }),
        B(30, { cp: true, surf: 'grass', seeds: 'line', obs: [boost(0.4)] }),
        G(11, { dy: -1, seeds: true }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'jungle', name: 'Bamboo Bridge', blurb: 'Balance along fallen bamboo poles.',
      track: [
        B(30, { seeds: 'line' }),
        B(26, Object.assign({ walls: false }, H)),
        C(40, 32, H), C(-50, 34, H),
        B(30, { cp: true, seeds: 'zig', obs: [spray(0.5, -1), crawl(0.8, 1.5)] }),
        G(8, { seeds: true }),
        B(26, PL(5, { cp: true })),
        B(24, PL(5, { shift: 2 })),
        G(9, { seeds: true }),
        B(20, Object.assign({ cp: true, walls: false }, H)),
        C(-60, 36, H), C(50, 34, H),
        B(30, { cp: true, surf: 'grass', seeds: 'line', obs: [mud(0.5, 8, 0, 8)] }),
        G(10, { seeds: true }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },

    /* ---------------- HOLLOW LOG ---------------- */
    {
      world: 'log', name: 'Into the Log', blurb: 'Drive into a giant hollow tree.',
      track: [
        B(36, { seeds: 'line' }),
        B(32, { seeds: 'zig', obs: [o('A', 0.45, -2), o('B', 0.8, 2)] }),
        G(8, { seeds: true }),
        B(34, { cp: true, seeds: 'line', obs: [boost(0.3)] }),
        C(45, 36, { surf: 'grass', seeds: 'line' }),
        B(30, { seeds: 'left', obs: [o('C', 0.5, 2)] }),
        G(9, { seeds: true }),
        B(34, { cp: true, surf: 'grass', seeds: 'zig', obs: [crawl(0.5, -1.5)] }),
        C(-45, 36, { seeds: 'line' }),
        B(28, { seeds: 'line', obs: [mud(0.5, 6, 2, 4)] }),
        G(10, { dy: -1, seeds: true }),
        B(34, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'log', name: 'Acorn Avalanche', blurb: 'Acorns come rolling down the trunk.',
      track: [
        B(34, { seeds: 'line' }),
        B(38, { seeds: 'zig', obs: [roll(0.4), roll(0.75)] }),
        G(8, { seeds: true }),
        B(40, { cp: true, surf: 'grass', seeds: 'line', obs: [roll(0.3), o('C', 0.55, 2), roll(0.8)] }),
        C(-50, 36, { seeds: 'line' }),
        G(9, { dy: 1, seeds: true }),
        B(36, { cp: true, seeds: 'zig', obs: [boost(0.2), roll(0.5), roll(0.8)] }),
        C(50, 36, { surf: 'grass', seeds: 'line' }),
        B(36, { seeds: 'line', obs: [mud(0.4, 8, 0, 8), roll(0.75)] }),
        G(10, { dy: -1, seeds: true }),
        B(40, { cp: true, seeds: 'line', obs: [roll(0.3), roll(0.55), roll(0.8)] }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'log', name: 'Root Runner', blurb: 'Skinny roots and gusty knot holes.',
      track: [
        B(30, { seeds: 'line' }),
        B(24, Object.assign({ walls: false }, H)),
        C(-45, 32, H), C(45, 32, H),
        B(30, { cp: true, seeds: 'zig', obs: [spray(0.5, 1)] }),
        G(8, { seeds: true }),
        B(26, PL(4, { cp: true })),
        C(40, 30, PL(4)),
        G(8, { seeds: true }),
        B(20, Object.assign({ cp: true, walls: false }, H)),
        C(60, 36, H), C(-60, 36, H),
        B(30, { cp: true, surf: 'grass', seeds: 'line', obs: [spray(0.35, -1), spray(0.75, 1)] }),
        G(9, { dy: 1, seeds: true }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'log', name: 'Fungus Fling', blurb: 'Bounce on springy shelf fungus in the dark.',
      track: [
        B(34, { seeds: 'line', obs: [crawl(0.6, 1.8)] }),
        G(6, { seeds: true }),
        P([0, 2, 0, -2], { seeds: true }),
        B(34, { cp: true, seeds: 'zig', obs: [mud(0.4, 8, 0, 8), crawl(0.75, -1.8)] }),
        C(-45, 32, { surf: 'grass', seeds: 'line' }),
        G(7),
        P([0, 1.5, 3, 1.5, 0, -1.5], { seeds: true }),
        B(34, { cp: true, seeds: 'line', obs: [roll(0.4), spray(0.75, -1)] }),
        B(24, PL(4)),
        G(9, { dy: 1, seeds: true }),
        B(36, { cp: true, surf: 'grass', seeds: 'zig', obs: [crawl(0.3, -1.5), o('C', 0.55, 2)] }),
        G(7),
        P([0, -2, 0], { seeds: true }),
        B(30, { cp: true, seeds: 'line', obs: [boost(0.5)] }),
        G(12, { dy: -2, seeds: true }),
        B(34, { finish: true, seeds: 'line' })
      ]
    },

    /* ---------------- THE KITCHEN ---------------- */
    {
      world: 'kitchen', name: 'Countertop Cruise', blurb: 'Dodge the apples and the syrup.',
      track: [
        B(36, { seeds: 'line' }),
        B(34, { surf: 'grass', seeds: 'zig', obs: [o('A', 0.4, 2), o('B', 0.75, -2)] }),
        G(8, { seeds: true }),
        B(36, { cp: true, seeds: 'line', obs: [mud(0.5, 8, -2, 4)] }),
        C(-40, 34, { surf: 'grass', seeds: 'line' }),
        B(30, { seeds: 'right', obs: [o('C', 0.5, -2)] }),
        G(9, { seeds: true }),
        B(34, { cp: true, surf: 'grass', seeds: 'zig', obs: [crawl(0.5, 0)] }),
        C(40, 34, { seeds: 'line' }),
        B(28, { seeds: 'line', obs: [boost(0.3)] }),
        G(10, { dy: -1, seeds: true }),
        B(34, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'kitchen', name: 'Jelly Jump', blurb: 'Bounce across wobbly jelly.',
      track: [
        B(34, { seeds: 'line' }),
        G(6, { seeds: true }),
        P([0, 1.5, 0, -1.5], { seeds: true }),
        B(30, { cp: true, surf: 'grass', seeds: 'zig', obs: [o('B', 0.5, 2)] }),
        C(-45, 30, { seeds: 'line' }),
        G(7),
        P([0, -2, -3, -2, 0], { seeds: true }),
        B(32, { cp: true, seeds: 'line', obs: [roll(0.4), mud(0.75, 6, 2, 4)] }),
        C(45, 30, { surf: 'grass', seeds: 'line' }),
        G(7),
        P([0, 2, 0, -2, 0, 2], { seeds: true }),
        B(30, { cp: true, seeds: 'line', obs: [boost(0.4)] }),
        G(11, { dy: -1, seeds: true }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'kitchen', name: 'Baguette Bridge', mood: 'dusk', blurb: 'Balance on long loaves of bread.',
      track: [
        B(30, { seeds: 'line' }),
        B(26, Object.assign({ walls: false }, H)),
        C(35, 30, H), C(-35, 30, H),
        B(30, { cp: true, seeds: 'zig', obs: [spray(0.4, -1), o('A', 0.75, 2)] }),
        G(8, { seeds: true }),
        B(28, PL(5, { cp: true })),
        B(24, PL(5, { shift: -2 })),
        G(8, { seeds: true }),
        B(20, Object.assign({ cp: true, walls: false }, H)),
        C(-60, 36, H), C(60, 36, H),
        B(30, { cp: true, surf: 'grass', seeds: 'line', obs: [spray(0.5, 1)] }),
        G(10, { seeds: true }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'kitchen', name: 'Kitchen Chaos', blurb: 'Oranges, ants and sticky syrup everywhere.',
      track: [
        B(34, { seeds: 'line', obs: [boost(0.6)] }),
        G(10, { seeds: true }),
        B(38, { seeds: 'zig', obs: [roll(0.35), crawl(0.7, -2)] }),
        C(50, 36, { surf: 'grass', seeds: 'line', obs: [o('B', 0.5, -2)] }),
        G(7),
        P([0, 2, 0], { seeds: true }),
        B(36, { cp: true, seeds: 'line', obs: [mud(0.3, 8, 0, 8), roll(0.65)] }),
        B(26, PL(4)),
        G(9, { dy: 1, seeds: true }),
        B(40, { cp: true, surf: 'grass', seeds: 'zig', obs: [o('A', 0.25, 2), spray(0.5, -1), o('C', 0.78, -2)] }),
        C(-50, 34, H),
        B(30, { cp: true, seeds: 'line', obs: [crawl(0.4, 1.5), crawl(0.7, -1.5)] }),
        G(12, { dy: -2, seeds: true }),
        B(36, { finish: true, seeds: 'zig', obs: [roll(0.4)] })
      ]
    },

    /* ---------------- THE BATHROOM ---------------- */
    {
      world: 'bath', name: 'Bubble Bath Run', blurb: 'Slip past the rubber ducks.',
      track: [
        B(36, { seeds: 'line' }),
        B(34, { seeds: 'zig', obs: [crawl(0.5, 1.8), o('A', 0.85, -2)] }),
        G(8, { seeds: true }),
        B(36, { cp: true, surf: 'grass', seeds: 'line', obs: [mud(0.45, 8, 0, 5)] }),
        C(45, 34, { seeds: 'line' }),
        B(30, { seeds: 'left', obs: [o('B', 0.5, 2)] }),
        G(9, { seeds: true }),
        B(34, { cp: true, seeds: 'zig', obs: [crawl(0.4, -1.5), crawl(0.75, 1.5)] }),
        C(-45, 34, { surf: 'grass', seeds: 'line' }),
        B(28, { seeds: 'line', obs: [boost(0.3)] }),
        G(10, { dy: -1, seeds: true }),
        B(34, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'bath', name: 'Sponge Hop', blurb: 'Boing across the bath sponges.',
      track: [
        B(34, { seeds: 'line' }),
        G(6, { seeds: true }),
        P([0, 0, 1.5, 3], { seeds: true }),
        B(30, { cp: true, shift: 3, seeds: 'zig', obs: [o('C', 0.55, -1.8)] }),
        G(7),
        P([0, -1.5, -3, -1.5, 0], { seeds: true }),
        B(32, { cp: true, surf: 'grass', seeds: 'line', obs: [crawl(0.5, 0)] }),
        C(50, 32, { seeds: 'line' }),
        G(7),
        P([0, 2, 0, -2, 0], { seeds: true }),
        B(30, { cp: true, seeds: 'line', obs: [boost(0.4)] }),
        G(11, { dy: -1, seeds: true }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'bath', name: 'Pipe Dream', blurb: 'Zoom along the shiny pipes.',
      track: [
        B(30, { seeds: 'line' }),
        B(24, Object.assign({ walls: false }, H)),
        C(-45, 32, H), C(45, 32, H),
        B(30, { cp: true, seeds: 'zig', obs: [spray(0.5, 1)] }),
        G(8, { seeds: true }),
        B(22, Object.assign({ cp: true, walls: false }, H)),
        C(60, 36, H), C(-30, 26, H), C(-40, 30, H),
        B(30, { cp: true, surf: 'grass', seeds: 'line', obs: [spray(0.35, -1), spray(0.75, 1)] }),
        G(9, { dy: 1, seeds: true }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'bath', name: 'Splash Zone', mood: 'night', blurb: 'Faucets, bath bombs and bubbles at bedtime.',
      track: [
        B(34, { seeds: 'line', obs: [boost(0.6)] }),
        G(10, { seeds: true }),
        B(38, { seeds: 'zig', obs: [roll(0.35), spray(0.7, -1)] }),
        C(-50, 36, { surf: 'grass', seeds: 'line' }),
        G(7),
        P([0, -2, 0, 2], { seeds: true }),
        B(36, { cp: true, seeds: 'line', obs: [mud(0.35, 8, -1.5, 5), crawl(0.7, 1.8)] }),
        B(26, PL(4)),
        G(9, { dy: 1, seeds: true }),
        B(40, { cp: true, seeds: 'zig', obs: [roll(0.3), spray(0.55, 1), roll(0.8)] }),
        C(50, 34, H),
        B(30, { cp: true, surf: 'grass', seeds: 'line', obs: [o('B', 0.3, -2), o('A', 0.55, 2)] }),
        G(12, { dy: -2, seeds: true }),
        B(36, { finish: true, seeds: 'line' })
      ]
    },

    /* ---------------- THE TOY ROOM ---------------- */
    {
      world: 'toys', name: 'Bookshelf Boulevard', blurb: 'Drive across a road of books.',
      track: [
        B(34, { seeds: 'line' }),
        B(30, { seeds: 'zig', obs: [o('A', 0.5, 2)] }),
        B(30, { dy: 0.4, shift: 1, seeds: 'line' }),
        G(8, { seeds: true }),
        B(34, { cp: true, seeds: 'line', obs: [o('B', 0.4, -2), o('A', 0.75, 2)] }),
        C(40, 34, { seeds: 'line' }),
        B(30, { dy: -1, seeds: 'left', obs: [boost(0.5)] }),
        G(10, { seeds: true }),
        B(32, { cp: true, seeds: 'zig', obs: [crawl(0.5, 1.5)] }),
        C(-40, 34, { seeds: 'line' }),
        B(30, { shift: -1, seeds: 'line' }),
        G(9, { dy: -1, seeds: true }),
        B(34, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'toys', name: 'Marble Rush', blurb: 'Glass marbles roll your way.',
      track: [
        B(34, { seeds: 'line' }),
        B(38, { seeds: 'zig', obs: [roll(0.4), roll(0.75)] }),
        G(8, { seeds: true }),
        B(40, { cp: true, seeds: 'line', obs: [roll(0.3), o('C', 0.55, 2), roll(0.8)] }),
        C(-50, 36, { seeds: 'line' }),
        G(9, { dy: 1, seeds: true }),
        B(36, { cp: true, seeds: 'zig', obs: [boost(0.2), roll(0.5), roll(0.8)] }),
        C(50, 36, { seeds: 'line' }),
        B(36, { seeds: 'line', obs: [mud(0.4, 8, 0, 8), roll(0.75)] }),
        G(10, { dy: -1, seeds: true }),
        B(40, { cp: true, seeds: 'line', obs: [roll(0.3), roll(0.55), roll(0.8)] }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'toys', name: 'Pencil Path', blurb: 'Skinny pencils, rulers and a windy fan.',
      track: [
        B(30, { seeds: 'line' }),
        B(28, PL(4)),
        B(26, PL(4, { shift: 2 })),
        G(8, { seeds: true }),
        B(30, { cp: true, seeds: 'zig', obs: [spray(0.5, -1)] }),
        B(22, Object.assign({ walls: false }, H)),
        C(50, 34, H), C(-50, 34, H),
        B(30, { cp: true, seeds: 'line', obs: [spray(0.35, 1), spray(0.75, -1)] }),
        G(8, { seeds: true }),
        B(26, PL(4, { cp: true })),
        C(-40, 30, PL(4)),
        B(26, PL(4)),
        G(9, { seeds: true }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'toys', name: 'Drum Roll', mood: 'night', blurb: 'Bounce on drums past robots and slime.',
      track: [
        B(34, { seeds: 'line', obs: [crawl(0.6, 1.8)] }),
        G(6, { seeds: true }),
        P([0, 2, 0, -2], { seeds: true }),
        B(34, { cp: true, seeds: 'zig', obs: [mud(0.4, 8, 0, 8), crawl(0.75, -1.8)] }),
        C(45, 32, { seeds: 'line' }),
        G(7),
        P([0, -1.5, -3, -1.5, 0, 1.5], { seeds: true }),
        B(34, { cp: true, seeds: 'line', obs: [roll(0.4), spray(0.75, 1)] }),
        B(24, PL(4)),
        G(9, { dy: 1, seeds: true }),
        B(36, { cp: true, seeds: 'zig', obs: [crawl(0.3, -1.5), o('C', 0.55, 2), crawl(0.8, 1.5)] }),
        G(7),
        P([0, 2, 0], { seeds: true }),
        B(30, { cp: true, seeds: 'line', obs: [boost(0.5)] }),
        G(12, { dy: -2, seeds: true }),
        B(34, { finish: true, seeds: 'line' })
      ]
    },

    /* ---------------- THE GARAGE ---------------- */
    {
      world: 'garage', name: 'Workbench Warm-Up', blurb: 'Steer around the paint cans.',
      track: [
        B(36, { seeds: 'line' }),
        B(34, { surf: 'grass', seeds: 'zig', obs: [o('A', 0.4, -2), o('A', 0.75, 2)] }),
        G(8, { seeds: true }),
        B(36, { cp: true, seeds: 'line', obs: [boost(0.3), o('B', 0.7, -2)] }),
        C(45, 34, { surf: 'grass', seeds: 'line' }),
        B(26, PL(5)),
        G(9, { seeds: true }),
        B(34, { cp: true, seeds: 'zig', obs: [crawl(0.5, 1.8)] }),
        C(-45, 34, { surf: 'grass', seeds: 'line' }),
        B(28, { seeds: 'line', obs: [o('C', 0.5, 2)] }),
        G(10, { dy: -1, seeds: true }),
        B(34, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'garage', name: 'Oil Slick Alley', blurb: 'Gooey oil, beetles and the air blower.',
      track: [
        B(34, { seeds: 'line', obs: [mud(0.6, 6, -2, 4)] }),
        B(38, { surf: 'grass', seeds: 'zig', obs: [mud(0.3, 8, 2, 4), crawl(0.55, -1.8), mud(0.8, 8, -2, 4)] }),
        G(8, { seeds: true }),
        B(36, { cp: true, seeds: 'line', obs: [spray(0.4, 1), mud(0.75, 6, 0, 8)] }),
        C(-50, 36, { seeds: 'line' }),
        G(9, { dy: 1, seeds: true }),
        B(38, { cp: true, surf: 'grass', seeds: 'zig', obs: [crawl(0.3, 1.5), spray(0.55, -1), crawl(0.8, -1.5)] }),
        C(50, 36, { seeds: 'line' }),
        B(26, PL(4)),
        G(10, { dy: -1, seeds: true }),
        B(36, { cp: true, seeds: 'line', obs: [mud(0.4, 10, 0, 8), roll(0.75)] }),
        B(28, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'garage', name: 'Tire Bounce', mood: 'dusk', blurb: 'Bounce from tire to tire.',
      track: [
        B(34, { seeds: 'line' }),
        G(6, { seeds: true }),
        P([0, 0, 0, 0, 0], { seeds: true }),
        B(30, { cp: true, surf: 'grass', seeds: 'zig', obs: [o('B', 0.55, 2)] }),
        C(50, 30, { seeds: 'line' }),
        G(7),
        P([0, 2, 3, 2, 0, -2], { seeds: true }),
        B(30, { cp: true, seeds: 'line', obs: [roll(0.5)] }),
        G(7),
        P([0, -2, 0, 2, 0, -2, 0], { seeds: true }),
        B(30, { cp: true, surf: 'grass', seeds: 'line', obs: [boost(0.4)] }),
        G(12, { dy: -1, seeds: true }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'garage', name: 'Copper Pipeline', blurb: 'Twisty copper pipes over the workshop.',
      track: [
        B(30, { seeds: 'line' }),
        B(24, Object.assign({ walls: false }, H)),
        C(50, 34, H), C(-70, 40, H), C(20, 20, H),
        B(30, { cp: true, surf: 'grass', seeds: 'zig', obs: [spray(0.5, -1)] }),
        G(9, { dy: 1, seeds: true }),
        B(20, Object.assign({ cp: true, walls: false }, H)),
        C(-50, 34, H), C(80, 44, H), C(-30, 24, H),
        B(30, { cp: true, seeds: 'line', obs: [mud(0.3, 6, 0, 8), crawl(0.7, 1.5)] }),
        B(26, PL(4)),
        G(11, { dy: -1, seeds: true }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },

    /* ---------------- THE PLAYGROUND ---------------- */
    {
      world: 'park', name: 'Sandbox Speedway', blurb: 'Race through the sandbox.',
      track: [
        B(36, { seeds: 'line' }),
        B(34, { seeds: 'zig', obs: [o('A', 0.45, 2), o('B', 0.8, -2)] }),
        G(8, { seeds: true }),
        B(36, { cp: true, surf: 'grass', seeds: 'line', obs: [boost(0.3), crawl(0.7, 1.5)] }),
        C(-45, 34, { seeds: 'line' }),
        B(30, { seeds: 'right', obs: [o('C', 0.5, -2)] }),
        G(10, { dy: 1, seeds: true }),
        B(34, { cp: true, surf: 'grass', seeds: 'zig', obs: [mud(0.5, 8, 0, 5)] }),
        C(45, 34, { seeds: 'line' }),
        B(26, PL(5)),
        G(10, { dy: -1, seeds: true }),
        B(34, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'park', name: 'Trampoline Park', blurb: 'Big bounces on little trampolines.',
      track: [
        B(34, { surf: 'grass', seeds: 'line' }),
        G(6, { seeds: true }),
        P([0, 1.5, 3, 1.5], { seeds: true }),
        B(30, { cp: true, shift: 1.5, seeds: 'zig', obs: [roll(0.5)] }),
        G(7),
        P([0, -2, 0, 2, 0], { seeds: true }),
        B(32, { cp: true, surf: 'grass', seeds: 'line', obs: [o('A', 0.5, 2)] }),
        C(-50, 32, { seeds: 'line' }),
        G(7),
        P([0, 2, 0, -2, 0, 2, 0], { seeds: true }),
        B(30, { cp: true, surf: 'grass', seeds: 'line', obs: [boost(0.4)] }),
        G(12, { dy: 1, seeds: true }),
        B(30, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'park', name: 'Puddle Jumper', blurb: 'Leap the gaps and splash past squirters.',
      track: [
        B(40, { surf: 'grass', seeds: 'line', obs: [boost(0.5)] }),
        G(11, { dy: 1, seeds: true }),
        B(30, { seeds: 'zig', obs: [mud(0.5, 8, 0, 6)] }),
        G(12, { dy: 1, seeds: true }),
        B(34, { cp: true, surf: 'grass', seeds: 'line', obs: [spray(0.5, 1)] }),
        C(-50, 40, { seeds: 'line' }),
        G(12, { dy: -2, seeds: true }),
        B(30, { cp: true, w: 6, seeds: 'line', obs: [boost(0.3)] }),
        G(12, { dy: 1.5, seeds: true }),
        B(28, { surf: 'grass', seeds: 'zig', obs: [roll(0.6)] }),
        C(55, 40, { seeds: 'line', obs: [spray(0.5, -1)] }),
        G(11, { dy: -1, seeds: true }),
        B(30, { cp: true, surf: 'grass', seeds: 'line', obs: [mud(0.5, 8, 2, 4)] }),
        G(12, { dy: 1, seeds: true }),
        B(34, { finish: true, seeds: 'line' })
      ]
    },
    {
      world: 'park', name: 'Grand Prix Finale', mood: 'dusk', blurb: 'The final race. Everything at once!',
      track: [
        B(36, { seeds: 'line', obs: [boost(0.6)] }),
        G(10, { seeds: true }),
        B(36, { seeds: 'zig', obs: [roll(0.4), spray(0.75, -1)] }),
        C(50, 36, { surf: 'grass', seeds: 'line' }),
        G(7),
        P([0, 2, 0, -2], { seeds: true }),
        B(34, { cp: true, seeds: 'line', obs: [crawl(0.4, -1.5), mud(0.7, 8, 1.5, 5)] }),
        B(26, PL(4)),
        G(9, { dy: 1, seeds: true }),
        B(40, { cp: true, surf: 'grass', seeds: 'zig', obs: [o('A', 0.25, 2), roll(0.5), o('B', 0.75, -2)] }),
        C(-50, 34, H), C(40, 30, H),
        B(34, { cp: true, seeds: 'line', obs: [spray(0.35, 1), spray(0.7, -1)] }),
        G(8),
        P([0, -1.5, -3, -1.5, 0], { seeds: true }),
        B(30, { cp: true, surf: 'grass', seeds: 'line', obs: [boost(0.5)] }),
        G(12, { dy: -2, seeds: true }),
        B(40, { finish: true, seeds: 'zig', obs: [roll(0.35), roll(0.6), crawl(0.85, 1.5)] })
      ]
    }
  ];
})();

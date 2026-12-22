/* Bricks of Bethlehem, Level 2: The Road to Bethlehem (Luke 2:1-20).
   The hill country road (cliff ledges, a river ford, switchback terraces) -> crowded Bethlehem: the census, three inns
   (any order), the stable below the town -> the birth of Jesus -> the shepherds' fields at night (the angels, Big Moment:
   gather the scattered flock on hills, ledges and islands) -> the shepherds visit the baby in the manger.
   Map (y is height): hill country x -18..80, z 10..-80. Bethlehem x -48..24, z -50..-128. Fields x -160..-90, z 0..-90.
   Branching routes (all optional, the plain walk always works):
   1. The cliff road: the road itself (calm the donkey) or the upper path over it (pots, a high rock with studs).
   2. The river: Joseph's new bridge, or hop the stepping stones past the treasure rock to the east bank.
   3. On to Bethlehem: up the switchback terraces and over the high plank, or the gully trail below it (a stone hop,
      the gully floor, and steps up to the overlook; studs, pots, a heart pot).
   4. Into town: down the steps and through the streets, or along a high plank onto the rooftops of the south row,
      roof to roof, and a plank onto the Olive Tree inn's terrace (studs, pots, a heart pot).
   Every drop has a way back up (the secret ledge below the hilltop has a rock step; the riverbed is water, which sends
   you back to the bank). Set dressing (end of build): travellers, townsfolk, free donkeys and camels, goats, carts and
   stalls along the road, in town, at the stable and in the fields (no extra sheep out there, so the lost flock stands out). */
(function (X) {
'use strict';
const T = THREE, PI = Math.PI;
// W.reset() sets W.water = null (a state field with the same name), so keep the water builder from load time
const makeWater = typeof X.W.water === 'function' ? X.W.water : null;
const AFTERNOON = { sky: '#9cc8ea', fog: '#d6dccc', fogNear: 45, fogFar: 135, hemi: 0.95, hemiSky: '#fff4e0', hemiGround: '#8a6a4a', sun: '#fff0d0', sunI: 1.1 };
const DUSK = { sky: '#e8a070', fog: '#c8907a', fogNear: 40, fogFar: 125, hemi: 0.8, hemiSky: '#ffc8a0', hemiGround: '#5a3a3a', sun: '#ffb080', sunI: 0.85 };
const NIGHT = { sky: '#0e1634', fog: '#101a3a', fogNear: 38, fogFar: 110, hemi: 0.62, hemiSky: '#8a9ad8', hemiGround: '#2a2a3a', sun: '#b8c4ff', sunI: 0.5 };

// a hand-placed prop from the prop kit in js/props.js (cart, crates, barrel, hay, trough, table, bench, scene...), merged
// into one mesh. o.solid = [w, h, d]: an axis-aligned box you bump into (and can hop onto). o.s = scale.
let propMat = null;
function propAt(W, kind, x, y, z, ry, o) {
  if (!X.PROPS || !X.PROPS[kind]) return null;
  o = o || {}; y = y || 0;
  const pos = [], nor = [], col = [], c = new T.Color(), v = new T.Vector3(), nm = new T.Matrix3();
  X.PROPS[kind]().parts.forEach(([g, colour, m]) => {
    nm.getNormalMatrix(m); c.set(colour);
    const pa = g.attributes.position, na = g.attributes.normal;
    for (let i = 0; i < pa.count; i++) {
      v.fromBufferAttribute(pa, i).applyMatrix4(m); pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b);
    }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  geo.computeBoundingSphere();
  const mesh = new T.Mesh(geo, propMat || (propMat = new T.MeshPhongMaterial({ vertexColors: true, shininess: 45, specular: 0x333333 })));
  mesh.position.set(x, y, z); mesh.rotation.y = ry || 0; if (o.s) mesh.scale.setScalar(o.s); mesh.castShadow = true; W.root.add(mesh);
  if (o.solid) W.addSolid(x - o.solid[0] / 2, y, z - o.solid[2] / 2, x + o.solid[0] / 2, y + o.solid[1], z + o.solid[2] / 2, mesh);
  return mesh;
}

// a stable like W.stable, but standing at height y (W.stable always sits on y = 0). Open side faces +z.
function stableAt(W, x, y, z, o) {
  o = o || {};
  const w = o.w || 8, d = o.d || 6, h = o.h || 3.6, rnd = X.rnd;
  W.box(x, y, z - d / 2, w, h, 0.4, '#7a5a3a');
  W.box(x - w / 2, y, z, 0.4, h, d, '#7a5a3a'); W.box(x + w / 2, y, z - d / 4, 0.4, h, d / 2, '#7a5a3a');
  [[-w / 2, d / 2], [w / 2, d / 2]].forEach(p => W.deco(new T.CylinderGeometry(0.15, 0.15, h, 8), '#6a4a2a', x + p[0], y + h / 2, z + p[1]));
  const roof = W.deco(new T.BoxGeometry(w + 1.2, 0.2, d + 1.4), '#c8a860', x, y + h + 0.25, z); roof.rotation.x = -0.12;
  for (let i = 0; i < 7; i++) W.deco(new T.BoxGeometry(w + 1.2, 0.08, 0.3), '#a8884a', x, y + h + 0.38 - i * 0.02, z - d / 2 + i * (d / 6)).rotation.x = -0.12;
  for (let i = 0; i < 18; i++) W.deco(new T.BoxGeometry(rnd(0.3, 0.7), 0.05, 0.05), '#e8c860', x + rnd(-w / 2 + 0.5, w / 2 - 0.5), y + 0.06, z + rnd(-d / 2 + 0.5, d / 2 - 0.5)).rotation.y = rnd(0, 3);
  W.lampStand(x - w / 2 + 0.8, z - d / 2 + 0.8, y);
}

X.LEVELS[1] = {
  name: 'The Road to Bethlehem', place: 'Judea: the hill country, Bethlehem and the fields nearby',
  party: ['mary', 'joseph', 'innkeeper', 'asher', 'ezra', 'angel'], startParty: ['mary', 'joseph'], joins: ['innkeeper', 'asher', 'ezra', 'angel'],
  artifacts: ["Joseph's Traveling Lantern", 'The Census Scroll', "A Shepherd's Little Flute"],
  goal: 'Travel to Bethlehem. Paths go every which way: swing the camera around to look for treasures up high and down low.',
  verse: '"Today in the town of David a Savior has been born to you; he is the Messiah, the Lord."<b>Luke 2:11</b>',
  intro: [
    { narr: 'Mary and Joseph packed up their things, loaded the donkey, and set off from Nazareth for Bethlehem, the town of King David.' },
    { narr: 'It was a long, hard road of about ninety miles: over hills, along cliffs and across rivers. And Mary\'s baby was due very soon.' },
    { who: 'joseph', text: 'Careful, Mary. This road runs right along the edge of the cliff. Stay close to me.' },
    { who: 'mary', text: 'I will. Every step brings us closer to Bethlehem, Joseph.' }
  ],
  outro: [
    { narr: 'The shepherds went back to their fields, praising God for everything they had heard and seen. It was all just as the angel had told them.' },
    { narr: 'And Mary treasured up all these things and thought about them in her heart.' },
    { narr: 'Far away in the East, some very wise men looked up at the night sky... and saw a brand new star.' }
  ],
  build(W, G) {
    const rnd = X.rnd;
    const pickPot = () => X.pick(['pot', 'pot', 'amphora', 'basketp', 'sack', 'hay']);
    const GRASS = '#9aae62', ROCK = '#a08a68', TOWN = '#c8b088';

    // the whole world sits high above a hazy valley, with hills all the way around (the camera can swing anywhere)
    W.valley(-230, 70, 150, -200, -13, '#7a8a5a');
    W.ringScenery(-40, -60, 165, 112, { n: 44, y: -8 });
    for (let i = 0; i < 40; i++) W.olive(rnd(-200, 120), rnd(40, -180), -13, rnd(1.2, 2));

    /* =============== A1. The hilltop where the journey starts (x -12..12, z 10..-14) =============== */
    W.cliff(-12, 10, 12, -14, 0, GRASS, { side: ROCK, grass: 40 });
    W.olive(-8, 6); W.olive(9, 5, 0, 0.9); W.olive(-9, -9, 0, 1.1); W.rock(8.5, -10.5, 1.1, { solid: true }); W.bush(-4, 8); W.bush(5, -12);
    W.campfire(-3, 3);
    W.animal('donkey', 2.6, 4.2, { rot: -PI / 2 });
    W.breakable('sack', -6, 1.5); W.breakable('basketp', -6.6, -1); W.breakable('woodpile', 6, 1); W.breakable('pot', 6.4, -2);
    W.studRing(0, -4, 2.4, 10); W.studLine(4, -8, 11, -8, 5);
    W.hintZone({ at: [0, 4, 6] }, 'Move: <b>{move}</b> &middot; Jump: <b>{jump}</b> &middot; Swing the camera: <b>right stick</b> or <b>Z / C</b> &middot; Press <b>{swap}</b> to switch between Mary and Joseph.');
    W.hintZone({ at: [10, -8, 4] }, '<b>Careful!</b> This path has open edges. Fall off and you lose a heart.');
    W.checkpoint(2, 0, 0);
    // a secret ledge just below the hilltop's west edge, with studs
    W.cliff(-18, -2, -12, -10, -2.5, GRASS, { side: ROCK });
    W.studLine(-15.5, -3, -15.5, -9, 4, -2.5, 50);
    W.box(-12.9, -2.5, -6, 1.8, 1.2, 2, ROCK);                            // a rock step back up to the hilltop

    /* =============== A2. The cliff road east (x 12..40), with an upper path above it =============== */
    W.cliff(12, -4, 26, -12, 0, GRASS, { side: ROCK, grass: 12 });
    W.plank(26, -8, 31, -8, 0, 1.8);                                      // a narrow bit: no rails!
    W.cliff(31, -4, 40, -12, 0, GRASS, { side: ROCK });
    W.studLine(13, -8, 39, -8, 13);
    // a nervous donkey (not theirs) stands right in the middle of the road
    const scared = W.animal('donkey', 21, -7, { rot: PI / 2 });
    const scaredBlock = W.blocker(21, -8, 2, 8, 3);
    W.task(17.5, 0, -8, 'mary', { label: 'Press <b>{power}</b> to calm the frightened donkey', value: 500, fn: () => {
      scaredBlock.on = false; W.slideTo(scared.g, 23.5, -15.5, 1.5, PI); X.sfx('chime');
      G.message('"Shh, shh. It\'s all right." The donkey calms down and wanders up onto the upper path.', 2.8);
    } });
    // the upper path: steps up at the west end, a high trail, and steps back down at the east end
    W.cliff(15, -12, 37, -19, 2.5, GRASS, { side: ROCK, grass: 10 });
    W.steps(14, -10.5, 14, -15.5, 0, 2.5, 2.2, '#a88f66');
    W.steps(36, -15.5, 36, -10.5, 2.5, 0, 2.2, '#a88f66');
    W.olive(19, -17, 2.5); W.olive(31, -17.5, 2.5, 0.8);
    W.breakable('pot', 22, -16, { y: 2.5 }); W.breakable('basketp', 28, -16.5, { y: 2.5 }); W.breakable('sack', 33, -16, { y: 2.5 });
    W.studLine(17, -15.5, 34, -15.5, 10, 2.5, 50);
    // a tall rock on the upper path: double jump to the top for a ring of studs
    W.cliff(24, -19, 28, -23, 5, ROCK, { side: ROCK });
    W.studRing(26, -21, 1.2, 6, 5, 100);
    W.checkpoint(-8, 30, 0);

    /* =============== A3. The river ford (x 40..66, z 2..-40) =============== */
    W.cliff(40, 2, 47, -40, 0, GRASS, { side: ROCK, grass: 14 });       // west bank
    W.cliff(57, 2, 66, -40, 0, GRASS, { side: ROCK, grass: 14 });       // east bank
    W.cliff(47, 2, 57, -40, -3, '#8a7a5a', { side: ROCK });             // riverbed
    (typeof W.water === 'function' ? W.water : makeWater)(47, 2, 57, -40, -2.2, { rough: 0.05 });
    for (let i = 0; i < 8; i++) W.rock(rnd(48, 56), rnd(1, -39), rnd(0.4, 0.8), { y: -3 });
    W.olive(42, -2); W.olive(44.5, -30); W.olive(63, -6, 0, 1.1); W.bush(43, -20); W.bush(64, -28); W.rock(42, -37, 1, { solid: true });
    // the old bridge was washed away; Joseph can build a new one
    [[47.2, -11], [47.2, -13], [56.8, -11], [56.8, -13]].forEach(p => W.deco(new T.CylinderGeometry(0.14, 0.16, 1.4, 7), '#6a4a2a', p[0], -0.4, p[1]));
    W.breakable('woodpile', 44, -15.5); W.breakable('woodpile', 42.5, -9.5);
    W.npc('villager2', 42.5, 0, -5.5, 2.2, { key: 'ferry' });
    W.cineZone({ at: [43.5, -9, 4], lines: [
      { who: 'villager2', text: 'Going to Bethlehem for the census too? The spring flood took the bridge. Everyone is stuck on this side!' },
      { who: 'joseph', text: 'I\'m a carpenter. Lend me some of that wood and I\'ll have a bridge up in no time.' },
      { who: 'mary', text: 'Those stepping stones look fun too... but I will be careful not to fall in.' }
    ], goal: 'Switch to <b>Joseph</b> ({swap}) and use his power spot to build a new bridge.' });
    W.task(44.6, 0, -12, 'joseph', { label: 'Press <b>{power}</b> to build a new bridge over the river', value: 800, fn: () => {
      W.popIn(() => W.plank(46.6, -12, 57.4, -12, 0, 2.4));
      G.message('Saw, saw, tap, tap! A brand new bridge, made by Joseph the carpenter.', 2.6);
    } });
    // stepping stones lead to a rock in the river, with a treasure (the lower route)
    W.stones([[50, -24, 0.9], [52.5, -26.5, 0.9], [54.6, -23.6, 0.9], [52.4, -29.2, 0.8, 0.5]], -1.6);
    W.cliff(51.2, -30.8, 53.2, -32.8, 0.8, '#b0a080', { side: ROCK });
    W.artifact(52.2, 0.8, -31.8, 0);
    W.studLine(48, -24, 56, -24, 5, -1.6, 50);
    // BRANCH: the stones go on past the treasure rock to the east bank, a hop-across way over next to Joseph's bridge
    W.stones([[55.3, -31.8, 0.8]], 0.4);
    W.studLine(54.4, -31.8, 57.6, -31.8, 3, 0.6, 50);
    W.hintZone({ at: [45, -23, 3.5] }, 'Two ways over the river: <b>Joseph\'s bridge</b>, or hop the <b>stepping stones</b> past the treasure rock.');
    // the east bank
    W.campfire(62, -18); W.tent(63.5, -24, '#c8784a', -PI / 2, 0.9);
    W.breakable('sack', 59, -3); W.breakable('pot', 60, -32); W.breakable('amphora', 64.5, -34); W.breakable('basketp', 59.5, -36);
    W.studLine(60.5, -2, 60.5, -38, 12);
    W.checkpoint(-12, 44, 0); W.checkpoint(-20, 61, 0);

    /* =============== A4. The switchback terraces (x 57..80, z -40..-74, heights 0, 2, 4) =============== */
    W.cliff(57, -40, 80, -52, 0, GRASS, { side: ROCK, grass: 16 });
    W.cliff(57, -52, 80, -62, 2, GRASS, { side: ROCK, grass: 14 });
    W.cliff(57, -62, 80, -74, 4, GRASS, { side: ROCK, grass: 14 });
    W.steps(75, -46, 75, -55, 0, 2, 2.6, '#a88f66');
    W.steps(61, -57, 61, -66, 2, 4, 2.6, '#a88f66');
    W.olive(70, -44); W.olive(64, -48, 0, 0.8); W.olive(78, -58, 2); W.olive(68, -71, 4, 1.2); W.rock(78.5, -45, 1.1, { solid: true });
    W.breakable('pot', 66, -45); W.breakable('hay', 71, -50); W.breakable('sack', 67, -55, { y: 2 }); W.breakable('fruit', 71, -59, { y: 2 }); W.breakable('basketp', 74, -71.5, { y: 4 });
    W.studLine(60, -45, 72, -45, 6); W.studLine(73, -57, 64, -57, 5, 2); W.studLine(64, -68, 75, -68, 6, 4);
    // a fallen tree blocks the steps up to the top terrace
    const log = W.deco(new T.CylinderGeometry(0.45, 0.55, 5, 10), '#6a4a2a', 61, 2.5, -59.5); log.rotation.z = PI / 2;
    const leaves = W.deco(new T.SphereGeometry(1.4, 8, 6), '#5a7a3a', 64, 2.9, -59.5);
    const logBlock = W.blocker(61, -59.5, 5, 1.4, 3, 2);
    W.task(61, 2, -55.4, 'joseph', { label: 'Press <b>{power}</b> to saw the fallen tree into firewood', value: 600, fn: () => {
      logBlock.on = false; W.root.remove(log); W.root.remove(leaves);
      W.debris(new T.Vector3(61, 3, -59.5), ['#6a4a2a', '#8a6a40', '#5a7a3a'], 18, 1.2); X.sfx('break');
      G.message('Joseph cuts the tree into neat logs. "Someone will be glad of this firewood tonight!"', 2.8);
    } });
    // a high lookout rock on the top terrace (double jump from the boulder)
    W.cliff(73, -65, 77, -69, 5.8, ROCK, { side: ROCK }); W.cliff(76, -70, 80, -74, 7.8, ROCK, { side: ROCK });
    W.studRing(78, -72, 1.1, 6, 7.8, 100);
    W.checkpoint(-46, 68, 0); W.checkpoint(-56, 70, 2); W.checkpoint(-68, 66, 4);
    W.hintZone({ at: [64, -68, 4], y: 4 }, 'There it is: <b>Bethlehem</b>, over the gully to the west! Cross the plank bridge.');
    // BRANCH: the gully trail. From the bottom terrace a ledge runs west, a stone hop drops into the gully below the
    // plank bridge, and steps climb up to the overlook. (The terraces and the plank are still the main way.)
    W.cliff(50, -44, 57, -49, 0, GRASS, { side: ROCK, grass: 6 });
    W.stones([[48.4, -50.6, 0.9]], -0.4);
    W.cliff(44, -52, 50, -74, -0.8, '#9a9a6a', { side: ROCK, grass: 10 });
    W.steps(49.4, -71.2, 44.1, -71.2, -0.8, 4, 2.4, '#a88f66');
    W.palm(55.5, -45.2, 0, 3.6); W.rock(45, -55, 0.9, { y: -0.8, solid: true }); W.bush(49, -62, -0.8);
    W.breakable('pot', 45.2, -60, { y: -0.8 }); W.breakable('basketp', 48.8, -57, { y: -0.8 }); W.breakable('amphora', 45, -66, { y: -0.8, heart: true });
    W.studLine(56, -46.5, 51, -46.5, 4); W.studLine(47, -53.5, 47, -68, 7, -0.8, 25);
    W.checkpoint(-60, 47, -0.8);
    W.hintZone({ at: [60, -47, 4] }, 'Two ways on to Bethlehem: up the <b>terraces</b> and over the high plank, or the <b>gully trail</b> down below it.');

    /* =============== A5. Over the gully to the Bethlehem overlook (x 24..57, z -62..-74) =============== */
    W.plank(57, -68, 44, -68, 4, 1.8);
    W.cliff(32, -62, 44, -74, 4, GRASS, { side: ROCK, grass: 10 });
    W.steps(33, -68, 23, -68, 4, 0, 3, '#c8b088');
    W.olive(37, -64, 4, 0.9); W.bush(42, -72, 4); W.breakable('pot', 36, -72, { y: 4 }); W.breakable('amphora', 41, -63.5, { y: 4 });
    W.studLine(55, -68, 34, -68, 9, 4, 50);
    W.checkpoint(-68, 38, 4);
    // BRANCH: the rooftop way into town. A high plank from the overlook to a tall house, then roof to roof along the
    // south row of houses (built below), and a plank down onto the Olive Tree inn's terrace.
    W.plank(32.2, -63.25, 23.4, -63.25, 4, 1.6);
    W.house(21, -63.25, 5, 3.5, 4, '#d8c4a0', { face: -1, plant: false });
    W.studLine(31, -63.25, 24, -63.25, 5, 4, 25);
    W.hintZone({ at: [35, -64, 3.5], y: 4 }, 'Two ways into town: down the <b>steps</b> and through the streets, or along the <b>plank</b> and over the rooftops!');

    /* =============== B. Bethlehem (x -30..24, z -50..-110), the census, three inns =============== */
    W.cliff(-30, -50, 24, -110, 0, TOWN, { side: '#b8a07a' });
    // the north edge has a low wall (the stable is below it) with a gate that opens later; the east and west ends of that edge stay open
    W.box(-15.75, 0, -109.5, 16.5, 1.2, 1, '#c8aa80'); W.box(2.75, 0, -109.5, 10.5, 1.2, 1, '#c8aa80');
    W.door('stableGate', -4, -109.5, 3, 2, { d: 1, color: '#5a3a1a' });
    // houses along the south side and around the square
    [[-24, -54, 6, 6, 4.2], [-15, -53.5, 7, 5, 3.4], [-6, -54, 6, 6, 5], [3, -53.5, 6, 5, 3.6], [12, -54, 6, 6, 4.4]].forEach(h => W.house(h[0], h[1], h[2], h[3], h[4], null, { face: 'z', awning: Math.random() < 0.5 ? X.pick(['#c84a3a', '#3a6ab8', '#e8c040']) : null }));
    W.house(20, -58, 5, 5, 3.2, '#d8c09a', { face: -1 });
    // the rooftop route over the south row (roof tops: 4, 3.2, 4.4, 3.6 with a crate, 5, 3.4, 4.2), then a plank to the inn terrace
    W.box(0.75, 3.6, -53.5, 1.4, 0.8, 1.4, '#8a6a40');
    W.plank(-24, -57, -24, -66.2, 4.2, 1.6);
    W.studLine(20, -59, 20, -56, 2, 3.2, 25); W.studLine(14, -54, 10, -54, 3, 4.4, 25); W.studLine(5, -53.5, 2.5, -53.5, 2, 3.6, 25);
    W.studLine(-4, -54, -8, -54, 3, 5, 25); W.studLine(-12.5, -53.5, -17.5, -53.5, 3, 3.4, 25); W.studLine(-24, -58, -24, -65, 5, 4.2, 25);
    W.breakable('pot', 13.8, -55.8, { y: 4.4 }); W.breakable('basketp', -7.8, -52.6, { y: 5 }); W.breakable('amphora', -25.6, -55.6, { y: 4.2, heart: true });
    W.house(16, -102, 6, 7, 3.6, '#c8b090', { face: -1, awning: '#5a9a4a', stairs: true });
    W.well(-2, -86); W.olive(2.5, -76, 0, 0.9); W.olive(-12, -100, 0, 0.8); W.palm(10, -88);
    W.stall(-14, -64, '#c84a3a', 0); W.stall(-6, -64, '#3a6ab8', 0); W.stall(6, -66, '#e8c040', 0);
    W.bunting(-18, 8, 3.4, -70, 18);
    W.animal('camel', 8, -76, { rot: 0.6 }); W.animal('sheep', 6, -98, { wander: 2 }); W.animal('goat', -9, -92, { wander: 1.5 }); W.animal('dove', 0, -80, { fly: true, y: 5 });
    [['villager', -10, -72, 0.3], ['villager2', 4, -73, -0.5], ['villager3', -4, -93, 2.6], ['child', 8, -84, -1], ['servant', -12, -78, 1.2], ['villager', 12, -94, -2.2]].forEach((n, i) => W.npc(n[0], n[1], 0, n[2], n[3], { key: 'crowd' + i }));
    for (let i = 0; i < 12; i++) W.breakable(pickPot(), rnd(-12, 22), rnd(-58, -106));
    W.studRing(-2, -86, 3, 12); W.studLine(22, -68, 0, -68, 9); W.studLine(-11, -70, -11, -104, 10);
    // the census table, right by the way into town
    W.box(14, 0, -80, 3, 0.9, 1.4, '#8a6a40'); W.deco(new T.BoxGeometry(0.8, 0.04, 0.6), '#efe4c4', 13.6, 0.93, -80);
    W.npc('herald', 14, 0, -81.6, 0, { key: 'official' });
    W.npc('soldier', 11.4, 0, -82, 0.3, { key: 'guardA' }); W.npc('soldier', 16.8, 0, -82, -0.3, { key: 'guardB' });
    ['villager3', 'villager2', 'villager'].forEach((c, i) => W.npc(c, 14 + (i - 1) * 1.2, 0, -77.5 + i * 0.3, PI, { key: 'queue' + i }));
    W.checkpoint(-70, 18, 0);
    W.cineZone({ at: [19, -70, 6], lines: [
      { narr: 'By the time they reached Bethlehem, the sun was going down. The little town was packed with people who had come to be counted.' },
      { who: 'herald', text: 'Next! Name, family, and the town of your fathers. Quickly now, the whole Roman Empire is waiting.' },
      { who: 'joseph', text: 'Joseph, son of Jacob, of the house and family of King David. And this is Mary, who is to be my wife.' },
      { who: 'herald', text: '"Of the house of David." Hmm. You and half of this town. There. You are counted.' },
      { who: 'herald', text: 'A word of advice? Find somewhere to sleep, fast. Every inn in Bethlehem is filling up.' },
      { who: 'mary', text: 'Joseph... I think the baby is coming soon. Very soon.' }
    ], theme: DUSK, goal: 'Find a room! <b>Knock on the doors of the three inns</b> (stand in the glowing circle and press <b>{power}</b>). One is up on a terrace, one is across a narrow plank to the west.' });

    // three inns, in any order
    const INNS = 'inns'; W.link(INNS).needs = 3;
    const sign = (x, y, z, rot, col) => { const s = W.deco(new T.BoxGeometry(1.4, 0.6, 0.08), col, x, y, z); s.rotation.y = rot || 0; };
    // inn 1: on the square
    W.house(-4, -102, 8, 6, 4, '#d8c4a0', { face: 'z' }); sign(-4, 2.6, -98.9, 0, '#c84a3a');
    W.lampStand(-7, -98, 0);
    W.task(-4, 0, -97.4, null, { id: INNS, label: 'Press <b>{power}</b> to knock on the door of The Sleepy Camel inn', value: 300, fn: () => G.cine([
      { fn: () => X.sfx('knock'), who: 'villager2', text: 'Full! Every bed, every corner and every inch of floor. Half of King David\'s family came home for the census!' },
      { who: 'joseph', text: 'Thank you anyway. God bless you.' }
    ]) });
    // inn 2: up on the terrace (top 3), reached by steps
    W.cliff(-30, -66, -14, -92, 3, '#c8aa80', { side: '#b8a07a', base: 0 });
    W.steps(-7, -81, -14, -81, 0, 3, 2.4, '#c8aa80');
    W.house(-25, -77, 6, 8, 3.6, '#e0cca8', { face: 1, y: 3 }); sign(-21.9, 5.3, -77, PI / 2, '#3a6ab8');
    W.lampStand(-20.5, -73, 3); W.olive(-16, -90, 3, 0.8);
    W.breakable('pot', -16, -68, { y: 3 }); W.breakable('amphora', -16.5, -69.5, { y: 3 });
    W.task(-20.6, 3, -77, null, { id: INNS, label: 'Press <b>{power}</b> to knock on the door of The Olive Tree inn', value: 300, fn: () => G.cine([
      { fn: () => X.sfx('knock'), who: 'villager3', text: 'No room, sorry! I\'ve even got guests sleeping up on my roof.' },
      { who: 'mary', text: '(Mary sighs, and holds on to Joseph\'s arm.)' }
    ]) });
    W.studLine(-15.5, -70, -15.5, -90, 7, 3, 50);
    // treasure 2: on top of a tall tower on the terrace: build the steps up
    W.box(-26.5, 3, -87, 3, 6, 3, '#d8c4a0');
    W.build(-19, -87, () => { W.box(-22.4, 3, -87, 1.4, 1.2, 1.8, '#c8a878'); W.box(-23.8, 3, -87, 1.4, 2.4, 1.8, '#c8a878'); W.box(-24.6, 3, -88.6, 1.8, 3.6, 1.4, '#c8a878'); W.box(-24.6, 3, -90, 1.8, 4.8, 1.4, '#c8a878'); }, { y: 3, value: 500 });
    W.artifact(-26.5, 9, -87, 1);
    W.hintZone({ at: [-19, -87, 3], y: 3 }, 'Something shiny on top of the tower! Hold <b>{use}</b> by the pile of bricks to <b>build</b> a way up.');
    // inn 3: across a narrow plank to a ledge on the west side
    W.plank(-30, -98, -36, -98, 0, 1.3);
    W.cliff(-48, -86, -36, -108, 0, TOWN, { side: '#b8a07a' });
    W.house(-43.5, -98, 6, 9, 4, '#d8c09a', { face: 1 }); sign(-40.4, 2.8, -98, PI / 2, '#e8c040');
    W.lampStand(-39.5, -93.5); W.olive(-38.5, -106.5, 0, 0.8); W.breakable('woodpile', -38, -88); W.breakable('hay', -46, -106.5);
    W.npc('innkeeper', -39.4, 0, -95.8, PI / 2, { key: 'innNpc' });
    W.task(-39.2, 0, -98.2, null, { id: INNS, label: 'Press <b>{power}</b> to knock on the door of The House of Bread inn', value: 300, fn: () => G.cine([
      { fn: () => X.sfx('knock'), who: 'innkeeper', text: 'Oh dear, oh dear. I\'m so sorry, friends. There is no room left in the inn. Not one bed.' },
      { who: 'innkeeper', text: '(He looks at Mary for a long moment, and scratches his head.) Let me think...' }
    ]) });
    W.studLine(-31, -98, -35, -98, 3, 0, 100);
    W.checkpoint(-98, -42, 0);
    // all three inns tried: the innkeeper comes running
    W.cineZone({ area: [-60, -40, 30, -112], needs: INNS, pre: () => W.removeNpc('innNpc'), lines: [
      { who: 'innkeeper', text: 'Wait! Wait! I know there\'s no room in the inn... but I can\'t let you sleep out in the street.' },
      { who: 'innkeeper', text: 'Down below the town, in the hillside, there\'s a stable where my animals sleep. It\'s not much, but it\'s warm and dry and quiet.' },
      { who: 'joseph', text: 'Thank you, friend. That is more than enough.' },
      { who: 'innkeeper', text: 'It\'s dark down there. I\'ll come and light the lamps for you. I\'ll open the north gate!' }
    ], post: () => { G.setParty(['mary', 'joseph', 'innkeeper']); W.trigger('stableGate'); },
    goal: 'Go through the <b>north gate</b> and down to the stable. The <b>Innkeeper</b> can light lamps: face one and press <b>{power}</b>.' });

    /* =============== C. The stable below the town (ledge x -22..6, z -110..-128, top -3) =============== */
    W.cliff(-22, -110, 6, -128, -3, '#a8906a', { side: ROCK });
    W.steps(-4, -107, -4, -115, 0, -3, 2.4, '#a88f66');
    stableAt(W, -12, -3, -121, { w: 8, d: 6 });
    W.manger(-12, -121.5, { y: -3 });
    W.animal('ox', -14.6, -120.2, { rot: 0.4, y: -3 }); W.animal('sheep', -9.2, -119.6, { rot: -0.6, y: -3 });
    W.animal('donkey', -3, -124, { rot: PI * 0.8, y: -3 });
    W.rock(4, -126, 1.2, { y: -3, solid: true }); W.olive(2, -113, -3, 0.8); W.bush(-20, -126, -3);
    W.breakable('hay', -18.5, -114, { y: -3 }); W.breakable('hay', 2.5, -118, { y: -3 }); W.breakable('basketp', -19.5, -116.5, { y: -3 });
    // three lamps to light
    const LAMPS = 'stableLamps'; W.link(LAMPS).needs = 3;
    W.target(-1.6, -1.7, -116.4, LAMPS, { style: 'lamp' });
    W.target(-7.4, -1.7, -117.4, LAMPS, { style: 'lamp' });
    W.target(-16.6, -1.7, -117.6, LAMPS, { style: 'lamp' });
    W.on(LAMPS, () => { const l = new T.PointLight(0xffc070, 1.3, 14); l.position.set(-12, 0.4, -120); W.root.add(l); G.message('The stable glows warm and golden. Now the old manger needs mending...', 3); });
    W.task(-12, -3, -119.3, 'joseph', { id: 'manger', needs: LAMPS, label: 'Press <b>{power}</b> to mend the old manger and fill it with clean hay', value: 1000, fn: () => {
      W.popIn(() => W.box(-12, -2.45, -121.5, 1.0, 0.2, 0.45, '#f2d870', { solid: false }));
    } });
    W.studLine(-4, -111, -4, -114.5, 3, -1.5, 50); W.studLine(-6, -114, -20, -114, 7, -3);
    W.checkpoint(-114, -4, -3);
    // the birth of Jesus
    W.on('manger', () => G.runScene({ lines: [
      { fn: () => { G.applyTheme(NIGHT); W.starfield(500); }, narr: 'And that night, in a stable in Bethlehem, among the animals, Mary\'s baby was born.' },
      { fn: () => { W.npc('baby', -12, -2.25, -121.5, 0, { key: 'babyJesus', anim: { lie: true } }); W.heavenLight(-12, -121.5, -3, 1.1); X.sfx('choir'); }, narr: 'She wrapped him snugly in strips of cloth and laid him in the manger, because there was no room for them in the inn.' },
      { who: 'mary', text: 'Hello, little one. Your name is Jesus, just as the angel said.' },
      { who: 'joseph', text: 'Immanuel. God with us. Right here, in a stable.' },
      { who: 'innkeeper', text: '(The Innkeeper wipes a tear from his eye.) A king, born in my stable. Who would have believed it?' },
      { fn: () => W.bigStar(-12, 26, -121, 1.2, { beam: true }), narr: 'Above Bethlehem, the night sky was very still, and very bright.' },
      { narr: 'Not far away, out in the fields, some shepherds were keeping watch over their flocks by night...' }
    ], to: [-121, 0, -9], theme: NIGHT, party: ['asher', 'ezra'], post: () => W.trigger('born') }));

    /* =============== D. The shepherds' fields at night (x -160..-90, z 0..-90) =============== */
    const FIELD = '#8a9a5a';
    W.cliff(-136, 0, -104, -35, 0, FIELD, { side: ROCK, grass: 50 });            // F0 the meadow with the campfire
    W.campfire(-121, -18, { reach: 10 }); W.tent(-129, -6, '#e8dcc0', 0.5); W.tent(-112, -4, '#c8784a', -0.4, 0.9);
    W.olive(-133, -29); W.olive(-107, -32, 0, 1.1); W.rock(-133, -2, 1, { solid: true }); W.bush(-114, -28); W.bush(-125, -32);
    W.fence(-134, -12, -134, -24); W.fence(-134, -24, -128, -24);
    for (let i = 0; i < 5; i++) W.animal('sheep', -130 + rnd(-2, 2), -18 + rnd(-4, 4), { rot: rnd(0, 6) });
    W.breakable('sack', -116, -10); W.breakable('basketp', -126, -13); W.breakable('woodpile', -117, -23);
    W.studRing(-121, -18, 3, 12, 0, 20);
    W.checkpoint(-12, -121, 0);
    W.cineZone({ at: [-121, -14, 9], needs: 'born', lines: [
      { who: 'ezra', text: 'Another quiet night, Asher. Stars overhead, sheep asleep. Nothing ever happens out here.' },
      { who: 'asher', text: 'Ezra... why is the sky getting brighter? It isn\'t morning yet!' },
      { fn: () => { W.heavenLight(-121, -24, 0, 3); W.npc('angel', -121, 3, -24, 0, { key: 'bigAngel', anim: { glide: true } }); X.sfx('choir'); G.shake = 0.4; }, narr: 'Suddenly an angel of the Lord stood before them, and the glory of the Lord shone all around them. They were terrified!' },
      { who: 'angel', text: 'Do not be afraid! I bring you good news that will cause great joy for all the people.' },
      { who: 'angel', text: 'Today in the town of David a Savior has been born to you. He is the Messiah, the Lord!' },
      { who: 'angel', text: 'This will be a sign to you: you will find a baby wrapped in cloths and lying in a manger.' },
      { fn: () => { for (let i = 0; i < 14; i++) W.npc('angel', -121 + Math.cos(i / 14 * PI * 2) * rnd(6, 11), rnd(5, 9), -26 - Math.abs(Math.sin(i / 14 * PI * 2)) * rnd(3, 8), rnd(-0.5, 0.5), { key: 'host' + i, anim: { glide: true } }); X.sfx('choir'); }, narr: 'Then suddenly a great company of the heavenly host appeared with the angel, praising God:' },
      { who: 'angel', text: '"Glory to God in the highest heaven, and on earth peace to those on whom his favor rests!"' },
      { fn: () => { for (let i = 0; i < 14; i++) W.removeNpc('host' + i, true); }, who: 'asher', text: 'Ezra! Did you see that? Did you HEAR that?' },
      { who: 'ezra', text: 'I did. Let us go to Bethlehem and see this thing that has happened, which the Lord has told us about!' }
    ], post: () => { W.removeNpc('bigAngel', true); G.setParty(['asher', 'ezra', 'angel']); W.trigger('angelSeen'); } });

    // Big Moment: gather the flock (6 sheep; one of them is stuck in a thorn bush)
    const FLOCK = 'flock';
    W.moment({ at: [-121, -16, 16], needsDone: 'angelSeen', name: 'Gather the Flock', id: FLOCK, needs: 6,
      lines: [
        { who: 'ezra', text: 'Oh no. All that light frightened the sheep. They\'ve run off all over the hills!' },
        { who: 'asher', text: 'We can\'t leave them out here alone. Let\'s gather them up quickly, and then run to Bethlehem!' },
        { who: 'angel', text: 'I will help you. I can glide to places where shepherds cannot climb.' }
      ], msg: 'Find <b>6 lost sheep</b>: on the ledges, across the gaps and down in the hollow. Switch with <b>{swap}</b>: Asher hooks rings, Ezra is gentle, the Angel glides.',
      onDone: () => G.runScene({ lines: [
        { who: 'asher', text: 'Six! That\'s every last one of them, safe in the fold.' },
        { who: 'ezra', text: 'Then off to Bethlehem! Look for a baby, lying in a manger.' }
      ], to: [-6, -3, -113.5], theme: NIGHT, party: ['asher', 'ezra', 'mary', 'joseph', 'innkeeper'], post: () => {
        W.npc('mary', -10.6, -3, -120.6, -0.3, { key: 'mNpc', anim: { kneel: true } }); W.npc('joseph', -13.6, -3, -120.2, 0.4, { key: 'jNpc' });
        G.cine([
          { narr: 'So the shepherds hurried off and found Mary and Joseph, and the baby, who was lying in the manger. Just as the angel said.' },
          { who: 'ezra', text: '(The old shepherd kneels down in the straw.) An angel told us to come. A Savior has been born... and he is right here.' },
          { who: 'asher', text: 'He\'s so small. Is he really the Lord?' },
          { who: 'mary', text: 'He is. God keeps his promises, Asher. Even when they come wrapped up in a manger.' },
          { narr: 'The shepherds told everyone what the angel had said about this child. And all who heard it were amazed.' }
        ], () => { W.trigger('visited'); G.message('Walk to the <b>golden pad</b> to finish the level.', 3); });
      } })
    });
    // 1: in the hollow below the meadow (steps down to the east ledge), wandering
    W.cliff(-104, -18, -90, -42, -3, FIELD, { side: ROCK, grass: 16 });
    W.steps(-108, -27, -100, -27, 0, -3, 2.4, '#9a8a6a');
    W.collect('sheep', -96, -33, FLOCK, { y: -3, wander: 2.2, msg: 'Found one grazing in the hollow!' });
    W.olive(-93, -21, -3); W.bush(-101, -40, -3); W.breakable('basketp', -92, -40, { y: -3 });
    W.studLine(-98, -20, -98, -31, 4, -3);
    // 2: stuck in a thorn bush at the meadow's edge: Ezra is gentle enough to free it
    const thorn = W.animal('sheep', -107.5, -3, { rot: 2.4 });
    [[-106.8, -2.4], [-108.2, -3.6], [-107, -3.9], [-108.4, -2.1]].forEach(p => W.deco(new T.DodecahedronGeometry(0.55, 0), '#4a5a2a', p[0], 0.45, p[1]));
    W.task(-110.5, 0, -5, 'ezra', { id: FLOCK, label: 'Press <b>{power}</b> to gently free the sheep from the thorns', value: 500, fn: () => {
      W.slideTo(thorn.g, -128, -16, 2.2, PI); X.sfx('baa'); G.message('"Easy, little one... there!" The sheep trots back to the fold.', 2.6);
    } });
    // 3: on the north terraces: steps up to the middle terrace, then Asher pulls down a rope ladder to the top
    W.cliff(-136, -35, -116, -50, 2.5, FIELD, { side: ROCK, grass: 14 });            // F2 (top 2.5)
    W.steps(-127, -31, -127, -39, 0, 2.5, 2.4, '#9a8a6a');
    W.cliff(-152, -45, -131, -66, 5, FIELD, { side: ROCK, grass: 14 });             // F3 (top 5)
    W.ring(-131.5, 6.4, -47.5, 'ladder', { who: 'asher' });
    W.on('ladder', () => W.popIn(() => { W.steps(-123, -47.5, -131.5, -47.5, 2.5, 5, 2, '#8a6a40'); X.sfx('chain'); }));
    W.hintZone({ at: [-125, -44, 4], y: 2.5 }, 'A <b>golden ring</b> up on the cliff! <b>Asher</b> can hook it with his crook: press <b>{power}</b> near it.');
    W.collect('sheep', -143, -57, FLOCK, { y: 5, msg: 'This one climbed all the way to the top!' });
    W.olive(-148, -50, 5); W.olive(-135, -63, 5, 0.8); W.breakable('sack', -140, -49, { y: 5 }); W.breakable('pot', -149, -62, { y: 5 });
    W.studLine(-134, -55, -150, -55, 7, 5, 50); W.studLine(-118, -42, -134, -42, 7, 2.5);
    W.checkpoint(-42, -126, 2.5); W.checkpoint(-55, -140, 5);
    // 4: on an island across a wide gap from the top terrace (only a glider makes it). A log bridge drops back down after.
    W.cliff(-151, -76, -139, -88, 3.5, FIELD, { side: ROCK, grass: 8 });
    W.hintIcon(-145, 7.4, -66, 'angel');
    W.collect('sheep', -145, -82, FLOCK, { y: 3.5, msg: 'Stranded on the island! The Angel lowers a log bridge for the way back.', onGet: () => W.popIn(() => W.plank(-145, -76, -145, -66, 3.5, 1.6)) });
    W.studLine(-145, -67.5, -145, -75, 4, 5.5, 100);
    W.olive(-149, -86, 3.5, 0.8);
    // 5: out along a narrow rail-less ridge to the west, on a little knoll
    W.plank(-136, -15, -151, -15, 0, 1.3);
    W.cliff(-159, -8, -151, -22, 0, FIELD, { side: ROCK, grass: 8 });
    W.collect('sheep', -155, -15, FLOCK, { msg: 'Found you, out on the knoll! How did you get across that?' });
    W.studLine(-137, -15, -150, -15, 7, 0, 50); W.olive(-156, -20, 0, 0.8);
    // 6: up on the high crag, reached by a rising platform from the hollow
    W.cliff(-104, -56, -90, -68, 4, FIELD, { side: ROCK, grass: 8 });
    W.mover(-97, -43.6, -97, -54.4, -3, 3, 3, { y2: 4, period: 7, color: '#8a6a40' });
    W.collect('sheep', -97, -63, FLOCK, { y: 4, msg: 'Up on the crag! Come down, you silly sheep.' });
    W.hintZone({ at: [-97, -38, 4], y: -3 }, 'Ride the <b>moving platform</b> up to the crag. Mind the edge!');
    W.studLine(-93, -58, -102, -66, 5, 4, 50);
    // treasure 3: on top of the tall rock pillar next to the crag (double jump from the crag)
    W.cliff(-109.5, -59, -106.5, -62, 6.6, ROCK, { side: ROCK });
    W.artifact(-108, 6.6, -60.5, 2);
    W.checkpoint(-30, -98, -3); W.checkpoint(-60, -97, 4);

    /* =============== set dressing: travellers, townsfolk, animals and carts all along the way =============== */
    // A1 the hilltop camp: another family on the road, a cart, a goat and a sheep
    W.tent(-8, -4.5, '#8a5a8a', PI / 2, 0.8);
    W.npc('villager2', -5.4, 0, -5.6, -2.2, { key: 'campMum' }); W.npc('child', -4.2, 0, -7, 0.9, { key: 'campKid', anim: { cheer: true } });
    propAt(W, 'cart', -9.6, 0, 1.2, PI / 2, { solid: [1.2, 0.8, 1.6] }); propAt(W, 'hay', 4.6, 0, 6.9, 0.4);
    W.animal('goat', 6, 8.2, { wander: 1.2 }); W.animal('sheep', 3.5, -10.5, { wander: 1 });
    // A2 a traveller resting at the east end of the cliff road, and a goat up on the high path
    W.npc('villager3', 39, 0, -5.5, -2.4, { key: 'roadMan' }); propAt(W, 'sacks', 39.2, 0, -7, 0);
    W.animal('goat', 34, -18, { y: 2.5, rot: 2 });
    // A3 the ford: a family waiting on the west bank, travellers round the fire on the east bank, a camel and a free donkey
    propAt(W, 'cart', 42, 0, -20, 0, { solid: [1.6, 0.8, 1.2] });
    W.npc('villager3', 42.4, 0, -26.4, 1.4, { key: 'fordDad' }); W.npc('child', 43.7, 0, -27.6, -0.6, { key: 'fordKid' });
    W.animal('sheep', 44.5, -35, { wander: 0.8 });
    W.npc('servant', 63.6, 0, -16.8, -2.2, { key: 'fireA' }); W.npc('villager', 61.1, 0, -16.4, 2.5, { key: 'fireB' });
    W.animal('camel', 64, -11, { rot: PI }); W.animal('donkey', 63.5, -29.5, { wander: 1.2 });
    propAt(W, 'crates', 64.5, 0, -3, 0, { solid: [1.4, 1, 1.4] }); propAt(W, 'barrel', 63, 0, -3.4, 0);
    // A4 the terraces: a shepherd and his sheep at the bottom, a goat in the middle, a camp fire at the top
    W.npc('villager2', 66.5, 0, -51, 0.6, { key: 'terraceShepherd' });
    W.animal('sheep', 64.5, -49.5, { wander: 1 }); W.animal('sheep', 68.5, -48.5, { wander: 1.2 }); W.animal('sheep', 70, -51, { rot: 1 });
    W.animal('goat', 77, -60.5, { y: 2, rot: -2 });
    W.campfire(64.5, -72, { y: 4 }); W.npc('villager3', 63.2, 4, -70.9, 2.3, { key: 'terraceCamp' });
    W.animal('donkey', 70, -65.5, { y: 4, wander: 1 });
    // A5 the overlook: a bench under the olive tree, looking out at Bethlehem
    propAt(W, 'bench', 38.5, 4, -65.2, PI / 2);
    // B Bethlehem: two more stalls, chatting neighbours, a sheep pen, and a camel caravan by the east edge
    W.stall(15, -61.5, '#5a9a4a', 0); W.stall(-18, -60, '#8a3a8a', 0);
    [['villager2', -2.2, -78, 0.9], ['villager3', -0.8, -79.2, -2.2], ['servant', 8, -104, 1], ['child', 9.3, -103, -2.1], ['villager', 18, -60, PI]].forEach((n, i) => W.npc(n[0], n[1], 0, n[2], n[3], { key: 'town' + i }));
    W.fence(-22, -100, -16, -100); W.fence(-16, -100, -16, -106); W.fence(-22, -106, -16, -106); W.fence(-22, -100, -22, -103);
    W.animal('sheep', -19.5, -102.5, { wander: 0.8 }); W.animal('sheep', -18, -104.5, { rot: 2 }); propAt(W, 'trough', -20.5, 0, -105.3, 0);
    W.animal('camel', 20.5, -90, { rot: PI }); W.animal('donkey', 20, -95, { wander: 1 });
    propAt(W, 'cart', 20.5, 0, -85.5, PI / 2, { solid: [1.2, 0.8, 1.6] }); propAt(W, 'scene', 6, 0, -70, 0.3);
    W.rugMat(8, -92, 3, 2);
    // C by the stable: a sheep, a goat and a water trough
    W.animal('sheep', -19, -122.5, { y: -3, wander: 0.8 }); W.animal('goat', -0.5, -127, { y: -3, rot: 2.6 });
    propAt(W, 'trough', -18.5, -3, -119.6, PI / 2);
    // D the fields: a second camp fire with two more shepherds, a donkey, goats and a cart (no extra sheep, so the lost ones stand out)
    W.campfire(-112, -15); W.npc('villager', -110.7, 0, -14, -2.2, { key: 'shepA' }); W.npc('servant', -113.4, 0, -16.2, 0.9, { key: 'shepB' });
    W.animal('donkey', -119, -31, { wander: 1.2 }); W.animal('goat', -118, -8, { wander: 1 }); W.animal('goat', -120, -38.5, { y: 2.5, wander: 0.8 });
    propAt(W, 'cart', -107, 0, -11, PI / 2, { solid: [1.2, 0.8, 1.6] });
    W.olive(-119, -47, 2.5, 0.8); W.olive(-102, -21, -3, 0.7);

    // the end: back at the stable
    W.exitPad(2, -121.5, { y: -3, needs: 'visited' });
    return { start: [0, 0, 4], theme: AFTERNOON };
  }
};
})(window.XB);

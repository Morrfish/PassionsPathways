/* Bricks of Bethlehem, Level 4: The Boy in the Temple (Luke 2:41-52, Matthew 3:1-4:11, John 1:29).
   Four big areas, each built in its own part of the map:
   A. Jerusalem at Passover (around x 0, z 0): a hub with 3 branches in any order (the market terrace to the west,
      the lower city rooftops to the east, the pool below the Temple steps) to find 3 clues.
   B. The Temple Mount (z -40 .. -100, top y 5): Solomon's Porch with a walkable roof, the raised Court of Women,
      an east ledge over the Kidron Valley, a tower across a gap on a moving platform. Big Moment: 4 scrolls + an answer.
   C. The Jordan River (z -150 .. -260): high west bank, low beaches, stepping stones, a reed terrace. Big Moment: prepare the way,
      then the baptism of Jesus (Jesus joins).
   D. The wilderness (x -42 .. -128): rocky plateaus over deep drops, a plank, a moving platform, the three temptations
      (the Temple pinnacle is a small separate place at x 130) and a climb to the mountain top.
   Branching routes (all rejoin; the plain way is always there):
   1. the pool: hop the stepping stones, or walk the old aqueduct beam high over the water from the lower city (anyone);
   2. the Royal Porch tower: ride the moving platform, or walk the porch roof and down the old stair (anyone);
   3. the Jordan: the stepping stones, a high rope bridge from the east terrace to the high west bank (anyone), or Andrew
      hooks the ring to pull the old ford bridge across at the south end;
   4. the gorge: glide straight across, or hop the low stepping stones to the south;
   5. to the stony plateau: the plank past the cracked rock, or a mighty leap onto the tall rock and a high plank;
   6. the mountain: the rising platform and a mighty leap, or the goat trail round the north face.
   Set dressing (end of build): Passover crowds, worshippers, a lamb pen, tents, carts and animals; only wild goats and acacias
   in the wilderness, where Jesus is alone. The pool and the Jordan riverbed are under water (falling in splashes you back). */
(function (X) {
'use strict';
const T = THREE, PI = Math.PI;
const FEAST = { sky: '#90c4ee', fog: '#c4dcee', fogNear: 40, fogFar: 110, hemi: 0.95, hemiSky: '#fff4e0', hemiGround: '#8a6a4a', sun: '#fff0d0', sunI: 1.1 };
const RIVER = { sky: '#9ed0e8', fog: '#cfe4e0', fogNear: 40, fogFar: 110, hemi: 1.0, hemiSky: '#f4fff0', hemiGround: '#6a7a4a', sun: '#fff4d8', sunI: 1.05 };
const DESERT = { sky: '#e8b07a', fog: '#e0b890', fogNear: 40, fogFar: 115, hemi: 0.9, hemiSky: '#ffe0b8', hemiGround: '#8a5a3a', sun: '#ffcc90', sunI: 1.1 };
const DUSK = { sky: '#6a4a7a', fog: '#8a6a7a', fogNear: 30, fogFar: 90, hemi: 0.75, hemiSky: '#ffc8a0', hemiGround: '#4a3a4a', sun: '#ffb080', sunI: 0.8 };

// one of the shared props (js/props.js X.PROPS) as a single mesh, standing at height y; o.solid = [w, h, d] makes it solid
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

// a tent that can stand on raised ground (W.tent always puts its solid at y = 0)
function tentAt(W, x, y, z, color, rot) {
  rot = rot || 0;
  const m = W.deco(new T.ConeGeometry(2, 2.4, 4), color, x, y + 1.2, z); m.rotation.y = rot + PI / 4;
  W.deco(new T.BoxGeometry(0.8, 1.2, 0.06), '#2a1a10', x + Math.sin(rot) * 1.05, y + 0.6, z + Math.cos(rot) * 1.05).rotation.y = rot;
  W.addSolid(x - 1.2, y, z - 1.2, x + 1.2, y + 1.8, z + 1.2);
}

// build decorative-only scenery (no collision) with its bottom raised by dy
function lifted(W, dy, fn) {
  const n = W.root.children.length;
  fn();
  for (let i = n; i < W.root.children.length; i++) W.root.children[i].position.y += dy;
}

// water: uses W.water, or a stand-in if the engine's W.water was wiped by W.reset (it sets W.water = null)
function water(W, x1, z1, x2, z2, y, o) {
  if (typeof W.water === 'function') return W.water(x1, z1, x2, z2, y, o);
  o = o || {};
  const w = Math.abs(x2 - x1), d = Math.abs(z2 - z1);
  const m = new T.Mesh(new T.PlaneGeometry(w, d, Math.max(1, Math.round(w / 2)), Math.max(1, Math.round(d / 2))), new T.MeshPhongMaterial({ color: o.color || 0x3a7ab8, transparent: true, opacity: 0.78, shininess: 90, specular: 0x88aacc, depthWrite: false }));
  m.rotation.x = -PI / 2; m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); W.root.add(m);
  const s = W.addSolid(Math.min(x1, x2), y - 1, Math.min(z1, z2), Math.max(x1, x2), y, Math.max(z1, z2), m); s.only = a => a.def && a.def.ability === 'all';
  const base = m.geometry.attributes.position.array.slice();
  const wa = { mesh: m, y, min: s.min, max: s.max, solid: s, rough: 0, base };
  if (!W.waters || W.waters.levelRoot !== W.root) { W.waters = []; W.waters.levelRoot = W.root; }
  W.waters.push(wa);
  W.updaters.push(() => { const pa = m.geometry.attributes.position, t = X.G.t; for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(t * 2 + base[i * 3] * 0.6 + base[i * 3 + 1] * 0.4) * 0.08); pa.needsUpdate = true; });
  return wa;
}

// background hills along a line (from x1,z1 to x2,z2), for places where a full ring would poke into the level
function hillLine(W, x1, z1, x2, z2, n, colors, trees) {
  for (let i = 0; i < n; i++) {
    const k = n === 1 ? 0.5 : i / (n - 1), x = X.lerp(x1, x2, k) + X.rnd(-3, 3), z = X.lerp(z1, z2, k) + X.rnd(-3, 3), r = X.rnd(9, 15);
    const m = W.deco(new T.SphereGeometry(r, 12, 8, 0, PI * 2, 0, PI / 2), X.pick(colors), x, -6, z);
    m.scale.y = X.rnd(0.35, 0.6); m.castShadow = false;
    if (trees && Math.random() < 0.5) W.olive(x, z, -6 + r * 0.3, 1.2);
  }
}

X.LEVELS[3] = {
  name: 'The Boy in the Temple', place: 'Jerusalem, the Jordan River and the wilderness',
  party: ['mary', 'joseph', 'boyjesus', 'baptist', 'andrew', 'jesus'], startParty: ['mary', 'joseph'], joins: ['boyjesus', 'baptist', 'andrew', 'jesus'],
  artifacts: ['A Passover Cup', 'A Scroll of the Prophet Isaiah', 'A Desert Lily'],
  goal: 'Find out where Jesus went: ask around Jerusalem. Press {swap} to switch between Mary and Joseph.',
  verse: '"Didn\'t you know I had to be in my Father\'s house?"<b>Luke 2:49</b>',
  intro: [
    { narr: 'Every year, Mary and Joseph went up to Jerusalem for the Feast of the Passover. When Jesus was twelve years old, they went up as usual.' },
    { narr: 'When the feast was over, they started for home with a big crowd of family and friends. They thought Jesus was somewhere in the group.' },
    { narr: 'But after a whole day of walking, they couldn\'t find him anywhere!' },
    { who: 'mary', text: 'Joseph, he isn\'t with your brothers, or with my cousins. Nobody has seen him since Jerusalem!' },
    { who: 'joseph', text: 'Then we go back to Jerusalem, right now. We will search every street until we find him.' }
  ],
  outro: [
    { narr: 'After this, Jesus went all over Galilee, teaching and sharing the good news.' },
    { who: 'jesus', text: 'Turn back to God, for the kingdom of heaven is near!' },
    { narr: 'And one day, walking beside the Sea of Galilee, he saw some fishermen casting their nets into the water...' }
  ],
  build(W, G) {
    const pickPot = () => X.pick(['pot', 'pot', 'amphora', 'basketp', 'sack', 'fruit']);
    const STONE = '#d6c49a', STONE2 = '#c8b48a', WHITE = '#ece2c8';

    /* =================================================================================
       A. JERUSALEM AT PASSOVER: a hub with three branches (any order)
       ================================================================================= */
    W.valley(-120, 60, 120, -160, -13, '#8a8a62');
    W.ringScenery(0, -45, 78, 90, { colors: ['#b8a878', '#a8a070', '#c0b088'] });
    // the main plaza
    W.slab(-12, 14, 12, -34, 0, STONE);
    W.rugMat(0, 2, 4, 3, '#8a3a3a');
    // houses closing the south side (behind the start)
    [-9, -3.5, 3.5, 9].forEach((x, i) => W.house(x, 16.5, 5, 5, 3 + (i % 2) * 1.5, null, { face: 'z' }));
    W.well(-4, -10);
    W.stall(5, -8, '#c84a3a', -PI / 2); W.stall(-6, 4, '#3a6ab8', PI / 2);
    W.bunting(-11, 11, 4.5, -2, 14); W.bunting(-11, 11, 4.5, -20, 14);
    [[-8, 9], [7, 10], [9, -16], [-9, -24], [3, -27], [-2, -20]].forEach(p => W.breakable(pickPot(), p[0], p[1]));
    W.animal('sheep', 7, 3, { wander: 1.5 }); W.animal('sheep', 8.5, 5, { wander: 1.2 }); W.animal('donkey', -9, -14, { rot: PI / 2 });
    [['villager', -3, -4, 0.5], ['villager2', 3.5, -18, -2.5], ['villager3', -7, -28, 1], ['child', 2, -12, 2]].forEach((n, i) => W.npc(n[0], n[1], 0, n[2], n[3], { key: 'crowd' + i }));
    W.studLine(0, 4, 0, -30, 12); W.studRing(-4, -10, 2.4, 10);
    W.checkpoint(4, 0, 0);
    W.hintZone(5, 'Swing the camera: <b>Z / C</b> or the right stick. There are three ways to go: the <b>market</b> (west), the <b>rooftops</b> (east) and the <b>pool</b> (northeast).');

    const CLUES = 'clues';
    W.moment({ at: [0, 2, 8], name: 'Search Jerusalem', id: CLUES, needs: 3,
      lines: [
        { who: 'mary', text: 'Jerusalem is so crowded at Passover. Where would a twelve-year-old boy go?' },
        { who: 'joseph', text: 'Let\'s ask around: the market up on the terrace, the houses in the lower city, the old pool by the Temple steps.' }
      ],
      msg: 'Find <b>3 clues</b>: ask at the <b>market</b> (west), on the <b>rooftops</b> (east) and at the <b>pool</b> (northeast).',
      onDone: () => {
        G.cine([
          { who: 'mary', text: '"Where the teachers sit"... "a scroll under his arm"... "his Father\'s house"...' },
          { who: 'joseph', text: 'The Temple! Of course! He has been at the Temple all along!' },
          { narr: 'The Temple gate at the top of the great stairs swings open.', fn: () => W.trigger('templeGate') }
        ], () => G.message('Climb the <b>great stairs</b> to the Temple (north).', 3.5));
      } });

    // ---- West branch: the market terrace (top 3) and an upper balcony (top 6), open edge on the far west ----
    W.cliff(-34, 2, -12, -30, 3, STONE2, { side: '#a89270' });
    W.cliff(-34, -18, -24, -30, 6, STONE2, { side: '#a89270' });
    W.steps(-5, -7, -12, -7, 0, 3, 3, STONE2);
    W.steps(-29, -10, -29, -18, 3, 6, 3, STONE2);
    W.stall(-16, -2, '#e8c040', 0, { y: 3 }); W.stall(-21, -2, '#5a9a4a', 0, { y: 3 }); W.stall(-26, -2, '#c84a3a', 0, { y: 3 });
    W.stall(-16, -14, '#3a6ab8', PI, { y: 3 });
    [[-14, -6], [-19, -9], [-23, -12], [-31, -6], [-32, -3], [-18, -26], [-14, -22]].forEach(p => W.breakable(pickPot(), p[0], p[1], { y: 3 }));
    W.npc('villager2', -21, 3, -3.6, 0, { key: 'merchant' });
    // the merchant's broken cart: Joseph fixes it, and the merchant remembers the boy
    W.box(-21, 3, -9, 2.4, 0.5, 1.4, '#8a6a40', { solid: false });
    W.deco(new T.CylinderGeometry(0.5, 0.5, 0.15, 12), '#6a4a2a', -22.3, 3.4, -8.2).rotation.x = PI / 2;
    W.task(-21, 3, -10.8, 'joseph', { id: CLUES, label: 'Press <b>{power}</b> to fix the merchant\'s broken cart', value: 500, fn: () => {
      W.popIn(() => { W.deco(new T.CylinderGeometry(0.5, 0.5, 0.15, 12), '#8a6a40', -19.7, 3.4, -9.8).rotation.x = PI / 2; });
      G.cine([
        { who: 'villager2', text: 'Good as new! Thank you, friend. A boy from Nazareth? Hmm...' },
        { who: 'villager2', text: 'Yes! A boy came by yesterday. He didn\'t buy a thing. He only asked me where the teachers of the Law sit.' },
        { who: 'joseph', text: 'That\'s our boy. That\'s one clue.' }
      ]);
    } });
    // up on the balcony: a lamb right at the edge
    W.npc('child', -31, 6, -22, 0.6, { key: 'balconyKid' });
    W.animal('sheep', -33, -27, { rot: -PI / 2, y: 6, scale: 0.7 });
    W.task(-31, 6, -25.5, 'mary', { label: 'Press <b>{power}</b> to gently lead the little lamb back from the edge', value: 600, fn: () => G.message('"Thank you!" says the little girl. "My Passover lamb almost fell!"', 2.6) });
    W.studLine(-29, -10, -29, -18, 5, 3.5); W.studLine(-26, -20, -26, -29, 5, 6.2, 25);
    W.olive(-33, 0, 3, 0.9); W.olive(-26, -28, 6, 0.8);
    W.checkpoint(-6, -18, 3);
    W.hintZone({ at: [-30, -8, 4], y: 3 }, 'Careful! The west side of the terrace is an <b>open edge</b>. Fall off and you lose a heart.');

    // ---- East branch: the lower city (top -2) and a rooftop climb to the high tower (treasure 1) ----
    W.cliff(12, 8, 38, -30, -2, '#c0ac84', { side: '#a08a68' });
    W.steps(9, -2, 16, -2, 0, -2, 3, STONE2);
    W.house(18, -6, 5, 5, 3, '#d8c4a0', { y: -2, face: 1 });
    W.house(23, -12, 5, 5, 5, '#c8b090', { y: -2, face: 'z' });
    W.house(29, -19, 5, 5, 7, '#e0cca8', { y: -2, face: -1 });
    W.house(34, -26, 3, 3, 9, '#d8c09a', { y: -2, face: 'z' });
    W.house(33, 2, 6, 5, 4, null, { y: -2, face: -1, awning: '#3a6ab8' }); W.house(20, 4, 5, 4, 3.5, null, { y: -2, face: 'z', awning: '#c84a3a' });
    // the broken ladder up to the first roof
    W.deco(new T.BoxGeometry(0.1, 1.6, 0.8), '#7a5a3a', 14.6, -1.4, -3.2).rotation.z = 1.2;
    W.task(14, -2, -1, 'joseph', { label: 'Press <b>{power}</b> to fix the broken ladder up to the roofs', value: 400, fn: () => W.popIn(() => W.steps(14, -0.5, 14, -8.2, -2, 1, 2.4, '#a07a4a')) });
    W.studLine(18, -5, 23, -12, 4, 1.2); W.studLine(23, -12, 29, -19, 4, 3.2); W.studLine(30, -20, 34, -26, 3, 5.2, 50);
    const a1 = W.artifact(34, 7, -26, 0);
    // the woman on the high roof saw the boy
    W.npc('villager3', 29.5, 5, -18, -PI / 2, { key: 'roofLady' });
    W.cineZone({ at: [29, -19, 2.6], y: 5, lines: [
      { who: 'villager3', text: 'Goodness, you climbed all the way up here? I can see the whole city from my roof.' },
      { who: 'villager3', text: 'A boy from Nazareth? Every morning I see a boy walk up to the Temple with a scroll under his arm. Every single morning!' },
      { who: 'mary', text: 'Thank you! That\'s another clue.' }
    ], post: () => W.trigger(CLUES) });
    [[16, 4], [22, -1], [27, -6], [36, -10], [15, -20], [20, -25], [26, -27], [36, -15]].forEach(p => W.breakable(pickPot(), p[0], p[1], { y: -2 }));
    W.studRing(26, -2, 2, 8, -2); W.studLine(14, -14, 14, -28, 6, -2);
    W.checkpoint(-6, 17, -2);
    W.hintZone({ at: [16, -4, 4], y: -2 }, '<b>Joseph</b> can fix the ladder. Then hop from roof to roof up to the high tower.');

    // ---- Northeast branch: the pool (top -4) with stepping stones across the water ----
    W.cliff(12, -30, 38, -36, -4, '#b8a47c', { side: '#988462' });
    W.cliff(12, -46, 38, -52, -4, '#b8a47c', { side: '#988462' });
    W.steps(25, -27, 25, -33, -2, -4, 3, '#b8a47c');
    W.slab(12, -36, 38, -46, -7, '#7a8a8a');
    water(W, 12, -36, 38, -46, -4.4, { color: 0x4a8ab8 });
    W.stones([[19, -38.5, 0.9], [22.5, -41, 0.9], [19.5, -43.6, 0.9]], -4, '#c0b090');
    W.stones([[30, -39], [33, -42.5]], -4, '#c0b090');
    W.colonnade(13, -46.5, -52, 3, { step: 2.5 });
    W.npc('villager3', 22, -4, -49, PI, { key: 'poolMan' });
    W.studLine(19, -38.5, 19.5, -43.6, 4, -3.6, 25); W.studLine(30, -39, 33, -42.5, 3, -3.6, 50);
    W.breakable('pot', 34, -49, { y: -4 }); W.breakable('basketp', 36, -48, { y: -4 }); W.breakable('amphora', 14.5, -33, { y: -4 });
    W.cineZone({ at: [22, -48.5, 2.6], y: -4, lines: [
      { who: 'villager3', text: 'A boy from Nazareth? Oh yes. He sat here with me. Nobody ever sits with me.' },
      { who: 'villager3', text: 'He told me God loves me. Then he said he had to go, because he must be in his Father\'s house.' },
      { who: 'joseph', text: 'His Father\'s house? Mary... that\'s the third clue.' }
    ], post: () => W.trigger(CLUES) });
    W.checkpoint(-33, 25, -4);
    // BRANCH 1: the old aqueduct beam, high over the pool from the lower city to the far side (anyone, no rails)
    W.plank(36.6, -30.2, 36.6, -46.2, -2, 1.3, '#b8a47c');
    [-38, -44].forEach(z => W.box(36.6, -7, z, 0.7, 4.7, 0.7, '#a89470', { solid: false }));
    W.studLine(36.6, -31.5, 36.6, -45, 7, -1.6, 25);
    W.breakable('amphora', 37, -50.5, { y: -4, heart: true });
    W.hintZone({ at: [34, -28.5, 3], y: -2 }, 'Two ways to the old pool: walk the <b>aqueduct beam</b> right over the water, or go down and hop the <b>stepping stones</b>.');
    W.hintZone({ at: [25, -34, 3], y: -4 }, 'Hop across the <b>stepping stones</b>. Falling in the pool costs a heart!');

    /* =================================================================================
       B. THE TEMPLE MOUNT (top 5)
       ================================================================================= */
    W.steps(0, -33.5, 0, -40, 0, 5, 6, WHITE);
    W.cliff(-26, -40, 26, -100, 5, '#e2d6b6', { side: '#b8a888' });
    W.crossWall(-40.5, 3.5, WHITE, 6, { half: 26, y: 5 });
    W.door('templeGate', 0, -40.5, 6, 3.5, { y: 5, d: 1, style: 'wall', color: '#c8a040' });
    W.checkpoint(-36, 0, 0);
    // the sanctuary (you can look, but not go in)
    lifted(W, 5, () => W.temple(0, -91, 0.85));
    W.blocker(0, -91, 15.5, 12.2, 12, 5);
    // Solomon's Porch along the west side, with a walkable roof (top 10)
    for (let z = -45; z >= -80; z -= 5) { W.box(-24, 5, z, 0.7, 4.4, 0.7, '#efe6d0'); W.box(-14, 5, z, 0.7, 4.4, 0.7, '#efe6d0'); }
    W.box(-19, 9.4, -62.5, 12, 0.6, 37, '#e8dcc0');
    W.steps(-5, -48, -13, -48, 5, 10, 2.4, WHITE);
    W.rugMat(-19, -63, 4, 6, '#3a5a9a', 5);
    [['teacher', -21, -60, PI / 2], ['teacher', -21.5, -63.5, PI / 2], ['teacher', -20.5, -67, PI / 2 + 0.3]].forEach((n, i) => W.npc(n[0], n[1], 5, n[2], n[3], { key: 'teacher' + i }));
    W.npc('boyjesus', -17.5, 5, -63.5, -PI / 2, { key: 'boyNpc' });
    // the Court of Women: a raised court (top 8.5) that Joseph builds stairs up to
    W.box(13, 5, -66, 14, 3.5, 16, WHITE);
    W.build(13, -54.5, () => W.steps(13, -55.2, 13, -58, 5, 8.5, 3, '#c8a878'), { y: 5, value: 400 });
    W.lampStand(8, -62, 8.5); W.lampStand(18, -62, 8.5); W.lampStand(8, -72, 8.5); W.lampStand(18, -72, 8.5);
    // the east ledge, down over the Kidron Valley (top 1.5), and steps back up
    W.cliff(26, -52, 31, -70, 1.5, '#c8b890', { side: '#a89878' });
    W.steps(28.5, -70, 28.5, -78.5, 1.5, 5, 5, '#c8b890');
    W.cliff(26, -78, 31, -82, 5, '#c8b890', { side: '#a89878' });
    W.stones([[33.6, -58, 0.8], [36.4, -61.5, 0.8], [39, -65, 0.8, 0.6]], 1.5, '#b0a080');
    const a2 = W.artifact(39, 2.1, -65, 1);
    W.studLine(27, -54, 30, -68, 6, 1.9);
    // the Royal Porch tower across a gap, reached by a moving platform
    W.cliff(-42, -43, -36, -51, 5, '#e2d6b6', { side: '#b8a888' });
    W.mover(-27.2, -47, -34.8, -47, 5, 2.4, 2.4, { period: 6, color: '#c8a060' });
    W.lampStand(-41, -44, 5); W.lampStand(-41, -50, 5);
    // BRANCH 2: along the porch roof and down an old stair to the tower (anyone), north of the moving platform's path
    W.plank(-22, -44.55, -31, -44.55, 10, 1.2, '#c8a060');
    W.steps(-31, -44.55, -36.1, -44.55, 10, 5, 1.2, '#e2d6b6');
    W.studLine(-24, -44.55, -30, -44.55, 5, 10.3, 25);
    W.hintZone({ at: [-12, -47, 3], y: 10 }, 'Two ways to the <b>Royal Porch tower</b>: ride the moving platform below, or walk the porch roof and take the <b>old stair</b> down.');
    // money tables and sacrifice sellers in the outer court
    W.breakable('moneytable', 6, -46, { y: 5 }); W.breakable('moneytable', 10, -48, { y: 5 });
    [[-8, -55], [-4, -76], [4, -78], [20, -45], [22, -80], [-10, -85], [-20, -88], [16, -88]].forEach(p => W.breakable(pickPot(), p[0], p[1], { y: 5 }));
    W.animal('dove', 18, -50, { fly: true, y: 8 }); W.animal('sheep', -6, -80, { y: 5, wander: 2 }); W.animal('ox', 20, -84, { y: 5, rot: 1 });
    W.studLine(-8, -44, 8, -44, 8, 5.4); W.studRing(0, -64, 3, 12, 5);
    W.checkpoint(-44, 0, 5);

    const TALK = 'templeTalk';
    const talk = W.moment({ name: 'Questions in the Temple', id: TALK, needs: 5,
      msg: 'Find the <b>4 lost scrolls</b> around the Temple courts, then let <b>young Jesus</b> answer the teachers.' });
    let scrolls = 0;
    const gotScroll = () => { scrolls++; if (scrolls === 4) { W.trigger('scrollsDone'); G.message('All four scrolls! Bring young <b>Jesus</b> back to the teachers on Solomon\'s Porch.', 3.5); } };
    W.collect('scroll', -22, -77, TALK, { y: 10, msg: 'A scroll on the porch roof: the Psalms!', onGet: gotScroll });
    W.collect('scroll', 29.5, -58, TALK, { y: 1.5, msg: 'A scroll down on the ledge: the book of Deuteronomy!', onGet: gotScroll });
    W.collect('scroll', 13, -70, TALK, { y: 8.5, msg: 'A scroll in the Court of Women: the book of Exodus!', onGet: gotScroll });
    W.collect('scroll', -39, -47, TALK, { y: 5, msg: 'A scroll on the Royal Porch: the prophet Isaiah!', onGet: gotScroll });
    W.task(-17.5, 5, -63.5, 'boyjesus', { id: TALK, needs: 'scrollsDone', label: 'Press <b>{power}</b> to read the scrolls and answer the teachers', value: 1000 });
    W.cineZone({ at: [0, -46, 4.5], y: 5, needs: 'templeGate', lines: [
      { narr: 'After three days of searching, they found him in the Temple courts.' },
      { narr: 'He was sitting among the teachers, listening to them and asking them questions.' },
      { who: 'teacher', text: 'Remarkable! Twelve years old, and he understands the Scriptures better than my students!' },
      { who: 'mary', text: '(There he is! Oh, thank God!)' },
      { who: 'teacher', text: 'Child, for our next question we need the scrolls. But the Passover crowds have carried them off all over the courts!' },
      { who: 'boyjesus', text: 'I\'ll find them. Mother, Joseph, will you help me?' }
    ], post: () => {
      W.removeNpc('boyNpc');
      G.setParty(['boyjesus', 'mary', 'joseph'], [-17.5, 5, -63.5]);
      const i = G.party.findIndex(m => m.id === 'boyjesus'); if (i >= 0) G.switchTo(i);
      talk.start();
    }, goal: 'Find the 4 scrolls: on the <b>porch roof</b>, the <b>east ledge</b>, the <b>Court of Women</b> and the <b>Royal Porch tower</b> across the gap.' });

    W.on(TALK, () => {
      G.runScene({ lines: [
        { narr: 'Everyone who heard him was amazed at his understanding and his answers.' },
        { who: 'teacher', text: 'Where did this boy learn all this? Who is his teacher?' },
        { who: 'mary', text: 'Son, why have you treated us like this? Your father and I have been searching for you everywhere. We were so worried!' },
        { who: 'boyjesus', text: 'Why were you searching for me? Didn\'t you know I had to be in my Father\'s house?' },
        { narr: 'They did not understand what he meant. But he went home to Nazareth with them, and he obeyed them.' },
        { narr: 'Mary treasured all these things in her heart. And Jesus grew in wisdom and in stature, and in favor with God and with people.' },
        { narr: 'Many years later, out in the wilderness by the Jordan River, a man dressed in camel\'s hair began to preach. It was John, the son of Zechariah and Elizabeth.' },
        { who: 'baptist', text: 'Turn back to God! Prepare the way for the Lord! Make straight paths for him!' }
      ], to: [12, 0, -164], theme: RIVER, party: ['baptist', 'andrew'],
      goal: 'Help the people come to the river. <b>John</b> uses water, <b>Andrew</b> hooks golden rings.' });
    });

    /* =================================================================================
       C. THE JORDAN RIVER (z -150 .. -260)
       ================================================================================= */
    W.valley(-60, -130, 60, -280, -13, '#7a8a5a');
    const GREEN = ['#8aa060', '#9aa86a', '#a8a070'];
    hillLine(W, 52, -145, 52, -265, 9, GREEN, true); hillLine(W, -15, -135, 45, -135, 5, GREEN, true); hillLine(W, -15, -278, 45, -278, 5, GREEN, true);
    W.slab(-4, -150, 4, -260, -3, '#6a7a6a');
    water(W, -4, -150, 4, -260, -0.5, { color: 0x4a90a8 });
    W.cliff(4, -150, 26, -260, 0, '#a8b070', { side: '#8a8a5a', grass: 50 });          // east bank
    W.cliff(18, -150, 32, -260, 2.6, '#b8b078', { side: '#9a9064' });                   // east terrace (open east edge)
    W.steps(14, -176, 18, -176, 0, 2.6, 3, '#b8b078');
    W.steps(14, -236, 18, -236, 0, 2.6, 3, '#b8b078');
    W.cliff(-8, -150, -4, -260, 0, '#d8c89a', { side: '#a89870' });                     // west beach
    W.cliff(-30, -150, -8, -260, 3.5, '#c0a878', { side: '#a08a60', grass: 30 });       // high west bank
    // reeds along the water
    for (let i = 0; i < 40; i++) { const side = i % 2 ? 1 : -1, z = -152 - i * 2.6 - X.rnd(0, 1.5); const m = W.deco(new T.CylinderGeometry(0.04, 0.05, X.rnd(1, 1.8), 5), '#6a8a3a', side * X.rnd(4.3, 5.2), 0.6, z); m.castShadow = false; }
    W.stones([[2.4, -190, 0.9], [0, -193, 0.9], [-2.4, -196, 0.9]], 0, '#b0a888');
    W.stones([[2.4, -228, 0.9], [0, -231, 0.9], [-2.4, -228, 0.9]], 0, '#b0a888');
    W.studLine(2.4, -190, -2.4, -196, 4, 0.4, 25); W.studLine(2.4, -228, -2.4, -228, 4, 0.4, 25);
    // the crowds coming to hear John
    [['villager', 10, -170, 2.5], ['villager2', 8, -184, 2], ['villager3', 12, -200, 2.4], ['child', 9, -202, 2.6], ['servant', 22, -190, -1.5], ['villager', 24, -210, -1.5], ['matthew', 11, -222, 2], ['villager2', -6, -236, -2]].forEach((n, i) => W.npc(n[0], n[1], n[0] === 'servant' || i === 5 ? 2.6 : 0, n[2], n[3], { key: 'jcrowd' + i }));
    lifted(W, 2.6, () => { W.tent(26, -168, '#c8a878', 0.3); W.tent(28, -222, '#a87a5a', -0.4); }); W.campfire(24, -180, { y: 2.6 });
    W.palm(28, -200, 2.6); W.palm(22, -246, 2.6); W.olive(-20, -170, 3.5); W.olive(-14, -246, 3.5); W.olive(16, -255);
    W.animal('camel', 28, -240, { y: 2.6, rot: PI / 2 }); W.animal('dove', 0, -215, { fly: true, y: 5 });
    [[8, -158], [20, -160], [7, -246], [24, -198], [29, -186], [-12, -160], [-24, -230], [-20, -252]].forEach((p, i) => W.breakable(pickPot(), p[0], p[1], { y: p[0] < -7 ? 3.5 : (p[0] >= 18 ? 2.6 : 0) }));
    W.studLine(12, -168, 12, -250, 18); W.studLine(25, -165, 25, -250, 14, 2.6);
    W.checkpoint(-160, 12, 0);

    const PREP = 'prepare';
    W.moment({ at: [12, -166, 6], name: 'Prepare the Way', id: PREP, needs: 4,
      lines: [
        { who: 'andrew', text: 'Teacher, so many people are coming to be baptized, but they can\'t all reach the water.' },
        { who: 'baptist', text: 'Then we prepare the way, Andrew! The prophet Isaiah said: "Every valley shall be filled in, and every mountain made low."' },
        { who: 'baptist', text: 'Help the people up on the high bank come down, and let\'s baptize everyone who is waiting by the river.' }
      ],
      msg: '<b>Andrew</b>: hook the ring on the high west bank. <b>John</b>: put out the thorn fire up there, and baptize the people on <b>both</b> beaches.' });
    // 1: Andrew hooks the ring on the high bank: a rope ladder drops down to the west beach
    W.ring(-8.6, 4.8, -213, PREP, { who: 'andrew' });
    let ladder = false;
    W.rings[W.rings.length - 1].onPull = () => {
      if (ladder) return; ladder = true;
      W.popIn(() => W.steps(-4.6, -213, -8.2, -213, 0, 3.5, 2.4, '#8a6a40'));
      G.message('A rope ladder drops down the bank! Now anyone can climb up.', 2.6);
      W.trigger(PREP);
    };
    // BRANCH 3a: Andrew can hook the ring on the far post to pull the old ford bridge across the south end of the river
    W.box(-4.9, 0, -250, 0.4, 1.4, 0.4, '#7a5a36', { solid: false });
    let ford = false;
    W.ring(-4.9, 1.8, -250, 'fordBridge', { who: 'andrew', onPull: () => {
      if (ford) return; ford = true;
      W.popIn(() => W.plank(4.2, -250, -4.2, -250, 0, 1.6));
      G.message('The old ford bridge slides across the river!', 2.4);
    } });
    W.studLine(3, -250, -3, -250, 4, 0.4, 25);
    // BRANCH 3b: a high rope bridge from the east terrace to the high west bank (anyone, no rails)
    W.steps(25, -156, 19.5, -156, 2.6, 3.5, 1.6, '#b8b078');
    W.plank(19.5, -156, -8.2, -156, 3.5, 1.4);
    W.studLine(16, -156, -6, -156, 10, 3.9, 25);
    W.breakable('basketp', -12, -154, { y: 3.5 }); W.breakable('amphora', -14, -152, { y: 3.5, heart: true });
    W.hintZone({ at: [9, -180, 3] }, 'Ways across the river: the <b>stepping stones</b>, the high <b>rope bridge</b> from the terrace up north, or <b>Andrew</b> can hook the old ford bridge down south.');
    // 2: the thorn fire up on the high bank, with a family waiting behind it
    const fire = W.flame(-25.5, -204, -10.5, -208, { y: 3.5, back: [-18, -201] });
    const out = fire.out;
    fire.out = () => { if (!fire.on) return; out(); W.trigger(PREP); G.message('The fire is out! The family can come down to the river now.', 2.6); };
    [['villager', -20, -213, 0], ['villager2', -18.5, -213.5, 0.3], ['child', -19.3, -214.5, 0]].forEach((n, i) => W.npc(n[0], n[1], 3.5, n[2], n[3], { key: 'family' + i }));
    // 3, 4: baptize the people waiting on each beach
    W.task(5.6, 0, -182, 'baptist', { id: PREP, label: 'Press <b>{power}</b> to baptize the people waiting by the river', value: 500, fn: () => G.message('"Turn back to God," John tells them. One by one, they go down into the water.', 2.8) });
    W.npc('villager3', 6.4, 0, -184, PI, { key: 'wait1' });
    W.task(-6, 0, -238, 'baptist', { id: PREP, label: 'Press <b>{power}</b> to baptize the people on the far beach', value: 500, fn: () => G.message('Even soldiers and tax collectors come to John to be baptized!', 2.8) });
    W.npc('soldier', -6.8, 0, -240.5, 0, { key: 'wait2' });
    W.hintZone({ at: [3, -188, 4] }, 'Hop across the <b>stepping stones</b> to the west beach. Don\'t fall in the river!');
    W.checkpoint(-200, -6, 0);

    // the baptism of Jesus
    W.cineZone({ pad: [6, -206, 0], needs: PREP, pre: () => {
      W.npc('jesus', 9.5, 0, -209, -2.3, { key: 'jesusNpc' });
    }, lines: [
      { narr: 'Then Jesus came from Galilee to the Jordan River, to be baptized by John.' },
      { who: 'baptist', text: 'Look! The Lamb of God, who takes away the sin of the world!' },
      { who: 'baptist', text: 'But I need to be baptized by you. Why do you come to me?' },
      { who: 'jesus', text: 'Let it be so now. It is right for us to do this, to do everything God wants.' },
      { fn: () => W.npc('jesus', 2.5, -0.9, -206, PI / 2, { key: 'jesusNpc' }), narr: 'So John baptized Jesus in the Jordan River.' },
      { fn: () => { W.npc('jesus', 2.5, 0, -206, PI / 2, { key: 'jesusNpc' }); W.heavenLight(2.5, -206, 0, 1.6); W.animal('dove', 2.5, -206, { fly: true, y: 4 }); X.sfx('choir'); },
        narr: 'As soon as Jesus came up out of the water, heaven was opened, and the Spirit of God came down like a dove and rested on him.' },
      { narr: 'And a voice from heaven said: "This is my beloved Son, with whom I am well pleased."' },
      { who: 'andrew', text: '(Andrew can hardly breathe.) Teacher... who is he?' },
      { who: 'baptist', text: 'He is the one I told you about. He must become greater, and I must become less.' },
      { narr: 'Then the Spirit led Jesus out into the wilderness. For forty days and forty nights he ate nothing at all.' }
    ], post: () => {
      W.removeNpc('jesusNpc', true);
      G.setParty(['jesus'], [6, 0, -206]);
      G.applyTheme(DESERT);
      W.trigger('baptized');
    }, goal: '<b>Jesus can do anything!</b> Press <b>{power}</b> and he does whatever is needed. Head <b>west</b> into the wilderness: glide over the gorge beyond the high bank.' });

    /* =================================================================================
       D. THE WILDERNESS (x -42 .. -128): plateaus over deep drops
       ================================================================================= */
    const ROCK = '#c8a070', ROCKS = '#a07850';
    W.valley(-150, -150, -30, -260, -13, '#a07a5a');
    const SAND = ['#c8986a', '#b8885a', '#d0a878'];
    hillLine(W, -160, -150, -160, -260, 8, SAND); hillLine(W, -140, -150, -45, -158, 7, SAND); hillLine(W, -140, -258, -45, -256, 7, SAND);
    W.hintIcon(-30, 6, -205, 'jesus');
    W.hintZone({ at: [-26, -205, 5], y: 3.5 }, 'A deep gorge! <b>Jesus</b> can jump and <b>hold {jump}</b> to glide across.');
    // BRANCH 4: the low way over the gorge on stepping stones, to the south
    W.stones([[-32.5, -226, 0.9, -0.9], [-35.6, -225.2, 0.9, -1.3], [-38.8, -226, 0.9, -1.1]], 3.5, '#b8906a');
    W.palm(-28, -228, 3.5, 4);
    W.studLine(-32.5, -226, -38.8, -226, 3, 2.9, 25);
    W.hintZone({ at: [-23, -222, 4], y: 3.5 }, 'Two ways over the gorge: <b>glide</b> straight across, or hop the low <b>stepping stones</b> to the south.');
    // W1: rocky flats (top 3)
    W.cliff(-62, -182, -42, -230, 3, ROCK, { side: ROCKS });
    for (let i = 0; i < 12; i++) W.rock(X.rnd(-60, -44), X.rnd(-228, -184), X.rnd(0.6, 1.3), { y: 3, solid: i % 3 === 0 });
    for (let i = 0; i < 10; i++) W.bush(X.rnd(-60, -44), X.rnd(-228, -184), 3, '#8a8a4a');
    W.studLine(-44, -205, -60, -205, 8, 3.4); W.studRing(-52, -190, 2, 8, 3);
    // BRANCH 5: a tall rock (a mighty leap up) with a high plank over to the stony plateau
    W.cliff(-62, -183, -56, -191, 6.5, '#c09068', { side: ROCKS });
    W.plank(-62, -189, -70, -189, 6.5, 1.4);
    W.steps(-70, -189, -74, -189, 6.5, 4.5, 1.4, ROCK);
    W.studRing(-59, -186, 1.5, 6, 6.5, 25); W.studLine(-63, -189, -69, -189, 4, 6.8, 25);
    W.breakable('pot', -60.5, -184.5, { y: 6.5, heart: true });
    W.hintZone({ at: [-53, -186, 3.5], y: 3 }, 'A tall rock! Press <b>{power}</b> with <b>Jesus</b> for a mighty leap up, then take the <b>high plank</b>. Or go round by the plank to the west.');
    W.checkpoint(-205, -48, 3);
    // a cracked rock wall at the plank: Jesus can move it
    W.cracked(-61.2, 3, -205, 1.4, 2.6, 3, { color: '#b89068', hp: 3, value: 400 });
    W.plank(-62, -205, -67.6, -205, 3, 1.6);
    W.studLine(-63, -205, -67, -205, 4, 3.3, 25);
    // W2: the stony plateau (top 4.5) where the first temptation happens
    W.cliff(-90, -188, -70, -222, 4.5, ROCK, { side: ROCKS });
    W.steps(-67.6, -205, -70, -205, 3, 4.5, 1.6, ROCK);
    for (let i = 0; i < 18; i++) W.deco(new T.SphereGeometry(X.rnd(0.25, 0.45), 7, 5), X.pick(['#d8b888', '#c8a878', '#e0c898']), X.rnd(-88, -72), 4.7, X.rnd(-220, -190)).scale.y = 0.6;
    W.studRing(-80, -196, 2.5, 10, 4.5); W.studLine(-74, -218, -88, -218, 7, 4.9);
    W.checkpoint(-205, -76, 4.5);
    W.cineZone({ at: [-80, -205, 3.5], y: 4.5, needs: 'baptized', pre: () => W.npc('tempter', -83, 4.5, -208, 0.8, { key: 'tempter' }), lines: [
      { narr: 'After forty days and forty nights, Jesus was very hungry. Then the Tempter came to him.' },
      { who: 'tempter', text: 'If you are the Son of God, tell these stones to become bread.' },
      { who: 'jesus', text: 'It is written: "People do not live on bread alone, but on every word that comes from the mouth of God."' },
      { narr: 'Then the Tempter took Jesus to the holy city, Jerusalem.', fn: () => W.removeNpc('tempter', true) }
    ], to: [130, 16, -199.5], theme: DUSK, post: () => W.trigger('tempt1') });

    // the pinnacle of the Temple (a separate little place)
    W.slab(110, -180, 150, -225, 0, STONE);
    lifted(W, 0, () => W.temple(130, -214, 1));
    W.box(130, 0, -200, 4, 16, 4, WHITE);
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; W.house(130 + Math.cos(a) * 17, -200 + Math.sin(a) * 17, 5, 5, X.rnd(3, 6), null, { face: 'z', solid: false }); }
    W.cineZone({ at: [130, -200, 3], y: 16, needs: 'tempt1', pre: () => W.npc('tempter', 131.2, 16, -201.2, -0.6, { key: 'tempter' }), lines: [
      { narr: 'The Tempter had Jesus stand on the very highest point of the Temple, high above the city.' },
      { who: 'tempter', text: 'If you are the Son of God, throw yourself down! For it is written: "He will command his angels, and they will catch you."' },
      { who: 'jesus', text: 'It is also written: "Do not put the Lord your God to the test."' },
      { narr: 'Then the Tempter took Jesus away again, out to a very high mountain in the wilderness.', fn: () => W.removeNpc('tempter', true) }
    ], to: [-84, 4.5, -214], theme: DESERT, post: () => { W.trigger('tempt2'); },
    goal: 'Climb the <b>high mountain</b> to the west. Cross the gap on the moving platform, then climb up.' });

    // W3: the very high mountain: foot (4.5), shelf (7.5), ledge (11), summit (14)
    W.mover(-91.4, -205, -98.6, -205, 4.5, 2.4, 2.4, { period: 5, color: '#a88050' });
    W.cliff(-128, -188, -100, -225, 4.5, ROCK, { side: ROCKS });
    W.cliff(-128, -190, -112, -210, 7.5, '#c09068', { side: ROCKS });
    W.steps(-105, -201, -112, -201, 4.5, 7.5, 2.4, '#c09068');
    W.cliff(-128, -190, -118, -200, 11, '#b88860', { side: ROCKS });
    W.mover(-115.5, -197, -115.5, -197, 7.5, 2.4, 2.4, { period: 4.5, y2: 11, color: '#a88050' });
    W.cliff(-128, -180, -121, -190, 14, '#b08058', { side: ROCKS });
    W.hintZone({ at: [-114, -200, 4], y: 7.5 }, 'Ride the rising platform, or press <b>{power}</b> with Jesus for a mighty jump!');
    for (let i = 0; i < 8; i++) W.rock(X.rnd(-126, -102), X.rnd(-224, -212), X.rnd(0.5, 1.1), { y: 4.5 });
    W.studLine(-100, -205, -126, -220, 10, 4.9); W.studLine(-113, -192, -126, -208, 6, 7.9); W.studLine(-119, -192, -127, -198, 4, 11.4, 50);
    W.checkpoint(-205, -104, 4.5); W.checkpoint(-200, -120, 7.5);
    // BRANCH 6: the goat trail round the north face, from the shelf to the summit (no leap needed)
    W.steps(-114, -190, -114, -185.5, 7.5, 10, 2, '#c09068');
    W.cliff(-121, -180, -110, -186, 10, '#b88860', { side: ROCKS });
    W.steps(-117, -183, -121.1, -183, 10, 14, 2.4, '#b08058');
    W.studLine(-114, -189, -114, -186, 3, 8.6); W.studLine(-111.5, -184, -116.5, -184, 4, 10.4, 25);
    W.breakable('basketp', -111, -181, { y: 10, heart: true });
    W.hintZone({ at: [-113, -192, 2.5], y: 7.5 }, 'Two ways to the top: the <b>rising platform</b> and a mighty leap, or the <b>goat trail</b> round the north side.');
    // treasure 3: out over the drop on stepping stones
    W.stones([[-108, -213.6, 0.9], [-104.5, -217.5, 0.9], [-101, -221, 0.9, 0.5]], 7.5, '#b89068');
    W.deco(new T.ConeGeometry(0.2, 0.5, 6), '#f6f0ff', -101, 8.3, -221);
    const a3 = W.artifact(-101, 8, -221, 2);
    // the kingdoms of the world, far below
    for (let i = 0; i < 14; i++) {
      const a = X.rnd(-1.2, 1.9), r = X.rnd(40, 60), x = -125 + Math.cos(a + PI) * r, z = -185 + Math.sin(a + PI) * r * 0.8;
      W.box(x, -12.5, z, X.rnd(2, 4), X.rnd(1.5, 4), X.rnd(2, 4), X.pick(['#e8c040', '#f0d070', '#e8e0c0']), { solid: false, cast: false });
      if (i % 3 === 0) W.deco(new T.ConeGeometry(1.4, 2.4, 4), '#e8c040', x, -8.5, z);
    }
    W.cineZone({ at: [-124.5, -185, 3], y: 14, needs: 'tempt2', pre: () => W.npc('tempter', -123, 14, -187.5, -0.6, { key: 'tempter' }), lines: [
      { narr: 'From the top of the mountain, the Tempter showed Jesus all the kingdoms of the world, and all their gold and glory.' },
      { who: 'tempter', text: 'All this I will give you, if you will bow down and worship me.' },
      { who: 'jesus', text: 'Away from me, Satan! For it is written: "Worship the Lord your God, and serve him only."' },
      { fn: () => { W.removeNpc('tempter', true); X.sfx('thunder'); }, narr: 'Then the devil left him.' },
      { fn: () => { W.heavenLight(-124.5, -184, 14, 2); W.npc('angel', -126.5, 14.3, -183.5, 0.6, { key: 'angel1', anim: { glide: true } }); W.npc('angel', -122.5, 14.3, -183.5, -0.6, { key: 'angel2', anim: { glide: true } }); X.sfx('choir'); },
        narr: 'And angels came and took care of him.' }
    ], post: () => W.trigger('temptDone') });
    W.exitPad(-124.5, -182, { needs: 'temptDone', y: 14 });


    /* =================================================================================
       set dressing: crowds, animals, carts and tents (kept clear of tasks, scrolls and paths)
       ================================================================================= */
    const CART = [1.4, 0.8, 1], CARTR = [1, 0.8, 1.4];
    // A the plaza: more Passover crowds, a camel by the great stairs, a goat
    W.npc('servant', 8, 0, -22, -2, { key: 'plazaA' }); W.npc('villager3', 6.8, 0, -23.2, 1, { key: 'plazaB' });
    W.npc('child', 9.5, 0, 6, -2.2, { key: 'plazaKid', anim: { cheer: true } });
    W.animal('camel', 9, -30.5, { rot: PI / 2 }); W.animal('goat', -10, -31, { rot: 0.6 });
    propAt(W, 'crates', -10.6, 0, 12.6, 0, { solid: [1.4, 1, 1.4] }); propAt(W, 'barrel', 10.8, 0, 12.8, 0); propAt(W, 'sacks', 11, 0, 11.2, 0.4);
    // the market terrace: shoppers at the stalls, a pack donkey, crates
    W.npc('villager3', -16, 3, 0.2, PI, { key: 'shopA' }); W.npc('child', -26, 3, 0.4, PI, { key: 'shopB' }); W.npc('villager', -19.5, 3, -13.4, 0.4, { key: 'shopC' });
    W.animal('donkey', -17.5, -21.5, { y: 3, rot: 0.4 }); propAt(W, 'crates', -32.5, 3, -14, 0.3, { solid: [1.4, 1, 1.4] }); propAt(W, 'jars', -32.8, 3, -11.8, 0);
    // the lower city: neighbours chatting, a goat, a cart
    W.npc('villager2', 30.5, -2, -8, -1.6, { key: 'lowA' }); W.npc('child', 29.2, -2, -9.4, 0.9, { key: 'lowB' });
    W.animal('goat', 17, -18, { y: -2, wander: 1 }); propAt(W, 'cart', 36.5, -2, -5.5, PI / 2, { solid: CARTR }); propAt(W, 'hay', 37, -2, -2.5, 0.3);
    // the pool: women with water jars on the near ledge
    W.npc('villager3', 18, -4, -34, PI, { key: 'poolA' }); W.npc('villager2', 19.4, -4, -33.2, -2.6, { key: 'poolB' }); propAt(W, 'jars', 20.8, -4, -34.2, 0);
    // B the Temple courts: worshippers before the sanctuary, a lamb pen and dove sellers, pilgrims chatting
    W.npc('villager3', -1.5, 5, -82.6, PI, { key: 'pray0' }); W.npc('villager2', 1.2, 5, -82.8, PI, { key: 'pray1' }); W.npc('servant', 10.5, 5, -83.5, PI + 0.4, { key: 'pray2' });
    W.fence(19, -89, 25, -89, { y: 5 }); W.fence(25, -89, 25, -96, { y: 5 }); W.fence(19, -96, 25, -96, { y: 5 }); W.fence(19, -92, 19, -96, { y: 5 });
    W.animal('sheep', 21.5, -92.5, { y: 5, wander: 0.8 }); W.animal('sheep', 23.2, -94.6, { y: 5, rot: 2 }); W.npc('villager', 17.6, 5, -93, PI / 2, { key: 'lambSeller' });
    propAt(W, 'crates', 4.5, 5, -51.5, 0.2); propAt(W, 'crates', 12.2, 5, -45.2, -0.3); W.npc('servant', 8, 5, -50.8, 0.6, { key: 'doveSeller' }); W.animal('dove', 5, -51.5, { fly: true, y: 6.6 });
    W.npc('villager2', -9, 5, -70, 1.2, { key: 'pilgA' }); W.npc('child', -7.8, 5, -71, -2, { key: 'pilgB' });
    W.npc('villager', 4, 5, -57.6, -0.4, { key: 'pilgC' }); W.npc('child', 3, 5, -58.6, 0.5, { key: 'pilgD' });
    W.lampStand(-10, -82, 5); W.lampStand(10, -79, 5);
    // C the Jordan: more people round the fire, tents on the terrace, a shepherd with sheep on the high bank, a free donkey and goats
    W.npc('villager3', 25.6, 2.6, -181.6, 2.3, { key: 'fireMan' });
    tentAt(W, 29.5, 2.6, -213, '#c8a878', -0.3); tentAt(W, 29.5, 2.6, -176, '#8a5a8a', 0.2);
    W.animal('donkey', 14, -224, { wander: 1.2 }); W.animal('goat', 26.5, -231, { y: 2.6, wander: 1 });
    W.npc('villager3', -18, 3.5, -172, 0.6, { key: 'bankShep' });
    W.animal('sheep', -16, -166, { y: 3.5, wander: 1.5 }); W.animal('sheep', -22, -177, { y: 3.5, wander: 1.2 }); W.animal('sheep', -13.5, -174, { y: 3.5, rot: 1 });
    tentAt(W, -22, 3.5, -243, '#a87a5a', 0.5); W.npc('servant', -19, 3.5, -241, -2.4, { key: 'bankCamp' });
    propAt(W, 'jars', 8.5, 0, -253, 0); propAt(W, 'net', 6.5, 0, -164, 0.5);
    // D the wilderness: wild goats on the rocks and a few thorny acacia trees (Jesus is alone out here)
    W.animal('goat', -48, -198, { y: 3, wander: 1 }); W.animal('goat', -57.5, -189, { y: 6.5, rot: 2.2 });
    W.animal('goat', -125, -205, { y: 7.5, wander: 0.8 }); W.animal('goat', -108, -222.5, { y: 4.5, rot: -0.8 }); W.animal('goat', -76, -219, { y: 4.5, wander: 0.8 });
    W.tree(-58, -196, 3, 'acacia'); W.tree(-46, -217, 3, 'acacia'); W.tree(-87, -194, 4.5, 'acacia'); W.tree(-104, -190, 4.5, 'acacia');

    return { start: [0, 0, 6], theme: FEAST };
  }
};
})(window.XB);

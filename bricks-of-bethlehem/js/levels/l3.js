/* Bricks of Bethlehem, Level 3: The Star in the East (Matthew 2:1-15).
   A. The desert mesas at dusk (a hub: read the stars from three high places)  ->  B. the canyon road (ledges, a rockslide, a dark
   bridge)  ->  C. Jerusalem and Herod's palace at night (sneak through the garden for a secret meeting)  ->  the ridge road  ->
   D. Bethlehem (a hub: find the three camels with the gifts, then worship the child)  ->  E. the flight to Egypt (Joseph and Mary).
   Coordinates: y is up. The level wanders over x as much as z; every big area is a plateau with real drop-offs.
   Branching routes (all rejoin, the plain walk is always there):
   1. the canyon road: the narrow ledge past the rockslide (Balthazar) or down the steps along the lower canyon floor (anyone);
   2. up to Jerusalem: the road stairs to the gate, or over the high rock by the oasis, up stepping stones and along the
      top of the city wall (anyone, jumps; studs and pots up there);
   3. Herod's garden: past the guards and the lookout, or Balthazar breaks a cracked stone at the west end of the garden wall
      and takes the servants' path behind the palms, up the back stair to the terrace (and a jump to the treasure tower);
   4. the dunes in the flight to Egypt: calm the donkey in the narrow pass (Mary), or climb the east dune and walk the top of
      the rocks (anyone).
   Set dressing (end of build): caravan folk, townsfolk, free-roaming animals, tents, carts and crates in every area, kept clear of
   the task circles, guard routes, lookouts, cutscene landing points and paths. */
(function (X) {
'use strict';
const T = THREE, PI = Math.PI;
const DUSK = { sky: '#d8905a', fog: '#c89070', fogNear: 40, fogFar: 120, hemi: 0.85, hemiSky: '#ffd8b0', hemiGround: '#6a4a3a', sun: '#ffc090', sunI: 0.95 };
const NIGHT = { sky: '#141c40', fog: '#18204a', fogNear: 34, fogFar: 95, hemi: 0.62, hemiSky: '#9aa8e8', hemiGround: '#3a2a1a', sun: '#c0caff', sunI: 0.5 };
const NILE = { sky: '#0e1a38', fog: '#16284a', fogNear: 34, fogFar: 100, hemi: 0.6, hemiSky: '#8ab0e0', hemiGround: '#3a3020', sun: '#b0c8ff', sunI: 0.5 };
const SAND = '#d8b878', SAND2 = '#c8a468', ROCK = '#b07a50', ROCK2 = '#9a6a48', STONE = '#d8c8a8', HEDGE = '#3a6a3a';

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

X.LEVELS[2] = {
  name: 'The Star in the East', place: 'From the East to Jerusalem, Bethlehem and Egypt', party: ['melchior', 'caspar', 'balthazar', 'mary', 'joseph'],
  startParty: ['melchior', 'caspar', 'balthazar'], joins: ['melchior', 'caspar', 'balthazar'],
  artifacts: ["Melchior's Star Chart", "Herod's Silver Cup", 'A Little Carved Camel'],
  goal: 'Follow the star! Climb the mesas and have <b>Melchior</b> read the stars at the glowing circles.',
  verse: '"When they saw the star, they were overjoyed. On coming to the house, they saw the child with his mother Mary, and they bowed down and worshiped him."<b>Matthew 2:10-11</b>',
  intro: [
    { narr: 'Far away in the East lived wise men who studied the stars. One night, they saw a brand new star rise in the sky.' },
    { who: 'melchior', text: 'Look! A star like no other. It means a new king has been born, the King of the Jews!' },
    { who: 'balthazar', text: 'Then we must go and worship him. I have packed gold, frankincense and myrrh: gifts fit for a king.' },
    { who: 'caspar', text: 'We have crossed half the desert already. But out here every dune looks the same. Which way now?' },
    { who: 'melchior', text: 'From up high I can read the stars. Let us climb the three high places around our camp, and the sky will show us the way.' }
  ],
  outro: [
    { narr: 'Joseph, Mary and Jesus stayed in Egypt, safe, until King Herod died.' },
    { narr: 'Then an angel came to Joseph in a dream again: "Get up, take the child and his mother and go back to the land of Israel."' },
    { narr: 'So they went home and settled in the little town of Nazareth. The prophet had said: "Out of Egypt I called my son."' },
    { who: 'mary', text: 'Look how he grows, Joseph. Every day a little taller, and a little wiser.' },
    { who: 'joseph', text: 'Soon he will be twelve. Old enough to come with us to Jerusalem for the Passover.' }
  ],
  build(W, G) {
    // a tent that can stand on raised ground
    const tentAt = (x, y, z, color, rot) => {
      const m = W.deco(new T.ConeGeometry(2, 2.4, 4), color, x, y + 1.2, z); m.rotation.y = (rot || 0) + PI / 4;
      W.deco(new T.BoxGeometry(0.8, 1.2, 0.06), '#2a1a10', x + Math.sin(rot || 0) * 1.05, y + 0.6, z + Math.cos(rot || 0) * 1.05).rotation.y = rot || 0;
      W.addSolid(x - 1.2, y, z - 1.2, x + 1.2, y + 1.8, z + 1.2);
    };
    W.valley(-140, 60, 140, -420, -13, '#a88a60');
    W.starfield(500);
    // the star: first it points west toward Jerusalem; after Herod it shines over the house in Bethlehem
    const star1 = W.bigStar(-60, 38, -200, 2.2, { light: false });
    const star2 = W.bigStar(44, 17, -142, 1.4, { beam: true }); star2.visible = false;

    /* =============== A. The desert mesas (a hub around the camp) =============== */
    // the camp plateau has a deep chasm in the middle of its north side
    W.cliff(-28, 10, 28, -20, 0, SAND, { side: ROCK });
    W.cliff(-28, -20, -8, -40, 0, SAND, { side: ROCK });
    W.cliff(14, -20, 28, -40, 0, SAND, { side: ROCK });
    W.ringScenery(0, -15, 46, 38, { colors: ['#d8b070', '#c8a060', '#e0c088'], trees: false, n: 24 });
    for (let i = 0; i < 6; i++) W.palm(X.pick([-1, 1]) * X.rnd(32, 40), X.rnd(-35, 5), -2, X.rnd(4, 6));
    // camp
    tentAt(-7, 0, 3, '#8a3aa8', 0.3); tentAt(7.5, 0, 4, '#2a6a5a', -0.3); tentAt(-1, 0, 7.5, '#a8402a', 0);
    W.campfire(2.5, -2);
    W.rugMat(-3, -1, 3, 2, '#7a2a8a');
    W.animal('camel', -10, -1, { rot: 0.4 }); W.animal('camel', 11, -2, { rot: -0.6 }); W.animal('camel', 10, 8, { rot: PI });
    ['sack', 'basketp', 'amphora', 'pot', 'sack', 'basketp'].forEach((t, i) => W.breakable(t, -14 + i * 1.3, 6 + (i % 2)));
    W.breakable('pot', 14, 1); W.breakable('sack', 15.4, 2.2); W.breakable('amphora', -14, -2);
    W.studRing(2.5, -2, 2.6, 10); W.studLine(-4, -6, 4, -6, 5);
    W.hintZone({ at: [0, 2, 5] }, 'Move: <b>{move}</b> &middot; Jump: <b>{jump}</b> (twice to double jump) &middot; Use: <b>{use}</b> &middot; Power: <b>{power}</b> &middot; Switch: <b>{swap}</b>');
    W.checkpoint(0, 0, 0);
    const READ = 'skyMap';
    const readStars = (x, y, z, text) => W.task(x, y, z, 'melchior', { id: READ, value: 500, label: 'Press <b>{power}</b> to read the stars from up here', fn: () => {
      X.sfx('chime'); W.sparkle(new T.Vector3(x, y + 2, z), 0xfff0a0, 20);
      const n = W.link(READ).count + 1;
      G.message(text + (n < 3 ? ` (${n} of 3)` : ''), 3);
    } });
    // east mesa (steps)
    W.cliff(12, -8, 24, -20, 4, '#c89a68', { side: ROCK2 });
    W.steps(5, -14, 12, -14, 0, 4, 2.4, '#c89a68');
    readStars(19, 4, -12, '"The star is no wandering planet. It moves toward the West."');
    W.studLine(14, -18, 22, -18, 5, 4); W.breakable('pot', 22.5, -9.5, { y: 4 });
    W.rock(26, -5, 1.4, { solid: true });
    // west mesa (Balthazar has to shift the boulder at the top of the steps)
    W.cliff(-24, -4, -12, -16, 4.5, '#c89a68', { side: ROCK2 });
    W.steps(-5, -10, -12, -10, 0, 4.5, 2.4, '#c89a68');
    W.cracked(-13.4, 4.5, -10, 2.4, 3.6, 6, { who: 'balthazar', value: 500 });
    readStars(-19, 4.5, -8, '"It shines brightest over the land of Judah, the land of King David!"');
    W.studRing(-19, -12, 2, 8, 4.5);
    W.hintZone({ at: [-6, -10, 4] }, 'A big boulder blocks the top of the steps. <b>Balthazar</b> is strong: switch to him with <b>{swap}</b> and press <b>{power}</b> next to it.');
    // north island in the chasm, reached by stepping stones (careful!)
    W.cliff(-3, -26, 9, -36, 3.5, '#c89a68', { side: ROCK2 });
    W.stones([[3, -21.8, 0.8, 1], [3, -24, 0.8, 2]], 0);
    readStars(3, 3.5, -31, '"And it leads to Jerusalem, the city of kings."');
    W.hintZone({ at: [3, -18, 3] }, 'Watch your step! If you fall off an edge you lose a heart and pop back where you were.');
    W.studLine(3, -21.8, 3, -24, 2, 1.6, 100);
    // treasure 1: up a chain of stepping stones off the island
    W.stones([[-6, -29, 0.8, 1], [-7, -33.5, 0.8, 2], [-5, -37.2, 1.1, 3]], 3.5);
    W.artifact(-5, 6.5, -37.2, 0);
    W.studLine(-6, -29, -7, -33.5, 3, 5.2);
    // the way on: a stone ferry across the north canyon starts moving once the stars are read
    const ferry = W.mover(-18, -41.8, -18, -50.2, 0, 3, 3, { on: false, period: 6, color: '#a88a60' });
    W.hintIcon(-18, 2.4, -38.5, 'melchior');
    W.on(READ, () => {
      G.runScene({ lines: [
        { who: 'melchior', text: 'I see it now! The star leads west, across the canyon, all the way to Jerusalem.' },
        { who: 'balthazar', text: 'Then that is where the new king must be. Where else would a king be born, but in the king\'s own city?' },
        { fn: () => { ferry.on = true; X.sfx('built'); }, who: 'caspar', text: 'Look, the old stone ferry over the canyon is moving! Ride it across, friends.' }
      ] });
    }, 3);
    W.studLine(-24, -24, -12, -36, 6); W.breakable('sack', -26, -38); W.breakable('basketp', -24.6, -38.6); W.breakable('pot', 26, -38);
    W.animal('camel', 22, -32, { rot: 2 });

    /* =============== B. The canyon road (dusk) =============== */
    W.cliff(-26, -52, -10, -62, 0, SAND2, { side: ROCK });
    W.checkpoint(-56, -18, 0);
    W.cliff(-42, -57, -26, -61, 0, SAND2, { side: ROCK });          // a narrow ledge with drops on both sides
    W.cracked(-32, 0, -59, 1.6, 3.6, 4.4, { who: 'balthazar', value: 600 });
    W.hintZone({ at: [-24, -59, 4] }, 'A rockslide! <b>Balthazar</b> can push the rocks out of the way.');
    W.cliff(-50, -61, -34, -76, 0, SAND2, { side: ROCK });
    W.ringScenery(-30, -78, 40, 34, { colors: ['#b07a50', '#a06a48', '#c08a60'], trees: false, n: 22, y: -8 });
    W.rock(-48, -64, 1.2, { solid: true }); W.rock(-36, -70, 0.9, { solid: true });
    W.animal('camel', -46, -70, { rot: 1.2 });
    ['pot', 'sack', 'basketp'].forEach((t, i) => W.breakable(t, -48.5, -66 - i * 1.3));
    W.studLine(-24, -59, -40, -59, 8); W.studRing(-42, -68, 2.2, 9);
    // BRANCH 1: the lower canyon floor (anyone): down the steps off the landing, along the floor, up into the plateau
    W.steps(-17, -62, -17, -66.5, 0, -2, 2.4, SAND2);
    W.cliff(-30, -66, -12, -75, -2, '#bc9460', { side: ROCK2 });
    W.steps(-30, -73.5, -34.2, -73.5, -2, 0, 2.4, SAND2);
    W.palm(-13.5, -60.5, 0, 3.6); W.palm(-13, -73.5, -2, 4);
    W.studLine(-17, -63, -17, -66, 3, -1); W.studLine(-18, -70, -29, -70, 8, -2, 25);
    W.breakable('pot', -14, -67.5, { y: -2 }); W.breakable('sack', -14, -72.5, { y: -2 }); W.breakable('amphora', -26, -74, { y: -2, heart: true });
    W.hintZone({ at: [-17, -56, 3.5] }, 'Two ways on: along the <b>narrow ledge</b> past the rockslide, or down the steps through the <b>lower canyon</b>.');
    W.checkpoint(-66, -42, 0);
    // the dark crossing: light the two braziers on the far side and you can see the old bridge
    W.cliff(-52, -83, -30, -98, 0, SAND2, { side: ROCK });
    W.target(-45, 1.2, -84.5, 'canyonLamps', { style: 'brazier', who: 'melchior' });
    W.target(-37, 1.2, -84.5, 'canyonLamps', { style: 'brazier', who: 'melchior', noHint: true });
    W.link('canyonLamps').needs = 2;
    W.hintZone({ at: [-41, -73, 4] }, 'It\'s too dark to cross! <b>Melchior</b> can light the two fire bowls on the other side: face them and press <b>{power}</b>.');
    W.on('canyonLamps', () => W.popIn(() => W.plank(-41, -76, -41, -83, 0, 1.8)));
    // the oasis
    for (let i = 0; i < 7; i++) W.palm(X.rnd(-50, -44) + (i % 2) * 12, X.rnd(-96, -87), 0, X.rnd(3.5, 5));
    W.box(-38, 0, -91, 5, 0.06, 3.5, '#3a7ab8', { solid: false, top: false, kind: 'shiny' });
    W.animal('camel', -34.5, -88.5, { rot: -1.4 }); W.animal('sheep', -48, -96, { wander: 2 });
    W.breakable('fruit', -50, -86); W.breakable('basketp', -50.5, -88); W.breakable('amphora', -33, -96);
    W.studLine(-41, -86, -41, -96, 6); W.studRing(-38, -91, 3.4, 12);
    W.checkpoint(-86, -41, 0);
    // a high rock off to the east, up floating steps (a stud stash)
    W.cliff(-26, -86, -20, -94, 3.5, '#c89a68', { side: ROCK2 });
    W.steps(-30, -90, -26, -90, 0, 3.5, 2, '#c89a68');
    W.studRing(-23, -90, 1.8, 10, 3.5, 100); W.breakable('pot', -23, -90, { y: 3.5 });
    // BRANCH 2: from the high rock, stepping stones climb to the top of the city wall (anyone, a few jumps)
    W.stones([[-23, -96.5, 0.8, 0.7], [-22, -99.5, 0.8, 1.5], [-22.5, -102.6, 0.8, 1.9]], 3.5, '#c89a68');
    W.box(-22.75, 4.6, -106.75, 21.5, 0.4, 1.5, STONE);          // the rampart walk inside the wall (people pass under it)
    W.palm(-21, -87.2, 3.5, 3.4);
    W.studLine(-23, -96.5, -22.5, -102.6, 3, 5.8, 25); W.studLine(-14, -106.2, -32, -106.2, 10, 5, 25);
    W.breakable('pot', -12.5, -106.5, { y: 5 }); W.breakable('amphora', -32.8, -106.5, { y: 5, heart: true });
    W.hintZone({ at: [-38, -95, 4] }, 'Two ways up to Jerusalem: the <b>road stairs</b> to the gate, or climb the <b>high rock</b> to the east and walk along the top of the city wall.');
    // up to Jerusalem
    W.steps(-41, -98, -41, -104, 0, 2, 3, STONE);

    /* =============== C. Jerusalem and Herod's palace (night) =============== */
    W.cliff(-68, -104, -10, -168, 2, '#c8b898', { side: '#a89878' });
    W.ringScenery(-39, -136, 46, 48, { colors: ['#8a8a6a', '#7a8a5a', '#9a9070'], n: 26, y: -8 });
    // city gate
    [-45, -35].forEach(x => W.box(x, 2, -105.5, 2, 5, 2, STONE));
    W.box(-40, 7, -105.5, 12, 1, 2, STONE, { solid: false });
    W.box(-56.5, 2, -105.5, 21, 3, 1, STONE); W.box(-22.5, 2, -105.5, 25, 3, 1, STONE);
    // city street
    [[-62, -112], [-62, -119], [-16, -111], [-16, -118]].forEach(p => W.house(p[0], p[1], 6, 6, X.rnd(3, 4.5), null, { y: 2, face: p[0] < -40 ? 1 : -1, lit: true, awning: X.pick(['#c84a3a', '#3a6ab8', '#e8c040']) }));
    W.stall(-52, -114, '#3a6ab8', PI / 2, { y: 2 }); W.stall(-27, -116, '#c84a3a', -PI / 2, { y: 2 });
    W.breakable('fruit', -50, -110, { y: 2 }); W.breakable('pot', -30, -110, { y: 2 }); W.breakable('basketp', -29, -120, { y: 2 }); W.breakable('sack', -52, -120, { y: 2 });
    W.lampPost(-46, -112, 2); W.lampPost(-34, -112, 2);
    W.studLine(-40, -107, -40, -121, 7, 2);
    W.npc('teacher', -36, 2, -114, -0.6, { key: 'teacher' }); W.npc('villager', -45, 2, -113, 0.6, { key: 'jvill' });
    W.checkpoint(-108, -40, 2);
    W.cineZone({ area: [-50, -108, -30, -116], y: 2, lines: [
      { narr: 'The wise men came to Jerusalem, the great city, and they asked everyone they met the same question.' },
      { who: 'melchior', text: 'Where is the one who has been born King of the Jews? We saw his star when it rose, and we have come to worship him.' },
      { who: 'villager', text: 'A new king? Shh! Don\'t let King Herod hear you say that. He doesn\'t like other kings.' },
      { who: 'teacher', text: 'The prophet Micah wrote that the ruler of God\'s people would come from Bethlehem, the little town of David.' },
      { fn: () => W.npc('servant', -40, 2, -119, PI, { key: 'servant' }), who: 'servant', text: 'Psst! Wise men from the East? King Herod wishes to see you. Secretly.' },
      { who: 'servant', text: 'Come through the palace garden tonight, up to the high balcony. And let none of the guards see you. No one must know.' },
      { fn: () => W.removeNpc('servant', true), who: 'caspar', text: 'Sneaking is my specialty. Switch to me and I can slip past the guards in the shadows.' }
    ], theme: NIGHT, goal: 'Sneak through the garden to King Herod\'s balcony. <b>Caspar</b> can hide: press <b>{power}</b> to slip into the shadows.' });
    // garden wall with a gap in the middle
    W.box(-53.5, 2, -124, 23, 3.5, 1, STONE); W.box(-24, 2, -124, 28, 3.5, 1, STONE);
    // BRANCH 3: the servants' path. Balthazar breaks the cracked stone at the west end of the wall, then a quiet strip behind
    // the palms leads up a back stair to the terrace, away from the garden guards and the lookout
    W.cracked(-66.5, 2, -124, 3, 3.5, 1, { who: 'balthazar', value: 500 });
    W.steps(-66, -140, -66, -147, 2, 5, 2.2, STONE);
    W.cliff(-67, -147, -58, -151, 5, '#d8c8a8', { side: '#b8a888' });
    W.studLine(-66.5, -126, -66.5, -139, 7, 2, 25); W.studLine(-66, -148.5, -60, -148.5, 4, 5);
    W.breakable('basketp', -67, -129, { y: 2 }); W.breakable('amphora', -67.2, -136.5, { y: 2, heart: true });
    W.hintZone({ at: [-64, -122, 3], y: 2 }, 'A cracked old stone at the end of the garden wall. <b>Balthazar</b> could open a <b>servants\' path</b> round the west side, away from the guards.');
    W.checkpoint(-127, -40, 2);
    // hedges, a pond, a fountain
    [[-52, -130, 10, 1], [-28, -130, 10, 1], [-56, -140, 1, 10], [-24, -140, 1, 10], [-46, -145, 8, 1], [-34, -145, 8, 1], [-62, -134, 4, 1], [-18, -134, 4, 1]].forEach(h => W.box(h[0], 2, h[1], h[2], 1.5, h[3], HEDGE));
    W.box(-48, 2, -137, 5, 0.06, 3, '#3a6ab8', { solid: false, top: false, kind: 'shiny' });
    W.box(-32, 2, -137, 1.6, 0.6, 1.6, STONE); W.deco(new T.CylinderGeometry(0.12, 0.12, 1.4, 8), STONE, -32, 3.3, -137);
    for (let i = 0; i < 6; i++) W.palm((i % 2 ? -64.5 : -15.5) + X.rnd(-1, 1), X.rnd(-128, -146), 2, X.rnd(3.5, 5));
    [-54, -26].forEach(x => W.lampPost(x, -126.5, 2));
    W.guard('soldier', -60, -127.5, { y: 2, path: [[-60, -127.5], [-20, -127.5]], view: 5, speed: 1.7 });
    W.guard('soldier', -30, -133, { y: 2, path: [[-30, -133], [-30, -142], [-50, -142], [-50, -133]], view: 4.5, speed: 1.6 });
    W.eye(-40, -138, 4.2, { y: 2, back: [-40, -126] });
    W.studLine(-60, -132, -60, -146, 7, 2); W.studLine(-20, -132, -20, -146, 7, 2); W.studRing(-48, -137, 3.4, 10, 2);
    W.breakable('pot', -63, -146, { y: 2 }); W.breakable('amphora', -17, -146, { y: 2 });
    // the terrace and the high balcony
    W.cliff(-58, -148, -22, -158, 5, '#d8c8a8', { side: '#b8a888' });
    W.steps(-55, -143, -55, -148, 2, 5, 2.4, STONE); W.steps(-25, -143, -25, -148, 2, 5, 2.4, STONE);
    W.guard('soldier', -52, -152, { y: 5, path: [[-52, -152], [-28, -152]], view: 4.2, speed: 1.5 });
    W.checkpoint(-151, -56, 5);
    W.cliff(-46, -158, -34, -166, 8, '#e0d0b0', { side: '#c0b090' });
    W.steps(-40, -153, -40, -158, 5, 8, 2.4, '#e0d0b0');
    W.rugMat(-40, -162, 4, 5, '#7a2a8a', 8);
    W.box(-40, 8, -165.3, 2, 1, 1, '#8a3aa8'); W.box(-40, 8, -165.7, 2, 2.6, 0.4, '#d8a030');
    W.lampStand(-44.5, -159, 8); W.lampStand(-35.5, -159, 8);
    W.palace(-40, -178, 1, '#d8c8a8');
    W.npc('herod', -40, 9, -165.1, 0, { key: 'herod' });
    W.hintZone({ at: [-40, -146, 4], y: 2 }, 'Up on the terrace another guard keeps watch. Hide with <b>Caspar</b>, or wait until his back is turned.');
    // treasure 2: out along a plank to a lonely tower
    W.plank(-58, -153, -70, -153, 5, 1.4);
    W.cliff(-74, -150, -70, -156, 5.6, STONE, { side: '#b8a888' });
    W.artifact(-72, 5.6, -153, 1);
    W.studLine(-60, -153, -69, -153, 6, 5.2);
    // the secret meeting
    W.cineZone({ pad: [-40, -161, 8], lines: [
      { who: 'herod', text: 'Ah, my honored guests from the East. Come in, come in. Tell me, when exactly did this star first appear?' },
      { who: 'melchior', text: 'Many months ago, your majesty. It rose in the East, and we have followed it ever since.' },
      { who: 'herod', text: 'My scholars say the child is to be born in Bethlehem. Go there, and search carefully for him.' },
      { who: 'herod', text: 'And as soon as you find him, come back and tell me, so that I too may go and... worship him.' },
      { who: 'caspar', text: '(Something about that smile I do not like.)' },
      { fn: () => { star1.visible = false; star2.visible = true; X.sfx('choir'); }, narr: 'The wise men slipped out by the east gate. And there, ahead of them in the sky, was the star they had seen rise!' },
      { who: 'balthazar', text: 'The star! It is moving again, toward Bethlehem. Quickly, follow it!' }
    ], post: () => { W.trigger('metHerod'); },
    goal: 'Follow the star east along the ridge road to Bethlehem.' });
    // east gate and the ridge road
    W.door('metHerod', -9.6, -141, 0.8, 3.4, { y: 2, d: 4.4, style: 'wall', color: '#7a5a3a' });
    W.box(-10.4, 2, -136.6, 1.2, 4, 3, STONE); W.box(-10.4, 2, -145.4, 1.2, 4, 3, STONE);
    W.cliff(-10, -139, -1, -143, 2, SAND2, { side: ROCK });
    W.stones([[1.5, -141, 0.9, 0], [4.5, -140.5, 0.9, 0]], 2);
    W.mover(6.5, -141, 17.5, -141, 2, 2.6, 2.6, { period: 4.5, color: '#a88a60' });
    W.studLine(-8, -141, -2, -141, 4, 2);

    /* =============== D. Bethlehem (a hub: three camels, three gifts) =============== */
    W.cliff(20, -110, 68, -174, 2, '#c8b088', { side: '#a89070' });
    W.ringScenery(44, -150, 44, 48, { n: 26, y: -8 });
    W.checkpoint(-141, 24, 2);
    W.house(44, -142, 8, 7, 4, '#e0cca8', { y: 2, face: -1, lit: true });
    W.well(30, -152, { y: 2 }); W.stall(28, -130, '#e8c040', PI / 2, { y: 2 });
    W.house(62, -114, 5, 6, 3.5, null, { y: 2, face: -1, lit: true }); W.house(62, -168, 5, 6, 3.5, null, { y: 2, face: -1, lit: true });
    W.house(24, -166, 5, 6, 3, null, { y: 2, face: 1, lit: true });
    W.animal('sheep', 34, -160, { wander: 2, y: 2 }); W.animal('sheep', 36, -162, { wander: 2, y: 2 }); W.animal('donkey', 52, -136, { rot: 1, y: 2 });
    W.olive(32, -168, 2); W.olive(54, -164, 2);
    W.breakable('pot', 49, -137.5, { y: 2 }); W.breakable('basketp', 49, -146.5, { y: 2 }); W.breakable('hay', 26, -158, { y: 2 }); W.breakable('sack', 27, -156, { y: 2 });
    W.studRing(32, -142, 3, 12, 2);
    const GIFTS = 'gifts';
    W.cineZone({ area: [20, -132, 30, -150], y: 2, needs: 'metHerod', lines: [
      { narr: 'The star went ahead of them until it stopped over the place where the child was.' },
      { who: 'melchior', text: 'It has stopped! Right over that little house. Oh, my friends, my heart is jumping for joy!' },
      { who: 'balthazar', text: 'Now, the gifts. The gold, the frankincense, the myrrh... Wait. Where are the camels?' },
      { who: 'caspar', text: 'While we were all staring at the star, the camels wandered off. With the gifts still on their backs!' },
      { who: 'melchior', text: 'Then we search the town. One went up to the high street, one into the soldiers\' camp, and one down to the olive groves.' }
    ], post: () => W.trigger('arrived') });
    W.moment({ area: [20, -104, 70, -200], needsDone: 'arrived', name: 'Gifts for the King', id: GIFTS, needs: 3,
      msg: 'Find the three camels: <b>gold</b> (Melchior, up north), <b>frankincense</b> (Caspar, the camp to the east) and <b>myrrh</b> (Balthazar, down the olive terraces).' });
    const giftMsg = n => () => { const c = W.link(GIFTS).count + 1; G.message(n + (c < 3 ? ` (${c} of 3)` : ' That is all three! Bring them to the house under the star.'), 3.2); };
    // north: the high street, up steps that appear once Melchior lights the three lamps
    W.cliff(24, -104, 52, -120, 5.5, '#d0b890', { side: '#a89070' });
    [[28, -124], [38, -126.5], [48, -124]].forEach((p, i) => W.target(p[0], 3.2, p[1], 'lampsN', { who: 'melchior', noHint: i > 0 }));
    W.link('lampsN').needs = 3;
    W.on('lampsN', () => W.popIn(() => W.steps(38, -124.5, 38, -120, 2, 5.5, 2.4, '#d0b890')));
    W.hintZone({ at: [36, -128, 5], y: 2 }, 'The high street is up there, but the steps are lost in the dark. <b>Melchior</b>, light the three lamps!');
    W.animal('camel', 47, -113, { rot: -2.2, y: 5.5 });
    W.collect('gold', 45, -115.5, GIFTS, { y: 5.5, who: 'melchior', value: 600, onGet: giftMsg('Gold, a gift for a king!') });
    W.house(30, -110, 5, 5, 3, null, { y: 5.5, face: 'z' });
    W.build(36, -116, () => W.steps(36.6, -110.5, 32.6, -110.5, 5.5, 8.5, 1.6, '#c8a878'), { y: 5.5, value: 500 });
    W.artifact(30, 8.5, -110, 2);
    W.studLine(26, -117, 50, -117, 10, 5.5); W.breakable('sack', 50, -108, { y: 5.5 }); W.breakable('pot', 25.5, -114.5, { y: 5.5 });
    // east: the soldiers' census camp, watched by a lookout
    [[56, -132.5, 1, 15], [56, -152, 1, 12], [61, -138, 11, 1], [61, -158, 11, 1]].forEach(w => W.box(w[0], 2, w[1], w[2], 3.4, w[3], '#a88a60'));
    W.eye(56, -143, 3.6, { y: 2, back: [50, -143] });
    W.guard('soldier', 59, -141, { y: 2, path: [[59, -141], [64, -141], [64, -155], [59, -155]], view: 4, speed: 1.4 });
    tentAt(61, 2, -128, '#8a2a2a', PI / 2); tentAt(65.5, 2, -133, '#8a2a2a', PI);
    W.animal('camel', 65.5, -152, { rot: PI, y: 2 });
    W.collect('spice', 63, -156, GIFTS, { y: 2, who: 'caspar', value: 600, onGet: giftMsg('Frankincense, for worship!') });
    W.breakable('moneytable', 59.5, -134.5, { y: 2 }); W.breakable('woodpile', 66, -125, { y: 2 });
    W.studRing(61, -148, 2.4, 10, 2);
    W.hintZone({ at: [51, -143, 4], y: 2 }, 'The camel is inside the soldiers\' camp. Only <b>Caspar</b> can slip past the lookout unseen.');
    // south: the olive terraces down the hillside
    W.steps(30, -171, 30, -177, 2, 0.5, 2.4, '#c8b088');
    W.cliff(26, -174, 58, -184, 0.5, '#b8a070', { side: '#8a7050', grass: 30 });
    [34, 40, 46, 52].forEach(x => W.olive(x, -182, 0.5, 0.9));
    W.cliff(26, -188, 46, -198, -1.5, '#a89060', { side: '#7a6040', grass: 20 });
    W.steps(36, -188.2, 36, -184, -1.5, 0.5, 2, '#a89060');
    [30, 42].forEach(x => W.olive(x, -195, -1.5, 0.8));
    W.studRing(36, -193, 3, 12, -1.5, 100); W.breakable('basketp', 28, -196, { y: -1.5 }); W.breakable('amphora', 44, -190, { y: -1.5 });
    W.cliff(58, -177.5, 66, -180.5, 0.5, '#b8a070', { side: '#8a7050' });
    W.cracked(60.5, 0.5, -179, 1.6, 3.6, 3.4, { who: 'balthazar', value: 600 });
    W.cliff(62, -180.5, 70, -192, 0.5, '#b8a070', { side: '#8a7050' });
    W.animal('camel', 67, -188, { rot: -PI / 2, y: 0.5 });
    W.collect('jar', 64.5, -188, GIFTS, { y: 0.5, who: 'balthazar', value: 600, onGet: giftMsg('Myrrh, a precious perfume.') });
    W.studLine(32, -178, 56, -178, 10, 0.5);
    W.hintZone({ at: [54, -179, 4], y: 0.5 }, 'A fallen rock blocks the narrow ledge. A job for <b>Balthazar</b>!');
    // the house under the star
    W.cineZone({ pad: [37.5, -142, 2], needs: GIFTS, pre: () => {
      W.npc('mary', 36.2, 2, -144, -PI / 2 + 0.4, { key: 'hmary' });
      W.npc('baby', 35.6, 2, -143, -PI / 2, { key: 'hchild', scale: 1.5 });
      W.npc('joseph', 37, 2, -146, -PI / 2 + 0.6, { key: 'hjoseph' });
      X.sfx('choir');
    }, lines: [
      { narr: 'On coming to the house, they saw the child with his mother Mary.' },
      { who: 'mary', text: 'Welcome, travelers. You have come such a long way.' },
      { narr: 'And the wise men bowed down and worshiped him. Then they opened their treasures and gave him gifts.' },
      { who: 'melchior', text: 'Gold, for a king.' },
      { who: 'caspar', text: 'Frankincense, for the one we have come to worship.' },
      { who: 'balthazar', text: 'And myrrh. A gift for one who will give his life for others.' },
      { who: 'joseph', text: 'Thank you, friends. We will treasure these.' },
      { narr: 'That night, God warned the wise men in a dream not to go back to Herod. So they went home to their own country by another road.' },
      { narr: 'And after they had gone, an angel of the Lord appeared to Joseph in a dream.' },
      { fn: () => { W.heavenLight(38.5, -146, 2, 1.2); W.npc('angel', 38.5, 2.5, -146, -PI / 2, { key: 'hangel', anim: { glide: true } }); }, who: 'angel', text: 'Get up, Joseph! Take the child and his mother and escape to Egypt. Stay there until I tell you.' },
      { who: 'angel', text: 'Herod is going to search for the child, to harm him.' },
      { who: 'joseph', text: 'Mary, wake up. We must leave, tonight.' }
    ], post: () => {
      ['hmary', 'hchild', 'hjoseph', 'hangel'].forEach(k => W.removeNpc(k));
      // Mary carries the little one all the way to Egypt
      const m = G.party.find(p => p.id === 'mary');
      if (m && !m.f.root.userData.child) { const b = X.makeFig('baby'); b.root.scale.setScalar(0.75); b.root.position.set(0.05, 0.75, 0.32); m.f.root.add(b.root); m.f.root.userData.child = b; }
    }, to: [0, 0, -230], theme: NILE, party: ['joseph', 'mary'],
    goal: 'Flee to Egypt by night. Stay out of the soldiers\' lantern light!' });

    /* =============== E. The flight to Egypt (night) =============== */
    W.cliff(-16, -222, 16, -252, 0, SAND2, { side: ROCK });
    W.ringScenery(0, -275, 44, 64, { colors: ['#c8a060', '#b89058', '#d8b070'], trees: false, n: 30, y: -8 });
    for (let i = 0; i < 12; i++) W.palm((i % 2 ? -1 : 1) * X.rnd(4, 15), X.rnd(-226, -250), 0, X.rnd(3.5, 5.5));
    W.checkpoint(-230, 0, 0);
    W.hintZone({ at: [0, -230, 4] }, 'Herod\'s soldiers are searching with lanterns. Keep out of the light: if they see you, they walk you back.');
    W.guard('soldier', -11, -240, { path: [[-11, -240], [11, -240]], view: 5, speed: 1.6 });
    W.guard('soldier', 9, -246, { path: [[9, -246], [9, -248], [-9, -248], [-9, -246]], view: 4, speed: 1.4 });
    W.breakable('basketp', -14, -230); W.breakable('pot', 14, -232); W.breakable('sack', -13.5, -250);
    W.studLine(-14, -236, -14, -250, 7); W.studLine(14, -236, 14, -250, 7);
    // the broken bridge over a ravine: Joseph fixes it
    W.task(0, 0, -250.5, 'joseph', { label: 'Press <b>{power}</b> to fix the broken bridge', value: 600, fn: () => W.popIn(() => W.plank(0, -252, 0, -260, 0, 2)) });
    W.box(-1.2, -0.3, -252.6, 0.5, 0.3, 1.2, '#7a5a36', { solid: false }); W.box(1.3, -0.3, -259.4, 0.5, 0.3, 1.2, '#7a5a36', { solid: false });
    // the dunes
    W.cliff(-20, -260, 24, -290, 0, SAND, { side: ROCK });
    W.checkpoint(-262, 0, 0);
    W.cliff(8, -264, 20, -274, 3, '#c89a68', { side: ROCK2 });
    W.build(5, -269, () => W.steps(5.5, -271, 8, -271, 0, 3, 2.4, '#c89a68'), { value: 400 });
    W.studRing(14, -269, 2.6, 12, 3, 100); W.breakable('amphora', 18.5, -265, { y: 3 });
    W.cliff(-18, -264, -10, -272, 1.5, '#c89a68', { side: ROCK2 });
    W.steps(-6, -268, -10, -268, 0, 1.5, 2, '#c89a68');
    W.studLine(-16, -266, -12, -270, 4, 1.5); W.breakable('pot', -14, -268, { y: 1.5 });
    W.animal('camel', 22, -278, { rot: 2.5 });
    // BRANCH 4: over the top: from the east dune a narrow ridge climbs to the top of the rocks by the pass (anyone)
    W.cliff(14.5, -274, 17.5, -282, 3.3, '#c89a68', { side: ROCK2 });
    W.studLine(16, -275, 16, -281, 4, 3.3); W.studLine(14, -283, 4, -283, 6, 4, 25);
    W.breakable('pot', 22.5, -283, { y: 4 }); W.breakable('basketp', 3, -283, { y: 4, heart: true });
    W.hintZone({ at: [9, -277, 4] }, 'Two ways on: calm the donkey in the <b>narrow pass</b>, or climb the east dune and walk along the <b>top of the rocks</b>.');
    // a narrow pass between rocks, and a donkey that won't move
    W.box(-11, 0, -283, 18, 4, 2, ROCK); W.box(13, 0, -283, 22, 4, 2, ROCK);
    const don = W.animal('donkey', 0, -283, { rot: PI / 2 });
    const donBlock = W.blocker(0, -283, 4, 2, 4);
    W.task(0, 0, -280, 'mary', { label: 'Press <b>{power}</b> to calm the frightened donkey', value: 500, fn: () => {
      donBlock.on = false; X.sfx('baa'); W.slideTo(don.g, -4, -287, 1.6, PI);
      G.message('"Shh, little one. We will be all right. God is watching over us." The donkey trots out of the way.', 3);
    } });
    // the Nile: Joseph mends a reed boat that ferries them across
    if (typeof W.water === 'function') W.water(-30, -290, 34, -304, -0.4);
    else {
      // fallback (W.reset clears W.water): a river you fall into; the engine's water check uses W.waters
      const m = new T.Mesh(new T.PlaneGeometry(64, 14), new T.MeshPhongMaterial({ color: 0x3a7ab8, transparent: true, opacity: 0.8, shininess: 90, depthWrite: false }));
      m.rotation.x = -PI / 2; m.position.set(2, -0.4, -297); W.root.add(m);
      const s = W.addSolid(-30, -1.4, -304, 34, -0.4, -290, m); s.only = a => a.def && a.def.ability === 'all';
      (W.waters = W.waters || []).push({ mesh: m, y: -0.4, min: s.min, max: s.max, solid: s, rough: 0 });
      W.updaters.push(() => { m.position.y = -0.4 + Math.sin(G.t * 1.5) * 0.04; });
    }
    for (let i = 0; i < 10; i++) W.deco(new T.CylinderGeometry(0.05, 0.05, 1.6, 5), '#6a8a3a', X.rnd(-20, 24), 0.2, -290.3 - X.rnd(0, 0.4));
    const boat = W.mover(3, -292, 3, -302, 0, 3.4, 3.4, { on: false, period: 7, color: '#b8a050' });
    W.task(3, 0, -288.2, 'joseph', { label: 'Press <b>{power}</b> to mend the reed boat', value: 600, fn: () => { boat.on = true; G.message('A few knots, a bit of pitch... There! She floats.', 2.5); } });
    W.hintZone({ at: [3, -287, 3.5] }, 'The great river Nile! Don\'t fall in. <b>Joseph</b> can mend the old reed boat.');
    // Egypt
    W.cliff(-24, -304, 28, -332, 0, SAND, { side: ROCK });
    W.checkpoint(-307, 3, 0);
    [-14, 14].forEach(x => W.house(x, -318, 6, 6, 3.5, '#e8dcc0', { face: x < 0 ? 1 : -1, lit: true }));
    for (let i = 0; i < 8; i++) W.palm((i % 2 ? -1 : 1) * X.rnd(6, 22), X.rnd(-306, -330), 0, X.rnd(4, 6));
    W.pyramid(-34, -372, 1.8); W.pyramid(6, -388, 2.4); W.pyramid(42, -368, 1.4);
    W.breakable('amphora', -6, -310); W.breakable('basketp', 7, -312); W.breakable('fruit', -8, -326); W.breakable('sack', 8, -327);
    W.studLine(0, -306, 0, -318, 6); W.studRing(0, -322, 2.6, 12, 0, 100);
    W.exitPad(0, -322);

    /* =============== set dressing: caravan folk, townsfolk, animals, carts and tents all along the way =============== */
    const CART = [1.4, 0.8, 1], CARTR = [1, 0.8, 1.4];
    // A the camp: the wise men's servants, more tents, a second fire, packs and a free donkey and camel out by the canyon
    W.npc('servant', 4.6, 0, -3.4, -2.2, { key: 'campCook' }); W.npc('villager3', -4.4, 0, -2.6, 1.9, { key: 'campGuide' });
    tentAt(-20, 0, 4.5, '#c8784a', 0.6); tentAt(20, 0, 6.5, '#d8c060', -0.6); tentAt(-24, 0, -27, '#8a5a8a', 1.2); tentAt(24, 0, -24, '#e8dcc0', -1.4);
    W.rugMat(18, 1.6, 3, 2, '#3a5a9a'); propAt(W, 'jars', 17.2, 0, 3.2, 0.4); propAt(W, 'sacks', 19.8, 0, 2.6, 0);
    propAt(W, 'cart', 16, 0, -4, 0.2, { solid: CART }); propAt(W, 'hay', 14.2, 0, -5.2, 0.9);
    propAt(W, 'crates', -21, 0, 8.4, 0.3, { solid: [1.4, 1, 1.4] }); propAt(W, 'barrel', -19.2, 0, 8.6, 0); propAt(W, 'sacks', -23.6, 0, 7.6, 0.7);
    W.animal('goat', 24.5, 1, { wander: 1.2 }); W.animal('donkey', -24, 0, { rot: 0.8 });
    W.campfire(-21, -32.5); W.npc('servant', -22.4, 0, -31.2, 2.4, { key: 'campFireA' }); W.npc('villager', -19.4, 0, -33.6, -0.7, { key: 'campFireB' });
    W.animal('camel', -14, -27, { wander: 1.5 }); W.animal('donkey', 18, -30, { wander: 1.2 });
    W.palm(-26, 9, 0, 4.6); W.palm(26, 9, 0, 4.2);
    // B the canyon road: a traveller and his donkey on the landing, a goat on the canyon floor, folk resting at the oasis
    W.npc('villager2', -12.4, 0, -54.4, -2.6, { key: 'roadMan' }); W.animal('donkey', -11.6, -57.4, { rot: PI });
    W.animal('goat', -22, -71, { y: -2, wander: 1 }); propAt(W, 'rocks', -27, -2, -67.5, 0.3);
    W.npc('villager3', -44.5, 0, -73, 0.5, { key: 'canyonRest' }); propAt(W, 'sacks', -43, 0, -74.4, 0.2);
    tentAt(-48, 0, -91.5, '#e8dcc0', PI / 2);
    W.npc('villager2', -35.4, 0, -93.8, -0.6, { key: 'oasisA' }); W.npc('child', -36.6, 0, -94.8, 0.4, { key: 'oasisB', anim: { cheer: true } });
    W.animal('goat', -33, -85.5, { wander: 1 }); propAt(W, 'jars', -33.5, 0, -97.2, 0);
    // C Jerusalem: neighbours chatting in the street at night, a cart and a donkey, crates by the walls, a well and bunting
    W.npc('villager3', -57.5, 2, -109.5, 2.2, { key: 'jerA' }); W.npc('child', -56.2, 2, -110.6, -0.9, { key: 'jerB' });
    W.npc('servant', -23.5, 2, -121.6, -0.4, { key: 'jerC' }); W.npc('villager', -21.8, 2, -109, -2.4, { key: 'jerD' });
    propAt(W, 'cart', -57, 2, -121.6, PI / 2, { solid: CARTR }); W.animal('donkey', -54.8, -121.4, { y: 2, rot: -PI / 2 });
    propAt(W, 'crates', -19.5, 2, -107, 0, { solid: [1.4, 1, 1.4] }); propAt(W, 'barrel', -21, 2, -106.8, 0); propAt(W, 'jars', -58.5, 2, -107, 0.5);
    W.well(-46, -121.5, { y: 2 }); W.bunting(-58, -22, 6.4, -109.5, 16);
    // D Bethlehem: a sheep pen, women at the well, a shepherd, children, another house and stall, carts and a free donkey
    W.fence(31, -157.6, 39, -157.6, { y: 2 }); W.fence(39, -157.6, 39, -165, { y: 2 }); W.fence(31, -165, 39, -165, { y: 2 }); W.fence(31, -160.5, 31, -165, { y: 2 });
    propAt(W, 'trough', 37.4, 2, -164.2, 0); W.npc('villager', 40.6, 2, -160, -1.6, { key: 'bethShep' }); W.animal('sheep', 37, -159, { y: 2, rot: 2 });
    W.npc('villager2', 31.8, 2, -153.9, -0.6, { key: 'wellA' }); W.npc('villager3', 28.3, 2, -153.6, 0.7, { key: 'wellB' }); propAt(W, 'jars', 30, 2, -154.6, 0);
    W.npc('child', 46.5, 2, -151, 0.3, { key: 'bethKidA', anim: { cheer: true } }); W.npc('child', 47.8, 2, -152.4, -2.6, { key: 'bethKidB' });
    W.house(46, -164, 5, 5, 3.5, null, { y: 2, face: 'z', lit: true });
    W.stall(33.5, -134.5, '#5a9a4a', 0, { y: 2 }); W.npc('villager3', 33.5, 2, -133.2, PI, { key: 'bethSeller' });
    propAt(W, 'cart', 49, 2, -155, 0.4, { solid: CART }); W.animal('donkey', 50.5, -158.5, { y: 2, wander: 1 });
    W.npc('servant', 51, 2, -129, 2.4, { key: 'bethNA' }); W.npc('villager', 49.6, 2, -130.4, -0.8, { key: 'bethNB' }); W.animal('goat', 46, -133, { y: 2, wander: 1 });
    propAt(W, 'crates', 53.5, 2, -122, 0.2, { solid: [1.4, 1, 1.4] }); propAt(W, 'barrel', 52, 2, -121.5, 0); W.palm(54, -126, 2, 4.2);
    W.lampPost(33, -147, 2); W.palm(21.5, -123, 2, 4.4); W.palm(21.5, -160, 2, 4);
    W.npc('villager2', 48, 0.5, -180.5, -0.4, { key: 'oliveFarmer' }); W.animal('goat', 42, -176.5, { y: 0.5, wander: 1 }); propAt(W, 'basket', 49.2, 0.5, -181.5, 0);
    W.animal('sheep', 33, -192, { y: -1.5, wander: 1.2 });
    // E the flight: an empty camp by the road (everyone asleep), crates and a cart; the dunes: a caravan resting, palms and a free camel
    tentAt(-11.5, 0, -226, '#a87a5a', 0.4); tentAt(11.5, 0, -226.5, '#8a5a8a', -0.4); W.campfire(-8, -228.5);
    propAt(W, 'cart', 9, 0, -230, PI / 2, { solid: CARTR }); propAt(W, 'crates', -13.5, 0, -234, 0); propAt(W, 'sacks', 13.6, 0, -235, 0.4);
    tentAt(-14.5, 0, -277.5, '#c8784a', 0.2); W.npc('villager3', -11.6, 0, -276.6, -1.2, { key: 'duneMan' }); W.campfire(-12, -274.4);
    W.animal('camel', -7.5, -276, { wander: 1 }); propAt(W, 'sacks', -17, 0, -275, 0);
    W.palm(-18.5, -262, 0, 4.4); W.palm(22.5, -262, 0, 4); W.palm(-18.5, -286, 0, 4.6);
    // Egypt: neighbours, a stall, more houses, an ox, goats and a free donkey
    W.npc('villager', -6, 0, -313.5, 1.2, { key: 'egyA' }); W.npc('villager2', -4.6, 0, -314.4, -2, { key: 'egyB' }); W.npc('servant', 7.5, 0, -315.5, -1.4, { key: 'egyC' });
    W.house(-20, -329, 6, 5, 3.5, '#e8dcc0', { face: 'z', lit: true }); W.house(21, -329, 6, 5, 3, '#e0d0b0', { face: 'z', lit: true });
    W.stall(-17.5, -309, '#e8c040', PI / 2); W.animal('ox', 20, -308.5, { rot: -1.2 }); W.animal('donkey', 18, -314, { wander: 1 });
    W.animal('goat', -21, -322, { wander: 1 }); W.animal('goat', -22.5, -318, { wander: 0.8 });
    propAt(W, 'cart', 15.5, 0, -308.5, PI / 2, { solid: CARTR });
    return { start: [0, 0, 2], theme: DUSK };
  }
};
})(window.XB);

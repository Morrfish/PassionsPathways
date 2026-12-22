/* Bricks of Bethlehem, Level 1: The Angel Comes to Mary (Luke 1:26-56, Matthew 1:18-25).
   A big, open level on several heights:
   A. Nazareth, a hill town on three terraces (the lower courtyard, the market terrace, the upper terrace with Mary's house).
      Mary's morning chores can be done in any order: water from the well, bread from the baker's roof, the runaway goat.
   B. Mary's house: Gabriel. Then out of the back door along the ridge road, with open cliff edges, a rest stop and a lower ledge.
   C. The ravine (glide), the camel pass, and Elizabeth and Zechariah's village up in the hill country.
   D. Back in Nazareth at night: Joseph's dream in his workshop.
   E. Dawn: the Big Moment "Get Ready for the Wedding": six bunches of flowers all over the town, then the canopy.
   Branching routes (all optional, the plain walk always works):
   1. Up to Mary's house: the market stairs, the courtyard steps, or climb the crates and run over two rooftops and a
      high rail-less plank onto the top terrace (studs, a heart pot).
   2. The ridge road splits: the high road with open edges, or steps down to the olive terraces below, a hop to the
      lower ledge and the steps back up to the rest stop (studs, pots, a heart pot).
   3. Up to Elizabeth's village: wake the camel in the pass, or take the goat track along the east cliff (rising
      shelves, a gap jump and a plank; studs and a heart pot).
   Set dressing (end of build): neighbours, a rideable donkey, sheep, goats, stalls, carts and stores on every terrace, by
   the ravine and in Elizabeth's village; props come from the prop kit (js/props.js) through propAt(). */
(function (X) {
'use strict';
const T = THREE, PI = Math.PI;
const DAY = { sky: '#8cc4ec', fog: '#bcd8ec', fogNear: 45, fogFar: 130, hemi: 0.95, hemiSky: '#fff4e0', hemiGround: '#8a6a4a', sun: '#fff0d0', sunI: 1.1 };
const NIGHT = { sky: '#121a3a', fog: '#121a3a', fogNear: 30, fogFar: 90, hemi: 0.6, hemiSky: '#8a9ad8', hemiGround: '#3a2a1a', sun: '#b8c4ff', sunI: 0.45 };
const DAWN = { sky: '#f0b888', fog: '#e8c0a0', fogNear: 40, fogFar: 120, hemi: 0.9, hemiSky: '#ffe0c0', hemiGround: '#7a5a4a', sun: '#ffd0a0', sunI: 1.0 };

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

X.LEVELS[0] = {
  name: 'The Angel Comes to Mary', place: 'Nazareth in Galilee', party: ['mary', 'gabriel', 'joseph'], startParty: ['mary'], joins: ['mary', 'gabriel', 'joseph'],
  artifacts: ["Mary's Little Clay Lamp", "Zechariah's Writing Tablet", 'A Crown of Wedding Flowers'],
  goal: 'Help Mary with her morning chores. They can be done in any order!',
  verse: '"I am the Lord\'s servant," Mary answered. "May your word to me be fulfilled."<b>Luke 1:38</b>',
  intro: [
    { narr: 'Long, long ago, in the little hill town of Nazareth in Galilee, there lived a young woman named Mary.' },
    { narr: 'Mary was engaged to be married to a carpenter named Joseph, from the family of the great King David.' },
    { who: 'mary', text: 'Good morning, Nazareth! Water from the well, bread from the baker, and the goat has gotten out again...' },
    { who: 'mary', text: 'So much to do before the wedding. I had better get started.' }
  ],
  outro: [
    { narr: 'A few months later, a herald rode into Nazareth with a scroll from the Roman emperor himself.' },
    { who: 'herald', text: 'Hear this! By order of Caesar Augustus, everyone in the whole Roman world must be counted!' },
    { who: 'herald', text: 'Every man must go to the town of his family to sign his name. No excuses!' },
    { who: 'joseph', text: 'My family is from Bethlehem, the town of King David. That is a long way from here.' },
    { who: 'mary', text: 'And the baby will be born soon. But God has taken care of us so far, Joseph. He will take care of us on the road.' }
  ],
  build(W, G) {
    const SAND = '#d0b890', SAND2 = '#c8b088', ROCK = '#a08a68', ROAD = '#b8a070', WALLC = '#d8c4a0';
    const wall = (x1, z1, x2, z2, y, h, c) => W.box((x1 + x2) / 2, y, (z1 + z2) / 2, Math.max(0.6, Math.abs(x2 - x1)), h, Math.max(0.6, Math.abs(z2 - z1)), c || WALLC);
    const pots = (list, y) => list.forEach(p => W.breakable(p[0], p[1], p[2], { y: y || 0, rot: p[3] || 0 }));

    /* ================= the land: Nazareth's hill and the hill-country road, with real edges ================= */
    W.valley(-120, 80, 160, -170, -13, '#8a9a62');
    W.ringScenery(0, -12, 62, 48, { y: -9 });
    W.ringScenery(68, -78, 52, 56, { y: -9 });
    // T0, the lower courtyard (y 0). Its south and east edges drop down into the valley.
    W.cliff(-28, 14, 28, -6, 0, SAND, { grass: 20 });
    // T1, the market terrace (y 2.4)
    W.cliff(-28, -6, 10, -32, 2.4, SAND2, { grass: 10 });
    // T2, the upper terrace (y 4.8) with Mary's house
    W.cliff(10, -12, 30, -40, 4.8, SAND, { grass: 8 });
    // a little courtyard below the upper terrace (y 0)
    W.cliff(10, -6, 24, -12, 0, SAND);
    // a low lip along some of the edges, so people can see where the drop is (gaps let you fall, so be careful)
    W.lip(-28, 13.8, -14, 13.8, 0, '#b8a070'); W.lip(8, 13.8, 20, 13.8, 0, '#b8a070');
    // stairs: T0 -> T1 (two ways), T1 -> T2, courtyard -> T2
    W.steps(-4, -0.4, -4, -6, 0, 2.4, 3.2, '#c8a878');
    W.steps(-22, -0.6, -22, -6, 0, 2.4, 2.2, '#c8a878');
    W.steps(3.6, -20, 10, -20, 2.4, 4.8, 3, '#c8a878');
    W.steps(17, -6.2, 17, -12, 0, 4.8, 2.4, '#c8a878');

    /* ================= A. Nazareth by day ================= */
    // Mary's courtyard (the start)
    W.rugMat(-2, 6, 3, 2, null, 0);
    pots([['pot', -5.6, 8], ['amphora', -5.8, 6.4], ['basketp', -4.6, 11], ['hay', 5, 9, 0.3], ['woodpile', 5.4, 6], ['stool', 2.6, 10]]);
    W.animal('dove', -2, 7, { fly: true, y: 3.5 });
    W.studLine(-2, 4, 3, 4, 5); W.studRing(0, -2, 1.6, 8);
    W.hintZone({ at: [0, 6, 5] }, 'Move: <b>{move}</b> &middot; Jump: <b>{jump}</b> (twice to double jump) &middot; Use: <b>{use}</b> &middot; Power: <b>{power}</b> &middot; Swing the camera: <b>right stick</b> or <b>Z / C</b>');
    W.checkpoint(6, 0, 0);
    W.npc('villager', 8, 0, 2, -0.6, { key: 'v1' }); W.npc('child', 9.4, 0, 3.6, -2, { key: 'v2', anim: { cheer: true } });
    W.olive(-10, 11); W.olive(14, 12, 0, 0.9); W.bush(-16, 12); W.bush(22, 11);

    // chore 1: the well
    W.well(-12, 2);
    pots([['pot', -9.6, 0], ['pot', -9.4, -2], ['amphora', -14.6, -1.5]]);
    // chore 3: the goat has wandered out over the plank onto a rock
    W.plank(28, 4, 33, 4, 0, 1.4);
    W.cliff(33, 0, 39, 8, 0, SAND2);
    W.olive(37.5, 6.5, 0, 0.7); W.studLine(29, 4, 32.5, 4, 3, 0.3);
    const goat = W.animal('goat', 36, 3, { rot: PI / 2 });
    W.fence(18, 7, 24, 7); W.fence(18, 11, 24, 11);
    W.hintZone({ at: [26, 4, 4] }, 'Careful on the plank! There is no rail, and it is a long way down.');
    W.hintZone({ at: [18, 6, 6] }, 'The goat ran off across the <b>plank</b> to the rock at the east edge. Its glowing circle is out there!');
    // a low house near the start with a roof you can build your way up to (treasure 1)
    W.house(14, 6, 5, 5, 3.2, '#d8c4a0', { face: 'z', plant: false });
    W.build(9, 2.5, () => W.steps(8, 6, 11.5, 6, 0, 3.2, 1.8, '#c8a878'), { value: 400 });
    W.artifact(14, 3.2, 5.5, 0);
    // BRANCH 1: the rooftop way up to the top terrace. Two crates -> a low roof (3.6) -> a taller roof on the east edge (4.4)
    // -> a rail-less plank high over the drop to the upper terrace (4.8). The stairs and the courtyard steps still work.
    W.box(19.5, 0, 2.8, 1.4, 1.2, 1.4, '#8a6a40'); W.box(19.5, 0, 1.3, 1.4, 2.4, 1.4, '#9a7a4a');
    W.house(20.5, -1.5, 4, 4, 3.6, '#e0cca8', { face: 'z', plant: false });
    W.house(26.25, -3, 3.5, 5, 4.5, '#d8c09a', { face: -1, plant: false });
    W.plank(26.25, -5.5, 26.25, -12.2, 4.8, 1.5);
    W.banner(27.6, 5.4, -1, '#3a6ab8', PI / 2, 1.6);
    W.studLine(19.5, 2.8, 19.5, 1.3, 2, 2.6); W.studLine(19, -1.5, 22, -1.5, 3, 3.6); W.studLine(25, -3, 27.5, -3, 2, 4.5, 25);
    W.studLine(26.25, -6.5, 26.25, -11.5, 5, 4.8, 25);
    W.breakable('pot', 21.6, -2.6, { y: 3.6 }); W.breakable('amphora', 27.2, -4.6, { y: 4.5, heart: true });
    W.hintZone({ at: [18, 3, 3.5] }, 'Three ways up to Mary\'s house: the <b>market stairs</b>, the <b>courtyard steps</b>, or climb the crates and run over the <b>rooftops</b>!');
    // Joseph's workshop (west end of the courtyard): empty in the day
    wall(-26.6, 1, -26.6, 11, 0, 3.2, '#7a5a3a'); wall(-26.6, 1, -20, 1, 0, 3.2, '#7a5a3a');
    W.box(-23.3, 3.2, 6, 7, 0.3, 10.4, '#a8885a');
    W.box(-24.6, 0, 3, 2.4, 0.9, 1, '#8a6a40'); W.deco(new T.BoxGeometry(0.6, 0.06, 0.2), '#6a6a70', -24.6, 0.95, 3);
    pots([['woodpile', -25.4, 9.6], ['woodpile', -21.5, 2.6], ['stool', -22, 8]]);
    W.rugMat(-20, 6, 2.4, 1.2, '#8a6a2a');
    const a3 = W.artifact(-23.3, 3.5, 6, 2);
    W.hideWhenGot(W.hintIcon(-23.3, 5.2, 8, 'james'), a3);

    // the market terrace (T1)
    W.checkpoint(-12, -6, 2.4);
    W.stall(-6, -10, '#c84a3a', 0, { y: 2.4 }); W.stall(4, -12, '#3a6ab8', -PI / 2, { y: 2.4 });
    W.house(-24, -12, 6, 5, 3.4, null, { y: 2.4, face: 1, awning: '#e8c040' });
    W.house(-24, -27, 6, 6, 4, null, { y: 2.4, face: 1 });
    W.npc('villager2', -2, 2.4, -14, 0.8, { key: 'v3' }); W.npc('villager3', 6, 2.4, -16, -1.6, { key: 'v4' });
    pots([['fruit', -3.6, -8.6], ['sack', -8.4, -8.6], ['basketp', 6.6, -9], ['pot', -18, -16], ['amphora', -17.6, -18], ['fruit', 7, -14.5]], 2.4);
    W.studLine(-12, -9, -12, -18, 5, 2.4); W.studRing(-6, -16, 2.6, 12, 2.4);
    W.olive(8, -28, 2.4, 0.9); W.olive(-18, -30, 2.4, 0.8);
    // chore 2: the baker's house; the fresh loaf is cooling on the roof
    W.house(-14, -24, 5, 5, 3, '#e0cca8', { y: 2.4, face: 1, plant: false });
    W.box(-15.4, 5.4, -25.2, 1.2, 0.8, 1.2, '#8a5a3a');
    W.npc('villager', -10.4, 2.4, -26, -1.4, { key: 'baker' });
    W.build(-7.5, -21, () => W.steps(-7, -24, -11.5, -24, 2.4, 5.4, 2, '#c8a878'), { y: 2.4, value: 400 });
    // west of the market: a rock out over the valley, reached by a moving cart platform
    W.cliff(-42, -13, -35, -23, 2.4, SAND2);
    W.mover(-29.5, -18, -33.5, -18, 2.4, 3, 3, { period: 4.5 });
    W.studRing(-38.5, -18, 1.6, 8, 2.4, 25);
    // the upper terrace (T2)
    W.checkpoint(-20, 14, 4.8);
    W.olive(12.5, -16, 4.8, 0.8); W.olive(28, -18, 4.8, 0.8); W.bush(27, -26, 4.8);
    pots([['pot', 12.6, -24], ['amphora', 12.4, -26], ['basketp', 28.2, -24], ['hay', 28, -30]], 4.8);
    W.studLine(14, -14, 26, -14, 7, 4.8);
    // a narrow ledge below the east edge of the upper terrace
    W.cliff(30, -20, 33, -36, 3.6, SAND2);
    W.studLine(31.5, -22, 31.5, -34, 6, 3.6);

    // the morning chores (a Big Moment with a progress bar)
    W.moment({ at: [0, 6, 6], name: "Mary's Morning Chores", id: 'chores', needs: 3,
      lines: [{ who: 'mary', text: 'First the chores: water from the <b>well</b>, the loaf from the <b>baker\'s roof</b>, and that runaway <b>goat</b>!' }],
      msg: 'Do the 3 chores in any order. Then go home to <b>Mary\'s house</b> on the top terrace.',
      onDone: () => G.message('All done! Time to go home. Mary\'s house is up on the <b>top terrace</b>.', 3.5) });
    W.task(-10, 0, 3.6, 'mary', { id: 'chores', label: 'Press <b>{power}</b> to draw water from the well', value: 300, fn: () => { X.sfx('pour'); G.message('Mary fills her water jar. Ahh, cold well water!', 2.2); } });
    // chore 2: a glowing power spot on the baker's roof, next to the loaf (build the stairs from the brick pile to get up there)
    const loaf = W.itemModel('bread'); loaf.position.set(-14, 5.4, -25.4); W.root.add(loaf);
    W.task(-14, 5.4, -23.6, 'mary', { id: 'chores', label: 'Press <b>{power}</b> to carry the baker\'s fresh loaf down to him', value: 300, hintY: 2.8, fn: () => {
      loaf.visible = false; X.sfx('heart'); G.message('The baker\'s fresh loaf. It smells wonderful! "Thank you, Mary!"', 2.6);
    } });
    W.hintZone({ at: [-12, -16, 6], y: 2.4 }, 'The baker\'s loaf is cooling on his <b>roof</b>. Hold <b>{use}</b> at the pile of bricks to build stairs up to it.');
    W.task(35, 0, 4.6, 'mary', { id: 'chores', label: 'Press <b>{power}</b> to calm the goat and lead it home', value: 400, fn: () => {
      X.sfx('baa'); W.slideTo(goat.g, 21, 9, 2.2, PI); G.message('"There now, little one. Let\'s get you home." The goat trots back to its pen.', 2.8);
    } });
    W.hintZone({ at: [-10, 3, 4] }, 'A <b>glowing circle</b> is a power spot. The picture above it shows who can use it. Stand in it and press <b>{power}</b>.');
    W.hintZone({ at: [-7.5, -21, 3], y: 2.4 }, 'A pile of loose bricks! Hold <b>{use}</b> to build something with them.');

    /* ================= B. Mary's house and the ridge road ================= */
    const HY = 4.8;
    W.box(20, HY - 0.05, -33, 12, 0.1, 10, '#a8885a', { solid: false });
    wall(14, -28, 14, -38, HY, 3.6); wall(26, -28, 26, -38, HY, 3.6);
    wall(14, -28, 18.4, -28, HY, 3.6); wall(21.6, -28, 26, -28, HY, 3.6); W.box(20, HY + 3, -28, 3.2, 0.6, 0.6, WALLC);
    wall(14, -38, 18.4, -38, HY, 3.6); wall(21.6, -38, 26, -38, HY, 3.6); W.box(20, HY + 3, -38, 3.2, 0.6, 0.6, WALLC);
    W.door('chores', 20, -28, 3.2, 3, { y: HY, d: 0.6, style: 'wall', color: '#6a4a2a' });
    W.door('houseDoor', 20, -38, 3.2, 3, { y: HY, d: 0.6, style: 'wall', color: '#6a4a2a' });
    W.rugMat(20, -33, 5, 5, '#3a5a9a', HY);
    W.lampStand(15.4, -30, HY); W.lampStand(24.6, -30, HY);
    pots([['stool', 16, -35], ['basketp', 15.4, -36.6], ['pot', 24.6, -35.6], ['amphora', 24.4, -37]], HY);
    W.studRing(20, -33, 2.4, 12, HY);
    W.cineZone({ area: [15, -29.2, 25, -37], y: HY, needs: 'chores', pre: () => {
      W.heavenLight(20, -35.5, HY, 1.3);
      W.npc('gabriel', 20, HY + 0.3, -35.5, 0, { anim: { glide: true } });
      X.sfx('choir');
    }, lines: [
      { narr: 'Suddenly the little room was filled with light. Someone was standing there. Someone shining.' },
      { who: 'gabriel', text: 'Greetings, Mary! You are highly favored. The Lord is with you.' },
      { who: 'mary', text: '(What kind of greeting is this? Who... what... are you?)' },
      { who: 'gabriel', text: 'Do not be afraid, Mary. I am Gabriel. I stand in the presence of God, and he has sent me to you.' },
      { who: 'gabriel', text: 'You will have a baby boy, and you are to name him Jesus. He will be great, and will be called the Son of the Most High.' },
      { who: 'gabriel', text: 'God will give him the throne of his father David, and his kingdom will never end.' },
      { who: 'mary', text: 'But how can this be? I am not married yet.' },
      { who: 'gabriel', text: 'The Holy Spirit will come upon you. So the holy one to be born will be called the Son of God.' },
      { who: 'gabriel', text: 'And your relative Elizabeth, who everyone said was too old, is going to have a baby too. Nothing is impossible with God.' },
      { who: 'mary', text: 'I am the Lord\'s servant. May everything you have said come true.' },
      { who: 'gabriel', text: 'Then let\'s go and see Elizabeth! The hill country of Judea is a long walk, but I\'ll come part of the way.' }], post: () => { W.removeNpc('gabriel', true); G.setParty(['mary', 'gabriel']); W.trigger('houseDoor'); },
    goal: 'Go through the back door and take the ridge road to Elizabeth. <b>Gabriel</b> can glide over wide gaps: press <b>{swap}</b> to switch to him.' });

    // the ridge road: narrow, high, with nothing on either side
    W.cliff(17, -40, 23, -52, HY, ROAD);
    W.cliff(23, -46, 50, -52, HY, ROAD);
    W.cliff(30, -52, 44, -62, HY, ROAD, { grass: 10 });
    W.studLine(20, -42, 20, -50, 4, HY); W.studLine(25, -49, 46, -49, 9, HY);
    W.checkpoint(-44, 20, HY);
    W.hintZone({ at: [20, -44, 4] }, 'The ridge road has no walls. Swing the camera with the <b>right stick</b> or <b>Z / C</b> to see where you are going.');
    W.campfire(38, -57, { y: HY }); W.npc('villager', 39.6, HY, -55.8, -2.2, { key: 'traveler' }); W.npc('villager2', 36.2, HY, -55.4, 2.4, { key: 'traveler2' });
    W.animal('donkey', 41.5, -60, { rot: PI, y: HY }); W.olive(31.5, -60.5, HY, 0.8);
    pots([['sack', 32.2, -54], ['basketp', 31.4, -56.4], ['amphora', 43, -53.6]], HY);
    W.cineZone({ area: [31, -52, 43, -61], y: HY, lines: [
      { who: 'villager', text: 'Going up to the hill country, miss? Careful. The spring rains washed the bridge over the ravine clean away.' },
      { who: 'villager2', text: 'There\'s a lever on the far side that drops the new plank bridge. If only someone could get over there to pull it...' },
      { who: 'gabriel', text: 'Leave that to me. Jump off the edge, then <b>hold {jump}</b> to glide.' }
    ] });
    W.checkpoint(-56, 36, HY);
    // BRANCH 2: the road splits at the corner. Stay up on the high ridge, or take the steps down to the olive terraces,
    // hop the stone onto the lower ledge, and climb its steps back up to the rest stop.
    W.steps(20, -52, 20, -56.2, HY, 2.2, 2.4, '#b09870');
    W.cliff(15, -56, 30, -61, 2.2, SAND2, { grass: 12 });
    W.stones([[29, -63.5, 0.9]], 2.2);
    W.olive(17, -59.5, 2.2, 0.8); W.olive(24.5, -60, 2.2, 0.7); W.bush(28.6, -56.8, 2.2);
    pots([['basketp', 16.4, -57.2], ['pot', 22, -60.2], ['sack', 26.4, -57]], 2.2);
    W.breakable('amphora', 15.8, -60.4, { y: 2.2, heart: true });
    W.studLine(21.5, -58.5, 28, -58.5, 6, 2.2); W.studLine(29, -62.4, 29, -64, 2, 2.2, 25);
    W.checkpoint(-58, 22, 2.2);
    W.palm(23.6, -50.6, HY, 3.6);
    W.hintZone({ at: [20, -50, 3], y: HY }, 'The road splits! Stay up on the <b>high ridge</b>, or take the steps down to the <b>olive terraces</b> and come back up at the rest stop.');
    // a lower ledge below the rest stop, with a moving platform out to a lonely rock
    W.cliff(30, -62, 44, -74, 2.2, SAND2, { grass: 8 });
    W.steps(41.5, -62, 41.5, -68, HY, 2.2, 2.2, '#b09870');
    pots([['pot', 31, -70], ['fruit', 32.6, -72.6], ['woodpile', 36, -73]], 2.2);
    W.studRing(35, -68, 2, 10, 2.2);
    W.cliff(20, -64, 25, -72, 2.2, SAND2);
    W.mover(28.5, -68, 26.5, -68, 2.2, 2.6, 2.6, { period: 3, phase: 1 });
    W.studRing(22.5, -68, 1.4, 6, 2.2, 50);

    /* ================= C. The ravine, the camel pass, and Elizabeth's village ================= */
    // the ravine: from x 50 to x 62. Only a glider makes it across.
    W.cliff(62, -40, 80, -62, HY, ROAD, { grass: 10 });
    W.cliff(54, -36, 58, -41, 3.4, ROCK);
    W.studRing(56, -38.5, 1.2, 6, 3.4, 100);
    W.hintIcon(49, HY + 2.6, -49, 'gabriel');
    W.studLine(52, -49, 60, -49, 5, HY + 1.6, 100);
    W.lever(64.5, -52, 'bridge', { y: HY });
    W.on('bridge', () => W.popIn(() => W.plank(50, -49, 62, -49, HY, 3)));
    W.hintZone({ at: [66, -50, 5], y: HY }, 'Made it! Pull the <b>lever</b> (press <b>{use}</b> next to it) to drop the bridge for everyone.');
    W.checkpoint(-50, 66, HY);
    W.olive(76, -44, HY); W.olive(78, -58, HY, 0.8); W.bush(64, -60, HY); W.rock(79, -51, 1.2, { y: HY, solid: true });
    pots([['fruit', 74, -42], ['sack', 77.4, -46], ['pot', 64, -42.4]], HY);
    // up to the camel pass (y 7.2)
    const PY = 7.2;
    W.steps(71, -62, 71, -67, HY, PY, 3, '#b09870');
    W.cliff(66, -67, 76, -84, PY, ROAD);
    W.rock(66.6, -72, 1.6, { y: PY, solid: true }); W.rock(75.4, -72, 1.6, { y: PY, solid: true });
    wall(66, -72, 68.4, -72, PY, 2.2, ROCK); wall(73.6, -72, 76, -72, PY, 2.2, ROCK);
    const camel = W.animal('camel', 71, -72.4, { rot: PI / 2, y: PY });
    camel.g.scale.y = 0.75;
    const camelBlock = W.blocker(71, -72.4, 5.2, 2, 4, PY);
    W.task(71, PY, -69.4, 'mary', { label: 'Press <b>{power}</b> to coax the sleepy camel up and out of the road', value: 500, fn: () => {
      camelBlock.on = false; camel.g.scale.y = 1; W.slideTo(camel.g, 73.5, -79, 2, -PI / 2); X.sfx('roar');
      G.message('The camel grumbles, stretches, and wanders off to find some shade.', 2.6);
    } });
    W.studLine(71, -75, 71, -83, 4, PY);
    // BRANCH 3: the goat track along the east cliff, next to the camel pass: a narrow shelf, steps up, a gap jump,
    // and a plank up into the village. Anyone can take it; the camel pass is still there for everyone.
    W.cliff(80, -44, 83.5, -58, HY, ROCK);
    W.steps(81.75, -58, 81.75, -62.2, HY, 6.0, 2.2, '#b09870');
    W.cliff(80.5, -62, 84, -70, 6.0, ROCK);
    W.cliff(81, -72.4, 85, -79, 6.6, ROCK);
    W.plank(83, -79, 83, -84.4, PY, 1.6);
    W.olive(82.6, -45.5, HY, 0.6); W.bush(83, -66, 6.0);
    W.studLine(81.75, -46, 81.75, -56, 5, HY); W.studLine(82.2, -63, 82.2, -69, 4, 6.0);
    W.studLine(82.5, -70.4, 83, -72.2, 2, 7.4, 50); W.studLine(83, -79.5, 83, -83.5, 3, PY, 25);
    W.breakable('pot', 84, -74, { y: 6.6 }); W.breakable('basketp', 82, -77.6, { y: 6.6, heart: true });
    W.hintZone({ at: [76, -55, 4.5], y: HY }, 'Two ways up to the hill country: wake the <b>camel</b> in the pass, or take the <b>goat track</b> along the cliff edge to the east.');
    // Elizabeth and Zechariah's village, high in the hill country
    W.cliff(54, -84, 92, -112, PY, SAND, { grass: 18 });
    W.checkpoint(-86, 71, PY);
    W.house(60, -90, 6, 5, 3.6, '#e0cca8', { y: PY, face: 1 });
    W.house(86, -92, 6, 6, 3.4, '#d8c09a', { y: PY, face: -1, awning: '#5a9a4a' });
    W.house(62, -106, 6, 6, 4.4, '#e0cca8', { y: PY, face: 1 });
    // Zechariah's house: its roof holds treasure 2, and a build pile makes the stairs
    W.house(84, -105, 7, 6, 3.6, '#e8d4b0', { y: PY, face: 'z' });
    W.build(78, -100, () => W.steps(79, -103.5, 79, -108, PY, PY + 3.6, 1.8, '#c8a878'), { y: PY, value: 400 });
    W.artifact(85, PY + 3.6, -105.5, 1);
    W.well(70, -96, { y: PY }); W.olive(74, -88, PY, 0.9); W.olive(56, -98, PY, 0.8); W.olive(90, -110, PY, 0.8);
    pots([['pot', 66, -92], ['amphora', 66.4, -94], ['basketp', 80, -90], ['stool', 77, -96], ['hay', 57, -110], ['fruit', 90, -97]], PY);
    W.studRing(70, -100, 3, 14, PY); W.studLine(58, -88, 58, -102, 6, PY);
    W.npc('elizabeth', 72, PY, -104, 0); W.npc('zechariah', 74, PY, -104.6, -0.3);
    W.cineZone({ at: [73, -102, 4], y: PY, lines: [
      { narr: 'In the hill country of Judea, Mary came to the house of the old priest Zechariah and called out to Elizabeth.' },
      { who: 'elizabeth', text: 'Oh! Mary! The moment I heard your voice, the baby inside me jumped for joy!' },
      { who: 'elizabeth', text: 'Blessed are you among women, and blessed is the child you will have! Why am I so honored, that the mother of my Lord should come to me?' },
      { who: 'mary', text: 'My soul praises the Lord, and my spirit rejoices in God my Savior!' },
      { who: 'mary', text: 'He has noticed me, his humble servant. From now on, everyone will call me blessed, because the Mighty One has done great things for me.' },
      { who: 'zechariah', text: '...' },
      { who: 'elizabeth', text: 'Don\'t mind Zechariah, dear. An angel told him we would have a son, and he didn\'t believe it. He hasn\'t said a word since!' },
      { who: 'zechariah', text: '(He holds up his writing tablet. It says: "WELCOME, MARY. PLEASE STAY.")' },
      { who: 'gabriel', text: 'My message is delivered, Mary. Go in peace. The Lord is with you.' },
      { narr: 'Gabriel was gone. Mary stayed with Elizabeth for about three months. Then she went home to Nazareth.' }], post: () => { G.setParty(['mary']); W.trigger('visited'); }, to: [-14, 0, 7], theme: NIGHT });

    /* ================= D. Nazareth at night: Joseph's dream ================= */
    W.cineZone({ at: [-16, 7, 4.5], y: 0, needs: 'visited', pre: () => { W.npc('joseph', -20, 0.12, 6, 0, { key: 'sleeper', anim: { lie: true } }); }, lines: [
      { narr: 'When Joseph heard that Mary was going to have a baby, he didn\'t know what to think. They weren\'t even married yet!' },
      { narr: 'Joseph was a good and kind man. He decided to quietly call off the wedding, so that nobody would treat Mary badly.' },
      { narr: 'That night, Joseph fell asleep in his workshop, worried and sad. And then he had a dream.' },
      { fn: () => { W.heavenLight(-18.5, 7.5, 0, 1.2); W.npc('angel', -18.5, 0.5, 7.5, PI, { anim: { glide: true } }); X.sfx('choir'); }, who: 'angel', text: 'Joseph, son of David! Do not be afraid to take Mary home as your wife.' },
      { who: 'angel', text: 'The baby she will have is from the Holy Spirit. She will give birth to a son, and you are to give him the name Jesus.' },
      { who: 'angel', text: 'Because he will save his people from their sins.' },
      { narr: 'All this happened just as the prophet Isaiah had said long ago: "The virgin will have a son, and they will call him Immanuel," which means "God with us."' },
      { fn: () => { W.removeNpc('angel', true); W.removeNpc('sleeper'); }, who: 'joseph', text: 'Mary! Mary! I had the most amazing dream!' },
      { who: 'mary', text: 'Was there... an angel in it?' },
      { who: 'joseph', text: 'How did you know?' },
      { who: 'joseph', text: 'Then there is no time to lose. We will be married right away. Tomorrow!' }], post: () => { G.setParty(['mary', 'joseph'], [-17, 0, 6]); G.applyTheme(DAWN); spawnFlowers(); W.trigger('dream'); },
    goal: '<b>Joseph</b> can fix broken wooden things: look for glowing circles with his picture.' });

    /* ================= E. Dawn: get ready for the wedding (all over town) ================= */
    const READY = 'weddingReady';
    W.moment({ at: [-17, 6, 6], needsDone: 'dream', name: 'Get Ready for the Wedding', id: READY, needs: 7,
      lines: [
        { who: 'mary', text: 'Joseph, a wedding needs flowers! I saw some growing all over town: up high, down low, and out on the rocks.' },
        { who: 'joseph', text: 'And a wedding needs a canopy for us to stand under. I\'ll build one in the market, as soon as we have the flowers.' }
      ], msg: 'Find <b>6 bunches of flowers</b> all over Nazareth, then have Joseph build the <b>wedding canopy</b> in the market.' });
    let flowers = 0;
    const gotFlower = () => { flowers++; if (flowers === 6) { W.trigger('flowersDone'); G.message('Six bunches of flowers! Now <b>Joseph</b> can build the canopy in the <b>market</b>.', 3.5); } };
    // the ladder up to the potter's roof (Joseph fixes it at dawn)
    W.house(2, -26, 4, 4, 3.2, '#d8c4a0', { y: 2.4, face: 'z', plant: false });
    W.box(2, 2.4, -22.6, 1.2, 0.3, 0.8, '#8a6a40', { solid: false });
    W.task(2, 2.4, -21, 'joseph', { needs: 'dream', label: 'Press <b>{power}</b> to fix the broken ladder', value: 400, hintY: 2.6, fn: () => W.popIn(() => W.steps(2, -20.4, 2, -24, 2.4, 5.6, 1.4, '#a07a4a')) });
    // a stubborn donkey in the market alley
    wall(-28, -32, -28, -36, 2.4, 2.6); W.cliff(-28, -32, -18, -37, 2.4, SAND2);
    wall(-21, -32, -21, -34.2, 2.4, 2.6);
    const don = W.animal('donkey', -19.5, -33.2, { rot: 0, y: 2.4 });
    const donBlock = W.blocker(-19.5, -33.2, 2.4, 2.4, 3, 2.4);
    W.task(-17, 2.4, -30.6, 'mary', { needs: 'dream', label: 'Press <b>{power}</b> to lead the stubborn donkey out of the alley', value: 400, fn: () => { donBlock.on = false; W.slideTo(don.g, -14, -30, 1.5, PI / 2); X.sfx('roar'); } });
    // the steps down the south cliff to a little garden ledge
    W.cliff(-7, 14, 7, 22, -2.4, SAND2, { grass: 10 });
    W.steps(-5, 14, -5, 19, 0, -2.4, 2.2, '#b09870');
    W.studLine(-1, 16, 5, 20, 4, -2.4);
    function spawnFlowers() {
      W.collect('flower', -14, 10, READY, { msg: 'Roses from the garden by the well!', onGet: gotFlower });
      W.collect('flower', 2, -26, READY, { y: 5.6, msg: 'Wildflowers from the potter\'s rooftop garden!', onGet: gotFlower });
      W.collect('flower', -24, -35, READY, { y: 2.4, msg: 'Golden daisies, hiding in the alley!', onGet: gotFlower });
      W.collect('flower', 31.5, -35, READY, { y: 3.6, msg: 'Lilies on the edge of the cliff!', onGet: gotFlower });
      W.collect('flower', 4.5, 20.5, READY, { y: -2.4, msg: 'Pretty red poppies, down below the town!', onGet: gotFlower });
      W.collect('flower', -39.5, -20, READY, { y: 2.4, msg: 'Sweet-smelling jasmine, out on the rock!', onGet: gotFlower });
      W.collects.forEach(c => { if (c.id === READY) { c.g.visible = true; } });
    }
    // the canopy
    W.task(-8, 2.4, -20, 'joseph', { id: READY, needs: 'flowersDone', label: 'Press <b>{power}</b> to build the wedding canopy', value: 1000, fn: () => W.popIn(() => {
      [[-1.6, -1.4], [1.6, -1.4], [-1.6, 1.4], [1.6, 1.4]].forEach(p => W.deco(new T.CylinderGeometry(0.08, 0.08, 3, 8), '#e8dcc0', -8 + p[0], 2.4 + 1.5, -22 + p[1]));
      W.deco(new T.BoxGeometry(3.6, 0.08, 3.2), '#f6f2ff', -8, 2.4 + 3.05, -22);
      W.bunting(-9.6, -6.4, 2.4 + 3, -20.6, 7); W.bunting(-9.6, -6.4, 2.4 + 3, -23.4, 7);
    }) });
    W.on(READY, () => {
      G.runScene({ lines: [
        { fn: () => { [['villager', -11, -18.5, 2.6], ['villager2', -5, -18.8, -2.6], ['villager3', -10.2, -25.6, 0.8], ['elizabeth', -5.6, -25.6, -0.8]].forEach((n, i) => W.npc(n[0], n[1], 2.4, n[2], n[3] + PI, { key: 'guest' + i, anim: { cheer: true } })); }, narr: 'The whole town came out for the wedding. There was music, dancing, and far too much bread.' },
        { who: 'joseph', text: 'Mary, I promise to love you, and to take care of you and the baby, always.' },
        { who: 'mary', text: 'And I promise to love you, Joseph. God brought us together, and he will go with us wherever we go.' },
        { narr: 'And so Joseph took Mary home to be his wife, just as the angel had told him.' }
      ] });
    });
    /* ================= set dressing: neighbours, animals, carts and clutter all over the hill ================= */
    // the lower courtyard: a cart, a donkey you can ride, two neighbours chatting, a sheep in the goat pen
    propAt(W, 'cart', 11, 0, -2.6, 0, { solid: [1.6, 0.8, 1.2] });
    W.animal('donkey', 7, -3.2, { wander: 1.4 }); W.animal('sheep', 23, 8.2, { rot: 2 });
    W.npc('villager3', -14, 0, -3.4, 0.9, { key: 'gossipA' }); W.npc('villager2', -12.7, 0, -4.4, -2.3, { key: 'gossipB' });
    propAt(W, 'jars', -16, 0, -5.3, 0); propAt(W, 'barrel', 12.6, 0, 12.6, 0); propAt(W, 'crates', -1.5, 0, 12.8, 0.2, { solid: [1.4, 1, 1.4] });
    // the market terrace: a third stall with a shopper, a cart by the potter's house, two friends by the west houses
    W.stall(-17, -8.6, '#5a9a4a', 0, { y: 2.4 }); W.npc('child', -17.2, 2.4, -10.2, PI, { key: 'shopper' });
    propAt(W, 'cart', 6.6, 2.4, -24.6, PI / 2, { solid: [1.2, 0.8, 1.6] }); W.animal('goat', 7.4, -30, { y: 2.4, wander: 0.8 });
    W.npc('villager', -0.8, 2.4, -30.2, 0.7, { key: 'marketA' }); W.npc('servant', 0.5, 2.4, -31, -2.4, { key: 'marketB' });
    // the upper terrace around Mary's house: a neighbour, a sheep, stores stacked by the walls
    W.npc('villager2', 24, 4.8, -21, -2.2, { key: 'neighbour' }); W.animal('sheep', 21.5, -17.5, { y: 4.8, wander: 1 });
    propAt(W, 'crates', 11.8, 4.8, -31.5, 0, { solid: [1.4, 1, 1.4] }); propAt(W, 'jars', 11.8, 4.8, -34.4, PI / 2); propAt(W, 'woodpile', 28.2, 4.8, -33, -PI / 2);
    // the lower ledge below the rest stop: a bench and a goat
    propAt(W, 'scene', 33, 2.2, -64.6, 0.4); W.animal('goat', 38.5, -72, { y: 2.2, wander: 1 });
    // over the ravine: a shepherd and his sheep
    W.npc('villager3', 74, HY, -49.5, -2, { key: 'ravineShepherd' });
    W.animal('sheep', 72, -46, { y: HY, wander: 1 }); W.animal('sheep', 76.5, -53, { y: HY, wander: 1 }); W.animal('sheep', 69.5, -56, { y: HY, rot: 1 });
    // Elizabeth's village: a stall, neighbours, a sheep pen, a donkey and goats
    W.stall(78, -87.5, '#c84a3a', 0, { y: PY }); W.npc('villager', 78, PY, -89.2, PI, { key: 'villageShopper' });
    W.npc('villager2', 87.6, PY, -99.4, 2.4, { key: 'villageA' }); W.npc('child', 88.8, PY, -100.6, -0.8, { key: 'villageB', anim: { cheer: true } });
    W.npc('villager3', 64.5, PY, -96, -1.2, { key: 'villageC' });
    W.fence(66, -108, 72, -108, { y: PY }); W.fence(66, -108, 66, -111.5, { y: PY }); W.fence(72, -108, 72, -111.5, { y: PY });
    W.animal('sheep', 68, -110, { y: PY, wander: 0.7 }); W.animal('sheep', 70.4, -109.8, { y: PY, rot: 2 });
    W.animal('donkey', 58.5, -87, { y: PY, wander: 1 }); W.animal('goat', 57, -94, { y: PY, wander: 0.8 });
    propAt(W, 'cart', 89, PY, -107.5, 0, { solid: [1.6, 0.8, 1.2] }); propAt(W, 'trough', 69, PY, -107.2, 0);

    W.exitPad(-8, -26.5, { needs: READY, y: 2.4 });
    return { start: [0, 0, 6], theme: DAY };
  }
};
})(window.XB);

/* Bricks of Bethlehem, Level 7: Hosanna in Jerusalem
   (Matthew 21, Mark 11 and 14, Luke 19 and 22, John 12, 13 and 18).
   A. Bethphage on the top of the Mount of Olives: fetch the colt.
   B. The terraced olive slopes down the mountain: Big Moment "Prepare the Way" (palm branches and cloaks), open edges everywhere.
   C. The temple courts: Big Moment "A House of Prayer" (tables turned over, doves and sheep set free).
   D. The upper city at sunset: follow the man with the water jar, climb to the upper room, Big Moment "Get the Passover Ready", the Last Supper.
   E. The Garden of Gethsemane at night: Big Moment "Keep Watch".
   F. The high priest's courtyard: sneak past the guards to the fire; Peter's denial; the rooster crows.
   Branching routes (each one optional; the plain walk is always there, and every branch rejoins the main path):
   1. Down from Bethphage: the stone steps by the village, or the goat path along the east ridge (rock-to-rock jumps, studs, a heart).
   2. Terrace 1 down to terrace 3: the steps through the middle terrace, or the shepherds' cliff path down the west side (a rail-less plank, a lower ledge, pots and a heart).
   3. Temple courts to the upper city: the old stone bridge, or along the top of the city wall from the Royal Porch onto the rooftops (studs, banners, a heart).
   4. Gethsemane: the steps up to the high garden, or over the tall lamp rock and along a narrow plank (after building its steps; studs, a heart).
   (The courtyard in F already splits: sneak along the ground, or take the high walkway on the wall.)
   Life in every area (see the end of build; people and animals have no collision, the one extra house is solid):
   neighbours, goats, sheep and a camel in Bethphage; once the colt is untied, people with palm branches line the road from the mountain to the temple; listeners, pilgrims with lambs and doves
   in the temple courts; townsfolk, a donkey, washing lines and bunting in the upper city; Gethsemane stays quiet (just trees). */
(function (X) {
'use strict';
const T = THREE, PI = Math.PI;
const DAY = { sky: '#8ec6ee', fog: '#c4dcec', fogNear: 45, fogFar: 140, hemi: 0.95, hemiSky: '#fff4e0', hemiGround: '#8a6a4a', sun: '#fff0d0', sunI: 1.1 };
const DUSK = { sky: '#e89a6a', fog: '#d89a7a', fogNear: 40, fogFar: 120, hemi: 0.85, hemiSky: '#ffd0a8', hemiGround: '#6a4a3a', sun: '#ffb070', sunI: 0.9 };
const NIGHT = { sky: '#101834', fog: '#101834', fogNear: 28, fogFar: 80, hemi: 0.62, hemiSky: '#8a9ad8', hemiGround: '#2a2a2a', sun: '#b8c4ff', sunI: 0.5 };

X.LEVELS[6] = {
  name: 'Hosanna in Jerusalem', place: 'The Mount of Olives and Jerusalem',
  party: ['jesus', 'peter', 'john', 'andrew', 'james'], startParty: ['peter', 'john', 'andrew', 'james'], joins: [],
  artifacts: ["The Colt's Little Bell", 'A Temple Half-Shekel', 'The Passover Cup'],
  goal: 'Find the young donkey in Bethphage. <b>Andrew</b> can pull golden rings with {power}.',
  verse: '"Hosanna to the Son of David! Blessed is he who comes in the name of the Lord!"<b>Matthew 21:9</b>',
  intro: [
    { narr: 'It was springtime, and the Passover feast was coming. Crowds from everywhere were on their way to Jerusalem.' },
    { narr: 'Jesus and his friends came to the little village of Bethphage, on the top of the Mount of Olives. From there you could see the whole city.' },
    { who: 'jesus', text: 'Go into the village ahead of you. You will find a young donkey tied there, one that no one has ever ridden.' },
    { who: 'jesus', text: 'Untie it and bring it here. If anyone asks why you are untying it, tell them, "The Lord needs it."' },
    { who: 'peter', text: 'A donkey? All right, Lord. Come on, everyone!' }
  ],
  outro: [
    { narr: 'Early the next morning, the leaders took Jesus to Pilate, the Roman governor.' },
    { narr: 'What came next was the hardest day of all. Jesus knew it was coming, and he did not run away, because he loved the whole world.' },
    { narr: 'But hold on. This is not the end of the story.' }
  ],
  build(W, G) {
    const rnd = X.rnd;
    const pickPot = () => X.pick(['pot', 'pot', 'amphora', 'basketp', 'sack', 'fruit']);
    // a Big Moment that can't start again once it's finished
    const moment = (o) => { const od = o.onDone; let m = null; o.onDone = () => { if (m) m.started = true; if (od) od(); }; m = W.moment(o); return m; };
    // a row of pillars standing on a raised floor
    const pillars = (x, z1, z2, y, h, color) => {
      for (let z = z1; z >= z2; z -= 3) W.box(x, y, z, 0.7, h, 0.7, color || '#efe6d0');
      W.box(x, y + h, (z1 + z2) / 2, 1.4, 0.5, Math.abs(z1 - z2) + 1, color || '#efe6d0', { solid: false });
    };
    // town houses far away (no collision)
    const farHouses = (cx, cz, r, n, y, lit) => {
      for (let i = 0; i < n; i++) {
        const a = rnd(0, PI * 2), d = r * rnd(0.85, 1.15), h = rnd(3, 7), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
        W.box(x, y - 3, z, rnd(3, 6), h + 3, rnd(3, 6), X.pick(['#c8b090', '#b8a080', '#d8c4a0', '#a89070']), { solid: false, cast: false });
        if (lit && Math.random() < 0.6) W.deco(new T.BoxGeometry(0.5, 0.5, 0.5), '#ffd27a', x, y + rnd(1, h - 0.5), z, 'glow');
      }
    };
    // a lamp that a task lights
    const lampOn = (x, y, z) => {
      W.deco(new T.ConeGeometry(0.22, 0.5, 7), '#ffb030', x, y + 0.3, z, 'add');
      const l = new T.PointLight(0xffb050, 1.4, 12); l.position.set(x, y + 0.8, z); W.root.add(l);
      W.sparkle(new T.Vector3(x, y + 0.6, z), 0xfff0a0, 14);
    };
    const bowl = (x, y, z) => { W.deco(new T.CylinderGeometry(0.1, 0.16, 1.1, 8), '#6a5a4a', x, y + 0.55, z); W.deco(new T.CylinderGeometry(0.4, 0.2, 0.25, 12), '#8a6a4a', x, y + 1.2, z); return y + 1.25; };

    /* ======================= A. Bethphage, on the top of the Mount of Olives (top y 8) ======================= */
    W.valley(-160, 80, 60, -210, -13, '#7a8a5a');
    W.ringScenery(-35, -78, 80, 120, { n: 34 });
    W.cliff(-24, 14, 26, -22, 8, '#c0ae84', { grass: 50 });
    W.checkpoint(6, 0, 8);
    // Jesus waits at the lookout
    W.npc('jesus', -6, 8, 6, PI * 0.15, { key: 'jesusTop' });
    W.olive(-10, 10, 8); W.olive(12, 11, 8, 0.9); W.olive(-21, -4, 8, 1.1); W.bush(4, 12, 8); W.bush(-2, 11.5, 8);
    W.house(-15, 2, 6, 5, 3.4, null, { y: 8, face: 1 });
    W.house(-15.5, -9, 5, 6, 3.8, null, { y: 8, face: 1, awning: '#c84a3a' });
    W.house(7, 2, 5, 5, 3.2, null, { y: 8, face: 'z' });
    W.house(4, -14, 6, 5, 3, null, { y: 8, face: 'z', stairs: true });
    W.well(-4, -4, { y: 8 });
    W.stall(-8, -16, '#3a6ab8', 0, { y: 8 });
    [[-11, 6], [-10.6, 4.4], [9.8, 6.2], [-6, -12], [-2, -19], [10, -6], [11, -8], [0.5, 5]].forEach(p => W.breakable(pickPot(), p[0], p[1], { y: 8 }));
    W.studLine(-4, 4, 6, 4, 6, 8); W.studRing(-4, -4, 2, 10, 8);
    W.hintZone({ at: [0, 6, 6] }, 'Move: <b>{move}</b> &middot; Jump: <b>{jump}</b> (twice for a double jump) &middot; Use: <b>{use}</b> &middot; Power: <b>{power}</b> &middot; Swing the camera to look around.');
    // the colt's courtyard: walled, with a barred gate
    const CW = '#b8a07a';
    W.box(19, 8, -16, 10.6, 3.8, 0.6, CW); W.box(24, 8, -10, 0.6, 3.8, 12, CW); W.box(14, 8, -10, 0.6, 3.8, 12, CW);
    W.box(15.6, 8, -4, 3.2, 3.8, 0.6, CW); W.box(22.4, 8, -4, 3.2, 3.8, 0.6, CW);
    W.door('coltGate', 19, -4, 3.6, 3.4, { y: 8, color: '#5a3a1a' });
    W.deco(new T.CylinderGeometry(0.1, 0.1, 2.6, 6), '#6a4a2a', 19, 9.3 + 3.2, -3.7);
    W.ring(19, 8 + 4.4, -3.6, 'coltGate', { who: 'andrew' });
    W.hintZone({ at: [19, -1, 4] }, 'The gate is bolted from the inside. <b>Andrew</b> can pull the golden ring above it: switch with <b>{swap}</b>, then press <b>{power}</b>.');
    const colt = W.animal('donkey', 20.5, -11, { scale: 0.75, rot: -PI / 2 });
    W.deco(new T.CylinderGeometry(0.1, 0.12, 1.4, 8), '#6a4a2a', 22.5, 8.7, -11);
    W.box(17, 8, -14, 3, 0.4, 2, '#c8a860', { solid: false });
    W.studRing(19, -10, 2, 8, 8, 10);
    W.task(19, 8, -9, null, { id: 'coltFound', label: 'Press <b>{power}</b> to untie the young donkey', value: 500, hint: false });
    W.on('coltFound', () => {
      W.npc('villager', 16.5, 8, -6.5, PI * 0.7, { key: 'owner1' }); W.npc('villager2', 21.8, 8, -6.2, -PI * 0.7, { key: 'owner2' });
      G.runScene({ lines: [
        { who: 'villager', text: 'Hey! What are you doing? Why are you untying our colt?' },
        { who: 'john', text: 'The Lord needs it.' },
        { who: 'villager2', text: 'The Lord? Then of course! Take him. Look how calm he is. It is as if he knew someone special was coming.' },
        { fn: () => { W.slideTo(colt.g, -4, 4, 3, PI); }, who: 'jesus', text: 'Thank you, my friends. Now the road down the mountain must be made ready.' },
        { who: 'andrew', text: 'Look! People are coming out of every house. They are cutting palm branches!' },
        { who: 'peter', text: 'Let\'s help them. Palm branches and cloaks, all along the road down to the city!' }
      ], post: () => { W.removeNpc('owner1'); W.removeNpc('owner2'); }, goal: 'Take the steps down the mountain, north of the village. Careful near the edges!' });
    });
    // treasure 1: on top of the old watchtower (James can jump that high)
    W.box(-19, 8, -18, 2.6, 4.2, 2.6, '#c8b898');
    W.box(-19, 12.2, -18, 2.8, 0.3, 2.8, '#b8a888', { solid: false });
    const a1 = W.artifact(-19, 12.2, -18, 0);
    W.hideWhenGot(W.hintIcon(-19, 15.3, -18, 'james'), a1);
    W.hintZone({ at: [-17, -14, 4] }, 'Too high to reach! <b>James</b> can make a super jump: press <b>{power}</b>.');
    // the overlook ledge behind a boulder (Peter is strong enough to move it)
    W.cliff(26, 5, 34, -3, 8, '#c0ae84');
    W.cracked(27.2, 8, 1, 2.4, 3.6, 8, { who: 'peter' });
    W.studLine(29, 3.5, 33, -2, 6, 8, 100); W.studRing(31, 1, 1.2, 6, 8, 100);
    W.breakable('basketp', 32.5, 3.6, { y: 8 }); W.breakable('pot', 32.6, -1.5, { y: 8 });
    // BRANCH 1: two ways down the mountain. The stone steps (west), or the goat path along the east ridge:
    // a rocky shelf, two stepping rocks and a ledge that joins the east end of terrace 1.
    W.palm(22.5, -20.6, 8, 3.4);
    W.cliff(15, -22, 21, -27, 7.2, '#b8a878', { grass: 4 });
    W.stones([[19.5, -29.6, 0.9, 0], [16.8, -32.3, 0.9, -0.4]], 6.6, '#b0a080');
    W.cliff(11.5, -34, 17.5, -40, 5.5, '#b8a878', { grass: 6 });
    W.studLine(18, -23.2, 18, -26.4, 3, 7.2, 50); W.studLine(19.5, -29.6, 19.5, -29.6, 1, 6.6, 100); W.studLine(16.8, -32.3, 16.8, -32.3, 1, 6.2, 100);
    W.studLine(15.5, -35, 13, -38.5, 4, 5.5, 50);
    W.breakable('basketp', 16, -38.6, { y: 5.5, heart: true });
    W.hintZone({ at: [18, -20, 4], y: 8 }, 'Two ways down the mountain: the stone steps by the village, or the goat path along this ridge. Jump from rock to rock!');

    /* ======================= B. Down the Mount of Olives: three terraces ======================= */
    // terrace 1 (top 5.5)
    W.cliff(-34, -22, 12, -40, 5.5, '#b8a878', { grass: 40 });
    W.steps(-2, -22, -2, -30, 8, 5.5, 3.2, '#c8b898');
    W.checkpoint(-31, -2, 5.5);
    [[-28, -26], [-20, -36], [-12, -27], [8, -26], [-26, -37]].forEach((p, i) => W.olive(p[0], p[1], 5.5, 0.9 + (i % 3) * 0.15));
    W.box(4, 5.5, -34, 2, 2.8, 2, '#a88a5a'); W.box(6.6, 5.5, -36.4, 1.6, 1.4, 1.6, '#a88a5a');
    W.palm && W.palm(1.5, -36, 5.5);
    [[-8, -24], [-30, -30], [10, -38], [-16, -38]].forEach(p => W.breakable(pickPot(), p[0], p[1], { y: 5.5 }));
    W.studLine(-30, -24, -6, -24, 8, 5.5);
    // stepping stones to the west outcrop
    W.stones([[-36.6, -36], [-40.2, -38.6], [-43.6, -41.4]], 5.5);
    W.cliff(-52, -42, -42, -51, 5.5, '#b8a878', { grass: 10 }); W.olive(-49, -49, 5.5, 0.8);
    W.studLine(-36.6, -36, -43.6, -41.4, 4, 6.5, 100);
    // BRANCH 2: the shepherds' cliff path down the west side: a narrow plank with no rails, a lower ledge,
    // then steps straight down to terrace 3 (skipping the middle terrace and its steps)
    W.palm(-31, -38.6, 5.5, 3.4);
    W.plank(-27, -40, -27, -46.5, 5.5, 1.3);
    W.cliff(-31, -46.5, -23, -53, 4.2, '#b0a070', { grass: 6 });
    W.steps(-27, -53, -27, -58.2, 4.2, 0.5, 2.4, '#c8b898');
    W.studLine(-27, -41, -27, -46, 4, 5.5, 50);
    W.breakable('basketp', -30, -52, { y: 4.2, heart: true }); W.breakable('pot', -24, -47.6, { y: 4.2 }); W.breakable('sack', -24.2, -52.2, { y: 4.2 });
    W.hintZone({ at: [-27, -37.5, 3.5], y: 5.5 }, 'Two ways down: the stone steps through the middle terrace, or the narrow shepherds\' path down the west cliff.');
    // terrace 2 (top 3)
    W.cliff(-12, -40, 20, -58, 3, '#b0a070', { grass: 40 });
    W.steps(6, -40, 6, -48, 5.5, 3, 3.2, '#c8b898');
    W.checkpoint(-50, 4, 3);
    [[-8, -44], [14, -44], [16, -56], [0, -56]].forEach(p => W.olive(p[0], p[1], 3, 1));
    [[-10, -48], [18, -48], [10, -56], [2, -43]].forEach(p => W.breakable(pickPot(), p[0], p[1], { y: 3 }));
    // the stone hut with a boulder in the doorway
    W.box(-9.2, 3, -54, 0.6, 3.5, 6, '#a89878'); W.box(-2.8, 3, -54, 0.6, 3.5, 6, '#a89878'); W.box(-6, 3, -57, 7, 3.5, 0.6, '#a89878');
    W.box(-6, 6.5, -54, 7, 0.4, 6.6, '#8a7a5a');
    W.cracked(-6, 3, -51.2, 5.8, 3.5, 0.8, { who: 'peter' });
    // the island to the east, and its drawbridge
    W.cliff(29, -44, 38, -56, 3, '#b0a070', { grass: 12 }); W.olive(35, -54, 3, 0.8);
    W.deco(new T.CylinderGeometry(0.12, 0.12, 2.8, 8), '#6a4a2a', 19.4, 4.4, -47.6);
    W.ring(19.4, 5.6, -47.4, 'drawbridge', { who: 'andrew' });
    W.on('drawbridge', () => W.popIn(() => W.plank(20, -50, 29, -50, 3, 2)));
    W.hintZone({ at: [16, -50, 4] }, 'The plank bridge to the island is pulled up. <b>Andrew</b> can pull the ring to let it down.');
    // terrace 3 (top 0.5)
    W.cliff(-34, -58, 14, -78, 0.5, '#b8a878', { grass: 40 });
    W.steps(-8, -58, -8, -66, 3, 0.5, 3.2, '#c8b898');
    W.checkpoint(-68, -8, 0.5);
    W.house(6, -70, 5, 5, 3.2, null, { y: 0.5, face: -1 });
    W.house(-24, -72, 5, 5, 3.6, null, { y: 0.5, face: 1, awning: '#e8c040' });
    [[-30, -62], [10, -62], [-16, -76]].forEach(p => W.olive(p[0], p[1], 0.5, 0.9));
    [[-4, -74], [-20, -62], [12, -76], [0, -61]].forEach(p => W.breakable(pickPot(), p[0], p[1], { y: 0.5 }));
    W.build(0, -66, () => W.steps(2.6, -66, 2.6, -71, 0.5, 3.7, 1.8, '#c8a878'), { y: 0.5, value: 400 });
    // the lonely rock to the west, reached by a moving platform
    W.cliff(-52, -64, -46, -72, 0.5, '#b8a878'); W.bush(-50, -70, 0.5);
    W.mover(-35.6, -68, -44.4, -68, 0.5, 3, 3, { period: 7 });
    // the Kidron valley: a plank bridge, and stepping stones
    W.plank(-14, -78, -14, -90, 0.5, 2.2);
    W.stones([[4, -80.5], [4.4, -84], [4, -87.5]], 0.5);
    W.studLine(-14, -79, -14, -89, 6, 1);
    // Big Moment: prepare the way
    const PREP = 'prepWay';
    moment({ area: [-34, -22, 12, -40], y: 5.5, needsDone: 'coltFound', name: 'Prepare the Way', id: PREP, needs: 8,
      msg: 'Find <b>5 palm branches</b> and <b>3 cloaks</b> to spread on the road down the mountain.',
      lines: [
        { narr: 'All along the road, people were cutting branches from the palm trees and spreading their cloaks on the ground.' },
        { who: 'james', text: 'We need five palm branches and three cloaks for the road. Some are up high, some are down low, and some are out on the edges!' }
      ],
      onDone: () => triumph() });
    W.on('coltFound', () => {
      W.collect('palm', -24, -32, PREP, { y: 5.5, msg: 'A palm branch from the olive grove!' });
      W.collect('palm', 4, -34, PREP, { y: 8.3, msg: 'A palm branch from the top of the tree stump!' });
      W.collect('palm', -47, -46.5, PREP, { y: 5.5, msg: 'A palm branch from the windy outcrop!' });
      W.collect('palm', 34, -48, PREP, { y: 3, msg: 'A palm branch from the island!' });
      W.collect('palm', -49, -67, PREP, { y: 0.5, msg: 'A palm branch from the lonely rock!' });
      W.collect('cloak', -6, -55, PREP, { y: 3, msg: 'An old shepherd\'s cloak, left in the stone hut!' });
      W.collect('cloak', 6, -70, PREP, { y: 3.7, msg: 'A bright cloak drying on the roof!' });
      W.npc('villager3', 11, 3, -51, -PI / 2, { key: 'cloakman', anim: { cheer: true } });
      W.collect('cloak', 9.6, -52.4, PREP, { y: 3, msg: '"Here, take my cloak! Hosanna!"' });
    });
    function triumph() {
      W.npc('jesus', -14, 0.9, -74, PI, { key: 'jesusRide', anim: { kneel: true } });
      colt.g.position.set(-14, 0.5, -74); colt.g.rotation.y = PI; colt.g.scale.setScalar(0.85);
      const crowd = [['villager', -17, -70], ['villager2', -11, -70], ['villager3', -17.5, -76], ['child', -10.5, -76], ['servant', -18, -73], ['moneychanger', -10, -73.2]];
      crowd.forEach((c, i) => W.npc(c[0], c[1], 0.5, c[2], c[1] < -14 ? PI / 2 : -PI / 2, { key: 'crowd' + i, anim: { cheer: true } }));
      for (let i = 0; i < 6; i++) W.collect && W.deco(new T.BoxGeometry(0.9, 0.05, 0.6), X.pick(['#a83a3a', '#3a6ab8', '#6a8a3a', '#a8783a', '#3a9a3a']), -14 + rnd(-0.6, 0.6), 0.53, -79 - i * 1.8);
      G.runScene({ lines: [
        { cam: [-14, 1, -74], narr: 'Jesus rode the young donkey down the Mount of Olives, over the cloaks and the palm branches.' },
        { narr: 'Long ago, the prophet Zechariah had written: "See, your king comes to you, gentle and riding on a donkey."' },
        { who: 'villager', text: 'Hosanna! Hosanna to the Son of David!' },
        { who: 'child', text: 'Blessed is the one who comes in the name of the Lord!' },
        { who: 'villager2', text: 'Blessed is the King of Israel! Hosanna in the highest heaven!' },
        { who: 'peter', text: 'Some of the Pharisees are telling him to make everyone be quiet.' },
        { who: 'jesus', text: 'I tell you, if they keep quiet, the stones will cry out.' },
        { narr: 'When Jesus saw the city, he wept over it, because he loved its people so much.' },
        { who: 'jesus', text: 'Come. We are going to my Father\'s house: the temple.' }
      ], to: [-14, 0.5, -77], post: () => {
        W.removeNpc('jesusRide'); crowd.forEach((c, i) => W.removeNpc('crowd' + i)); W.removeNpc('cloakman');
        colt.g.position.set(-20, 0.5, -77);
        G.setParty(['jesus', 'peter', 'john', 'andrew', 'james'], [-14, 0.5, -77]);
        W.trigger('entryDone');
      }, goal: 'Cross the Kidron Valley to the temple. <b>Jesus</b> can do anything: switch to him with <b>{swap}</b>.' });
    }

    /* ======================= C. The temple courts (top 0.5) ======================= */
    const STONE = '#d4c4a0';
    W.cliff(-24, -90, 24, -146, 0.5, STONE);
    W.checkpoint(-93, -14, 0.5);
    // Solomon's Colonnade (east, top 3.5)
    W.cliff(24, -92, 32, -142, 3.5, '#ccbc98');
    W.steps(19, -100, 24, -100, 0.5, 3.5, 3, STONE);
    pillars(30.5, -94, -140, 3.5, 4); pillars(25.5, -106, -140, 3.5, 4);
    // the Royal Porch (west, top 3.5), reached by building some steps
    W.cliff(-32, -96, -24, -136, 3.5, '#ccbc98');
    pillars(-30.5, -98, -134, 3.5, 4);
    W.build(-19.5, -108, () => W.steps(-19, -112, -24, -112, 0.5, 3.5, 2.6, STONE), { y: 0.5, value: 400 });
    // the plank out over the valley to treasure 2
    W.plank(-32, -118, -46, -118, 3.5, 1.2);
    W.cliff(-49.5, -116, -46, -120, 3.5, '#d8ccb0');
    W.artifact(-47.8, 3.5, -118, 1);
    // BRANCH 3: along the top of the city wall, from the south end of the Royal Porch over to the rooftops of the
    // upper city (the other way is the old stone bridge below)
    W.box(-43.5, -12, -126.5, 23, 15.5, 2.2, '#cfc0a0');
    W.box(-54.4, 3.5, -126.5, 1.2, 0.3, 2.2, '#cfc0a0');
    for (let x = -34; x >= -52; x -= 3) W.box(x, 3.5, -125.55, 1, 0.6, 0.3, '#bfb090', { solid: false });
    W.banner(-38, 2.2, -127.65, '#c84a3a', 0, 2); W.banner(-46, 2.2, -127.65, '#3a6ab8', 0, 2);
    W.studLine(-34, -126.5, -53, -126.5, 10, 3.5, 50);
    W.breakable('amphora', -51.5, -126.8, { y: 3.5, heart: true });
    W.hintZone({ at: [-28, -132, 4], y: 3.5 }, 'Two ways to the upper city: the old stone bridge below, or along the top of the city wall to the rooftops!');
    W.hintZone({ at: [-23, -140, 3] }, 'The bridge goes over to the upper city. (There is a high way too: along the city wall from the Royal Porch.)');
    // the temple itself, up on its platform
    W.cliff(-18, -146, 18, -182, 2, '#dccca8');
    W.steps(0, -140, 0, -146, 0.5, 2, 8, STONE);
    W.temple(0, -166, 1.3);
    W.blocker(0, -166, 17, 14, 16, 2);
    farHouses(-10, -120, 70, 26, -1, false);
    // money changers' tables
    const PRAYER = 'housePrayer';
    const tables = [[-12, -104], [-3, -114], [7, -106], [12, -120]];
    tables.forEach((t, i) => {
      const g = new T.Group(); g.position.set(t[0], 0.5, t[1]); W.root.add(g);
      const top = new T.Mesh(X.brickGeo(2.4, 0.2, 1.2), X.brickMats('#8a5a2a')); top.position.y = 0.85; top.castShadow = true; g.add(top);
      [[-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45]].forEach(p => { const l = new T.Mesh(new T.BoxGeometry(0.12, 0.8, 0.12), X.mat('#6a4220', 'shiny')); l.position.set(p[0], 0.4, p[1]); g.add(l); });
      for (let k = 0; k < 8; k++) { const c = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.04, 12), X.mat(k % 3 ? '#e8e8f0' : '#e8c040', 'shiny')); c.position.set(rnd(-1, 1), 0.98 + (k % 3) * 0.04, rnd(-0.4, 0.4)); g.add(c); }
      const sol = W.addSolid(t[0] - 1.2, 0.5, t[1] - 0.6, t[0] + 1.2, 1.45, t[1] + 0.6, g);
      W.npc('moneychanger', t[0], 0.5, t[1] - 1.2, 0, { key: 'mc' + i });
      W.task(t[0], 0.5, t[1] + 1.4, 'jesus', { id: PRAYER, label: 'Press <b>{power}</b> to turn over the money changers\' table', value: 400, fn: () => {
        X.sfx('break'); g.rotation.z = 1.4; g.position.y = 0.1; sol.on = false;
        W.studBurst(new T.Vector3(t[0], 1.4, t[1]), 200);
        const n = W.npcs['mc' + i]; if (n) W.slideTo(n.f.root, t[0] + (t[0] < 0 ? -6 : 6), t[1] - 3, 1.6);
      } });
    });
    // dove cages up on the Royal Porch
    const cage = new T.Group(); cage.position.set(-28, 3.5, -104); W.root.add(cage);
    for (let k = 0; k < 3; k++) { const c = new T.Mesh(new T.BoxGeometry(1, 0.8, 0.8), new T.MeshLambertMaterial({ color: '#b8884a', wireframe: true })); c.position.set((k - 1) * 1.05, 0.4, 0); cage.add(c); const d = W.animalModel('dove'); d.position.set((k - 1) * 1.05, 0.2, 0); cage.add(d); }
    W.deco(new T.CylinderGeometry(0.1, 0.1, 2.4, 6), '#6a4a2a', -26, 4.7, -102);
    W.ring(-26, 6, -101.8, PRAYER, { who: 'andrew', onPull: () => {
      X.sfx('chime'); cage.visible = false;
      for (let k = 0; k < 5; k++) W.animal('dove', -28 + rnd(-3, 3), -104 + rnd(-3, 3), { fly: true, y: rnd(6, 10) });
      G.message('The cage doors swing open and the doves fly free!', 2.4); W.trigger(PRAYER);
    } });
    // the sheep pen
    W.fence(9, -126, 19, -126); W.fence(9, -134, 19, -134); W.fence(19, -126, 19, -134); W.fence(9, -126, 9, -128.6); W.fence(9, -131.4, 9, -134);
    W.blocker(14, -125.9, 10.4, 0.3, 1.2, 0.5); W.blocker(14, -134.1, 10.4, 0.3, 1.2, 0.5); W.blocker(19.1, -130, 0.3, 8, 1.2, 0.5);
    const gate = W.box(9, 0.5, -130, 0.3, 1.2, 2.8, '#7a5a3a');
    const sheep = [0, 1, 2, 3].map(k => W.animal('sheep', 12 + k * 1.6, -129 - (k % 2) * 2, { y: 0.5, rot: PI / 2 }));
    W.task(6.8, 0.5, -130, 'peter', { id: PRAYER, label: 'Press <b>{power}</b> to lift the heavy gate bar and let the sheep go', value: 400, fn: () => {
      gate.solid.on = false; W.root.remove(gate.mesh); X.sfx('baa');
      sheep.forEach((s, k) => W.slideTo(s.g, -6 + k * 3, -136 + (k % 2) * 3, 2.5 + k * 0.3, -PI / 2));
    } });
    [[-20, -94], [20, -94], [-20, -140], [-10, -138], [16, -112], [28, -96], [28, -138], [-28, -130]].forEach(p => W.breakable(X.pick(['pot', 'amphora', 'basketp', 'sack']), p[0], p[1], { y: Math.abs(p[0]) > 24 ? 3.5 : 0.5 }));
    W.studRing(0, -118, 4, 16, 0.5); W.studLine(27, -96, 27, -138, 12, 3.5); W.studLine(-28, -98, -28, -134, 10, 3.5, 100);
    moment({ area: [-24, -90, 24, -98], needsDone: 'entryDone', name: 'A House of Prayer', id: PRAYER, needs: 6,
      msg: 'Turn over the <b>4 money tables</b> (Jesus), free the <b>doves</b> (Andrew) and let the <b>sheep</b> out (Peter).',
      lines: [
        { narr: 'The temple was supposed to be a quiet place to pray. But the courts were full of people buying, selling and shouting about money.' },
        { who: 'john', text: 'Listen to it! They are charging the poor families far too much for doves to offer to God.' },
        { who: 'jesus', text: 'This is my Father\'s house. It is time to make it a place of prayer again.' }
      ],
      onDone: () => {
        W.npc('child', -2, 0.5, -98, PI, { key: 'kid1', anim: { cheer: true } }); W.npc('child', 2, 0.5, -98.5, PI, { key: 'kid2', anim: { cheer: true } });
        G.runScene({ lines: [
          { who: 'jesus', text: 'It is written, "My house will be called a house of prayer." But you have turned it into a den of robbers.' },
          { narr: 'Then the blind and the lame came to Jesus at the temple, and he healed them.' },
          { who: 'child', text: 'Hosanna to the Son of David!' },
          { narr: 'Some leaders were angry that the children were shouting. But Jesus said, "From the lips of children, God has called forth praise."' },
          { narr: 'A few days later, it was the day to get the Passover meal ready.' },
          { who: 'peter', text: 'Lord, where do you want us to get the Passover meal ready?' },
          { who: 'jesus', text: 'Go into the city. A man carrying a jar of water will meet you. Follow him to the house he goes into.' },
          { who: 'jesus', text: 'Ask the owner, "The Teacher asks, where is the guest room?" He will show you a large room upstairs, all ready.' },
          { who: 'john', text: 'Come on, Peter. The old stone bridge on the west side goes over to the upper city.' }
        ], post: () => {
          W.removeNpc('kid1'); W.removeNpc('kid2');
          G.setParty(['peter', 'john']); G.applyTheme(DUSK);
          startJarMan();
        }, goal: 'Cross the bridge on the west side of the temple courts and follow the <b>man with the water jar</b>.' });
      } });

    /* ======================= D. The upper city at sunset (top 0.5) ======================= */
    // the bridge from the temple to the upper city (no rails!)
    W.box(-37, -0.5, -140, 26, 1, 3.4, '#d8ccb0');
    for (let x = -28; x >= -46; x -= 6) W.box(x, -12, -140, 1.6, 11.5, 2.8, '#c8bca0', { solid: false, cast: false });
    W.cliff(-96, -118, -50, -162, 0.5, '#c8b498');
    W.checkpoint(-140, -53, 0.5);
    W.house(-58, -126, 6, 6, 3.5, null, { y: 0.5, face: 'z' });
    W.house(-58, -153, 6, 8, 3.5, null, { y: 0.5, face: 1, awning: '#3a6ab8' });
    W.house(-70, -124, 6, 6, 4.5, null, { y: 0.5, face: 'z' });
    W.house(-72, -140, 8, 6, 3.5, null, { y: 0.5, face: 'z', awning: '#c84a3a' });
    W.house(-84, -126, 6, 6, 3.5, null, { y: 0.5, face: 1, stairs: true });
    W.house(-92, -138, 5, 6, 3, null, { y: 0.5, face: 1 });
    W.house(-66, -158, 8, 5, 3, null, { y: 0.5, face: 'z' });
    // rooftop planks between houses
    W.plank(-61, -124, -67, -124, 4, 1.2); W.plank(-73, -124, -81, -124, 4.5, 1.2);
    W.studLine(-61, -124, -81, -124, 10, 4.6);
    W.stall(-64, -132, '#e8c040', 0, { y: 0.5 }); W.stall(-80, -134, '#5a9a4a', PI, { y: 0.5 });
    W.well(-64, -146, { y: 0.5 });
    [[-52, -120], [-53, -160], [-66, -150], [-78, -158], [-94, -120], [-94, -160], [-62, -138], [-88, -134]].forEach(p => W.breakable(pickPot(), p[0], p[1], { y: 0.5 }));
    W.studLine(-53, -138, -76, -134, 10, 0.5);
    // treasure 3: the balcony out over the valley, from the roof of the house with the steps
    W.plank(-87, -124, -99, -124, 4, 1.4);
    W.cliff(-104, -120, -99, -128, 4, '#b8a488');
    W.artifact(-101.5, 4, -124, 2);
    W.lip(-104, -128, -99, -128.4, 4);
    // the house with the upper room
    W.house(-86, -150, 10, 8, 3.5, '#d8c4a0', { y: 0.5, face: 'z', plant: false });
    const RW = '#e0cca8';
    W.box(-87, 4, -153.7, 8, 2.8, 0.6, RW); W.box(-90.7, 4, -150, 0.6, 2.8, 8, RW);
    W.box(-87, 4, -146.3, 8, 2.8, 0.6, RW);
    W.box(-83.3, 4, -152.6, 0.6, 2.8, 2.8, RW); W.box(-83.3, 4, -147.4, 0.6, 2.8, 2.8, RW);
    [-152, -150, -148].forEach(z => W.deco(new T.BoxGeometry(8.4, 0.25, 0.25), '#6a4a2a', -87, 6.9, z));
    W.rug(-87, -150, 5, 4, '#7a2a3a', '#e8c040', 4);
    W.steps(-75, -147, -81, -147, 0.5, 4, 2.4, '#c8a878');
    const crates = [];
    for (let k = 0; k < 3; k++) { const c = W.deco(X.brickGeo(1, 1, 1), '#a0703a', -74 - k * 0.1, 1 + k, -147); crates.push(c); }
    const stairBlock = W.blocker(-74.6, -147, 1.4, 2.6, 4, 0.5);
    W.npc('villager', -73, 0.5, -149.5, PI / 2, { key: 'houseOwner' });
    // the man with the water jar
    const PATH = [[-53, -139], [-63, -137], [-64, -131], [-77, -131], [-78, -144], [-72, -147]];
    function startJarMan() {
      const n = W.npc('villager3', PATH[0][0], 0.5, PATH[0][1], -PI / 2, { key: 'jarman' });
      const jar = W.itemModel('jar'); jar.scale.setScalar(0.6); jar.position.y = 1.95; n.f.root.add(jar);
      let i = 0, moving = false, waitT = 0;
      W.updaters.push(dt => {
        const m = W.npcs.jarman; if (!m || i >= PATH.length) return;
        if (moving) {
          const tx = PATH[i][0], tz = PATH[i][1], dx = tx - m.pos.x, dz = tz - m.pos.z, d = Math.hypot(dx, dz);
          m.f.root.rotation.y = Math.atan2(dx, dz); m.anim.speed = 3;
          if (d < 0.1) { moving = false; m.anim.speed = 0; waitT = 0; if (i === PATH.length - 1) { i++; W.trigger('jarDone'); } }
          else { const s = Math.min(d, dt * 3); m.pos.x += dx / d * s; m.pos.z += dz / d * s; }
          return;
        }
        waitT += dt;
        if (waitT > 0.6 && G.mode === 'play' && G.players().some(p => Math.hypot(p.pos.x - m.pos.x, p.pos.z - m.pos.z) < 5)) { i++; if (i < PATH.length) moving = true; }
      });
    }
    W.on('jarDone', () => G.runScene({ lines: [
      { who: 'peter', text: 'Excuse me, sir! The Teacher asks: where is the guest room, where he can eat the Passover with his friends?' },
      { who: 'villager', text: 'The Teacher! Yes, yes, it is all ready. A large room upstairs. Let me move these crates.' },
      { who: 'john', text: 'Everything happened exactly the way Jesus said it would.' }
    ], post: () => {
      stairBlock.on = false; crates.forEach(c => W.root.remove(c)); W.removeNpc('jarman'); W.trigger('roomOpen');
    }, goal: 'Go up to the upper room and get the Passover meal ready.' }));
    W.checkpoint(-150, -82, 4);
    // Big Moment: get the Passover ready
    const PASS = 'passover';
    [[-89.6, -153], [-84.4, -153]].forEach(p => { const top = bowl(p[0], 4, p[1]); W.target(p[0], top, p[1], PASS, { style: 'lamp', who: 'john' }); });
    W.target(-87, 6.8, -146.3, PASS, { style: 'lamp', who: 'john' });
    W.task(-87, 4, -150, 'peter', { id: PASS, label: 'Press <b>{power}</b> to carry in the long, low table', value: 500, hint: true, needs: 'roomOpen', fn: () => W.popIn(() => {
      W.box(-87, 4, -150, 5, 0.5, 1.4, '#8a5a2a', { solid: false });
      W.deco(new T.SphereGeometry(0.2, 10, 8), '#d8a050', -88, 4.65, -150).scale.set(1.4, 0.6, 1);
      W.deco(new T.CylinderGeometry(0.12, 0.08, 0.3, 10), '#c8a040', -86, 4.65, -150);
    }) });
    moment({ area: [-91, -154, -81, -146], y: 4, needsDone: 'roomOpen', name: 'Get the Passover Ready', id: PASS, needs: 4,
      msg: '<b>John</b>, light the <b>3 lamps</b> (one is up on the wall). <b>Peter</b>, bring in the <b>table</b>.',
      lines: [{ who: 'john', text: 'The lamps need lighting, and we need the long table for everyone to recline at. Let\'s make it ready for Jesus.' }],
      onDone: () => supper() });
    function supper() {
      const seats = [['jesus', -87, -151.6, 0], ['andrew', -89.4, -151.4, 0.3], ['james', -84.6, -151.4, -0.3], ['matthew', -89.2, -148.6, PI - 0.3], ['thomas', -87, -148.4, PI], ['judas', -84.8, -148.6, PI + 0.3]];
      G.runScene({ lines: [
        { fn: () => { G.applyTheme(NIGHT); seats.forEach(s => W.npc(s[0], s[1], 4, s[2], s[3], { key: 'seat' + s[0], anim: { kneel: true } })); }, narr: 'That evening, Jesus and his twelve friends came to the upper room for the Passover meal.' },
        { narr: 'Jesus got up, wrapped a towel around his waist, poured water into a bowl, and began to wash his friends\' feet, like a servant.' },
        { who: 'peter', text: 'Lord, you will never wash my feet!' },
        { who: 'jesus', text: 'Unless I wash you, Peter, you can\'t be part of what I am doing.' },
        { who: 'peter', text: 'Then not just my feet, Lord! My hands and my head as well!' },
        { who: 'jesus', text: 'I have given you an example. Love one another, the way I have loved you.' },
        { who: 'jesus', text: 'Truly I tell you, one of you is going to betray me.' },
        { who: 'john', text: 'Lord, who is it?' },
        { fn: () => { const j = W.npcs.seatjudas; if (j) W.slideTo(j.f.root, -82, -150, 1.4, PI / 2); }, narr: 'Judas got up and slipped out of the room. And it was night.' },
        { fn: () => W.removeNpc('seatjudas', true), narr: 'Then Jesus took the bread, gave thanks, broke it, and gave it to them.' },
        { who: 'jesus', text: 'This is my body, given for you. Do this in remembrance of me.' },
        { who: 'jesus', text: 'This cup is the new covenant in my blood, which is poured out for you.' },
        { narr: 'When they had sung a hymn, they went out to the Mount of Olives, to a garden called Gethsemane.' }
      ], to: [72, 1, -24], theme: NIGHT, post: () => {
        seats.forEach(s => W.removeNpc('seat' + s[0]));
        W.starfield(500);
        G.setParty(['peter', 'james', 'john'], [72, 1, -24]);
      } });
    }

    /* ======================= E. The Garden of Gethsemane, at night ======================= */
    W.valley(40, 10, 120, -110, -13, '#2a3a2a');
    W.ringScenery(82, -50, 48, 48, { n: 22, colors: ['#3a4a3a', '#2a3a2a', '#4a4a3a'] });
    W.cliff(60, -16, 86, -36, 1, '#5a6a4a', { grass: 25 });
    W.checkpoint(-24, 72, 1);
    W.cliff(56, -36, 92, -56, 2.5, '#5a6a4a', { grass: 30 });
    W.steps(76, -31, 76, -36, 1, 2.5, 3, '#7a7a6a');
    W.checkpoint(-40, 76, 2.5);
    W.cliff(64, -56, 100, -82, 5.5, '#5a6a4a', { grass: 30 });
    W.steps(60, -51, 60, -56, 2.5, 5.5, 2.6, '#7a7a6a');
    W.cliff(58.7, -56, 64.2, -60, 5.5, '#5a6a4a', { grass: 4 }); // a landing at the top of the steps, joining the upper ledge
    W.checkpoint(-60, 70, 5.5);
    [[62, -20], [82, -22], [64, -32], [60, -44], [70, -50], [88, -44], [84, -52], [68, -66], [96, -62], [74, -78], [94, -78]].forEach((p, i) => W.olive(p[0], p[1], p[1] > -36 ? 1 : p[1] > -56 ? 2.5 : 5.5, 1 + (i % 3) * 0.15));
    for (let i = 0; i < 6; i++) W.rock(rnd(62, 98), rnd(-60, -80), rnd(0.5, 0.9), { y: 5.5 });
    W.studLine(64, -20, 84, -20, 8, 1); W.studLine(58, -40, 58, -54, 6, 2.5); W.studLine(66, -60, 96, -60, 10, 5.5);
    // the prayer rock
    W.box(82, 5.5, -76, 2.6, 0.7, 2, '#8a8a7a');
    // lamp A: across the stepping stones on the east outcrop
    W.stones([[94.5, -45], [97.6, -46.6]], 2.5, '#7a7a6a');
    W.cliff(99, -40, 107, -50, 2.5, '#5a6a4a');
    // lamp B: behind a boulder at the east end of the upper ledge
    W.cliff(100, -64, 110, -72, 5.5, '#5a6a4a');
    W.cracked(101.2, 5.5, -68, 2.4, 3.6, 8, { who: 'peter' });
    // lamp C: on top of a tall rock in the middle garden (James can jump up)
    W.box(70, 2.5, -44, 2.4, 4.2, 2.4, '#6a6a5a');
    const WATCH = 'watch';
    const lampAt = (x, y, z, label) => { const top = bowl(x, y, z); W.task(x, y, z + 1.2, 'john', { id: WATCH, label, value: 400, hintY: 3.2, fn: () => lampOn(x, top, z) }); };
    lampAt(103, 2.5, -46, 'Press <b>{power}</b> to light the lamp on the rocks');
    lampAt(106, 5.5, -69, 'Press <b>{power}</b> to light the lamp by the old olive press');
    W.task(70, 6.7, -44, 'john', { id: WATCH, label: 'Press <b>{power}</b> to light the lamp on the high rock', value: 400, fn: () => lampOn(70, 6.7, -44.6) });
    W.build(75, -41, () => W.steps(77.2, -44, 71.2, -44, 2.5, 6.7, 1.8, '#7a7a6a'), { y: 2.5, value: 400 });
    W.hintZone({ at: [72, -40, 4] }, 'A lamp up on the tall rock! Hold <b>{use}</b> on the loose bricks to build some steps up to it.');
    // BRANCH 4: from the top of the tall rock, a narrow plank runs up over the middle garden to the high ledge
    // (the other way up is the steps on the west side)
    W.plank(70.6, -45.2, 70.6, -57.6, 6.7, 1.2, '#6a5a3a');
    W.studLine(70.6, -47, 70.6, -56, 6, 6.7, 50);
    W.breakable('pot', 72.5, -58.4, { y: 5.5, heart: true });
    W.hintZone({ at: [70, -44, 1.6], y: 6.7 }, 'Two ways up to the high garden: the steps on the west side, or this narrow plank. Careful in the dark!');
    moment({ at: [72, -24, 7], y: 1, name: 'Keep Watch', id: WATCH, needs: 3,
      msg: 'The garden is dark. Help <b>John</b> light <b>3 lamps</b> while Jesus prays. (Who can reach them?)',
      onStart: () => { W.npc('jesus', 82, 6.2, -76, PI, { key: 'jesusPray', anim: { kneel: true, pray: true } }); },
      lines: [
        { narr: 'The garden was dark and quiet. Jesus took Peter, James and John a little farther with him.' },
        { who: 'jesus', text: 'My soul is very sad, so sad I feel like I could die. Stay here and keep watch with me.' },
        { narr: 'Then Jesus went a little farther up the hill, about a stone\'s throw away, and knelt down to pray.' },
        { who: 'peter', text: 'It is so dark. Let\'s light the lamps around the garden, so we can keep watch.' }
      ],
      onDone: () => G.runScene({ lines: [
        { cam: [82, 6, -76], who: 'jesus', text: 'Father, if you are willing, take this cup of suffering away from me. Yet not my will, but yours be done.' },
        { fn: () => { W.heavenLight(82, -76, 5.5, 1.2); W.npc('angel', 82, 7, -78, 0, { key: 'angelG', anim: { glide: true } }); X.sfx('choir'); }, narr: 'An angel from heaven appeared to Jesus and gave him strength.' },
        { narr: 'Meanwhile, the disciples sat down by the lamps. Their eyes grew heavy... and one by one, they fell asleep.' },
        { fn: () => W.removeNpc('angelG', true), who: 'jesus', text: 'Peter, are you asleep? Couldn\'t you keep watch for one hour?' },
        { who: 'jesus', text: 'Watch and pray, so that you will not give in when you are tested. The spirit is willing, but the body is weak.' },
        { fn: () => {
          W.npc('judas', 72, 5.5, -63, PI * 0.8, { key: 'tJudas' });
          [[69, -61], [74, -60.5], [71, -59]].forEach((p, k) => { W.npc('templeguard', p[0], 5.5, p[1], PI * 0.8, { key: 'tg' + k }); const l = new T.PointLight(0xff9040, 1.2, 9); l.position.set(p[0], 7.5, p[1]); W.root.add(l); W.deco(new T.ConeGeometry(0.15, 0.4, 6), '#ffa020', p[0] + 0.3, 7.4, p[1], 'add'); });
        }, narr: 'Then torches came bobbing up the hill. It was Judas, with a crowd sent by the chief priests.' },
        { who: 'jesus', text: 'Who is it you are looking for?' },
        { who: 'templeguard', text: 'Jesus of Nazareth.' },
        { who: 'jesus', text: 'I am he. If you are looking for me, then let these men go.' },
        { narr: 'They took Jesus away. His friends were afraid, and they ran into the night.' },
        { narr: 'But Peter and John followed at a distance, all the way to the courtyard of the high priest.' }
      ], to: [124, 1, 54], post: () => {
        ['jesusPray', 'tJudas', 'tg0', 'tg1', 'tg2'].forEach(k => W.removeNpc(k));
        G.setParty(['peter', 'john'], [124, 1, 54]);
        W.npc('jesus', 160, 3.6, 32, -PI / 2, { key: 'jesusPorch' });
        W.npc('templeguard', 160, 3.6, 33.6, -PI / 2, { key: 'porchGuard1' }); W.npc('templeguard', 160, 3.6, 30.4, -PI / 2, { key: 'porchGuard2' });
      }, goal: 'Get into the courtyard and make your way to the fire, without the guards seeing you. Try the high walkway along the wall.' }) });

    /* ======================= F. The high priest's courtyard, at night ======================= */
    W.valley(110, 82, 190, -28, -13, '#2a2a2a');
    W.ringScenery(146, 32, 48, 45, { n: 20, colors: ['#3a3a3a', '#4a4a3a', '#3a3a4a'], trees: false });
    farHouses(146, 32, 42, 22, 0, true);
    W.cliff(116, 62, 170, 48, 1, '#7a6a5a');
    W.checkpoint(54, 124, 1);
    W.cliff(132, 48, 166, 6, 1, '#8a7a6a');
    const WALL = '#a89070';
    W.box(135, 1, 48, 6, 4, 0.6, WALL); W.box(154, 1, 48, 24, 4, 0.6, WALL);
    W.box(132, 1, 27, 0.6, 4, 42, WALL); W.box(166, 1, 27, 0.6, 4, 42, WALL);
    W.door('courtGate', 140, 48, 4, 3.6, { y: 1, style: 'wall', color: '#5a3a1a' });
    W.npc('servant', 143, 1, 50.5, PI, { key: 'doorGirl' });
    W.task(140, 1, 51.2, 'john', { id: 'courtGate', label: 'Press <b>{power}</b>: John knows the high priest\'s household. Ask the girl at the door to let Peter in.', value: 400, fn: () => G.message('"Come in, John. And your friend too." The heavy door swings open.', 2.6) });
    W.checkpoint(44, 140, 1);
    // the high walkway along the east wall
    W.box(160, 1, 29, 4, 2.6, 34, '#9a8a6a');
    W.steps(150, 44, 158, 44, 1, 3.6, 2.4, '#9a8a6a');
    W.steps(154, 14, 158, 14, 1, 3.6, 2.4, '#9a8a6a');
    W.studLine(160, 44, 160, 14, 12, 3.6, 100);
    // the porch where Jesus is held
    W.box(160, 3.6, 32, 3.6, 0.3, 5, '#7a6a5a', { solid: false });
    // the fire, and the people around it
    W.campfire(146, 18, { y: 1, reach: 10 });
    W.npc('servant', 144, 1, 16, PI * 0.25, { key: 'fireGirl' }); W.npc('villager2', 148.5, 1, 16.2, -PI * 0.25, { key: 'fireMan' });
    W.npc('templeguard', 146, 1, 15.2, 0, { key: 'fireGuard' });
    [[136, 12], [162, 10], [134, 42], [138, 22]].forEach(p => W.breakable(X.pick(['amphora', 'pot', 'stool', 'woodpile']), p[0], p[1], { y: 1 }));
    // the guards on patrol
    W.guard('templeguard', 140, 36, { y: 1, path: [[136, 36], [152, 36]], view: 5.5 });
    W.guard('templeguard', 151, 30, { y: 1, path: [[151, 32], [151, 20]], view: 5.5 });
    W.guard('templeguard', 140, 26, { y: 1, path: [[138, 26], [138, 12], [144, 10]], view: 5 });
    W.hintZone({ at: [140, 44, 4] }, 'Guards! If one sees you, you\'ll be walked back. Keep out of their lamplight, or go up the steps to the high walkway.');
    W.cineZone({ at: [146, 19.4, 3.2], y: 1, needs: 'courtGate', lines: [
      { narr: 'It was cold, so the servants and guards had made a fire in the middle of the courtyard. Peter sat down with them to keep warm.' },
      { who: 'servant', text: 'You! You were with Jesus of Nazareth, weren\'t you?' },
      { who: 'peter', text: 'Woman, I don\'t know him.' },
      { who: 'villager2', text: 'You are one of them too!' },
      { who: 'peter', text: 'Man, I am not!' },
      { narr: 'About an hour later, another person spoke up.' },
      { who: 'templeguard', text: 'This fellow was certainly with him. Listen to how he talks. He is from Galilee.' },
      { who: 'peter', text: 'Man, I don\'t know what you\'re talking about!' },
      { fn: () => X.sfx('rooster'), narr: 'Just as he was speaking, a rooster crowed.' },
      { cam: [160, 3.6, 32], narr: 'And the Lord turned and looked straight at Peter.' },
      { narr: 'Then Peter remembered what Jesus had told him: "Before the rooster crows today, you will say three times that you don\'t know me."' },
      { narr: 'Peter went outside, and he cried and cried.' },
      { narr: 'It was the saddest night. But Jesus already knew it would happen, and he still loved Peter. Peter\'s story was not over yet.' }
    ], post: () => {
      W.enemies.forEach(e => { W.root.remove(e.f.root); W.root.remove(e.fan); }); W.enemies.length = 0;
      W.trigger('denial');
    }, goal: 'Go back out through the courtyard door.' });
    W.exitPad(128, 55, { needs: 'denial', y: 1 });

    /* ======================= Life and set dressing (people, animals and props have no collision; kept clear of paths and tasks) ======================= */
    let folkN = 0;
    const folk = (id, x, y, z, yaw, anim) => W.npc(id, x, y, z, yaw, { key: 'l7folk' + (folkN++), anim: anim || {} });
    // someone holding up a palm branch
    const palmFolk = (id, x, y, z, yaw, cheer) => { const n = folk(id, x, y, z, yaw, cheer ? { cheer: true } : {}); const p = W.itemModel('palm'); p.scale.setScalar(1.3); p.position.set(0.42, 1.0, 0.15); p.rotation.z = -0.25; n.f.root.add(p); return n; };
    // a pole standing at (x, z) from height y0 up to y
    const pole = (x, z, y0, y) => W.deco(new T.CylinderGeometry(0.06, 0.07, y - y0, 6), '#6a4a2a', x, (y0 + y) / 2, z);
    // a string of little coloured flags between two points
    const bunting = (x1, z1, x2, z2, y) => {
      const len = Math.hypot(x2 - x1, z2 - z1), n = Math.max(3, Math.round(len / 0.9)), yaw = Math.atan2(x2 - x1, z2 - z1);
      W.deco(new T.BoxGeometry(0.03, 0.03, len), '#e8dcc0', (x1 + x2) / 2, y, (z1 + z2) / 2).rotation.y = yaw;
      for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, f = W.deco(new T.ConeGeometry(0.2, 0.45, 3), ['#c84a3a', '#e8c040', '#3a6ab8', '#5a9a4a', '#f2efe6'][i % 5], X.lerp(x1, x2, k), y - 0.25 - Math.sin(k * PI) * 0.3, X.lerp(z1, z2, k)); f.rotation.set(PI, yaw, 0); }
    };
    // a washing line with cloths hung out to dry
    const washLine = (x1, z1, x2, z2, y) => {
      const len = Math.hypot(x2 - x1, z2 - z1), yaw = Math.atan2(x2 - x1, z2 - z1);
      W.deco(new T.BoxGeometry(0.03, 0.03, len), '#d8ccb0', (x1 + x2) / 2, y, (z1 + z2) / 2).rotation.y = yaw;
      for (let k = 0.2; k < 0.85; k += 0.22) W.deco(new T.BoxGeometry(0.05, 0.7, 0.6), X.pick(['#e8e0d0', '#b83a3a', '#3a6ab8', '#d8a030', '#8a3a8a']), X.lerp(x1, x2, k), y - 0.37, X.lerp(z1, z2, k)).rotation.y = yaw;
    };

    // A. Bethphage: neighbours chatting at the well, goats, a little sheep pen and a resting camel
    folk('marybethany', -1.6, 8, -6.6, PI * 0.8); folk('villager3', -6.4, 8, -1.6, -PI * 0.3);
    folk('asher', -19.5, 8, 9, PI * 0.6); folk('innkeeper', -10, 8, -18, -2.1);
    W.animal('goat', -21, 8.5, { y: 8, wander: 1.2 }); W.animal('goat', -20, 11.5, { y: 8, rot: 2 });
    W.fence(15, 6, 22, 6, { y: 8 }); W.fence(15, 11, 22, 11, { y: 8 }); W.fence(22, 6, 22, 11, { y: 8 }); W.fence(15, 6, 15, 7.8, { y: 8 }); W.fence(15, 9.6, 15, 11, { y: 8 });
    W.animal('sheep', 18, 8, { y: 8, rot: 1 }); W.animal('sheep', 20, 9.6, { y: 8, rot: -2 }); W.box(21, 8, 10, 1.2, 0.5, 0.8, '#c8a860', { solid: false });
    W.animal('camel', -12.6, -19.6, { y: 8, rot: PI / 2 });
    washLine(-17.5, 4.5, -17.5, 9.5, 10.2); pole(-17.5, 9.5, 8, 10.3);
    bunting(-12, -9, -1, -9, 11.6); pole(-12, -9, 8, 11.7); pole(-1, -9, 8, 11.7); bunting(4.5, -11.5, 9.5, -3, 11); pole(9.5, -3, 8, 11.1);
    // when the colt is untied, the whole village comes out with palm branches, all the way down the mountain to the temple
    W.on('coltFound', () => {
      [[-31, 5.5, -24.5, 1.2], [10.5, 5.5, -24.5, -2.4], [-33, 5.5, -34, 1.6], [15.5, 3, -41.5, -2.2], [-11, 3, -41.5, 2.4],
       [-31.5, 0.5, -60.5, 1.4], [12, 0.5, -60.5, -2.2], [-31.5, 0.5, -76.5, 1.8], [11.5, 0.5, -75, -1.6], [-16.8, 0.5, -77.9, 2.6], [-11.2, 0.5, -77.9, -2.6],
       [-20, 0.5, -93, 2.6], [-8.5, 0.5, -92.6, -2.8], [9, 0.5, -92.6, 2.8], [16, 0.5, -93, -2.6]]
        .forEach((p, i) => palmFolk(['villager3', 'martha', 'innkeeper', 'asher', 'bartimaeus', 'marybethany', 'zacchaeus', 'lazarus'][i % 8], p[0], p[1], p[2], p[3], i % 3 === 0));
    });

    // B. The olive slopes: pickers in the grove, a shepherd's sheep on the island, a donkey grazing on the lowest terrace
    folk('villager3', -16, 5.5, -30.5, -PI / 2); folk('martha', -14, 5.5, -30.8, PI / 2);
    W.animal('sheep', 32, -52.5, { y: 3, wander: 1 }); W.animal('sheep', 35.5, -45.5, { y: 3, rot: 2.5 });
    W.animal('donkey', -27, -63.5, { y: 0.5, wander: 1, rot: 1 });
    W.animal('goat', -48, -45, { y: 5.5, rot: -1 });

    // C. The temple courts: a teacher in the colonnade with listeners, pilgrims bringing lambs, a merchant's camel, doves round the temple
    folk('teacher', 28.5, 3.5, -120, -PI / 2); folk('innkeeper', 26.4, 3.5, -118.6, PI / 2 + 0.3); folk('ezra', 26.4, 3.5, -121.6, PI / 2 - 0.3);
    folk('villager3', -9, 0.5, -142, 0.4); W.animal('sheep', -10.5, -142.6, { y: 0.5, scale: 0.7, rot: 0.6 });
    folk('asher', 8.5, 0.5, -142, -0.4); W.animal('sheep', 10, -142.6, { y: 0.5, scale: 0.7, rot: -0.6 });
    folk('moneychanger', 21, 0.5, -140.5, -PI / 2); W.animal('camel', 21.5, -143.4, { y: 0.5, rot: -PI / 2 });
    folk('teacher', -28, 3.5, -122, PI / 2);
    for (let i = 0; i < 4; i++) W.animal('dove', -6 + i * 4, -162 - (i % 2) * 6, { fly: true, y: 13 + i });

    // D. The upper city: women at the well, neighbours chatting, a donkey by the houses, an extra house, washing lines and bunting
    folk('martha', -62.3, 0.5, -144.6, -2.4); folk('marybethany', -65.8, 0.5, -147.8, 0.8);
    folk('asher', -55.5, 0.5, -132.5, 2); folk('zacchaeus', -54, 0.5, -134.2, -1.2);
    folk('villager3', -79.5, 0.5, -136.4, PI); folk('innkeeper', -63.5, 0.5, -134.4, 0);
    W.animal('donkey', -91, -130.6, { y: 0.5, wander: 0.8, rot: PI / 2 });
    W.animal('goat', -60, -160.5, { y: 0.5, rot: 1 });
    W.house(-93, -157, 5, 5, 3, null, { y: 0.5, face: 1 });
    washLine(-61, -127, -67, -127, 4.6); washLine(-69, -156, -63, -156, 4.9); pole(-69, -156, 4, 5); pole(-63, -156, 4, 5); bunting(-60.8, -152, -70, -144, 5.2); pole(-60.8, -152, 4, 5.3); pole(-70, -144, 0.5, 5.3);
    W.rugMat(-72, -133.5, 2.4, 1.6, '#3a5a9a', 0.5);

    // E. Gethsemane at night: more old olive trees, the olive press by lamp B, and flowers among the rocks (no people: it is a quiet place)
    [[86, -29, 1], [57.5, -48, 2.5], [90, -54, 2.5], [79, -64, 5.5], [99, -74, 5.5]].forEach(p => W.olive(p[0], p[1], p[2], 1.15));
    W.deco(new T.CylinderGeometry(0.9, 1, 0.6, 16), '#7a7a6a', 108.4, 5.8, -66.2); W.deco(new T.CylinderGeometry(0.55, 0.55, 0.3, 14), '#8a8a7a', 108.4, 6.5, -66.2).rotation.x = PI / 2;
    W.deco(new T.CylinderGeometry(0.06, 0.06, 1.6, 6), '#5a4a3a', 108.4, 6.5, -66.2).rotation.z = PI / 2;
    for (let i = 0; i < 10; i++) W.bush(rnd(60, 98), rnd(-38, -54), 2.5, X.pick(['#3a5a3a', '#4a6a4a', '#8a7aa8', '#c8c8d8']));

    // F. Outside the high priest's house: a tethered donkey and a water carrier in the street; inside, two more servants warming up by the fire
    W.animal('donkey', 165, 58.5, { y: 1, rot: -PI / 2 }); W.deco(new T.CylinderGeometry(0.08, 0.1, 1.2, 6), '#5a3a1a', 166.6, 1.6, 58.5);
    folk('innkeeper', 158, 1, 56, PI); W.box(156.2, 1, 55.8, 1, 0.6, 0.8, '#7a5a3a', { solid: false });
    folk('villager3', 143.4, 1, 20.6, PI * 0.9); folk('moneychanger', 148.8, 1, 20.4, -PI * 0.85);

    return { start: [0, 8, 9], theme: DAY };
  }
};
})(window.XB);

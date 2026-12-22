/* Bricks of Bethlehem, Level 8: The Cross and the Empty Tomb
   (Matthew 27-28, Mark 15-16, Luke 23-24, John 19-21, Acts 1).
   Six areas, each one big and open, joined by story scenes:
   A. Golgotha road (Friday, dark)        x -12..44,   z 12..-46    cliffs over a deep valley, lamps, a frightened donkey
   B. The garden tomb (Friday -> Sunday)  x -46..46,   z -54..-112  three garden terraces, islands, a mover; Big Moment: spices
   C. The road to Emmaus (Sunday)         x 186..282,  z 12..-100   a winding hill road, broken bridge, lower meadow; Big Moment: supper
   D. Jerusalem rooftops (night)          x -230..-150, z 12..-50   rooftops at different heights; find Thomas (the low street has steps back up)
   E. The Sea of Galilee (morning)        x -34..58,   z -276..-370 beach, headland, dock, boats, islands; Big Moment: the catch
   F. The Mount of Olives                 x 160..250,  z -280..-376 a switchback climb to the summit: the ascension
   Quiet branching paths (all optional; the plain way is always there, and each one rejoins it):
   A. Past the treasure ledge, a few rocks step gently down the hillside to the lower ledge (another way round the donkey).
   B. Up to the tomb: the stone steps through the garden, or over the plank bridge to the island and up the east garden path.
   C. From the high rock, a cliff-top path joins the upper road (no need to go back down);
      and after the bridge: the ridge road to Emmaus, or down the steps through the sheep meadow.
   F. The switchback road, or the long quiet path from the olive grove up the west terraces to the summit.
   Life (see the end of build; people and animals have no collision, the few extra houses and the stall are solid and kept off
   the paths): no extra people on the road below Golgotha or in the tomb garden, only quiet scenery; flower beds and doves in the garden; travellers, sheep, goats, a donkey and two more houses on the Emmaus road; a few lit
   windows and houses in Jerusalem at night; the other disciples, fishermen's houses and boats at the Sea of Galilee;
   followers, shepherds, sheep and donkeys on the Mount of Olives. */
(function (X) {
'use strict';
const T = THREE, PI = Math.PI;
const DARK = { sky: '#2a2232', fog: '#2a2232', fogNear: 35, fogFar: 110, hemi: 0.6, hemiSky: '#9a8aaa', hemiGround: '#2a1a1a', sun: '#a898b8', sunI: 0.4 };
const DAWN = { sky: '#f2b890', fog: '#ecc4a8', fogNear: 40, fogFar: 120, hemi: 0.9, hemiSky: '#ffe2c8', hemiGround: '#6a5a4a', sun: '#ffd2a0', sunI: 1.0 };
const AFTERNOON = { sky: '#9cc8ec', fog: '#c8dcec', fogNear: 45, fogFar: 125, hemi: 0.95, hemiSky: '#fff4e0', hemiGround: '#8a6a4a', sun: '#fff0d0', sunI: 1.1 };
const NIGHT = { sky: '#141c3c', fog: '#141c3c', fogNear: 30, fogFar: 100, hemi: 0.65, hemiSky: '#8a9ad8', hemiGround: '#3a2a1a', sun: '#b8c4ff', sunI: 0.5 };
const SEA = { sky: '#b8d8f0', fog: '#d0e4f0', fogNear: 45, fogFar: 130, hemi: 1.0, hemiSky: '#fff8e8', hemiGround: '#6a7a8a', sun: '#fff4dc', sunI: 1.1 };
const BRIGHT = { sky: '#88c4f4', fog: '#c0dcf4', fogNear: 50, fogFar: 140, hemi: 1.05, hemiSky: '#ffffff', hemiGround: '#8a7a5a', sun: '#fff6e0', sunI: 1.2 };

X.LEVELS[7] = {
  name: 'The Cross and the Empty Tomb', place: 'Jerusalem, Emmaus and Galilee',
  party: ['john', 'mary', 'magdalene', 'cleopas', 'peter', 'thomas', 'james', 'jesusrisen'],
  startParty: ['john', 'mary', 'magdalene'], joins: ['magdalene', 'cleopas', 'thomas', 'jesusrisen'],
  artifacts: ['The Sign Above the Cross', 'The Folded Head Cloth', 'A Net Full of 153 Fish'],
  goal: 'Make your way down to the garden tomb. <b>John</b> and <b>Mary Magdalene</b> can light lamps: press <b>{power}</b>.',
  verse: '"He is not here; he has risen, just as he said."<b>Matthew 28:6</b>',
  intro: [
    { narr: 'Jesus was arrested in the garden of Gethsemane. That night and the next morning, he was put on trial, even though he had done nothing wrong.' },
    { narr: 'The governor, Pontius Pilate, said, "I find no fault in this man." But the crowd shouted, and Pilate gave in.' },
    { narr: 'This part of the story is sad. But stay with it. The ending is the most wonderful news the world has ever heard.' }
  ],
  outro: [
    { narr: 'The disciples went back to Jerusalem with great joy, and they stayed in the Temple, praising God.' },
    { narr: 'Fifty days after Easter, on the day of Pentecost, the Holy Spirit came, just as Jesus promised. Peter stood up and told the crowd all about Jesus.' },
    { who: 'peter', text: 'God raised this Jesus to life, and we are all witnesses of it! Turn to him, and your sins will be forgiven.' },
    { narr: 'That day about three thousand people believed. And the good news kept spreading, from Jerusalem to Judea, to Samaria, and to the ends of the earth.' },
    { who: 'magdalene', text: 'It started with an empty tomb, and a garden, and a voice saying my name.' },
    { who: 'john', text: 'I wrote it all down, so that you may believe that Jesus is the Messiah, the Son of God, and that by believing you may have life in his name.' },
    { who: 'jesusrisen', text: 'And remember: I am with you always, to the very end of the age.' }
  ],
  build(W, G) {
    /* ---------- local helpers ---------- */
    // W.reset() currently sets W.water = null and never clears W.waters, so keep a small local fallback
    W.waters = [];
    const water = (x1, z1, x2, z2, y) => {
      if (typeof W.water === 'function') return W.water(x1, z1, x2, z2, y);
      const w = Math.abs(x2 - x1), d = Math.abs(z2 - z1);
      const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshPhongMaterial({ color: 0x3a7ab8, transparent: true, opacity: 0.78, shininess: 90, specular: 0x88aacc, depthWrite: false }));
      m.rotation.x = -PI / 2; m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); W.root.add(m);
      const s = W.addSolid(Math.min(x1, x2), y - 1, Math.min(z1, z2), Math.max(x1, x2), y, Math.max(z1, z2), m); s.only = a => a.def && a.def.ability === 'all';
      const wa = { mesh: m, y, min: s.min, max: s.max, solid: s }; W.waters.push(wa);
      W.updaters.push(() => { m.position.y = y + Math.sin(G.t * 1.5) * 0.04; });
      return wa;
    };
    // three crosses on a hilltop at height y (seen from far away, dark against the sky)
    const crossesAt = (x, y, z, s) => [-1, 0, 1].forEach(k => {
      const h = (k === 0 ? 7 : 5.8) * s;
      W.deco(new T.BoxGeometry(0.35 * s, h, 0.35 * s), '#2a1e14', x + k * 4 * s, y + h / 2, z);
      W.deco(new T.BoxGeometry(2.6 * s, 0.35 * s, 0.35 * s), '#2a1e14', x + k * 4 * s, y + h * 0.78, z);
    });
    // the garden tomb: a rock face with a doorway and a round stone that can roll open and shut
    const makeTomb = (x, y, z) => {
      W.box(x, y, z - 1.6, 8, 5, 3, '#a89a7a');
      const mound = W.deco(new T.SphereGeometry(4.6, 14, 8, 0, PI * 2, 0, PI / 2), '#8a9a6a', x, y + 5, z - 1.6); mound.scale.set(1, 0.4, 0.5);
      W.deco(new T.BoxGeometry(1.6, 2.2, 0.1), '#140e0a', x, y + 1.1, z - 0.05);
      W.deco(new T.BoxGeometry(1.1, 0.15, 0.5), '#f2eee2', x + 0.2, y + 0.4, z - 0.3); // the folded linen, seen through the doorway
      const stone = W.deco(new T.CylinderGeometry(1.3, 1.3, 0.5, 20), '#b8a888', x + 2.4, y + 1.3, z + 0.3); stone.rotation.x = PI / 2; stone.rotation.y = -2.2;
      const sol = W.addSolid(x - 1.3, y, z + 0.05, x + 1.3, y + 2.6, z + 0.55, stone); sol.on = false;
      const t = { stone, open: true, k: 1, target: 1 };
      const place = () => { stone.position.x = x + t.k * 2.4; stone.rotation.y = -t.k * 2.2; };
      W.updaters.push(dt => { if (t.k === t.target) return; t.k += Math.sign(t.target - t.k) * Math.min(Math.abs(t.target - t.k), dt * 0.6); place(); });
      const go = (target, instant) => { t.target = target; t.open = target === 1; sol.on = !t.open; if (instant) { t.k = target; place(); } else X.sfx('door'); };
      t.roll = (i) => go(1, i); t.shut = (i) => go(0, i);
      return t;
    };
    // an NPC that walks along beside whoever player 1 is playing (the stranger on the road to Emmaus)
    const follower = (key) => W.updaters.push((dt) => {
      const n = W.npcs[key]; const a = G.activeActor(); if (!n || !a || G.mode !== 'play') { if (n) n.anim.speed = 0; return; }
      const tx = a.pos.x + 1.4, tz = a.pos.z + 1.2, dx = tx - n.pos.x, dz = tz - n.pos.z, d = Math.hypot(dx, dz);
      if (d > 25) { n.pos.set(tx, a.pos.y, tz); return; }
      const sp = d > 1 ? Math.min(d * 3, 7.5) : 0;
      if (sp) { n.pos.x += dx / d * sp * dt; n.pos.z += dz / d * sp * dt; n.f.root.rotation.y = Math.atan2(dx, dz); }
      const gy = W.groundAt(n.pos.x, n.pos.z, n.pos.y + 1.5); n.pos.y += ((gy > -20 ? gy : a.pos.y) - n.pos.y) * Math.min(1, dt * 10);
      n.anim.speed = sp;
    });
    // rise slowly into the sky (the ascension)
    const ascend = (key, cloud) => { let t = 0; W.updaters.push(dt => { const n = W.npcs[key]; if (!n) return; t += dt; n.pos.y += dt * Math.min(1.6, t * 0.6); cloud.position.y = Math.max(cloud.position.y, n.pos.y - 0.6); if (n.pos.y > cloud.userData.top) n.f.root.visible = false; }); };
    const ROCK = '#a89a80', CLIFFSIDE = '#8a7a60', SAND = '#e0cc98', GRASS = '#8aa060', ROAD = '#c8b088';

    /* =============== A. The road below Golgotha (Friday afternoon, dark) =============== */
    W.valley(-90, 50, 110, -150, -13, '#4a4a3a');
    W.ringScenery(5, -50, 85, 85, { colors: ['#5a5a48', '#6a604a', '#4a5040'], y: -8 });
    W.temple(-70, -95, 1.2);
    // the start: a rocky overlook
    W.cliff(-12, 10, 12, -10, 0, '#b8a888', { side: CLIFFSIDE, grass: 18 });
    W.rock(-10, 8, 1.2, { solid: true }); W.rock(10.5, 8, 0.9, { solid: true }); W.bush(-9, -8); W.bush(8, 6);
    W.breakable('basketp', -8, 3); W.breakable('pot', 7.5, 3); W.breakable('sack', 6, -8);
    W.studLine(-4, 6, -4, -6, 6); W.studRing(4, -2, 1.6, 8);
    W.checkpoint(4, 0, 0);
    // the hill called Golgotha, the Place of the Skull: far too steep to climb
    W.cliff(-40, -14, -16, -42, 7, '#a89a80', { side: '#7a6a50' });
    crossesAt(-28, 7, -30, 1);
    W.rock(-36, -18, 1.4, { y: 7 }); W.rock(-20, -40, 1.6, { y: 7 });
    W.npc('centurion', -9, 0, -6, -2.4, { key: 'centurion' });
    W.cineZone({ at: [0, 4, 7], lines: [
      { cam: [-28, 12, -12], narr: 'They led Jesus out of the city to a hill called Golgotha, which means the Place of the Skull. There the soldiers put him on a cross, between two criminals.' },
      { narr: 'From twelve o\'clock until three in the afternoon, darkness came over the whole land.' },
      { who: 'jesus', text: 'Father, forgive them, for they do not know what they are doing.' },
      { narr: 'Jesus saw his mother standing near, with his friend John beside her.' },
      { who: 'jesus', text: 'Dear woman, here is your son. John, here is your mother.' },
      { who: 'john', text: 'I will take care of her, Lord. Like my own mother.' },
      { narr: 'One of the criminals said, "Jesus, remember me when you come into your kingdom." Jesus answered, "Today you will be with me in paradise."' },
      { who: 'jesus', text: 'It is finished.' },
      { fn: () => { G.shake = 1.2; X.sfx('thunder'); }, narr: 'Then Jesus called out, "Father, into your hands I commit my spirit." He bowed his head, and he died.' },
      { fn: () => { G.shake = 1.4; X.sfx('thunder'); }, narr: 'The earth shook and the rocks split. In the Temple, the great curtain tore in two, from top to bottom.' },
      { who: 'centurion', text: 'Surely this man was the Son of God!' },
      { who: 'magdalene', text: 'He healed so many people. He was kind to everyone. Why did it have to be this way?' },
      { who: 'mary', text: 'He told us, Magdalene. He said he would give his life for many. He came to take away the sins of the world.' },
      { who: 'john', text: 'And he said something else too. That on the third day, he would rise again.' },
      { fn: () => { W.npc('arimathea', 3, 0, -4, PI * 0.9, { key: 'arimathea' }); W.npc('nicodemus', 5, 0, -3, PI * 0.8, { key: 'nicodemus' }); }, who: 'arimathea', text: 'I am Joseph, from Arimathea. Pilate has said we may take the body of Jesus. There is a new tomb in my garden, just below this hill.' },
      { who: 'nicodemus', text: 'I have brought myrrh and aloes, as is our custom. Come, we must hurry before the Sabbath begins at sunset.' }
    ], post: () => { W.removeNpc('arimathea'); W.removeNpc('nicodemus'); },
    goal: 'Go down to the garden. It is dark: <b>John</b> or <b>Mary Magdalene</b> can light the lamps with <b>{power}</b> to show the way.' });
    // lamp 1 lights the steps down to the east ledge
    W.target(10.6, 1.25, -7.5, 'aSteps', { who: 'john' });
    W.on('aSteps', () => W.popIn(() => W.steps(11.5, -5.5, 19.5, -5.5, 0, -2.5, 3, '#b0a080')));
    W.hintZone({ at: [8, -6, 4] }, 'The path is too dark to see! Switch to <b>John</b> with <b>{swap}</b> and press <b>{power}</b> to light the lamp.');
    // the east ledge, high above the valley (no walls: watch your step!)
    W.cliff(19, 2, 32, -18, -2.5, '#b0a080', { side: CLIFFSIDE, grass: 12 });
    W.cliff(23, -18, 28, -24, -2.5, '#b0a080', { side: CLIFFSIDE });
    W.cliff(19, -24, 32, -40, -2.5, '#b0a080', { side: CLIFFSIDE, grass: 12 });
    W.cliff(19, -40, 40, -46, -2.5, '#b0a080', { side: CLIFFSIDE });
    W.hintZone({ at: [24, -4, 5] }, '<b>Careful!</b> This ledge has open edges. If you fall, you lose a heart and pop back up.');
    W.checkpoint(-4, 24, -2.5);
    W.olive(30, 0, -2.5, 0.9); W.bush(20, -14, -2.5); W.rock(31, -36, 1, { y: -2.5, solid: true });
    W.breakable('pot', 30.5, -3, { y: -2.5 }); W.breakable('woodpile', 21, -12, { y: -2.5 }); W.breakable('basketp', 30, -28, { y: -2.5 }); W.breakable('sack', 21, -38, { y: -2.5 });
    W.studLine(24, -1, 24, -15, 7, -2.5); W.studLine(25.5, -26, 25.5, -38, 6, -2.5);
    // a donkey, frightened by the earthquake, blocks the narrow neck of the path
    const don = W.animal('donkey', 25.5, -21, { rot: PI / 2, y: -2.5 });
    const donBlock = W.blocker(25.5, -21, 5, 2, 4, -2.5);
    W.task(25.5, -2.5, -16.6, 'mary', { label: 'Press <b>{power}</b> to calm the frightened donkey', value: 500, fn: () => {
      donBlock.on = false; W.slideTo(don.g, 30, -30, 2, PI); X.sfx('baa');
      G.message('"Shh, little one. The ground has stopped shaking. Come along now." The donkey follows Mary quietly.', 3);
    } });
    // treasure 1: a little ledge across a plank with no rails
    W.plank(32, -11, 38, -11, -2.5, 1.2);
    W.cliff(38, -7, 44, -15, -2.5, '#a89878', { side: CLIFFSIDE });
    W.artifact(41, -2.5, -11, 0);
    W.studLine(33, -11, 37.5, -11, 4, -2.5, 50);
    // a quiet way down: rocks step gently down the hillside from the treasure ledge to the lower ledge
    W.lampStand(42.6, -14, -2.5);
    W.stones([[41.5, -17.5, 0.9, -0.7], [40.5, -20.8, 0.9, -1.4], [39.5, -24.1, 0.9, -2.1]], -2.5, ROCK);
    W.studLine(41.5, -17.5, 41.5, -17.5, 1, -3.2, 50); W.studLine(40.5, -20.8, 40.5, -20.8, 1, -3.9, 50); W.studLine(39.5, -24.1, 39.5, -24.1, 1, -4.6, 50);
    W.breakable('basketp', 34.2, -27, { y: -5, heart: true });
    W.hintZone({ at: [41, -13.5, 2.5], y: -2.5 }, 'A quiet way down: step down the rocks to the lower ledge, then take the steps back up.');
    // a lower ledge with stuff to find, and steps back up
    W.cliff(33, -26, 41, -36, -5, '#a89878', { side: CLIFFSIDE });
    W.breakable('amphora', 39, -28, { y: -5 }); W.breakable('pot', 35, -34, { y: -5 }); W.studRing(37, -31, 1.5, 8, -5, 50);
    W.steps(36, -35.5, 36, -40.2, -5, -2.5, 2.2, '#b0a080');
    W.checkpoint(-42, 24, -2.5);
    // lamp 2 starts the moving platform over the gap to the garden
    const aMover = W.mover(24, -47.5, 24, -52.5, -2.5, 3, 3, { period: 5, on: false, color: '#9a7a4a' });
    W.target(21, -1.25, -44.5, 'aMover', { who: 'magdalene' });
    W.on('aMover', () => { aMover.on = true; G.message('The lamp lights up an old stone slab that slides across the gap. Ride it over!', 2.6); });
    W.hintZone({ at: [24, -44, 4] }, 'The garden is across the gap. Light the <b>lamp</b> to see the way across, then ride the moving stone.');

    /* =============== B. The garden tomb =============== */
    W.ringScenery(0, -84, 70, 50, { colors: ['#6a8a5a', '#7a9a6a', '#5a7a4a'], y: -9 });
    // entry plaza (low), terrace 1, terrace 2 (the tomb)
    W.cliff(-10, -54, 30, -66, -2.5, GRASS, { side: CLIFFSIDE, grass: 25 });
    W.cliff(-30, -66, 30, -84, 0, '#7a9a5a', { side: CLIFFSIDE, grass: 35 });
    W.cliff(-30, -84, 30, -112, 2.5, '#7a9a5a', { side: CLIFFSIDE, grass: 35 });
    W.steps(10, -60, 10, -66.2, -2.5, 0, 3, '#c8b898');
    W.steps(0, -78, 0, -84.2, 0, 2.5, 3, '#c8b898');
    W.checkpoint(-58, 6, -2.5); W.checkpoint(-72, 6, 0); W.checkpoint(-90, 0, 2.5);
    W.lip(-30, -84, -2, -84, 0, '#b8a888'); W.lip(2, -84, 30, -84, 0, '#b8a888');
    [[-24, -70], [-14, -80], [22, -70], [26, -80]].forEach(p => W.olive(p[0], p[1], 0, 1));
    [[-24, -94], [-18, -108], [22, -108], [26, -90], [-8, -96]].forEach(p => W.olive(p[0], p[1], 2.5, 1.1));
    for (let i = 0; i < 14; i++) W.bush(X.rnd(-28, 28), X.rnd(-68, -82), 0, X.pick(['#5a8a3a', '#7a9a4a', '#a8c060']));
    for (let i = 0; i < 10; i++) W.bush(X.rnd(-28, 28), X.rnd(-88, -100), 2.5, X.pick(['#5a8a3a', '#e88aa0', '#f0e070']));
    W.breakable('basketp', -6, -63, { y: -2.5 }); W.breakable('pot', 26, -56, { y: -2.5 }); W.breakable('fruit', -20, -76); W.breakable('basketp', 18, -82);
    W.breakable('pot', -26, -110, { y: 2.5 }); W.breakable('amphora', 26, -110, { y: 2.5 });
    W.studLine(-6, -58, 24, -58, 10, -2.5); W.studLine(-20, -72, 20, -72, 12); W.studRing(-12, -96, 2, 10, 2.5);
    const tomb = makeTomb(0, 2.5, -106);
    W.lampStand(-4.5, -104, 2.5); W.lampStand(4.5, -104, 2.5);
    // the west high terrace: a lamp makes the steps up to it
    W.cliff(-46, -70, -34, -100, 5, '#7a9a5a', { side: CLIFFSIDE, grass: 15 });
    W.olive(-40, -76, 5, 1); W.olive(-42, -94, 5, 0.9);
    W.target(-27.5, 3.75, -92, 'bWest', { who: 'magdalene' });
    W.on('bWest', () => W.popIn(() => W.steps(-29.8, -92, -34.4, -92, 2.5, 5, 2, '#c8b898')));
    W.studLine(-40, -80, -40, -90, 5, 5, 50); W.breakable('pot', -44, -98, { y: 5 });
    // the east island, over a rail-less plank
    W.plank(30, -75, 36, -75, 0, 1.4);
    W.cliff(36, -70, 46, -80, 0, '#7a9a5a', { side: CLIFFSIDE, grass: 8 });
    W.olive(42, -78, 0, 0.8);
    // the east garden path: from the island, steps climb to a flowered ledge that joins the tomb terrace
    W.steps(38.5, -80, 38.5, -84.4, 0, 2.5, 2.2, '#c8b898');
    W.cliff(30, -84.4, 44, -93, 2.5, '#7a9a5a', { side: CLIFFSIDE, grass: 10 });
    [[42, -86], [35, -91.5], [43, -91]].forEach(p => W.bush(p[0], p[1], 2.5, X.pick(['#e88aa0', '#f0e070', '#f2efe6'])));
    W.studLine(39, -86.5, 32, -88.5, 5, 2.5, 50);
    W.breakable('basketp', 42.5, -88.5, { y: 2.5, heart: true });
    W.hintZone({ at: [28, -75, 3], y: 0 }, 'Two ways up to the tomb: the stone steps through the garden, or over the little bridge and up the quiet east path.');
    // treasure 2: up the stepping stones to a pillar of rock
    W.stones([[33, -96, 0.9, 0], [36.4, -98.5, 0.9, 0.7]], 2.5, ROCK);
    W.cliff(39, -99, 43, -103, 4.5, ROCK, { side: CLIFFSIDE });
    W.artifact(41, 4.5, -101, 1);
    // a little island off the entry plaza, reached by a sliding stone
    W.mover(-11.5, -60, -16.5, -60, -2.5, 3, 3, { period: 4.5, color: '#9a8a6a' });
    W.cliff(-24, -56, -18, -64, -2.5, GRASS, { side: CLIFFSIDE });
    W.bush(-22, -62, -2.5, '#e88aa0');
    // the burial (Friday evening)
    W.npc('arimathea', -2.6, 2.5, -101.5, PI, { key: 'arimathea2' }); W.npc('nicodemus', 2.6, 2.5, -101.5, PI, { key: 'nicodemus2' });
    let spicesStarted = false;
    const startSunday = () => {
      if (spicesStarted) return; spicesStarted = true;
      W.moment({ at: [6, -58, 9], name: 'Spices at Sunrise', id: 'spices', needs: 5,
        lines: [
          { who: 'magdalene', text: 'The sun is just coming up. The Sabbath is over, and we can finally take spices to the tomb.' },
          { narr: 'Mary Magdalene, Mary the mother of James, Salome and the other women had all brought spices. On the way, they asked each other, "Who will roll the stone away for us?"' },
          { who: 'magdalene', text: 'There are jars of spices all around the garden. Let me gather them up.' }
        ], msg: 'Gather <b>5 jars of spices</b> around the garden, then go up to the tomb. Light the <b>lamps</b> with <b>{power}</b> to find hidden paths.',
        onDone: () => G.message('All the spices! Now go up to the <b>tomb</b> at the top of the garden.', 3.5) });
      [[26, -63, -2.5, 'Myrrh, sweet and bitter.'], [-21, -60, -2.5, 'Spices from the little island!'], [-25, -72, 0, 'A jar of aloes.'], [41, -74, 0, 'Spices from across the plank bridge.'], [-40, -96, 5, 'Spices from the high terrace!']]
        .forEach(s => W.collect('spice', s[0], s[1], 'spices', { y: s[2], msg: s[3] }));
    };
    W.cineZone({ at: [0, -98, 7], y: 2.5, pre: () => { tomb.roll(true); }, lines: [
      { cam: [0, 3, -102], narr: 'Joseph of Arimathea and Nicodemus took the body of Jesus and wrapped it in strips of clean linen, with the spices.' },
      { narr: 'They laid him in Joseph\'s new tomb, cut out of the rock, where no one had ever been laid before.' },
      { fn: () => tomb.shut(), narr: 'Then they rolled a big stone across the entrance of the tomb.' },
      { who: 'magdalene', text: 'We will come back with more spices, as soon as the Sabbath is over.' },
      { fn: () => { W.removeNpc('arimathea2'); W.removeNpc('nicodemus2'); W.npc('soldier', -3, 2.5, -103.5, 0, { key: 'guard1' }); W.npc('soldier', 3, 2.5, -103.5, 0, { key: 'guard2' }); },
        narr: 'The next day, the chief priests asked Pilate for soldiers. They sealed the stone, and the guards stood watch day and night.' },
      { narr: 'Saturday, the Sabbath, was a long, quiet, sad day.' },
      { narr: 'Then, very early on Sunday morning, at sunrise...' }
    ], to: [6, -2.5, -58], theme: DAWN, party: ['magdalene'], post: () => { tomb.shut(true); startSunday(); },
    goal: 'Sunday morning: gather spices around the garden. <b>Mary Magdalene</b> lights lamps with <b>{power}</b>.' });
    // the empty tomb (Sunday morning)
    W.cineZone({ at: [0, -98, 7], y: 2.5, needs: 'spices', lines: [
      { cam: [0, 3, -102], fn: () => { G.shake = 1.6; X.sfx('thunder'); }, narr: 'Suddenly there was a great earthquake! An angel of the Lord came down from heaven.' },
      { fn: () => { tomb.roll(); W.heavenLight(2.4, -105.7, 2.5, 1.4); W.npc('angel', 2.4, 4.2, -105.4, 0, { key: 'tombAngel', anim: { glide: true } }); X.sfx('choir'); },
        narr: 'The angel rolled back the stone and sat on it. He shone like lightning, and his clothes were white as snow.' },
      { fn: () => { W.removeNpc('guard1', true); W.removeNpc('guard2', true); }, narr: 'The guards were so afraid that they shook and fell down like dead men. Then they ran away.' },
      { who: 'angel', text: 'Do not be afraid. I know that you are looking for Jesus, who was crucified.' },
      { who: 'angel', text: 'He is not here; he has risen, just as he said! Come and see the place where he lay.' },
      { who: 'angel', text: 'Now go quickly and tell his disciples: "He has risen from the dead!"' },
      { who: 'magdalene', text: 'Peter! John! I have to tell them!' },
      { fn: () => { W.removeNpc('tombAngel', true); W.npc('john', -1.4, 2.5, -101, PI, { key: 'tJohn' }); W.npc('peter', 1.4, 2.5, -100.5, PI, { key: 'tPeter' }); },
        narr: 'Mary ran to tell them, and Peter and John came running to the tomb. John ran faster and got there first.' },
      { who: 'john', text: 'Look! The strips of linen are lying there... but he is gone!' },
      { who: 'peter', text: 'And the cloth that was around his head is folded up, all by itself. Nobody who stole a body would stop to fold the cloths!' },
      { narr: 'John went inside too. He saw, and he believed. Then the two disciples went back home.' },
      { fn: () => { W.removeNpc('tJohn'); W.removeNpc('tPeter'); }, narr: 'But Mary Magdalene stayed outside the tomb, crying.' },
      { fn: () => { W.npc('jesusrisen', 3.5, 2.5, -99, -2.4, { key: 'gardener' }); X.sfx('chime'); }, who: 'jesusrisen', text: 'Woman, why are you crying? Who is it you are looking for?' },
      { who: 'magdalene', text: '(She thought he was the gardener.) Sir, if you have carried him away, tell me where you have put him.' },
      { who: 'jesusrisen', text: 'Mary.' },
      { who: 'magdalene', text: 'Rabboni! Teacher! It\'s you!' },
      { who: 'jesusrisen', text: 'Go to my brothers and tell them: I am going to my Father and your Father, to my God and your God.' },
      { who: 'magdalene', text: 'I have seen the Lord! I have seen the Lord!' },
      { fn: () => W.removeNpc('gardener', true), narr: 'That same afternoon, two of Jesus\' followers were walking home from Jerusalem to a village called Emmaus...' }
    ], to: [200, 0, 4], theme: AFTERNOON, party: ['cleopas'],
    goal: 'Walk the road to Emmaus. You can press <b>{use}</b> on pots and baskets along the way for studs.' });

    /* =============== C. The road to Emmaus =============== */
    W.valley(140, 60, 330, -150, -13, '#7a8a5a');
    W.ringScenery(232, -44, 80, 80, { y: -8 });
    // road pieces: start, east road, stepping stones, uphill, broken bridge, west road, north road, village
    W.cliff(190, 12, 210, -6, 0, ROAD, { side: CLIFFSIDE, grass: 15 });
    W.cliff(210, 0, 250, -9, 0, ROAD, { side: CLIFFSIDE });
    W.stones([[252.6, -3, 0.9, 0], [254.6, -6.2, 0.9, 0.25]], 0.2, ROCK);
    W.cliff(256, 4, 272, -30, 1, ROAD, { side: CLIFFSIDE, grass: 15 });
    W.steps(264, -21.8, 264, -30.2, 1, 3.5, 3, '#c8b898');
    W.cliff(242, -30, 272, -42, 3.5, ROAD, { side: CLIFFSIDE });
    W.cliff(200, -30, 236, -42, 3.5, ROAD, { side: CLIFFSIDE });
    W.cliff(200, -42, 214, -70, 3.5, ROAD, { side: CLIFFSIDE });
    W.cliff(186, -70, 232, -100, 3.5, '#c8b890', { side: CLIFFSIDE });
    W.checkpoint(4, 200, 0); W.checkpoint(-10, 264, 1); W.checkpoint(-36, 256, 3.5); W.checkpoint(-36, 220, 3.5); W.checkpoint(-76, 207, 3.5);
    [[194, 8, 0], [206, -4, 0], [228, -7.5, 0], [244, 2, 0], [270, -26, 1], [204, -40, 3.5], [212, -64, 3.5]].forEach((p, i) => { if (i % 2) W.bush(p[0], p[1], p[2]); else W.olive(p[0], p[1], p[2], 1); });
    W.studLine(212, -4.5, 248, -4.5, 14); W.studLine(264, 0, 264, -18, 8, 1); W.studLine(204, -36, 234, -36, 12, 3.5); W.studLine(207, -44, 207, -66, 9, 3.5);
    W.breakable('basketp', 194, 2); W.breakable('pot', 207, 8); W.breakable('sack', 268, -6, { y: 1 }); W.breakable('amphora', 258, -24, { y: 1 }); W.breakable('woodpile', 268, -38, { y: 3.5 }); W.breakable('fruit', 202, -38, { y: 3.5 });
    W.hintZone({ at: [250, -4.5, 4] }, 'The road is washed out! Hop across the <b>stepping stones</b>.');
    // the broken bridge: anyone can build a new one
    W.build(245, -36, () => W.plank(242.2, -36, 235.8, -36, 3.5, 1.8), { y: 3.5, value: 500 });
    W.hintZone({ at: [248, -36, 4] }, 'The bridge is broken. Hold <b>{use}</b> (or <b>{build}</b>) next to the bricks to build a new one!');
    // a ledge below the east road, with steps back up
    W.cliff(224, -12, 236, -20, -2, '#b0a080', { side: CLIFFSIDE });
    W.steps(229, -13.2, 229, -8.8, -2, 0, 2, '#c8b898');
    // a high rock off the uphill road, reached with a springboard
    W.bounce(270, -13, { y: 1, power: 15 });
    W.cliff(276, -10, 282, -16, 3.2, ROCK, { side: CLIFFSIDE });
    W.studRing(279, -13, 1.2, 6, 3.2, 50);
    // from the high rock, a cliff-top path along stepping rocks to the upper road
    W.stones([[279, -18, 1.2, 0.1], [277.8, -21.4, 1.2, 0.2]], 3.2, ROCK);
    W.cliff(272, -24, 280, -34, 3.5, ROAD, { side: CLIFFSIDE });
    W.studLine(276, -26, 273, -32, 4, 3.5, 50);
    W.breakable('basketp', 278.4, -32.6, { y: 3.5, heart: true });
    W.hintZone({ at: [279, -15.5, 2], y: 3.2 }, 'The cliff path goes on from here, rock to rock, up to the high road.');
    // the low meadow east of the north road, an island with a sliding stone, and steps up to the village
    W.cliff(214, -46, 238, -68, 0.5, GRASS, { side: CLIFFSIDE, grass: 30 });
    W.animal('sheep', 224, -52, { y: 0.5, wander: 2 }); W.animal('sheep', 230, -60, { y: 0.5, wander: 2 }); W.olive(218, -62, 0.5, 1);
    W.mover(239.5, -56, 244.5, -56, 0.5, 3, 3, { period: 4, color: '#9a8a6a' });
    W.cliff(246, -52, 252, -60, 0.5, GRASS, { side: CLIFFSIDE });
    W.steps(226, -63.8, 226, -70.05, 0.5, 3.5, 2.4, '#c8b898'); // (ends at the village edge, so no jump is needed at the top)
    W.studLine(218, -50, 234, -50, 7, 0.5);
    // a fork after the bridge: the ridge road, or down these steps and through the sheep meadow
    W.steps(230, -42, 230, -46.2, 3.5, 0.5, 2.4, '#c8b898');
    W.hintZone({ at: [230, -38, 3.5], y: 3.5 }, 'Two ways on to Emmaus: along the ridge road, or down the steps through the sheep meadow.');
    // Emmaus: a small village
    W.house(192, -76, 6, 6, 3.4, null, { y: 3.5, face: 1 }); W.house(226, -78, 6, 7, 3.2, null, { y: 3.5, face: -1 });
    W.house(194, -94, 7, 6, 4, null, { y: 3.5, face: 'z' }); W.house(224, -95, 7, 6, 3.6, null, { y: 3.5, face: 'z', awning: '#c84a3a' });
    W.box(209, 3.5, -88, 4, 0.8, 2, '#8a6a40'); W.rugMat(209, -88, 5, 3.5, '#8a3a2a', 3.5);
    W.lampStand(206, -85, 3.5); W.lampStand(212, -85, 3.5);
    W.well(216, -80, { y: 3.5 }); W.olive(202, -82, 3.5, 0.9);
    W.breakable('pot', 198, -86, { y: 3.5 }); W.breakable('basketp', 220, -88, { y: 3.5 }); W.breakable('stool', 205, -92, { y: 3.5 });
    // the stranger who walks with them
    W.cineZone({ at: [200, 4, 7], lines: [
      { who: 'cleopas', text: 'I just don\'t understand it. We hoped Jesus was the one who would save Israel. And now some of the women say his tomb is empty!' },
      { fn: () => { W.npc('jesus', 202, 0, 6, PI, { key: 'stranger' }); }, narr: 'As they walked and talked, a stranger came up and walked along with them. But they were kept from recognizing who he was.' },
      { narr: 'The stranger asked, "What are you talking about as you walk along?"' },
      { who: 'cleopas', text: 'Are you the only visitor to Jerusalem who doesn\'t know what happened there these last few days?' },
      { narr: 'Then, starting with Moses and all the prophets, the stranger explained everything the Scriptures said about the Messiah: that he had to suffer, and then rise.' }
    ], post: () => follower('stranger') });
    W.moment({ at: [216, -4.5, 6], name: 'Supper at Emmaus', id: 'supper', needs: 3,
      lines: [{ who: 'cleopas', text: 'It\'s getting late, friend. Stay with us tonight! I\'ll find what we need for supper on the way.' }],
      msg: 'Find <b>bread</b>, a <b>jar</b> and some <b>firewood</b> along the road, then sit down at the table in <b>Emmaus</b>.' });
    W.collect('bread', 230, -17, 'supper', { y: -2, msg: 'A fresh loaf of bread!' });
    W.collect('wood', 279, -13, 'supper', { y: 3.2, msg: 'Dry firewood for the evening fire.' });
    W.collect('jar', 249, -56, 'supper', { y: 0.5, msg: 'A jar for the table.' });
    W.cineZone({ pad: [209, -84, 3.5], needs: 'supper', pre: () => { W.removeNpc('stranger'); W.npc('jesus', 209, 3.5, -89.6, 0, { key: 'stranger2' }); }, lines: [
      { cam: [209, 4, -88], narr: 'At the table, the stranger took the bread, gave thanks, broke it, and began to give it to them.' },
      { fn: () => { W.removeNpc('stranger2'); W.npc('jesusrisen', 209, 3.5, -89.6, 0, { key: 'stranger3' }); W.heavenLight(209, -89.6, 3.5, 1); X.sfx('chime'); }, narr: 'Then their eyes were opened, and they recognized him. It was Jesus!' },
      { fn: () => W.removeNpc('stranger3', true), narr: 'And then he disappeared from their sight.' },
      { who: 'cleopas', text: 'Weren\'t our hearts burning inside us while he talked with us on the road and explained the Scriptures to us?' },
      { who: 'cleopas', text: 'We have to go back to Jerusalem. Right now, tonight!' },
      { narr: 'They hurried all the way back and found the disciples together. "It is true! The Lord has risen!"' }
    ], to: [-200, 0, 6], theme: NIGHT, party: ['peter', 'john', 'cleopas', 'magdalene'] });

    /* =============== D. Jerusalem rooftops (night) =============== */
    W.valley(-290, 70, -110, -120, -13, '#2a2a3a');
    W.ringScenery(-195, -20, 60, 60, { colors: ['#3a3a4a', '#4a4a5a'], trees: false, y: -8 });
    W.starfield(400);
    W.cliff(-230, 12, -170, -50, 0, '#a89878', { side: '#7a6a58' });
    W.cliff(-170, 12, -150, -30, -3, '#9a8a6a', { side: '#7a6a58' });
    W.cliff(-170, -30, -150, -38, 0, '#a89878', { side: '#7a6a58' });
    // two ways back up from the low street (the drop from the square is too high to climb): steps up to the south end, and steps up to the square
    W.steps(-160, -21.4, -160, -30, -3, 0, 2.4, '#a89878');
    W.steps(-161.6, 6, -170, 6, -3, 0, 2.4, '#a89878');
    W.checkpoint(4, -200, 0);
    // houses round the square (solid boxes you can stand on)
    const roof = (x, z, w, d, h, c) => { W.box(x, 0, z, w, h, d, c || X.pick(['#d8c09a', '#c8aa80', '#e0cca8'])); W.box(x, h, z - d / 2 + 0.15, w, 0.3, 0.3, '#b89a70', { solid: false }); W.deco(new T.BoxGeometry(0.06, 1.9, 1.1), '#5a3a1a', x + w / 2 + 0.02, 0.95, z); };
    roof(-180, -14, 8, 8, 3); roof(-192, -14, 6, 8, 4.5); roof(-212, -14, 8, 8, 6);
    roof(-224, 4, 6, 8, 3.4); roof(-178, 6, 6, 6, 3.2);
    // the house with the upper room
    W.box(-200, 0, -42, 12, 5, 9, '#e0cca8'); W.box(-200, 5, -42, 8, 2.4, 6, '#d8c09a');
    W.deco(new T.BoxGeometry(1.4, 2.2, 0.06), '#4a2a14', -200, 1.1, -37.46);
    W.wallLamp(-198.6, 2.4, -37.4, 1); W.lampStand(-203, -35, 0); W.lampStand(-197, -35, 0);
    [[-226, -30], [-172, -44], [-228, -46]].forEach(p => W.olive(p[0], p[1], 0, 0.9));
    W.breakable('pot', -226, -6); W.breakable('amphora', -174, -26); W.breakable('basketp', -186, 8); W.breakable('sack', -160, 0, { y: -3 }); W.breakable('pot', -155, -20, { y: -3 });
    W.studLine(-200, 4, -200, -30, 12); W.studRing(-160, -10, 2, 10, -3); W.studLine(-188, -14, -184, -14, 3, 3);
    W.guard('soldier', -222, -24, { path: [[-222, -24], [-222, -40], [-210, -40], [-210, -24]], speed: 1.6 });
    W.cineZone({ at: [-200, 5, 6], lines: [
      { narr: 'That evening the disciples were together, with the doors locked. Suddenly Jesus himself stood among them!' },
      { narr: '"Peace be with you!" he said, and he showed them his hands and his side. The disciples were overjoyed!' },
      { who: 'peter', text: 'He is really alive! I saw him with my own eyes!' },
      { who: 'john', text: 'But Thomas wasn\'t with us. He went off by himself, up on the rooftops. We have to tell him!' }
    ], goal: 'Find <b>Thomas</b> on the rooftops. <b>Peter</b> can move cracked stones, and <b>John</b> can light lamps.' });
    // up to the first roof: cracked stones block the steps
    W.steps(-178, -3.8, -178, -10.2, 0, 3, 2, '#c8aa80');
    W.cracked(-178, 0, -2.8, 2.8, 1.6, 1, { who: 'peter' });
    // a lamp shows the way up to the second roof
    W.target(-183, 4.25, -11, 'dRoof2', { who: 'john' });
    W.on('dRoof2', () => W.popIn(() => W.steps(-184.2, -14, -188.8, -14, 3, 4.5, 1.6, '#c8aa80')));
    // a sliding plank across the wide alley to the tallest roof
    W.mover(-196.5, -14, -206.5, -14, 4.5, 3, 3, { period: 5, color: '#8a6a40' });
    W.hintZone({ at: [-186, -14, 4], y: 3, yr: 3 }, 'Ride the sliding plank across the alley. Don\'t look down!');
    W.npc('thomas', -212, 6, -15, PI * 0.5, { key: 'thomasNpc' });
    W.cineZone({ at: [-212, -14, 4.5], y: 6, lines: [
      { who: 'peter', text: 'Thomas! There you are! We have seen the Lord!' },
      { who: 'thomas', text: 'Unless I see the nail marks in his hands and put my finger where the nails were, and put my hand into his side, I will not believe.' },
      { who: 'john', text: 'Then come with us, Thomas. Come to the upper room.' }
    ], post: () => { W.removeNpc('thomasNpc'); G.setParty(['peter', 'john', 'thomas', 'cleopas', 'magdalene'], [-211, 6, -14]); W.trigger('thomasFound'); },
    goal: 'Go back down to the <b>house with the upper room</b>, across the square.' });
    W.cineZone({ pad: [-200, -34.5, 0], needs: 'thomasFound', lines: [
      { cam: [-200, 1, -38], narr: 'A week later the disciples were in the house again, and Thomas was with them. The doors were locked, but Jesus came and stood among them.' },
      { fn: () => { W.npc('jesusrisen', -200, 0, -36.6, 0, { key: 'roomJesus' }); W.heavenLight(-200, -36.6, 0, 1.2); X.sfx('chime'); }, who: 'jesusrisen', text: 'Peace be with you!' },
      { who: 'jesusrisen', text: 'Thomas, put your finger here; see my hands. Reach out your hand. Stop doubting and believe.' },
      { who: 'thomas', text: 'My Lord and my God!' },
      { who: 'jesusrisen', text: 'Because you have seen me, you have believed. Blessed are those who have not seen and yet have believed.' },
      { narr: 'Jesus was talking about everyone who would believe in him later, without seeing him with their own eyes. That means you, too!' },
      { fn: () => W.removeNpc('roomJesus', true), narr: 'Some time later, Peter and some of the other disciples went back home to Galilee.' }
    ], to: [0, 0, -284], theme: SEA, party: ['peter', 'john', 'thomas', 'james'] });

    /* =============== E. The Sea of Galilee (morning) =============== */
    water(-90, -300, 110, -400, -0.4);
    W.ringScenery(10, -330, 120, 95, { y: -7 });
    W.cliff(-30, -276, 30, -300, 0, SAND, { side: '#b8a070' });
    W.cliff(30, -276, 50, -320, 3, ROCK, { side: CLIFFSIDE, grass: 10 });
    W.steps(23.8, -286, 30.2, -286, 0, 3, 2.4, '#b8a888');
    W.checkpoint(-284, 0, 0); W.checkpoint(-290, 40, 3);
    [[-26, -278], [26, -278]].forEach(p => W.palm(p[0], p[1]));
    W.net(-6, -294); W.net(8, -296); W.boat(-22, 0, -292, { rot: 0.4, solid: false, mast: false });
    W.breakable('basketp', -16, -282); W.breakable('basketp', 14, -284); W.breakable('pot', 22, -280); W.breakable('sack', 36, -282, { y: 3 });
    W.studLine(-24, -296, 20, -296, 14); W.studLine(40, -282, 40, -314, 10, 3);
    W.campfire(-14, -286);
    // the dock and a moored boat
    W.dock(-12, -300, -322, 2.4, 0);
    W.boat(-12, -0.3, -328, { rot: 0 });
    // a sliding raft out to a rocky island
    W.mover(-2, -336, 14, -336, 0.2, 3, 4, { period: 6, color: '#7a5a34' });
    W.cliff(18, -332, 26, -340, 0.6, ROCK, { side: CLIFFSIDE });
    // stepping stones to the west rock
    W.stones([[-24, -305, 0.9, 0], [-27, -309, 0.9, 0.4], [-24, -313, 0.9, 0.8]], 0.2, ROCK);
    W.cliff(-34, -314, -26, -322, 1.6, ROCK, { side: CLIFFSIDE });
    // treasure 3: a tall rock stack past the headland
    W.stones([[52.2, -323, 0.8, 0]], 4.6, ROCK);
    W.cliff(54, -326, 58, -330, 6.5, ROCK, { side: CLIFFSIDE });
    const art3 = W.artifact(56, 6.5, -328, 2);
    W.hideWhenGot(W.hintIcon(48, 5.4, -318, 'james'), art3);
    W.hintZone({ at: [8, -300, 6] }, 'Fall in the water and you lose a heart. Only <b>Jesus</b> can walk on water!');
    W.npc('jesusrisen', -16, 0, -283, PI * 0.7, { key: 'shoreJesus' });
    let fish = 0;
    W.moment({ at: [0, -284, 8], name: 'Bring In the Catch', id: 'catch', needs: 7,
      lines: [
        { narr: 'Peter, Thomas, James, John and some others went fishing on the Sea of Galilee. They fished all night, but they caught nothing.' },
        { narr: 'Early in the morning, someone was standing on the shore. He called out, "Friends, haven\'t you any fish?" "No," they answered.' },
        { narr: '"Throw your net on the right side of the boat, and you will find some." So they did...' },
        { fn: () => { G.shake = 0.6; X.sfx('splash'); }, narr: '...and the net was so full of fish that they could not pull it in! Fish were flopping everywhere!' },
        { who: 'john', text: 'Peter... it is the Lord!' },
        { narr: 'Peter was so excited that he jumped into the water and swam to shore!' },
        { who: 'peter', text: 'Everyone, gather the fish that flopped out of the net! Then I\'ll haul the net up onto the beach.' }
      ], msg: 'Gather <b>6 fish</b> (on the dock, the boat, the islands and the headland), then have <b>Peter</b> haul in the net.' });
    [[-12, -320.5, 0, 'A fish on the end of the dock!'], [-12, -329, 0.2, 'A fish flapping in the boat.'], [22, -336, 0.6, 'A big one on the island!'], [-30, -318, 1.6, 'A fish on the west rock.'], [44, -300, 3, 'A fish on the headland!'], [46, -316, 3, 'One more, out on the point!']]
      .forEach(f => W.collect('fish', f[0], f[1], 'catch', { y: f[2], msg: f[3], onGet: () => { fish++; if (fish === 6) { W.trigger('fish6'); G.message('Six fish! Now <b>Peter</b> can haul in the net on the beach.', 3); } } }));
    W.task(2, 0, -297, 'peter', { id: 'catch', needs: 'fish6', label: 'Press <b>{power}</b> to haul the heavy net onto the beach', value: 1000, fn: () => { G.shake = 0.5; for (let i = 0; i < 8; i++) W.deco(new T.SphereGeometry(0.2, 8, 6), '#8ab0c8', 2 + X.rnd(-1.2, 1.2), 0.15, -296 + X.rnd(-0.8, 0.8)).scale.set(1.6, 0.6, 0.6); } });
    W.on('catch', () => G.runScene({ lines: [
      { cam: [-12, 1, -288], narr: 'On the beach there was a fire of burning coals, with fish on it, and some bread. The net held 153 large fish, and yet it was not torn!' },
      { who: 'jesusrisen', text: 'Come and have breakfast.' },
      { narr: 'Jesus took the bread and gave it to them, and he did the same with the fish. None of them dared to ask, "Who are you?" They knew it was the Lord.' },
      { who: 'jesusrisen', text: 'Simon son of John, do you love me more than these?' },
      { who: 'peter', text: 'Yes, Lord, you know that I love you.' },
      { who: 'jesusrisen', text: 'Feed my lambs. Simon son of John, do you love me?' },
      { who: 'peter', text: 'Yes, Lord, you know that I love you.' },
      { who: 'jesusrisen', text: 'Take care of my sheep. Simon son of John, do you love me?' },
      { narr: 'Peter was sad that Jesus asked him a third time. On the night Jesus was arrested, Peter had said three times that he didn\'t even know him.' },
      { who: 'peter', text: 'Lord, you know all things. You know that I love you.' },
      { who: 'jesusrisen', text: 'Feed my sheep. Follow me!' },
      { narr: 'Three times Peter said no, and three times Jesus let him say yes. Jesus never gives up on his friends.' },
      { fn: () => W.removeNpc('shoreJesus', true), narr: 'For forty days, Jesus appeared to his followers and taught them. Then he led them out to the Mount of Olives, near Bethany.' }
    ], to: [200, 0, -284], theme: BRIGHT, party: ['jesusrisen', 'peter', 'john', 'thomas', 'magdalene'],
    post: () => { const i = G.party.findIndex(m => m.id === 'jesusrisen'); if (i >= 0 && i !== G.active) G.switchTo(i); },
    goal: 'Climb the <b>Mount of Olives</b>. As the risen Jesus you can do <b>anything</b>: press <b>{power}</b> anywhere.' }));

    /* =============== F. The Mount of Olives =============== */
    W.valley(120, -230, 300, -430, -13, '#7a8a5a');
    W.ringScenery(205, -330, 80, 80, { y: -8 });
    W.cliff(180, -280, 220, -296, 0, GRASS, { side: CLIFFSIDE, grass: 25 });
    W.steps(214, -290, 220.2, -290, 0, 1.5, 2.4, '#c8b898');
    W.cliff(220, -284, 250, -300, 1.5, GRASS, { side: CLIFFSIDE, grass: 15 });
    W.steps(243, -296, 243, -302.2, 1.5, 3.5, 2.4, '#c8b898');
    W.cliff(236, -300, 250, -330, 3.5, GRASS, { side: CLIFFSIDE, grass: 15 });
    W.steps(240, -328, 233.8, -328, 3.5, 5.5, 2.4, '#c8b898');
    W.cliff(222, -322, 236, -334, 5.5, GRASS, { side: CLIFFSIDE });
    W.cliff(200, -322, 214, -334, 5.5, GRASS, { side: CLIFFSIDE });
    W.steps(202, -330, 202, -336.2, 5.5, 7.5, 2.4, '#c8b898');
    W.cliff(186, -334, 204, -352, 7.5, GRASS, { side: CLIFFSIDE, grass: 12 });
    W.steps(195, -348, 195, -354.2, 7.5, 9.5, 2.4, '#c8b898');
    W.cliff(184, -352, 216, -376, 9.5, '#9ab06a', { side: CLIFFSIDE, grass: 25 });
    W.checkpoint(-284, 200, 0); W.checkpoint(-292, 235, 1.5); W.checkpoint(-315, 243, 3.5); W.checkpoint(-328, 207, 5.5); W.checkpoint(-345, 195, 7.5); W.checkpoint(-358, 200, 9.5);
    // the olive grove on a side ledge
    W.steps(186.2, -291, 179.8, -291, 0, 2, 2.4, '#c8b898');
    W.cliff(160, -286, 180, -330, 2, '#7a9a5a', { side: CLIFFSIDE, grass: 25 });
    for (let i = 0; i < 9; i++) W.olive(X.rnd(162, 178), X.rnd(-292, -328), 2, X.rnd(0.9, 1.2));
    W.studLine(170, -290, 170, -326, 12, 2); W.animal('dove', 170, -310, { fly: true, y: 6 });
    W.breakable('basketp', 164, -296, { y: 2 }); W.breakable('pot', 176, -322, { y: 2 }); W.breakable('woodpile', 166, -318, { y: 2 });
    // the long quiet path: from the end of the olive grove up a west terrace to the high meadow below the summit
    W.steps(170, -330, 170, -336.2, 2, 4.5, 2.4, '#c8b898');
    W.cliff(162, -336, 178, -348, 4.5, '#7a9a5a', { side: CLIFFSIDE, grass: 12 });
    W.steps(178, -342, 186.2, -342, 4.5, 7.5, 2.4, '#c8b898');
    W.olive(165, -346, 4.5, 1); W.bush(176, -346, 4.5, '#f0e070'); W.animal('dove', 168, -340, { fly: true, y: 8 });
    W.studLine(171, -338, 176, -342, 4, 4.5, 50);
    W.breakable('basketp', 163.6, -338, { y: 4.5, heart: true });
    W.hintZone({ at: [170, -326, 4], y: 2 }, 'Two ways up the mountain: the switchback road, or this long, quiet path through the olive trees.');
    [[184, -284, 0], [216, -292, 0], [248, -288, 1.5], [246, -312, 3.5], [230, -332, 5.5], [190, -340, 7.5], [212, -370, 9.5], [186, -372, 9.5]].forEach(p => W.olive(p[0], p[1], p[2], 1));
    W.studLine(186, -288, 212, -288, 10); W.studLine(224, -292, 246, -292, 8, 1.5); W.studLine(243, -306, 243, -324, 7, 3.5); W.studLine(204, -326, 232, -326, 10, 5.5);
    W.breakable('pot', 248, -296, { y: 1.5 }); W.breakable('basketp', 238, -324, { y: 3.5 }); W.breakable('sack', 188, -350, { y: 7.5 });
    // a cracked boulder on the switchback, a lamp that starts the sliding stone over the gap
    W.cracked(243, 1.5, -295.2, 3, 1.8, 1.2, { who: 'peter' });
    const fMover = W.mover(220.5, -328, 215.5, -328, 5.5, 3, 3, { period: 4.5, on: false, color: '#9a8a6a' });
    W.target(225, 6.75, -324, 'fMover', { who: 'john' });
    W.on('fMover', () => { fMover.on = true; G.message('A stone begins to slide back and forth across the gap.', 2.4); });
    W.hintZone({ at: [226, -328, 5], y: 5.5 }, 'A gap! Light the <b>lamp</b> to start the sliding stone, or as <b>Jesus</b> press <b>{power}</b> for a super jump.');
    // the summit: the ascension
    const cloud = new T.Group(); cloud.position.set(200, 9.5, -366); cloud.userData.top = 22; W.root.add(cloud); cloud.visible = false;
    for (let i = 0; i < 7; i++) { const c = new T.Mesh(new T.SphereGeometry(X.rnd(0.8, 1.4), 10, 8), X.mat('#ffffff', 'shiny')); c.position.set(X.rnd(-1.6, 1.6), X.rnd(-0.2, 0.3), X.rnd(-1, 1)); c.scale.y = 0.6; cloud.add(c); }
    W.cineZone({ pad: [200, -363, 9.5], lines: [
      { cam: [200, 10.5, -366], fn: () => { G.setParty(['peter', 'john', 'thomas', 'magdalene'], [200, 9.5, -362]); W.npc('jesusrisen', 200, 9.5, -366, 0, { key: 'ascJesus' }); }, who: 'jesusrisen', text: 'All authority in heaven and on earth has been given to me.' },
      { who: 'jesusrisen', text: 'So go and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit, and teaching them to obey everything I have commanded you.' },
      { who: 'jesusrisen', text: 'You will receive power when the Holy Spirit comes on you, and you will be my witnesses, to the ends of the earth.' },
      { who: 'jesusrisen', text: 'And surely I am with you always, to the very end of the age.' },
      { fn: () => { cloud.visible = true; W.heavenLight(200, -366, 9.5, 1.6); X.sfx('choir'); ascend('ascJesus', cloud); }, narr: 'Then, while they watched, Jesus was taken up into the sky, and a cloud hid him from their sight.' },
      { fn: () => { W.npc('angel', 198, 9.5, -364.5, 0.4, { key: 'ang1' }); W.npc('angel', 202, 9.5, -364.5, -0.4, { key: 'ang2' }); X.sfx('chime'); }, who: 'angel', text: 'Men of Galilee, why do you stand here looking into the sky?' },
      { who: 'angel', text: 'This same Jesus, who has been taken from you into heaven, will come back in the same way you have seen him go!' },
      { who: 'peter', text: 'Come on, everyone. We have good news to tell. To everyone!' }
    ], post: () => { W.removeNpc('ang1', true); W.removeNpc('ang2', true); W.removeNpc('ascJesus'); cloud.visible = false; W.trigger('ascended'); },
    goal: 'Step onto the golden pad to finish the story.' });
    W.exitPad(200, -371, { y: 9.5, needs: 'ascended' });

    /* =============== Life and set dressing (people, animals and props have no collision; houses and the stall are solid; all kept clear of paths, tasks and story spots) =============== */
    // The sad parts (the road below Golgotha, the burial) get no extra people: only quiet scenery.
    let folkN = 0;
    const folk = (id, x, y, z, yaw, anim) => W.npc(id, x, y, z, yaw, { key: 'l8folk' + (folkN++), anim: anim || {} });
    const flowerBed = (x, z, w, d, y) => {
      W.box(x, y, z, w, 0.18, d, '#6a4a30', { solid: false, cast: false });
      for (let i = 0; i < Math.round(w * d * 2.2); i++) W.deco(new T.SphereGeometry(X.rnd(0.09, 0.15), 6, 5), X.pick(['#e8343a', '#f2f2f2', '#f0c830', '#d860a8', '#8a6ae0', '#f08a40']), x + X.rnd(-w / 2 + 0.15, w / 2 - 0.15), y + 0.32, z + X.rnd(-d / 2 + 0.15, d / 2 - 0.15));
      for (let i = 0; i < Math.round(w * d); i++) W.deco(new T.ConeGeometry(0.05, 0.3, 4), '#4a8a3a', x + X.rnd(-w / 2 + 0.1, w / 2 - 0.1), y + 0.3, z + X.rnd(-d / 2 + 0.1, d / 2 - 0.1));
    };
    const litWindow = (x, y, z, alongX) => W.deco(new T.BoxGeometry(alongX ? 0.55 : 0.06, 0.55, alongX ? 0.06 : 0.55), '#ffd27a', x, y, z, 'glow');

    // A. The road below Golgotha: rocks split by the earthquake, dry thorn bushes
    [[-6, -7.5, 0], [8.5, -1.5, 0], [29.5, -15, -2.5], [21, -30, -2.5], [30, -42, -2.5]].forEach(p => { W.rock(p[0] - 0.35, p[1], 0.6, { y: p[2], color: '#8a7a64' }); W.rock(p[0] + 0.35, p[1] + 0.2, 0.55, { y: p[2], color: '#8a7a64' }); });
    [[-10.5, -2, 0], [10, 2, 0], [20, -2, -2.5], [31, -24.5, -2.5], [20.5, -33, -2.5]].forEach(p => W.bush(p[0], p[1], p[2], X.pick(['#5a5a3a', '#4a4a32', '#6a5a3a'])));

    // B. The garden tomb: flower beds, garden doves, more blossom (it is a garden, and on Sunday it is spring)
    flowerBed(-12, -75, 4, 1.4, 0); flowerBed(17, -77.5, 4, 1.4, 0); flowerBed(-20, -90, 3.4, 1.2, 2.5); flowerBed(17, -97, 3.4, 1.2, 2.5);
    flowerBed(-12, -104.5, 3, 1.2, 2.5); flowerBed(12, -104.5, 3, 1.2, 2.5); flowerBed(-43.5, -86, 2.4, 1.2, 5);
    W.animal('dove', -10, -77.5, { y: 0, rot: 1 }); W.animal('dove', 15, -80, { y: 0, rot: -2 }); W.animal('dove', 20, -94, { y: 2.5, rot: 2.6 });
    W.animal('dove', 0, -92, { fly: true, y: 9 }); W.animal('dove', 18, -70, { fly: true, y: 7 });
    W.fence(-30, -66.6, -20, -66.6); W.fence(20, -66.6, 30, -66.6);
    [[-27, -100], [27, -100], [-6, -88], [8, -110]].forEach(p => W.palm(p[0], p[1], 2.5, 3.6));

    // C. The road to Emmaus: travellers, a shepherd with more sheep and goats, a free donkey and more houses in the village
    folk('villager', 240, 0, -1.6, PI / 2); folk('villager2', 241.6, 0, -1.2, -PI / 2);
    folk('villager3', 263, 1, -6, PI); W.animal('goat', 259, 1.5, { y: 1, wander: 1 }); W.animal('goat', 268.5, -1, { y: 1, rot: 2 });
    folk('servant', 220, 0.5, -55, PI / 2);
    W.animal('sheep', 233, -48.5, { y: 0.5, wander: 1.5 }); W.animal('sheep', 218, -57, { y: 0.5, wander: 1.5 }); W.animal('goat', 249, -56, { y: 0.5, rot: 1 });
    W.house(190, -85.5, 5, 5, 3.2, null, { y: 3.5, face: 1, awning: '#5a9a4a' });
    W.house(229, -86.5, 5, 5, 3.4, null, { y: 3.5, face: -1 });
    folk('villager3', 199.5, 3.5, -78, -PI / 2); folk('child', 219, 3.5, -92.6, 2.2); folk('servant', 214.6, 3.5, -81.6, 0.6);
    W.animal('donkey', 202, -97, { y: 3.5, wander: 1.2 }); W.animal('camel', 230.5, -72.5, { y: 3.5, rot: -PI / 2 });
    W.stall(196.6, -72.6, '#e8c040', PI, { y: 3.5 });
    W.palm(188.5, -71.5, 3.5, 3.8); W.palm(231, -98, 3.5, 3.6);

    // D. Jerusalem at night: the town is quiet and afraid, so only a couple of lit doorways, more houses round the square, washing lines
    W.house(-226, -12, 6, 6, 4, null, { y: 0, face: 1, lit: true });
    W.house(-214, 6, 6, 6, 3.8, null, { y: 0, face: 'z' });
    W.house(-166.5, -14, 5, 6, 3, null, { y: -3, face: 1, lit: true });
    litWindow(-214, 2.2, 9.04, true); litWindow(-203, 2.6, -37.47, true); litWindow(-192, 2.8, -9.98, true);
    folk('villager3', -219.4, 0, -12, PI / 2); folk('servant', -175.5, 0, 9.6, PI);
    W.animal('donkey', -228, -20, { y: 0, rot: 0.4 });
    [[-221, 4, -217, 4, 3.2], [-223, -12.5, -216, -12.5, 3.6]].forEach(l => { W.deco(new T.BoxGeometry(Math.abs(l[2] - l[0]) + 0.03, 0.03, Math.abs(l[3] - l[1]) + 0.03), '#c8bca0', (l[0] + l[2]) / 2, l[4], (l[1] + l[3]) / 2); for (let k = 0.2; k < 0.9; k += 0.25) W.deco(new T.BoxGeometry(l[0] === l[2] ? 0.05 : 0.6, 0.65, l[0] === l[2] ? 0.6 : 0.05), X.pick(['#e8e0d0', '#8a3a3a', '#3a5a8a']), X.lerp(l[0], l[2], k), l[4] - 0.35, X.lerp(l[1], l[3], k)); });

    // E. The Sea of Galilee: the other disciples on the beach, two fishermen's houses, boats out on the water, gulls
    folk('andrew', 10.5, 0, -293.6, PI * 0.9); folk('matthew', -4.6, 0, -292.4, -PI * 0.8);
    W.house(-8, -278.6, 6, 4, 3.2, null, { y: 0, face: 'z' }); W.house(10, -278.6, 5, 4, 3, null, { y: 0, face: 'z', awning: '#3a6ab8' });
    W.boat(42, -0.3, -350, { rot: 0.6, solid: false }); W.boat(-56, -0.3, -338, { rot: -0.4, solid: false }); W.boat(70, -0.3, -310, { rot: 1.2, solid: false, mast: false });
    for (let i = 0; i < 4; i++) W.animal('dove', -10 + i * 14, -330 - (i % 2) * 10, { fly: true, y: 6 + i });
    W.palm(34, -280, 3, 3.6); W.palm(48, -306, 3, 4); W.animal('goat', 46, -284, { y: 3, wander: 1 });
    W.net(-18, -296); W.net(16, -290);

    // F. The Mount of Olives: followers and shepherds on the lower meadows, free donkeys, sheep in the olive grove, flowers on the summit
    folk('villager', 186, 0, -294, 0.4); folk('villager2', 188, 0, -293.6, -0.6); folk('child', 205, 0, -294.5, PI);
    W.animal('donkey', 192, -292, { y: 0, wander: 1.2 }); W.animal('donkey', 229, -288.5, { y: 1.5, wander: 1 });
    folk('villager3', 173, 2, -300, PI / 2);
    W.animal('sheep', 166, -302, { y: 2, wander: 1.4 }); W.animal('sheep', 168, -308, { y: 2, wander: 1.2 }); W.animal('sheep', 175, -312, { y: 2, wander: 1 });
    folk('servant', 247, 3.5, -318, -PI / 2); W.animal('goat', 240, -314, { y: 3.5, rot: 1 });
    [[187, -356], [213, -356], [189, -375], [211, -375]].forEach(p => flowerBed(p[0], p[1], 2.6, 1.6, 9.5));

    return { start: [0, 0, 4], theme: DARK };
  }
};
})(window.XB);

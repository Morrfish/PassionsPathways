/* Bricks of Bethlehem, Level 5: Fishers of Men (Luke 5:1-11, John 2:1-11, Mark 4:35-41, John 6:1-14, Matthew 14:22-33).
   A. Capernaum shore: the miraculous catch (fish on the water, the boats, the piers, the headland, the rooftops)
   B. The hill road up to Cana (a chasm, a boulder, a tall pillar) and Cana itself: three tiers, six stone jars, water into wine
   C. Cana's harbor: the boat, the storm, "Quiet! Be still!"
   D. The hillside by Bethsaida: five loaves and two fish, then twelve baskets of leftovers spread over four terraces and a ravine
   E. Night on the lake: Jesus walks on the water to the boat; Peter steps out
   F. Gennesaret at dawn: the exit.
   Branching routes (every one rejoins the main path; the plain walk always works):
     1. Beach up to town: the stone steps, or hop across the fish-shed rooftops.
     2. Over the gorge north of town: Andrew's rope bridge, the long gully path down past the low ledge (anyone),
        or a climb across rising rock pillars to the high road (jumps, 100-stud line, a pot with a heart).
     3. Up to the wedding courtyard in Cana: the main stairs, the rooftop route (built stairs, plank, cellar roof,
        plank), or the garden ledges round the west side over an open drop.
     4. Down to Cana's harbor: the stone stairs or the cliff ledges east of the courtyard; then out to the boat
        along the pier or across the stepping stones (Jesus can just walk on the water).
   Set dressing (end of build): fishermen and nets on both beaches, townsfolk in Capernaum and Cana, wedding guests and
   tables, a flock on the headland, goats on the hill road, a camel caravan, donkeys, and families picnicking on the hillside. */
(function (X) {
'use strict';
const T = THREE, PI = Math.PI;
const DAY = { sky: '#88c4ee', fog: '#c0dcee', fogNear: 45, fogFar: 130, hemi: 0.95, hemiSky: '#fff4e0', hemiGround: '#8a6a4a', sun: '#fff0d0', sunI: 1.1 };
const STORM = { sky: '#2a3040', fog: '#2a3040', fogNear: 14, fogFar: 55, hemi: 0.55, hemiSky: '#8a98b0', hemiGround: '#2a2a2a', sun: '#9aa8c0', sunI: 0.35, weather: 'rain' };
const DUSK = { sky: '#f2b878', fog: '#f0caa0', fogNear: 45, fogFar: 125, hemi: 0.95, hemiSky: '#ffe0b0', hemiGround: '#7a5a3a', sun: '#ffc888', sunI: 1.0 };
const NIGHT = { sky: '#16204a', fog: '#16204a', fogNear: 28, fogFar: 85, hemi: 0.75, hemiSky: '#8a9ad8', hemiGround: '#1a1a2a', sun: '#b8c4ff', sunI: 0.45, weather: 'rain' };
const DAWN = { sky: '#f0b888', fog: '#e8c0a0', fogNear: 35, fogFar: 100, hemi: 0.9, hemiSky: '#ffe0c0', hemiGround: '#7a5a4a', sun: '#ffd0a0', sunI: 1.0 };
const SAND = '#e2cf9a', GRASS = '#8aa85a', STONE = '#d8c4a0', ROCK = '#b0a080';
const WY = -0.3; // the surface of the lake
const DISC = ['jesus', 'peter', 'andrew', 'james', 'john'];
// W.reset() sets W.water = null (a list slot with the same name), so keep the water function from load time
const WATER_FN = X.W.water;
const water = (...a) => (typeof X.W.water === 'function' ? X.W.water : WATER_FN)(...a);

X.LEVELS[4] = {
  name: 'Fishers of Men', place: 'The Sea of Galilee', party: DISC, startParty: ['jesus'], joins: DISC,
  artifacts: ["Peter's Lucky Net Float", 'A Cup of the Best Wine', 'A Little Barley Loaf'],
  goal: 'Walk along the shore of Galilee. As <b>Jesus</b> you can do anything: even walk on water!',
  verse: '"Come, follow me," Jesus said, "and I will send you out to fish for people."<b>Matthew 4:19</b>',
  intro: [
    { narr: 'Jesus began to travel around Galilee, teaching about God\'s kingdom. Crowds followed him everywhere he went.' },
    { narr: 'One morning, by the Sea of Galilee, the fishermen were washing their nets after a long night out on the water.' },
    { who: 'jesus', text: 'What a beautiful morning. Let\'s go and see Simon and his brother Andrew down by the boats.' }
  ],
  outro: [
    { narr: 'When the boat landed at Gennesaret, people recognized Jesus at once. They ran to bring everyone who was sick.' },
    { narr: 'And all who touched even the edge of his cloak were made well.' },
    { who: 'peter', text: 'A few months ago I was just a fisherman. Now look at us.' },
    { who: 'jesus', text: 'You are still a fisherman, Peter. Only now you will fish for people.' }
  ],
  build(W, G) {
    W.waters = []; // (W.reset doesn't clear the list of lakes)
    const pickPot = () => X.pick(['pot', 'pot', 'amphora', 'basketp', 'sack', 'fruit']);
    const props = (list, y) => list.forEach(p => W.breakable(p[2] || pickPot(), p[0], p[1], { y: y || 0, rot: Math.random() * 3 }));
    // hills in an arc (angles in degrees: 0 = +x, 90 = +z, -90 = -z)
    const hillArc = (cx, cz, r, a0, a1, n, o) => {
      o = o || {};
      for (let i = 0; i < n; i++) {
        const a = (a0 + (a1 - a0) * (i + 0.5) / n) * PI / 180, rr = r * (1 + X.rnd(-0.06, 0.12)), s = X.rnd(10, 17);
        const m = W.deco(new T.SphereGeometry(s, 12, 8, 0, PI * 2, 0, PI / 2), X.pick(o.colors || ['#9aa86a', '#a8a070', '#8a9a5a', '#b0a078']), cx + Math.cos(a) * rr, o.y == null ? -5 : o.y, cz + Math.sin(a) * rr);
        m.scale.y = X.rnd(0.4, 0.7); m.castShadow = false;
        if (o.trees !== false && Math.random() < 0.45) W.olive(cx + Math.cos(a) * rr * 0.94, cz + Math.sin(a) * rr * 0.94, (o.y == null ? -5 : o.y) + s * 0.35, 1.3);
      }
    };
    const nearestPlayer = (x, y, z) => { let best = null, bd = Infinity; G.players().forEach(p => { const d = Math.hypot(p.pos.x - x, p.pos.y - y, p.pos.z - z); if (!p.dead && d < bd) { bd = d; best = p; } }); return best; };
    // a golden ring that swings whoever hooks it up to a landing spot
    const swingRing = (x, y, z, land, who) => W.ring(x, y, z, null, { who: who || 'andrew', multi: true, onPull: () => {
      const a = nearestPlayer(x, y, z); if (!a) return;
      const from = a.pos.clone(), to = new T.Vector3(land[0], land[1], land[2]); let t = 0, done = false;
      X.sfx('whoosh');
      W.updaters.push(dt => {
        if (done) return; t += dt / 0.9; const k = Math.min(1, t);
        a.pos.lerpVectors(from, to, k); a.pos.y += Math.sin(k * PI) * 3; a.vel.set(0, 0, 0);
        if (k >= 1) { done = true; a.pos.copy(to); a.lastSafe.copy(to); X.sfx('land'); }
      });
    } });
    // a big stone water jar whose water can rise, and later turn to wine
    const stoneJar = (x, y, z) => {
      W.deco(new T.CylinderGeometry(0.42, 0.5, 1.3, 14), '#c8bca4', x, y + 0.65, z);
      W.deco(new T.TorusGeometry(0.4, 0.07, 6, 16), '#b0a48c', x, y + 1.3, z).rotation.x = PI / 2;
      const wtr = W.deco(new T.CylinderGeometry(0.36, 0.36, 0.06, 14), '#5aa0e0', x, y + 1.27, z, 'glow'); wtr.visible = false;
      W.addSolid(x - 0.45, y, z - 0.45, x + 0.45, y + 1.3, z + 0.45);
      return wtr;
    };

    /* =================== A. Capernaum shore (x -80 .. 40, z 30 .. -42) =================== */
    W.slab(-18, 12, 14, -26, 0, SAND);
    water(-90, 34, -18, -122, WY);
    W.valley(-90, 34, -18, -122, -3, '#1e4a6a');
    water(-18, 34, 14, 12, WY); W.valley(-18, 34, 14, 12, -3, '#1e4a6a');
    W.valley(14, 34, 130, -108, -13, '#8a9a6a');
    hillArc(-35, -15, 78, 95, 265, 16, {});
    hillArc(-10, 10, 70, 30, 90, 4, {});
    W.grass(-16, 10, 12, -24, 30);
    W.palm(-15, 9); W.palm(10, -20); W.palm(-16, -22, 0, 3.5);
    W.rock(8, 9, 1, { solid: true }); W.rock(-16.5, 4, 1.2, { solid: true }); W.rock(12.5, -12, 0.9, { solid: true });
    // nets, baskets and the fishermen's camp
    W.net(-12, -2); W.net(-9, -9); W.net(-14, -12); W.campfire(-5, -12);
    props([[-6, 4], [-3, 6, 'basketp'], [-8, 7, 'sack'], [2, -14, 'basketp'], [4, -16], [-2, -22, 'woodpile'], [6, 4, 'hay'], [9, 0]]);
    W.studLine(0, 8, -12, -2, 7); W.studRing(-5, -12, 2, 10);
    W.checkpoint(4, 0, 0);
    W.hintZone({ at: [0, 3, 6] }, 'Move: <b>{move}</b> &middot; Jump: <b>{jump}</b> &middot; Use: <b>{use}</b> &middot; Swing the camera: right stick or <b>Z</b>/<b>C</b>. The fishermen are down by the boats.');
    // two piers with no rails, and two fishing boats
    W.plank(-18, -2, -34, -2, 0, 2.2); W.plank(-18, -16, -30, -16, 0, 2.2);
    for (let x = -21; x > -34; x -= 4) [-3.2, -0.8].forEach(dz => W.deco(new T.CylinderGeometry(0.12, 0.12, 2.4, 6), '#6a4a2a', x, -1.2, -2 + dz + 1));
    const boat1 = W.boat(-37.5, -0.5, -2, { rot: PI / 2 });
    const boat2 = W.boat(-33.5, -0.5, -16, { rot: PI / 2, mast: false });
    W.updaters.push(() => { boat1.rotation.z = Math.sin(G.t * 1.3) * 0.03; boat2.rotation.z = Math.sin(G.t * 1.1 + 1) * 0.03; });
    // the headland: a grassy cliff over the water (careful at the edges)
    W.cliff(-18, -26, -2, -44, 4, GRASS, { grass: 25, side: '#a89070' });
    W.steps(-10, -14, -10, -26, 0, 4, 3, ROCK);
    W.olive(-14, -40, 4, 1.1); W.bush(-4, -42, 4); W.bush(-16, -30, 4);
    W.campfire(-6, -34, { y: 4 });
    props([[-15, -36], [-4, -30, 'basketp']], 4);
    W.studLine(-16, -28, -16, -42, 6, 4); W.studLine(-3, -43, -15, -43, 5, 4, 100);
    W.checkpoint(-28, -10, 4);
    // the town of Capernaum on a terrace above the beach
    W.cliff(14, 12, 42, -30, 3, '#c8b088', { side: '#a8906a' });
    W.steps(5, -6, 14, -6, 0, 3, 3.2, STONE);
    W.house(22, 5, 5, 5, 3, null, { y: 3, face: -1 });
    W.house(33, 2, 6, 6, 3.4, null, { y: 3, face: -1, awning: '#3a6ab8' });
    W.house(24, -18, 6, 5, 3, '#d8c4a0', { y: 3, face: -1, stairs: true }); // Peter's house
    W.box(35, 3, -20, 8, 5, 7, '#ece2c8'); // the synagogue
    for (let i = -1; i <= 1; i++) W.deco(new T.CylinderGeometry(0.3, 0.3, 4.6, 10), '#f6f0e0', 30.5, 5.3, -20 + i * 2.4);
    W.well(28, -7, { y: 3 }); W.olive(38, -8, 3); W.olive(17, -26, 3, 0.9);
    props([[19, -4], [20, -8], [30, 9, 'basketp'], [38, 9, 'hay'], [17, 9, 'sack'], [29, -12, 'fruit'], [39, -4]], 3);
    W.studLine(16, -2, 38, -2, 10, 3); W.studRing(28, -7, 2.4, 10, 3);
    W.npc('villager', 30, 3, -10, PI * 0.7, { key: 'townA' }); W.npc('villager3', 20, 3, -12, -0.4, { key: 'townB' });
    W.checkpoint(-4, 24, 3);
    // BRANCH 1: the fish sheds by the town wall: hop over their roofs instead of taking the steps
    W.house(11.5, -17.5, 3, 3, 1.4, '#b89a70', { face: -1, plant: false });
    W.house(12.5, -21.5, 3, 3, 2.3, '#a88a60', { face: -1, plant: false });
    W.studLine(11.5, -16.5, 12.5, -22, 4, 1.4); W.studLine(15, -22, 19, -23, 3, 3, 100);
    // a crowd at the north edge of town is waiting to hear Jesus (blocks the hill road until the fishermen have joined)
    const crowd = [];
    [[17, -27], [20, -28], [23, -27.5], [26, -28.2], [29, -27.4], [32, -28], [35, -27.6], [38, -28.3]].forEach((p, i) => crowd.push(W.npc(X.pick(['villager', 'villager2', 'villager3', 'child']), p[0], 3, p[1], PI, { key: 'crowd' + i })));
    const crowdBlock = W.blocker(28, -28, 28, 2, 30, 3);
    const ledgeBlock = W.blocker(13, -51, 10.4, 12.4, 30, 0.6); // (no gliding round the crowd from the headland)
    // treasure 1: a rock out in the lake, for someone who can walk on water
    W.cliff(-47, -35, -42, -30, 0.8, ROCK, { base: -5 });
    W.artifact(-44.5, 0.8, -32.5, 0);
    W.studLine(-20, -30, -40, -32, 8, WY + 0.2, 10);

    const CATCH = 'catch';
    const catchMoment = W.moment({ name: 'The Miraculous Catch', id: CATCH, needs: 10,
      msg: 'The nets are full to breaking! Gather <b>10 fish</b>: on the water, the boats, the piers, the headland and the rooftops.' });
    const spawnFish = () => {
      const f = (x, z, y, wander, msg) => W.collect('fish', x, z, CATCH, { y, wander, msg });
      f(-46, -7, WY, 3, 'A big silver fish! Only Jesus can walk out here.'); f(-27, -9, WY, 2.5); f(-54, 8, WY, 3);
      f(-39, -2, 0, 0, 'Flapping in the bottom of the boat!'); f(-34, -16, 0); f(-26, -2, 0);
      f(-62, -22, WY, 4); f(-12, -38, 4, 0, 'A seagull dropped this one on the headland.'); f(24, -18, 6, 0, 'On the roof of Peter\'s house?!'); f(-38, -42, WY, 2);
    };
    W.npc('peter', -12, 0, -5, -0.6, { key: 'npcPeter' }); W.npc('andrew', -14.5, 0, -10, 0.5, { key: 'npcAndrew' });
    W.npc('james', -33, 0, -15.4, PI / 2, { key: 'npcJames' }); W.npc('john', -35, 0, -16.6, PI / 2, { key: 'npcJohn' });
    W.cineZone({ at: [-12, -6, 4.5], lines: [
      { who: 'jesus', text: 'Simon! May I sit in your boat for a while? The crowd is so big, they can hear me better from the water.' },
      { who: 'peter', text: 'Of course, Teacher.' },
      { narr: 'Jesus taught the people from the boat. When he had finished, he turned to Simon.' },
      { who: 'jesus', text: 'Now go out where the water is deep, and let down your nets for a catch.' },
      { who: 'peter', text: 'Master, we worked hard all night and didn\'t catch a thing.' },
      { who: 'peter', text: 'But... because you say so, I will let down the nets.' },
      { fn: () => { X.sfx('splash'); G.shake = 0.4; }, narr: 'Splash! At once the nets filled with so many fish that they began to tear!' },
      { who: 'andrew', text: 'James! John! Bring your boat, quick! We need help!' }
    ], post: () => { spawnFish(); catchMoment.start(); } });
    W.on(CATCH, () => G.runScene({ lines: [
      { narr: 'They filled both boats so full of fish that they began to sink!' },
      { who: 'peter', text: '(Simon fell at Jesus\' knees.) Go away from me, Lord. I am a sinful man!' },
      { who: 'jesus', text: 'Don\'t be afraid, Simon. From now on you will fish for people.' },
      { who: 'jesus', text: 'Come, follow me. All of you.' },
      { narr: 'So they pulled their boats up on shore, left everything, and followed him. Jesus gave Simon a new name: Peter, which means "rock".' }
    ], post: () => {
      ['npcPeter', 'npcAndrew', 'npcJames', 'npcJohn'].forEach(k => W.removeNpc(k, true));
      G.setParty(DISC);
      crowdBlock.on = false; ledgeBlock.on = false;
      crowd.forEach((n, i) => W.slideTo(n.f.root, n.pos.x + (i % 2 ? 3 : -3), -20 - (i % 3), 1.6, i % 2 ? 0.5 : -0.5));
      W.trigger('called');
    }, goal: 'Take the hill road north of town up to <b>Cana</b>. Your new friends each have a power: press <b>{swap}</b> to switch.' }));

    /* =================== B1. The hill road (chasm, boulder, pillar) =================== */
    // the chasm north of town: Andrew hooks the ring and a rope bridge drops down
    W.cliff(18, -40, 36, -58, 3, GRASS, { grass: 14, side: '#a89070' });
    W.box(28, 3, -40.6, 0.5, 3.2, 0.5, '#6a4a2a');
    W.deco(new T.BoxGeometry(0.25, 0.25, 3.2), '#6a4a2a', 28, 6.1, -39);
    W.ring(28, 5.6, -37.6, 'bridgeRing', { who: 'andrew' });
    W.on('bridgeRing', () => W.popIn(() => { W.plank(28, -29.6, 28, -40.4, 3, 2.4); }));
    W.hintZone({ at: [28, -27, 5], y: 3 }, 'The bridge is gone! <b>Andrew</b> can hook the golden ring with his fishing line: switch to him with <b>{swap}</b> and press <b>{power}</b>.');
    W.checkpoint(-44, 27, 3);
    W.olive(20, -55, 3, 0.9); W.bush(34, -42, 3); W.rock(19.5, -44, 0.8, { y: 3, solid: true });
    props([[22, -48], [33, -56, 'basketp']], 3);
    W.studLine(28, -42, 28, -52, 5, 3);
    // BRANCH 2a (anyone): down the gully steps west of the bridge, over a narrow plank, onto the low ledge, and up its steps
    W.steps(16, -30, 16, -35, 3, 0.6, 2.4, ROCK);
    W.cliff(13, -35, 19, -39, 0.6, GRASS, { base: -12, grass: 5, side: '#a89070' });
    W.plank(16, -39, 16, -45, 0.6, 1.4);
    W.palm(13.8, -37.6, 0.6, 3.2); W.studLine(16, -36, 16, -44, 5, 0.6); W.breakable('basketp', 18.2, -35.8, { y: 0.6 });
    // BRANCH 2b (a climb): rising rock pillars from the corner of town up to the high road (lands before the boulder)
    W.stones([[39.5, -32.6, 0.9, 0], [40.5, -35.8, 0.9, 0.7], [39.5, -39, 0.9, 1.4], [40.5, -42.4, 1.3, 2]], 3.6, ROCK);
    W.cliff(39.1, -44.7, 40.9, -46.5, 5.2, ROCK, { base: -12 });
    W.studLine(39.5, -32.6, 40.5, -42.4, 4, 4.6, 100); W.breakable('pot', 40.9, -42.8, { y: 5.6, heart: true });
    W.on('called', () => W.hintZone({ at: [28, -24, 7], y: 3 }, 'Three ways over the gorge: <b>Andrew</b>\'s rope bridge, the long way down the gully on the left, or climb the rock pillars on the right.'));
    // a lower ledge off the side of the road, with extra studs
    W.cliff(8, -45, 18, -57, 0.6, GRASS, { base: -12, grass: 8 });
    W.steps(11, -51, 18, -51, 0.6, 3, 2.6, ROCK);
    W.studRing(12, -48, 1.6, 8, 0.6, 100); W.breakable('woodpile', 10, -55, { y: 0.6 });
    // the road climbs east toward Cana
    W.cliff(36, -48, 61, -58, 4.5, '#c8b088', { side: '#a8906a' });
    W.steps(30, -53, 36, -53, 3, 4.5, 3, STONE);
    W.cracked(46, 4.5, -53, 2, 4.2, 10, { who: 'peter', id: 'boulder', color: '#a89878' });
    W.hintZone({ at: [41, -53, 4], y: 4.5 }, 'A huge boulder! <b>Peter</b> is strong enough to shift it. Switch to him and press <b>{power}</b>.');
    W.studLine(38, -53, 43, -53, 3, 4.5); W.studLine(49, -53, 59, -53, 6, 4.5);
    // treasure 2: on a tall pillar beside the road, only for a big leaper
    W.cliff(51.5, -58, 55, -61.5, 8.4, ROCK, { side: '#9a8a6a' });
    const a2 = W.artifact(53.2, 8.4, -59.8, 1);
    W.hideWhenGot(W.hintIcon(53.2, 11, -59.8, 'james'), a2);

    /* =================== B2. Cana: plaza (4.5), well yard (1.5), wedding courtyard (7.5) =================== */
    W.cliff(60, -38, 92, -76, 4.5, STONE, { side: '#a8906a' });
    hillArc(82, -60, 62, -30, 75, 9, {});
    W.checkpoint(-54, 64, 4.5);
    W.grass(61, -40, 90, -74, 25, 4.5);
    W.olive(78, -42, 4.5); W.olive(62, -72, 4.5, 0.9); W.palm(90, -64, 4.5);
    W.stall(80, -50, '#c84a3a', 0, { y: 4.5 }); W.stall(72, -44, '#e8c040', PI, { y: 4.5 });
    props([[76, -56], [77, -58, 'sack'], [70, -50], [82, -60, 'basketp'], [88, -70], [64, -40, 'hay'], [86, -56, 'fruit']], 4.5);
    W.studLine(62, -54, 84, -54, 10, 4.5); W.studRing(76, -64, 2, 10, 4.5);
    W.house(66, -46, 5, 5, 3, null, { y: 4.5, face: 1 });
    W.house(66, -62, 6, 6, 3.4, '#d8c09a', { y: 4.5, face: 1 });
    const CANA = 'cana';
    let buckets = 0;
    const jars = [];
    const gotBucket = () => {
      buckets++;
      if (jars[buckets - 1]) jars[buckets - 1].visible = true;
      X.sfx('pour');
      if (buckets === 6) { W.trigger('jarsFull'); G.message('All six jars are full to the brim! Now <b>Jesus</b> can bless them at the courtyard.', 3.5); }
    };
    const bucket = (x, z, y, msg) => W.collect('bucket', x, z, CANA, { y, msg, onGet: gotBucket });
    // bucket 1: down in the well yard
    W.cliff(92, -42, 110, -64, 1.5, '#c8b088', { side: '#a8906a' });
    W.steps(92, -52, 98.5, -52, 4.5, 1.5, 3, STONE);
    W.well(104, -48, { y: 1.5 }); W.olive(108, -60, 1.5); props([[100, -60], [106, -54, 'amphora']], 1.5);
    bucket(103, -58, 1.5, 'Water from the well!');
    W.studLine(96, -46, 108, -46, 6, 1.5);
    // bucket 2: on a roof, up stairs that you build
    W.build(74, -59.5, () => W.steps(75, -62, 69, -62, 4.5, 7.9, 2, '#c8a878'), { y: 4.5, value: 400 });
    bucket(66, -62, 7.9, 'A bucket left up on the roof.');
    // bucket 3: on a little island past the north edge (mind the drop)
    W.cliff(63, -29.5, 70, -35, 4.5, GRASS, { side: '#a89070', grass: 6 });
    bucket(66.5, -32, 4.5, 'Made the jump!');
    // bucket 4: in the storeroom behind a cracked wall (Peter)
    W.box(88, 4.5, -39, 8, 3, 1, '#c8aa80'); W.box(91.5, 4.5, -44, 1, 3, 10, '#c8aa80'); W.box(84.5, 4.5, -44, 1, 3, 10, '#c8aa80');
    W.box(85.2, 4.5, -49, 1.4, 3, 1, '#c8aa80'); W.box(90.5, 4.5, -49, 3, 3, 1, '#c8aa80');
    W.box(88, 7.5, -44, 8, 0.4, 11, '#b89a70');
    W.cracked(87.45, 4.5, -49, 2.7, 3, 1, { who: 'peter', color: '#b8a888' });
    bucket(88, -43.5, 4.5, 'Behind the cracked wall: a bucket of water!');
    // bucket 5: in the dark wine cellar; light the lamp (John) to open its door
    W.box(72, 4.5, -69, 1, 3, 7, '#bca07a'); W.box(78, 4.5, -69, 1, 3, 7, '#bca07a'); W.box(75, 4.5, -72.5, 7, 3, 1, '#bca07a');
    W.box(72.75, 4.5, -65.9, 2.1, 3, 1, '#bca07a'); W.box(77.25, 4.5, -65.9, 2.1, 3, 1, '#bca07a');
    W.box(75, 7.5, -69, 7, 0.4, 8, '#a88a60');
    W.door('cellarLamp', 75, -65.9, 2.4, 3, { y: 4.5, style: 'wall', color: '#6a4a2a', d: 0.8 });
    W.target(79.4, 5.9, -65.4, 'cellarLamp', { who: 'john' });
    bucket(75, -69.5, 4.5, 'A bucket in the cool, dark cellar.');
    W.hintZone({ at: [76, -63, 4], y: 4.5 }, 'The cellar door won\'t open in the dark. <b>John</b> can light the lamp: face it and press <b>{power}</b>.');
    // the wedding courtyard, up the steps
    W.cliff(70, -76, 98, -98, 7.5, '#e0cca8', { side: '#b09a78' });
    W.steps(84, -69, 84, -76, 4.5, 7.5, 3.2, STONE);
    W.checkpoint(-78, 84, 7.5);
    // BRANCH 3a: the rooftop route: built stairs up to the roof, a plank to the cellar roof, a plank down to the courtyard
    W.plank(68, -65, 72.5, -65, 7.9, 1.6);
    W.plank(75, -72.6, 75, -76, 7.9, 1.6);
    W.studLine(69.5, -65, 75, -71, 4, 7.9, 100);
    // BRANCH 3b: garden ledges round the west side of the courtyard, over an open drop
    W.cliff(63, -77, 68, -81, 5.6, GRASS, { base: -12, grass: 5, side: '#a89070' });
    W.cliff(61, -83, 66, -87.5, 6.6, GRASS, { base: -12, grass: 5, side: '#a89070' });
    W.stones([[67.6, -89.6, 0.9, 0]], 7.2, ROCK);
    W.palm(62, -86.6, 6.6, 3.4); W.breakable('fruit', 64.6, -84, { y: 6.6, heart: true });
    W.studLine(65.5, -79, 63.5, -85, 3, 5.6); W.studLine(67.6, -89.6, 71.5, -89.6, 3, 7.5, 100);
    W.hintZone({ at: [76, -72, 5], y: 4.5 }, 'The wedding is up top. Take the main stairs, go over the <b>rooftops</b> (build the stairs by the house), or climb the <b>garden ledges</b> round the west side.');
    W.rugMat(84, -84, 6, 5, '#a83a3a', 7.5);
    [[-3, -2], [3, -2], [-3, 2], [3, 2]].forEach(p => W.deco(new T.CylinderGeometry(0.08, 0.08, 3, 8), '#e8dcc0', 84 + p[0], 9, -84 + p[1]));
    W.deco(new T.BoxGeometry(6.6, 0.08, 4.6), '#f6f2ff', 84, 10.5, -84);
    W.bunting(81, 87, 10.4, -81.8, 7); W.bunting(81, 87, 10.4, -86.2, 7);
    W.box(76, 7.5, -88, 4, 0.9, 1.6, '#8a6a40'); W.box(92, 7.5, -88, 4, 0.9, 1.6, '#8a6a40');
    W.lampStand(72, -80, 7.5); W.lampStand(96, -80, 7.5); W.olive(95, -95, 7.5, 0.9); W.palm(72, -95, 7.5);
    for (let i = 0; i < 6; i++) jars.push(stoneJar(77 + i * 2.8, 7.5, -95.5));
    W.npc('mary', 80, 7.5, -90, 0.3, { key: 'canaMary' });
    W.npc('servant', 89, 7.5, -92, -0.4, { key: 'canaServant' });
    [['villager', 82, -84, 0], ['villager2', 86, -84, 0], ['villager3', 76, -87, 0.5], ['child', 92, -86.5, -0.5]].forEach((n, i) => W.npc(n[0], n[1], 7.5, n[2], n[3], { key: 'guest' + i, anim: { cheer: i % 2 === 0 } }));
    // bucket 6: on top of the watchtower; hook the ring to swing up
    W.cliff(99.5, -80, 103.5, -84, 12, ROCK, { side: '#9a8a6a' });
    W.box(101.5, 12, -80.4, 4, 0.8, 0.4, '#c8aa80'); W.box(101.5, 12, -83.6, 4, 0.8, 0.4, '#c8aa80');
    swingRing(97, 13.6, -82, [101.5, 12, -82], 'andrew');
    bucket(102, -82, 12, 'A bucket on top of the watchtower!');
    // the Big Moment
    const canaMoment = W.moment({ name: 'Fill the Six Stone Jars', id: CANA, needs: 7,
      msg: 'Find <b>6 buckets of water</b> around Cana to fill the jars, then let <b>Jesus</b> bless them.' });
    W.cineZone({ at: [64, -53, 5], needs: 'called', lines: [
      { narr: 'In the village of Cana there was a wedding. Jesus\' mother Mary was there, and Jesus and his disciples had been invited too.' },
      { fn: () => { G.camFocus = W.npcs.canaMary.pos; }, who: 'mary', text: 'Son! There you are. The wedding has run out of wine, and the feast has only just begun!' },
      { who: 'jesus', text: 'Dear woman, why do you come to me? My time has not yet come.' },
      { who: 'mary', text: '(Mary turned to the servants.) Do whatever he tells you.' },
      { who: 'jesus', text: 'Fill those six stone water jars with water. Fill them right up to the top.' },
      { who: 'john', text: 'Each one of those holds twenty or thirty gallons! We\'re going to need a lot of buckets.' }
    ], post: () => canaMoment.start() });
    W.task(84, 7.5, -93, 'jesus', { id: CANA, needs: 'jarsFull', value: 1500, label: 'Press <b>{power}</b> to bless the water jars' });
    W.on(CANA, () => G.runScene({ lines: [
      { fn: () => { jars.forEach(j => j.material = X.mat('#8a1a3a', 'glow')); X.sfx('miracle'); W.sparkle(new T.Vector3(84, 9, -95.5), 0xff7090, 30); }, narr: 'Jesus looked at the jars. Inside them, the water had turned into wine!' },
      { who: 'jesus', text: 'Now draw some out, and take it to the master of the banquet.' },
      { narr: 'The master of the banquet tasted it. He had no idea where it had come from, but the servants knew.' },
      { narr: '"Everyone serves the best wine first," he said to the bridegroom, "but you have saved the best till now!"' },
      { who: 'mary', text: '(Mary smiled. She had known all along.)' },
      { narr: 'This was the first of the signs Jesus did. It showed his glory, and his disciples believed in him.' }
    ], post: () => W.trigger('canaDone'), goal: 'Head down the steps behind the courtyard to <b>Cana\'s harbor</b>. Step onto the glowing spot in the boat.' }));

    /* =================== C. Cana's harbor: the storm =================== */
    W.steps(80, -98, 80, -110, 7.5, 0.5, 3.2, STONE);
    W.slab(56, -108, 104, -120, 0.5, SAND);
    water(20, -120, 130, -172, WY, {}); W.valley(20, -120, 130, -172, -3, '#1e4a6a');
    const lakeC = W.waters[W.waters.length - 1];
    W.plank(70, -120, 70, -130, 0.5, 2.2);
    const boat3 = W.boat(70, 0, -134, {});
    W.updaters.push(() => { boat3.rotation.z = Math.sin(G.t * (lakeC.rough ? 3 : 1.2)) * (lakeC.rough ? 0.12 : 0.03); });
    W.palm(60, -112, 0.5); W.palm(100, -114, 0.5); W.net(76, -116, 0.5); W.net(64, -117, 0.5);
    props([[62, -112], [90, -113], [96, -117, 'basketp'], [86, -110, 'woodpile']], 0.5);
    W.studLine(80, -112, 70, -119, 5, 0.5); W.studLine(70, -121, 70, -129, 5, 0.5);
    W.checkpoint(-112, 80, 0.5);
    // BRANCH 4a: cliff ledges dropping down east of the courtyard to the beach (the stairs are the other way)
    W.cliff(90, -98, 96, -101.5, 6.2, '#e0cca8', { base: -12, side: '#b09a78' });
    W.cliff(98, -101, 102.5, -104.5, 4.6, ROCK, { base: -12, side: '#9a8a6a' });
    W.stones([[100.4, -106.4, 0.9, 0]], 3.1, ROCK);
    W.studLine(92, -99.8, 101, -103, 5, 6.2, 100); W.breakable('basketp', 101.4, -103.6, { y: 4.6, heart: true });
    // BRANCH 4b: stepping stones out to the boat beside the pier
    W.stones([[79, -122.6, 0.9, 0], [76.4, -125.6, 0.9, 0.2], [73.9, -128.6, 0.9, 0.1]], 0.6, ROCK);
    W.studLine(79, -122.6, 73.9, -128.6, 3, 0.8, 100);
    W.on('canaDone', () => W.hintZone({ at: [84, -96, 5], y: 7.5 }, 'Down to the harbor: the stone stairs, or drop down the <b>cliff ledges</b> to the east. Then the pier or the <b>stepping stones</b> out to the boat.'));
    W.cineZone({ pad: [70, -134, 0.5], needs: 'canaDone', pre: () => {
      G.applyTheme(STORM); lakeC.rough = 0.45;
      G.setParty(['peter', 'andrew', 'james', 'john'], [70, 0.5, -132]);
      W.npc('jesus', 70, 0.6, -136.6, 0, { key: 'sleepJesus', anim: { lie: true } });
    }, lines: [
      { narr: 'That evening, Jesus said, "Let us go over to the other side of the lake." So they set out in the boat.' },
      { fn: () => { X.sfx('thunder'); G.shake = 0.6; }, narr: 'A furious storm came up. The waves broke over the boat, until it was nearly filling with water.' },
      { narr: 'And Jesus? He was in the back of the boat, sleeping on a cushion.' },
      { who: 'peter', text: 'Teacher! Teacher, wake up! Don\'t you care if we drown?' },
      { fn: () => { W.removeNpc('sleepJesus'); W.npc('jesus', 70, 0.5, -136, PI, { key: 'calmJesus' }); }, who: 'jesus', text: 'Quiet! Be still!' },
      { fn: () => { lakeC.rough = 0; G.applyTheme(DUSK); X.sfx('chime'); }, narr: 'The wind died down, and everything was completely calm.' },
      { who: 'jesus', text: 'Why are you so afraid? Do you still have no faith?' },
      { who: 'james', text: '(whispering) Who is this? Even the wind and the waves obey him!' }
    ], post: () => { W.removeNpc('calmJesus'); G.switchTo(G.party.findIndex(m => m.id === 'jesus')); }, to: [-60, 0.6, -152], theme: DUSK, party: DISC,
    goal: 'A huge crowd has followed you around the lake! Walk up the hillside to meet them.' });

    /* =================== D. The hillside near Bethsaida: four terraces and a ravine =================== */
    water(-118, -123, -18, -150, WY); W.valley(-118, -123, -18, -150, -3, '#1e4a6a');
    W.valley(-130, -150, -10, -240, -13, '#7a8a5a');
    hillArc(-66, -185, 64, -170, -10, 12, { colors: ['#8a9a5a', '#9aa86a', '#a8a070'] });
    W.plank(-60, -140, -60, -150, 0.6, 2.2);
    W.cliff(-100, -150, -30, -166, 0.6, GRASS, { grass: 40, side: '#a89070' });            // T0 meadow by the shore
    W.cliff(-96, -166, -34, -182, 3, GRASS, { grass: 30, side: '#9a8a68' });               // T1
    W.steps(-60, -157, -60, -166, 0.6, 3, 3.2, ROCK); W.steps(-90, -157, -90, -166, 0.6, 3, 2.6, ROCK);
    W.cliff(-96, -182, -70, -198, 5.5, GRASS, { grass: 18, side: '#9a8a68' });             // T2 west
    W.cliff(-62, -182, -34, -198, 5.5, GRASS, { grass: 18, side: '#9a8a68' });             // T2 east (a ravine between)
    W.steps(-84, -174, -84, -182, 3, 5.5, 2.8, ROCK); W.steps(-48, -174, -48, -182, 3, 5.5, 2.8, ROCK);
    W.cliff(-80, -198, -48, -216, 8.5, GRASS, { grass: 16, side: '#9a8a68' });             // T3 hilltop
    W.steps(-76, -191, -76, -198, 5.5, 8.5, 2.6, ROCK); W.steps(-54, -191, -54, -198, 5.5, 8.5, 2.6, ROCK);
    W.plank(-70, -196, -62, -196, 5.5, 1.4);                                               // a narrow plank across the ravine
    [[-94, -160, 0.6], [-36, -152, 0.6], [-92, -178, 3], [-38, -168, 3], [-94, -186, 5.5], [-40, -196, 5.5], [-78, -214, 8.5], [-50, -212, 8.5]].forEach(p => W.olive(p[0], p[1], p[2], X.rnd(0.8, 1.1)));
    W.rock(-60, -212, 1.2, { y: 8.5, solid: true }); // the rock Jesus teaches from
    W.checkpoint(-153, -60, 0.6); W.checkpoint(-172, -60, 3); W.checkpoint(-190, -85, 5.5); W.checkpoint(-205, -64, 8.5);
    W.studLine(-60, -152, -60, -156, 3, 0.6); W.studLine(-80, -170, -40, -170, 12, 3); W.studLine(-90, -190, -74, -190, 6, 5.5); W.studLine(-58, -196, -46, -196, 5, 5.5);
    W.studLine(-75, -206, -52, -206, 8, 8.5, 10);
    props([[-80, -155], [-45, -158, 'basketp'], [-70, -162, 'sack']], 0.6);
    props([[-90, -172], [-40, -176, 'hay']], 3);
    // the crowd, sitting on the grass
    const seated = [[-82, -158, 0.6], [-74, -154, 0.6], [-66, -160, 0.6], [-52, -155, 0.6], [-44, -161, 0.6], [-86, -170, 3], [-72, -176, 3], [-66, -170, 3], [-50, -173, 3], [-42, -178, 3], [-88, -192, 5.5], [-80, -186, 5.5], [-56, -194, 5.5], [-44, -186, 5.5]];
    seated.forEach((p, i) => W.npc(X.pick(['villager', 'villager2', 'villager3', 'villager', 'child']), p[0], p[2], p[1], X.rnd(-0.8, 0.8) + PI * (p[2] > 5 ? 0 : 1), { key: 'sit' + i, anim: { kneel: true } }));
    W.npc('child', -58, 3, -178.5, PI * 0.15, { key: 'lunchBoy' });
    W.cineZone({ at: [-60, -169, 5], y: 3, lines: [
      { narr: 'Thousands of people had walked all the way around the lake to find Jesus. He felt sorry for them, because they were like sheep without a shepherd.' },
      { narr: 'All day long he taught them and healed the sick. Now it was getting late.' },
      { who: 'john', text: 'Teacher, it\'s nearly evening, and we\'re out in the countryside. Send the people away so they can buy themselves some food.' },
      { who: 'jesus', text: 'They don\'t need to go away. You give them something to eat.' },
      { who: 'james', text: 'It would take more than half a year\'s wages to buy enough bread for each one to have a bite!' },
      { fn: () => { G.camFocus = W.npcs.lunchBoy.pos; }, who: 'andrew', text: 'Here is a boy with five small barley loaves and two small fish. But how far will they go among so many?' },
      { who: 'child', text: 'You can have my lunch, Teacher. It\'s not much...' },
      { who: 'jesus', text: 'It is plenty. Have everyone sit down on the grass.' }
    ], post: () => W.trigger('crowdTalk'), goal: 'Stand in the glowing circle by the boy as <b>Jesus</b> and press <b>{power}</b> to bless the loaves and fish.' });
    W.task(-58, 3, -177, 'jesus', { id: 'blessed', needs: 'crowdTalk', value: 1000, label: 'Press <b>{power}</b> to give thanks for the loaves and fish' });
    const BASKETS = 'baskets';
    const basketMoment = W.moment({ name: 'Twelve Baskets of Leftovers', id: BASKETS, needs: 12,
      msg: '"Gather the pieces that are left over. Let nothing be wasted." Collect <b>12 baskets</b> all over the hillside.' });
    const spawnBaskets = () => {
      const b = (x, z, y, msg) => W.collect('basket', x, z, BASKETS, { y, msg });
      b(-89, -140.5, 0.6, 'Way out on the stepping stones!');
      b(-37, -163, 0.6, 'Behind the boulder!'); b(-75, -157, 0.6); b(-60, -176, 3);
      b(-98, -174, 7, 'Up on the rocky spire!'); b(-34, -170, 9, 'Top of the rock column!');
      b(-66, -186, 1.5, 'Down in the ravine!'); b(-66, -196, 5.5, 'In the middle of the plank. Don\'t look down!');
      b(-92, -195, 5.5); b(-41, -189, 5.5, 'In the old shepherd\'s hut.');
      b(-38, -205, 8.5, 'Over on the little island!'); b(-70, -210, 8.5);
    };
    W.on('blessed', () => G.runScene({ lines: [
      { fn: () => { X.sfx('choir'); W.heavenLight(-58, -177, 3, 1.2); }, narr: 'Jesus took the loaves, looked up to heaven, and gave thanks to God. Then he broke the bread and gave it to his disciples to hand out.' },
      { narr: 'And the fish too. And the bread kept coming. And kept coming.' },
      { who: 'peter', text: 'I\'ve handed out a hundred pieces, and my basket is still full!' },
      { narr: 'About five thousand men were there, besides the women and children. Every single one of them ate as much as they wanted.' },
      { who: 'jesus', text: 'Now gather the pieces that are left over. Let nothing be wasted.' }
    ], post: () => { spawnBaskets(); basketMoment.start(); } }));
    // basket places: stepping stones into the lake
    W.stones([[-91, -147.5], [-92.5, -144], [-89, -140.5, 1.1]], 0.6);
    // a nook behind a boulder (Peter)
    W.box(-40.5, 0.6, -162.5, 1, 3, 7, ROCK); W.box(-33.5, 0.6, -162.5, 1, 3, 7, ROCK); W.box(-37, 3.6, -162.5, 8, 0.5, 7, '#9a8a6a');
    W.cracked(-37, 0.6, -159.5, 6, 3, 1, { who: 'peter', color: '#a89878' });
    // a rocky spire (James) and a rock column (Andrew's swing)
    W.cliff(-100, -172, -96, -176, 7, ROCK, { side: '#9a8a68' });
    W.hintIcon(-98, 9.2, -174, 'james');
    W.cliff(-36, -168, -32, -172, 9, ROCK, { side: '#9a8a68' });
    swingRing(-36.5, 11.5, -170, [-34, 9, -170], 'andrew');
    // the ravine: a low ledge, a stone lift that rides back up, and a stepping stone up to terrace 1
    W.cliff(-68, -184, -64, -188, 1.5, ROCK, { base: -12 });
    W.mover(-66, -191.6, -66, -191.6, 1.5, 2.4, 2.4, { y2: 5.5, period: 7, color: '#a89070' });
    W.stones([[-66, -183, 0.8, 0]], 2.2, ROCK); // (and a stepping stone back up to the meadow, so nobody is stuck down there)
    // the shepherd's hut (John lights the lamp to open it)
    W.box(-44.5, 5.5, -189, 1, 3, 6, '#9a7a5a'); W.box(-37.5, 5.5, -189, 1, 3, 6, '#9a7a5a'); W.box(-41, 5.5, -192.5, 8, 3, 1, '#9a7a5a');
    W.box(-43.3, 5.5, -185.6, 1.4, 3, 0.8, '#9a7a5a'); W.box(-38.7, 5.5, -185.6, 1.4, 3, 0.8, '#9a7a5a');
    W.box(-41, 8.5, -189, 8, 0.4, 7.6, '#7a5a3a');
    W.door('hutLamp', -41, -185.6, 3.2, 3, { y: 5.5, style: 'wall', color: '#5a3a1a', d: 0.8 });
    W.target(-36.6, 6.9, -184.8, 'hutLamp', { who: 'john' });
    // a little island off the hilltop, reached by a sliding platform
    W.cliff(-40, -202, -35, -208, 8.5, GRASS, { side: '#9a8a68' });
    W.mover(-46.4, -205, -41.6, -205, 8.5, 2.4, 2.4, { period: 5, color: '#a89070' });
    W.on(BASKETS, () => G.runScene({ lines: [
      { narr: 'They filled twelve baskets with the pieces of the five barley loaves that were left over!' },
      { who: 'child', text: 'That was MY lunch! That was my lunch that fed all these people!' },
      { who: 'jesus', text: 'You gave what you had. And God made it more than enough.' },
      { narr: 'The people said, "Surely this is the Prophet who was to come into the world!"' }
    ], post: () => W.trigger('fed'), goal: 'Climb to the top of the hill. Jesus wants to go up the mountain alone to pray.' }));
    W.cineZone({ at: [-63, -206, 5], y: 8.5, needs: 'fed', lines: [
      { who: 'jesus', text: 'Get into the boat and go on ahead of me to the other side. I will send the people home.' },
      { who: 'peter', text: 'Without you, Lord? Well... all right.' },
      { narr: 'After he had sent the crowd away, Jesus went up on a mountainside by himself to pray. When evening came, he was there alone.' },
      { narr: 'Far out on the lake, the boat was being battered by the waves, because the wind was against it.' },
      { narr: 'Shortly before dawn, Jesus went out to them, walking on the lake.' }
    ], to: [0, 4, -240], theme: NIGHT, party: ['jesus'], goal: 'Walk down to the shore, then walk out across the water to the boat. Only Jesus can do this!' });

    /* =================== E. Night on the lake: walking on the water =================== */
    W.cliff(-9, -234, 9, -248, 4, GRASS, { grass: 10, side: '#6a6a5a' });
    W.olive(-6, -237, 4); W.bush(6, -240, 4);
    W.steps(0, -248, 0, -256, 4, 0.6, 3, ROCK);
    W.slab(-14, -248, 14, -262, 0.6, SAND);
    W.rock(-10, -252, 1, { y: 0.6, solid: true }); W.rock(11, -258, 1.3, { y: 0.6, solid: true });
    water(-80, -262, 80, -345, WY, { rough: 0.22, color: 0x3a62a0 }); W.valley(-80, -262, 80, -345, -3, '#0e2238');
    hillArc(0, -300, 92, 0, 360, 22, { colors: ['#2a3a3a', '#334040', '#2a3434'], trees: false, y: -6 });
    W.checkpoint(-244, 0, 4); W.checkpoint(-258, 0, 0.6);
    W.deco(new T.SphereGeometry(4, 16, 12), '#f4f0d8', -40, 42, -360, 'glow'); // the moon
    W.lampStand(-3, -240, 4); W.lampStand(3, -252, 0.6);
    // rocks and studs out on the water to show the way
    [[-8, -275, 1.2], [12, -282, 0.9], [-14, -295, 1.4], [6, -300, 1], [-4, -312, 1.1], [18, -306, 1.3]].forEach(p => W.rock(p[0], p[1], p[2], { y: -1, solid: true }));
    W.studLine(0, -264, 0, -316, 20, WY + 0.2, 10); W.studLine(-12, -284, -18, -300, 5, WY + 0.2, 100);
    // a sea stack with a stud ring on top (superjump)
    W.cliff(24, -286, 28, -290, 3.7, '#5a5a6a', { base: -6 });
    W.artifact(26, 3.7, -288, 2);
    const boat4 = W.boat(0, -0.5, -326, {});
    W.updaters.push(() => { boat4.rotation.z = Math.sin(G.t * 2.6) * 0.09; boat4.rotation.x = Math.sin(G.t * 1.7) * 0.04; });
    W.npc('peter', -0.6, 0, -323.5, PI, { key: 'bPeter' }); W.npc('andrew', 0.7, 0, -325, PI, { key: 'bAndrew' }); W.npc('james', -0.6, 0, -327, PI, { key: 'bJames' }); W.npc('john', 0.7, 0, -328.5, PI, { key: 'bJohn' });
    W.cineZone({ at: [0, -318, 4.5], lines: [
      { fn: () => { G.camFocus = W.npcs.bPeter.pos; }, who: 'john', text: 'Look! Out there on the water! Something is coming toward us!' },
      { who: 'james', text: 'It\'s a ghost!' },
      { who: 'jesus', text: 'Take courage! It is I. Don\'t be afraid.' },
      { who: 'peter', text: 'Lord, if it\'s really you... tell me to come to you on the water.' },
      { who: 'jesus', text: 'Come.' },
      { fn: () => { const p = W.npcs.bPeter; p.pos.set(0, WY, -320.5); p.f.root.rotation.y = 0; }, narr: 'Peter climbed out of the boat... and walked on the water toward Jesus!' },
      { fn: () => { X.sfx('thunder'); W.npcs.bPeter.pos.y = WY - 0.9; W.puff(new T.Vector3(0, WY, -320.5), 0xbfe0ff, 1.2, 0.8); }, narr: 'But when he saw the wind and the waves, he was afraid, and began to sink.' },
      { who: 'peter', text: 'Lord, save me!' },
      { fn: () => { W.npcs.bPeter.pos.y = WY; X.sfx('heal'); }, who: 'jesus', text: '(Jesus reached out his hand and caught him.) You of little faith. Why did you doubt?' },
      { fn: () => { G.applyTheme(DAWN); W.waters[W.waters.length - 1].rough = 0; X.sfx('chime'); }, narr: 'They climbed into the boat together, and the wind died down.' },
      { who: 'andrew', text: '(Then everyone in the boat worshiped him.) Truly you are the Son of God!' }
    ], post: () => { W.trigger('walked'); ['bPeter', 'bAndrew', 'bJames', 'bJohn'].forEach(k => W.removeNpc(k)); }, to: [0, 0.6, -362], theme: DAWN, party: DISC,
    goal: 'Land at <b>Gennesaret</b>. Step onto the golden exit pad when you are ready.' });

    /* =================== F. Gennesaret at dawn =================== */
    W.slab(-14, -356, 14, -384, 0.6, SAND);
    water(-60, -345, 60, -356, WY); W.valley(-60, -345, 60, -356, -3, '#1e4a6a');
    W.plank(0, -350, 0, -356, 0.6, 2.2);
    W.house(-9, -378, 6, 5, 3.2, null, { y: 0.6, face: 1 }); W.house(9, -376, 5, 6, 3.6, null, { y: 0.6, face: -1, awning: '#c84a3a' });
    W.palm(-11, -362, 0.6); W.palm(11, -364, 0.6); W.net(-6, -360, 0.6);
    props([[-6, -368], [6, -368, 'basketp'], [-4, -382, 'fruit'], [5, -383]], 0.6);
    W.studRing(0, -370, 2.5, 12, 0.6, 100);
    [['villager', -3, -380], ['villager2', 3, -381], ['villager3', -6, -372], ['child', 5, -373]].forEach((n, i) => W.npc(n[0], n[1], 0.6, n[2], PI, { key: 'gen' + i, anim: { cheer: i % 2 === 1 } }));
    W.exitPad(0, -374, { needs: 'walked', y: 0.6 });

    /* =================== life around the lake: hand-placed people, animals and clutter (all decoration, no collision) =================== */
    // a brick prop from js/props.js (skipped quietly if that prop doesn't exist)
    const prop = (name, x, y, z, ry, s) => {
      const make = X.PROPS && X.PROPS[name]; if (!make) return null;
      let p; try { p = make(); } catch (e) { return null; }
      const g = new T.Group();
      p.parts.forEach(q => { const m = new T.Mesh(q[0], X.mat(q[1], 'shiny')); m.applyMatrix4(q[2]); m.castShadow = true; g.add(m); });
      g.position.set(x, y || 0, z); g.rotation.y = ry || 0; if (s) g.scale.setScalar(s); W.root.add(g); return g;
    };
    // townsfolk: [id, x, z, yaw, anim]
    let folkN = 0;
    const folk = (list, y) => list.forEach(n => W.npc(n[0], n[1], y || 0, n[2], n[3] || 0, { key: 'life' + (folkN++), anim: n[4] || {} }));
    // a wooden rack with a net hung out to dry (along x if ax, else along z)
    const netRack = (x, z, y, ax) => {
      y = y || 0;
      [-1, 1].forEach(k => W.deco(new T.CylinderGeometry(0.07, 0.08, 1.9, 6), '#6a4a2a', x + (ax ? k * 1.1 : 0), y + 0.95, z + (ax ? 0 : k * 1.1)));
      W.deco(new T.BoxGeometry(ax ? 2.4 : 0.08, 0.08, ax ? 0.08 : 2.4), '#7a5a3a', x, y + 1.85, z);
      W.deco(new T.BoxGeometry(ax ? 2 : 0.04, 1.3, ax ? 0.04 : 2), '#c8b890', x, y + 1.15, z);
      for (let i = 0; i < 4; i++) W.deco(new T.SphereGeometry(0.07, 6, 4), '#e8c840', x + (ax ? -0.8 + i * 0.55 : 0.05), y + 0.55, z + (ax ? 0.05 : -0.8 + i * 0.55));
    };
    // a little table laid with bread, fruit and cups
    const feastTable = (x, z, y, ax) => {
      W.box(x, y, z, ax ? 3 : 1.2, 0.8, ax ? 1.2 : 3, '#8a6a40', { solid: false });
      for (let i = 0; i < 6; i++) W.deco(new T.SphereGeometry(0.13, 8, 6), X.pick(['#e8a030', '#c83a2a', '#8ab83a', '#6a3a8a', '#d8a050']), x + (ax ? -1.1 + i * 0.44 : X.rnd(-0.3, 0.3)), y + 0.9, z + (ax ? X.rnd(-0.3, 0.3) : -1.1 + i * 0.44));
      [-0.8, 0.8].forEach(k => W.deco(new T.CylinderGeometry(0.1, 0.08, 0.22, 10), '#c8a888', x + (ax ? k : 0.35), y + 0.91, z + (ax ? 0.35 : k)));
    };

    // A. the beach: fishermen mending nets, a boat pulled up on the sand, nets drying, gulls
    W.boat(2.5, 0, -20.5, { rot: 0.35, mast: false, len: 5, beam: 2.2, solid: false });
    netRack(-1, -24, 0, true); netRack(9, -24, 0, true); netRack(11, 6.5, 0, false);
    folk([['villager3', -7.6, -9.4, -1.4, { kneel: true }], ['villager', -3.4, -13.6, -0.9, { kneel: true }], ['child', 7.4, -22.4, 0.3], ['villager2', -1.6, -16.6, 0.6]]);
    prop('fishbasket', -10.4, 0, -8.6, 0.4); prop('fishbasket', 4, 0, -21.2, 1.2); prop('oars', 6, 0, -18.4, 0.5); prop('rope', -13.6, 0, -3.4, 0); prop('crates', 9.5, 0, -10.5, -0.3);
    [[-2, 9.5], [6, -9.5], [-15, -18]].forEach(p => W.animal('dove', p[0], p[1], { rot: X.rnd(0, 6) }));
    // the headland: a shepherd and his flock graze up top
    W.npc('villager3', -4.6, 4, -28.6, -2.4, { key: 'shepherdA' });
    [[-7.5, -29.5, 1.4], [-4.5, -38.5, 1.2], [-10.5, -32, 1]].forEach(p => W.animal('sheep', p[0], p[1], { y: 4, wander: p[2] }));
    W.animal('sheep', -3.6, -31.2, { y: 4, rot: 2.6, scale: 0.65 });
    // Capernaum town: a market corner, people at the well, a donkey, a teacher by the synagogue
    W.stall(17, 1.5, '#5a9a4a', 0, { y: 3 }); W.stall(35.5, -11, '#3a6ab8', 0, { y: 3 });
    folk([['villager2', 26.4, -5.4, 2.2], ['villager', 29.6, -4.6, -2.4], ['child', 25.2, -8.8, 1.6, { cheer: true }], ['villager3', 17, 3.2, PI], ['teacher', 28.6, -15, 1.2], ['servant', 35.5, -12.6, 0]], 3);
    W.animal('donkey', 21, 0.5, { y: 3, rot: 1, wander: 1.2 }); W.animal('goat', 34, 8.5, { y: 3, wander: 1.2 }); W.animal('dove', 33, -1, { y: 6.4 });
    prop('cart', 17.4, 3, -9, 0.8); prop('barrel', 26.6, 3, -21.6, 0); prop('jars', 21.6, 3, -21.6, 0); prop('trough', 22.8, 3, 1.6, 0.2);
    // the hill road: goats on the grass, a traveller resting under the olive tree
    W.animal('goat', 22.5, -51.5, { y: 3, wander: 1.4 }); W.animal('goat', 33.5, -45.5, { y: 3, wander: 1 }); W.animal('goat', 21, -46.5, { y: 3, rot: 2, scale: 0.7 });
    W.npc('villager', 21.4, 3, -56.4, 0.6, { key: 'roadRest', anim: { kneel: true } });
    // the road to Cana: a camel caravan resting past the boulder
    W.animal('camel', 57.5, -49.6, { y: 4.5, rot: -1.4 }); W.animal('camel', 59.6, -56.6, { y: 4.5, rot: -1.7 });
    W.npc('servant', 55.6, 4.5, -49.4, 1.4, { key: 'caravanA' }); prop('sacks', 59.6, 4.5, -51.2, 0.3);
    // Cana plaza: neighbours chatting, a goat getting into the fruit, a donkey by the houses
    folk([['villager', 77.8, -47.8, 2.4], ['villager2', 79.2, -46.4, -2.6], ['child', 87.4, -64.4, 0.8, { cheer: true }], ['villager3', 71, -51, -1.2], ['servant', 89, -57, -1.6]], 4.5);
    W.animal('goat', 85.6, -62.4, { y: 4.5, wander: 1.6 }); W.animal('donkey', 69.5, -71, { y: 4.5, rot: 0.6, wander: 0.8 });
    W.animal('dove', 63, -49, { y: 7.5 }); prop('cart', 80, 4.5, -60.4, -0.4); prop('crates', 89.4, 4.5, -67.6, 0.2);
    W.house(90, -73, 5, 4, 3.2, '#d8c4a0', { y: 4.5, face: 'z', plant: false });
    // the wedding courtyard: more guests, dancers, musicians and tables of food
    feastTable(78.5, -79.6, 7.5, true); feastTable(90.5, -79.6, 7.5, true);
    folk([['villager3', 90.6, -82, 0.2, { cheer: true }], ['villager2', 88.4, -82.4, -0.3, { cheer: true }], ['child', 89.5, -84.4, 3, { cheer: true }], ['villager', 77.2, -82, 3], ['servant', 80, -82.2, 3],
      ['villager2', 74, -91.6, 1], ['teacher', 94.2, -91, -1], ['villager', 72.6, -84.6, 1.6]], 7.5);
    W.bunting(72, 80, 10, -78, 7); W.bunting(88, 96, 10, -78, 7);
    // Cana's harbor: fishermen, a boat pulled up, a fish stall
    W.boat(100.5, 0.5, -117.6, { rot: PI / 2 + 0.2, mast: false, len: 6, solid: false });
    W.stall(66, -111, '#c84a3a', 0, { y: 0.5 }); netRack(87, -117.5, 0.5, true); netRack(62, -118.4, 0.5, true);
    folk([['villager', 92, -114.2, -0.6], ['villager3', 94.5, -118.6, -1.4, { kneel: true }], ['villager2', 66, -109.3, PI], ['child', 85.6, -113.6, 0.4]], 0.5);
    W.animal('dove', 74, -116, { y: 0.5 }); W.animal('donkey', 58.5, -117.5, { y: 0.5, rot: -2.4, wander: 0.8 });
    prop('fishbasket', 66.5, 0.5, -118.6, 0.3); prop('oars', 76.5, 0.5, -118.8, 0); prop('barrel', 57, 0.5, -110.5, 0);
    // the hillside: thousands came, so fill the terraces with more families on picnic rugs, and sheep by the shore
    const sitters = [[-96, -155, 0.6], [-86, -162.5, 0.6], [-78.5, -161.5, 0.6], [-69, -155.5, 0.6], [-55, -161.5, 0.6], [-48, -152.5, 0.6], [-34.5, -155.5, 0.6],
      [-93, -170.5, 3], [-92.5, -177, 3], [-77, -173.5, 3], [-69.5, -179, 3], [-40, -179.5, 3],
      [-91.5, -186.5, 5.5], [-78.5, -185.5, 5.5], [-50.5, -185, 5.5], [-45.5, -194, 5.5],
      [-62, -152, 0.6], [-86, -152.5, 0.6], [-44, -164.5, 0.6], [-82, -180, 3], [-36, -176.5, 3], [-72, -203, 8.5], [-52, -202, 8.5], [-56, -213.5, 8.5]];
    sitters.forEach((p, i) => W.npc(X.pick(['villager', 'villager2', 'villager3', 'child', 'servant']), p[0], p[2], p[1], X.rnd(-0.6, 0.6) + PI * (p[2] > 5 ? 0 : 1), { key: 'sitB' + i, anim: { kneel: true } }));
    [[-84, -158, 0.6], [-72, -158, 0.6], [-50, -158, 0.6], [-90, -174, 3], [-74, -176, 3], [-43, -175, 3], [-84, -188, 5.5], [-53, -188, 5.5]].forEach(p => W.rugMat(p[0], p[1], 2.6, 2, null, p[2]));
    W.animal('sheep', -97, -163.5, { y: 0.6, wander: 1.2 }); W.animal('sheep', -94.5, -163.8, { y: 0.6, wander: 1 }); W.animal('donkey', -38, -152.5, { y: 0.6, rot: 2, wander: 1 });
    // Gennesaret at dawn: the sick are carried down to meet Jesus
    W.box(-9.2, 0.6, -368.6, 1.2, 0.08, 2.2, '#c8a860', { solid: false }); W.npc('villager', -9.2, 0.75, -368.6, PI / 2, { key: 'genSick1', anim: { lie: true } });
    W.box(9.4, 0.6, -369.4, 1.2, 0.08, 2.2, '#c8a860', { solid: false }); W.npc('villager3', 9.4, 0.75, -369.4, -PI / 2, { key: 'genSick2', anim: { lie: true } });
    folk([['villager2', -7.8, -370.4, 2, { kneel: true }], ['child', 8, -371, -2], ['villager', -12, -366, 1.2]], 0.6);
    W.stall(-10, -357, '#e8c040', 0, { y: 0.6 }); folk([['villager2', 11, -358, -2.4], ['villager', 12.4, -359.8, -2], ['villager3', -12.4, -370.6, 1.4]], 0.6);
    W.animal('donkey', 12, -372, { y: 0.6, rot: -2 }); W.boat(7, -0.5, -351, { rot: PI / 2, mast: false, len: 5, solid: false });
    return { start: [0, 0, 4], theme: DAY };
  }
};
})(window.XB);

/* Bricks of Bethlehem, Level 6: Healing and Parables (Mark 2:1-17, Mark 10:46-52, Luke 19:1-10, Luke 15:1-10, John 11:1-44).
   Layout (seen from above, the level spreads out in every direction):
     A. Capernaum (around 0, -15) on the shore of the Sea of Galilee, with the lake to the east (raft to a little island).
        Peter's house is packed: go up on the rooftops, open the roof and lower the man on the mat. Then call Matthew at his tax booth.
     B. The Crossroads (around 0, -75): a high plateau with drops all around. A Big Moment: visit Jericho AND the hill village, in any order.
     C. Jericho (west, around -58, -78), down in the valley: Zacchaeus and the sycamore tree, the four money bags, blind Bartimaeus.
     D. The hill village (east, around 45, -78): Jesus tells parables. The lost coin (light the lamps) and the lost lamb (high rocky ridges).
     E. Bethany (north, around 0, -116), then up a rocky hillside in three terraces to the tomb of Lazarus.
   Branching routes (each rejoins the main path; the plain walk is always there):
     1. Up to the Crossroads: the steps on the road, or the cliff path to the west (plank, outcrop, stones; heart pot).
     2. Crossroads to Jericho: the steps down by the west signpost, or a high route across stones and flat roofs
        (lands on the roof with one of Zacchaeus's money bags).
     3. Crossroads to the hill village: the plank, a moving ledge to the north, or stepping stones dipping low to the south.
     4. Bethany's hillside: the moving ledge and Peter's boulder, or climb the rock stack from terrace 1 straight up to the tomb.
   Set dressing (end of build): fishermen, a stall and a house by Capernaum's shore, a caravan camp, tents and a flock at the
   Crossroads, market stalls and camels in Jericho, an extra house and goats in the hill village, mourners and a stall in Bethany. */
(function (X) {
'use strict';
const T = THREE, PI = Math.PI;
// W.reset() overwrites W.water with null (a state field of the same name), so keep the water builder from load time
const makeWater = X.W.water;
const DAY = { sky: '#8cc4ec', fog: '#c4dcec', fogNear: 45, fogFar: 140, hemi: 0.95, hemiSky: '#fff4e0', hemiGround: '#8a6a4a', sun: '#fff0d0', sunI: 1.1 };
const EVENING = { sky: '#e8a878', fog: '#e0b898', fogNear: 40, fogFar: 130, hemi: 0.85, hemiSky: '#ffe0c0', hemiGround: '#6a4a3a', sun: '#ffc890', sunI: 0.95 };

X.LEVELS[5] = {
  name: 'Healing and Parables', place: 'Capernaum, Jericho and Bethany',
  party: ['jesus', 'peter', 'andrew', 'john', 'thomas', 'matthew', 'zacchaeus'],
  startParty: ['peter', 'andrew', 'john', 'thomas'],
  joins: ['jesus', 'matthew', 'zacchaeus'],
  artifacts: ['A Fisherman\'s Float', 'Zacchaeus\'s Money Bag', 'The Shepherd\'s Crook'],
  goal: 'Peter\'s house is packed! Get your friend inside, even if it means going through the roof.',
  verse: 'Jesus said to her, "I am the resurrection and the life. The one who believes in me will live, even though they die."<b>John 11:25</b>',
  intro: [
    { narr: 'Jesus came home to Capernaum, by the Sea of Galilee. Soon the whole town was saying, "Jesus is back! He is at Peter\'s house!"' },
    { narr: 'So many people came to hear him that there was no room left, not even outside the door.' },
    { who: 'villager', text: 'Peter! Our friend can\'t walk. We carried him here on his mat, but we can\'t get through the crowd!' },
    { who: 'peter', text: 'Hmm. If we can\'t go through the door... we\'ll go through the ROOF!' },
    { who: 'andrew', text: 'Peter, that is your mother-in-law\'s roof.' },
    { who: 'peter', text: 'Jesus is worth a hole in the roof. Come on!' }
  ],
  outro: [
    { narr: 'News of Lazarus spread everywhere. Many people put their faith in Jesus.' },
    { narr: 'But some of the religious leaders were not happy. "If we let him go on like this, everyone will believe in him," they said.' },
    { who: 'jesus', text: 'The Passover feast is coming. It is time to go up to Jerusalem.' },
    { who: 'thomas', text: 'Jerusalem? Then we go with you, Lord. Wherever you go.' }
  ],
  build(W, G) {
    const party = ids => { if (!G.free) G.setParty(ids); };
    const has = id => G.party.some(m => m.id === id);
    const SAND = '#c8b088', ROCK = '#a89070', GRASS = '#9aa860';
    // a crowd of npcs: [[id, x, z, yaw], ...]
    const crowd = (key, list, y, anim) => list.forEach((n, i) => W.npc(n[0], n[1], y || 0, n[2], n[3] || 0, { key: key + i, anim: anim || {} }));
    const hideHint = h => { if (h) { h.on = false; h.sp.visible = h.ring.visible = false; } };
    const showHint = h => { if (h) { h.on = true; h.sp.visible = h.ring.visible = true; } };

    /* scenery around everything, so the camera can look any way */
    W.valley(-140, 50, 140, -200, -13, '#7a8a5a');
    W.ringScenery(5, -78, 125, 112, { y: -4, n: 36 });

    /* =============== A. Capernaum (x -22..22, z 10..-40) =============== */
    W.cliff(-22, 10, 22, -40, 0, SAND, { side: '#a08a68' });
    [[-19, 4], [-19, -6], [-19, -32]].forEach(p => W.house(p[0], p[1], 5, 6, X.rnd(3, 4.5), null, { face: 1 }));
    [[-14, 7.5], [13, 7.5]].forEach(p => W.house(p[0], p[1], 5, 4, 3, null, { face: 'z' }));
    W.well(-8, -4); W.stall(-12, -12, '#3a6ab8', PI / 2); W.stall(8, 2, '#c84a3a', -PI / 2);
    W.palm(-16, -18); W.palm(18, 4); W.olive(-15, -36, 0, 0.9);
    W.breakable('pot', -10, 0); W.breakable('amphora', -10.6, -1.6); W.breakable('basketp', 10, -2); W.breakable('fruit', 9.6, 0);
    W.breakable('sack', -13.5, -9); W.breakable('hay', 16, -8); W.breakable('woodpile', -6, -33); W.breakable('basketp', 6, -35);
    W.studLine(0, 2, 0, -12, 7); W.studRing(-8, -4, 2.2, 10); W.studLine(10, -6, 18, -6, 5);
    W.checkpoint(4, 0, 0);
    W.hintZone({ at: [0, 2, 5] }, 'Swing the camera with <b>Z / C</b> or the <b>right stick</b>. Watch the edges: fall off and you lose a heart!');

    // Peter's house: walls, and a roof with a patch of loose clay and branches in the middle
    const PH = 3.2, RT = 3.6;
    W.box(-3.25, 0, -20.3, 3.5, PH, 0.6, '#d8c4a0'); W.box(3.25, 0, -20.3, 3.5, PH, 0.6, '#d8c4a0');
    W.box(0, 1.9, -20.3, 3, PH - 1.9, 0.6, '#d8c4a0');
    W.box(0, 0, -27.7, 10, PH, 0.6, '#d8c4a0'); W.box(-4.7, 0, -24, 0.6, PH, 7.4, '#d8c4a0'); W.box(4.7, 0, -24, 0.6, PH, 7.4, '#d8c4a0');
    W.box(0, PH, -21.5, 10, 0.4, 3, '#b8a078'); W.box(0, PH, -26.5, 10, 0.4, 3, '#b8a078');
    W.box(-3, PH, -24, 4, 0.4, 2, '#b8a078'); W.box(3, PH, -24, 4, 0.4, 2, '#b8a078');
    W.rugMat(0, -24.5, 5, 4, '#3a5a9a'); W.lampStand(-3.6, -26.6); W.lampStand(3.6, -26.6);
    W.npc('jesus', 0, 0, -26, 0, { key: 'jesusInside' });
    crowd('inside', [['teacher', -3, -24.5, 1], ['teacher', 3, -24.2, -1], ['villager2', -2.6, -22, 2.6], ['villager3', 2.4, -22.2, -2.6]]);
    W.cracked(0, PH, -24, 2, 0.4, 2, { id: 'roofOpen', who: 'thomas', hp: 3, color: '#a8885a', value: 500,
      onBreak: () => { W.blocker(0, -24, 2, 2, 0.4, PH); } });
    // a beam over the hole with a rope ring for lowering the mat
    [-1.5, 1.5].forEach(x => W.deco(new T.CylinderGeometry(0.1, 0.1, 2.4, 8), '#6a4a2a', x, RT + 1.2, -24));
    W.deco(new T.BoxGeometry(3.4, 0.2, 0.2), '#6a4a2a', 0, RT + 2.4, -24);
    const rope = W.ring(0, RT + 1.7, -24, 'lowerMat', { who: 'andrew' });
    rope.g.visible = false; hideHint(rope.hint);
    W.on('roofOpen', () => { rope.g.visible = true; showHint(rope.hint); G.message('The roof is open! Now <b>Andrew</b> can lower the mat on a rope: press <b>{power}</b> near the golden ring.', 4); });
    // the crowd at the door, and the four friends with the man on his mat
    crowd('door', [['villager', -2.6, -18.6, PI], ['villager3', -1, -18.2, PI], ['villager2', 0.6, -18.5, PI], ['villager', 2.2, -18.3, PI], ['servant', 3.6, -18.8, PI], ['child', -3.8, -18.9, PI]]);
    const doorCrowd = W.blocker(0, -18.6, 9, 1.6, 3);
    W.npc('paralytic', -5, 0.15, -12, PI / 2, { key: 'mat', anim: { lie: true } });
    W.box(-5, 0, -12, 1.2, 0.1, 2.2, '#c8a860', { solid: false });
    crowd('friend', [['villager', -6.4, -11, 0.8], ['villager3', -3.6, -11, -0.8], ['villager', -6.4, -13.4, 2.4], ['villager3', -3.6, -13.4, -2.4]]);
    // way up #1: build stairs up the side of the house next door, then a plank across
    W.house(-10, -24, 5, 8, RT, '#c8b090', { face: 1, plant: false });
    W.build(-12.6, -14.6, () => W.steps(-10, -13.6, -10, -19.9, 0, RT, 2.2, '#c8a878'), { value: 400 });
    W.plank(-7.5, -24, -5, -24, RT, 1.4);
    // way up #2: a stack of crates on the east side (double jump!)
    W.box(7, 0, -22, 1.6, 1.2, 1.6, '#a07a4a'); W.box(8.4, 0, -24.4, 1.6, 2.4, 1.6, '#8a6a40'); W.box(6.6, 0, -26.6, 1.4, 1.2, 1.4, '#a07a4a');
    W.studLine(-10, -16, -10, -22, 4, RT); W.studLine(-3, -21.5, 3, -21.5, 4, RT, 100);
    W.hintZone({ at: [-6, -16, 4] }, 'Hold <b>{use}</b> on the brick pile to build stairs up to the rooftops. Then <b>Thomas</b> can break open the roof with <b>{use}</b>.');
    W.checkpoint(-14, -8, 0);

    // lowering the man on his mat
    W.on('lowerMat', () => {
      G.runScene({ lines: [
        { fn: () => {
          W.removeNpc('mat'); crowd('friend', [['villager', -1.6, -22.6, 0.6], ['villager3', 1.6, -22.6, -0.6], ['villager', -1.6, -25.4, 2.4], ['villager3', 1.6, -25.4, -2.4]], RT);
          const n = W.npc('paralytic', 0, RT, -24, PI / 2, { key: 'mat', anim: { lie: true } });
          let y = RT; W.updaters.push(dt => { if (y > 0.2) { y = Math.max(0.2, y - dt * 1.2); n.pos.y = y; } });
        }, narr: 'Very carefully, the four friends lowered the man on his mat, down through the hole, right in front of Jesus.' },
        { narr: 'Jesus looked up at the four faces peering down through the roof. He saw how much faith they had.' },
        { who: 'jesus', text: 'Son, your sins are forgiven.' },
        { who: 'teacher', text: '(Who does he think he is? Only God can forgive sins!)' },
        { who: 'jesus', text: 'Why are you thinking these things? So that you may know that the Son of Man has authority on earth to forgive sins...' },
        { fn: () => { const n = W.npcs.mat; if (n) n.anim = {}; }, who: 'jesus', text: '...I tell you, get up, take your mat and go home.' },
        { narr: 'And the man got up! He picked up his mat and walked out in front of everyone.' },
        { who: 'paralytic', text: 'I can walk! I can WALK! Thank you, Jesus! Praise God!' },
        { who: 'villager', text: 'We have never seen anything like this!' }
      ], post: () => {
        doorCrowd.on = false;
        for (let i = 0; i < 6; i++) W.removeNpc('door' + i);
        crowd('door', [['villager', -6, -17, 2.4], ['villager3', -7, -19, 2], ['villager2', 6, -17, -2.4], ['villager', 7, -19, -2], ['servant', 5, -15, -2.8], ['child', -5, -15, 2.8]], 0, { cheer: true });
        W.removeNpc('mat'); W.npc('paralytic', 2, 0, -16, 0, { key: 'mat', anim: { cheer: true } });
        W.removeNpc('jesusInside');
        party(['jesus', 'peter', 'andrew', 'john', 'thomas']);
        W.trigger('healed1');
      }, goal: '<b>Jesus</b> is with you now, and he can do anything! Follow the road out of town, past the tax booth.' });
    });

    // Matthew at his tax booth, and the toll gate on the road out of town
    W.box(14, 0, -35, 3, 0.4, 2.4, '#8a6a40'); W.breakable('moneytable', 14, -33.6);
    W.npc('matthew', 14, 0, -36.2, 0, { key: 'matthewBooth' });
    W.deco(new T.BoxGeometry(3.4, 0.08, 2.8), '#c84a3a', 14, 2.4, -35.2);
    [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]].forEach(p => W.deco(new T.CylinderGeometry(0.06, 0.06, 2.4, 6), '#6a4a2a', 14 + p[0], 1.2, -35.2 + p[1]));
    W.box(10.4, 0, -40, 1, 2.6, 1, '#b8a078'); W.box(17.6, 0, -40, 1, 2.6, 1, '#b8a078');
    W.door('taxGate', 14, -40, 6.2, 2.4, { style: 'gate', color: '#6a4a2a' });
    W.cineZone({ at: [14, -32, 3.5], needs: 'healed1', lines: [
      { narr: 'Next to the road sat Matthew, also called Levi, at his tax booth. Tax collectors took money for the Romans, and often took extra for themselves.' },
      { who: 'villager', text: 'Hmph. Nobody likes a tax collector.' },
      { who: 'jesus', text: 'Matthew. Follow me.' },
      { narr: 'And Matthew got up, left everything behind, and followed Jesus.' },
      { who: 'matthew', text: 'Leave my money? ...Yes. Yes, I will! Wait for me!' },
      { who: 'matthew', text: 'Tonight you must all come to dinner at my house. I will invite all my friends!' },
      { who: 'jesus', text: 'It is not the healthy who need a doctor, but the sick. I have come to call sinners, not the righteous.' }
    ], post: () => { W.removeNpc('matthewBooth', true); party(['jesus', 'peter', 'andrew', 'john', 'thomas', 'matthew']); W.trigger('taxGate'); },
    goal: '<b>Matthew</b> knows how to keep out of sight: his <b>{power}</b> lets him hide from lookouts.' });
    W.checkpoint(-32, 10, 0);

    // the Sea of Galilee: open water to the east; a raft goes out to a little island (treasure 1)
    (typeof W.water === "function" ? W.water : makeWater)(22, 12, 70, -44, -0.4, { color: 0x3a7ab8 });
    W.plank(22, -15, 28.5, -15, 0, 2.2);
    W.boat(33, -0.4, -32, { rot: 0.4 }); W.boat(48, -0.4, 4, { rot: -1.2, mast: true });
    W.mover(30.5, -15, 40.5, -15, 0, 3, 3, { period: 7, color: '#9a7a4a' });
    W.cliff(42.5, -11, 50.5, -19, 0.4, '#d8c49a', { side: '#b8a078' });
    W.palm(48, -12, 0.4); W.rock(44, -18, 0.8, { y: 0.4 });
    W.artifact(46.5, 0.4, -15, 0);
    W.studLine(23, -15, 28, -15, 4); W.studLine(31, -15, 40, -15, 6, 0.6, 100);
    W.hintZone({ at: [24, -15, 3] }, 'Ride the <b>raft</b> out to the island. Don\'t fall in the lake! (Only <b>Jesus</b> can walk on water.)');

    /* =============== the road up to the Crossroads =============== */
    W.cliff(10.5, -40, 17.5, -57, 0, ROCK);
    W.steps(14, -47, 14, -55.5, 0, 2, 3, '#b8a080');
    W.cliff(10.5, -55, 17.5, -57.5, 2, ROCK);
    W.studLine(14, -42, 14, -55, 6);
    // BRANCH 1: a cliff path west of the road: a narrow plank, a rocky outcrop, then stones up onto the Crossroads
    W.plank(10.5, -49.5, 4.5, -49.5, 0, 1.4);
    W.cliff(-6, -47.5, 4.5, -53, 0.3, ROCK, { base: -12, side: '#9a8a68' });
    W.stones([[-3.5, -54.8, 0.8, 0.7], [0.5, -55.6, 0.7, 1.3]], 0, '#b0a080');
    W.olive(-4.5, -49, 0.3, 0.8); W.breakable('pot', 2.6, -48.6, { y: 0.3, heart: true }); W.breakable('sack', -5, -52, { y: 0.3 });
    W.studLine(9.5, -49.5, -2, -50.5, 6, 0.3); W.studLine(-3.5, -54.8, 0.5, -55.6, 2, 1.3, 100);
    W.hintZone({ at: [13, -46, 3] }, 'Two ways up to the Crossroads: the steps ahead, or the <b>cliff path</b> along the plank to the west.');

    /* =============== B. The Crossroads (x -20..20, z -57..-93, top 2) =============== */
    const HY = 2;
    W.cliff(-20, -57, 20, -93, HY, GRASS, { side: ROCK, grass: 40 });
    W.olive(-12, -62, HY); W.olive(10, -88, HY); W.olive(-14, -86, HY, 0.9); W.olive(6, -63, HY, 0.8);
    W.well(0, -75, { y: HY }); W.rock(-6, -70, 1.1, { y: HY, solid: true }); W.rock(8, -78, 0.9, { y: HY, solid: true });
    [[-17, -75], [17, -75], [0, -90]].forEach(s => {
      W.deco(new T.CylinderGeometry(0.1, 0.1, 2, 6), '#6a4a2a', s[0], HY + 1, s[1]);
      W.deco(new T.BoxGeometry(1.4, 0.4, 0.1), '#c8a060', s[0], HY + 1.8, s[1]);
    });
    W.breakable('pot', -4, -60, { y: HY }); W.breakable('sack', 4, -91, { y: HY }); W.breakable('basketp', 15, -60, { y: HY }); W.breakable('hay', -16, -66, { y: HY });
    W.studRing(0, -75, 3.4, 14, HY); W.studLine(-16, -75, -4, -75, 6, HY); W.studLine(4, -75, 16, -75, 6, HY);
    W.checkpoint(-60, 12, HY);
    W.moment({ area: [-19, -62, 19, -92], y: HY, name: 'Good News on Every Road', id: 'roads', needs: 2,
      lines: [
        { who: 'jesus', text: 'There are people who need us on every road. West, down in Jericho. East, in the hill village.' },
        { who: 'peter', text: 'Which way do we go first, Lord?' },
        { who: 'jesus', text: 'Choose, Peter. We will go to both.' }
      ], msg: 'Bring the good news to <b>Jericho</b> (west) and the <b>hill village</b> (east), in any order.',
      onDone: () => G.runScene({ lines: [
        { fn: () => W.npc('villager3', 2, HY, -84, 0, { key: 'messenger' }), who: 'villager3', text: 'Jesus! Martha and Mary of Bethany sent me. Lord, the one you love is sick. It\'s Lazarus!' },
        { who: 'jesus', text: 'This sickness will not end in death. It is for God\'s glory.' },
        { narr: 'Jesus loved Martha and her sister and Lazarus. Yet he stayed where he was two more days. Then he said:' },
        { who: 'jesus', text: 'Our friend Lazarus has fallen asleep. But I am going there to wake him up.' },
        { who: 'peter', text: 'If he is sleeping, he will get better!' },
        { who: 'jesus', text: 'Lazarus has died. And for your sake I am glad I was not there, so that you may believe. Let us go to him.' },
        { who: 'thomas', text: 'Let us also go, that we may die with him.' }
      ], theme: EVENING, post: () => {
        W.removeNpc('messenger');
        W.popIn(() => W.plank(0, -93, 0, -104, HY, 2.2));
        W.trigger('bethanyOpen');
      }, goal: 'A plank bridge leads north to <b>Bethany</b>. No rails: watch your step!' })
    });

    /* =============== C. Jericho, down in the valley (west) =============== */
    W.cliff(-31, -73, -20, -77.5, HY, ROCK);
    W.cliff(-37, -72.5, -31, -78, 0, ROCK);
    W.steps(-31, -75.2, -36.6, -75.2, HY, 0, 3.6, '#b8a080');
    W.studLine(-21, -75.2, -30, -75.2, 5, HY);
    // BRANCH 2: the high road into Jericho: a plank off the north-west corner, stones, then across the flat roofs
    W.plank(-20, -63, -27, -63, HY, 1.4);
    W.stones([[-29, -63.4, 0.8, 0.6], [-32, -62.8, 0.8, 1.2], [-35, -63.3, 0.8, 1.6]], HY, '#b0a080');
    W.house(-40, -63, 5, 5, 3.8, '#d8c09a', { face: 'z', plant: false });
    W.studLine(-21, -63, -35, -63.3, 7, HY + 0.6, 100); W.breakable('fruit', -40, -64, { y: 3.8 });
    W.hintZone({ at: [-15, -68, 4], y: HY }, 'Two ways down to <b>Jericho</b>: the steps by the signpost, or the high road over the stones and the <b>rooftops</b>.');
    W.cliff(-82, -54, -37, -100, 0, '#d0b890', { side: '#a8906a' });
    W.ringScenery(-60, -77, 34, 32, { y: -9, trees: false, n: 14, colors: ['#b0a078', '#a89068'] });
    [[-44, -58], [-70, -58], [-78, -96], [-40, -97], [-62, -100]].forEach(p => W.palm(p[0], p[1], 0, X.rnd(4, 5.5)));
    W.box(-79, 0, -67, 2, 4.4, 2, '#c8b088'); W.box(-79, 0, -73, 2, 4.4, 2, '#c8b088'); W.box(-79, 4.4, -70, 2, 0.8, 8, '#c8b088');
    W.stall(-52, -68, '#e8c040', PI / 2); W.stall(-66, -86, '#5a9a4a', 0);
    ['pot', 'fruit', 'basketp', 'amphora'].forEach((b, i) => W.breakable(b, -42 - i * 3, -57));
    ['sack', 'hay', 'fruit', 'pot'].forEach((b, i) => W.breakable(b, -63 - i * 3, -98.5));
    W.studLine(-40, -80, -76, -80, 14); W.studRing(-58, -80, 4.5, 14, 0, 10);
    W.checkpoint(-75, -40, 0);
    crowd('jcrowd', [['villager', -46, -76.5, PI], ['villager2', -48, -76.8, PI], ['villager3', -50, -76.4, PI], ['villager', -52, -83.5, 0], ['servant', -46, -83.6, 0], ['villager2', -49, -83.4, 0], ['villager3', -64, -76.4, PI], ['villager', -66, -83.6, 0]]);
    // Zacchaeus wants to see Jesus
    W.npc('zacchaeus', -43, 0, -72, 0.4, { key: 'zacc' });
    W.cineZone({ at: [-42, -74, 4.5], lines: [
      { narr: 'Jesus entered Jericho. In the town lived a man named Zacchaeus, the chief tax collector. He was very rich, and very short.' },
      { who: 'zacchaeus', text: 'Excuse me! Pardon me! Oh, I can\'t see a thing over all these heads!' },
      { who: 'villager', text: 'Out of the way, tax man. Nobody wants you here.' },
      { who: 'zacchaeus', text: 'I MUST see this Jesus. Aha! That sycamore-fig tree! From up there I could see the whole road!' }
    ], post: () => { W.removeNpc('zacc'); if (!has('zacchaeus')) party(G.party.map(m => m.id).concat('zacchaeus')); },
    goal: '<b>Zacchaeus</b> can do a <b>super jump</b> with <b>{power}</b>. Climb the sycamore-fig tree in the middle of town!' });
    // the sycamore-fig tree: branches you can only reach with a super jump
    W.box(-58, 0, -80, 1.6, 7.9, 1.6, '#7a5a3a', { kind: 'matte' });
    const branch = (x, z, top, w) => {
      W.box(x, top - 0.5, z, w, 0.5, w, '#6a8a3a');
      [[0.7, 0.4], [-0.6, -0.5], [0.2, -0.8]].forEach(o => W.deco(new T.SphereGeometry(w * 0.45, 8, 6), X.pick(['#5a7a3a', '#6a8a4a', '#4a6a2a']), x + o[0] * w * 0.5, top + 0.9, z + o[1] * w * 0.5));
    };
    branch(-55.2, -78, 3.6, 3); branch(-60.8, -82, 7.6, 3.2); branch(-55.6, -83.4, 6.2, 2);
    W.studLine(-55.2, -78, -60.8, -82, 4, 4.2, 100);
    W.task(-60.8, 7.6, -82, 'zacchaeus', { id: 'zTree', label: 'Press <b>{power}</b> to look out for Jesus from the top of the tree', value: 600, fn: () => {
      G.runScene({ lines: [
        { narr: 'When Jesus reached the spot, he stopped, looked up into the tree, and smiled.' },
        { who: 'jesus', text: 'Zacchaeus, come down quickly! I must stay at your house today.' },
        { who: 'zacchaeus', text: 'Me? MY house? Yes, Lord! Come, come! Welcome!' },
        { who: 'villager2', text: '(muttering) He has gone to be the guest of a sinner!' },
        { who: 'zacchaeus', text: 'Wait. I have taken too much from too many people. I have money bags hidden all over Jericho. It all has to go back!' }
      ], goal: 'Help Zacchaeus find his <b>4 money bags</b>. They are up on the rooftops, and one is in his guarded courtyard.' });
    } });
    // treasure 2 on top of a lookout tower: super jump only
    W.box(-45, 0, -95, 2.6, 3.8, 2.6, '#c8b088');
    const a2 = W.artifact(-45, 3.8, -95, 1);
    W.hideWhenGot(W.hintIcon(-45, 6, -93, 'zacchaeus'), a2);
    // the money bags: on rooftops (super jump) and in the guarded courtyard (hide!)
    const PAY = 'payback';
    W.house(-48, -63, 5, 5, 4, null, { face: 'z' }); W.collect('coin', -48, -63, PAY, { y: 4, value: 300, msg: 'A money bag! Zacchaeus will give it back.' });
    W.house(-68, -63, 5, 5, 4.2, null, { face: 'z' }); W.collect('coin', -68, -63, PAY, { y: 4.2, value: 300, msg: 'Another money bag!' });
    W.house(-73, -92, 6, 5, 3.6, null, { face: 'z' }); W.collect('coin', -73, -92, PAY, { y: 3.6, value: 300, msg: 'Found one on the roof!' });
    // Zacchaeus's courtyard, watched by his lookout (he hasn't told the guards yet)
    W.box(-55, 0, -88.5, 12, 2.2, 0.6, '#d8c4a0'); W.box(-55, 0, -97.5, 12, 2.2, 0.6, '#d8c4a0'); W.box(-61.3, 0, -93, 0.6, 2.2, 9.6, '#d8c4a0');
    W.box(-48.7, 0, -95.5, 0.6, 2.2, 4.6, '#d8c4a0');
    W.rugMat(-55, -93, 5, 4, '#a83a3a'); W.breakable('moneytable', -57, -91); W.breakable('amphora', -60, -96.5); W.breakable('pot', -59.8, -90);
    W.eye(-55.5, -93, 4.5, { back: [-46, -91] });
    W.collect('coin', -57, -94, PAY, { value: 300, msg: 'The last money bag, right under the lookout\'s nose!' });
    W.hintZone({ at: [-47, -91, 3.5] }, 'Zacchaeus\'s lookout doesn\'t know he has changed! <b>Matthew</b> (or <b>Jesus</b>) can press <b>{power}</b> to hide and sneak in.');
    W.link(PAY).needs = 4;
    W.link('zDone').needs = 2;
    W.on('zTree', () => W.trigger('zDone')); W.on(PAY, () => W.trigger('zDone'));
    W.on('zDone', () => G.runScene({ lines: [
      { fn: () => W.npc('zacchaeus', -52, 0, -85, 0, { key: 'zacc2', anim: { cheer: true } }), who: 'zacchaeus', text: 'Look, Lord! Here and now I give half of everything I own to the poor.' },
      { who: 'zacchaeus', text: 'And if I have cheated anybody out of anything, I will pay back four times as much!' },
      { who: 'jesus', text: 'Today salvation has come to this house. The Son of Man came to seek and to save the lost.' },
      { who: 'zacchaeus', text: 'Now, everybody, come to my house! We are having a FEAST!' }
    ], post: () => { if (has('zacchaeus')) party(G.party.map(m => m.id).filter(id => id !== 'zacchaeus')); W.trigger('jericho'); } }));
    // blind Bartimaeus, sitting by the city gate
    W.npc('bartimaeus', -75, 0, -70, PI / 2, { key: 'bart', anim: { kneel: true } });
    W.box(-75.6, 0, -71.2, 1.2, 0.06, 1, '#8a7a6a', { solid: false });
    W.cineZone({ at: [-72, -70, 5], lines: [
      { narr: 'As Jesus and his friends came to the city gate, a blind man named Bartimaeus was sitting by the road, begging.' },
      { who: 'bartimaeus', text: 'Jesus, Son of David, have mercy on me!' },
      { who: 'villager', text: 'Shh! Be quiet, you!' },
      { who: 'bartimaeus', text: 'SON OF DAVID, HAVE MERCY ON ME!' },
      { who: 'jesus', text: 'Call him.' },
      { who: 'peter', text: 'Cheer up, Bartimaeus! On your feet! He is calling you.' },
      { narr: 'Bartimaeus threw his cloak aside, jumped to his feet, and came to Jesus.' },
      { who: 'jesus', text: 'What do you want me to do for you?' },
      { who: 'bartimaeus', text: 'Rabbi, I want to see.' }
    ], post: () => { const n = W.npcs.bart; if (n) n.anim = {}; W.trigger('bartAsked'); },
    goal: 'Only <b>Jesus</b> can heal Bartimaeus. Switch to him with <b>{swap}</b> and press <b>{power}</b> in the glowing circle.' });
    W.task(-73.4, 0, -70, 'jesus', { needs: 'bartAsked', label: 'Press <b>{power}</b> to heal Bartimaeus', value: 800, hint: false, fn: () => G.runScene({ lines: [
      { who: 'jesus', text: 'Go. Your faith has healed you.' },
      { fn: () => { const n = W.npcs.bart; if (n) n.anim = { cheer: true }; X.sfx('miracle'); W.sparkle(new T.Vector3(-75, 1.5, -70), 0xfff0a0, 24); }, narr: 'Right away, Bartimaeus could see!' },
      { who: 'bartimaeus', text: 'I can see! The sky! The palm trees! Your FACE! Praise God! Praise God!' },
      { narr: 'And Bartimaeus followed Jesus along the road, praising God. All the people saw it, and they praised God too.' }
    ], post: () => W.trigger('jericho') }) });
    W.link('jericho').needs = 2;
    W.on('jericho', () => { G.message('Jericho has heard the good news! Head back to the <b>Crossroads</b>.', 3.5); W.trigger('roads'); });
    W.checkpoint(-90, -60, 0);

    /* =============== D. The hill village (east) =============== */
    W.plank(20, -75, 30, -75, HY, 1.8);
    W.studLine(21, -75, 29, -75, 5, HY);
    // BRANCH 3: two more ways east: a moving ledge to the north, and stepping stones dipping low to the south
    W.mover(21.5, -64, 28.5, -64, HY, 3, 3, { period: 6, color: '#a88a5a' });
    W.stones([[22.6, -86, 0.7, -0.7], [25, -87.4, 0.7, -1.2], [27.4, -86, 0.7, -0.6]], HY, '#b0a080');
    W.studLine(22.6, -86, 27.4, -86, 3, HY - 0.6, 100);
    W.hintZone({ at: [16, -72, 4], y: HY }, 'Three ways to the hill village: the plank, the <b>moving ledge</b> to the north, or the <b>stepping stones</b> to the south.');
    W.cliff(30, -58, 58, -98, HY, '#b8a878', { side: ROCK, grass: 30 });
    W.ringScenery(60, -80, 40, 36, { y: -8, n: 14 });
    W.olive(34, -62, HY); W.olive(54, -60, HY); W.olive(33, -95, HY, 0.9);
    W.house(52, -68, 5, 5, 3.4, null, { y: HY, face: -1 }); W.house(36, -66, 4, 4, 3, null, { y: HY, face: 'z' });
    W.breakable('basketp', 40, -60, { y: HY }); W.breakable('pot', 47, -60, { y: HY }); W.breakable('hay', 56, -94, { y: HY }); W.breakable('woodpile', 37, -96, { y: HY });
    W.checkpoint(-75, 33, HY);
    // Jesus teaches the crowd on the hillside
    W.rock(44, -78, 1.2, { y: HY, solid: true });
    crowd('listen', [['villager', 41, -74, -2.4], ['villager2', 43, -73, PI], ['villager3', 46, -73.6, 2.6], ['child', 47.4, -75.4, 2], ['teacher', 40, -80, -1.2], ['villager2', 48, -80, 1.6]], HY);
    W.cineZone({ at: [36, -76, 5], y: HY, lines: [
      { narr: 'Tax collectors and all kinds of people came to listen to Jesus. But some of the religious teachers grumbled.' },
      { who: 'teacher', text: 'This man welcomes sinners, and even eats with them!' },
      { narr: 'So Jesus told them some stories.' },
      { who: 'jesus', text: 'Suppose one of you has a hundred sheep and loses one. Doesn\'t he leave the ninety-nine and go after the lost one until he finds it?' },
      { who: 'jesus', text: 'Or suppose a woman has ten silver coins and loses one. Doesn\'t she light a lamp, sweep the house, and search carefully until she finds it?' },
      { who: 'villager2', text: 'Teacher, that\'s MY story! I lost one of my ten silver coins this very morning!' },
      { who: 'villager', text: 'And one of my lambs wandered off into the rocky hills last night!' },
      { who: 'jesus', text: 'Then let\'s go and find them both. There is joy in heaven over every lost one that is found.' }
    ], goal: 'Find the <b>lost coin</b> in the house down the lane, and the <b>lost lamb</b> up in the rocky hills to the east.' });
    W.link('parables').needs = 2;
    W.on('parables', () => { G.message('Lost and found! Head back to the <b>Crossroads</b>.', 3.5); W.trigger('roads'); });

    // the lost coin: a dark little house; light all three lamps to spot the coin
    const CX = 44, CZ = -90;
    W.box(CX - 3.5, HY, CZ + 4, 3, 3, 0.5, '#c8b090'); W.box(CX + 3.5, HY, CZ + 4, 3, 3, 0.5, '#c8b090'); W.box(CX, HY + 2.2, CZ + 4, 4, 0.8, 0.5, '#c8b090');
    W.box(CX, HY, CZ - 4, 10, 3, 0.5, '#c8b090'); W.box(CX - 5, HY, CZ, 0.5, 3, 8.5, '#c8b090'); W.box(CX + 5, HY, CZ, 0.5, 3, 8.5, '#c8b090');
    W.box(CX, HY + 3, CZ, 10.5, 0.4, 8.5, '#a08a68');
    W.rugMat(CX, CZ, 4, 3, '#8a6a2a', HY);
    W.breakable('pot', CX - 4, CZ - 3, { y: HY }); W.breakable('basketp', CX + 4, CZ - 3, { y: HY }); W.breakable('stool', CX + 3.6, CZ + 2.6, { y: HY });
    W.npc('villager2', CX - 2, HY, CZ + 2, PI / 2, { key: 'sweeper' });
    W.deco(new T.CylinderGeometry(0.04, 0.04, 1.4, 6), '#8a6a3a', CX - 1.5, HY + 0.6, CZ + 2.1).rotation.z = 0.5;
    [[CX - 4, CZ - 1.5], [CX + 4, CZ - 1.5], [CX, CZ - 3.2]].forEach(p => W.target(p[0], HY + 1.3, p[1], 'lamps', { who: 'john' }));
    W.link('lamps').needs = 3;
    W.on('lamps', () => {
      W.collect('coin', CX + 1.2, CZ - 1, 'coinFound', { y: HY, value: 500, msg: 'There it is! The lost silver coin!' });
      W.sparkle(new T.Vector3(CX + 1.2, HY + 0.6, CZ - 1), 0xfff0a0, 18);
      G.message('Now that the house is bright, something is shining under the table!', 3);
    });
    W.on('coinFound', () => G.runScene({ lines: [
      { who: 'villager2', text: 'My coin! My lost coin! Everybody, come and celebrate with me!' },
      { who: 'jesus', text: 'In the same way, there is joy in the presence of the angels of God over one sinner who turns back to God.' }
    ], post: () => W.trigger('parables') }));
    W.hintZone({ at: [CX, CZ + 6, 3.5] }, 'It\'s too dark to find a little coin in here. <b>John</b> can light lamps: face one and press <b>{power}</b>.');

    // the lost lamb: up the ridge, over a gap, across stepping stones to a high crag
    W.steps(56, -64, 63, -64, HY, 4.5, 3, '#b0a080');
    W.cliff(63, -60, 68, -90, 4.5, '#b8a878', { side: ROCK });
    W.cracked(65.5, 4.5, -78, 5, 2.4, 1.2, { who: 'thomas', hp: 3, color: '#a89878', value: 500 });
    W.hintZone({ at: [65.5, -72, 3], y: 4.5 }, 'A boulder blocks the ridge. <b>Thomas</b> or <b>Peter</b> can push it with <b>{use}</b>.');
    W.studLine(65.5, -62, 65.5, -76, 7, 4.5);
    // a gap: Andrew hooks the old tree on the far side and pulls it down as a bridge
    W.cliff(62, -95, 70, -102, 5, '#b8a878', { side: ROCK });
    W.deco(new T.CylinderGeometry(0.3, 0.4, 5, 8), '#6a5a42', 66, 7.5, -97);
    W.ring(66, 7.4, -96.4, null, { who: 'andrew', onPull: () => W.popIn(() => { W.plank(66, -90, 66, -95, 5, 1.6, '#6a5a42'); }) });
    W.hintZone({ at: [65.5, -87, 3], y: 4.5 }, 'Too far to jump! <b>Andrew</b> can hook the old tree with <b>{power}</b> and pull it down as a bridge.');
    W.checkpoint(-88, 65.5, 4.5);
    W.stones([[73, -98.5, 0.9, 0], [76.5, -99.5, 0.9, 0.4], [79.5, -98, 0.8, 0.8], [82.5, -100, 0.9, 1.2]], 5, '#b0a080');
    W.cliff(85, -94, 95, -106, 6.5, '#b8a878', { side: ROCK });
    W.collect('lamb', 90, -100, 'lambFound', { y: 6.5, value: 500, msg: 'Baa! There you are, little one!' });
    W.studLine(73, -98.5, 82.5, -100, 4, 6.2, 100);
    // treasure 3: a pinnacle across a wide gap; you have to glide (Jesus can)
    W.cliff(93.5, -113, 99.5, -118.5, 6.5, '#c0b090', { side: ROCK });
    const a3 = W.artifact(96.5, 6.5, -115.8, 2);
    W.hideWhenGot(W.hintIcon(92, 9, -107, 'jesus'), a3);
    W.on('lambFound', () => G.runScene({ lines: [
      { narr: 'The lamb was safe. Jesus lifted it onto his shoulders and carried it all the way home.' },
      { who: 'villager', text: 'My lamb! Rejoice with me, everyone. I have found my lost sheep!' },
      { who: 'jesus', text: 'I tell you, there will be more joy in heaven over one lost sinner who comes home than over ninety-nine who never wandered away.' }
    ], to: [42, HY, -70], post: () => { W.animal('sheep', 44, -66, { y: HY, scale: 0.7, wander: 2 }); W.trigger('parables'); } }));

    /* =============== E. Bethany and the tomb of Lazarus (north) =============== */
    const BY = 2;
    W.cliff(-22, -104, 22, -128, BY, '#c8b088', { side: ROCK });
    [[-18, -110], [-18, -122], [18, -112]].forEach(p => W.house(p[0], p[1], 5, 6, X.rnd(3, 4), null, { y: BY, face: p[0] < 0 ? 1 : -1 }));
    W.house(15, -124, 6, 5, 3.4, '#e0cca8', { y: BY, face: 'z' });
    W.olive(-10, -126, BY); W.olive(10, -106, BY, 0.9); W.well(-8, -112, { y: BY });
    W.breakable('pot', 11, -120, { y: BY }); W.breakable('amphora', 9.5, -121.5, { y: BY }); W.breakable('basketp', -12, -106, { y: BY }); W.breakable('sack', 4, -127, { y: BY });
    W.studLine(0, -105, 0, -118, 7, BY);
    W.checkpoint(-106, 0, BY);
    W.npc('martha', 3, BY, -114, PI, { key: 'martha' }); W.npc('marybethany', 6, BY, -116, PI - 0.4, { key: 'marybeth' });
    crowd('mourn', [['villager', 8, -118, -2.2], ['villager2', 9.5, -116, -1.8], ['villager3', -4, -120, 1.2]], BY);
    W.cineZone({ at: [0, -110, 5], needs: 'bethanyOpen', y: BY, lines: [
      { narr: 'When Jesus arrived in Bethany, Lazarus had already been in the tomb for four days. Many friends had come to comfort Martha and Mary.' },
      { who: 'martha', text: 'Lord, if you had been here, my brother would not have died. But I know that even now God will give you whatever you ask.' },
      { who: 'jesus', text: 'Your brother will rise again.' },
      { who: 'martha', text: 'I know he will rise again, on the last day.' },
      { who: 'jesus', text: 'I am the resurrection and the life. The one who believes in me will live, even though they die. Do you believe this?' },
      { who: 'martha', text: 'Yes, Lord. I believe that you are the Messiah, the Son of God, who has come into the world.' },
      { who: 'marybethany', text: 'Lord... if you had been here, my brother would not have died.' },
      { narr: 'When Jesus saw her weeping, and all her friends weeping too, he was deeply moved.' },
      { who: 'jesus', text: 'Where have you laid him?' },
      { who: 'martha', text: 'Come and see, Lord. The tomb is up on the hillside.' },
      { narr: 'Jesus wept.' },
      { who: 'villager', text: 'See how much he loved him!' }
    ], post: () => { W.removeNpc('martha'); W.removeNpc('marybeth'); },
    goal: 'Climb the rocky hillside to the <b>tomb</b> (north). Watch the edges!' });
    // terrace 1 (west, top 4)
    W.steps(-14, -121, -14, -128, BY, 4, 2.6, '#b0a080');
    W.cliff(-22, -128, -6, -142, 4, '#b8a878', { side: ROCK });
    W.olive(-18, -138, 4, 0.8); W.rock(-12, -140, 0.9, { y: 4 });
    W.studLine(-14, -130, -7, -137, 5, 4);
    // BRANCH 4: a rock stack climbing from terrace 1 straight up to the tomb terrace (skips the ledge and the boulder)
    W.stones([[-14, -144.6, 0.9, 1.1], [-13, -148, 0.9, 2.2], [-12.2, -151.6, 0.9, 3.3]], 4, '#b0a080');
    W.studLine(-14, -144.6, -12.2, -151.6, 3, 6.2, 100);
    W.hintZone({ at: [-14, -131, 3], y: 4 }, 'Ride the moving ledge round the hill, or climb the <b>rock stack</b> straight up to the tomb.');
    // a moving ledge carries you across and up to terrace 2 (east, top 6)
    W.mover(-4.4, -137, 4.4, -137, 4, 3, 3, { period: 6, y2: 6, color: '#a88a5a' });
    W.cliff(6, -132, 22, -146, 6, '#b8a878', { side: ROCK });
    W.hintZone({ at: [-8, -137, 3.5], y: 4 }, 'Hop on the <b>moving ledge</b>. It rides across and up the hill.');
    W.checkpoint(-136, 14, 6);
    W.olive(18, -136, 6, 0.8); W.breakable('pot', 20, -144, { y: 6 }); W.breakable('basketp', 8, -134, { y: 6 });
    W.studRing(14, -139, 2.2, 10, 6);
    // a narrow ledge north, blocked by a boulder, then steps up to the tomb terrace (top 8)
    W.cliff(10, -146, 18, -156, 6, '#b8a878', { side: ROCK });
    W.cracked(14, 6, -148, 8, 2.6, 1.2, { who: 'peter', hp: 3, color: '#a89878', value: 500 });
    W.steps(14, -153.5, 10.2, -153.5, 6, 8, 2.6, '#b0a080');
    W.cliff(-10, -148, 10, -166, 8, '#b8a878', { side: ROCK });
    const tomb = W.tomb(0, -160, { y: 8 });
    crowd('tombMourn', [['villager', -5, -154, 2.6], ['villager2', -6.4, -152.6, 2.2], ['villager3', 5.6, -153.4, -2.4], ['servant', 6.6, -151.8, -2]], 8);
    W.checkpoint(-150, 6, 8);
    W.cineZone({ at: [3, -152, 5], y: 8, lines: [
      { fn: () => { W.npc('martha', -2.6, 8, -155, 0.6, { key: 'martha' }); W.npc('marybethany', 2.6, 8, -155, -0.6, { key: 'marybeth' }); },
        narr: 'The tomb was a cave in the hillside, with a big stone rolled across the entrance.' },
      { who: 'jesus', text: 'Take away the stone.' },
      { who: 'martha', text: 'But, Lord, he has been in there four days. There will be a terrible smell!' },
      { who: 'jesus', text: 'Did I not tell you that if you believe, you will see the glory of God?' }
    ], post: () => W.trigger('tombTalk'), goal: 'Roll away the stone! <b>Peter</b> or <b>Thomas</b> is strong enough: press <b>{power}</b> in the circle.' });
    W.task(0, 8, -157.4, 'peter', { id: 'stoneRolled', needs: 'tombTalk', label: 'Press <b>{power}</b> to roll the stone away', value: 600, fn: () => tomb.roll() });
    W.task(0, 8, -156.2, 'jesus', { id: 'lazarus', needs: 'stoneRolled', label: 'Press <b>{power}</b>: "Lazarus, come out!"', value: 1500, hint: false, fn: () => G.runScene({ lines: [
      { who: 'jesus', text: 'Father, thank you for hearing me. I know that you always hear me, but I say this for the people here, so they may believe that you sent me.' },
      { who: 'jesus', text: 'LAZARUS, COME OUT!' },
      { fn: () => { X.sfx('miracle'); W.heavenLight(0, -159, 8, 1.4); const n = W.npc('lazarus', 0, 8, -160, 0, { key: 'laz' }); W.slideTo(n.f.root, 0, -158, 2.5, 0); },
        narr: 'And out he came! The man who had died walked out of the tomb, his hands and feet wrapped in strips of linen, and a cloth around his face.' },
      { who: 'jesus', text: 'Take off the grave clothes and let him go.' },
      { fn: () => { ['martha', 'marybeth'].forEach(k => { const n = W.npcs[k]; if (n) n.anim = { cheer: true }; }); }, who: 'martha', text: 'LAZARUS!' },
      { who: 'lazarus', text: 'Martha? Mary? Teacher! What... what happened?' },
      { who: 'marybethany', text: 'Jesus happened! Oh, Lazarus!' },
      { narr: 'Many of the people who had come to visit Mary saw what Jesus did, and they put their faith in him.' }
    ] }) });
    W.exitPad(7, -160, { needs: 'lazarus', y: 8 });
    W.studLine(-8, -150, 8, -150, 8, 8, 100);

    /* =============== life on every road: hand-placed people, animals and clutter (decoration; only the extra houses, stalls and tents are solid) =============== */
    // a brick prop from js/props.js (skipped quietly if that prop doesn't exist)
    const prop = (name, x, y, z, ry, s) => {
      const make = X.PROPS && X.PROPS[name]; if (!make) return null;
      let p; try { p = make(); } catch (e) { return null; }
      const g = new T.Group();
      p.parts.forEach(q => { const m = new T.Mesh(q[0], X.mat(q[1], 'shiny')); m.applyMatrix4(q[2]); m.castShadow = true; g.add(m); });
      g.position.set(x, y || 0, z); g.rotation.y = ry || 0; if (s) g.scale.setScalar(s); W.root.add(g); return g;
    };
    // a wooden rack with a net hung out to dry (along x if ax, else along z)
    const netRack = (x, z, y, ax) => {
      y = y || 0;
      [-1, 1].forEach(k => W.deco(new T.CylinderGeometry(0.07, 0.08, 1.9, 6), '#6a4a2a', x + (ax ? k * 1.1 : 0), y + 0.95, z + (ax ? 0 : k * 1.1)));
      W.deco(new T.BoxGeometry(ax ? 2.4 : 0.08, 0.08, ax ? 0.08 : 2.4), '#7a5a3a', x, y + 1.85, z);
      W.deco(new T.BoxGeometry(ax ? 2 : 0.04, 1.3, ax ? 0.04 : 2), '#c8b890', x, y + 1.15, z);
    };
    // townsfolk: [id, x, z, yaw, anim]
    let folkN = 0;
    const folk = (list, y) => list.forEach(n => W.npc(n[0], n[1], y || 0, n[2], n[3] || 0, { key: 'life' + (folkN++), anim: n[4] || {} }));
    // a traveller's tent standing on raised ground (W.tent only stands at y 0)
    const tentAt = (x, z, y, color, rotY, s) => {
      s = s || 1;
      W.deco(new T.ConeGeometry(2 * s, 2.4 * s, 4), color, x, y + 1.2 * s, z).rotation.y = rotY + PI / 4;
      W.deco(new T.BoxGeometry(0.8 * s, 1.2 * s, 0.06), '#2a1a10', x + Math.sin(rotY) * 1.05 * s, y + 0.6 * s, z + Math.cos(rotY) * 1.05 * s).rotation.y = rotY;
      W.addSolid(x - 1.2 * s, y, z - 1.2 * s, x + 1.2 * s, y + 1.8 * s, z + 1.2 * s);
    };
    // A. Capernaum: fishermen by the water, women at the well, children playing, a goat and a donkey
    W.house(19, -24, 5, 6, 3.4, '#d8c09a', { face: -1, awning: '#5a9a4a' });
    W.stall(17, -11.5, '#e8c040', 0); netRack(20.4, -1, 0, false); netRack(20.4, -7.5, 0, false);
    folk([['villager', 19.6, -16.8, 1.6], ['villager3', 19.8, -13.4, 1.4, { kneel: true }], ['villager2', -10.6, -6, 1], ['villager3', -5.6, -6.4, -1.2], ['child', 4.6, -7.6, 2.4], ['child', 6, -9.2, -0.8], ['servant', 17, -10, PI]]);
    W.npc('villager', 33, 0.1, -32, 0.4, { key: 'lifeBoat1', anim: { kneel: true } }); W.npc('villager3', 48, 0.1, 4, -1.2, { key: 'lifeBoat2' });
    W.animal('goat', -13, -31, { wander: 1 }); W.animal('donkey', 0, -35.5, { rot: 1.2, wander: 1.4 }); W.animal('dove', -8, -2.2, { y: 0.9 });
    prop('fishbasket', 18.6, 0, -14.8, 0.6); prop('crates', 13.4, 0, -27, 0.2); prop('cart', -2, 0, -31, 0.5); prop('barrel', 12, 0, -20, 0);
    // B. the Crossroads: a camel caravan camping on the way through, a shepherd and his flock, a donkey
    tentAt(-11, -89.4, HY, '#c8784a', 0.6); tentAt(13, -66, HY, '#e8dcc0', -2.2, 0.9);
    W.campfire(-8, -82.5, { y: HY }); W.animal('camel', -15, -80.5, { y: HY, rot: 0.4 }); W.animal('camel', -16, -84, { y: HY, rot: 0.1 });
    folk([['servant', -9.6, -81, 2.2, { kneel: true }], ['villager', -6.4, -84, -1.6], ['villager3', -10.4, -64.4, 0.8], ['villager2', 12, -81, -2], ['child', 13.2, -82.4, -2.2]], HY);
    [[-8, -63, 1.4], [-12.5, -67.5, 1.2], [-6, -67, 1]].forEach(p => W.animal('sheep', p[0], p[1], { y: HY, wander: p[2] }));
    W.animal('donkey', 7.5, -83.5, { y: HY, rot: -0.6, wander: 1.2 }); W.olive(14, -70, HY, 0.85); W.olive(-17, -91, HY, 0.8);
    prop('sacks', 15.2, HY, -63.5, 0.6); prop('woodpile', -5.8, HY, -80.6, 0.4);
    // C. Jericho: a busy market, camels by the gate, a donkey
    W.stall(-62, -59.6, '#c84a3a', 0); W.stall(-39.6, -84, '#3a6ab8', 0);
    folk([['villager2', -62, -61.2, PI], ['child', -60, -61.6, 2.6, { cheer: true }], ['villager', -39.6, -85.6, PI], ['villager3', -56, -60.4, -1.8], ['villager2', -54.4, -60.8, 1.6]]);
    W.animal('camel', -80, -84, { rot: 0.2 }); W.animal('camel', -79.5, -88.5, { rot: -0.3 }); W.animal('donkey', -63.5, -69, { rot: 1, wander: 1 });
    prop('jars', -64.6, 0, -59.2, 0); prop('crates', -42, 0, -86.4, 0.4);
    // D. the hill village: another house, goats, a donkey, a woman fetching water
    W.house(54.5, -88, 5, 5, 3.2, null, { y: HY, face: -1 });
    folk([['villager2', 50, -62, 0.4], ['child', 52, -76, -1.2, { cheer: true }], ['villager', 55.6, -80, -1.6]], HY);
    W.animal('goat', 54.6, -77, { y: HY, wander: 1.2 }); W.animal('goat', 34.5, -73, { y: HY, rot: 1.6, scale: 0.7 }); W.animal('donkey', 34, -85, { y: HY, rot: 0.8, wander: 0.8 });
    prop('trough', 49.6, HY, -72.6, 0); prop('cart', 37, HY, -88.6, 1.4);
    // E. Bethany: more friends mourning with the family, a donkey, a stall, and a goat up on the hill
    W.stall(9, -126.6, '#8a6ab8', 0, { y: BY });
    folk([['villager', -7.6, -117.6, 1.4, { kneel: true }], ['villager3', -6, -116, 2, { pray: true }], ['servant', 11.4, -110, -1.2], ['child', 9, -125, PI]], BY);
    W.animal('donkey', -10, -107, { y: BY, rot: 0.4, wander: 1 }); W.animal('goat', 18, -141, { y: 6, wander: 1 });
    prop('jars', -15.4, BY, -114.6, 0.3); prop('sacks', 16.6, BY, -108.4, 0);

    return { start: [0, 0, 4], theme: DAY };
  }
};
})(window.XB);

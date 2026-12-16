/* Extraordinary Bricks: story extensions. Each level gets a new opening area (built far behind the start, around
   z = +300) and some get a closing area (around z = +600), plus cutscenes that play inside the level, new
   characters standing in the scenes, and extra detail. All dialogue is original. */
(function (X) {
'use strict';
const T = THREE;
const PI = Math.PI;
const L = X.LEVELS;

/* ---------- helpers ---------- */
function extend(i, props, build) {
  const lv = L[i], old = lv.build;
  Object.assign(lv, props);
  lv.build = (W, G) => { W.bossLines = null; const cfg = old(W, G) || {}; build(W, G, cfg); return cfg; };
}
// walls with pilasters, a top trim and (optionally) wall lamps
function hall(W, z1, z2, h, color, trim, o) {
  o = o || {};
  const x = o.x || 7.5, d = Math.abs(z1 - z2), zc = (z1 + z2) / 2;
  W.box(-x, 0, zc, 1, h, d, color); W.box(x, 0, zc, 1, h, d, color);
  [-1, 1].forEach(s => {
    W.box(s * (x - 0.55), h - 0.35, zc, 0.2, 0.35, d, trim, { solid: false, cast: false });
    W.box(s * (x - 0.55), 0, zc, 0.15, 0.4, d, trim, { solid: false, cast: false });
    for (let z = z1 - 2; z > z2 + 1; z -= o.step || 4) {
      W.box(s * (x - 0.6), 0, z, 0.3, h, 0.5, trim, { solid: false, cast: false });
      if (o.lamps) W.wallLamp(s * (x - 0.8), 2.6, z - (o.step || 4) / 2, s);
    }
  });
}
function backWall(W, z, h, color, gap) {
  gap = gap || 0;
  if (!gap) { W.box(0, 0, z, 16, h, 1, color); return; }
  const side = (16 - gap) / 2;
  W.box(-8 + side / 2, 0, z, side, h, 1, color); W.box(8 - side / 2, 0, z, side, h, 1, color);
}
function car(W, x, z, rotY) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY || 0; W.root.add(g);
  const add = (geo, c, px, py, pz, kind) => { const m = new T.Mesh(geo, X.mat(c, kind || 'shiny')); m.position.set(px, py, pz); m.castShadow = true; g.add(m); return m; };
  add(new T.BoxGeometry(1.7, 0.6, 4.4), '#f2f2ee', 0, 0.75, 0);
  add(new T.BoxGeometry(1.5, 0.5, 1.6), '#f2f2ee', 0, 1.25, 1.2);
  add(new T.BoxGeometry(1.4, 0.3, 1.2), '#8a1a1a', 0, 1.15, -0.6);
  add(new T.BoxGeometry(1.4, 0.6, 0.15), '#d4a017', 0, 0.9, 2.25);
  add(new T.BoxGeometry(1.2, 0.5, 0.06), '#bfe6ff', 0, 1.45, 0.3, 'glass');
  [[-0.9, 1.4], [0.9, 1.4], [-0.9, -1.4], [0.9, -1.4]].forEach(p => { const w = add(new T.CylinderGeometry(0.45, 0.45, 0.25, 14), '#1a1a1a', p[0], 0.45, p[1]); w.rotation.z = PI / 2; });
  [-0.55, 0.55].forEach(px => add(new T.SphereGeometry(0.16, 10, 8), '#ffe9a0', px, 1, 2.3, 'glow'));
  return g;
}
function nautilus(W, x, y, z, rotY) {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = rotY || 0; W.root.add(g);
  const add = (geo, c, px, py, pz, kind) => { const m = new T.Mesh(geo, X.mat(c, kind || 'shiny')); m.position.set(px, py, pz); m.castShadow = true; g.add(m); return m; };
  add(new T.CylinderGeometry(2.4, 2.4, 22, 18), '#3e4f4c', 0, 0, 0).rotation.x = PI / 2;
  add(new T.ConeGeometry(2.4, 7, 18), '#3e4f4c', 0, 0, 14.5).rotation.x = PI / 2;
  add(new T.ConeGeometry(2.4, 4, 18), '#3e4f4c', 0, 0, -13).rotation.x = -PI / 2;
  add(X.brickGeo(2.4, 2.2, 5), '#56665f', 0, 3, 1);
  for (let i = 0; i < 4; i++) add(new T.CylinderGeometry(0.28, 0.28, 0.1, 12), '#7ad8ff', 1.22, 3.1, -0.5 + i, 'glow').rotation.z = PI / 2;
  for (let i = 0; i < 4; i++) add(new T.CylinderGeometry(0.28, 0.28, 0.1, 12), '#7ad8ff', -1.22, 3.1, -0.5 + i, 'glow').rotation.z = PI / 2;
  for (let i = 0; i < 12; i++) add(new T.ConeGeometry(0.22, 1.1, 6), '#2a3634', 0, 2.6, 10 - i * 1.6);
  add(new T.BoxGeometry(0.2, 3.5, 3), '#2a3634', 0, 0, -15.5);
  add(new T.BoxGeometry(7, 0.2, 2), '#2a3634', 0, 0, -12);
  add(new T.BoxGeometry(5, 0.3, 14), '#56665f', 0, 2.2, 0);
  return g;
}
function eiffel(W, x, z, s) {
  const c = '#6a5440';
  const sec = (r1, r2, h, y) => { const m = W.deco(new T.CylinderGeometry(r1 * s, r2 * s, h * s, 4, 1, true), c, x, (y + h / 2) * s, z); m.rotation.y = PI / 4; };
  sec(4.5, 9, 12, 0); W.deco(new T.BoxGeometry(11 * s, 1 * s, 11 * s), '#5a4434', x, 12.5 * s, z);
  sec(2, 4.5, 14, 13); W.deco(new T.BoxGeometry(6 * s, 0.8 * s, 6 * s), '#5a4434', x, 27.4 * s, z);
  sec(0.4, 2, 16, 27.8); W.deco(new T.ConeGeometry(0.4 * s, 4 * s, 6), c, x, 45.8 * s, z);
  W.deco(new T.SphereGeometry(0.6 * s, 8, 6), '#ffe28a', x, 44 * s, z, 'glow');
  for (let k = 0; k < 4; k++) { const a = k / 4 * PI * 2 + PI / 4; const arch = W.deco(new T.TorusGeometry(3 * s, 0.5 * s, 6, 12, PI), c, x + Math.cos(a) * 5 * s, 4 * s, z + Math.sin(a) * 5 * s); arch.rotation.y = -a + PI / 2; }
}
function campanile(W, x, z) {
  W.box(x, 0, z, 4, 20, 4, '#b8584a', { solid: false });
  W.box(x, 20, z, 4.4, 3, 4.4, '#e8dcc4', { solid: false });
  for (let k = 0; k < 4; k++) W.deco(new T.BoxGeometry(0.9, 2, 0.1), '#2a1a14', x + [0, 0, 2.21, -2.21][k], 21.4, z + [2.21, -2.21, 0, 0][k]).rotation.y = k > 1 ? PI / 2 : 0;
  W.deco(new T.ConeGeometry(3, 5, 4), '#4a8a6a', x, 25.5, z).rotation.y = PI / 4;
  W.deco(new T.SphereGeometry(0.4, 8, 6), '#ffd027', x, 28.3, z, 'shiny');
}
function cathedral(W, x, z) {
  W.box(x, 0, z, 10, 8, 16, '#e8d8b8', { solid: false });
  [[0, 0, 2.6], [0, 5, 2], [0, -5, 2], [3.2, 0, 1.6], [-3.2, 0, 1.6]].forEach(d => { W.deco(new T.SphereGeometry(d[2], 14, 10, 0, PI * 2, 0, PI / 2), '#8aa8a0', x + d[0], 8, z + d[1]); W.deco(new T.CylinderGeometry(0.1, 0.1, 1.2, 6), '#d4a017', x + d[0], 8 + d[2] + 0.5, z + d[1]); });
  for (let k = -2; k <= 2; k++) W.deco(new T.BoxGeometry(0.1, 3, 2), '#d4a017', x - 5.05, 2.5, z + k * 3);
}
function rockWall(W, z1, z2, side) {
  for (let z = z1; z > z2; z -= 3) W.box(side * (8.5 + Math.random() * 1.5), 0, z - 1.5, 3 + Math.random() * 2, 3 + Math.random() * 4, 3.2, X.pick(['#7a7a86', '#6a6a76', '#8a8a96']), { cast: false });
}
// make an NPC hop along a path, then vanish
function leap(W, key, path, then) {
  const n = W.npcs[key]; if (!n) return;
  let seg = 0, t = 0; const from = n.pos.clone();
  W.updaters.push(function f(dt) {
    if (!W.npcs[key] || seg >= path.length) return;
    t += dt / 0.7;
    const to = new T.Vector3(path[seg][0], path[seg][1], path[seg][2]);
    const k = Math.min(1, t);
    n.pos.lerpVectors(from, to, k); n.pos.y += Math.sin(k * PI) * 3;
    n.f.root.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
    n.anim = { air: k < 1, speed: 0 };
    if (k >= 1) { X.sfx('land'); seg++; t = 0; from.copy(to); if (seg >= path.length) { W.removeNpc(key, true); if (then) then(); } }
  });
}
function faceParty(W, key) {
  W.updaters.push((dt, p) => { const n = W.npcs[key]; if (n && !n.lock) n.f.root.rotation.y = Math.atan2(p.pos.x - n.pos.x, p.pos.z - n.pos.z); });
}
const LONDON_NIGHT = { sky: '#26304a', fog: '#26304a', fogNear: 30, fogFar: 85, hemi: 0.85, hemiSky: '#c8d4ff', sun: '#dde4ff', sunI: 0.9, weather: 'rain' };

/* ======================= 1. THE LEAGUE ASSEMBLES ======================= */
extend(0, {
  startParty: ['quatermain'],
  goal: "Protect the Kenyan club from the Phantom's men.",
  intro: [
    { narr: "London, 1899. A masked villain called the Phantom has robbed the Bank of England with a giant iron tank." },
    { narr: "A week later, he burns down a German airship factory. Britain and Germany each blame the other. The whole world is creeping toward war." },
    { narr: "Far away in Kenya, in a quiet club full of hunting trophies, a gentleman from the British government is looking for one particular old hunter." }
  ],
  outro: [
    { narr: "Inside the museum's hidden vault, the thieves' crates are empty. Something very old was stolen: Leonardo da Vinci's drawings of the city of Venice." },
    { who: 'mina', text: "Why would anyone want maps of the canals of Venice?" },
    { who: 'nemo', text: "Every world leader will meet in Venice next month to talk about peace. A man who wanted a war would need to know the city very well." },
    { who: 'quatermain', text: "M said there's one more name on his list: a Mr. Dorian Gray. I say we pay him a visit." },
    { who: 'griffin', text: "Politely?" },
    { who: 'quatermain', text: "We'll start politely." }
  ]
}, (W, G, cfg) => {
  // ---------- KENYA: the hunting club ----------
  W.slab(-7, 303, 7, 284, 0, '#8a5a30');
  hall(W, 303, 284, 4, '#ecdcb4', '#8a5a30', { lamps: true });
  backWall(W, 303.5, 1.2, '#ecdcb4');
  W.rug(0, 293, 5, 8, '#9a3a1a', '#d4a017');
  W.breakable('bar', -4.5, 300.5, { rot: 0 });
  [[-6.6, 299], [-6.6, 291], [6.6, 297], [6.6, 289]].forEach((p, i) => W.breakable(i % 2 ? 'mask' : 'trophy', p[0], p[1], { color: i === 2 ? '#c84a2a' : '#f0f0f0' }));
  [[-3, 290], [3, 296], [3, 289.5]].forEach(p => { W.breakable('table', p[0], p[1]); W.breakable('chair', p[0] + 1.1, p[1], { rot: -PI / 2, color: '#6a3a1a' }); W.breakable('chair', p[0] - 1.1, p[1], { rot: PI / 2, color: '#6a3a1a' }); });
  W.breakable('plant', 6, 302); W.breakable('plant', -6, 286); W.breakable('shelf', 6.3, 301, { rot: -PI / 2 });
  W.studLine(0, 301, 0, 286, 9);
  W.hintZones.forEach(h => { if (h.z === 2.5) h.shown = true; });
  W.hintZone(299.5, 'Move: <b>WASD</b> or arrows &middot; Jump: <b>Space</b> (twice to double jump) &middot; Hit: <b>F</b> &middot; Power: <b>E</b> &middot; Switch hero: <b>Q</b>', 284);
  W.npc('messenger', 2.2, 0, 294, 0);
  W.cineZone({ z: 298, zMin: 284, lines: [
    { who: 'messenger', text: "Mr. Allan Quatermain? I've come from London. The Queen's government has an urgent request." },
    { who: 'quatermain', text: "I'm retired. Tell the Queen I said hello. Then go home." },
    { who: 'messenger', text: "There's a man called M. He's building a team to stop a war before it starts. He asked for you by name." },
    { who: 'quatermain', text: "Young man, the British Empire has asked me for a great many things. The answer is still no." },
    { narr: "CRASH! Men in clockwork armour come bursting through the shutters." },
    { who: 'messenger', text: "I, er... I don't think they're with me." },
    { who: 'quatermain', text: "Get behind the bar. I'll see to this." }
  ], post: () => { const n = W.npcs.messenger; if (n) { n.pos.set(-4.5, 0, 302.2); n.f.root.rotation.y = 0; } }, goal: "The Phantom's men are attacking the club! Fight them off with your rifle." });
  W.arena({ zIn: 296.5, frontDoor: [0, 284, 6], id: 'kenyaClub', msg: 'Hold the club!',
    waves: [['constable', 'constable'], ['constable', 'rifleman', 'constable']], spawns: [[-4, 287], [4, 287], [0, 286], [-5, 292], [5, 292]] });
  backWall(W, 284, 4, '#ecdcb4', 6);
  // ---------- KENYA: the dusty yard ----------
  W.slab(-12, 284, 12, 241, 0, '#d8b070');
  W.box(-12.5, 0, 262.5, 1, 4, 43, '#b88a50'); W.box(12.5, 0, 262.5, 1, 4, 43, '#b88a50');
  W.hut(-9, 278, 1.6); W.hut(9, 272, 1.8, '#c89a58'); W.hut(-8.5, 258, 2, '#d0a868');
  W.box(8.5, 0, 258, 4, 3.2, 4, '#a88050');
  W.build(4.5, 262, () => W.stairs(6, 260.8, -1, 3, 1, 1.8, '#d0a040'), { value: 300 });
  W.stud(8.5, 3.9, 258, 1000);
  [[-10, 268], [10, 280], [-4, 250], [10.5, 246]].forEach(p => W.tree(p[0], p[1], 0, 'acacia'));
  [[-10.5, 248], [-5, 282]].forEach(p => W.palm(p[0], p[1], 0, 4.5));
  [[-3, 275], [-2.4, 274.2], [5, 266], [-6, 263], [4, 252]].forEach(p => W.breakable('crate', p[0], p[1]));
  [[6, 278], [-5.5, 254], [2.5, 247]].forEach(p => W.breakable('barrel', p[0], p[1]));
  W.breakable('cart', -2, 268, { rot: 0.6 });
  W.studLine(-2, 282, 2, 255, 12); W.studRing(0, 266, 3, 10);
  W.enemy('constable', -3, 270); W.enemy('constable', 4, 268); W.enemy('rifleman', 0, 258); W.enemy('rifleman', -6, 252);
  // the Phantom's barricade: three bullseyes
  W.box(-7.5, 0, 249, 9, 4.6, 1, '#6a4a2a'); W.box(7.5, 0, 249, 9, 4.6, 1, '#6a4a2a'); W.box(0, 3.5, 249, 6, 1.1, 1, '#6a4a2a');
  W.door('kenyaGate', 0, 249, 6, 3.5, { d: 1, style: 'crates', color: '#a0703a', needs: 3 });
  [-6, 0, 6].forEach(x => W.target(x, 4.2, 250.15, 'kenyaGate', { noHint: x !== 0 }));
  W.hintZone(256, 'Shoot all <b>three</b> targets on the barricade with Quatermain\'s rifle (<b>E</b>).', 249);
  W.slab(-7, 249, 7, 240, 0, '#d8b070'); backWall(W, 239.5, 3, '#b88a50');
  W.npc('messenger', 2.5, 0, 243.5, 0, { key: 'messenger2' });
  W.cineZone({ pad: [0, 243.5], needs: 'kenyaGate', lines: [
    { narr: "Smoke rises over the club. The Phantom's men are gone, and so is Quatermain's quiet retirement." },
    { who: 'quatermain', text: "They came all this way to stop me from listening to you. That tells me your M is right to worry." },
    { who: 'messenger', text: "Then you'll come?" },
    { who: 'quatermain', text: "I'll come. But I'm bringing my rifle, and I want a proper cup of tea when I get there." },
    { narr: "Two weeks later. London, in the rain." }
  ], to: [0, 0, 3.6], theme: cfg.theme, post: () => W.removeNpc('messenger2') });
  // ---------- LONDON: M's secret library (meeting the League) ----------
  W.chandelier(0, 3.6, -6.5, false); W.chandelier(0, 3.6, -13, false);
  [[-6.95, -2], [-6.95, -10], [6.95, -9.5]].forEach(p => W.painting(p[0], 2.4, p[1], p[0] > 0 ? -PI / 2 : PI / 2));
  W.wallLamp(-6.9, 2.6, -4, -1); W.wallLamp(6.9, 2.6, -4, 1); W.wallLamp(-6.9, 2.6, -16, -1); W.wallLamp(6.9, 2.6, -16, 1);
  W.cineZone({ z: 20, zMin: -2, pre: () => {
    W.npc('m', 0, 0, -1.2, 0); W.npc('nemo', -2.6, 0, -2.4, 0.4); W.npc('mina', 2.6, 0, -2.4, -0.4);
  }, lines: [
    { who: 'm', cam: [0, 1.5, -1], text: "Mr. Quatermain. Welcome. I am M, and I am very glad you changed your mind." },
    { who: 'm', text: "The Phantom wants a world war, so he can sell weapons to every side. I have gathered a few remarkable people to stop him." },
    { who: 'nemo', text: "Captain Nemo. Some call me a pirate. I prefer 'scientist with a submarine.'" },
    { who: 'mina', text: "Mina Harker. Chemist. I was invited because I once survived a rather famous Transylvanian count." },
    { who: 'm', text: "And our last member is already here. He was caught trying to steal from this very room. Mr. Griffin, if you please?" },
    { narr: "A floating bowler hat and a pair of goggles wave hello. There is nobody under them." },
    { who: 'griffin', text: "Griffin. The Invisible Man. I'm only here because M promised to clear my name." },
    { who: 'm', text: "Your first task: the Phantom's men are robbing the British Museum tonight. Stop them. I will be in touch." },
    { narr: "CRASH! The Phantom's clockwork men come smashing through the walls, and M slips away through a secret door." },
    { who: 'quatermain', text: "Well. That answers whether they knew we were here." }
  ], post: () => { W.removeNpc('m', true); W.removeNpc('nemo'); W.removeNpc('mina'); }, party: ['quatermain', 'nemo', 'mina', 'griffin'],
  goal: "Fight off the Phantom's clockwork men, then chase them to the museum." });
  // ---------- the London street ----------
  car(W, -4.2, -21.5, PI);
  [-27, -36, -45, -54].forEach((z, i) => { const c = X.pick(['#8a1a1a', '#1a5a3a', '#1a3a7a', '#7a5a1a']); W.box(-6.6, 2.8, z, 0.8, 0.12, 3, c, { solid: false }); W.box(6.6, 2.8, z + 2, 0.8, 0.12, 3, c, { solid: false }); });
  W.cineZone({ z: -19, zMin: -26, lines: [
    { who: 'griffin', text: "The thieves went that way. Toward the British Museum." },
    { who: 'nemo', text: "My automobile can't get through all those clockwork policemen. We go on foot." },
    { who: 'mina', text: "Mind the build piles, everyone. Hold <b>B</b> near loose bricks to build something useful." }
  ] });
  W.cineZone({ z: -58, zMin: -64, lines: [
    { narr: "The museum courtyard is guarded by the Phantom's Watcher Eyes. Anyone they can see gets pushed right back out." },
    { who: 'griffin', text: "Eyes on stalks. Charming. Luckily for us, they can't see what isn't there." },
    { who: 'quatermain', text: "Then off you go, Griffin. Press <b>E</b> to vanish and slip past them to the lever." }
  ] });
  W.cineZone({ z: -110.9, zMin: -113, needs: 'vault', lines: [
    { narr: "Behind the vault door, a cart track runs down into the museum's Egyptian Hall." },
    { who: 'mina', text: "Footprints. Lots of them. And they're going clank, clank, clank." },
    { who: 'nemo', text: "An ambush, then. Stay together." }
  ] });
  // the Egyptian hall: torches and banners
  for (let z = -116; z > -146; z -= 7) { W.torch(-6.8, 2.6, z, -1); W.torch(6.8, 2.6, z, 1); }
  [-121, -135].forEach(z => { W.banner(-6.9, 3.6, z, '#2a5aa0', PI / 2); W.banner(6.9, 3.6, z, '#c8962a', -PI / 2); });
  [[-6.95, -92], [-6.95, -104], [6.95, -100]].forEach(p => W.painting(p[0], 2.6, p[1], p[0] > 0 ? -PI / 2 : PI / 2));
  W.rug(0, -98, 3, 16, '#6a1a2a', '#c8962a');
  cfg.start = [0, 0, 300];
  cfg.theme = { sky: '#f0c088', fog: '#f0c088', fogNear: 35, fogFar: 95, hemi: 0.95, hemiSky: '#fff0d0', hemiGround: '#8a6a3a', sun: '#fff0c8', sunI: 1.15 };
});

/* ======================= 2. THE HOUSE OF DORIAN GRAY ======================= */
extend(1, {
  startParty: ['quatermain', 'nemo', 'mina', 'griffin'],
  goal: "Reach Dorian Gray's mansion. The Phantom's men are already in the garden.",
  intro: [
    { narr: "Midnight. Captain Nemo's white automobile rumbles up a foggy London street." },
    { who: 'nemo', text: "Dorian Gray's house is at the end of this road. M says Gray can help us." },
    { who: 'mina', text: "I've met Dorian before. Long ago. He hasn't changed a bit. That's what worries me." },
    { who: 'griffin', text: "Is that smoke coming from his chimney? Because it's coming out of all the windows too." }
  ],
  outro: [
    { narr: "On the riverbank, the League climbs aboard the Nautilus." },
    { who: 'tom', text: "He was after something in your library, Mr. Gray." },
    { who: 'dorian', text: "My notes on a certain Dr. Jekyll. The Phantom wants his formula, the one that turns him into Mr. Hyde." },
    { who: 'quatermain', text: "And Dr. Jekyll is hiding in Paris." },
    { who: 'nemo', text: "Then we sail for France. The Nautilus can be in Paris before breakfast." },
    { who: 'dorian', text: "Splendid. I adore Paris." }
  ]
}, (W, G, cfg) => {
  // ---------- the foggy street ----------
  W.slab(-7, 303, 7, 286, 0, '#4a4a52');
  backWall(W, 303.5, 1.2, '#3a3a46');
  [[303, 295, '#5a4a4a', 9], [295, 286, '#4a4a5a', 11]].forEach(b => { W.box(-10, 0, (b[0] + b[1]) / 2, 6, b[3], b[0] - b[1], b[2]); W.box(10, 0, (b[0] + b[1]) / 2, 6, b[3] - 1, b[0] - b[1], b[2]); });
  [298, 290].forEach(z => { W.lampPost(-6, z); W.lampPost(6, z); });
  car(W, -3.2, 299.5, PI);
  W.breakable('crate', 5, 300); W.breakable('barrel', 5.6, 296); W.breakable('cart', 4, 292, { rot: -0.3 });
  W.studLine(0, 301, 0, 289, 7);
  W.enemy('constable', -2, 293); W.enemy('constable', 3, 290);
  // the garden wall and gate
  W.box(-5, 0, 286, 6, 4, 0.6, '#5a5a60'); W.box(6, 0, 286, 4, 4, 0.6, '#5a5a60');
  W.box(2.5, 0, 286, 2, 4.2, 2, '#6a6a70');
  W.door('gardenGate', -1, 286, 4, 4, { style: 'gate' });
  W.lever(2.5, 286, 'gardenGate', { y: 4.2 });
  const tg = W.hintIcon(2.5, 5.7, 287.5, 'tom'); W.on('gardenGate', () => tg.hide());
  W.cineZone({ z: 291, zMin: 286, pre: () => { W.npc('rifleman', 5.5, 4, 286.2, PI * 0.9, { key: 'sniper' }); W.npc('tom', -5.5, 4, 286.2, 0.6); }, lines: [
    { narr: "On top of the garden wall, a clockwork rifleman takes careful aim at Allan Quatermain..." },
    { narr: "BANG! A young man in a cowboy hat shoots first, and the rifleman clatters into the roses." },
    { who: 'tom', text: "Howdy! Tom Sawyer, American Secret Service. You folks owe me one." },
    { who: 'quatermain', text: "Thank you, Mr. Sawyer. Though I did see him." },
    { who: 'tom', text: "Sure you did, old-timer. I've chased these clockwork fellas all the way from Paris. Mind if I tag along?" },
    { who: 'mina', text: "Can you get that gate open?" },
    { who: 'tom', text: "Ma'am, I can jump higher than a Mississippi frog. Watch this." }
  ], post: () => { W.removeNpc('sniper', true); W.removeNpc('tom'); }, party: ['quatermain', 'tom', 'nemo', 'mina', 'griffin'],
  goal: "Switch to Tom (<b>Q</b>), super jump onto the pillar and pull the gate lever." });
  // ---------- the garden ----------
  W.slab(-12, 286, 12, 255, 0, '#3a6a3a');
  W.box(-12.5, 0, 270.5, 1, 4, 31, '#5a5a60'); W.box(12.5, 0, 270.5, 1, 4, 31, '#5a5a60');
  W.box(-10, 0, 286, 4, 4, 0.6, '#5a5a60'); W.box(10, 0, 286, 4, 4, 0.6, '#5a5a60');
  W.box(0, 0, 279, 1.2, 0.04, 14, '#c8b890', { solid: false, top: false, cast: false });
  [[-6, 279, 6], [6, 279, 6], [-8, 268, 5], [8, 268, 5]].forEach(h => W.box(h[0], 0, h[1], h[2], 1.4, 1.2, '#2a5a2a'));
  W.deco(new T.CylinderGeometry(2, 2.2, 0.7, 20), '#9a9a9a', 0, 0.35, 270);
  W.deco(new T.CylinderGeometry(1.7, 1.7, 0.1, 20), '#5ab8d8', 0, 0.66, 270, 'glow');
  W.deco(new T.CylinderGeometry(0.3, 0.4, 1.8, 10), '#9a9a9a', 0, 1.2, 270);
  W.addSolid(-2, 0, 268, 2, 0.7, 272);
  [[-10, 282], [10, 282], [-10, 260], [10, 260]].forEach(p => W.tree(p[0], p[1]));
  [[-4, 273], [4, 265], [-4, 262]].forEach(p => W.breakable('statue', p[0], p[1]));
  [[-9, 274], [9, 274], [-6, 258], [6, 258], [-2, 283], [2, 283]].forEach(p => W.breakable('plant', p[0], p[1]));
  [[-10.5, 266], [10.5, 266]].forEach(p => W.lampPost(p[0], p[1]));
  W.studRing(0, 270, 3.5, 14); W.studLine(-10, 278, -10, 262, 6); W.studLine(10, 278, 10, 262, 6);
  W.arena({ zIn: 276, id: 'gardenClear', msg: 'The Phantom\'s men are trampling the roses!',
    waves: [['constable', 'constable', 'constable'], ['rifleman', 'brute']], spawns: [[-6, 262], [6, 262], [0, 260], [-9, 270], [9, 270]] });
  // the house front
  W.box(-6, 0, 254.5, 12, 9, 1, '#4a3a3a'); W.box(8, 0, 254.5, 8, 9, 1, '#4a3a3a'); W.box(0, 4.5, 254.5, 4, 4.5, 1, '#4a3a3a');
  for (let x = -10; x <= 10; x += 4) if (Math.abs(x) > 2) { W.deco(new T.BoxGeometry(1.2, 1.6, 0.08), '#ff8a30', x, 6.2, 255.05, 'glow'); W.deco(new T.BoxGeometry(1.2, 1.6, 0.08), '#ff8a30', x, 2.4, 255.05, 'glow'); }
  W.box(0, 0, 255.6, 4, 4.5, 0.4, '#3a2a1a', { solid: false });
  W.door('frontDoor', 0, 254.5, 4, 4.5, { d: 1, style: 'wall', color: '#5a2a1a' });
  W.cineZone({ z: 262, zMin: 255, needs: 'gardenClear', pre: () => W.npc('dorian', 0, 0, 256.6, 0), lines: [
    { narr: "The front door swings open. A young man strolls out of the burning house, brushing a spark off his sleeve." },
    { who: 'dorian', text: "Welcome, welcome. Do mind the flames. They don't bother me, but they will certainly bother you." },
    { who: 'quatermain', text: "Man, your house is on fire!" },
    { who: 'dorian', text: "Dorian Gray. Fire, age, wrinkles: nothing ever touches me. Don't ask why. It's a long story about a painting." },
    { who: 'mina', text: "Hello, Dorian." },
    { who: 'dorian', text: "Mina. As lovely as ever. Come inside, all of you. The Phantom's men are after something in my library." }
  ], to: [0, 0, 2], theme: cfg.theme, post: () => W.removeNpc('dorian'), party: ['dorian', 'tom', 'quatermain', 'nemo', 'mina', 'griffin'],
  goal: "Get through the burning house. Dorian can walk through fire!" });
  // ---------- inside: Mina's secret, and Moran ----------
  W.cineZone({ z: -51, zMin: -56, pre: () => { W.npc('constable', -2, 0, -55, PI, { key: 'c1' }); W.npc('constable', 0.5, 0, -56, PI, { key: 'c2' }); W.npc('constable', 2.5, 0, -54.5, PI, { key: 'c3' }); }, lines: [
    { narr: "In the library, three clockwork men surround Mina Harker." },
    { who: 'tom', text: "Ma'am! Get behind me!" },
    { who: 'mina', text: "That's very sweet, Mr. Sawyer. But stand back." },
    { narr: "Mina's eyes flash red. She bursts into a whirling cloud of bats, and the clockwork men are knocked flat!" },
    { who: 'tom', text: "Did... did she just turn into bats?" },
    { who: 'mina', text: "I did say my story would have to be earned. Hold <b>Jump</b> in the air and I can glide on my wings." }
  ], post: () => { ['c1', 'c2', 'c3'].forEach(k => { const n = W.npcs[k]; if (n) { W.debris(n.pos.clone().setY(1), ['#c39a3c', '#8f6f25'], 10); W.studBurst(n.pos.clone().setY(1), 150); W.removeNpc(k); } }); X.sfx('break'); } });
  W.bossLines = [
    { narr: "In the ballroom, a man with a sniper rifle waits on the balcony. Under the chandeliers, his rifle glints." },
    { who: 'moran', text: "Allan Quatermain. They say you're the finest shot in the Empire. I've always wanted to find out." },
    { who: 'quatermain', text: "Colonel Moran. The Phantom keeps poor company." },
    { who: 'moran', text: "The Phantom pays very well. Now hold still." },
    { who: 'tom', text: "Shoot the chandelier chains when he's standing under one!" }
  ];
  [[-9.05, -80], [-9.05, -92], [9.05, -86]].forEach(p => W.painting(p[0], 3.2, p[1], p[0] > 0 ? -PI / 2 : PI / 2));
  W.chandelier(0, 6.5, -82, true);
  for (let z = -54; z > -70; z -= 5) { W.wallLamp(-6.9, 2.8, z, -1); W.wallLamp(6.9, 2.8, z, 1); }
  // after Moran: to the river
  if (W.exit) { W.root.remove(W.exit.g); W.exit = null; }
  W.cineZone({ pad: [0, -96], needs: 'boss', lines: [
    { who: 'nemo', text: "The Phantom will be in Paris soon. We need something faster than an automobile." },
    { who: 'nemo', text: "Follow me to the river. It is time you met my ship." }
  ], to: [0, 0, 598], theme: { sky: '#8a9ab8', fog: '#a8b4c8', fogNear: 25, fogFar: 80, hemi: 0.85, hemiSky: '#e8eeff', hemiGround: '#4a4a5a', sun: '#ffe8d0', sunI: 0.9 } });
  // ---------- the Thames embankment ----------
  W.slab(-7, 602, 7, 556, 0, '#8a8a90');
  backWall(W, 602.5, 1.2, '#6a6a70'); backWall(W, 555.5, 2, '#6a6a70');
  W.box(-10, 0, 590, 6, 7, 24, '#6a5a4a'); W.box(-10, 0, 566, 6, 9, 20, '#5a4a4a');
  W.box(-10, 7, 590, 6.4, 0.4, 24.4, '#3a3a46', { solid: false }); W.box(-10, 9, 566, 6.4, 0.4, 20.4, '#3a3a46', { solid: false });
  for (let z = 600; z > 556; z -= 2.5) if (Math.abs(z - 566) > 2) W.box(7.2, 0, z, 0.5, 0.8, 0.5, '#5a5a60');
  W.box(7.6, 0, 579, 0.3, 0.3, 46, '#4a4a50', { solid: false });
  const water = W.deco(new T.PlaneGeometry(60, 70), '#3a5a6a', 30, -1.4, 579, 'plain'); water.rotation.x = -PI / 2;
  [596, 586, 576, 562].forEach(z => W.lampPost(6.3, z));
  [[-5, 598], [-5.6, 597], [-5, 584], [4, 580], [-5, 572], [-4.4, 571.2]].forEach(p => W.breakable('crate', p[0], p[1]));
  [[5, 594], [-5, 590], [4.5, 570]].forEach(p => W.breakable('barrel', p[0], p[1]));
  W.studLine(0, 600, 0, 560, 14);
  W.arena({ zIn: 592, id: 'quayClear', msg: 'The Phantom\'s men followed us to the river!',
    waves: [['constable', 'constable', 'rifleman'], ['brute', 'constable']], spawns: [[-3, 580], [3, 580], [0, 576], [-4, 586], [4, 586]] });
  const ship = nautilus(W, 17, -7, 572, PI);
  W.cineZone({ z: 578, zMin: 556, needs: 'quayClear', pre: () => {
    let t = 0; W.updaters.push(dt => { if (t < 1) { t = Math.min(1, t + dt / 3); ship.position.y = -7 + 6.6 * (1 - Math.pow(1 - t, 3)); if (Math.random() < 0.3) W.puff(new T.Vector3(17 + X.rnd(-3, 3), -0.8, 572 + X.rnd(-10, 10)), 0xdff4ff, 1.4, 1); } });
  }, lines: [
    { narr: "The river begins to bubble. Something enormous is rising out of the Thames." },
    { cam: [14, 1.5, 574], narr: "A long steel ship surfaces, covered in fins and spines like a great sea dragon." },
    { who: 'nemo', text: "Ladies and gentlemen: the Nautilus. The finest ship ever built. I should know. I built her." },
    { who: 'tom', text: "Holy smokes. That's a boat?" },
    { who: 'dorian', text: "How very... tasteful." },
    { who: 'nemo', text: "Climb aboard. Next stop: Paris." }
  ], post: () => { W.popIn(() => W.box(10.9, 0, 566, 7, 0.4, 3, '#8a6a4a')); W.trigger('gangway'); } });
  W.exitPad(12, 566, { y: 0.4, needs: 'gangway' });
  cfg.start = [0, 0, 300];
  cfg.theme = { sky: '#141a30', fog: '#232a44', fogNear: 25, fogFar: 80, hemi: 0.8, hemiSky: '#b8c4ff', hemiGround: '#2a3a2a', sun: '#c8d0ff', sunI: 0.8 };
});

/* ======================= 3. THE BEAST OF THE RUE MORGUE ======================= */
extend(2, {
  goal: 'Walk along the Seine and look for signs of the monster.',
  intro: [
    { narr: "Paris, by night. The Nautilus slides silently up the river Seine, past the brand-new Eiffel Tower." },
    { who: 'griffin', text: "The newspapers say a monster has been smashing up the Rue Morgue. The police say it's an escaped gorilla." },
    { who: 'mina', text: "I say it smells of chemicals. It's Mr. Hyde. Which means Dr. Jekyll can't be far away." },
    { who: 'tom', text: "A real live monster? In Paris? Golly." },
    { who: 'quatermain', text: "Careful, everyone. We want the good doctor in one piece. The beast too, if we can manage it." }
  ]
}, (W, G, cfg) => {
  // ---------- the quay beside the Seine ----------
  W.slab(-7, 303, 7, 245, 0, '#9a9080');
  backWall(W, 303.5, 1.2, '#8a8070');
  for (let z = 301; z > 246; z -= 2.5) W.box(-7.2, 0, z, 0.5, 0.9, 0.5, '#7a7060');
  W.box(-7.5, 0.9, 274, 0.4, 0.15, 58, '#6a6050', { solid: false });
  const water = W.deco(new T.PlaneGeometry(40, 80), '#1e3a5a', -27, -1.4, 274, 'plain'); water.rotation.x = -PI / 2;
  nautilus(W, -15, -0.6, 288, 0);
  eiffel(W, -42, 236, 1);
  // cafés and shops along the right
  [[303, 291, '#e8dcc0', 8], [291, 278, '#d8c8a8', 9], [278, 262, '#e0d0b0', 8], [262, 245, '#d0c0a0', 8]].forEach((b, i) => {
    const zc = (b[0] + b[1]) / 2, d = b[0] - b[1];
    W.box(10, 0, zc, 6, b[3], d, b[2]); W.box(10, b[3], zc, 6.4, 0.6, d + 0.2, '#5a6a7a', { solid: false });
    for (let y = 3.6; y < b[3] - 1; y += 2.2) for (let z = b[1] + 1.4; z < b[0] - 1; z += 2.4) { W.deco(new T.BoxGeometry(0.08, 1.1, 0.8), Math.random() < 0.6 ? '#ffd27a' : '#2a2a3a', 6.95, y + 0.55, z, 'glow'); W.deco(new T.BoxGeometry(0.4, 0.15, 0.9), '#3a2a2a', 6.8, y - 0.05, z); }
    const aw = X.pick(['#c82a2a', '#2a6ac8', '#2a8a4a']);
    for (let z = b[1] + 0.5; z < b[0] - 0.5; z += 1) W.deco(new T.BoxGeometry(1.4, 0.1, 0.5), (Math.round(z) % 2) ? aw : '#f4f0e8', 6.3, 2.8, z).rotation.z = -0.35;
  });
  W.bunting(-7, 7, 6, 296); W.bunting(-7, 7, 6, 270); W.bunting(-7, 7, 6, 252);
  [[3, 299], [4.5, 294], [3, 284], [4.5, 280]].forEach(p => { W.breakable('table', p[0], p[1], { color: '#ececec' }); W.breakable('chair', p[0] + 1, p[1], { rot: -PI / 2, color: '#2a4a8a' }); });
  [[-5.5, 290], [-5.5, 286], [-5.5, 266]].forEach(p => W.breakable('crate', p[0], p[1], { color: '#2a6a3a' }));
  [296, 284, 272, 258].forEach(z => W.lampPost(-6.3, z));
  W.breakable('cart', 3, 266, { color: '#8a2a2a' }); W.breakable('plant', 6, 301); W.breakable('plant', 6, 276); W.breakable('barrel', 5.5, 250);
  W.studLine(0, 300, 0, 248, 16);
  W.enemy('constable', -2, 287); W.enemy('constable', 2, 281);
  W.arena({ zIn: 274, frontDoor: [0, 259.5, 14], id: 'quaiClear', msg: 'The Phantom is hunting Hyde too!',
    waves: [['constable', 'rifleman', 'constable'], ['rifleman', 'constable', 'rifleman', 'constable']], spawns: [[-4, 264], [4, 264], [0, 262], [-3, 268], [3, 268]] });
  W.cineZone({ z: 298, zMin: 290, lines: [
    { who: 'nemo', text: "Stay close to the river. The Phantom's men are searching for Hyde as well." },
    { who: 'griffin', text: "Wonderful. Two kinds of trouble for the price of one." }
  ] });
  W.cineZone({ z: 255, zMin: 245, needs: 'quaiClear', pre: () => W.npc('hyde', 9, 8, 250, -PI / 2), lines: [
    { cam: [8, 8.5, 250], narr: "ROOOAR! On the rooftops above the cafés, an enormous shape howls at the moon." },
    { who: 'mina', text: "There! That's him. That's Hyde." },
    { who: 'tom', text: "He's the size of a barn!" },
    { who: 'quatermain', text: "After him! Up through the Rue Morgue!" }
  ], post: () => leap(W, 'hyde', [[4, 8.6, 244], [-2, 9, 236], [-8, 9, 226]]), to: [0, 0, 2], goal: 'Follow the monster across the rooftops of Paris.' });
  // ---------- inside the Rue Morgue part of the level ----------
  eiffel(W, -46, -58, 1);
  W.bunting(-7, 7, 6.5, -5); W.lampPost(-6.2, -12); W.lampPost(6.2, -20);
  W.cineZone({ z: -37, zMin: -42, pre: () => W.npc('hyde', 0, 4, -70, 0), lines: [
    { cam: [0, 5, -66], narr: "Across the rooftops, Hyde turns and roars, then bounds away into the dark." },
    { who: 'griffin', text: "He's heading for the morgue courtyard." },
    { who: 'mina', text: "Then so are we. I'll take the long jump. You find a way across." }
  ], post: () => leap(W, 'hyde', [[-3, 4, -78], [0, 6, -88], [4, 6, -98]]) });
  W.cineZone({ z: -73, zMin: -78, lines: [
    { narr: "The Rue Morgue courtyard. Smashed doors. Bent railings. Footprints the size of dinner plates." },
    { who: 'quatermain', text: "Big claws. Bigger temper. He went in through that gate." },
    { who: 'tom', text: "There's a target above the gate. Your department, Mr. Quatermain." }
  ] });
  W.bossLines = [
    { narr: "In the moonlit square, Mr. Hyde turns to face the League." },
    { who: 'quatermain', text: "Dr. Jekyll! We know you're in there. We only want to talk." },
    { who: 'hyde', text: "JEKYLL ISN'T HOME! HYDE IS HOME! HYDE IS ALWAYS HOME!" },
    { who: 'mina', text: "Then we'll wait for the doctor. Make him charge into the pillars!" }
  ];
  cfg.start = [0, 0, 300];
});

/* ======================= 4. THE NAUTILUS SAILS TO VENICE ======================= */
extend(3, {
  goal: 'Explore the Nautilus on the way to Venice.',
  intro: [
    { narr: "The Nautilus races beneath the sea toward Venice, where the world's leaders will soon meet to talk about peace." },
    { who: 'nemo', text: "Welcome aboard. Please don't touch the organ. Or the engines. Or the shark tank." },
    { who: 'jekyll', text: "Shark tank?" },
    { who: 'dorian', text: "What a marvellous ship. I'd love a look around. Purely out of curiosity, of course." }
  ]
}, (W, G, cfg) => {
  // ---------- the Nautilus: corridor ----------
  W.slab(-3.5, 303, 3.5, 286, 0, '#5a4a3a');
  hall(W, 303, 286, 3.5, '#4a5a5a', '#c8962a', { x: 4, lamps: true, step: 5 });
  W.box(0, 0, 303.5, 8, 1.2, 1, '#4a5a5a');
  W.rug(0, 294.5, 2, 15, '#6a1a2a', '#c8962a');
  for (let z = 300; z > 288; z -= 4) [-1, 1].forEach(s => { W.deco(new T.CylinderGeometry(0.45, 0.45, 0.1, 18), '#7ad8ff', s * 3.45, 2, z, 'glow').rotation.z = PI / 2; W.deco(new T.TorusGeometry(0.5, 0.08, 6, 18), '#c8962a', s * 3.42, 2, z).rotation.y = PI / 2; });
  W.npc('sailor', -2.2, 0, 291, PI / 2, { key: 'sailor1' });
  W.breakable('barrel', 2.6, 301); W.breakable('crate', -2.6, 299); W.studLine(0, 301, 0, 288, 7);
  // ---------- the grand salon ----------
  W.slab(-8, 286, 8, 267, 0, '#4a3020');
  hall(W, 286, 267, 4.5, '#3a2a1a', '#c8962a', { x: 8.5, lamps: true });
  W.box(-6, 0, 286, 4, 4.5, 1, '#3a2a1a'); W.box(6, 0, 286, 4, 4.5, 1, '#3a2a1a');
  W.organ(0, 270, 0);
  W.addSolid(-1.5, 0, 269.4, 1.5, 1.2, 270.6);
  W.rug(0, 278, 6, 9, '#2a3a6a', '#c8962a');
  W.chandelier(0, 4.4, 278, true);
  [-7.95, 7.95].forEach(x => { W.deco(new T.CylinderGeometry(1.6, 1.6, 0.1, 24), '#1a6a9a', x, 2.4, 281, 'glow').rotation.z = PI / 2; W.deco(new T.TorusGeometry(1.65, 0.15, 8, 24), '#c8962a', x, 2.4, 281).rotation.y = PI / 2; });
  const fish = W.deco(new T.ConeGeometry(0.2, 0.6, 5), '#ffb030', -7.85, 2.4, 281, 'glow'); W.updaters.push(() => { const t = performance.now() / 900; fish.position.set(-7.85, 2.4 + Math.sin(t * 1.3) * 0.8, 281 + Math.cos(t) * 1); });
  [[-7.3, 274], [7.3, 274]].forEach(p => W.breakable('shelf', p[0], p[1], { rot: p[0] < 0 ? PI / 2 : -PI / 2 }));
  [[-4, 282], [4, 282]].forEach(p => { W.breakable('table', p[0], p[1]); W.breakable('chair', p[0], p[1] + 1.1, { rot: PI, color: '#6a1a2a' }); });
  W.breakable('painting', -7.85, 284, { rot: PI / 2, color: '#2a4a6a' }); W.breakable('painting', 7.85, 284, { rot: -PI / 2, color: '#6a3a2a' });
  W.studRing(0, 278, 2.4, 10);
  // the bombs
  let bombs = 0;
  const bomb = (x, z) => W.breakable('bomb', x, z, { onBreak: () => { bombs++; X.sfx('ding'); G.message(`Bomb defused! <b>${bombs} / 3</b>`, 2.2); W.trigger('bombs'); } });
  W.cineZone({ z: 283, zMin: 268, pre: () => { X.sfx('boom'); G.shake = 0.8; }, lines: [
    { narr: "BOOM! The whole ship lurches. Water sprays from a burst pipe." },
    { who: 'nemo', text: "An explosion! Somebody has smuggled bombs aboard my ship." },
    { who: 'quatermain', text: "Then there may be more. Search everywhere and smash the fuses before they go off!" },
    { who: 'dorian', text: "Bombs? On a ship full of heroes? Whoever could have done such a thing?" },
    { who: 'mina', text: "Whoever indeed." }
  ], post: () => { bomb(-5.5, 270); bomb(6.5, 284.5); bomb(5.5, 276); }, goal: 'Find and smash <b>3 bombs</b> before they go off!' });
  // ---------- the engine room ----------
  W.box(-5, 0, 267, 6, 4.5, 1, '#3a2a1a'); W.box(5, 0, 267, 6, 4.5, 1, '#3a2a1a');
  W.door('bombs', 0, 267, 4, 3.5, { d: 1, style: 'vault', color: '#6a6a70', needs: 3 });
  W.slab(-8, 267, 8, 246, 0, '#3a3a40');
  hall(W, 267, 246, 4.5, '#4a4a52', '#8a7a5a', { x: 8.5 });
  W.box(-6, 0, 251, 3, 4, 4, '#6a4a3a'); W.box(6, 0, 251, 3, 4, 4, '#6a4a3a');
  [-6, 6].forEach(x => { W.deco(new T.CylinderGeometry(1, 1, 3, 14), '#8a6a3a', x, 2, 258); W.deco(new T.CylinderGeometry(0.3, 0.3, 0.1, 10), '#ff8a30', x, 2.5, 259.02, 'glow').rotation.x = PI / 2; W.addSolid(x - 1, 0, 257, x + 1, 3, 259); });
  [[-3, 263], [3, 263], [0, 255]].forEach((p, i) => { const gear = W.deco(new T.CylinderGeometry(1.2, 1.2, 0.3, 12), '#d4a017', p[0], 3.4, p[1]); gear.rotation.x = PI / 2; W.updaters.push(dt => { gear.rotation.y += dt * (i % 2 ? 1.5 : -1.5); }); });
  for (let z = 266; z > 248; z -= 3) W.deco(new T.CylinderGeometry(0.15, 0.15, 3, 8), '#8a8a90', -7.8, 3.6, z).rotation.x = PI / 2;
  W.npc('sailor', 3, 0, 264, PI, { key: 'sailor2' });
  [[-4, 265], [4, 260], [-5, 254]].forEach(p => W.breakable('gearbox', p[0], p[1]));
  W.studLine(-2, 265, -2, 250, 6); W.studLine(2, 265, 2, 250, 6);
  W.cracked(0, 0, 246.5, 16, 4.5, 1, { value: 600, id: 'hatchJam' });
  W.cineZone({ z: 264, zMin: 247, needs: 'bombs', lines: [
    { who: 'nemo', text: "All three bombs are safe. But the blast has jammed the hatch to the upper deck." },
    { who: 'jekyll', text: "Oh dear. This sounds like a job for... my other half." },
    { who: 'tom', text: "You mean the big green fella?" },
    { who: 'jekyll', text: "Mr. Hyde. Switch to me, press <b>E</b> to drink the formula, and smash that cracked wall. Just this once." }
  ] });
  W.slab(-4, 246, 4, 240, 0, '#3a3a40'); backWall(W, 239.5, 3, '#4a4a52'); W.box(-4.5, 0, 243, 1, 3, 6, '#4a4a52'); W.box(4.5, 0, 243, 1, 3, 6, '#4a4a52');
  W.cineZone({ pad: [0, 242.5], needs: 'hatchJam', lines: [
    { narr: "Up on deck, the evening sun sparkles on the lagoon. Venice is in sight." },
    { who: 'nemo', text: "The Phantom's bombs are hidden along the canals. If they go off, the city will fall into the sea." },
    { who: 'mina', text: "Leave the long jumps to me. I have wings, remember?" },
    { who: 'jekyll', text: "Er, where is Mr. Griffin?" },
    { who: 'quatermain', text: "Probably standing right next to you. Come on." }
  ], to: [0, 0, 2], theme: cfg.theme, goal: "Fight along the canals and stop the Phantom's men before Venice sinks." });
  // ---------- Venice ----------
  [[9.5, -4, 0.2], [9.5, -18, -0.1], [-9.5, -38, 0.1], [9.5, -40, 0], [9.5, -62, 0.15]].forEach(g => W.gondola(g[0], g[1], g[2]));
  W.archFacade(-7, 4.5, -10, 6, '#c8784a', -1); W.archFacade(-7, -14, -26, 6, '#d8a868', -1); W.archFacade(-7, -50, -76, 6, '#c86a5a', -1);
  campanile(W, -22, -60);
  cathedral(W, 24, -112);
  W.bunting(-7, 7, 5.5, -10); W.bunting(-7, 7, 5.5, -60);
  [-2, -20, -55, -70].forEach(z => W.lampPost(6.4, z));
  // the dominoes
  const dom = [];
  for (let i = 0; i < 7; i++) dom.push(W.fallingBuilding(18 + (i % 2) * 2, -36 - i * 6.5, 4, 11 + (i % 3) * 2, 5, X.pick(['#d8a868', '#c8784a', '#e8c8a0', '#c86a5a', '#b8a080']), 1, i * 0.45));
  W.cineZone({ z: -28, zMin: -33, pre: () => dom.forEach(d => d.go()), lines: [
    { cam: [12, 4, -50], narr: "BOOM! Across the canal, the Phantom's bombs go off. One building tips over into the next, and the next, like a row of dominoes!" },
    { who: 'nemo', text: "He's knocking down the city to clear a path to the cathedral, where the leaders are meeting." },
    { who: 'quatermain', text: "Then we'd better be quicker than a domino." },
    { who: 'mina', text: "The pier is broken. I'll glide across and find a way to lower that plank." }
  ] });
  W.bossLines = [
    { narr: "Beneath the Nautilus, something huge begins to stir." },
    { who: 'tom', text: "Please be a fish. Please be a fish." },
    { narr: "Out of the lagoon rise five gigantic brass tentacles." },
    { who: 'nemo', text: "The Phantom's clockwork sea-beast! When a tentacle slams down and gets stuck, hit it!" }
  ];
  cfg.start = [0, 0, 300];
  // the hatch scene above keeps the Venice theme; the level now starts inside the ship
  cfg.theme = { sky: '#1a3a4a', fog: '#1a3a4a', fogNear: 25, fogFar: 70, hemi: 0.85, hemiSky: '#c8e8ff', hemiGround: '#2a2a2a', sun: '#ffe8c8', sunI: 0.7 };
});

/* ======================= 5. THE FORTRESS IN THE ICE ======================= */
extend(4, {
  startParty: ['quatermain', 'nemo', 'mina', 'jekyll', 'tom'],
  goal: "Climb the frozen pass and find Griffin's signal.",
  intro: [
    { narr: "Griffin's signal leads the League far to the north. The Nautilus breaks through the ice beneath the frozen mountains of Mongolia." },
    { who: 'tom', text: "Brrr! Mr. Quatermain, is it always this cold in Mongolia?" },
    { who: 'quatermain', text: "Only on the days when you've forgotten your gloves." },
    { who: 'nemo', text: "The signal came from up the mountain pass. Griffin must be close." }
  ],
  outro: [
    { narr: "The Clockwork Colossus topples over with the loudest CLANG ever heard in the mountains." },
    { narr: "Out of the wreckage crawls Professor Moriarty, his top hat badly dented." },
    { who: 'moriarty', text: "Impossible! A hunter, a captain, a scientist, an invisible man, a doctor with a temper, and... an American?" },
    { who: 'tom', text: "Howdy." },
    { who: 'quatermain', text: "We're the League, Professor. And you are under arrest." },
    { who: 'jekyll', text: "The monster formula is destroyed. Even Hyde is pleased. He smashed it himself." },
    { narr: "The freed scientists head home to their families. The world's leaders never find out how close they came to war." },
    { who: 'griffin', text: "So what now? Back to London?" },
    { who: 'quatermain', text: "Tea first. Then wherever the League is needed next." }
  ]
}, (W, G, cfg) => {
  // ---------- the frozen pass ----------
  W.slab(-8, 303, 8, 245, 0, '#e4ecf2');
  backWall(W, 303.5, 1.2, '#bfd4e4');
  rockWall(W, 303, 245, -1); rockWall(W, 303, 245, 1);
  nautilus(W, 0, -1.6, 318, PI);
  const ice = W.deco(new T.PlaneGeometry(40, 30), '#bfe0f0', 0, -0.95, 318, 'plain'); ice.rotation.x = -PI / 2;
  [[-6, 296], [6, 288], [-6.5, 278], [6.5, 262], [-6, 252], [5.5, 300]].forEach(p => W.tree(p[0], p[1], 0, 'pine'));
  [[-3, 292], [3, 284], [-4, 270], [4, 266], [-2, 258], [3, 250]].forEach(p => W.breakable('ice', p[0], p[1]));
  [[4.5, 296], [-4.5, 283]].forEach(p => W.breakable('crate', p[0], p[1], { color: '#7a6a5a' }));
  W.studLine(0, 300, 0, 247, 16);
  W.enemy('rifleman', 3, 280); W.enemy('constable', -2, 276); W.enemy('constable', 2, 262); W.enemy('rifleman', -3, 256);
  W.cineZone({ z: 272, zMin: 264, pre: () => W.npc('griffin', 0, 0, 268, 0), lines: [
    { narr: "A floating scarf waves at them from behind a snowdrift." },
    { who: 'griffin', text: "There you are! I've been freezing my bandages off for days." },
    { who: 'griffin', text: "I followed Dorian all the way here. The Phantom has a factory inside the mountain, and he's kidnapped scientists to work in it." },
    { who: 'mina', text: "He's using them to build his clockwork army." },
    { who: 'griffin', text: "And he's built something big. Very big. You'll see." },
    { who: 'quatermain', text: "Good work, Griffin. The League is together again. Let's go and spoil the Professor's plans." }
  ], post: () => W.removeNpc('griffin'), party: ['quatermain', 'nemo', 'mina', 'griffin', 'jekyll', 'tom'] });
  W.box(-5, 0, 244.5, 6, 5, 1, '#6a6a7a'); W.box(5, 0, 244.5, 6, 5, 1, '#6a6a7a');
  W.cineZone({ z: 246.5, zMin: 240, lines: [
    { narr: "At the top of the pass, the Phantom's fortress glitters inside a mountain of ice. Somewhere deep inside, something is ticking." }
  ], to: [0, 0, 2], goal: "Break into the Phantom's ice fortress. Every hero will be needed." });
  // ---------- the prisoners ----------
  const freed = [0];
  const cage = (x, z) => W.breakable('cage', x, z, { onBreak: () => {
    freed[0]++; const n = W.npc('prisoner', x, 0, z, 0, { key: 'pris' + freed[0] }); n.anim = { cheer: true };
    G.message(`Prisoner freed! <b>${freed[0]} / 3</b>`, 2.4);
    if (freed[0] === 3) { W.studBurst(new T.Vector3(x, 1, z), 1500); G.message('All the prisoners are free! <b>+1,500 studs</b>', 3); }
  } });
  cage(-5, -86.3); cage(5.5, -90.5); cage(-5.5, -100.5);
  W.cineZone({ z: -86, zMin: -89, lines: [
    { narr: "Cages! Inside are the scientists the Phantom kidnapped and forced to build his machines." },
    { who: 'mina', text: "Hit the cages to set them free. Every one." }
  ] });
  for (let z = -70; z > -104; z -= 6) { W.torch(-6.8, 3, z, -1); W.torch(6.8, 3, z, 1); }
  // ---------- Dorian's gallery (after the last door) ----------
  W.cineZone({ z: -104.7, zMin: -107, needs: 'finalDoor', lines: [
    { narr: "Past the last door, a side passage leads to a long gallery full of stolen art." }
  ], to: [0, 0, 598], theme: { sky: '#1a1420', fog: '#2a1a24', fogNear: 25, fogFar: 70, hemi: 0.85, hemiSky: '#ffd8c0', hemiGround: '#3a2020', sun: '#ffd8b0', sunI: 0.8 } });
  W.slab(-8, 602, 8, 560, 0, '#3a2418');
  hall(W, 602, 560, 6, '#4a2a3a', '#c8962a', { x: 8.5, lamps: true });
  backWall(W, 602.5, 1.2, '#4a2a3a'); backWall(W, 559.5, 6, '#4a2a3a');
  W.rug(0, 581, 4, 36, '#6a1a2a', '#c8962a');
  for (let z = 596; z > 564; z -= 6) { W.painting(-7.95, 3, z, PI / 2); W.painting(7.95, 3, z - 3, -PI / 2); }
  W.chandelier(0, 5.4, 588, true); W.chandelier(0, 5.4, 572, false);
  [[-5, 594], [5, 590], [-5, 576], [5, 570]].forEach(p => W.breakable('statue', p[0], p[1]));
  [[-6, 584], [6, 580]].forEach(p => W.breakable('case', p[0], p[1], { color: '#d02a2a' }));
  W.studLine(0, 598, 0, 586, 6);
  W.npc('dorian', 0, 0, 566, 0); faceParty(W, 'dorian');
  W.cineZone({ z: 595, zMin: 586, lines: [
    { who: 'dorian', cam: [0, 1.5, 566], text: "Ah, the League. You're just in time to watch me leave with the Professor's money." },
    { who: 'quatermain', text: "You betrayed us, Gray." },
    { who: 'dorian', text: "Nothing personal, old sport. Nothing can hurt me, you see. Not swords, not bullets, not time. Do try, though." },
    { who: 'mina', text: "Nothing can hurt you. But I know something that can. Keep him busy, everyone." }
  ], goal: "Dorian can't be hurt! Beat his guards while Mina finds his secret." });
  W.arena({ zIn: 585, id: 'dorianGuards', msg: "Dorian's guards attack!",
    waves: [['constable', 'constable', 'rifleman'], ['brute', 'constable', 'rifleman']], spawns: [[-4, 574], [4, 574], [0, 570], [-5, 580], [5, 580]],
    onClear: () => { W.popIn(() => W.build(0, 578, () => {
      const g = new T.Group(); g.position.set(0, 0, 575); W.root.add(g);
      const legs = new T.Mesh(new T.BoxGeometry(0.15, 2.2, 0.15), X.mat('#5a3a1a')); legs.position.set(0, 1.1, -0.4); g.add(legs);
      const fr = new T.Mesh(new T.BoxGeometry(2, 2.6, 0.15), X.mat('#c8962a', 'shiny')); fr.position.set(0, 2.6, 0); fr.rotation.x = -0.1; g.add(fr);
      const pic = new T.Mesh(new T.PlaneGeometry(1.7, 2.3), new T.MeshLambertMaterial({ map: X.portraitTex.oldDorian })); pic.position.set(0, 2.6, 0.09); pic.rotation.x = -0.1; g.add(pic);
      W.trigger('portrait');
    }, { value: 500 })); G.message('Build the hidden portrait! Hold <b>B</b>.', 3.5); } });
  W.cineZone({ z: 610, zMin: 556, needs: 'portrait', lines: [
    { narr: "The pieces snap together into a painting: Dorian Gray, as he truly is. Very, very old." },
    { who: 'mina', text: "Dorian. Look at your portrait." },
    { who: 'dorian', text: "No... put it away... don't make me look at it!" },
    { narr: "Every year that Dorian never lived arrives all at once." }
  ], post: () => {
    const n = W.npcs.dorian; if (!n) return;
    const p = n.pos.clone(); W.removeNpc('dorian');
    const o = W.npc('oldDorian', p.x, 0, p.z, 0); o.lock = true;
    let t = 0; W.updaters.push(dt => { if (!W.npcs.oldDorian) return; t += dt; o.f.root.scale.setScalar(Math.max(0.05, 1 - Math.max(0, t - 1.2) * 0.8)); if (t > 2.4) { W.removeNpc('oldDorian', true); W.puff(new T.Vector3(p.x, 0.6, p.z), 0x9a9a9a, 2, 1.5); X.sfx('break'); W.trigger('dorian'); } });
  } });
  W.cineZone({ pad: [0, 564], needs: 'dorian', lines: [
    { who: 'mina', text: "Goodbye, Dorian." },
    { who: 'quatermain', text: "Come on. The Phantom is waiting, and so is whatever he's built." }
  ], to: [0, 0, -103.4], theme: cfg.theme });
  W.bossLines = [
    { narr: "In the great hall, a giant brass Colossus stands up with a hiss of steam. Inside the glass dome on its chest sits a gentleman in a grey suit." },
    { who: 'm', text: "Bravo, League! You did everything I hoped you would." },
    { who: 'quatermain', text: "M? You're the Phantom?" },
    { who: 'm', text: "I gathered you so I could steal your gifts: Nemo's science, Jekyll's formula, Mina's blood, Griffin's invisibility. Dorian collected them all for me." },
    { who: 'moriarty', text: "My real name is Professor James Moriarty. And now, I shall sell my monsters to every nation on Earth!" },
    { who: 'tom', text: "Not if we bust your big tin can first!" },
    { who: 'nemo', text: "Shoot the gears on its back. Then hook its leg and bring it down!" }
  ];
  cfg.start = [0, 0, 300];
});

})(window.XB);

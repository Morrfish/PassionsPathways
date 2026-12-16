/* Extraordinary Bricks: the five story levels. Each level runs from z=0 toward negative z. */
(function (X) {
'use strict';
const T = THREE;
const PI = Math.PI;
X.LEVELS = [];
const L = X.LEVELS;

/* ---------- shared builders ---------- */
function windows(W, x, zc, d, h, face) {
  for (let y = 1.6; y < h - 0.8; y += 2.2) for (let z = zc - d / 2 + 1.2; z < zc + d / 2 - 0.8; z += 2.4) {
    W.deco(new T.BoxGeometry(0.08, 1.1, 0.8), Math.random() < 0.6 ? '#ffd27a' : '#2a2a3a', face, y + 0.55, z, 'glow');
  }
}
function building(W, x, z1, z2, w, h, color, roof) {
  const d = Math.abs(z1 - z2), zc = (z1 + z2) / 2;
  W.box(x, 0, zc, w, h, d, color);
  W.box(x, h, zc, w + 0.4, 0.4, d + 0.2, roof || '#3a3a46', { solid: false });
  windows(W, x, zc, d, h, x > 0 ? x - w / 2 - 0.05 : x + w / 2 + 0.05);
}
function sideWalls(W, z1, z2, h, color, x) {
  x = x || 7.5;
  const d = Math.abs(z1 - z2), zc = (z1 + z2) / 2;
  W.box(-x, 0, zc, 1, h, d, color); W.box(x, 0, zc, 1, h, d, color);
}
function skyline(W, z1, z2, colors) {
  for (let z = z1; z > z2; z -= 7) [-1, 1].forEach(s => {
    const h = 8 + Math.random() * 10, w = 6 + Math.random() * 4;
    W.box(s * (14 + Math.random() * 4), 0, z - 3, w, h, 6, X.pick(colors), { solid: false, cast: false });
  });
}
function hideWhenGot(W, hint, art) { W.updaters.push(() => { if (art.got && hint.on) hint.hide(); }); }
function bossZone(W, z, back, make) {
  let started = false;
  const door = back ? W.door(null, back[0], back[1], back[2], 3.5, { open: true, y: back[3] || 0, color: '#3a3a3a' }) : null;
  W.updaters.push((dt, p) => {
    if (started || p.pos.z > z || p.pos.z < z - 40) return;
    started = true;
    if (door) door.closeDoor();
    // a story scene can play first (set W.bossLines from the level's story extras)
    const go = () => X.G.startBoss(make());
    if (W.bossLines && !X.G.free) X.G.cine(W.bossLines.map(x => Object.assign({}, x)), go); else go();
  });
}

/* =========================== LEVEL 1 =========================== */
L.push({
  name: 'The League Assembles', place: 'London, 1899', party: ['quatermain', 'griffin', 'nemo', 'mina'], joins: [],
  artifacts: ["Quatermain's Second-Best Teacup", "The Mummy's Monocle", 'A Very Small Big Ben'],
  goal: "Fight off the Phantom's clockwork men, then chase them to the museum.",
  intro: [
    { narr: "London, 1899. A masked villain called the Phantom has robbed the Bank of England using a giant iron tank." },
    { narr: "In Kenya, a man from the Ministry asks old Allan Quatermain for help. Quatermain says no. Then the Phantom's men attack his club, and he changes his mind." },
    { narr: "Now, in a secret room of the Explorers' Club in London, a mysterious gentleman known only as M has gathered a very unusual team." },
    { who: 'quatermain', text: "I came a very long way, M. I hope this is worth more than a cup of tea." },
    { who: 'nemo', text: "Captain Nemo, of the Nautilus. I go where the sea goes, and the sea goes everywhere." },
    { who: 'mina', text: "Mina Harker. I'm a scientist. The rest of my story, you'll have to earn." },
    { who: 'griffin', text: "And I'm Griffin. You can't see me, but I'm waving." },
    { who: 'quatermain', text: "M says the Phantom wants to start a war between the great nations. With clockwork soldiers, no less." },
    { narr: "CRASH! The Phantom's clockwork men come smashing through the walls." },
    { who: 'griffin', text: "Well. That answers whether they knew we were here." }
  ],
  outro: [
    { narr: "In the museum vault, the thieves' crates are empty. They have taken the plans for a terrible new weapon." },
    { who: 'mina', text: "They left the Phantom's mark behind. And an address: the house of a Mr. Dorian Gray." },
    { who: 'nemo', text: "M told us Gray could help us. A man who has collected art for a very, very long time." },
    { who: 'quatermain', text: "Then we pay Mr. Gray a visit. Politely, if possible." },
    { who: 'griffin', text: "And if not?" },
    { who: 'quatermain', text: "Then a little less politely." }
  ],
  build(W) {
    // --- the Explorers' Club ---
    W.slab(-7, 5, 7, -18, 0, '#6b4423');
    sideWalls(W, 5, -18, 4, '#5a1e2a');
    W.box(0, 0, 5.5, 16, 1.2, 1, '#5a1e2a');
    W.box(0, 0, -6, 6, 0.04, 9, '#8a2a2a', { solid: false, top: false, cast: false });
    W.box(-6.5, 0, -7, 1, 2.6, 3, '#6a6a6a');
    W.deco(new T.BoxGeometry(0.2, 1, 1.6), '#ff8a20', -5.95, 0.6, -7, 'glow');
    const fire = new T.PointLight(0xff9040, 1.2, 9); fire.position.set(-5, 1.2, -7); W.root.add(fire);
    W.breakable('chair', -3, -3, { rot: 0.4 }); W.breakable('chair', 3, -3, { rot: -0.4 }); W.breakable('table', 0, -3);
    W.breakable('chair', -3, -10, { rot: PI - 0.4 }); W.breakable('chair', 3, -10, { rot: PI + 0.4 }); W.breakable('table', 0, -10);
    W.breakable('shelf', -6.3, -14, { rot: PI / 2 }); W.breakable('shelf', 6.3, -14, { rot: -PI / 2 }); W.breakable('shelf', 6.3, -5, { rot: -PI / 2 });
    W.breakable('plant', -6, 2); W.breakable('plant', 6, 2); W.breakable('urn', 6, -10, { color: '#3a6a9a' });
    W.studLine(-2, 1, 2, 1, 5); W.studRing(0, -6.5, 2, 10);
    W.hintZone(2.5, 'Move: <b>WASD</b> or arrows &middot; Jump: <b>Space</b> (twice to double jump) &middot; Hit: <b>F</b> &middot; Power: <b>E</b> &middot; Switch hero: <b>Q</b>');
    W.arena({ zIn: 3, waves: [['constable', 'constable'], ['constable', 'constable', 'constable']], spawns: [[-4, -14], [4, -14], [0, -15], [-2, -12], [2, -12]], id: 'clubWall', msg: 'Clockwork constables! Hit them with <b>F</b>!' });
    W.door('clubWall', 0, -18.5, 14, 4, { d: 1, style: 'wall', color: '#5a1e2a' });
    W.checkpoint(4);
    // --- the street ---
    W.slab(-7, -18, 7, -57, 0, '#4a4a52');
    W.box(-6, 0, -37.5, 2, 0.2, 39, '#8a8a8a', { cast: false }); W.box(6, 0, -37.5, 2, 0.2, 39, '#8a8a8a', { cast: false });
    [[-18, -27, '#6a4a3a', 8], [-27, -35, '#4a4a5a', 11], [-35, -45, '#7a5a3a', 7], [-45, -57, '#5a3a3a', 9]].forEach(b => building(W, -10, b[0], b[1], 6, b[3], b[2]));
    [[-18, -29, '#5a5a6a', 10], [-29, -38, '#7a4a3a', 7], [-38, -47, '#4a5a4a', 12], [-47, -57, '#6a5a4a', 8]].forEach(b => building(W, 10, b[0], b[1], 6, b[3], b[2]));
    skyline(W, -18, -60, ['#3a3a4a', '#4a3a3a', '#3a4a4a']);
    [-22, -31, -40, -49].forEach(z => { W.breakable('lamp', -6.2, z, { y: 0.2 }); W.breakable('lamp', 6.2, z, { y: 0.2 }); });
    W.breakable('cart', -3, -36, { rot: 0.3 });
    W.breakable('barrel', -5, -44, { y: 0.2 }); W.breakable('barrel', -4.2, -44.8, { y: 0.2 }); W.breakable('crate', 5, -45, { y: 0.2 });
    W.studLine(0, -20, 0, -50, 12);
    W.enemy('constable', -2, -28); W.enemy('constable', 3, -33); W.enemy('rifleman', 0, -46); W.enemy('constable', -4, -48);
    W.box(4.8, 0.2, -33.5, 3, 3.4, 2.6, '#2a5a3a');
    W.box(4.8, 3.6, -33.5, 3.4, 0.3, 3, '#d8d0b0', { solid: false });
    W.build(1.8, -27.5, () => W.stairs(4.8, -29.2, -1, 4, 0.9, 2.2, '#c8a040'), { value: 400 });
    W.artifact(4.8, 3.6, -33.5, 0);
    // the high wall with Tom's lever
    W.box(-3.5, 0, -56.5, 7, 6, 1, '#6a5a4a'); W.box(5.5, 0, -56.5, 3, 6, 1, '#6a5a4a'); W.box(2, 4, -56.5, 4, 2, 1, '#6a5a4a');
    W.door('streetGate', 2, -56.5, 4, 4, { d: 1, style: 'gate' });
    W.box(-5, 0, -53.5, 4, 4.2, 5, '#5a4a3a');
    W.ring(2, 3.1, -55.85, 'streetGate');
    W.studLine(-6.2, -52, -3.8, -52, 3, 4.2, 100);
    W.checkpoint(-20);
    // --- the museum courtyard: Watcher Eyes ---
    W.slab(-7, -57, 7, -86, 0, '#d8d2c4');
    sideWalls(W, -57, -86, 6, '#a89a80');
    W.breakable('statue', -5, -59); W.breakable('statue', 5, -59); W.breakable('urn', -2.8, -60); W.breakable('urn', 2.8, -60);
    W.box(-4.5, 0, -69, 5, 6, 14, '#2f5a2f'); W.box(4.5, 0, -69, 5, 6, 14, '#2f5a2f');
    W.eye(0, -64.5, 3, { back: [0, -60], id: 'museumDoor' });
    W.eye(0, -69, 3, { back: [0, -60], id: 'museumDoor', noHint: true });
    W.eye(0, -73.5, 3, { back: [0, -60], id: 'museumDoor', noHint: true });
    W.studLine(0, -63, 0, -75, 7, 0, 100);
    W.lever(1.5, -79, 'museumDoor');
    W.box(-4.5, 0, -85.5, 5, 7, 1, '#c8bca4'); W.box(4.5, 0, -85.5, 5, 7, 1, '#c8bca4'); W.box(0, 4, -85.5, 4, 3, 1, '#c8bca4');
    W.box(-3.2, 0, -84.4, 0.8, 7, 0.8, '#e8e0cc'); W.box(3.2, 0, -84.4, 0.8, 7, 0.8, '#e8e0cc');
    W.box(0, 7, -85.2, 10, 0.6, 2, '#e8e0cc', { solid: false });
    W.door('museumDoor', 0, -85.5, 4, 4, { d: 1, style: 'wall', color: '#5a3a1a' });
    W.checkpoint(-58);
    // --- the gallery and the vault ---
    W.slab(-7, -86, 7, -111, 0, '#8a6a4a');
    W.box(-7.5, 0, -98.5, 1, 5, 25, '#7a6a5a');
    W.box(7.5, 0, -90.75, 1, 5, 9.5, '#7a6a5a'); W.box(7.5, 0, -104.25, 1, 5, 11.5, '#7a6a5a');
    W.slab(7, -95.5, 10, -98.5, 0, '#8a6a4a'); W.box(10.5, 0, -97, 1, 5, 3, '#7a6a5a');
    W.box(9, 0, -95, 2, 5, 1, '#7a6a5a'); W.box(9, 0, -99, 2, 5, 1, '#7a6a5a');
    W.cracked(7.5, 0, -97, 1, 5, 3, { value: 500 });
    W.artifact(9, 0, -97, 1);
    [[-5, -90], [-5, -96], [-5, -102], [5, -90], [5, -103]].forEach(p => W.breakable('case', p[0], p[1], { color: X.pick(['#ffd027', '#d02a2a', '#3aa0ff']) }));
    W.breakable('statue', -2.5, -106); W.breakable('statue', 2.5, -106);
    W.enemy('constable', -2, -95); W.enemy('constable', 2, -99); W.enemy('rifleman', 0, -104);
    W.box(-5, 0, -110, 4, 5, 1, '#7a6a5a'); W.box(5, 0, -110, 4, 5, 1, '#7a6a5a'); W.box(0, 4, -110, 6, 1, 1, '#7a6a5a');
    W.door('vault', 0, -110, 6, 4, { d: 1, style: 'vault', color: '#7a7a80' });
    W.target(0, 4.5, -109.35, 'vault');
    W.checkpoint(-87);
    // --- the Egyptian hall ---
    W.slab(-7, -110.5, 7, -150, 0, '#c8a868');
    sideWalls(W, -110.5, -150, 6, '#b8985a');
    W.box(0, 0, -150.5, 14, 6, 1, '#b8985a');
    W.breakable('sarcophagus', -5, -120); W.breakable('sarcophagus', -5, -132); W.breakable('sarcophagus', 5, -132);
    W.breakable('urn', -6, -114); W.breakable('urn', 6, -125); W.breakable('urn', -6, -138);
    W.box(5.5, 0, -118, 2, 4.2, 2, '#d8b868');
    const a2 = W.artifact(5.5, 4.2, -118, 2);
    hideWhenGot(W, W.hintIcon(5.5, 5.8, -116.6, 'tom'), a2);
    W.studRing(0, -127, 3, 12);
    W.arena({ zIn: -113, backDoor: [0, -111.2, 6], frontDoor: [0, -140, 14], id: 'hallClear', msg: 'An ambush in the Egyptian Hall!',
      waves: [['constable', 'constable', 'constable'], ['rifleman', 'constable', 'rifleman'], ['brute', 'constable']],
      spawns: [[-4, -126], [4, -126], [0, -132], [-3, -122], [3, -122]] });
    W.studLine(-2, -143, 2, -143, 5, 0, 100);
    W.exitPad(0, -146, { needs: 'hallClear' });
    W.checkpoint(-112); W.checkpoint(-141);
    return { start: [0, 0, 1], theme: { sky: '#26304a', fog: '#26304a', fogNear: 30, fogFar: 85, hemi: 0.85, hemiSky: '#c8d4ff', sun: '#dde4ff', sunI: 0.9, weather: 'rain' } };
  }
});

/* =========================== LEVEL 2 =========================== */
L.push({
  name: 'The Nautilus Sails to Venice', place: 'The canals of Venice', party: ['nemo', 'mina', 'quatermain', 'tom', 'jekyll', 'dorian'], joins: [],
  artifacts: ['A Carnival Mask', "Nemo's Pocket Compass", "A Gondolier's Spare Hat"],
  goal: "Fight along the canals and stop the Phantom's men before Venice sinks.",
  intro: [
    { narr: "Venice, during Carnival. The leaders of the world have come to talk about peace. The Phantom has come to blow it all up." },
    { who: 'nemo', text: "The Nautilus has brought us as close as she can. The Phantom's bombs are hidden along the canals." },
    { who: 'mina', text: "Leave the long jumps to me. I have... wings. Of a sort." },
    { who: 'tom', text: "Wings? Ma'am, I'm gonna need you to explain that later." },
    { who: 'dorian', text: "Venice! I was here once before. About a hundred years ago." },
    { who: 'jekyll', text: "Er, where is Mr. Griffin?" },
    { who: 'quatermain', text: "Probably standing right next to you. Come on." }
  ],
  outro: [
    { narr: "The Phantom's clockwork sea-beast sinks into the lagoon. Venice is safe. Mostly." },
    { who: 'dorian', text: "Well done, everyone. Truly. And now, I'm afraid, I must be going." },
    { who: 'quatermain', text: "Going? Gray, what are you talking about?" },
    { who: 'dorian', text: "I've been working for the Phantom all along. He wanted a little piece of each of you: Nemo's science, Jekyll's formula, Mina's talents. Toodle-oo!" },
    { who: 'mina', text: "He's stolen a submarine! Of course he has." },
    { narr: "But nobody noticed one passenger slip aboard Dorian's ship. Nobody could. He was invisible." },
    { who: 'nemo', text: "Griffin is on that ship. He will send us a signal. Wherever the Phantom is hiding, we will find him." }
  ],
  build(W) {
    W.killY = -2.5;
    const water = W.deco(new T.PlaneGeometry(260, 320), '#2a6a6a', 0, -1.3, -90, 'plain'); water.rotation.x = -PI / 2; water.castShadow = false;
    // --- the docks ---
    W.slab(-7, 5, 7, -26, 0, '#7a5a3a', 0.8);
    W.box(-10, 0, -2.5, 6, 6, 15, '#c8784a'); W.box(-10, 0, -20, 6, 6, 12, '#d8a868');
    W.box(-10, 6, -2.5, 6.4, 0.4, 15.4, '#3a2a20', { solid: false }); W.box(-10, 6, -20, 6.4, 0.4, 12.4, '#3a2a20', { solid: false });
    W.slab(-7, -10, -13, -14, 0, '#7a5a3a', 0.8); W.box(-13.5, 0, -12, 1, 6, 4, '#5a3a2a');
    W.eye(-10, -12, 2.6, { back: [-5.5, -12] });
    W.artifact(-12.4, 0, -12, 2);
    [[-5, 3], [-5.6, 2], [6, -3], [5.2, -6], [-5, -20]].forEach(p => W.breakable('crate', p[0], p[1]));
    [[6, 2], [6, -12], [-4.5, -7], [5.5, -18]].forEach(p => W.breakable('barrel', p[0], p[1]));
    for (let z = 2; z > -26; z -= 5) W.deco(new T.CylinderGeometry(0.2, 0.25, 0.6, 10), '#2a2a2a', 6.7, 0.3, z);
    W.studLine(0, 2, 0, -22, 10);
    W.enemy('constable', 2, -8); W.enemy('constable', -2, -15); W.enemy('constable', 3, -19);
    W.door('crateWall', 0, -26.4, 18, 4, { d: 1, style: 'crates', color: '#a0703a' });
    W.ring(0, 2.6, -25.75, 'crateWall');
    W.checkpoint(4);
    // --- the broken pier ---
    W.slab(-7, -26, 7, -32.5, 0, '#7a5a3a', 0.8);
    W.slab(-7, -44, 7, -50, 0, '#7a5a3a', 0.8);
    W.box(-5, -1.6, -38, 1.6, 1.9, 1.6, '#5a4a3a');
    W.artifact(-5, 0.3, -38, 0);
    for (let i = 0; i < 9; i++) W.stud(0, 1.4 + Math.sin(i / 8 * PI) * 1.4, -33 - i * 1.25, i === 4 ? 100 : 10);
    const mh = W.hintIcon(0, 2.6, -31.5, 'mina');
    W.lever(3, -46, 'plank');
    W.on('plank', () => { mh.hide(); W.popIn(() => W.box(0, -0.6, -38.25, 4, 0.6, 11.6, '#9a7a4a')); });
    W.breakable('crate', -5, -47); W.breakable('barrel', 5.5, -48);
    W.checkpoint(-27); W.checkpoint(-45);
    // --- the ambush pier ---
    W.slab(-7, -50, 7, -76, 0, '#7a5a3a', 0.8);
    W.box(-10, 0, -63, 6, 6, 26, '#c86a5a'); W.box(-10, 6, -63, 6.4, 0.4, 26.4, '#3a2a20', { solid: false });
    W.arena({ zIn: -53, backDoor: [0, -50.4, 14], frontDoor: [0, -75.6, 14], id: 'pierClear', msg: "Moriarty's dock workers want a word!",
      waves: [['constable', 'constable', 'rifleman'], ['constable', 'rifleman', 'rifleman', 'constable']], spawns: [[-4, -62], [4, -62], [0, -68], [-3, -70], [3, -70]] });
    W.box(5.5, 0, -66, 2, 5, 2, '#a0703a');
    W.stud(5.5, 5.5, -66, 1000);
    W.build(4.5, -56, () => W.bounce(5, -60), { value: 300 });
    W.breakable('crate', -5, -58); W.breakable('crate', -5.5, -71); W.breakable('barrel', 2, -73);
    W.checkpoint(-51);
    // --- the Nautilus ---
    W.slab(-2, -76, 2, -79, 0.25, '#8a6a4a', 0.5);
    W.slab(-4, -79, 4, -104, 0.5, '#4a5a5a', 1.2);
    W.slab(-7, -104, 7, -128, 0.5, '#4a5a5a', 1.2);
    W.box(0, -1.6, -103, 9.5, 1, 52, '#2f4040', { solid: false });
    W.box(0, -1.6, -116, 15, 1, 26, '#2f4040', { solid: false });
    for (let z = -80; z > -104; z -= 1.5) { W.deco(new T.CylinderGeometry(0.04, 0.04, 0.6, 6), '#888', -3.9, 0.8, z); W.deco(new T.CylinderGeometry(0.04, 0.04, 0.6, 6), '#888', 3.9, 0.8, z); }
    W.box(0, 0.5, -91, 3, 3.7, 5, '#3a4a4a');
    [-90, -92].forEach(z => { W.deco(new T.CylinderGeometry(0.3, 0.3, 0.1, 14), '#7ad8ff', -1.55, 2.8, z, 'glow').rotation.z = PI / 2; W.deco(new T.CylinderGeometry(0.3, 0.3, 0.1, 14), '#7ad8ff', 1.55, 2.8, z, 'glow').rotation.z = PI / 2; });
    const a1 = W.artifact(0, 4.2, -91, 1);
    hideWhenGot(W, W.hintIcon(0, 5.8, -88, 'tom'), a1);
    W.target(0, 3, -88.4, 'hatch');
    W.door('hatch', 0, -103.7, 8, 3.5, { y: 0.5, style: 'gate' });
    W.enemy('rifleman', -2.5, -97, { y: 0.5 }); W.enemy('rifleman', 2.5, -99, { y: 0.5 });
    W.studLine(-3, -82, -3, -100, 6, 0.5); W.studLine(3, -82, 3, -100, 6, 0.5);
    W.checkpoint(-77, 0, 0.5);
    bossZone(W, -107, [0, -104.3, 8, 0.5], () => X.Bosses.kraken({ z: -116, y: 0.5 }));
    W.exitPad(0, -124, { y: 0.5, needs: 'boss' });
    return { start: [0, 0, 2], theme: { sky: '#e89a6a', fog: '#d8906a', fogNear: 35, fogFar: 95, hemiSky: '#ffd8b8', hemiGround: '#3a4a5a', hemi: 0.95, sun: '#ffb888', sunI: 1.1 } };
  }
});

/* =========================== LEVEL 3 =========================== */
L.push({
  name: 'The Beast of the Rue Morgue', place: 'The rooftops of Paris', party: ['quatermain', 'mina', 'tom', 'griffin', 'nemo', 'dorian'], joins: ['jekyll'],
  artifacts: ['A Croissant of Unusual Size', 'The Beret of Mystery', 'Half of a Gargoyle'],
  goal: 'Follow the monster across the rooftops of Paris.',
  intro: [
    { narr: "Paris, by night. High above the cafés, a monster is smashing chimneys and frightening the pigeons." },
    { who: 'griffin', text: "The police say it's an escaped gorilla. The newspapers say it's a ghost." },
    { who: 'mina', text: "I say it smells of chemicals. It's Mr. Hyde. Which means Dr. Jekyll can't be far away." },
    { who: 'tom', text: "Up on the roofs, huh? I was born for roofs." },
    { who: 'quatermain', text: "Careful, everyone. We want the good doctor in one piece. The beast too, if we can manage it." }
  ],
  outro: [
    { narr: "The beast stumbles... and shrinks... and shrinks... into a small, polite man in a torn waistcoat." },
    { who: 'jekyll', text: "Oh dear. Oh dear, oh dear. Did I break anything?" },
    { who: 'tom', text: "Just about all of Paris, mister." },
    { who: 'jekyll', text: "Dr. Henry Jekyll. I came to Paris to hide from Hyde. It, er, did not work." },
    { who: 'quatermain', text: "Doctor, the Phantom wants your formula to build an army of monsters. Join us and help us stop him." },
    { who: 'jekyll', text: "Hyde won't like it. But then, Hyde doesn't like anything." },
    { who: 'nemo', text: "The Phantom's next target is Venice, where the world's leaders are meeting. To the Nautilus!" }
  ],
  build(W) {
    // --- the street ---
    W.slab(-7, 5, 7, -24, 0, '#5a5248');
    W.box(-10, 0, -2.75, 6, 8, 15.5, '#d8c8a0'); W.box(-10, 0, -18.75, 6, 8, 10.5, '#d0bc90');
    windows(W, -10, -2.75, 15.5, 8, -6.95); windows(W, -10, -18.75, 10.5, 8, -6.95);
    W.slab(-7, -10.5, -11, -13.5, 0, '#5a5248'); W.box(-11.5, 0, -12, 1, 8, 3, '#d8c8a0');
    W.cracked(-7.5, 0, -12, 1, 5, 3, { value: 500 });
    W.artifact(-9.6, 0, -12, 1);
    W.box(10, 0, -9.5, 6, 8, 29, '#c8b890'); windows(W, 10, -9.5, 29, 8, 6.95);
    W.box(10, 8, -9.5, 6.4, 0.6, 29.4, '#5a6a7a', { solid: false }); W.box(-10, 8, -8, 6.4, 0.6, 26.4, '#5a6a7a', { solid: false });
    skyline(W, 0, -80, ['#c8b890', '#d8c8a0', '#b8a880']);
    [[-4, 0], [4, -2], [-4, -6], [4, -9]].forEach(p => { W.breakable('table', p[0], p[1], { color: '#ececec' }); W.breakable('chair', p[0] + 1, p[1], { rot: -PI / 2, color: '#2a4a8a' }); });
    W.breakable('lamp', -6.2, -4); W.breakable('lamp', 6.2, -14); W.breakable('plant', 6, 3); W.breakable('plant', -6, -20);
    W.breakable('cart', -4, -17, { color: '#2a5a8a' });
    W.studLine(0, 3, 0, -13, 8);
    W.enemy('constable', -2, -10); W.enemy('constable', 2, -14); W.enemy('constable', 0, -19);
    // --- up to the rooftops ---
    W.box(0, 0, -27.25, 14, 4, 12.5, '#d8c8a0');
    W.build(1, -14.5, () => W.stairs(3, -16.9, -1, 5, 0.8, 2.2, '#a08060'), { value: 400 });
    W.breakable('crate', -4, -27, { y: 4, color: '#8a4a3a' }); W.breakable('crate', 4, -30, { y: 4, color: '#8a4a3a' });
    W.studLine(-3, -24, -3, -32, 5, 4); W.studLine(3, -24, 3, -28, 3, 4);
    for (let i = 0; i < 4; i++) W.stud(0, 5.2 + Math.sin(i / 3 * PI) * 0.8, -34 - i, 10);
    W.box(0, 0, -42.75, 6, 4.5, 10.5, '#c8b890');
    W.eye(0, -43, 3.5, { y: 4.5, back: [0, -38.6], id: 'roofGate' });
    W.lever(2.2, -46.6, 'roofGate', { y: 4.5 });
    W.door('roofGate', 0, -47.7, 6, 3, { y: 4.5, style: 'gate' });
    const mh = W.hintIcon(0, 6.6, -48.6, 'mina');
    for (let i = 0; i < 9; i++) W.stud(0, 5.6 + Math.sin(i / 8 * PI) * 1.2, -49.5 - i * 1.3, i === 4 ? 100 : 10);
    W.box(0, 0, -66.5, 12, 4, 11, '#d8c8a0');
    W.lever(3, -62.5, 'plankParis', { y: 4 });
    W.on('plankParis', () => { mh.hide(); W.popIn(() => W.box(0, 4, -54.5, 3, 0.4, 13.2, '#8a6a4a')); });
    W.breakable('crate', -4, -67, { y: 4, color: '#8a4a3a' });
    W.checkpoint(-21, 0, 4); W.checkpoint(-38, 0, 4.5); W.checkpoint(-62, 0, 4);
    // --- the Rue Morgue courtyard ---
    W.slab(-7, -72, 7, -96, 0, '#6a625a');
    W.box(-7.5, 0, -84, 1, 4, 24, '#9a8a70');
    W.box(7.5, 0, -78, 1, 4, 12, '#9a8a70'); W.box(7.5, 0, -92, 1, 4, 8, '#9a8a70');
    W.slab(7, -84, 10, -88, 0, '#6a625a'); W.box(10.5, 0, -86, 1, 4, 4, '#9a8a70');
    W.box(9, 0, -83.5, 2, 4, 1, '#9a8a70'); W.box(9, 0, -88.5, 2, 4, 1, '#9a8a70');
    W.flame(6.6, -84, 10, -88, { back: [5, -86] });
    W.artifact(9.3, 0, -86, 2);
    W.box(-5.5, 0, -80, 2, 4.2, 2.4, '#8a7a6a');
    const a0 = W.artifact(-5.5, 4.2, -80, 0);
    hideWhenGot(W, W.hintIcon(-5.5, 5.8, -78.4, 'tom'), a0);
    W.breakable('barrel', -5, -90); W.breakable('barrel', 5, -79); W.breakable('crate', -4, -93); W.breakable('urn', 3, -93);
    W.enemy('constable', -3, -80); W.enemy('constable', 3, -84); W.enemy('rifleman', 0, -90); W.enemy('rifleman', -4, -92);
    W.studRing(0, -84, 2.5, 10);
    W.box(-5, 0, -96, 4, 5, 1, '#7a6a5a'); W.box(5, 0, -96, 4, 5, 1, '#7a6a5a'); W.box(0, 4, -96, 6, 1, 1, '#7a6a5a');
    W.box(-8.75, 0, -96.5, 3.5, 5, 1, '#7a6a5a'); W.box(8.75, 0, -96.5, 3.5, 5, 1, '#7a6a5a');
    W.door('morgue', 0, -96, 6, 4, { d: 1, style: 'gate' });
    W.target(0, 4.5, -95.35, 'morgue');
    W.checkpoint(-73);
    // --- the square: Mr. Hyde ---
    W.slab(-10, -96.5, 10, -130, 0, '#8a8278');
    W.box(-10.5, 0, -113.25, 1, 5, 33.5, '#b8a880'); W.box(10.5, 0, -113.25, 1, 5, 33.5, '#b8a880'); W.box(0, 0, -130.5, 22, 5, 1, '#b8a880');
    W.deco(new T.CylinderGeometry(1.4, 1.6, 0.8, 18), '#9a9282', 0, 0.4, -113);
    W.checkpoint(-98);
    bossZone(W, -100, [0, -97.2, 6], () => X.Bosses.hyde({ z: -113, xr: 8.5, zr: 13 }));
    W.exitPad(0, -126, { needs: 'boss' });
    return { start: [0, 0, 2], theme: { sky: '#1a2246', fog: '#1a2246', fogNear: 30, fogFar: 90, hemiSky: '#b8c8ff', hemiGround: '#3a3040', hemi: 0.8, sun: '#c0ccff', sunI: 0.85 } };
  }
});

/* =========================== LEVEL 4 =========================== */
L.push({
  name: 'The House of Dorian Gray', place: "Dorian Gray's mansion, London", party: ['dorian', 'tom', 'quatermain', 'nemo', 'mina', 'griffin'], joins: ['dorian', 'tom'],
  artifacts: ['A Portrait That Winks', 'The Everlasting Rose', "Colonel Moran's Spare Moustache"],
  goal: "Get through the burning house and stop the Phantom's sharpshooter.",
  intro: [
    { narr: "The League arrives at the mansion of Dorian Gray. The Phantom's men got there first, and the house is on fire." },
    { who: 'dorian', text: "Welcome, welcome. Do mind the flames. They don't bother me, but they will certainly bother you." },
    { who: 'quatermain', text: "Man, you're standing in a fire!" },
    { who: 'dorian', text: "Dorian Gray. Fire, age, wrinkles: nothing ever touches me. Don't ask why. It's a long story about a painting." },
    { who: 'tom', text: "Howdy! Tom Sawyer, American Secret Service. I've been chasing these clockwork fellas all the way from Paris." },
    { who: 'mina', text: "Paris? So the Phantom is busy there too." },
    { who: 'dorian', text: "I'll put the fire out. Follow me, and please don't smash the art. Unless you're smashing villains with it." }
  ],
  outro: [
    { narr: "Colonel Moran, the Phantom's sharpshooter, ends up tangled in his own chandelier." },
    { who: 'tom', text: "He was after something in your library, Mr. Gray." },
    { who: 'dorian', text: "My notes on a certain Dr. Jekyll. The Phantom wants his formula, the one that turns him into Mr. Hyde." },
    { who: 'quatermain', text: "And Dr. Jekyll is hiding in Paris." },
    { who: 'mina', text: "Then that's where we go next. The League needs a monster of its own." },
    { who: 'dorian', text: "Splendid. I adore Paris." }
  ],
  build(W) {
    // --- the burning entry hall ---
    W.slab(-7, 5, 7, -26, 0, '#3a2418');
    sideWalls(W, 5, -26, 5, '#3a3a4a');
    W.box(0, 0, 5.5, 16, 1.2, 1, '#3a3a4a');
    W.box(0, 0, -10, 3, 0.04, 30, '#8a1a2a', { solid: false, top: false, cast: false });
    W.flame(-7, -6, -3.5, -10, { back: [-1.5, -8] });
    W.artifact(-5.5, 0, -8, 0);
    W.flame(-7, -14, 7, -20, { id: 'sprinkler', back: [0, -12] });
    W.lever(4, -22, 'sprinkler');
    W.breakable('statue', -5, -1); W.breakable('statue', 5, -1); W.breakable('plant', 6, -10); W.breakable('urn', 6, -5, { color: '#2a5a9a' });
    W.breakable('painting', 6.85, -4, { rot: -PI / 2, color: '#8a3a2a' }); W.breakable('painting', 6.85, -24, { rot: -PI / 2 }); W.breakable('painting', -6.85, -24, { rot: PI / 2, color: '#3a6a3a' });
    W.studLine(0, 3, 0, -12, 8);
    W.enemy('constable', 2, -4); W.enemy('constable', -2, -24); W.enemy('constable', 3, -25);
    W.checkpoint(4);
    // --- the gallery ---
    W.slab(-7, -26, 7, -50, 0, '#3a2418');
    sideWalls(W, -26, -50, 5, '#4a3a4a');
    [-29, -35, -41, -46].forEach((z, i) => { W.breakable('painting', -6.85, z, { rot: PI / 2, color: X.pick(['#3a5a8a', '#8a3a2a', '#6a6a2a']) }); if (i !== 1) W.breakable('painting', 6.85, z, { rot: -PI / 2, color: X.pick(['#2a6a5a', '#7a2a6a']) }); });
    W.breakable('statue', -3.5, -31); W.breakable('statue', 3.5, -44); W.breakable('urn', -4, -44);
    W.cracked(5.6, 0, -36, 2, 2.2, 2, { value: 400 });
    W.artifact(5.6, 0, -36, 1);
    W.enemy('constable', -2, -33); W.enemy('constable', 2, -38); W.enemy('brute', 0, -43);
    W.door('galleryWall', 0, -49, 14, 5, { d: 1, style: 'wall', color: '#4a3a4a' });
    W.box(-5, 0, -46, 3, 4.2, 2, '#3a2a3a');
    W.lever(-5, -46.3, 'galleryWall', { y: 4.2 });
    const tg = W.hintIcon(-5, 5.7, -44.6, 'tom'); W.on('galleryWall', () => tg.hide());
    W.studLine(-3, -28, -3, -46, 7); W.studLine(3, -28, 3, -46, 7);
    W.checkpoint(-27);
    // --- the library ---
    W.slab(-7, -50, 7, -70.5, 0, '#4a3020');
    sideWalls(W, -50, -70.5, 6, '#3a2a1a');
    [-52, -63, -66].forEach(z => { W.breakable('shelf', -6.3, z, { rot: PI / 2 }); W.breakable('shelf', 6.3, z, { rot: -PI / 2 }); });
    W.breakable('shelf', 6.3, -57, { rot: -PI / 2 });
    W.box(-5.5, 0, -58, 2.4, 4.2, 1.6, '#4a2a14');
    const a2 = W.artifact(-5.5, 4.2, -58, 2);
    hideWhenGot(W, W.hintIcon(-5.5, 5.8, -56.6, 'tom'), a2);
    W.breakable('table', 0, -56); W.breakable('chair', 1.2, -56, { rot: -PI / 2 });
    W.enemy('rifleman', -3, -62); W.enemy('rifleman', 3, -64);
    W.box(-5, 0, -70, 4, 6, 1, '#3a2a1a'); W.box(5, 0, -70, 4, 6, 1, '#3a2a1a'); W.box(0, 4, -70, 6, 2, 1, '#3a2a1a');
    W.door('library', 0, -70, 6, 4, { d: 1, style: 'wall', color: '#5a3a1a', needs: 2 });
    W.target(-4.5, 3.2, -69.35, 'library');
    W.ring(4.5, 2.6, -69.4, 'library');
    W.hintZone(-60, 'This door has <b>two</b> locks: a target for Quatermain and a ring for Nemo.');
    W.checkpoint(-51);
    // --- the ballroom: Colonel Moran ---
    W.slab(-9, -70.5, 9, -111, 0, '#d8c8b0');
    W.box(-9.5, 0, -90.75, 1, 9, 40.5, '#6a3a4a'); W.box(9.5, 0, -90.75, 1, 9, 40.5, '#6a3a4a');
    W.box(-8.25, 0, -70, 2.5, 6, 1, '#6a3a4a'); W.box(8.25, 0, -70, 2.5, 6, 1, '#6a3a4a');
    W.box(0, 0, -107.5, 18, 4, 7, '#6a4a3a');
    W.box(0, 0, -111.5, 20, 12, 1, '#6a3a4a');
    for (let x = -8.5; x <= 8.5; x += 0.7) W.deco(new T.CylinderGeometry(0.05, 0.05, 0.8, 6), '#d4a017', x, 4.4, -104.2);
    W.box(0, 4.8, -104.2, 18, 0.1, 0.15, '#d4a017', { solid: false });
    W.breakable('table', -5, -80, { color: '#f4f4f4' }); W.breakable('table', 5, -80, { color: '#f4f4f4' }); W.breakable('table', -5, -92, { color: '#f4f4f4' }); W.breakable('table', 5, -92, { color: '#f4f4f4' });
    W.studRing(0, -88, 3.5, 14);
    W.checkpoint(-71);
    bossZone(W, -74, [0, -71, 6], () => X.Bosses.moran({ z: -107, y: 4, xs: [-5, 0, 5] }));
    W.exitPad(0, -96, { needs: 'boss' });
    return { start: [0, 0, 2], theme: { sky: '#1a0e0a', fog: '#2a1a10', fogNear: 30, fogFar: 85, hemiSky: '#ffd8b0', hemiGround: '#3a2010', hemi: 0.85, sun: '#ffc890', sunI: 0.9, weather: 'embers' } };
  }
});

/* =========================== LEVEL 5 =========================== */
L.push({
  name: 'The Fortress in the Ice', place: 'The frozen mountains of Mongolia', party: ['quatermain', 'nemo', 'mina', 'griffin', 'jekyll', 'tom'], joins: [],
  artifacts: ['A Snowflake That Never Melts', "Moriarty's Monocle Polish", 'The Plans for the Iron Tank (Keyring Size)'],
  goal: "Break into the Phantom's ice fortress. Every hero will be needed.",
  intro: [
    { narr: "Griffin's signal leads the League to the frozen mountains of Mongolia. Inside the ice, a giant clockwork factory ticks like a pocket watch." },
    { who: 'griffin', text: "There you are! I've been freezing my bandages off for days." },
    { who: 'griffin', text: "Bad news. I saw the Phantom without his mask. It's M. It was M all along!" },
    { who: 'quatermain', text: "M? The man who brought us together?" },
    { who: 'griffin', text: "His real name is Professor James Moriarty. He gathered the League so he could steal all our secrets." },
    { who: 'tom', text: "Then let's give him a surprise he won't forget." },
    { who: 'quatermain', text: "Every one of us is needed now. Let's show the Professor what an extraordinary league can do." }
  ],
  outro: [
    { narr: "The Clockwork Colossus topples over with the loudest CLANG ever heard in the mountains." },
    { narr: "Out of the wreckage crawls Professor Moriarty, his top hat badly dented." },
    { who: 'moriarty', text: "Impossible! A hunter, a captain, a scientist, an invisible man, a doctor with a temper, and... an American?" },
    { who: 'tom', text: "Howdy." },
    { who: 'quatermain', text: "We're the League, Professor. And you are under arrest." },
    { who: 'mina', text: "And Dorian is finished too. I showed him his painting. A hundred years caught up with him all at once." },
    { who: 'jekyll', text: "The monster formula is destroyed. Even Hyde is pleased. He smashed it himself." },
    { who: 'griffin', text: "So what now? Back to London?" },
    { who: 'quatermain', text: "Tea first. Then wherever the League is needed next." }
  ],
  build(W) {
    // --- the ice field ---
    W.slab(-7, 5, 7, -30, 0, '#dce6ee');
    sideWalls(W, 5, -30, 3, '#cfe6f5');
    for (let i = 0; i < 10; i++) W.box(X.pick([-1, 1]) * (13 + Math.random() * 6), 0, 3 - i * 9, 4 + Math.random() * 4, 4 + Math.random() * 8, 4, X.pick(['#dfeff8', '#c8e0f0', '#f4f8fa']), { solid: false, cast: false });
    [[-4, -4], [4, -7], [-5, -14], [5, -18], [-3, -24], [4, -26]].forEach(p => W.breakable('ice', p[0], p[1]));
    W.studLine(0, 2, 0, -26, 12);
    W.enemy('constable', -2, -10); W.enemy('constable', 3, -14); W.enemy('rifleman', 0, -22); W.enemy('constable', -3, -25);
    W.checkpoint(4);
    // --- the crevasse ---
    W.slab(-7, -42, 7, -48, 0, '#dce6ee');
    sideWalls(W, -42, -48, 3, '#cfe6f5');
    W.box(5, -3, -36, 1.6, 3, 1.6, '#bfe8ff');
    W.artifact(5, 0, -36, 2);
    for (let i = 0; i < 9; i++) W.stud(0, 1.4 + Math.sin(i / 8 * PI) * 1.4, -31 - i * 1.25, i === 4 ? 100 : 10);
    const mh = W.hintIcon(0, 2.6, -29.5, 'mina');
    W.lever(3, -43.5, 'iceBridge');
    W.on('iceBridge', () => { mh.hide(); W.popIn(() => W.box(0, -0.6, -36, 4, 0.6, 12.2, '#bfe8ff')); });
    W.checkpoint(-43);
    // --- the citadel gate ---
    W.slab(-7, -48, 7, -66.5, 0, '#d8e4ec');
    sideWalls(W, -48, -66.5, 7, '#6a6a7a');
    W.box(-4.5, 0, -56, 5, 7, 12, '#5a5a6a'); W.box(4.5, 0, -56, 5, 7, 12, '#5a5a6a');
    W.eye(0, -51.5, 3, { back: [0, -48.6], id: 'citGate' });
    W.eye(0, -56, 3, { back: [0, -48.6], id: 'citGate', noHint: true });
    W.eye(0, -60.5, 3, { back: [0, -48.6], id: 'citGate', noHint: true });
    W.artifact(0, 0, -56, 0);
    W.lever(1.5, -63.5, 'citGate');
    W.door('citGate', 0, -66, 14, 5, { d: 1, style: 'wall', color: '#4a4a5a' });
    W.checkpoint(-49);
    // --- the furnace ---
    W.slab(-7, -66.5, 7, -88, 0, '#3a3a40');
    sideWalls(W, -66.5, -88, 6, '#5a4a4a');
    W.flame(-7, -70, 7, -76, { id: 'furnace', back: [0, -68], noHint: true });
    W.box(0, 3.6, -69.6, 14, 0.5, 0.5, '#7a8a9a', { solid: false });
    W.ring(0, 3.0, -69.3, 'furnace');
    W.hintZone(-67, 'The furnace is blazing! Nemo can hook the <b>water valve</b> to put it out.');
    [[-5, -80], [5, -80], [5, -77.5]].forEach(p => W.breakable('gearbox', p[0], p[1]));
    W.cracked(0, 0, -84, 14, 5, 1, { value: 800 });
    W.enemy('constable', 2, -79); W.enemy('constable', -1, -81);
    W.checkpoint(-67);
    // --- the gantry ---
    W.slab(-7, -88, 7, -104.5, 0, '#3a3a40');
    sideWalls(W, -88, -104.5, 6, '#5a5a66');
    W.box(-5, 0, -94, 4, 4.2, 4, '#6a6a7a');
    const lv = W.lever(-5, -94.5, 'finalDoor', { y: 4.2 });
    const th = W.hintIcon(-5, 5.7, -91.6, 'tom'); W.updaters.push(() => { if (lv.pulled && th.on) th.hide(); });
    W.box(5, 0, -96, 2.4, 4.2, 2.4, '#6a6a7a');
    W.artifact(5, 4.2, -96, 1);
    W.box(-5, 0, -104, 4, 6, 1, '#4a4a56'); W.box(5, 0, -104, 4, 6, 1, '#4a4a56'); W.box(0, 4, -104, 6, 2, 1, '#4a4a56');
    W.door('finalDoor', 0, -104, 6, 4, { d: 1, style: 'vault', color: '#7a7a86', needs: 3 });
    W.target(-4.5, 3.5, -103.35, 'finalDoor');
    W.ring(4.5, 2.6, -103.4, 'finalDoor');
    W.hintZone(-90, "The last door has <b>three</b> locks: Tom's lever, Quatermain's target and Nemo's ring.");
    W.enemy('rifleman', 1, -98); W.enemy('constable', -2, -100);
    W.checkpoint(-89);
    // --- the Colossus ---
    W.slab(-10, -104.5, 10, -154, 0, '#4a4a52');
    W.box(-10.5, 0, -129.25, 1, 7, 49.5, '#5a5a66'); W.box(10.5, 0, -129.25, 1, 7, 49.5, '#5a5a66'); W.box(0, 0, -154.5, 22, 7, 1, '#5a5a66');
    W.box(-8.75, 0, -104.5, 3.5, 6, 1, '#4a4a56'); W.box(8.75, 0, -104.5, 3.5, 6, 1, '#4a4a56');
    W.checkpoint(-106);
    bossZone(W, -108, [0, -105.4, 6], () => X.Bosses.colossus({ z: -142, xr: 5 }));
    W.exitPad(0, -118, { needs: 'boss' });
    return { start: [0, 0, 2], theme: { sky: '#a8c8e8', fog: '#c8dcf0', fogNear: 30, fogFar: 90, hemiSky: '#e8f0ff', hemiGround: '#6a7a90', hemi: 0.75, sun: '#fff8f0', sunI: 0.85, weather: 'snow' } };
  }
});
// story order: London, Dorian's house, Paris, Venice, the ice fortress
const order = L.slice(); L.length = 0; [0, 3, 2, 1, 4].forEach(i => L.push(order[i]));
})(window.XB);

/* Sunclaw Squad: the Drift, an open hub world you can roam freely.
   Whiskerwick Square sits in the middle. Bridges run out to five islands, each with a dock into one story
   level, and loop around between them, so there's always more than one way to go. Hidden islets, a rooftop
   deck, a mushroom-top perch and hero-power puzzles hide ten Drift Yarn Balls to come back for. */
(function (X) {
'use strict';
const T = THREE, PI = Math.PI;

const SKY = { sky: '#9ad0f8', fog: '#dcecf8', fogNear: 55, fogFar: 150, hemi: 1.0, hemiSky: '#ffffff', hemiGround: '#8a8a9a', sun: '#fff0d8', sunI: 1.2 };

// the docks: one per story level, each on its own island
const DOCKS = [
  { level: 0, x: -32, z: 25, color: '#ffb84a' },
  { level: 1, x: 0, z: -48, color: '#5ab8e8' },
  { level: 2, x: 48, z: -10, color: '#3affc8' },
  { level: 3, x: -48, z: -10, color: '#ff7a2a' },
  { level: 4, x: 35, z: -54, color: '#c86aff' }
];

function label(text, sub, color) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(20,30,60,0.82)'; g.beginPath(); g.roundRect(6, 6, 500, 148, 26); g.fill();
  g.strokeStyle = color; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = 'bold 44px sans-serif'; g.fillText(text, 256, 70);
  g.fillStyle = color; g.font = 'bold 32px sans-serif'; g.fillText(sub, 256, 122);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthWrite: false, transparent: true }));
  s.scale.set(5, 1.56, 1); return s;
}

function bridge(W, x1, z1, x2, z2) {
  const b = W.slab(x1, z1, x2, z2, 0, '#a8743a', 0.6);
  // rope posts along the long sides (just for looks: no railings, so mind the edge!)
  const long = Math.abs(x2 - x1) > Math.abs(z2 - z1);
  const a1 = long ? Math.min(x1, x2) : Math.min(z1, z2), a2 = long ? Math.max(x1, x2) : Math.max(z1, z2);
  const s1 = long ? Math.min(z1, z2) : Math.min(x1, x2), s2 = long ? Math.max(z1, z2) : Math.max(x1, x2);
  for (let a = a1 + 1; a < a2 - 0.5; a += 3) [s1 + 0.15, s2 - 0.15].forEach(s => W.deco(new T.CylinderGeometry(0.08, 0.08, 1, 6), '#6a4020', long ? a : s, 0.5, long ? s : a));
  return b;
}

function house(W, x, z, w, d, h, wall, roof) {
  W.box(x, 0, z, w, h, d, wall);
  W.box(x, h, z, w + 0.6, 0.5, d + 0.6, roof, { solid: false });
  W.box(x, h + 0.5, z, w * 0.6, 0.5, d + 0.6, roof, { solid: false });
  [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([nx, nz]) => {
    const fx = x + nx * (w / 2 + 0.05), fz = z + nz * (d / 2 + 0.05);
    W.deco(new T.BoxGeometry(nz ? 1 : 0.08, 1.1, nx ? 1 : 0.08), '#ffd27a', fx, h * 0.62, fz, 'glow');
  });
}

X.HUB = {
  name: 'The Drift',
  place: 'Free roam around the islands of the Drift',
  artifacts: ['The Rooftop Yarn', 'The Crate-Fort Yarn', 'The Tall-Rock Yarn', 'The Bullseye Yarn', 'The Swinging Yarn',
    'The Cloud-Hop Yarn', 'The Mushroom-Top Yarn', 'The Smashed-Hut Yarn', 'The Toasty Yarn', 'The Sneaky Yarn'],
  goal: 'Explore the Drift! Walk onto a glowing dock to play a story level.',
  intro: [
    { narr: 'Welcome to the Drift: a sky full of little floating islands, all joined by rickety bridges.' },
    { who: 'goldie', text: 'Squad! Every glowing dock leads to an adventure. And there are secrets EVERYWHERE.' },
    { who: 'tansy', text: 'Ten Drift Yarn Balls, hidden all over. Some need a hero we haven\'t met yet.' },
    { who: 'goldie', text: 'Then we\'ll come back with the whole Squad! Explore anywhere you like.' }
  ],
  // which island looks like which level, for the set dressing
  zones: [
    { x: -30, z: 24, r: 10, t: 0 }, { x: 0, z: -44, r: 13, t: 1 }, { x: -5, z: -63, r: 5, t: 1 },
    { x: 44, z: -6, r: 12, t: 2 }, { x: -44, z: -6, r: 12, t: 3 }, { x: 40, z: -48, r: 11, t: 4 }
  ],
  build(W, G) {
    const K = X.LevelKit, save = G.save;
    W.killY = -6;
    let n = 0;
    // the sea of clouds below everything
    const sea = W.deco(new T.PlaneGeometry(260, 260), '#f4f6ff', 0, -5, -15, 'plain'); sea.rotation.x = -PI / 2; sea.castShadow = false;
    for (let i = 0; i < 60; i++) { const c = W.deco(new T.SphereGeometry(X.rnd(2, 4), 10, 8), '#ffffff', X.rnd(-90, 90), -4.4, X.rnd(-100, 70), 'plain'); c.scale.y = 0.4; c.castShadow = false; }

    // ============ Whiskerwick Square, in the middle ============
    W.slab(-13, 13, 13, -13, 0, '#c8b8a0');
    W.rug(0, 0, 4, 24, '#b8a890', '#a8988a'); W.rug(0, 0, 24, 4, '#b8a890', '#a8988a');
    house(W, 10, 10, 5, 5, 5, '#f4d8a8', '#c83a3a'); house(W, -10, 10, 5, 5, 6, '#a8d8e8', '#2a6ab8'); house(W, 10, -10, 5, 5, 5, '#f0b0b0', '#2a8a6a');
    [[-6, 6], [6, 6], [-6, -6], [6, -6]].forEach(p => W.lampPost(p[0], p[1]));
    // the fountain, ringed by the five Sunstones; each one lights up when its level is won back
    W.box(0, 0, -3, 4, 0.8, 4, '#b8b0a0');
    const water = W.deco(new T.BoxGeometry(3.4, 0.05, 3.4), '#5ab8e8', 0, 0.82, -3, 'shiny'); water.castShadow = false;
    W.deco(new T.CylinderGeometry(0.25, 0.35, 2, 10), '#d8d0c0', 0, 1.8, -3);
    W.updaters.push(() => { if (Math.random() < 0.3) W.puff(new T.Vector3(X.rnd(-0.2, 0.2), 2.8, -3 + X.rnd(-0.2, 0.2)), 0x9ad8ff, 0.3, 0.7, new T.Vector3(X.rnd(-1, 1), X.rnd(1, 2), X.rnd(-1, 1))); });
    for (let i = 0; i < 5; i++) {
      const a = -PI / 2 + i / 5 * PI * 2, x = Math.cos(a) * 3.6, z = -3 + Math.sin(a) * 3.6, won = save.levels[i] && save.levels[i].done;
      W.deco(new T.CylinderGeometry(0.3, 0.38, 0.7, 10), '#d4a017', x, 0.35, z);
      const s = W.deco(new T.OctahedronGeometry(0.34), won ? '#ffe27a' : '#6a6a72', x, 1.1, z, won ? 'glow' : 'shiny');
      if (won) W.updaters.push(dt => { s.rotation.y += dt * 1.5; });
    }
    W.npc('mayor', -3, 0, 6, 0.3);
    W.cineZone({ pad: [-3, 8], lines: [
      { who: 'mayor', text: 'Welcome to Whiskerwick Square, heart of the Drift! Do mind the bridges. They are mostly string.' },
      { who: 'mayor', text: 'Each glowing dock out there takes you somewhere exciting. The Sunstones around my fountain light up as you bring them home.' },
      { who: 'goldie', text: 'And the yarn balls, Mayor?' },
      { who: 'mayor', text: 'Hidden all over! On rooftops, in huts, on islets you can only GLIDE to. Very inconvenient. Very exciting.' }
    ] });
    // a rooftop deck: Ziggy (or the bounce pad) gets you up there
    W.box(-9, 0, -9, 5, 4, 5, '#a8a090');
    W.artifact(-9, 4, -9, n++);
    W.bounce(-9, -4.5);
    W.studLine(-9, -10.5, -9, -7.5, 3, 4.6, 100);
    // a ring of crates with a yarn ball inside: smash your way in
    const cx = 8, cz = 4;
    W.artifact(cx, 0, cz, n++);
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; W.breakable(i % 2 ? 'barrel' : 'crate', cx + Math.cos(a) * 1.5, cz + Math.sin(a) * 1.5); }
    W.studRing(0, -3, 6, 16);

    // ============ bridges: out to every island, and around between them ============
    bridge(W, -2, -13, 2, -36);            // square -> Skyport
    bridge(W, 13, -2, 35, 2);              // square -> Glimmer Grove
    bridge(W, -36, -2, -13, 2);            // square -> Cinder Ledge
    bridge(W, -6, 13, -2, 23); bridge(W, -23, 19, -2, 23); // square -> Lantern Rock
    bridge(W, 11, -48, 32, -44);           // Skyport -> Gloom Landing
    bridge(W, 40, -40, 43, -15);           // Glimmer Grove -> Gloom Landing (the loop)
    bridge(W, -46, -15, -42, -40); bridge(W, -46, -40, -11, -36); // Cinder Ledge -> Skyport (the long way round)
    W.studLine(0, -15, 0, -34, 8); W.studLine(15, 0, 33, 0, 7); W.studLine(-15, 0, -34, 0, 7); W.studLine(-4, 15, -4, 21, 3);
    W.studLine(-6, 21, -21, 21, 6); W.studLine(13, -46, 30, -46, 7); W.studLine(41.5, -17, 41.5, -38, 8); W.studLine(-44, -17, -44, -38, 8, 0, 20); W.studLine(-42, -38, -13, -38, 10, 0, 20);

    // ============ Lantern Rock (level 1) ============
    W.slab(-37, 31, -23, 17, 0, '#7aa84a');
    for (let k = 0; k < 5; k++) W.box(-35, k * 1.8, 29, 2.6 - k * 0.2, 1.8, 2.6 - k * 0.2, k % 2 ? '#c83a3a' : '#f4f0e8', { solid: k === 0 });
    W.deco(new T.CylinderGeometry(0.7, 0.7, 0.9, 10), '#ffe27a', -35, 9.5, 29, 'glow');
    K.secret(W, 'ledge', -34.5, 19.5, n++, '#7a7a82');
    K.secret(W, 'target', -27, 26, n++);
    W.npc('barnaby', -25, 0, 18.5, -0.8);
    W.cineZone({ pad: [-26, 20.5], lines: [
      { who: 'barnaby', text: 'See that tall rock? Only a bouncy one could get up there. Back in my day we just... climbed. Slowly.' },
      { who: 'barnaby', text: 'And that hut has a target on it. Somebody with a good aim might pop it open. Zzz...' }
    ] });
    W.studRing(-30, 24, 3, 10);

    // ============ Skyport Docks (level 2) ============
    W.slab(-11, -36, 11, -52, 0, '#c8a070');
    K.airship(W, -17, -44, '#8a5a2a');
    K.secret(W, 'ring', 7, -40, n++);
    // a little islet off the north edge: too far to jump, but not too far to glide
    W.slab(-8, -60, -2, -66, 0, '#8a8a92');
    W.artifact(-5, 0, -63, n++);
    W.hintIcon(-5, 2.6, -53.2, 'wren');
    for (let i = 0; i < 6; i++) W.stud(-5, 1.2 + Math.sin(i / 5 * PI) * 1.2, -53 - i * 1.4, 10);
    W.enemy('guard', -5, -44); W.enemy('archer', 6, -47);
    W.studRing(0, -44, 4, 12);

    // ============ Glimmer Grove (level 3) ============
    W.slab(35, 3, 53, -15, 0, '#2a5a4a');
    [[38, 0, 4], [51, 1, 3.5], [51, -14, 5], [37, -14, 3]].forEach(m => K.mushroom(W, m[0], m[1], m[2]));
    // a giant mushroom with a flat top: bounce up to the yarn ball
    W.deco(new T.CylinderGeometry(0.5, 0.7, 3.6, 10), '#e8e0c8', 41, 1.8, -11);
    W.box(41, 3.6, -11, 3.4, 0.4, 3.4, '#ff6ad0', { top: false });
    W.artifact(41, 4, -11, n++);
    W.bounce(41, -7);
    W.studRing(46, -4, 3, 10, 0, 20);

    // ============ Cinder Ledge (level 4) ============
    W.slab(-52, 3, -36, -15, 0, '#5a3a30');
    K.secret(W, 'crack', -41, -10, n++, '#6a4a40');
    W.enemy('guard', -45, -3); W.enemy('guard', -49, 0);
    for (let i = 0; i < 3; i++) { const g = W.deco(new T.ConeGeometry(2 + i, 6 + i * 3, 8), '#3a2a28', -60 - i * 6, -2 + i, -4 - i * 5); g.castShadow = false; W.deco(new T.CylinderGeometry(0.6 + i * 0.3, 0.6 + i * 0.3, 0.2, 8), '#ff6a10', -60 - i * 6, 1 + i * 2.5, -4 - i * 5, 'glow'); }
    W.studRing(-44, -4, 3, 10);

    // ============ Gloom Landing (level 5) ============
    W.slab(32, -40, 48, -56, 0, '#4a3a5a');
    K.secret(W, 'fire', 38, -50, n++, '#5a4a6a');
    K.secret(W, 'eye', 45, -46, n++);
    for (let k = 0; k < 3; k++) { W.deco(new T.CylinderGeometry(1 - k * 0.2, 1.2 - k * 0.2, 6, 8), '#2a2040', 52 + k * 5, -2 + k * 2, -58 - k * 6); W.deco(new T.ConeGeometry(1.4 - k * 0.2, 3, 8), '#3a2a5a', 52 + k * 5, 2.5 + k * 2, -58 - k * 6); }

    // ============ the docks ============
    const docks = DOCKS.map(d => {
      const L = X.LEVELS[d.level], open = d.level + 1 <= save.unlocked, rec = save.levels[d.level] || {};
      const g = new T.Group(); g.position.set(d.x, 0, d.z); W.root.add(g);
      const pad = new T.Mesh(new T.CylinderGeometry(1.5, 1.6, 0.2, 28), X.mat('#2a2a3a', 'shiny')); pad.position.y = 0.1; g.add(pad);
      const ring = new T.Mesh(new T.TorusGeometry(1.3, 0.09, 8, 28), X.mat(open ? d.color : '#6a6a72', 'glow')); ring.rotation.x = PI / 2; ring.position.y = 0.24; g.add(ring);
      if (open) { const beam = new T.Mesh(new T.CylinderGeometry(1.25, 1.25, 7, 24, 1, true), new T.MeshBasicMaterial({ color: d.color, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); beam.position.y = 3.5; g.add(beam); }
      const lab = label(`${d.level + 1}. ${L.name}`, open ? (rec.done ? 'Play again' : 'Play!') : `Locked: finish level ${d.level}`, open ? d.color : '#9a9aa6');
      lab.position.y = 4.4; g.add(lab);
      W.studRing(d.x, d.z, 2.6, 8);
      return { d, g, ring, open, cool: 0 };
    });
    let leaving = false;
    W.updaters.push((dt, a) => {
      docks.forEach(k => {
        k.ring.rotation.z += dt; k.cool -= dt;
        if (leaving || !a || a.dead || G.mode !== 'play') return;
        if (Math.hypot(a.pos.x - k.d.x, a.pos.z - k.d.z) > 1.4 || Math.abs(a.pos.y) > 1.5) return;
        if (!k.open) { if (k.cool <= 0) { G.toastMsg(`Finish level ${k.d.level} first to open this dock.`, 2.5); k.cool = 3; } return; }
        leaving = true; X.sfx('appear'); W.sparkle(a.pos, 0xffffff, 16);
        setTimeout(() => G.startLevel(k.d.level, false), 350);
      });
    });

    // where to start: by the dock you just came back from, or in the square
    const from = DOCKS.find(d => d.level === G.hubFrom);
    G.hubFrom = null;
    const start = from ? [from.x, 0, from.z + (from.z > 0 ? -3.5 : 3.5)] : [0, 0, 9];
    return { start, theme: SKY };
  }
};
})(window.XB);

/* Star-Crossed Bricks: the five story levels, one for each act of Romeo and Juliet.
   Each level has an opening area built far behind the start (around z = +300), the main area (from z = 0 toward
   negative z) and sometimes a closing area (around z = +600). Cutscenes move the team between them.
   Lines in curly quotes are Shakespeare's own words (public domain); the rest is plain English for students. */
(function (X) {
'use strict';
const T = THREE;
const PI = Math.PI;
X.LEVELS = [];
const L = X.LEVELS;

/* a few extra story characters */
X.CHARS.chorus = { name: 'The Chorus', short: 'Chorus', torso: '#1a1a22', legs: '#121218', skin: '#f2c9a0', skirt: true, hat: { type: 'hood', color: '#121218' }, trim: '#c8a040',
  face: { brows: '#3a3a3a', mouth: 'flat' }, art: 'robe', hand: null, ability: 'none', color: '#c8a040', power: '', powerText: '', desc: 'The storyteller.', book: '' };
X.CHARS.chorus.cape = '#121218'; X.CHARS.chorus.capeLining = '#c8a040';
X.CHARS.sampson = Object.assign({}, X.CHARS.guard, { name: 'Sampson', short: 'Sampson', face: { brows: '#3a2414', mouth: 'grin' }, hand: null });
X.CHARS.gregory = Object.assign({}, X.CHARS.guard, { name: 'Gregory', short: 'Gregory', face: { brows: '#3a2414', mustache: '#3a2414', mouth: 'smirk' }, hand: null });

/* ---------- lighting ---------- */
const DAY = { sky: '#9ccaf0', fog: '#cfe2f0', fogNear: 35, fogFar: 100, hemi: 0.95, hemiSky: '#fff4e0', hemiGround: '#8a7a5a', sun: '#fff0d0', sunI: 1.15 };
const HOT = { sky: '#f0d890', fog: '#f0dca8', fogNear: 35, fogFar: 95, hemi: 1.0, hemiSky: '#fff0c0', hemiGround: '#9a7a4a', sun: '#fff0b0', sunI: 1.3 };
const NIGHT = { sky: '#141a3a', fog: '#1a2244', fogNear: 25, fogFar: 80, hemi: 0.8, hemiSky: '#b8c4ff', hemiGround: '#3a3040', sun: '#c8d0ff', sunI: 0.75 };
const DAWN = { sky: '#f0b8a0', fog: '#e8c0a8', fogNear: 30, fogFar: 90, hemi: 0.9, hemiSky: '#ffe0d0', hemiGround: '#6a5a4a', sun: '#ffd0a0', sunI: 1.0 };
const INDOOR = { sky: '#1a0e0a', fog: '#2a1a10', fogNear: 30, fogFar: 85, hemi: 0.95, hemiSky: '#ffd8b0', hemiGround: '#4a2a14', sun: '#ffc890', sunI: 0.9 };
const TOMB = { sky: '#0a0c16', fog: '#0e1220', fogNear: 20, fogFar: 65, hemi: 0.7, hemiSky: '#8a9ac8', hemiGround: '#2a2a30', sun: '#a8b8e8', sunI: 0.6 };
const CONTROLS = 'Move: <b>WASD</b> / left stick &middot; Jump: <b>Space</b> / <b>A</b> (twice to double jump) &middot; Hit: <b>F</b> / <b>X</b> &middot; Power: <b>E</b> / <b>B</b> &middot; Switch hero: <b>Q</b> / <b>Y</b> &middot; Camera: <b>Z</b> <b>C</b> / right stick';

/* ---------- shared builders ---------- */
const STONE = ['#e8c8a0', '#d8a878', '#c8785a', '#e0b890', '#d89a6a', '#f0d8b0', '#b86a4a', '#e8d0b8'];
// a row of Verona houses along one side of a street; side = -1 (left) or 1 (right); x = distance of the house centre
const HG = { box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(0.5, 0.5, 1, 12), sph: new T.SphereGeometry(0.5, 8, 6) };
const HFLOWERS = ['#e8304a', '#f4f4f4', '#f0a0c0', '#f0c020', '#c050d0'];
function houses(W, z1, z2, side, x, colors) {
  x = x || 10; const w = 6, face = side * (x - w / 2) - side * 0.05, ry = -side * PI / 2;
  let z = z1;
  while (z > z2 + 0.5) {
    const len = Math.min(z - z2, 7 + Math.floor(Math.random() * 5)), zc = z - len / 2, h = 7 + Math.floor(Math.random() * 5);
    const col = X.pick(colors || STONE), trim = Math.random() < 0.5 ? '#f0e6d0' : '#e0c8a0', shut = X.pick(['#3a6a3a', '#2a5a6a', '#6a3a2a', '#3a6a3a']);
    W.box(side * x, 0, zc, w, h, len, col);
    W.box(side * x, h, zc, w + 0.5, 0.45, len + 0.3, '#a8482a', { solid: false });
    // trim along the top, a darker plinth at the bottom, and a chimney
    W.kit(face, 0, zc, ry).add(HG.box, trim, 'plain', 0, h - 0.5, 0.1, 0, len, 0.3, 0.22).add(HG.box, '#9a8a78', 'plain', 0, 0.3, 0.04, 0, len, 0.6, 0.1);
    if (Math.random() < 0.6) { const cz = zc + X.rnd(-len / 3, len / 3); W.kit(side * (x + X.rnd(-1, 1)), h + 0.45, cz, 0).add(HG.box, '#8a4a3a', 'plain', 0, 0.6, 0, 0, 0.7, 1.2, 0.7).add(HG.box, '#5a3a2a', 'plain', 0, 1.25, 0, 0, 0.85, 0.12, 0.85); }
    // a front door in the middle of the ground floor
    const door = len >= 7;
    if (door) {
      W.kit(face, 0, zc, ry).add(HG.box, trim, 'plain', 0, 1.25, 0.03, 0, 1.6, 2.5, 0.08).add(HG.box, '#5a3418', 'plain', 0, 1.05, 0.08, 0, 1.15, 2.1, 0.06)
        .add(HG.cyl, '#5a3418', 'plain', 0, 2.1, 0.08, 0, 1.15, 0.06, 1.15, PI / 2).add(HG.box, '#3a2210', 'plain', 0, 1.05, 0.12, 0, 0.05, 2.1, 0.03)
        .add(HG.sph, '#d4a017', 'shiny', 0.3, 1.1, 0.14, 0, 0.1, 0.1, 0.06).add(HG.box, '#9a948a', 'plain', 0, 0.06, 0.35, 0, 1.6, 0.12, 0.6);
      W.keepOut.push({ x: face, z: zc, r: 1.4 });
    }
    for (let y = 1.6; y < h - 1.2; y += 2.6) for (let k = zc - len / 2 + 1.3; k < zc + len / 2 - 1; k += 2.6) {
      if (door && y < 2 && Math.abs(k - zc) < 1.5) continue;
      const lit = Math.random() < 0.5, K = W.kit(face, 0, k, ry);
      K.add(HG.box, trim, 'plain', 0, y + 0.55, 0.0, 0, 0.9, 1.3, 0.06).add(HG.box, lit ? '#ffd27a' : '#3a2a2a', lit ? 'glow' : 'plain', 0, y + 0.55, 0.02, 0, 0.7, 1.1, 0.06)
        .add(HG.box, shut, 'plain', -0.55, y + 0.55, 0.03, 0, 0.3, 1.2, 0.08).add(HG.box, shut, 'plain', 0.55, y + 0.55, 0.03, 0, 0.3, 1.2, 0.08);
      if (y > 2 && Math.random() < 0.18) { // a little balcony
        K.add(HG.box, trim, 'plain', 0, y - 0.05, 0.4, 0, 1.5, 0.14, 0.8);
        for (let b = -0.6; b <= 0.61; b += 0.3) K.add(HG.cyl, '#2a2a2a', 'shiny', b, y + 0.3, 0.75, 0, 0.05, 0.6, 0.05);
        K.add(HG.box, '#2a2a2a', 'shiny', 0, y + 0.6, 0.75, 0, 1.5, 0.05, 0.05);
      } else if (Math.random() < 0.4) { // a window box of flowers
        K.add(HG.box, '#8a4a2a', 'plain', 0, y - 0.12, 0.14, 0, 0.9, 0.22, 0.28);
        for (let f = -0.36; f <= 0.37; f += 0.18) K.add(HG.sph, '#2f7a32', 'plain', f, y + 0.04, 0.14, 0, 0.18, 0.14, 0.18).add(HG.sph, X.pick(HFLOWERS), 'plain', f, y + 0.12, 0.18, 0, 0.11, 0.1, 0.11);
      }
    }
    z -= len;
  }
}
function walls(W, z1, z2, h, color, x) {
  x = x || 7.5; const d = Math.abs(z1 - z2), zc = (z1 + z2) / 2;
  W.box(-x, 0, zc, 1, h, d, color); W.box(x, 0, zc, 1, h, d, color);
}
// walls with pilasters, a top trim and optional wall lamps (for rooms)
function hall(W, z1, z2, h, color, trim, o) {
  o = o || {};
  const x = o.x || 7.5, d = Math.abs(z1 - z2), zc = (z1 + z2) / 2;
  W.box(-x, 0, zc, 1, h, d, color); W.box(x, 0, zc, 1, h, d, color);
  [-1, 1].forEach(s => {
    W.box(s * (x - 0.55), h - 0.35, zc, 0.2, 0.35, d, trim, { solid: false, cast: false });
    for (let z = z1 - 2; z > z2 + 1; z -= o.step || 4) {
      W.box(s * (x - 0.6), 0, z, 0.3, h, 0.5, trim, { solid: false, cast: false });
      if (o.lamps) W.wallLamp(s * (x - 0.8), 2.6, z - (o.step || 4) / 2, s);
    }
  });
}
function endWall(W, z, h, color, w) { W.box(0, 0, z, w || 16, h, 1, color); }
// a wall across the path with a door in the middle
function gateWall(W, z, h, color, id, o) {
  o = o || {};
  const hw = o.hw || 7.5, dw = o.dw || 4, dh = o.dh || 4;
  const side = hw - dw / 2;
  W.box(-hw + side / 2, 0, z, side, h, 1, color); W.box(hw - side / 2, 0, z, side, h, 1, color);
  if (h > dh) W.box(0, dh, z, dw, h - dh, 1, color);
  return W.door(id, 0, z, dw, dh, { d: 1, style: o.style || 'gate', color: o.doorColor, needs: o.needs });
}
function fountain(W, x, z) {
  W.deco(new T.CylinderGeometry(2.2, 2.4, 0.7, 20), '#c8c0b0', x, 0.35, z);
  W.deco(new T.CylinderGeometry(1.9, 1.9, 0.1, 20), '#5ab8d8', x, 0.66, z, 'glow');
  W.deco(new T.CylinderGeometry(0.3, 0.4, 1.8, 10), '#c8c0b0', x, 1.2, z);
  W.deco(new T.CylinderGeometry(0.9, 0.6, 0.3, 14), '#c8c0b0', x, 2.1, z);
  W.deco(new T.SphereGeometry(0.25, 10, 8), '#9ad8f0', x, 2.5, z, 'glow');
  W.addSolid(x - 2.1, 0, z - 2.1, x + 2.1, 0.7, z + 2.1);
}
// a stone balcony with a railing on its front (+z) edge; y is the top of its floor
function balcony(W, x, y, z, w, d) {
  W.box(x, y - 0.4, z, w, 0.4, d, '#d8b890');
  for (let k = -w / 2 + 0.2; k <= w / 2 - 0.2; k += 0.45) W.deco(new T.CylinderGeometry(0.06, 0.06, 0.8, 6), '#f0e0c0', x + k, y + 0.4, z + d / 2 - 0.1);
  W.box(x, y + 0.8, z + d / 2 - 0.1, w, 0.15, 0.2, '#d8b890', { solid: false });
}
// a house front facing +z, with glowing windows
function facade(W, z, h, color, w) {
  w = w || 26;
  W.box(0, 0, z, w, h, 1, color);
  W.box(0, h, z, w + 0.6, 0.5, 1.6, '#a8482a', { solid: false });
  for (let x = -w / 2 + 2; x < w / 2 - 1; x += 3.5) for (let y = 1.8; y < h - 1.5; y += 3.2) if (Math.abs(x) > 3) W.deco(new T.BoxGeometry(1.1, 1.5, 0.08), '#ffcf70', x, y + 0.75, z + 0.55, 'glow');
}
function moon(W, x, y, z) { W.deco(new T.SphereGeometry(2, 16, 12), '#fff4d0', x, y, z, 'glow'); }
function water(W, z, d) { const m = W.deco(new T.PlaneGeometry(60, d), '#2a6a8a', 0, -1.3, z, 'plain'); m.rotation.x = -PI / 2; m.castShadow = false; return m; }
function hideWhenGot(W, hint, art) { W.updaters.push(() => { if (art.got && hint.on) hint.hide(); }); }
// a lever on top of a tall block: only Romeo can leap up to it
function ledgeLever(W, x, z, id, color) {
  W.box(x, 0, z, 2.4, 4.2, 2.4, color || '#c8b090');
  W.lever(x, z, id, { y: 4.2 });
  const h = W.hintIcon(x, 5.8, z + 1.4, 'romeo'); W.on(id, () => h.hide());
}
// a hidden rose, guarded by one hero's puzzle. kind: ledge (Romeo), crack (Nurse), weeds (Friar), ring (Juliet), target (Balthasar), eye (Benvolio)
let secN = 0;
function secret(W, kind, x, z, idx) {
  const id = 'secret' + (secN++);
  if (kind === 'ledge') {
    W.box(x, 0, z, 2.4, 4.2, 2.4, '#c8b090');
    const a = W.artifact(x, 4.2, z, idx); hideWhenGot(W, W.hintIcon(x, 5.8, z + 1.4, 'romeo'), a); return a;
  }
  if (kind === 'eye') { W.eye(x, z, 2.4, { back: [x, z + 4] }); return W.artifact(x, 0, z, idx); }
  // a little brick hut with the rose inside; its open front (+z side) holds the puzzle
  const c = '#b8a888';
  W.box(x - 1.6, 0, z, 0.4, 3.6, 3.6, c); W.box(x + 1.6, 0, z, 0.4, 3.6, 3.6, c); W.box(x, 0, z - 1.6, 3.6, 3.6, 0.4, c);
  W.box(x, 3.6, z, 4, 0.4, 4, '#a8482a');
  const a = W.artifact(x, 0, z, idx);
  if (kind === 'crack') W.cracked(x, 0, z + 1.6, 2.8, 3.6, 0.4, { value: 500 });
  else if (kind === 'weeds') { W.box(x, 3, z + 1.6, 2.8, 0.6, 0.4, c); W.flame(x - 1.8, z + 1.9, x + 1.8, z + 4.6, { back: [x, z + 6] }); }
  else {
    W.box(x, 3, z + 1.6, 2.8, 0.6, 0.4, c);
    W.door(id, x, z + 1.6, 2.8, 3, { d: 0.4, style: 'gate' });
    if (kind === 'ring') W.ring(x, 3.3, z + 1.95, id); else W.target(x, 3.3, z + 1.95, id);
  }
  return a;
}
// a canal Mercutio can float across; a lever on the far side drops a plank for everyone else
function glideGap(W, zA, zB, lever, id) {
  const d = Math.abs(zA - zB);
  water(W, (zA + zB) / 2, d + 6);
  for (let i = 0; i < 9; i++) W.stud(0, 1.4 + Math.sin(i / 8 * PI) * 1.4, zA - 1 - i * (d - 2) / 8, i === 4 ? 100 : 10);
  const h = W.hintIcon(0, 2.6, zA + 1.5, 'mercutio');
  W.lever(lever[0], lever[1], id);
  W.on(id, () => { h.hide(); W.popIn(() => W.box(0, -0.6, (zA + zB) / 2, 4, 0.6, d + 0.3, '#9a7a4a')); });
}
// a narrow lane between hedges watched by Capulet lookouts; the lever past them opens the gate after
function lookouts(W, z1, z2, id, o) {
  o = o || {};
  const hw = o.hw || 7.5, zc = (z1 + z2) / 2, d = Math.abs(z1 - z2), hd = hw - 2;
  W.box(-2 - hd / 2, 0, zc, hd, 6, d, o.hedge || '#2f6a2f'); W.box(2 + hd / 2, 0, zc, hd, 6, d, o.hedge || '#2f6a2f');
  [0.18, 0.5, 0.82].forEach((t, i) => W.eye(0, z1 - d * t, 2.6, { back: [0, z1 + 2], id, noHint: i > 0 }));
  W.studLine(0, z1 - 1, 0, z2 + 1, 7, 0, 100);
  W.lever(1.2, z2 - 2.5, id);
  gateWall(W, z2 - 5.5, 6, o.wall || '#c8a080', id, { style: 'wall', doorColor: '#6b4420', hw });
}
function bossZone(W, z, back, make) {
  let started = false;
  const door = back ? W.door(null, back[0], back[1], back[2], 3.5, { open: true, y: back[3] || 0, color: '#3a3a3a' }) : null;
  W.updaters.push((dt, p) => {
    if (started || p.pos.z > z || p.pos.z < z - 40) return;
    started = true;
    if (door) door.closeDoor();
    const go = () => X.G.startBoss(make());
    if (W.bossLines && !X.G.free) X.G.cine(W.bossLines.map(x => Object.assign({}, x)), go); else go();
  });
}
// make a story figure hop along a path, then vanish
function leap(W, key, path) {
  const n = W.npcs[key]; if (!n) return;
  let seg = 0, t = 0; const from = n.pos.clone();
  W.updaters.push(function (dt) {
    if (!W.npcs[key] || seg >= path.length) return;
    t += dt / 0.5;
    const to = new T.Vector3(path[seg][0], path[seg][1], path[seg][2]);
    const k = Math.min(1, t);
    n.pos.lerpVectors(from, to, k); n.pos.y += Math.sin(k * PI) * 1.5;
    n.f.root.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
    n.anim = { air: k < 1, speed: 0 };
    if (k >= 1) { seg++; t = 0; from.copy(to); if (seg >= path.length) W.removeNpc(key, true); }
  });
}
function stalls(W, list) { list.forEach(p => W.breakable('stall', p[0], p[1], { rot: p[2] || 0, color: X.pick(['#c82a2a', '#2a5ac8', '#e0a020', '#2a8a4a']) })); }
function lying(n, on) { n.f.root.rotation.x = on ? -PI / 2 : 0; }
function golden(n) {
  n.f.root.traverse(o => { if (o.isMesh && o.material) { const m = X.mat('#e8c050', 'shiny').clone(); if (m.emissive) m.emissive.set('#3a2800'); o.material = m; } });
}
function partyBreak(W, G, id) {
  const m = G.party.find(p => p.id === id); if (!m) return;
  W.debris(new T.Vector3(m.pos.x, m.pos.y + 1, m.pos.z), [X.CHARS[id].torso, X.CHARS[id].legs, X.CHARS[id].skin], 18, 1.2);
  m.dead = true; m.f.root.visible = false; X.sfx('break');
}

/* =========================== ACT 1: TWO HOUSEHOLDS =========================== */
L.push({
  name: 'Two Households', place: 'Act 1: the streets of Verona', party: ['benvolio', 'balthasar', 'romeo', 'mercutio'], startParty: ['benvolio', 'balthasar'], joins: ['romeo', 'mercutio'],
  artifacts: ['A Bitten Thumb', "Rosaline's Lost Glove", 'The Capulet Guest List'],
  goal: 'The Capulet servants are picking a fight in the market square!',
  intro: [
    { who: 'chorus', text: '“Two households, both alike in dignity, in fair Verona, where we lay our scene, from ancient grudge break to new mutiny...”' },
    { who: 'chorus', text: "“From forth the fatal loins of these two foes a pair of star-cross'd lovers take their life.”" },
    { who: 'chorus', text: 'In other words: the Montagues and the Capulets have hated each other for so long that nobody remembers why. And this morning, the fighting starts again.' }
  ],
  outro: [
    { narr: 'Outside the Capulet house, music and torchlight spill into the street.' },
    { who: 'romeo', text: "“My mind misgives some consequence yet hanging in the stars shall bitterly begin his fearful date with this night's revels.”" },
    { who: 'mercutio', text: 'He means he has a bad feeling about tonight. He always has a bad feeling. Masks on, everyone!' },
    { who: 'benvolio', text: '“Strike, drum.”' }
  ],
  build(W, G) {
    W.killY = -4;
    // ============ the market square (opening) ============
    W.slab(-12, 304, 12, 236, 0, '#d8c8a8');
    W.box(0, 0, 304.5, 26, 1.4, 1, '#c8a888'); endWall(W, 235.5, 5, '#c8a888', 26);
    houses(W, 304, 236, -1, 15); houses(W, 304, 236, 1, 15);
    W.rug(0, 270, 6, 50, '#c8b898', '#b8a888');
    fountain(W, 0, 280);
    stalls(W, [[-9.5, 298, PI / 2], [-9.5, 288, PI / 2], [9.5, 294, -PI / 2], [9.5, 284, -PI / 2], [9.5, 252, -PI / 2]]);
    [[-7, 300], [7, 300], [-7.6, 290], [7.5, 270], [-6, 248], [6, 246]].forEach(p => W.breakable('basket', p[0], p[1]));
    W.breakable('cart', 6, 276, { rot: 0.4, color: '#8a2a2a' }); W.breakable('cart', -6, 266, { rot: -0.3 });
    [[-10.5, 278], [10.5, 266], [-10.5, 242], [10.5, 242]].forEach(p => W.breakable('flowerpot', p[0], p[1]));
    [296, 276, 256].forEach(z => { W.lampPost(-11, z); W.lampPost(11, z); });
    W.studLine(0, 301, 0, 287, 7); W.studRing(0, 280, 3.4, 14); W.studLine(-4, 250, 4, 250, 5);
    W.hintZone(301, CONTROLS, 236);
    secret(W, 'crack', -8.5, 255, 0);
    W.npc('sampson', -1.5, 0, 290, 0); W.npc('gregory', 1.5, 0, 290.5, 0);
    W.cineZone({ z: 297, zMin: 286, lines: [
      { who: 'sampson', text: '“I will bite my thumb at them; which is a disgrace to them, if they bear it.”' },
      { narr: 'Sampson bites his thumb at the Montagues. In Verona, that is about the rudest thing you can do.' },
      { who: 'balthasar', text: '“Do you bite your thumb at us, sir?”' },
      { who: 'sampson', text: '“I do bite my thumb, sir.”' },
      { who: 'gregory', text: '(whispering) Is the law on our side if you say yes?' },
      { who: 'sampson', text: '“No, sir, I do not bite my thumb at you, sir, but I bite my thumb, sir.”' },
      { who: 'benvolio', text: '“Part, fools! Put up your swords; you know not what you do.”' },
      { narr: 'Too late. Everybody is already fighting.' }
    ], post: () => { W.removeNpc('sampson', true); W.removeNpc('gregory', true); }, goal: 'Break up the brawl! Hit the Capulet servants.' });
    W.arena({ zIn: 286, frontDoor: [0, 262, 24], id: 'brawl1', msg: 'Hit them with <b>F</b> / <b>X</b>!',
      waves: [['guard', 'guard'], ['guard', 'guard', 'guard']], spawns: [[-5, 274], [5, 274], [0, 271], [-7, 282], [7, 282]] });
    W.cineZone({ z: 278, zMin: 262, needs: 'brawl1', pre: () => W.npc('tybalt', 0, 0, 266, 0), lines: [
      { who: 'tybalt', text: '“What, art thou drawn among these heartless hinds? Turn thee, Benvolio, look upon thy death.”' },
      { who: 'benvolio', text: '“I do but keep the peace: put up thy sword, or manage it to part these men with me.”' },
      { who: 'tybalt', text: '“What, drawn, and talk of peace! I hate the word, as I hate hell, all Montagues, and thee.”' },
      { who: 'balthasar', text: 'He brought friends. Big friends.' }
    ], post: () => W.removeNpc('tybalt', true), goal: "Tybalt's men are coming! Balthasar's sling (<b>Power</b>) hits from far away." });
    W.arena({ zIn: 260, frontDoor: [0, 244, 24], id: 'brawl2', msg: "Tybalt's men!",
      waves: [['guard', 'archer', 'guard'], ['brute', 'guard']], spawns: [[-6, 250], [6, 250], [0, 248], [-4, 254], [4, 254]] });
    W.cineZone({ pad: [0, 240], needs: 'brawl2', pre: () => { W.npc('prince', 0, 0, 237, 0); W.npc('capulet', -3, 0, 237.5, 0.3); W.npc('montague', 3, 0, 237.5, -0.3); X.sfx('bell'); }, lines: [
      { narr: 'Trumpets! Prince Escalus, the ruler of Verona, rides into the square.' },
      { who: 'prince', text: '“Rebellious subjects, enemies to peace!” Three times now your families have fought in my streets.' },
      { who: 'prince', text: '“If ever you disturb our streets again, your lives shall pay the forfeit of the peace.”' },
      { who: 'prince', text: 'That means: the next one who starts a fight is in very, very big trouble.' },
      { who: 'montague', text: "Benvolio, have you seen my son? Romeo wanders the sycamore grove before dawn, sighing at nothing, and won't tell anyone why." },
      { who: 'benvolio', text: "Leave it to me, uncle. I'll find out what's wrong." }
    ], to: [0, 0, 3], post: () => { ['prince', 'capulet', 'montague'].forEach(k => W.removeNpc(k)); }, goal: 'Find Romeo in the sycamore grove.' });

    // ============ the sycamore grove ============
    W.slab(-9, 6, 9, -21, 0, '#6a9a3a');
    W.box(0, 0, 6.5, 20, 1.4, 1, '#9a8a70');
    W.box(-9.5, 0, -7.5, 1, 6, 27, '#9a8a70'); W.box(9.5, 0, -7.5, 1, 6, 27, '#9a8a70');
    [[-7, 3], [7, 1], [-7.5, -14], [7.2, -5], [-2.5, -18.5]].forEach(p => W.tree(p[0], p[1]));
    [[-7, -2], [7, -16]].forEach(p => W.cypress(p[0], p[1], 0, 5));
    [[-4, 2], [4, -3], [-6.5, -17.5]].forEach(p => W.breakable('flowerpot', p[0], p[1]));
    W.breakable('basket', 3, -15); W.breakable('crate', -5, -11);
    W.box(5, 0, -11, 3, 4.2, 2, '#a89a80');
    W.studLine(0, 3, 0, -16, 8);
    secret(W, 'ledge', -5.5, -6, 1);
    W.npc('romeo', 5, 4.2, -11, 0);
    W.cineZone({ z: 0, zMin: -12, lines: [
      { narr: 'Up on the old garden wall sits Romeo, staring at the sky and sighing.' },
      { who: 'benvolio', text: '“Good morrow, cousin.”' },
      { who: 'romeo', text: '“Is the day so young?”' },
      { who: 'benvolio', text: '“But new struck nine.”' },
      { who: 'romeo', text: '“Ay me! sad hours seem long.”' },
      { narr: 'Romeo is in love with a girl called Rosaline. Rosaline is not in love with Romeo.' },
      { who: 'benvolio', text: 'Forget her, cousin! Go and look at other beauties.' },
      { who: 'romeo', text: '“Thou canst not teach me to forget.”' },
      { who: 'benvolio', text: 'Come down from there, at least. The grove gate is locked, and the lever is up on that high wall.' },
      { who: 'romeo', text: 'High walls are no trouble. I can leap like a lover in a poem.' }
    ], post: () => W.removeNpc('romeo', true), party: ['romeo', 'benvolio', 'balthasar'],
    goal: 'Switch to <b>Romeo</b> (<b>Q</b> / <b>Y</b>) and press <b>Power</b> (<b>E</b> / <b>B</b>) to leap up to the lever.' });
    W.enemy('guard', -3, -15);
    gateWall(W, -21, 6, '#9a8a70', 'groveGate', { hw: 10 });
    ledgeLever(W, 5.5, -17.5, 'groveGate');
    W.checkpoint(4);

    // ============ the street of the Capulets ============
    W.slab(-7, -21, 7, -74, 0, '#b8a890');
    houses(W, -21.5, -74, -1); houses(W, -21.5, -74, 1);
    [-26, -36, -62, -70].forEach(z => { W.lampPost(-6.4, z); W.lampPost(6.4, z); });
    stalls(W, [[5.6, -31, -PI / 2]]);
    [[5, -36], [-5, -24], [4.6, -64], [-5, -68]].forEach(p => W.breakable('barrel', p[0], p[1]));
    W.breakable('cart', 3.5, -24, { rot: -0.4 });
    W.studLine(0, -23, 0, -37, 7);
    secret(W, 'weeds', -4.6, -33, 2);
    W.npc('peter', 2, 0, -29, 0);
    W.cineZone({ z: -23, zMin: -28, lines: [
      { narr: 'A Capulet servant called Peter waves a long list in the air. He looks very worried.' },
      { who: 'peter', text: "“God gi' good e'en. I pray, sir, can you read?”" },
      { who: 'peter', text: "My master gave me this list of party guests, and I can't read a single word of it!" },
      { who: 'romeo', text: '“Signior Martino and his wife and daughters... my fair niece Rosaline...”' },
      { who: 'peter', text: '“My master is the great rich Capulet; and if you be not of the house of Montagues, I pray, come and crush a cup of wine. Rest you merry!”' },
      { who: 'benvolio', text: "Rosaline will be at Capulet's feast tonight. Go, cousin, and compare her face with some that I shall show you." },
      { who: 'benvolio', text: '“I will make thee think thy swan a crow.”' }
    ], post: () => leap(W, 'peter', [[-1, 0, -36], [0, 0, -42]]) });
    W.enemy('guard', -2, -38.5); W.enemy('archer', 2, -37);
    W.cineZone({ z: -36, zMin: -40, lines: [
      { who: 'benvolio', text: "Capulet lookouts! If their lanterns spot a Montague, they'll chase us right back." },
      { who: 'benvolio', text: 'Lucky I brought my party mask. Switch to me and press <b>Power</b>.' }
    ] });
    lookouts(W, -40, -54, 'capGate');
    W.checkpoint(-21);
    W.checkpoint(-60);
    W.cineZone({ z: -61, zMin: -67, theme: NIGHT, pre: () => W.npc('mercutio', 0, 0, -68, 0), lines: [
      { narr: "That evening. Romeo's friends gather in the torchlight, holding party masks." },
      { who: 'mercutio', text: '“Nay, gentle Romeo, we must have you dance.”' },
      { who: 'romeo', text: '“Not I, believe me: you have dancing shoes with nimble soles: I have a soul of lead.”' },
      { who: 'romeo', text: '“I dreamt a dream to-night.”' },
      { who: 'mercutio', text: "“O, then, I see Queen Mab hath been with you. She is the fairies' midwife...”" },
      { narr: 'Mercutio talks about Queen Mab, the tiny fairy who brings dreams, for quite a long time.' },
      { who: 'romeo', text: "“Peace, peace, Mercutio, peace! Thou talk'st of nothing.”" },
      { who: 'mercutio', text: '“True, I talk of dreams.” And look: a canal is in our way. I can float across it on a dream!' }
    ], post: () => W.removeNpc('mercutio'), party: ['romeo', 'benvolio', 'mercutio', 'balthasar'],
    goal: 'Switch to <b>Mercutio</b>, double jump, then <b>hold Jump</b> to float over the canal and pull the lever.' });
    // the canal
    glideGap(W, -74, -86, [3, -89], 'canalPlank');
    // the Capulet gate
    W.slab(-7, -86, 7, -110, 0, '#b8a890');
    houses(W, -86, -100, -1); houses(W, -86, -100, 1);
    [-90, -98].forEach(z => { W.lampPost(-6.4, z); W.lampPost(6.4, z); });
    W.enemy('guard', -3, -93); W.enemy('guard', 2, -96);
    gateWall(W, -100, 6, '#e0c8a0', 'feastGate');
    W.target(0, 4.9, -99.35, 'feastGate');
    W.hintZone(-89, 'The gate is locked. <b>Balthasar</b> can sling a stone at the <b>target</b> above it.', -100);
    walls(W, -100.5, -110, 5, '#e0c8a0'); endWall(W, -110.5, 5, '#e0c8a0');
    for (let x = -6; x <= 6; x += 3) W.deco(new T.SphereGeometry(0.3, 10, 8), X.pick(['#ff6a4a', '#ffd04a', '#6ad0ff']), x, 4.2, -109.8, 'glow');
    W.exitPad(0, -105, { needs: 'feastGate' });
    W.checkpoint(-87);
    return { start: [0, 0, 300], theme: DAY };
  }
});

/* =========================== ACT 1, SCENE 5: THE CAPULET FEAST =========================== */
L.push({
  name: 'The Capulet Feast', place: "Act 1: Lord Capulet's masked party", party: ['romeo', 'benvolio', 'mercutio', 'balthasar'], joins: ['juliet', 'nurse'],
  artifacts: ['A Slice of Marchpane', "Tybalt's Spare Rapier", 'A Masquerade Mask'],
  goal: 'Sneak into the Capulet garden. Benvolio can fool the lookouts.',
  intro: [
    { who: 'chorus', text: 'Tonight, Lord Capulet throws a great masked party. Everyone in Verona is invited... except the Montagues.' },
    { who: 'chorus', text: 'So, of course, four young Montagues put on masks and go anyway.' },
    { who: 'romeo', text: '“Give me a torch: I am not for this ambling; being but heavy, I will bear the light.”' },
    { who: 'mercutio', text: "He means he's too sad to dance, so he'll carry the torch. Come on, Romeo. Just one dance!" }
  ],
  outro: [
    { narr: 'The party ends. The guests go home. But Romeo cannot leave.' },
    { who: 'juliet', text: '“Go ask his name: if he be married, my grave is like to be my wedding bed.”' },
    { who: 'nurse', text: '“His name is Romeo, and a Montague; the only son of your great enemy.”' },
    { who: 'juliet', text: '“My only love sprung from my only hate! Too early seen unknown, and known too late!”' },
    { narr: 'Juliet and her Nurse can now be played in Free Play. Come back to find the roses that need their help!' }
  ],
  build(W, G) {
    W.killY = -6;
    // ============ the Capulet garden at night (opening) ============
    W.slab(-9, 304, 9, 256, 0, '#3a5a2e');
    W.box(0, 0, 304.5, 20, 1.4, 1, '#c8a888');
    walls(W, 304, 256, 6, '#2f5a2f', 9.5);
    endWall(W, 255.5, 8, '#d8b890', 20);
    moon(W, -14, 26, 230);
    [300, 266, 260].forEach(z => { W.lampPost(-8.3, z); W.lampPost(8.3, z); });
    [[-6, 302], [6, 302]].forEach(p => W.breakable('flowerpot', p[0], p[1]));
    W.cineZone({ z: 300, zMin: 294, lines: [
      { who: 'benvolio', text: 'The garden is full of Capulet lookouts. Stay behind me, and let me go first.' },
      { who: 'benvolio', text: 'With my mask on, they think I am just another party guest. I will pull the gate lever.' }
    ], goal: 'Switch to <b>Benvolio</b> and press <b>Power</b> to put on his mask.' });
    lookouts(W, 294, 280, 'gardenGate', { hw: 9, wall: '#d8b890' });
    [[-7, 270], [7, 262]].forEach(p => W.cypress(p[0], p[1], 0, 5));
    [[5, 271], [-5, 259], [3, 264]].forEach(p => W.breakable('flowerpot', p[0], p[1]));
    secret(W, 'eye', -6, 263.5, 0);
    W.studRing(0, 266, 3, 12);
    W.arena({ zIn: 271, id: 'gardenFight', msg: "Tybalt's watchmen!",
      waves: [['guard', 'guard'], ['guard', 'archer', 'guard']], spawns: [[-4, 262], [4, 262], [0, 260], [-6, 268], [6, 268]] });
    W.cineZone({ pad: [0, 259], needs: 'gardenFight', lines: [
      { who: 'mercutio', text: 'The kitchen door! Nobody ever guards the kitchen.' }
    ], to: [0, 0, 3], theme: INDOOR, goal: 'Get through the busy kitchen.' });

    // ============ the kitchen ============
    W.slab(-7, 6, 7, -24, 0, '#8a6a4a');
    hall(W, 6, -24, 6, '#e8d4b0', '#8a5a30', { lamps: true });
    endWall(W, 6.5, 6, '#e8d4b0');
    [[-5, 1], [5, 1], [-5, -9], [5, -9]].forEach(p => W.breakable('cake', p[0], p[1]));
    [[0, -4], [0, -14]].forEach(p => W.breakable('candles', p[0], p[1]));
    [[-6, -2], [-6, -3], [6, -20], [-6, -20]].forEach(p => W.breakable('barrel', p[0], p[1]));
    [[6, -2.5], [-5.5, -14]].forEach(p => W.breakable('crate', p[0], p[1]));
    W.box(-5.8, 0, -6, 1.6, 1, 4, '#9a6a3a'); W.deco(new T.BoxGeometry(1.2, 0.6, 1.2), '#ff8a30', -5.8, 1.3, -6, 'glow');
    secret(W, 'crack', 4.6, -17, 2);
    W.studLine(0, 3, 0, -10, 7);
    W.npc('peter', 0, 0, -3, PI);
    W.cineZone({ z: 2, zMin: -4, lines: [
      { who: 'peter', text: "“Where's Potpan, that he helps not to take away? He shift a trencher? he scrape a trencher!”" },
      { narr: 'Peter is complaining that Potpan, another servant, never helps clear the plates.' },
      { who: 'peter', text: '“Good thou, save me a piece of marchpane!”' },
      { narr: 'Marchpane is a sweet almond treat. Peter wants a piece saved for later.' },
      { who: 'peter', text: "Hey! You're not servants! Everybody, there are strangers in the kitchen!" }
    ], post: () => leap(W, 'peter', [[0, 0, -10], [0, 0, -18]]) });
    W.arena({ zIn: -5, frontDoor: [0, -24, 14], id: 'kitchen', msg: 'The servants want you out of their kitchen!',
      waves: [['guard', 'guard'], ['guard', 'brute']], spawns: [[-3, -18], [3, -18], [0, -20], [-4, -12], [4, -12]] });
    W.box(0, 3.5, -24, 15, 2.5, 1, '#e8d4b0');
    W.checkpoint(4);

    // ============ the great hall ============
    W.slab(-7, -24, 7, -50, 0, '#a87a50');
    hall(W, -24.5, -50, 7, '#c86a5a', '#e0b040', { lamps: true });
    W.rug(0, -37, 4, 24, '#8a1a2a', '#e0b040');
    [-30, -38, -46].forEach(z => { W.breakable('candles', -6, z); W.breakable('flowerpot', 6, z); });
    W.banner(-6.95, 3.5, -34, '#a01a2a', PI / 2, 3); W.banner(6.95, 3.5, -42, '#a01a2a', -PI / 2, 3);
    secret(W, 'ring', 4.6, -33, 1);
    W.enemy('guard', -3, -40); W.enemy('archer', 2, -44);
    W.cineZone({ z: -26, zMin: -32, pre: () => { W.npc('capulet', -1, 0, -33, 0); W.npc('ladycap', 1.2, 0, -33.3, -0.2); }, lines: [
      { who: 'capulet', text: '“Welcome, gentlemen! ladies that have their toes unplagued with corns will have a bout with you.”' },
      { narr: "Lord Capulet means: any lady without sore feet will dance with you! He doesn't know he's welcoming Montagues." },
      { who: 'capulet', text: '“You are welcome, gentlemen! Come, musicians, play.”' },
      { who: 'benvolio', text: 'The ballroom door is barred from the inside. Balthasar, can you hit the target over it?' }
    ], post: () => { W.removeNpc('capulet'); W.removeNpc('ladycap'); }, goal: 'Open the ballroom door. Hit the target with <b>Balthasar</b>.' });
    gateWall(W, -50, 6, '#c86a5a', 'ballDoor', { style: 'wall', doorColor: '#6b2a1a' });
    W.box(-8.5, 0, -50, 2, 6, 1, '#c86a5a'); W.box(8.5, 0, -50, 2, 6, 1, '#c86a5a');
    W.target(0, 4.9, -49.35, 'ballDoor');
    W.checkpoint(-25);

    // ============ the ballroom: Tybalt on the gallery ============
    W.slab(-9, -50.5, 9, -111, 0, '#e8dcc8');
    W.box(-9.5, 0, -80.75, 1, 9, 60.5, '#8a2a3a'); W.box(9.5, 0, -80.75, 1, 9, 60.5, '#8a2a3a');
    for (let z = -54; z > -104; z -= 6) { W.wallLamp(-8.9, 3, z, -1); W.wallLamp(8.9, 3, z, 1); }
    W.box(0, 0, -107.5, 18, 4, 7, '#7a4a3a');
    W.box(0, 0, -111.5, 20, 12, 1, '#8a2a3a');
    for (let x = -8.5; x <= 8.5; x += 0.7) W.deco(new T.CylinderGeometry(0.05, 0.05, 0.8, 6), '#e0b040', x, 4.4, -104.2);
    W.box(0, 4.8, -104.2, 18, 0.1, 0.15, '#e0b040', { solid: false });
    for (let k = 0; k < 8; k++) W.rug(-7 + (k % 4) * 4.7, -62 - Math.floor(k / 4) * 12, 2, 2, k % 2 ? '#1a1a1a' : '#f0f0f0', '#e0b040');
    [[-6, -60], [6, -60], [-6, -94], [6, -94]].forEach(p => W.breakable('cake', p[0], p[1]));
    [[-7.5, -70], [7.5, -70], [-7.5, -86], [7.5, -86]].forEach(p => W.breakable('candles', p[0], p[1]));
    W.studRing(0, -80, 3.5, 14);
    W.checkpoint(-51);
    W.bossLines = [
      { narr: 'In the ballroom, the music stops. Somebody on the gallery has heard a voice he knows.' },
      { who: 'tybalt', text: '“This, by his voice, should be a Montague. Fetch me my rapier, boy.”' },
      { who: 'tybalt', text: "A Montague, here, at my uncle's feast! I'll knock that mask right off his face." },
      { who: 'mercutio', text: 'He is throwing the golden goblets at us! Rude.' },
      { who: 'balthasar', text: 'When he stands under a chandelier, I will sling a stone at its chain!' }
    ];
    bossZone(W, -56, [0, -51.2, 4], () => X.Bosses.gallery({ fig: 'tybalt', name: 'Tybalt on the Gallery', z: -107, y: 4, xs: [-5, 0, 5] }));
    W.cineZone({ pad: [0, -80], needs: 'boss', pre: () => { W.npc('capulet', -3, 0, -86, 0.4); W.npc('tybalt', -5, 0, -87, 0.6); }, lines: [
      { who: 'tybalt', text: 'Uncle! That is a Montague, our enemy, come to laugh at our party!' },
      { who: 'capulet', text: '“Content thee, gentle coz, let him alone.” Young Romeo has good manners. “He shall be endured.”' },
      { who: 'capulet', text: '“Am I the master here, or you?”' },
      { who: 'tybalt', text: '“I will withdraw: but this intrusion shall now seeming sweet convert to bitter gall.”' },
      { narr: 'Tybalt storms off. He will not forget this.', fn: () => { W.removeNpc('tybalt', true); W.removeNpc('capulet'); W.npc('juliet', 1.6, 0, -84, PI); W.npc('nurse', 4.5, 0, -88, -0.4); } },
      { narr: 'And across the ballroom, Romeo sees a girl he has never seen before.' },
      { who: 'romeo', text: '“O, she doth teach the torches to burn bright!”' },
      { who: 'romeo', text: '“Did my heart love till now? forswear it, sight! For I ne’er saw true beauty till this night.”' },
      { narr: 'Rosaline who? Romeo has forgotten her completely.' },
      { who: 'romeo', text: '“If I profane with my unworthiest hand this holy shrine, the gentle sin is this: my lips, two blushing pilgrims, ready stand...”' },
      { who: 'juliet', text: "“Good pilgrim, you do wrong your hand too much... For saints have hands that pilgrims' hands do touch, and palm to palm is holy palmers' kiss.”" },
      { narr: 'Their first words to each other make a perfect sonnet, a fourteen-line love poem, as if they were made to fit together.' },
      { who: 'juliet', text: '“You kiss by the book.”' },
      { who: 'nurse', text: '“Madam, your mother craves a word with you.”' },
      { who: 'romeo', text: '“What is her mother?”' },
      { who: 'nurse', text: '“Marry, bachelor, her mother is the lady of the house.”' },
      { who: 'romeo', text: "“Is she a Capulet? O dear account! my life is my foe's debt.”" },
      { who: 'benvolio', text: 'Romeo! Time to go, before Tybalt comes back with his whole family.' }
    ], post: () => { W.removeNpc('juliet', true); W.removeNpc('nurse', true); W.trigger('met'); }, goal: 'Slip out before Tybalt comes back.' });
    W.exitPad(0, -96, { needs: 'met' });
    return { start: [0, 0, 300], theme: NIGHT };
  }
});

/* =========================== ACT 2: THE BALCONY =========================== */
L.push({
  name: 'The Balcony', place: "Act 2: the Capulet orchard, and Friar Laurence's cell", party: ['romeo', 'friar', 'mercutio', 'benvolio', 'nurse'], startParty: ['romeo'], joins: ['friar'],
  artifacts: ['A Rose by Any Other Name', "The Nurse's Fan", 'A Sprig of Rosemary'],
  goal: 'Romeo has run away from his friends. Leap the orchard wall!',
  intro: [
    { who: 'chorus', text: 'Romeo has fallen in love with Juliet, the daughter of his family’s worst enemy. And Juliet has fallen in love with him.' },
    { who: 'chorus', text: '“But passion lends them power, time means, to meet, tempering extremities with extreme sweet.”' },
    { narr: 'Romeo cannot go home. He hides from his friends in a dark lane beside the Capulet orchard.' }
  ],
  outro: [
    { narr: 'That afternoon, Juliet tells her parents she is going to confession. Instead, she hurries to Friar Laurence’s cell.' },
    { who: 'juliet', text: 'Romeo!' },
    { who: 'friar', text: '“Come, come with me, and we will make short work; for, by your leaves, you shall not stay alone till holy church incorporate two in one.”' },
    { narr: 'And so, in secret, Romeo and Juliet are married. Nobody else knows. Not their parents. Not Tybalt. Not even Mercutio.' },
    { who: 'nurse', text: "I won't tell a soul. Not one. Well... maybe just one. No! Not one." }
  ],
  build(W, G) {
    W.killY = -4;
    // ============ the lane and the orchard wall (opening) ============
    W.slab(-7, 304, 7, 284, 0, '#8a8070');
    W.box(0, 0, 304.5, 16, 1.4, 1, '#c8a888');
    houses(W, 304, 290, -1); houses(W, 304, 290, 1);
    moon(W, 10, 28, 220);
    W.lampPost(-6.3, 300); W.lampPost(6.3, 296);
    [[-5, 302], [5, 300]].forEach(p => W.breakable('barrel', p[0], p[1]));
    W.npc('mercutio', -2, 0, 305.6, PI); W.npc('benvolio', 1, 0, 305.8, PI);
    W.cineZone({ z: 302, zMin: 296, lines: [
      { who: 'mercutio', text: '“Romeo! humours! madman! passion! lover! Appear thou in the likeness of a sigh!”' },
      { who: 'benvolio', text: '“He ran this way, and leap’d this orchard wall: call, good Mercutio.”' },
      { who: 'mercutio', text: "Romeo! Oh, he's gone to bed. Come, Benvolio. “'Tis in vain to seek him here that means not to be found.”" },
      { narr: 'Romeo waits until his friends have gone. Then he looks up at the high orchard wall.' },
      { who: 'romeo', text: '“He jests at scars that never felt a wound.”' }
    ], post: () => { W.removeNpc('mercutio'); W.removeNpc('benvolio'); }, goal: 'Press <b>Power</b> (<b>E</b> / <b>B</b>) to leap up onto the orchard wall.' });
    W.box(0, 0, 289, 14, 4.2, 2, '#c8a888');
    W.box(-10, 0, 289, 6, 9, 2, '#c8a888'); W.box(10, 0, 289, 6, 9, 2, '#c8a888');
    W.studLine(-5, 289, 5, 289, 6, 4.2, 25);
    const wh = W.hintIcon(0, 5.8, 290.6, 'romeo'); W.updaters.push((dt, p) => { if (wh.on && p.pos.z < 288) wh.hide(); });
    // the orchard
    W.slab(-12, 288, 12, 246, 0, '#3a5a2e');
    walls(W, 288, 246, 9, '#c8a888', 12.5);
    [[-9, 284], [9, 280], [-9, 266], [9, 262], [-5, 274], [6, 271]].forEach(p => W.tree(p[0], p[1]));
    [[-10, 252], [10, 252]].forEach(p => W.cypress(p[0], p[1], 0, 6));
    [[-3, 280], [3, 264], [-7, 258], [7, 257]].forEach(p => W.breakable('flowerpot', p[0], p[1]));
    W.studLine(0, 285, 0, 258, 10);
    secret(W, 'ledge', 8.5, 275, 0);
    W.enemy('guard', -3, 270); W.enemy('guard', 3, 266);
    W.hintZone(286, 'Capulet guards! “If they do see thee, they will murder thee.”', 276);
    facade(W, 245.5, 11, '#e8c8a0');
    balcony(W, 0, 5, 247.2, 5, 2.4);
    W.deco(new T.BoxGeometry(2, 3, 0.1), '#ffcf70', 0, 6.5, 246.05, 'glow');
    W.npc('juliet', 0, 5, 247, 0);
    W.cineZone({ pad: [0, 253], lines: [
      { who: 'romeo', text: '“But, soft! what light through yonder window breaks? It is the east, and Juliet is the sun.”' },
      { who: 'juliet', text: '“O Romeo, Romeo! wherefore art thou Romeo? Deny thy father and refuse thy name.”' },
      { narr: "‘Wherefore’ means ‘why’, not ‘where’. Juliet doesn't know Romeo is listening. She is asking why he has to be a Montague." },
      { who: 'juliet', text: "“What's in a name? that which we call a rose by any other name would smell as sweet.”" },
      { who: 'romeo', text: "“Call me but love, and I'll be new baptized; henceforth I never will be Romeo.”" },
      { who: 'juliet', text: '“How camest thou hither, tell me, and wherefore? The orchard walls are high and hard to climb.”' },
      { who: 'romeo', text: '“With love’s light wings did I o’er-perch these walls; for stony limits cannot hold love out.”' },
      { who: 'juliet', text: '“If that thy bent of love be honourable, thy purpose marriage, send me word to-morrow.”' },
      { narr: 'From inside the house, the Nurse calls: “Madam!”' },
      { who: 'juliet', text: '“Good night, good night! parting is such sweet sorrow, that I shall say good night till it be morrow.”' },
      { who: 'romeo', text: "Married! Tomorrow! I'll run to Friar Laurence. He'll know what to do." }
    ], to: [0, 0, 3], theme: DAWN, post: () => W.removeNpc('juliet'), goal: 'Find Friar Laurence in his herb garden.' });

    // ============ the Friar's herb garden ============
    W.slab(-7, 6, 7, -24, 0, '#6a8a3a');
    W.box(0, 0, 6.5, 16, 1.4, 1, '#d8c8a8');
    walls(W, 6, -24, 3.6, '#d8c8a8');
    for (let z = 2; z > -10; z -= 3) W.box(-5.5, 0, z, 2, 0.4, 1.8, '#6a4a2a', { cast: false });
    [[-5.5, 2], [-5.5, -7]].forEach(p => W.breakable('basket', p[0], p[1]));
    W.cypress(-6.4, -20, 0, 4); W.cypress(6.4, -21, 0, 4);
    W.npc('friar', 0, 0, -6, 0);
    W.cineZone({ z: 2, zMin: -5, lines: [
      { who: 'friar', text: "“The grey-eyed morn smiles on the frowning night...” Good morning, Romeo! You're up early." },
      { who: 'friar', text: '“Within the infant rind of this small flower poison hath residence and medicine power.”' },
      { narr: 'The Friar knows that the same plant can heal you or harm you. Remember that. It will matter later.' },
      { who: 'romeo', text: "Father, I'm in love! With Juliet, Capulet's daughter. Marry us today!" },
      { who: 'friar', text: '“Holy Saint Francis, what a change is here! Is Rosaline, whom thou didst love so dear, so soon forsaken?”' },
      { who: 'friar', text: "“In one respect I'll thy assistant be; for this alliance may so happy prove, to turn your households' rancour to pure love.”" },
      { narr: 'The Friar hopes the wedding will end the feud between the families.' },
      { who: 'friar', text: '“Wisely and slow; they stumble that run fast.” Mind the poison weeds. Let me go first.' }
    ], post: () => W.removeNpc('friar'), party: ['romeo', 'friar'], goal: '<b>Friar Laurence</b> can walk safely through poison weeds. Pull the lever behind them.' });
    W.flame(-7, -11, 7, -17, { id: 'herbGate', back: [0, -8] });
    W.lever(3, -20, 'herbGate');
    gateWall(W, -24, 5, '#d8c8a8', 'herbGate');
    secret(W, 'weeds', 4.6, -4, 1);
    W.checkpoint(4);

    // ============ the street ============
    W.slab(-7, -24, 7, -80, 0, '#c8b898');
    houses(W, -24.5, -80, -1); houses(W, -24.5, -80, 1);
    [-28, -50, -66].forEach(z => { W.lampPost(-6.4, z); W.lampPost(6.4, z); });
    stalls(W, [[-5.6, -30, PI / 2]]);
    W.cineZone({ z: -27, zMin: -33, pre: () => { W.npc('mercutio', -2, 0, -34, PI); W.npc('benvolio', 1, 0, -34.5, PI); }, lines: [
      { who: 'mercutio', text: '“Where the devil should this Romeo be? Came he not home to-night?”' },
      { who: 'benvolio', text: "Tybalt has sent a letter to Romeo's house. A challenge to a duel!" },
      { who: 'mercutio', text: 'Here he comes! Romeo, you gave us the slip last night!' },
      { narr: 'Then, down the street, comes the Nurse, with Peter carrying her enormous fan.', fn: () => { W.npc('nurse', 3, 0, -36, PI); W.npc('peter', 4.5, 0, -37, PI); } },
      { who: 'mercutio', text: '“A sail, a sail!”' },
      { who: 'nurse', text: '“Peter, my fan.”' },
      { who: 'mercutio', text: "“Good Peter, to hide her face; for her fan's the fairer face.”" },
      { who: 'nurse', text: '“Out upon you! what a man are you!” Romeo! A word, in private. My young lady sent me.' },
      { who: 'romeo', text: "“Bid her devise some means to come to shrift this afternoon; and there she shall at Friar Laurence' cell be shrived and married.”" },
      { who: 'nurse', text: "“This afternoon, sir? well, she shall be there.” Now walk with me. There's a cracked old wall on the way, and I'll knock it flat myself." }
    ], post: () => { ['mercutio', 'benvolio', 'nurse', 'peter'].forEach(k => W.removeNpc(k)); }, party: ['romeo', 'friar', 'mercutio', 'benvolio', 'nurse'],
    goal: "Smash the cracked wall with <b>the Nurse</b>'s rolling pin." });
    W.cracked(0, 0, -40, 14, 5, 1, { color: '#c8a888', value: 800 });
    W.arena({ zIn: -42, frontDoor: [0, -58, 14], id: 'streetFight', msg: "Tybalt's men are looking for Romeo!",
      waves: [['guard', 'archer'], ['brute', 'guard', 'guard']], spawns: [[-4, -52], [4, -52], [0, -54], [-3, -48], [3, -48]] });
    W.box(0, 3.5, -58, 15, 3, 1, '#c8a888');
    secret(W, 'target', -4.6, -50, 2);
    [[5.5, -45], [5.5, -46]].forEach(p => W.breakable('crate', p[0], p[1]));
    lookouts(W, -60, -72, 'cellGate');
    W.checkpoint(-25); W.checkpoint(-59);
    glideGap(W, -80, -92, [-3, -95], 'cellPlank');
    W.cineZone({ z: -78, zMin: -80, lines: [{ who: 'mercutio', text: "A canal! Leave this to me. I'll float across on Queen Mab's wings and drop the plank." }] });
    // ============ Friar Laurence's cell ============
    W.slab(-7, -92, 7, -112, 0, '#b8a080');
    hall(W, -92, -112, 5, '#d8c8a8', '#7a5a3a', { lamps: true });
    endWall(W, -112.5, 5, '#d8c8a8');
    [[-5.5, -97], [5.5, -100]].forEach(p => W.breakable('candles', p[0], p[1]));
    [[-5.5, -103], [5.5, -107], [-5.5, -108]].forEach(p => W.breakable('basket', p[0], p[1]));
    W.breakable('flowerpot', 5.5, -96);
    W.deco(new T.BoxGeometry(3, 1.6, 0.4), '#8a6a3a', 0, 3.6, -111.8);
    W.exitPad(0, -106);
    W.checkpoint(-93);
    return { start: [0, 0, 300], theme: NIGHT };
  }
});

/* =========================== ACT 3: A PLAGUE ON BOTH YOUR HOUSES =========================== */
L.push({
  name: 'A Plague on Both Your Houses', place: 'Act 3: a hot afternoon in Verona', party: ['benvolio', 'mercutio', 'balthasar', 'romeo', 'nurse'], startParty: ['benvolio', 'mercutio', 'balthasar'], joins: [],
  artifacts: ["Mercutio's Last Joke", 'The Prince’s Decree', 'A Lark’s Feather'],
  goal: 'The Capulets are out in the streets, and the day is hot.',
  intro: [
    { who: 'chorus', text: 'Act 3. One hour after the secret wedding.' },
    { who: 'benvolio', text: "“I pray thee, good Mercutio, let's retire: the day is hot, the Capulets abroad, and, if we meet, we shall not 'scape a brawl.”" },
    { who: 'mercutio', text: '“By my heel, I care not.”' }
  ],
  outro: [
    { narr: 'Romeo climbs down from the balcony and rides away to Mantua.' },
    { who: 'juliet', text: '“O God, I have an ill-divining soul! Methinks I see thee, now thou art below, as one dead in the bottom of a tomb.”' },
    { narr: 'Downstairs, Lord and Lady Capulet have news for Juliet. Big news. Terrible news.' }
  ],
  build(W, G) {
    W.killY = -4;
    // ============ the hot piazza (opening) ============
    W.slab(-12, 304, 12, 250, 0, '#e8d0a0');
    W.box(0, 0, 304.5, 26, 1.4, 1, '#d8b890');
    houses(W, 304, 250, -1, 15); houses(W, 304, 250, 1, 15);
    fountain(W, 0, 288);
    stalls(W, [[-9.5, 298, PI / 2], [9.5, 292, -PI / 2], [-9.5, 284, PI / 2]]);
    [[-7, 302], [7, 301], [8, 284], [-8, 278]].forEach(p => W.breakable('basket', p[0], p[1]));
    W.studLine(0, 301, 0, 293, 5); W.studRing(0, 288, 3.4, 14);
    W.arena({ zIn: 296, frontDoor: [0, 280, 24], id: 'piazza', msg: 'Capulets! It’s a brawl!',
      waves: [['guard', 'guard', 'guard'], ['archer', 'guard', 'brute']], spawns: [[-6, 284], [6, 284], [0, 282], [-5, 294], [8, 292]] });
    // the crate barricade: three targets for Balthasar
    W.door('crates', 0, 272, 24, 4.5, { style: 'crates', needs: 3, d: 1.4 });
    [-6, 0, 6].forEach((x, i) => { W.box(x, 0, 274, 0.6, 2.6, 0.6, '#8a6a3a'); W.target(x, 3.1, 274.4, 'crates', { noHint: i > 0 }); });
    W.cineZone({ z: 279, zMin: 274, needs: 'piazza', lines: [{ who: 'balthasar', text: 'A wall of crates! Three targets on the posts. Leave them to my sling.' }] });
    secret(W, 'crack', -8.5, 290, 0);
    endWall(W, 249.5, 6, '#d8b890', 26);
    W.cineZone({ z: 268, zMin: 250, pre: () => { W.npc('tybalt', 0, 0, 258, 0); W.npc('guard', -2.5, 0, 257, 0.2, { key: 'g1' }); }, lines: [
      { who: 'tybalt', text: '“Mercutio, thou consort’st with Romeo.”' },
      { who: 'mercutio', text: '“Consort! what, dost thou make us minstrels?”' },
      { narr: '‘Consort’ means ‘hang around with’, but it also means a band of musicians. Mercutio is twisting Tybalt’s words to make him angrier.', fn: () => W.npc('romeo', 4, 0, 262, -PI / 2) },
      { who: 'tybalt', text: '“Romeo, the love I bear thee can afford no better term than this: thou art a villain.”' },
      { who: 'romeo', text: '“Tybalt, the reason that I have to love thee doth much excuse the appertaining rage to such a greeting.”' },
      { narr: "Romeo will not fight. Tybalt is Juliet's cousin, so now he is Romeo's family too. But Romeo can't tell anyone that." },
      { who: 'mercutio', text: '“O calm, dishonourable, vile submission!” Tybalt, you rat-catcher, will you walk?' },
      { narr: 'Mercutio and Tybalt fight. Romeo jumps between them to stop it, and under Romeo’s arm, Tybalt’s sword strikes Mercutio.' },
      { who: 'mercutio', text: "“I am hurt. A plague o' both your houses!”" },
      { who: 'mercutio', text: '“Ask for me to-morrow, and you shall find me a grave man.”' },
      { narr: 'Even now, Mercutio makes a joke: a ‘grave’ man is a serious man, and a man in a grave.' },
      { who: 'mercutio', text: "“Why the devil came you between us? I was hurt under your arm.” A plague o' both your houses...", fn: () => partyBreak(W, G, 'mercutio') },
      { narr: "Mercutio falls to pieces, and is gone. Romeo's best friend died because Romeo tried to stop the fight." },
      { who: 'romeo', text: "“This day's black fate on more days doth depend; this but begins the woe, others must end.”" },
      { narr: 'Tybalt runs. And Romeo, furious, chases after him.' }
    ], to: [0, 0, 3], post: () => { W.removeNpc('tybalt'); W.removeNpc('g1'); W.removeNpc('romeo'); }, party: ['romeo', 'benvolio', 'balthasar'], goal: 'Chase Tybalt through the streets!' });

    // ============ the chase ============
    W.slab(-7, 6, 7, -86, 0, '#d8c0a0');
    W.box(0, 0, 6.5, 16, 1.4, 1, '#d8b890');
    houses(W, 6, -86, -1); houses(W, 6, -86, 1);
    [-4, -20, -46, -64, -80].forEach(z => { W.lampPost(-6.4, z); W.lampPost(6.4, z); });
    [[-5, 0], [5, -2], [-5.5, -8]].forEach(p => W.breakable('basket', p[0], p[1]));
    W.enemy('guard', -2, -6); W.enemy('guard', 2, -9);
    gateWall(W, -14, 6, '#d8b890', 'chase1');
    ledgeLever(W, -4.6, -10.5, 'chase1');
    W.hintZone(-3, 'A locked gate. <b>Romeo</b> can leap up to the lever with his <b>Power</b>.', -14);
    W.studLine(0, -16, 0, -22, 4);
    lookouts(W, -24, -38, 'chase2');
    W.enemy('archer', -3, -52); W.enemy('guard', 2, -56); W.enemy('watch', 0, -66); W.enemy('guard', -3, -72);
    stalls(W, [[5.6, -50, -PI / 2], [-5.6, -62, PI / 2]]);
    [[-5, -76], [5, -79], [4.6, -60]].forEach(p => W.breakable('barrel', p[0], p[1]));
    secret(W, 'ledge', 4.6, -69, 1);
    secret(W, 'ring', -4.6, -81, 2);
    W.studLine(0, -46, 0, -80, 12);
    gateWall(W, -86, 6, '#d8b890', 'square');
    W.target(0, 4.9, -85.35, 'square');
    W.hintZone(-75, 'Tybalt barred the gate behind him. <b>Balthasar</b>, hit the target!', -86);
    W.checkpoint(4); W.checkpoint(-15); W.checkpoint(-44);
    // ============ the square: the duel ============
    W.slab(-9, -86.5, 9, -128, 0, '#e8d8b8');
    W.box(-9.5, 0, -107.25, 1, 8, 41.5, '#d8b890'); W.box(9.5, 0, -107.25, 1, 8, 41.5, '#d8b890');
    W.box(-8.5, 0, -86, 2, 6, 1, '#d8b890'); W.box(8.5, 0, -86, 2, 6, 1, '#d8b890');
    endWall(W, -128.5, 8, '#d8b890', 20);
    W.checkpoint(-87);
    W.bossLines = [
      { narr: 'In the main square, Tybalt waits for Romeo, his sword still drawn.' },
      { who: 'romeo', text: '“Away to heaven, respective lenity, and fire-eyed fury be my conduct now!”' },
      { who: 'tybalt', text: '“Thou, wretched boy, that didst consort him here, shalt with him hence.”' },
      { who: 'romeo', text: '“This shall determine that.”' },
      { who: 'benvolio', text: 'He charges like a bull! Dodge him so he crashes into a pillar, then strike!' }
    ];
    bossZone(W, -90, [0, -87.2, 4], () => X.Bosses.duel({ fig: 'tybalt', name: 'Tybalt, Prince of Cats', z: -110, xr: 8.5, zr: 13, hp: 4, pillarColor: '#e0c8a0' }));
    W.cineZone({ pad: [0, -112], needs: 'boss', pre: () => { W.npc('prince', 0, 0, -123, 0); W.npc('ladycap', -3, 0, -122, 0.3); W.npc('montague', 3, 0, -122, -0.3); W.npc('watch', -6, 0, -120, 0.6, { key: 'w1' }); W.npc('watch', 6, 0, -120, -0.6, { key: 'w2' }); X.sfx('bell'); }, lines: [
      { narr: 'Tybalt falls to pieces in the square. Mercutio is gone, and now Tybalt is gone too.' },
      { who: 'benvolio', text: '“Romeo, away, be gone! The citizens are up, and Tybalt slain. Stand not amazed: the prince will doom thee death.”' },
      { who: 'romeo', text: "“O, I am fortune's fool!”" },
      { who: 'prince', text: '“Where are the vile beginners of this fray?”' },
      { who: 'ladycap', text: '“Romeo slew Tybalt, Romeo must not live.”' },
      { who: 'montague', text: "“Not Romeo, prince, he was Mercutio's friend.” Tybalt started it!" },
      { who: 'prince', text: '“And for that offence immediately we do exile him hence.”' },
      { who: 'prince', text: "“Let Romeo hence in haste, else, when he's found, that hour is his last.”" },
      { narr: 'Exiled means sent away forever. Romeo must leave Verona for the city of Mantua by morning, or die.' },
      { narr: "That night, the Nurse finds Romeo hiding in Friar Laurence's cell, and brings him Juliet's ring." },
      { who: 'nurse', text: 'She wants to see you, you silly boy. Come on. The garden door is locked, but I have my rolling pin.' }
    ], to: [0, 0, 598], theme: NIGHT, party: ['romeo', 'nurse'], post: () => { ['prince', 'ladycap', 'montague', 'w1', 'w2'].forEach(k => W.removeNpc(k)); }, goal: "Smash the garden door with <b>the Nurse</b>, then leap up to Juliet's balcony with <b>Romeo</b>." });

    // ============ the Capulet orchard at night (closing) ============
    W.slab(-9, 602, 9, 556, 0, '#3a5a2e');
    W.box(0, 0, 602.5, 20, 1.4, 1, '#c8a888');
    walls(W, 602, 556, 9, '#c8a888', 9.5);
    moon(W, -12, 26, 520);
    W.box(-5.5, 0, 590, 7, 7, 1, '#c8a888'); W.box(5.5, 0, 590, 7, 7, 1, '#c8a888'); W.box(0, 4, 590, 4, 3, 1, '#c8a888');
    W.cracked(0, 0, 590, 4, 4, 1, { color: '#a88a68', value: 600 });
    [[-6, 598], [6, 597]].forEach(p => W.breakable('flowerpot', p[0], p[1]));
    [[-7, 584], [7, 578], [-7, 568]].forEach(p => W.tree(p[0], p[1]));
    [[-4, 586], [4, 574]].forEach(p => W.breakable('flowerpot', p[0], p[1]));
    W.studLine(0, 587, 0, 566, 8);
    facade(W, 555.5, 12, '#e8c8a0', 20);
    W.box(0, 3.8, 557.5, 5, 0.4, 3, '#d8b890');
    for (let k = -2.3; k <= 2.31; k += 0.46) W.deco(new T.CylinderGeometry(0.06, 0.06, 0.8, 6), '#f0e0c0', k, 4.6, 558.9);
    W.deco(new T.BoxGeometry(2, 3, 0.1), '#ffcf70', 0, 5.7, 556.05, 'glow');
    const bh = W.hintIcon(0, 6.4, 560, 'romeo');
    W.npc('juliet', 0, 4.2, 556.6, 0);
    W.cineZone({ pad: [0, 557.8, 4.2], lines: [
      { who: 'juliet', text: '“Wilt thou be gone? it is not yet near day: it was the nightingale, and not the lark.”' },
      { narr: 'The nightingale sings at night. The lark sings at dawn. Juliet is pretending it is still night, so Romeo can stay.' },
      { who: 'romeo', text: '“It was the lark, the herald of the morn, no nightingale.”' },
      { who: 'romeo', text: '“I must be gone and live, or stay and die.”' },
      { who: 'nurse', text: '(from below) “Madam! Your lady mother is coming to your chamber!”' },
      { who: 'romeo', text: "“Farewell, farewell! one kiss, and I'll descend.”" },
      { who: 'juliet', text: "“O, think'st thou we shall ever meet again?”" },
      { who: 'romeo', text: '“I doubt it not.”' }
    ], theme: DAWN, post: () => { bh.hide(); W.removeNpc('juliet'); W.trigger('farewell'); }, goal: 'Climb down and ride for Mantua.' });
    W.exitPad(5, 563, { needs: 'farewell' });
    return { start: [0, 0, 300], theme: HOT };
  }
});

/* =========================== ACTS 4 AND 5: STAR-CROSSED LOVERS =========================== */
L.push({
  name: 'Star-Crossed Lovers', place: 'Acts 4 and 5: Verona, Mantua, and the Capulet tomb', party: ['juliet', 'nurse', 'friar', 'romeo', 'balthasar'], startParty: ['juliet', 'nurse'], joins: [], sombre: true,
  artifacts: ["Friar Laurence's Vial", 'The Letter That Never Arrived', 'Two Golden Statues'],
  goal: 'Get out of the house and find Friar Laurence.',
  intro: [
    { who: 'chorus', text: 'Romeo has been banished to Mantua. Juliet is alone in Verona.' },
    { who: 'chorus', text: 'And her parents, who know nothing of her secret wedding, have made a plan of their own.' }
  ],
  outro: [
    { narr: 'Inside the Capulet tomb, Romeo finds Juliet. She looks as if she is only sleeping.', cam: [0, 1.4, -184], fn: () => { if (X.W.exit) X.W.exit.g.visible = false; } },
    { narr: 'She IS only sleeping. But Romeo does not know that.' },
    { who: 'romeo', text: "“O my love! my wife! Death, that hath suck'd the honey of thy breath, hath had no power yet upon thy beauty.”" },
    { who: 'romeo', text: '“Eyes, look your last! Arms, take your last embrace!”' },
    { narr: "Romeo drinks the apothecary's poison, and lies down beside Juliet. “Thus with a kiss I die.”", cam: [0, 1.2, -183], fn: () => { const G = X.G, W = X.W; G.party.forEach(m => { m.dead = true; m.f.root.visible = false; }); const n = W.npc('romeo', 1.6, 0.25, -182.5, 0, { key: 'romeoL' }); lying(n, true); } },
    { narr: 'A few minutes later, Juliet wakes up. And Friar Laurence comes running in, too late.', fn: () => { const W = X.W; const j = W.npcs.juliet; if (j) { lying(j, false); j.pos.set(-1.4, 0, -182); j.f.root.rotation.y = PI / 2; } W.npc('friar', -3.5, 0, -178.5, PI * 0.8); } },
    { who: 'friar', text: '“A greater power than we can contradict hath thwarted our intents. Come, come away.”' },
    { who: 'juliet', text: "“What's here? a cup, closed in my true love's hand?”" },
    { who: 'juliet', text: '“Go, get thee hence, for I will not away.”', fn: () => X.W.removeNpc('friar') },
    { narr: 'Juliet will not live without Romeo. She stays beside him, and the story ends the way the Chorus warned us it would, at the very beginning.', cam: [0, 1.2, -183], fn: () => { const j = X.W.npcs.juliet; if (j) { lying(j, true); j.pos.set(0.2, 0.25, -182.5); j.f.root.rotation.y = 0; } } },
    { narr: 'The Watch comes. Then the Prince. Then the Capulets and the Montagues. Together, at last, and too late.', fn: () => { const W = X.W; X.sfx('bell'); W.npc('prince', -3.5, 0, -178.5, PI * 0.8); W.npc('capulet', -5, 0, -181, PI * 0.65); W.npc('montague', 5, 0, -181, -PI * 0.65); W.npc('friar', 3.5, 0, -178.5, -PI * 0.8); } },
    { who: 'friar', text: 'I will tell you everything: the secret wedding, the sleeping potion, and the letter that never arrived.' },
    { who: 'prince', text: '“Capulet! Montague! See, what a scourge is laid upon your hate, that heaven finds means to kill your joys with love.”' },
    { who: 'capulet', text: '“O brother Montague, give me thy hand.”' },
    { who: 'montague', text: '“For I will raise her statue in pure gold; that while Verona by that name is known, there shall no figure at such rate be set as that of true and faithful Juliet.”' },
    { who: 'capulet', text: "“As rich shall Romeo's by his lady's lie; poor sacrifices of our enmity!”", fn: () => { const W = X.W; W.removeNpc('romeoL'); W.removeNpc('juliet'); W.box(0, 0, -182, 4, 1, 2, '#e8c050', { solid: false }); const a = W.npc('romeo', 0.8, 1, -182, 0, { key: 'statueR' }), b = W.npc('juliet', -0.8, 1, -182, 0, { key: 'statueJ' }); golden(a); golden(b); W.sparkle(new T.Vector3(0, 2, -182), 0xffd060, 30); } },
    { narr: 'The feud is over. Two golden statues stand side by side, so that Verona will never forget what hate cost both families.', cam: [0, 2, -182] },
    { who: 'prince', text: '“A glooming peace this morning with it brings; the sun, for sorrow, will not show his head.”' },
    { who: 'prince', text: '“For never was a story of more woe than this of Juliet and her Romeo.”' }
  ],
  build(W, G) {
    W.killY = -4;
    // ============ the Capulet house (opening) ============
    W.slab(-7, 304, 7, 258, 0, '#a87a50');
    hall(W, 304, 258, 6, '#e8d4b0', '#8a5a30', { lamps: true });
    endWall(W, 304.5, 6, '#e8d4b0'); endWall(W, 257.5, 6, '#e8d4b0');
    W.rug(0, 290, 4, 18, '#8a1a2a', '#e0b040');
    [[-5.5, 300], [5.5, 296], [-5.5, 288], [5.5, 284]].forEach(p => W.breakable('cake', p[0], p[1]));
    [[0, 292], [-5.5, 282]].forEach(p => W.breakable('candles', p[0], p[1]));
    [[5.5, 300], [-5.5, 294]].forEach(p => W.breakable('flowerpot', p[0], p[1]));
    W.studLine(0, 301, 0, 283, 8);
    W.hintZone(302, CONTROLS, 280);
    W.npc('ladycap', -1, 0, 297, PI); W.npc('capulet', 1.5, 0, 297.3, PI);
    W.cineZone({ z: 302, zMin: 296, lines: [
      { who: 'ladycap', text: "“Marry, my child, early next Thursday morn, the gallant, young and noble gentleman, the County Paris, at Saint Peter's Church, shall happily make thee there a joyful bride.”" },
      { who: 'juliet', text: '“He shall not make me there a joyful bride!”' },
      { who: 'capulet', text: '“Hang thee, young baggage! disobedient wretch!” You will marry Paris on Thursday, or never see my face again!' },
      { narr: 'Lord Capulet is furious. And Juliet cannot tell anyone the truth: she is already married, to Romeo.' },
      { who: 'nurse', text: "“I think it best you married with the County. O, he's a lovely gentleman! Romeo's a dishclout to him.”" },
      { narr: 'Even the Nurse wants Juliet to forget Romeo. A dishclout is a dirty old dishcloth.' },
      { who: 'juliet', text: "“I'll to the friar, to know his remedy.”" },
      { who: 'nurse', text: "Oh, my lamb. Don't look at me like that. Fine! I'll help you get out of the house. But that's all!" }
    ], post: () => { W.removeNpc('ladycap'); W.removeNpc('capulet'); }, goal: 'The servants are rushing about getting ready for the wedding. Get past them!' });
    W.arena({ zIn: 294, frontDoor: [0, 280, 14], id: 'prep', msg: 'Wedding chaos!',
      waves: [['guard', 'guard'], ['guard', 'guard', 'brute']], spawns: [[-4, 284], [4, 284], [0, 282], [-3, 290], [3, 290]] });
    W.box(0, 3.5, 280, 15, 2.5, 1, '#e8d4b0');
    gateWall(W, 274, 6, '#e8d4b0', 'backDoor', { style: 'wall', doorColor: '#6b3a1a' });
    W.ring(0, 3.1, 274.65, 'backDoor');
    W.hintZone(279, 'The back door is stuck. <b>Juliet</b> can throw her rope ladder at the <b>ring</b> and pull.', 274);
    secret(W, 'crack', 4.6, 266, 0);
    W.breakable('candles', -5.5, 268); W.breakable('cake', -5.5, 263);
    W.cineZone({ pad: [0, 261], lines: [
      { who: 'nurse', text: 'Quick, out through the garden, before your father sees!' }
    ], to: [0, 0, 3], theme: DAY, goal: "Find Friar Laurence's cell." });

    // ============ the road to the Friar ============
    W.slab(-7, 6, 7, -30, 0, '#c8b898');
    W.box(0, 0, 6.5, 16, 1.4, 1, '#d8c8a8');
    houses(W, 6, -10, -1); houses(W, 6, -10, 1);
    walls(W, -10, -30, 3.6, '#d8c8a8');
    W.npc('friar', 0, 0, -6, PI);
    W.cineZone({ z: 1, zMin: -4, lines: [
      { who: 'friar', text: 'Juliet! I have heard the news. Paris, on Thursday! Come, we have no time to lose.' }
    ], post: () => W.removeNpc('friar'), party: ['juliet', 'nurse', 'friar'], goal: 'Smash the cracked wall with <b>the Nurse</b>, then let <b>the Friar</b> cross the weeds.' });
    W.cracked(0, 0, -10, 14, 5, 1, { color: '#c8a888', value: 600 });
    W.flame(-7, -15, 7, -21, { id: 'cellGate', back: [0, -12.5] });
    W.lever(3, -24, 'cellGate');
    gateWall(W, -29, 5, '#d8c8a8', 'cellGate');
    [[-5.5, -12], [5.5, -12.5]].forEach(p => W.breakable('basket', p[0], p[1]));
    secret(W, 'eye', -4.4, -25.5, 1);
    W.checkpoint(4);
    // ============ the Friar's cell ============
    W.slab(-7, -29, 7, -50, 0, '#b8a080');
    hall(W, -29.5, -50, 5, '#d8c8a8', '#7a5a3a', { lamps: true });
    endWall(W, -50.5, 5, '#d8c8a8');
    [[-5.5, -34], [5.5, -38]].forEach(p => W.breakable('candles', p[0], p[1]));
    [[-5.5, -40]].forEach(p => W.breakable('basket', p[0], p[1]));
    W.npc('paris', 0, 0, -38, 0);
    W.cineZone({ z: -31, zMin: -36, lines: [
      { who: 'paris', text: '“Happily met, my lady and my wife!”' },
      { who: 'juliet', text: '“That may be, sir, when I may be a wife.”' },
      { who: 'paris', text: '“That may be must be, love, on Thursday next.” Until then, my lady!', fn: () => W.removeNpc('paris', true) },
      { who: 'friar', text: 'Listen carefully. “Take thou this vial... and this distilled liquor drink thou off.”' },
      { narr: 'This potion will make Juliet sleep so deeply that everyone will think she has died. In forty-two hours, she will wake up.' },
      { who: 'friar', text: '“In the meantime, against thou shalt awake, shall Romeo by my letters know our drift, and hither shall he come.”' },
      { narr: 'The plan: Juliet’s family will lay her in the Capulet tomb. The Friar will send Romeo a letter. Romeo will come back and be there when she wakes.' },
      { who: 'juliet', text: '“Give me, give me! O, tell not me of fear!”' },
      { narr: 'That night, Juliet drinks the potion. In the morning, her family finds her and believes she is gone. Instead of a wedding, there is a funeral.' },
      { narr: "Friar Laurence's letter is sent to Mantua. But the messenger is stopped by a sickness in the town, and the letter never arrives." }
    ], to: [0, 0, -57], theme: DAY, party: ['romeo', 'balthasar'], goal: 'In Mantua, Romeo waits for news from Verona.' });

    // ============ Mantua ============
    const MANTUA = ['#e8d8b0', '#c8b890', '#d8a888', '#b8c0a0'];
    W.slab(-7, -54, 7, -100, 0, '#d0c0a8');
    W.box(0, 0, -53.5, 16, 1.4, 1, '#d8c8a8');
    houses(W, -54, -100, -1, 10, MANTUA); houses(W, -54, -100, 1, 10, MANTUA);
    [-60, -76, -92].forEach(z => { W.lampPost(-6.4, z); W.lampPost(6.4, z); });
    W.cineZone({ z: -59, zMin: -64, lines: [
      { who: 'romeo', text: '“My dreams presage some joyful news at hand.”' },
      { who: 'romeo', text: 'Balthasar! News from Verona! How is my lady? Is my father well? How fares my Juliet?' },
      { who: 'balthasar', text: '“Her body sleeps in Capel’s monument.”' },
      { narr: "Balthasar saw Juliet's funeral with his own eyes. He knows nothing about the Friar's plan. And the letter never came." },
      { who: 'romeo', text: '“Is it e’en so? then I defy you, stars!”' },
      { narr: 'Romeo goes to a poor apothecary, a seller of medicines, and buys a poison. Then he sets out for Verona as fast as he can.' }
    ], goal: 'Ride for Verona!' });
    W.enemy('watch', -2, -68); W.enemy('watch', 2, -72);
    gateWall(W, -78, 6, '#d8c8a8', 'mantua1');
    ledgeLever(W, 4.6, -74.5, 'mantua1');
    [[-5.5, -66], [-5.5, -70]].forEach(p => W.breakable('barrel', p[0], p[1]));
    stalls(W, [[-5.6, -84, PI / 2]]);
    W.enemy('watch', 0, -86); W.enemy('archer', -2, -90);
    gateWall(W, -96, 6, '#d8c8a8', 'mantua2');
    W.target(0, 4.9, -95.35, 'mantua2');
    W.hintZone(-82, 'The city gate is shut for the night. <b>Balthasar</b>, hit the target!', -96);
    endWall(W, -100.5, 4, '#d8c8a8');
    W.cineZone({ pad: [0, -98.3], lines: [
      { narr: 'Romeo and Balthasar ride through the night, all the way back to Verona.' }
    ], to: [0, 0, -120], theme: TOMB, goal: 'Find the Capulet tomb.' });
    W.checkpoint(-55); W.checkpoint(-79);

    // ============ the churchyard ============
    W.slab(-9, -117, 9, -164, 0, '#3a4a3a');
    W.box(0, 0, -116.5, 20, 1.4, 1, '#8a8a90');
    walls(W, -117, -164, 6, '#7a7a80', 9.5);
    W.cypress(7, -126, 0, 6);
    for (let k = 0; k < 4; k++) { const x = (k % 2 ? 1 : -1) * 6.5, z = -121 - k * 2.4; W.box(x, 0, z, 1, 1.4, 0.3, '#9a9aa0'); W.deco(new T.CylinderGeometry(0.5, 0.5, 0.3, 12), '#9a9aa0', x, 1.4, z).rotation.x = PI / 2; }
    W.lampPost(-8, -122); W.lampPost(8, -122);
    moon(W, 12, 24, -200);
    secret(W, 'ledge', -5.6, -129.5, 2);
    W.cineZone({ z: -121, zMin: -126, lines: [
      { who: 'romeo', text: 'Leave me here, Balthasar. Take this letter to my father in the morning. And do not follow me.' },
      { who: 'balthasar', text: '“I will be gone, sir, and not trouble you.”' },
      { narr: 'Balthasar promises to go. But he is worried, so he hides behind a tree nearby.' }
    ], party: ['romeo'], goal: 'Go to the tomb.' });
    W.box(-5.5, 0, -133, 7, 6, 1, '#7a7a80'); W.box(5.5, 0, -133, 7, 6, 1, '#7a7a80');
    W.box(0, 4, -133, 4, 2, 1, '#7a7a80');
    W.bossLines = [
      { narr: 'Someone is already at the tomb, scattering flowers. It is Count Paris.' },
      { who: 'paris', text: '“Sweet flower, with flowers thy bridal bed I strew.”' },
      { who: 'paris', text: '“Stop thy unhallow’d toil, vile Montague! Condemned villain, I do apprehend thee.”' },
      { who: 'romeo', text: '“Good gentle youth, tempt not a desperate man.” Go away, Paris. Please.' },
      { who: 'paris', text: '“I do defy thy conjurations!”' },
      { narr: 'Paris charges. Make him crash into a pillar, then strike.' }
    ];
    bossZone(W, -136, [0, -133.2, 4], () => X.Bosses.duel({ fig: 'paris', name: 'Count Paris', z: -149, xr: 8.5, zr: 12, hp: 3, speed: 11, pillarColor: '#9a9aa0' }));
    // the tomb
    W.box(-5.5, 0, -164, 7, 8, 1.2, '#8a8a92'); W.box(5.5, 0, -164, 7, 8, 1.2, '#8a8a92'); W.box(0, 4, -164, 4, 4, 1.2, '#8a8a92');
    W.deco(new T.ConeGeometry(6, 2.5, 4), '#6a6a72', 0, 9.2, -164).rotation.y = PI / 4;
    W.door('boss', 0, -164, 4, 4, { d: 1.2, style: 'wall', color: '#4a4a52' });
    W.slab(-7, -164.6, 7, -190, 0, '#5a5a62');
    walls(W, -164.6, -190, 6, '#6a6a72');
    endWall(W, -190.5, 6, '#6a6a72');
    [[-6.2, -170], [6.2, -170], [-6.2, -180], [6.2, -180], [-6.2, -188], [6.2, -188]].forEach(p => W.torch(p[0], 2.6, p[1], p[0] < 0 ? -1 : 1));
    const glow = new T.PointLight(0xffc890, 1.2, 14); glow.position.set(0, 3, -183); W.root.add(glow);
    W.box(0, 0, -185.5, 1.8, 1, 2.8, '#b8b8c0');
    W.deco(new T.BoxGeometry(1.6, 0.06, 2.6), '#e8e0f0', 0, 1.03, -185.5);
    [[-2.4, -188], [2.4, -188]].forEach(p => W.breakable('candles', p[0], p[1]));
    const j = W.npc('juliet', 0, 1.2, -184.4, 0); lying(j, true);
    W.exitPad(0, -177.5, { needs: 'boss' });
    W.checkpoint(-118);
    return { start: [0, 0, 300], theme: INDOOR };
  }
});
})(window.XB);

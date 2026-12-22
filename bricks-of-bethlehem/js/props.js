/* Bethlehem Bricks: props and set dressing.
   After a level is built, W.dress() walks over its ground and fills it in with small brick-built props:
   jars, baskets, sacks, crates, barrels, hay, woodpiles, stools, tables, potted plants, shelves and rugs on walls,
   ladders, carts, nets and rope by the water, rocks, shrubs, grass and flowers, and patches of smooth paving tiles.
   Props are decoration only: they have no collision, and they stay clear of everything the player uses
   (glowing circles, pickups, build piles, characters, doors, levers, exits, checkpoints, movers and cliff edges).
   Everything is merged into a few meshes per area, so a level full of props still draws quickly. */
(function (X) {
'use strict';
const T = THREE, W = X.W, PI = Math.PI;

/* ---------- a seeded random, so each level is dressed the same way every time ---------- */
let seed = 1;
const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const rr = (a, b) => a + rand() * (b - a);
const pick = a => a[Math.floor(rand() * a.length)];
const chance = p => rand() < p;

/* ---------- prop parts: each prop is a list of [geometry, colour, matrix] in its own space (y=0 floor, back toward -z) ---------- */
const GEO = {};
const geo = (k, make) => GEO[k] || (GEO[k] = (g => g.index ? g.toNonIndexed() : g)(make()));
const lathe = (k, pts, seg) => geo('l' + k, () => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg || 11));
const BOX = () => geo('box', () => new T.BoxGeometry(1, 1, 1));
const CYL = (seg) => geo('cyl' + (seg || 12), () => new T.CylinderGeometry(0.5, 0.5, 1, seg || 12));
const BALL = () => geo('ball', () => new T.SphereGeometry(0.5, 8, 6));
const ROCK = () => geo('rock', () => new T.DodecahedronGeometry(0.5, 0));
const CONE = () => geo('cone', () => new T.ConeGeometry(0.5, 1, 7));
const TOR = () => geo('tor', () => new T.TorusGeometry(0.5, 0.12, 6, 16));
const m4 = new T.Matrix4(), q = new T.Quaternion(), eu = new T.Euler(), v3 = new T.Vector3(), s3 = new T.Vector3();
function P() { // a prop under construction
  const parts = [];
  const add = (g, col, x, y, z, sx, sy, sz, rx, ry, rz) => {
    eu.set(rx || 0, ry || 0, rz || 0); q.setFromEuler(eu);
    parts.push([g, col, new T.Matrix4().compose(v3.set(x, y, z), q, s3.set(sx, sy, sz))]);
  };
  return {
    parts,
    box: (w, h, d, x, y, z, col, ry, rx, rz) => add(BOX(), col, x, y + h / 2, z, w, h, d, rx, ry, rz),
    cyl: (r, h, x, y, z, col, rx, rz, seg) => add(CYL(seg), col, x, y + (rx || rz ? 0 : h / 2), z, r * 2, h, r * 2, rx, 0, rz),
    ball: (r, x, y, z, col, sy) => add(BALL(), col, x, y, z, r * 2, r * 2 * (sy || 1), r * 2),
    rock: (r, x, y, z, col, sy, ry) => add(ROCK(), col, x, y, z, r * 2, r * 2 * (sy || 0.7), r * 2.2, 0, ry || 0),
    cone: (r, h, x, y, z, col, rx, rz) => add(CONE(), col, x, y + h / 2, z, r * 2, h, r * 2, rx, 0, rz),
    tor: (r, x, y, z, col, rx, ry) => add(TOR(), col, x, y, z, r * 2, r * 2, r * 2, rx == null ? PI / 2 : rx, ry || 0),
    lathe: (k, pts, x, y, z, col, s) => add(lathe(k, pts), col, x, y, z, s || 1, s || 1, s || 1),
    // put a whole sub-prop in, moved and turned
    sub: (other, x, z, ry, s, y) => { const mm = new T.Matrix4().compose(v3.set(x, y || 0, z), q.setFromEuler(eu.set(0, ry || 0, 0)), s3.set(s || 1, s || 1, s || 1)); other.parts.forEach(p => parts.push([p[0], p[1], mm.clone().multiply(p[2])])); }
  };
}

/* ---------- colours ---------- */
const CLAY = ['#b8643a', '#c87a4a', '#a85a3a', '#d09a6a', '#c8a888', '#9a5032'];
const WOOD = ['#8a5a30', '#7a4a28', '#9a6a3a', '#6a4424'];
const CLOTH = ['#b83a3a', '#3a6ab8', '#d8a030', '#4a8a4a', '#8a3a8a', '#e8e0d0', '#2a7a8a', '#c86a2a'];
const FRUIT = ['#e8902a', '#d83a2a', '#6aa83a', '#7a3a8a', '#e8c840'];
const STONE = ['#8a8274', '#76706a', '#9a9080', '#847a66'];
const LEAF = ['#4a8a3a', '#3a7a34', '#5a9a42', '#6a9a48'];
const FLOWER = ['#e8343a', '#f0f0f0', '#f0c830', '#d860a8', '#8a6ae0'];

/* ---------- the props ---------- */
const JAR = [[0, 0], [0.13, 0.01], [0.2, 0.12], [0.22, 0.25], [0.16, 0.4], [0.09, 0.46], [0.1, 0.52], [0.075, 0.53], [0.06, 0.47], [0, 0.47]];
const AMPH = [[0, 0], [0.04, 0.02], [0.13, 0.18], [0.19, 0.42], [0.17, 0.62], [0.08, 0.72], [0.06, 0.88], [0.08, 0.9], [0.05, 0.92], [0, 0.9]];
const POT = [[0, 0], [0.14, 0], [0.19, 0.3], [0.22, 0.31], [0.22, 0.34], [0, 0.34]];
const BARREL = [[0, 0], [0.24, 0], [0.29, 0.2], [0.3, 0.38], [0.29, 0.56], [0.24, 0.76], [0, 0.76]];
const BASKET = [[0, 0], [0.22, 0], [0.28, 0.2], [0.3, 0.22], [0.29, 0.24], [0, 0.18]];
const SACK = [[0, 0], [0.2, 0.02], [0.27, 0.18], [0.24, 0.4], [0.1, 0.5], [0.06, 0.54], [0.1, 0.62], [0, 0.6]];
const PROPS = {
  jar() { const p = P(); p.lathe('jar', JAR, 0, 0, 0, pick(CLAY), rr(0.9, 1.3)); return p; },
  amphora() { const p = P(), c = pick(CLAY), s = rr(0.85, 1.1); p.lathe('amph', AMPH, 0, 0, 0, c, s); p.tor(0.07 * s, 0.12 * s, 0.78 * s, 0, c, 0, 0); p.tor(0.07 * s, -0.12 * s, 0.78 * s, 0, c, 0, 0); return p; },
  jars() { const p = P(), n = 2 + Math.floor(rand() * 3); for (let i = 0; i < n; i++) p.sub(chance(0.3) ? PROPS.amphora() : PROPS.jar(), rr(-0.45, 0.45), rr(-0.2, 0.25), rr(0, 6)); return p; },
  basket() {
    const p = P(); p.lathe('bask', BASKET, 0, 0, 0, pick(['#b08040', '#a07038', '#c09050']));
    const kind = rand();
    if (kind < 0.7) { const c = pick(FRUIT); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? 0.13 : 0; p.ball(0.075, Math.cos(a) * r, 0.22 + (i ? 0 : 0.05), Math.sin(a) * r, c); } }
    else { for (let i = 0; i < 3; i++) p.ball(0.11, (i - 1) * 0.13, 0.22, 0, '#d8a050', 0.55); }
    return p;
  },
  sacks() { const p = P(), n = 1 + Math.floor(rand() * 3), c = pick(['#d8c89a', '#c8b080', '#b8a070', '#e0d4b0']); for (let i = 0; i < n; i++) { const s = rr(0.85, 1.15); p.lathe('sack', SACK, (i - (n - 1) / 2) * 0.48, 0, rr(-0.05, 0.05), c, s); p.tor(0.06 * s, (i - (n - 1) / 2) * 0.48, 0.54 * s, 0, '#8a6a3a'); } if (chance(0.3)) p.lathe('sack', SACK, 0, 0.42, 0.3, c, 0.8); return p; },
  crate(s) { const p = P(), c = pick(WOOD), d = '#5a3a1e'; s = s || rr(0.5, 0.7);
    p.box(s, s, s, 0, 0, 0, c);
    [-1, 1].forEach(k => { p.box(s * 1.02, 0.06, 0.06, 0, s * 0.5 + k * s * 0.42 - 0.03, s / 2, d); p.box(0.06, s, 0.06, k * (s / 2 - 0.02), 0, s / 2 + 0.005, d); p.box(0.06, 0.06, s * 1.02, s / 2, s * 0.5 + k * s * 0.42 - 0.03, 0, d); });
    return p; },
  crates() { const p = P(); p.sub(PROPS.crate(0.62), -0.34, 0, rr(-0.15, 0.15)); if (chance(0.7)) p.sub(PROPS.crate(0.55), 0.32, 0.02, rr(-0.3, 0.3)); if (chance(0.5)) p.sub(PROPS.crate(0.48), -0.32, 0, rr(-0.4, 0.4), 1, 0.62); return p; },
  barrel() { const p = P(), c = pick(WOOD); p.lathe('barrel', BARREL, 0, 0, 0, c); [0.12, 0.38, 0.64].forEach(y => p.tor(0.295, 0, y, 0, '#4a4440')); if (chance(0.5)) p.cyl(0.25, 0.02, 0, 0.76, 0, '#6a4a28'); return p; },
  hay() { const p = P(), c = pick(['#e0c060', '#d8b850', '#e8cc70']), n = chance(0.5) ? 2 : 1; for (let i = 0; i < n; i++) { const y = i * 0.42; p.box(0.9, 0.42, 0.5, i * 0.1, y, 0, c, i * 0.3); [-0.22, 0.22].forEach(x => p.box(0.04, 0.43, 0.51, x + i * 0.1, y, 0, '#9a7a3a', i * 0.3)); } p.cone(0.08, 0.14, 0.35, 0, 0.28, '#e8d080', 1.3); return p; },
  woodpile() { const p = P(); let k = 0; [[3, 0.09], [2, 0.26], [1, 0.42]].forEach(([n, y], row) => { for (let i = 0; i < n; i++) p.cyl(0.085, 0.8, (i - (n - 1) / 2) * 0.18, y, 0, WOOD[(k++) % WOOD.length], 0, PI / 2, 8); }); p.box(0.18, 0.14, 0.08, 0.55, 0, 0.1, '#9a6a3a', 0.4); return p; },
  stool() { const p = P(), c = pick(WOOD); p.cyl(0.2, 0.06, 0, 0.36, 0, c); for (let i = 0; i < 3; i++) { const a = i * 2.09; p.box(0.05, 0.37, 0.05, Math.cos(a) * 0.13, 0, Math.sin(a) * 0.13, c); } return p; },
  table() { const p = P(), c = pick(WOOD); p.box(1.0, 0.07, 0.6, 0, 0.5, 0, c); [[-0.42, -0.22], [0.42, -0.22], [-0.42, 0.22], [0.42, 0.22]].forEach(([x, z]) => p.box(0.07, 0.5, 0.07, x, 0, z, c));
    p.lathe('bowl', [[0, 0], [0.1, 0], [0.15, 0.07], [0.14, 0.08], [0, 0.03]], -0.2, 0.57, 0, pick(CLAY)); p.lathe('jar', JAR, 0.22, 0.57, 0.02, pick(CLAY), 0.55);
    if (chance(0.6)) for (let i = 0; i < 4; i++) p.ball(0.05, -0.2 + (i % 2) * 0.06 - 0.03, 0.66, (i > 1 ? 0.04 : -0.02), pick(FRUIT));
    if (chance(0.5)) p.sub(PROPS.stool(), 0.2, 0.55, 0);
    return p; },
  bench() { const p = P(), c = pick(WOOD); p.box(1.3, 0.08, 0.34, 0, 0.38, 0, c); [-0.5, 0.5].forEach(x => p.box(0.08, 0.38, 0.3, x, 0, 0, c)); return p; },
  plant() { const p = P(); p.lathe('pot', POT, 0, 0, 0, pick(CLAY), rr(0.9, 1.25));
    const k = rand();
    if (k < 0.45) { for (let i = 0; i < 6; i++) p.ball(rr(0.11, 0.16), rr(-0.1, 0.1), 0.42 + rr(0, 0.18), rr(-0.1, 0.1), pick(LEAF)); }
    else if (k < 0.75) { for (let i = 0; i < 5; i++) { const a = i * 1.25; p.cone(0.05, 0.42, Math.cos(a) * 0.05, 0.3, Math.sin(a) * 0.05, pick(LEAF), Math.sin(a) * 0.5, -Math.cos(a) * 0.5); } const fc = pick(FLOWER); for (let i = 0; i < 4; i++) p.ball(0.06, rr(-0.14, 0.14), 0.62 + rr(0, 0.1), rr(-0.14, 0.14), fc); }
    else { p.cyl(0.03, 0.6, 0, 0.3, 0, '#7a5a30'); for (let i = 0; i < 6; i++) { const a = i * 1.05; p.cone(0.06, 0.5, Math.cos(a) * 0.2, 0.75, Math.sin(a) * 0.2, pick(LEAF), Math.sin(a) * 1.25, -Math.cos(a) * 1.25); } }
    return p; },
  trough() { const p = P(), c = pick(STONE); p.box(1.2, 0.4, 0.5, 0, 0, 0, c); p.box(1.05, 0.02, 0.36, 0, 0.36, 0, '#4a8ac8'); return p; },
  millstone() { const p = P(), c = pick(STONE); p.cyl(0.42, 0.18, 0, 0, 0, c, 0, 0, 16); p.cyl(0.34, 0.16, 0, 0.18, 0, pick(STONE), 0, 0, 16); p.cyl(0.04, 0.3, 0.22, 0.3, 0, '#7a5a30'); return p; },
  cart() { const p = P(), c = pick(WOOD); p.box(1.3, 0.12, 0.8, 0, 0.42, 0, c); [-1, 1].forEach(k => { p.box(1.3, 0.25, 0.06, 0, 0.54, k * 0.37, c); p.cyl(0.32, 0.08, -0.1, 0.32, k * 0.46, '#5a3a1e', PI / 2, 0, 14); p.cyl(0.08, 0.1, -0.1, 0.32, k * 0.47, '#3a2a18', PI / 2, 0, 8); });
    p.box(0.9, 0.06, 0.06, 1.05, 0.38, 0.2, c, 0, 0, 0.25); p.box(0.9, 0.06, 0.06, 1.05, 0.38, -0.2, c, 0, 0, 0.25);
    if (chance(0.6)) p.sub(PROPS.sacks(), 0, 0, PI / 2, 0.75, 0.48); else p.box(1.1, 0.3, 0.6, 0, 0.54, 0, pick(['#e0c060', '#d8b850']));
    return p; },
  rack() { const p = P(), c = pick(WOOD); [-0.55, 0.55].forEach(x => { p.box(0.06, 1.2, 0.06, x, 0, -0.15, c); p.box(0.06, 1.2, 0.06, x, 0, 0.15, c); });
    p.box(1.2, 0.05, 0.05, 0, 1.18, 0, c);
    for (let i = 0; i < 3; i++) p.box(0.34, rr(0.5, 0.75), 0.03, -0.38 + i * 0.38, 1.18 - 0.7 + rr(-0.05, 0.1), 0, pick(CLOTH));
    return p; },
  // things that hang on or lean against a wall (back of the prop at z=0 touches the wall)
  shelf() { const p = P(), c = pick(WOOD); p.box(1.1, 0.06, 0.3, 0, 1.25, 0.15, c); [-0.4, 0.4].forEach(x => p.box(0.05, 0.22, 0.24, x, 1.03, 0.12, '#5a3a1e'));
    for (let i = 0; i < 3; i++) { if (chance(0.25)) continue; p.lathe('jar', JAR, -0.35 + i * 0.35, 1.31, 0.15, pick(CLAY), rr(0.45, 0.6)); }
    return p; },
  rug() { const p = P(), w = rr(0.8, 1.1), h = rr(1.0, 1.4), y = rr(0.5, 0.8), base = pick(CLOTH); p.box(w, h, 0.04, 0, y, 0.03, base);
    const c2 = pick(CLOTH), c3 = pick(CLOTH); [0.12, 0.5, 0.88].forEach((f, i) => p.box(w * 1.001, 0.07, 0.045, 0, y + h * f, 0.03, i === 1 ? c3 : c2));
    p.box(w + 0.2, 0.05, 0.05, 0, y + h, 0.04, '#6a4424'); return p; },
  ladder() { const p = P(), c = pick(WOOD), lean = 0.22; const L = 2.2; [-0.24, 0.24].forEach(x => p.box(0.06, L, 0.06, x, 0, 0.5, c, 0, -lean)); for (let i = 1; i < 7; i++) { const y = i * L / 7.5; p.box(0.48, 0.05, 0.05, 0, y, 0.5 - Math.sin(lean) * y, c); } return p; },
  lamp() { const p = P(); p.box(0.06, 0.06, 0.3, 0, 1.6, 0.15, '#3a3a3a'); p.cyl(0.015, 0.25, 0, 1.4, 0.3, '#3a3a3a'); p.lathe('olamp', [[0, 0], [0.09, 0.02], [0.11, 0.06], [0.04, 0.09], [0, 0.08]], 0, 1.32, 0.3, '#b8703a'); return p; },
  // out in the open
  rocks() { const p = P(), c = pick(STONE), n = 2 + Math.floor(rand() * 4); for (let i = 0; i < n; i++) { const r = rr(0.12, i ? 0.22 : 0.34); p.rock(r, rr(-0.35, 0.35), r * 0.45, rr(-0.35, 0.35), chance(0.7) ? c : pick(STONE), 0.75, rr(0, 6)); } return p; },
  boulder() { const p = P(), c = pick(STONE), r = rr(0.45, 0.75); p.rock(r, 0, r * 0.5, 0, c, 0.8, rr(0, 6)); p.rock(r * 0.45, r * 0.8, r * 0.2, r * 0.3, pick(STONE), 0.7, rr(0, 6)); return p; },
  grass() { const p = P(), c = pick(LEAF), n = 5 + Math.floor(rand() * 4); for (let i = 0; i < n; i++) { const a = rand() * PI * 2, r = rr(0, 0.12); p.cone(0.035, rr(0.22, 0.4), Math.cos(a) * r, 0, Math.sin(a) * r, c, Math.sin(a) * 0.35, -Math.cos(a) * 0.35); } return p; },
  flowers() { const p = P(), fc = pick(FLOWER), n = 4 + Math.floor(rand() * 4); for (let i = 0; i < n; i++) { const x = rr(-0.25, 0.25), z = rr(-0.25, 0.25), h = rr(0.18, 0.34); p.box(0.025, h, 0.025, x, 0, z, '#4a8a3a'); p.ball(0.055, x, h + 0.03, z, chance(0.85) ? fc : '#f0f0f0', 0.7); } p.sub(PROPS.grass(), 0, 0, 0, 0.7); return p; },
  shrub() { const p = P(), c = pick(['#7a8a4a', '#8a9a5a', '#6a7a44', '#5a8a44']); for (let i = 0; i < 5; i++) p.ball(rr(0.18, 0.3), rr(-0.25, 0.25), rr(0.18, 0.35), rr(-0.25, 0.25), c, 0.8); return p; },
  reeds() { const p = P(); for (let i = 0; i < 9; i++) { const x = rr(-0.3, 0.3), z = rr(-0.3, 0.3), h = rr(0.6, 1.1); p.box(0.03, h, 0.03, x, 0, z, pick(['#6a8a3a', '#7a9a44']), 0, rr(-0.12, 0.12), rr(-0.12, 0.12)); if (chance(0.4)) p.cyl(0.035, 0.16, x, h - 0.05, z, '#6a4424'); } return p; },
  // by the water
  net() { const p = P(), c = pick(['#c8b890', '#b8a880', '#a89870']); p.box(1.2, 0.08, 0.8, 0, 0, 0, c, rr(-0.4, 0.4)); p.box(0.9, 0.08, 0.6, 0.1, 0.07, 0.05, c, rr(-0.6, 0.6)); for (let i = 0; i < 4; i++) p.ball(0.06, rr(-0.5, 0.5), 0.14, rr(-0.3, 0.3), '#e8c840'); return p; },
  rope() { const p = P(), c = '#c8a870'; for (let i = 0; i < 3; i++) p.tor(0.2 - i * 0.02, 0, 0.04 + i * 0.06, 0, c); return p; },
  fishbasket() { const p = P(); p.lathe('bask', BASKET, 0, 0, 0, '#a07038', 0.9); for (let i = 0; i < 4; i++) p.ball(0.07, rr(-0.12, 0.12), 0.22, rr(-0.12, 0.12), '#9aa8b8', 0.4); return p; },
  // little scenes for open floors
  scene() { const p = P(), k = rand();
    if (k < 0.3) { p.sub(PROPS.table(), 0, 0, 0); p.sub(PROPS.stool(), -0.75, 0.1, 0); p.sub(PROPS.stool(), 0.75, -0.1, 0); if (chance(0.6)) p.sub(PROPS.jars(), 0.2, -0.9, 0); }
    else if (k < 0.55) { p.sub(PROPS.cart(), 0, 0, 0); p.sub(PROPS.hay(), -0.4, 1.0, 0.4); if (chance(0.6)) p.sub(PROPS.sacks(), 1.2, 0.8, 1.2); }
    else if (k < 0.8) { p.sub(PROPS.tree(), 0, 0, 0); p.sub(PROPS.bench(), 0, 1.1, PI); }
    else { p.sub(PROPS.crates(), 0, 0, 0); p.sub(PROPS.barrel(), 0.95, 0.2, 0); p.sub(PROPS.sacks(), -0.3, 0.75, 0.3); }
    return p; },
  tree() { const p = P(), olive = chance(0.55);
    p.cyl(0.62, 0.32, 0, 0, 0, pick(STONE), 0, 0, 14); p.cyl(0.55, 0.02, 0, 0.32, 0, '#6a4a2a', 0, 0, 14);
    if (olive) { p.cyl(0.1, 1.3, 0, 0.3, 0, '#6a5a44', 0, 0.12, 8); p.cyl(0.07, 0.6, 0.15, 1.2, 0, '#6a5a44', 0, -0.6, 8); for (let i = 0; i < 7; i++) p.ball(rr(0.32, 0.45), rr(-0.45, 0.45), rr(1.5, 2.1), rr(-0.45, 0.45), pick(['#7a9a5a', '#8aa868', '#6a8a50']), 0.75); }
    else { for (let i = 0; i < 6; i++) p.cyl(0.1 - i * 0.008, 0.36, i * 0.03, 0.3 + i * 0.34, 0, i % 2 ? '#8a6a40' : '#7a5a34', 0, 0, 8); for (let i = 0; i < 7; i++) { const a = i * 0.9; p.cone(0.09, 1.0, Math.cos(a) * 0.45 + 0.18, 2.15, Math.sin(a) * 0.45, pick(LEAF), Math.sin(a) * 1.7, -Math.cos(a) * 1.7); } p.ball(0.12, 0.18, 2.4, 0, '#6a4a28'); }
    return p; },
  // on wall faces (back at z=0, y is the height on the wall)
  patch(wc) { const p = P(), d = wc.clone().multiplyScalar(0.78), l = wc.clone().multiplyScalar(0.9); const n = 2 + Math.floor(rand() * 3); for (let i = 0; i < n; i++) p.box(rr(0.4, 0.75), 0.28, 0.04, rr(-0.35, 0.35) + (i % 2) * 0.25, i * 0.3, 0.015, '#' + (i % 2 ? d : l).getHexString()); return p; },
  vine() { const p = P(); let x = 0; const h = rr(1.2, 2.2); for (let y = 0; y < h; y += 0.16) { x += rr(-0.08, 0.08); p.ball(rr(0.09, 0.14), x + rr(-0.12, 0.12), y, 0.05, pick(LEAF), 0.7); if (chance(0.2)) p.ball(0.04, x + rr(-0.15, 0.15), y, 0.12, pick(FLOWER)); } return p; },
  beams() { const p = P(), c = pick(WOOD), n = 3 + Math.floor(rand() * 2); for (let i = 0; i < n; i++) p.cyl(0.07, 0.34, (i - (n - 1) / 2) * 0.55, 0, 0.17, c, PI / 2, 0, 8); return p; },
  oars() { const p = P(), c = pick(WOOD); [-0.15, 0.15].forEach((z, i) => { p.box(1.6, 0.05, 0.05, 0, 0.03 + i * 0.05, z, c, 0.1 * (i ? 1 : -1)); p.box(0.4, 0.03, 0.16, 0.85, 0.03 + i * 0.05, z, c, 0.1 * (i ? 1 : -1)); }); return p; }
};
X.PROPS = PROPS;

/* ---------- what goes where in each kind of place ---------- */
const MIX = {
  village: { wall: { jars: 5, crates: 3, sacks: 3, basket: 3, barrel: 2, hay: 1.5, woodpile: 1.5, table: 1.2, bench: 1, plant: 3, shelf: 2, rug: 1.6, ladder: 0.8, amphora: 2, trough: 0.6, rack: 0.8, cart: 0.4, millstone: 0.4, lamp: 0.8, stool: 1 },
             open: { rocks: 3, grass: 3, flowers: 2, jar: 1, shrub: 1, basket: 0.6, scene: 1.6, tree: 0.8 } },
  city:    { wall: { jars: 4, amphora: 3, crates: 3, sacks: 2, basket: 3, barrel: 2, plant: 4, shelf: 2, rug: 2.4, bench: 1.4, table: 1.2, lamp: 1.4, rack: 0.6, cart: 0.4, trough: 0.4, stool: 1 },
             open: { rocks: 1.5, plant: 1.4, grass: 1.5, flowers: 1.5, jar: 1, basket: 0.6, scene: 1.8, tree: 1.2 } },
  desert:  { wall: { rocks: 4, boulder: 1.5, shrub: 3, jars: 1.5, sacks: 1.5, basket: 0.8, woodpile: 0.8, amphora: 0.6 },
             open: { rocks: 5, boulder: 1.2, shrub: 3, grass: 1, tree: 0.3 } },
  shore:   { wall: { net: 3, rope: 2, fishbasket: 3, oars: 1.5, crates: 2, barrel: 2, jars: 2, sacks: 1.4, basket: 1.4, bench: 1, plant: 1, rug: 0.6, shelf: 0.6 },
             open: { rocks: 3, grass: 2.5, flowers: 1.2, reeds: 1.5, rope: 0.6, fishbasket: 0.6, scene: 0.8, tree: 0.6 } },
  garden:  { wall: { plant: 3, shrub: 3, flowers: 3, rocks: 3, jars: 1.5, bench: 1, amphora: 1, lamp: 0.6 },
             open: { flowers: 4, grass: 4, rocks: 2.5, shrub: 1.5, boulder: 0.6, tree: 1.2 } }
};
const LEVEL_MIX = ['village', 'village', 'desert', 'city', 'shore', 'village', 'city', 'garden'];
function weighted(tab) { let tot = 0; for (const k in tab) tot += tab[k]; let r = rand() * tot; for (const k in tab) { r -= tab[k]; if (r <= 0) return k; } return Object.keys(tab)[0]; }

/* ---------- reading the level ---------- */
const CELL = 4;
function hashOf(list, boxOf) {
  const h = new Map();
  list.forEach(it => { const b = boxOf(it); if (!b) return; for (let i = Math.floor(b.min.x / CELL); i <= Math.floor(b.max.x / CELL); i++) for (let j = Math.floor(b.min.z / CELL); j <= Math.floor(b.max.z / CELL); j++) { const k = i * 100003 + j; let a = h.get(k); if (!a) h.set(k, a = []); a.push(it); } });
  return h;
}
const near = (h, x, z) => h.get(Math.floor(x / CELL) * 100003 + Math.floor(z / CELL)) || [];

W.dress = function (levelIdx, cfg) {
  if (W.dressed) return;
  seed = 9001 + levelIdx * 7919;
  const solids = W.solids.filter(s => s.on && !s.only);
  const sh = hashOf(solids, s => s);
  // solids that move or go away (doors, cracked walls, movers, breakables...) are no place for props
  const sset = new Set(solids), dyn = new Set();
  const scan = (o, depth) => { if (!o || typeof o !== 'object' || depth > 2) return; if (sset.has(o)) { dyn.add(o); return; } for (const k in o) { const v = o[k]; if (v && typeof v === 'object' && !(v instanceof T.Object3D) && !(v instanceof T.Vector3)) scan(v, depth + 1); } };
  ['doors', 'cracks', 'movers', 'breakables', 'levers', 'targets', 'pads', 'builds', 'eyes', 'rings'].forEach(k => (W[k] || []).forEach(o => scan(o, 0)));
  // everything the player uses, with how much room to leave around it
  const keep = [];
  const addKeep = (pos, r) => { if (pos && isFinite(pos.x)) keep.push({ x: pos.x, z: pos.z, y: pos.y || 0, r }); };
  W.tasks.forEach(t => addKeep(t.pos, (t.r || 1.8) + 1.6));
  W.collects.forEach(c => addKeep(c.pos, c.wander ? c.wander.r + 2 : 2.2));
  W.builds.forEach(b => addKeep(b.pos, 6));
  W.breakables.forEach(b => addKeep(b.pos || (b.mesh && b.mesh.position) || (b.g && b.g.position), 1.4));
  W.doors.forEach(d => addKeep((d.mesh && d.mesh.position) || (d.g && d.g.position) || d.pos, 3.5));
  W.levers.forEach(l => addKeep((l.g && l.g.position) || l.pos, 2.5));
  W.targets.forEach(t => addKeep((t.g && t.g.position) || (t.mesh && t.mesh.position) || t.pos, 2.5));
  W.rings.forEach(r => addKeep((r.g && r.g.position) || (r.mesh && r.mesh.position) || r.pos, 3));
  (W.movers || []).forEach(m => keep.push({ x: m.x, z: m.z, y: m.y, r: Math.max(m.w, m.d) + 3 }));
  (W.pads || []).forEach(p => keep.push({ x: p.x, z: p.z, y: p.y, r: 2.5 }));
  (W.eyes || []).forEach(e => keep.push({ x: e.x, z: e.z, y: e.y, r: e.r + 1.5 }));
  W.artifacts.forEach(a => addKeep(a.pos || (a.g && a.g.position), 2));
  W.checkpoints.forEach(c => { if (c.at) keep.push({ x: c.x, z: c.z, y: c.y, r: 2 }); });
  Object.values(W.npcs).forEach(n => addKeep(n.pos || (n.f && n.f.root.position), 1.8));
  W.enemies.forEach(e => addKeep(e.pos || (e.f && e.f.root.position), 2));
  if (W.exit) addKeep(W.exit.pos, 4);
  const st = cfg.start || [0, 0, 0]; keep.push({ x: st[0], z: st[2], y: st[1] || 0, r: 4 });
  const kh = hashOf(keep, k => ({ min: { x: k.x - k.r, z: k.z - k.r }, max: { x: k.x + k.r, z: k.z + k.r } }));
  const kept = (x, z, y) => near(kh, x, z).some(k => Math.abs(k.y - y) < 6 && (k.x - x) ** 2 + (k.z - z) ** 2 < k.r * k.r);
  // what's already standing around (houses, stalls, trees, rugs, pots...): don't put props inside them
  const boxes = [];
  const solidMeshes = new Set(W.solids.map(s => s.mesh).filter(Boolean));
  W.root.children.forEach(o => { if (o.isLight || solidMeshes.has(o)) return; const b = new T.Box3().setFromObject(o); if (b.isEmpty()) return; const ax = b.max.x - b.min.x, az = b.max.z - b.min.z; if (ax * az > 500 || ax > 60 || az > 60) return; boxes.push(b); });
  const bh = hashOf(boxes, b => b);
  const occupied = (x, z, y, r, hgt) => near(bh, x, z).some(b => x + r > b.min.x && x - r < b.max.x && z + r > b.min.z && z - r < b.max.z && b.max.y > y + 0.03 && b.min.y < y + hgt);
  const waters = W.waters || [];
  // ground: the highest standing surface at or below y, and the solid it belongs to
  const ground = (x, z, y) => { let best = -Infinity, bs = null; for (const s of near(sh, x, z)) { if (x >= s.min.x && x <= s.max.x && z >= s.min.z && z <= s.max.z && s.max.y <= y + 0.05 && s.max.y > best) { best = s.max.y; bs = s; } } return [best, bs]; };
  const blockedAbove = (x, z, y, r, hgt) => near(sh, x, z).some(s => x + r > s.min.x && x - r < s.max.x && z + r > s.min.z && z - r < s.max.z && s.max.y > y + 0.05 && s.min.y < y + hgt);
  // a wall rising from this floor counts as solid footing (the prop leans on it); a drop or a hole does not
  const wallAt = (x, z, y) => near(sh, x, z).some(s => x >= s.min.x && x <= s.max.x && z >= s.min.z && z <= s.max.z && s.min.y <= y + 0.05 && s.max.y > y + 0.5 && !dyn.has(s));
  const flatAt = (x, z, y, r) => { for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, r * 0.7], [r * 0.7, -r * 0.7], [-r * 0.7, -r * 0.7]]) { const [g, s] = ground(x + dx, z + dz, y + 0.3); if ((Math.abs(g - y) > 0.02 || !s || dyn.has(s)) && !wallAt(x + dx, z + dz, y)) return false; } return true; };
  const groundColor = s => { const m = s && s.mesh && s.mesh.material; const mm = Array.isArray(m) ? m[2] : m; return mm && mm.color ? mm.color : null; };
  const isGreen = c => c && c.g > c.r * 1.05 && c.g > c.b;
  // the wall beside a spot, if there is one: [dx, dz, face]
  const wallBeside = (x, z, y) => {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const px = x + dx * 0.9, pz = z + dz * 0.9;
      for (const s of near(sh, px, pz)) {
        if (px >= s.min.x && px <= s.max.x && pz >= s.min.z && pz <= s.max.z && s.min.y < y + 0.4 && s.max.y > y + 1.1 && !dyn.has(s)) {
          const face = dx > 0 ? s.min.x : dx < 0 ? s.max.x : dz > 0 ? s.min.z : s.max.z;
          return [dx, dz, face];
        }
      }
    }
    return null;
  };

  // the area to dress: the spread of the solid ground
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  solids.forEach(s => { if (s.max.x - s.min.x > 300 || s.max.z - s.min.z > 300) return; x0 = Math.min(x0, s.min.x); x1 = Math.max(x1, s.max.x); z0 = Math.min(z0, s.min.z); z1 = Math.max(z1, s.max.z); });
  if (!isFinite(x0)) return;
  const mixName = (cfg && cfg.mix) || LEVEL_MIX[levelIdx] || 'village';
  const placed = []; // [prop, x, y, z, ry]
  const tiles = [];  // [x, y, z, w, d, colour]
  const used = new Map(); const usedKey = (x, z) => Math.round(x / 1.2) * 100003 + Math.round(z / 1.2);
  const STEP = 1.5;
  for (let gx = x0 + 1; gx < x1 - 1; gx += STEP) for (let gz = z0 + 1; gz < z1 - 1; gz += STEP) {
    const x = gx + rr(-0.5, 0.5), z = gz + rr(-0.5, 0.5);
    // try each standing surface at this spot, from the top down (roofs, terraces, then the ground)
    let yTop = 200;
    for (let layer = 0; layer < 3; layer++) {
      const [y, s] = ground(x, z, yTop); if (!s || !isFinite(y)) break;
      yTop = y - 0.6;
      if (dyn.has(s) || y < W.killY + 1) continue;
      if (waters.some(w => x > w.min.x - 1.5 && x < w.max.x + 1.5 && z > w.min.z - 1.5 && z < w.max.z + 1.5 && y <= w.y + 0.3)) continue;
      if (kept(x, z, y) || used.has(usedKey(x, z))) continue;
      const nearWater = waters.some(w => x > w.min.x - 6 && x < w.max.x + 6 && z > w.min.z - 6 && z < w.max.z + 6 && Math.abs(y - w.y) < 2);
      let mix = MIX[mixName]; if (nearWater && chance(0.6)) mix = MIX.shore;
      const green = isGreen(groundColor(s));
      const wall = wallBeside(x, z, y);
      if (wall && chance(0.22)) {
        const [dx, dz, face] = wall, ry = Math.atan2(-dx, -dz);
        const ws = near(sh, x + dx * 0.9, z + dz * 0.9).find(s2 => x + dx * 0.9 >= s2.min.x && x + dx * 0.9 <= s2.max.x && z + dz * 0.9 >= s2.min.z && z + dz * 0.9 <= s2.max.z && s2.min.y < y + 0.4 && s2.max.y > y + 1.1);
        if (ws) {
          const top = ws.max.y, thick = Math.min(ws.max.x - ws.min.x, ws.max.z - ws.min.z), wc = groundColor(ws) || new T.Color('#d8c4a0');
          const wx = dx ? face - dx * 0.01 : x, wz = dz ? face - dz * 0.01 : z;
          let kind = null, yy = y;
          const r = rand();
          if (r < 0.3 && top - y > 2.2 && top - y < 7 && thick < 3) { kind = 'beams'; yy = top - 0.35; }
          else if (r < 0.55 && (green || mixName === 'garden')) { kind = 'vine'; yy = y + 0.1; }
          else if (top - y > 1.6) { kind = 'patch'; yy = y + rr(0.6, Math.min(2.4, top - y - 0.8)); }
          if (kind && !kept(wx, wz, y) && !occupied(wx - dx * 0.2, wz - dz * 0.2, yy - 0.05, 0.2, 0.4)) placed.push([PROPS[kind](wc), wx, yy, wz, ry]);
        }
      }
      if (wall && chance(0.55)) {
        const kind = weighted(mix.wall);
        const [dx, dz, face] = wall;
        const deep = { shelf: 0.32, rug: 0.08, ladder: 0.6, lamp: 0.32, cart: 0.9, table: 0.62, rack: 0.4, trough: 0.5, bench: 0.36, hay: 0.5 }[kind] || 0.5;
        const px = dx ? face - dx * (deep / 2 + 0.06) : x, pz = dz ? face - dz * (deep / 2 + 0.06) : z;
        const onWall = kind === 'shelf' || kind === 'rug' || kind === 'ladder' || kind === 'lamp';
        const ry = Math.atan2(-dx, -dz); // face away from the wall
        const bx = onWall ? (dx ? face - dx * 0.02 : x) : px, bz = onWall ? (dz ? face - dz * 0.02 : z) : pz;
        if (!flatAt(px, pz, y, 0.5)) continue;
        if (blockedAbove(px, pz, y, 0.3, onWall ? 2.2 : 1.3) || occupied(px, pz, y, 0.35, onWall ? 2.0 : 1.2)) continue;
        if (kept(px, pz, y)) continue;
        placed.push([PROPS[kind](), bx, y, bz, ry + (onWall ? 0 : rr(-0.25, 0.25))]);
        used.set(usedKey(x, z), 1);
        break;
      }
      if (!wall && chance(green ? 0.27 : 0.2)) {
        let kind = weighted(mix.open);
        if (green && chance(0.5)) kind = pick(['grass', 'flowers', 'grass']);
        if (!green && (kind === 'flowers') && mixName !== 'garden') kind = 'rocks';
        const big = kind === 'scene' || kind === 'tree';
        if (big && (kept(x, z, y) || near(kh, x, z).some(k => Math.abs(k.y - y) < 6 && (k.x - x) ** 2 + (k.z - z) ** 2 < (k.r + 2.5) ** 2))) continue;
        if (!flatAt(x, z, y, big ? 2.0 : 0.7) || (big && !flatAt(x, z, y, 1.2)) || blockedAbove(x, z, y, big ? 1.4 : 0.3, big ? 2.8 : 1.2) || occupied(x, z, y, big ? 1.5 : 0.4, big ? 2.6 : 1.0)) continue;
        placed.push([PROPS[kind](), x, y, z, rr(0, PI * 2)]);
        // grass, flowers and stones come in little drifts
        if (kind === 'grass' || kind === 'flowers' || kind === 'rocks') for (let k = 0; k < 5; k++) { const ax = x + rr(-1.1, 1.1), az = z + rr(-1.1, 1.1); if (flatAt(ax, az, y, 0.4) && !kept(ax, az, y) && !blockedAbove(ax, az, y, 0.25, 1) && !occupied(ax, az, y, 0.3, 0.8)) placed.push([PROPS[chance(0.7) ? kind : pick(['grass', 'rocks'])](), ax, y, az, rr(0, PI * 2)]); }
        used.set(usedKey(x, z), 1);
        break;
      }
      // smooth paving tiles, laid in small worn patches across open floors
      if (!wall && !green && !nearWater && mixName !== 'garden' && chance(0.02)) {
        // the studded floor is drawn darker by its stud texture, so plain tiles are toned down to match it
        const gc = groundColor(s); const base = (gc ? gc.clone() : new T.Color('#d0b890')).multiplyScalar(0.8);
        const style = rand();
        const tones = style < 0.4 ? [base.clone().multiplyScalar(0.86), base.clone().multiplyScalar(0.92)]          // a darker worn path
                    : style < 0.75 ? [new T.Color('#a8a090').multiplyScalar(0.85), new T.Color('#b8b0a0').multiplyScalar(0.85)] // grey flagstones
                    : [base.clone().lerp(new T.Color('#b07850'), 0.35), base.clone().lerp(new T.Color('#b07850'), 0.2)];    // terracotta
        const n = 2 + Math.floor(rand() * 3), ox = Math.round(x), oz = Math.round(z);
        for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
          if (i * i + j * j > n * n + 0.5 || chance(0.06)) continue;
          const tw = 0.98, td = 0.98;
          const tx = ox + i, tz = oz + j;
          const [g2, s2] = ground(tx, tz, y + 0.3);
          if (Math.abs(g2 - y) > 0.01 || !s2 || dyn.has(s2) || kept(tx, tz, y) || blockedAbove(tx, tz, y, 0.5, 0.5) || occupied(tx, tz, y + 0.02, 0.5, 0.3)) continue;
          if (!flatAt(tx, tz, y, 0.5)) continue;
          tiles.push([tx, y, tz, tw - 0.04, td - 0.04, ((i + j) & 1) ? tones[0] : tones[1]]);
        }
        used.set(usedKey(x, z), 1);
        break;
      }
      break;
    }
  }

  // too many for one level? thin them out evenly, so no part of the level is left bare
  const CAP = 1500;
  while (placed.length > CAP) placed.splice(Math.floor(rand() * placed.length), 1);
  if (tiles.length > 3400) { const keepT = 3400 / tiles.length; for (let i = tiles.length - 1; i >= 0; i--) if (rand() > keepT) tiles.splice(i, 1); }

  /* ---------- merge everything into a few meshes per area ---------- */
  const CH = 40, chunks = new Map();
  const chunk = (x, z, kind) => { const k = kind + (Math.floor(x / CH) * 1000 + Math.floor(z / CH)); let c = chunks.get(k); if (!c) chunks.set(k, c = { kind, pos: [], nor: [], col: [] }); return c; };
  const pm = new T.Matrix4(), nm = new T.Matrix3(), col = new T.Color(), pv = new T.Vector3();
  const push = (c, g, mat, colour) => {
    nm.getNormalMatrix(mat); col.set(colour);
    const pa = g.attributes.position, na = g.attributes.normal;
    // a gentle variation in each piece's colour, like real bricks
    const k = 0.94 + rand() * 0.1;
    for (let i = 0; i < pa.count; i++) {
      pv.fromBufferAttribute(pa, i).applyMatrix4(mat); c.pos.push(pv.x, pv.y, pv.z);
      pv.fromBufferAttribute(na, i).applyMatrix3(nm).normalize(); c.nor.push(pv.x, pv.y, pv.z);
      c.col.push(col.r * k, col.g * k, col.b * k);
    }
  };
  placed.forEach(([p, x, y, z, ry]) => {
    pm.compose(v3.set(x, y, z), q.setFromEuler(eu.set(0, ry, 0)), s3.set(1, 1, 1));
    const c = chunk(x, z, 'p');
    p.parts.forEach(([g, colour, lm]) => push(c, g, pm.clone().multiply(lm), colour));
  });
  tiles.forEach(([x, y, z, w, d, colour]) => {
    pm.compose(v3.set(x, y + 0.03, z), q.identity(), s3.set(w, 0.06, d));
    push(chunk(x, z, 't'), BOX(), pm, colour);
  });
  const propMat = new T.MeshPhongMaterial({ vertexColors: true, shininess: 45, specular: 0x333333 });
  const tileMat = new T.MeshLambertMaterial({ vertexColors: true });
  chunks.forEach(c => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(c.pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(c.nor, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c.col, 3));
    g.computeBoundingSphere();
    const m = new T.Mesh(g, c.kind === 't' ? tileMat : propMat);
    m.castShadow = c.kind === 'p'; m.receiveShadow = true; m.userData.dressing = true;
    W.root.add(m);
  });
  let tris = 0; chunks.forEach(c => tris += c.pos.length / 9);
  W.dressed = { props: placed.length, tiles: tiles.length, chunks: chunks.size, tris: Math.round(tris) };
  return W.dressed;
};
})(window.XB);

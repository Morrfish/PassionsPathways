/* Extraordinary Bricks: wider levels. Opens the straight corridors into side areas with raised tiers, rooftops,
   balconies, gaps and open edges you can fall off. Falling costs a heart and puts you back where you last stood. */
(function (X) {
'use strict';
const T = THREE;
const PI = Math.PI;
const L = X.LEVELS;

function extend(i, build) {
  const lv = L[i], old = lv.build;
  lv.build = (W, G) => { const cfg = old(W, G) || {}; build(W, G, cfg); return cfg; };
}
// a solid block between two corners, from `bottom` (default 0) up to `top`
function blk(W, x1, z1, x2, z2, top, color, bottom) {
  bottom = bottom == null ? 0 : bottom;
  return W.box((x1 + x2) / 2, bottom, (z1 + z2) / 2, Math.abs(x2 - x1), top - bottom, Math.abs(z2 - z1), color);
}
// a thin floating platform
function plat(W, x1, z1, x2, z2, top, color, th) { return blk(W, x1, z1, x2, z2, top, color, top - (th || 0.7)); }
// steps along x: start at x0, go in direction dir, each step 0.9 wide
function stairsX(W, x0, z1, z2, dir, tops, color, bottom) {
  tops.forEach((t, i) => blk(W, x0 + dir * i * 0.9, z1, x0 + dir * (i + 1) * 0.9, z2, t, color, bottom == null ? 0 : bottom));
}
// a floor with rectangular holes in it (holes: [[x1,z1,x2,z2], ...])
function floorHoles(W, x1, z1, x2, z2, holes, top, color, thick) {
  const xa = Math.min(x1, x2), xb = Math.max(x1, x2), za = Math.min(z1, z2), zb = Math.max(z1, z2);
  const hs = holes.map(h => [Math.min(h[0], h[2]), Math.min(h[1], h[3]), Math.max(h[0], h[2]), Math.max(h[1], h[3])]);
  const xs = [xa, xb]; hs.forEach(h => xs.push(h[0], h[2]));
  const cuts = [...new Set(xs.filter(x => x >= xa && x <= xb))].sort((a, b) => a - b);
  for (let i = 0; i < cuts.length - 1; i++) {
    const sx1 = cuts[i], sx2 = cuts[i + 1], mid = (sx1 + sx2) / 2;
    const block = hs.filter(h => mid > h[0] && mid < h[2]).map(h => [h[1], h[3]]).sort((a, b) => a[0] - b[0]);
    let z = za;
    block.forEach(b => { if (b[0] > z) W.slab(sx1, z, sx2, b[0], top, color, thick); z = Math.max(z, b[1]); });
    if (z < zb) W.slab(sx1, z, sx2, zb, top, color, thick);
  }
}
function below(W, x, z, w, d, y, color) {
  const m = W.deco(new T.PlaneGeometry(w, d), color, x, y, z, 'plain'); m.rotation.x = -PI / 2; m.castShadow = false; return m;
}
function chimney(W, x, z, top, color) {
  blk(W, x - 0.5, z - 0.5, x + 0.5, z + 0.5, top, color || '#7a4a3a');
  W.deco(new T.CylinderGeometry(0.18, 0.18, 0.5, 8), '#5a3a2a', x - 0.2, top + 0.25, z); W.deco(new T.CylinderGeometry(0.18, 0.18, 0.5, 8), '#5a3a2a', x + 0.2, top + 0.25, z);
}
function blueStud(W, x, y, z) { W.stud(x, y, z, 1000); }

/* ======================= 1. THE LEAGUE ASSEMBLES ======================= */
extend(0, (W, G) => {
  // ---------- Kenya: the ridge beside the yard ----------
  W.cut(11.8, 276, 13.2, 262);
  W.slab(12, 282, 20, 256, 0, '#d8b070');
  blk(W, 20, 282, 25, 270, 1.5, '#c8a060'); blk(W, 25, 282, 31, 270, 3, '#b88a50');
  blk(W, 22, 266, 31, 256, 3, '#b88a50');
  W.box(16, 0, 282.5, 8, 2.5, 1, '#b88a50'); W.box(16, 0, 255.5, 8, 2.5, 1, '#b88a50');
  W.box(25.5, 3, 282.5, 11, 1.5, 1, '#a87a40');
  below(W, 42, 268, 40, 50, -7, '#b89050');
  [[34, 276], [40, 262], [46, 270]].forEach(p => W.tree(p[0], p[1], -7, 'acacia'));
  W.tree(28, 278, 3, 'acacia'); W.palm(14, 280, 0, 4);
  W.breakable('crate', 27, 260, { y: 3 }); W.breakable('crate', 29, 262, { y: 3, heart: true }); W.breakable('barrel', 23, 277, { y: 1.5 });
  W.breakable('mask', 14, 260, { color: '#c84a2a' }); W.breakable('trophy', 30, 280, { y: 3 });
  blueStud(W, 29, 3.6, 258);
  W.studLine(14, 272, 19, 272, 4); W.studLine(22, 276, 24, 276, 3, 1.5); W.studLine(27, 274, 30, 274, 3, 3); W.studLine(26, 264, 26, 258, 4, 3);
  W.enemy('rifleman', 28, 276, { y: 3 }); W.enemy('constable', 16, 266); W.enemy('rifleman', 25, 260, { y: 3 });
  W.hintZone(271, 'Explore! There is a rocky ridge through the gap on the right. Careful near the cliff edge.', 262);

  // ---------- London: the street is blocked, so go round through the alley and over the rooftops ----------
  // the overturned omnibus
  W.box(0, 0, -42.1, 14, 4.6, 1.8, '#8a1a1a');
  W.box(0, 4.6, -42.1, 13, 0.4, 1.6, '#f0e6c8', { solid: false });
  [-5, -1.5, 2, 5.5].forEach(x => { const w = W.deco(new T.CylinderGeometry(0.8, 0.8, 0.3, 14), '#1a1a1a', x, 0.8, -40.9); w.rotation.x = PI / 2; });
  for (let x = -5.5; x <= 5.5; x += 1.6) W.deco(new T.BoxGeometry(1, 0.8, 0.06), '#bfe6ff', x, 3.2, -41.15, 'glass');
  W.breakable('crate', -3, -39.8); W.breakable('crate', 3.5, -39.6); W.breakable('barrel', 0.5, -39.7);
  W.hintZone(-36, 'An omnibus has tipped over and blocked the street! Find a way round through the alley on the left.', -41);
  // the alley
  W.cut(-13.4, -26.8, -6.8, -35.2);
  W.slab(-26, -27, -7, -35, 0, '#45454d');
  W.box(-26.5, 0, -31, 1, 5, 8, '#5a4a4a'); W.box(-19.5, 0, -26.5, 13, 5, 1, '#5a4a4a');
  W.stairs(-22, -33.4, -1, 4, 0.9, 4, '#6a5a4a');
  W.breakable('crate', -9, -29); W.breakable('crate', -9.6, -30); W.breakable('barrel', -15, -28); W.breakable('barrel', -16, -28.4);
  W.breakable('cart', -12, -33, { rot: 0.4 }); W.lampPost(-8, -28);
  W.enemy('constable', -15, -31);
  // rooftops above the canal (fall between them and you go for a swim)
  blk(W, -26, -36, -18, -40.2, 3.6, '#5a4646'); blk(W, -26, -43.8, -16, -52.5, 3.6, '#4a4a58');
  W.box(-26.5, 3.6, -44.2, 1, 1.2, 16.6, '#3a3a46');
  chimney(W, -24.5, -38, 5.2); chimney(W, -20, -46.5, 6.6); chimney(W, -24, -50.5, 4.8);
  below(W, -18, -42, 26, 36, -5, '#2a3a4a');
  W.deco(new T.CylinderGeometry(0.02, 0.02, 7, 4), '#ddd', -22, 5.2, -42).rotation.x = PI / 2;
  ['#f0f0f0', '#c84a4a', '#4a7ac8'].forEach((c, i) => W.deco(new T.BoxGeometry(0.6, 0.7, 0.05), c, -22, 4.8, -40.5 - i * 1.3));
  W.studLine(-22, -37, -22, -39.5, 3, 3.6); for (let i = 0; i < 5; i++) W.stud(-22, 4.4 + Math.sin(i / 4 * PI) * 1.4, -40.6 - i * 0.8, 10);
  W.studLine(-24, -45, -18, -51, 5, 3.6);
  blueStud(W, -20, 7.4, -46.5);
  const th = W.hintIcon(-20, 8.6, -46.5, 'tom'); W.updaters.push(() => { if (th.on && !W.studs.some(s => s.value >= 1000 && Math.abs(s.pos.x + 20) < 0.5 && Math.abs(s.pos.z + 46.5) < 0.5)) th.hide(); });
  W.enemy('constable', -22, -38, { y: 3.6 }); W.enemy('rifleman', -21, -50, { y: 3.6 });
  W.breakable('crate', -17, -45, { y: 3.6 });
  // and back down to the street past the omnibus
  W.cut(-13.4, -45.8, -6.8, -52.6);
  W.slab(-16, -45.8, -7, -52.5, 0, '#45454d');
  stairsX(W, -16, -46, -52.4, 1, [2.7, 1.8, 0.9], '#6a5a4a');
  W.box(-11.5, 0, -53, 9, 5, 1, '#5a3a3a');
});

/* ======================= 2. THE HOUSE OF DORIAN GRAY ======================= */
extend(1, (W, G) => {
  // ---------- the hedge maze and the ornamental lake beside the garden ----------
  W.cut(-13.2, 279, -11.8, 265);
  W.slab(-32, 286, -12, 266, 0, '#3a6a3a'); W.slab(-32, 266, -29, 256, 0, '#3a6a3a'); W.slab(-19, 266, -12, 256, 0, '#3a6a3a'); W.slab(-29, 258, -19, 256, 0, '#3a6a3a');
  W.box(-32.5, 0, 271, 1, 4, 30, '#5a5a60'); W.box(-22, 0, 286.3, 20, 4, 0.6, '#5a5a60'); W.box(-22, 0, 255.7, 20, 4, 0.6, '#5a5a60');
  const hedge = (x1, z1, x2, z2) => blk(W, x1, z1, x2, z2, 3.8, '#2a5a2a');
  hedge(-27, 276, -12, 275); hedge(-22, 275, -21, 268); hedge(-17, 286, -16, 280); hedge(-27, 281, -22, 280);
  below(W, -24, 262, 10, 8, -0.9, '#3a7a9a');
  const stone = (x, z, s) => blk(W, x - s / 2, z - s / 2, x + s / 2, z + s / 2, 0.15, '#9a9a9a', -1);
  stone(-20.6, 263.4, 1.3); stone(-22.7, 261.8, 1.3); blk(W, -27.2, 261.6, -24.2, 258.4, 0.25, '#8a8a8a', -1);
  W.breakable('statue', -25.7, 260); blueStud(W, -25.7, 2.9, 260);
  // the gazebo
  blk(W, -31, 285, -25, 279, 1.2, '#d8d0c0');
  [[-30.5, 284.5], [-25.5, 284.5], [-30.5, 279.5], [-25.5, 279.5]].forEach(p => W.deco(new T.CylinderGeometry(0.12, 0.12, 2.6, 8), '#f4f0e8', p[0], 2.5, p[1]));
  W.deco(new T.ConeGeometry(4, 1.6, 8), '#6a8a9a', -28, 4.6, 282);
  W.breakable('table', -28, 282, { y: 1.2, color: '#f4f4f4' }); blueStud(W, -28, 2.2, 280.5);
  [[-14, 284], [-30, 270], [-14, 270], [-18, 258]].forEach(p => W.breakable('plant', p[0], p[1]));
  W.breakable('statue', -24, 284); W.breakable('urn', -13.5, 260, { color: '#3a6a9a' });
  W.lampPost(-20, 277.5); W.tree(-30, 258.5); W.tree(-14.5, 285);
  W.studLine(-14, 272, -26, 272, 7); W.studLine(-29.5, 274, -29.5, 284, 5); W.studLine(-18, 283, -24, 283, 4);
  W.enemy('constable', -18, 271); W.enemy('constable', -29, 282);
  W.hintZone(279, 'A gap in the left wall leads to a hedge maze. Something shiny sits on the island in the lake.', 266);

  // ---------- the library gallery upstairs ----------
  W.stairs(5.75, -51.6, -1, 4, 0.8, 1.6, '#4a2a14');
  plat(W, 4.5, -54.6, 7, -68, 3.2, '#5a3a1a', 0.6);
  plat(W, -4, -63.5, 4.5, -65.5, 3.2, '#5a3a1a', 0.6);
  plat(W, -7, -60, -4, -66, 3.2, '#5a3a1a', 0.6);
  for (let z = -55; z > -68; z -= 1.2) W.deco(new T.CylinderGeometry(0.04, 0.04, 0.8, 6), '#d4a017', 4.55, 3.6, z);
  for (let x = -3.5; x < 4.5; x += 1.2) { W.deco(new T.CylinderGeometry(0.04, 0.04, 0.8, 6), '#d4a017', x, 3.6, -63.55); W.deco(new T.CylinderGeometry(0.04, 0.04, 0.8, 6), '#d4a017', x, 3.6, -65.45); }
  W.breakable('shelf', 6.4, -60, { y: 3.2, rot: -PI / 2 }); W.breakable('shelf', 6.4, -66, { y: 3.2, rot: -PI / 2 });
  W.breakable('chair', -5.5, -64.5, { y: 3.2, rot: PI / 2 });
  blueStud(W, -5.5, 3.9, -61); W.studLine(5.75, -56, 5.75, -66, 6, 3.2); W.studLine(-3, -64.5, 3, -64.5, 5, 3.2);
  W.enemy('rifleman', 5.8, -62, { y: 3.2 });
});

/* ======================= 3. THE BEAST OF THE RUE MORGUE ======================= */
extend(2, (W, G) => {
  // ---------- down the steps to the river walk, and aboard the Nautilus ----------
  stairsX(W, -7, 293.95, 295.55, -1, [-0.35, -0.7], '#8a8070', -3);
  plat(W, -12.5, 299, -8.8, 262, -1.0, '#7a7060', 1);
  W.box(-10.6, -1, 299.5, 3.8, 1, 1, '#7a7060');
  W.addSolid(-17.5, 1.45, 281, -12.5, 1.75, 295); W.addSolid(-16.2, 1.3, 286.5, -13.8, 3.5, 291.5);
  W.breakable('crate', -11.2, 286.5, { y: -1, solid: true }); W.breakable('crate', -11.2, 270, { y: -1 });
  W.breakable('barrel', -10, 280, { y: -1 }); W.breakable('barrel', -12, 266, { y: -1 });
  W.npc('sailor', -15, 1.75, 283.5, 0, { key: 'seineSailor' });
  blueStud(W, -15, 4.2, 289); W.studLine(-15, 293, -15, 284, 5, 1.75); W.studLine(-10.6, 296, -10.6, 264, 12, -1);
  W.hintZone(296.5, 'Steps between the posts lead down to the river walk. The Nautilus is moored right beside it.', 290);

  // ---------- extra rooftops beside the first roof ----------
  blk(W, 7, -24.4, 14, -32, 5.2, '#c8b890'); W.box(10.5, 5.2, -28.2, 7.4, 0.4, 7.8, '#5a6a7a', { solid: false });
  plat(W, 10.2, -32, 11, -40, 5.2, '#8a6a4a', 0.3);
  blk(W, 8.5, -40, 12.5, -44, 6.4, '#b8a880'); chimney(W, 9.2, -43.2, 7.6, '#8a5a4a');
  blueStud(W, 10.8, 7.1, -42); for (let i = 0; i < 6; i++) W.stud(10.6, 5.7, -32.6 - i * 1.2, 10);
  W.breakable('crate', 12, -26, { y: 5.2, color: '#8a4a3a' }); W.breakable('urn', 8.5, -30.5, { y: 5.2 });
  blk(W, -14, -23, -7, -31, 3, '#d0bc90'); W.box(-10.5, 3, -27, 7.4, 0.3, 8.4, '#5a6a7a', { solid: false });
  W.breakable('statue', -12, -25, { y: 3, color: '#7a7a7a' }); W.breakable('statue', -12, -29.5, { y: 3, color: '#7a7a7a' });
  W.studLine(-9, -24, -9, -30, 4, 3); W.stud(-12.5, 3.8, -27, 100);
  W.enemy('constable', 10, -27, { y: 5.2 });
});

/* ======================= 4. THE NAUTILUS SAILS TO VENICE ======================= */
extend(3, (W, G) => {
  // ---------- rafts across the canal to a little island ----------
  plat(W, 9, -8.5, 11.5, -12.5, -0.4, '#9a7a4a', 0.5); plat(W, 13, -6, 15.5, -9.5, -0.2, '#9a7a4a', 0.5);
  blk(W, 18, -9, 24, -17, 0.6, '#c8b090', -1.6);
  W.box(22.5, 0.6, -15.5, 2.5, 2.6, 2.5, '#d8a868'); W.deco(new T.ConeGeometry(2, 1.2, 4), '#a84a3a', 22.5, 3.8, -15.5).rotation.y = PI / 4;
  W.breakable('case', 20, -11, { y: 0.6, color: '#d02a2a' }); W.breakable('mask', 19, -15.5, { y: 0.6, color: '#f0d040' }); W.breakable('barrel', 23, -10, { y: 0.6 });
  blueStud(W, 21, 1.3, -13); W.stud(10.2, 0.2, -10.5, 100); W.stud(14.2, 0.4, -7.7, 100);
  W.enemy('rifleman', 21.5, -12, { y: 0.6 });
  W.hintZone(-6, 'Rafts bob in the canal to the right. Hop across, but don\'t fall in!', -12);
  // ---------- a two-storey loggia beside the ambush pier ----------
  W.cut(-13.4, -54, -6.8, -72);
  W.slab(-13, -54, -7, -72, 0, '#d8c8a8', 0.8);
  for (let z = -56; z > -72; z -= 3) blk(W, -7.6, z - 0.25, -7.1, z + 0.25, 3, '#f0e6d0');
  W.stairs(-11.5, -55.4, -1, 4, 0.75, 1.6, '#c8a878');
  plat(W, -13, -58.4, -10, -71.5, 3, '#c8a878', 0.6);
  for (let z = -59; z > -71; z -= 1.2) W.deco(new T.CylinderGeometry(0.05, 0.05, 0.8, 6), '#f0e6d0', -9.95, 3.4, z);
  W.box(-10, 6, -63, 6.4, 0.4, 18.4, '#3a2a20', { solid: false });
  W.breakable('mask', -12, -64, { y: 3, color: '#2a5ad0' }); W.breakable('mask', -12, -68, { y: 3, color: '#d02a2a' });
  W.breakable('urn', -9, -58); W.breakable('urn', -9, -69); W.breakable('table', -10.5, -63);
  blueStud(W, -11.5, 3.7, -70.5); W.studLine(-11.5, -60, -11.5, -68, 5, 3);
});

/* ======================= 5. THE FORTRESS IN THE ICE ======================= */
extend(4, (W, G) => {
  // ---------- icy ledges up beside the mountain pass ----------
  W.cut(-14, 292, -6.6, 268);
  blk(W, -12, 290, -8, 284, 1.4, '#cfe6f5'); blk(W, -15, 282, -11, 276, 2.8, '#bfdcef'); blk(W, -12, 274, -8, 268, 4.2, '#cfe6f5');
  for (let z = 292; z > 266; z -= 3.2) W.box(-17 - Math.random(), 0, z - 1.6, 3, 6 + Math.random() * 3, 3.2, X.pick(['#7a7a86', '#8a8a96']), { cast: false });
  W.deco(new T.BoxGeometry(0.6, 6, 3), '#bfe8ff', -15.2, 4, 271, 'glow');
  below(W, -14, 279, 14, 30, -7, '#dfeff8');
  W.breakable('ice', -10, 271, { y: 4.2 }); W.breakable('ice', -13, 279, { y: 2.8 });
  blueStud(W, -10, 4.9, 269); W.stud(-10, 2.1, 287, 100); W.stud(-13, 3.5, 277.5, 100);
  W.enemy('rifleman', -10, 272, { y: 4.2 });
  // ---------- a wall of ice: go round across the frozen lake ----------
  W.box(0, 0, -16.6, 14, 5, 1.4, '#bfe8ff');
  W.cut(6.8, -4, 8.2, -14); W.cut(6.8, -19, 8.2, -28); W.cut(7.5, 6, 30, -32, 0.05);
  const holes = [[11, -8, 14, -11], [15.5, -14, 18.5, -17], [11, -20, 14, -23], [18, -24, 21, -27]];
  floorHoles(W, 7, -2, 24, -30, holes, 0, '#e4f0f8');
  below(W, 15.5, -16, 17, 28, -1.2, '#1a3a5a');
  W.box(24.5, 0, -16, 1, 3, 28, '#cfe6f5'); W.box(15.75, 0, -1.5, 17.5, 3, 1, '#cfe6f5'); W.box(15.75, 0, -30.5, 17.5, 3, 1, '#cfe6f5');
  W.box(7.5, 0, -16.5, 1, 3, 5, '#cfe6f5');
  blk(W, 19, -6, 23, -10, 4.5, '#6a6a7a'); W.stairs(21, -14.6, 1, 5, 0.9, 2, '#7a7a86');
  W.deco(new T.ConeGeometry(2.6, 1.6, 4), '#3a3a46', 21, 5.3, -8).rotation.y = PI / 4;
  blueStud(W, 21, 5.2, -8); W.enemy('rifleman', 20.5, -7, { y: 4.5 });
  W.enemy('constable', 12, -15); W.enemy('constable', 17, -21);
  [[9, -6], [16, -6], [9, -16], [22, -20], [15, -27]].forEach(p => W.breakable('ice', p[0], p[1]));
  W.studLine(10, -5, 20, -5, 6); W.studLine(9.5, -13, 9.5, -25, 6); W.studLine(15, -19, 22, -19, 5);
  W.hintZone(-8, 'A wall of ice blocks the way! Go round to the right across the frozen lake, and mind the holes.', -16);
});

})(window.XB);

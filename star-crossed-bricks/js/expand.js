/* Star-Crossed Bricks: wider levels. Opens the straight streets of Verona into side areas: courtyards, terraces,
   rooftops, ramparts and bell towers, with raised tiers to climb and open edges you can fall off.
   Falling costs a heart and puts you back where you last stood. Every area ends in a big blue stud (1,000).
   Each area has one way in, between two puzzles, so it never lets anyone skip a puzzle or a story scene. */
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
function stairsX(W, x0, z1, z2, dir, tops, color) {
  tops.forEach((t, i) => blk(W, x0 + dir * i * 0.9, z1, x0 + dir * (i + 1) * 0.9, z2, t, color));
}
// a wall from (x1,z1) to (x2,z2), one brick thick, lined up with x or z
function wall(W, x1, z1, x2, z2, h, color) {
  if (Math.abs(x2 - x1) > Math.abs(z2 - z1)) W.box((x1 + x2) / 2, 0, z1, Math.abs(x2 - x1), h, 1, color);
  else W.box(x1, 0, (z1 + z2) / 2, 1, h, Math.abs(z2 - z1), color);
}
// what you see far below an open edge (no collision: you fall straight through it)
function below(W, x, z, w, d, y, color) {
  const hsl = {}; new T.Color(color).getHSL(hsl);
  // blue is water; green is grass; anything else is paving far below
  const kind = hsl.h > 0.5 && hsl.h < 0.62 && hsl.s > 0.35 ? 'water' : hsl.h > 0.2 && hsl.h < 0.45 && hsl.s > 0.15 ? 'lawn' : 'flag';
  if (kind === 'water') { const c = new T.Color(color); c.offsetHSL(0, 0, 0.06); color = '#' + c.getHexString(); }
  return X.texPlane(W, w, d, color, x, y, z, kind);
}
function chimney(W, x, z, top, color) {
  blk(W, x - 0.6, z - 0.6, x + 0.6, z + 0.6, top, color || '#8a4a3a');
  W.deco(new T.CylinderGeometry(0.2, 0.2, 0.5, 8), '#5a3a2a', x, top + 0.25, z);
}
function blueStud(W, x, y, z) { W.stud(x, y, z, 1000); }
// a short message the first time a hero steps into an area
function areaHint(W, x1, z1, x2, z2, text) {
  let shown = false;
  const xa = Math.min(x1, x2), xb = Math.max(x1, x2), za = Math.min(z1, z2), zb = Math.max(z1, z2);
  W.updaters.push((dt, p) => {
    if (shown || !p || !X.G.toast) return;
    if (p.pos.x > xa && p.pos.x < xb && p.pos.z > za && p.pos.z < zb) { shown = true; X.G.toast(text, 4); }
  });
}
// a washing line between two points, with shirts on it
function washing(W, x1, x2, y, z) {
  const l = W.deco(new T.CylinderGeometry(0.02, 0.02, Math.abs(x2 - x1), 4), '#ddd', (x1 + x2) / 2, y, z); l.rotation.z = PI / 2;
  ['#f0f0f0', '#c84a4a', '#4a7ac8', '#e0b040'].forEach((c, i) => W.deco(new T.BoxGeometry(0.6, 0.7, 0.05), c, x1 + (x2 - x1) * (i + 1) / 5, y - 0.4, z));
}
function columns(W, x, z1, z2, y, h, color) {
  for (let z = z1; z >= z2; z -= 2.5) W.deco(new T.CylinderGeometry(0.18, 0.2, h, 10), color || '#f0e6d0', x, y + h / 2, z);
}

/* ======================= 1. TWO HOUSEHOLDS ======================= */
extend(0, (W) => {
  // ---------- the market: a Montague courtyard with a terrace over the river ----------
  W.cut(11.8, 298, 18.2, 292);
  W.slab(12, 300, 22, 284, 0, '#d0c0a0');
  wall(W, 18, 300.5, 30, 300.5, 4, '#c8a888'); wall(W, 18, 283.5, 30, 283.5, 4, '#c8a888');
  stairsX(W, 19.8, 296, 292, 1, [0.8, 1.6], '#b8a888');
  blk(W, 21.6, 300, 30, 284, 2.4, '#d8b890', -3);
  below(W, 42, 292, 26, 34, -3.2, '#2a6a8a');
  plat(W, 31.2, 293.8, 32.6, 292.4, 2.4, '#9a9080', 0.5); plat(W, 33.8, 291.4, 35.2, 290, 2.6, '#9a9080', 0.5);
  blk(W, 36.4, 293, 40, 287.5, 3.2, '#b8a888', -3);
  blk(W, 38.4, 292.6, 39.8, 291.2, 5.2, '#c8a888');
  blueStud(W, 39.1, 5.9, 291.9);
  W.breakable('crate', 19.5, 298); W.breakable('crate', 19.5, 286.5); W.breakable('barrel', 14, 286);
  W.breakable('basket', 25, 298.5, { y: 2.4 }); W.breakable('flowerpot', 28.5, 299, { y: 2.4 }); W.breakable('flowerpot', 28.5, 285, { y: 2.4 });
  W.breakable('cart', 15.5, 289, { rot: 0.3, color: '#2a4a8a' });
  W.studLine(13, 295, 18.5, 295, 4); W.studLine(24, 298, 24, 286, 6, 2.4);
  W.stud(31.9, 3.2, 293.1, 100); W.stud(34.5, 3.4, 290.7, 100);
  W.enemy('guard', 26, 292, { y: 2.4 }); W.enemy('guard', 20, 289);
  W.lampPost(21, 299.6); W.lampPost(21, 284.4);
  areaHint(W, 12, 300, 41, 284, 'A Montague courtyard! Climb the steps to the terrace, and mind the river edge.');

  // ---------- the grove: a ruined garden across a ravine ----------
  W.cut(-10.2, -12, -8.8, -17);
  W.slab(-18, -1.5, -9, -20.5, 0, '#5a8a34');
  plat(W, -20.4, -7, -19, -8.4, 0.3, '#8a8a7a', 0.6); plat(W, -20.4, -13.2, -19, -14.6, 0.3, '#8a8a7a', 0.6);
  blk(W, -21.5, -1.5, -28, -20.5, 1.2, '#7a9a4a', -3);
  below(W, -19.75, -11, 3.6, 20, -3.4, '#24341e');
  wall(W, -28.5, -1, -9, -1, 6, '#9a8a70'); wall(W, -28.5, -21, -10, -21, 6, '#9a8a70'); wall(W, -28.5, -1, -28.5, -21, 6, '#9a8a70');
  blk(W, -24.2, -8.6, -25, -9.4, 4.2, '#c8c0b0'); blk(W, -24.2, -12.6, -25, -13.4, 2.4, '#c8c0b0');
  blk(W, -26.6, -16.4, -25.2, -17.8, 3.6, '#c8c0b0');
  blueStud(W, -25.9, 4.3, -17.1);
  W.breakable('statue', -26, -4, { y: 1.2 }); W.breakable('flowerpot', -22.5, -19, { y: 1.2 }); W.breakable('basket', -12, -3);
  W.tree(-26, -11, 1.2); W.cypress(-14, -19, 0, 4.5);
  W.studLine(-11, -14.5, -17, -14.5, 4); W.stud(-19.7, 1.1, -7.7, 100); W.stud(-19.7, 1.1, -13.9, 100); W.studLine(-23, -3, -23, -19, 6, 1.2);
  W.enemy('guard', -24, -6, { y: 1.2 });
  areaHint(W, -28, -1.5, -10, -20.5, 'An old ruined garden! Hop across the stepping stones. Fall in the ravine and you lose a heart.');

  // ---------- the Capulet street: a back alley and the rooftops ----------
  W.cut(6.8, -28, 13.2, -34);
  W.slab(7, -24, 18, -38, 0, '#9a8a78');
  wall(W, 13, -23.5, 29, -23.5, 6, '#b86a4a'); wall(W, 13, -38.5, 29, -38.5, 6, '#b86a4a');
  stairsX(W, 15.2, -24.2, -27, 1, [1, 2], '#8a6a4a');
  blk(W, 18, -24, 23, -29.5, 3, '#c8785a'); blk(W, 18, -31.5, 23, -38, 4.2, '#d89a6a'); blk(W, 24.6, -26, 29, -36, 5.4, '#b86a4a');
  chimney(W, 27.6, -33.6, 7);
  blueStud(W, 27.6, 8.2, -33.6);
  below(W, 24, -31, 16, 16, -3.4, '#3a3a40');
  washing(W, 18, 23, 5.4, -30.5);
  W.breakable('crate', 9, -25); W.breakable('crate', 9.8, -26); W.breakable('barrel', 16, -36); W.breakable('barrel', 16.6, -37);
  W.breakable('flowerpot', 21, -25, { y: 3 }); W.breakable('basket', 26.5, -28, { y: 5.4 });
  W.studLine(11, -31, 17, -31, 4); W.studLine(20, -25.5, 20, -28.5, 3, 3); for (let i = 0; i < 4; i++) W.stud(20.5, 4.2 + Math.sin(i / 3 * PI) * 1.2, -29.8 - i * 0.6, 10);
  W.studLine(26.5, -27, 26.5, -35, 5, 5.4);
  W.enemy('archer', 20.5, -35, { y: 4.2 }); W.enemy('guard', 15, -34);
  areaHint(W, 7, -24, 30, -38, 'A back alley! Climb the steps and jump from roof to roof. Do not fall between them.');

  // ---------- past the lookouts: a wall walk above the canal ----------
  W.cut(-13.2, -63, -6.8, -70);
  W.slab(-18, -60, -7, -73.5, 0, '#a89880');
  wall(W, -21.5, -59.5, -7, -59.5, 6, '#c8b090');
  stairsX(W, -14, -60.5, -63, -1, [0.8, 1.6, 2.4], '#b8a080');
  blk(W, -16.7, -60, -21, -73.5, 3.2, '#c8b090', -3);
  for (let z = -61; z > -73; z -= 2) blk(W, -21, z, -21.6, z - 1, 4.2, '#b8a080', -3);
  blk(W, -17, -70.5, -20.5, -73.5, 5, '#d8c0a0');
  blueStud(W, -18.75, 5.7, -72);
  below(W, -27, -66, 12, 16, -3.4, '#2a6a8a');
  W.breakable('barrel', -10, -61); W.breakable('crate', -16, -66); W.breakable('flowerpot', -19, -62, { y: 3.2 });
  W.studLine(-9, -66.5, -15, -66.5, 4); W.studLine(-19, -62, -19, -69, 5, 3.2);
  W.enemy('guard', -12, -66); W.enemy('archer', -19, -65, { y: 3.2 });
  W.torch(-16.4, 4.2, -61, 1); W.torch(-16.4, 4.2, -69, 1);
  areaHint(W, -22, -60, -13, -74, 'The old wall walk above the canal. A long way down!');
});

/* ======================= 2. THE CAPULET FEAST ======================= */
extend(1, (W) => {
  // ---------- the garden: moonlit terraces beside the river ----------
  W.cut(-10.2, 302, -8.8, 297);
  W.slab(-27, 304, -9, 286, 0, '#33552a');
  wall(W, -27, 304.5, -10, 304.5, 4, '#d8b890'); wall(W, -27, 285.5, -10, 285.5, 4, '#d8b890');
  blk(W, -16, 304, -21, 290, 1.4, '#c8b890'); blk(W, -21, 304, -27, 294, 2.8, '#d8c8a0', -3);
  below(W, -34, 295, 14, 22, -7, '#14203a');
  [[-21.8, 303.2], [-26.2, 303.2], [-21.8, 298.8], [-26.2, 298.8]].forEach(p => W.deco(new T.CylinderGeometry(0.12, 0.12, 2.6, 8), '#f4f0e8', p[0], 4.1, p[1]));
  plat(W, -27, 304, -21, 298, 5.6, '#8a2a3a', 0.4);
  blueStud(W, -24, 6.3, 301);
  const pond = W.deco(new T.CylinderGeometry(2, 2, 0.06, 20), '#5ab8d8', -13, 0.04, 290, 'glow'); pond.castShadow = false;
  W.breakable('statue', -18.5, 302, { y: 1.4 }); W.breakable('flowerpot', -11, 303); W.breakable('flowerpot', -11, 287); W.breakable('flowerpot', -26, 287);
  W.breakable('urn', -23, 296, { y: 2.8, color: '#d8b050' });
  W.studLine(-11, 299.5, -16, 299.5, 4); W.studLine(-18.5, 299, -18.5, 291, 4, 1.4); W.studLine(-24, 297, -24, 295, 2, 2.8); W.studRing(-13, 290, 2.6, 8);
  W.enemy('watch', -14, 296); W.enemy('watch', -24, 290);
  W.lampPost(-11.5, 293);
  areaHint(W, -27, 304, -10, 286, 'A secret garden terrace. The far edge drops straight into the river!');

  // ---------- the great hall: a terrace over the river ----------
  W.cut(6.8, -36, 8.2, -42);
  W.slab(7, -28, 24, -48, 0, '#b8a890');
  wall(W, 7, -27.5, 24, -27.5, 3, '#c86a5a'); wall(W, 7, -48.5, 24, -48.5, 3, '#c86a5a');
  stairsX(W, 15.4, -32, -35, 1, [0.8, 1.6], '#a87a50');
  blk(W, 17.2, -28, 24, -36, 2.4, '#c86a5a', -3);
  columns(W, 17.6, -28.5, -35.5, 2.4, 2.4);
  plat(W, 19, -28, 24, -31.5, 4.8, '#8a2a3a', 0.4);
  blueStud(W, 21.5, 5.5, -29.75);
  below(W, 36, -38, 24, 32, -7, '#14283a');
  for (let z = -37; z > -48; z -= 2.2) W.deco(new T.SphereGeometry(0.25, 10, 8), X.pick(['#ff6a4a', '#ffd04a', '#6ad0ff']), 23.6, 2.6, z, 'glow');
  W.breakable('table', 11, -31, { color: '#f4f4f4' }); W.breakable('cake', 11, -31); W.breakable('candles', 13, -45); W.breakable('table', 18, -44);
  W.breakable('flowerpot', 22, -34.5, { y: 2.4 }); W.breakable('chair', 20, -33, { y: 2.4 });
  W.studLine(9, -39, 15, -39, 4); W.studLine(19, -38, 23, -46, 5); W.studLine(20, -32, 23, -32, 3, 2.4);
  W.enemy('watch', 14, -44); W.enemy('guard', 20, -40);
  areaHint(W, 8, -28, 24, -48, 'The river terrace. The balustrade is missing on the far side, so watch your step!');
});

/* ======================= 3. THE BALCONY ======================= */
extend(2, (W) => {
  // ---------- the orchard: a hillside of terraces ----------
  W.cut(11.8, 272, 13.2, 266);
  W.slab(12, 282, 25, 256, 0, '#3a5a2e');
  wall(W, 12, 282.5, 34.5, 282.5, 6, '#c8a888'); wall(W, 12, 255.5, 34.5, 255.5, 6, '#c8a888'); wall(W, 34.5, 282.5, 34.5, 264, 6, '#c8a888');
  blk(W, 19, 282, 25, 256, 1.4, '#4a6a34');
  blk(W, 25, 282, 34, 264, 2.8, '#557a3a', -3); blk(W, 25, 264, 31, 256, 2.8, '#557a3a', -3);
  blk(W, 27.5, 259.5, 30.5, 256.5, 4.6, '#c8a888');
  blueStud(W, 29, 5.3, 258);
  below(W, 33, 260, 6, 9, -3.4, '#1a2a1a');
  W.tree(22, 278, 1.4); W.tree(22, 262, 1.4); W.tree(29, 278, 2.8); W.cypress(32.5, 270, 2.8, 5);
  W.breakable('basket', 16, 279); W.breakable('basket', 23, 270, { y: 1.4 }); W.breakable('flowerpot', 32, 266, { y: 2.8 }); W.breakable('crate', 15, 258);
  W.studLine(14, 269, 18, 269, 3); W.studLine(22, 275, 22, 265, 5, 1.4); W.studLine(28, 274, 28, 261, 6, 2.8);
  W.enemy('watch', 16, 260); W.enemy('watch', 28, 270, { y: 2.8 });
  areaHint(W, 13, 282, 34, 256, 'The orchard climbs up the hill. The far corner is a cliff edge: careful in the dark!');

  // ---------- the herb garden: the greenhouse and the beehives ----------
  W.cut(-8.2, 1, -6.8, -5);
  W.slab(-22, 5, -7, -20, 0, '#6a8a3a');
  wall(W, -22, 5.5, -7, 5.5, 3.6, '#d8c8a8'); wall(W, -22, -20.5, -7, -20.5, 3.6, '#d8c8a8');
  below(W, -28, -7.5, 12, 26, -3.4, '#3a5a2a');
  blk(W, -12.2, -6, -13, -9, 1.3, '#b8a080');
  blk(W, -18, -2, -13, -10, 2.6, '#d8c8a8');
  W.deco(new T.BoxGeometry(4.6, 0.1, 7.6), '#bfe6ff', -15.5, 2.65, -6, 'glass');
  blk(W, -20.5, -13, -17.5, -16, 4.6, '#b8a080');
  blueStud(W, -19, 5.3, -14.5);
  [[-11, -14], [-12.5, -17], [-14, -14]].forEach(p => W.breakable('urn', p[0], p[1], { color: '#e0b030' }));
  W.breakable('basket', -9, 3); W.breakable('flowerpot', -15, -3, { y: 2.6 }); W.breakable('flowerpot', -20, 3);
  W.studLine(-9, -2, -12, -2, 3); W.studLine(-15.5, -3, -15.5, -9, 4, 2.6); W.stud(-17, 4.4, -11.5, 100);
  W.enemy('guard', -12, -12);
  areaHint(W, -22, 5, -8, -20, "Friar Laurence's greenhouse. The beehive tower has something shiny on top.");

  // ---------- the street: rooftops above the river ----------
  W.cut(6.8, -28, 13.2, -35);
  W.slab(7, -25, 17, -39, 0, '#a89880');
  wall(W, 13, -24.5, 29, -24.5, 6, '#e0b890'); wall(W, 13, -39.5, 29, -39.5, 6, '#e0b890');
  stairsX(W, 13.5, -25.5, -28, 1, [0.9, 1.8], '#8a6a4a');
  blk(W, 17, -25, 22, -30, 2.6, '#e0b890'); blk(W, 17, -31.8, 22, -39, 3.8, '#c8785a'); blk(W, 23.8, -28, 28.5, -39, 5, '#d89a6a');
  plat(W, 19, -29.8, 20.2, -32, 2.6, '#9a7a4a', 0.2);
  chimney(W, 26.6, -37.1, 6.6, '#8a5a4a');
  blueStud(W, 26.6, 7.8, -37.1);
  below(W, 24, -32, 16, 16, -3.4, '#2a5a7a');
  washing(W, 17, 22, 4.8, -31);
  W.breakable('crate', 9, -26); W.breakable('barrel', 15.5, -37); W.breakable('flowerpot', 21, -26, { y: 2.6 }); W.breakable('basket', 25, -30, { y: 5 });
  W.studLine(10, -31.5, 16, -31.5, 4); W.studLine(19.6, -26, 19.6, -29, 3, 2.6); W.studLine(19.6, -33, 19.6, -38, 3, 3.8); W.studLine(26, -29, 26, -35, 4, 5);
  W.enemy('guard', 14, -36); W.enemy('archer', 20, -36, { y: 3.8 });
  areaHint(W, 7, -25, 29, -39, 'The rooftops of Verona. Cross the plank, then hop higher and higher.');
});

/* ======================= 4. A PLAGUE ON BOTH YOUR HOUSES ======================= */
extend(3, (W) => {
  // ---------- the piazza: sunny rooftops across a dry ditch ----------
  W.cut(11.8, 279, 18.2, 275.5);
  W.slab(12, 292, 23, 273, 0, '#e8d0a0');
  W.slab(27, 292, 34, 273, 0, '#e8d0a0');
  wall(W, 12, 292.5, 34.5, 292.5, 5, '#d8b890'); wall(W, 12, 272.5, 34.5, 272.5, 5, '#d8b890'); wall(W, 34.5, 292.5, 34.5, 272.5, 5, '#d8b890');
  plat(W, 23, 284, 27, 282.6, 0, '#9a7a4a', 0.3);
  below(W, 25, 282.5, 4, 19, -3.4, '#6a5a3a');
  stairsX(W, 27.2, 288, 285, 1, [0.9, 1.8], '#c8a070');
  blk(W, 29, 292, 34, 283, 2.6, '#d8a878');
  blk(W, 31, 291, 33.5, 288.5, 5, '#c8785a');
  blueStud(W, 32.25, 5.7, 289.75);
  W.palm(20, 290, 0, 4); W.palm(32, 275, 0, 4);
  W.breakable('basket', 19, 288); W.breakable('cart', 20, 277, { rot: 0.5 }); W.breakable('flowerpot', 30, 285, { y: 2.6 }); W.breakable('barrel', 29, 275); W.breakable('barrel', 29.8, 274);
  W.studLine(14, 277, 18.5, 277, 4); W.studLine(23.5, 283.3, 26.5, 283.3, 3); W.studLine(31, 284, 31, 287, 3, 2.6); W.studLine(30, 280, 33, 276, 4);
  W.enemy('guard', 20, 286); W.enemy('archer', 31, 285.5, { y: 2.6 });
  areaHint(W, 12, 292, 34, 273, 'Behind the houses, a dry ditch. Walk the plank, or jump it!');

  // ---------- the chase: the city rampart ----------
  W.cut(-13.2, -50, -6.8, -56);
  W.slab(-22, -46, -7, -66, 0, '#d8c0a0');
  wall(W, -28, -45.5, -7, -45.5, 6, '#d8b890'); wall(W, -28, -66.5, -7, -66.5, 6, '#d8b890');
  stairsX(W, -14, -52.5, -55.5, -1, [0.9, 1.8, 2.7, 3.6], '#c8a070');
  plat(W, -17.6, -52.5, -22, -55.5, 3.6, '#c8b090', 0.6);
  blk(W, -22, -46, -26, -66, 4.2, '#c8b090', -3);
  for (let z = -47; z > -65; z -= 2) blk(W, -26, z, -26.6, z - 1, 5.2, '#b8a080', -3);
  blk(W, -22.5, -62.5, -25.5, -65.5, 6.4, '#d8c0a0');
  blueStud(W, -24, 7.1, -64);
  below(W, -32, -56, 12, 22, -3.4, '#2a5a6a');
  W.breakable('crate', -10, -47.5); W.breakable('crate', -11, -48.5); W.breakable('barrel', -20, -64); W.breakable('cart', -12, -62, { rot: -0.4 });
  W.breakable('basket', -24, -50, { y: 4.2 });
  W.studLine(-9, -53, -13, -53, 3); W.studLine(-24, -48, -24, -60, 6, 4.2); W.studLine(-18.5, -54, -21.5, -54, 3, 3.6);
  W.enemy('guard', -12, -60); W.enemy('archer', -24, -52, { y: 4.2 });
  areaHint(W, -27, -46, -13, -66, 'The city rampart. Climb up, but the moat is a long way down.');
});

/* ======================= 5. STAR-CROSSED LOVERS ======================= */
extend(4, (W) => {
  // ---------- the road: the bell tower yard ----------
  W.cut(6.8, -1, 13.2, -7);
  W.slab(7, 4, 24, -9, 0, '#b8a890');
  wall(W, 7, 4.5, 28.5, 4.5, 5, '#c8b8a0'); wall(W, 7, -9.5, 28.5, -9.5, 5, '#c8b8a0');
  blk(W, 18, -6, 20, -9, 1.1, '#a89880'); blk(W, 20, -6, 22, -9, 2.2, '#a89880'); blk(W, 22, -6, 24, -9, 3.3, '#a89880');
  blk(W, 24, -1, 28, -9, 4.2, '#c8b8a0', -3);
  [[24.4, -1.4], [27.6, -1.4], [24.4, -8.6], [27.6, -8.6]].forEach(p => W.deco(new T.CylinderGeometry(0.16, 0.16, 2.6, 8), '#e8dcc8', p[0], 5.5, p[1]));
  plat(W, 23.8, -0.8, 28.2, -9.2, 7.2, '#7a4a3a', 0.4);
  W.deco(new T.CylinderGeometry(0.35, 0.7, 1, 12), '#c8a040', 26, 6.2, -5);
  blueStud(W, 26, 4.9, -3);
  below(W, 28, -2, 10, 14, -3.4, '#3a3a40');
  W.breakable('crate', 15, 2); W.breakable('crate', 15.8, 1.2); W.breakable('barrel', 21, 2.5); W.breakable('cart', 14, -7.5, { rot: 0.3 });
  W.studLine(10, -4, 16, -4, 4); W.studLine(19, -7.5, 23, -7.5, 4, 3.3); W.studRing(26, -5, 1.4, 6, 4.2);
  W.enemy('watch', 16, -2);
  areaHint(W, 13, 4, 28, -9, 'A bell tower. Climb the steps to the top, and keep away from the edge.');

  // ---------- Mantua: the rooftops by the apothecary ----------
  W.cut(-13.2, -64, -6.8, -70);
  W.slab(-17, -58, -7, -76, 0, '#c8b890');
  wall(W, -28, -57.5, -7, -57.5, 6, '#d8c8a8'); wall(W, -28, -76.5, -7, -76.5, 6, '#d8c8a8');
  stairsX(W, -14.5, -58.5, -61.5, -1, [0.8, 1.6], '#a89070');
  blk(W, -17, -58, -22, -65.5, 2.4, '#d8a888'); blk(W, -17, -67.5, -22, -76, 3.4, '#b8c0a0'); blk(W, -23.6, -61, -28, -73, 4.6, '#e8d8b0', -3);
  chimney(W, -26.6, -70.6, 6.2, '#8a5a4a');
  blueStud(W, -26.6, 7.4, -70.6);
  below(W, -24, -67, 16, 20, -3.4, '#4a3a2a');
  washing(W, -17, -22, 4.2, -66.5);
  W.breakable('case', -10, -59, { color: '#3a9a5a' }); W.breakable('urn', -10, -74, { color: '#3a6a9a' }); W.breakable('basket', -19.5, -60, { y: 2.4 }); W.breakable('flowerpot', -25, -63, { y: 4.6 });
  W.studLine(-9, -67, -15, -67, 4); W.studLine(-19.5, -61, -19.5, -64.5, 3, 2.4); W.studLine(-19.5, -69, -19.5, -75, 4, 3.4); W.studLine(-26, -63, -26, -68, 3, 4.6);
  W.enemy('watch', -12, -72); W.enemy('archer', -19.5, -72, { y: 3.4 });
  areaHint(W, -28, -58, -13, -76, 'The rooftops of Mantua. Jump the gaps between the houses.');

  // ---------- the churchyard: the crypt hill ----------
  W.cut(8.8, -120, 10.2, -126);
  W.slab(9, -117.5, 19, -131, 0, '#2e3c2e');
  wall(W, 9, -117, 27, -117, 6, '#7a7a80'); wall(W, 9, -131.5, 27, -131.5, 6, '#7a7a80');
  blk(W, 14, -118, 19, -123.5, 1.6, '#7a7a80');
  blk(W, 19, -118, 25, -126, 3.2, '#8a8a90', -4);
  W.deco(new T.ConeGeometry(2.2, 1.4, 4), '#5a5a64', 22, 3.9 + 0.7, -122).rotation.y = PI / 4;
  blueStud(W, 22, 5.6, -122);
  below(W, 24, -126, 12, 16, -4.5, '#0c1014');
  for (let k = 0; k < 4; k++) { const x = 11 + (k % 2) * 2.4, z = -126 - Math.floor(k / 2) * 2.4; W.box(x, 0, z, 1, 1.2, 0.3, '#9a9aa0'); }
  W.breakable('candles', 16, -128); W.breakable('urn', 17.5, -119.5, { y: 1.6, color: '#5a5a64' }); W.breakable('flowerpot', 12, -119);
  W.studLine(11, -123, 13.5, -123, 3); W.studLine(15, -119, 18, -119, 3, 1.6); W.studLine(20, -125, 24, -125, 4, 3.2);
  W.enemy('watch', 14, -128); W.enemy('watch', 21, -119.5, { y: 3.2 });
  W.torch(9.6, 3, -121, -1);
  areaHint(W, 10, -117.5, 26, -131, 'The old crypts. Climb up on the tombs, but do not step off the far edge.');
});

})(window.XB);

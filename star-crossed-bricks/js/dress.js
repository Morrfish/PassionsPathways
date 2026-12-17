/* Star-Crossed Bricks: set dressing. After a level is built, this fills it in: smashable props along the walls
   (barrels, sacks, crates, flower pots, bushes, candles, books...), scenery (benches, tables, flower beds,
   tombstones, lamps), things on the walls (ivy, window boxes, shop signs, lanterns, tapestries, paintings,
   shelves, hanging herbs) and flowers and grass on the lawns. Each part of a level gets its own look, and the
   floors get textured tiles: paving in the streets, planks in the kitchen, marble in the ballroom, flagstones
   in the cells and the tomb.
   Nothing it adds is solid, and it keeps clear of doors, puzzles, studs, pads, people and open edges, so it
   never blocks a path or a puzzle. It uses a fixed random seed per level, so a level looks the same each time. */
(function (X) {
'use strict';
const T = THREE;
const PI = Math.PI;
const W = X.W;

let seed = 1;
const R = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const rr = (a, b) => a + R() * (b - a);
const pk = a => a[Math.floor(R() * a.length)];
function wpick(list) { let t = 0; list.forEach(e => t += e[0]); let r = R() * t; for (const e of list) { if ((r -= e[0]) <= 0) return e; } return list[list.length - 1]; }

/* ---------- which part of which level is which ---------- */
// [zMin, zMax, theme] for each level; side areas take the band they sit in, unless their floor says otherwise
const AREAS = [
  [[230, 310, 'market'], [-21, 6, 'garden'], [-120, -21, 'street']],
  [[250, 310, 'garden'], [-24, 6, 'kitchen'], [-50, -24, 'hall'], [-115, -50, 'ballroom']],
  [[284, 310, 'street'], [240, 284, 'garden'], [-24, 6, 'garden'], [-90, -24, 'street'], [-115, -90, 'cell']],
  [[245, 310, 'market'], [-86, 6, 'street'], [-130, -86, 'square'], [550, 610, 'garden']],
  [[250, 310, 'hall'], [-29, 6, 'street'], [-52, -29, 'cell'], [-110, -52, 'street'], [-164, -110, 'grave'], [-200, -164, 'tomb']]
];
function hsl(hex) { const c = new T.Color(hex), o = {}; c.getHSL(o); return o; }
function themeAtLv(lv, x, z, color) {
  let th = 'street';
  for (const a of AREAS[lv] || []) if (z >= a[0] && z <= a[1]) { th = a[2]; break; }
  const c = hsl(color), rgb = new T.Color(color);
  const green = rgb.g > rgb.r && rgb.g > rgb.b && c.s > 0.2;
  if (green && th !== 'grave') return 'garden';
  if (th === 'grave' && rgb.b > rgb.g && c.l < 0.45) return 'tomb';
  if (th === 'garden' && !green && Math.abs(x) > 6) return lv === 1 ? 'hall' : 'street';
  return th;
}
const FLOOR = { street: 'paved', market: 'paved', square: 'paved', garden: 'lawn', grave: 'lawn', ballroom: 'marble', cell: 'flag', tomb: 'flag', kitchen: 'plank', hall: 'plank' };

/* ---------- shared shapes (unit sized; scaled when placed) ---------- */
const G = {
  box: new T.BoxGeometry(1, 1, 1),
  cyl: new T.CylinderGeometry(0.5, 0.5, 1, 10),
  cyl6: new T.CylinderGeometry(0.5, 0.5, 1, 6),
  sph: new T.SphereGeometry(0.5, 8, 6),
  cone: new T.ConeGeometry(0.5, 1, 6),
  cone3: new T.ConeGeometry(0.5, 1, 3),
  disc: new T.CylinderGeometry(0.5, 0.5, 1, 12)
};
const FLOWERS = ['#e8304a', '#f4f4f4', '#f0a0c0', '#f0c020', '#c050d0', '#ff7a30'];
const LEAF = ['#2f7a32', '#3a8a3a', '#256a2a', '#4a9a3a'];
const WOOD = '#7a4a22', DARKWOOD = '#4a2a14', GOLD = '#d4a017';

/* ---------- scenery kits (batched, not solid) ---------- */
const KITS = {
  bench(k) { k.add(G.box, WOOD, 'plain', 0, 0.45, 0, 0, 1.6, 0.12, 0.45).add(G.box, DARKWOOD, 'plain', -0.65, 0.22, 0, 0, 0.12, 0.45, 0.4).add(G.box, DARKWOOD, 'plain', 0.65, 0.22, 0, 0, 0.12, 0.45, 0.4).add(G.box, WOOD, 'plain', 0, 0.8, -0.2, 0, 1.6, 0.4, 0.08); },
  table(k) {
    k.add(G.box, WOOD, 'plain', 0, 0.8, 0, 0, 1.4, 0.1, 0.8);
    [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]].forEach(p => k.add(G.box, DARKWOOD, 'plain', p[0], 0.4, p[1], 0, 0.1, 0.8, 0.1));
    k.add(G.cyl, '#c8c8c8', 'shiny', -0.3, 0.95, 0.1, 0, 0.16, 0.2, 0.16).add(G.sph, '#c88a3a', 'plain', 0.25, 0.92, 0, 0, 0.4, 0.2, 0.25).add(G.cyl, '#f4f0e8', 'plain', 0.1, 0.87, -0.2, 0, 0.35, 0.04, 0.35);
    k.add(G.cyl, DARKWOOD, 'plain', -0.5, 0.25, 0.7, 0, 0.4, 0.5, 0.4).add(G.cyl, DARKWOOD, 'plain', 0.5, 0.25, 0.7, 0, 0.4, 0.5, 0.4);
  },
  flowerbed(k) {
    k.add(G.box, '#a0603a', 'plain', 0, 0.15, 0, 0, 1.8, 0.3, 0.8).add(G.box, '#5a3a1a', 'plain', 0, 0.31, 0, 0, 1.65, 0.04, 0.65);
    for (let i = 0; i < 10; i++) { const x = rr(-0.7, 0.7), z = rr(-0.22, 0.22); k.add(G.sph, pk(LEAF), 'plain', x, 0.42, z, 0, 0.22, 0.2, 0.22).add(G.sph, pk(FLOWERS), 'plain', x + 0.03, 0.55, z, 0, 0.14, 0.12, 0.14); }
  },
  rocks(k) { k.add(G.sph, '#8a8a8a', 'plain', 0, 0.15, 0, 0.3, 0.7, 0.4, 0.55).add(G.sph, '#9a9a96', 'plain', 0.45, 0.1, 0.2, 1, 0.4, 0.25, 0.35).add(G.sph, '#7a7a78', 'plain', -0.35, 0.08, 0.25, 2, 0.3, 0.18, 0.3); },
  tombstone(k) {
    const c = pk(['#9a9aa0', '#8a8a90', '#a8a8a8']);
    k.add(G.box, '#6a6a70', 'plain', 0, 0.05, 0.2, 0, 1.1, 0.1, 1.2).add(G.box, c, 'plain', 0, 0.55, -0.25, 0, 0.85, 1.0, 0.2).add(G.cyl, c, 'plain', 0, 1.05, -0.25, 0, 0.85, 0.2, 0.85, PI / 2);
    k.add(G.box, '#5a5a60', 'plain', 0, 0.75, -0.14, 0, 0.12, 0.45, 0.02).add(G.box, '#5a5a60', 'plain', 0, 0.85, -0.14, 0, 0.35, 0.1, 0.02);
    if (R() < 0.6) for (let i = 0; i < 3; i++) k.add(G.sph, pk(['#c8c8f0', '#f4f4f4', '#d090c0']), 'plain', rr(-0.3, 0.3), 0.15, rr(0.1, 0.4), 0, 0.12, 0.1, 0.12);
  },
  well(k) {
    k.add(G.cyl, '#9a948a', 'plain', 0, 0.4, 0, 0, 1.7, 0.8, 1.7).add(G.disc, '#2a5a7a', 'plain', 0, 0.72, 0, 0, 1.4, 0.04, 1.4).add(G.cyl, '#8a847a', 'plain', 0, 0.82, 0, 0, 1.8, 0.1, 1.8);
    k.add(G.box, DARKWOOD, 'plain', -0.75, 1.5, 0, 0, 0.12, 1.4, 0.12).add(G.box, DARKWOOD, 'plain', 0.75, 1.5, 0, 0, 0.12, 1.4, 0.12).add(G.cyl6, DARKWOOD, 'plain', 0, 1.9, 0, 0, 0.1, 1.6, 0.1, 0, PI / 2);
    k.add(G.box, '#a8482a', 'plain', -0.5, 2.3, 0, 0, 1.25, 0.1, 1.9, 0, 0.6).add(G.box, '#a8482a', 'plain', 0.5, 2.3, 0, 0, 1.25, 0.1, 1.9, 0, -0.6).add(G.cyl, '#8a5a2a', 'plain', 0, 1.4, 0, 0, 0.22, 0.25, 0.22);
  },
  lamp(k) { k.add(G.cyl, '#1a1a1a', 'shiny', 0, 1.4, 0, 0, 0.16, 2.8, 0.16).add(G.box, '#222', 'plain', 0, 2.95, 0, 0, 0.42, 0.5, 0.42).add(G.box, '#ffd27a', 'glow', 0, 2.95, 0, 0, 0.32, 0.38, 0.32).add(G.cone, '#222', 'plain', 0, 3.3, 0, PI / 4, 0.6, 0.25, 0.6); },
  tree(k) { k.add(G.cyl, '#5a3a1a', 'plain', 0, 0.8, 0, 0, 0.4, 1.6, 0.4).add(G.sph, '#2a6a2a', 'plain', 0, 2.3, 0, 0, 2.2, 2, 2.2).add(G.sph, '#327a2e', 'plain', 0.5, 2.7, 0.3, 0, 1.2, 1.1, 1.2); },
  cypress(k) { k.add(G.cyl, '#5a3a1a', 'plain', 0, 0.4, 0, 0, 0.26, 0.8, 0.26).add(G.sph, '#1f5a2a', 'plain', 0, 2.6, 0, 0, 1.3, 4, 1.3); },
  barrels(k) { k.add(G.cyl, '#8a5a2a', 'plain', -0.35, 0.5, 0, 0, 0.8, 1, 0.8).add(G.cyl, '#444', 'plain', -0.35, 0.25, 0, 0, 0.84, 0.08, 0.84).add(G.cyl, '#444', 'plain', -0.35, 0.75, 0, 0, 0.84, 0.08, 0.84).add(G.cyl, '#7a4a22', 'plain', 0.45, 0.4, 0.1, 0, 0.7, 0.8, 0.7).add(G.cyl, '#444', 'plain', 0.45, 0.6, 0.1, 0, 0.74, 0.08, 0.74); },
  firewood(k) { for (let i = 0; i < 7; i++) k.add(G.cyl6, pk(['#8a5a2a', '#7a4a22', '#9a6a3a']), 'plain', -0.4 + (i % 4) * 0.27 + (i > 3 ? 0.13 : 0), 0.13 + (i > 3 ? 0.23 : 0), 0, 0, 0.25, 0.9, 0.25, PI / 2); },
  candelabra(k) { k.add(G.cyl, GOLD, 'shiny', 0, 0.75, 0, 0, 0.12, 1.5, 0.12).add(G.cyl, GOLD, 'shiny', 0, 0.04, 0, 0, 0.5, 0.08, 0.5).add(G.box, GOLD, 'shiny', 0, 1.45, 0, 0, 0.7, 0.05, 0.08); [-0.3, 0, 0.3].forEach(x => k.add(G.cyl, '#f8f4e8', 'plain', x, 1.62, 0, 0, 0.1, 0.3, 0.1).add(G.cone, '#ffb030', 'glow', x, 1.84, 0, 0, 0.1, 0.14, 0.1)); }
};

/* ---------- things on walls (local z = out from the wall face) ---------- */
const WALL = {
  ivy(k, h) { const top = Math.min(3.4, h - 0.3); for (let i = 0; i < 34; i++) { const y = top * Math.pow(R(), 1.6); k.add(G.box, pk(LEAF), 'plain', rr(-0.9, 0.9) * (1 - y / top * 0.5), y + 0.1, 0.04, 0, 0.3, 0.3, 0.05, 0, rr(0, PI)); } },
  roses(k, h) { WALL.ivy(k, h); for (let i = 0; i < 7; i++) k.add(G.sph, pk(['#e8304a', '#f0a0c0', '#ffffff']), 'plain', rr(-0.7, 0.7), rr(0.6, Math.min(3, h - 0.5)), 0.1, 0, 0.16, 0.16, 0.12); },
  flowerwin(k, h, night) {
    if (h < 3.4) return WALL.ivy(k, h);
    k.add(G.box, '#efe4d0', 'plain', 0, 2.4, 0.03, 0, 0.95, 1.25, 0.06).add(G.box, night ? '#ffd27a' : '#3a2a2a', night ? 'glow' : 'plain', 0, 2.4, 0.05, 0, 0.72, 1.02, 0.05);
    k.add(G.box, '#efe4d0', 'plain', 0, 2.4, 0.07, 0, 0.06, 1.02, 0.03).add(G.box, '#3a6a3a', 'plain', -0.6, 2.4, 0.06, 0, 0.3, 1.1, 0.05).add(G.box, '#3a6a3a', 'plain', 0.6, 2.4, 0.06, 0, 0.3, 1.1, 0.05);
    k.add(G.box, '#8a4a2a', 'plain', 0, 1.66, 0.16, 0, 0.95, 0.22, 0.3);
    for (let i = 0; i < 6; i++) { const x = -0.38 + i * 0.15; k.add(G.sph, pk(LEAF), 'plain', x, 1.84, 0.16, 0, 0.18, 0.14, 0.18).add(G.sph, pk(FLOWERS), 'plain', x, 1.93, 0.2, 0, 0.11, 0.1, 0.11); }
  },
  lantern(k, h) { const y = Math.min(2.6, h - 0.5); k.add(G.box, '#222', 'plain', 0, y, 0.22, 0, 0.06, 0.06, 0.45).add(G.box, '#222', 'plain', 0, y - 0.22, 0.42, 0, 0.28, 0.36, 0.28).add(G.box, '#ffd27a', 'glow', 0, y - 0.22, 0.42, 0, 0.2, 0.28, 0.2).add(G.cone, '#222', 'plain', 0, y + 0.02, 0.42, PI / 4, 0.4, 0.16, 0.4); },
  torch(k, h) { const y = Math.min(2.2, h - 0.6); k.add(G.cyl6, '#5a3a1a', 'plain', 0, y, 0.12, 0, 0.1, 0.6, 0.1, 0.4).add(G.cone, '#ff9a20', 'add', 0, y + 0.38, 0.27, 0, 0.26, 0.42, 0.26).add(G.cone, '#ffe070', 'glow', 0, y + 0.33, 0.27, 0, 0.12, 0.22, 0.12); },
  sign(k, h) {
    if (h < 3.4) return WALL.lantern(k, h);
    const c = pk(['#8a1a2a', '#1a3a7a', '#2a6a2a', '#6a3a8a']), icon = pk(['#f0c020', '#f4f0e8', '#c8783a', '#e8304a']);
    k.add(G.box, '#222', 'plain', 0, 3.0, 0.4, 0, 0.06, 0.06, 0.8).add(G.box, '#222', 'plain', 0, 2.95, 0.15, 0, 0.05, 0.25, 0.05);
    k.add(G.box, c, 'plain', 0, 2.55, 0.55, 0, 0.06, 0.6, 0.75).add(G.box, GOLD, 'shiny', 0, 2.55, 0.55, 0, 0.065, 0.66, 0.06).add(G.cyl, icon, 'plain', 0, 2.55, 0.55, 0, 0.32, 0.08, 0.32, 0, PI / 2);
  },
  tapestry(k, h) {
    const c = pk(['#8a1a2a', '#1a2a6a', '#2a5a2a', '#6a1a4a']), ht = Math.min(2.6, h - 0.8), y = 0.6 + ht / 2 + 0.3;
    k.add(G.box, c, 'plain', 0, y, 0.04, 0, 1.2, ht, 0.05).add(G.box, GOLD, 'shiny', 0, y + ht / 2 + 0.05, 0.07, 0, 1.45, 0.08, 0.08);
    k.add(G.box, GOLD, 'plain', 0, y - ht / 2, 0.065, 0, 1.2, 0.1, 0.04).add(G.cyl, GOLD, 'shiny', 0, y + 0.2, 0.07, 0, 0.5, 0.03, 0.5, PI / 2);
    k.add(G.cone3, c, 'plain', 0, y + 0.2, 0.085, 0, 0.26, 0.3, 0.02);
  },
  painting(k, h) {
    const y = Math.min(2.3, h - 0.9);
    k.add(G.box, GOLD, 'shiny', 0, y, 0.04, 0, 1.3, 1.0, 0.07).add(G.box, pk(['#6a8ac8', '#3a5a8a', '#c88a5a', '#4a6a3a']), 'plain', 0, y, 0.06, 0, 1.08, 0.78, 0.06);
    k.add(G.cyl, '#3a7a3a', 'plain', -0.15, y - 0.39, 0.095, 0, 0.9, 0.02, 0.6, PI / 2).add(G.cyl, '#ffe080', 'glow', 0.3, y + 0.18, 0.095, 0, 0.2, 0.02, 0.2, PI / 2);
  },
  sconce(k, h) { const y = Math.min(2.2, h - 0.6); k.add(G.box, GOLD, 'shiny', 0, y, 0.03, 0, 0.22, 0.42, 0.05).add(G.box, GOLD, 'shiny', 0, y + 0.12, 0.13, 0, 0.06, 0.06, 0.22).add(G.cyl, '#f8f4e8', 'plain', 0, y + 0.3, 0.22, 0, 0.1, 0.3, 0.1).add(G.cone, '#ffb030', 'glow', 0, y + 0.52, 0.22, 0, 0.1, 0.14, 0.1); },
  shelf(k, h) {
    const y = Math.min(1.9, h - 1);
    k.add(G.box, WOOD, 'plain', 0, y, 0.17, 0, 1.4, 0.08, 0.32).add(G.box, DARKWOOD, 'plain', -0.55, y - 0.15, 0.08, 0, 0.06, 0.3, 0.14).add(G.box, DARKWOOD, 'plain', 0.55, y - 0.15, 0.08, 0, 0.06, 0.3, 0.14);
    for (let i = 0; i < 4; i++) { const x = -0.5 + i * 0.33; if (R() < 0.5) k.add(G.cyl, pk(['#c06a3a', '#d8c8a0', '#6a8a4a', '#8a3a2a']), 'plain', x, y + 0.17, 0.17, 0, 0.2, 0.26, 0.2); else k.add(G.sph, pk(['#c06a3a', '#a8542a', '#d8c8a0']), 'plain', x, y + 0.16, 0.17, 0, 0.24, 0.26, 0.24); }
  },
  herbs(k, h) {
    const y = Math.min(2.6, h - 0.5);
    k.add(G.box, DARKWOOD, 'plain', 0, y, 0.12, 0, 1.3, 0.06, 0.06);
    for (let i = 0; i < 4; i++) { const x = -0.45 + i * 0.3, c = pk(['#5a8a3a', '#7a9a4a', '#8a6a3a', '#6a7a3a']); k.add(G.cyl6, '#c8a060', 'plain', x, y - 0.1, 0.12, 0, 0.02, 0.2, 0.02).add(G.cone, c, 'plain', x, y - 0.35, 0.12, 0, 0.22, 0.4, 0.22, PI); }
  },
  pans(k, h) { const y = Math.min(2.3, h - 0.7); for (let i = 0; i < 3; i++) { const x = -0.5 + i * 0.5, r = 0.32 + (i % 2) * 0.1; k.add(G.cyl, '#b8743a', 'shiny', x, y - r / 2, 0.05, 0, r, 0.04, r, PI / 2).add(G.box, '#5a3a1a', 'plain', x, y + 0.12, 0.05, 0, 0.05, 0.3, 0.04); } },
  window(k, h) { const y = Math.min(2.5, h - 0.8); k.add(G.box, '#5a4a3a', 'plain', 0, y, 0.03, 0, 0.8, 1.0, 0.06).add(G.box, '#bfe6ff', 'glow', 0, y, 0.05, 0, 0.6, 0.8, 0.05).add(G.box, '#5a4a3a', 'plain', 0, y, 0.07, 0, 0.05, 0.8, 0.03).add(G.box, '#5a4a3a', 'plain', 0, y, 0.07, 0, 0.6, 0.05, 0.03).add(G.box, '#8a7a6a', 'plain', 0, y - 0.55, 0.12, 0, 0.9, 0.08, 0.22); },
  cobweb(k, h) { const y = Math.min(3.2, h - 0.2); for (let i = 0; i < 5; i++) k.add(G.box, '#e8e8f0', 'plain', 0, y - 0.35, 0.05, 0, 0.015, 0.9, 0.015, 0, -0.9 + i * 0.45); for (let j = 1; j < 4; j++) k.add(G.box, '#e8e8f0', 'plain', 0, y - 0.35 + 0.1 * j, 0.05, 0, 0.25 * j, 0.015, 0.015); }
};

/* ---------- flowers and grass across lawns ---------- */
const SCATTER = {
  flower(x, y, z) { const c = pk(FLOWERS); W.bAdd(G.cyl, '#3a7a2a', 'plain', x, y + 0.08, z, 0, 0.03, 0.16, 0.03); W.bAdd(G.disc, c, 'plain', x, y + 0.17, z, 0, 0.22, 0.04, 0.22); W.bAdd(G.sph, '#f8d020', 'plain', x, y + 0.2, z, 0, 0.08, 0.05, 0.08); },
  tuft(x, y, z, c) { c = c || pk(LEAF); for (let i = 0; i < 3; i++) W.bAdd(G.cone, c, 'plain', x + rr(-0.08, 0.08), y + 0.13, z + rr(-0.08, 0.08), rr(0, PI), 0.07, 0.26, 0.07, rr(-0.35, 0.35), rr(-0.35, 0.35)); },
  pebble(x, y, z) { W.bAdd(G.sph, pk(['#9a948a', '#8a8478', '#aaa49a']), 'plain', x, y + 0.03, z, rr(0, PI), rr(0.12, 0.22), 0.07, rr(0.1, 0.18)); },
  leaf(x, y, z) { W.bAdd(G.box, pk(['#a8742a', '#8a5a2a', '#c89a3a']), 'plain', x, y + 0.02, z, rr(0, PI), 0.16, 0.02, 0.1); }
};

/* ---------- what goes where ---------- */
// props: [weight, breakable type or kit name or null (leave a gap), footprint radius]
const THEMES = {
  street: { props: [[3, 'barrel', 0.45], [2, 'crate', 0.55], [1.5, 'crates', 0.55], [2, 'sack', 0.42], [1.5, 'amphora', 0.4], [2, 'flowerpot', 0.4], [1, 'basket', 0.42], [1, 'hay', 0.62], [0.4, 'cart', 0.8], [1.5, 'k:bench', 0.85], [1, 'lemon', 0.48], [0.7, 'wine', 0.55], [0.6, 'k:barrels', 0.85], [0.5, 'k:firewood', 0.6], [0.25, 'k:well', 1.05], [3, null, 0.5]],
    wall: [[2, 'ivy'], [1.6, 'lantern'], [2, 'flowerwin'], [1, 'sign'], [1.5, null]], scatter: [[0.04, 'pebble'], [0.03, 'leaf']], edgeTuft: 0.25, lamps: 12 },
  market: { props: [[2, 'stall', 1.0], [2, 'basket', 0.42], [2, 'sack', 0.42], [2, 'crates', 0.55], [1.5, 'barrel', 0.45], [1, 'amphora', 0.4], [0.8, 'cart', 0.8], [1, 'flowerpot', 0.4], [1, 'k:bench', 0.85], [0.6, 'hay', 0.62], [0.3, 'k:well', 1.05], [2, null, 0.5]],
    wall: [[2, 'sign'], [1.2, 'lantern'], [1, 'ivy'], [1.2, 'flowerwin'], [1, null]], scatter: [[0.03, 'pebble'], [0.02, 'leaf']], edgeTuft: 0.2, lamps: 12 },
  square: { props: [[1, 'amphora', 0.4], [1.5, 'flowerpot', 0.4], [1, 'lemon', 0.48], [1, 'barrel', 0.45], [1, 'k:bench', 0.85], [4, null, 0.5]],
    wall: [[1, 'ivy'], [1, 'lantern'], [1, 'flowerwin'], [2, null]], scatter: [[0.03, 'pebble']], edgeTuft: 0.2, lamps: 14 },
  garden: { props: [[3, 'bush', 0.62], [2, 'flowerpot', 0.4], [2, 'lemon', 0.48], [1, 'urn', 0.45], [1.5, 'k:bench', 0.85], [2, 'k:flowerbed', 0.95], [0.4, 'statue', 0.45], [1, 'k:rocks', 0.6], [0.5, 'k:cypress', 0.7], [2, null, 0.5]],
    wall: [[3, 'ivy'], [2, 'roses'], [0.8, 'lantern'], [0.8, null]], scatter: [[0.14, 'flower'], [0.2, 'tuft']], edgeTuft: 0.4 },
  grave: { props: [[3.5, 'k:tombstone', 0.65], [1, 'urn', 0.45], [1, 'candles', 0.4], [0.8, 'flowerpot', 0.4], [0.8, 'k:cypress', 0.7], [1.5, null, 0.5]],
    wall: [[2, 'ivy'], [1, 'torch'], [1, null]], scatter: [[0.18, 'tuft'], [0.03, 'flower'], [0.05, 'leaf']], edgeTuft: 0.4, tuftColor: ['#3a5a3a', '#4a6a3a', '#5a6a3a'] },
  tomb: { props: [[2, 'urn', 0.45], [2, 'candles', 0.4], [0.8, 'sarcophagus', 0.75], [0.6, 'chest', 0.6], [1, 'k:candelabra', 0.4], [1.5, null, 0.5]],
    wall: [[2, 'torch'], [1, 'cobweb'], [0.6, 'ivy'], [1, null]], scatter: [[0.03, 'pebble']], edgeTuft: 0 },
  kitchen: { props: [[2, 'barrel', 0.45], [2, 'sack', 0.42], [2, 'pot', 0.5], [2, 'basket', 0.42], [1, 'crate', 0.55], [1.5, 'jars', 0.62], [1.5, 'k:table', 0.95], [1, 'wine', 0.55], [1, 'k:firewood', 0.6], [1, null, 0.5]],
    wall: [[2, 'shelf'], [2, 'herbs'], [1.5, 'pans'], [1, 'sconce'], [0.5, null]], scatter: [], edgeTuft: 0 },
  hall: { props: [[2, 'chair', 0.5], [1.5, 'k:table', 0.95], [2, 'candles', 0.4], [1, 'chest', 0.6], [1, 'shelf', 0.82], [1, 'urn', 0.45], [1.5, 'plant', 0.42], [0.5, 'statue', 0.45], [1, 'books', 0.38], [1, 'k:candelabra', 0.4], [1, null, 0.5]],
    wall: [[2, 'tapestry'], [2, 'painting'], [2, 'sconce'], [0.5, null]], scatter: [], edgeTuft: 0 },
  ballroom: { props: [[2, 'candles', 0.4], [2, 'urn', 0.45], [2, 'plant', 0.42], [1, 'statue', 0.45], [1.5, 'chair', 0.5], [0.6, 'cake', 0.55], [1.5, 'k:candelabra', 0.4], [1.5, null, 0.5]],
    wall: [[2, 'tapestry'], [2, 'sconce'], [1, 'painting'], [0.5, null]], scatter: [], edgeTuft: 0 },
  cell: { props: [[2, 'books', 0.38], [2, 'jars', 0.62], [1, 'shelf', 0.82], [1.5, 'plant', 0.42], [1.5, 'candles', 0.4], [1, 'basket', 0.42], [1, 'sack', 0.42], [1, 'pot', 0.5], [0.5, 'chest', 0.6], [1, 'k:table', 0.95], [1, null, 0.5]],
    wall: [[2, 'herbs'], [2, 'shelf'], [1, 'sconce'], [1, 'window'], [0.5, null]], scatter: [], edgeTuft: 0 }
};

/* ---------- a quick lookup of what is where ---------- */
function makeIndex() {
  const C = 4, map = new Map(); let stamp = 0;
  const put = (o, x1, z1, x2, z2) => { for (let i = Math.floor(x1 / C); i <= Math.floor(x2 / C); i++) for (let j = Math.floor(z1 / C); j <= Math.floor(z2 / C); j++) { const k = i * 65536 + j; let l = map.get(k); if (!l) map.set(k, l = []); l.push(o); } };
  const near = (x1, z1, x2, z2, fn) => {
    stamp++;
    for (let i = Math.floor(x1 / C); i <= Math.floor(x2 / C); i++) for (let j = Math.floor(z1 / C); j <= Math.floor(z2 / C); j++) {
      const l = map.get(i * 65536 + j); if (!l) continue;
      for (const o of l) { if (o._st === stamp) continue; o._st = stamp; if (fn(o)) return true; }
    }
    return false;
  };
  return { put, near };
}

function dress(W, lv, cfg) {
  const themeAt = cfg && cfg.themeAt ? (l, x, z, c) => cfg.themeAt(x, z, c) : themeAtLv;
  seed = 1000 + lv * 7919;
  const solids = makeIndex(), others = makeIndex(), keep = makeIndex();
  // solid things
  W.solids.forEach(s => { if (s.on) solids.put({ a: s.min.x, b: s.min.z, c: s.max.x, d: s.max.z, y1: s.min.y, y2: s.max.y }, s.min.x, s.min.z, s.max.x, s.max.z); });
  const floors = [];
  W.root.children.forEach(m => {
    const b = m.userData.box;
    if (b) {
      if (!m.userData.solid) { if (b.h > 0.2) others.put({ a: b.x - b.w / 2, b: b.z - b.d / 2, c: b.x + b.w / 2, d: b.z + b.d / 2, y1: b.y, y2: b.y + b.h }, b.x - b.w / 2, b.z - b.d / 2, b.x + b.w / 2, b.z + b.d / 2); return; }
      if (b.w * b.d >= 10 && Math.min(b.w, b.d) >= 2.5 && b.y + b.h > -0.6 && b.color !== '#a8482a' && b.o.kind !== 'crack') floors.push(m);
      return;
    }
    if (m.isLight) return;
    // anything else (people, puzzles, doors, studs, pads, props, trees, fountains): keep clear of it
    const bb = new T.Box3().setFromObject(m); if (bb.isEmpty()) return;
    const sz = bb.getSize(new T.Vector3()), deco = m.userData.deco;
    if (deco && bb.min.y > 0.9 && sz.y < 3) return; // windows and wall decorations high on houses
    if (deco && (sz.x > 30 || sz.z > 30)) return; // water and the ground far below
    const pad = deco ? 0.5 : Math.max(sz.x, sz.z) < 0.7 ? 0.9 : 2.0;
    const o = { a: bb.min.x - pad, b: bb.min.z - pad, c: bb.max.x + pad, d: bb.max.z + pad, y1: bb.min.y - 1, y2: bb.max.y + 1 };
    keep.put(o, o.a, o.b, o.c, o.d);
  });
  const spots = [cfg && cfg.start].concat(W.scenes.map(sc => sc.to)).filter(Boolean);
  spots.forEach(p => W.keepOut.push({ x: p[0], z: p[2], r: 4 }));
  W.keepOut.forEach(k => { const o = { a: k.x - k.r, b: k.z - k.r, c: k.x + k.r, d: k.z + k.r, y1: -50, y2: 50 }; keep.put(o, o.a, o.b, o.c, o.d); });
  W.builds.forEach(b => { const o = { a: b.pos.x - 6, b: b.pos.z - 6, c: b.pos.x + 6, d: b.pos.z + 6, y1: -50, y2: 50 }; keep.put(o, o.a, o.b, o.c, o.d); });

  const ground = (x, z, y) => { let best = -Infinity; solids.near(x, z, x, z, s => { if (x >= s.a - 0.05 && x <= s.c + 0.05 && z >= s.b - 0.05 && z <= s.d + 0.05 && s.y2 <= y + 0.05 && s.y2 > best) best = s.y2; }); return best; };
  const solidAt = (x, z, y) => solids.near(x, z, x, z, s => x > s.a && x < s.c && z > s.b && z < s.d && y > s.y1 && y < s.y2);
  const boxHit = (idx, x1, z1, x2, z2, y1, y2) => idx.near(x1, z1, x2, z2, s => x2 > s.a && x1 < s.c && z2 > s.b && z1 < s.d && y2 > s.y1 && y1 < s.y2);
  const why = { ground: 0, solid: 0, other: 0, keep: 0 };
  const clearSpot = (x, z, top, r, h) => {
    for (const [dx, dz] of [[0, 0], [-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) if (Math.abs(ground(x + dx * r, z + dz * r, top + 0.3) - top) > 0.06) { why.ground++; return false; }
    const q = r * 0.85; if (boxHit(solids, x - q, z - q, x + q, z + q, top + 0.05, top + (h || 2.4))) { why.solid++; return false; }
    if (others.near(x - r, z - r, x + r, z + r, s => x + r > s.a && x - r < s.c && z + r > s.b && z - r < s.d && s.y2 > top + 0.3 && s.y1 < top + 2.6)) { why.other++; return false; }
    if (boxHit(keep, x - r, z - r, x + r, z + r, top, top + 1)) { why.keep++; return false; }
    return true;
  };

  // gather spots on every floor, one per square unit
  const seen = new Set(), edge = [], inner = [];
  floors.forEach(m => {
    const b = m.userData.box, top = b.y + b.h;
    const th = themeAt(lv, b.x, b.z, b.color);
    const tex = FLOOR[th], c = hsl(b.color);
    const carpet = c.s > 0.45 && (c.h < 0.06 || c.h > 0.92) || (c.s > 0.6 && c.h > 0.1 && c.h < 0.16);
    if (tex && !carpet && Array.isArray(m.material) && m.material[2] && m.material[2].map === X.studTex) {
      const useTex = tex === 'plank' && !(c.h > 0.04 && c.h < 0.12 && c.l < 0.55) ? 'flag' : tex;
      m.material[2] = X.mat(b.color, useTex);
    }
    if (carpet) return;
    for (let x = b.x - b.w / 2 + 0.5; x < b.x + b.w / 2; x += 1) for (let z = b.z - b.d / 2 + 0.5; z < b.z + b.d / 2; z += 1) {
      const key = Math.round(x * 2) + ',' + Math.round(z * 2) + ',' + Math.round(top * 4);
      if (seen.has(key)) continue; seen.add(key);
      if (Math.abs(ground(x, z, top + 0.3) - top) > 0.06) continue;
      if (boxHit(solids, x - 0.3, z - 0.3, x + 0.3, z + 0.3, top + 0.05, top + 2)) continue;
      const spot = { x, z, top, th: themeAt(lv, x, z, b.color), fw: Math.min(b.w, b.d), fx: b.x, fz: b.z, fl: b };
      // a wall close by on one side? an open edge?
      let best = null, drop = false;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let hit = 0;
        for (let d = 0.5; d <= 1.6; d += 0.1) if (solidAt(x + dx * d, z + dz * d, top + 1.0)) { let lo = d - 0.1, hi = d; for (let i = 0; i < 6; i++) { const m = (lo + hi) / 2; if (solidAt(x + dx * m, z + dz * m, top + 1.0)) hi = m; else lo = m; } hit = hi; break; }
        if (hit) { if (!best || hit < best.d) best = { dx, dz, d: hit }; }
        else if (ground(x + dx * 1.3, z + dz * 1.3, top + 0.3) < top - 0.5) drop = true;
      }
      spot.drop = drop;
      if (best) {
        spot.wall = best;
        let h = 0; for (let y = 1.5; y < 6; y += 0.5) { if (solidAt(x + best.dx * (best.d + 0.05), z + best.dz * (best.d + 0.05), top + y)) h = y; else break; }
        spot.wallH = h + 0.5;
        edge.push(spot);
      } else inner.push(spot);
    }
  });
  // shuffle
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  shuffle(edge); shuffle(inner);

  const placed = [], walls = [], lamps = [];
  const far = (list, x, z, d) => list.every(p => (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z) >= d * d);
  let nBreak = 0;
  edge.forEach(s => {
    const T_ = THEMES[s.th]; if (!T_ || s.drop) return;
    const w = s.wall, ry = Math.atan2(-w.dx, -w.dz);
    // things on the wall
    if (s.wallH >= 2.6 && far(walls, s.x, s.z, 4.2)) {
      const e = wpick(T_.wall);
      if (e[1]) { const fx = s.x + w.dx * w.d, fz = s.z + w.dz * w.d; WALL[e[1]](W.kit(fx - w.dx * 0.02, s.top, fz - w.dz * 0.02, ry), s.wallH, lv === 1 || lv === 2 || (lv === 3 && s.z > 500)); }
      walls.push({ x: s.x, z: s.z });
    }
    // grass in the cracks at the foot of the wall
    if (T_.edgeTuft && R() < T_.edgeTuft) SCATTER.tuft(s.x + w.dx * (w.d - 0.15), s.top, s.z + w.dz * (w.d - 0.15), T_.tuftColor ? pk(T_.tuftColor) : null);
    // street lamps
    if (T_.lamps && far(lamps, s.x, s.z, T_.lamps) && far(placed, s.x, s.z, 1.2)) {
      const px = s.x + w.dx * (w.d - 0.35), pz = s.z + w.dz * (w.d - 0.35);
      if (clearSpot(px, pz, s.top, 0.3, 3.4)) { KITS.lamp(W.kit(px, s.top, pz, ry)); lamps.push({ x: s.x, z: s.z }); placed.push({ x: px, z: pz }); return; }
    }
    // a prop against the wall
    if (!far(placed, s.x, s.z, 1.7)) return;
    const e = wpick(T_.props); if (!e[1]) { placed.push({ x: s.x, z: s.z }); return; }
    const r = e[2], back = w.d - r - 0.16, px = s.x + w.dx * back, pz = s.z + w.dz * back;
    if (!far(placed, px, pz, r + 0.9)) return;
    if (!clearSpot(px, pz, s.top, r, e[1] === 'k:cypress' ? 5 : 2.4)) return;
    if (e[1].startsWith('k:')) KITS[e[1].slice(2)](W.kit(px, s.top, pz, ry));
    else {
      if (nBreak >= 80) return;
      W.breakable(e[1], px, pz, { y: s.top, rot: e[1] === 'sarcophagus' ? ry + PI / 2 : ry + rr(-0.25, 0.25) });
      nBreak++;
    }
    placed.push({ x: px, z: pz, r });
  });
  // little groups out in the open on big floors: market stalls, wells, flower beds, rows of graves, tables
  const islands = [];
  const ISL = {
    market: [[3, s => { brk('stall', s, 0); brk('basket', s, 1.4, 0.6); brk('sack', s, -1.4, 0.5); }], [1, s => KITS.well(W.kit(s.x, s.top, s.z, 0))], [1.5, s => { brk('cart', s, 0); brk('hay', s, 1.6, 0.2); }], [1.5, s => { brk('crates', s, 0); brk('barrel', s, 1.1, 0.3); brk('sack', s, -0.9, 0.6); }]],
    street: [[1, s => KITS.well(W.kit(s.x, s.top, s.z, 0))], [1, s => { brk('barrel', s, 0); brk('crate', s, 1.1, 0.2); }]],
    garden: [[2, s => { KITS.flowerbed(W.kit(s.x, s.top, s.z, rr(0, PI))); }], [2, s => { KITS.tree(W.kit(s.x, s.top, s.z, 0)); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; SCATTER.flower(s.x + Math.cos(a) * 1.3, s.top, s.z + Math.sin(a) * 1.3); } }], [1.5, s => { brk('bush', s, 0); brk('bush', s, 1.2, 0.4); brk('flowerpot', s, -1.0, 0.6); }], [0.6, s => { brk('statue', s, 0); brk('bush', s, 1.1, 0); brk('bush', s, -1.1, 0); }]],
    grave: [[3, s => { const ry = pk([0, PI]); for (let i = -1; i <= 1; i++) KITS.tombstone(W.kit(s.x + i * 1.5, s.top, s.z, ry)); }], [1, s => { KITS.cypress(W.kit(s.x, s.top, s.z, 0)); brk('urn', s, 1.1, 0); }]],
    hall: [[2, s => { KITS.table(W.kit(s.x, s.top, s.z, 0)); brk('candles', s, 1.3, 0.5); }], [1, s => { brk('chest', s, 0); brk('urn', s, 1.1, 0); }]],
    kitchen: [[2, s => { KITS.table(W.kit(s.x, s.top, s.z, 0)); brk('pot', s, 1.4, 0.4); }], [1, s => { brk('barrel', s, 0); brk('sack', s, 1.0, 0.3); brk('basket', s, -1.0, 0.5); }]]
  };
  function brk(type, s, dx, dz) { if (nBreak >= 110) return; W.breakable(type, s.x + dx, s.z + (dz || 0), { y: s.top, rot: rr(-PI, PI) }); nBreak++; }
  inner.forEach(s => {
    const list = ISL[s.th]; if (!list || s.fw < 11) return;
    if (Math.abs(s.x - s.fl.x) < 3 || !far(islands, s.x, s.z, 8) || !far(placed, s.x, s.z, 3)) return;
    if (!clearSpot(s.x, s.z, s.top, 1.9, 3)) return;
    if (R() > 0.5) return;
    wpick(list)[1](s); islands.push({ x: s.x, z: s.z }); placed.push({ x: s.x, z: s.z, r: 1.9 });
  });
  // flowers, grass and pebbles over the open floor
  inner.concat(edge).forEach(s => {
    const T_ = THEMES[s.th]; if (!T_ || !T_.scatter) return;
    T_.scatter.forEach(([p, kind]) => {
      if (R() >= p) return;
      const x = s.x + rr(-0.45, 0.45), z = s.z + rr(-0.45, 0.45);
      if (boxHit(keep, x - 0.15, z - 0.15, x + 0.15, z + 0.15, s.top, s.top + 1)) return;
      if (Math.abs(ground(x, z, s.top + 0.3) - s.top) > 0.06) return;
      SCATTER[kind](x, s.top, z, kind === 'tuft' && T_.tuftColor ? pk(T_.tuftColor) : null);
    });
  });
  W.dressed = { islands: islands.length, props: placed.length, breakables: nBreak, walls: walls.length, lamps: lamps.length };
}

X.dress = dress;
X.LEVELS.forEach((lv, i) => {
  const old = lv.build;
  lv.build = (W, G) => { const cfg = old(W, G) || {}; try { dress(W, i, cfg); } catch (e) { console.error(e); } W.flushBatch(); return cfg; };
});
})(window.XB);

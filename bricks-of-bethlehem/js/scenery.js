/* Bricks of Bethlehem: scenery for the Holy Land in bricks. Flat-roofed houses, wells, olive and palm trees, hills,
   tents, the stable and manger, boats, the Temple, tombs, animals (sheep, donkey, ox, camel, goat, dove) and the star.
   Everything here hangs off X.W. Most of it has no collision unless it says so. */
(function (X) {
'use strict';
const T = THREE, W = X.W, PI = Math.PI, rnd = X.rnd;

/* ---------- houses ---------- */
// a flat-roofed mud-brick house. Solid (you can stand on the roof). face: which side the door is on: 1 (+x) or -1 (-x), or 'z' (+z)
W.house = function (x, z, w, d, h, color, o) {
  o = o || {};
  color = color || X.pick(['#d8c09a', '#c8aa80', '#e0cca8', '#c8b090']);
  W.box(x, o.y || 0, z, w, h, d, color, { solid: o.solid !== false });
  const y0 = o.y || 0, top = y0 + h;
  // parapet
  W.box(x, top, z - d / 2 + 0.15, w, 0.35, 0.3, color, { solid: false }); W.box(x, top, z + d / 2 - 0.15, w, 0.35, 0.3, color, { solid: false });
  W.box(x - w / 2 + 0.15, top, z, 0.3, 0.35, d, color, { solid: false }); W.box(x + w / 2 - 0.15, top, z, 0.3, 0.35, d, color, { solid: false });
  const face = o.face == null ? (x > 0 ? -1 : 1) : o.face;
  if (face === 'z') {
    W.deco(new T.BoxGeometry(1.1, 1.9, 0.06), '#5a3a1a', x, y0 + 0.95, z + d / 2 + 0.02);
    if (h > 3) W.deco(new T.BoxGeometry(0.6, 0.6, 0.06), '#2a1a10', x + w / 4, y0 + 2.6, z + d / 2 + 0.02);
  } else {
    const fx = x + face * (w / 2 + 0.02);
    W.deco(new T.BoxGeometry(0.06, 1.9, 1.1), '#5a3a1a', fx, y0 + 0.95, z);
    for (let k = -1; k <= 1; k += 2) if (d > 3) W.deco(new T.BoxGeometry(0.06, 0.55, 0.55), o.lit ? '#ffd27a' : '#2a1a10', fx, y0 + Math.min(h - 0.8, 2.4), z + k * d / 3.2, o.lit ? 'glow' : 'shiny');
  }
  if (o.awning) { const a = W.deco(new T.BoxGeometry(face === 'z' ? w * 0.8 : 1.4, 0.06, face === 'z' ? 1.4 : d * 0.8), o.awning, face === 'z' ? x : x + face * (w / 2 + 0.6), y0 + 2.3, face === 'z' ? z + d / 2 + 0.6 : z); a.rotation[face === 'z' ? 'x' : 'z'] = face === 'z' ? 0.25 : -face * 0.25; }
  if (o.stairs) for (let i = 0; i < 5; i++) W.box(x + (face === 'z' ? -w / 2 - 0.6 : 0), y0, z + (face === 'z' ? d / 2 - 0.5 - i * 0.7 : -d / 2 - 0.55), 1.2, (i + 1) * h / 5, 0.7, color);
  if (o.plant !== false && Math.random() < 0.5) W.deco(new T.SphereGeometry(0.3, 8, 6), '#3a7a3a', x + rnd(-w / 3, w / 3), top + 0.3, z + rnd(-d / 3, d / 3));
};
// a row of houses along one side of a street from z1 to z2
W.street = function (side, z1, z2, o) {
  o = o || {};
  const x = side * (o.x || 10);
  for (let z = z1; z > z2 + 2; ) {
    const d = Math.min(z - z2, rnd(5, 8));
    W.house(x, z - d / 2, o.w || 6, d - 0.3, rnd(o.hMin || 3, o.hMax || 6), null, { face: -side, awning: Math.random() < 0.35 ? X.pick(['#c84a3a', '#3a6ab8', '#e8c040', '#5a9a4a', '#f2efe6']) : null, lit: o.lit });
    z -= d;
  }
};
// far-away flat-roofed town for the background (no collision)
W.townBackdrop = function (z1, z2, o) {
  o = o || {};
  for (let z = z1; z > z2; z -= 5) [-1, 1].forEach(s => {
    const h = rnd(3, 8), w = rnd(4, 7);
    W.box(s * rnd(16, 24), 0, z - rnd(0, 3), w, h, rnd(4, 6), X.pick(o.colors || ['#c8b090', '#b8a080', '#d8c4a0']), { solid: false, cast: false });
    if (o.lit && Math.random() < 0.5) W.deco(new T.BoxGeometry(0.5, 0.5, 0.5), '#ffd27a', s * 14.9, rnd(1.5, h - 1), z, 'glow');
  });
};

/* ---------- nature ---------- */
W.olive = function (x, z, y, s) {
  y = y || 0; s = s || 1;
  const trunk = W.deco(new T.CylinderGeometry(0.16 * s, 0.3 * s, 1.6 * s, 7), '#6a5a42', x, y + 0.8 * s, z); trunk.rotation.z = 0.15;
  [[0, 2.1, 0, 1], [0.7, 1.9, 0.3, 0.75], [-0.6, 1.95, -0.2, 0.8], [0.1, 2.5, -0.4, 0.7]].forEach(p => W.deco(new T.SphereGeometry(p[3] * s, 8, 6), X.pick(['#6a8a5a', '#7a9a6a', '#5a7a4a']), x + p[0] * s, y + p[1] * s, z + p[2] * s));
};
W.bush = function (x, z, y, color) { W.deco(new T.SphereGeometry(rnd(0.4, 0.7), 8, 6), color || X.pick(['#5a7a3a', '#6a8a4a', '#7a8a4a']), x, (y || 0) + 0.3, z).scale.y = 0.7; };
W.rock = function (x, z, s, o) {
  o = o || {};
  const m = W.deco(new T.DodecahedronGeometry(s || 1, 0), o.color || X.pick(['#a8987a', '#b8a888', '#9a8a6a']), x, (o.y || 0) + (s || 1) * 0.5, z);
  m.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3)); m.scale.y = 0.7;
  if (o.solid) W.addSolid(x - s * 0.8, o.y || 0, z - s * 0.8, x + s * 0.8, (o.y || 0) + s * 1.1, z + s * 0.8, m);
  return m;
};
// soft rolling hills in the background
// a background hill built like a stepped brick mound: stacked layers of bricks, each smaller than the one below (no collision)
W.brickHill = function (x, y, z, r, h, color) {
  const n = Math.max(3, Math.min(6, Math.round(h / 1.2))), lh = h / n;
  for (let k = 0; k < n; k++) {
    const f = Math.cos((k / n) * PI / 2), w = 2 * r * f * rnd(0.9, 1.05), d = 2 * r * f * rnd(0.85, 1.05);
    W.box(x + rnd(-0.4, 0.4) * k, y + k * lh, z + rnd(-0.4, 0.4) * k, w, lh + 0.01, d, color, { solid: false, cast: false });
  }
};
W.hills = function (z1, z2, color, o) {
  o = o || {};
  for (let z = z1; z > z2; z -= 9) [-1, 1].forEach(s => {
    const r = rnd(7, 13);
    W.brickHill(s * rnd(17, 26), -0.5, z - rnd(0, 5), r, r * rnd(0.25, 0.45), color || X.pick(['#9aa86a', '#a8a070', '#8a9a5a']));
    if (o.trees && Math.random() < 0.6) W.olive(s * rnd(15, 20), z, 0, 0.8);
  });
};
W.grass = function (x1, z1, x2, z2, n, y) {
  for (let i = 0; i < (n || 20); i++) { const m = W.deco(new T.ConeGeometry(0.06, 0.4, 4), X.pick(['#6a9a3a', '#7aaa4a', '#8a9a3a']), rnd(x1, x2), (y || 0) + 0.2, rnd(z1, z2)); m.castShadow = false; }
};

/* ---------- village things ---------- */
W.well = function (x, z, o) {
  o = o || {};
  const y = o.y || 0;
  W.box(x, y, z, 1.8, 0.9, 1.8, '#a8987a', { solid: o.solid !== false });
  W.deco(new T.CylinderGeometry(0.62, 0.62, 0.05, 16), '#2a4a6a', x, y + 0.92, z, 'shiny');
  [-0.8, 0.8].forEach(dx => W.deco(new T.CylinderGeometry(0.06, 0.06, 1.6, 6), '#6a4a2a', x + dx, y + 1.7, z));
  W.deco(new T.CylinderGeometry(0.06, 0.06, 1.8, 6), '#6a4a2a', x, y + 2.5, z).rotation.z = PI / 2;
  W.deco(new T.CylinderGeometry(0.15, 0.12, 0.25, 8), '#8a6a4a', x, y + 1.9, z);
};
W.stall = function (x, z, color, rotY, o) {
  o = o || {};
  const g = new T.Group(); g.position.set(x, o.y || 0, z); g.rotation.y = rotY || 0; W.root.add(g);
  const add = (geo, c, px, py, pz, k) => { const m = new T.Mesh(geo, X.mat(c, k || 'shiny')); m.position.set(px, py, pz); m.castShadow = true; g.add(m); return m; };
  add(X.brickGeo(2.4, 0.9, 1), '#8a6a40', 0, 0.45, 0);
  [-1.1, 1.1].forEach(px => add(new T.CylinderGeometry(0.05, 0.05, 2.4, 6), '#6a4a2a', px, 1.2, -0.4));
  add(new T.BoxGeometry(2.8, 0.06, 1.6), color || X.pick(['#c84a3a', '#3a6ab8', '#e8c040', '#5a9a4a']), 0, 2.35, 0.1).rotation.x = 0.2;
  for (let i = 0; i < 6; i++) add(new T.SphereGeometry(0.13, 8, 6), X.pick(['#e8a030', '#c83a2a', '#8ab83a', '#6a3a8a']), -0.9 + i * 0.36, 1.0, 0.1);
  W.addSolid(x - 1.2, o.y || 0, z - 0.5, x + 1.2, (o.y || 0) + 0.9, z + 0.5, g);
  return g;
};
W.fence = function (x1, z1, x2, z2, o) {
  o = o || {};
  const len = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(len / 1.2));
  for (let i = 0; i <= n; i++) W.deco(new T.CylinderGeometry(0.06, 0.07, 1, 6), '#7a5a3a', X.lerp(x1, x2, i / n), (o.y || 0) + 0.5, X.lerp(z1, z2, i / n));
  [0.4, 0.8].forEach(h => { const r = W.deco(new T.BoxGeometry(len, 0.08, 0.06), '#8a6a4a', (x1 + x2) / 2, (o.y || 0) + h, (z1 + z2) / 2); r.rotation.y = -Math.atan2(z2 - z1, x2 - x1); });
  if (o.solid) W.addSolid(Math.min(x1, x2) - 0.1, o.y || 0, Math.min(z1, z2) - 0.1, Math.max(x1, x2) + 0.1, (o.y || 0) + 1, Math.max(z1, z2) + 0.1);
};
W.campfire = function (x, z, o) {
  o = o || {};
  const y = o.y || 0;
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; W.deco(new T.DodecahedronGeometry(0.15, 0), '#7a7a7a', x + Math.cos(a) * 0.45, y + 0.1, z + Math.sin(a) * 0.45); }
  for (let i = 0; i < 3; i++) W.deco(new T.CylinderGeometry(0.05, 0.05, 0.7, 6), '#5a3a1a', x, y + 0.15, z).rotation.set(PI / 2, i * 1.05, 0);
  const fl = W.deco(new T.ConeGeometry(0.25, 0.7, 7), '#ffa020', x, y + 0.45, z, 'add');
  const l = new T.PointLight(0xff9040, 1.3, o.reach || 9); l.position.set(x, y + 1, z); W.root.add(l);
  W.updaters.push(() => { fl.scale.y = 0.8 + Math.sin(X.G.t * 14 + x) * 0.25; l.intensity = 1.2 + Math.sin(X.G.t * 17) * 0.2; });
};
W.tent = function (x, z, color, rotY, s) {
  s = s || 1;
  const m = W.deco(new T.ConeGeometry(2 * s, 2.4 * s, 4), color || X.pick(['#e8dcc0', '#c8784a', '#8a5a8a', '#d8c060']), x, 1.2 * s, z); m.rotation.y = (rotY || 0) + PI / 4;
  W.deco(new T.BoxGeometry(0.8 * s, 1.2 * s, 0.06), '#2a1a10', x + Math.sin(rotY || 0) * 1.05 * s, 0.6 * s, z + Math.cos(rotY || 0) * 1.05 * s).rotation.y = rotY || 0;
  W.addSolid(x - 1.2 * s, 0, z - 1.2 * s, x + 1.2 * s, 1.8 * s, z + 1.2 * s);
};
W.lampStand = function (x, z, y) { W.deco(new T.CylinderGeometry(0.06, 0.1, 1.2, 8), '#7a6a5a', x, (y || 0) + 0.6, z); W.deco(new T.CylinderGeometry(0.22, 0.14, 0.15, 10), '#b8703a', x, (y || 0) + 1.25, z); W.deco(new T.ConeGeometry(0.09, 0.25, 6), '#ffb030', x, (y || 0) + 1.45, z, 'add'); };
W.rugMat = function (x, z, w, d, c, y) { W.rug(x, z, w, d, c || X.pick(['#a83a3a', '#3a5a9a', '#8a6a2a']), '#e8c040', y); };

/* ---------- the stable and manger ---------- */
W.manger = function (x, z, o) {
  o = o || {};
  const g = new T.Group(); g.position.set(x, o.y || 0, z); g.rotation.y = o.rot || 0; W.root.add(g);
  const add = (geo, c, px, py, pz) => { const m = new T.Mesh(geo, X.mat(c, 'shiny')); m.position.set(px, py, pz); m.castShadow = true; g.add(m); return m; };
  [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]].forEach(p => add(new T.BoxGeometry(0.08, 0.6, 0.08), '#7a5a3a', p[0], 0.3, p[1]));
  add(new T.BoxGeometry(1.2, 0.1, 0.6), '#8a6a4a', 0, 0.55, 0);
  add(new T.BoxGeometry(1.2, 0.3, 0.06), '#8a6a4a', 0, 0.7, -0.3).rotation.x = 0.3; add(new T.BoxGeometry(1.2, 0.3, 0.06), '#8a6a4a', 0, 0.7, 0.3).rotation.x = -0.3;
  add(new T.BoxGeometry(1.1, 0.12, 0.5), '#e8c860', 0, 0.66, 0);
  return g;
};
// an open wooden stable with a roof, hay and a manger. Back wall at z - d/2.
W.stable = function (x, z, o) {
  o = o || {};
  const w = o.w || 8, d = o.d || 6, h = o.h || 3.6;
  W.box(x, 0, z - d / 2, w, h, 0.4, '#7a5a3a');
  W.box(x - w / 2, 0, z, 0.4, h, d, '#7a5a3a'); W.box(x + w / 2, 0, z - d / 4, 0.4, h, d / 2, '#7a5a3a');
  [[-w / 2, d / 2], [w / 2, d / 2]].forEach(p => W.deco(new T.CylinderGeometry(0.15, 0.15, h, 8), '#6a4a2a', x + p[0], h / 2, z + p[1]));
  const roof = W.deco(new T.BoxGeometry(w + 1.2, 0.2, d + 1.4), '#c8a860', x, h + 0.25, z); roof.rotation.x = -0.12;
  for (let i = 0; i < 7; i++) W.deco(new T.BoxGeometry(w + 1.2, 0.08, 0.3), '#a8884a', x, h + 0.38 - i * 0.02, z - d / 2 + i * (d / 6)).rotation.x = -0.12;
  W.slab(x - w / 2, z + d / 2, x + w / 2, z - d / 2, 0.06, '#c8a860', 0.1);
  for (let i = 0; i < 18; i++) W.deco(new T.BoxGeometry(rnd(0.3, 0.7), 0.05, 0.05), '#e8c860', x + rnd(-w / 2 + 0.5, w / 2 - 0.5), 0.12, z + rnd(-d / 2 + 0.5, d / 2 - 0.5)).rotation.y = rnd(0, 3);
  W.lampStand(x - w / 2 + 0.8, z - d / 2 + 0.8);
  const l = new T.PointLight(0xffc070, 1.2, 12); l.position.set(x, h - 0.4, z); W.root.add(l);
};

/* ---------- boats and water things ---------- */
// a fishing boat. Its deck is solid at y + 0.5. Returns the group so a level can rock it.
W.boat = function (x, y, z, o) {
  o = o || {};
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = o.rot || 0; W.root.add(g);
  const L = o.len || 7, B = o.beam || 3;
  const add = (geo, c, px, py, pz) => { const m = new T.Mesh(geo, X.mat(c, 'shiny')); m.position.set(px, py, pz); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  add(X.brickGeo(B, 0.5, L), '#8a5a2a', 0, 0.25, 0);
  add(new T.BoxGeometry(0.25, 0.7, L), '#6a4220', -B / 2, 0.6, 0); add(new T.BoxGeometry(0.25, 0.7, L), '#6a4220', B / 2, 0.6, 0);
  add(new T.BoxGeometry(B, 0.7, 0.25), '#6a4220', 0, 0.6, -L / 2); add(new T.BoxGeometry(B, 0.7, 0.25), '#6a4220', 0, 0.6, L / 2);
  add(new T.ConeGeometry(B / 2, 1.6, 4), '#6a4220', 0, 0.5, -L / 2 - 0.7).rotation.set(-PI / 2, PI / 4, 0);
  if (o.mast !== false) { add(new T.CylinderGeometry(0.08, 0.1, 5, 8), '#6a4a2a', 0, 3, -0.5); const sail = add(new T.BoxGeometry(0.05, 3, 2.4), '#f2ead8', 0.06, 3.3, -0.5); sail.rotation.y = 0.3; g.userData.sail = sail; }
  if (o.solid !== false) {
    const rad = (o.rot || 0);
    if (Math.abs(Math.sin(rad)) > 0.7) W.addSolid(x - L / 2, y, z - B / 2, x + L / 2, y + 0.5, z + B / 2, g);
    else W.addSolid(x - B / 2, y, z - L / 2, x + B / 2, y + 0.5, z + L / 2, g);
  }
  return g;
};
W.net = function (x, z, y) { const m = W.deco(new T.BoxGeometry(1.6, 0.08, 1.2), '#c8b890', x, (y || 0) + 0.04, z); for (let i = 0; i < 5; i++) W.deco(new T.SphereGeometry(0.08, 6, 4), '#e8e0c0', x + rnd(-0.7, 0.7), (y || 0) + 0.1, z + rnd(-0.5, 0.5)); return m; };
W.dock = function (x, z1, z2, w, y) { W.box(x, (y || 0) - 0.3, (z1 + z2) / 2, w || 2.4, 0.3, Math.abs(z1 - z2), '#8a6a40'); for (let z = z1; z > z2; z -= 2) [-1, 1].forEach(s => W.deco(new T.CylinderGeometry(0.1, 0.1, 2, 6), '#6a4a2a', x + s * ((w || 2.4) / 2 - 0.1), (y || 0) - 1, z)); };

/* ---------- big buildings ---------- */
// the Temple in Jerusalem as a big background building (no collision): gold and white stone
W.temple = function (x, z, s) {
  s = s || 1;
  W.box(x, 0, z, 18 * s, 3 * s, 14 * s, '#e8dcc0', { solid: false, cast: false });
  W.box(x, 3 * s, z, 12 * s, 9 * s, 10 * s, '#f2ead8', { solid: false });
  W.box(x, 12 * s, z, 12.6 * s, 0.6 * s, 10.6 * s, '#e8c040', { solid: false });
  W.deco(new T.BoxGeometry(5 * s, 7 * s, 0.2), '#d8a030', x, 6.6 * s, z + 5 * s + 0.05);
  for (let i = -2; i <= 2; i++) W.deco(new T.CylinderGeometry(0.4 * s, 0.4 * s, 6 * s, 10), '#f6f0e0', x + i * 2.2 * s, 6 * s, z + 5.6 * s);
  for (let i = -5; i <= 5; i++) W.deco(new T.ConeGeometry(0.15 * s, 0.6 * s, 4), '#e8c040', x + i * 1.1 * s, 12.9 * s, z + 5.2 * s);
};
// a colonnade (porch with pillars) along x between z1 and z2
W.colonnade = function (x, z1, z2, h, o) {
  o = o || {};
  for (let z = z1; z > z2; z -= o.step || 3) W.box(x, 0, z, 0.7, h, 0.7, o.color || '#efe6d0');
  W.box(x, h, (z1 + z2) / 2, 1.6, 0.6, Math.abs(z1 - z2) + 1, o.color || '#efe6d0', { solid: false });
};
W.palace = function (x, z, s, color) {
  s = s || 1;
  W.box(x, 0, z, 16 * s, 8 * s, 10 * s, color || '#d8c8a8', { solid: false, cast: false });
  [-1, 1].forEach(k => { W.box(x + k * 8 * s, 0, z, 3 * s, 12 * s, 3 * s, color || '#d8c8a8', { solid: false }); W.deco(new T.ConeGeometry(2 * s, 2 * s, 4), '#8a3aa8', x + k * 8 * s, 13 * s, z).rotation.y = PI / 4; });
  for (let i = -5; i <= 5; i++) W.box(x + i * 1.4 * s, 8 * s, z + 5 * s - 0.3, 0.6 * s, 0.6 * s, 0.6 * s, color || '#d8c8a8', { solid: false });
};
W.pyramid = function (x, z, s) { const m = W.deco(new T.ConeGeometry(10 * s, 9 * s, 4), '#d8b878', x, 4.5 * s, z); m.rotation.y = PI / 4; m.castShadow = false; };
// a tomb cut into rock, with a round stone. Returns {stone, roll()} (roll moves the stone aside)
W.tomb = function (x, z, o) {
  o = o || {};
  const y = o.y || 0;
  W.box(x, y, z - 1.6, 8, 5, 3, o.color || '#a89a7a');
  W.deco(new T.BoxGeometry(1.6, 2.2, 0.1), '#1a1410', x, y + 1.1, z - 0.05);
  const stone = W.deco(new T.CylinderGeometry(1.3, 1.3, 0.5, 20), '#b8a888', x, y + 1.3, z + 0.3); stone.rotation.x = PI / 2;
  const sol = W.addSolid(x - 1.3, y, z + 0.05, x + 1.3, y + 2.6, z + 0.55, stone);
  const t = { stone, rolled: false };
  t.roll = (instant) => {
    if (t.rolled) return; t.rolled = true; sol.on = false; X.sfx('door');
    let k = instant ? 1 : 0;
    const go = (dt) => { if (k >= 1) return; k = Math.min(1, k + dt * 0.6); stone.position.x = x + k * 2.4; stone.rotation.y = -k * 2.2; };
    if (instant) { stone.position.x = x + 2.4; stone.rotation.y = -2.2; } else W.updaters.push(go);
  };
  return t;
};
// three crosses on a hill, far in the background, as dark shapes against the sky
W.crosses = function (x, z, s) {
  s = s || 1;
  [-1, 0, 1].forEach(k => {
    const h = (k === 0 ? 7 : 5.8) * s;
    W.deco(new T.BoxGeometry(0.35 * s, h, 0.35 * s), '#3a2a1a', x + k * 4 * s, h / 2, z);
    W.deco(new T.BoxGeometry(2.6 * s, 0.35 * s, 0.35 * s), '#3a2a1a', x + k * 4 * s, h * 0.78, z);
  });
};

/* ---------- the star ---------- */
W.bigStar = function (x, y, z, s, o) {
  o = o || {};
  s = s || 1;
  const g = new T.Group(); g.position.set(x, y, z); W.root.add(g);
  const m = new T.Mesh(W.STAR_GEO, X.mat('#fff6c0', 'glow')); m.scale.setScalar(2.2 * s); g.add(m);
  const glow = new T.Mesh(new T.SphereGeometry(1.2 * s, 16, 12), X.mat('#ffe890', 'add')); g.add(glow);
  for (let i = 0; i < 4; i++) { const r = new T.Mesh(new T.BoxGeometry(0.12 * s, 6 * s, 0.05), X.mat('#fff2b0', 'add')); r.rotation.z = i * PI / 4; g.add(r); }
  if (o.beam) { const b = new T.Mesh(new T.CylinderGeometry(0.4 * s, 2 * s, y, 16, 1, true), new T.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: 0.12, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); b.position.y = -y / 2; g.add(b); }
  if (o.light !== false) { const l = new T.PointLight(0xfff0c0, 1.2, 60); g.add(l); }
  W.updaters.push((dt) => { g.rotation.z = Math.sin(X.G.t * 0.7) * 0.06; glow.scale.setScalar(1 + Math.sin(X.G.t * 3) * 0.08); });
  return g;
};
// a sky full of little stars (night levels)
W.starfield = function (n) {
  const geo = new T.BufferGeometry(), pos = new Float32Array((n || 500) * 3);
  for (let i = 0; i < (n || 500); i++) { const a = rnd(0, PI * 2), e = rnd(0.15, 1.4), r = 150; pos[i * 3] = Math.cos(a) * Math.cos(e) * r; pos[i * 3 + 1] = Math.sin(e) * r; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: 1.2, sizeAttenuation: false, fog: false }));
  W.root.add(pts);
  W.updaters.push(() => { const c = X.G.camera.position; pts.position.set(c.x, 0, c.z); });
  return pts;
};
// a beam of heavenly light coming down at x,z
W.heavenLight = function (x, z, y, r) {
  const b = new T.Mesh(new T.CylinderGeometry(r || 1.5, r || 1.5, 40, 20, 1, true), new T.MeshBasicMaterial({ color: 0xfff4c0, transparent: true, opacity: 0.14, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
  b.position.set(x, (y || 0) + 20, z); W.root.add(b);
  return b;
};

/* ---------- animals ---------- */
W.animalModel = function (kind) {
  const g = new T.Group();
  const add = (geo, c, px, py, pz, k) => { const m = new T.Mesh(geo, X.mat(c, k || 'shiny')); m.position.set(px, py, pz); m.castShadow = true; g.add(m); return m; };
  const legs = (c, w, d, h, r) => [[-w, -d], [w, -d], [-w, d], [w, d]].forEach(p => add(new T.BoxGeometry(r || 0.12, h, r || 0.12), c, p[0], h / 2, p[1]));
  switch (kind) {
    case 'sheep':
      legs('#2a2a2a', 0.2, 0.3, 0.4);
      add(X.brickGeo(0.7, 0.5, 0.9), X.brickMats('#f6f2e8'), 0, 0.62, 0);
      for (let i = 0; i < 6; i++) add(new T.SphereGeometry(0.2, 8, 6), '#ffffff', rnd(-0.25, 0.25), 0.88, rnd(-0.35, 0.35));
      add(new T.BoxGeometry(0.3, 0.32, 0.34), '#2a2a2a', 0, 0.8, 0.55);
      add(new T.BoxGeometry(0.12, 0.06, 0.18), '#2a2a2a', -0.2, 0.86, 0.5); add(new T.BoxGeometry(0.12, 0.06, 0.18), '#2a2a2a', 0.2, 0.86, 0.5);
      add(new T.SphereGeometry(0.04, 6, 4), '#fff', -0.08, 0.86, 0.72, 'glow'); add(new T.SphereGeometry(0.04, 6, 4), '#fff', 0.08, 0.86, 0.72, 'glow');
      break;
    case 'goat':
      legs('#6a5a4a', 0.18, 0.3, 0.5);
      add(X.brickGeo(0.6, 0.45, 0.9), X.brickMats('#a8987a'), 0, 0.72, 0);
      add(new T.BoxGeometry(0.28, 0.32, 0.4), '#a8987a', 0, 1.0, 0.55);
      [-0.1, 0.1].forEach(px => add(new T.ConeGeometry(0.04, 0.25, 5), '#3a3a3a', px, 1.25, 0.5).rotation.x = -0.4);
      add(new T.ConeGeometry(0.05, 0.15, 5), '#f2efe6', 0, 0.8, 0.75).rotation.x = PI;
      break;
    case 'donkey':
      legs('#6a6a6a', 0.25, 0.45, 0.8, 0.16);
      add(X.brickGeo(0.75, 0.7, 1.4), X.brickMats('#8a8a8a'), 0, 1.15, 0);
      add(new T.BoxGeometry(0.4, 0.6, 0.4), '#8a8a8a', 0, 1.65, 0.75).rotation.x = -0.4;
      add(new T.BoxGeometry(0.36, 0.3, 0.55), '#8a8a8a', 0, 1.9, 1.0);
      add(new T.BoxGeometry(0.3, 0.22, 0.12), '#d8d8d8', 0, 1.85, 1.3);
      [-0.12, 0.12].forEach(px => add(new T.BoxGeometry(0.08, 0.4, 0.1), '#7a7a7a', px, 2.2, 0.85));
      add(new T.BoxGeometry(0.8, 0.12, 0.7), '#a83a3a', 0, 1.55, 0);
      break;
    case 'ox':
      legs('#4a3a2a', 0.3, 0.5, 0.8, 0.2);
      add(X.brickGeo(1.0, 0.9, 1.6), X.brickMats('#8a5a3a'), 0, 1.25, 0);
      add(new T.BoxGeometry(0.6, 0.55, 0.55), '#8a5a3a', 0, 1.45, 1.0);
      add(new T.BoxGeometry(0.4, 0.25, 0.15), '#d8b8a0', 0, 1.3, 1.3);
      [-1, 1].forEach(s => add(new T.ConeGeometry(0.06, 0.4, 5), '#f2ead8', s * 0.4, 1.8, 1.0).rotation.z = -s * 1.1);
      break;
    case 'camel':
      legs('#b8945a', 0.3, 0.55, 1.4, 0.16);
      add(X.brickGeo(0.85, 0.8, 1.7), X.brickMats('#c8a46a'), 0, 1.8, 0);
      add(new T.SphereGeometry(0.45, 10, 8), '#c8a46a', 0, 2.3, -0.1).scale.y = 0.8;
      add(new T.BoxGeometry(0.3, 1.1, 0.3), '#c8a46a', 0, 2.5, 0.95).rotation.x = 0.5;
      add(new T.BoxGeometry(0.32, 0.32, 0.6), '#c8a46a', 0, 3.05, 1.35);
      add(new T.BoxGeometry(0.95, 0.12, 1.0), X.pick(['#a83a3a', '#3a5a9a', '#8a3aa8']), 0, 2.25, -0.1);
      break;
    case 'dove':
      add(new T.SphereGeometry(0.16, 10, 8), '#ffffff', 0, 0.2, 0).scale.set(1, 0.9, 1.5);
      add(new T.SphereGeometry(0.1, 8, 6), '#ffffff', 0, 0.32, 0.2);
      add(new T.ConeGeometry(0.03, 0.08, 4), '#e8a030', 0, 0.31, 0.32).rotation.x = PI / 2;
      [-1, 1].forEach(s => { const w = add(new T.BoxGeometry(0.35, 0.03, 0.2), '#f6f6f6', s * 0.22, 0.26, 0); w.rotation.z = s * 0.4; });
      break;
  }
  return g;
};
// an animal standing around. o: {rot, y, wander (radius it ambles about in), scale}
W.animal = function (kind, x, z, o) {
  o = o || {};
  const g = W.animalModel(kind); g.position.set(x, o.y || 0, z); g.rotation.y = o.rot || 0; if (o.scale) g.scale.setScalar(o.scale); W.root.add(g);
  const a = { g, kind, pos: g.position };
  if (o.wander) { const cx = x, cz = z, ph = rnd(0, 9); W.updaters.push((dt) => { const t = X.G.t * 0.25 + ph; g.position.x = cx + Math.sin(t) * o.wander; g.position.z = cz + Math.sin(t * 0.7) * o.wander * 0.7; g.rotation.y = Math.atan2(Math.cos(t), Math.cos(t * 0.7) * 0.7); }); }
  else if (kind === 'dove' && o.fly) { const cx = x, cz = z, ph = rnd(0, 9); W.updaters.push(() => { const t = X.G.t + ph; g.position.set(cx + Math.cos(t) * 2, (o.y || 3) + Math.sin(t * 2) * 0.3, cz + Math.sin(t) * 2); g.rotation.y = -t; }); }
  return a;
};
})(window.XB);
(function (X) {
'use strict';
const W = X.W, T = THREE, PI = Math.PI, rnd = X.rnd;

/* ---------- terrain for big open levels: cliffs, ledges, open edges, steps and moving platforms ---------- */
// a raised block of land (a plateau, a ledge or an island) with its top at `top`. Its sides drop far down, so its
// open edges are real edges you can fall off. o.side = side color, o.base = how deep the sides go.
W.cliff = function (x1, z1, x2, z2, top, color, o) {
  o = o || {};
  const base = o.base == null ? -14 : o.base;
  const w = Math.abs(x2 - x1), d = Math.abs(z2 - z1), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
  const topThick = Math.min(1, top - base);
  W.box(cx, top - topThick, cz, w, topThick, d, color || '#c8b088', { cast: false });
  if (top - topThick > base) W.box(cx, base, cz, w - 0.02, top - topThick - base, d - 0.02, o.side || '#a08a68', { cast: false, solid: true, kind: 'matte' });
  if (o.grass) W.grass(Math.min(x1, x2) + 0.5, Math.min(z1, z2) + 0.5, Math.max(x1, x2) - 0.5, Math.max(z1, z2) - 0.5, o.grass, top);
  return { top, x1: Math.min(x1, x2), x2: Math.max(x1, x2), z1: Math.min(z1, z2), z2: Math.max(z1, z2) };
};
// a low lip along one side of a ledge (decoration you can see but still step over at the gaps)
W.lip = function (x1, z1, x2, z2, y, color) {
  const w = Math.max(0.4, Math.abs(x2 - x1)), d = Math.max(0.4, Math.abs(z2 - z1));
  W.box((x1 + x2) / 2, y, (z1 + z2) / 2, w, 0.4, d, color || '#b8a080');
};
// steps going from (x1,z1) at height y1 up (or down) to (x2,z2) at height y2, in any direction
W.steps = function (x1, z1, x2, z2, y1, y2, w, color) {
  const len = Math.hypot(x2 - x1, z2 - z1), n = Math.max(2, Math.ceil(Math.abs(y2 - y1) / 0.34));
  const yaw = Math.atan2(x2 - x1, z2 - z1), sl = len / n;
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, h = y1 + (y2 - y1) * ((i + 1) / n), bottom = Math.min(y1, y2) - 1;
    const x = X.lerp(x1, x2, k), z = X.lerp(z1, z2, k);
    // boxes are axis-aligned for collision, so steps run along x or z (pick the bigger direction)
    if (Math.abs(x2 - x1) > Math.abs(z2 - z1)) W.box(x, bottom, z, sl + 0.02, h - bottom, w || 2.4, color || '#c8b088');
    else W.box(x, bottom, z, w || 2.4, h - bottom, sl + 0.02, color || '#c8b088');
  }
};
// a plank bridge or a narrow ledge with NO rails: careful, you can fall off
W.plank = function (x1, z1, x2, z2, y, w, color) {
  w = w || 1.6;
  const alongX = Math.abs(x2 - x1) > Math.abs(z2 - z1);
  const len = alongX ? Math.abs(x2 - x1) : Math.abs(z2 - z1), n = Math.max(1, Math.round(len / 1.2));
  const cs = [color || '#8a6a40', '#7a5a36', '#9a7a4a'];
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, x = X.lerp(x1, x2, k), z = X.lerp(z1, z2, k), seg = len / n;
    W.box(x, y - 0.3, z, alongX ? seg - 0.06 : w, 0.3, alongX ? w : seg - 0.06, cs[i % 3]);
  }
};
// a platform that slides back and forth between two points (it carries anyone standing on it)
W.mover = function (x1, z1, x2, z2, y, w, d, o) {
  o = o || {};
  const b = W.box(x1, y - 0.5, z1, w, 0.5, d, o.color || '#b88a50');
  const plat = { b, t: o.phase || 0, period: o.period || 5, on: o.on !== false, x: x1, z: z1, y, w, d };
  (W.movers = W.movers || []).push(plat);
  W.updaters.push(dt => {
    if (!plat.on) return;
    plat.t += dt;
    const k = 0.5 - Math.cos(plat.t / plat.period * Math.PI * 2) / 2;
    const nx = X.lerp(x1, x2, k), nz = X.lerp(z1, z2, k), ny = o.y2 == null ? y : X.lerp(y, o.y2, k);
    const dx = nx - plat.x, dz = nz - plat.z, dy = ny - plat.y;
    // carry riders
    X.G.party.forEach(a => {
      if (Math.abs(a.pos.x - plat.x) < w / 2 + 0.3 && Math.abs(a.pos.z - plat.z) < d / 2 + 0.3 && Math.abs(a.pos.y - plat.y) < 0.25) { a.pos.x += dx; a.pos.z += dz; a.pos.y += dy; }
    });
    plat.x = nx; plat.z = nz; plat.y = ny;
    b.mesh.position.set(nx, ny - 0.25, nz); W.syncSolid(b.solid, nx, ny - 0.5, nz, w, 0.5, d);
  });
  return plat;
};
// a stack of stepping stones across a gap (each one a small pillar)
W.stones = function (pts, top, color) { pts.forEach((p, i) => W.cliff(p[0] - (p[2] || 0.9), p[1] - (p[2] || 0.9), p[0] + (p[2] || 0.9), p[1] + (p[2] || 0.9), top + (p[3] || 0), color || X.pick(['#b0a080', '#a89878', '#c0b090']), { base: -12 })); };
// hills and trees in a big ring around the whole level, so it looks right whichever way the camera turns
W.ringScenery = function (cx, cz, rx, rz, o) {
  o = o || {};
  const n = o.n || 28;
  for (let i = 0; i < n; i++) {
    const a = i / n * PI * 2 + rnd(-0.08, 0.08), r = 1 + rnd(0, 0.15);
    const x = cx + Math.cos(a) * rx * r, z = cz + Math.sin(a) * rz * r, rr = rnd(9, 16);
    W.brickHill(x, (o.y == null ? -6 : o.y), z, rr, rr * rnd(0.35, 0.6), o.color || X.pick(o.colors || ['#9aa86a', '#a8a070', '#8a9a5a', '#b0a078']));
    if (o.trees !== false && Math.random() < 0.5) W.olive(cx + Math.cos(a) * (rx * 0.92), cz + Math.sin(a) * (rz * 0.92), (o.y == null ? -6 : o.y) + rr * 0.3, 1.2);
  }
};
// a hazy valley floor far below the level, so open edges look like a long drop (no collision)
W.valley = function (x1, z1, x2, z2, y, color) {
  const m = new T.Mesh(new T.PlaneGeometry(Math.abs(x2 - x1), Math.abs(z2 - z1)), X.basePlate(color || '#8a9a6a', Math.abs(x2 - x1), Math.abs(z2 - z1)));
  m.rotation.x = -PI / 2; m.position.set((x1 + x2) / 2, y == null ? -13 : y, (z1 + z2) / 2); m.receiveShadow = false; W.root.add(m);
  return m;
};

/* ---------- small level-building helpers ---------- */
// hide a floating hint portrait once its treasure is picked up
W.hideWhenGot = function (hint, art) { W.updaters.push(() => { if (art.got && hint.on) hint.hide(); }); };
// solid walls on both sides of the path from z1 to z2
W.sideWalls = function (z1, z2, h, color, x) {
  x = x || 7.5;
  const d = Math.abs(z1 - z2), zc = (z1 + z2) / 2;
  W.box(-x, 0, zc, 1, h, d, color); W.box(x, 0, zc, 1, h, d, color);
};
// a wall straight across the path at z, with an opening `gap` wide in the middle (0 = no opening)
W.crossWall = function (z, h, color, gap, o) {
  o = o || {};
  const half = o.half || 7.5;
  if (!gap) { W.box(0, o.y || 0, z, half * 2, h, 1, color); return; }
  const side = half - gap / 2;
  W.box(-half + side / 2, o.y || 0, z, side, h, 1, color); W.box(half - side / 2, o.y || 0, z, side, h, 1, color);
};
// a solid invisible blocker (for animals or people standing in the way); returns the solid so it can be switched off
W.blocker = function (x, z, w, d, h, y) { return W.addSolid(x - w / 2, y || 0, z - d / 2, x + w / 2, (y || 0) + (h || 4), z + d / 2); };
// slide a scenery group smoothly to a new x,z over `time` seconds
W.slideTo = function (obj, x, z, time, rotY) {
  const sx = obj.position.x, sz = obj.position.z; let k = 0;
  W.updaters.push((dt) => { if (k >= 1) return; k = Math.min(1, k + dt / (time || 1.5)); obj.position.x = X.lerp(sx, x, k); obj.position.z = X.lerp(sz, z, k); if (rotY != null) obj.rotation.y = rotY; });
};
})(window.XB);

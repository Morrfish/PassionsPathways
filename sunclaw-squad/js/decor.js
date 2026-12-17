/* Sunclaw Squad: set dressing. After a level is built, this fills it in with props, ground and wall textures,
   far-off scenery and drifting particles, themed for each island. Every piece is decoration only: nothing here is
   solid, and it all keeps clear of the path, the puzzles, doors, levers, studs and characters.
   The still props are merged into a few big meshes at the end so the game stays quick on school laptops. */
(function (X) {
'use strict';
const T = THREE, W = X.W, rnd = X.rnd, pick = X.pick, PI = Math.PI;
const D = X.Decor = {};

/* ---------- shared bits ---------- */
const GC = {};
const geo = (k, f) => GC[k] || (GC[k] = f());
const MC = {};
function emis(color, glow) {
  const k = 'e' + color + glow;
  return MC[k] || (MC[k] = new T.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: glow, shininess: 90, specular: 0xffffff }));
}
// a flat picture with see-through edges, drawn once on a canvas
function pic(key, w, h, draw, o) {
  if (MC[key]) return MC[key];
  o = o || {};
  const t = X.canvasTex(w, h, draw, false);
  const base = { map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: o.side || T.FrontSide };
  let m;
  if (o.glow) m = new T.MeshBasicMaterial(Object.assign(base, { blending: T.AdditiveBlending }));
  else if (o.lit === false) m = new T.MeshBasicMaterial(Object.assign(base, { alphaTest: 0.05 }));
  else m = new T.MeshLambertMaterial(Object.assign(base, { alphaTest: 0.05 }));
  return (MC[key] = m);
}
function texMat(key, w, h, draw, color) {
  if (MC[key]) return MC[key];
  return (MC[key] = new T.MeshLambertMaterial({ map: X.canvasTex(w, h, draw), color: color || '#ffffff' }));
}
function blob(g, x, y, r, a) { g.beginPath(); g.ellipse(x, y, r, r * rnd(0.6, 1), rnd(0, PI), 0, 7); g.globalAlpha = a == null ? 1 : a; g.fill(); g.globalAlpha = 1; }
function noise(g, w, h, n, cols, s) { for (let i = 0; i < n; i++) { g.fillStyle = pick(cols); g.fillRect(rnd(0, w), rnd(0, h), s || 2, s || 2); } }

// textures for the props
const PLANKS = () => texMat('planks', 64, 64, g => {
  g.fillStyle = '#b07a42'; g.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 16) { g.fillStyle = y % 32 ? '#a06c38' : '#b8844a'; g.fillRect(0, y, 64, 15); g.fillStyle = '#6a4220'; g.fillRect(0, y + 15, 64, 1); }
  g.strokeStyle = 'rgba(90,50,20,0.35)'; for (let i = 0; i < 14; i++) { const y = rnd(0, 64); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(20, y + rnd(-3, 3), 44, y + rnd(-3, 3), 64, y); g.stroke(); }
  g.fillStyle = '#5a3818'; g.fillRect(0, 0, 4, 64); g.fillRect(60, 0, 4, 64);
});
const BURLAP = () => texMat('burlap', 32, 32, g => { g.fillStyle = '#c8a878'; g.fillRect(0, 0, 32, 32); g.strokeStyle = 'rgba(120,90,50,0.4)'; for (let i = 0; i < 32; i += 3) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 32); g.moveTo(0, i); g.lineTo(32, i); g.stroke(); } });
const STONE = () => texMat('stone', 64, 64, g => { g.fillStyle = '#8a8a90'; g.fillRect(0, 0, 64, 64); noise(g, 64, 64, 260, ['#7a7a80', '#9a9aa2', '#6a6a72', '#a8a8b0'], 3); });
const DARKROCK = () => texMat('darkrock', 64, 64, g => { g.fillStyle = '#3a2a28'; g.fillRect(0, 0, 64, 64); noise(g, 64, 64, 240, ['#2a1e1c', '#4a3632', '#56403a'], 3); g.strokeStyle = '#ff7a20'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { let x = rnd(0, 64), y = rnd(0, 64); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += rnd(-10, 10); y += rnd(-10, 10); g.lineTo(x, y); } g.stroke(); } });
const BARK = () => texMat('bark', 32, 64, g => { g.fillStyle = '#6a4a30'; g.fillRect(0, 0, 32, 64); g.strokeStyle = '#4a321e'; g.lineWidth = 2; for (let x = 2; x < 32; x += 5) { g.beginPath(); g.moveTo(x, 0); for (let y = 0; y < 64; y += 8) g.lineTo(x + rnd(-1.5, 1.5), y); g.stroke(); } });

/* ---------- making things ---------- */
let STATIC = null;
function grp(x, y, z, ry, s, live) {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry || 0; if (s) g.scale.setScalar(s);
  (live ? W.root : STATIC).add(g); return g;
}
function add(p, geom, m, x, y, z) {
  const me = new T.Mesh(geom, typeof m === 'string' ? X.mat(m) : m);
  me.position.set(x || 0, y || 0, z || 0); p.add(me); return me;
}
const box = (w, h, d) => geo('b' + w + h + d, () => new T.BoxGeometry(w, h, d));
const cyl = (a, b, h, s) => geo('c' + a + b + h + (s || 10), () => new T.CylinderGeometry(a, b, h, s || 10));
const sph = (r, s) => geo('s' + r + (s || 10), () => new T.SphereGeometry(r, s || 10, Math.max(6, (s || 10) - 3)));
const cone = (r, h, s) => geo('k' + r + h + (s || 8), () => new T.ConeGeometry(r, h, s || 8));
const PLANE = geo('plane', () => new T.PlaneGeometry(1, 1));
// a soft shadow on the ground, so props sit down instead of floating
const SHADOW = () => pic('shadow', 64, 64, g => { const gr = g.createRadialGradient(32, 32, 4, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
function shadow(p, r) { const s = add(p, PLANE, SHADOW(), 0, 0.015, 0); s.rotation.x = -PI / 2; s.scale.set(r * 2.2, r * 2.2, 1); }

/* ---------- props (each is built around its own little spot; r is about how much room it needs) ---------- */
const P = {};
P.barrels = { r: 0.9, make(p) {
  const n = 1 + Math.floor(rnd(1, 3.5));
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 0.82, c = pick(['#8a5a2a', '#7a4a22', '#9a6a32']);
    add(p, cyl(0.36, 0.36, 0.9, 12), c, x, 0.45, rnd(-0.1, 0.1));
    [0.12, 0.45, 0.78].forEach(y => add(p, cyl(0.375, 0.375, 0.06, 12), '#3a3430', x, y, 0));
  }
  if (n > 1 && Math.random() < 0.5) { const b = add(p, cyl(0.36, 0.36, 0.9, 12), '#8a5a2a', 0, 1.26, 0); b.rotation.z = PI / 2; }
  shadow(p, n * 0.45);
} };
P.crates = { r: 0.9, make(p) {
  const s = rnd(0.7, 0.95);
  add(p, box(s, s, s), PLANKS(), 0, s / 2, 0).rotation.y = rnd(-0.2, 0.2);
  if (Math.random() < 0.7) add(p, box(s * 0.8, s * 0.8, s * 0.8), PLANKS(), rnd(-0.1, 0.1), s + s * 0.4, rnd(-0.1, 0.1)).rotation.y = rnd(0, 1);
  if (Math.random() < 0.5) add(p, box(s * 0.75, s * 0.75, s * 0.75), PLANKS(), s * 0.95, s * 0.375, 0.1).rotation.y = rnd(0, 1);
  shadow(p, 0.8);
} };
P.sacks = { r: 0.7, make(p) {
  for (let i = 0; i < 3; i++) { const s = add(p, sph(0.3, 10), BURLAP(), rnd(-0.35, 0.35), 0.22 + (i === 2 ? 0.3 : 0), rnd(-0.25, 0.25)); s.scale.set(1, 0.8, 0.85); add(p, cyl(0.06, 0.1, 0.12, 6), '#a88858', s.position.x, s.position.y + 0.26, s.position.z); }
  shadow(p, 0.6);
} };
P.rope = { r: 0.5, make(p) {
  for (let i = 0; i < 3; i++) { const t = add(p, geo('rope' + i, () => new T.TorusGeometry(0.32 - i * 0.04, 0.055, 6, 18)), '#c8a060', 0, 0.06 + i * 0.1, 0); t.rotation.x = PI / 2; }
  shadow(p, 0.4);
} };
P.bucket = { r: 0.4, make(p) { add(p, cyl(0.22, 0.17, 0.36, 10), '#7a7a82', 0, 0.18, 0); add(p, cyl(0.2, 0.2, 0.02, 10), '#4a7ab0', 0, 0.33, 0); shadow(p, 0.3); } };
P.fishCrate = { r: 0.7, make(p) {
  add(p, box(0.9, 0.4, 0.6), PLANKS(), 0, 0.2, 0);
  for (let i = 0; i < 5; i++) { const f = add(p, sph(0.09, 8), pick(['#a8b8c8', '#c8a0a0', '#b8c0a0']), -0.3 + i * 0.15, 0.43, rnd(-0.15, 0.15)); f.scale.set(1.9, 0.6, 0.8); f.rotation.y = rnd(-0.4, 0.4); const t = add(p, cone(0.06, 0.1, 4), '#8a98a8', f.position.x + 0.19, 0.43, f.position.z); t.rotation.z = PI / 2; }
  shadow(p, 0.6);
} };
P.anchor = { r: 0.8, make(p) {
  const m = '#4a4a52';
  add(p, cyl(0.05, 0.05, 1.3, 8), m, 0, 0.7, 0); add(p, box(0.6, 0.07, 0.07), m, 0, 1.15, 0);
  const ring = add(p, geo('anc', () => new T.TorusGeometry(0.1, 0.035, 6, 12)), m, 0, 1.43, 0);
  const arc = add(p, geo('arc', () => new T.TorusGeometry(0.42, 0.06, 6, 16, PI)), m, 0, 0.5, 0); arc.rotation.z = PI;
  [-1, 1].forEach(s => { const c = add(p, cone(0.08, 0.2, 4), m, s * 0.42, 0.55, 0); c.rotation.z = s * 0.4; });
  p.rotation.z = 0.25; p.position.y += 0.05; ring.rotation.y = 0.5; shadow(p, 0.6);
} };
P.bench = { r: 0.9, make(p) {
  add(p, box(1.5, 0.08, 0.45), PLANKS(), 0, 0.45, 0); add(p, box(1.5, 0.35, 0.06), PLANKS(), 0, 0.72, -0.2);
  [-0.6, 0.6].forEach(x => { add(p, box(0.08, 0.45, 0.4), '#3a3430', x, 0.22, 0); });
  shadow(p, 0.8);
} };
P.flowers = { r: 0.6, make(p) {
  add(p, box(0.9, 0.35, 0.4), PLANKS(), 0, 0.18, 0);
  add(p, box(0.85, 0.05, 0.35), '#5a3a20', 0, 0.36, 0);
  for (let i = 0; i < 7; i++) { const x = -0.36 + i * 0.12; add(p, cyl(0.012, 0.012, 0.3, 4), '#3a7a2a', x, 0.5, rnd(-0.1, 0.1)); add(p, sph(0.06, 6), pick(['#ff6a8a', '#ffd84a', '#ffffff', '#c86aff', '#ff8a3a']), x, 0.66, rnd(-0.1, 0.1)); }
  shadow(p, 0.5);
} };
P.flowersSmall = { r: 0.3, small: true, make(p) { for (let i = 0; i < 4; i++) { const x = rnd(-0.25, 0.25), z = rnd(-0.25, 0.25), h = rnd(0.15, 0.3); add(p, cyl(0.01, 0.01, h, 4), '#3a8a2a', x, h / 2, z); add(p, sph(0.05, 6), pick(['#ff6a8a', '#ffd84a', '#ffffff', '#8ab8ff']), x, h, z); } } };
P.bush = { r: 0.8, make(p) { const c = pick(['#3a8a3a', '#2a7a3a', '#4a9a40']); for (let i = 0; i < 4; i++) add(p, sph(rnd(0.3, 0.45), 9), c, rnd(-0.35, 0.35), 0.3 + rnd(0, 0.2), rnd(-0.2, 0.2)); shadow(p, 0.7); } };
// grass: two crossed pictures of blades
const GRASS = () => pic('grass', 64, 64, g => { for (let i = 0; i < 22; i++) { const x = rnd(6, 58), h = rnd(26, 60); g.strokeStyle = pick(['#4a9a3a', '#3a8a30', '#6ab84a', '#5aa83e']); g.lineWidth = rnd(2, 4); g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + rnd(-6, 6), 64 - h / 2, x + rnd(-10, 10), 64 - h); g.stroke(); } }, { side: T.DoubleSide });
P.grass = { r: 0.3, small: true, make(p) { for (let k = 0; k < 2; k++) { const m = add(p, PLANE, GRASS(), 0, 0.25, 0); m.scale.set(0.6, 0.5, 1); m.rotation.y = k * PI / 2 + rnd(0, 0.5); } } };
P.pebbles = { r: 0.3, small: true, make(p) { for (let i = 0; i < 4; i++) { const s = add(p, geo('peb', () => new T.DodecahedronGeometry(0.1, 0)), STONE(), rnd(-0.25, 0.25), 0.04, rnd(-0.25, 0.25)); s.scale.set(rnd(0.6, 1.4), rnd(0.4, 0.8), rnd(0.6, 1.3)); s.rotation.y = rnd(0, 3); } } };
P.rocks = { r: 0.8, make(p, th) { const m = th.dark ? DARKROCK() : STONE(); for (let i = 0; i < 3; i++) { const r = add(p, geo('rock', () => new T.DodecahedronGeometry(0.35, 0)), m, rnd(-0.35, 0.35), 0.18 + (i === 0 ? 0.1 : 0), rnd(-0.3, 0.3)); r.scale.set(rnd(0.7, 1.4), rnd(0.6, 1.1), rnd(0.7, 1.3)); r.rotation.set(rnd(0, 1), rnd(0, 3), 0); } shadow(p, 0.7); } };
P.signpost = { r: 0.6, make(p, th) {
  add(p, cyl(0.06, 0.07, 1.8, 6), '#6a4a2a', 0, 0.9, 0);
  (th.signs || ['THIS WAY', 'THAT WAY']).slice(0, 2).forEach((t, i) => {
    const m = pic('sign' + t, 128, 32, g => { g.fillStyle = '#c8965a'; g.beginPath(); g.moveTo(0, 2); g.lineTo(108, 2); g.lineTo(126, 16); g.lineTo(108, 30); g.lineTo(0, 30); g.fill(); g.strokeStyle = '#6a4220'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#3a2210'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText(t, 56, 21); }, { side: T.DoubleSide });
    const s = add(p, PLANE, m, 0.25, 1.5 - i * 0.32, 0.03); s.scale.set(0.9, 0.24, 1); s.rotation.y = i ? PI * 0.85 : 0.1;
  });
  shadow(p, 0.3);
} };
P.net = { r: 0.9, wall: true, make(p) {
  const m = pic('net', 128, 128, g => { g.strokeStyle = '#d8c8a0'; g.lineWidth = 2; for (let i = -128; i < 256; i += 14) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.moveTo(i, 128); g.lineTo(i + 128, 0); g.stroke(); } g.fillStyle = '#e8a040'; [[30, 40], [90, 70], [60, 100]].forEach(f => blob(g, f[0], f[1], 7)); }, { side: T.DoubleSide });
  [-0.7, 0.7].forEach(x => add(p, cyl(0.05, 0.05, 2, 6), '#6a4a2a', x, 1, 0));
  const n = add(p, PLANE, m, 0, 1.1, 0); n.scale.set(1.4, 1.5, 1);
  shadow(p, 0.6);
} };
P.lanternPost = { r: 0.5, make(p, th) {
  add(p, cyl(0.05, 0.07, 1.6, 6), '#2a2a2a', 0, 0.8, 0); add(p, box(0.5, 0.05, 0.05), '#2a2a2a', 0.22, 1.55, 0);
  add(p, cyl(0.12, 0.12, 0.22, 6), th.lampColor || '#ffd27a', 0.42, 1.35, 0, 'glow').material = X.mat(th.lampColor || '#ffd27a', 'glow');
  add(p, cone(0.15, 0.1, 6), '#2a2a2a', 0.42, 1.5, 0);
  shadow(p, 0.3);
} };
P.cannon = { r: 0.9, make(p) {
  add(p, box(0.7, 0.3, 0.9), PLANKS(), 0, 0.25, 0);
  [-1, 1].forEach(s => { const w = add(p, cyl(0.22, 0.22, 0.08, 12), '#5a3a1a', s * 0.38, 0.22, 0.2); w.rotation.z = PI / 2; const w2 = add(p, cyl(0.22, 0.22, 0.08, 12), '#5a3a1a', s * 0.38, 0.22, -0.25); w2.rotation.z = PI / 2; });
  const b = add(p, cyl(0.14, 0.2, 1.1, 12), '#2a2a30', 0, 0.55, 0.15); b.rotation.x = PI / 2 - 0.25;
  shadow(p, 0.7);
} };
P.propeller = { r: 0.8, make(p) {
  add(p, box(0.3, 0.9, 0.3), '#6a6a72', 0, 0.45, 0); add(p, cyl(0.12, 0.12, 0.2, 10), '#d4a017', 0, 0.95, 0.2).rotation.x = PI / 2;
  for (let i = 0; i < 3; i++) { const bl = add(p, box(0.14, 0.75, 0.04), '#b8865a', 0, 0.95, 0.3); bl.rotation.z = i * PI * 2 / 3; bl.geometry = geo('blade', () => { const g = new T.BoxGeometry(0.14, 0.75, 0.04); g.translate(0, 0.37, 0); return g; }); }
  shadow(p, 0.5);
} };
P.cargo = { r: 0.8, make(p) {
  const m = pic('cargonet', 64, 64, g => { g.strokeStyle = '#6a5030'; g.lineWidth = 2; for (let i = 0; i < 64; i += 10) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.moveTo(0, i); g.lineTo(64, i); g.stroke(); } });
  const b = add(p, sph(0.6, 12), BURLAP(), 0, 0.5, 0); b.scale.set(1, 0.85, 1);
  const n = add(p, sph(0.62, 12), m, 0, 0.5, 0); n.scale.set(1, 0.86, 1);
  shadow(p, 0.7);
} };
P.logs = { r: 1, make(p) {
  for (let i = 0; i < 2; i++) { const l = add(p, cyl(0.25, 0.25, 1.6, 10), BARK(), 0, 0.25 + i * 0.4, (i - 0.5) * 0.3); l.rotation.z = PI / 2; l.rotation.y = rnd(-0.2, 0.2); }
  shadow(p, 0.9);
} };
P.stump = { r: 0.5, make(p) { add(p, cyl(0.38, 0.45, 0.5, 10), BARK(), 0, 0.25, 0); add(p, cyl(0.36, 0.36, 0.02, 10), '#c8a070', 0, 0.51, 0); for (let i = 0; i < 3; i++) { const m = add(p, sph(0.07, 6), '#ff6ad0', rnd(-0.3, 0.3), 0.55, rnd(-0.3, 0.3)); m.material = emis('#ff6ad0', 0.6); m.scale.y = 0.5; } shadow(p, 0.5); } };
P.mushrooms = { r: 0.7, make(p, th) {
  for (let i = 0; i < 3; i++) {
    const h = rnd(0.3, 0.9), x = rnd(-0.35, 0.35), z = rnd(-0.3, 0.3), c = pick(th.glowCols || ['#3affc8', '#7a6aff', '#ff6ad0']);
    add(p, cyl(0.05, 0.08, h, 6), '#e8e0c8', x, h / 2, z);
    const cap = add(p, geo('cap', () => new T.SphereGeometry(0.3, 12, 6, 0, PI * 2, 0, PI / 2)), emis(c, 0.75), x, h - 0.02, z); const s = rnd(0.6, 1.3); cap.scale.set(s, s * 0.7, s);
  }
  shadow(p, 0.6);
} };
P.mushTiny = { r: 0.25, small: true, make(p, th) { const c = pick(th.glowCols || ['#3affc8']); for (let i = 0; i < 3; i++) { const x = rnd(-0.2, 0.2), z = rnd(-0.2, 0.2); add(p, cyl(0.02, 0.03, 0.15, 5), '#e8e0c8', x, 0.07, z); add(p, geo('capt', () => new T.SphereGeometry(0.08, 8, 4, 0, PI * 2, 0, PI / 2)), emis(c, 0.8), x, 0.14, z); } } };
P.crystals = { r: 0.7, make(p, th) {
  const c = pick(th.crystal || ['#5ad8ff']);
  for (let i = 0; i < 5; i++) { const h = rnd(0.4, 1.3), k = add(p, geo('cry', () => new T.OctahedronGeometry(0.2, 0)), emis(c, 0.55), rnd(-0.3, 0.3), h / 2, rnd(-0.3, 0.3)); k.scale.set(0.7, h * 2.4, 0.7); k.rotation.set(rnd(-0.35, 0.35), rnd(0, 3), rnd(-0.35, 0.35)); }
  add(p, geo('rock', () => new T.DodecahedronGeometry(0.35, 0)), th.dark ? DARKROCK() : STONE(), 0, 0.08, 0).scale.set(1.2, 0.4, 1.1);
  shadow(p, 0.6);
} };
const FERN = () => pic('fern', 64, 128, g => { g.strokeStyle = '#2a8a5a'; g.lineWidth = 3; g.beginPath(); g.moveTo(32, 128); g.quadraticCurveTo(30, 60, 36, 4); g.stroke(); g.fillStyle = '#3aa86a'; for (let y = 10; y < 120; y += 8) { const w = (y / 128) * 26 + 4; g.beginPath(); g.ellipse(32 - w / 2, y, w / 2, 3, -0.4, 0, 7); g.ellipse(32 + w / 2, y, w / 2, 3, 0.4, 0, 7); g.fill(); } }, { side: T.DoubleSide });
P.fern = { r: 0.6, make(p) { for (let i = 0; i < 5; i++) { const f = add(p, PLANE, FERN(), 0, 0.45, 0); f.scale.set(0.45, 0.9, 1); f.geometry = geo('fernG', () => { const g = new T.PlaneGeometry(1, 1); g.translate(0, 0.5, 0); return g; }); f.position.y = 0; f.rotation.set(-0.5, i / 5 * PI * 2, 0, 'YXZ'); } } };
P.glowFlowers = { r: 0.4, small: true, make(p, th) { for (let i = 0; i < 5; i++) { const x = rnd(-0.3, 0.3), z = rnd(-0.3, 0.3), h = rnd(0.2, 0.45); add(p, cyl(0.012, 0.012, h, 4), '#3a8a6a', x, h / 2, z); add(p, sph(0.05, 6), emis(pick(th.glowCols || ['#8affe0']), 0.9), x, h, z); } } };
P.lavaRock = { r: 0.8, make(p) { const r = add(p, geo('lr', () => new T.DodecahedronGeometry(0.5, 1)), DARKROCK(), 0, 0.3, 0); r.scale.set(1.2, 0.8, 1); add(p, sph(0.2, 8), emis('#ff6a1a', 1), 0.25, 0.55, 0.15).scale.set(1, 0.4, 1); shadow(p, 0.7); } };
P.mineCart = { r: 1, make(p) {
  [-0.55, 0.55].forEach(z => { const r = add(p, box(1.8, 0.05, 0.08), '#5a5a62', 0, 0.03, z * 0.6); r.rotation.y = PI / 2; r.position.set(z * 0.6, 0.03, 0); });
  for (let i = -3; i <= 3; i++) add(p, box(0.9, 0.05, 0.12), '#5a3a1a', 0, 0.015, i * 0.28);
  add(p, box(0.75, 0.45, 1), '#6a5a4a', 0, 0.42, 0);
  for (let i = 0; i < 6; i++) { const o = add(p, geo('ore', () => new T.DodecahedronGeometry(0.12, 0)), i % 2 ? DARKROCK() : emis('#ff9a3a', 0.7), rnd(-0.25, 0.25), 0.7, rnd(-0.35, 0.35)); o.rotation.set(rnd(0, 3), rnd(0, 3), 0); }
  [-1, 1].forEach(s => [-0.32, 0.32].forEach(z => { const w = add(p, cyl(0.12, 0.12, 0.06, 10), '#2a2a2a', s * 0.36, 0.14, z); w.rotation.z = PI / 2; }));
  shadow(p, 0.8);
} };
P.anvil = { r: 0.6, make(p) { add(p, box(0.4, 0.4, 0.4), '#5a3a1a', 0, 0.2, 0); add(p, box(0.25, 0.15, 0.25), '#3a3a42', 0, 0.47, 0); add(p, box(0.65, 0.18, 0.3), '#4a4a52', 0, 0.62, 0); const h = add(p, cone(0.15, 0.3, 4), '#4a4a52', 0.45, 0.62, 0); h.rotation.z = -PI / 2; shadow(p, 0.5); } };
P.pickaxes = { r: 0.5, wall: true, make(p) { [-0.25, 0.2].forEach((x, i) => { const h = add(p, cyl(0.03, 0.03, 1.1, 5), '#8a6a3a', x, 0.55, 0); h.rotation.z = (i ? -1 : 1) * 0.2; const hd = add(p, box(0.5, 0.06, 0.06), '#6a6a72', x + (i ? -0.1 : 0.1), 1.08, 0); hd.rotation.z = (i ? -1 : 1) * 0.2; }); } };
P.candles = { r: 0.5, make(p, th) {
  for (let i = 0; i < 4; i++) { const h = rnd(0.2, 0.6), x = rnd(-0.25, 0.25), z = rnd(-0.25, 0.25); add(p, cyl(0.05, 0.06, h, 8), '#efe6d8', x, h / 2, z); add(p, cone(0.035, 0.1, 6), X.mat(th.flame || '#ffb84a', 'glow'), x, h + 0.06, z); }
  add(p, cyl(0.3, 0.32, 0.04, 12), '#d4a017', 0, 0.02, 0);
} };
P.mothStatue = { r: 0.9, make(p) {
  add(p, box(0.8, 0.5, 0.8), STONE(), 0, 0.25, 0); add(p, box(0.6, 0.12, 0.6), STONE(), 0, 0.56, 0);
  const s = add(p, sph(0.16, 10), '#8a7aa0', 0, 1.05, 0); s.scale.set(0.8, 2.2, 0.8);
  add(p, sph(0.13, 10), '#8a7aa0', 0, 1.5, 0.02);
  const wm = pic('mothwing', 64, 64, g => { g.fillStyle = '#8a7aa0'; g.beginPath(); g.ellipse(30, 26, 28, 20, -0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(28, 48, 18, 12, 0.4, 0, 7); g.fill(); g.fillStyle = '#c86aff'; g.beginPath(); g.arc(34, 24, 6, 0, 7); g.fill(); }, { side: T.DoubleSide });
  [-1, 1].forEach(sd => { const w = add(p, PLANE, wm, sd * 0.38, 1.1, -0.05); w.scale.set(sd * 0.75, 0.75, 1); w.rotation.y = sd * 0.35; });
  [-1, 1].forEach(sd => { const a = add(p, cyl(0.01, 0.01, 0.3, 4), '#6a5a80', sd * 0.06, 1.7, 0.04); a.rotation.z = -sd * 0.5; });
  shadow(p, 0.7);
} };
P.books = { r: 0.5, make(p) { for (let i = 0; i < 6; i++) { const b = add(p, box(0.36, 0.08, 0.26), pick(['#7a2a3a', '#2a4a7a', '#3a6a3a', '#6a4a8a', '#8a6a2a']), rnd(-0.03, 0.03), 0.04 + i * 0.08, rnd(-0.03, 0.03)); b.rotation.y = rnd(-0.5, 0.5); } shadow(p, 0.35); } };
P.urn = { r: 0.5, make(p, th) { const u = add(p, sph(0.3, 12), th.urn || '#5a4a7a', 0, 0.38, 0); u.scale.set(1, 1.25, 1); add(p, cyl(0.15, 0.2, 0.2, 10), th.urn || '#5a4a7a', 0, 0.78, 0); add(p, cyl(0.2, 0.2, 0.04, 10), '#d4a017', 0, 0.38, 0); shadow(p, 0.4); } };
P.steamVent = { r: 0.6, live: true, make(p) {
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, r = add(p, geo('rock', () => new T.DodecahedronGeometry(0.35, 0)), DARKROCK(), Math.cos(a) * 0.35, 0.08, Math.sin(a) * 0.35); r.scale.set(0.5, 0.35, 0.5); }
  add(p, cyl(0.25, 0.25, 0.02, 10), emis('#ff7a20', 1), 0, 0.03, 0);
  let t = rnd(0, 1);
  W.updaters.push(dt => { t -= dt; if (t <= 0) { t = rnd(0.12, 0.3); W.puff(new T.Vector3(p.position.x + rnd(-0.1, 0.1), p.position.y + 0.3, p.position.z + rnd(-0.1, 0.1)), 0xd8d0c8, rnd(0.5, 0.9), rnd(1, 1.6), new T.Vector3(rnd(-0.2, 0.2), rnd(1.5, 2.5), rnd(-0.2, 0.2))); } });
} };
P.windsock = { r: 0.5, live: true, make(p) {
  add(p, cyl(0.04, 0.05, 2.4, 6), '#d8d8d8', 0, 1.2, 0);
  const s = new T.Group(); s.position.y = 2.3; p.add(s);
  const m = texMat('sock', 32, 8, g => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ff6a2a'; g.fillRect(i * 8, 0, 8, 8); } });
  const c = add(s, geo('sockG', () => { const g = new T.CylinderGeometry(0.16, 0.08, 0.9, 10, 1, true); g.rotateZ(PI / 2); g.translate(0.45, 0, 0); return g; }), m, 0, 0, 0); c.material.side = T.DoubleSide;
  const ph = rnd(0, 6); W.updaters.push(() => { const t = performance.now() / 1000; s.rotation.y = Math.sin(t * 0.7 + ph) * 0.5; s.rotation.z = -0.15 + Math.sin(t * 3 + ph) * 0.06; });
} };
P.flag = { r: 0.5, live: true, make(p, th) {
  add(p, cyl(0.04, 0.05, 3, 6), '#e8e0d0', 0, 1.5, 0); add(p, sph(0.07, 6), '#d4a017', 0, 3.05, 0);
  const col = pick(th.flags || ['#c83a3a', '#2a6ab8', '#f2c84b']);
  const fg = new T.PlaneGeometry(0.9, 0.55, 8, 1); fg.translate(0.45, 0, 0);
  const f = new T.Mesh(fg, new T.MeshLambertMaterial({ color: col, side: T.DoubleSide })); f.position.y = 2.65; p.add(f);
  const base = fg.attributes.position.array.slice(), ph = rnd(0, 6);
  W.updaters.push(() => { const t = performance.now() / 260, a = fg.attributes.position; for (let i = 0; i < a.count; i++) { const x = base[i * 3]; a.setZ(i, Math.sin(x * 5 - t + ph) * 0.09 * x); } a.needsUpdate = true; });
} };

/* ---------- ground pictures ---------- */
const DECALS = {
  puddle: () => pic('d_puddle', 128, 128, g => { g.fillStyle = 'rgba(70,100,140,0.5)'; for (let i = 0; i < 5; i++) blob(g, 64 + rnd(-22, 22), 64 + rnd(-14, 14), rnd(16, 30)); g.fillStyle = 'rgba(255,255,255,0.35)'; blob(g, 50, 52, 8); }),
  cobble: () => pic('d_cobble', 128, 128, g => { for (let i = 0; i < 70; i++) { const a = rnd(0, 7), d = Math.sqrt(Math.random()) * 52; g.fillStyle = pick(['#8a8a8a', '#9a9a98', '#7a7a78', '#a8a49c']); blob(g, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, rnd(5, 9), 1 - d / 70); } }),
  leaves: () => pic('d_leaves', 128, 128, g => { for (let i = 0; i < 26; i++) { g.save(); g.translate(rnd(10, 118), rnd(10, 118)); g.rotate(rnd(0, 7)); g.fillStyle = pick(['#d8782a', '#c84a2a', '#e8b03a', '#a8602a']); g.beginPath(); g.ellipse(0, 0, 7, 3.5, 0, 0, 7); g.fill(); g.restore(); } }),
  crack: () => pic('d_crack', 128, 128, g => { g.strokeStyle = 'rgba(30,25,20,0.6)'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { let x = 64, y = 64; g.beginPath(); g.moveTo(x, y); const a = rnd(0, 7); for (let i = 0; i < 6; i++) { x += Math.cos(a) * 9 + rnd(-6, 6); y += Math.sin(a) * 9 + rnd(-6, 6); g.lineTo(x, y); } g.stroke(); } }),
  moss: () => pic('d_moss', 128, 128, g => { for (let i = 0; i < 60; i++) { const a = rnd(0, 7), d = Math.sqrt(Math.random()) * 50; g.fillStyle = pick(['#4a8a3a', '#5a9a40', '#3a7a34', '#6aa848']); blob(g, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, rnd(4, 9), 0.85 - d / 80); } }),
  glowmoss: () => pic('d_glowmoss', 128, 128, g => { for (let i = 0; i < 50; i++) { const a = rnd(0, 7), d = Math.sqrt(Math.random()) * 52; g.fillStyle = pick(['#3affc8', '#5ad8ff', '#8a7aff']); blob(g, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, rnd(2, 5), 0.9 - d / 70); } }, { glow: true }),
  petals: () => pic('d_petals', 128, 128, g => { for (let i = 0; i < 24; i++) { g.save(); g.translate(rnd(10, 118), rnd(10, 118)); g.rotate(rnd(0, 7)); g.fillStyle = pick(['#ff9ad0', '#ffc8e0', '#e8a0ff']); g.beginPath(); g.ellipse(0, 0, 5, 3, 0, 0, 7); g.fill(); g.restore(); } }),
  scorch: () => pic('d_scorch', 128, 128, g => { const gr = g.createRadialGradient(64, 64, 6, 64, 64, 60); gr.addColorStop(0, 'rgba(20,10,8,0.7)'); gr.addColorStop(1, 'rgba(20,10,8,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }),
  ash: () => pic('d_ash', 128, 128, g => { for (let i = 0; i < 160; i++) { const a = rnd(0, 7), d = Math.sqrt(Math.random()) * 56; g.fillStyle = pick(['rgba(60,55,55,0.6)', 'rgba(110,100,95,0.5)', 'rgba(30,25,25,0.6)']); g.fillRect(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 3, 3); } }),
  lavacrack: () => pic('d_lavacrack', 128, 128, g => { g.strokeStyle = '#ff6a10'; g.lineWidth = 3; g.shadowColor = '#ff9a30'; g.shadowBlur = 6; for (let k = 0; k < 4; k++) { let x = 64, y = 64; g.beginPath(); g.moveTo(x, y); const a = rnd(0, 7); for (let i = 0; i < 6; i++) { x += Math.cos(a) * 9 + rnd(-6, 6); y += Math.sin(a) * 9 + rnd(-6, 6); g.lineTo(x, y); } g.stroke(); } }, { glow: true }),
  dust: () => pic('d_dust', 128, 128, g => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60); gr.addColorStop(0, 'rgba(200,190,210,0.35)'); gr.addColorStop(1, 'rgba(200,190,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }),
  runes: () => pic('d_runes', 128, 128, g => { g.strokeStyle = '#b06aff'; g.lineWidth = 3; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.stroke(); g.beginPath(); g.arc(64, 64, 40, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; g.beginPath(); g.arc(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46, 3, 0, 7); g.stroke(); } g.beginPath(); g.ellipse(52, 60, 12, 8, -0.5, 0, 7); g.ellipse(76, 60, 12, 8, 0.5, 0, 7); g.stroke(); }, { glow: true }),
  oil: () => pic('d_oil', 128, 128, g => { g.fillStyle = 'rgba(30,30,40,0.45)'; for (let i = 0; i < 4; i++) blob(g, 64 + rnd(-18, 18), 64 + rnd(-18, 18), rnd(14, 26)); }),
  planks: () => pic('d_planks', 128, 128, g => { for (let i = 0; i < 5; i++) { g.save(); g.translate(64, 64); g.rotate(rnd(-0.3, 0.3)); g.fillStyle = pick(['#a87a4a', '#b8884e', '#98683a']); g.fillRect(-50, -40 + i * 16, 100, 13); g.restore(); } })
};

/* ---------- wall pictures ---------- */
function textBlock(g, lines, y0, size, color) { g.fillStyle = color || '#3a2210'; g.textAlign = 'center'; lines.forEach((l, i) => { g.font = `bold ${size[i] || size[0]}px sans-serif`; g.fillText(l, 64, y0 + i * (size[i] || size[0]) * 1.15); }); }
const NOTICES = [['FRESH FISH', 'TODAY!'], ['NO PIRATES', 'PLEASE'], ['LOST:', 'ONE SLIPPER', 'ask Barnaby'], ['GRANNY\'S BUNS', '2 STUDS'], ['NAP ZONE', 'shhh'], ['LIGHTHOUSE', 'TOURS', 'closed (pirates)']];
const WALLS = {
  ivy: { w: 1.4, h: 2.4, top: true, mat: () => pic('w_ivy', 64, 128, g => { g.strokeStyle = '#3a6a2a'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { let x = rnd(10, 54), y = 0; g.beginPath(); g.moveTo(x, y); while (y < rnd(70, 125)) { y += 6; x += rnd(-4, 4); g.lineTo(x, y); g.fillStyle = pick(['#3a8a3a', '#4a9a40', '#2a7a30']); g.save(); g.translate(x, y); g.rotate(rnd(0, 7)); g.beginPath(); g.ellipse(4, 0, 6, 4, 0, 0, 7); g.fill(); g.restore(); } g.stroke(); } }) },
  poster: { w: 0.9, h: 1.15, mat: () => pic('w_wanted', 128, 160, g => {
    g.fillStyle = '#f0dca8'; g.fillRect(4, 4, 120, 152); g.strokeStyle = '#a8864a'; g.lineWidth = 4; g.strokeRect(6, 6, 116, 148);
    textBlock(g, ['WANTED'], 32, [24], '#6a2a10');
    g.fillStyle = '#8a8a92'; g.beginPath(); g.arc(64, 82, 24, 0, 7); g.fill(); [-1, 1].forEach(s => { g.beginPath(); g.arc(64 + s * 22, 62, 11, 0, 7); g.fill(); });
    g.fillStyle = '#111'; [-1, 1].forEach(s => { g.beginPath(); g.arc(64 + s * 9, 80, 3, 0, 7); g.fill(); }); g.fillStyle = '#c83a3a'; g.fillRect(40, 64, 48, 6);
    textBlock(g, ['CAPT. RATCHET', 'REWARD: 500 STUDS'], 124, [13, 11], '#3a2210');
  }) },
  notice: { w: 0.85, h: 0.7, mat: () => { const n = pick(NOTICES); return pic('w_note' + n[0], 128, 104, g => { g.fillStyle = '#fbf4e0'; g.fillRect(6, 6, 116, 92); g.fillStyle = '#c83a3a'; g.beginPath(); g.arc(64, 12, 5, 0, 7); g.fill(); textBlock(g, n, 42, [17, 15, 11]); }); } },
  window: { w: 1.1, h: 1.3, mat: () => pic('w_window', 96, 112, g => { g.fillStyle = '#5a3a20'; g.fillRect(8, 8, 80, 96); g.fillStyle = '#ffd88a'; g.fillRect(16, 16, 30, 38); g.fillRect(50, 16, 30, 38); g.fillRect(16, 58, 30, 38); g.fillRect(50, 58, 30, 38); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(18, 18, 8, 14); g.fillStyle = '#3a7a8a'; g.fillRect(0, 8, 10, 96); g.fillRect(86, 8, 10, 96); g.fillStyle = '#c86a3a'; g.fillRect(4, 100, 88, 10); g.fillStyle = '#ff6a8a'; for (let i = 0; i < 6; i++) blob(g, 12 + i * 14, 98, 5); }, { lit: false }) },
  moss: { w: 1.2, h: 1.8, top: true, mat: () => pic('w_moss', 64, 96, g => { for (let i = 0; i < 50; i++) { const y = Math.pow(Math.random(), 1.6) * 90; g.fillStyle = pick(['#4a7a3a', '#5a8a40', '#3a6a34']); blob(g, rnd(8, 56), y, rnd(3, 7), 0.8 - y / 120); } }) },
  chalk: { w: 1.1, h: 0.8, mat: () => pic('w_chalk', 128, 96, g => { g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 3; g.font = 'bold 26px sans-serif'; g.fillStyle = 'rgba(255,255,255,0.8)'; g.textAlign = 'center'; g.fillText('SQUAD!', 64, 40); [[30, 70], [52, 78], [76, 70], [98, 78]].forEach(p => { g.beginPath(); g.arc(p[0], p[1], 6, 0, 7); g.stroke(); [-1, 0, 1].forEach(k => { g.beginPath(); g.arc(p[0] + k * 6, p[1] - 9, 2.5, 0, 7); g.stroke(); }); }); }) },
  crack: { w: 1.2, h: 1.2, mat: () => DECALS.crack() },
  soot: { w: 1.2, h: 2, top: true, mat: () => pic('w_soot', 64, 96, g => { const gr = g.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, 'rgba(20,15,15,0.7)'); gr.addColorStop(1, 'rgba(20,15,15,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(32, 20, 26, 70, 0, 0, 7); g.fill(); }) },
  lavacrack: { w: 1.4, h: 1.6, mat: () => DECALS.lavacrack() },
  glowvine: { w: 1.3, h: 2.4, top: true, mat: () => pic('w_glowvine', 64, 128, g => { g.lineWidth = 2; for (let k = 0; k < 4; k++) { let x = rnd(10, 54), y = 0; g.strokeStyle = pick(['#3affc8', '#5ad8ff']); g.beginPath(); g.moveTo(x, y); while (y < rnd(60, 125)) { y += 6; x += rnd(-4, 4); g.lineTo(x, y); } g.stroke(); for (let i = 0; i < 4; i++) { g.fillStyle = '#d0fff0'; blob(g, x + rnd(-6, 6), rnd(10, y), 2.5); } } }, { glow: true }) },
  cobweb: { w: 1.3, h: 1.3, top: true, mat: () => pic('w_web', 128, 128, g => { g.strokeStyle = 'rgba(235,235,245,0.75)'; g.lineWidth = 1.5; for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 128, Math.sin(a) * 128); g.stroke(); } for (let r = 18; r < 128; r += 18) { g.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? g.quadraticCurveTo(Math.cos(a - 0.13) * r * 0.9, Math.sin(a - 0.13) * r * 0.9, x, y) : g.moveTo(x, y); } g.stroke(); } }) },
  mothBanner: { w: 1, h: 1.9, mat: () => pic('w_mothbanner', 64, 128, g => { g.fillStyle = '#4a2a6a'; g.beginPath(); g.moveTo(4, 0); g.lineTo(60, 0); g.lineTo(60, 112); g.lineTo(32, 126); g.lineTo(4, 112); g.fill(); g.fillStyle = '#d4a017'; g.fillRect(4, 0, 56, 6); g.fillStyle = '#e8c048'; [-1, 1].forEach(s => { g.beginPath(); g.ellipse(32 + s * 13, 50, 13, 18, s * 0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(32 + s * 10, 76, 8, 11, -s * 0.4, 0, 7); g.fill(); }); g.fillStyle = '#4a2a6a'; g.fillRect(29, 40, 6, 46); }, { side: T.DoubleSide }) },
  stained: { w: 1, h: 1.6, mat: () => pic('w_stained', 64, 112, g => { g.fillStyle = '#2a1a3a'; g.beginPath(); g.moveTo(6, 110); g.lineTo(6, 36); g.arc(32, 36, 26, PI, 0); g.lineTo(58, 110); g.fill(); const cols = ['#a04aff', '#ff4ad0', '#4ad8ff', '#ffd04a']; for (let y = 20; y < 106; y += 14) for (let x = 10; x < 56; x += 12) { g.fillStyle = pick(cols); if (Math.hypot(x + 5 - 32, y + 6 - 36) < 26 || y > 36) g.fillRect(x, y, 10, 12); } }, { lit: false }) }
};
// a little lantern on a bracket, sticking out of a wall
function sconce(x, y, z, nx, nz, color) {
  const p = grp(x, y, z, Math.atan2(nx, nz));
  add(p, box(0.08, 0.4, 0.08), '#2a2a2a', 0, 0, 0.02); add(p, box(0.06, 0.06, 0.4), '#2a2a2a', 0, 0.15, 0.2);
  add(p, cyl(0.1, 0.1, 0.22, 6), X.mat(color || '#ffd27a', 'glow'), 0, -0.02, 0.38); add(p, cone(0.13, 0.1, 6), '#2a2a2a', 0, 0.13, 0.38);
}

/* ---------- each island's look ---------- */
const THEMES = [
  { // 1. Whiskerwick: a harbour town at dusk
    edge: { barrels: 3, crates: 3, fishCrate: 2, sacks: 2, rope: 2, anchor: 1, flowers: 2, bench: 1, net: 1, lanternPost: 1, bucket: 1, signpost: 1, bush: 1 },
    small: { grass: 3, flowersSmall: 2, pebbles: 2 }, floor: ['puddle', 'cobble', 'leaves', 'crack', 'moss', 'leaves'],
    wall: ['ivy', 'poster', 'notice', 'window', 'moss', 'chalk', 'sconce', 'notice'], signs: ['HARBOUR', 'LIGHTHOUSE'], flags: ['#2a8a8a', '#f2c84b', '#c83a3a'],
    bg: 'harbour', particles: 'leaves'
  },
  { // 2. Skyport: docks in the sky, broad daylight
    edge: { crates: 3, barrels: 2, cargo: 2, propeller: 1, windsock: 1, flag: 2, rope: 2, cannon: 1, sacks: 2, signpost: 1, bucket: 1 },
    small: { pebbles: 2, grass: 1 }, floor: ['oil', 'crack', 'puddle', 'planks', 'oil'],
    wall: ['poster', 'notice', 'window', 'sconce', 'crack', 'chalk'], signs: ['DOCK 3', 'AIRSHIPS'], flags: ['#c83a3a', '#2a6ab8', '#f2c84b', '#ffffff'],
    bg: 'skyport', particles: 'wisps'
  },
  { // 3. Glimmerwood: a glowing mushroom forest
    edge: { mushrooms: 4, crystals: 2, fern: 3, logs: 1, stump: 1, bush: 1, rocks: 1 },
    small: { grass: 2, glowFlowers: 3, mushTiny: 3 }, floor: ['moss', 'glowmoss', 'leaves', 'petals', 'moss'],
    wall: ['ivy', 'glowvine', 'moss', 'glowvine'], glowCols: ['#3affc8', '#7a6aff', '#ff6ad0', '#5ad8ff'], crystal: ['#5ad8ff', '#8a7aff', '#3affc8'],
    bg: 'glimmer', particles: 'fireflies', lampColor: '#8affe0'
  },
  { // 4. Cinderpeak: a volcano mine
    edge: { lavaRock: 2, crystals: 2, mineCart: 1, anvil: 1, steamVent: 2, pickaxes: 1, barrels: 1, crates: 1, rocks: 2 },
    small: { pebbles: 3 }, floor: ['scorch', 'ash', 'crack', 'lavacrack', 'ash'], dark: true,
    wall: ['lavacrack', 'crack', 'sconce', 'soot', 'soot'], crystal: ['#ff8a2a', '#ffc84a', '#ff4a2a'], lampColor: '#ffa040',
    bg: 'volcano', particles: 'embers'
  },
  { // 5. Gloom Spire: the moth countess's tower
    edge: { candles: 3, mothStatue: 1, crystals: 2, books: 2, urn: 2, crates: 1, rocks: 1 },
    small: { pebbles: 2 }, floor: ['dust', 'crack', 'runes', 'dust'], flame: '#e080ff', urn: '#4a3a6a',
    wall: ['cobweb', 'mothBanner', 'stained', 'crack', 'sconce', 'cobweb'], crystal: ['#b06aff', '#ff6ad0', '#8a7aff'], lampColor: '#d890ff',
    bg: 'spire', particles: 'dust'
  }
];
function weighted(obj) { const list = []; Object.keys(obj).forEach(k => { for (let i = 0; i < obj[k]; i++) list.push(k); }); return list; }

/* ---------- where things may go ---------- */
function posOf(o) {
  if (!o) return null;
  if (typeof o.pos === 'function') return o.pos();
  if (o.pos && o.pos.isVector3) return o.pos;
  if (o.g && o.g.position) return o.g.position;
  if (o.mesh && o.mesh.position) return o.mesh.position;
  if (o.f && o.f.root) return o.f.root.position;
  if (o.x != null && o.z != null) return o;
  return null;
}
function hotspots() {
  const pts = [];
  const push = (list, r) => (list || []).forEach(o => { const p = posOf(o); if (p) pts.push({ x: p.x, z: p.z, r }); });
  push(W.levers, 2.6); push(W.targets, 2.6); push(W.rings, 3); push(W.doors, 3.2); push(W.artifacts, 2.4); push(W.cracks, 3.2); push(W.builds, 3.2);
  push(W.breakables, 1.5); push(W.pads, 2.2); push(Object.values(W.npcs), 2); push(W.studs, 0.75); push(W.enemies, 1.5);
  (W.eyes || []).forEach(e => pts.push({ x: e.x, z: e.z, r: (e.r || 2.5) + 1.5 }));
  (W.flames || []).forEach(f => pts.push({ x: (f.min.x + f.max.x) / 2, z: (f.min.y + f.max.y) / 2, r: Math.hypot(f.max.x - f.min.x, f.max.y - f.min.y) / 2 + 1.6 }));
  if (W.exit) pts.push({ x: W.exit.pos.x, z: W.exit.pos.z, r: 3.5 });
  (W.checkpoints || []).forEach(c => pts.push({ x: c.x || 0, z: c.z, r: 1.6 }));
  return pts;
}
function nearHot(hot, x, z, pad) { for (const h of hot) { const dx = h.x - x, dz = h.z - z, r = h.r + pad; if (dx * dx + dz * dz < r * r) return true; } return false; }
function blocked(x, top, z, r) {
  for (const s of W.solids) {
    if (!s.on || s.max.y <= top + 0.05 || s.min.y > top + 2.2) continue;
    if (x + r > s.min.x && x - r < s.max.x && z + r > s.min.z && z - r < s.max.z) return true;
  }
  return false;
}
function flatAt(x, z, top, r) {
  const ok = (px, pz) => Math.abs(W.groundAt(px, pz, top + 0.1) - top) < 0.04;
  return ok(x, z) && ok(x + r, z) && ok(x - r, z) && ok(x, z + r) && ok(x, z - r);
}
// the nearest tall wall within reach: returns {d, nx, nz} (n points away from the wall)
function wallNear(x, top, z, reach) {
  let best = null;
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dz]) => {
    for (let d = 0.4; d <= reach; d += 0.3) {
      const px = x + dx * d, pz = z + dz * d;
      // a wall or railing, or the edge of the island where the ground drops away
      const hit = W.solids.some(s => s.on && s.max.y > top + 0.6 && s.min.y < top + 0.5 && px > s.min.x && px < s.max.x && pz > s.min.z && pz < s.max.z) || W.groundAt(px, pz, top + 0.1) < top - 0.5;
      if (hit) { if (!best || d < best.d) best = { d, nx: -dx, nz: -dz }; break; }
    }
  });
  return best;
}
function floors() {
  const out = [];
  W.root.children.forEach(m => { const b = m.userData && m.userData.box; if (!b || !m.userData.solid || b.o.solid === false) return; if (b.o.cast === false && b.h <= 1.01 && b.w * b.d >= 10) out.push(b); });
  return out;
}

/* ---------- dressing a level ---------- */
D.dress = function (levelIdx, zones) {
  const th = THEMES[levelIdx === 'hub' ? 0 : levelIdx]; if (!th) return;
  // in the open hub each island borrows the look of the level its dock leads to
  const zoneTheme = b => { const z = (zones || []).find(z => Math.hypot(b.x - z.x, b.z - z.z) < z.r); return z ? THEMES[z.t] : th; };
  STATIC = new T.Group(); STATIC.name = 'decorStatic'; W.root.add(STATIC);
  const hot = hotspots();
  const decoPts = []; W.root.traverse(o => { if (o.isMesh && o.userData.deco) decoPts.push(o.position); });
  const placed = [];
  const free = (x, z, r) => placed.every(p => (p.x - x) ** 2 + (p.z - z) ** 2 > (p.r + r) ** 2);
  const fl = floors();
  const zStart = fl.reduce((m, b) => Math.max(m, b.z + b.d / 2), -Infinity);
  let zMin = Infinity, zMax = -Infinity, xMin = Infinity, xMax = -Infinity;
  fl.forEach(b => {
    const top = b.y + b.h, ft = zoneTheme(b), edgeList = weighted(ft.edge), smallList = weighted(ft.small);
    const narrow = Math.min(b.w, b.d) < 6; // bridges and walkways only get ground pictures
    zMin = Math.min(zMin, b.z - b.d / 2); zMax = Math.max(zMax, b.z + b.d / 2); xMin = Math.min(xMin, b.x - b.w / 2); xMax = Math.max(xMax, b.x + b.w / 2);
    for (let x = b.x - b.w / 2 + 0.6; x < b.x + b.w / 2 - 0.5; x += 1.1) {
      for (let z = b.z - b.d / 2 + 0.6; z < b.z + b.d / 2 - 0.5; z += 1.1) {
        const px = x + rnd(-0.35, 0.35), pz = z + rnd(-0.35, 0.35);
        const roll = Math.random();
        // ground pictures go anywhere, even on the path
        if (roll < 0.045 && flatAt(px, pz, top, 0.6) && !blocked(px, top, pz, 0.3)) {
          const d = add(grp(px, top + 0.012 + Math.random() * 0.004, pz, rnd(0, 7)), PLANE, DECALS[pick(ft.floor)](), 0, 0, 0);
          d.rotation.x = -PI / 2; const s = rnd(1.2, 2.6); d.scale.set(s, s, 1);
          continue;
        }
        if (narrow || (!zones && Math.abs(px) < 2.3)) continue; // keep the middle lane (and bridges) open
        const wall = wallNear(px, top, pz, 1.7);
        // nothing big against walls behind the camera, or right at the start where the camera sits
        if (wall && roll < 0.42 && (zones || (wall.nz >= 0 && pz < zStart - 3.5))) {
          const type = pick(edgeList), def = P[type];
          if (!def || !flatAt(px, pz, top, def.r * 0.7) || blocked(px, top, pz, def.r * 0.75) || nearHot(hot, px, pz, def.r) || !free(px, pz, def.r)) continue;
          const yaw = Math.atan2(wall.nx, wall.nz) + (def.wall ? 0 : rnd(-0.6, 0.6));
          def.make(grp(px, top, pz, yaw, 1, def.live), ft); placed.push({ x: px, z: pz, r: def.r });
        } else if (roll > 0.9 && smallList.length) {
          const type = pick(smallList), def = P[type];
          if (!flatAt(px, pz, top, 0.3) || blocked(px, top, pz, 0.3) || nearHot(hot, px, pz, 0.2) || !free(px, pz, 0.3)) continue;
          def.make(grp(px, top, pz, rnd(0, 7)), ft); placed.push({ x: px, z: pz, r: 0.35 });
        }
      }
    }
  });
  dressWalls(th, hot, decoPts);
  if (isFinite(zMin)) background(th, zMin, zMax, xMin, xMax);
  particles(th);
  merge(STATIC);
  W.root.remove(STATIC); STATIC = null;
};

// pictures and lanterns on the faces of tall walls that face somewhere you can walk
function dressWalls(th, hot, decoPts) {
  const used = [];
  const crackMeshes = new Set((W.cracks || []).map(c => c.mesh));
  W.root.children.slice().forEach(m => {
    const b = m.userData && m.userData.box; if (!b || !m.userData.solid || crackMeshes.has(m) || b.h < 2.4) return;
    const faces = [[1, 0, b.d], [-1, 0, b.d], [0, 1, b.w], [0, -1, b.w]];
    faces.forEach(([nx, nz, len]) => {
      if (len < 1.6) return;
      const fx = b.x + nx * b.w / 2, fz = b.z + nz * b.d / 2;
      for (let t = -len / 2 + 0.9; t < len / 2 - 0.7; t += rnd(2.2, 3.4)) {
        if (Math.random() > 0.5) continue;
        const x = fx + (nz ? t : 0) + nx * 0.03, z = fz + (nx ? t : 0) + nz * 0.03;
        const ox = x + nx * 0.7, oz = z + nz * 0.7;
        if (W.solids.some(s => s.on && ox > s.min.x && ox < s.max.x && oz > s.min.z && oz < s.max.z && s.max.y > b.y + 0.3 && s.min.y < b.y + 2)) continue;
        const g = W.groundAt(ox, oz, b.y + 0.3); if (!isFinite(g) || Math.abs(g - b.y) > 0.3) continue;
        if (nearHot(hot, x, z, 0.6) || used.some(u => (u.x - x) ** 2 + (u.z - z) ** 2 < 2.6)) continue;
        const kind = pick(th.wall);
        const yTop = b.y + b.h;
        if (decoPts.some(p => Math.abs(p.x - x) < 0.7 && Math.abs(p.z - z) < 0.7 && p.y > b.y + 1 && p.y < b.y + 3.4)) continue;
        used.push({ x, z });
        if (kind === 'sconce') { if (b.h >= 3) sconce(x, b.y + 2.3, z, nx, nz, th.lampColor); continue; }
        const def = WALLS[kind];
        const s = rnd(0.85, 1.15), h = def.h * s;
        let y = def.top ? yTop - h / 2 - 0.02 : b.y + rnd(1.3, Math.min(2.4, b.h - h / 2 - 0.2));
        if (def.top && b.h > 5.5) y = b.y + rnd(2.6, b.h - h / 2);
        const pl = add(grp(x, y, z, Math.atan2(nx, nz)), PLANE, def.mat(), 0, 0, 0); pl.scale.set(def.w * s * (kind === 'cobweb' && Math.random() < 0.5 ? -1 : 1), h, 1);
      }
    });
  });
}

/* ---------- far-off scenery ---------- */
function island(x, y, z, r, top) {
  const p = grp(x, y, z, rnd(0, 7));
  add(p, cyl(r, r * 0.2, r * 1.3, 9), STONE(), 0, -r * 0.65, 0);
  add(p, cyl(r * 1.02, r, r * 0.25, 9), top || '#4aa04a', 0, 0.06, 0);
  return p;
}
function cottage(p, x, z, s) {
  add(p, box(s, s * 0.8, s), pick(['#f4d8a8', '#a8d8e8', '#f0b0b0', '#f4e8c8']), x, s * 0.4 + 0.18, z);
  const roof = add(p, geo('roof', () => { const g = new T.ConeGeometry(0.75, 0.6, 4); g.rotateY(PI / 4); return g; }), pick(['#c83a3a', '#2a6ab8', '#2a8a6a']), x, s * 0.8 + 0.18 + s * 0.27, z); roof.scale.set(s, s, s);
}
function birds(cx, cy, cz, n) {
  const g = grp(cx, cy, cz, 0, 1, true);
  const wing = box(0.5, 0.03, 0.14);
  const flock = [];
  for (let i = 0; i < n; i++) { const b = new T.Group(); b.position.set(rnd(-2, 2), rnd(-0.6, 0.6), rnd(-2, 2)); g.add(b); [-1, 1].forEach(s => { const w = add(b, wing, '#2a2a3a', s * 0.24, 0, 0); w.userData.s = s; }); flock.push(b); }
  const r = rnd(6, 10), sp = rnd(0.15, 0.3) * (Math.random() < 0.5 ? -1 : 1), ph = rnd(0, 7);
  W.updaters.push(() => { const t = performance.now() / 1000; g.position.set(cx + Math.cos(t * sp + ph) * r, cy + Math.sin(t * 0.5) * 0.5, cz + Math.sin(t * sp + ph) * r); g.rotation.y = -t * sp - ph + (sp > 0 ? 0 : PI); flock.forEach((b, i) => b.children.forEach(w => { w.rotation.z = w.userData.s * Math.sin(t * 9 + i) * 0.6; })); });
}
function blimp(x, y, z, col, drift) {
  const p = grp(x, y, z, 0, rnd(0.6, 1.1), true);
  const bag = add(p, sph(1.6, 14), col, 0, 1.7, 0); bag.scale.set(0.9, 0.8, 2);
  add(p, box(0.9, 0.5, 2.2), PLANKS(), 0, 0, 0);
  [-0.5, 0.5].forEach(sx => add(p, cyl(0.03, 0.03, 1.2, 4), '#444', sx, 0.7, 0));
  const fin = add(p, box(0.06, 0.8, 0.7), col, 0, 1.8, -3); fin.rotation.x = 0.2;
  const ph = rnd(0, 7);
  W.updaters.push(dt => { p.position.z += drift * dt; p.position.y = y + Math.sin(performance.now() / 900 + ph) * 0.3; if (p.position.z < z - 60) p.position.z = z + 20; if (p.position.z > z + 60) p.position.z = z - 20; p.rotation.y = drift < 0 ? PI : 0; });
}
function bob(p, amt, spin) { const y = p.position.y, ph = rnd(0, 7); W.updaters.push(() => { const t = performance.now() / 1000; p.position.y = y + Math.sin(t * 0.6 + ph) * amt; if (spin) p.rotation.y += spin * 0.016; }); }
function background(th, zMin, zMax, xMin, xMax) {
  const side = () => (Math.random() < 0.5 ? -1 : 1);
  const span = zMax - zMin;
  const n = Math.max(6, Math.round(span / 9));
  for (let i = 0; i < n; i++) {
    const z = zMax - (i + Math.random()) * span / n, sd = side();
    const x = sd > 0 ? xMax + rnd(16, 38) : xMin - rnd(16, 38);
    const y = rnd(-7, 3), r = rnd(2.5, 5);
    if (th.bg === 'harbour') {
      const p = island(x, y, z, r); for (let k = 0; k < Math.floor(rnd(1, 4)); k++) cottage(p, rnd(-r, r) * 0.5, rnd(-r, r) * 0.5, rnd(0.8, 1.3));
      if (Math.random() < 0.3) { for (let k = 0; k < 4; k++) add(p, cyl(0.45 - k * 0.05, 0.5 - k * 0.05, 0.9, 10), k % 2 ? '#c83a3a' : '#f4f0e8', r * 0.3, 0.6 + k * 0.9, 0); add(p, cyl(0.3, 0.3, 0.4, 8), X.mat('#ffe27a', 'glow'), r * 0.3, 4.2, 0); }
      else add(p, cone(0.6, 1.8, 8), '#2a7a3a', -r * 0.4, 1, r * 0.3);
    } else if (th.bg === 'skyport') {
      const p = island(x, y, z, r, '#8a8a92'); add(p, box(r * 1.4, 0.2, 1.2), PLANKS(), r, 0.25, 0); for (let k = 0; k < 3; k++) add(p, cyl(0.08, 0.08, 1.6, 5), '#6a4a2a', r * 0.5 + k * r * 0.4, 0.9, 0.6);
      if (Math.random() < 0.6) cottage(p, -r * 0.3, 0, 1.2);
    } else if (th.bg === 'glimmer') {
      const p = island(x, y, z, r, '#2a6a5a');
      for (let k = 0; k < 3; k++) { const h = rnd(1.5, 4); add(p, cyl(0.15, 0.25, h, 6), '#e8e0c8', rnd(-r, r) * 0.5, h / 2, rnd(-r, r) * 0.5); const c = p.children[p.children.length - 1]; const cap = add(p, geo('bigcap', () => new T.SphereGeometry(1, 12, 6, 0, PI * 2, 0, PI / 2)), emis(pick(th.glowCols), 0.8), c.position.x, h, c.position.z); cap.scale.set(rnd(0.8, 1.4), 0.6, rnd(0.8, 1.4)); }
      const shard = grp(x + rnd(-6, 6), y + rnd(5, 9), z + rnd(-6, 6), 0, 1, true); add(shard, geo('cry', () => new T.OctahedronGeometry(0.2, 0)), emis(pick(th.crystal), 0.7), 0, 0, 0).scale.set(3, 7, 3); bob(shard, 0.6, 0.4);
    } else if (th.bg === 'volcano') {
      const h = rnd(8, 18), p = grp(x * 1.2, -6, z, 0);
      add(p, geo('volc', () => new T.CylinderGeometry(1.2, 6, 1, 10, 1, true)), DARKROCK(), 0, h / 2, 0).scale.y = h;
      add(p, cyl(1.2, 1.2, 0.2, 10), emis('#ff6a10', 1), 0, h, 0);
      if (Math.random() < 0.5) { let t = rnd(0, 1); const px = x * 1.2, py = h - 6; W.updaters.push(dt => { t -= dt; if (t <= 0) { t = rnd(0.25, 0.5); W.puff(new T.Vector3(px + rnd(-0.6, 0.6), py, z + rnd(-0.6, 0.6)), 0x5a4a48, rnd(2, 3.4), 3.5, new T.Vector3(rnd(-0.3, 0.3), rnd(1.5, 2.5), rnd(-0.3, 0.3))); } }); }
      const rock = grp(x, y + 4, z + rnd(-5, 5), rnd(0, 7), 1, true); add(rock, geo('lr', () => new T.DodecahedronGeometry(0.5, 1)), DARKROCK(), 0, 0, 0).scale.set(3, 1.6, 2.6); add(rock, sph(0.8, 8), emis('#ff6a10', 0.9), 0, -0.6, 0).scale.set(1.8, 0.5, 1.6); bob(rock, 0.5, 0.05);
    } else if (th.bg === 'spire') {
      const h = rnd(10, 22), p = grp(x * 1.15, -8, z, 0);
      add(p, cyl(1.1, 1.6, h, 8), '#2a2040', 0, h / 2, 0); add(p, cone(1.5, 4, 8), '#3a2a5a', 0, h + 2, 0);
      for (let k = 0; k < 4; k++) { const a = rnd(0, 7); add(p, box(0.35, 0.6, 0.1), X.mat(pick(['#d890ff', '#ffd27a']), 'glow'), Math.sin(a) * 1.25, rnd(h * 0.4, h * 0.95), Math.cos(a) * 1.25).rotation.y = a; }
    }
  }
  // the extras: birds, airships, a moon
  const zc = (zMin + zMax) / 2;
  if (th.bg === 'harbour' || th.bg === 'skyport') for (let i = 0; i < (th.bg === 'skyport' ? 4 : 3); i++) birds(rnd(-14, 14), rnd(9, 14), zMax - rnd(0, span), Math.floor(rnd(3, 6)));
  if (th.bg === 'harbour' || th.bg === 'skyport') for (let i = 0; i < (th.bg === 'skyport' ? 6 : 2); i++) blimp((Math.random() < 0.5 ? -1 : 1) * rnd(24, 40), rnd(4, 12), zMax - rnd(0, span), pick(['#e85a5a', '#f2c84b', '#5ab8e8', '#e8e0d0']), rnd(-1.5, 1.5));
  if (th.bg === 'spire' || th.bg === 'glimmer') { const m = grp(-30, 30, zMin - 30, 0, 1, true); const moon = add(m, sph(6, 20), X.mat(th.bg === 'spire' ? '#f0e0ff' : '#d0fff0', 'glow'), 0, 0, 0); moon.material.fog = false; }
  if (th.bg === 'spire') for (let i = 0; i < 4; i++) { const g = grp(0, 0, 0, 0, 1, true); const wm = MC.mothwing || null; const b = new T.Group(); g.add(b); [-1, 1].forEach(s => { const w = add(b, box(0.9, 0.02, 0.6), '#3a2a5a', s * 0.45, 0, 0); w.userData.s = s; }); const r = rnd(12, 20), cy = rnd(8, 14), cz = zMax - rnd(0, span), sp = rnd(0.08, 0.16), ph = rnd(0, 7); W.updaters.push(() => { const t = performance.now() / 1000; g.position.set(Math.cos(t * sp + ph) * r, cy + Math.sin(t) * 0.8, cz + Math.sin(t * sp + ph) * r * 0.5); g.rotation.y = -t * sp - ph; b.children.forEach(w => { w.rotation.z = w.userData.s * Math.sin(t * 5) * 0.5; }); }); }
  void zc;
}

/* ---------- drifting bits in the air around the heroes ---------- */
function particles(th) {
  const kinds = {
    leaves: { rate: 3, f: c => W.puff(c(rnd(-9, 9), rnd(3, 6), rnd(-12, 6)), pick([0xd8782a, 0xc84a2a, 0xe8b03a]), 0.18, 3, new T.Vector3(rnd(0.4, 1.2), -0.7, rnd(-0.4, 0.4))) },
    wisps: { rate: 1.5, f: c => W.puff(c(rnd(-12, 12), rnd(-2, 1), rnd(-14, 6)), 0xffffff, rnd(1.2, 2), 3, new T.Vector3(rnd(0.4, 1), 0.1, 0)) },
    fireflies: { rate: 6, f: c => W.puff(c(rnd(-9, 9), rnd(0.4, 3), rnd(-12, 5)), pick([0xc8ff6a, 0x8affe0, 0xfff27a]), 0.14, rnd(1.5, 2.6), new T.Vector3(rnd(-0.5, 0.5), rnd(-0.2, 0.4), rnd(-0.5, 0.5)), true) },
    embers: { rate: 7, f: c => W.puff(c(rnd(-9, 9), rnd(-1, 1), rnd(-12, 5)), pick([0xff7a20, 0xffb040, 0xff4a10]), 0.12, rnd(1.5, 2.5), new T.Vector3(rnd(-0.4, 0.4), rnd(1.2, 2.4), rnd(-0.4, 0.4)), true) },
    dust: { rate: 4, f: c => W.puff(c(rnd(-9, 9), rnd(0.5, 4), rnd(-12, 5)), pick([0xc8a0ff, 0xffffff, 0xe080ff]), 0.09, rnd(2, 3.5), new T.Vector3(rnd(-0.2, 0.2), rnd(-0.1, 0.2), rnd(-0.2, 0.2)), true) }
  };
  const k = kinds[th.particles]; if (!k) return;
  let acc = 0;
  W.updaters.push((dt, a) => {
    if (!a || !a.pos || W.fx.length > 140) return;
    acc += dt * k.rate;
    while (acc > 1) { acc--; k.f((x, y, z) => new T.Vector3(a.pos.x + x, a.pos.y + y, a.pos.z + z)); }
  });
}

/* ---------- merge the still props into one mesh per material ---------- */
function merge(root) {
  root.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(W.root.matrixWorld).invert();
  const buckets = new Map();
  root.traverse(o => {
    if (!o.isMesh || Array.isArray(o.material)) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (o.matrixWorld.determinant() < 0) { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; } const nr = g.attributes.normal.array; for (let i = 0; i < nr.length; i += 9) for (let k = 0; k < 3; k++) { const t = nr[i + 3 + k]; nr[i + 3 + k] = nr[i + 6 + k]; nr[i + 6 + k] = t; } const uv = g.attributes.uv && g.attributes.uv.array; if (uv) for (let i = 0; i < uv.length; i += 6) for (let k = 0; k < 2; k++) { const t = uv[i + 2 + k]; uv[i + 2 + k] = uv[i + 4 + k]; uv[i + 4 + k] = t; } }
    const b = buckets.get(o.material) || []; b.push(g); buckets.set(o.material, b);
  });
  buckets.forEach((list, mat) => {
    let n = 0; list.forEach(g => { n += g.attributes.position.count; });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    let o = 0;
    list.forEach(g => {
      const c = g.attributes.position.count;
      pos.set(g.attributes.position.array, o * 3);
      if (g.attributes.normal) nor.set(g.attributes.normal.array, o * 3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
      o += c; g.dispose();
    });
    const mg = new T.BufferGeometry();
    mg.setAttribute('position', new T.BufferAttribute(pos, 3)); mg.setAttribute('normal', new T.BufferAttribute(nor, 3)); mg.setAttribute('uv', new T.BufferAttribute(uv, 2));
    mg.computeBoundingSphere();
    const m = new T.Mesh(mg, mat); m.receiveShadow = !mat.transparent; m.castShadow = false; m.userData.decorMerged = true;
    if (mat.transparent) m.renderOrder = 1;
    W.root.add(m);
  });
}
})(window.XB);

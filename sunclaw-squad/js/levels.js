/* Sunclaw Squad: the five story levels and all the cutscenes.
   An original story: the Sunclaw Squad, cat keepers of the lighthouses of the Drift (a sky full of floating islands),
   chase Captain Ratchet's sky-pirates and the light-hogging moth Countess Nocturna to win back the five Sunstones
   that keep the islands lit and floating. Each level runs from z = +6 toward negative z. */
(function (X) {
'use strict';
const T = THREE;
const PI = Math.PI;
X.LEVELS = [];
const L = X.LEVELS;

/* ---------- lighting ---------- */
const DUSK = { sky: '#f0a878', fog: '#e8b898', fogNear: 35, fogFar: 100, hemi: 0.95, hemiSky: '#ffe0c8', hemiGround: '#6a5a6a', sun: '#ffd0a0', sunI: 1.1 };
const NIGHT = { sky: '#1a2050', fog: '#202a5a', fogNear: 28, fogFar: 85, hemi: 0.85, hemiSky: '#b8c4ff', hemiGround: '#3a3040', sun: '#c8d0ff', sunI: 0.8 };
const DAY = { sky: '#8cc8f8', fog: '#d8ecfa', fogNear: 40, fogFar: 110, hemi: 1.0, hemiSky: '#ffffff', hemiGround: '#8a8a9a', sun: '#fff4e0', sunI: 1.2 };
const GLIMMER = { sky: '#0e2a34', fog: '#123844', fogNear: 22, fogFar: 70, hemi: 0.8, hemiSky: '#8affe0', hemiGround: '#2a2a4a', sun: '#b0ffe8', sunI: 0.6 };
const VOLCANO = { sky: '#3a1410', fog: '#5a2214', fogNear: 25, fogFar: 80, hemi: 0.9, hemiSky: '#ffb080', hemiGround: '#4a1a10', sun: '#ff9a60', sunI: 1.0 };
const SPIRE = { sky: '#1a1030', fog: '#24183e', fogNear: 25, fogFar: 80, hemi: 0.8, hemiSky: '#d0b0ff', hemiGround: '#2a2040', sun: '#d8c0ff', sunI: 0.75 };
const CONTROLS = 'Move: <b>WASD</b> / left stick &middot; Jump: <b>Space</b> / <b>A</b> (twice to double jump) &middot; Hit: <b>F</b> / <b>X</b> &middot; Power: <b>E</b> / <b>B</b> &middot; Switch hero: <b>Q</b> / <b>Y</b> &middot; Camera: <b>Z</b> <b>C</b> / right stick';

/* ---------- shared builders ---------- */
const PAINT = ['#f4d8a8', '#a8d8e8', '#f0b0b0', '#c8e8a8', '#f4e8c8', '#d8c0f0', '#f8c890'];
const ROOFS = ['#c83a3a', '#2a6ab8', '#2a8a6a', '#c8862a'];
// a row of seaside cottages along one side; side = -1 (left) or 1 (right); x = distance of the cottage centre
function cottages(W, z1, z2, side, x) {
  x = x || 11; const w = 6, face = side * (x - w / 2) - side * 0.05;
  let z = z1;
  while (z > z2 + 0.5) {
    const len = Math.min(z - z2, 6 + Math.floor(Math.random() * 4)), zc = z - len / 2, h = 5 + Math.floor(Math.random() * 3);
    W.box(side * x, 0, zc, w, h, len, X.pick(PAINT));
    W.box(side * x, h, zc, w + 0.6, 0.6, len + 0.3, X.pick(ROOFS), { solid: false });
    W.box(side * x, h + 0.6, zc, w * 0.6, 0.6, len + 0.3, X.pick(ROOFS), { solid: false });
    for (let k = zc - len / 2 + 1.5; k < zc + len / 2 - 1; k += 3) {
      W.deco(new T.BoxGeometry(0.08, 1.1, 0.9), Math.random() < 0.6 ? '#ffd27a' : '#3a4a6a', face, 3, k, 'glow');
      W.deco(new T.BoxGeometry(0.1, 0.12, 1.1), '#ffffff', face, 2.4, k);
    }
    z -= len;
  }
}
function walls(W, z1, z2, h, color, x) {
  x = x || 7.5; const d = Math.abs(z1 - z2), zc = (z1 + z2) / 2;
  W.box(-x, 0, zc, 1, h, d, color); W.box(x, 0, zc, 1, h, d, color);
}
function endWall(W, z, h, color, w) { W.box(0, 0, z, w || 16, h, 1, color); }
// low railings along both sides of a floating dock or bridge (the clouds are below!)
function rails(W, z1, z2, x, color) {
  x = x || 7.8; const d = Math.abs(z1 - z2), zc = (z1 + z2) / 2;
  [-1, 1].forEach(s => {
    W.box(s * x, 0, zc, 0.4, 1, d, color || '#8a5a2a');
    for (let z = z1 - 0.5; z > z2; z -= 2) W.deco(new T.CylinderGeometry(0.12, 0.12, 1.3, 6), '#6a4020', s * x, 0.65, z);
  });
}
// a wall across the path with a door in the middle
function gateWall(W, z, h, color, id, o) {
  o = o || {};
  const hw = o.hw || 7.5, dw = o.dw || 4, dh = o.dh || 4;
  const side = hw - dw / 2;
  W.box(-hw + side / 2, 0, z, side, h, 1, color); W.box(hw - side / 2, 0, z, side, h, 1, color);
  if (h > dh) W.box(0, dh, z, dw, h - dh, 1, color);
  return W.door(id, 0, z, dw, dh, { d: 1, style: o.style || 'gate', color: o.doorColor, needs: o.needs });
}
/* ---------- textured "seas" below the islands, so nothing down there reads as a flat sheet of colour ---------- */
// every texture tiles: each blob is drawn again across the edges it overlaps
function tiled(g, n, x, y, r, f) { for (let dx = -n; dx <= n; dx += n) for (let dy = -n; dy <= n; dy += n) if (x + dx > -r && x + dx < n + r && y + dy > -r && y + dy < n + r) f(x + dx, y + dy); }
function studGrid(g, n, k, dark, light) {
  const c = n / k;
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) {
    const x = (i + 0.5) * c, y = (j + 0.5) * c;
    g.fillStyle = dark; g.beginPath(); g.arc(x + c * 0.06, y + c * 0.08, c * 0.3, 0, PI * 2); g.fill();
    g.fillStyle = light; g.beginPath(); g.arc(x, y, c * 0.28, 0, PI * 2); g.fill();
  }
}
const SEA = {};
function seaTex(kind) {
  if (SEA[kind]) return SEA[kind];
  const n = 256, rnd = X.rnd;
  const t = X.canvasTex(n, n, g => {
    if (kind === 'cloud') {
      g.fillStyle = '#aebedc'; g.fillRect(0, 0, n, n);
      for (let i = 0; i < 46; i++) {
        const x = rnd(0, n), y = rnd(0, n), r = rnd(14, 34);
        tiled(g, n, x, y, r + 8, (a, b) => {
          g.fillStyle = 'rgba(100,120,170,0.5)'; g.beginPath(); g.arc(a + 5, b + 7, r, 0, PI * 2); g.fill();
          const gr = g.createRadialGradient(a - r * 0.35, b - r * 0.35, 2, a, b, r);
          gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, '#eaeff9'); gr.addColorStop(1, '#c4d0e8');
          g.fillStyle = gr; g.beginPath(); g.arc(a, b, r, 0, PI * 2); g.fill();
        });
      }
    } else if (kind === 'glim') {
      // a dark glowing bog of studded plates with spores and wisps of light
      g.fillStyle = '#0a2226'; g.fillRect(0, 0, n, n);
      g.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = 0; i <= 4; i++) { g.fillRect(i * 64 - 1, 0, 2, n); g.fillRect(0, i * 64 - 1, n, 2); }
      studGrid(g, n, 8, 'rgba(0,0,0,0.45)', '#123a3c');
      for (let i = 0; i < 10; i++) {
        const x = rnd(0, n), y = rnd(0, n), r = rnd(18, 40), c = X.pick(['58,255,200', '122,106,255', '255,106,208', '90,216,255']);
        tiled(g, n, x, y, r, (a, b) => { const gr = g.createRadialGradient(a, b, 0, a, b, r); gr.addColorStop(0, 'rgba(' + c + ',0.45)'); gr.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = gr; g.fillRect(a - r, b - r, r * 2, r * 2); });
      }
      for (let i = 0; i < 70; i++) { const x = rnd(0, n), y = rnd(0, n); g.fillStyle = X.pick(['#8affe0', '#c8ff6a', '#ff9ae0', '#9ad8ff']); g.globalAlpha = rnd(0.5, 1); g.beginPath(); g.arc(x, y, rnd(1, 2.6), 0, PI * 2); g.fill(); }
      g.globalAlpha = 1;
    } else if (kind === 'lava') {
      // bright molten rock under dark cooling crust plates
      const gr = g.createLinearGradient(0, 0, n, n); gr.addColorStop(0, '#ff7a10'); gr.addColorStop(0.5, '#ffb030'); gr.addColorStop(1, '#ff7a10');
      g.fillStyle = gr; g.fillRect(0, 0, n, n);
      for (let i = 0; i < 26; i++) { const x = rnd(0, n), y = rnd(0, n), r = rnd(6, 16); tiled(g, n, x, y, r, (a, b) => { g.fillStyle = 'rgba(255,240,140,0.6)'; g.beginPath(); g.arc(a, b, r, 0, PI * 2); g.fill(); }); }
      for (let i = 0; i < 22; i++) {
        const x = rnd(0, n), y = rnd(0, n), r = rnd(14, 30), k = Math.floor(rnd(5, 8)), pts = [];
        for (let j = 0; j < k; j++) { const a = j / k * PI * 2, rr = r * rnd(0.65, 1); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
        tiled(g, n, x, y, r, (a, b) => {
          g.fillStyle = '#5a1a08'; g.beginPath(); pts.forEach((p, j) => (j ? g.lineTo : g.moveTo).call(g, a + p[0], b + p[1])); g.closePath(); g.fill();
          g.fillStyle = '#2a0e06'; g.beginPath(); pts.forEach((p, j) => (j ? g.lineTo : g.moveTo).call(g, a + p[0] * 0.8, b + p[1] * 0.8)); g.closePath(); g.fill();
        });
      }
    } else if (kind === 'water') {
      // a see-through studded plate over glowing water, with ripples
      g.fillStyle = '#1aa898'; g.fillRect(0, 0, n, n);
      for (let i = 0; i < 8; i++) { const x = rnd(0, n), y = rnd(0, n), r = rnd(30, 60); tiled(g, n, x, y, r, (a, b) => { const gr = g.createRadialGradient(a, b, 0, a, b, r); gr.addColorStop(0, 'rgba(120,255,230,0.5)'); gr.addColorStop(1, 'rgba(120,255,230,0)'); g.fillStyle = gr; g.fillRect(a - r, b - r, r * 2, r * 2); }); }
      studGrid(g, n, 8, 'rgba(0,60,60,0.35)', 'rgba(150,255,235,0.45)');
      g.strokeStyle = 'rgba(230,255,250,0.7)'; g.lineWidth = 2;
      for (let i = 0; i < 14; i++) { const x = rnd(0, n), y = rnd(0, n), r = rnd(8, 22); tiled(g, n, x, y, r, (a, b) => { g.beginPath(); g.arc(a, b, r, PI * 1.1, PI * 1.6); g.stroke(); }); }
    }
  });
  // unlit, so bright daylight can't wash the clouds out to plain white
  const m = new T.MeshBasicMaterial({ map: t });
  return (SEA[kind] = { tex: t, mat: m, speed: { cloud: [0.006, 0.002], glim: [0.004, 0.003], lava: [0.01, 0.006], water: [0.03, 0.02] }[kind] });
}
// the textures drift slowly; one ticker per level moves them all
function seaTick(dt) { for (const k in SEA) { const s = SEA[k]; s.tex.offset.x = (s.tex.offset.x + dt * s.speed[0]) % 1; s.tex.offset.y = (s.tex.offset.y + dt * s.speed[1]) % 1; } }
// a flat sheet of a sea texture, tiled every `tile` units
function seaSheet(W, kind, w, d, x, y, z, tile) {
  const geo = new T.PlaneGeometry(w, d), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * d / tile);
  const m = new T.Mesh(geo, seaTex(kind).mat); m.rotation.x = -PI / 2; m.position.set(x, y, z); m.receiveShadow = kind === 'cloud';
  W.root.add(m);
  if (!W.updaters.includes(seaTick)) W.updaters.push(seaTick);
  return m;
}
// a lumpy shape wearing a sea texture (cloud puffs, lava crust boulders)
function seaLump(W, kind, geo, x, y, z) { const m = new T.Mesh(geo, seaTex(kind).mat); m.position.set(x, y, z); W.root.add(m); return m; }
// a stud-topped brick, for things that float in the seas
function brick(W, x, y, z, w, h, d, color) { const m = new T.Mesh(X.brickGeo(w, h, d), X.brickMats(color)); m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; W.root.add(m); return m; }
// the sea far below the islands (no collision: you fall right through it). It is clouds, except in the
// Glimmerwood, where it is a dark glowing bog with little mushroom bricks sticking out of it.
function clouds(W, z, d) {
  if (W.sea === 'glim') {
    seaSheet(W, 'glim', 90, d, 0, -5, z, 12);
    for (let i = 0; i < d / 4; i++) {
      const x = X.rnd(-30, 30), zz = z - d / 2 + i * 4 + X.rnd(-1.5, 1.5); if (Math.abs(x) < 9) continue;
      const h = X.rnd(0.6, 1.8), s = X.rnd(1, 2.4);
      brick(W, x, -5.2, zz, s, h, s, X.pick(['#1a3a34', '#2a4a3a', '#24403a']));
      const cap = W.deco(new T.SphereGeometry(s * 0.45, 12, 6, 0, PI * 2, 0, PI / 2), X.pick(['#3affc8', '#7a6aff', '#ff6ad0', '#5ad8ff']), x, -5.2 + h + 0.5, zz, 'glow');
      W.deco(new T.CylinderGeometry(0.1, 0.14, 0.6, 6), '#e8e0c8', x, -5.2 + h + 0.25, zz); cap.castShadow = false;
    }
    return;
  }
  seaSheet(W, 'cloud', 90, d, 0, -5, z, 14);
  for (let i = 0; i < d / 5; i++) {
    const c = seaLump(W, 'cloud', new T.SphereGeometry(X.rnd(1.5, 3), 12, 8), X.rnd(-30, 30), -4.6, z - d / 2 + i * 5 + X.rnd(-2, 2)); c.scale.y = 0.45;
  }
}
// molten lava far below the edges of the volcano paths, with crusty boulders floating in it
function lava(W, z, d) {
  seaSheet(W, 'lava', 90, d, 0, -4, z, 10);
  for (let i = 0; i < d / 5; i++) {
    const x = X.rnd(-32, 32); if (Math.abs(x) < 10) continue;
    const r = seaLump(W, 'lava', new T.DodecahedronGeometry(X.rnd(0.8, 2), 0), x, -4, z - d / 2 + i * 5 + X.rnd(-2, 2));
    r.material = X.mat('#3a1a12', 'crack'); r.scale.y = 0.5; r.rotation.y = X.rnd(0, 6);
  }
}
// a floating island seen in the distance
function farIsland(W, x, y, z, r) {
  W.deco(new T.CylinderGeometry(r, r * 0.25, r * 1.1, 9), '#7a6a5a', x, y, z);
  W.deco(new T.CylinderGeometry(r, r, 0.6, 9), '#4aa04a', x, y + r * 0.55 + 0.25, z);
  W.deco(new T.ConeGeometry(r * 0.2, r * 0.7, 8), '#2a7a3a', x + r * 0.3, y + r * 0.95, z);
}
// a giant glowing mushroom
function mushroom(W, x, z, h, color) {
  h = h || 3;
  W.deco(new T.CylinderGeometry(0.25, 0.35, h, 8), '#e8e0c8', x, h / 2, z);
  const c = W.deco(new T.SphereGeometry(1.2, 14, 8, 0, PI * 2, 0, PI / 2), color || X.pick(['#3affc8', '#7a6aff', '#ff6ad0', '#5ad8ff']), x, h - 0.1, z, 'glow');
  c.scale.set(1, 0.7, 1);
}
function airship(W, x, z, color) {
  const hull = W.deco(new T.CylinderGeometry(1.4, 1.4, 7, 12), color || '#8a5a2a', x, 2, z); hull.rotation.x = PI / 2; hull.scale.x = 0.8;
  const bag = W.deco(new T.SphereGeometry(2.2, 16, 10), X.pick(['#e85a5a', '#f2c84b', '#5ab8e8', '#e8e0d0']), x, 6.2, z); bag.scale.set(1, 0.8, 2.1);
  W.deco(new T.CylinderGeometry(0.05, 0.05, 3, 4), '#555', x - 0.8, 4.2, z); W.deco(new T.CylinderGeometry(0.05, 0.05, 3, 4), '#555', x + 0.8, 4.2, z);
}
function crates(W, list) { list.forEach(p => W.breakable(p[2] || 'crate', p[0], p[1])); }
function hideWhenGot(W, hint, art) { W.updaters.push(() => { if (art.got && hint.on) hint.hide(); }); }
// a lever on top of a tall block: only Ziggy can bounce up to it
function ledgeLever(W, x, z, id, color) {
  W.box(x, 0, z, 2.4, 4.2, 2.4, color || '#8a8a92');
  W.lever(x, z, id, { y: 4.2 });
  const h = W.hintIcon(x, 5.8, z + 1.4, 'ziggy'); W.on(id, () => h.hide());
}
// a hidden Golden Yarn Ball, guarded by one hero's puzzle.
// kind: ledge (Ziggy), crack (Granny), fire (Ember), ring (Goldie), target (Tansy), eye (Inkwell)
let secN = 0;
function secret(W, kind, x, z, idx, color) {
  const id = 'secret' + (secN++);
  if (kind === 'ledge') {
    W.box(x, 0, z, 2.4, 4.2, 2.4, color || '#8a8a92');
    const a = W.artifact(x, 4.2, z, idx); hideWhenGot(W, W.hintIcon(x, 5.8, z + 1.4, 'ziggy'), a); return a;
  }
  if (kind === 'eye') { W.eye(x, z, 2.4, { back: [x, z + 4] }); return W.artifact(x, 0, z, idx); }
  // a little brick hut with the yarn inside; its open front (+z side) holds the puzzle
  const c = color || '#b8a888';
  W.box(x - 1.6, 0, z, 0.4, 3.6, 3.6, c); W.box(x + 1.6, 0, z, 0.4, 3.6, 3.6, c); W.box(x, 0, z - 1.6, 3.6, 3.6, 0.4, c);
  W.box(x, 3.6, z, 4, 0.4, 4, '#c83a3a');
  const a = W.artifact(x, 0, z, idx);
  if (kind === 'crack') W.cracked(x, 0, z + 1.6, 2.8, 3.6, 0.4, { value: 500 });
  else if (kind === 'fire') { W.box(x, 3, z + 1.6, 2.8, 0.6, 0.4, c); W.flame(x - 1.8, z + 1.9, x + 1.8, z + 4.6, { back: [x, z + 6] }); }
  else {
    W.box(x, 3, z + 1.6, 2.8, 0.6, 0.4, c);
    W.door(id, x, z + 1.6, 2.8, 3, { d: 0.4, style: 'gate' });
    if (kind === 'ring') W.ring(x, 3.3, z + 1.95, id); else W.target(x, 3.3, z + 1.95, id);
  }
  return a;
}
// a gap in the floor that Wren can sail across; a lever on the far side drops a plank for everyone else
function glideGap(W, zA, zB, lever, id) {
  const d = Math.abs(zA - zB);
  clouds(W, (zA + zB) / 2, d + 30);
  for (let i = 0; i < 9; i++) W.stud(0, 1.4 + Math.sin(i / 8 * PI) * 1.4, zA - 1 - i * (d - 2) / 8, i === 4 ? 100 : 10);
  const h = W.hintIcon(0, 2.6, zA + 1.5, 'wren');
  W.lever(lever[0], lever[1], id);
  W.on(id, () => { h.hide(); W.popIn(() => W.box(0, -0.6, (zA + zB) / 2, 4, 0.6, d + 0.3, '#a8743a')); });
}
// an optional side route: it leaves the main path through an opening in the wall (or railing) at z1, runs outside
// along a narrow ledge, and comes back in at z2. Side routes always stay between two gates, so they never skip a
// puzzle. They hold a stud trail, crates, a pirate or two, and a tall perch with a blue stud (bounce pad or Ziggy).
// o: side (-1 left, 1 right), edge = |x| where the main floor ends, wall = [inner, outer] |x| of the wall,
//    z1 > z2, color, stones (break the middle into stepping stones), enemy, hint
function sideRoute(W, o) {
  const s = o.side, out = o.wall[1], w = 4.5, xc = s * (out + w / 2), col = o.color;
  [o.z1, o.z2].forEach(z => {
    W.cut(s * (o.wall[0] + 0.02), z + 1.6, s * (out + 0.4), z - 1.6);
    if (out > o.edge + 0.02) W.slab(s * o.edge, z + 1.6, s * out, z - 1.6, 0, col, 0.6);
    // a little arch of posts so the way out is easy to spot
    [1.75, -1.75].forEach(dz => { W.deco(new T.CylinderGeometry(0.12, 0.14, 2.6, 8), '#d4a017', s * (o.wall[0] + 0.1), 1.3, z + dz); W.deco(new T.SphereGeometry(0.2, 10, 8), '#ffe27a', s * (o.wall[0] + 0.1), 2.75, z + dz, 'glow'); });
  });
  const a = o.z1 + 1.6, b = o.z2 - 1.6;
  if (o.stones) {
    W.slab(s * out, a, s * (out + w), o.z1 - 2.6, 0, col, 0.6);
    W.slab(s * out, o.z2 + 2.6, s * (out + w), b, 0, col, 0.6);
    for (let z = o.z1 - 2.6 - 1.2; z > o.z2 + 2.6 + 0.6; z -= 3.4) W.slab(s * (out + 0.4), z, s * (out + w - 0.4), Math.max(z - 2.2, o.z2 + 2.6 + 1.2), 0, col, 0.6);
  } else W.slab(s * out, a, s * (out + w), b, 0, col, 0.6);
  const zm = (o.z1 + o.z2) / 2;
  W.studLine(xc, o.z1 - 1, xc, o.z2 + 1, Math.max(5, Math.round((o.z1 - o.z2) / 2)), 0, 20);
  W.box(s * (out + w + 1.2), -0.6, zm, 2.4, 4.8, 2.4, col);
  W.stud(s * (out + w + 1.2), 4.9, zm, 1000);
  W.bounce(xc, zm);
  W.breakable(o.crate || 'crate', s * (out + w - 0.7), zm + 3.2); W.breakable(o.crate || 'barrel', s * (out + w - 0.7), zm - 3.2);
  if (o.enemy) W.enemy(o.enemy, xc, zm - 2);
  W.hintZone(o.z1 + 2.5, o.hint || 'A side path! It loops around outside and comes back in. Explore it for bonus studs.', o.z1 - 3);
}
// a narrow lane between two walls watched by moth lookout lamps; the lever past them opens the gate after
function lookouts(W, z1, z2, id, o) {
  o = o || {};
  const hw = o.hw || 7.5, zc = (z1 + z2) / 2, d = Math.abs(z1 - z2), hd = hw - 2;
  W.box(-2 - hd / 2, 0, zc, hd, 6, d, o.hedge || '#3a5a5a'); W.box(2 + hd / 2, 0, zc, hd, 6, d, o.hedge || '#3a5a5a');
  [0.18, 0.5, 0.82].forEach((t, i) => W.eye(0, z1 - d * t, 2.6, { back: [0, z1 + 2], id, noHint: i > 0 }));
  W.studLine(0, z1 - 1, 0, z2 + 1, 7, 0, 100);
  W.lever(1.2, z2 - 2.5, id);
  gateWall(W, z2 - 5.5, 6, o.wall || '#5a5a6a', id, { style: 'wall', doorColor: '#4a3a6a', hw });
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
// a glowing Sunstone on a little stand
function sunstone(W, x, y, z) {
  W.deco(new T.CylinderGeometry(0.5, 0.6, 0.6, 10), '#d4a017', x, y + 0.3, z);
  const s = W.deco(new T.OctahedronGeometry(0.55), '#ffe27a', x, y + 1.3, z, 'glow');
  const l = new T.PointLight(0xffd060, 1.4, 9); l.position.set(x, y + 1.4, z); W.root.add(l);
  W.updaters.push(dt => { s.rotation.y += dt * 2; s.position.y = y + 1.3 + Math.sin(performance.now() / 400) * 0.12; });
  return s;
}

/* =========================== 1. LIGHTS OUT IN WHISKERWICK =========================== */
L.push({
  name: 'Lights Out in Whiskerwick', place: 'Whiskerwick harbour and Lantern Rock', party: ['goldie', 'tansy', 'butterbean', 'ziggy'], startParty: ['goldie', 'tansy'], joins: ['butterbean', 'ziggy'],
  artifacts: ['A Squeaky Fish Toy', 'The Mayor\'s Spare Monocle', 'Barnaby\'s Lost Slipper'],
  goal: 'Sky-pirates are raiding the harbour! Chase them off.',
  intro: [
    { narr: 'High above a sea of clouds floats the Drift: a hundred little islands, kept bright and afloat by five magic Sunstones.' },
    { narr: 'Guarding them are the bravest, boldest, fuzziest heroes in the sky...' },
    { who: 'goldie', text: 'The SUNCLAW SQUAD! *strikes a heroic pose*' },
    { who: 'tansy', text: 'Goldie, there are only two of us here.' },
    { who: 'goldie', text: 'The Sunclaw... Duo! Still counts. *strikes a slightly smaller pose*' }
  ],
  outro: [
    { narr: 'High above Whiskerwick, a pirate airship sails away with the Sunstone of Lantern Rock.' },
    { who: 'barnaby', text: 'Without its Sunstone, our island will sink. Very slowly. About one whisker a week.' },
    { who: 'goldie', text: 'Then there\'s no time to lose! To Skyport, Squad!' },
    { who: 'ziggy', text: 'ZOOM! WHOOSH! ...Are we walking? We\'re walking. Okay. Stomp stomp stomp.' }
  ],
  build(W, G) {
    W.killY = -6;
    // ============ Whiskerwick harbour street ============
    W.slab(-8, 6, 8, -24, 0, '#c8b8a0');
    endWall(W, 6.5, 1.2, '#8a8a92', 18);
    cottages(W, 6, -24, -1); cottages(W, 6, -24, 1);
    W.rug(0, -9, 3, 28, '#a8988a', '#b8a890');
    crates(W, [[-6.5, 3, 'barrel'], [6.5, 1, 'crate'], [-6.5, -4, 'basket'], [6.6, -12, 'barrel'], [-6.6, -18, 'crate'], [6.4, -20, 'basket']]);
    W.breakable('stall', -6.2, -8, { rot: PI / 2, color: '#2a8a8a' }); W.breakable('stall', 6.2, -15, { rot: -PI / 2, color: '#f2c84b' });
    [2, -10, -20].forEach(z => { W.lampPost(-7.2, z); W.lampPost(7.2, z); });
    W.studLine(0, 3, 0, -6, 6); W.studRing(0, -12, 3, 12);
    W.hintZone(4, CONTROLS, -20);
    secret(W, 'eye', -5.5, -21, 0);
    W.npc('mayor', -1.3, 0, -4, 0); W.npc('barnaby', 1.3, 0, -4.3, -0.2);
    W.cineZone({ z: 2, zMin: -6, lines: [
      { who: 'mayor', text: 'Sunclaw Squad! Thank goodness! Something TERRIBLE is happening!' },
      { who: 'goldie', text: 'Don\'t worry, Mayor Fluffington. What is it? A storm? A monster? A monster in a storm?' },
      { who: 'mayor', text: 'Worse. Pirates. In my harbour. Touching my lovely, lovely fish stalls.' },
      { who: 'barnaby', text: 'They\'re after the Sunstone in my lighthouse, I\'ll bet. Back in my day, pirates at least knocked first. Zzz...' },
      { who: 'tansy', text: 'He fell asleep standing up again.' },
      { who: 'barnaby', text: '...and wiped their paws! *snort* What? I was listening.' }
    ], post: () => { W.removeNpc('mayor', true); W.removeNpc('barnaby', true); }, goal: 'Bonk the pirates! Hit them with <b>F</b> / <b>X</b>.' });
    W.arena({ zIn: -6, frontDoor: [0, -17, 16], id: 'harbour', msg: 'Rat Deckhands! Hit them with <b>F</b> / <b>X</b>!',
      waves: [['guard', 'guard'], ['guard', 'archer', 'guard']], spawns: [[-4, -12], [4, -12], [0, -14], [-5, -9], [5, -9]] });
    W.npc('butterbean', 3, 0, -21, -0.4);
    W.cineZone({ z: -17.5, zMin: -22, needs: 'harbour', lines: [
      { who: 'butterbean', text: 'WHO is making all that racket outside my bakery?' },
      { who: 'goldie', text: 'Granny Butterbean! The pirates went through the alley, but they blocked it with bricks!' },
      { who: 'butterbean', text: 'Bricks, is it? Stand back, dearie. Granny has a frying pan, and Granny has had a LONG day.' },
      { who: 'tansy', text: 'This is going to be so good.' }
    ], post: () => W.removeNpc('butterbean'), party: ['goldie', 'tansy', 'butterbean'],
    goal: 'Switch to <b>Granny Butterbean</b> (<b>Q</b> / <b>Y</b>) and hit the <b>cracked bricks</b>.' });
    // the blocked alley
    W.box(-5.75, 0, -24, 4.5, 5, 1, '#8a8a92'); W.box(5.75, 0, -24, 4.5, 5, 1, '#8a8a92'); W.box(0, 4, -24, 7, 1, 1, '#8a8a92');
    W.cracked(0, 0, -24, 7, 4, 1, { value: 600, color: '#a8a0a0' });
    W.checkpoint(4); W.checkpoint(-18);

    // ============ the cliff path up to Lantern Rock ============
    W.slab(-7, -24.5, 7, -58, 0, '#9a9aa0');
    walls(W, -24.5, -58, 7, '#6a6a72');
    [[-5.5, -30], [5.6, -46], [-5.8, -50]].forEach(p => W.box(p[0], 0, p[1], 1.6, 1.2, 1.6, '#7a7a82'));
    crates(W, [[-5, -34, 'barrel'], [5, -42, 'crate'], [-5, -46, 'crate']]);
    W.box(5, 0, -36, 2.4, 4.2, 2.4, '#7a7a82');
    W.studLine(0, -27, 0, -50, 10);
    secret(W, 'ledge', -5, -40, 1, '#7a7a82');
    sideRoute(W, { side: 1, edge: 7, wall: [7, 8], z1: -28, z2: -50, color: '#9a9aa0', stones: true, enemy: 'guard', hint: 'A gap in the cliff wall! A narrow ledge loops around outside. Mind your step!' });
    W.npc('ziggy', 5, 4.2, -36, 0);
    W.cineZone({ z: -27, zMin: -33, lines: [
      { narr: 'Up on top of a tall rock, a small serval is waving both arms.' },
      { who: 'ziggy', text: 'HEY! Over here! I bounced up to see the pirates! BOING! And now I can\'t get down.' },
      { who: 'butterbean', text: 'Ziggy Fizzwhisker, how many times have I told you? Look before you BOING.' },
      { who: 'ziggy', text: 'Eleventy times. But look! The pirates locked the cliff gate, and the lever\'s on top of that other rock.' },
      { who: 'goldie', text: 'Ziggy, you\'re in the Squad! Welcome aboard!' },
      { who: 'ziggy', text: 'I\'M IN THE SQUAD! *jumps for joy* ...WHOA! *lands on face* I\'m okay!' }
    ], post: () => W.removeNpc('ziggy', true), party: ['goldie', 'tansy', 'butterbean', 'ziggy'],
    goal: 'Switch to <b>Ziggy</b> and press <b>Power</b> to bounce up to the lever.' });
    W.enemy('guard', -2, -44); W.enemy('archer', 3, -50);
    gateWall(W, -58, 7, '#6a6a72', 'cliffGate');
    ledgeLever(W, -5, -53, 'cliffGate', '#7a7a82');
    W.checkpoint(-25);

    // ============ the lighthouse courtyard ============
    W.slab(-8, -58.5, 8, -74, 0, '#b8b0a0');
    walls(W, -58.5, -74, 5, '#e8e0d0', 8);
    crates(W, [[-6, -61, 'barrel'], [6, -61, 'barrel'], [-6, -70, 'crate'], [6.2, -68, 'flowerpot']]);
    secret(W, 'ring', 5, -66, 2);
    W.enemy('guard', -2, -66);
    W.studLine(-3, -61, -3, -71, 6);
    gateWall(W, -74, 6, '#e8e0d0', 'lhDoor', { hw: 8, style: 'wall', doorColor: '#2a6a6a' });
    W.target(0, 4.9, -73.35, 'lhDoor');
    W.hintZone(-61, 'The pirates bolted the courtyard door. <b>Tansy</b>, sling an acorn at the <b>target</b>!', -74);
    W.checkpoint(-59);

    // ============ the lighthouse yard: Bosun Bristle ============
    W.slab(-9, -74.5, 9, -112, 0, '#c8c0b0');
    W.box(-9.5, 0, -93.25, 1, 7, 37.5, '#e8e0d0'); W.box(9.5, 0, -93.25, 1, 7, 37.5, '#e8e0d0');
    W.box(-8.5, 0, -74, 2, 6, 1, '#e8e0d0'); W.box(8.5, 0, -74, 2, 6, 1, '#e8e0d0');
    endWall(W, -112.5, 7, '#e8e0d0', 20);
    for (let k = 0; k < 6; k++) W.box(0, k * 2.6, -117, 5 - k * 0.3, 2.6, 5 - k * 0.3, k % 2 ? '#c83a3a' : '#f4f0e8', { solid: false });
    W.deco(new T.CylinderGeometry(1.2, 1.2, 1.6, 12), '#3a3a4a', 0, 16.4, -117);
    W.deco(new T.ConeGeometry(1.8, 1.4, 12), '#c83a3a', 0, 17.9, -117);
    W.checkpoint(-75);
    W.bossLines = [
      { narr: 'At the foot of the lighthouse stands an enormous rat in a red bandana, holding the glowing Sunstone.' },
      { who: 'bristle', text: 'Oh! Hello. Terribly sorry about all this. I\'m Bosun Bristle. I\'ll be robbing you today.' },
      { who: 'goldie', text: 'Put down that Sunstone, pirate!' },
      { who: 'bristle', text: 'I really can\'t. Captain\'s orders. So sorry. Pardon me while I charge at you very hard.' },
      { who: 'tansy', text: 'He\'s HUGE. Dodge him so he crashes into a pillar, then bonk him!' }
    ];
    bossZone(W, -78, [0, -75.2, 4], () => X.Bosses.duel({ fig: 'bristle', name: 'Bosun Bristle', z: -95, xr: 8.5, zr: 13, hp: 4, pillarColor: '#b8b0a8',
      stuckMsg: 'Bristle\'s anchor is stuck in the pillar! "Oh dear." <b>Hit him now!</b>' }));
    W.cineZone({ pad: [0, -100], needs: 'boss', pre: () => W.npc('bristle', 0, 0, -106, 0, { scale: 1.5 }), lines: [
      { who: 'bristle', text: 'Ow. Well done, really. Very good bonking.' },
      { narr: 'A shadow falls over the yard. A pirate airship, shaped like a giant rat, hovers overhead.' },
      { who: 'ratchet', text: 'YARR! Bosun! Toss me that Sunscone!' },
      { who: 'bristle', text: 'Sunstone, Captain.' },
      { who: 'ratchet', text: 'That\'s what I said! Sunstone! Now get up here before these kitties claw my hat!' },
      { narr: 'A rope ladder drops down. Bristle climbs up with the Sunstone, waving politely.' },
      { who: 'bristle', text: 'Lovely meeting you! Sorry again!' }
    ], post: () => { W.removeNpc('bristle', true); W.trigger('talked'); } });
    W.exitPad(0, -106.5, { needs: 'talked' });
    return { start: [0, 0, 3], theme: DUSK };
  }
});

/* =========================== 2. SKYPORT SCRAMBLE =========================== */
L.push({
  name: 'Skyport Scramble', place: 'The floating docks of Skyport', party: ['goldie', 'tansy', 'butterbean', 'ziggy', 'wren'], startParty: ['goldie', 'tansy', 'butterbean', 'ziggy'], joins: ['wren'],
  artifacts: ['A Bottle of Cloud Juice', 'Wren\'s Lucky Compass', 'A Pirate\'s Rubber Duck'],
  goal: 'Search Skyport for Captain Ratchet\'s airship.',
  intro: [
    { narr: 'Skyport: the busiest island in the Drift, where airships come and go all day long.' },
    { who: 'goldie', text: 'Pirates always stop at Skyport to buy snacks. Everyone knows that.' },
    { who: 'tansy', text: 'Do they? Who told you that?' },
    { who: 'butterbean', text: 'I did. Pirates LOVE my cinnamon buns. I\'m very disappointed in them.' }
  ],
  outro: [
    { narr: 'Captain Ratchet drops a smoke bomb and swings away on a rope, still clutching the Sunstone.' },
    { who: 'wren', text: 'He\'s heading for the Glimmerwood. Nobody goes into the Glimmerwood. It\'s full of glowing mushrooms and... moths.' },
    { who: 'ziggy', text: 'Moths? Like, tiny fluttery moths?' },
    { who: 'wren', text: 'Like, VERY big fluttery moths.' },
    { who: 'ziggy', text: 'Oh. Gulp. I mean... GULP!' }
  ],
  build(W, G) {
    W.killY = -6;
    // ============ the market dock ============
    W.slab(-8, 6, 8, -30, 0, '#b8844a');
    rails(W, 6, -30);
    W.box(0, 0, 6.5, 17, 1, 1, '#8a5a2a');
    clouds(W, -12, 70);
    airship(W, -14, -6, '#8a5a2a'); airship(W, 15, -18, '#6a4a3a');
    farIsland(W, -30, 2, -40, 5); farIsland(W, 34, 6, -70, 7); farIsland(W, -26, 9, -100, 4);
    crates(W, [[-6.4, 3], [6.4, 2, 'barrel'], [-6.5, -8, 'barrel'], [6.4, -10], [-6.4, -22, 'basket'], [6.4, -24]]);
    W.breakable('stall', -6, -15, { rot: PI / 2, color: '#e85a5a' });
    [2, -12, -26].forEach(z => { W.lampPost(-7.2, z); W.lampPost(7.2, z); });
    W.studLine(0, 3, 0, -8, 6); W.studRing(0, -16, 3, 12);
    secret(W, 'crack', 4.6, -26, 0, '#a8743a');
    W.arena({ zIn: -4, frontDoor: [0, -28, 16], id: 'dock1', msg: 'Pirates on the docks!',
      waves: [['guard', 'guard', 'archer'], ['guard', 'brute']], spawns: [[-4, -16], [4, -16], [0, -20], [-5, -10], [5, -10]] });
    W.npc('wren', 0, 0, -32, 0);
    W.cineZone({ z: -27, zMin: -30, needs: 'dock1', lines: [
      { narr: 'At the end of the dock, a leopard in a leather flying cap is shaking her fist at the sky.' },
      { who: 'wren', text: 'Those scurvy rats stole my ship\'s steering wheel! Who steals a steering wheel?!' },
      { who: 'goldie', text: 'Captain Wren Skytuft! We\'re chasing those pirates too. Join the Sunclaw Squad!' },
      { who: 'wren', text: 'Join a squad? That reminds me of the time I joined a flock of geese. Lovely birds. Terrible at cards. We flew south for...' },
      { who: 'tansy', text: 'Is that a yes?' },
      { who: 'wren', text: '...three whole weeks. Oh! Yes. Absolutely yes. Watch this: my kite cape can sail right over that gap.' }
    ], post: () => W.removeNpc('wren', true), party: ['goldie', 'tansy', 'butterbean', 'ziggy', 'wren'],
    goal: 'Switch to <b>Wren</b>, double jump, then <b>hold Jump</b> to sail over the gap and pull the lever.' });
    W.hintZone(4, CONTROLS, -2);
    W.checkpoint(4); W.checkpoint(-29);

    // ============ the gap and the cargo dock ============
    glideGap(W, -30, -42, [3, -45], 'plank');
    W.slab(-8, -42, 8, -70, 0, '#b8844a');
    rails(W, -42, -70);
    crates(W, [[-6.4, -46], [-5.4, -46], [6.4, -52, 'barrel'], [6.4, -53.2, 'barrel'], [-6.4, -64], [6.3, -66]]);
    W.box(-5, 0, -58, 3, 1.2, 3, '#8a5a2a');
    secret(W, 'fire', 4.6, -60, 1, '#a8743a');
    secret(W, 'ledge', 4.6, -47, 2, '#8a5a2a');
    sideRoute(W, { side: -1, edge: 8, wall: [7.6, 8], z1: -54.25, z2: -67.75, color: '#a8743a', enemy: 'archer', hint: 'A gangplank over the side! It runs along the hull and comes back aboard.' });
    W.enemy('guard', -2, -52); W.enemy('archer', 2, -60); W.enemy('guard', 0, -64);
    W.studLine(0, -46, 0, -66, 10);
    // build a bounce pad to reach a high crate stack with a blue stud
    W.box(-5.5, 0, -50.5, 3, 4.5, 3, '#a8743a');
    W.stud(-5.5, 5.2, -50.5, 1000);
    W.build(-3, -54, () => W.bounce(-3, -54, { power: 15 }), { label: 'Bounce pad' });
    W.checkpoint(-43);
    // a gap at the end of the dock: Goldie hooks the ring on the far post and the drawbridge swings down
    clouds(W, -73, 30);
    W.box(0, 0, -76.6, 1, 4, 1, '#6a4020');
    W.ring(0, 3.2, -76, 'bridge');
    W.on('bridge', () => W.popIn(() => W.box(0, -0.6, -73, 4, 0.6, 6.3, '#a8743a')));
    W.hintZone(-62, 'The drawbridge is up! <b>Goldie</b> can swing her lantern chain at the <b>golden ring</b>.', -70);

    // ============ Captain Ratchet's airship deck ============
    W.slab(-9, -76, 9, -118, 0, '#9a6a3a');
    rails(W, -76, -118, 8.8, '#6a3a1a');
    clouds(W, -100, 60);
    W.box(-5.5, 0, -76.5, 7, 1, 1, '#6a3a1a'); W.box(5.5, 0, -76.5, 7, 1, 1, '#6a3a1a');
    W.box(0, 0, -114.5, 18, 4, 7, '#7a4a2a');
    W.deco(new T.CylinderGeometry(0.3, 0.35, 16, 8), '#6a3a1a', 0, 8, -116);
    const sail = W.deco(new T.BoxGeometry(9, 6, 0.1), '#e8e0d0', 0, 11, -116.3); sail.castShadow = false;
    W.deco(new T.SphereGeometry(1.1, 12, 8), '#2a2a2a', 0, 11.5, -116.15);
    W.checkpoint(-77);
    W.bossLines = [
      { narr: 'On the deck of his airship, Captain Gnashley Ratchet twirls his whiskers.' },
      { who: 'ratchet', text: 'Well, well, WELL. If it isn\'t the Sunclaw Squid.' },
      { who: 'goldie', text: 'Squad.' },
      { who: 'ratchet', text: 'That\'s what I said! You\'ll never get this Sunstone back. I\'m taking it to my employee!' },
      { who: 'tansy', text: 'Employer.' },
      { who: 'ratchet', text: 'STOP CORRECTING ME! Crew! Let \'em have it!' },
      { who: 'wren', text: 'He\'s up on the high deck. Tansy, sling those lantern chains when he walks under one!' }
    ];
    bossZone(W, -80, [0, -77.2, 4], () => X.Bosses.gallery({ fig: 'ratchet', name: 'Captain Gnashley Ratchet', z: -112, y: 4, xs: [-5, 0, 5],
      intro: 'Ratchet is throwing cannonballs! Sling a lantern chain when he stands <b>under</b> it!', hitMsg: 'BONK! "Yarr! Crew, get those kitties!"', shotColor: 0x2a2a2a, trail: 0x888888 }));
    W.cineZone({ pad: [0, -100], needs: 'boss', lines: [
      { who: 'ratchet', text: 'Arr, you win this round, Sunclaw Scoop!' },
      { who: 'goldie', text: 'SQUAD!' },
      { who: 'ratchet', text: 'But you\'ll never catch me! Never! Fare thee well, kitties! Fare thee... um... HAM!' }
    ], post: () => W.trigger('talked') });
    W.exitPad(0, -105, { needs: 'talked' });
    return { start: [0, 0, 3], theme: DAY };
  }
});

/* =========================== 3. THE GLIMMERWOOD =========================== */
L.push({
  name: 'The Glimmerwood', place: 'A forest of giant glowing mushrooms', party: ['goldie', 'tansy', 'butterbean', 'ziggy', 'wren', 'inkwell'], startParty: ['goldie', 'tansy', 'butterbean', 'ziggy', 'wren'], joins: ['inkwell'],
  artifacts: ['A Mushroom Shaped Like Granny', 'A Moth\'s Tiny Diary', 'A Glow-in-the-Dark Sock'],
  goal: 'Follow the pirates\' tracks into the Glimmerwood.',
  intro: [
    { narr: 'The Glimmerwood. Giant mushrooms glow in the dark, and something flutters between the trees.' },
    { who: 'ziggy', text: 'I\'m not scared. You\'re scared. Who\'s scared? Not me. Is anyone holding my paw? Somebody hold my paw.' },
    { who: 'butterbean', text: 'Here, dearie. Have a cinnamon bun. Very brave-making.' },
    { who: 'ziggy', text: '*munch* ...I feel braver already.' }
  ],
  outro: [
    { who: 'nocturna', text: 'You may have beaten my moths, kitties, but I already have THREE Sunstones!' },
    { who: 'nocturna', text: 'Soon I\'ll have all five, and every light in the Drift will shine for ME! Only me! In my Gloom Spire! Mwa-ha-ha-ha!' },
    { narr: 'Countess Nocturna flutters off into the night.' },
    { who: 'inkwell', text: '...She\'s going to Cinderpeak. For the fourth Sunstone.' },
    { who: 'goldie', text: 'Then so are we! Sunclaw Squad, AWAY!' }
  ],
  build(W, G) {
    W.killY = -6; W.sea = 'glim';
    // ============ the mushroom path ============
    W.slab(-8, 6, 8, -30, 0, '#2a4a3a');
    walls(W, 6, -30, 6, '#1a3a34', 8);
    endWall(W, 6.5, 1.2, '#1a3a34', 17);
    [[-6, 2], [6, -3], [-6.2, -12], [6.4, -18], [-6, -25], [6, -27]].forEach(p => mushroom(W, p[0], p[1], X.rnd(2.5, 4)));
    [[-3, 4], [4, -8], [-4, -20]].forEach(p => mushroom(W, p[0], p[1], 0.8));
    crates(W, [[-6, -6, 'plant'], [6, -10, 'plant'], [-6.4, -18, 'plant'], [6, -23, 'barrel']]);
    W.studLine(0, 3, 0, -12, 7); W.studRing(0, -20, 3, 12);
    W.hintZone(4, CONTROLS, -2);
    secret(W, 'crack', -5, -15, 0, '#3a5a4a');
    sideRoute(W, { side: 1, edge: 8, wall: [7.5, 8.5], z1: -5, z2: -20.5, color: '#2a4a3a', crate: 'plant', enemy: 'watch', hint: 'A hidden path through the mushrooms! It loops outside and comes back.' });
    W.enemy('watch', -2, -10); W.enemy('watch', 2, -12); W.enemy('guard', 0, -22);
    W.npc('inkwell', 0, 0, 1, PI);
    W.cineZone({ z: -24, zMin: -30, pre: () => { W.removeNpc('inkwell'); W.npc('inkwell', 0, 0, -21.5, PI); }, lines: [
      { narr: 'The Squad stops. There is a black cat standing right behind them.' },
      { who: 'inkwell', text: '...Hello.' },
      { who: 'ziggy', text: 'AAAAAAAH! *bounces straight up* WHERE DID YOU COME FROM?!' },
      { who: 'inkwell', text: '...I\'ve been here since the start of the level.' },
      { who: 'goldie', text: 'Inkwell! The quietest cat in the Drift! We need to get past those moth lookout lamps.' },
      { who: 'inkwell', text: '...Easy. They can\'t see me.' },
      { who: 'wren', text: 'Can anybody see her? I\'ve never been completely sure.' }
    ], post: () => W.removeNpc('inkwell', true), party: ['goldie', 'tansy', 'butterbean', 'ziggy', 'wren', 'inkwell'],
    goal: 'Switch to <b>Inkwell</b> and press <b>Power</b> to melt into the shadows. Sneak past the lamps and pull the lever.' });
    W.checkpoint(4); W.checkpoint(-25);

    // ============ the lane of moth lamps ============
    W.slab(-8, -30, 8, -52, 0, '#2a4a3a');
    walls(W, -30, -52, 6, '#1a3a34', 8);
    lookouts(W, -30, -46, 'mothGate', { hedge: '#2a5a4a', wall: '#1a3a34', hw: 7.5 });
    [[-6, -34], [6, -38], [-6, -43]].forEach(p => mushroom(W, p[0], p[1], 6.6, '#7a6aff'));

    // ============ the glowing lake shore ============
    W.slab(-8, -52, 8, -80, 0, '#2a4a3a');
    walls(W, -52, -80, 6, '#1a3a34', 8);
    seaSheet(W, 'water', 5, 10, 4.5, 0.03, -66, 5); [[4.5, -60.85, 5.3, 0.3], [4.5, -71.15, 5.3, 0.3], [1.85, -66, 0.3, 10.6], [7.15, -66, 0.3, 10.6]].forEach(r => brick(W, r[0], 0, r[1], r[2], 0.2, r[3], '#3a5a4a'));
    [[-6, -56], [6, -58], [-6, -72], [6.2, -76]].forEach(p => mushroom(W, p[0], p[1], X.rnd(2.5, 4.5)));
    secret(W, 'ledge', -5, -66, 1, '#3a5a4a');
    sideRoute(W, { side: 1, edge: 8, wall: [7.5, 8.5], z1: -56, z2: -73, color: '#2a4a3a', stones: true, crate: 'plant', hint: 'Stepping stones along the lake! Hop around outside and come back in.' });
    W.enemy('watch', -2, -60); W.enemy('archer', 2, -70); W.enemy('watch', 0, -74);
    W.studLine(-2, -54, -2, -78, 10);
    W.checkpoint(-53);
    W.cineZone({ z: -76, zMin: -80, lines: [
      { who: 'wren', text: 'The path ends at the cliff. The other side is just a quick sail over the clouds.' },
      { who: 'wren', text: 'That reminds me of the time I sailed over a cloud full of kittens. Or were they marshmallows? Well, they were both fluffy.' }
    ], goal: 'Sail over the gap with <b>Wren</b> and pull the lever.' });

    // ============ the gap, then the moth grove ============
    glideGap(W, -80, -92, [-3, -95], 'grovePlank');
    W.slab(-9, -92, 9, -130, 0, '#2a4a3a');
    W.box(-9.5, 0, -111, 1, 7, 38, '#1a3a34'); W.box(9.5, 0, -111, 1, 7, 38, '#1a3a34');
    endWall(W, -130.5, 7, '#1a3a34', 20);
    [[-7, -100], [7, -104], [-7, -118], [7, -124]].forEach(p => mushroom(W, p[0], p[1], 5, '#ff6ad0'));
    secret(W, 'fire', 5, -98, 2, '#3a5a4a');
    W.checkpoint(-93);
    W.cineZone({ z: -101, zMin: -106, pre: () => W.npc('nocturna', 0, 2, -118, 0, { scale: 1.3 }), lines: [
      { narr: 'In a clearing, a tall figure with dusty purple wings hovers above a pile of stolen lamps.' },
      { who: 'nocturna', text: 'Ahh, visitors. Welcome to my forest, little lighthouse kitties.' },
      { who: 'goldie', text: 'Countess Nocturna! YOU hired the pirates!' },
      { who: 'nocturna', text: 'Of course I did! I am a MOTH, darling. I love lights. I want every single light in the Drift, all for myself!' },
      { who: 'tansy', text: 'But without the Sunstones, the islands will sink!' },
      { who: 'nocturna', text: 'Yes, well, nobody\'s perfect. Moths! Bilge Brute! Get them!' }
    ], post: () => W.removeNpc('nocturna', true), goal: 'Defeat Nocturna\'s guards!' });
    W.arena({ zIn: -106, frontDoor: [0, -126, 18], id: 'grove', msg: 'Gloom Moths!',
      waves: [['watch', 'watch', 'watch'], ['watch', 'guard', 'archer'], ['brute', 'watch']], spawns: [[-5, -114], [5, -114], [0, -118], [-6, -110], [6, -110]] });
    W.cineZone({ pad: [0, -120], needs: 'grove', lines: [
      { who: 'inkwell', text: '...We did it.' },
      { who: 'ziggy', text: 'Inkwell, you\'re so cool. Can you teach me to be quiet?' },
      { who: 'inkwell', text: '...No.' }
    ], post: () => W.trigger('talked') });
    W.exitPad(0, -127.5, { needs: 'talked' });
    return { start: [0, 0, 3], theme: GLIMMER };
  }
});

/* =========================== 4. CINDERPEAK FORGE =========================== */
L.push({
  name: 'Cinderpeak Forge', place: 'Inside a bubbling volcano island', party: ['goldie', 'tansy', 'butterbean', 'ziggy', 'wren', 'inkwell', 'ember'], startParty: ['goldie', 'tansy', 'butterbean', 'ziggy', 'wren', 'inkwell'], joins: ['ember'],
  artifacts: ['A Toasted Marshmallow', 'Ember\'s Spare Oven Mitt', 'A Very Melty Ice Lolly'],
  goal: 'Climb into Cinderpeak before Nocturna gets the fourth Sunstone.',
  intro: [
    { narr: 'Cinderpeak: a volcano floating in the sky. It is extremely hot. Like, extremely.' },
    { who: 'wren', text: 'This reminds me of the time I...' },
    { who: 'everyone', text: 'NOT NOW, WREN!' },
    { who: 'wren', text: '...fair enough.' }
  ],
  outro: [
    { narr: 'Captain Ratchet rolls away down the mountain inside an empty barrel.' },
    { who: 'ratchet', text: 'I\'ll get you for this, Sunclaw Squash! You haven\'t seen the last of meeeee...' },
    { who: 'ember', text: 'He went that way. Straight toward the Gloom Spire.' },
    { who: 'goldie', text: 'That\'s where Nocturna is keeping the Sunstones! This is it, Squad. The final mission!' },
    { who: 'butterbean', text: 'I packed sandwiches. Final missions make me peckish.' }
  ],
  build(W, G) {
    W.killY = -6;
    // ============ the volcano slope ============
    W.slab(-7, 6, 7, -30, 0, '#5a3a30');
    lava(W, -20, 90);
    W.box(0, 0, 6.5, 15, 1.2, 1, '#3a2a24');
    [-1, 1].forEach(s => { W.box(s * 7.3, 0, -12, 0.6, 0.6, 36, '#3a2a24'); });
    [[-5.5, -3], [5.5, -9], [-5.6, -20]].forEach(p => W.box(p[0], 0, p[1], 1.8, 1.4, 1.8, '#4a2a24'));
    crates(W, [[-5, 3, 'barrel'], [5, 1, 'crate'], [5, -16, 'barrel'], [-5, -12, 'crate'], [5, -24, 'crate']]);
    W.studLine(0, 3, 0, -10, 7); W.studRing(0, -18, 2.6, 10);
    W.hintZone(4, CONTROLS, -2);
    secret(W, 'eye', 5, -20, 0);
    W.enemy('guard', -2, -8); W.enemy('archer', 2, -14); W.enemy('guard', 0, -18);
    W.checkpoint(4);
    // Ember in her lava hot tub
    W.box(-4.5, 0, -26, 3.4, 0.8, 3.4, '#3a2a24');
    seaLump(W, 'lava', new T.BoxGeometry(2.8, 0.1, 2.8), -4.5, 0.82, -26);
    W.npc('ember', -4.5, 0.3, -26, 0.6);
    W.cineZone({ z: -21, zMin: -26, lines: [
      { narr: 'A caracal is relaxing in a tub of bubbling lava, reading a book called "Hammers and You".' },
      { who: 'ember', text: 'Oh. Hey. Want to hop in? It\'s just right.' },
      { who: 'butterbean', text: 'Ember Rustcoat! Get out of that lava this instant, you\'ll catch your death of warm!' },
      { who: 'ember', text: 'No such thing as too warm, Granny. You lot after the pirates? They went through my forge.' },
      { who: 'ember', text: 'They turned the fire up to MAXIMUM. Rude. Luckily, I can stroll right through it and turn it off.' },
      { who: 'goldie', text: 'Ember, will you join the Sunclaw Squad?' },
      { who: 'ember', text: 'Does the Squad have a hot tub?' },
      { who: 'goldie', text: '...It could!' },
      { who: 'ember', text: 'Then I\'m in.' }
    ], post: () => W.removeNpc('ember', true), party: ['goldie', 'tansy', 'butterbean', 'ziggy', 'wren', 'inkwell', 'ember'],
    goal: 'Switch to <b>Ember</b>, walk through the fire, and pull the lever to turn it off.' });
    W.checkpoint(-22);

    // ============ the wall of fire ============
    W.slab(-7.5, -30, 7.5, -46, 0, '#4a2a24');
    walls(W, -30, -46, 7, '#3a2420', 8);
    W.flame(-7.5, -32, 7.5, -40, { id: 'valve', back: [0, -29] });
    W.lever(3, -43, 'valve');
    W.studLine(-3, -33, -3, -39, 5);

    // ============ the forge hall ============
    W.slab(-8, -46, 8, -72, 0, '#4a3a34');
    walls(W, -46, -72, 7, '#3a2420', 8.5);
    for (let z = -50; z > -70; z -= 6) { W.torch(-7.9, 2.6, z, -1); W.torch(7.9, 2.6, z, 1); }
    W.box(-5.5, 0, -52, 2.4, 1.2, 2, '#2a2a2e'); seaLump(W, 'lava', new T.BoxGeometry(1.6, 0.8, 1.6), -5.5, 1.6, -52);
    W.box(5.5, 0, -60, 3, 1, 1.4, '#5a5a64');
    crates(W, [[-6.5, -58, 'barrel'], [6.5, -54, 'crate'], [-6.5, -66, 'gearbox'], [6.5, -68, 'barrel']]);
    secret(W, 'ledge', 5, -66, 1, '#4a2a24');
    secret(W, 'ring', -5, -62, 2, '#5a3a30');
    sideRoute(W, { side: -1, edge: 8, wall: [8, 9], z1: -55.5, z2: -69, color: '#4a3a34', stones: true, enemy: 'guard', hint: 'A side tunnel out over the lava! Hop the stones and come back in.' });
    W.enemy('guard', -2, -56); W.enemy('guard', 2, -58); W.enemy('brute', 0, -64);
    W.studLine(0, -48, 0, -68, 10);
    gateWall(W, -72, 7, '#3a2420', 'forgeDoor', { hw: 8.5, style: 'wall', doorColor: '#5a5a64' });
    W.target(0, 4.9, -71.35, 'forgeDoor');
    W.hintZone(-60, 'The pirates bolted the forge door. <b>Tansy</b>, hit the <b>target</b> over it!', -72);
    W.checkpoint(-47);

    // ============ the crater: Captain Ratchet ============
    W.slab(-9, -72.5, 9, -112, 0, '#5a3a30');
    W.box(-9.5, 0, -92.25, 1, 7, 39.5, '#3a2420'); W.box(9.5, 0, -92.25, 1, 7, 39.5, '#3a2420');
    W.box(-8.5, 0, -72, 2, 7, 1, '#3a2420'); W.box(8.5, 0, -72, 2, 7, 1, '#3a2420');
    endWall(W, -112.5, 7, '#3a2420', 20);
    seaSheet(W, 'lava', 14, 3, 0, 0.04, -110, 3);
    W.checkpoint(-73);
    W.bossLines = [
      { narr: 'At the edge of the crater, Captain Ratchet is trying to stuff the Sunstone into a sack.' },
      { who: 'ratchet', text: 'YOU again! The Sunclaw Squeegee!' },
      { who: 'goldie', text: 'It\'s SQUAD! S-Q-U-A-D!' },
      { who: 'ratchet', text: 'I know how to spell it! Prepare to taste my cutlass! Ha-HAAA!' },
      { who: 'ember', text: 'He\'s going to charge. Make him smack into a pillar. Then whack him.' }
    ];
    bossZone(W, -76, [0, -73.2, 4], () => X.Bosses.duel({ fig: 'ratchet', name: 'Captain Gnashley Ratchet', z: -94, xr: 8.5, zr: 12, hp: 5, speed: 13, pillarColor: '#2a1c18',
      stuckMsg: 'Ratchet\'s cutlass is stuck in the pillar! "Blast and bilgewater!" <b>Hit him now!</b>' }));
    W.cineZone({ pad: [0, -100], needs: 'boss', pre: () => sunstone(W, 0, 0, -106), lines: [
      { narr: 'The fourth Sunstone rolls out of Ratchet\'s sack, glowing bright.' },
      { who: 'goldie', text: 'We got one back! Only... three to go. And... Nocturna has them. In her scary tower.' },
      { who: 'tansy', text: 'That\'s 1 out of 5, Goldie. That\'s 20 percent. We\'re doing great.' }
    ], post: () => W.trigger('talked') });
    W.exitPad(0, -107.5, { needs: 'talked' });
    return { start: [0, 0, 3], theme: VOLCANO };
  }
});

/* =========================== 5. THE GLOOM SPIRE =========================== */
L.push({
  name: 'The Gloom Spire', place: 'Countess Nocturna\'s tower above the clouds', party: ['goldie', 'tansy', 'butterbean', 'ziggy', 'wren', 'inkwell', 'ember'], joins: [],
  artifacts: ['Nocturna\'s Fluffy Slippers', 'A Jar of Stolen Fireflies', 'The Golden Squad Badge'],
  goal: 'Storm the Gloom Spire and win back the Sunstones!',
  intro: [
    { narr: 'The Gloom Spire. A dark tower above the clouds, lit by the glow of four stolen Sunstones.' },
    { who: 'goldie', text: 'Okay, Squad. This is it. Everybody do your hero pose!' },
    { who: 'ziggy', text: 'BOING!' }, { who: 'butterbean', text: '*waves frying pan*' }, { who: 'wren', text: '*cape flaps majestically*' },
    { who: 'ember', text: '*thumbs up*' }, { who: 'tansy', text: '*aims slingshot*' }, { who: 'inkwell', text: '...' },
    { who: 'goldie', text: 'SUNCLAW SQUAD... GO!' }
  ],
  outro: [
    { narr: 'The Squad carries all five Sunstones home. One by one, the lighthouses of the Drift blaze back to life.' },
    { narr: 'And slowly, very slowly (about one whisker a week), every island floats back up to where it belongs.' },
    { who: 'mayor', text: 'Sunclaw Squad, you saved Whiskerwick! And Skyport! And... everywhere! Please accept these medals.' },
    { who: 'nocturna', text: '*from inside a jar* Can I at least have a nightlight?' },
    { who: 'goldie', text: 'You can have the lighthouse lamp, Nocturna. As long as you help us keep it shining for EVERYONE.' },
    { who: 'nocturna', text: '...Deal. *sniff* It\'s so pretty.' },
    { who: 'barnaby', text: 'Back in my day, heroes went home for a nap afterwards. Zzz...' },
    { who: 'goldie', text: 'One last time, Squad! Hero pose!' },
    { narr: 'Everybody poses. Ziggy falls over. It is perfect.' }
  ],
  build(W, G) {
    W.killY = -6;
    // ============ the bridge to the spire ============
    W.slab(-8, 6, 8, -28, 0, '#5a5068');
    rails(W, 6, -28, 7.8, '#3a3050');
    W.box(0, 0, 6.5, 17, 1, 1, '#3a3050');
    clouds(W, -12, 70);
    farIsland(W, -30, 4, -40, 5); farIsland(W, 32, 8, -60, 6);
    [-2, -14, -26].forEach(z => { W.lampPost(-7.2, z); W.lampPost(7.2, z); });
    crates(W, [[-6.4, 2, 'urn'], [6.4, 0, 'urn'], [-6.4, -10, 'crate'], [6.4, -20, 'urn']]);
    W.studLine(0, 3, 0, -6, 6); W.studRing(0, -14, 3, 12);
    W.hintZone(4, CONTROLS, -2);
    W.arena({ zIn: -4, frontDoor: [0, -26, 16], id: 'bridge', msg: 'Nocturna\'s guards!',
      waves: [['watch', 'watch', 'guard'], ['archer', 'watch', 'guard'], ['brute']], spawns: [[-4, -14], [4, -14], [0, -18], [-5, -10], [5, -10]] });
    W.checkpoint(4); W.checkpoint(-27);

    // ============ the lamp hall ============
    W.slab(-8, -28, 8, -48, 0, '#4a4058');
    walls(W, -28, -48, 7, '#2a2040', 8);
    lookouts(W, -30, -42, 'spireGate', { hedge: '#3a3050', wall: '#2a2040', hw: 7.5 });
    secret(W, 'eye', 5.5, -29.5, 0);

    // ============ the furnace stair ============
    W.slab(-8, -48, 8, -64, 0, '#4a4058');
    walls(W, -48, -64, 7, '#2a2040', 8);
    W.flame(-7.5, -50, 7.5, -57, { id: 'furnace', back: [0, -48.5] });
    W.lever(-3, -60, 'furnace');
    W.hintZone(-49, 'The hall is full of fire! <b>Ember</b> can walk right through and turn it off.', -52);
    W.checkpoint(-49);

    // ============ the sky gap and the cracked wall ============
    glideGap(W, -64, -76, [3, -79], 'spirePlank');
    W.slab(-8, -76, 8, -92, 0, '#4a4058');
    walls(W, -76, -92, 7, '#2a2040', 8);
    secret(W, 'fire', -5, -84, 1, '#5a5068');
    secret(W, 'ring', 5, -84, 2, '#5a5068');
    sideRoute(W, { side: 1, edge: 8, wall: [7.5, 8.5], z1: -78.5, z2: -89.5, color: '#4a4058', enemy: 'watch', hint: 'A balcony around the outside of the spire! It comes back in further on.' });
    W.enemy('watch', 2, -82); W.enemy('guard', -1, -86);
    W.box(-5.75, 0, -92, 4.5, 7, 1, '#2a2040'); W.box(5.75, 0, -92, 4.5, 7, 1, '#2a2040'); W.box(0, 4, -92, 7, 3, 1, '#2a2040');
    W.cracked(0, 0, -92, 7, 4, 1, { value: 800, color: '#6a5a7a' });
    W.hintZone(-80, 'A cracked wall! Only <b>Granny Butterbean</b> can smash it.', -90);
    W.checkpoint(-77);

    // ============ the throne room: Countess Nocturna ============
    W.slab(-9, -92.5, 9, -134, 0, '#3a3050');
    W.box(-9.5, 0, -113.25, 1, 10, 41.5, '#2a2040'); W.box(9.5, 0, -113.25, 1, 10, 41.5, '#2a2040');
    for (let z = -96; z > -126; z -= 6) { W.wallLamp(-8.9, 3, z, -1); W.wallLamp(8.9, 3, z, 1); }
    W.box(0, 0, -130.5, 18, 4, 7, '#4a3a6a');
    W.box(0, 0, -134.5, 20, 12, 1, '#2a2040');
    W.rug(0, -112, 4, 30, '#5a2a7a', '#c8a0e0');
    [[-6, -133], [-2, -133], [2, -133], [6, -133]].forEach(p => sunstone(W, p[0], 4, p[1]));
    W.checkpoint(-93);
    W.bossLines = [
      { narr: 'At the top of the spire, Countess Nocturna lounges on a balcony, surrounded by four glowing Sunstones.' },
      { who: 'nocturna', text: 'Look at them, kitties. So shiny. So warm. So MINE.' },
      { who: 'goldie', text: 'Give them back, Nocturna! The whole Drift is sinking!' },
      { who: 'nocturna', text: 'Sinking, shminking. Have you ever really LOOKED at a lamp? It\'s the most beautiful thing in the world.' },
      { who: 'inkwell', text: '...She has a point. But no.' },
      { who: 'tansy', text: 'Those hanging lanterns! I\'ll sling their chains when she\'s right underneath. That\'s 314 bullseyes coming up!' }
    ];
    bossZone(W, -97, [0, -93.2, 4], () => X.Bosses.gallery({ fig: 'nocturna', name: 'Countess Nocturna', z: -129, y: 4, xs: [-5, 0, 5],
      intro: 'Nocturna is throwing gloom-balls! Sling a lantern chain when she stands <b>under</b> it!', hitMsg: 'BONK! "My antennae! Moths, help me!"',
      helper: 'watch', helper2: 'watch', shotColor: 0x8a3ad8, trail: 0xd8a0ff }));
    W.cineZone({ pad: [0, -116], needs: 'boss', lines: [
      { narr: 'Countess Nocturna lands in a heap on the floor, dazed and dusty.' },
      { who: 'nocturna', text: 'Ow. Fine! FINE! Take your silly Sunstones. I didn\'t even like them. *sob* I loved them.' },
      { who: 'butterbean', text: 'There, there, dearie. Have a cinnamon bun.' },
      { who: 'nocturna', text: '*munch* ...Oh, that\'s actually very good.' },
      { who: 'goldie', text: 'Squad, grab the Sunstones! Let\'s light up the Drift!' }
    ], post: () => W.trigger('talked') });
    W.exitPad(0, -122, { needs: 'talked' });
    return { start: [0, 0, 3], theme: SPIRE };
  }
});

/* a narrator-style "everyone" voice for group shouts */
X.CHARS.everyone = Object.assign({}, X.CHARS.goldie, { name: 'The Whole Squad', short: 'Everyone', ability: 'none', power: '', powerText: '', desc: '', book: '' });
/* builders the open Drift hub (hub.js) shares */
X.LevelKit = { seaSheet, seaLump, secret, farIsland, mushroom, airship, sunstone, endWall };
})(window.XB);

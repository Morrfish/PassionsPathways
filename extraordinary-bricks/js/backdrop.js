/* Extraordinary Bricks: no more empty colour. Fills the world below and around every level with textured ground and
   brick scenery that fits each area (rooftops of the city far below, hedges and trees, desert palms, boats on the
   water, pine forests in the snow), puts moving waves on the water, and gives every plain brick block a texture. */
(function (X) {
'use strict';
const T = THREE;
const PI = Math.PI;

/* ---------- materials ---------- */
const WATER_TEX = X.canvasTex(256, 256, g => {
  g.fillStyle = '#c8d8e8'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * 256, y = Math.random() * 256, w = 20 + Math.random() * 40;
    g.strokeStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.35})`; g.lineWidth = 2 + Math.random() * 2;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y); g.stroke();
    if (x + w > 256) { g.beginPath(); g.moveTo(x - 256, y); g.quadraticCurveTo(x - 256 + w / 2, y - 6, x - 256 + w, y); g.stroke(); }
  }
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(60,90,120,0.18)'; g.beginPath(); g.ellipse(Math.random() * 256, Math.random() * 256, 18 + Math.random() * 20, 5, 0, 0, 7); g.fill(); }
}, true);
WATER_TEX.wrapS = WATER_TEX.wrapT = T.RepeatWrapping;
const waterMats = {};
function waterMat(color) {
  const k = new T.Color(color).getHexString();
  return waterMats[k] || (waterMats[k] = new T.MeshLambertMaterial({ color, map: WATER_TEX, transparent: true, opacity: 0.92 }));
}
const surf = (color, kind) => X.surface ? X.surface(color, kind) : X.mat(color, 'plain');
// a flat textured sheet; tile = world units per texture repeat unit
function sheet(W, x1, z1, x2, z2, y, mat, tile) {
  const w = Math.abs(x2 - x1), d = Math.abs(z2 - z1);
  const geo = new T.PlaneGeometry(w, d); const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * d / tile);
  const m = new T.Mesh(geo, mat); m.rotation.x = -PI / 2; m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); m.receiveShadow = true; m.userData.backdrop = true;
  W.root.add(m); return m;
}
function reUV(mesh, tile) {
  const p = mesh.geometry.parameters, geo = mesh.geometry.clone(), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * p.width / tile, uv.getY(i) * p.height / tile);
  mesh.geometry = geo;
}
// a non-solid brick block for scenery: textured sides, textured top
function sceneBlock(W, x, yBot, z, w, h, d, color, sideKind, topKind, topColor) {
  const s = surf(color, sideKind), t = surf(topColor || color, topKind);
  const m = new T.Mesh(X.brickGeo(w, h, d), [s, s, t, s, s, s]);
  m.position.set(x, yBot + h / 2, z); m.userData.backdrop = true; W.root.add(m); return m;
}
const isWaterColor = c => c.b > c.r + 0.04 && c.b >= c.g - 0.05;
const isGreen = c => c.g > c.r + 0.06 && c.g > c.b + 0.02;

/* ---------- make every plain brick block textured ---------- */
function retexAll(W, zoneOf) {
  W.root.children.forEach(mesh => {
    const b = mesh.userData && mesh.userData.box;
    if (!b || !Array.isArray(mesh.material) || mesh.userData.backdrop) return;
    if (b.o && b.o.kind) return;                          // glass, glow, cracked bricks keep their look
    const z = zoneOf(b.z) || {};
    const col = new T.Color(b.color);
    if (isWaterColor(col) && b.h < 0.3) return;
    let changed = false;
    const mats = mesh.material.slice();
    const plain = i => !mats[i].map;
    // sides
    if (b.h >= 1.0 && Math.max(b.w, b.d) >= 1.6 && plain(0)) {
      const k = isGreen(col) ? 'grass' : (z.wall || z.backWall || 'ashlar');
      const s = surf(b.color, k); [0, 1, 4, 5].forEach(i => { mats[i] = s; }); changed = true;
    }
    // tops
    if (b.w >= 1.6 && b.d >= 1.6 && plain(2)) {
      const k = isGreen(col) ? 'grass' : (z.floor || 'cobble');
      mats[2] = surf(k === 'checker' ? '#ffffff' : b.color, k); changed = true;
    }
    if (changed) mesh.material = mats;
  });
}
// big flat colour planes (ground far below, water) get a texture
function retexPlanes(W, zoneOf) {
  W.root.children.forEach(m => {
    if (!m.isMesh || m.userData.backdrop || !m.geometry || m.geometry.type !== 'PlaneGeometry') return;
    if (Math.abs(m.rotation.x + PI / 2) > 0.02) return;
    const p = m.geometry.parameters; if (Math.max(p.width, p.height) < 8) return;
    const mat = Array.isArray(m.material) ? m.material[0] : m.material; if (!mat || mat.map || !mat.color) return;
    const col = mat.color.clone();
    if (mat.blending === T.AdditiveBlending || mat.opacity < 0.5) return;     // glows and fire floors stay as they are
    const z = zoneOf(m.position.z) || {};
    if (isWaterColor(col)) { m.material = waterMat(col); reUV(m, 6); m.userData.water = true; }
    else { m.material = surf('#' + col.getHexString(), isGreen(col) ? 'grass' : (z.ground || z.floor || 'cobble')); reUV(m, 1.5); }
    m.userData.backdrop = true;
  });
}

/* ---------- what lies around each kind of place ---------- */
const KIND = { club: 'city', street: 'city', courtyard: 'city', museum: 'city', colonial: 'desert', savanna: 'desert', egypt: 'desert',
  mansion: 'garden', library: 'garden', ballroom: 'garden', garden: 'garden', paris: 'paris',
  nautilus: 'water', engine: 'water', docks: 'water', deck: 'water', ice: 'snow', fortress: 'snow', furnace: 'snow', factory: 'snow' };
const GROUND = { city: ['#5a5a62', 'cobble'], paris: ['#6a6a72', 'cobble'], desert: ['#c8a060', 'sand'], garden: ['#3a6a2a', 'grass'], water: ['#2a6a7a', 'water'], snow: ['#e8eef4', 'snow'] };
const BRICKS = ['#8a3a2a', '#7a4a3a', '#9a5a3a', '#6a5a50', '#a88a6a', '#5a4a5a'], CREAM = ['#e8dcc8', '#d8ccb8', '#c8bca8', '#efe6d6'];

function scenery(W, kind, z1, z2, r, yG) {
  const pick = a => a[Math.floor(r() * a.length)];
  for (let z = z1; z > z2; z -= 7 + r() * 4) [-1, 1].forEach(sd => {
    for (let row = 0; row < 3; row++) {
      const x = sd * (22 + row * 13 + r() * 5), zz = z - r() * 3;
      if (kind === 'city' || kind === 'paris') {
        const w = 6 + r() * 4, d = 5 + r() * 3, top = -3 - r() * 3.5 - row;
        const paris = kind === 'paris';
        sceneBlock(W, x, yG, zz, w, top - yG, d, pick(paris ? CREAM : BRICKS), paris ? 'ashlar' : 'ashlar', 'slate', paris ? '#5a6a80' : '#4a4a56');
        if (r() < 0.7) sceneBlock(W, x + (r() - 0.5) * (w - 2), top, zz + (r() - 0.5) * (d - 2), 0.8, 1.2, 0.8, '#7a3a2a', 'ashlar', 'slate', '#3a3a3a');
      } else if (kind === 'desert') {
        if (r() < 0.45) W.tree(x, zz, yG, 'acacia'); else if (r() < 0.5) W.palm(x, zz, yG, 3 + r() * 2);
        else { const rk = W.deco(new T.DodecahedronGeometry(1 + r() * 1.5, 0), '#a8804a', x, yG + 0.6, zz, 'plain'); rk.material = surf('#b08850', 'sand'); }
        if (r() < 0.25) sceneBlock(W, x + 4 * sd, yG, zz + 3, 3, 2, 3, '#b8905a', 'ashlar', 'sand');
      } else if (kind === 'garden') {
        if (r() < 0.55) W.tree(x, zz, yG); else sceneBlock(W, x, yG, zz, 4 + r() * 4, 1.6, 1.4, '#2f6a2a', 'grass', 'grass');
        if (row === 0 && r() < 0.3) sceneBlock(W, x + 3 * sd, yG, zz - 2, 2, 0.8, 2, '#c8bca8', 'ashlar', 'tile');
      } else if (kind === 'water') {
        if (row === 2) sceneBlock(W, x + sd * 6, yG - 1, zz, 8, 6 + r() * 6, 7, pick(['#c87a5a', '#e0b080', '#d89070', '#efe6d6']), 'ashlar', 'slate', '#a85a3a');
        else if (r() < 0.35) { // a little boat
          const g = new T.Group(); g.position.set(x, yG, zz); g.rotation.y = r() * PI; W.root.add(g);
          const hull = new T.Mesh(X.brickGeo(1.4, 0.6, 4), X.brickMats(pick(['#1a1a1a', '#6a3a1a', '#2a4a6a']))); hull.position.y = 0.1; g.add(hull);
          const seat = new T.Mesh(new T.BoxGeometry(1.2, 0.1, 0.5), X.mat('#c8a060')); seat.position.y = 0.45; g.add(seat);
          g.userData.bob = r() * 6; boats.push(g);
        } else if (r() < 0.4) { [-0.6, 0.6].forEach(dx => W.deco(new T.CylinderGeometry(0.15, 0.15, 2.6, 8), pick(['#d01a1a', '#1a4ad0', '#f0f0f0']), x + dx, yG + 0.6, zz, 'shiny')); }
      } else if (kind === 'snow') {
        if (r() < 0.6) W.tree(x, zz, yG, 'pine');
        else { const rk = W.deco(new T.DodecahedronGeometry(1 + r() * 1.8, 0), '#7a7a86', x, yG + 0.5, zz, 'plain'); rk.material = surf('#8a8a96', 'slate'); W.deco(new T.SphereGeometry(1.2, 8, 6, 0, PI * 2, 0, PI / 2), '#f4f8fc', x + 1, yG, zz + 1, 'plain'); }
      }
    }
  });
}
let boats = [];

function backdropFor(W, zones, seed) {
  // group the zones into runs that touch, so each run gets one ground sheet
  const zs = zones.map(z => ({ z1: Math.max(z[0], z[1]), z2: Math.min(z[0], z[1]), theme: z[2] })).sort((a, b) => b.z1 - a.z1);
  let s = seed >>> 0; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  zs.forEach((z, k) => {
    const prev = zs[k - 1], next = zs[k + 1];
    const top = prev && prev.z2 - z.z1 < 2 ? z.z1 : z.z1 + 45, bot = next && z.z2 - next.z1 < 2 ? z.z2 : z.z2 - 45;
    const kind = KIND[z.theme] || 'city', [gc, gk] = GROUND[kind];
    const yG = kind === 'water' ? -1.45 : -9.5;
    if (gk === 'water') { const m = sheet(W, -170, top, 170, bot, yG, waterMat(gc), 6); m.userData.water = true; }
    else sheet(W, -170, top, 170, bot, yG, surf(gc, gk), 1.5);
    scenery(W, kind, top, bot, r, yG);
  });
}

function zoneLookup(zones) {
  return z => { const f = zones.find(q => z <= Math.max(q[0], q[1]) + 0.01 && z >= Math.min(q[0], q[1]) - 0.01); if (!f) return null;
    const kind = KIND[f[2]] || 'city';
    return { floor: f[3], wall: f[4], ground: GROUND[kind][1] === 'water' ? 'cobble' : GROUND[kind][1], backWall: kind === 'snow' ? 'icewall' : kind === 'desert' ? 'ashlar' : kind === 'garden' ? 'ashlar' : 'ashlar' }; };
}
function animate(W) {
  W.updaters.push(dt => {
    WATER_TEX.offset.x += dt * 0.01; WATER_TEX.offset.y += dt * 0.006;
    const t = performance.now() / 1000;
    boats.forEach(g => { g.position.y = -1.45 + Math.sin(t * 1.4 + g.userData.bob) * 0.08; g.rotation.z = Math.sin(t + g.userData.bob) * 0.05; });
  });
}

X.LEVELS.forEach((lv, i) => {
  const old = lv.build;
  lv.build = (W, G) => {
    const cfg = old(W, G) || {};
    try {
      boats = [];
      const zones = (X.ZONES && X.ZONES[i]) || [];
      const zoneOf = zoneLookup(zones);
      retexAll(W, zoneOf);
      retexPlanes(W, zoneOf);
      if (zones.length) backdropFor(W, zones, 4242 + i * 977);
      animate(W);
    } catch (e) { console.warn('backdrop', e); }
    return cfg;
  };
});
X.BACKDROP = { retexAll, retexPlanes, waterMat, sheet, sceneBlock, surf, animate: W => { boats = []; animate(W); } };
})(window.XB);

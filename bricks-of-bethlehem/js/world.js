/* Bricks of Bethlehem: the level world. Solid bricks, physics, studs, breakables, puzzles (lamps to light, golden rings,
   levers, heavy cracked stones, fire, lookout towers, build piles, power spots), doors, guards who patrol, collectibles,
   Big Moments, light beams and debris. Nobody fights in this game. */
(function (X) {
'use strict';
const T = THREE;
const W = {}; X.W = W;
const rnd = X.rnd;

W.reset = function (scene) {
  if (W.root) { scene.remove(W.root); W.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  W.scene = scene;
  W.root = new T.Group(); scene.add(W.root);
  Object.assign(W, {
    solids: [], breakables: [], studs: [], doors: [], targets: [], rings: [], levers: [], eyes: [], flames: [], builds: [],
    artifacts: [], hearts: [], enemies: [], shots: [], tasks: [], collects: [], debris_: [], cracks: [], hintZones: [], popping: [], fx: [], links: {}, movers: [], checkpoints: [], hints: [], arenas: [],
    updaters: [], scenes: [], npcs: {}, exit: null, studTotal: 0, killY: -8, pads: [], water: null
  });
};

/* ---------- solids ---------- */
W.addSolid = function (x1, y1, z1, x2, y2, z2, mesh) {
  const s = { min: new T.Vector3(Math.min(x1, x2), Math.min(y1, y2), Math.min(z1, z2)), max: new T.Vector3(Math.max(x1, x2), Math.max(y1, y2), Math.max(z1, z2)), mesh, on: true };
  W.solids.push(s); return s;
};
W.syncSolid = function (s, x, y, z, w, h, d) { s.min.set(x - w / 2, y, z - d / 2); s.max.set(x + w / 2, y + h, z + d / 2); };
// a brick box: centre x,z, bottom y
W.box = function (x, y, z, w, h, d, color, o) {
  o = o || {};
  const m = new T.Mesh(X.brickGeo(w, h, d), X.brickMats(color, o.top, o.kind));
  m.position.set(x, y + h / 2, z);
  m.castShadow = o.cast !== false && h > 0.3; m.receiveShadow = true;
  (o.parent || W.root).add(m);
  let s = null;
  if (o.solid !== false) s = W.addSolid(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, m);
  return { mesh: m, solid: s };
};
// floor slab between two corners, top surface at `top`
W.slab = function (x1, z1, x2, z2, top, color, thick) {
  thick = thick || 1;
  const w = Math.abs(x2 - x1), d = Math.abs(z2 - z1);
  return W.box((x1 + x2) / 2, (top || 0) - thick, (z1 + z2) / 2, w, thick, d, color, { cast: false });
};
W.deco = function (geom, color, x, y, z, kind) {
  const m = new T.Mesh(geom, X.mat(color, kind || 'shiny')); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; W.root.add(m); return m;
};

/* ---------- physics ---------- */
const EPS = 0.001;
let curActor = null;
function overlaps(s, x, y, z, r, h) {
  if (s.only && !(curActor && s.only(curActor))) return false;
  return s.on && x + r > s.min.x && x - r < s.max.x && z + r > s.min.z && z - r < s.max.z && y + h > s.min.y && y < s.max.y;
}
W.groundAt = function (x, z, y) {
  let best = -Infinity;
  for (const s of W.solids) {
    if (!s.on || s.only) continue;
    if (x >= s.min.x - 0.05 && x <= s.max.x + 0.05 && z >= s.min.z - 0.05 && z <= s.max.z + 0.05 && s.max.y <= y + 0.05 && s.max.y > best) best = s.max.y;
  }
  return best;
};
// moves actor a = {pos, vel, r, h}; sets a.onGround, a.hitWall
W.move = function (a, dt) {
  const p = a.pos, v = a.vel, r = a.r, h = a.h;
  curActor = a;
  a.hitWall = false;
  // x
  p.x += v.x * dt;
  for (const s of W.solids) if (overlaps(s, p.x, p.y, p.z, r, h)) {
    if (s.max.y - p.y < 0.36 && v.y <= 0.5) { p.y = s.max.y; continue; } // step up small ledges
    if (v.x > 0) p.x = s.min.x - r - EPS; else if (v.x < 0) p.x = s.max.x + r + EPS; else p.x += (p.x < (s.min.x + s.max.x) / 2 ? -1 : 1) * 0.02;
    a.hitWall = true;
  }
  // z
  p.z += v.z * dt;
  for (const s of W.solids) if (overlaps(s, p.x, p.y, p.z, r, h)) {
    if (s.max.y - p.y < 0.36 && v.y <= 0.5) { p.y = s.max.y; continue; }
    if (v.z > 0) p.z = s.min.z - r - EPS; else if (v.z < 0) p.z = s.max.z + r + EPS; else p.z += (p.z < (s.min.z + s.max.z) / 2 ? -1 : 1) * 0.02;
    a.hitWall = true;
  }
  // y
  const wasGround = a.onGround;
  a.onGround = false;
  p.y += v.y * dt;
  for (const s of W.solids) if (overlaps(s, p.x, p.y, p.z, r * 0.9, h)) {
    if (v.y <= 0 && p.y - v.y * dt >= s.max.y - 0.4) { p.y = s.max.y; v.y = 0; a.onGround = true; }
    else if (v.y > 0) { p.y = s.min.y - h - EPS; v.y = 0; }
  }
  // stick to the floor when walking down small steps
  if (!a.onGround && wasGround && v.y <= 0) {
    const gy = W.groundAt(p.x, p.z, p.y);
    if (gy > p.y - 0.4) { p.y = gy; v.y = 0; a.onGround = true; }
  }
};

/* ---------- triggers ---------- */
W.link = function (id) { return W.links[id] || (W.links[id] = { count: 0, needs: 1, fns: [], done: false }); };
W.on = function (id, fn, needs) { const l = W.link(id); l.fns.push(fn); if (needs) l.needs = Math.max(l.needs, needs); if (l.done) fn(); };
W.trigger = function (id) {
  if (!id) return;
  if (typeof id === 'function') return id();
  const l = W.link(id); if (l.done) return;
  l.count++;
  if (l.count >= l.needs) { l.done = true; l.fns.forEach(f => f()); }
};
W.isDone = id => !!(W.links[id] && W.links[id].done);

/* ---------- studs ---------- */
const STUD_GEO = new T.CylinderGeometry(0.17, 0.17, 0.06, 18); STUD_GEO.rotateZ(Math.PI / 2);
const STUD_M = {
  10: new T.MeshPhongMaterial({ color: 0xdfe4ec, emissive: 0x303540, shininess: 90, specular: 0xffffff }),
  100: new T.MeshPhongMaterial({ color: 0xffc62a, emissive: 0x503000, shininess: 90, specular: 0xffffff }),
  1000: new T.MeshPhongMaterial({ color: 0x3a9cff, emissive: 0x0a2a60, shininess: 90, specular: 0xffffff }),
  10000: new T.MeshPhongMaterial({ color: 0xc060ff, emissive: 0x401060, shininess: 90, specular: 0xffffff })
};
W.stud = function (x, y, z, value, vel) {
  value = value || 10;
  const m = new T.Mesh(STUD_GEO, STUD_M[value] || STUD_M[10]);
  if (value >= 1000) m.scale.setScalar(1.4);
  m.position.set(x, y, z); m.rotation.y = Math.random() * 6;
  W.root.add(m);
  const s = { mesh: m, pos: m.position, value, vel: vel || null, age: 0, life: vel ? 14 : Infinity };
  W.studs.push(s);
  if (!vel) W.studTotal += value;
  return s;
};
W.studLine = function (x1, z1, x2, z2, n, y, value) {
  for (let i = 0; i < n; i++) { const t = n === 1 ? 0.5 : i / (n - 1); W.stud(X.lerp(x1, x2, t), (y || 0) + 0.5, X.lerp(z1, z2, t), value || 10); }
};
W.studRing = function (x, z, r, n, y, value) { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; W.stud(x + Math.cos(a) * r, (y || 0) + 0.5, z + Math.sin(a) * r, value || 10); } };
// spray a value's worth of studs out of a point
W.studBurst = function (pos, total, up) {
  const coins = [];
  let left = total;
  [10000, 1000, 100, 10].forEach(v => { while (left >= v && coins.length < 24) { coins.push(v); left -= v; } });
  coins.forEach(v => {
    const a = Math.random() * Math.PI * 2, sp = rnd(1.5, 4);
    W.stud(pos.x, pos.y + 0.4, pos.z, v, new T.Vector3(Math.cos(a) * sp, rnd(5, 9) * (up || 1), Math.sin(a) * sp));
  });
};
W.updateStuds = function (dt, party, magnet) {
  const G = X.G;
  for (let i = W.studs.length - 1; i >= 0; i--) {
    const s = W.studs[i];
    s.age += dt;
    s.mesh.rotation.y += dt * 4;
    if (s.vel) {
      s.vel.y -= 22 * dt;
      s.pos.addScaledVector(s.vel, dt);
      const gy = W.groundAt(s.pos.x, s.pos.z, s.pos.y + 0.3);
      if (s.pos.y < gy + 0.2) { s.pos.y = gy + 0.2; if (s.vel.y < 0) s.vel.y *= -0.45; s.vel.x *= 0.8; s.vel.z *= 0.8; if (Math.abs(s.vel.y) < 1) s.vel.y = 0; }
      if (s.age > s.life - 3) s.mesh.visible = Math.floor(s.age * 8) % 2 === 0;
      if (s.age > s.life || s.pos.y < W.killY) { W.root.remove(s.mesh); W.studs.splice(i, 1); continue; }
    } else s.pos.y += Math.sin(s.age * 3 + s.pos.x) * 0.002;
    if (s.age < 0.35 && s.vel) continue;
    for (const a of party) {
      const dx = a.pos.x - s.pos.x, dy = a.pos.y + 0.7 - s.pos.y, dz = a.pos.z - s.pos.z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < 0.8) { G.addStuds(s.value, s.pos); W.root.remove(s.mesh); W.studs.splice(i, 1); break; }
      if (a.isPlayer && d2 < magnet * magnet) { const d = Math.sqrt(d2), k = Math.min(1, dt * 12 / d); s.pos.x += dx * k; s.pos.y += dy * k; s.pos.z += dz * k; }
    }
  }
};

/* ---------- debris and effects ---------- */
const DEB_GEO = new T.BoxGeometry(0.2, 0.12, 0.2);
W.debris = function (pos, colors, n, force) {
  n = n || 8; force = force || 1;
  for (let i = 0; i < n; i++) {
    const c = Array.isArray(colors) ? colors[i % colors.length] : colors;
    const m = new T.Mesh(DEB_GEO, X.mat(c, 'shiny'));
    const sc = rnd(0.7, 1.6); m.scale.set(sc, 1, sc * rnd(0.5, 1.5));
    m.position.set(pos.x + rnd(-0.3, 0.3), pos.y + rnd(0, 0.6), pos.z + rnd(-0.3, 0.3));
    m.castShadow = true; W.root.add(m);
    const a = Math.random() * Math.PI * 2, sp = rnd(1.5, 5) * force;
    W.debris_.push({ mesh: m, vel: new T.Vector3(Math.cos(a) * sp, rnd(3, 8) * force, Math.sin(a) * sp), spin: new T.Vector3(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)), life: rnd(1.2, 2) });
  }
  while (W.debris_.length > 160) { const d = W.debris_.shift(); W.root.remove(d.mesh); }
};
W.debris_ = [];
const FX_GEO = new T.PlaneGeometry(1, 1);
const PUFF_TEX = X.canvasTex(64, 64, g => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, false);
W.puff = function (pos, color, size, life, vel, add) {
  const m = new T.Mesh(FX_GEO, new T.MeshBasicMaterial({ color, map: PUFF_TEX, transparent: true, opacity: 0.8, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending }));
  m.position.copy(pos); m.scale.setScalar(size || 0.5); W.root.add(m);
  W.fx.push({ mesh: m, vel: vel || new T.Vector3(rnd(-0.5, 0.5), rnd(0.5, 1.5), rnd(-0.5, 0.5)), life: life || 0.6, max: life || 0.6, size: size || 0.5 });
};
W.sparkle = function (pos, color, n) { for (let i = 0; i < (n || 6); i++) W.puff(pos.clone().add(new T.Vector3(rnd(-0.4, 0.4), rnd(0, 0.8), rnd(-0.4, 0.4))), color || 0xfff2a0, 0.25, 0.5, new T.Vector3(rnd(-2, 2), rnd(1, 3), rnd(-2, 2)), true); };
W.updateFx = function (dt, cam) {
  for (let i = W.debris_.length - 1; i >= 0; i--) {
    const d = W.debris_[i]; d.life -= dt;
    d.vel.y -= 20 * dt; d.mesh.position.addScaledVector(d.vel, dt);
    d.mesh.rotation.x += d.spin.x * dt; d.mesh.rotation.y += d.spin.y * dt; d.mesh.rotation.z += d.spin.z * dt;
    const gy = W.groundAt(d.mesh.position.x, d.mesh.position.z, d.mesh.position.y + 0.2);
    if (d.mesh.position.y < gy + 0.06) { d.mesh.position.y = gy + 0.06; d.vel.y *= -0.35; d.vel.x *= 0.6; d.vel.z *= 0.6; d.spin.multiplyScalar(0.6); }
    if (d.life < 0.3) d.mesh.scale.multiplyScalar(0.85);
    if (d.life <= 0) { W.root.remove(d.mesh); W.debris_.splice(i, 1); }
  }
  for (let i = W.fx.length - 1; i >= 0; i--) {
    const f = W.fx[i]; f.life -= dt;
    f.mesh.position.addScaledVector(f.vel, dt);
    f.mesh.quaternion.copy(cam.quaternion);
    const k = f.life / f.max;
    f.mesh.material.opacity = Math.max(0, k * 0.8);
    f.mesh.scale.setScalar(f.size * (1.4 - k * 0.4));
    if (f.life <= 0) { W.root.remove(f.mesh); f.mesh.material.dispose(); W.fx.splice(i, 1); }
  }
};

/* ---------- breakable props ---------- */
function propMesh(type, color) {
  const g = new T.Group();
  const add = (geom, c, x, y, z, kind) => { const m = new T.Mesh(geom, Array.isArray(c) ? c : X.mat(c, kind || 'shiny')); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  let r = 0.5, h = 1, cols;
  switch (type) {
    case 'crate': add(X.brickGeo(1, 1, 1), X.brickMats(color || '#a0703a'), 0, 0.5, 0); add(new T.BoxGeometry(1.02, 0.12, 1.02), '#6b4420', 0, 0.5, 0); r = 0.55; cols = [color || '#a0703a', '#6b4420']; break;
    case 'barrel': add(new T.CylinderGeometry(0.4, 0.4, 1, 14), color || '#8a5a2a', 0, 0.5, 0); add(new T.CylinderGeometry(0.42, 0.42, 0.08, 14), '#444', 0, 0.25, 0); add(new T.CylinderGeometry(0.42, 0.42, 0.08, 14), '#444', 0, 0.75, 0); r = 0.45; cols = [color || '#8a5a2a', '#444']; break;
    case 'chair': add(new T.BoxGeometry(0.9, 0.45, 0.9), color || '#6a1a1a', 0, 0.3, 0); add(new T.BoxGeometry(0.9, 0.8, 0.2), color || '#6a1a1a', 0, 0.8, -0.35); add(new T.BoxGeometry(0.15, 0.4, 0.8), '#4a2a10', -0.45, 0.6, 0); add(new T.BoxGeometry(0.15, 0.4, 0.8), '#4a2a10', 0.45, 0.6, 0); h = 1.2; cols = [color || '#6a1a1a', '#4a2a10']; break;
    case 'table': add(new T.CylinderGeometry(0.6, 0.6, 0.08, 16), color || '#5a3a1a', 0, 0.75, 0); add(new T.CylinderGeometry(0.06, 0.1, 0.75, 8), '#3a2210', 0, 0.37, 0); add(new T.CylinderGeometry(0.1, 0.1, 0.08, 10), '#fff', 0.15, 0.82, 0.1); r = 0.6; cols = [color || '#5a3a1a', '#fff']; break;
    case 'shelf': add(X.brickGeo(1.6, 2.4, 0.5), X.brickMats(color || '#4a2a14'), 0, 1.2, 0); ['#8a1a1a', '#1a4a8a', '#2a6a2a', '#8a6a1a'].forEach((c, i) => { add(new T.BoxGeometry(0.3, 0.45, 0.4), c, -0.5 + i * 0.33, 0.55, 0.06); add(new T.BoxGeometry(0.28, 0.4, 0.4), c, 0.5 - i * 0.33, 1.4, 0.06); }); r = 0.8; h = 2.4; cols = [color || '#4a2a14', '#8a1a1a', '#1a4a8a']; break;
    case 'lamp': add(new T.CylinderGeometry(0.07, 0.1, 2.6, 8), '#1a1a1a', 0, 1.3, 0); add(new T.BoxGeometry(0.4, 0.5, 0.4), '#222', 0, 2.75, 0); add(new T.BoxGeometry(0.3, 0.38, 0.3), '#ffd27a', 0, 2.75, 0, 'glow'); r = 0.3; h = 3; cols = ['#1a1a1a', '#ffd27a']; break;
    case 'case': add(X.brickGeo(1, 0.8, 1), X.brickMats('#5a3a1a'), 0, 0.4, 0); add(new T.BoxGeometry(0.9, 0.7, 0.9), '#bfe6ff', 0, 1.15, 0, 'glass'); add(new T.OctahedronGeometry(0.2), color || '#ffd027', 0, 1.1, 0); r = 0.55; h = 1.5; cols = ['#5a3a1a', '#bfe6ff', color || '#ffd027']; break;
    case 'urn': add(new T.SphereGeometry(0.4, 14, 10), color || '#c8783a', 0, 0.5, 0).scale.set(1, 1.2, 1); add(new T.CylinderGeometry(0.2, 0.28, 0.3, 12), color || '#c8783a', 0, 1.05, 0); r = 0.45; h = 1.2; cols = [color || '#c8783a', '#222']; break;
    case 'statue': add(X.brickGeo(0.8, 0.5, 0.8), X.brickMats('#9a9a9a'), 0, 0.25, 0); add(new T.CylinderGeometry(0.22, 0.3, 1.1, 10), color || '#dcdcdc', 0, 1.05, 0); add(new T.SphereGeometry(0.22, 12, 10), color || '#dcdcdc', 0, 1.8, 0); r = 0.45; h = 2; cols = ['#9a9a9a', color || '#dcdcdc']; break;
    case 'ice': add(X.brickGeo(1.2, 1.2, 1.2), X.brickMats(color || '#bfe8ff'), 0, 0.6, 0); r = 0.65; h = 1.2; cols = [color || '#bfe8ff', '#ffffff']; break;
    case 'sarcophagus': add(X.brickGeo(0.9, 0.6, 2), X.brickMats('#c8a040'), 0, 0.3, 0); add(new T.BoxGeometry(0.7, 0.2, 1.8), '#1a4a8a', 0, 0.7, 0); add(new T.SphereGeometry(0.22, 10, 8), '#d8b050', 0, 0.75, -0.7); r = 0.7; h = 0.9; cols = ['#c8a040', '#1a4a8a']; break;
    case 'gearbox': add(X.brickGeo(1, 1, 1), X.brickMats('#7a5a2a'), 0, 0.5, 0); add(new T.TorusGeometry(0.3, 0.08, 6, 12), '#e8c860', 0, 0.5, 0.52); r = 0.55; cols = ['#7a5a2a', '#e8c860']; break;
    case 'plant': add(new T.CylinderGeometry(0.3, 0.22, 0.5, 10), '#a0502a', 0, 0.25, 0); add(new T.SphereGeometry(0.45, 10, 8), '#2a7a2a', 0, 0.9, 0); r = 0.4; h = 1.3; cols = ['#a0502a', '#2a7a2a']; break;
    case 'painting': add(new T.BoxGeometry(1.4, 1.1, 0.1), '#c8a040', 0, 1.6, 0); add(new T.BoxGeometry(1.2, 0.9, 0.12), color || '#3a5a8a', 0, 1.6, 0.01); r = 0.7; h = 2.2; cols = ['#c8a040', color || '#3a5a8a']; break;
    case 'cart': add(X.brickGeo(1.4, 0.6, 0.9), X.brickMats(color || '#7a2a1a'), 0, 0.6, 0); add(new T.CylinderGeometry(0.3, 0.3, 0.1, 12), '#222', 0.6, 0.3, 0.5).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(0.3, 0.3, 0.1, 12), '#222', -0.6, 0.3, 0.5).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(0.3, 0.3, 0.1, 12), '#222', 0.6, 0.3, -0.5).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(0.3, 0.3, 0.1, 12), '#222', -0.6, 0.3, -0.5).rotation.x = Math.PI / 2; r = 0.75; cols = [color || '#7a2a1a', '#222']; break;
    case 'bomb': add(new T.SphereGeometry(0.45, 14, 10), '#1a1a1a', 0, 0.45, 0); add(new T.CylinderGeometry(0.06, 0.06, 0.3, 6), '#a08060', 0, 1, 0); add(new T.SphereGeometry(0.08, 6, 4), '#ff6a10', 0, 1.18, 0, 'glow'); r = 0.5; cols = ['#1a1a1a', '#ff6a10']; break;
    case 'cage': for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(new T.CylinderGeometry(0.04, 0.04, 2, 6), '#555', Math.cos(a) * 0.7, 1, Math.sin(a) * 0.7); } add(new T.CylinderGeometry(0.8, 0.8, 0.15, 14), '#444', 0, 2, 0); add(new T.CylinderGeometry(0.8, 0.8, 0.15, 14), '#444', 0, 0.07, 0); r = 0.8; h = 2.1; cols = ['#555', '#444']; break;
    case 'bar': add(X.brickGeo(2.4, 1.1, 0.8), X.brickMats('#5a3a1a'), 0, 0.55, 0); for (let i = 0; i < 5; i++) add(new T.CylinderGeometry(0.07, 0.07, 0.35, 8), X.pick(['#2a6a2a', '#8a2a1a', '#d4a017']), -0.8 + i * 0.4, 1.28, 0); r = 1.1; h = 1.4; cols = ['#5a3a1a', '#2a6a2a', '#d4a017']; break;
    case 'trophy': add(new T.BoxGeometry(0.8, 0.6, 0.15), '#5a3a1a', 0, 2, 0); add(new T.ConeGeometry(0.08, 0.7, 6), '#f0e6d0', -0.25, 2.45, 0.1).rotation.z = 0.5; add(new T.ConeGeometry(0.08, 0.7, 6), '#f0e6d0', 0.25, 2.45, 0.1).rotation.z = -0.5; r = 0.45; h = 2.6; cols = ['#5a3a1a', '#f0e6d0']; break;
    case 'mask': add(new T.CylinderGeometry(0.05, 0.05, 1.6, 6), '#5a3a1a', 0, 0.8, 0); add(new T.SphereGeometry(0.35, 12, 8), color || '#f0f0f0', 0, 1.8, 0).scale.set(1, 1.2, 0.4); add(new T.ConeGeometry(0.15, 0.5, 6), '#d4a017', 0.25, 2.2, 0).rotation.z = -0.4; r = 0.4; h = 2.3; cols = [color || '#f0f0f0', '#d4a017']; break;
    case 'pot': add(new T.SphereGeometry(0.38, 12, 10), color || '#b8703a', 0, 0.4, 0).scale.set(1, 1.1, 1); add(new T.CylinderGeometry(0.18, 0.22, 0.22, 10), color || '#b8703a', 0, 0.85, 0); r = 0.4; h = 1; cols = [color || '#b8703a', '#8a4a2a']; break;
    case 'amphora': add(new T.SphereGeometry(0.34, 12, 10), color || '#c8906a', 0, 0.6, 0).scale.set(1, 1.6, 1); add(new T.CylinderGeometry(0.1, 0.14, 0.4, 10), color || '#c8906a', 0, 1.25, 0); add(new T.TorusGeometry(0.12, 0.03, 6, 10), '#a8704a', 0.15, 1.2, 0); r = 0.38; h = 1.4; cols = [color || '#c8906a', '#a8704a']; break;
    case 'hay': add(X.brickGeo(1.2, 0.7, 0.8), X.brickMats(color || '#e8c860'), 0, 0.35, 0); add(new T.BoxGeometry(1.22, 0.06, 0.82), '#a8884a', 0, 0.2, 0); add(new T.BoxGeometry(1.22, 0.06, 0.82), '#a8884a', 0, 0.5, 0); r = 0.65; h = 0.7; cols = [color || '#e8c860', '#a8884a']; break;
    case 'sack': add(new T.SphereGeometry(0.4, 10, 8), color || '#c8b088', 0, 0.38, 0).scale.set(1, 1.1, 0.9); add(new T.CylinderGeometry(0.08, 0.14, 0.2, 8), color || '#c8b088', 0, 0.85, 0); r = 0.42; h = 0.95; cols = [color || '#c8b088', '#8a6a4a']; break;
    case 'fruit': add(X.brickGeo(1, 0.5, 0.8), X.brickMats('#8a6a40'), 0, 0.25, 0); for (let i = 0; i < 8; i++) add(new T.SphereGeometry(0.13, 8, 6), X.pick(['#e8a030', '#c83a2a', '#8ab83a', '#6a3a8a']), -0.3 + (i % 4) * 0.2, 0.6, -0.15 + Math.floor(i / 4) * 0.3); r = 0.55; h = 0.75; cols = ['#8a6a40', '#e8a030', '#c83a2a', '#6a3a8a']; break;
    case 'stool': add(new T.CylinderGeometry(0.3, 0.3, 0.1, 12), color || '#8a6a40', 0, 0.5, 0); [0, 2.1, 4.2].forEach(a => add(new T.CylinderGeometry(0.04, 0.04, 0.5, 6), '#6a4a2a', Math.cos(a) * 0.2, 0.25, Math.sin(a) * 0.2)); r = 0.35; h = 0.6; cols = [color || '#8a6a40']; break;
    case 'woodpile': for (let i = 0; i < 6; i++) add(new T.CylinderGeometry(0.12, 0.12, 1.1, 8), '#8a6a40', -0.25 + (i % 3) * 0.25, 0.12 + Math.floor(i / 3) * 0.22, 0).rotation.x = Math.PI / 2; r = 0.5; h = 0.5; cols = ['#8a6a40', '#a8845a']; break;
    case 'moneytable': add(X.brickGeo(1.8, 0.9, 0.9), X.brickMats('#6a4a2a'), 0, 0.45, 0); for (let i = 0; i < 12; i++) add(new T.CylinderGeometry(0.07, 0.07, 0.03, 10), X.pick(['#e8c040', '#d8d8e0', '#c88a4a']), X.rnd(-0.7, 0.7), 0.92, X.rnd(-0.3, 0.3)); add(new T.BoxGeometry(0.4, 0.25, 0.3), '#8a5a2a', 0.5, 1.02, 0); r = 0.9; h = 1.1; cols = ['#6a4a2a', '#e8c040', '#d8d8e0']; break;
    case 'basketp': add(new T.CylinderGeometry(0.38, 0.28, 0.5, 12), color || '#b8884a', 0, 0.25, 0); for (let i = 0; i < 3; i++) add(new T.SphereGeometry(0.12, 8, 6), X.pick(['#e8a030', '#8ab83a', '#d8a050']), X.rnd(-0.15, 0.15), 0.5, X.rnd(-0.15, 0.15)); r = 0.4; h = 0.6; cols = [color || '#b8884a', '#e8a030']; break;
    default: add(X.brickGeo(0.8, 0.8, 0.8), X.brickMats(color || '#888'), 0, 0.4, 0); r = 0.45; cols = [color || '#888'];
  }
  return { g, r, h, cols };
}
W.breakable = function (type, x, z, o) {
  o = o || {};
  const y = o.y || 0;
  const p = propMesh(type, o.color);
  p.g.position.set(x, y, z); if (o.rot) p.g.rotation.y = o.rot;
  W.root.add(p.g);
  const b = { type, mesh: p.g, pos: p.g.position, r: p.r, h: p.h, hp: o.hp || (type === 'ice' ? 2 : 1), value: o.value || ({ cage: 300, crate: 60, barrel: 50, lamp: 80, shelf: 150, case: 200, statue: 120, pot: 60, amphora: 90, hay: 70, sack: 60, fruit: 110, stool: 40, woodpile: 80, moneytable: 400, basketp: 70 }[type] || 60), cols: p.cols, heart: o.heart, wob: 0, solid: null, onBreak: o.onBreak };
  if (o.solid) b.solid = W.addSolid(x - p.r, y, z - p.r, x + p.r, y + p.h, z + p.r, p.g);
  W.breakables.push(b);
  W.studTotal += b.value;
  return b;
};
W.hitBreakable = function (b, dmg) {
  b.hp -= dmg || 1; b.wob = 0.3;
  if (b.hp > 0) { X.sfx('clack'); return; }
  X.sfx('break');
  W.debris(new T.Vector3(b.pos.x, b.pos.y + b.h * 0.4, b.pos.z), b.cols, 10);
  W.studBurst(new T.Vector3(b.pos.x, b.pos.y + b.h * 0.5, b.pos.z), b.value);
  if (b.heart || Math.random() < 0.08) W.heart(b.pos.x, b.pos.y + 0.6, b.pos.z);
  if (b.solid) b.solid.on = false;
  W.root.remove(b.mesh);
  W.breakables.splice(W.breakables.indexOf(b), 1);
  if (b.onBreak) b.onBreak();
};

/* ---------- hearts ---------- */
const HEART_GEO = (() => { const s = new T.Shape(); s.moveTo(0, -0.25); s.bezierCurveTo(-0.5, 0.05, -0.25, 0.4, 0, 0.18); s.bezierCurveTo(0.25, 0.4, 0.5, 0.05, 0, -0.25); return new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }); })();
W.heart = function (x, y, z) {
  const m = new T.Mesh(HEART_GEO, X.mat('#ff2a4a', 'shiny')); m.position.set(x, y, z); W.root.add(m);
  W.hearts.push({ mesh: m, pos: m.position, vel: new T.Vector3(rnd(-1, 1), 6, rnd(-1, 1)), age: 0 });
};

/* ---------- doors ---------- */
W.door = function (id, x, z, w, h, o) {
  o = o || {};
  const y = o.y || 0, d = o.d || 0.6;
  const g = new T.Group(); g.position.set(x, y, z); W.root.add(g);
  const style = o.style || 'gate';
  if (style === 'gate') {
    for (let i = 0; i < Math.round(w / 0.5); i++) { const bar = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, h, 8), X.mat(o.color || '#2a2a2a', 'shiny')); bar.position.set(-w / 2 + 0.25 + i * 0.5, h / 2, 0); bar.castShadow = true; g.add(bar); }
    [0.3, h - 0.3, h / 2].forEach(yy => { const b = new T.Mesh(new T.BoxGeometry(w, 0.14, 0.14), X.mat(o.color || '#2a2a2a', 'shiny')); b.position.y = yy; g.add(b); });
  } else {
    const m = new T.Mesh(X.brickGeo(w, h, d), X.brickMats(o.color || '#6b4420', true, o.kind)); m.position.y = h / 2; m.castShadow = true; m.receiveShadow = true; g.add(m);
    if (style === 'vault') { const wh = new T.Mesh(new T.TorusGeometry(Math.min(w, h) * 0.25, 0.08, 8, 20), X.mat('#d4a017', 'shiny')); wh.position.set(0, h / 2, d / 2 + 0.05); g.add(wh); }
    if (style === 'crates') { for (let i = 0; i < 3; i++) { const m2 = new T.Mesh(new T.BoxGeometry(w + 0.02, 0.1, d + 0.02), X.mat('#4a2a10')); m2.position.y = h * (i + 1) / 4; g.add(m2); } }
  }
  const s = W.addSolid(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, g);
  const dr = { id, g, solid: s, h, open: false, t: 0, style, y };
  dr.openDoor = () => {
    if (dr.open) return; dr.open = true; s.on = false; X.sfx('door');
    if (style === 'crates') { W.debris(new T.Vector3(x, y + h / 2, z), ['#a0703a', '#6b4420'], 16, 1.3); g.visible = false; }
  };
  dr.closeDoor = () => { if (!dr.open) return; dr.open = false; s.on = true; g.visible = true; X.sfx('door'); };
  if (o.open) { dr.open = true; s.on = false; g.position.y = y - h - 0.1; }
  if (id) W.on(id, dr.openDoor, o.needs);
  W.doors.push(dr);
  return dr;
};

/* ---------- hint icons (who can solve this) ---------- */
W.hintIcon = function (x, y, z, charId) {
  const tex = X.portraitTex[charId]; if (!tex) return null;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.position.set(x, y, z); sp.scale.set(1.1, 1.1, 1); sp.renderOrder = 5; W.root.add(sp);
  const ring = new T.Sprite(new T.SpriteMaterial({ map: RING_TEX, color: X.CHARS[charId].color, transparent: true, depthTest: false }));
  ring.scale.set(1.35, 1.35, 1); ring.renderOrder = 4; ring.position.copy(sp.position); W.root.add(ring);
  const h = { sp, ring, base: y, charId, on: true, hide() { this.on = false; sp.visible = ring.visible = false; } };
  W.hints.push(h); return h;
};
const RING_TEX = X.canvasTex(128, 128, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.fill(); }, false);

/* ---------- lamps to light (light power) ---------- */
// style 'lamp' (an oil lamp in a bowl), 'star' (a star stone that glows) or 'brazier' (a big fire bowl)
W.target = function (x, y, z, id, o) {
  o = o || {};
  const g = new T.Group(); g.position.set(x, y, z); (o.parent || W.root).add(g);
  const style = o.style || 'lamp';
  let flame;
  if (style === 'star') {
    const sh = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 0.22 : 0.5; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, -Math.sin(a) * r); }
    const st = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }), X.mat('#8a8a9a', 'shiny').clone()); st.position.z = -0.06; if (o.rotY) g.rotation.y = o.rotY; g.add(st);
    flame = st;
  } else {
    const big = style === 'brazier' ? 1.8 : 1;
    const bowl = new T.Mesh(new T.CylinderGeometry(0.32 * big, 0.18 * big, 0.22 * big, 14), X.mat('#b8703a', 'shiny')); g.add(bowl);
    if (o.post !== false) { const post = new T.Mesh(new T.CylinderGeometry(0.06 * big, 0.1 * big, 1.1, 8), X.mat('#7a6a5a', 'shiny')); post.position.y = -0.66; g.add(post); }
    const wick = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.1, 6), X.mat('#2a2a2a')); wick.position.y = 0.14 * big; g.add(wick);
    flame = new T.Group(); flame.visible = false; flame.position.y = 0.3 * big; g.add(flame);
    flame.add(new T.Mesh(new T.ConeGeometry(0.13 * big, 0.42 * big, 8), X.mat('#ffb030', 'add')));
    const inner = new T.Mesh(new T.ConeGeometry(0.07 * big, 0.25 * big, 8), X.mat('#fff2a0', 'glow')); inner.position.y = -0.05; flame.add(inner);
  }
  const t = { g, id, hit: false, r: o.r || 0.9, onHit: o.onHit, style, flame, hint: o.noHint ? null : W.hintIcon(x, y + 1.1, z, o.who || X.SOLVER.light) };
  t.pos = () => g.getWorldPosition(new T.Vector3());
  t.reset = () => { t.hit = false; g.visible = true; if (style === 'star') flame.material.color.set('#8a8a9a'); else { flame.visible = false; if (t.light) { g.remove(t.light); t.light = null; } } };
  W.targets.push(t); return t;
};
W.hitTarget = function (t) {
  if (t.hit) return; t.hit = true; X.sfx('ding');
  if (t.style === 'star') { t.flame.material.color.set('#fff2a0'); t.flame.material.emissive && t.flame.material.emissive.set('#a08a20'); }
  else { t.flame.visible = true; t.light = new T.PointLight(0xffb050, 1.1, 8); t.light.position.y = 0.6; t.g.add(t.light); }
  if (t.hint) t.hint.hide();
  W.sparkle(t.pos(), 0xfff0a0, 12);
  if (t.onHit) t.onHit(t); else W.trigger(t.id);
};

/* ---------- golden rings (hook power: shepherd's crook, fishing line) ---------- */
W.ring = function (x, y, z, id, o) {
  o = o || {};
  const g = new T.Group(); g.position.set(x, y, z); (o.parent || W.root).add(g);
  const tor = new T.Mesh(new T.TorusGeometry(0.32, 0.08, 10, 20), X.mat('#ffcc33', 'shiny')); g.add(tor);
  const plate = new T.Mesh(new T.BoxGeometry(0.3, 0.3, 0.1), X.mat('#444', 'shiny')); plate.position.set(0, 0.32, -0.05); g.add(plate);
  const r = { g, id, done: false, onPull: o.onPull, multi: o.multi, hint: o.noHint ? null : W.hintIcon(x, y + 1.1, z, o.who || X.SOLVER.hook) };
  r.pos = () => g.getWorldPosition(new T.Vector3());
  W.rings.push(r); return r;
};

/* ---------- levers (anyone hits them) ---------- */
W.lever = function (x, z, id, o) {
  o = o || {};
  const y = o.y || 0;
  const g = new T.Group(); g.position.set(x, y, z); W.root.add(g);
  const base = new T.Mesh(X.brickGeo(0.8, 0.4, 0.6), X.brickMats('#555')); base.position.y = 0.2; base.castShadow = true; g.add(base);
  const stick = new T.Group(); stick.position.y = 0.4; g.add(stick);
  const st = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.8, 8), X.mat('#999', 'shiny')); st.position.y = 0.4; stick.add(st);
  const knob = new T.Mesh(new T.SphereGeometry(0.12, 10, 8), X.mat('#e02020', 'shiny')); knob.position.y = 0.8; stick.add(knob);
  stick.rotation.x = 0.6;
  const l = { g, stick, id, pos: g.position, pulled: false };
  W.levers.push(l); return l;
};
W.pullLever = function (l) {
  if (l.pulled) return; l.pulled = true; X.sfx('lever'); l.stick.rotation.x = -0.6;
  l.stick.children[1].material = X.mat('#30d040', 'shiny');
  W.trigger(l.id);
};

/* ---------- heavy cracked stones (strong power) ---------- */
W.cracked = function (x, y, z, w, h, d, o) {
  o = o || {};
  const b = W.box(x, y, z, w, h, d, o.color || '#b8a888', { kind: 'crack' });
  const c = { mesh: b.mesh, solid: b.solid, hp: o.hp || 3, id: o.id, value: o.value || 400, color: o.color || '#b8a888', pos: new T.Vector3(x, y + h / 2, z), w, d, h,
    hint: o.noHint ? null : W.hintIcon(x, y + h + 0.9, z + d / 2, o.who || X.SOLVER.strong), onBreak: o.onBreak };
  W.cracks = W.cracks || []; W.cracks.push(c);
  W.studTotal += c.value;
  return c;
};
W.hitCracked = function (c) {
  c.hp--; X.sfx('break'); c.mesh.position.x += rnd(-0.08, 0.08);
  W.debris(c.pos, [c.color, '#555'], 5);
  if (c.hp > 0) return;
  c.solid.on = false; W.root.remove(c.mesh);
  W.debris(c.pos, [c.color, '#666', '#444'], 22, 1.4);
  W.studBurst(c.pos, c.value);
  if (c.hint) c.hint.hide();
  W.cracks.splice(W.cracks.indexOf(c), 1);
  W.trigger(c.id);
  if (c.onBreak) c.onBreak();
};

/* ---------- fire (water power puts it out) ---------- */
W.flame = function (x1, z1, x2, z2, o) {
  o = o || {};
  const y = o.y || 0;
  const g = new T.Group(); W.root.add(g);
  const fl = [];
  const w = Math.abs(x2 - x1), d = Math.abs(z2 - z1);
  const floor = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ color: 0xff5a10, transparent: true, opacity: 0.35, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.set((x1 + x2) / 2, y + 0.03, (z1 + z2) / 2); g.add(floor);
  const n = Math.min(60, Math.round(w * d / 1.5));
  for (let i = 0; i < n; i++) {
    const c = new T.Mesh(new T.ConeGeometry(rnd(0.2, 0.35), rnd(0.7, 1.4), 6), X.mat(X.pick(['#ff7a10', '#ffb020', '#ff4a10']), 'add'));
    c.position.set(rnd(Math.min(x1, x2) + 0.3, Math.max(x1, x2) - 0.3), y + 0.4, rnd(Math.min(z1, z2) + 0.3, Math.max(z1, z2) - 0.3)); g.add(c); fl.push(c);
  }
  const light = new T.PointLight(0xff7a20, 1.4, 10); light.position.set((x1 + x2) / 2, y + 1.5, (z1 + z2) / 2); g.add(light);
  const f = { g, fl, light, on: true, min: new T.Vector2(Math.min(x1, x2), Math.min(z1, z2)), max: new T.Vector2(Math.max(x1, x2), Math.max(z1, z2)), y, back: o.back,
    hint: o.noHint ? null : W.hintIcon((x1 + x2) / 2, y + 2.4, Math.max(z1, z2), o.who || X.SOLVER.water) };
  f.out = () => { if (!f.on) return; f.on = false; g.visible = false; X.sfx('steam'); if (f.hint) f.hint.hide(); for (let i = 0; i < 20; i++) W.puff(new T.Vector3(rnd(f.min.x, f.max.x), y + 0.5, rnd(f.min.y, f.max.y)), 0xdddddd, 1, 1.5); };
  if (o.id) W.on(o.id, f.out);
  W.flames.push(f); return f;
};

/* ---------- lookout towers (hide power sneaks past) ---------- */
W.eye = function (x, z, r, o) {
  o = o || {};
  const y = o.y || 0;
  const g = new T.Group(); g.position.set(x, y, z); W.root.add(g);
  [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(p => { const leg = new T.Mesh(new T.BoxGeometry(0.16, 2.6, 0.16), X.mat('#6a4a2a', 'shiny')); leg.position.set(p[0], 1.3, p[1]); leg.castShadow = true; g.add(leg); });
  const deck = new T.Mesh(X.brickGeo(1.5, 0.2, 1.5), X.brickMats('#8a6a40')); deck.position.y = 2.7; g.add(deck);
  const ball = new T.Group(); ball.position.y = 2.8; g.add(ball);
  const guard = X.makeFig(o.guard || 'soldier'); guard.root.rotation.y = 0; ball.add(guard.root);
  const lamp = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), X.mat('#ffc040', 'glow')); lamp.position.set(0.3, 1.0, 0.35); ball.add(lamp);
  const disc = new T.Mesh(new T.CircleGeometry(r, 32), new T.MeshBasicMaterial({ color: 0xffc040, transparent: true, opacity: 0.25, depthWrite: false }));
  disc.rotation.x = -Math.PI / 2; disc.position.set(x, y + 0.04, z); W.root.add(disc);
  const cone = new T.Mesh(new T.ConeGeometry(r, 3.5, 24, 1, true), new T.MeshBasicMaterial({ color: 0xffd060, transparent: true, opacity: 0.08, depthWrite: false, side: T.DoubleSide }));
  cone.position.set(x, y + 1.75, z); W.root.add(cone);
  const e = { g, ball, guard, lamp, disc, cone, x, z, y, r, on: true, back: o.back, hint: o.noHint ? null : W.hintIcon(x, y + 4.9, z, o.who || X.SOLVER.hide) };
  e.off = () => { if (!e.on) return; e.on = false; disc.visible = cone.visible = false; lamp.visible = false; if (e.hint) e.hint.hide(); X.sfx('switch'); guard.cheer = true; };
  if (o.id) W.on(o.id, e.off);
  W.eyes.push(e); return e;
};

/* ---------- build piles ---------- */
W.build = function (x, z, result, o) {
  o = o || {};
  const y = o.y || 0;
  const g = new T.Group(); g.position.set(x, y, z); W.root.add(g);
  const bricks = [];
  const cols = o.colors || ['#d01a1a', '#1a5ad0', '#f0c020', '#2a9a3a', '#eeeeee'];
  for (let i = 0; i < 9; i++) {
    const m = new T.Mesh(X.brickGeo(0.5, 0.3, 0.5 * (1 + (i % 3))), X.brickMats(cols[i % cols.length]));
    m.position.set(rnd(-0.6, 0.6), 0.15 + Math.floor(i / 4) * 0.3, rnd(-0.6, 0.6)); m.rotation.y = rnd(0, 3); m.castShadow = true; g.add(m); bricks.push({ m, base: m.position.clone() });
  }
  const b = { g, bricks, pos: g.position, progress: 0, done: false, result, value: o.value || 300, label: o.label || 'Build' };
  W.builds.push(b); W.studTotal += b.value; return b;
};
W.updateBuild = function (b, dt, building) {
  if (b.done) return;
  const t = performance.now() / 1000;
  b.bricks.forEach((k, i) => { k.m.position.y = k.base.y + Math.max(0, Math.sin(t * 6 + i)) * (building ? 0.5 : 0.12); if (building) k.m.rotation.y += dt * 5; });
  if (building) {
    b.progress += dt / 1.5;
    if (Math.random() < 0.4) X.sfx('build');
    if (b.progress >= 1) {
      b.done = true; W.root.remove(b.g); X.sfx('built');
      const before = W.root.children.length;
      b.result(b);
      const made = W.root.children.slice(before);
      made.forEach(m => { if (m.isMesh || m.isGroup) { m.userData.popT = 0; m.userData.popS = m.scale.clone(); m.scale.multiplyScalar(0.01); W.popping.push(m); } });
      W.studBurst(new T.Vector3(b.pos.x, b.pos.y + 1, b.pos.z), b.value);
      W.sparkle(new T.Vector3(b.pos.x, b.pos.y + 0.5, b.pos.z), 0xffffff, 14);
    }
  }
};
W.popping = [];
// run fn and make whatever it adds pop into place
W.popIn = function (fn) {
  const before = W.root.children.length;
  fn();
  W.root.children.slice(before).forEach(m => { m.userData.popT = 0; m.userData.popS = m.scale.clone(); m.scale.multiplyScalar(0.01); W.popping.push(m); });
  X.sfx('built');
};
W.updatePop = function (dt) {
  for (let i = W.popping.length - 1; i >= 0; i--) {
    const m = W.popping[i]; m.userData.popT += dt * 3;
    const k = Math.min(1, m.userData.popT), s = k < 1 ? k * (1.2 - 0.2 * k) * 1.05 : 1;
    m.scale.copy(m.userData.popS).multiplyScalar(Math.max(0.01, s));
    if (k >= 1) { m.scale.copy(m.userData.popS); W.popping.splice(i, 1); }
  }
};
// handy build results
W.stairs = function (x, z, dirZ, steps, stepH, w, color) {
  for (let i = 0; i < steps; i++) W.box(x, 0, z + dirZ * i * 0.9, w || 2, stepH * (i + 1), 0.9, color || '#d0a040');
};

/* ---------- treasures (3 per level) ---------- */
const STAR_GEO = (() => { const sh = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.22 : 0.52; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const g = new T.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }); g.translate(0, 0, -0.07); return g; })();
W.STAR_GEO = STAR_GEO;
W.artifact = function (x, y, z, idx) {
  const g = new T.Group(); g.position.set(x, y + 0.8, z); W.root.add(g);
  g.add(new T.Mesh(STAR_GEO, X.mat('#ffcf3a', 'shiny')));
  const core = new T.Mesh(new T.SphereGeometry(0.14, 12, 10), X.mat('#fff6c0', 'glow')); core.position.z = 0.1; g.add(core);
  const light = new T.PointLight(0xffd060, 1, 4); g.add(light);
  const a = { g, pos: g.position, idx, got: false };
  W.artifacts.push(a); return a;
};

/* ---------- exit pad ---------- */
W.exitPad = function (x, z, o) {
  o = o || {};
  const y = o.y || 0;
  const g = new T.Group(); g.position.set(x, y, z); W.root.add(g);
  const pad = new T.Mesh(new T.CylinderGeometry(1.4, 1.5, 0.2, 28), X.mat('#2a2a2a', 'shiny')); pad.position.y = 0.1; g.add(pad);
  const ring = new T.Mesh(new T.TorusGeometry(1.25, 0.08, 8, 28), X.mat('#ffe070', 'glow')); ring.rotation.x = Math.PI / 2; ring.position.y = 0.22; g.add(ring);
  const beam = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 6, 24, 1, true), new T.MeshBasicMaterial({ color: 0xffe070, transparent: true, opacity: 0.15, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); beam.position.y = 3; g.add(beam);
  W.exit = { g, pos: g.position, needs: o.needs || null, ring, beam };
  return W.exit;
};

// W.checkpoint(z) is a line across a straight path; W.checkpoint(z, x, y) is a spot you reach in an open area
W.checkpoint = function (z, x, y) { W.checkpoints.push({ z, x: x || 0, y: y || 0, at: x != null }); W.checkpoints.sort((a, b) => b.z - a.z); };
// a hint: W.hintZone(z, text, zMin) for "past this line", or W.hintZone({at:[x, z, r]} or {area:[x1, z1, x2, z2]}, text)
W.hintZone = function (z, text, zMin) { const h = typeof z === 'object' ? Object.assign({ text, shown: false }, z) : { z, text, zMin, shown: false }; W.hintZones.push(h); return h; };
// is p inside a trigger zone? o.at = [x, z, r] (circle), o.area = [x1, z1, x2, z2] (box), or o.z / o.zMin (a band across the level) with optional o.x / o.xr.
// o.y with o.yr limits the height too.
W.inZone = function (o, p) {
  if (o.y != null && Math.abs(p.y - o.y) > (o.yr || 2.5)) return false;
  if (o.at) return Math.hypot(p.x - o.at[0], p.z - o.at[1]) < (o.at[2] || 3);
  if (o.area) return p.x > Math.min(o.area[0], o.area[2]) && p.x < Math.max(o.area[0], o.area[2]) && p.z > Math.min(o.area[1], o.area[3]) && p.z < Math.max(o.area[1], o.area[3]);
  if (o.z == null) return false;
  return p.z < o.z && p.z > (o.zMin == null ? -1e9 : o.zMin) && (o.xr == null || Math.abs(p.x - (o.x || 0)) < o.xr);
};
W.bounce = function (x, z, o) {
  o = o || {};
  const g = W.deco(new T.CylinderGeometry(0.8, 0.9, 0.3, 18), '#30a0ff', x, (o.y || 0) + 0.15, z);
  W.deco(new T.CylinderGeometry(0.6, 0.6, 0.05, 18), '#ffffff', x, (o.y || 0) + 0.32, z);
  W.pads.push({ x, z, y: o.y || 0, power: o.power || 17, mesh: g });
};

/* ---------- story: non-player figures and in-level cutscenes ---------- */
W.npc = function (id, x, y, z, yaw, o) {
  o = o || {};
  W.removeNpc(o.key || id);
  const f = X.makeFig(id);
  f.root.position.set(x, y || 0, z); f.root.rotation.y = yaw || 0;
  if (o.scale) f.root.scale.setScalar(o.scale);
  W.root.add(f.root);
  const n = { id, f, pos: f.root.position, anim: o.anim || {} };
  W.npcs[o.key || id] = n; return n;
};
W.removeNpc = function (key, poof) {
  const n = W.npcs[key]; if (!n) return;
  if (poof) W.sparkle(new T.Vector3(n.pos.x, n.pos.y + 1, n.pos.z), 0xffffff, 10);
  W.root.remove(n.f.root); delete W.npcs[key];
};
// a cutscene that plays when the player walks past z (or stands on a pad). o: {z, xr, pad:[x,z,y], needs, lines, to:[x,y,z], party, theme, pre, post, goal}
W.cineZone = function (o) {
  const s = Object.assign({ done: false }, o);
  if (o.pad) {
    const g = new T.Group(); g.position.set(o.pad[0], o.pad[2] || 0, o.pad[1]); W.root.add(g);
    const pad = new T.Mesh(new T.CylinderGeometry(1.4, 1.5, 0.2, 28), X.mat('#2a2a2a', 'shiny')); pad.position.y = 0.1; g.add(pad);
    const ring = new T.Mesh(new T.TorusGeometry(1.25, 0.08, 8, 28), X.mat('#7ad8ff', 'glow')); ring.rotation.x = Math.PI / 2; ring.position.y = 0.22; g.add(ring);
    const beam = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 6, 24, 1, true), new T.MeshBasicMaterial({ color: 0x7ad8ff, transparent: true, opacity: 0.15, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); beam.position.y = 3; g.add(beam);
    s.padG = g; s.ring = ring;
  }
  W.scenes.push(s); return s;
};

/* ---------- scenery (no collision) ---------- */
W.lampPost = function (x, z, y) {
  y = y || 0;
  W.deco(new T.CylinderGeometry(0.07, 0.11, 2.8, 8), '#1a1a1a', x, y + 1.4, z);
  W.deco(new T.BoxGeometry(0.42, 0.5, 0.42), '#222', x, y + 2.95, z);
  W.deco(new T.BoxGeometry(0.32, 0.38, 0.32), '#ffd27a', x, y + 2.95, z, 'glow');
};
W.wallLamp = function (x, y, z, side) {
  W.deco(new T.BoxGeometry(0.15, 0.4, 0.3), '#c8962a', x - side * 0.05, y, z);
  W.deco(new T.SphereGeometry(0.16, 10, 8), '#ffe2a0', x - side * 0.22, y + 0.25, z, 'glow');
};
W.torch = function (x, y, z, side) {
  W.deco(new T.CylinderGeometry(0.05, 0.07, 0.6, 6), '#5a3a1a', x - side * 0.1, y, z).rotation.z = side * 0.4;
  W.deco(new T.ConeGeometry(0.14, 0.4, 6), '#ff9a20', x - side * 0.25, y + 0.42, z, 'add');
};
W.rug = function (x, z, w, d, color, border, y) {
  W.box(x, y || 0, z, w, 0.04, d, border || '#c8962a', { solid: false, top: false, cast: false });
  W.box(x, (y || 0) + 0.01, z, w - 0.4, 0.04, d - 0.4, color, { solid: false, top: false, cast: false });
};
W.palm = function (x, z, y, h) {
  y = y || 0; h = h || 4;
  for (let i = 0; i < 5; i++) W.deco(new T.CylinderGeometry(0.16, 0.2, h / 5, 8), i % 2 ? '#8a6a3a' : '#7a5a2a', x + i * 0.05, y + h / 10 + i * h / 5, z);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const l = W.deco(new T.BoxGeometry(0.4, 0.06, 2.2), '#3a8a3a', x + Math.cos(a) * 0.9, y + h, z + Math.sin(a) * 0.9); l.rotation.y = -a + Math.PI / 2; l.rotation.x = 0.35; }
};
W.tree = function (x, z, y, kind) {
  y = y || 0;
  W.deco(new T.CylinderGeometry(0.18, 0.25, 1.6, 8), '#5a3a1a', x, y + 0.8, z);
  if (kind === 'pine') { [0, 0.8, 1.5].forEach((k, i) => W.deco(new T.ConeGeometry(1.2 - i * 0.3, 1.4, 8), i % 2 ? '#2a5a3a' : '#1f4a30', x, y + 2 + k, z)); W.deco(new T.ConeGeometry(0.5, 0.5, 8), '#f4f8fa', x, y + 3.8, z); }
  else if (kind === 'acacia') { W.deco(new T.CylinderGeometry(1.8, 1.4, 0.5, 10), '#5a7a2a', x, y + 2.4, z); }
  else W.deco(new T.SphereGeometry(1.1, 10, 8), '#2a6a2a', x, y + 2.3, z);
};
W.hut = function (x, z, r, color) {
  W.box(x, 0, z, r * 2, 2, r * 2, color || '#c8a060', { solid: true });
  W.deco(new T.ConeGeometry(r * 1.6, 1.8, 8), '#a8863a', x, 2.9, z);
};
W.chandelier = function (x, y, z, light) {
  W.deco(new T.CylinderGeometry(0.03, 0.03, 2, 6), '#555', x, y + 1, z);
  const r = W.deco(new T.TorusGeometry(0.7, 0.07, 6, 16), '#d4a017', x, y, z); r.rotation.x = Math.PI / 2;
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; W.deco(new T.SphereGeometry(0.08, 6, 4), '#ffd080', x + Math.cos(a) * 0.7, y + 0.15, z + Math.sin(a) * 0.7, 'glow'); }
  if (light) { const l = new T.PointLight(0xffc870, 0.9, 10); l.position.set(x, y - 0.5, z); W.root.add(l); }
};
W.banner = function (x, y, z, color, rotY, h) {
  const b = W.deco(new T.BoxGeometry(1, h || 2, 0.05), color, x, y, z); b.rotation.y = rotY || 0;
  W.deco(new T.BoxGeometry(1.2, 0.08, 0.08), '#d4a017', x, y + (h || 2) / 2, z).rotation.y = rotY || 0;
};
W.painting = function (x, y, z, rotY, color) {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = rotY || 0; W.root.add(g);
  const fr = new T.Mesh(new T.BoxGeometry(1.4, 1.1, 0.08), X.mat('#c8962a', 'shiny')); g.add(fr);
  const pic = new T.Mesh(new T.BoxGeometry(1.15, 0.85, 0.1), X.mat(color || X.pick(['#3a5a8a', '#8a3a2a', '#4a6a3a', '#6a4a7a']), 'plain')); g.add(pic);
  const sun = new T.Mesh(new T.CircleGeometry(0.12, 10), X.mat('#ffe080', 'glow')); sun.position.set(0.3, 0.2, 0.06); g.add(sun);
  return g;
};
W.gondola = function (x, z, rotY) {
  const g = new T.Group(); g.position.set(x, -1.1, z); g.rotation.y = rotY || 0; W.root.add(g);
  const hull = new T.Mesh(new T.BoxGeometry(0.9, 0.4, 4), X.mat('#111', 'shiny')); g.add(hull);
  const prow = new T.Mesh(new T.BoxGeometry(0.1, 0.8, 0.3), X.mat('#d4d4d4', 'shiny')); prow.position.set(0, 0.5, 2.1); g.add(prow);
  const seat = new T.Mesh(new T.BoxGeometry(0.7, 0.2, 0.8), X.mat('#8a1a2a')); seat.position.set(0, 0.3, -0.3); g.add(seat);
  W.updaters.push((dt) => { g.position.y = -1.1 + Math.sin(performance.now() / 700 + x) * 0.06; });
  return g;
};
W.archFacade = function (x, z1, z2, h, color, side) {
  // a row of Venetian arches painted on a building's front
  const face = x - side * 0.02;
  for (let z = z1 - 1.2; z > z2 + 0.6; z -= 2) {
    W.deco(new T.BoxGeometry(0.06, 1.6, 0.9), '#2a1a14', face, 1.2, z);
    W.deco(new T.CylinderGeometry(0.45, 0.45, 0.06, 12, 1, false, 0, Math.PI), '#2a1a14', face, 2, z).rotation.set(0, 0, Math.PI / 2);
    W.deco(new T.BoxGeometry(0.08, 0.9, 0.6), '#ffd27a', face, 3.6, z, 'glow');
    W.deco(new T.BoxGeometry(0.3, 0.08, 0.9), '#f0e6d0', face - side * 0.1, 3.05, z);
  }
  W.deco(new T.BoxGeometry(0.2, 0.25, Math.abs(z1 - z2)), '#f0e6d0', face - side * 0.05, h - 0.4, (z1 + z2) / 2);
};
W.bunting = function (x1, x2, y, z, n) {
  n = n || 9;
  for (let i = 0; i < n; i++) { const t = i / (n - 1); const f = W.deco(new T.ConeGeometry(0.18, 0.35, 3), X.pick(['#d02a2a', '#2a5ad0', '#f0c020', '#2a9a3a', '#ffffff']), X.lerp(x1, x2, t), y - Math.sin(t * Math.PI) * 0.6, z); f.rotation.x = Math.PI; }
};
W.organ = function (x, z, rotY) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY || 0; W.root.add(g);
  const base = new T.Mesh(X.brickGeo(3, 1.2, 1.2), X.brickMats('#4a2a14')); base.position.y = 0.6; g.add(base);
  for (let i = 0; i < 11; i++) { const h = 1.5 + Math.abs(5 - i) * -0.15 + 1.5; const p = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, h, 8), X.mat('#d4a017', 'shiny')); p.position.set(-1.3 + i * 0.26, 1.2 + h / 2, -0.3); g.add(p); }
  const keys = new T.Mesh(new T.BoxGeometry(2.4, 0.08, 0.4), X.mat('#f4f4f4')); keys.position.set(0, 1.22, 0.4); g.add(keys);
};
W.fallingBuilding = function (x, z, w, h, d, color, dir, delay) {
  // a building that topples like a domino when its scene fires
  const g = new T.Group(); g.position.set(x + dir * w / 2, 0, z); W.root.add(g);
  const m = new T.Mesh(X.brickGeo(w, h, d), X.brickMats(color)); m.position.set(-dir * w / 2, h / 2, 0); m.castShadow = true; g.add(m);
  const fb = { g, t: -(delay || 0), on: false, dir };
  fb.go = () => { fb.on = true; };
  W.updaters.push((dt) => {
    if (!fb.on || fb.done) return;
    fb.t += dt; if (fb.t < 0) return;
    g.rotation.z = -dir * Math.min(Math.PI / 2, fb.t * fb.t * 1.6);
    if (g.rotation.z * -dir >= Math.PI / 2 - 0.01) { fb.done = true; X.sfx('boom'); X.G.shake = 0.5; for (let i = 0; i < 10; i++) W.puff(new T.Vector3(x + dir * h * 0.6 + X.rnd(-2, 2), 0.5, z + X.rnd(-2, 2)), 0xd8c8b0, 1.6, 1.4); }
  });
  return fb;
};

/* ---------- guards who patrol (nobody fights: if a guard sees you, he walks you back) ---------- */
// o: {path: [[x,z], ...] to walk in a loop, y, view (how far he sees), speed, who (portrait for the hide hint)}
W.guard = function (type, x, z, o) {
  o = o || {};
  const f = X.makeFig(type || 'soldier');
  const y = o.y || 0;
  f.root.position.set(x, y, z); W.root.add(f.root);
  const view = o.view || 5;
  const fan = new T.Mesh(new T.CircleGeometry(view, 24, Math.PI / 2 - 1.15, 2.3), new T.MeshBasicMaterial({ color: 0xffc040, transparent: true, opacity: 0.18, depthWrite: false }));
  fan.rotation.x = -Math.PI / 2; W.root.add(fan);
  const alert = new T.Sprite(new T.SpriteMaterial({ map: ALERT_TEX, transparent: true, depthTest: false })); alert.scale.set(0.8, 0.8, 1); alert.visible = false; alert.renderOrder = 6; f.root.add(alert); alert.position.y = 2.3;
  const path = (o.path || [[x, z]]).map(p => new T.Vector3(p[0], y, p[1]));
  const g = { type, f, pos: f.root.position, vel: new T.Vector3(), r: 0.35, h: 1.5, path, pi: 0, wait: 0, view, speed: o.speed || 2, chase: false, lost: 0, home: new T.Vector3(x, y, z), yaw: o.yaw != null ? o.yaw : Math.PI, fan, alert, onGround: false, cool: 0 };
  W.enemies.push(g); return g;
};
const ALERT_TEX = X.canvasTex(64, 64, g => { g.fillStyle = '#ffd030'; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); g.fillStyle = '#5a1a10'; g.font = 'bold 48px Arial'; g.textAlign = 'center'; g.fillText('!', 32, 49); }, false);
W.updateEnemies = function (dt, players) {
  const G = X.G;
  if (!Array.isArray(players)) players = [players];
  for (const e of W.enemies) {
    e.cool -= dt;
    // watch the closest player
    let player = players[0], best = Infinity;
    for (const pl of players) { if (pl.dead) continue; const d = Math.hypot(pl.pos.x - e.pos.x, pl.pos.z - e.pos.z); if (d < best) { best = d; player = pl; } }
    const dx = player.pos.x - e.pos.x, dz = player.pos.z - e.pos.z, dist = Math.hypot(dx, dz);
    const fw = { x: Math.sin(e.yaw), z: Math.cos(e.yaw) };
    const inFront = dist < 0.01 || (dx * fw.x + dz * fw.z) / dist > 0.4;
    const canSee = !player.invisible && !player.dead && G.mode === 'play' && Math.abs(player.pos.y - e.pos.y) < 2.5 && e.cool <= 0;
    if (canSee && ((dist < e.view && inFront) || dist < 1.6)) { if (!e.chase) { X.sfx('alarm'); } e.chase = true; e.lost = 0; }
    let tx = null, tz = null, sp = e.speed;
    if (e.chase) {
      if (!canSee || dist > e.view + 4) { e.lost += dt; if (e.lost > 1.2) e.chase = false; }
      tx = player.pos.x; tz = player.pos.z; sp = 3.7;
      if (dist < 0.95 && canSee) { G.caught(e, player); e.chase = false; e.cool = 2.5; e.pos.copy(e.home); e.pi = 0; }
    } else if (e.path.length > 1) {
      const p = e.path[e.pi];
      if (Math.hypot(p.x - e.pos.x, p.z - e.pos.z) < 0.3) { if (e.wait <= 0) e.wait = 1.2; e.wait -= dt; if (e.wait <= 0) e.pi = (e.pi + 1) % e.path.length; }
      else { tx = p.x; tz = p.z; }
    } else if (Math.hypot(e.home.x - e.pos.x, e.home.z - e.pos.z) > 0.3) { tx = e.home.x; tz = e.home.z; }
    else e.yaw += Math.sin(G.t * 0.6 + e.home.x) * dt * 0.6;
    let mx = 0, mz = 0;
    if (tx != null) { const ddx = tx - e.pos.x, ddz = tz - e.pos.z, d = Math.hypot(ddx, ddz); if (d > 0.05) { mx = ddx / d; mz = ddz / d; e.yaw = Math.atan2(mx, mz); } }
    const k = Math.min(1, dt * 8);
    e.vel.x += (mx * sp - e.vel.x) * k; e.vel.z += (mz * sp - e.vel.z) * k;
    e.vel.y -= 28 * dt;
    W.move(e, dt);
    if (e.onGround && e.hitWall && e.chase) e.vel.y = 8;
    if (e.pos.y < W.killY) { e.pos.copy(e.home); e.vel.set(0, 0, 0); }
    e.f.root.rotation.y += ((e.yaw - e.f.root.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 8);
    e.fan.position.set(e.pos.x, e.pos.y + 0.05, e.pos.z); e.fan.rotation.z = e.f.root.rotation.y + Math.PI;
    e.fan.material.color.setHex(e.chase ? 0xff4020 : 0xffc040); e.fan.material.opacity = player.invisible ? 0.08 : 0.18;
    e.alert.visible = e.chase;
    X.animFig(e.f, { speed: Math.hypot(e.vel.x, e.vel.z), air: !e.onGround }, dt);
  }
};

/* ---------- power spots: a glowing circle that the right character solves with Power (or Use) ---------- */
// who: the character id whose power is needed (anyone with the same power, and Jesus, can solve it). who null = anyone.
// o: {id, label (hint text), fn(t), r, value, y, hint: false to hide the floating portrait}
W.task = function (x, y, z, who, o) {
  o = o || {};
  const g = new T.Group(); g.position.set(x, y || 0, z); W.root.add(g);
  const col = who ? X.CHARS[who].color : '#ffe070';
  const ring = new T.Mesh(new T.TorusGeometry(o.r ? o.r * 0.55 : 0.9, 0.07, 8, 28), X.mat(col, 'glow')); ring.rotation.x = Math.PI / 2; ring.position.y = 0.08; g.add(ring);
  const glow = new T.Mesh(new T.CircleGeometry(o.r ? o.r * 0.55 : 0.9, 28), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.2, depthWrite: false })); glow.rotation.x = -Math.PI / 2; glow.position.y = 0.06; g.add(glow);
  const t = { g, ring, pos: g.position, who, id: o.id, label: o.label || 'Press <b>Power</b> here', fn: o.fn, r: o.r || 1.8, value: o.value || 300, done: false, needs: o.needs,
    hint: who && o.hint !== false ? W.hintIcon(x, (y || 0) + (o.hintY || 2.6), z, who) : null };
  if (t.hint) t.hint.label = t.label;
  W.studTotal += t.value;
  W.tasks.push(t); return t;
};
W.solveTask = function (t, a) {
  if (t.done) return; t.done = true; W.root.remove(t.g);
  if (t.hint) t.hint.hide();
  X.sfx('built'); W.sparkle(new T.Vector3(t.pos.x, t.pos.y + 1, t.pos.z), 0xfff0a0, 16);
  W.studBurst(new T.Vector3(t.pos.x, t.pos.y + 1, t.pos.z), t.value);
  if (t.fn) t.fn(t, a);
  if (t.id) W.trigger(t.id);
};

/* ---------- collectibles for Big Moments (sheep, flowers, palm branches, fish, baskets, jars...) ---------- */
const COL = {};
function itemModel(kind) {
  const g = new T.Group();
  const add = (geom, c, x, y, z, k) => { const m = new T.Mesh(geom, X.mat(c, k || 'shiny')); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  switch (kind) {
    case 'sheep': return W.animalModel('sheep');
    case 'lamb': { const s = W.animalModel('sheep'); s.scale.setScalar(0.7); return s; }
    case 'flower': add(new T.CylinderGeometry(0.03, 0.03, 0.5, 6), '#3a8a3a', 0, 0.25, 0); ['#ff6a8a', '#ffd040', '#ffffff'].forEach((c, i) => add(new T.SphereGeometry(0.13, 8, 6), c, Math.cos(i * 2.1) * 0.13, 0.55, Math.sin(i * 2.1) * 0.13)); break;
    case 'palm': for (let i = 0; i < 7; i++) { const l = add(new T.BoxGeometry(0.5, 0.03, 0.12), '#3a9a3a', (i - 3) * 0.06, 0.2 + i * 0.12, 0); l.rotation.z = (i % 2 ? 0.5 : -0.5); } add(new T.CylinderGeometry(0.02, 0.02, 1.0, 6), '#5a7a2a', 0, 0.5, 0); break;
    case 'fish': add(new T.SphereGeometry(0.2, 10, 8), '#8ab0c8', 0, 0.3, 0).scale.set(1.6, 0.8, 0.5); add(new T.ConeGeometry(0.15, 0.25, 4), '#6a90a8', -0.38, 0.3, 0).rotation.z = Math.PI / 2; break;
    case 'basket': add(new T.CylinderGeometry(0.35, 0.25, 0.35, 12), '#b8884a', 0, 0.18, 0); add(new T.TorusGeometry(0.3, 0.03, 6, 14, Math.PI), '#8a5a2a', 0, 0.36, 0); add(new T.SphereGeometry(0.12, 8, 6), '#d8a050', 0.08, 0.38, 0); break;
    case 'bread': add(new T.SphereGeometry(0.2, 10, 8), '#d8a050', 0, 0.2, 0).scale.set(1.3, 0.7, 1); break;
    case 'jar': add(new T.CylinderGeometry(0.25, 0.32, 0.8, 12), '#c8b8a0', 0, 0.4, 0); add(new T.CylinderGeometry(0.18, 0.25, 0.12, 12), '#b8a890', 0, 0.86, 0); break;
    case 'coin': add(new T.CylinderGeometry(0.28, 0.28, 0.06, 18), '#e8e8f0', 0, 0.5, 0).rotation.x = Math.PI / 2; break;
    case 'wood': for (let i = 0; i < 3; i++) add(new T.BoxGeometry(0.9, 0.12, 0.18), '#a87a4a', 0, 0.1 + i * 0.13, (i - 1) * 0.05).rotation.y = i * 0.3; break;
    case 'scroll': add(new T.CylinderGeometry(0.1, 0.1, 0.5, 10), '#efe4c4', 0, 0.4, 0).rotation.z = Math.PI / 2; add(new T.CylinderGeometry(0.04, 0.04, 0.6, 6), '#6a4220', 0, 0.4, 0).rotation.z = Math.PI / 2; break;
    case 'stone': add(X.brickGeo(0.6, 1.0, 0.4), '#c8b898', 0, 0.5, 0); add(new T.BoxGeometry(0.4, 0.06, 0.41), '#8a7a5a', 0, 0.7, 0); break;
    case 'spice': add(new T.CylinderGeometry(0.15, 0.18, 0.35, 10), '#e0d8c0', 0, 0.18, 0); add(new T.SphereGeometry(0.12, 8, 6), '#a85a2a', 0, 0.38, 0); break;
    case 'cloak': add(new T.BoxGeometry(0.9, 0.06, 0.6), X.pick(['#a83a3a', '#3a6ab8', '#6a8a3a', '#a8783a']), 0, 0.05, 0); break;
    case 'bucket': add(new T.CylinderGeometry(0.25, 0.2, 0.35, 12), '#8a6a4a', 0, 0.18, 0); add(new T.CylinderGeometry(0.22, 0.22, 0.02, 12), '#4a8ac8', 0, 0.32, 0, 'glow'); break;
    case 'dove': return W.animalModel('dove');
    default: add(new T.OctahedronGeometry(0.3), '#ffe070', 0, 0.4, 0);
  }
  return g;
}
W.itemModel = itemModel;
// o: {value, msg, y, who (only that power can pick it up), float (bob in the air), onGet}
W.collect = function (kind, x, z, id, o) {
  o = o || {};
  const y = o.y || 0;
  const g = itemModel(kind); g.position.set(x, y, z); W.root.add(g);
  const halo = new T.Mesh(new T.TorusGeometry(0.6, 0.04, 6, 20), X.mat('#ffe070', 'glow')); halo.rotation.x = Math.PI / 2; halo.position.y = 0.05; g.add(halo);
  const c = { g, kind, pos: g.position, base: y, id, value: o.value || 150, msg: o.msg, who: o.who, onGet: o.onGet, got: false, wander: o.wander ? { cx: x, cz: z, r: o.wander, t: Math.random() * 9 } : null };
  W.collects.push(c); W.studTotal += c.value; return c;
};
W.updateCollects = function (dt, a, canSolve) {
  for (const c of W.collects) {
    if (c.got) continue;
    c.g.children[c.g.children.length - 1].rotation.z += dt * 2;
    if (c.wander) { c.wander.t += dt * 0.4; c.pos.x = c.wander.cx + Math.sin(c.wander.t) * c.wander.r; c.pos.z = c.wander.cz + Math.sin(c.wander.t * 0.7) * c.wander.r * 0.6; c.g.rotation.y = Math.cos(c.wander.t) > 0 ? Math.PI / 2 : -Math.PI / 2; }
    else if (c.kind !== 'sheep' && c.kind !== 'lamb' && c.kind !== 'stone' && c.kind !== 'jar') { c.g.rotation.y += dt * 1.5; c.pos.y = c.base + 0.15 + Math.sin(X.G.t * 3 + c.pos.x) * 0.1; }
    if (a.dead || Math.hypot(a.pos.x - c.pos.x, a.pos.z - c.pos.z) > 1.2 || Math.abs(a.pos.y - c.base) > 1.6) continue;
    if (c.who && !canSolve(a, c.who)) { if (!c.warned) { c.warned = true; X.G.message(`Only <b>${X.CHARS[c.who].name}</b> can do that.`, 2); } continue; }
    c.got = true; W.root.remove(c.g);
    X.sfx(c.kind === 'sheep' || c.kind === 'lamb' ? 'baa' : 'heart'); W.sparkle(new T.Vector3(c.pos.x, c.pos.y + 0.6, c.pos.z), 0xfff0a0, 12);
    W.studBurst(new T.Vector3(c.pos.x, c.pos.y + 0.6, c.pos.z), c.value);
    if (c.msg) X.G.message(c.msg, 2.2);
    if (c.onGet) c.onGet(c);
    if (c.id) W.trigger(c.id);
  }
};

/* ---------- Big Moments: a named goal with a progress bar (the game's version of a boss) ---------- */
// o: {z, zMin, name, id, needs, lines (story first), msg, onStart, onDone}. Things that W.trigger(id) fill the bar.
W.moment = function (o) {
  const m = Object.assign({ started: false }, o);
  if (o.needs) W.link(o.id).needs = Math.max(W.link(o.id).needs, o.needs);
  W.on(o.id, () => { if (X.G.boss && X.G.boss.moment === m) X.G.bossDefeated(); if (o.onDone) o.onDone(); });
  m.start = () => {
    if (m.started) return; m.started = true;
    const go = () => { X.G.startBoss({ name: m.name, moment: m, meter: true, id: null, update() {} }); if (m.msg) X.G.message(m.msg, 4); if (m.onStart) m.onStart(); };
    if (m.lines && !X.G.free) X.G.cine(m.lines.map(x => Object.assign({}, x)), go); else go();
  };
  if (o.z != null || o.at || o.area) W.updaters.push(() => { if (!m.started && X.G.mode === 'play' && (!m.needsDone || W.isDone(m.needsDone)) && X.G.players().some(p => W.inZone(m, p.pos))) m.start(); });
  return m;
};

/* ---------- water (Jesus can walk on it; o.walk lets others too) ---------- */
W.water = function (x1, z1, x2, z2, y, o) {
  o = o || {};
  const w = Math.abs(x2 - x1), d = Math.abs(z2 - z1);
  const m = new T.Mesh(new T.PlaneGeometry(w, d, Math.max(1, Math.round(w / 2)), Math.max(1, Math.round(d / 2))), new T.MeshPhongMaterial({ color: o.color || 0x3a7ab8, transparent: true, opacity: 0.78, shininess: 90, specular: 0x88aacc, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); W.root.add(m);
  const walk = o.walk || (a => a.def && a.def.ability === 'all');
  const s = W.addSolid(Math.min(x1, x2), y - 1, Math.min(z1, z2), Math.max(x1, x2), y, Math.max(z1, z2), m); s.only = walk;
  const wa = { mesh: m, y, min: s.min, max: s.max, solid: s, rough: o.rough || 0, base: m.geometry.attributes.position.array.slice() };
  W.waters = W.waters || []; W.waters.push(wa);
  // anyone who falls in pops back to the last safe spot
  W.updaters.push((dt, p) => {
    const pa = m.geometry.attributes.position, b = wa.base, t = X.G.t;
    for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(t * 2 + b[i * 3] * 0.6 + b[i * 3 + 1] * 0.4) * (0.08 + wa.rough));
    pa.needsUpdate = true;
  });
  return wa;
};
/* ---------- projectiles ---------- */
const SHOT_GEO = new T.SphereGeometry(0.1, 8, 6);
W.shot = function (from, to, o) {
  o = o || {};
  const m = new T.Mesh(SHOT_GEO, new T.MeshBasicMaterial({ color: o.color || 0xffee88 }));
  if (o.size) m.scale.setScalar(o.size);
  m.position.copy(from); W.root.add(m);
  const dir = to.clone().sub(from).normalize();
  const s = { mesh: m, pos: m.position, vel: dir.multiplyScalar(o.speed || 25), owner: o.owner || 'player', kind: o.kind || 'bullet', dmg: o.dmg || 1, life: o.life || 1.6, trail: o.trail };
  W.shots.push(s); return s;
};
W.updateShots = function (dt, player) {
  const G = X.G;
  for (let i = W.shots.length - 1; i >= 0; i--) {
    const s = W.shots[i];
    s.life -= dt;
    const steps = 3; let dead = s.life <= 0;
    for (let k = 0; k < steps && !dead; k++) {
      s.pos.addScaledVector(s.vel, dt / steps);
      for (const so of W.solids) if (so.on && s.pos.x > so.min.x && s.pos.x < so.max.x && s.pos.y > so.min.y && s.pos.y < so.max.y && s.pos.z > so.min.z && s.pos.z < so.max.z) { dead = true; break; }
      if (s.owner === 'player') {
        if (s.kind === 'bullet') for (const t of W.targets) if (!t.hit && t.g.visible && t.pos().distanceTo(s.pos) < t.r) { W.hitTarget(t); dead = true; break; }
        if (dead) break;
        if (G.boss && G.boss.hitShot && G.boss.hitShot(s)) { dead = true; break; }
      } else if (!player.dead) {
        if (Math.abs(s.pos.x - player.pos.x) < 0.45 && Math.abs(s.pos.z - player.pos.z) < 0.45 && s.pos.y > player.pos.y && s.pos.y < player.pos.y + player.h) { G.hurtPlayer(s.dmg, s.pos.clone().sub(s.vel)); dead = true; }
      }
    }
    if (s.trail && Math.random() < 0.6) W.puff(s.pos.clone(), s.trail, 0.25, 0.3, new T.Vector3(0, 0.3, 0), true);
    if (dead) { W.root.remove(s.mesh); s.mesh.material.dispose(); W.shots.splice(i, 1); }
  }
};
})(window.XB);

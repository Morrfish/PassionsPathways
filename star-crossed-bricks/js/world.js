/* Star-Crossed Bricks: the level world. Solid bricks, physics, studs, breakables, puzzles (targets, rings, levers,
   cracked bricks, poison weeds, lookout lanterns, build piles), doors, arenas, enemies, projectiles and debris. */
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
    artifacts: [], hearts: [], enemies: [], shots: [], debris_: [], cracks: [], hintZones: [], popping: [], fx: [], links: {}, checkpoints: [], hints: [], arenas: [],
    updaters: [], scenes: [], npcs: {}, batchList: {}, keepOut: [], exit: null, studTotal: 0, killY: -8, pads: [], water: null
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
  m.userData.box = { x, y, z, w, h, d, color, o };
  m.castShadow = o.cast !== false && h > 0.3; m.receiveShadow = true;
  (o.parent || W.root).add(m);
  let s = null;
  if (o.solid !== false) s = W.addSolid(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, m);
  m.userData.solid = s;
  return { mesh: m, solid: s };
};
// floor slab between two corners, top surface at `top`
W.slab = function (x1, z1, x2, z2, top, color, thick) {
  thick = thick || 1;
  const w = Math.abs(x2 - x1), d = Math.abs(z2 - z1);
  return W.box((x1 + x2) / 2, (top || 0) - thick, (z1 + z2) / 2, w, thick, d, color, { cast: false });
};
// open a hole through walls and scenery: every brick box whose footprint overlaps the rectangle is cut around it.
// Floors (boxes whose top is at or below yMin, default 0.05) are left alone.
W.cut = function (x1, z1, x2, z2, yMin) {
  yMin = yMin == null ? 0.05 : yMin;
  const ax1 = Math.min(x1, x2), ax2 = Math.max(x1, x2), az1 = Math.min(z1, z2), az2 = Math.max(z1, z2);
  W.root.children.slice().forEach(m => {
    const b = m.userData && m.userData.box; if (!b) return;
    if (b.y + b.h <= yMin + 0.001) return;
    const bx1 = b.x - b.w / 2, bx2 = b.x + b.w / 2, bz1 = b.z - b.d / 2, bz2 = b.z + b.d / 2;
    if (bx2 <= ax1 || bx1 >= ax2 || bz2 <= az1 || bz1 >= az2) return;
    W.root.remove(m);
    if (m.userData.solid) m.userData.solid.on = false;
    const o = Object.assign({}, b.o);
    const piece = (px1, px2, pz1, pz2) => { if (px2 - px1 > 0.05 && pz2 - pz1 > 0.05) W.box((px1 + px2) / 2, b.y, (pz1 + pz2) / 2, px2 - px1, b.h, pz2 - pz1, b.color, o); };
    piece(bx1, Math.min(bx2, ax1), bz1, bz2);
    piece(Math.max(bx1, ax2), bx2, bz1, bz2);
    const mx1 = Math.max(bx1, ax1), mx2 = Math.min(bx2, ax2);
    piece(mx1, mx2, bz1, Math.min(bz2, az1));
    piece(mx1, mx2, Math.max(bz1, az2), bz2);
  });
  // batched scenery inside the hole goes too
  Object.values(W.batchList).forEach(b => { b.items = b.items.filter(it => { const e = it.m.elements; return !(e[12] > ax1 && e[12] < ax2 && e[14] > az1 && e[14] < az2 && e[13] > yMin); }); });
  // windows and other small decorations floating inside the hole go too
  W.root.children.slice().forEach(m => {
    if (!m.isMesh || m.userData.box || !m.userData.deco) return;
    const p = m.position; if (p.x > ax1 && p.x < ax2 && p.z > az1 && p.z < az2 && p.y > yMin) W.root.remove(m);
  });
};
W.deco = function (geom, color, x, y, z, kind) {
  const m = new T.Mesh(geom, X.mat(color, kind || 'shiny')); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; m.userData.deco = true; W.root.add(m); return m;
};

/* ---------- batched scenery: many small decorations merged into a few meshes, so they cost little to draw ---------- */
const _q = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'YXZ'), _p = new T.Vector3(), _s = new T.Vector3();
W.bAdd = function (geom, color, kind, x, y, z, ry, sx, sy, sz, rx, rz) {
  kind = kind || 'plain';
  const key = color + '|' + kind + '|' + Math.floor(z / 40);
  _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(sx || 1, sy || sx || 1, sz || sx || 1);
  (W.batchList[key] = W.batchList[key] || { color, kind, items: [] }).items.push({ geom, m: new T.Matrix4().compose(_p, _q, _s) });
};
// a little builder for one object made of several parts, placed at x,y,z and turned by ry
W.kit = function (x, y, z, ry) {
  const c = Math.cos(ry || 0), sn = Math.sin(ry || 0);
  return { add(geom, color, kind, lx, ly, lz, lry, sx, sy, sz, lrx, lrz) { W.bAdd(geom, color, kind, x + lx * c + lz * sn, y + ly, z - lx * sn + lz * c, (ry || 0) + (lry || 0), sx, sy, sz, lrx, lrz); return this; } };
};
W.flushBatch = function () {
  Object.values(W.batchList).forEach(b => {
    let n = 0;
    const parts = b.items.map(it => {
      const src = it.geom.userData.ni || (it.geom.userData.ni = it.geom.index ? it.geom.toNonIndexed() : it.geom);
      const g = src.clone(); g.applyMatrix4(it.m); n += g.attributes.position.count; return g;
    });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    let o = 0;
    parts.forEach(g => {
      const c = g.attributes.position.count;
      pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
      o += c; g.dispose();
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    geo.computeBoundingSphere();
    const m = new T.Mesh(geo, X.mat(b.color, b.kind));
    m.castShadow = b.kind !== 'glow' && b.kind !== 'add' && b.kind !== 'glass'; m.receiveShadow = true;
    W.root.add(m);
  });
  W.batchList = {};
};

/* ---------- physics ---------- */
const EPS = 0.001;
function overlaps(s, x, y, z, r, h) {
  return s.on && x + r > s.min.x && x - r < s.max.x && z + r > s.min.z && z - r < s.max.z && y + h > s.min.y && y < s.max.y;
}
W.groundAt = function (x, z, y) {
  let best = -Infinity;
  for (const s of W.solids) {
    if (!s.on) continue;
    if (x >= s.min.x - 0.05 && x <= s.max.x + 0.05 && z >= s.min.z - 0.05 && z <= s.max.z + 0.05 && s.max.y <= y + 0.05 && s.max.y > best) best = s.max.y;
  }
  return best;
};
// moves actor a = {pos, vel, r, h}; sets a.onGround, a.hitWall
W.move = function (a, dt) {
  const p = a.pos, v = a.vel, r = a.r, h = a.h;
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
const PI2 = Math.PI / 2;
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
    case 'stall': add(X.brickGeo(1.8, 0.9, 1), X.brickMats('#8a5a2a'), 0, 0.45, 0); [-0.8, 0.8].forEach(x => add(new T.CylinderGeometry(0.05, 0.05, 2.2, 6), '#5a3a1a', x, 1.1, -0.4)); for (let i = 0; i < 6; i++) add(new T.BoxGeometry(0.3, 0.06, 1.3), i % 2 ? (color || '#c82a2a') : '#f4f0e8', -0.75 + i * 0.3, 2.15, 0).rotation.x = 0.25; ['#e83a2a', '#f0a020', '#6ab02a', '#c83ac8', '#f0d020'].forEach((c, i) => add(new T.SphereGeometry(0.13, 8, 6), c, -0.6 + i * 0.3, 1.0, 0.1)); r = 0.95; h = 2.3; cols = ['#8a5a2a', color || '#c82a2a', '#f0a020']; break;
    case 'basket': add(new T.CylinderGeometry(0.4, 0.3, 0.5, 12), '#b88a4a', 0, 0.25, 0); for (let i = 0; i < 5; i++) add(new T.SphereGeometry(0.14, 8, 6), color || X.pick(['#e83a2a', '#f0a020', '#6ab02a', '#7a2a9a']), X.rnd(-0.18, 0.18), 0.55, X.rnd(-0.18, 0.18)); r = 0.42; h = 0.8; cols = ['#b88a4a', color || '#e83a2a']; break;
    case 'cake': add(new T.CylinderGeometry(0.45, 0.45, 0.3, 16), '#f4e8d8', 0, 0.85, 0); add(new T.CylinderGeometry(0.32, 0.32, 0.25, 16), '#f0c8d0', 0, 1.12, 0); add(new T.SphereGeometry(0.08, 8, 6), '#d01a2a', 0, 1.3, 0); add(new T.BoxGeometry(1, 0.7, 1), color || '#6a3a1a', 0, 0.35, 0); r = 0.55; h = 1.4; cols = ['#f4e8d8', '#f0c8d0', '#d01a2a']; break;
    case 'candles': add(new T.CylinderGeometry(0.08, 0.2, 1.4, 8), '#d4a017', 0, 0.7, 0); for (let i = 0; i < 3; i++) { add(new T.CylinderGeometry(0.05, 0.05, 0.3, 6), '#f8f4e8', -0.3 + i * 0.3, 1.55, 0); add(new T.ConeGeometry(0.05, 0.12, 6), '#ffb030', -0.3 + i * 0.3, 1.78, 0, 'glow'); } add(new T.BoxGeometry(0.7, 0.05, 0.08), '#d4a017', 0, 1.4, 0); r = 0.35; h = 1.9; cols = ['#d4a017', '#f8f4e8']; break;
    case 'flowerpot': add(new T.CylinderGeometry(0.35, 0.25, 0.5, 10), '#c86a3a', 0, 0.25, 0); for (let i = 0; i < 6; i++) add(new T.SphereGeometry(0.12, 8, 6), color || X.pick(['#e8304a', '#f4f4f4', '#f0a0c0']), X.rnd(-0.2, 0.2), X.rnd(0.6, 0.85), X.rnd(-0.2, 0.2)); add(new T.SphereGeometry(0.3, 8, 6), '#2a7a2a', 0, 0.6, 0); r = 0.38; h = 0.9; cols = ['#c86a3a', '#2a7a2a', color || '#e8304a']; break;
    case 'sack': { const sk = add(new T.SphereGeometry(0.38, 12, 8), color || '#c8aa78', 0, 0.34, 0); sk.scale.set(1, 0.95, 0.8); add(new T.CylinderGeometry(0.1, 0.16, 0.22, 8), color || '#c8aa78', 0, 0.74, 0); add(new T.TorusGeometry(0.11, 0.03, 5, 10), '#6a4a2a', 0, 0.7, 0).rotation.x = PI2; r = 0.4; h = 0.9; cols = [color || '#c8aa78', '#6a4a2a']; break; }
    case 'crates': add(X.brickGeo(1, 1, 1), X.brickMats(color || '#a0703a'), 0, 0.5, 0); add(X.brickGeo(0.8, 0.8, 0.8), X.brickMats('#b8844a'), 0.05, 1.4, 0.05).rotation.y = 0.35; add(new T.BoxGeometry(1.02, 0.12, 1.02), '#6b4420', 0, 0.5, 0); r = 0.55; h = 1.8; cols = [color || '#a0703a', '#b8844a', '#6b4420']; break;
    case 'amphora': add(new T.SphereGeometry(0.32, 12, 10), color || '#c06a3a', 0, 0.5, 0).scale.set(1, 1.35, 1); add(new T.CylinderGeometry(0.1, 0.14, 0.3, 10), color || '#c06a3a', 0, 1.0, 0); add(new T.CylinderGeometry(0.14, 0.14, 0.05, 10), '#8a4a2a', 0, 1.16, 0); add(new T.TorusGeometry(0.12, 0.03, 5, 10, Math.PI), color || '#c06a3a', 0.16, 0.95, 0).rotation.z = -1.2; add(new T.TorusGeometry(0.12, 0.03, 5, 10, Math.PI), color || '#c06a3a', -0.16, 0.95, 0).rotation.z = 1.2 + Math.PI; add(new T.CylinderGeometry(0.14, 0.1, 0.12, 10), color || '#c06a3a', 0, 0.06, 0); r = 0.38; h = 1.2; cols = [color || '#c06a3a', '#8a4a2a']; break;
    case 'bush': [[0, 0.5, 0, 0.55], [0.35, 0.4, 0.1, 0.38], [-0.32, 0.42, -0.05, 0.4], [0.05, 0.85, 0, 0.36]].forEach(b => add(new T.SphereGeometry(b[3], 10, 8), color || '#2f7a32', b[0], b[1], b[2])); for (let i = 0; i < 5; i++) add(new T.SphereGeometry(0.07, 6, 4), X.pick(['#e8304a', '#f4f4f4', '#f0c020']), X.rnd(-0.5, 0.5), X.rnd(0.5, 1.0), 0.35); r = 0.6; h = 1.2; cols = [color || '#2f7a32', '#1f5a22', '#e8304a']; break;
    case 'lemon': add(new T.CylinderGeometry(0.32, 0.24, 0.5, 10), '#c86a3a', 0, 0.25, 0); add(new T.CylinderGeometry(0.33, 0.33, 0.06, 10), '#a8542a', 0, 0.5, 0); add(new T.CylinderGeometry(0.05, 0.07, 0.8, 6), '#5a3a1a', 0, 0.9, 0); add(new T.SphereGeometry(0.5, 10, 8), color || '#2f7a32', 0, 1.55, 0); for (let i = 0; i < 6; i++) { const a = i * 1.05; add(new T.SphereGeometry(0.08, 6, 4), '#f4d020', Math.cos(a) * 0.42, 1.5 + (i % 2) * 0.2, Math.sin(a) * 0.42); } r = 0.45; h = 2.1; cols = ['#c86a3a', color || '#2f7a32', '#f4d020']; break;
    case 'pot': add(new T.CylinderGeometry(0.45, 0.35, 0.55, 14), '#2a2a2a', 0, 0.42, 0); add(new T.TorusGeometry(0.45, 0.05, 6, 16), '#3a3a3a', 0, 0.7, 0).rotation.x = PI2; [0, 2.1, 4.2].forEach(a => add(new T.CylinderGeometry(0.04, 0.04, 0.2, 5), '#2a2a2a', Math.cos(a) * 0.3, 0.07, Math.sin(a) * 0.3)); add(new T.CylinderGeometry(0.4, 0.4, 0.04, 14), color || '#c87a3a', 0, 0.66, 0); r = 0.5; h = 0.8; cols = ['#2a2a2a', color || '#c87a3a']; break;
    case 'books': for (let i = 0; i < 4; i++) add(new T.BoxGeometry(0.6 - i * 0.05, 0.14, 0.45 - i * 0.03), ['#8a1a1a', '#1a4a8a', '#2a6a2a', '#8a6a1a'][i], X.rnd(-0.05, 0.05), 0.07 + i * 0.14, 0).rotation.y = X.rnd(-0.3, 0.3); add(new T.CylinderGeometry(0.05, 0.05, 0.25, 6), '#f8f4e8', 0.1, 0.7, 0); add(new T.ConeGeometry(0.04, 0.1, 6), '#ffb030', 0.1, 0.87, 0, 'glow'); r = 0.35; h = 0.9; cols = ['#8a1a1a', '#1a4a8a', '#f8f4e8']; break;
    case 'chest': add(X.brickGeo(1.1, 0.6, 0.7), X.brickMats(color || '#7a4a22'), 0, 0.3, 0); add(new T.CylinderGeometry(0.35, 0.35, 1.1, 12, 1, false, 0, Math.PI), color || '#7a4a22', 0, 0.6, 0).rotation.z = PI2; [-0.4, 0.4].forEach(x => add(new T.BoxGeometry(0.08, 0.62, 0.74), '#d4a017', x, 0.32, 0)); add(new T.BoxGeometry(0.16, 0.16, 0.06), '#d4a017', 0, 0.55, 0.36); r = 0.6; h = 1; cols = [color || '#7a4a22', '#d4a017']; break;
    case 'hay': add(X.brickGeo(1.2, 0.7, 0.8), X.brickMats(color || '#e0c060', false), 0, 0.35, 0); [-0.3, 0.3].forEach(x => add(new T.BoxGeometry(0.05, 0.72, 0.82), '#8a6a2a', x, 0.35, 0)); r = 0.6; h = 0.7; cols = [color || '#e0c060', '#c8a040']; break;
    case 'wine': [-0.35, 0.35].forEach(x => add(new T.BoxGeometry(0.12, 0.35, 0.9), '#5a3a1a', x, 0.17, 0)); add(new T.CylinderGeometry(0.42, 0.42, 1.0, 14), color || '#8a5a2a', 0, 0.72, 0).rotation.z = PI2; [-0.3, 0.3].forEach(x => add(new T.CylinderGeometry(0.44, 0.44, 0.06, 14), '#444', x, 0.72, 0).rotation.z = PI2); add(new T.CylinderGeometry(0.05, 0.05, 0.1, 6), '#3a2a1a', 0.51, 0.72, 0).rotation.z = PI2; r = 0.55; h = 1.15; cols = [color || '#8a5a2a', '#444']; break;
    case 'jars': add(X.brickGeo(1.2, 0.7, 0.6), X.brickMats('#6a4a2a'), 0, 0.35, 0); ['#7aa04a', '#c8a040', '#a0402a', '#6a8ac8'].forEach((c, i) => { add(new T.CylinderGeometry(0.11, 0.11, 0.28, 8), '#d8e8e0', -0.42 + i * 0.28, 0.84, 0, 'glass'); add(new T.CylinderGeometry(0.09, 0.09, 0.18, 8), c, -0.42 + i * 0.28, 0.8, 0); add(new T.CylinderGeometry(0.08, 0.08, 0.06, 8), '#8a5a2a', -0.42 + i * 0.28, 1.0, 0); }); r = 0.6; h = 1.05; cols = ['#6a4a2a', '#7aa04a', '#c8a040']; break;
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
  const b = { type, mesh: p.g, pos: p.g.position, r: p.r, h: p.h, hp: o.hp || (type === 'ice' ? 2 : 1), value: o.value || ({ stall: 160, basket: 50, sack: 40, crates: 90, amphora: 70, bush: 60, lemon: 80, pot: 70, books: 60, chest: 200, hay: 40, wine: 90, jars: 90, cake: 120, candles: 90, flowerpot: 50, bomb: 300, cage: 400, bar: 250, trophy: 150, mask: 120, crate: 60, barrel: 50, lamp: 80, shelf: 150, case: 200, statue: 120, sarcophagus: 250, painting: 120 }[type] || 60), cols: p.cols, heart: o.heart, wob: 0, solid: null, onBreak: o.onBreak };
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

/* ---------- targets (rifle) ---------- */
const TARGET_TEX = X.canvasTex(128, 128, g => { ['#d01a1a', '#ffffff', '#d01a1a', '#ffffff', '#d01a1a'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(64, 64, 62 - i * 12.5, 0, 7); g.fill(); }); }, false);
W.target = function (x, y, z, id, o) {
  o = o || {};
  const g = new T.Group(); g.position.set(x, y, z); (o.parent || W.root).add(g);
  const disc = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.1, 24), [X.mat('#8a6a2a', 'shiny'), new T.MeshLambertMaterial({ map: TARGET_TEX }), X.mat('#8a6a2a', 'shiny')]);
  disc.rotation.x = Math.PI / 2; if (o.rotY) g.rotation.y = o.rotY; g.add(disc);
  disc.rotation.y = -Math.PI / 2;
  const t = { g, id, hit: false, r: o.r || 0.8, onHit: o.onHit, hint: o.noHint ? null : W.hintIcon(x, y + 1.1, z, 'balthasar') };
  t.pos = () => g.getWorldPosition(new T.Vector3());
  t.reset = () => { t.hit = false; g.visible = true; disc.material[1] = new T.MeshLambertMaterial({ map: TARGET_TEX }); };
  W.targets.push(t); return t;
};
W.hitTarget = function (t) {
  if (t.hit) return; t.hit = true; X.sfx('ding');
  t.g.children[0].material[1] = X.mat('#3ad04a', 'glow');
  if (t.hint) t.hint.hide();
  W.sparkle(t.pos(), 0x9aff9a, 10);
  if (t.onHit) t.onHit(t); else W.trigger(t.id);
};

/* ---------- rings (Nemo's hook) ---------- */
W.ring = function (x, y, z, id, o) {
  o = o || {};
  const g = new T.Group(); g.position.set(x, y, z); (o.parent || W.root).add(g);
  const tor = new T.Mesh(new T.TorusGeometry(0.32, 0.08, 10, 20), X.mat('#ffcc33', 'shiny')); g.add(tor);
  const plate = new T.Mesh(new T.BoxGeometry(0.3, 0.3, 0.1), X.mat('#444', 'shiny')); plate.position.set(0, 0.32, -0.05); g.add(plate);
  const r = { g, id, done: false, onPull: o.onPull, multi: o.multi, hint: o.noHint ? null : W.hintIcon(x, y + 1.1, z, 'juliet') };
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

/* ---------- cracked bricks (Hyde) ---------- */
W.cracked = function (x, y, z, w, h, d, o) {
  o = o || {};
  const b = W.box(x, y, z, w, h, d, o.color || '#9a9aa6', { kind: 'crack' });
  const c = { mesh: b.mesh, solid: b.solid, hp: o.hp || 3, id: o.id, value: o.value || 400, color: o.color || '#9a9aa6', pos: new T.Vector3(x, y + h / 2, z), w, d, h,
    hint: o.noHint ? null : W.hintIcon(x, y + h + 0.9, z + d / 2, 'nurse'), onBreak: o.onBreak };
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

/* ---------- poison weeds (Friar Laurence) ---------- */
W.flame = function (x1, z1, x2, z2, o) {
  o = o || {};
  const y = o.y || 0;
  const g = new T.Group(); W.root.add(g);
  const fl = [];
  const w = Math.abs(x2 - x1), d = Math.abs(z2 - z1);
  const floor = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ color: 0x6a2a8a, transparent: true, opacity: 0.45, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.set((x1 + x2) / 2, y + 0.03, (z1 + z2) / 2); g.add(floor);
  const n = Math.min(70, Math.round(w * d / 1.2));
  for (let i = 0; i < n; i++) {
    const px = rnd(Math.min(x1, x2) + 0.3, Math.max(x1, x2) - 0.3), pz = rnd(Math.min(z1, z2) + 0.3, Math.max(z1, z2) - 0.3);
    const c = new T.Mesh(new T.ConeGeometry(rnd(0.1, 0.18), rnd(0.6, 1.2), 5), X.mat(X.pick(['#3a8a2a', '#2a6a3a', '#5a9a1a']), 'shiny'));
    c.position.set(px, y + 0.35, pz); c.rotation.z = rnd(-0.3, 0.3); g.add(c); fl.push(c);
    if (i % 3 === 0) { const b = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), X.mat(X.pick(['#b03ad8', '#e040a0', '#8a2ad8']), 'glow')); b.position.set(px, y + 0.9, pz); g.add(b); }
  }
  for (let i = 0; i < 8; i++) { const m = new T.Mesh(new T.SphereGeometry(rnd(0.4, 0.8), 8, 6), new T.MeshBasicMaterial({ color: 0x9a4ad0, transparent: true, opacity: 0.18, depthWrite: false })); m.position.set(rnd(Math.min(x1, x2), Math.max(x1, x2)), y + rnd(0.6, 1.4), rnd(Math.min(z1, z2), Math.max(z1, z2))); g.add(m); fl.push(m); }
  const light = new T.PointLight(0xb05aff, 1.0, 9); light.position.set((x1 + x2) / 2, y + 1.5, (z1 + z2) / 2); g.add(light);
  const f = { g, fl, light, on: true, min: new T.Vector2(Math.min(x1, x2), Math.min(z1, z2)), max: new T.Vector2(Math.max(x1, x2), Math.max(z1, z2)), y, back: o.back,
    hint: o.noHint ? null : W.hintIcon((x1 + x2) / 2, y + 2.4, Math.max(z1, z2), 'friar') };
  f.out = () => { if (!f.on) return; f.on = false; g.visible = false; X.sfx('steam'); if (f.hint) f.hint.hide(); for (let i = 0; i < 20; i++) W.puff(new T.Vector3(rnd(f.min.x, f.max.x), y + 0.5, rnd(f.min.y, f.max.y)), 0xc8a8e8, 1, 1.5); };
  if (o.id) W.on(o.id, f.out);
  W.flames.push(f); return f;
};

/* ---------- Capulet lookouts: a lantern on a pole that turns to watch you (Benvolio's mask fools it) ---------- */
W.eye = function (x, z, r, o) {
  o = o || {};
  const y = o.y || 0;
  const g = new T.Group(); g.position.set(x, y, z); W.root.add(g);
  const post = new T.Mesh(new T.CylinderGeometry(0.12, 0.18, 3.2, 8), X.mat('#5a4a2a', 'shiny')); post.position.set(0, 1.6, 0); g.add(post);
  const ball = new T.Group(); ball.position.y = 3.5; g.add(ball);
  const eb = new T.Mesh(new T.BoxGeometry(0.7, 0.8, 0.7), X.mat('#2a2a2a', 'shiny')); ball.add(eb);
  const roof = new T.Mesh(new T.ConeGeometry(0.6, 0.45, 4), X.mat('#a01a2a', 'shiny')); roof.position.y = 0.62; roof.rotation.y = Math.PI / 4; ball.add(roof);
  const iris = new T.Mesh(new T.BoxGeometry(0.5, 0.55, 0.1), X.mat('#ff5a2a', 'glow')); iris.position.z = 0.33; ball.add(iris);
  const rim = new T.Mesh(new T.BoxGeometry(0.76, 0.08, 0.76), X.mat('#d4a017', 'shiny')); rim.position.y = -0.42; ball.add(rim);
  const disc = new T.Mesh(new T.CircleGeometry(r, 32), new T.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0.25, depthWrite: false }));
  disc.rotation.x = -Math.PI / 2; disc.position.set(x, y + 0.04, z); W.root.add(disc);
  const cone = new T.Mesh(new T.ConeGeometry(r, 3.5, 24, 1, true), new T.MeshBasicMaterial({ color: 0xff3030, transparent: true, opacity: 0.08, depthWrite: false, side: T.DoubleSide }));
  cone.position.set(x, y + 1.75, z); W.root.add(cone);
  const e = { g, ball, iris, disc, cone, x, z, y, r, on: true, back: o.back, hint: o.noHint ? null : W.hintIcon(x, y + 4.6, z, 'benvolio') };
  e.off = () => { if (!e.on) return; e.on = false; disc.visible = cone.visible = false; iris.material = X.mat('#333', 'shiny'); if (e.hint) e.hint.hide(); X.sfx('switch'); };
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

/* ---------- artifacts (3 per level) ---------- */
W.artifact = function (x, y, z, idx) {
  const g = new T.Group(); g.position.set(x, y + 0.8, z); W.root.add(g);
  // a golden-stemmed red rose
  const stem = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.9, 6), X.mat('#2a8a2a', 'shiny')); stem.position.y = -0.45; g.add(stem);
  [-1, 1].forEach(s => { const lf = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), X.mat('#3aa03a', 'shiny')); lf.scale.set(1.6, 0.4, 0.8); lf.position.set(s * 0.14, -0.5, 0); lf.rotation.z = s * 0.5; g.add(lf); });
  for (let i = 0; i < 6; i++) { const pt = new T.Mesh(new T.SphereGeometry(0.2, 10, 8), X.mat(i < 3 ? '#e0102a' : '#b0081e', 'shiny')); const a = i / 3 * Math.PI * 2; const r = i < 3 ? 0.13 : 0.06; pt.scale.set(1, 1.2, 0.6); pt.position.set(Math.cos(a) * r, i < 3 ? 0 : 0.1, Math.sin(a) * r); pt.rotation.y = -a; g.add(pt); }
  const core = new T.Mesh(new T.SphereGeometry(0.12, 10, 8), X.mat('#ff4060', 'glow')); core.position.y = 0.12; g.add(core);
  const light = new T.PointLight(0xff6080, 1, 4); g.add(light);
  const a = { g, pos: g.position, idx, got: false };
  W.artifacts.push(a); return a;
};

/* ---------- exit pad ---------- */
W.exitPad = function (x, z, o) {
  o = o || {};
  const y = o.y || 0;
  const g = new T.Group(); g.position.set(x, y, z); W.root.add(g);
  const pad = new T.Mesh(new T.CylinderGeometry(1.4, 1.5, 0.2, 28), X.mat('#2a2a2a', 'shiny')); pad.position.y = 0.1; g.add(pad);
  const ring = new T.Mesh(new T.TorusGeometry(1.25, 0.08, 8, 28), X.mat('#4aff8a', 'glow')); ring.rotation.x = Math.PI / 2; ring.position.y = 0.22; g.add(ring);
  const beam = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 6, 24, 1, true), new T.MeshBasicMaterial({ color: 0x4aff8a, transparent: true, opacity: 0.15, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); beam.position.y = 3; g.add(beam);
  W.exit = { g, pos: g.position, needs: o.needs || null, ring, beam };
  return W.exit;
};

W.checkpoint = function (z, x, y) { W.checkpoints.push({ z, x: x || 0, y: y || 0 }); W.checkpoints.sort((a, b) => b.z - a.z); };
W.hintZone = function (z, text, zMin) { W.hintZones = W.hintZones || []; W.hintZones.push({ z, text, zMin, shown: false }); };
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
W.cypress = function (x, z, y, h) {
  y = y || 0; h = h || 5;
  W.deco(new T.CylinderGeometry(0.12, 0.16, 0.8, 6), '#5a3a1a', x, y + 0.4, z);
  const c = W.deco(new T.SphereGeometry(0.7, 10, 8), '#1f5a2a', x, y + 0.8 + h / 2, z); c.scale.set(1, h / 1.4, 1);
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

/* ---------- arenas ---------- */
// when the player passes zIn, the doors close and waves of enemies come; clearing them fires `id`.
W.arena = function (o) {
  const a = Object.assign({ started: false, done: false, wave: 0, list: [] }, o);
  a.doors = [];
  if (o.backDoor) a.doors.push(W.door(null, o.backDoor[0], o.backDoor[1], o.backDoor[2], 3.5, { open: true, color: '#3a3a3a' }));
  if (o.frontDoor) a.front = W.door(null, o.frontDoor[0], o.frontDoor[1], o.frontDoor[2], 3.5, { color: '#3a3a3a' });
  W.arenas.push(a); return a;
};
W.updateArena = function (a, player) {
  if (a.done) return;
  if (!a.started) {
    if (player.pos.z < a.zIn && player.pos.z > a.zIn - 12) {
      a.started = true;
      a.doors.forEach(d => d.closeDoor());
      if (a.msg) X.G.message(a.msg);
      W.spawnWave(a);
    }
    return;
  }
  a.list = a.list.filter(e => !e.dead);
  if (a.list.length === 0) {
    a.wave++;
    if (a.wave < a.waves.length) W.spawnWave(a);
    else {
      a.done = true;
      a.doors.forEach(d => d.openDoor());
      if (a.front) a.front.openDoor();
      if (a.id) W.trigger(a.id);
      if (a.onClear) a.onClear();
    }
  }
};
W.spawnWave = function (a) {
  const types = a.waves[a.wave];
  types.forEach((t, i) => {
    const sp = a.spawns[(i + a.wave) % a.spawns.length];
    const e = W.enemy(t, sp[0] + rnd(-0.5, 0.5), sp[1] + rnd(-0.5, 0.5), { y: (sp[2] || 0) + 3, awake: true });
    W.sparkle(e.pos, 0xffdd88, 8);
    a.list.push(e);
  });
};

/* ---------- enemies ---------- */
const ENEMY = {
  guard: { hp: 2, speed: 3.3, value: 150, r: 0.35, h: 1.5 },
  archer: { hp: 2, speed: 2.8, value: 220, r: 0.35, h: 1.5, ranged: true },
  watch: { hp: 3, speed: 3.0, value: 200, r: 0.35, h: 1.5 },
  brute: { hp: 9, speed: 2.6, value: 1500, r: 0.6, h: 2.5, big: true }
};
W.enemy = function (type, x, z, o) {
  o = o || {};
  const d = ENEMY[type];
  const f = X.makeFig(type);
  f.root.position.set(x, o.y || 0, z); W.root.add(f.root);
  const e = { type, f, pos: f.root.position, vel: new T.Vector3(), r: d.r, h: d.h, hp: d.hp, maxHp: d.hp, speed: d.speed, value: d.value, ranged: d.ranged, big: d.big,
    awake: !!o.awake, cool: rnd(0.5, 1.5), windup: 0, attackT: 0, hurtT: 0, onGround: false, yaw: Math.PI, dead: false, wander: Math.random() * 6 };
  W.enemies.push(e); W.studTotal += e.value; return e;
};
W.hurtEnemy = function (e, dmg, from) {
  if (e.dead || e.hurtT > 0.15) return;
  e.hp -= dmg; e.hurtT = 0.35; e.awake = true;
  X.sfx('hit');
  if (from) { const dx = e.pos.x - from.x, dz = e.pos.z - from.z, l = Math.hypot(dx, dz) || 1; const k = e.big ? 3 : 7; e.vel.x = dx / l * k; e.vel.z = dz / l * k; e.vel.y = e.big ? 2 : 4; }
  if (e.hp <= 0) W.killEnemy(e);
};
W.killEnemy = function (e) {
  if (e.dead) return; e.dead = true;
  X.sfx('break');
  W.debris(new T.Vector3(e.pos.x, e.pos.y + 0.8, e.pos.z), [e.f.def.torso, e.f.def.legs, e.f.def.skin, e.f.def.hat.color || '#333'], e.big ? 20 : 10, e.big ? 1.4 : 1);
  W.studBurst(new T.Vector3(e.pos.x, e.pos.y + 0.8, e.pos.z), e.value);
  if (Math.random() < 0.12) W.heart(e.pos.x, e.pos.y + 1, e.pos.z);
  W.root.remove(e.f.root);
};
W.updateEnemies = function (dt, players) {
  const G = X.G;
  const list = Array.isArray(players) ? players : [players];
  for (let i = W.enemies.length - 1; i >= 0; i--) {
    const e = W.enemies[i];
    if (e.dead) { W.enemies.splice(i, 1); continue; }
    // chase the nearest player who can be seen
    let player = list[0], pd = Infinity;
    for (const q of list) { if (q.dead || q.invisible) continue; const d = Math.hypot(q.pos.x - e.pos.x, q.pos.z - e.pos.z); if (d < pd) { pd = d; player = q; } }
    e.hurtT -= dt; e.cool -= dt;
    const dx = player.pos.x - e.pos.x, dz = player.pos.z - e.pos.z, dist = Math.hypot(dx, dz);
    const sees = !player.invisible && !player.dead && Math.abs(player.pos.y - e.pos.y) < 4;
    if (!e.awake && sees && dist < 11) e.awake = true;
    let mx = 0, mz = 0;
    if (e.awake && sees && G.mode === 'play') {
      const want = e.ranged ? 6 : 1.1;
      if (dist > want + 0.3) { mx = dx / dist; mz = dz / dist; }
      else if (e.ranged && dist < want - 1.5) { mx = -dx / dist * 0.7; mz = -dz / dist * 0.7; }
      e.yaw = Math.atan2(dx, dz);
      if (e.windup > 0) {
        e.windup -= dt; mx = mz = 0;
        if (e.windup <= 0) {
          e.attackT = 0.3;
          if (e.ranged) W.shot(new T.Vector3(e.pos.x, e.pos.y + 1.1, e.pos.z), new T.Vector3(player.pos.x, player.pos.y + 0.8, player.pos.z), { owner: 'enemy', speed: 9, color: 0xff6a20 });
          else if (dist < (e.big ? 2.4 : 1.7)) G.hurtPlayer(1, e.pos, player);
          X.sfx(e.ranged ? 'gun' : 'whoosh');
          e.cool = e.ranged ? rnd(2, 3) : rnd(1.1, 1.6);
        }
      } else if (e.cool <= 0 && ((e.ranged && dist < 11) || (!e.ranged && dist < (e.big ? 2.2 : 1.5)))) e.windup = e.ranged ? 0.6 : 0.4;
    } else if (e.awake) {
      e.wander += dt; mx = Math.sin(e.wander * 0.7) * 0.4; mz = Math.cos(e.wander * 0.5) * 0.4;
      if (mx || mz) e.yaw = Math.atan2(mx, mz);
    }
    // keep apart from each other
    for (const o of W.enemies) if (o !== e && !o.dead) { const ox = e.pos.x - o.pos.x, oz = e.pos.z - o.pos.z, od = Math.hypot(ox, oz); if (od < 0.9 && od > 0) { mx += ox / od * 0.6; mz += oz / od * 0.6; } }
    const sp = e.hurtT > 0 ? 0 : e.speed;
    const k = Math.min(1, dt * (e.onGround ? 10 : 2));
    if (e.hurtT <= 0) { e.vel.x += (mx * sp - e.vel.x) * k; e.vel.z += (mz * sp - e.vel.z) * k; }
    e.vel.y -= 28 * dt;
    W.move(e, dt);
    if (e.onGround && e.hitWall && (mx || mz) && e.awake) e.vel.y = 8;
    if (e.pos.y < W.killY) { W.killEnemy(e); continue; }
    e.f.root.rotation.y += ((e.yaw - e.f.root.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 10);
    e.attackT -= dt;
    X.animFig(e.f, { speed: Math.hypot(e.vel.x, e.vel.z), air: !e.onGround, attack: e.attackT > 0 ? 1 - e.attackT / 0.3 : (e.windup > 0 ? 0.25 : 0), aim: e.ranged && e.awake, big: e.big }, dt);
    if (e.hurtT > 0) X.tintFig(e.f, 0xff2020, 0.6); else X.tintFig(e.f, 0x000000, 0);
  }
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
W.updateShots = function (dt, players) {
  const G = X.G;
  const list = Array.isArray(players) ? players : [players];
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
        for (const e of W.enemies) if (!e.dead && Math.abs(s.pos.x - e.pos.x) < e.r + 0.2 && Math.abs(s.pos.z - e.pos.z) < e.r + 0.2 && s.pos.y > e.pos.y && s.pos.y < e.pos.y + e.h + 0.2) { W.hurtEnemy(e, s.dmg, s.pos.clone().sub(s.vel)); dead = true; break; }
        if (dead) break;
        for (const b of W.breakables) if (Math.abs(s.pos.x - b.pos.x) < b.r && Math.abs(s.pos.z - b.pos.z) < b.r && s.pos.y > b.pos.y && s.pos.y < b.pos.y + b.h) { W.hitBreakable(b, 1); dead = true; break; }
        if (dead) break;
        if (G.boss && G.boss.hitShot && G.boss.hitShot(s)) { dead = true; break; }
      } else {
        for (const player of list) if (!player.dead && Math.abs(s.pos.x - player.pos.x) < 0.45 && Math.abs(s.pos.z - player.pos.z) < 0.45 && s.pos.y > player.pos.y && s.pos.y < player.pos.y + player.h) { G.hurtPlayer(s.dmg, s.pos.clone().sub(s.vel), player); dead = true; break; }
      }
    }
    if (s.trail && Math.random() < 0.6) W.puff(s.pos.clone(), s.trail, 0.25, 0.3, new T.Vector3(0, 0.3, 0), true);
    if (dead) { W.root.remove(s.mesh); s.mesh.material.dispose(); W.shots.splice(i, 1); }
  }
};
})(window.XB);

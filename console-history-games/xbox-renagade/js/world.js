// RENAGADE: the one big connected world, Pennsylvania to Boston.
// North is -Z. The player starts near z = 0 and the boss plaza is near z = -1700.
//   Harlow Creek, PA (town)     z   40 .. -300   late afternoon
//   Route 6 countryside         z -300 .. -560   dusk  (Pine Creek bridge is out at z = -548)
//   Miller farm road (detour)   x  -60, z -480 .. -690
//   Night roads + Fort Hope     z -560 .. -1140  NIGHT (no music)
//   Charles River bridge        z -1150 .. -1205 (barricade: only the semi can smash it)
//   Boston                      z -1210 .. -1640 dawn
//   Harbor Plaza (boss)         z -1645 .. -1775 storm
'use strict';
const WORLD = (() => {
  const W = {};
  const R = TEX.rnd;
  const rr = (a, b) => a + R() * (b - a);
  W.LIMIT_X = 118;

  // ---------------- roads ----------------
  // [x1, z1, x2, z2, width, kind]
  W.roads = [
    [0, 60, 0, -300, 12, 'road'],
    [-60, -120, 60, -120, 9, 'road'], [-60, -40, 50, -40, 9, 'road'],
    [0, -300, 20, -420, 11, 'road'], [20, -420, 20, -560, 11, 'road'], [20, -560, 0, -700, 11, 'road'], [0, -700, 0, -1150, 11, 'road'],
    [20, -470, -40, -500, 6, 'dirt'], [-40, -500, -58, -560, 6, 'dirt'], [-58, -560, -60, -630, 6, 'dirt'], [-60, -630, -25, -670, 6, 'dirt'], [-25, -670, 6, -688, 6, 'dirt'],
    [0, -1150, 0, -1210, 12, 'road'],
    // Boston grid
    [0, -1210, 0, -1645, 16, 'road'], [70, -1225, 70, -1640, 16, 'road'], [-70, -1225, -70, -1640, 16, 'road'],
    [-100, -1230, 100, -1230, 14, 'road'], [-100, -1310, 100, -1310, 14, 'road'], [-100, -1390, 100, -1390, 14, 'road'],
    [-100, -1470, 100, -1470, 14, 'road'], [-100, -1550, 100, -1550, 14, 'road'], [-100, -1630, 100, -1630, 14, 'road'],
  ];
  function segDist(px, pz, s) {
    const [x1, z1, x2, z2] = s, dx = x2 - x1, dz = z2 - z1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / (dx * dx + dz * dz)));
    const ex = x1 + dx * t - px, ez = z1 + dz * t - pz;
    return Math.sqrt(ex * ex + ez * ez);
  }
  W.roadDist = (x, z) => {
    let best = 1e9, kind = null;
    for (const s of W.roads) { const d = segDist(x, z, s) - s[4] / 2; if (d < best) { best = d; kind = s[5]; } }
    return { d: best, kind };
  };

  // ---------------- terrain ----------------
  const RIVER = { z0: -1150, z1: -1205 }, CREEK = { z0: -542, z1: -556 };
  W.RIVER = RIVER; W.CREEK = CREEK;
  function rawHills(x, z) {
    return 2.2 * Math.sin(x * 0.031 + 1.3) * Math.cos(z * 0.022) + 1.4 * Math.sin(x * 0.07 + z * 0.045) + 0.8 * Math.cos(x * 0.13 - z * 0.09);
  }
  W.height = (x, z) => {
    let amp;
    if (z > -300) amp = 0.12; else if (z > -800) amp = 1.6; else amp = 0.15;
    if (z < -1140) amp = 0;
    let h = rawHills(x, z) * amp;
    const rd = W.roadDist(x, z).d;
    const flat = Math.max(0, Math.min(1, (rd - 3) / 22));
    h *= flat;
    for (const f of W.flats) { const d = Math.hypot(x - f.x, z - f.z) - f.r; if (d < 8) h *= Math.max(0, d / 8); }
    if (h < 0) h *= 0.4;
    // valley walls keep everyone in the corridor
    const ax = Math.abs(x);
    if (ax > 92 && z > -1140) h += Math.pow(ax - 92, 1.35) * 0.45;
    // river + creek channels (bridges stay level)
    if (z < RIVER.z0 + 4 && z > RIVER.z1 - 4) h = ax < 7.5 ? 0 : -2.6;
    if (z < CREEK.z0 + 3 && z > CREEK.z1 - 3) h = Math.abs(x + 58) < 3.8 ? 0.2 : -1.8;
    return h;
  };
  W.surface = (x, z) => {
    const r = W.roadDist(x, z);
    if (z < -1210 && z > -1780) return 'road'; // city streets + plaza paving
    if (z < -820 && z > -1120 && Math.abs(x) < 70) return r.d < 0 ? 'road' : 'dirt';
    for (const p of W.rubble) if (Math.abs(x - p.x) < p.w / 2 && Math.abs(z - p.z) < p.d / 2) return 'rubble';
    if (r.d < 0) return r.kind;
    return 'grass';
  };
  W.rubble = []; // rubble patches (slow you down)
  W.flats = [];  // level ground under buildings

  // ---------------- colliders (oriented boxes) ----------------
  const CELL = 16, grid = new Map();
  W.colliders = [];
  function key(cx, cz) { return cx * 10007 + cz; }
  W.addCollider = (cx, cz, hx, hz, a = 0, y1 = 3, y0 = -5, tag = null) => {
    const c = { cx, cz, hx, hz, a, cos: Math.cos(a), sin: Math.sin(a), y0, y1, tag, on: true };
    const r = Math.sqrt(hx * hx + hz * hz);
    c.r = r;
    for (let gx = Math.floor((cx - r) / CELL); gx <= Math.floor((cx + r) / CELL); gx++)
      for (let gz = Math.floor((cz - r) / CELL); gz <= Math.floor((cz + r) / CELL); gz++) {
        const k = key(gx, gz); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(c);
      }
    W.colliders.push(c);
    return c;
  };
  W.near = (x, z, rad) => {
    const out = new Set();
    for (let gx = Math.floor((x - rad) / CELL); gx <= Math.floor((x + rad) / CELL); gx++)
      for (let gz = Math.floor((z - rad) / CELL); gz <= Math.floor((z + rad) / CELL); gz++) {
        const l = grid.get(key(gx, gz)); if (l) for (const c of l) if (c.on) out.add(c);
      }
    return out;
  };
  // push a circle (x,z,r) out of every box it overlaps. y = feet height, h = body height
  W.collide = (pos, r, y = 0, h = 1.8) => {
    let hit = null;
    for (const c of W.near(pos.x, pos.z, r + 2)) {
      if (y > c.y1 - 0.35 || y + h < c.y0) continue;
      const dx = pos.x - c.cx, dz = pos.z - c.cz;
      const lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos;
      const qx = Math.max(-c.hx, Math.min(c.hx, lx)), qz = Math.max(-c.hz, Math.min(c.hz, lz));
      let ex = lx - qx, ez = lz - qz, d2 = ex * ex + ez * ez;
      if (d2 >= r * r) continue;
      let nx, nz, push;
      if (d2 > 1e-8) { const d = Math.sqrt(d2); nx = ex / d; nz = ez / d; push = r - d; }
      else { // center inside the box: push out the nearest side
        const px = c.hx - Math.abs(lx), pz = c.hz - Math.abs(lz);
        if (px < pz) { nx = Math.sign(lx) || 1; nz = 0; push = px + r; } else { nx = 0; nz = Math.sign(lz) || 1; push = pz + r; }
      }
      // back to world
      const wx = nx * c.cos + nz * c.sin, wz = -nx * c.sin + nz * c.cos;
      pos.x += wx * push; pos.z += wz * push;
      hit = { c, nx: wx, nz: wz };
    }
    return hit;
  };
  // ray vs boxes: returns distance or Infinity
  W.rayHit = (o, d, maxD) => {
    let best = maxD;
    const steps = Math.ceil(maxD / CELL) + 1, seen = new Set();
    for (let i = 0; i <= steps; i++) {
      const t = Math.min(maxD, i * CELL);
      for (const c of W.near(o.x + d.x * t, o.z + d.z * t, CELL * 0.75)) {
        if (seen.has(c)) continue; seen.add(c);
        const dx = o.x - c.cx, dz = o.z - c.cz;
        const ox = dx * c.cos - dz * c.sin, oz = dx * c.sin + dz * c.cos;
        const vx = d.x * c.cos - d.z * c.sin, vz = d.x * c.sin + d.z * c.cos;
        let t0 = 0, t1 = best;
        const slab = (oo, vv, lo, hi) => {
          if (Math.abs(vv) < 1e-9) return oo >= lo && oo <= hi;
          let a = (lo - oo) / vv, b = (hi - oo) / vv; if (a > b) [a, b] = [b, a];
          t0 = Math.max(t0, a); t1 = Math.min(t1, b); return t0 <= t1;
        };
        if (slab(ox, vx, -c.hx, c.hx) && slab(oz, vz, -c.hz, c.hz) && slab(o.y, d.y, c.y0, c.y1)) if (t0 < best) best = t0;
      }
      if (best < t) break;
    }
    // ground
    if (d.y < 0) { const tg = (o.y - Math.max(0, W.height(o.x, o.z))) / -d.y; if (tg > 0 && tg < best) best = tg; }
    return best;
  };

  // ---------------- geometry batching ----------------
  const batches = new Map();
  const CHUNK = 160;
  function addGeo(geo, matKey, z) {
    const k = matKey + '|' + Math.floor(z / CHUNK);
    if (!batches.has(k)) batches.set(k, { matKey, geos: [] });
    batches.get(k).geos.push(geo.index ? geo.toNonIndexed() : geo);
  }
  function merge(geos) {
    let n = 0; for (const g of geos) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    let o = 0;
    for (const g of geos) {
      pos.set(g.attributes.position.array, o * 3);
      nor.set(g.attributes.normal.array, o * 3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
      o += g.attributes.position.count;
    }
    const m = new THREE.BufferGeometry();
    m.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    m.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    m.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    m.computeBoundingSphere();
    return m;
  }
  // box with UVs scaled to world size (ts = meters per texture repeat)
  function boxGeo(w, h, d, ts = 4) {
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
      const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / ts, uv.getY(k) * dims[f][1] / ts);
    }
    return g;
  }
  const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpS = new THREE.Vector3(1, 1, 1), tmpP = new THREE.Vector3();
  function place(geo, x, y, z, ry = 0, rx = 0, rz = 0) {
    tmpE.set(rx, ry, rz); tmpQ.setFromEuler(tmpE); tmpP.set(x, y, z);
    tmpM.compose(tmpP, tmpQ, tmpS); geo.applyMatrix4(tmpM); return geo;
  }
  // a solid box: drawn and collided
  function solid(mat, x, y0, z, w, h, d, ry = 0, ts = 4, collide = true) {
    addGeo(place(boxGeo(w, h, d, ts), x, y0 + h / 2, z, ry), mat, z);
    if (collide) return W.addCollider(x, z, w / 2, d / 2, ry, y0 + h, y0 > 0.5 ? y0 : y0 - 3);
  }

  // ---------------- materials ----------------
  const M = {};
  function mats() {
    M.road = TEX.mat('road', { bumpScale: 0.02 }, 512);
    M.asphalt = TEX.mat('asphalt', { bumpScale: 0.02 }, 512);
    M.dirt = TEX.mat('dirt', { bumpScale: 0.05 });
    M.grass = TEX.mat('grass', { bumpScale: 0.03 }, 512);
    M.rubble = TEX.mat('rubble', { bumpScale: 0.12 });
    M.concrete = TEX.mat('concrete', { bumpScale: 0.04 });
    M.brick = TEX.mat('brick', { bumpScale: 0.06 });
    M.roof = TEX.mat('roof', { bumpScale: 0.06 });
    M.wood = TEX.mat('wood', { bumpScale: 0.05 });
    M.rust = TEX.mat('rust', { bumpScale: 0.06, shine: 20 });
    M.metal = TEX.mat('metal', { bumpScale: 0.02, shine: 40, spec: 0x444444 });
    M.tent = TEX.mat('canvasTent', { bumpScale: 0.03, side: THREE.DoubleSide });
    M.bark = TEX.mat('bark');
    M.pine = TEX.mat('pine', { bumpScale: 0.1 });
    M.crate = TEX.mat('crate');
    M.medkit = TEX.mat('medkit', { shine: 30 });
    const sid = [[150, 140, 120], [120, 130, 140], [160, 150, 110], [110, 90, 80], [140, 140, 140], [90, 100, 80]];
    sid.forEach((c, i) => (M['siding' + i] = TEX.mat('siding', { col: c, seed: 50 + i })));
    const win = [[90, 86, 80], [110, 96, 80], [70, 72, 78], [120, 110, 100], [80, 60, 50]];
    win.forEach((c, i) => (M['city' + i] = TEX.mat('windows', { col: c, seed: 90 + i }, 512)));
    M.water = new THREE.MeshPhongMaterial({ color: 0x1a2a2a, shininess: 90, specular: 0x667777, transparent: true, opacity: 0.92 });
    M.glow = new THREE.MeshBasicMaterial({ color: 0xffd080 });
    M.dark = new THREE.MeshPhongMaterial({ color: 0x0c0c0c });
    M.boards = TEX.mat('wood', { seed: 77, bumpScale: 0.05 });
    M.redwood = TEX.mat('siding', { col: [120, 40, 30], seed: 61 });
    W.M = M;
  }

  // ---------------- builders ----------------
  function house(x, z, ry, opts = {}) {
    // hollow house you can walk into: floor, 4 walls (door gap in front), gable roof
    const w = opts.w || 9, d = opts.d || 8, h = opts.h || 3.2, t = 0.25;
    W.flats.push({ x, z, r: Math.hypot(w, d) / 2 + 1 });
    const sid = 'siding' + (opts.c != null ? opts.c : (R() * 6) | 0);
    const c = Math.cos(ry), s = Math.sin(ry);
    const L = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
    const wall = (lx, lz, ww, dd, hh = h, y0 = 0, m = sid) => { const [wx, wz] = L(lx, lz); return solid(m, wx, y0, wz, ww, hh, dd, ry, 3); };
    const dw = 1.6; // door width
    wall(0, -d / 2, w, t); // back
    wall(-w / 2, 0, t, d); wall(w / 2, 0, t, d);
    wall(-(w / 2 + dw / 2) / 2 - dw / 4, d / 2, w / 2 - dw / 2, t); // front left
    wall((w / 2 + dw / 2) / 2 + dw / 4, d / 2, w / 2 - dw / 2, t); // front right
    wall(0, d / 2, dw, t, 0.9, h - 0.9); // over the door
    // floor
    const [fx, fz] = L(0, 0);
    addGeo(place(boxGeo(w, 0.1, d, 2), fx, 0.05, fz, ry), 'wood', fz);
    // ceiling + roof (no collision needed, too high)
    if (!opts.noRoof) {
      addGeo(place(boxGeo(w, 0.15, d, 3), fx, h, fz, ry), 'concrete', fz);
      const rh = 2.2, sl = Math.sqrt((d / 2 + 0.4) ** 2 + rh * rh), ang = Math.atan2(rh, d / 2 + 0.4);
      for (const side of [-1, 1]) {
        const [rx, rz] = L(0, side * (d / 4 + 0.2));
        const g = boxGeo(w + 0.8, 0.18, sl, 3);
        place(g, 0, 0, 0, 0, side * ang);
        place(g, rx, h + rh / 2, rz, ry);
        addGeo(g, 'roof', rz);
      }
      // gable ends
      for (const side of [-1, 1]) {
        const shape = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, rh)]);
        const g = new THREE.ShapeGeometry(shape);
        const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3);
        place(g, 0, 0, 0, side * Math.PI / 2);
        const [gx, gz] = L(side * w / 2, 0); place(g, gx, h, gz, ry);
        addGeo(g, sid, gz);
      }
    }
    // windows: dark boarded panes on the walls
    for (const lx of [-w / 4 - 0.4, w / 4 + 0.4]) { const [wx, wz] = L(lx, d / 2 + 0.14); addGeo(place(boxGeo(1.3, 1.2, 0.05, 1), wx, 1.6, wz, ry), R() < 0.5 ? 'boards' : 'dark', wz); }
    for (const lz of [-d / 4, d / 4]) for (const sx of [-1, 1]) { const [wx, wz] = L(sx * (w / 2 + 0.14), lz); addGeo(place(boxGeo(0.05, 1.2, 1.2, 1), wx, 1.6, wz, ry), R() < 0.4 ? 'boards' : 'dark', wz); }
    // porch step
    const [px, pz] = L(0, d / 2 + 0.7); addGeo(place(boxGeo(2.4, 0.2, 1.2, 2), px, 0.1, pz, ry), 'wood', pz);
    if (opts.damaged) { // a pile of rubble on one side
      const [qx, qz] = L(w / 2 + 1.5, -d / 4); rubblePile(qx, qz, 3);
    }
    return { inside: L(0, -d / 4), door: L(0, d / 2 + 1.5) };
  }
  function cityBlock(x0, x1, z0, z1) {
    // fill a city block with tall buildings
    let x = x0;
    while (x < x1 - 6) {
      const bw = Math.min(x1 - x, rr(14, 26));
      let z = z0;
      while (z > z1 + 6) {
        const bd = Math.min(z - z1, rr(16, 30)), h = rr(14, 48), m = 'city' + ((R() * 5) | 0);
        const cx = x + bw / 2, cz = z - bd / 2;
        addGeo(place(boxGeo(bw - 0.5, h, bd - 0.5, 12), cx, h / 2, cz), m, cz);
        W.addCollider(cx, cz, (bw - 0.5) / 2, (bd - 0.5) / 2, 0, h, -3);
        addGeo(place(boxGeo(bw - 0.1, 0.6, bd - 0.1, 4), cx, h + 0.3, cz), 'concrete', cz); // roof ledge
        addGeo(place(boxGeo(bw - 0.3, 4, bd - 0.3, 4), cx, 2, cz), R() < 0.5 ? 'brick' : 'concrete', cz); // street level
        if (R() < 0.5) addGeo(place(boxGeo(2, 2.5, 2, 2), cx + rr(-bw / 4, bw / 4), h + 1.25, cz + rr(-bd / 4, bd / 4)), 'metal', cz); // AC unit
        z -= bd;
      }
      x += bw;
    }
  }
  function rubblePile(x, z, s = 2) {
    for (let i = 0; i < 6; i++) {
      const w = rr(0.6, 1.6) * s / 2, h = rr(0.3, 1.0) * s / 2;
      addGeo(place(boxGeo(w, h, w * rr(0.6, 1.4), 1.5), x + rr(-s, s) * 0.6, h / 2 - 0.1, z + rr(-s, s) * 0.6, R() * 6, rr(-0.3, 0.3), rr(-0.3, 0.3)), R() < 0.5 ? 'concrete' : 'brick', z);
    }
    W.addCollider(x, z, s * 0.7, s * 0.7, 0, s * 0.45, -2);
  }
  function barricade(x, z, len, ry) {
    // concrete jersey barriers + junk across a road: solid wall
    const c = Math.cos(ry), s = Math.sin(ry), n = Math.ceil(len / 3.2);
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * 3.2, bx = x + o * c, bz = z - o * s;
      addGeo(place(boxGeo(3.1, 1.0, 0.8, 2), bx, 0.5, bz, ry + rr(-0.08, 0.08)), 'concrete', bz);
      if (R() < 0.6) rubblePile(bx + rr(-1, 1), bz + rr(-1.5, 1.5), rr(1.2, 2));
    }
    W.addCollider(x, z, len / 2, 1.0, ry, 2.2, -3);
  }
  function fence(x1, z1, x2, z2, mat = 'rust', h = 2.6) {
    const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx);
    solid(mat, (x1 + x2) / 2, 0, (z1 + z2) / 2, len, h, 0.2, ry, 3);
  }
  function streetLight(x, z, ry, out) {
    addGeo(place(new THREE.CylinderGeometry(0.09, 0.12, 7, 8), x, 3.5, z), 'metal', z);
    const ax = x + Math.cos(ry) * -1.2, az = z + Math.sin(ry) * 1.2;
    addGeo(place(new THREE.BoxGeometry(2.4, 0.12, 0.12), (x + ax) / 2, 7, (z + az) / 2, ry), 'metal', z);
    W.addCollider(x, z, 0.15, 0.15, 0, 7);
    out.push({ x: ax, y: 6.85, z: az, flicker: R() < 0.35, broken: R() < 0.25 });
  }
  function powerPole(x, z) {
    addGeo(place(new THREE.CylinderGeometry(0.14, 0.18, 9, 6), x, 4.5, z, 0, rr(-0.06, 0.06), rr(-0.06, 0.06)), 'bark', z);
    addGeo(place(new THREE.BoxGeometry(2.2, 0.15, 0.15), x, 8.4, z), 'wood', z);
    W.addCollider(x, z, 0.2, 0.2, 0, 9);
  }
  function sign(scene, text, x, y, z, ry, w = 6, opts = {}) {
    const t = TEX.make(opts.graffiti ? 'graffiti' : 'sign', Object.assign({ text, bump: false }, opts), 512);
    const m = new THREE.MeshPhongMaterial({ map: t.map, transparent: !!opts.graffiti, shininess: 10, side: THREE.DoubleSide, depthWrite: !opts.graffiti, polygonOffset: !!opts.graffiti, polygonOffsetFactor: -2 });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), m);
    p.position.set(x, y, z); p.rotation.y = ry; scene.add(p);
    return p;
  }

  // ---------------- the world layout ----------------
  W.build = (scene, ASSETS) => {
    mats();
    TEX.setSeed(4242);
    const lights = [], fires = [], trees = [], deadTrees = [];
    const L = W.layout = { spawns: [], items: [], vehicles: [], npcs: [], checkpoints: [], triggers: [], lights, fires, wrecks: [] };
    const wreck = (kind, x, z, ry, opts = {}) => L.wrecks.push(Object.assign({ kind, x, z, ry }, opts));
    const item = (type, x, z, id, y = null) => L.items.push({ type, x, z, id: id || (type + '_' + Math.round(x) + '_' + Math.round(z)), y });
    const spawn = (type, x, z, n = 1, rad = 4) => { for (let i = 0; i < n; i++) L.spawns.push({ type, x: x + rr(-rad, rad), z: z + rr(-rad, rad), id: 'z' + L.spawns.length }); };

    // ===== 1. HARLOW CREEK, PENNSYLVANIA =====
    // Zach's house (start) on the west side, facing the street
    const home = house(-16, 30, Math.PI / 2, { w: 10, d: 9, c: 1 });
    L.start = { x: home.inside[0], z: home.inside[1], yaw: -Math.PI / 2 };
    item('pistol', home.inside[0] + 1.2, home.inside[1] + 1.0, 'pistol_home', 0.85);
    addGeo(place(boxGeo(1.6, 0.8, 0.9, 1), home.inside[0] + 1.2, 0.4, home.inside[1] + 1.0), 'wood', home.inside[1]); // table
    item('ammo', home.inside[0] - 2, home.inside[1] + 2.5, 'ammo_home');
    // houses along main street
    const town = [[-16, 10], [-16, -15], [-17, -62], [-16, -88], [-18, -150], [-16, -175], [16, 28], [16, 2], [17, -60], [16, -90], [18, -150], [16, -230], [-16, -235]];
    town.forEach(([hx, hz], i) => {
      const h = house(hx, hz, hx < 0 ? Math.PI / 2 : -Math.PI / 2, { w: rr(8, 11), d: rr(7, 9), damaged: i % 3 === 1, noRoof: i === 4 || i === 9 });
      if (i % 2 === 0) item(i % 4 === 0 ? 'ammo' : 'medkit', h.inside[0], h.inside[1], 'town_h' + i);
    });
    // side streets houses
    [[-40, -110, Math.PI], [-40, -132, 0], [40, -110, Math.PI], [40, -132, 0], [-38, -30, Math.PI], [38, -52, 0]].forEach(([hx, hz, ry], i) => house(hx, hz, ry, { w: 9, d: 8, damaged: i % 2 === 0 }));
    // gas station (Marcus)
    solid('concrete', 22, 0, -200, 14, 4, 10, 0, 4);
    addGeo(place(boxGeo(16, 0.5, 12, 4), 34, 5.2, -185), 'metal', -185);
    for (const [px, pz] of [[28, -180], [40, -180], [28, -190], [40, -190]]) solid('metal', px, 0, pz, 0.4, 5, 0.4, 0, 2);
    for (const [px, pz] of [[31, -185], [37, -185]]) solid('rust', px, 0, pz, 0.8, 1.6, 1.4, 0, 1);
    sign(scene, 'GAS', 22, 4.6, -194.9, 0, 4, { bg: '#7a1a1a', size: 80 });
    L.npcs.push({ id: 'marcus', x: 26, z: -192.5, ry: 0 });
    L.vehicles.push({ kind: 'car', x: 34, z: -188, ry: 0, color: 0x4a5a6a, id: 'car1' });
    L.vehicles.push({ kind: 'suv', x: -6, z: 24, ry: 0.1, color: 0x2a3a2a, id: 'suv1' });
    // town wrecks
    wreck('car', 4, -20, 0.4, { rust: true }); wreck('car', -5, -70, 2.8, { flip: true }); wreck('bus', 6, -130, 0.15, {});
    wreck('car', -4, -160, -0.3, { burnt: true }); wreck('suv', 5, -250, 1.9, { rust: true }); wreck('car', -3, -280, 0.2, { side: true });
    for (let z = 40; z > -290; z -= 34) { streetLight(-8, z, 0, lights); streetLight(8, z - 17, Math.PI, lights); }
    rubblePile(-6, -100, 2.5); rubblePile(7, -205, 2);
    L.rubble = W.rubble;
    W.rubble.push({ x: 0, z: -100, w: 10, d: 8 });
    // overhead sign from Wyatt's sketch
    addGeo(place(boxGeo(0.5, 8, 0.5, 2), -9, 4, -270), 'metal', -270); addGeo(place(boxGeo(0.5, 8, 0.5, 2), 9, 4, -270), 'metal', -270);
    addGeo(place(boxGeo(19, 0.4, 0.6, 3), 0, 7.8, -270), 'metal', -270);
    W.addCollider(-9, -270, 0.3, 0.3, 0, 8); W.addCollider(9, -270, 0.3, 0.3, 0, 8);
    sign(scene, 'PENNSYLVANIA\nRT 6 NORTH  ↑', 3, 6.6, -269.6, 0, 7, { size: 46 });
    sign(scene, 'SARAH - GONE TO\nBOSTON - Z', -16 + 4.66, 1.9, 27, Math.PI / 2, 2.8, { graffiti: true, col: '#d22', size: 54 }); // on Zach's house wall
    L.checkpoints.push({ id: 0, x: home.door[0] + 2, z: home.door[1] + 2, name: 'Home' });
    L.checkpoints.push({ id: 1, x: 10, z: -210, name: 'Gas station' });
    spawn('std', 2, -40, 2); spawn('std', -10, -75, 3); spawn('std', 12, -120, 2); spawn('std', 0, -165, 3); spawn('std', 28, -215, 2); spawn('std', 4, -260, 3);

    // ===== 2. ROUTE 6 COUNTRYSIDE (dusk) =====
    for (let z = -300; z > -560; z -= 40) powerPole(rr(30, 34) + (z < -420 ? 0 : (z + 300) / -6), z);
    [[52, -340], [-45, -380], [60, -455], [-60, -440]].forEach(([fx, fz], i) => {
      house(fx, fz, fx > 0 ? -Math.PI / 2 : Math.PI / 2, { w: 10, d: 9, damaged: true, noRoof: i === 2 });
      item(i % 2 ? 'ammo' : 'medkit', fx, fz, 'farm_h' + i);
    });
    wreck('car', 14, -330, 1.2, { rust: true }); wreck('trailer', 26, -395, 0.6, {}); wreck('car', 18, -440, -0.4, { flip: true });
    wreck('suv', 24, -500, 2.6, { burnt: true }); wreck('car', 16, -520, 0.3, { side: true });
    L.checkpoints.push({ id: 2, x: 6, z: -320, name: 'Route 6' });
    spawn('std', 10, -350, 3); spawn('std', 30, -400, 3); spawn('mini', 22, -430, 2); spawn('std', 52, -345, 2); spawn('mini', -45, -385, 2);
    spawn('std', 15, -480, 3); spawn('mini', 25, -520, 3); spawn('std', 20, -535, 3);
    // Pine Creek: water across the whole valley, road bridge collapsed
    L.creek = CREEK;
    { const cz = (CREEK.z0 + CREEK.z1) / 2, hz = (CREEK.z0 - CREEK.z1) / 2 + 1.5;
      W.addCollider(-101, cz, 39, hz, 0, 3, -6); W.addCollider(47, cz, 101, hz, 0, 3, -6); }
    // the farm bridge gap above is filled with a little wooden bridge
    addGeo(place(boxGeo(7, 0.4, 20, 2), -58, 0.0, (CREEK.z0 + CREEK.z1) / 2), 'wood', CREEK.z0);
    W.addCollider(-62, (CREEK.z0 + CREEK.z1) / 2, 0.3, 10, 0, 1.2); W.addCollider(-54, (CREEK.z0 + CREEK.z1) / 2, 0.3, 10, 0, 1.2);
    addGeo(place(boxGeo(0.2, 1, 20, 2), -61.6, 0.6, (CREEK.z0 + CREEK.z1) / 2), 'wood', CREEK.z0);
    addGeo(place(boxGeo(0.2, 1, 20, 2), -54.4, 0.6, (CREEK.z0 + CREEK.z1) / 2), 'wood', CREEK.z0);
    // collapsed road bridge: broken slabs tipping into the water
    addGeo(place(boxGeo(12, 0.8, 9, 4), 20, -1.0, CREEK.z0 + 1, 0, -0.35), 'concrete', CREEK.z0);
    addGeo(place(boxGeo(12, 0.8, 9, 4), 21, -1.2, CREEK.z1 - 1, 0.1, 0.4), 'concrete', CREEK.z1);
    barricade(20, CREEK.z0 + 9, 14, 0);
    sign(scene, 'BRIDGE OUT', 20, 1.6, CREEK.z0 + 8.4, 0, 3, { bg: '#c86414', size: 70 });
    sign(scene, 'MILLER FARM ←', 14, 1.8, -468, 0.2, 3, { bg: '#5a4a2a', size: 50 });
    L.triggers.push({ id: 'bridgeOut', x: 20, z: CREEK.z0 + 20, r: 25 });

    // ===== MILLER FARM (detour, west) =====
    const farmhouse = house(-80, -600, Math.PI / 2, { w: 12, d: 10, c: 2 });
    L.npcs.push({ id: 'rosa', x: farmhouse.inside[0], z: farmhouse.inside[1] - 1, ry: Math.PI / 2 });
    item('medkit', farmhouse.inside[0] - 2, farmhouse.inside[1] + 2, 'farm_med1');
    // red barn with big door (Dale + shotgun)
    (function barn(x, z) {
      const w = 16, d = 20, h = 6;
      solid('redwood', x, 0, z - d / 2, w, h, 0.4, 0, 4); // back
      solid('redwood', x - w / 2, 0, z, 0.4, h, d, 0, 4); solid('redwood', x + w / 2, 0, z, 0.4, h, d, 0, 4);
      solid('redwood', x - w / 2 + 2.5, 0, z + d / 2, 5, h, 0.4, 0, 4); solid('redwood', x + w / 2 - 2.5, 0, z + d / 2, 5, h, 0.4, 0, 4);
      solid('redwood', x, 4.5, z + d / 2, 6, 1.5, 0.4, 0, 4);
      for (const s of [-1, 1]) addGeo(place(boxGeo(w / 2 + 1.2, 0.2, d + 1, 4), x + s * w / 4, h + 1.6, z, 0, 0, s * -0.55), 'rust', z);
      addGeo(place(boxGeo(w, 0.1, d, 3), x, 0.05, z), 'dirt', z);
      for (let i = 0; i < 5; i++) solid('crate', x - 5 + rr(-1, 1), 0, z - 6 + i * 1.3, 1.1, 1.1, 1.1, rr(0, 1), 1.1);
    })(-40, -590);
    W.flats.push({ x: -40, z: -590, r: 14 });
    L.npcs.push({ id: 'dale', x: -40, z: -588, ry: 0 });
    item('shotgun', -36, -594, 'shotgun_barn', 0.9);
    solid('wood', -36, 0, -594, 2, 0.85, 1, 0, 1);
    L.vehicles.push({ kind: 'quad', x: -48, z: -572, ry: 0.3, color: 0x2a5a2a, id: 'quad1' });
    L.vehicles.push({ kind: 'moto', x: -32, z: -572, ry: -0.4, color: 0x222222, id: 'moto1' });
    fence(-100, -560, -100, -640, 'wood', 1.2); fence(-100, -640, -64, -640, 'wood', 1.2);
    L.checkpoints.push({ id: 3, x: -52, z: -610, name: 'Miller farm' });
    spawn('std', -48, -520, 3); spawn('mini', -58, -575, 3); spawn('std', -70, -620, 3); spawn('mega', -24, -624, 1, 1); spawn('std', -30, -650, 3); spawn('mini', -10, -680, 3);
    item('ammo', -82, -598, 'farm_ammo1');

    // ===== NIGHT ROADS =====
    wreck('semi', 3, -720, 2.0, { rust: true, cab: true }); wreck('trailer', -5, -740, 0.5, {}); wreck('car', 4, -770, 0.1, { burnt: true });
    for (let z = -700; z > -820; z -= 30) powerPole(-12, z);
    spawn('std', 0, -715, 3); spawn('mini', 6, -750, 3); spawn('std', -4, -785, 4);
    sign(scene, 'FORT HOPE\nSAFE ZONE  ↑', -8, 2.2, -790, 0, 4, { bg: '#2a2a2a', size: 44 });

    // ===== FORT HOPE SETTLEMENT (night) =====
    const FZ0 = -830, FZ1 = -1110, FX = 62;
    // perimeter wall of scrap metal with gates on the road
    fence(-FX, FZ0, -7, FZ0, 'rust', 3.2); fence(7, FZ0, FX, FZ0, 'rust', 3.2);
    fence(-FX, FZ1, -7, FZ1, 'rust', 3.2); fence(7, FZ1, FX, FZ1, 'rust', 3.2);
    fence(-FX, FZ0, -FX, FZ1, 'rust', 3.2); fence(FX, FZ0, FX, FZ1, 'rust', 3.2);
    for (const gz of [FZ0, FZ1]) for (const s of [-1, 1]) { solid('wood', s * 7.5, 0, gz, 1, 6, 1, 0, 2); }
    addGeo(place(boxGeo(16, 1.2, 1, 3), 0, 6, FZ0), 'wood', FZ0);
    sign(scene, 'FORT HOPE', 0, 6, FZ0 + 0.6, 0, 5, { bg: '#3a2a1a', size: 70 });
    sign(scene, 'THEY GOT IN', -20, 1.8, FZ0 - 0.3, Math.PI, 4, { graffiti: true, col: '#b11', size: 64 });
    // shacks, tents, watchtowers, burning barrels
    const keep = [[40, -1060], [-40, -930], [40, -900], [-6, -990], [18, -1085], [-20, -870], [8, -1000], [-30, -1060], [20, -960], [-30, -950], [25, -1010], [10, -940], [-35, -1040], [0, -1090]];
    for (let i = 0, tries = 0; i < 16 && tries < 200; tries++) {
      const sx = (i % 2 ? 1 : -1) * rr(16, 52), sz = rr(FZ0 - 15, FZ1 + 25);
      if (keep.some(([kx, kz]) => Math.hypot(kx - sx, kz - sz) < 11)) continue;
      i++;
      if (R() < 0.5) {
        // shack
        solid('rust', sx, 0, sz, rr(5, 7), 2.8, rr(4, 6), rr(-0.3, 0.3), 3);
      } else {
        // tent (A-frame, walk-through looks fine, collide with a small box)
        const tw = 4, tl = 5, ry = rr(0, 3.14);
        const g = boxGeo(0.06, 2.8, tl, 3); place(g, 0, 0, 0, 0, 0, 0.62); place(g, sx - 0.85, 1.15, sz, ry); addGeo(g, 'tent', sz);
        const g2 = boxGeo(0.06, 2.8, tl, 3); place(g2, 0, 0, 0, 0, 0, -0.62); place(g2, sx + 0.85, 1.15, sz, ry); addGeo(g2, 'tent', sz);
        W.addCollider(sx, sz, tw / 2 - 0.3, tl / 2, ry, 2.2);
      }
      if (i % 3 === 0) fires.push({ x: sx + 4, z: sz + 3 });
    }
    for (const [tx, tz] of [[-FX + 4, FZ0 - 4], [FX - 4, FZ0 - 4], [-FX + 4, FZ1 + 4], [FX - 4, FZ1 + 4]]) {
      for (const [ox, oz] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) solid('wood', tx + ox, 0, tz + oz, 0.3, 6, 0.3, 0, 2);
      addGeo(place(boxGeo(3.4, 0.3, 3.4, 2), tx, 6, tz), 'wood', tz); addGeo(place(boxGeo(3.4, 1.0, 0.1, 2), tx, 6.6, tz + 1.7), 'wood', tz);
      lights.push({ x: tx, y: 7.5, z: tz, flicker: true, broken: false });
    }
    // depot office (semi keys) + armory (rifle)
    const depot = house(40, -1060, -Math.PI / 2, { w: 10, d: 8, c: 4 });
    item('keys', depot.inside[0], depot.inside[1], 'semi_keys', 0.9);
    solid('wood', depot.inside[0], 0, depot.inside[1], 1.6, 0.85, 0.9, 0, 1);
    sign(scene, 'DEPOT', 40 - 4.2, 2.6, -1060, -Math.PI / 2, 2.4, { bg: '#333', size: 70 });
    const armory = house(-40, -930, Math.PI / 2, { w: 10, d: 8, c: 4 });
    item('rifle', armory.inside[0], armory.inside[1], 'rifle_armory', 0.9);
    solid('metal', armory.inside[0], 0, armory.inside[1], 1.8, 0.85, 0.8, 0, 1);
    item('ammo', armory.inside[0] - 1.5, armory.inside[1] + 2, 'armory_ammo');
    sign(scene, 'ARMORY', -40 + 4.2, 2.6, -930, Math.PI / 2, 2.4, { bg: '#333', size: 64 });
    const clinic = house(40, -900, -Math.PI / 2, { w: 9, d: 8, c: 4 });
    item('medkit', clinic.inside[0], clinic.inside[1], 'clinic_med'); item('medkit', clinic.inside[0] + 1, clinic.inside[1] + 1.5, 'clinic_med2');
    L.npcs.push({ id: 'tess', x: -6, z: -990, ry: 0 });
    L.vehicles.push({ kind: 'semi', x: 18, z: -1085, ry: 0, color: 0x7a1a14, id: 'semi1', locked: true });
    L.vehicles.push({ kind: 'suv', x: -20, z: -870, ry: 0.4, color: 0x555555, id: 'suv2' });
    item('ammo', 8, -1000, 'fort_ammo1'); item('ammo', -30, -1060, 'fort_ammo2'); item('medkit', 20, -960, 'fort_med1');
    L.checkpoints.push({ id: 4, x: 0, z: -840, name: 'Fort Hope gate' });
    spawn('std', -10, -860, 3); spawn('mini', 25, -880, 3); spawn('std', -30, -905, 3); spawn('mega', 10, -940, 1, 1); spawn('std', 30, -960, 4);
    spawn('mini', -25, -1000, 3); spawn('mega', -35, -1040, 1, 1); spawn('std', 20, -1030, 4); spawn('mini', 35, -1075, 3); spawn('mega', 0, -1090, 1, 1); spawn('std', -15, -1080, 3);
    W.rubble.push({ x: -30, z: -950, w: 14, d: 10 }, { x: 25, z: -1010, w: 12, d: 12 });

    // ===== CHARLES RIVER + BRIDGE =====
    L.river = RIVER;
    { const cz = (RIVER.z0 + RIVER.z1) / 2, hz = (RIVER.z0 - RIVER.z1) / 2 + 2;
      W.addCollider(-74, cz, 66.5, hz, 0, 3, -6); W.addCollider(74, cz, 66.5, hz, 0, 3, -6); }
    addGeo(place(boxGeo(14, 1.0, RIVER.z0 - RIVER.z1 + 10, 4), 0, -0.5, (RIVER.z0 + RIVER.z1) / 2), 'concrete', RIVER.z0);
    for (const s of [-1, 1]) {
      addGeo(place(boxGeo(0.4, 1.2, RIVER.z0 - RIVER.z1 + 10, 3), s * 7, 0.6, (RIVER.z0 + RIVER.z1) / 2), 'concrete', RIVER.z0);
      W.addCollider(s * 7.2, (RIVER.z0 + RIVER.z1) / 2, 0.4, (RIVER.z0 - RIVER.z1) / 2 + 5, 0, 1.5);
      for (let z = RIVER.z0 + 2; z > RIVER.z1; z -= 13) { addGeo(place(boxGeo(1.2, 6, 1.2, 2), s * 7.4, -3, z), 'concrete', z); }
    }
    // the barricade only the semi can push through
    L.barricade = { x: 0, z: RIVER.z0 - 6, pieces: [] };
    L.barricadeCollider = W.addCollider(0, RIVER.z0 - 6, 6.6, 1.6, 0, 3, -3, 'barricade');
    sign(scene, 'BOSTON\nCITY LIMITS', 9.5, 2.2, RIVER.z0 + 14, 0, 4, { bg: '#1f5a32', size: 46 });
    L.checkpoints.push({ id: 5, x: 0, z: -1130, name: 'River bridge' });

    // ===== BOSTON =====
    const xb = [[-100, -78], [-62, -8], [8, 62], [78, 100]];
    const zs = [-1230, -1310, -1390, -1470, -1550, -1630];
    for (const [bx0, bx1] of xb) {
      cityBlock(bx0, bx1, -1214, zs[0] + 7);
      for (let i = 0; i < zs.length - 1; i++) cityBlock(bx0, bx1, zs[i] - 7, zs[i + 1] + 7);
    }
    // walls at the far east/west so nobody leaves the grid
    W.addCollider(-104, -1430, 4, 220, 0, 40); W.addCollider(104, -1430, 4, 220, 0, 40);
    // blocked streets (so you have to find a way through)
    barricade(0, -1350, 16, 0); barricade(-70, -1430, 16, 0); barricade(70, -1590, 16, 0); barricade(0, -1510, 16, 0);
    barricade(-35, -1550, 14, Math.PI / 2); barricade(-85, -1310, 14, Math.PI / 2);
    W.rubble.push({ x: 70, z: -1430, w: 14, d: 20 }, { x: 35, z: -1470, w: 18, d: 12 });
    wreck('bus', 66, -1360, 0.1, {}); wreck('car', 4, -1250, 2.2, { burnt: true }); wreck('car', -3, -1290, 0.4, { flip: true });
    wreck('suv', 74, -1500, 3.0, { rust: true }); wreck('car', 50, -1550, 1.5, { side: true }); wreck('trailer', 30, -1555, 1.57, {});
    wreck('car', 4, -1600, 0.5, { burnt: true }); wreck('car', -4, -1450, 2.8, { rust: true });
    for (const z of zs) for (const x of [-9, 9, 61, 79, -61, -79]) if (R() < 0.6) streetLight(x, z + (x > 0 ? 8 : -8), x > 0 ? Math.PI : 0, lights);
    L.vehicles.push({ kind: 'car', x: 6, z: -1240, ry: 0.2, color: 0x6a6040, id: 'car2' });
    L.npcs.push({ id: 'lou', x: 66, z: -1395, ry: -Math.PI / 2 });
    item('ammo', 60, -1400, 'lou_ammo'); item('medkit', 62, -1385, 'lou_med');
    item('ammo', 2, -1300, 'bos_ammo1'); item('medkit', 72, -1470, 'bos_med1'); item('ammo', 66, -1540, 'bos_ammo2'); item('ammo', 4, -1560, 'bos_ammo3'); item('medkit', -4, -1620, 'bos_med2');
    sign(scene, 'HARBOR PLAZA ↑', 9.5, 2.4, -1600, 0, 4, { bg: '#1f5a32', size: 44 });
    sign(scene, 'SARAH IS ALIVE\nOLD HALL', -8.6, 3, -1580, Math.PI / 2, 4, { graffiti: true, col: '#2d6', size: 50 });
    L.checkpoints.push({ id: 6, x: 0, z: -1225, name: 'Boston' }); L.checkpoints.push({ id: 7, x: 70, z: -1450, name: 'East side' });
    spawn('std', 0, -1265, 4, 6); spawn('mini', 30, -1310, 3); spawn('std', 66, -1330, 4); spawn('mega', 70, -1380, 1, 1); spawn('std', 70, -1420, 4);
    spawn('mini', 72, -1480, 4); spawn('std', 70, -1520, 5); spawn('mega', 50, -1550, 1, 1); spawn('std', 20, -1550, 4); spawn('mini', 2, -1580, 4); spawn('std', 0, -1615, 5); spawn('mega', 0, -1630, 1, 1);
    spawn('std', -40, -1310, 3); spawn('std', -70, -1380, 3); spawn('mini', -50, -1470, 3);

    // ===== HARBOR PLAZA (boss) =====
    const PZ0 = -1645, PZ1 = -1775, PX = 55;
    W.plaza = { z0: PZ0, z1: PZ1, x: PX };
    addGeo(place(boxGeo(PX * 2, 0.1, PZ0 - PZ1, 6), 0, 0.03, (PZ0 + PZ1) / 2), 'concrete', PZ0);
    solid('city2', -PX - 23, 0, (PZ0 + PZ1) / 2 - 8, 46, 30, 146, 0, 12); solid('city0', PX + 23, 0, (PZ0 + PZ1) / 2 - 8, 46, 26, 146, 0, 12);
    W.addCollider(0, PZ1 - 18, 70, 2, 0, 30); W.addCollider(0, 72, 160, 2, 0, 30); // back of the world, both ends
    // the plaza's back: the old brick hall where Sarah hides
    solid('brick', -25, 0, PZ1 - 8, 30, 14, 16, 0, 4); solid('brick', 25, 0, PZ1 - 8, 30, 14, 16, 0, 4);
    solid('brick', 0, 6, PZ1 - 8, 20, 8, 16, 0, 4); solid('brick', -6.2, 0, PZ1 - 8, 7.6, 6, 16, 0, 4); solid('brick', 6.2, 0, PZ1 - 8, 7.6, 6, 16, 0, 4);
    W.hallDoor = W.addCollider(0, PZ1 - 0.5, 2.4, 0.6, 0, 6, -2, 'door');
    W.hallDoorMeshZ = PZ1 + 0.06;
    addGeo(place(new THREE.ConeGeometry(4, 8, 4), 0, 18, PZ1 - 8, Math.PI / 4), 'roof', PZ1);
    addGeo(place(boxGeo(4, 6, 4, 2), 0, 15, PZ1 - 8), 'brick', PZ1);
    L.hallDoorPos = { x: 0, z: PZ1 + 1.5 };
    // statue base, broken fountain, planters (cover from the boss)
    solid('concrete', 0, 0, (PZ0 + PZ1) / 2, 6, 1.4, 6, 0, 3);
    solid('concrete', -25, 0, -1690, 4, 1.0, 10, 0, 3); solid('concrete', 25, 0, -1690, 4, 1.0, 10, 0, 3);
    solid('concrete', -28, 0, -1740, 8, 1.0, 3, 0, 3); solid('concrete', 28, 0, -1740, 8, 1.0, 3, 0, 3);
    wreck('car', -38, -1670, 0.7, { burnt: true }); wreck('car', 40, -1725, 2.2, { flip: true });
    // ruined wall across the plaza front: the only way in is from the avenue
    barricade(-31.5, PZ0 + 4, 47, 0); barricade(31.5, PZ0 + 4, 47, 0);
    L.bossSpawn = { x: 0, z: -1730 };
    L.bossTrigger = { z: PZ0 - 12 };
    L.plazaGate = { x: 0, z: PZ0 + 2 };
    L.checkpoints.push({ id: 8, x: 0, z: -1638, name: 'Harbor Plaza' });
    item('ammo', -40, -1700, 'plaza_ammo1'); item('ammo', 40, -1700, 'plaza_ammo2'); item('medkit', -42, -1750, 'plaza_med1'); item('medkit', 42, -1750, 'plaza_med2');
    for (const [lx, lz] of [[-PX + 2, -1660], [PX - 2, -1660], [-PX + 2, -1760], [PX - 2, -1760]]) streetLight(lx, lz, lx > 0 ? Math.PI : 0, lights);

    // ===== trees =====
    for (let i = 0; i < 1400; i++) {
      const z = rr(60, -1140), x = (R() < 0.5 ? -1 : 1) * rr(26, 125);
      if (W.roadDist(x, z).d < 6) continue;
      if (z < -820 && z > -1120 && Math.abs(x) < 70) continue;
      if (z < CREEK.z0 + 6 && z > CREEK.z1 - 6) continue;
      if (z > -300 && Math.abs(x) < 50) continue;
      if (x < -28 && x > -105 && z < -555 && z > -645) continue;
      (R() < 0.75 ? trees : deadTrees).push({ x, z, s: rr(0.7, 1.5) });
    }
    W.layout.treeList = trees.concat(deadTrees);
    for (const t of W.layout.treeList) W.addCollider(t.x, t.z, 0.35 * t.s, 0.35 * t.s, 0, 8);
    makeTrees(scene, trees, deadTrees);

    // ===== ground + roads + water =====
    makeGround(scene);
    makeRoads(scene);
    for (const wz of [[CREEK.z0 + 3, CREEK.z1 - 3, -1.2], [RIVER.z0 + 4, RIVER.z1 - 4, -1.8]]) {
      const water = new THREE.Mesh(new THREE.PlaneGeometry(300, wz[0] - wz[1]), M.water);
      water.rotation.x = -Math.PI / 2; water.position.set(0, wz[2], (wz[0] + wz[1]) / 2); scene.add(water);
      W.waters = (W.waters || []).concat(water);
    }

    // ===== flush the batches into meshes =====
    for (const [, b] of batches) {
      const m = new THREE.Mesh(merge(b.geos), M[b.matKey]);
      m.receiveShadow = true;
      m.matrixAutoUpdate = false; m.updateMatrix();
      scene.add(m);
    }
    batches.clear();
    return L;
  };

  function makeTrees(scene, trees, dead) {
    const trunk = new THREE.CylinderGeometry(0.18, 0.3, 4, 6); trunk.translate(0, 2, 0);
    const cone1 = new THREE.ConeGeometry(2.2, 4.5, 7); cone1.translate(0, 4.8, 0);
    const cone2 = new THREE.ConeGeometry(1.7, 3.6, 7); cone2.translate(0, 6.6, 0);
    const cone3 = new THREE.ConeGeometry(1.1, 2.6, 7); cone3.translate(0, 8.2, 0);
    const leaves = merge([cone1.toNonIndexed(), cone2.toNonIndexed(), cone3.toNonIndexed()]);
    const im1 = new THREE.InstancedMesh(trunk, M.bark, trees.length + dead.length);
    const im2 = new THREE.InstancedMesh(leaves, M.pine, trees.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
    trees.forEach((t, i) => {
      e.set(0, R() * 6, 0); q.setFromEuler(e); s.set(t.s, t.s * rr(0.9, 1.2), t.s); p.set(t.x, W.height(t.x, t.z) - 0.2, t.z);
      m.compose(p, q, s); im1.setMatrixAt(i, m); im2.setMatrixAt(i, m);
    });
    // dead trees: trunk + a few bare branches
    const br = new THREE.CylinderGeometry(0.05, 0.1, 2.2, 4); br.translate(0, 1.1, 0);
    const branchG = [];
    for (let k = 0; k < 4; k++) { const g = br.clone(); g.rotateZ(rr(0.5, 1.0)); g.rotateY(k * 1.6); g.translate(0, 2.4 + k * 0.5, 0); branchG.push(g.toNonIndexed()); }
    const im3 = new THREE.InstancedMesh(merge(branchG), M.bark, dead.length);
    dead.forEach((t, i) => {
      e.set(rr(-0.1, 0.1), R() * 6, rr(-0.1, 0.1)); q.setFromEuler(e); s.set(t.s, t.s * 1.3, t.s); p.set(t.x, W.height(t.x, t.z) - 0.2, t.z);
      m.compose(p, q, s); im1.setMatrixAt(trees.length + i, m); im3.setMatrixAt(i, m);
    });
    for (const im of [im1, im2, im3]) { im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere && im.computeBoundingSphere(); im.frustumCulled = false; scene.add(im); }
  }

  function makeGround(scene) {
    // chunks of terrain, 2.5 m grid, vertex colors for patchy variety
    const step = 2.5, X0 = -150, X1 = 150;
    for (let cz = 80; cz > -1800; cz -= 100) {
      const nx = Math.round((X1 - X0) / step), nz = Math.round(100 / step);
      const g = new THREE.PlaneGeometry(X1 - X0, 100, nx, nz);
      g.rotateX(-Math.PI / 2);
      g.translate((X0 + X1) / 2, 0, cz - 50);
      const pos = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i);
        pos.setY(i, W.height(x, z));
        uv.setXY(i, x / 8, z / 8);
        const n = 0.75 + 0.25 * Math.sin(x * 0.11 + z * 0.07) * Math.cos(x * 0.05 - z * 0.13) + rr(-0.05, 0.05);
        const wet = (z < W.CREEK.z0 + 6 && z > W.CREEK.z1 - 6) || (z < W.RIVER.z0 + 7 && z > W.RIVER.z1 - 7) ? 0.55 : 1;
        col[i * 3] = n * wet; col[i * 3 + 1] = n * wet; col[i * 3 + 2] = n * 0.95 * wet;
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      g.computeVertexNormals();
      const urban = cz < -1180 || (cz <= -800 && cz > -1120);
      const mat = (urban ? M.dirt : M.grass).clone(); mat.vertexColors = true;
      const mesh = new THREE.Mesh(g, mat); mesh.receiveShadow = true; scene.add(mesh);
    }
    // the city has paved ground everywhere
    const city = new THREE.Mesh(new THREE.PlaneGeometry(220, 440), M.asphalt);
    city.material = M.asphalt.clone(); city.material.map = M.asphalt.map.clone(); city.material.map.repeat.set(220 / 10, 440 / 10); city.material.map.needsUpdate = true;
    city.rotation.x = -Math.PI / 2; city.position.set(0, 0.015, -1425); scene.add(city);
    // rubble patches
    for (const p of W.rubble) {
      const r = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.d), M.rubble);
      r.rotation.x = -Math.PI / 2; r.position.set(p.x, Math.max(0, W.height(p.x, p.z)) + 0.06, p.z); scene.add(r);
      for (let i = 0; i < 8; i++) {
        const b = new THREE.Mesh(boxGeo(rr(0.4, 1.2), rr(0.2, 0.6), rr(0.4, 1.2), 1), R() < 0.5 ? M.concrete : M.brick);
        b.position.set(p.x + rr(-p.w / 2, p.w / 2), 0.15, p.z + rr(-p.d / 2, p.d / 2)); b.rotation.set(rr(-0.4, 0.4), R() * 6, rr(-0.4, 0.4)); scene.add(b);
      }
    }
  }

  function makeRoads(scene) {
    // ribbons along each segment; ends overlap a little to hide joins
    const groups = { road: [], dirt: [], street: [] };
    for (const s of W.roads) {
      const [x1, z1, x2, z2, w, kind] = s;
      if (z1 < -1205 && z2 < -1205 && kind === 'road' && !(x1 === 0 && x2 === 0)) {
        // city cross streets: drawn on the asphalt as plain lanes
      }
      const len = Math.hypot(x2 - x1, z2 - z1), ry = Math.atan2(x2 - x1, z2 - z1);
      const segs = Math.max(1, Math.ceil(len / 10));
      const g = new THREE.PlaneGeometry(w, len + (kind === 'road' ? w * 0.6 : 2), 1, segs);
      g.rotateX(-Math.PI / 2);
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i) * len / (kind === 'road' ? 14 : 6));
      place(g, (x1 + x2) / 2, 0, (z1 + z2) / 2, ry);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setY(i, Math.max(0, W.height(pos.getX(i), pos.getZ(i))) + (kind === 'road' ? 0.04 : 0.03) + (z1 < -1205 ? 0.01 : 0));
      groups[kind === 'road' && (z1 === z2 || w < 10) ? 'street' : kind].push(g.toNonIndexed());
    }
    for (const k in groups) if (groups[k].length) {
      const m = new THREE.Mesh(merge(groups[k]), k === 'road' ? M.road : k === 'street' ? M.asphalt : M.dirt);
      m.material = m.material.clone(); m.material.polygonOffset = true; m.material.polygonOffsetFactor = -1;
      scene.add(m);
    }
  }

  // ---------------- regions + time of day ----------------
  W.region = z => {
    if (z > -300) return 'Harlow Creek, Pennsylvania';
    if (z > -556) return 'Route 6 Countryside';
    if (z > -700) return 'Miller Farm Road';
    if (z > -820) return 'Route 6 North';
    if (z > -1140) return 'Fort Hope Settlement';
    if (z > -1210) return 'Charles River Bridge';
    if (z > -1640) return 'Boston, Massachusetts';
    return 'Harbor Plaza';
  };
  // time of day keys, blended by how far north you are
  const TOD = [
    { z: 60, sky: [0x6a5a50, 0xb08a60], fog: 0x6e6054, fogD: 0.007, hemi: 0.85, sun: 0.85, sunC: 0xffc890, night: 0, storm: 0 },
    { z: -300, sky: [0x5a4a50, 0xa06a4a], fog: 0x6a5048, fogD: 0.008, hemi: 0.75, sun: 0.7, sunC: 0xff9a60, night: 0, storm: 0 },
    { z: -480, sky: [0x22223a, 0x5a3a40], fog: 0x2e2a36, fogD: 0.012, hemi: 0.4, sun: 0.25, sunC: 0x9a6aa0, night: 0.5, storm: 0 },
    { z: -580, sky: [0x05070e, 0x10141e], fog: 0x0a0c12, fogD: 0.024, hemi: 0.22, sun: 0.14, sunC: 0x7088c0, night: 1, storm: 0 },
    { z: -1130, sky: [0x05070e, 0x10141e], fog: 0x0a0c12, fogD: 0.024, hemi: 0.22, sun: 0.14, sunC: 0x7088c0, night: 1, storm: 0 },
    { z: -1220, sky: [0x3a4458, 0x8a7a80], fog: 0x5a6070, fogD: 0.011, hemi: 0.65, sun: 0.55, sunC: 0xd0b0c0, night: 0, storm: 0 },
    { z: -1560, sky: [0x3a4050, 0x7a7078], fog: 0x585c66, fogD: 0.011, hemi: 0.65, sun: 0.5, sunC: 0xc8c0c8, night: 0, storm: 0 },
    { z: -1660, sky: [0x2a1414, 0x8a3a20], fog: 0x4a2a22, fogD: 0.012, hemi: 0.55, sun: 0.6, sunC: 0xff7040, night: 0, storm: 1 },
  ];
  const ca = new THREE.Color(), cb = new THREE.Color();
  function lerpC(a, b, t) { ca.set(a); cb.set(b); return ca.lerp(cb, t).getHex(); }
  W.tod = z => {
    let i = 0; while (i < TOD.length - 1 && z < TOD[i + 1].z) i++;
    const a = TOD[i], b = TOD[Math.min(i + 1, TOD.length - 1)];
    const t = a === b ? 0 : Math.max(0, Math.min(1, (a.z - z) / (a.z - b.z)));
    const l = (p, q) => p + (q - p) * t;
    return { skyTop: lerpC(a.sky[0], b.sky[0], t), skyBot: lerpC(a.sky[1], b.sky[1], t), fog: lerpC(a.fog, b.fog, t), fogD: l(a.fogD, b.fogD), hemi: l(a.hemi, b.hemi), sun: l(a.sun, b.sun), sunC: lerpC(a.sunC, b.sunC, t), night: l(a.night, b.night), storm: l(a.storm, b.storm) };
  };
  return W;
})();

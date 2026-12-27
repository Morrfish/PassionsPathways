// Laurel's Mack Attack Taxi: builds a 3D world (roads, buildings, fields, creeks) from a map in data.js
(function () {
  "use strict";
  var LT = window.LT, T = THREE;
  var CELL = 40;
  var KNOCK = { mailbox: 0.5, trashcan: 0.6, cone: 0.45, haybale: 1.0, bench: 0.9, barrier: 1.3 };
  var ROUND = { tree: 0.6, oak: 0.8, pine: 0.5, silo: 2.4, lamp: 0.25, flag: 0.2, cow: 1.0, goat: 0.6, snowman: 0.8, rock: 1.1, gazebo: 3.4, lightpole: 0.4, asteroid: 1.0, windmill: 1.6, person: 0.4, person2: 0.4 };
  var NOCOL = { bush: 1, crater: 1, blackhole: 1, footbridge: 1, coveredbridge: 1, goal: 1, dome: 1, domebase: 1, hayramp: 1, woodramp: 1, fence: 1, mound: 1, falls: 1, zone: 1, balloon: 1 };
  var HOUSE = ["#f2ead8", "#dfe9f2", "#f6d9c2", "#d9ecd4", "#f4e3a0", "#e6d6ee", "#c9dfe8", "#f0f0f0"], AWN = ["#d8402e", "#3a78c8", "#2f9e3c", "#ffb020", "#8a4ad8", "#ff7ab0", "#1c8a8a"];
  var CARCOL = ["#3a78c8", "#d8402e", "#f4f4f0", "#2f9e3c", "#8a8f98", "#ffb020", "#8a4ad8"];

  function Batch() { this.p = []; this.u = []; this.i = []; }
  Batch.prototype.quad = function (a, b, c, d, y, uv) {   // corners as [x,z], counter-clockwise seen from above
    var n = this.p.length / 3;
    this.p.push(a[0], y, a[1], b[0], y, b[1], c[0], y, c[1], d[0], y, d[1]);
    this.u.push(uv[0], uv[1], uv[2], uv[3], uv[4], uv[5], uv[6], uv[7]);
    this.i.push(n, n + 2, n + 1, n, n + 3, n + 2);
  };
  Batch.prototype.wall = function (a, b, y0, y1, u0, u1, v1) {
    var n = this.p.length / 3;
    this.p.push(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1]);
    this.u.push(u0, 0, u1, 0, u1, v1, u0, v1); this.i.push(n, n + 1, n + 2, n, n + 2, n + 3, n, n + 2, n + 1, n, n + 3, n + 2);
  };
  Batch.prototype.mesh = function (mat) {
    if (!this.i.length) return null;
    var g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i);
    var nn = new Float32Array(this.p.length); for (var q = 1; q < nn.length; q += 3) nn[q] = 1; g.setAttribute("normal", new T.BufferAttribute(nn, 3));
    var m = new T.Mesh(g, mat); m.frustumCulled = false; m.matrixAutoUpdate = false; return m;
  };
  function groundMat(tex, color, off, extra) {
    var t = tex ? LT.tex("tex/" + tex) : null, o = { map: t, color: t ? 0xffffff : color, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -off, polygonOffsetUnits: -off * 2 };
    if (extra) for (var k in extra) o[k] = extra[k];
    return new T.MeshLambertMaterial(o);
  }

  function World(def) {
    var W = this, rnd = LT.rng(def.id === "ohio" ? 4242 : 777);
    W.def = def; W.id = def.id; W.group = new T.Group(); W.space = def.id === "space";
    W.nodes = {}; W.edges = []; W.places = {}; W.ramps = []; W.knock = []; W.fields = []; W.lots = []; W.temp = []; W.spinners = []; W.crowdSites = [];
    W.grid = {}; W.rgrid = {}; W.inst = {}; W.closed = {}; W.distCache = {};
    var k, i;
    for (k in def.nodes) W.nodes[k] = { id: k, x: def.nodes[k][0], z: def.nodes[k][1], edges: [], r: 0 };
    def.edges.forEach(function (e, idx) {
      var a = W.nodes[e[0]], b = W.nodes[e[1]], R = LT.ROADS[e[2]], dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz);
      var E = { i: idx, a: a, b: b, type: e[2], w: R.w, R: R, len: len, dx: dx / len, dz: dz / len, key: e[0] + ">" + e[1] };
      E.rx = -E.dz; E.rz = E.dx;      // the right-hand side when driving a -> b
      W.edges.push(E); a.edges.push(E); b.edges.push(E); a.r = Math.max(a.r, R.w / 2); b.r = Math.max(b.r, R.w / 2);
      var x0 = Math.min(a.x, b.x) - R.w, x1 = Math.max(a.x, b.x) + R.w, z0 = Math.min(a.z, b.z) - R.w, z1 = Math.max(a.z, b.z) + R.w;
      for (var cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) for (var cz = Math.floor(z0 / CELL); cz <= Math.floor(z1 / CELL); cz++) {
        // only cells the road really passes near
        var px = (cx + 0.5) * CELL, pz = (cz + 0.5) * CELL;
        if (segDist(px, pz, E) < CELL * 0.75 + R.w) { var key = cx + "," + cz; (W.rgrid[key] = W.rgrid[key] || []).push(E); }
      }
    });
    W.edgeByKey = {}; W.edges.forEach(function (E) { W.edgeByKey[E.a.id + ">" + E.b.id] = E; W.edgeByKey[E.b.id + ">" + E.a.id] = E; });

    // ---- ground, water, roads
    var B = { road: new Batch(), gravel: new Batch(), sidewalk: new Batch(), star: new Batch(), walk: new Batch(), line: new Batch(), wline: new Batch(), water: new Batch(), lot: new Batch(),
      corn: new Batch(), soy: new Batch(), hay: new Batch(), dirt: new Batch(), pitch: new Batch(), moon: new Batch() };
    W.B = B;
    var bd = def.bounds;
    if (!W.space) {
      var gt = LT.tex("tex/grass"), gm = new T.MeshLambertMaterial({ map: gt, color: gt ? 0xffffff : 0x5cb04a, side: T.DoubleSide });
      if (gt) { gt.repeat.set(1, 1); }
      var gb = new Batch(), pad = 500;
      gb.quad([bd[0] - pad, bd[1] - pad], [bd[0] - pad, bd[3] + pad], [bd[2] + pad, bd[3] + pad], [bd[2] + pad, bd[1] - pad], 0, [0, 0, 0, (bd[3] - bd[1] + 2 * pad) / 14, (bd[2] - bd[0] + 2 * pad) / 14, (bd[3] - bd[1] + 2 * pad) / 14, (bd[2] - bd[0] + 2 * pad) / 14, 0]);
      W.groundMesh = gb.mesh(gm); W.groundMat = gm; W.group.add(W.groundMesh);
    } else {
      disc(B.moon, def.moon[0], def.moon[1], def.moon[2], 0, 14, 28);
    }
    function disc(b, x, z, r, y, uvs, seg) {
      seg = seg || 14;
      for (var s = 0; s < seg; s++) {
        var a0 = s / seg * Math.PI * 2, a1 = (s + 1) / seg * Math.PI * 2, n = b.p.length / 3;
        b.p.push(x, y, z, x + Math.sin(a0) * r, y, z + Math.cos(a0) * r, x + Math.sin(a1) * r, y, z + Math.cos(a1) * r);
        b.u.push(x / uvs, z / uvs, (x + Math.sin(a0) * r) / uvs, (z + Math.cos(a0) * r) / uvs, (x + Math.sin(a1) * r) / uvs, (z + Math.cos(a1) * r) / uvs);
        b.i.push(n, n + 1, n + 2);
      }
    }
    W.disc = disc;
    function strip(b, ax, az, bx, bz, w, y, uvs) {
      var dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2;
      b.quad([ax - nx, az - nz], [ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], y, [0, 0, w / uvs, 0, w / uvs, l / uvs, 0, l / uvs]);
    }
    W.strip = strip;
    (def.water || []).forEach(function (wd) {
      for (var j = 1; j < wd.length - 1; j++) { strip(B.water, wd[j][0], wd[j][1], wd[j + 1][0], wd[j + 1][1], wd[0], 0.03, 10); disc(B.water, wd[j][0], wd[j][1], wd[0] / 2, 0.03, 10, 10); }
      disc(B.water, wd[wd.length - 1][0], wd[wd.length - 1][1], wd[0] / 2, 0.03, 10, 10);
    });
    (def.lakes || []).forEach(function (l) { var n0 = B.water.p.length; disc(B.water, 0, 0, 1, 0.03, 1, 18); for (var q = n0; q < B.water.p.length; q += 3) { B.water.u[q / 3 * 2] = B.water.p[q] * l[2] / 10; B.water.u[q / 3 * 2 + 1] = B.water.p[q + 2] * l[3] / 10; B.water.p[q] = l[0] + B.water.p[q] * l[2]; B.water.p[q + 2] = l[1] + B.water.p[q + 2] * l[3]; } });
    W.edges.forEach(function (E) {
      var b = E.type === "gravel" ? B.gravel : E.type === "trail" ? B.sidewalk : E.type === "star" ? B.star : B.road;
      strip(b, E.a.x, E.a.z, E.b.x, E.b.z, E.w, 0.09, E.type === "star" ? 15 : 8);
      if (E.R.walk && !W.space) strip(B.walk, E.a.x, E.a.z, E.b.x, E.b.z, E.w + 7, 0.05, 5);
      if (E.R.line) {
        var ra = E.a.r + 1, rb = E.b.r + 1;
        if (E.len > ra + rb + 2) {
          strip(B.line, E.a.x + E.dx * ra, E.a.z + E.dz * ra, E.b.x - E.dx * rb, E.b.z - E.dz * rb, E.R.line === 2 ? 0.7 : 0.35, 0.13, 4);
          if (E.R.line === 2) for (var s = -1; s <= 1; s += 2) strip(B.wline, E.a.x + E.dx * ra + E.rx * s * 5.5, E.a.z + E.dz * ra + E.rz * s * 5.5, E.b.x - E.dx * rb + E.rx * s * 5.5, E.b.z - E.dz * rb + E.rz * s * 5.5, 0.3, 0.13, 4);
        }
      }
    });
    for (k in W.nodes) {
      var nd = W.nodes[k], ty = "road"; nd.edges.forEach(function (E) { if (E.w / 2 >= nd.r) ty = E.type; });
      disc(ty === "gravel" ? B.gravel : ty === "trail" ? B.sidewalk : ty === "star" ? B.star : B.road, nd.x, nd.z, nd.r, 0.095, ty === "star" ? 15 : 8, 12);
      if (LT.ROADS[ty].walk && !W.space) disc(B.walk, nd.x, nd.z, nd.r + 3.5, 0.05, 5, 12);
    }

    // ---- placing kit models (instanced) and their colliders
    function addCol(c) {
      var r = c.r !== undefined ? c.r : Math.hypot(c.hx, c.hz);
      for (var cx = Math.floor((c.x - r) / CELL); cx <= Math.floor((c.x + r) / CELL); cx++) for (var cz = Math.floor((c.z - r) / CELL); cz <= Math.floor((c.z + r) / CELL); cz++) { var key = cx + "," + cz; (W.grid[key] = W.grid[key] || []).push(c); }
      return c;
    }
    W.addCol = addCol;
    function put(model, x, z, rot, scale, tint, opts) {
      opts = opts || {}; scale = scale || 1;
      var info = LT.KITINFO[model] || { size: [2, 2, 2] }, r = (rot || 0) * Math.PI / 180;
      var rec = { x: x, y: opts.y || 0, z: z, r: r, s: scale, tint: tint || null, sy: opts.sy || scale };
      (W.inst[model] = W.inst[model] || []).push(rec);
      if (model === "hayramp" || model === "woodramp") {
        W.ramps.push({ x: x, z: z, dx: -Math.sin(r), dz: -Math.cos(r), L: info.size[2] * scale, Wd: info.size[0] * scale, H: (model === "hayramp" ? 2.6 : 2.2) * scale });
      } else if (KNOCK[model]) {
        rec.knock = { model: model, x: x, z: z, r: KNOCK[model] * scale, t: 0, rec: rec, idx: W.inst[model].length - 1 }; W.knock.push(rec.knock);
        addCol({ x: x, z: z, r: KNOCK[model] * scale, knock: rec.knock });
      } else if (ROUND[model]) addCol({ x: x, z: z, r: ROUND[model] * scale, kind: model });
      else if (!NOCOL[model] && model.indexOf("sign-") !== 0 && model.indexOf("roof-") !== 0 && opts.col !== false) {
        addCol({ x: x, z: z, hx: info.size[0] * scale * 0.48, hz: info.size[2] * scale * 0.48, c: Math.cos(r), s: Math.sin(r), kind: model });
      }
      return rec;
    }
    W.put = put;
    function isFree(x, z, r) { return !W.hit(x, z, r) && roadDist(x, z) > r + 1; }
    function roadDist(x, z) { var q = W.nearRoad(x, z, 60); return q ? q.d - q.e.w / 2 : 99; }

    // ---- rows of buildings and the places
    (def.rows || []).forEach(function (row) {
      var E = W.edgeByKey[row[0] + ">" + row[1]]; if (!E) { console.warn("row: no road", row[0], row[1]); return; }
      var fwd = E.a.id === row[0], a = fwd ? E.a : E.b, dx = fwd ? E.dx : -E.dx, dz = fwd ? E.dz : -E.dz, rx = -dz, rz = dx, s = row[2] === "R" ? 1 : -1, o = row[4] || {};
      var items = row[3].map(function (m) {
        var pl = m.charAt(0) === "@" ? m.slice(1) : null, model = pl ? LT.PLACES[pl].model : m, info = LT.KITINFO[model] || { size: [8, 6, 8] };
        var wdt = info.size[0] + (pl && LT.PLACES[pl].lot ? 10 : 1.6);
        if (pl && LT.PLACES[pl].dome) wdt = LT.PLACES[pl].dome * 2 + 2;
        return { pl: pl, model: model, w: wdt, d: info.size[2], info: info };
      });
      var total = 0; items.forEach(function (it) { total += it.w; });
      var margin = Math.max(a.r, (fwd ? E.b : E.a).r) + 5, off = o.align === "end" ? E.len - margin - total : o.align === "center" ? (E.len - total) / 2 : margin;
      if (off < 4) off = 4;
      items.forEach(function (it) {
        var t = off + it.w / 2; off += it.w;
        if (t > E.len - 3 && !it.pl) return;
        t = Math.min(t, E.len - 2);
        var px = a.x + dx * t, pz = a.z + dz * t, P = it.pl ? LT.PLACES[it.pl] : null;
        var back = E.w / 2 + (E.R.walk ? 4 : 3) + (o.setback || 0) + (P && P.lot ? 16 * P.lot : 0) + (P && P.dome ? P.dome - it.d / 2 : 0);
        var bx = px + rx * s * (back + it.d / 2), bz = pz + rz * s * (back + it.d / 2), rot = Math.atan2(-rx * s, -rz * s) * 180 / Math.PI;
        var tint = P ? P.tint : null;
        if (!P) { if (it.model === "house") tint = HOUSE[(rnd() * HOUSE.length) | 0]; else if (it.model.indexOf("shop") === 0) tint = AWN[(rnd() * AWN.length) | 0]; else if (it.model === "bigbox") tint = AWN[(rnd() * AWN.length) | 0]; }
        if (P && it.model === "bleachers") { placeField(P, px, pz, rx * s, rz * s, dx, dz, back, rot); }
        else put(it.model, bx, bz, rot, 1, tint);
        if (P) {
          var pl = W.places[it.pl] = { id: it.pl, name: P.name, pin: P.pin, x: px + rx * s * (E.w / 2 - 2.6), z: pz + rz * s * (E.w / 2 - 2.6), wx: px + rx * s * (E.w / 2 + 1.7), wz: pz + rz * s * (E.w / 2 + 1.7),
            fx: -rx * s, fz: -rz * s, bx: bx, bz: bz, top: it.info.top || 6, edge: E, t: fwd ? t : E.len - t, rot: rot };
          if (P.sign) { var so = P.signAt || [0, 0]; put(P.sign, bx + dx * so[0], bz + dz * so[0], rot, 1.5, null, { y: (it.info.top || 6) - (P.signAt ? 0 : 0.2) }); }
          if (P.flag) put("flag", px + rx * s * (E.w / 2 + 5) + dx * (it.w / 2 - 2), pz + rz * s * (E.w / 2 + 5) + dz * (it.w / 2 - 2), rot, 1, P.tint || "#d8402e");
          if (P.lot) {
            var lw = it.info.size[0] + 8, ld = 16 * P.lot, c0x = px + rx * s * (E.w / 2 + 3.5), c0z = pz + rz * s * (E.w / 2 + 3.5);
            var q = [[c0x - dx * lw / 2, c0z - dz * lw / 2], [c0x + dx * lw / 2, c0z + dz * lw / 2], [c0x + dx * lw / 2 + rx * s * ld, c0z + dz * lw / 2 + rz * s * ld], [c0x - dx * lw / 2 + rx * s * ld, c0z - dz * lw / 2 + rz * s * ld]];
            if (s > 0) q.reverse();
            B.lot.quad(q[0], q[1], q[2], q[3], 0.06, [0, 0, lw / 12, 0, lw / 12, ld / 12, 0, ld / 12]);
            W.lots.push({ x: c0x + rx * s * ld / 2, z: c0z + rz * s * ld / 2, hx: lw / 2, hz: ld / 2, c: Math.cos(rot * Math.PI / 180), s: Math.sin(rot * Math.PI / 180) });
            for (var pc = 0; pc < 3 + P.lot * 3; pc++) {
              var u = (rnd() - 0.5) * (lw - 8), v = 6 + rnd() * (ld - 9);
              if (Math.abs(u) < 5) continue;
              put("car", c0x + dx * u + rx * s * v, c0z + dz * u + rz * s * v, rot + (rnd() < 0.5 ? 0 : 180), 1, CARCOL[(rnd() * CARCOL.length) | 0]);
            }
          }
          if (P.dome) { put("dome", bx, bz, 0, P.dome); put("domebase", bx, bz, 0, P.dome, null, { y: 0.02, sy: 1 }); if (it.pl === "moonhome") put("house", bx + dx * 9, bz + dz * 9, rot, 0.8, "#ffe9a8"); }
          if (P.wheel) { W.spinners.push({ model: "waterwheel", x: bx + Math.cos(rot * Math.PI / 180) * 8.2, z: bz - Math.sin(rot * Math.PI / 180) * 8.2, rot: rot, y: 3.2 }); }
          if (it.pl === "home" || it.pl === "garage") { strip(B.gravel, px + rx * s * (E.w / 2 - 1), pz + rz * s * (E.w / 2 - 1), bx - rx * s * (it.d / 2 - 1), bz - rz * s * (it.d / 2 - 1), 8, 0.07, 8); }
          pl.label = P.name;
        }
      });
    });
    function placeField(P, px, pz, ox, oz, dx, dz, back, rot) {      // ox,oz = away from the road
      var kind = P.field, fl = 46, fw = 30, cx = px + ox * (back + 6 + fw / 2), cz = pz + oz * (back + 6 + fw / 2);
      if (kind === 3) { disc(B.moon, cx, cz, 44, 0.02, 14, 16); }
      var c = [[cx - dx * fl / 2 - ox * fw / 2, cz - dz * fl / 2 - oz * fw / 2], [cx + dx * fl / 2 - ox * fw / 2, cz + dz * fl / 2 - oz * fw / 2], [cx + dx * fl / 2 + ox * fw / 2, cz + dz * fl / 2 + oz * fw / 2], [cx - dx * fl / 2 + ox * fw / 2, cz - dz * fl / 2 + oz * fw / 2]];
      if ((c[1][0] - c[0][0]) * (c[2][1] - c[0][1]) - (c[1][1] - c[0][1]) * (c[2][0] - c[0][0]) > 0) c.reverse();
      B.pitch.quad(c[0], c[1], c[2], c[3], 0.06, [0, 0, 1, 0, 1, 1, 0, 1]);
      put("bleachers", px + ox * (back + 1.5), pz + oz * (back + 1.5), rot + 180, 1);
      put("goal", cx - dx * (fl / 2 - 1), cz - dz * (fl / 2 - 1), Math.atan2(-dx, -dz) * 180 / Math.PI, 1);
      put("goal", cx + dx * (fl / 2 - 1), cz + dz * (fl / 2 - 1), Math.atan2(dx, dz) * 180 / Math.PI, 1);
      if (kind === 2) for (var i = -1; i <= 1; i += 2) for (var j = -1; j <= 1; j += 2) put("lightpole", cx + dx * i * (fl / 2 + 3) + ox * j * (fw / 2 + 3), cz + dz * i * (fl / 2 + 3) + oz * j * (fw / 2 + 3), Math.atan2(-ox * j, -oz * j) * 180 / Math.PI, 1);
    }

    // ---- hand-placed scenery and jumps
    (def.scenery || []).forEach(function (s) {
      if (s[0] === "coveredbridge") {
        put(s[0], s[1], s[2], s[3], 1); var r = s[3] * Math.PI / 180, cx = Math.cos(r), sx = Math.sin(r);
        for (var sd = -1; sd <= 1; sd += 2) addCol({ x: s[1] + cx * 5.6 * sd, z: s[2] - sx * 5.6 * sd, hx: 0.5, hz: 9, c: cx, s: sx, kind: "bridge" });
      } else if (s[0] === "blackhole" || s[0] === "crater") put(s[0], s[1], s[2], s[3], s[4], null, { y: s[0] === "blackhole" ? -6 : 0.05, sy: s[0] === "blackhole" ? 1 : s[4] * 0.5 });
      else if (s[0] === "asteroid") put(s[0], s[1], s[2], s[3], s[4], null, { y: s[4] * 0.9 + 4 });
      else put(s[0], s[1], s[2], s[3], s[4] || 1, s[5]);
    });
    (def.ramps || []).forEach(function (s) { put(s[0], s[1], s[2], s[3] + 180, 1); });
    if (W.id === "ohio") {
      put("falls", -205, 78, 250, 0.9); put("mound", -225, 110, 0, 14); put("fence", -196, 66, 20, 1);
      // lamps, benches and bins on Main Street, mailboxes by houses
      ["C>c10", "C>c12", "XC>xe", "x01>XC", "YS>ysn", "J>j2", "CL>cl2"].forEach(function (key) {
        var E = W.edgeByKey[key]; if (!E) return;
        for (var t = 14; t < E.len - 10; t += 13) for (var sd = -1; sd <= 1; sd += 2) {
          var x = E.a.x + E.dx * t + E.rx * sd * (E.w / 2 + 1.6), z = E.a.z + E.dz * t + E.rz * sd * (E.w / 2 + 1.6), n = ((t / 13) | 0) % 3;
          put(n === 0 ? "lamp" : n === 1 ? "trashcan" : "bench", x, z, Math.atan2(-E.rx * sd, -E.rz * sd) * 180 / Math.PI, 1);
        }
      });
      W.edges.forEach(function (E) {
        if (E.type !== "main") return;
        for (var t = 20; t < E.len - 16; t += 18) { var sd = rnd() < 0.5 ? 1 : -1, x = E.a.x + E.dx * t + E.rx * sd * (E.w / 2 + 2.2), z = E.a.z + E.dz * t + E.rz * sd * (E.w / 2 + 2.2); if (!W.hit(x, z, 1)) put(rnd() < 0.6 ? "mailbox" : "trashcan", x, z, rnd() * 360, 1); }
      });
    }

    // ---- farm fields beside the country roads
    if (!W.space) W.edges.forEach(function (E) {
      if (E.type !== "road" && E.type !== "gravel") return;
      for (var sd = -1; sd <= 1; sd += 2) {
        var segs = Math.max(1, Math.round(E.len / 120));
        for (var sg = 0; sg < segs; sg++) {
          var kind = rnd(), depth = 45 + rnd() * 40, t0 = E.len * sg / segs + 12, t1 = E.len * (sg + 1) / segs - 12, hl = (t1 - t0) / 2;
          if (hl < 14 || kind > 0.9) continue;
          var mid = (t0 + t1) / 2, cx = E.a.x + E.dx * mid + E.rx * sd * (E.w / 2 + 6 + depth / 2), cz = E.a.z + E.dz * mid + E.rz * sd * (E.w / 2 + 6 + depth / 2), ok = true;
          for (var u = -1; u <= 1 && ok; u += 0.5) for (var v = -1; v <= 1 && ok; v += 0.5) {
            var x = cx + E.dx * hl * u + E.rx * (depth / 2) * v, z = cz + E.dz * hl * u + E.rz * (depth / 2) * v;
            if (inTown(x, z) || W.waterAt(x, z, 6) || W.hit(x, z, 5) || W.fieldAt(x, z) || W.lotAt(x, z)) ok = false;
            else { var q = W.nearRoad(x, z, 40); if (q && q.e !== E && q.d < q.e.w / 2 + 5) ok = false; }
          }
          if (!ok) continue;
          var F = { x: cx, z: cz, hx: hl, hz: depth / 2, c: E.dx, s: E.dz, kind: kind < 0.5 ? "corn" : kind < 0.75 ? "soy" : "hay", ex: E.dx, ez: E.dz, rx: E.rx, rz: E.rz };
          W.fields.push(F);
          var c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (p) { return [cx + E.dx * hl * p[0] + E.rx * (depth / 2) * p[1], cz + E.dz * hl * p[0] + E.rz * (depth / 2) * p[1]]; });
          F.corners = c;
          var cc = [c[0], c[3], c[2], c[1]];   // counter-clockwise seen from above
          if (F.kind === "corn") {
            B.corn.quad(cc[0], cc[1], cc[2], cc[3], 1.7, [0, 0, 0, depth / 9, hl * 2 / 9, depth / 9, hl * 2 / 9, 0]);
            for (var w = 0; w < 4; w++) { var p0 = c[w], p1 = c[(w + 1) % 4]; B.corn.wall(p0, p1, 0, 1.7, 0, Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 9, 0.3); }
          } else if (F.kind === "soy") B.soy.quad(cc[0], cc[1], cc[2], cc[3], 0.04, [0, 0, 0, depth / 6, hl * 2 / 6, depth / 6, hl * 2 / 6, 0]);
          else {
            B.hay.quad(cc[0], cc[1], cc[2], cc[3], 0.04, [0, 0, 0, depth / 10, hl * 2 / 10, depth / 10, hl * 2 / 10, 0]);
            for (var h = 0; h < 5; h++) put("haybale", cx + E.dx * hl * (rnd() * 1.6 - 0.8) + E.rx * depth * (rnd() * 0.8 - 0.4), cz + E.dz * hl * (rnd() * 1.6 - 0.8) + E.rz * depth * (rnd() * 0.8 - 0.4), rnd() * 180, 1.2);
          }
        }
      }
    });
    function inTown(x, z) { for (var i = 0; i < def.towns.length; i++) { var t = def.towns[i]; if (Math.hypot(x - t.x, z - t.z) < t.r) return t; } return null; }
    W.inTown = inTown;

    // ---- trees and little things scattered where there is room
    if (!W.space) {
      var want = LT.isTouch ? 520 : 800, tries = 0, n = 0;
      while (n < want && tries++ < 12000) {
        var x = bd[0] + rnd() * (bd[2] - bd[0]), z = bd[1] + rnd() * (bd[3] - bd[1]);
        var near = W.nearRoad(x, z, 80), wd = W.waterDist(x, z), tw = inTown(x, z);
        var good = (near && near.d < near.e.w / 2 + 16) || wd < 22 || (tw && tw.id === "reserve") || rnd() < 0.08 || (tw && rnd() < 0.5);
        if (!good) continue;
        if (wd < 2 || W.fieldAt(x, z) || W.lotAt(x, z) || !isFree(x, z, 3)) continue;
        var kind = tw && tw.id === "reserve" ? (rnd() < 0.5 ? "pine" : "oak") : rnd() < 0.55 ? "tree" : rnd() < 0.6 ? "oak" : rnd() < 0.5 ? "pine" : "bush";
        put(kind, x, z, rnd() * 360, 0.8 + rnd() * 0.6); n++;
      }
      // fences and animals around farms; cones and barrels of fun near towns
      for (i = 0; i < 26; i++) { var x2 = bd[0] + rnd() * (bd[2] - bd[0]), z2 = bd[1] + rnd() * (bd[3] - bd[1]); if (!inTown(x2, z2) && !W.fieldAt(x2, z2) && isFree(x2, z2, 4) && W.waterDist(x2, z2) > 8) put(rnd() < 0.7 ? "cow" : "goat", x2, z2, rnd() * 360, 1.2); }
    } else {
      for (i = 0; i < 50; i++) { var a = rnd() * 6.28, r = 20 + rnd() * 160, x3 = Math.sin(a) * r, z3 = Math.cos(a) * r; if (isFree(x3, z3, 4)) put(rnd() < 0.5 ? "rock" : "crater", x3, z3, rnd() * 360, 1 + rnd() * 2, null, { y: 0.03 }); }
      for (i = 0; i < 40; i++) { var x4 = bd[0] + rnd() * (bd[2] - bd[0]), z4 = bd[1] + rnd() * (bd[3] - bd[1]); if (roadDist(x4, z4) > 30 && Math.hypot(x4, z4) > 230) put("asteroid", x4, z4, rnd() * 360, 3 + rnd() * 9, null, { y: -8 + rnd() * 30 }); }
      W.edges.forEach(function (E) { if (E.type === "star") for (var t = 30; t < E.len - 20; t += 46) for (var sd = -1; sd <= 1; sd += 2) put("lamp", E.a.x + E.dx * t + E.rx * sd * (E.w / 2 + 1), E.a.z + E.dz * t + E.rz * sd * (E.w / 2 + 1), 0, 1.2); });
    }
    (def.crowds || []).forEach(function (c) { var E = W.edgeByKey[c[0] + ">" + c[1]]; if (E) W.crowdSites.push({ e: E, t: c[2] * E.len }); });

    // ---- build the meshes
    var M = W.mats = {
      road: groundMat("road", 0x3a3d48, 3), gravel: groundMat("gravel", 0xb9b4a8, 3), sidewalk: groundMat("sidewalk", 0xc9c6c0, 3), walk: groundMat("sidewalk", 0xc9c6c0, 2),
      star: new T.MeshBasicMaterial({ side: T.DoubleSide, map: LT.tex("tex/star-road"), color: LT.tex("tex/star-road") ? 0xffffff : 0xb98bff, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }),
      line: new T.MeshBasicMaterial({ side: T.DoubleSide, color: 0xf2d24a, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -10 }), wline: new T.MeshBasicMaterial({ side: T.DoubleSide, color: 0xe8e8e8, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -10 }),
      water: groundMat("water", 0x2aa0e8, 1), lot: groundMat("parking", 0x6a6e78, 2), corn: new T.MeshLambertMaterial({ side: T.DoubleSide, map: LT.tex("tex/corn"), color: LT.tex("tex/corn") ? 0xffffff : 0x4a9a2a }),
      soy: groundMat("grass", 0x3f8a2a, 1), hay: groundMat("dirt", 0xd9b85a, 1), dirt: groundMat("dirt", 0x9a6a3a, 1), pitch: groundMat(null, 0x6fd04a, 2), moon: groundMat("moon", 0x9a9aa6, 0)
    };
    M.soy.color.set(0x7fae5a); M.hay.color.set(0xf2d27a); M.pitch.color.set(W.space ? 0x58d0a0 : 0x6fd04a);
    for (k in B) { var mesh = B[k].mesh(M[k]); if (mesh) { mesh.updateMatrix(); W.group.add(mesh); if (k === "water") W.waterMesh = mesh; } }
    W.buildInstances();
    W.spinners.forEach(function (s) { var o = LT.kitObject(s.model); o.position.set(s.x, s.y, s.z); o.rotation.order = "YXZ"; o.rotation.y = s.rot * Math.PI / 180; s.obj = o; W.group.add(o); });
    // name signs over the places
    for (k in W.places) {
      var pl = W.places[k], sp = new T.Sprite(new T.SpriteMaterial({ map: LT.textTex(pl.name, { w: 320, h: 64 }), depthWrite: false }));
      sp.scale.set(12, 2.4, 1); sp.position.set(pl.bx, pl.top + 2.6, pl.bz); W.group.add(sp); pl.sign = sp;
    }
    W.makeMap();
  }
  function segDist(x, z, E) {
    var t = (x - E.a.x) * E.dx + (z - E.a.z) * E.dz; t = t < 0 ? 0 : t > E.len ? E.len : t;
    return Math.hypot(x - E.a.x - E.dx * t, z - E.a.z - E.dz * t);
  }
  var WP = World.prototype;
  var _q = { e: null, d: 0, t: 0 };
  WP.nearRoad = function (x, z, max) {       // nearest road within max metres: {e, d, t}
    var best = null, bd = max || 30, bt = 0, r = Math.ceil(bd / CELL), cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
    for (var i = -r; i <= r; i++) for (var j = -r; j <= r; j++) {
      var L = this.rgrid[(cx + i) + "," + (cz + j)]; if (!L) continue;
      for (var k = 0; k < L.length; k++) { var E = L[k], t = (x - E.a.x) * E.dx + (z - E.a.z) * E.dz; t = t < 0 ? 0 : t > E.len ? E.len : t; var d = Math.hypot(x - E.a.x - E.dx * t, z - E.a.z - E.dz * t); if (d < bd) { bd = d; best = E; bt = t; } }
    }
    if (!best) return null; _q.e = best; _q.d = bd; _q.t = bt; return _q;
  };
  WP.waterDist = function (x, z) {
    var best = 999, W = this.def.water || [];
    for (var i = 0; i < W.length; i++) { var w = W[i]; for (var j = 1; j < w.length - 1; j++) { var ax = w[j][0], az = w[j][1], dx = w[j + 1][0] - ax, dz = w[j + 1][1] - az, l2 = dx * dx + dz * dz, t = ((x - ax) * dx + (z - az) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; var d = Math.hypot(x - ax - dx * t, z - az - dz * t) - w[0] / 2; if (d < best) best = d; } }
    var Lk = this.def.lakes || [];
    for (i = 0; i < Lk.length; i++) { var l = Lk[i], e = Math.hypot((x - l[0]) / l[2], (z - l[1]) / l[3]); if (e < 1) return -1; best = Math.min(best, (e - 1) * Math.min(l[2], l[3])); }
    return best;
  };
  WP.waterAt = function (x, z, pad) { return this.waterDist(x, z) < (pad || 0); };
  function inBox(F, x, z) { var dx = x - F.x, dz = z - F.z, u = dx * F.c + dz * F.s, v = -dx * F.s + dz * F.c; return Math.abs(u) < F.hx && Math.abs(v) < F.hz; }
  WP.fieldAt = function (x, z) { for (var i = 0; i < this.fields.length; i++) { var F = this.fields[i]; if (Math.abs(x - F.x) < F.hx + F.hz && Math.abs(z - F.z) < F.hx + F.hz && inBox(F, x, z)) return F; } return null; };
  WP.lotAt = function (x, z) { for (var i = 0; i < this.lots.length; i++) { var F = this.lots[i]; var dx = x - F.x, dz = z - F.z, u = dx * F.c - dz * F.s, v = dx * F.s + dz * F.c; if (Math.abs(u) < F.hx && Math.abs(v) < F.hz) return F; } return null; };
  // what is under the wheels: "road" (with .e), "lot", "water", "corn", "soy", "hay", "grass", "moon", "void"
  var _s = { type: "grass", e: null, t: 0 };
  WP.surfaceAt = function (x, z) {
    var q = this.nearRoad(x, z, 14);
    if (q && q.d < q.e.w / 2 + 0.6) { _s.type = "road"; _s.e = q.e; _s.t = q.t; return _s; }
    _s.e = null;
    if (this.space) { var m = this.def.moon; _s.type = Math.hypot(x - m[0], z - m[1]) < m[2] ? "moon" : "void"; return _s; }
    if (this.lotAt(x, z)) { _s.type = "lot"; return _s; }
    if (this.waterDist(x, z) < 0) { _s.type = "water"; return _s; }
    var F = this.fieldAt(x, z); _s.type = F ? F.kind : "grass"; return _s;
  };
  // bumping into things: returns null or {nx, nz, depth, c}
  var _h = { nx: 0, nz: 0, depth: 0, c: null };
  function testCol(c, x, z, r, best) {
    if (c.off) return best;
    var nx, nz, dep;
    if (c.r !== undefined) { var dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz); dep = c.r + r - d; if (dep <= 0) return best; if (d < 0.001) { dx = 1; d = 1; } nx = dx / d; nz = dz / d; }
    else {
      var lx = (x - c.x) * c.c - (z - c.z) * c.s, lz = (x - c.x) * c.s + (z - c.z) * c.c;
      var qx = LT.clamp(lx, -c.hx, c.hx), qz = LT.clamp(lz, -c.hz, c.hz), ex = lx - qx, ez = lz - qz, dd = Math.hypot(ex, ez);
      if (dd > r) return best;
      if (dd < 0.0001) { var px = c.hx - Math.abs(lx), pz = c.hz - Math.abs(lz); if (px < pz) { ex = lx < 0 ? -1 : 1; ez = 0; dep = px + r; } else { ex = 0; ez = lz < 0 ? -1 : 1; dep = pz + r; } }
      else { ex /= dd; ez /= dd; dep = r - dd; }
      nx = ex * c.c + ez * c.s; nz = -ex * c.s + ez * c.c;
    }
    if (!best || dep > best.depth) { _h.nx = nx; _h.nz = nz; _h.depth = dep; _h.c = c; return _h; }
    return best;
  }
  WP.hit = function (x, z, r, skipKnock) {
    var best = null, cx0 = Math.floor((x - r) / CELL), cx1 = Math.floor((x + r) / CELL), cz0 = Math.floor((z - r) / CELL), cz1 = Math.floor((z + r) / CELL);
    for (var cx = cx0; cx <= cx1; cx++) for (var cz = cz0; cz <= cz1; cz++) {
      var L = this.grid[cx + "," + cz]; if (!L) continue;
      for (var i = 0; i < L.length; i++) { if (skipKnock && L[i].knock) continue; best = testCol(L[i], x, z, r, best); }
    }
    for (var j = 0; j < this.temp.length; j++) best = testCol(this.temp[j], x, z, r, best);
    return best;
  };
  WP.heightAt = function (x, z) {
    var R = this.ramps, h = 0;
    for (var i = 0; i < R.length; i++) {
      var r = R[i], dx = x - r.x, dz = z - r.z; if (dx * dx + dz * dz > 80) continue;
      var al = dx * r.dx + dz * r.dz, ac = -dx * r.dz + dz * r.dx;
      if (Math.abs(al) <= r.L / 2 && Math.abs(ac) <= r.Wd / 2) h = Math.max(h, r.H * (al + r.L / 2) / r.L);
    }
    return h;
  };

  // ---- instanced meshes for everything placed with put()
  var _m = new T.Matrix4(), _p = new T.Vector3(), _qt = new T.Quaternion(), _sc = new T.Vector3(), _e = new T.Euler(), _c = new T.Color();
  WP.buildInstances = function () {
    var W = this; W.imesh = {};
    for (var model in W.inst) {
      var list = W.inst[model], parts = LT.KIT[model]; if (!parts) { continue; }
      W.imesh[model] = parts.map(function (p) {
        var mat = LT.mat(p.mat), tinted = p.mat === "tint" || p.mat === "siding" || p.mat === "paint";
        var im = new T.InstancedMesh(p.geo, mat, list.length); im.frustumCulled = false; im.userData.tinted = tinted;
        for (var i = 0; i < list.length; i++) {
          var r = list[i]; _e.set(0, r.r, 0); _qt.setFromEuler(_e); _p.set(r.x, r.y, r.z); _sc.set(r.s, r.sy, r.s); _m.compose(_p, _qt, _sc); im.setMatrixAt(i, _m);
          if (tinted) { _c.set(r.tint || (p.mat === "siding" ? "#f2f2ee" : "#ffffff")); im.setColorAt(i, _c); }
        }
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
        W.group.add(im); return im;
      });
    }
  };
  WP.setInst = function (model, idx, x, y, z, ry, rx, s) {
    var ims = this.imesh[model]; if (!ims) return;
    _e.set(rx || 0, ry, 0, "YXZ"); _qt.setFromEuler(_e); _p.set(x, y, z); _sc.set(s, s, s); _m.compose(_p, _qt, _sc);
    for (var i = 0; i < ims.length; i++) { ims[i].setMatrixAt(idx, _m); ims[i].instanceMatrix.needsUpdate = true; }
  };
  // knock a prop over: it flies up, spins and pops back
  WP.bonk = function (k, vx, vz) { if (k.t > 0) return false; k.t = 0.001; k.vx = vx; k.vz = vz; return true; };
  WP.update = function (dt, time) {
    var K = this.knock;
    for (var i = 0; i < K.length; i++) {
      var k = K[i]; if (k.t <= 0) continue;
      k.t += dt; var r = k.rec;
      if (k.t < 1.2) { var u = k.t / 1.2; this.setInst(k.model, k.idx, r.x + k.vx * u * 3, 4 * u * (1 - u) * 3.2, r.z + k.vz * u * 3, r.r + u * 9, u * 12, r.s); }
      else if (k.t < 2.6) { this.setInst(k.model, k.idx, r.x, 0, r.z, r.r, 0, 0.001); }
      else if (k.t < 3.0) { var g = (k.t - 2.6) / 0.4; this.setInst(k.model, k.idx, r.x, 0, r.z, r.r, 0, r.s * (g + Math.sin(g * Math.PI) * 0.4)); }
      else { k.t = 0; this.setInst(k.model, k.idx, r.x, 0, r.z, r.r, 0, r.s); }
    }
    for (i = 0; i < this.spinners.length; i++) this.spinners[i].obj.rotation.x = time * 0.8;
    if (this.mats.water.map) { this.mats.water.map.offset.x = time * 0.03; this.mats.water.map.offset.y = time * 0.05; }
    if (this.space && this.mats.star.map) this.mats.star.map.offset.y = -time * 0.05;
  };

  // ---- finding the way: road distance from every corner to a place
  WP.distTo = function (placeId) {
    var W = this, key = placeId; if (W.distCache[key]) return W.distCache[key];
    var pl = W.places[placeId], D = {}, open = [], k;
    for (k in W.nodes) D[k] = Infinity;
    if (!pl) return D;
    D[pl.edge.a.id] = pl.t; D[pl.edge.b.id] = pl.edge.len - pl.t; open.push(pl.edge.a.id, pl.edge.b.id);
    while (open.length) {
      var bi = 0; for (var i = 1; i < open.length; i++) if (D[open[i]] < D[open[bi]]) bi = i;
      var id = open.splice(bi, 1)[0], n = W.nodes[id];
      for (var j = 0; j < n.edges.length; j++) {
        var E = n.edges[j]; if (W.closed[E.i]) continue;
        var o = E.a === n ? E.b : E.a, c = D[id] + E.len * (E.type === "gravel" ? 1.15 : E.type === "trail" ? 1.1 : 1);
        if (c < D[o.id]) { D[o.id] = c; if (open.indexOf(o.id) < 0) open.push(o.id); }
      }
    }
    return (W.distCache[key] = D);
  };
  // where to point the arrow: fills out {x, z, dist}
  WP.guide = function (x, z, placeId, out) {
    var pl = this.places[placeId]; if (!pl) { out.x = x; out.z = z; out.dist = 0; return out; }
    var direct = Math.hypot(pl.x - x, pl.z - z), q = this.nearRoad(x, z, 200);
    out.x = pl.x; out.z = pl.z; out.dist = direct;
    if (direct < 45 || !q) return out;
    var E = q.e;
    if (E === pl.edge) return out;
    var D = this.distTo(placeId), da = Math.hypot(E.a.x - x, E.a.z - z) + D[E.a.id], db = Math.hypot(E.b.x - x, E.b.z - z) + D[E.b.id];
    var n = da <= db ? E.a : E.b, best = Math.min(da, db);
    if (!isFinite(best)) return out;
    // already at that corner: look one corner further
    if (Math.hypot(n.x - x, n.z - z) < n.r + 9) {
      var bn = null, bc = Infinity;
      for (var i = 0; i < n.edges.length; i++) { var e2 = n.edges[i]; if (this.closed[e2.i]) continue; if (e2 === pl.edge) { out.dist = best; return out; } var o = e2.a === n ? e2.b : e2.a, c = e2.len + D[o.id]; if (c < bc) { bc = c; bn = o; } }
      if (bn) n = bn;
    }
    out.x = n.x; out.z = n.z; out.dist = best; return out;
  };
  WP.routeLen = function (fromId, toId) {
    var a = this.places[fromId], D = this.distTo(toId); if (!a) return 300;
    var d = Math.min(a.t + D[a.edge.a.id], a.edge.len - a.t + D[a.edge.b.id]);
    if (a.edge === this.places[toId].edge) d = Math.min(d, Math.abs(a.t - this.places[toId].t));
    return isFinite(d) ? d : Math.hypot(a.x - this.places[toId].x, a.z - this.places[toId].z) * 1.4;
  };
  WP.setClosed = function (keys) { this.closed = {}; this.distCache = {}; var W = this; (keys || []).forEach(function (k) { var E = W.edgeByKey[k]; if (E) W.closed[E.i] = true; }); };

  // ---- the map picture (for the minimap and the pause map)
  WP.makeMap = function () {
    var W = this, bd = W.def.bounds, S = W.mapScale = 0.7, c = document.createElement("canvas"); c.width = Math.ceil((bd[2] - bd[0]) * S); c.height = Math.ceil((bd[3] - bd[1]) * S);
    var g = c.getContext("2d"); W.mapCanvas = c; W.mapX = function (x) { return (x - bd[0]) * S; }; W.mapZ = function (z) { return (z - bd[1]) * S; };
    g.fillStyle = W.space ? "#1a1240" : "#7dbb5a"; g.fillRect(0, 0, c.width, c.height);
    if (W.space) { g.fillStyle = "#8a8a9a"; g.beginPath(); g.arc(W.mapX(W.def.moon[0]), W.mapZ(W.def.moon[1]), W.def.moon[2] * S, 0, 7); g.fill(); g.fillStyle = "#120818"; g.beginPath(); g.arc(W.mapX(0), W.mapZ(480), 60 * S, 0, 7); g.fill(); }
    W.fields.forEach(function (F) { g.fillStyle = F.kind === "corn" ? "#3f8f2f" : F.kind === "soy" ? "#9ccf6a" : "#e6cf6a"; g.beginPath(); F.corners.forEach(function (p, i) { if (i) g.lineTo(W.mapX(p[0]), W.mapZ(p[1])); else g.moveTo(W.mapX(p[0]), W.mapZ(p[1])); }); g.fill(); });
    g.lineCap = "round"; g.lineJoin = "round";
    (W.def.water || []).forEach(function (w) { g.strokeStyle = "#3aa8f0"; g.lineWidth = w[0] * S; g.beginPath(); for (var i = 1; i < w.length; i++) { if (i > 1) g.lineTo(W.mapX(w[i][0]), W.mapZ(w[i][1])); else g.moveTo(W.mapX(w[i][0]), W.mapZ(w[i][1])); } g.stroke(); });
    (W.def.lakes || []).forEach(function (l) { g.fillStyle = "#3aa8f0"; g.beginPath(); g.ellipse(W.mapX(l[0]), W.mapZ(l[1]), l[2] * S, l[3] * S, 0, 0, 7); g.fill(); });
    W.lots.forEach(function (l) { g.fillStyle = "#8a8f98"; g.fillRect(W.mapX(l.x) - 8, W.mapZ(l.z) - 8, 16, 16); });
    [[4, "#4a4f5a"], [0, null]].forEach(function (pass) {
      W.edges.forEach(function (E) {
        g.strokeStyle = pass[1] || (E.type === "gravel" ? "#d9d2c0" : E.type === "trail" ? "#f4c8e0" : E.type === "star" ? "#c9a8ff" : "#fff2b0");
        g.lineWidth = Math.max(2.5, E.w * S * 0.8) + pass[0]; g.beginPath(); g.moveTo(W.mapX(E.a.x), W.mapZ(E.a.z)); g.lineTo(W.mapX(E.b.x), W.mapZ(E.b.z)); g.stroke();
      });
    });
    for (var k in W.places) { var p = W.places[k]; g.fillStyle = "#b9482e"; g.fillRect(W.mapX(p.bx) - 3, W.mapZ(p.bz) - 3, 6, 6); }
  };
  WP.dispose = function () {
    this.group.traverse(function (o) { if (o.isInstancedMesh) o.dispose(); else if (o.isMesh && o.geometry && !o.userData.part) o.geometry.dispose(); });
  };

  LT.World = World;
  var built = {};
  LT.getWorld = function (id) { if (!built[id]) built[id] = new World(id === "space" ? LT.SPACE : LT.OHIO); return built[id]; };
})();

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

  // made-up shop names for the painted boards over the shops that are not real places
  var SHOPNAMES = ["Maple Bakery", "Tick Tock Clocks", "Daisy's Flowers", "Penny Toys", "Good Books", "Sew & Sew", "Barber Bob", "Sweet Treats", "Odds & Ends Antiques", "Corner Cafe", "Bike Barn",
    "Happy Hats", "Shoe Stop", "Farm & Garden", "The Music Box", "Snip Snip Salon", "Thrift Nook", "Candy Jar", "Art Attic", "Game Den", "Yarn Barn", "Pie Place", "Fix-It Shop", "Lucky Laundry"];
  var BOARD = [["#2f5d8a", "#fff3d0"], ["#8a2f2f", "#ffe9b0"], ["#2f7a4a", "#fff8e0"], ["#f4e9c8", "#5a2a1a"], ["#3a3a4a", "#ffd23a"], ["#7a4a8a", "#fff0f8"], ["#c8642a", "#fff6e0"], ["#1c6a6a", "#e8fff4"]];
  // wall colours for the shops: the brick picture is red, so these numbers push it to cream, grey, tan and deep red
  var ROOFS = [[1, 1, 1], [1.5, 1.05, 0.85], [1.7, 0.8, 0.7], [0.9, 1.25, 1.1], [1.25, 1.2, 1.45], [1, 1, 1], [0.75, 0.75, 0.8]];     // shingle colours for the houses
  var WALLS = [[1, 1, 1], [1.25, 2.4, 3.0], [0.8, 0.8, 0.8], [0.85, 2.0, 3.2], [1.2, 1.7, 1.6], [1, 1, 1], [1.1, 2.6, 2.2], [1.3, 1.25, 1.1]];

  function Batch() { this.p = []; this.u = []; this.i = []; this.c = null; }
  Batch.prototype.quad = function (a, b, c, d, y, uv) {   // corners as [x,z], going round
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
    var g = new T.BufferGeometry(), P = this.p, I = this.i;
    // every flat piece is turned to face the sky, so the sun lights the ground (walls are stored both ways round)
    for (var t = 0; t < I.length; t += 3) {
      var a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
      if (P[a + 1] !== P[b + 1] || P[a + 1] !== P[c + 1]) continue;
      if ((P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2]) < 0) { var sw = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = sw; }
    }
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(this.u, 2)); g.setIndex(I);
    if (this.c) g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3));
    var nn = new Float32Array(P.length); for (var q = 1; q < nn.length; q += 3) nn[q] = 1; g.setAttribute("normal", new T.BufferAttribute(nn, 3));
    var m = new T.Mesh(g, mat); m.frustumCulled = false; m.matrixAutoUpdate = false; return m;
  };
  var LIT = 0.68;        // ground pictures are drawn a little under full strength, because sun and sky together are brighter than 1
  function groundMat(tex, color, off, extra) {
    var t = tex ? LT.tex("tex/" + tex) : null, o = { map: t, color: t ? 0xffffff : color, polygonOffset: off > 0, polygonOffsetFactor: -off, polygonOffsetUnits: -off * 2 };
    if (extra) for (var k in extra) o[k] = extra[k];
    var m = new T.MeshLambertMaterial(o); if (t) m.color.setScalar(LIT); return m;
  }
  // break up a tiling ground picture: the same picture is laid over itself much bigger, as soft light and dark patches
  function twoScale(mat, big) {
    mat.onBeforeCompile = function (sh) {
      sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#ifdef USE_MAP\n vec4 sampledDiffuseColor = texture2D( map, vMapUv );\n vec3 mBig = texture2D( map, vMapUv * " + big.toFixed(4) + " + vec2( 0.37, 0.61 ) ).rgb;\n vec3 mAvg = max( texture2D( map, vMapUv, 12.0 ).rgb, vec3( 0.02 ) );\n sampledDiffuseColor.rgb *= mix( vec3( 1.0 ), clamp( mBig / mAvg, 0.55, 1.6 ), 0.55 );\n diffuseColor *= sampledDiffuseColor;\n#endif");
    };
    mat.customProgramCacheKey = function () { return "two" + big; };
    return mat;
  }
  // water: two layers of the same picture sliding over each other
  function waterMat(off) {
    var m = groundMat("water", 0x2aa0e8, off), u = { value: 0 }; m.userData.time = u;
    m.onBeforeCompile = function (sh) {
      sh.uniforms.uTime = u;
      sh.fragmentShader = "uniform float uTime;\n" + sh.fragmentShader.replace("#include <map_fragment>", "#ifdef USE_MAP\n vec4 wA = texture2D( map, vMapUv + vec2( 0.03, 0.05 ) * uTime );\n vec4 wB = texture2D( map, vMapUv * 0.63 + vec2( -0.024, 0.031 ) * uTime + vec2( 0.4, 0.2 ) );\n vec4 sampledDiffuseColor = mix( wA, wB, 0.5 );\n sampledDiffuseColor.rgb += vec3( 0.5 ) * smoothstep( 0.72, 0.95, min( wA.g, wB.g ) );\n diffuseColor *= sampledDiffuseColor;\n#endif");
    };
    m.customProgramCacheKey = function () { return "water"; };
    return m;
  }
  // smooth made-up noise for the colour of the land, 0..1
  function hash2(i, j) { var n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); }
  function vnoise(x, z) {
    var i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j; fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz);
    return (hash2(i, j) * (1 - fx) + hash2(i + 1, j) * fx) * (1 - fz) + (hash2(i, j + 1) * (1 - fx) + hash2(i + 1, j + 1) * fx) * fz;
  }

  function World(def) {
    var W = this, rnd = LT.rng(def.id === "ohio" ? 4242 : 777);
    W.def = def; W.id = def.id; W.group = new T.Group(); W.space = def.id === "space";
    W.nodes = {}; W.edges = []; W.places = {}; W.ramps = []; W.knock = []; W.fields = []; W.lots = []; W.temp = []; W.spinners = []; W.crowdSites = [];
    W.grid = {}; W.rgrid = {}; W.inst = {}; W.closed = {}; W.distCache = {}; W.boards = []; W.patches = [];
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
    var B = { road: new Batch(), gravel: new Batch(), sidewalk: new Batch(), star: new Batch(), walk: new Batch(), strip: new Batch(), mark: new Batch(), bank: new Batch(), water: new Batch(), lot: new Batch(),
      corn: new Batch(), soy: new Batch(), hay: new Batch(), wheat: new Batch(), plowed: new Batch(), pasture: new Batch(), dirt: new Batch(), pitch: new Batch(), moon: new Batch() };
    W.B = B;
    var bd = def.bounds, rnd2 = LT.rng(def.id === "ohio" ? 9191 : 5151);     // a second dice for the looks, so the map itself stays as it was
    if (!W.space) {
      // the land: a big sheet of grass in 60 m squares, each corner a slightly different green (dry, lush, mossy)
      var gt = LT.tex("tex/grass"), gm = twoScale(new T.MeshLambertMaterial({ map: gt, color: gt ? 0xffffff : 0x5cb04a, vertexColors: true }), 0.137);
      var gb = new Batch(), pad = 500, GC = 60, gx0 = bd[0] - pad, gz0 = bd[1] - pad, nx = Math.ceil((bd[2] - bd[0] + 2 * pad) / GC), nz = Math.ceil((bd[3] - bd[1] + 2 * pad) / GC), gi, gj;
      gb.c = []; W.groundCols = { land: [], snow: [] };
      for (gj = 0; gj <= nz; gj++) for (gi = 0; gi <= nx; gi++) {
        var vx = gx0 + gi * GC, vz = gz0 + gj * GC, n1 = vnoise(vx / 260 + 7, vz / 260 + 3), n2 = vnoise(vx / 95 + 31, vz / 95 + 17), dry = Math.max(0, n1 - 0.52) * 2.4, lush = Math.max(0, 0.46 - n1) * 2.2, v = 0.84 + n2 * 0.26;
        gb.p.push(vx, 0, vz); gb.u.push(vx / 14, vz / 14);
        W.groundCols.land.push(v * (1 + dry * 0.8 - lush * 0.4), v * (1 - dry * 0.05 - lush * 0.16), v * (1 - dry * 0.4 + lush * 0.2));
        W.groundCols.snow.push(0.94 + n2 * 0.08, 0.95 + n2 * 0.07, 0.98 + n2 * 0.06);
      }
      for (gj = 0; gj < nz; gj++) for (gi = 0; gi < nx; gi++) { var g0 = gj * (nx + 1) + gi; gb.i.push(g0, g0 + nx + 1, g0 + 1, g0 + 1, g0 + nx + 1, g0 + nx + 2); }
      gb.c = W.groundCols.land.slice();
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
    // creeks and ponds, each with a pebbly bank under its edge
    (def.water || []).forEach(function (wd) {
      for (var j = 1; j < wd.length - 1; j++) {
        strip(B.water, wd[j][0], wd[j][1], wd[j + 1][0], wd[j + 1][1], wd[0], 0.04, 10); disc(B.water, wd[j][0], wd[j][1], wd[0] / 2, 0.04, 10, 10);
        if (!W.space) { strip(B.bank, wd[j][0], wd[j][1], wd[j + 1][0], wd[j + 1][1], wd[0] + 5, 0.02, 7); disc(B.bank, wd[j][0], wd[j][1], wd[0] / 2 + 2.5, 0.02, 7, 10); }
      }
      disc(B.water, wd[wd.length - 1][0], wd[wd.length - 1][1], wd[0] / 2, 0.04, 10, 10);
      if (!W.space) disc(B.bank, wd[wd.length - 1][0], wd[wd.length - 1][1], wd[0] / 2 + 2.5, 0.02, 7, 10);
    });
    function oval(b, l, grow, y, uvs) {
      var n0 = b.p.length, rx = l[2] + grow, rz = l[3] + grow; disc(b, 0, 0, 1, y, 1, 18);
      for (var q = n0; q < b.p.length; q += 3) { b.u[q / 3 * 2] = b.p[q] * rx / uvs; b.u[q / 3 * 2 + 1] = b.p[q + 2] * rz / uvs; b.p[q] = l[0] + b.p[q] * rx; b.p[q + 2] = l[1] + b.p[q + 2] * rz; }
    }
    (def.lakes || []).forEach(function (l) { oval(B.water, l, 0, 0.04, 10); if (!W.space) oval(B.bank, l, 3, 0.02, 7); });

    // roads. Paved and gravel roads are strips cut from tex/roads.webp (four kinds side by side, each with its own painted
    // lines and edges); corners with two roads are mitred so the lines run round the bend; crossings get a plain round patch.
    var KIND = { main: [0, 14], road: [1, 14], hwy: [2, 25], gravel: [3, 9] };      // column in the picture, metres the strip covers
    function plain(ty) { return ty === "gravel" ? B.gravel : ty === "trail" ? B.sidewalk : ty === "star" ? B.star : B.road; }
    for (k in W.nodes) {
      var nd = W.nodes[k], ty = "road", half = 0; nd.edges.forEach(function (E) { if (E.w / 2 >= nd.r) ty = E.type; half = Math.max(half, (KIND[E.type] ? KIND[E.type][1] : E.w) / 2); });
      nd.ty = ty; nd.mitre = null; nd.cut = 0; nd.R = nd.r;
      if (nd.edges.length === 2 && nd.edges[0].type === nd.edges[1].type) {
        var e1 = nd.edges[0], e2 = nd.edges[1], s1 = e1.a === nd ? 1 : -1, s2 = e2.a === nd ? 1 : -1, tx = e1.dx * s1 - e2.dx * s2, tz = e1.dz * s1 - e2.dz * s2, tl = Math.hypot(tx, tz);
        if (tl > 1.2) nd.mitre = [tx / tl, tz / tl];                               // a bend of less than about 100 degrees
      }
      if (!nd.mitre) { nd.cut = nd.r * 0.7; nd.R = Math.hypot(nd.cut, half) + 0.3; }
    }
    function roadEnd(E, nd, sgn, hw, side) {      // where one edge of the strip ends at a corner: [x, z, metres along the road]
      var t = nd === E.a ? 0 : E.len, d = 0;
      if (nd.mitre) { var den = (E.dx * nd.mitre[0] + E.dz * nd.mitre[1]); d = -side * hw * (E.rx * nd.mitre[0] + E.rz * nd.mitre[1]) / den; }
      else d = sgn * nd.cut;
      t += d;
      return [E.a.x + E.dx * t + E.rx * side * hw, E.a.z + E.dz * t + E.rz * side * hw, t];
    }
    W.edges.forEach(function (E) {
      var K = KIND[E.type];
      if (E.R.walk && !W.space) strip(B.walk, E.a.x, E.a.z, E.b.x, E.b.z, E.w + 7, 0.05, 5);
      if (!K) { strip(plain(E.type), E.a.x, E.a.z, E.b.x, E.b.z, E.w, 0.09, E.type === "star" ? 15 : 8); return; }
      var hw = K[1] / 2, u0 = K[0] / 4 + 0.004, u1 = (K[0] + 1) / 4 - 0.004;
      var aL = roadEnd(E, E.a, 1, hw, -1), aR = roadEnd(E, E.a, 1, hw, 1), bL = roadEnd(E, E.b, -1, hw, -1), bR = roadEnd(E, E.b, -1, hw, 1);
      if (Math.min(bL[2], bR[2]) - Math.max(aL[2], aR[2]) < 0.5) return;
      B.strip.quad(aL, aR, bR, bL, 0.09, [u0, aL[2] / 16, u1, aR[2] / 16, u1, bR[2] / 16, u0, bL[2] / 16]);
    });
    for (k in W.nodes) {
      nd = W.nodes[k];
      if (LT.ROADS[nd.ty].walk && !W.space) disc(B.walk, nd.x, nd.z, nd.R + 3.2, 0.05, 5, 14);
      if (nd.mitre && KIND[nd.ty]) continue;
      disc(plain(nd.ty), nd.x, nd.z, KIND[nd.ty] ? nd.R : nd.r, 0.1, nd.ty === "star" ? 15 : 8, 14);
    }
    // paint on the road: a striped crossing (and stop bars) wherever a main street meets a corner, and one at each school
    var AT = LT.ATLAS || {};
    function tileQuad(name, cx, cz, ax, az, alen, bx, bz, blen, y) {   // a picture from the sheet: u runs along a, v along b
      var r = AT[name]; if (!r) return;
      var p0 = [cx - ax * alen / 2 - bx * blen / 2, cz - az * alen / 2 - bz * blen / 2], p1 = [cx + ax * alen / 2 - bx * blen / 2, cz + az * alen / 2 - bz * blen / 2],
        p2 = [cx + ax * alen / 2 + bx * blen / 2, cz + az * alen / 2 + bz * blen / 2], p3 = [cx - ax * alen / 2 + bx * blen / 2, cz - az * alen / 2 + bz * blen / 2];
      B.mark.quad(p0, p1, p2, p3, y, [r[0], r[1], r[2], r[1], r[2], r[3], r[0], r[3]]);
    }
    function crosswalk(E, t, wide) {
      var cx = E.a.x + E.dx * t, cz = E.a.z + E.dz * t, across = E.w - 1.4, n = Math.max(1, Math.round(across / 4.4)), each = across / n;
      for (var i = 0; i < n; i++) { var o = -across / 2 + each * (i + 0.5); tileQuad("zebra", cx + E.rx * o, cz + E.rz * o, E.rx, E.rz, each, E.dx, E.dz, wide || 3, 0.12); }
    }
    W.crosswalks = [];
    function crossing(E, t) { if (t < 3 || t > E.len - 3) return; for (var i = 0; i < W.crosswalks.length; i++) { var c = W.crosswalks[i]; if (c.e === E && Math.abs(c.t - t) < 9) return; } W.crosswalks.push({ e: E, t: t }); crosswalk(E, t); }
    W.crossing = crossing;
    if (!W.space) W.edges.forEach(function (E) {
      [[E.a, 1], [E.b, -1]].forEach(function (en) {
        var nd = en[0], t0 = nd === E.a ? 0 : E.len, d = nd.R + 0.4;
        if (nd.mitre || nd.edges.length < 3 || E.len < 2 * d + 14) return;
        if (E.type === "main") crossing(E, t0 + en[1] * (d + 1.7));
        else if (E.type === "road" || E.type === "hwy") {
          // a stop bar across the lane that drives into the crossing (the right-hand lane)
          var lane = E.w / 2 - 0.9, tt = t0 + en[1] * (d + 0.5), sd = en[1] > 0 ? -1 : 1, o = sd * (lane / 2 + 0.3);
          tileQuad("stopbar", E.a.x + E.dx * tt + E.rx * o, E.a.z + E.dz * tt + E.rz * o, E.rx, E.rz, lane, E.dx, E.dz, 0.6, 0.12);
        }
      });
    });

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
      var rec = { x: x, y: opts.y || 0, z: z, r: r, s: scale, tint: tint || null, sy: opts.sy || scale, wall: opts.wall || null, roof: (model === "house" || model === "farmhouse" || model === "cabin") ? ROOFS[(rnd2() * ROOFS.length) | 0] : null };
      if (info.sign && opts.board !== false) W.boards.push({ rec: rec, at: info.sign, text: opts.board || SHOPNAMES[(W.boards.length * 7 + 3) % SHOPNAMES.length], look: BOARD[(rnd2() * BOARD.length) | 0] });
      (W.inst[model] = W.inst[model] || []).push(rec);
      if (model === "hayramp" || model === "woodramp") {
        W.ramps.push({ x: x, z: z, dx: -Math.sin(r), dz: -Math.cos(r), L: info.size[2] * scale, Wd: info.size[0] * scale, H: (model === "hayramp" ? 2.6 : 2.2) * scale });
      } else if (KNOCK[model]) {
        rec.knock = { model: model, x: x, z: z, r: KNOCK[model] * scale, t: 0, rec: rec, idx: W.inst[model].length - 1 }; W.knock.push(rec.knock);
        addCol({ x: x, z: z, r: KNOCK[model] * scale, knock: rec.knock });
      } else if (ROUND[model]) addCol({ x: x, z: z, r: ROUND[model] * scale, kind: model, top: (info.top || info.size[1]) * (opts.sy || scale) + (opts.y || 0) });
      else if (!NOCOL[model] && model.indexOf("sign-") !== 0 && model.indexOf("roof-") !== 0 && opts.col !== false) {
        addCol({ x: x, z: z, hx: info.size[0] * scale * 0.48, hz: info.size[2] * scale * 0.48, c: Math.cos(r), s: Math.sin(r), kind: model, top: (info.top || info.size[1]) * (opts.sy || scale) + (opts.y || 0) });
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
        else put(it.model, bx, bz, rot, 1, tint, { board: P ? P.name : null, wall: it.model.indexOf("shop") === 0 ? WALLS[(rnd2() * WALLS.length) | 0] : null });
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
          if (it.model === "school") crossing(E, LT.clamp(pl.t + 10, 8, E.len - 8));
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
      addCol({ x: -205, z: 78, hx: 10.3, hz: 1.9, c: Math.cos(250 * Math.PI / 180), s: Math.sin(250 * Math.PI / 180), kind: "falls", top: 3.8 });      // the stone wall of the falls is solid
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
          } else if (F.kind === "soy") B.soy.quad(cc[0], cc[1], cc[2], cc[3], 0.04, [0, 0, depth / 6, 0, depth / 6, hl * 2 / 6, 0, hl * 2 / 6]);
          else {
            B.hay.quad(cc[0], cc[1], cc[2], cc[3], 0.04, [0, 0, 0, depth / 9, hl * 2 / 9, depth / 9, hl * 2 / 9, 0]);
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
    // ---- more farm land behind the roadside fields, so the country is a patchwork and not one flat green
    if (!W.space) {
      var PC = 118, LOOKS = ["soy", "wheat", "plowed", "pasture", "corn", "wheat", "pasture", "soy", "plowed", "pasture"];
      for (var pz = bd[1] - 320; pz < bd[3] + 320; pz += PC) for (var px0 = bd[0] - 320; px0 < bd[2] + 320; px0 += PC) {
        var fcx = px0 + (0.2 + rnd2() * 0.6) * PC, fcz = pz + (0.2 + rnd2() * 0.6) * PC, fhx = 36 + rnd2() * 24, fhz = 30 + rnd2() * 22, look = LOOKS[(rnd2() * LOOKS.length) | 0], fa = 0;
        if (rnd2() < 0.06) continue;
        var nr = W.nearRoad(fcx, fcz, 260); if (nr) fa = Math.atan2(nr.e.dz, nr.e.dx);
        var fc = Math.cos(fa), fs = Math.sin(fa), fits = false;
        for (var tryN = 0; tryN < 3 && !fits; tryN++) {
          fits = true;
          for (var fu = -1; fu <= 1 && fits; fu += 0.5) for (var fv = -1; fv <= 1 && fits; fv += 0.5) {
            var fx = fcx + fc * fhx * fu - fs * fhz * fv, fz = fcz + fs * fhx * fu + fc * fhz * fv, q2 = W.nearRoad(fx, fz, 40);
            if (inTown(fx, fz) || W.waterAt(fx, fz, 7) || W.fieldAt(fx, fz) || W.lotAt(fx, fz) || W.patchAt(fx, fz) || W.hit(fx, fz, 4) || (q2 && q2.d < q2.e.w / 2 + 9)) fits = false;
          }
          if (!fits) { fhx *= 0.72; fhz *= 0.72; }
        }
        if (!fits || fhx < 16) continue;
        var FF = { x: fcx, z: fcz, hx: fhx, hz: fhz, c: fc, s: fs, kind: look === "corn" ? "corn" : look === "soy" ? "soy" : "hay", look: look };
        var cr = [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(function (p) { return [fcx + fc * fhx * p[0] - fs * fhz * p[1], fcz + fs * fhx * p[0] + fc * fhz * p[1]]; });
        FF.corners = cr;
        if (look === "pasture") { W.patches.push(FF); B.pasture.quad(cr[0], cr[1], cr[2], cr[3], 0.035, [0, 0, 0, fhz * 2 / 11, fhx * 2 / 11, fhz * 2 / 11, fhx * 2 / 11, 0]); continue; }
        W.fields.push(FF);
        if (look === "corn") {
          B.corn.quad(cr[0], cr[1], cr[2], cr[3], 1.7, [0, 0, 0, fhz * 2 / 9, fhx * 2 / 9, fhz * 2 / 9, fhx * 2 / 9, 0]);
          for (var cw = 0; cw < 4; cw++) { var c0 = cr[cw], c1 = cr[(cw + 1) % 4]; B.corn.wall(c0, c1, 0, 1.7, 0, Math.hypot(c1[0] - c0[0], c1[1] - c0[1]) / 9, 0.3); }
        } else { var us = look === "soy" ? 6 : look === "wheat" ? 9 : 8; B[look].quad(cr[0], cr[1], cr[2], cr[3], 0.04, [0, 0, 0, fhz * 2 / us, fhx * 2 / us, fhz * 2 / us, fhx * 2 / us, 0]); }
      }
    }
    (def.crowds || []).forEach(function (c) { var E = W.edgeByKey[c[0] + ">" + c[1]]; if (E) W.crowdSites.push({ e: E, t: c[2] * E.len }); });

    // ---- build the meshes (higher numbers lie on top: land 0, banks and fields 1, water and lots 2, roads 3, crossings 4, paint 5)
    var rt = LT.tex("tex/roads"), at = LT.tex("tex/atlas", false);
    if (rt) { rt.wrapS = T.ClampToEdgeWrapping; rt.wrapT = T.RepeatWrapping; }
    var M = W.mats = {
      road: groundMat(LT.HAVE["tex/asphalt"] ? "asphalt" : "road", 0x4a4c56, 4), gravel: groundMat("gravel", 0xb9b4a8, 4), sidewalk: groundMat("sidewalk", 0xc9c6c0, 4), walk: groundMat("sidewalk", 0xc9c6c0, 2),
      strip: new T.MeshLambertMaterial({ map: rt, color: rt ? 0xffffff : 0x4a4c56, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }),
      mark: new T.MeshLambertMaterial({ map: at, color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -10 }),
      star: new T.MeshBasicMaterial({ map: LT.tex("tex/star-road"), color: LT.tex("tex/star-road") ? 0xffffff : 0xb98bff, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }),
      water: waterMat(2), bank: groundMat("bank", 0xc8b07a, 1), lot: groundMat("parking", 0x6a6e78, 2),
      corn: new T.MeshLambertMaterial({ map: LT.tex("tex/corn"), color: LT.tex("tex/corn") ? 0xffffff : 0x4a9a2a }),
      soy: twoScale(groundMat("soy", 0x3f8a2a, 1), 0.09), hay: twoScale(groundMat("wheat", 0xd9b85a, 1), 0.11), wheat: twoScale(groundMat("wheat", 0xe2b84a, 1), 0.11), plowed: twoScale(groundMat("plowed", 0x8a5a3a, 1), 0.13),
      pasture: twoScale(groundMat("grass", 0x8ad05a, 1), 0.21), dirt: groundMat("dirt", 0x9a6a3a, 1), pitch: groundMat("pitch", 0x6fd04a, 2), moon: twoScale(groundMat("moon", 0x9a9aa6, 0), 0.113)
    };
    if (rt) M.strip.color.setScalar(LIT); M.mark.color.setScalar(LIT); if (M.corn.map) M.corn.color.setScalar(LIT);
    if (W.space) M.pitch.color.set(0x58d0a0).multiplyScalar(LIT);
    W.looks = {};       // each field picture's own colour and picture, so snow can cover them and the sun can bring them back
    ["soy", "hay", "wheat", "plowed", "pasture", "bank", "corn"].forEach(function (n) { W.looks[n] = { map: M[n].map, color: M[n].color.clone() }; });
    W.looks.pasture.color.setRGB(LIT * 1.08, LIT * 1.02, LIT * 0.74); W.looks.hay.color.setRGB(LIT * 0.96, LIT * 0.9, LIT * 0.78);
    for (k in B) { var mesh = B[k].mesh(M[k]); if (mesh) { mesh.updateMatrix(); W.group.add(mesh); if (k === "water") W.waterMesh = mesh; } }
    W.setWeather(null);
    W.buildInstances();
    W.spinners.forEach(function (s) { var o = LT.kitObject(s.model); o.position.set(s.x, s.y, s.z); o.rotation.order = "YXZ"; o.rotation.y = s.rot * Math.PI / 180; s.obj = o; W.group.add(o); });
    // name signs over the places
    W.buildBoards();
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
  WP.patchAt = function (x, z) { for (var i = 0; i < this.patches.length; i++) { var F = this.patches[i]; if (Math.abs(x - F.x) < F.hx + F.hz && Math.abs(z - F.z) < F.hx + F.hz && inBox(F, x, z)) return F; } return null; };
  // the ground for the weather: S is the sky's settings from game.js (S.ground === "snow" covers the land and the fields)
  WP.setWeather = function (S) {
    var W = this, M = W.mats, snow = !!(S && S.ground), st = snow ? LT.tex("tex/" + S.ground) : null, n;
    if (W.groundMat) {
      var gt = st || LT.tex("tex/grass"), ca = W.groundMesh.geometry.attributes.color, src = snow ? W.groundCols.snow : W.groundCols.land;
      W.groundMat.map = gt; W.groundMat.color.set(gt ? 0xffffff : snow ? 0xf0f4f8 : 0x5cb04a).multiplyScalar(gt ? LIT : 1); W.groundMat.needsUpdate = true;
      for (var i = 0; i < src.length; i++) ca.array[i] = src[i]; ca.needsUpdate = true;
    }
    var SNOWY = { soy: [0.93, 0.95, 1], hay: [1, 0.97, 0.9], wheat: [1, 0.96, 0.86], plowed: [0.9, 0.86, 0.84], pasture: [0.97, 1, 0.97], bank: [0.9, 0.93, 1] };
    for (n in W.looks) {
      var L = W.looks[n], m = M[n];
      if (snow && st && SNOWY[n]) { m.map = st; m.color.setRGB(SNOWY[n][0] * LIT, SNOWY[n][1] * LIT, SNOWY[n][2] * LIT); }
      else { m.map = L.map; m.color.copy(L.color); if (snow && n === "corn") m.color.multiplyScalar(1.15); }
      m.needsUpdate = true;
    }
    // snow lies on the roofs too
    ["roof", "metalroof"].forEach(function (r) { var rm = LT.mat(r); if (rm.map) { if (snow) rm.color.setRGB(2.1, 2.2, 2.4); else rm.color.setRGB(1, 1, 1); } });
  };
  // painted name boards over the shop fronts: one instanced mesh, every board a different cell of one picture made here
  WP.buildBoards = function () {
    var W = this, L = W.boards, COLS = 4, ROWS = 16; if (!L.length) return;
    if (L.length > COLS * ROWS) L.length = COLS * ROWS;
    var c = document.createElement("canvas"); c.width = 1024; c.height = 1024; var g = c.getContext("2d"), cw = c.width / COLS, ch = c.height / ROWS;
    var FONTS = ["bold 34px Georgia,'Times New Roman',serif", "bold 34px 'Trebuchet MS',Verdana,sans-serif", "italic bold 34px Georgia,serif", "bold 34px Impact,'Arial Narrow',sans-serif"];
    L.forEach(function (b, i) {
      var x = (i % COLS) * cw, y = ((i / COLS) | 0) * ch, tx = b.text.toUpperCase(), fs = 34;
      g.fillStyle = b.look[1]; g.fillRect(x, y, cw, ch); g.fillStyle = b.look[0]; g.fillRect(x + 4, y + 4, cw - 8, ch - 8);
      g.strokeStyle = b.look[1]; g.lineWidth = 2; g.strokeRect(x + 8.5, y + 8.5, cw - 17, ch - 17);
      g.font = FONTS[i % FONTS.length]; g.textAlign = "center"; g.textBaseline = "middle";
      while (g.measureText(tx).width > cw - 30 && fs > 10) { fs -= 2; g.font = FONTS[i % FONTS.length].replace(/\d+px/, fs + "px"); }
      g.fillStyle = "rgba(0,0,0,.45)"; g.fillText(tx, x + cw / 2 + 2, y + ch / 2 + 3); g.fillStyle = b.look[1]; g.fillText(tx, x + cw / 2, y + ch / 2 + 1);
    });
    var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    var geo = new T.PlaneGeometry(1, 1), offs = new Float32Array(L.length * 2);
    var mat = new T.MeshLambertMaterial({ map: tex, color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); mat.color.setScalar(0.9);
    mat.onBeforeCompile = function (sh) { sh.vertexShader = "attribute vec2 aOff;\n" + sh.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\n vMapUv = vMapUv * vec2( " + (1 / COLS).toFixed(5) + ", " + (1 / ROWS).toFixed(5) + " ) + aOff;"); };
    mat.customProgramCacheKey = function () { return "boards"; };
    var im = new T.InstancedMesh(geo, mat, L.length), m2 = new T.Matrix4();
    L.forEach(function (b, i) {
      var r = b.rec, a = b.at;
      _e.set(0, r.r, 0); _qt.setFromEuler(_e); _p.set(r.x, r.y, r.z); _sc.set(r.s, r.sy, r.s); _m.compose(_p, _qt, _sc);
      m2.makeTranslation(a[0], a[1], -a[2] + 0.02); _m.multiply(m2); m2.makeScale(a[3], a[4], 1); _m.multiply(m2); im.setMatrixAt(i, _m);
      offs[i * 2] = (i % COLS) / COLS; offs[i * 2 + 1] = 1 - (((i / COLS) | 0) + 1) / ROWS;
    });
    geo.setAttribute("aOff", new T.InstancedBufferAttribute(offs, 2)); im.instanceMatrix.needsUpdate = true; im.frustumCulled = false;
    W.group.add(im); W.boardMesh = im;
  };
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
  WP.hit = function (x, z, r, skipKnock, skipFn) {      // skipFn(collider) true = leave that one out (the Smash Truck rolls over small things)
    var best = null, cx0 = Math.floor((x - r) / CELL), cx1 = Math.floor((x + r) / CELL), cz0 = Math.floor((z - r) / CELL), cz1 = Math.floor((z + r) / CELL);
    for (var cx = cx0; cx <= cx1; cx++) for (var cz = cz0; cz <= cz1; cz++) {
      var L = this.grid[cx + "," + cz]; if (!L) continue;
      for (var i = 0; i < L.length; i++) { if (skipKnock && L[i].knock) continue; if (skipFn && skipFn(L[i])) continue; best = testCol(L[i], x, z, r, best); }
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
    var W = this; W.imesh = {}; W.cull = [];
    for (var model in W.inst) {
      var list = W.inst[model], parts = LT.KIT[model]; if (!parts) { continue; }
      W.imesh[model] = parts.map(function (p) {
        var mat = LT.mat(p.mat), wall = p.mat === "brick" || p.mat === "roof", tinted = p.mat === "tint" || p.mat === "siding" || p.mat === "paint" || wall;
        var im = new T.InstancedMesh(p.geo, mat, list.length); im.frustumCulled = false; im.userData.tinted = tinted;
        for (var i = 0; i < list.length; i++) {
          var r = list[i]; _e.set(0, r.r, 0); _qt.setFromEuler(_e); _p.set(r.x, r.y, r.z); _sc.set(r.s, r.sy, r.s); _m.compose(_p, _qt, _sc); im.setMatrixAt(i, _m);
          if (wall) { var wc = p.mat === "roof" ? r.roof : r.wall; if (wc) _c.setRGB(wc[0], wc[1], wc[2]); else _c.setRGB(1, 1, 1); im.setColorAt(i, _c); }
          else if (tinted) { _c.set(r.tint || (p.mat === "siding" ? "#f2f2ee" : "#ffffff")); im.setColorAt(i, _c); }
        }
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
        // a model that only stands in one small part of the map is not drawn when that part is behind the camera or lost in the haze
        im.computeBoundingSphere();
        if (im.boundingSphere && im.boundingSphere.radius < 320) { im.frustumCulled = true; W.cull.push(im); }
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
    this.mats.water.userData.time.value = time;
    if (this.space && this.mats.star.map) this.mats.star.map.offset.y = -time * 0.05;
  };

  // hide the small groups of models that are further away than the haze reaches (far: the fog's end; x, z: the camera)
  WP.cullFar = function (x, z, far) {
    var C = this.cull;
    for (var i = 0; i < C.length; i++) { var s = C[i].boundingSphere; C[i].visible = Math.hypot(s.center.x - x, s.center.z - z) - s.radius < far; }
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
    W.fields.forEach(function (F) { g.fillStyle = F.look === "plowed" ? "#a8744a" : F.kind === "corn" ? "#3f8f2f" : F.kind === "soy" ? "#9ccf6a" : "#e6cf6a"; g.beginPath(); F.corners.forEach(function (p, i) { if (i) g.lineTo(W.mapX(p[0]), W.mapZ(p[1])); else g.moveTo(W.mapX(p[0]), W.mapZ(p[1])); }); g.fill(); });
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

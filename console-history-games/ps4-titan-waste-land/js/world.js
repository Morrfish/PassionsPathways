// TITAN WASTE LAND - the world: sky, ground, scrap, colliders, ray tests.
// Level data lives in TW.LEVELS so more levels (and the Dominion ship) can be added later.
var TW = window.TW || (window.TW = {});

(function () {
  var V3 = THREE.Vector3;

  // ---------------------------------------------------------------- merge many meshes into one per material
  function Batcher() { this.lists = new Map(); }
  Batcher.prototype.add = function (geo, matrix, mat) {
    if (!this.lists.has(mat)) this.lists.set(mat, []);
    var g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(matrix); this.lists.get(mat).push(g);
  };
  Batcher.prototype.addMesh = function (mesh) { mesh.updateMatrixWorld(true); this.add(mesh.geometry, mesh.matrixWorld, mesh.material); };
  Batcher.prototype.addGroup = function (grp) { var self = this; grp.updateMatrixWorld(true); grp.traverseVisible(function (o) { if (o.isMesh) self.addMesh(o); }); };
  Batcher.prototype.build = function (parent, shadows) {
    this.lists.forEach(function (list, mat) {
      var n = 0; list.forEach(function (g) { n += g.attributes.position.count; });
      var pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), o = 0;
      list.forEach(function (g) {
        pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
        if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
        o += g.attributes.position.count; g.dispose();
      });
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.computeBoundingSphere();
      var m = new THREE.Mesh(geo, mat); m.castShadow = shadows !== false; m.receiveShadow = true; parent.add(m);
    });
  };
  TW.Batcher = Batcher;

  // ---------------------------------------------------------------- world object
  var W = TW.world = {
    scene: null, colliders: [], banners: [], animated: [], size: 300, levelDef: null,
    // ground height (rolling dunes, rising into scrap mountains at the edge of the map)
    height: function (x, z) {
      var d = Math.sqrt(x * x + z * z);
      var h = (TW.fbm(x * 0.012 + 50, z * 0.012 + 50, 4) - 0.5) * 14 + Math.sin(x * 0.03) * Math.cos(z * 0.025) * 2.5;
      var edge = Math.max(0, d - 205); h += 34 * (1 - Math.exp(-edge / 22)) * (0.7 + TW.fbm(x * 0.02, z * 0.02, 2) * 0.6);
      // flatten pads (camp, extract, part sites)
      for (var i = 0; i < W.flats.length; i++) {
        var f = W.flats[i], fd = Math.hypot(x - f.x, z - f.z);
        if (fd < f.r + 12) { var k = Math.min(1, Math.max(0, (f.r + 12 - fd) / 12)); k = k * k * (3 - 2 * k); h = h * (1 - k) + f.h * k; }
      }
      return h;
    },
    flats: []
  };

  // ---------------------------------------------------------------- sky dome shader
  function makeSky(def) {
    var geo = new THREE.SphereGeometry(1800, 32, 16);
    var mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { sunDir: { value: def.sunDir.clone().normalize() }, time: { value: 0 }, top: { value: new THREE.Color(def.skyTop) }, hor: { value: new THREE.Color(def.skyHorizon) }, sunCol: { value: new THREE.Color(def.sunColor) } },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }',
      fragmentShader: [
        'uniform vec3 sunDir; uniform float time; uniform vec3 top; uniform vec3 hor; uniform vec3 sunCol; varying vec3 vDir;',
        'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }',
        'float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }',
        'float fbm(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<5;i++){ s+=n(p)*a; p*=2.1; a*=0.5; } return s; }',
        'void main(){',
        '  vec3 d = normalize(vDir); float y = max(d.y, -0.1);',
        '  vec3 c = mix(hor, top, pow(clamp(y,0.0,1.0), 0.55));',
        '  float sd = max(dot(d, sunDir), 0.0);',
        '  c += sunCol * (pow(sd, 6.0) * 0.45 + pow(sd, 60.0) * 0.8) ;',
        '  c += sunCol * smoothstep(0.9993, 0.9997, sd) * 2.5;',
        '  vec2 uv = d.xz / (d.y + 0.25) * 1.6 + vec2(time*0.004, time*0.002);',
        '  float cl = smoothstep(0.42, 0.85, fbm(uv)) * smoothstep(-0.02, 0.25, d.y);',
        '  vec3 cloudCol = mix(vec3(0.22,0.2,0.22), sunCol*0.9, pow(sd,3.0)*0.8 + 0.1);',
        '  c = mix(c, cloudCol, cl*0.8);',
        '  c = mix(c, hor*0.9, smoothstep(0.05, -0.08, d.y));',
        '  gl_FragColor = vec4(pow(c, vec3(2.2)) * 1.25, 1.0);',
        '  #include <tonemapping_fragment>',
        '  #include <encodings_fragment>',
        '}'].join('\n')
    });
    var m = new THREE.Mesh(geo, mat); m.renderOrder = -10; m.frustumCulled = false;
    return m;
  }

  // ---------------------------------------------------------------- terrain
  function makeTerrain(def) {
    var S = W.size * 2 + 200, seg = 220;
    var geo = new THREE.PlaneGeometry(S, S, seg, seg); geo.rotateX(-Math.PI / 2);
    var p = geo.attributes.position, colors = new Float32Array(p.count * 3), c = new THREE.Color();
    for (var i = 0; i < p.count; i++) {
      var x = p.getX(i), z = p.getZ(i), y = W.height(x, z); p.setY(i, y);
      // thousands of tints: ochre dust, darker oily soil, rust patches
      var n1 = TW.fbm(x * 0.03, z * 0.03, 3), n2 = TW.fbm(x * 0.11 + 9, z * 0.11, 2);
      c.setRGB(0.9 + n1 * 0.18, 0.84 + n1 * 0.16, 0.8 + n1 * 0.12);
      if (n2 > 0.62) c.multiplyScalar(0.72);
      if (n1 < 0.38) c.setRGB(c.r * 1.04, c.g * 0.88, c.b * 0.78);
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    var tex = TW.tex.dirt(); tex.repeat.set(S / 4.5, S / 4.5);
    var mat = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.97, metalness: 0, color: def.groundTint || 0xffffff });
    var mesh = new THREE.Mesh(geo, mat); mesh.receiveShadow = true;
    return mesh;
  }

  // ---------------------------------------------------------------- colliders
  // box: {t:'b', min:V3, max:V3}   cylinder: {t:'c', x, z, r, y0, y1}
  function addBox(cx, cy, cz, w, h, d, tag) { var c = { t: 'b', min: new V3(cx - w / 2, cy - h / 2, cz - d / 2), max: new V3(cx + w / 2, cy + h / 2, cz + d / 2), tag: tag }; W.colliders.push(c); return c; }
  function addCyl(x, z, r, y0, y1, tag) { var c = { t: 'c', x: x, z: z, r: r, y0: y0, y1: y1, tag: tag }; W.colliders.push(c); return c; }
  W.addBox = addBox; W.addCyl = addCyl;

  // push a moving circle (radius r, feet y, height h) out of colliders; returns {ground} = highest top under it
  W.collide = function (pos, r, h, vel) {
    var top = -Infinity;
    for (var i = 0; i < W.colliders.length; i++) {
      var c = W.colliders[i];
      if (c.dead) continue;
      if (c.t === 'c') {
        var dx = pos.x - c.x, dz = pos.z - c.z, d2 = dx * dx + dz * dz, rr = c.r + r;
        if (d2 > rr * rr) continue;
        if (pos.y >= c.y1 - 0.35) { if (Math.sqrt(d2) < c.r + r * 0.3) top = Math.max(top, c.y1); continue; }
        if (pos.y + h < c.y0) continue;
        var d = Math.sqrt(d2) || 0.001, push = rr - d;
        pos.x += dx / d * push; pos.z += dz / d * push;
        if (vel) { var vn = (vel.x * dx + vel.z * dz) / d; if (vn < 0) { vel.x -= dx / d * vn; vel.z -= dz / d * vn; } }
      } else {
        var mn = c.min, mx = c.max;
        if (pos.x < mn.x - r || pos.x > mx.x + r || pos.z < mn.z - r || pos.z > mx.z + r) continue;
        if (pos.y >= mx.y - 0.35) { if (pos.x > mn.x - r * 0.3 && pos.x < mx.x + r * 0.3 && pos.z > mn.z - r * 0.3 && pos.z < mx.z + r * 0.3) top = Math.max(top, mx.y); continue; }
        if (pos.y + h < mn.y) continue;
        // closest point on the box (xz)
        var qx = Math.max(mn.x, Math.min(pos.x, mx.x)), qz = Math.max(mn.z, Math.min(pos.z, mx.z));
        var ex = pos.x - qx, ez = pos.z - qz, e2 = ex * ex + ez * ez;
        if (e2 > 0.000001) {
          var e = Math.sqrt(e2); if (e >= r) continue;
          pos.x += ex / e * (r - e); pos.z += ez / e * (r - e);
          if (vel) { var vv = (vel.x * ex + vel.z * ez) / e; if (vv < 0) { vel.x -= ex / e * vv; vel.z -= ez / e * vv; } }
        } else { // centre inside: push out along the smallest axis
          var px1 = mx.x + r - pos.x, px0 = pos.x - (mn.x - r), pz1 = mx.z + r - pos.z, pz0 = pos.z - (mn.z - r), m = Math.min(px1, px0, pz1, pz0);
          if (m === px1) pos.x += px1; else if (m === px0) pos.x -= px0; else if (m === pz1) pos.z += pz1; else pos.z -= pz0;
        }
      }
    }
    return top;
  };

  // ray against colliders + ground. returns distance or Infinity
  W.rayHit = function (o, dir, maxD) {
    var best = maxD;
    for (var i = 0; i < W.colliders.length; i++) {
      var c = W.colliders[i]; if (c.dead) continue; var t;
      if (c.t === 'b') {
        var t0 = 0, t1 = best, ok = true;
        for (var a = 0; a < 3 && ok; a++) {
          var k = a === 0 ? 'x' : a === 1 ? 'y' : 'z', inv = 1 / (dir[k] || 1e-9);
          var ta = (c.min[k] - o[k]) * inv, tb = (c.max[k] - o[k]) * inv;
          if (ta > tb) { var s = ta; ta = tb; tb = s; }
          t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) ok = false;
        }
        if (ok && t0 < best) best = t0;
      } else {
        var ox = o.x - c.x, oz = o.z - c.z, A = dir.x * dir.x + dir.z * dir.z; if (A < 1e-9) continue;
        var B = 2 * (ox * dir.x + oz * dir.z), C = ox * ox + oz * oz - c.r * c.r, D = B * B - 4 * A * C; if (D < 0) continue;
        t = (-B - Math.sqrt(D)) / (2 * A); if (t < 0) { if (C < 0) t = 0; else continue; }
        var y = o.y + dir.y * t; if (t < best && y >= c.y0 && y <= c.y1) best = t;
      }
    }
    // ground march
    var step = 1.5;
    for (var s2 = step; s2 < best; s2 += step) {
      var x = o.x + dir.x * s2, yy = o.y + dir.y * s2, z = o.z + dir.z * s2;
      if (yy < W.height(x, z)) { // refine
        var lo = s2 - step, hi = s2; for (var r = 0; r < 6; r++) { var mid = (lo + hi) / 2; if (o.y + dir.y * mid < W.height(o.x + dir.x * mid, o.z + dir.z * mid)) hi = mid; else lo = mid; }
        return hi;
      }
      if (s2 > 60) step = 3;
    }
    return best;
  };
  var _d = new V3();
  W.los = function (a, b) { _d.subVectors(b, a); var L = _d.length(); _d.divideScalar(L); return W.rayHit(a, _d, L) >= L - 0.3; };

  // ---------------------------------------------------------------- scenery builders
  var rnd = TW.rnd, rr = TW.rr;
  // Junk piles: Blender scrap pieces (pipes, girders, armour plates, tyres, engine blocks, barrels)
  var SCRAP = ['s_pipe', 's_girder', 's_plate', 's_tire', 's_engine', 's_armor', 'p_barrel', 's_plate', 's_armor'];
  var scrapProto = null;
  function protos() {
    if (scrapProto) return scrapProto;
    scrapProto = {};
    SCRAP.forEach(function (n) { scrapProto[n] = TW.makeProp(n, { PANEL2: n === 's_armor' ? 'crimson' : 'bone', BARREL: 'rustred' }); });
    scrapProto.s_armor2 = TW.makeProp('s_armor', { PANEL2: 'olive' });
    scrapProto.p_barrel2 = TW.makeProp('p_barrel', { BARREL: 'navy' });
    ['crimson', 'olive', 'graphite', 'amber', 'cyan', 'navy'].forEach(function (c) { scrapProto['cont_' + c] = TW.makeProp('p_container', { CONT: c }); });
    scrapProto.crate = TW.makeProp('p_crate');
    return scrapProto;
  }
  function scrapPile(B, x, z, size) {
    var g = new THREE.Group(), y = W.height(x, z), pr = protos();
    var keys = SCRAP.concat(['s_armor2', 'p_barrel2']);
    var n = Math.round(4 + size * 2.2);
    for (var i = 0; i < n; i++) {
      var a = rnd() * 6.28, d = rnd() * size * 0.75, s = rr(0.7, 1.3) * (0.7 + size * 0.12);
      var piece = pr[keys[(rnd() * keys.length) | 0]].clone();
      piece.scale.setScalar(s);
      piece.position.set(Math.cos(a) * d, rr(-0.3, size * 0.45) * (1 - d / size), Math.sin(a) * d);
      piece.rotation.set(rr(-0.7, 0.7), rnd() * 6.28, rr(-0.7, 0.7));
      g.add(piece);
    }
    g.position.set(x, y - 0.2, z); B.addGroup(g);
    addCyl(x, z, size * 0.85, y - 2, y + size * 0.5, 'scrap');
  }
  function container(B, x, z, rot, stackH) {
    var y = W.height(x, z), pr = protos();
    var paints = ['crimson', 'olive', 'graphite', 'amber', 'cyan', 'navy'];
    for (var k = 0; k < (stackH || 1); k++) {
      var c = pr['cont_' + paints[(rnd() * paints.length) | 0]].clone();
      c.position.set(x, y - 0.1 + k * 2.6, z); c.rotation.y = rot + (k ? rr(-0.15, 0.15) : 0);
      B.addGroup(c);
    }
    var horiz = Math.abs(Math.cos(rot)) > 0.7;
    addBox(x, y + 1.3 * (stackH || 1) - 0.2, z, horiz ? 6 : 2.5, 2.6 * (stackH || 1), horiz ? 2.5 : 6, 'crate');
  }
  function crate(B, x, z, s) {
    var y = W.height(x, z); s = s || 1.2;
    var c = protos().crate.clone(); c.scale.setScalar(s); c.position.set(x, y - 0.05, z); c.rotation.y = rnd() * 6; B.addGroup(c);
    addBox(x, y + s / 2 - 0.05, z, s, s, s, 'crate');
  }
  // A ruined megastructure: scaffold tower with platforms + Dominion banners (from the art)
  function tower(B, x, z, h, scene, withBanner) {
    var y = W.height(x, z) - 2, D = TW.mats.dark(), R = TW.mats.rust(), P = TW.mats.paint('graphite', { chips: 200 });
    var w = rr(14, 22), g = new THREE.Group();
    for (var cx = -1; cx <= 1; cx += 2) for (var cz = -1; cz <= 1; cz += 2) {
      var col = new THREE.Mesh(TW.GEO.BOX, D); col.scale.set(1.4, h, 1.4); col.position.set(cx * w / 2, h / 2, cz * w / 2); g.add(col);
    }
    for (var ly = 8; ly < h; ly += rr(7, 12)) {
      var deck = new THREE.Mesh(TW.GEO.BOX, rnd() < 0.5 ? P : R); deck.scale.set(w + rr(0, 10), 1, w + rr(-2, 6)); deck.position.set(rr(-3, 3), ly, rr(-3, 3)); deck.rotation.z = rr(-0.08, 0.08); g.add(deck);
      for (var b = 0; b < 4; b++) { var br = new THREE.Mesh(TW.GEO.BOX, D); br.scale.set(0.5, 0.5, w * 1.35); br.position.set(b < 2 ? (b ? w / 2 : -w / 2) : 0, ly - 3.5, b < 2 ? 0 : (b === 2 ? w / 2 : -w / 2)); br.rotation.set(b < 2 ? 0.7 : 0, b < 2 ? 0 : Math.PI / 2, b < 2 ? 0 : 0.7); g.add(br); }
      if (rnd() < 0.6) { var hut = new THREE.Mesh(TW.GEO.BOX, R); hut.scale.set(rr(4, 8), rr(3, 5), rr(4, 8)); hut.position.set(rr(-w / 3, w / 3), ly + 2.5, rr(-w / 3, w / 3)); g.add(hut); }
    }
    g.position.set(x, y, z); g.rotation.y = rnd() * 6; B.addGroup(g);
    addBox(x, y + h / 2, z, w * 0.75, h, w * 0.75, 'tower');
    if (withBanner) {
      var bn = TW.makeBanner(7, 15); bn.position.set(x + Math.cos(g.rotation.y) * (w / 2 + 0.8), y + h * 0.6, z - Math.sin(g.rotation.y) * (w / 2 + 0.8)); bn.rotation.y = g.rotation.y + Math.PI / 2;
      scene.add(bn); W.banners.push(bn);
    }
  }
  // giant broken ring structure on the skyline (art: the huge arch over the city)
  function ring(scene, x, z, r) {
    var g = new THREE.Group(), M = TW.mats.dark();
    var t = new THREE.Mesh(new THREE.TorusGeometry(r, 5, 8, 40, Math.PI * 1.35), M); t.rotation.z = -0.1; g.add(t);
    for (var i = 0; i < 14; i++) { var a = i / 14 * Math.PI * 1.35; var s = new THREE.Mesh(TW.GEO.BOX, M); s.scale.set(4, 14, 14); s.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); s.rotation.z = a; g.add(s); }
    var pillar = new THREE.Mesh(TW.GEO.BOX, M); pillar.scale.set(18, r * 1.4, 18); pillar.position.set(-r * 0.2, r * 0.3, 0); g.add(pillar);
    var dish = new THREE.Mesh(TW.GEO.BOX, M); dish.scale.set(r * 1.6, 3, 10); dish.position.set(-r * 0.2, r, 0); dish.rotation.z = 0.15; g.add(dish);
    g.position.set(x, W.height(x, z) - 10, z); g.lookAt(0, g.position.y, 0);
    g.traverse(function (o) { if (o.isMesh) { o.castShadow = false; } });
    scene.add(g);
  }

  // Zyra's camp: scrap shack, workbench, mech gantry
  function camp(B, scene, x, z) {
    var y = W.height(x, z);
    // the shack (Blender model) and its walls
    var sh = TW.makeProp('p_shack', { PANEL2: 'crimson', BARREL: 'navy', COAT: 1 }); sh.position.set(x - 12, y, z + 4); B.addGroup(sh);
    addBox(x - 12, y + 1.6, z, 8, 3.2, 0.5, 'camp'); addBox(x - 16, y + 1.6, z + 4, 0.5, 3.2, 8, 'camp'); addBox(x - 8, y + 1.6, z + 4.9, 0.5, 3.2, 6.2, 'camp');
    // the gantry where the Titan gets built (Blender model), turned to match the mech
    var rot = Math.PI * 0.85, gx = x + 6;
    var gt = TW.makeProp('p_gantry', { PANEL2: 'crimson' }); gt.position.set(gx, y, z); gt.rotation.y = rot; B.addGroup(gt);
    [-4.4, 4.4].forEach(function (lx) { var lz = 2.5, wx = gx + Math.cos(rot) * lx + Math.sin(rot) * lz, wz = z - Math.sin(rot) * lx + Math.cos(rot) * lz; addBox(wx, y + 4.7, wz, 1.6, 9.4, 1.6, 'gantry'); });
    var L = new THREE.PointLight(0xffaa55, 1.6, 22, 2); L.position.set(x - 7.5, y + 4, z + 8); scene.add(L);
    var L2 = new THREE.SpotLight(0xffc890, 2.2, 30, 0.7, 0.5, 1.5); L2.position.set(gx, y + 9, z); L2.target.position.set(gx, y + 3, z); scene.add(L2); scene.add(L2.target);
    return { gantry: new V3(gx, y, z) };
  }

  // ---------------------------------------------------------------- build a level
  W.build = function (def, scene) {
    W.scene = scene; W.colliders = []; W.banners = []; W.animated = []; W.levelDef = def; W.size = def.size;
    W.flats = def.flats.map(function (f) { return { x: f[0], z: f[1], r: f[2], h: 0 }; });
    // pad heights from the un-flattened ground
    var tmp = W.flats; W.flats = []; tmp.forEach(function (f) { f.h = W.height(f.x, f.z); }); W.flats = tmp;

    scene.background = new THREE.Color(def.skyHorizon);
    scene.fog = new THREE.FogExp2(def.fog, def.fogDensity);
    W.sky = makeSky(def); scene.add(W.sky);
    var hemi = new THREE.HemisphereLight(0x8a8090, 0x4a3828, 0.35); scene.add(hemi);
    var sun = W.sun = new THREE.DirectionalLight(def.sunColor, 2.3);
    sun.position.copy(def.sunDir).multiplyScalar(100); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); var sc = sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 1; sc.far = 300;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
    scene.add(sun); scene.add(sun.target);
    var amb = new THREE.AmbientLight(0x554a48, 0.12); scene.add(amb);
    // image based lighting: bake the sky into an environment map so metal reflects the wasteland sky
    if (W.renderer) {
      var envScene = new THREE.Scene(); var es = makeSky(def); envScene.add(es);
      var gnd = new THREE.Mesh(new THREE.CircleGeometry(1500, 24), new THREE.MeshBasicMaterial({ color: 0x5a4636 })); gnd.rotation.x = -Math.PI / 2; gnd.position.y = -20; envScene.add(gnd);
      var pm = new THREE.PMREMGenerator(W.renderer); scene.environment = pm.fromScene(envScene, 0.02).texture; pm.dispose();
    }

    W.terrain = makeTerrain(def); scene.add(W.terrain);

    var B = new Batcher();
    seedReset(def.seed || 7);
    var info = camp(B, scene, def.camp[0], def.camp[1]);
    W.gantry = info.gantry;
    // scrap piles everywhere (avoid the flat pads)
    function clear(x, z, m) { for (var i = 0; i < W.flats.length; i++) if (Math.hypot(x - W.flats[i].x, z - W.flats[i].z) < W.flats[i].r + (m || 6)) return false; return true; }
    for (var i = 0; i < def.scrap; i++) {
      var x = rr(-W.size, W.size) * 0.85, z = rr(-W.size, W.size) * 0.85; if (!clear(x, z, 8) || Math.hypot(x, z) > 225) continue;
      scrapPile(B, x, z, rr(1.5, 5.5));
    }
    for (i = 0; i < def.containers; i++) {
      x = rr(-200, 200); z = rr(-200, 200); if (!clear(x, z, 10) || Math.hypot(x, z) > 215) continue;
      container(B, x, z, rnd() < 0.5 ? 0 : Math.PI / 2, rnd() < 0.3 ? 2 : 1);
      if (rnd() < 0.6) crate(B, x + rr(-5, 5), z + rr(3, 5));
    }
    // cover near each part site
    def.parts.forEach(function (p) {
      for (var k = 0; k < 5; k++) { var a = k / 5 * 6.28 + rnd(), d = rr(9, 15); if (rnd() < 0.5) crate(B, p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d, rr(1.1, 1.6)); else scrapPile(B, p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d, rr(1.4, 2.4)); }
    });
    // wrecked mech hulks as landmarks
    def.wrecks.forEach(function (w) {
      var m = TW.makeWreck(w[2]); var y = W.height(w[0], w[1]); m.position.set(w[0], y - 0.3, w[1]); m.rotation.y = rnd() * 6; m.scale.setScalar(rr(0.9, 1.3));
      B.addGroup(m); addCyl(w[0], w[1], 3.2, y - 1, y + 3.5, 'wreck');
    });
    // towers at the edges + far skyline
    def.towers.forEach(function (t) { tower(B, t[0], t[1], t[2], scene, t[3]); });
    B.build(scene, true);
    // skyline (no collision, no shadows)
    var B2 = new Batcher(); seedReset(99);
    for (i = 0; i < 26; i++) { var a = i / 26 * 6.283 + rnd() * 0.2, d = rr(330, 420); tower(B2, Math.cos(a) * d, Math.sin(a) * d, rr(40, 110), scene, rnd() < 0.3); }
    W.colliders = W.colliders.filter(function (c) { return Math.hypot((c.t === 'c' ? c.x : (c.min.x + c.max.x) / 2), (c.t === 'c' ? c.z : (c.min.z + c.max.z) / 2)) < 300; });
    B2.build(scene, false);
    ring(scene, def.ring[0], def.ring[1], 110);
    // map boundary invisible wall (soft)
    W.bound = 232;
  };
  function seedReset(s) { for (var i = 0; i < s * 3; i++) TW.rnd(); }

  // ---------------------------------------------------------------- level definitions
  TW.LEVELS = [{
    id: 'rust-flats', name: 'THE RUST FLATS', sub: 'Wasteland sector 1',
    size: 260, seed: 7,
    skyTop: 0x3c3a46, skyHorizon: 0xb08e7e, sunColor: 0xffb27a, sunDir: new V3(-0.6, 0.2, -0.75),
    fog: 0x8c766a, fogDensity: 0.0052,
    camp: [0, 150], extract: [20, -175],
    flats: [[0, 150, 16], [20, -175, 14], [-120, 60, 9], [130, 80, 9], [-90, -90, 9], [110, -60, 9], [0, 10, 9]],
    parts: [[-120, 60, 'Leg Servos'], [130, 80, 'Arm Actuator'], [0, 10, 'Reactor Core'], [-90, -90, 'Cockpit Glass'], [110, -60, 'Carbine Mech Rifle']],
    weapons: [[-30, 120, 'pistol'], [60, 30, 'hammer'], [-60, -20, 'railgun'], [80, -120, 'bow'], [-140, -30, 'hammer'], [150, 0, 'railgun']],
    grenades: [[25, 130, 'imploder'], [-70, 20, 'beehive'], [100, 120, 'imploder'], [40, -60, 'beehive'], [-130, -120, 'imploder'], [150, -100, 'beehive']],
    wrecks: [[-40, 90, 'bone'], [70, 150, 'olive'], [-160, 10, 'crimson'], [40, -100, 'bone'], [160, -150, 'graphite'], [-60, -160, 'bone']],
    towers: [[-200, 150, 60, true], [190, 170, 75, false], [-210, -120, 55, true], [200, -60, 85, true], [-30, -230, 70, true], [90, 225, 50, false]],
    ring: [260, -330],
    scrap: 170, containers: 46,
    // raider squads: [x, z, count]
    squads: [[-120, 60, 3], [130, 80, 3], [0, 10, 4], [-90, -90, 3], [110, -60, 4], [-50, 40, 2], [60, -10, 2], [-150, -60, 2], [150, 30, 2], [30, -130, 3], [-20, 100, 2]]
  }];
})();

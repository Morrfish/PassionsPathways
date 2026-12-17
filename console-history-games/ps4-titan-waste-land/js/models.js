// TITAN WASTE LAND - models.
// The models themselves are made in Blender (blender/titan.py) and packed into
// js/models-data.js. This file loads them, makes copies, and paints them with the
// weathered textures from tex.js so Zyra's armour and her Titan can be recoloured.
var TW = window.TW || (window.TW = {});

(function () {
  var matCache = {};
  function M(key, make) { return matCache[key] || (matCache[key] = make()); }
  TW.M = M;

  TW.PAINTS = {
    bone: [222, 218, 208], crimson: [128, 26, 30], violet: [92, 46, 130], amber: [210, 140, 30],
    cyan: [40, 150, 170], olive: [96, 96, 70], graphite: [52, 52, 56], sand: [176, 150, 110],
    rustred: [120, 50, 30], navy: [40, 54, 80]
  };
  TW.GLOWS = { cyan: 0x40e8ff, amber: 0xffa020, violet: 0xb060ff, red: 0xff3030, green: 0x50ff80 };

  TW.mats = {
    paint: function (name, opts) {
      var c = TW.PAINTS[name] || name, k = 'paint' + name + (opts ? JSON.stringify(opts) : '');
      return M(k, function () { var t = TW.tex.panel(name + (opts ? JSON.stringify(opts) : ''), c, opts); return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 0.35, roughness: 0.58, metalness: 0.4, envMapIntensity: 1.0 }); });
    },
    dark: function () { return M('dark', function () { return new THREE.MeshStandardMaterial({ map: TW.tex.steel(), color: 0x7a7a80, roughness: 0.5, metalness: 0.75 }); }); },
    black: function () { return M('black', function () { return new THREE.MeshStandardMaterial({ map: TW.tex.steel(), color: 0x34343a, roughness: 0.62, metalness: 0.55 }); }); },
    metal: function () { return M('metal', function () { return new THREE.MeshStandardMaterial({ map: TW.tex.steel(), color: 0xc8c8cc, roughness: 0.3, metalness: 0.95 }); }); },
    suit: function () { return M('suit', function () { return new THREE.MeshStandardMaterial({ map: TW.tex.cloth('suit', [44, 42, 46]), roughness: 0.92 }); }); },
    rust: function () { return M('rust', function () { return new THREE.MeshStandardMaterial({ map: TW.tex.rust(), roughness: 0.88, metalness: 0.4 }); }); },
    cloth: function (k, c) { return M('cloth' + k, function () { return new THREE.MeshStandardMaterial({ map: TW.tex.cloth(k, c), roughness: 1, side: THREE.DoubleSide }); }); },
    glow: function (hex) { return M('glow' + hex, function () { return new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(2.2), toneMapped: false }); }); },
    stencil: function (txt, c) { return M('st' + txt + c, function () { return new THREE.MeshStandardMaterial({ map: TW.tex.stencil(txt, TW.PAINTS[c] || c), roughness: 0.6, metalness: 0.3 }); }); }
  };

  // simple primitives (still used for camp buildings, towers and effects)
  var BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 14), CYL6 = new THREE.CylinderGeometry(0.5, 0.5, 1, 6), SPH = new THREE.SphereGeometry(0.5, 16, 12);
  TW.GEO = { BOX: BOX, CYL: CYL, CYL6: CYL6, SPH: SPH };
  function box(p, w, h, d, x, y, z, m, rx, ry, rz) { var o = new THREE.Mesh(BOX, m); o.scale.set(w, h, d); o.position.set(x, y, z); if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; }
  function cyl(p, r, h, x, y, z, m, rx, ry, rz, six) { var o = new THREE.Mesh(six ? CYL6 : CYL, m); o.scale.set(r * 2, h, r * 2); o.position.set(x, y, z); if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; }
  function sph(p, r, x, y, z, m) { var o = new THREE.Mesh(SPH, m); o.scale.setScalar(r * 2); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; }
  TW.box = box; TW.cyl = cyl; TW.sph = sph;

  // ---------------------------------------------------------------- loading the Blender models
  var roots = {};
  TW.loadModels = function () {
    return new Promise(function (res, rej) {
      var bin = atob(window.TW_MODEL_DATA), buf = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      new (window.GLTFLoader || THREE.GLTFLoader)().parse(buf.buffer, '', function (g) {
        g.scene.children.slice().forEach(function (c) { roots[c.name] = c; });
        window.TW_MODEL_DATA = null;
        res();
      }, rej);
    });
  };
  function inst(name) { var t = roots[name]; if (!t) { console.warn('missing model', name); return new THREE.Group(); } var c = t.clone(true); c.position.set(0, 0, 0); return c; }
  function jointsOf(obj) {
    var j = {};
    obj.traverse(function (o) { if (!o.name) return; var k = o.name.replace(/^[a-z]+_/, ''); if (!(k in j)) j[k] = o; });
    return j;
  }
  function findMuzzle(obj) { var m = null; obj.traverse(function (o) { if (/_muzzle$/.test(o.name)) m = o; }); if (!m) { m = new THREE.Object3D(); obj.add(m); } return m; }
  // repaint every mesh by its Blender material slot name
  function paint(obj, pal) {
    var found = {};
    obj.traverse(function (o) {
      if (!o.isMesh) return;
      var n = (o.userData.slot = o.userData.slot || o.material.name);
      o.material = slotMat(n, pal);
      o.castShadow = !/^GLOW|^EYE|^VISOR|^SCREEN/.test(n); o.receiveShadow = true;
      (found[n] = found[n] || []).push(o);
    });
    return found;
  }
  function slotMat(n, pal) {
    switch (n) {
      case 'P1': return TW.mats.paint(pal.P1 || 'bone', { chips: 260, rust: 22 });
      case 'P2': return TW.mats.paint(pal.P2 || 'graphite', { chips: 120 });
      case 'P2X': return TW.mats.paint('graphite', { chips: 120, hazard: true });
      case 'AC': return TW.mats.paint(pal.AC || 'crimson', { chips: 180 });
      case 'ARMOR': return TW.mats.paint(pal.ARMOR || 'bone', { chips: 220, seams: false });
      case 'ACCENT': return TW.mats.paint(pal.ACCENT || 'crimson', { chips: 140, seams: false });
      case 'PANEL1': return TW.mats.paint('bone', { chips: 300 });
      case 'PANEL2': return TW.mats.paint(pal.PANEL2 || 'crimson', { chips: 200 });
      case 'AMBER': return TW.mats.paint('amber', { chips: 40, seams: false });
      case 'CONT': return TW.mats.paint(pal.CONT || 'crimson', { chips: 220, rust: 34, seams: false });
      case 'CRATE': return TW.mats.paint('graphite', { chips: 80, hazard: true });
      case 'BARREL': return TW.mats.paint(pal.BARREL || 'rustred', { chips: 200, rust: 40, seams: false });
      case 'BL': return TW.mats.black();
      case 'D': return TW.mats.dark();
      case 'METAL': return TW.mats.metal();
      case 'SUIT': return TW.mats.suit();
      case 'RUST': return TW.mats.rust();
      case 'GRIP': return TW.mats.cloth('grip', [70, 46, 32]);
      case 'COAT': return TW.mats.cloth('coat' + (pal.COAT || 0), [[74, 56, 42], [60, 52, 44], [84, 70, 50]][(pal.COAT || 0) % 3]);
      case 'SCARF': return TW.mats.cloth('scarf' + (pal.SCARF || 'z'), pal.SCARF === 'z' || !pal.SCARF ? [74, 50, 48] : [96, 80, 60]);
      case 'STENCIL': return TW.mats.stencil(pal.NAME || 'ZYRA', pal.P1 || pal.ARMOR || 'bone');
      case 'EYE': return TW.mats.glow(pal.EYE || 0xffa020);
      case 'VISOR': return TW.mats.glow(pal.VISOR || 0x40e8ff);
      case 'GLOWB': return TW.mats.glow(0x3ab8ff);
      case 'GLOWO': return TW.mats.glow(0xff8030);
      case 'GLOWP': return TW.mats.glow(0xb060ff);
      case 'SCREEN': return new THREE.MeshBasicMaterial({ color: 0x0a2228, toneMapped: false });
      default: return TW.mats.dark();
    }
  }
  TW.paintModel = paint;

  // ---------------------------------------------------------------- guns
  var MECH_ARMS = { mechRifle: 1, minigun: 1, plasmaCannon: 1, sword: 1, fist: 1, mace: 1 };
  TW.makeGun = function (type, accentName) {
    var g = inst(MECH_ARMS[type] ? 'a_' + type : 'g_' + type);
    paint(g, { ACCENT: accentName || 'bone', AC: accentName || 'crimson' });
    g.userData.muzzle = findMuzzle(g);
    return g;
  };

  // ---------------------------------------------------------------- people
  // opts: {kind:'zyra'|'raider', accent, visor, variant}
  TW.makeHuman = function (opts) {
    opts = opts || {};
    var zy = opts.kind === 'zyra', v = opts.variant || 0;
    var root = inst(zy ? 'z_root' : 'r_root'), j = jointsOf(root);
    if (!zy) { var hat = inst(v % 3 === 2 ? 'h_hood' : 'h_brim'); j.head.add(hat); }
    var found = paint(root, zy ? { ARMOR: 'bone', ACCENT: opts.accent || 'violet', VISOR: opts.visor || 0x40e8ff, NAME: 'ZYRA', SCARF: 'z' }
      : { ARMOR: 'bone', ACCENT: opts.accent || 'crimson', COAT: v, SCARF: 'r' });
    if (found.VISOR) { j.visor = found.VISOR[0]; found.VISOR.forEach(function (m) { m.material = m.material.clone(); }); j.visors = found.VISOR; }
    root.userData.j = j;
    return root;
  };

  TW.poseHuman = function (h, phase, amt, aimPitch, crouch) {
    var j = h.userData.j, s = Math.sin(phase) * amt;
    j.thighL.rotation.x = s * 0.7 + crouch * 1.1; j.thighR.rotation.x = -s * 0.7 + crouch * 1.1;
    j.shinL.rotation.x = -(Math.max(0, -Math.cos(phase)) * amt * 0.9 + crouch * 1.9);
    j.shinR.rotation.x = -(Math.max(0, Math.cos(phase)) * amt * 0.9 + crouch * 1.9);
    j.hips.position.y = 0.98 - crouch * 0.42 + Math.abs(Math.cos(phase)) * 0.04 * amt;
    j.chest.rotation.x = -crouch * 0.4;
    if (j.coat) j.coat.rotation.x = crouch * 0.7 + s * 0.05;
    j.shoulderR.rotation.set(1.25 + aimPitch - crouch * 0.3, 0, 0.0);
    j.elbowR.rotation.set(0.2, 0, 0);
    j.shoulderL.rotation.set(1.3 + aimPitch - crouch * 0.3, 0, 0.5);
    j.elbowL.rotation.set(0.45, 0, 0);
    j.head.rotation.x = aimPitch * 0.6;
  };

  // ---------------------------------------------------------------- mechs
  // opts: { primary, secondary, accent (paint names), eye (hex), right, left (arm parts), legs, scale, name }
  TW.makeMech = function (opts) {
    opts = opts || {};
    var root = inst('m_root'), j = jointsOf(root);
    var pal = { P1: opts.primary || 'bone', P2: opts.secondary || 'graphite', AC: opts.accent || 'crimson', EYE: opts.eye || 0xffa020, NAME: opts.name || 'ZYRA' };
    ['R', 'L'].forEach(function (s) {
      var part = s === 'R' ? (opts.right || 'mechRifle') : (opts.left || 'fist');
      var arm = inst('a_' + part);
      if (part !== 'fist' && part !== 'mace') { arm.position.set(0, -0.2, 0); arm.rotation.x = -Math.PI / 2 + 0.1; arm.userData.muzzle = findMuzzle(arm); j['gun' + s] = arm; }
      j['hand' + s].add(arm);
      j['foot' + s].add(inst('f_' + (opts.legs === 'wheels' ? 'wheels' : 'standard')));
    });
    var found = paint(root, pal);
    j.eye = found.EYE ? found.EYE[0] : null;
    if (!opts.name) (found.STENCIL || []).forEach(function (m) { m.visible = false; });
    j.shoulderR.rotation.x = 0; j.elbowR.rotation.x = Math.PI / 2 - 0.1;
    j.shoulderL.rotation.x = j.gunL ? 0 : 0.15; j.elbowL.rotation.x = j.gunL ? Math.PI / 2 - 0.1 : 0.9;
    root.scale.setScalar(opts.scale || 1);
    root.userData.j = j;
    return root;
  };

  TW.poseMech = function (m, phase, amt, aim) {
    var j = m.userData.j, s = Math.sin(phase) * amt;
    j.thighL.rotation.x = s * 0.45; j.thighR.rotation.x = -s * 0.45;
    j.shinL.rotation.x = -Math.max(0, -Math.cos(phase)) * amt * 0.7;
    j.shinR.rotation.x = -Math.max(0, Math.cos(phase)) * amt * 0.7;
    j.footL.rotation.x = -j.thighL.rotation.x - j.shinL.rotation.x;
    j.footR.rotation.x = -j.thighR.rotation.x - j.shinR.rotation.x;
    j.pelvis.position.y = 2.6 - Math.abs(Math.sin(phase)) * 0.12 * amt;
    j.torso.rotation.z = Math.sin(phase) * 0.03 * amt;
    j.shoulderR.rotation.x = (aim || 0); j.shoulderL.rotation.x = (j.gunL ? 0 : 0.15) + (aim || 0) * (j.gunL ? 1 : 0.5);
  };

  // ---------------------------------------------------------------- other models
  TW.makeCockpit = function (opts) {
    var c = inst('c_root'), found = paint(c, { P1: opts.primary || 'bone', AC: opts.accent || 'crimson' });
    c.traverse(function (o) { if (o.isMesh) o.castShadow = false; });
    c.userData.screens = found.SCREEN || [];
    return c;
  };
  TW.makeFPArm = function (side, accent) { var a = inst('v_arm' + side); paint(a, { ACCENT: accent, ARMOR: 'bone' }); a.traverse(function (o) { if (o.isMesh) o.castShadow = false; }); return a; };
  TW.makeDropship = function () { var d = inst('d_root'); paint(d, { P1: 'bone', P2: 'graphite' }); return d; };
  TW.makeProp = function (name, pal) { var p = inst(name); paint(p, pal || {}); return p; };

  TW.makeBanner = function (w, h) {
    var m = M('banner', function () { return new THREE.MeshStandardMaterial({ map: TW.tex.banner(), side: THREE.DoubleSide, alphaTest: 0.5, roughness: 1 }); });
    var geo = new THREE.PlaneGeometry(w, h, 6, 10);
    var mesh = new THREE.Mesh(geo, m); mesh.castShadow = true;
    mesh.userData.base = geo.attributes.position.array.slice(0);
    return mesh;
  };
  TW.waveBanner = function (mesh, t) {
    var a = mesh.geometry.attributes.position, b = mesh.userData.base, h = mesh.geometry.parameters.height;
    for (var i = 0; i < a.count; i++) {
      var y = b[i * 3 + 1], k = (h / 2 - y) / h;
      a.array[i * 3 + 2] = b[i * 3 + 2] + Math.sin(t * 2.2 + y * 0.8 + b[i * 3] * 0.6) * 0.35 * k;
    }
    a.needsUpdate = true; mesh.geometry.computeVertexNormals();
  };

  // crashed, half-scrapped mech hulks dress the junkyard
  TW.makeWreck = function (seedPaint) {
    var m = TW.makeMech({ primary: seedPaint || 'bone', secondary: 'graphite', accent: 'crimson', eye: 0x111111, right: TW.rnd() < 0.5 ? 'mechRifle' : 'fist', left: 'fist' });
    var j = m.userData.j;
    j.pelvis.position.y = 0.9; j.thighL.rotation.x = 1.4; j.thighR.rotation.x = 1.2; j.shinL.rotation.x = -1.5; j.shinR.rotation.x = -1.0; j.footL.rotation.x = 0.2; j.footR.rotation.x = 0.4;
    j.torso.rotation.set(0.5, 0, 0.3); j.head.rotation.set(0.6, 0.4, 0.3);
    j.shoulderL.rotation.set(0.3, 0, -0.6); j.shoulderR.rotation.set(-0.2, 0, 1.0);
    if (TW.rnd() < 0.5) j.shoulderL.visible = false;
    return m;
  };
})();

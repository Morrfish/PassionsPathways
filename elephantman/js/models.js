/* Elephantman Destroys the World: procedural 3D models (no image files needed). */
window.EM_MODELS = (function () {
  const T = THREE;
  const matCache = {};
  function mat(color, opts) {
    const key = color + JSON.stringify(opts || {});
    if (!matCache[key]) matCache[key] = new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.6, metalness: 0.05 }, opts || {}));
    return matCache[key];
  }
  function mesh(geo, m, x, y, z, parent) {
    const o = new T.Mesh(geo, m);
    o.position.set(x || 0, y || 0, z || 0);
    o.castShadow = true;
    if (parent) parent.add(o);
    return o;
  }
  const sph = (r, w, h) => new T.SphereGeometry(r, w || 20, h || 14);
  const box = (x, y, z) => new T.BoxGeometry(x, y, z);
  const cyl = (a, b, h, s) => new T.CylinderGeometry(a, b, h, s || 14);
  const cap = (r, l) => new T.CapsuleGeometry(r, l, 6, 12);

  /* ---------------- Elephantman ---------------- */
  // Canvas textures: wrinkled elephant hide and mottled green skin.
  function skinTex(base, line, spots, wrinkles) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < spots; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.08})`;
      g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 14, 0, 7); g.fill();
    }
    g.strokeStyle = line; g.lineWidth = 1.2;
    for (let i = 0; i < wrinkles; i++) {
      let x = Math.random() * 256, y = Math.random() * 256;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (Math.random() - 0.5) * 30; y += 4 + Math.random() * 8; g.lineTo(x, y); }
      g.stroke();
    }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 3);
    t.encoding = T.sRGBEncoding;
    return t;
  }
  function elephantman() {
    const root = new T.Group();
    const hideTex = skinTex('#8a7d72', 'rgba(40,30,25,.45)', 400, 260);
    const greenTex = skinTex('#5f9a2a', 'rgba(30,60,10,.25)', 500, 40);
    const hide = new T.MeshStandardMaterial({ color: 0xffffff, map: hideTex, bumpMap: hideTex, bumpScale: 0.06, roughness: 0.9 });
    const hideDark = new T.MeshStandardMaterial({ color: 0xb0a8a0, map: hideTex, roughness: 0.95 });
    const skin = new T.MeshStandardMaterial({ color: 0xffffff, map: greenTex, bumpMap: greenTex, bumpScale: 0.03, roughness: 0.55 });
    const skinDark = new T.MeshStandardMaterial({ color: 0xb8c8a8, map: greenTex, roughness: 0.6 });
    const hair = mat(0x0e0a08, { roughness: 0.95 });
    const white = mat(0xffffff, { roughness: 0.3 });
    const ivory = mat(0xe8dcbc, { roughness: 0.4 });
    const amber = mat(0xffa020, { emissive: 0xff7a00, emissiveIntensity: 0.9, roughness: 0.2 });
    const black = mat(0x050505, { roughness: 0.4 });
    const cloth = mat(0xa82a6a, { roughness: 0.85, side: T.DoubleSide });
    const earIn = mat(0x8a5a58, { roughness: 0.9, side: T.DoubleSide });

    // ---- elephant body ----
    const body = mesh(sph(1.7, 28, 20), hide, 0, 3.0, -0.4, root);
    body.scale.set(1.15, 1.0, 1.55);
    const rump = mesh(sph(1.5, 24, 16), hide, 0, 3.0, -2.1, root); rump.scale.set(1.1, 1.0, 0.9);
    const legs = [];
    [[-1.0, 0.9], [1.0, 0.9], [-1.0, -2.2], [1.0, -2.2]].forEach(([x, z]) => {
      const pivot = new T.Group(); pivot.position.set(x, 2.7, z); root.add(pivot);
      mesh(cyl(0.68, 0.62, 2.6, 18), hide, 0, -1.3, 0, pivot);
      mesh(cyl(0.72, 0.8, 0.3, 18), hideDark, 0, -2.6, 0, pivot);
      for (let k = -1; k <= 1; k++) { const n = mesh(sph(0.17, 10, 8), ivory, k * 0.34, -2.62, 0.68, pivot); n.scale.set(1, 0.7, 0.6); }
      legs.push(pivot);
    });
    // tail with a dark tuft
    const tail = new T.Group(); tail.position.set(0, 3.6, -3.4); root.add(tail);
    const tl = mesh(cyl(0.08, 0.14, 1.8, 8), hide, 0, -0.85, -0.2, tail); tl.rotation.x = 0.25;
    mesh(new T.ConeGeometry(0.22, 0.6, 8), hair, 0, -1.9, -0.45, tail).rotation.x = Math.PI;

    // ---- elephant head (front) ----
    const head = new T.Group(); head.position.set(0, 3.6, 2.0); root.add(head);
    const skull = mesh(sph(1.15, 28, 20), hide, 0, 0.1, 0, head); skull.scale.set(1.0, 1.05, 0.95);
    const dome = mesh(sph(0.6, 16, 12), hide, 0, 0.75, 0.25, head); dome.scale.set(1.5, 0.8, 1);
    // angry amber eyes under heavy brows
    [-1, 1].forEach(s => {
      mesh(sph(0.15, 12, 10), amber, s * 0.62, 0.22, 0.88, head);
      mesh(sph(0.07, 8, 6), black, s * 0.64, 0.22, 0.99, head);
      const brow = mesh(box(0.55, 0.16, 0.3), hide, s * 0.55, 0.42, 0.9, head);
      brow.rotation.z = s * -0.35; brow.rotation.x = -0.2;
    });
    // big ragged ears
    const ears = [];
    [-1, 1].forEach(s => {
      const p = new T.Group(); p.position.set(s * 0.85, 0.3, -0.1); head.add(p);
      const shape = new T.Shape();
      shape.moveTo(0, 0.9);
      shape.bezierCurveTo(1.2, 1.3, 2.1, 0.6, 2.0, -0.4);
      shape.lineTo(1.8, -0.9); shape.lineTo(1.55, -0.7); shape.lineTo(1.3, -1.35); shape.lineTo(1.0, -1.1); shape.lineTo(0.7, -1.6);
      shape.bezierCurveTo(0.3, -1.2, 0.1, -0.6, 0, -0.2);
      const eg = new T.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false });
      const ear = mesh(eg, hide, 0, 0, 0, p);
      ear.scale.x = s; ear.rotation.y = s > 0 ? -0.35 : 0.35;
      const inner = mesh(new T.ShapeGeometry(shape), earIn, 0, 0, 0.11, p);
      inner.scale.set(s * 0.82, 0.82, 1); inner.position.set(s * 0.15, -0.05, 0.11); inner.rotation.y = ear.rotation.y;
      ears.push(p);
    });
    // curved ivory tusks
    [-1, 1].forEach(s => {
      const tusk = mesh(new T.TorusGeometry(1.0, 0.13, 8, 16, Math.PI * 0.6), ivory, s * 0.55, -0.6, 0.55, head);
      tusk.rotation.set(0, s > 0 ? -1.75 : -1.39, Math.PI * 0.85);
      mesh(new T.ConeGeometry(0.13, 0.35, 8), ivory, s * 0.62, 0.0, 1.8, head).rotation.x = Math.PI / 2;
    });
    // trunk: chain of segments that curls at the tip
    const trunk = [];
    let parent = head;
    for (let k = 0; k < 8; k++) {
      const seg = new T.Group();
      seg.position.set(0, k === 0 ? -0.35 : -0.42, k === 0 ? 1.0 : 0.02);
      parent.add(seg);
      const r = 0.34 - k * 0.028;
      mesh(cyl(r * 0.92, r, 0.48, 14), k % 2 ? hide : hideDark, 0, -0.2, 0, seg);
      trunk.push(seg); parent = seg;
    }
    const trunkTip = new T.Group(); trunkTip.position.set(0, -0.45, 0); parent.add(trunkTip);
    mesh(new T.TorusGeometry(0.13, 0.06, 6, 12), hideDark, 0, -0.42, 0, parent).rotation.x = Math.PI / 2;

    // ---- torn magenta cloth at the waist ----
    const band = mesh(cyl(1.15, 1.3, 0.5, 24, 1, true), cloth, 0, 4.25, 0.1, root); void band;
    for (let a = 0; a < 18; a++) {
      const ang = (a / 18) * Math.PI * 2;
      const strip = mesh(new T.ConeGeometry(0.22, 0.6 + Math.random() * 0.7, 3), cloth, Math.sin(ang) * 1.3, 3.75, 0.1 + Math.cos(ang) * 1.25, root);
      strip.rotation.set(Math.PI + 0.3 * Math.cos(ang), ang, 0.3 * Math.sin(ang));
    }

    // ---- green human upper body ----
    const torso = new T.Group(); torso.position.set(0, 4.35, 0.1); root.add(torso);
    const chest = mesh(sph(1.0, 28, 20), skin, 0, 1.3, 0, torso); chest.scale.set(1.4, 1.2, 0.85);
    const abs = mesh(sph(0.85, 24, 16), skin, 0, 0.45, 0.05, torso); abs.scale.set(1.05, 0.95, 0.75);
    [-0.48, 0.48].forEach(x => { const p = mesh(sph(0.52, 18, 12), skinDark, x, 1.5, 0.48, torso); p.scale.set(1, 0.68, 0.45); });
    for (let r = 0; r < 3; r++) [-0.22, 0.22].forEach(x => { const a = mesh(sph(0.18, 12, 8), skinDark, x, 0.22 + r * 0.33, 0.62, torso); a.scale.set(1, 0.8, 0.5); });
    [-1, 1].forEach(s => { const t = mesh(sph(0.55, 16, 12), skin, s * 0.75, 2.0, -0.05, torso); t.scale.set(1.2, 0.55, 0.9); }); // traps
    mesh(cyl(0.42, 0.5, 0.5, 16), skin, 0, 2.25, 0, torso);
    const hd = new T.Group(); hd.position.set(0, 2.85, 0.08); torso.add(hd);
    const face = mesh(sph(0.55, 24, 18), skin, 0, 0, 0, hd); face.scale.set(0.92, 1.1, 0.95);
    mesh(box(0.7, 0.32, 0.5), skin, 0, -0.32, 0.12, hd); // square jaw
    // short curly hair
    for (let i = 0; i < 34; i++) {
      const th = Math.random() * Math.PI * 2, ph = Math.random() * 1.15;
      mesh(sph(0.13, 6, 5), hair, Math.sin(ph) * Math.cos(th) * 0.55, 0.22 + Math.cos(ph) * 0.42, -0.04 + Math.sin(ph) * Math.sin(th) * 0.55, hd);
    }
    [-0.2, 0.2].forEach(x => {
      mesh(sph(0.09, 10, 8), white, x, 0.08, 0.46, hd);
      mesh(sph(0.045, 8, 6), black, x, 0.08, 0.54, hd);
      const brow = mesh(box(0.28, 0.08, 0.1), hair, x, 0.2, 0.5, hd); brow.rotation.z = x > 0 ? 0.45 : -0.45;
    });
    mesh(box(0.44, 0.15, 0.08), white, 0, -0.25, 0.5, hd); // gritted teeth
    mesh(box(0.46, 0.025, 0.09), black, 0, -0.25, 0.52, hd);
    mesh(sph(0.1, 8, 6), skinDark, 0, -0.03, 0.55, hd);
    [-0.53, 0.53].forEach(x => mesh(sph(0.12, 8, 6), skin, x, 0.02, 0, hd));

    // arms (huge)
    const arms = [];
    const fists = [];
    const carFists = [];
    [-1, 1].forEach(s => {
      const sh = new T.Group(); sh.position.set(s * 1.45, 1.8, 0); torso.add(sh);
      mesh(sph(0.62, 18, 14), skin, 0, 0, 0, sh);
      const bicep = mesh(cap(0.46, 0.8), skin, 0, -0.7, 0, sh); bicep.scale.set(1, 1, 1.1);
      const elbow = new T.Group(); elbow.position.set(0, -1.35, 0); sh.add(elbow);
      mesh(cap(0.4, 0.85), skin, 0, -0.6, 0, elbow);
      const fist = mesh(sph(0.5, 16, 12), skinDark, 0, -1.25, 0, elbow);
      fist.scale.set(1, 0.9, 1.1);
      const cf = new T.Group(); cf.position.set(0, -1.25, 0); cf.visible = false; elbow.add(cf);
      const crumpled = mesh(new T.DodecahedronGeometry(0.95, 0), mat(0xc0202a, { metalness: 0.6, roughness: 0.35 }), 0, 0, 0, cf);
      crumpled.scale.set(1, 0.85, 1.1);
      mesh(box(0.55, 0.28, 1.0), mat(0x9ad8ff, { metalness: 0.3, roughness: 0.1 }), 0, 0.5, 0, cf);
      mesh(cyl(0.32, 0.32, 0.22, 12), black, 0.65 * s, -0.2, 0, cf).rotation.z = Math.PI / 2;
      arms.push({ sh, elbow, side: s }); fists.push(fist); carFists.push(cf);
    });

    const held = new T.Group(); held.position.set(0, 9.0, 0.6); root.add(held);
    return { root, legs, head, ears, trunk, trunkTip, torso, hd, arms, fists, carFists, held, body, tail };
  }
  /* ---------------- vehicles ---------------- */
  const CAR_COLORS = [0xd83030, 0x3070d8, 0xe8c030, 0xf0f0f0, 0x30a050, 0x202020, 0xe87a20, 0x8a40c8];
  function car(kind) {
    const g = new T.Group();
    const c = kind === 'police' ? 0xf4f4f4 : kind === 'army' ? 0x4a5a2a : kind === 'swat' ? 0x1a1a22 : CAR_COLORS[(Math.random() * CAR_COLORS.length) | 0];
    const paint = mat(c, { metalness: 0.5, roughness: 0.35 });
    const glass = mat(0x223344, { metalness: 0.6, roughness: 0.1 });
    const tire = mat(0x111111, { roughness: 0.9 });
    const big = kind === 'bus' || kind === 'swat' || kind === 'army';
    const L = kind === 'bus' ? 7 : big ? 4.6 : 3.8, W = big ? 2.1 : 1.8, H = kind === 'bus' ? 2.4 : big ? 1.6 : 0.9;
    const busMat = kind === 'bus' ? mat(0xf0b020, { metalness: 0.3, roughness: 0.4 }) : paint;
    mesh(box(W, H, L), busMat, 0, 0.45 + H / 2, 0, g);
    if (kind !== 'bus') mesh(box(W * 0.9, big ? 0.9 : 0.75, L * 0.5), glass, 0, 0.45 + H + (big ? 0.45 : 0.37), big ? 0.1 : -0.2, g);
    else for (let i = -2; i <= 2; i++) [-1, 1].forEach(s => mesh(box(0.05, 0.8, 1), glass, s * (W / 2 + 0.01), 1.9, i * 1.25, g));
    if (kind === 'police') {
      mesh(box(W + 0.02, 0.35, L * 0.4), mat(0x101820), 0, 0.9, 0, g);
      mesh(box(0.4, 0.2, 0.3), mat(0xff2020, { emissive: 0xff0000, emissiveIntensity: 2 }), -0.3, 2.15, -0.2, g);
      mesh(box(0.4, 0.2, 0.3), mat(0x2040ff, { emissive: 0x0030ff, emissiveIntensity: 2 }), 0.3, 2.15, -0.2, g);
    }
    if (kind === 'army') mesh(box(W, 0.1, L * 0.45), mat(0x3a4a22), 0, 0.5 + H + 0.95, -L * 0.2, g);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([x, z]) => {
      const w = mesh(cyl(0.42, 0.42, 0.3), tire, x * (W / 2), 0.42, z * (L / 2 - 0.8), g); w.rotation.z = Math.PI / 2;
    });
    g.userData.size = { L, W, H: H + 1.2 };
    return g;
  }

  function tank(scale) {
    const g = new T.Group();
    const green = mat(0x4f5a2e, { roughness: 0.7, metalness: 0.2 });
    const dark = mat(0x2a3018, { roughness: 0.8 });
    mesh(box(3.6, 1.2, 5.6), green, 0, 1.1, 0, g);
    [-1, 1].forEach(s => mesh(box(1, 1.1, 6), dark, s * 2.1, 0.6, 0, g));
    const turret = new T.Group(); turret.position.set(0, 2.1, -0.3); g.add(turret);
    mesh(box(2.4, 1.0, 2.6), green, 0, 0, 0, turret);
    const barrel = mesh(cyl(0.2, 0.25, 4), dark, 0, 0.1, 2.8, turret); barrel.rotation.x = Math.PI / 2;
    if (scale > 1.5) { // mega tank extras: twin barrels and spikes
      const b2 = mesh(cyl(0.18, 0.22, 3.4), dark, 0.7, -0.1, 2.5, turret); b2.rotation.x = Math.PI / 2;
      const b3 = mesh(cyl(0.18, 0.22, 3.4), dark, -0.7, -0.1, 2.5, turret); b3.rotation.x = Math.PI / 2;
      mesh(box(3.8, 0.8, 0.6), mat(0x888888, { metalness: 0.8, roughness: 0.3 }), 0, 1, 3, g);
    }
    g.scale.setScalar(scale);
    g.userData.turret = turret;
    return g;
  }

  function heli(scale, color) {
    const g = new T.Group();
    const m = mat(color || 0x3a4a2a, { metalness: 0.4, roughness: 0.5 });
    const glass = mat(0x88c8ff, { metalness: 0.5, roughness: 0.1, transparent: true, opacity: 0.7 });
    const b = mesh(sph(1.4), m, 0, 0, 0, g); b.scale.set(1, 0.9, 1.8);
    const nose = mesh(sph(0.9), glass, 0, 0.1, 1.9, g); nose.scale.set(1, 0.8, 0.8);
    const tail = mesh(cyl(0.2, 0.45, 4.5), m, 0, 0.3, -3.6, g); tail.rotation.x = Math.PI / 2;
    mesh(box(0.1, 1.2, 0.7), m, 0, 0.8, -5.6, g);
    const rotor = new T.Group(); rotor.position.set(0, 1.4, 0); g.add(rotor);
    mesh(box(9, 0.08, 0.35), mat(0x222222), 0, 0, 0, rotor);
    mesh(box(0.35, 0.08, 9), mat(0x222222), 0, 0, 0, rotor);
    [-1, 1].forEach(s => mesh(box(0.15, 0.15, 3), mat(0x222222), s * 1.1, -1.3, 0, g));
    [-1, 1].forEach(s => { const pod = mesh(cyl(0.25, 0.25, 1.6), mat(0x555555), s * 1.7, -0.3, 0.3, g); pod.rotation.x = Math.PI / 2; });
    g.scale.setScalar(scale);
    g.userData.rotor = rotor;
    return g;
  }

  function trooper(kind) {
    const g = new T.Group();
    const c = kind === 'police' ? 0x1a2a6a : kind === 'swat' ? 0x1a1a1a : 0x5a6a3a;
    const m = mat(c, { roughness: 0.8 });
    const face = mat(0xd8a880, { roughness: 0.7 });
    mesh(cap(0.38, 0.9), m, 0, 1.35, 0, g);
    mesh(sph(0.3), face, 0, 2.3, 0, g);
    const helmet = mesh(sph(0.33, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), kind === 'police' ? mat(0x1a2a6a) : m, 0, 2.38, 0, g); void helmet;
    [-0.2, 0.2].forEach(x => mesh(cap(0.15, 0.6), m, x, 0.45, 0, g));
    const gun = mesh(box(0.12, 0.15, 0.9), mat(0x111111), 0.3, 1.5, 0.45, g); void gun;
    if (kind === 'swat') mesh(box(0.9, 1.2, 0.08), mat(0x333344, { metalness: 0.4 }), -0.2, 1.4, 0.5, g);
    return g;
  }

  function mech(scale, titan) {
    const g = new T.Group();
    const body = mat(titan ? 0xb8902a : 0x8a9aaa, { metalness: 0.7, roughness: 0.3 });
    const dark = mat(titan ? 0x3a2a10 : 0x2a3038, { metalness: 0.5, roughness: 0.4 });
    const glow = mat(titan ? 0xff3020 : 0x40e0ff, { emissive: titan ? 0xff2010 : 0x20c0ff, emissiveIntensity: 2.5 });
    const legs = [];
    [-1, 1].forEach(s => {
      const hip = new T.Group(); hip.position.set(s * 1.1, 4, 0); g.add(hip);
      mesh(box(0.9, 2.2, 0.9), dark, 0, -1.1, 0, hip);
      mesh(box(1.1, 2, 1.1), body, 0, -3, 0.1, hip);
      mesh(box(1.4, 0.5, 2), dark, 0, -3.9, 0.3, hip);
      legs.push(hip);
    });
    mesh(box(3.4, 2.8, 2.2), body, 0, 5.6, 0, g);
    mesh(box(2.6, 0.5, 0.2), glow, 0, 6.2, 1.12, g);
    const head = mesh(box(1.4, 1, 1.4), dark, 0, 7.5, 0, g);
    mesh(box(1.0, 0.25, 0.1), glow, 0, 7.55, 0.72, g); void head;
    const arms = [];
    [-1, 1].forEach(s => {
      const sh = new T.Group(); sh.position.set(s * 2.2, 6.6, 0); g.add(sh);
      mesh(sph(0.75), dark, 0, 0, 0, sh);
      mesh(box(0.9, 2.6, 0.9), body, 0, -1.5, 0, sh);
      const gun = mesh(cyl(0.35, 0.45, 1.6), dark, 0, -3, 0.4, sh); gun.rotation.x = Math.PI / 2;
      arms.push(sh);
    });
    if (titan) {
      // card-suit crest and gold cockpit
      mesh(box(2.0, 1.2, 0.2), mat(0xffffff), 0, 5.2, 1.15, g);
      mesh(new T.OctahedronGeometry(0.45), mat(0xd01020), 0, 5.2, 1.3, g);
      [-1, 1].forEach(s => mesh(new T.ConeGeometry(0.4, 1.4, 6), body, s * 1.2, 7.4, -0.6, g));
    }
    g.scale.setScalar(scale);
    g.userData.legs = legs; g.userData.arms = arms;
    return g;
  }

  /* ---------------- pickups & props ---------------- */
  function pickup(type) {
    const g = new T.Group();
    if (type === 'health') { // big peanut
      const m = mat(0xd8a860, { roughness: 0.8 });
      mesh(sph(0.55), m, 0, 0.35, 0, g); mesh(sph(0.5), m, 0, -0.35, 0, g);
    } else if (type === 'rage') { // green Jumbo-Gamma crystal
      mesh(new T.OctahedronGeometry(0.7), mat(0x40ff60, { emissive: 0x20d040, emissiveIntensity: 1.6, metalness: 0.3, roughness: 0.2 }), 0, 0, 0, g);
    } else if (type === 'cash') { // poker chip
      const c = mesh(cyl(0.6, 0.6, 0.18, 20), mat(0xd02030, { metalness: 0.3, roughness: 0.4 }), 0, 0, 0, g);
      c.rotation.x = Math.PI / 2;
      const r = mesh(cyl(0.42, 0.42, 0.2, 20), mat(0xffffff), 0, 0, 0, g); r.rotation.x = Math.PI / 2;
    } else if (type === 'fists') { // scrap crate
      mesh(box(1.1, 1.1, 1.1), mat(0xc04020, { metalness: 0.6, roughness: 0.4 }), 0, 0, 0, g);
    }
    return g;
  }

  return { mat, elephantman, car, tank, heli, trooper, mech, pickup };
})();

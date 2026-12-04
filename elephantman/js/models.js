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
  const rr = (a, b) => a + Math.random() * (b - a);
  function cv(n) { const c = document.createElement('canvas'); c.width = c.height = n; return c; }
  function texOf(c, srgb, rep) { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.encoding = T.sRGBEncoding; if (rep) t.repeat.set(rep, rep); t.anisotropy = 4; return t; }
  // Green skin: mottled tones, pores and branching veins. Returns colour + bump.
  function greenSkin() {
    const S = 512, c = cv(S), b = cv(S), g = c.getContext('2d'), h = b.getContext('2d');
    g.fillStyle = '#5c9628'; g.fillRect(0, 0, S, S); h.fillStyle = '#808080'; h.fillRect(0, 0, S, S);
    for (let i = 0; i < 260; i++) { const x = rr(0, S), y = rr(0, S), r = rr(10, 60); const gr = g.createRadialGradient(x, y, 0, x, y, r); const tone = Math.random() < 0.5 ? '70,120,20' : '120,160,40'; gr.addColorStop(0, `rgba(${tone},.22)`); gr.addColorStop(1, `rgba(${tone},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 9000; i++) { const x = rr(0, S), y = rr(0, S); g.fillStyle = `rgba(30,50,10,${rr(0.03, 0.12)})`; g.fillRect(x, y, 1.5, 1.5); h.fillStyle = `rgba(0,0,0,${rr(0.1, 0.3)})`; h.fillRect(x, y, 1.5, 1.5); }
    for (let v = 0; v < 22; v++) { // veins
      let x = rr(0, S), y = rr(0, S), a = rr(0, 6.28), w = rr(2, 4);
      for (let k = 0; k < 18; k++) {
        const nx = x + Math.cos(a) * rr(8, 16), ny = y + Math.sin(a) * rr(8, 16);
        g.strokeStyle = 'rgba(40,80,20,.35)'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
        h.strokeStyle = 'rgba(255,255,255,.55)'; h.lineWidth = w; h.beginPath(); h.moveTo(x, y); h.lineTo(nx, ny); h.stroke();
        x = nx; y = ny; a += rr(-0.6, 0.6); w = Math.max(0.8, w * 0.93);
      }
    }
    return { map: texOf(c, true, 2), bump: texOf(b, false, 2) };
  }
  // Elephant hide: cracked, folded skin. rings=true gives horizontal folds for legs and trunk.
  function hideSkin(rings) {
    const S = 512, c = cv(S), b = cv(S), g = c.getContext('2d'), h = b.getContext('2d');
    g.fillStyle = '#857a6e'; g.fillRect(0, 0, S, S); h.fillStyle = '#909090'; h.fillRect(0, 0, S, S);
    for (let i = 0; i < 160; i++) { const x = rr(0, S), y = rr(0, S), r = rr(20, 80); const gr = g.createRadialGradient(x, y, 0, x, y, r); const d = Math.random() < 0.5; gr.addColorStop(0, d ? 'rgba(60,50,42,.25)' : 'rgba(170,158,140,.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    // crack network
    for (let i = 0; i < (rings ? 90 : 420); i++) {
      let x = rr(0, S), y = rr(0, S), a = rr(0, 6.28);
      g.strokeStyle = `rgba(40,30,24,${rr(0.25, 0.55)})`; h.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = h.lineWidth = rr(0.8, 2);
      g.beginPath(); h.beginPath(); g.moveTo(x, y); h.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += Math.cos(a) * rr(6, 16); y += Math.sin(a) * rr(6, 16); a += rr(-0.9, 0.9); g.lineTo(x, y); h.lineTo(x, y); }
      g.stroke(); h.stroke();
    }
    if (rings) for (let y = 6; y < S; y += rr(10, 18)) { // wrinkle folds
      g.strokeStyle = 'rgba(40,30,24,.55)'; h.strokeStyle = 'rgba(0,0,0,.85)'; g.lineWidth = h.lineWidth = rr(1.5, 3.5);
      g.beginPath(); h.beginPath(); g.moveTo(0, y); h.moveTo(0, y);
      for (let x = 0; x <= S; x += 32) { const yy = y + Math.sin(x * 0.03 + y) * 3; g.lineTo(x, yy); h.lineTo(x, yy); }
      g.stroke(); h.stroke();
      g.strokeStyle = 'rgba(190,180,165,.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, y + 3); g.lineTo(S, y + 3); g.stroke();
    }
    for (let i = 0; i < 7000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '30,24,20' : '200,190,175'},${rr(0.03, 0.1)})`; g.fillRect(rr(0, S), rr(0, S), 1.5, 1.5); }
    return { map: texOf(c, true, rings ? 1 : 2), bump: texOf(b, false, rings ? 1 : 2) };
  }
  function earVeins() {
    const S = 256, c = cv(S), g = c.getContext('2d');
    g.fillStyle = '#9a6a62'; g.fillRect(0, 0, S, S);
    for (let v = 0; v < 10; v++) { let x = 20, y = 128 + rr(-40, 40), a = rr(-0.8, 0.8), w = 4; for (let k = 0; k < 14; k++) { const nx = x + Math.cos(a) * 16, ny = y + Math.sin(a) * 16; g.strokeStyle = 'rgba(110,40,50,.6)'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny; a += rr(-0.4, 0.4); w *= 0.88; } }
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(60,30,30,${rr(0.03, 0.1)})`; g.fillRect(rr(0, S), rr(0, S), 2, 2); }
    return texOf(c, true, 1);
  }
  // Rim light: a glow at the silhouette edges, driven by a shared uniform (stronger in JUMBO RAGE).
  const RIM = { color: { value: new T.Color(0x9aff5a) }, power: { value: 0.2 } };
  function withRim(m, tint) {
    const col = tint ? { value: new T.Color(tint) } : RIM.color;
    m.onBeforeCompile = sh => {
      sh.uniforms.rimColor = col; sh.uniforms.rimPower = RIM.power;
      sh.fragmentShader = 'uniform vec3 rimColor; uniform float rimPower;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n float rimF = 1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);\n totalEmissiveRadiance += rimColor * pow(rimF, 2.6) * rimPower;');
    };
    m.customProgramCacheKey = () => 'rim' + (tint || 'g');
    return m;
  }
  // Car Fists: a crumpled car wrapped round each hand.
  function carFist(s) {
    const cf = new T.Group(); cf.visible = false;
    const black = mat(0x050505, { roughness: 0.3 });
    const crumpled = mesh(new T.DodecahedronGeometry(0.95, 1), mat(0xc0202a, { metalness: 0.65, roughness: 0.3 }), 0, 0, 0, cf);
    const cp = crumpled.geometry.attributes.position; for (let i = 0; i < cp.count; i++) cp.setXYZ(i, cp.getX(i) * rr(0.85, 1.1), cp.getY(i) * rr(0.85, 1.1), cp.getZ(i) * rr(0.85, 1.1));
    crumpled.geometry.computeVertexNormals(); crumpled.scale.set(1, 0.85, 1.1);
    mesh(box(0.55, 0.28, 1.0), mat(0x9ad8ff, { metalness: 0.3, roughness: 0.1 }), 0, 0.5, 0, cf);
    mesh(cyl(0.32, 0.32, 0.22, 12), black, 0.65 * s, -0.2, 0, cf).rotation.z = Math.PI / 2;
    mesh(cyl(0.12, 0.12, 0.24, 8), mat(0xcccccc, { metalness: 0.9, roughness: 0.2 }), 0.65 * s, -0.2, 0, cf).rotation.z = Math.PI / 2;
    return cf;
  }

  /* The creator's own Elephantman model (js/hero.js): one skinned mesh with a skeleton built in code.
     It keeps the same parts as the procedural model, so the game animates either one. */
  function heroModel() {
    const H = window.EM_HERO;
    const dec = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(dec(H.pos)), 3));
    g.setAttribute('normal', new T.BufferAttribute(new Int8Array(dec(H.nrm)), 3, true));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array(dec(H.uv)), 2));
    g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(dec(H.si)), 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(dec(H.sw)), 4, true));
    g.setIndex(new T.BufferAttribute(new Uint16Array(dec(H.idx)), 1));
    const tl = (src, srgb) => { const t = new T.TextureLoader().load(src); t.flipY = false; if (srgb) t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
    const mr = tl(H.mrMap);
    const material = withRim(new T.MeshStandardMaterial({ map: tl(H.map, true), normalMap: tl(H.normalMap), roughnessMap: mr, metalnessMap: mr, metalness: 0.15 }));
    const root = new T.Group();
    const mesh = new T.SkinnedMesh(g, material);
    mesh.castShadow = true; mesh.frustumCulled = false;
    root.add(mesh);
    const bones = [], by = {};
    H.bones.forEach(([name, parent, x, y, z]) => {
      const b = new T.Bone(); b.name = name;
      if (parent < 0) { b.position.set(x, y, z); mesh.add(b); }
      else { const p = H.bones[parent]; b.position.set(x - p[2], y - p[3], z - p[4]); bones[parent].add(b); }
      bones.push(b); by[name] = b;
    });
    root.updateMatrixWorld(true);
    mesh.bind(new T.Skeleton(bones));
    // the model stands with its arms out; the anchors bring them in to the game's resting pose
    by['anchor-1'].rotation.z = 0.42; by['anchor1'].rotation.z = -0.42;
    const arms = [], fists = [], carFists = [];
    [-1, 1].forEach(s => {
      arms.push({ sh: by['sh' + s], elbow: by['elbow' + s], side: s });
      const f = new T.Group(); fists.push(f); root.add(f);
      const cf = carFist(s); cf.scale.setScalar(0.85); by['hand' + s].add(cf); carFists.push(cf);
    });
    // Lifting pose: aim each arm so the hands meet under the held object (the model's A-pose needs this).
    const V = (n) => { const b = H.bones[H.bones.findIndex(q => q[0] === n)]; return new T.Vector3(b[2], b[3], b[4]); };
    const lift = [-1, 1].map(s => {
      const A = V('sh' + s), E = V('elbow' + s), Hd = V('hand' + s);
      const U0 = E.clone().sub(A), F0 = Hd.clone().sub(E), lu = U0.length(), lf = F0.length();
      U0.normalize(); F0.normalize();
      const hand = new T.Vector3(s * 0.95, 8.75, 0.75);                      // just under the held object
      const Ud = new T.Vector3(s * 0.5, 1, 0.12).normalize();                 // elbows out a little
      const El = A.clone().addScaledVector(Ud, lu), Fd = hand.clone().sub(El).normalize();
      const qu = new T.Quaternion().setFromUnitVectors(U0, Ud);
      const qf = new T.Quaternion().setFromUnitVectors(F0.clone().applyQuaternion(qu), Fd).multiply(qu);
      const qa = new T.Quaternion().setFromEuler(by['anchor' + s].rotation);
      return { sh: qa.clone().invert().multiply(qu), elbow: qu.clone().invert().multiply(qf), lf };
    });
    function liftPose(k) {
      arms.forEach((a, i) => { a.sh.quaternion.slerp(lift[i].sh, k); a.elbow.quaternion.slerp(lift[i].elbow, k); });
    }
    const ears = [new T.Group(), new T.Group()];
    const trunk = []; for (let k = 0; k < 9; k++) trunk.push(by['trunk' + k]);
    const held = new T.Group(); held.position.set(0, 9.5, 0.75); root.add(held);
    return {
      root, legs: [0, 1, 2, 3].map(i => by['leg' + i]), head: by.body, ears, trunk, trunkTip: trunk[8], torso: by.torso, hd: by.hd,
      arms, fists, carFists, held, body: by.body, tail: by.tail, rim: RIM,
      skinned: true, liftPose, legSwing: 0.55, trunkGain: [0.15, 0.3, 0.45, 0.6, 0.7, 0.8, 0.8, 0.8, 0.8]
    };
  }
  function elephantman() {
    if (window.EM_HERO) return heroModel();
    const root = new T.Group();
    const G = greenSkin(), H = hideSkin(false), HR = hideSkin(true);
    HR.map.repeat.set(2, 3); HR.bump.repeat.set(2, 3);
    const skin = withRim(new T.MeshPhysicalMaterial({ color: 0xd8dcc0, map: G.map, bumpMap: G.bump, bumpScale: 0.035, roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.55 }));
    const skinDark = withRim(new T.MeshPhysicalMaterial({ color: 0xa8c090, map: G.map, bumpMap: G.bump, bumpScale: 0.03, roughness: 0.55, clearcoat: 0.15 }));
    const lip = mat(0x3a5a1a, { roughness: 0.5 });
    const hide = withRim(new T.MeshStandardMaterial({ color: 0xb4aca4, map: H.map, bumpMap: H.bump, bumpScale: 0.09, roughness: 0.92 }), 0xffc890);
    const hideFold = withRim(new T.MeshStandardMaterial({ color: 0xa8a098, map: HR.map, bumpMap: HR.bump, bumpScale: 0.12, roughness: 0.95 }), 0xffc890);
    const hair = mat(0x0c0907, { roughness: 0.75, metalness: 0.1 });
    const white = mat(0xf4f0e8, { roughness: 0.25 });
    const ivory = new T.MeshPhysicalMaterial({ color: 0xeadfc2, roughness: 0.35, clearcoat: 0.5 });
    const nail = mat(0xd8cdb0, { roughness: 0.5 });
    const amber = mat(0xffa020, { emissive: 0xff7000, emissiveIntensity: 1.1, roughness: 0.15 });
    const black = mat(0x050505, { roughness: 0.3 });
    const iris = mat(0x3a2410, { roughness: 0.2 });
    const mouthIn = mat(0x2a0c0c, { roughness: 0.8 });
    const cloth = mat(0x8a1f55, { roughness: 0.85, side: T.DoubleSide });
    const clothDark = mat(0x5a1238, { roughness: 0.9, side: T.DoubleSide });
    const earIn = new T.MeshStandardMaterial({ map: earVeins(), roughness: 0.9, side: T.DoubleSide });
    const blob = (r, m, x, y, z, sx, sy, sz, p) => { const o = mesh(sph(r, 24, 18), m, x, y, z, p); o.scale.set(sx || 1, sy || 1, sz || 1); return o; };

    // ===== elephant body =====
    const body = blob(1.7, hide, 0, 3.0, -0.4, 1.15, 1.0, 1.55, root);
    blob(1.5, hide, 0, 3.05, -2.1, 1.1, 1.0, 0.9, root);
    blob(1.3, hide, 0, 3.55, 0.7, 1.15, 0.8, 1.0, root);      // shoulder hump
    blob(1.4, hide, 0, 2.45, -0.6, 1.05, 0.7, 1.45, root);    // sagging belly
    [-1, 1].forEach(s => blob(0.9, hide, s * 0.95, 3.1, 1.0, 0.7, 1.1, 1.0, root)); // shoulders
    const legs = [];
    [[-1.0, 0.95, 1], [1.0, 0.95, 1], [-1.0, -2.2, 0], [1.0, -2.2, 0]].forEach(([x, z, front]) => {
      const pivot = new T.Group(); pivot.position.set(x, 2.75, z); root.add(pivot);
      blob(0.85, hide, 0, 0, 0, 1, 1.1, 1, pivot);                                  // thigh
      mesh(cyl(0.66, 0.76, 1.3, 20), hideFold, 0, -0.75, 0, pivot);
      blob(0.68, hideFold, 0, -1.4, front ? 0.08 : -0.08, 1, 0.8, 1, pivot);        // knee
      mesh(cyl(0.64, 0.6, 1.1, 20), hideFold, 0, -1.95, 0, pivot);
      mesh(cyl(0.7, 0.8, 0.35, 20), hide, 0, -2.58, 0, pivot);                      // foot pad
      for (let k = -1.5; k <= 1.5; k++) { const n = mesh(sph(0.17, 10, 8), nail, k * 0.26, -2.6, 0.7, pivot); n.scale.set(1, 0.8, 0.55); }
      legs.push(pivot);
    });
    // tail
    const tail = new T.Group(); tail.position.set(0, 3.7, -3.4); root.add(tail);
    const tl = mesh(cyl(0.07, 0.15, 1.9, 8), hideFold, 0, -0.9, -0.22, tail); tl.rotation.x = 0.25;
    for (let k = 0; k < 7; k++) { const f = mesh(new T.ConeGeometry(0.07, 0.55, 4), hair, Math.cos(k) * 0.08, -2.0, -0.45 + Math.sin(k) * 0.08, tail); f.rotation.set(Math.PI + rr(-0.3, 0.3), 0, rr(-0.3, 0.3)); }

    // ===== elephant head =====
    const head = new T.Group(); head.position.set(0, 3.65, 2.05); root.add(head);
    blob(1.15, hide, 0, 0.05, 0, 1.0, 1.05, 0.95, head);
    [-1, 1].forEach(s => blob(0.55, hide, s * 0.38, 0.72, 0.25, 1, 0.85, 1, head));   // twin forehead domes
    blob(0.75, hide, 0, -0.35, 0.55, 1.15, 0.8, 0.9, head);                          // muzzle base
    [-1, 1].forEach(s => {
      blob(0.45, hide, s * 0.7, -0.1, 0.55, 0.8, 1, 0.9, head);                       // cheeks
      blob(0.16, amber, s * 0.63, 0.24, 0.9, 1, 0.8, 0.7, head);
      blob(0.075, black, s * 0.66, 0.24, 1.0, 1, 1.2, 0.6, head);
      const lid = mesh(new T.SphereGeometry(0.21, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), hide, s * 0.63, 0.27, 0.88, head);
      lid.rotation.set(0.5, 0, s * -0.45); lid.scale.set(1.1, 0.8, 1);
      const brow = mesh(box(0.6, 0.2, 0.35), hide, s * 0.58, 0.46, 0.86, head); brow.rotation.set(-0.25, 0, s * -0.4);
    });
    // ears
    const ears = [];
    [-1, 1].forEach(s => {
      const p = new T.Group(); p.position.set(s * 0.85, 0.3, -0.1); head.add(p);
      const shape = new T.Shape();
      shape.moveTo(0, 0.95);
      shape.bezierCurveTo(1.3, 1.45, 2.25, 0.7, 2.15, -0.35);
      shape.lineTo(1.95, -0.85); shape.lineTo(1.7, -0.7); shape.lineTo(1.45, -1.4); shape.lineTo(1.15, -1.15); shape.lineTo(0.85, -1.75); shape.lineTo(0.6, -1.45);
      shape.bezierCurveTo(0.3, -1.2, 0.1, -0.6, 0, -0.2);
      const eg = new T.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2, curveSegments: 16 });
      const ear = mesh(eg, hide, 0, 0, 0, p); ear.scale.x = s; ear.rotation.y = s > 0 ? -0.35 : 0.35;
      const sg = new T.ShapeGeometry(shape, 16);
      const inner = mesh(sg, earIn, 0, 0, 0, p);
      inner.scale.set(s * 0.82, 0.82, 1); inner.position.set(s * 0.16, -0.05, 0.2); inner.rotation.y = ear.rotation.y;
      ears.push(p);
    });
    // tusks: curved ivory
    [-1, 1].forEach(s => {
      const curve = new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(s * 0.15, -0.55, 0.45), new T.Vector3(s * 0.3, -0.75, 1.15), new T.Vector3(s * 0.32, -0.45, 1.75), new T.Vector3(s * 0.25, 0.05, 2.05)]);
      const tg = new T.TubeGeometry(curve, 24, 0.15, 10, false);
      // taper the tube toward the tip
      const pos = tg.attributes.position, pts = curve.getSpacedPoints(24), v = new T.Vector3();
      for (let i = 0; i < pos.count; i++) { const seg = Math.floor(i / 11); const c0 = pts[Math.min(seg, 24)], k = 1 - (seg / 24) * 0.75; v.fromBufferAttribute(pos, i).sub(c0).multiplyScalar(k).add(c0); pos.setXYZ(i, v.x, v.y, v.z); }
      tg.computeVertexNormals();
      mesh(tg, ivory, s * 0.52, -0.45, 0.6, head);
    });
    // trunk with folds, curling tip and nostrils
    const trunk = [];
    let parent = head;
    for (let k = 0; k < 9; k++) {
      const seg = new T.Group();
      seg.position.set(0, k === 0 ? -0.45 : -0.4, k === 0 ? 0.95 : 0.02);
      parent.add(seg);
      const r = 0.38 - k * 0.028;
      mesh(cyl(r * 0.9, r, 0.46, 16), hideFold, 0, -0.2, 0, seg);
      mesh(sph(r * 0.98, 14, 8), hideFold, 0, -0.43, 0, seg);
      trunk.push(seg); parent = seg;
    }
    const trunkTip = new T.Group(); trunkTip.position.set(0, -0.5, 0); parent.add(trunkTip);
    mesh(new T.TorusGeometry(0.14, 0.07, 8, 16), hide, 0, -0.48, 0, parent).rotation.x = Math.PI / 2;
    [-0.06, 0.06].forEach(x => mesh(sph(0.05, 8, 6), black, x, -0.52, 0, parent));

    // ===== torn magenta cloth =====
    mesh(cyl(1.15, 1.32, 0.55, 28), cloth, 0, 4.25, 0.1, root);
    for (let a = 0; a < 22; a++) {
      const ang = (a / 22) * Math.PI * 2, L = rr(0.5, 1.4);
      const strip = mesh(new T.PlaneGeometry(rr(0.25, 0.45), L, 1, 3), a % 3 ? cloth : clothDark, Math.sin(ang) * 1.32, 4.0 - L / 2, 0.1 + Math.cos(ang) * 1.27, root);
      strip.rotation.set(0.35 * Math.cos(ang) * 0 + 0.15, ang, rr(-0.2, 0.2));
      const pa = strip.geometry.attributes.position; for (let i = 0; i < pa.count; i++) if (pa.getY(i) < 0) pa.setX(i, pa.getX(i) * rr(0.2, 0.8)); // ragged
    }

    // ===== green upper body =====
    const torso = new T.Group(); torso.position.set(0, 4.35, 0.1); root.add(torso);
    const prof = [[0.0, -0.2], [0.98, -0.2], [1.05, 0.3], [1.2, 0.9], [1.42, 1.45], [1.45, 1.85], [1.15, 2.2], [0.55, 2.38], [0.0, 2.4]].map(([r, y]) => new T.Vector2(r, y));
    const trunkG = new T.LatheGeometry(prof, 32);
    const tor = mesh(trunkG, skin, 0, 0, 0, torso); tor.scale.set(1, 1, 0.72);
    [-1, 1].forEach(s => {
      blob(0.62, skin, s * 0.5, 1.55, 0.6, 1.05, 0.66, 0.5, torso);           // pecs
      blob(0.55, skin, s * 0.95, 0.95, 0.15, 0.6, 1.0, 0.75, torso);          // lats
      blob(0.62, skin, s * 0.62, 2.15, -0.05, 1.15, 0.5, 0.85, torso);        // traps
      for (let r = 0; r < 3; r++) blob(0.14, skinDark, s * 0.85, 0.75 + r * 0.25, 0.48, 0.8, 0.6, 0.5, torso); // serratus
      blob(0.42, skin, s * 0.75, 0.15, 0.32, 0.7, 1.0, 0.6, torso);           // obliques
    });
    for (let r = 0; r < 3; r++) [-1, 1].forEach(s => blob(0.21, skin, s * 0.24, 0.18 + r * 0.36, 0.66, 1, 0.78, 0.5, torso)); // six-pack
    mesh(box(0.05, 1.1, 0.05), skinDark, 0, 0.55, 0.75, torso);
    mesh(cyl(0.46, 0.55, 0.55, 18), skin, 0, 2.45, 0, torso);
    // head
    const hd = new T.Group(); hd.position.set(0, 3.0, 0.08); torso.add(hd);
    blob(0.55, skin, 0, 0.05, -0.02, 0.92, 1.08, 0.98, hd);                         // skull
    blob(0.42, skin, 0, -0.3, 0.14, 1.12, 0.62, 0.9, hd);                           // heavy jaw
    blob(0.22, skin, 0, -0.42, 0.35, 1.3, 0.7, 0.8, hd);                            // chin
    [-1, 1].forEach(s => {
      blob(0.16, skin, s * 0.3, -0.02, 0.4, 1, 0.8, 0.8, hd);                       // cheekbones
      blob(0.11, white, s * 0.19, 0.1, 0.45, 1.25, 0.75, 0.6, hd);
      blob(0.065, iris, s * 0.19, 0.1, 0.52, 1, 1, 0.6, hd);
      blob(0.03, black, s * 0.19, 0.1, 0.56, 1, 1, 0.5, hd);
      const brow = mesh(box(0.3, 0.09, 0.14), hair, s * 0.19, 0.22, 0.5, hd); brow.rotation.set(0.1, s * -0.15, s * 0.42);
      mesh(sph(0.11, 10, 8), skin, s * 0.54, 0.02, 0.0, hd).scale.set(0.5, 1, 0.8);  // ears
    });
    mesh(box(0.5, 0.1, 0.16), skin, 0, 0.18, 0.5, hd).rotation.x = 0.2;             // brow ridge
    const nose = mesh(new T.ConeGeometry(0.1, 0.25, 8), skin, 0, -0.03, 0.56, hd); nose.rotation.x = Math.PI / 2 + 0.3;
    blob(0.1, skin, 0, -0.12, 0.56, 1.4, 0.7, 0.9, hd);                             // nostrils
    mesh(box(0.46, 0.2, 0.1), mouthIn, 0, -0.3, 0.5, hd);                           // open snarl
    for (let k = -3; k <= 3; k++) { mesh(box(0.058, 0.08, 0.06), white, k * 0.062, -0.235, 0.54, hd); mesh(box(0.058, 0.07, 0.06), white, k * 0.062, -0.36, 0.53, hd); }
    mesh(box(0.5, 0.05, 0.12), lip, 0, -0.18, 0.52, hd); mesh(box(0.46, 0.05, 0.12), lip, 0, -0.415, 0.5, hd);
    // curly hair
    for (let i = 0; i < 70; i++) {
      const th = rr(0, Math.PI * 2), ph = rr(0, 1.2);
      if (Math.sin(th) > 0.55 && ph > 0.75) continue; // keep the forehead clear
      const x = Math.sin(ph) * Math.cos(th) * 0.55, y = 0.2 + Math.cos(ph) * 0.45, z = -0.04 + Math.sin(ph) * Math.sin(th) * 0.55;
      mesh(new T.IcosahedronGeometry(rr(0.09, 0.14), 0), hair, x, y, z, hd).rotation.set(rr(0, 3), rr(0, 3), 0);
    }
    // arms
    const arms = [];
    const fists = [];
    const carFists = [];
    [-1, 1].forEach(s => {
      const sh = new T.Group(); sh.position.set(s * 1.5, 1.85, 0); torso.add(sh);
      blob(0.72, skin, s * 0.05, 0, 0, 1.0, 0.9, 0.95, sh);                          // deltoid
      mesh(cyl(0.48, 0.4, 1.2, 18), skin, 0, -0.75, 0, sh);
      blob(0.42, skin, 0, -0.68, 0.2, 0.9, 1.15, 0.85, sh);                          // bicep
      blob(0.4, skinDark, 0, -0.65, -0.2, 0.85, 1.2, 0.8, sh);                       // tricep
      const elbow = new T.Group(); elbow.position.set(0, -1.38, 0); sh.add(elbow);
      blob(0.38, skin, 0, 0, 0, 1, 0.9, 1, elbow);
      mesh(cyl(0.46, 0.33, 1.1, 18), skin, 0, -0.6, 0, elbow);                       // forearm
      blob(0.36, skin, 0, -0.35, 0.1, 1.1, 1.0, 1.0, elbow);
      const fist = new T.Group(); fist.position.set(0, -1.28, 0); elbow.add(fist);
      blob(0.48, skinDark, 0, 0, 0, 1.05, 0.88, 1.05, fist);
      for (let k = 0; k < 4; k++) blob(0.13, skin, (k - 1.5) * 0.2, -0.3, 0.32, 1, 0.9, 1, fist);   // knuckles
      blob(0.16, skin, s * -0.38, -0.05, 0.25, 0.8, 1.2, 0.9, fist);                 // thumb
      const cf = carFist(s); cf.position.set(0, -1.28, 0); elbow.add(cf);
      arms.push({ sh, elbow, side: s }); fists.push(fist); carFists.push(cf);
    });

    const held = new T.Group(); held.position.set(0, 9.2, 0.6); root.add(held);
    return { root, legs, head, ears, trunk, trunkTip, torso, hd, arms, fists, carFists, held, body, tail, rim: RIM };
  }

  /* ---------------- civilians ---------------- */
  const SHIRTS = [0xe84a3a, 0x3a7ae8, 0xf0c030, 0x40b060, 0xf08ac0, 0xffffff, 0x8a5ad8, 0x30c0c8, 0xff8a30];
  const SKINS = [0xf2d0b0, 0xd8a880, 0xa87850, 0x7a5030, 0x5a3a22];
  const HAIRS = [0x1a1208, 0x4a2a10, 0xd8b060, 0x8a3a10, 0x2a2a2a];
  const civGeo = { body: new T.CapsuleGeometry(0.42, 0.7, 4, 8), head: new T.SphereGeometry(0.34, 12, 10), limb: new T.CapsuleGeometry(0.15, 0.7, 3, 6), hair: new T.SphereGeometry(0.36, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2) };
  function civilian() {
    const g = new T.Group();
    const shirt = mat(SHIRTS[(Math.random() * SHIRTS.length) | 0], { roughness: 0.8 });
    const pants = mat([0x2a3a6a, 0x3a3a3a, 0x6a5a40, 0x1a1a2a][(Math.random() * 4) | 0], { roughness: 0.85 });
    const skinM = mat(SKINS[(Math.random() * SKINS.length) | 0], { roughness: 0.7 });
    const legs = [], arms = [];
    [-1, 1].forEach(s => { const p = new T.Group(); p.position.set(s * 0.2, 1.05, 0); g.add(p); const l = new T.Mesh(civGeo.limb, pants); l.position.y = -0.5; p.add(l); legs.push(p); });
    const b = new T.Mesh(civGeo.body, shirt); b.position.y = 1.65; g.add(b);
    const h = new T.Mesh(civGeo.head, skinM); h.position.y = 2.55; g.add(h);
    const hr = new T.Mesh(civGeo.hair, mat(HAIRS[(Math.random() * HAIRS.length) | 0], { roughness: 0.9 })); hr.position.y = 2.6; g.add(hr);
    [-1, 1].forEach(s => { const p = new T.Group(); p.position.set(s * 0.55, 2.05, 0); g.add(p); const a = new T.Mesh(civGeo.limb, shirt); a.position.y = -0.45; p.add(a); arms.push(p); });
    return { g, legs, arms };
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

  return { mat, elephantman, civilian, car, tank, heli, trooper, mech, pickup };
})();

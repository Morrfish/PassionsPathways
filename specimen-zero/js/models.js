// Specimen Zero — procedural low-poly models.
// Every creature is built from simple shapes, merged into one vertex-coloured
// mesh (plus separate pivots for legs, wings, arms and rotors so they can move).
(function () {
  const PI = Math.PI;
  const toNI = g => (g.index ? g.toNonIndexed() : g);
  const BASE = {
    box: toNI(new THREE.BoxGeometry(1, 1, 1)),
    sph: toNI(new THREE.SphereGeometry(0.5, 10, 7)),
    ico: toNI(new THREE.IcosahedronGeometry(0.5, 0)),
    ico1: toNI(new THREE.IcosahedronGeometry(0.5, 1)),
    cyl: toNI(new THREE.CylinderGeometry(0.5, 0.5, 1, 8)),
    cyl4: toNI(new THREE.CylinderGeometry(0.5, 0.5, 1, 4)),
    cone: toNI(new THREE.ConeGeometry(0.5, 1, 8)),
    cone4: toNI(new THREE.ConeGeometry(0.5, 1, 4)),
    hemi: toNI(new THREE.SphereGeometry(0.5, 10, 5, 0, PI * 2, 0, PI / 2)),
    tcyl: toNI(new THREE.CylinderGeometry(0.3, 0.5, 1, 8)), // tapered
  };
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();

  class Parts {
    constructor() { this.list = []; }
    add(kind, color, pos, scl, rot) {
      const g = BASE[kind].clone();
      _p.set(pos[0], pos[1], pos[2]);
      if (typeof scl === 'number') _s.set(scl, scl, scl); else _s.set(scl[0], scl[1], scl[2]);
      _e.set(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0);
      _q.setFromEuler(_e);
      _m.compose(_p, _q, _s);
      g.applyMatrix4(_m);
      this.list.push({ g, color });
      return this;
    }
  }

  function merge(list) {
    let n = 0;
    for (const it of list) n += it.g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
    let hasUV = list.length && list.every(it => it.g.attributes.uv);
    const uv = hasUV ? new Float32Array(n * 2) : null;
    let o = 0;
    for (const it of list) {
      const a = it.g.attributes, c = it.g.attributes.position.count;
      pos.set(a.position.array, o * 3);
      nor.set(a.normal.array, o * 3);
      if (uv) uv.set(a.uv.array, o * 2);
      _c.set(it.color);
      for (let i = 0; i < c; i++) { col[(o + i) * 3] = _c.r; col[(o + i) * 3 + 1] = _c.g; col[(o + i) * 3 + 2] = _c.b; }
      o += c;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (uv) g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.computeBoundingSphere();
    return g;
  }

  // Build a "spec": normalised geometry (largest dimension = 1, base at y=0)
  function makeSpec(buildFn) {
    const root = new Parts(); const limbs = [];
    const L = (pivot, type, phase, amp) => {
      const p = new Parts();
      limbs.push({ p, pivot: new THREE.Vector3(pivot[0], pivot[1], pivot[2]), type, phase: phase || 0, amp: amp == null ? 0.6 : amp });
      return p;
    };
    buildFn(root, L);
    const box = new THREE.Box3(), tmp = new THREE.Box3();
    for (const it of root.list) { it.g.computeBoundingBox(); box.union(it.g.boundingBox); }
    for (const l of limbs) for (const it of l.p.list) { it.g.computeBoundingBox(); tmp.copy(it.g.boundingBox).translate(l.pivot); box.union(tmp); }
    const size = box.getSize(new THREE.Vector3());
    const k = 1 / Math.max(size.x, size.y, size.z);
    const off = new THREE.Vector3(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
    for (const it of root.list) { it.g.translate(off.x, off.y, off.z); it.g.scale(k, k, k); }
    const body = merge(root.list);
    const ls = limbs.map(l => {
      for (const it of l.p.list) it.g.scale(k, k, k);
      return { geo: merge(l.p.list), pivot: l.pivot.clone().add(off).multiplyScalar(k), type: l.type, phase: l.phase, amp: l.amp };
    });
    return { body, limbs: ls, dims: size.multiplyScalar(k) };
  }

  function instantiate(spec, mat, shadow) {
    const g = new THREE.Group();
    const b = new THREE.Mesh(spec.body, mat); b.castShadow = !!shadow; g.add(b);
    const limbs = spec.limbs.map(l => {
      const piv = new THREE.Group(); piv.position.copy(l.pivot);
      const m = new THREE.Mesh(l.geo, mat); m.castShadow = !!shadow; piv.add(m); g.add(piv);
      return { o: piv, type: l.type, phase: l.phase, amp: l.amp };
    });
    return { g, limbs };
  }

  // ------------------------------------------------------------------ builders
  const BLD = {};

  BLD.bug = c => (R, L) => {
    const lg = c.long || 1;
    R.add('sph', c.body, [0, 0.3, -0.33 * lg], [0.44, 0.38, 0.7 * lg]);
    R.add('sph', c.body2 || c.body, [0, 0.32, 0.05], [0.36, 0.34, 0.36]);
    R.add('sph', c.head || c.body, [0, 0.34, 0.3], [0.28, 0.28, 0.28]);
    if (c.eye) { for (const s of [-1, 1]) R.add('sph', c.eye, [s * 0.12, 0.38, 0.36], [0.17, 0.2, 0.17]); }
    if (c.ant) for (const s of [-1, 1]) R.add('box', c.legc || 0x222222, [s * 0.07, 0.5, 0.5], [0.02, 0.02, 0.32], [-0.7, s * 0.3, 0]);
    if (c.stripes) for (let i = 0; i < 3; i++) R.add('sph', c.stripes, [0, 0.3, -0.18 - i * 0.16 * lg], [0.45, 0.39, 0.06]);
    const lc = c.legc || 0x222222;
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      const leg = L([s * 0.14, 0.3, 0.16 - i * 0.15], 'bugleg', i * 2 + (s > 0 ? 0 : 3), 0.5);
      leg.add('box', lc, [s * 0.2, -0.12, 0], [0.42, 0.035, 0.035], [0, 0, s * -0.65]);
    }
    if (c.wings) for (const s of [-1, 1]) {
      const w = L([s * 0.08, 0.48, 0.05], 'wing', s);
      w.add('sph', c.wing || 0xdde8f0, [s * 0.3, 0, -0.28], [0.42, 0.03, 0.75], [0, s * 0.35, 0]);
    }
  };

  BLD.ant = c => (R, L) => {
    R.add('sph', c.body, [0, 0.25, -0.35], [0.32, 0.3, 0.42]);
    R.add('sph', c.body, [0, 0.24, 0], [0.18, 0.18, 0.28]);
    R.add('sph', c.body, [0, 0.27, 0.3], [0.26, 0.24, 0.26]);
    for (const s of [-1, 1]) R.add('box', c.body, [s * 0.07, 0.42, 0.45], [0.02, 0.02, 0.3], [-0.6, s * 0.4, 0]);
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      const leg = L([s * 0.08, 0.24, 0.1 - i * 0.1], 'bugleg', i * 2 + (s > 0 ? 0 : 3), 0.6);
      leg.add('box', c.body, [s * 0.18, -0.1, 0], [0.38, 0.03, 0.03], [0, 0, s * -0.6]);
    }
  };

  BLD.spider = c => (R, L) => {
    R.add('sph', c.body, [0, 0.35, -0.3], [0.55, 0.45, 0.6]);
    R.add('sph', c.body2 || c.body, [0, 0.28, 0.12], [0.34, 0.26, 0.38]);
    if (c.mark) R.add('sph', c.mark, [0, 0.55, -0.3], [0.18, 0.06, 0.25]);
    for (const s of [-1, 1]) R.add('sph', 0xcc2222, [s * 0.06, 0.36, 0.3], 0.07);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
      const leg = L([s * 0.12, 0.3, 0.2 - i * 0.09], 'bugleg', i * 2 + (s > 0 ? 0 : 3), 0.45);
      const a = (i - 1.5) * 0.45;
      leg.add('box', c.body, [s * 0.22, 0.05, 0.22 * Math.sin(a)], [0.46, 0.04, 0.04], [0, -s * a, s * 0.45]);
      leg.add('box', c.body, [s * 0.46, -0.13, 0.46 * Math.sin(a)], [0.36, 0.035, 0.035], [0, -s * a, s * -0.9]);
    }
  };

  BLD.beetle = c => (R, L) => {
    R.add('hemi', c.shell, [0, 0.12, -0.1], [0.75, 0.6, 0.95]);
    R.add('sph', c.body || 0x111111, [0, 0.13, -0.1], [0.72, 0.15, 0.92]);
    R.add('sph', c.head || 0x111111, [0, 0.2, 0.42], [0.36, 0.28, 0.28]);
    if (c.spots) for (const [x, z] of [[0.18, 0], [-0.18, 0], [0.22, -0.3], [-0.22, -0.3], [0.1, 0.2], [-0.1, 0.2]]) R.add('sph', 0x111111, [x, 0.37, z - 0.1], [0.12, 0.08, 0.12]);
    if (c.line) R.add('box', 0x111111, [0, 0.4, -0.1], [0.02, 0.06, 0.9]);
    if (c.horn) R.add('cone', c.head || 0x111111, [0, 0.35, 0.6], [0.08, 0.4, 0.08], [0.8, 0, 0]);
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      const leg = L([s * 0.25, 0.15, 0.15 - i * 0.2], 'bugleg', i * 2 + (s > 0 ? 0 : 3), 0.5);
      leg.add('box', 0x111111, [s * 0.15, -0.06, 0], [0.32, 0.04, 0.04], [0, 0, s * -0.5]);
    }
  };

  BLD.cricket = c => (R, L) => {
    R.add('sph', c.body, [0, 0.3, -0.15], [0.3, 0.3, 1]);
    R.add('sph', c.body, [0, 0.36, 0.4], [0.25, 0.28, 0.25]);
    for (const s of [-1, 1]) R.add('box', c.body, [s * 0.06, 0.55, 0.65], [0.015, 0.015, 0.6], [-0.4, s * 0.3, 0]);
    for (const s of [-1, 1]) {
      R.add('box', c.legc || c.body, [s * 0.2, 0.45, -0.25], [0.08, 0.1, 0.6], [0.5, 0, 0]);
      R.add('box', c.legc || c.body, [s * 0.22, 0.2, -0.45], [0.04, 0.04, 0.5], [-0.7, 0, 0]);
      for (let i = 0; i < 2; i++) { const leg = L([s * 0.1, 0.3, 0.2 - i * 0.15], 'bugleg', i + (s > 0 ? 0 : 2)); leg.add('box', c.body, [s * 0.15, -0.12, 0], [0.32, 0.03, 0.03], [0, 0, s * -0.8]); }
    }
  };

  BLD.quad = c => (R, L) => {
    const [w, h, l] = c.body; const lg = c.leg; const by = lg + h * 0.4;
    R.add('sph', c.col, [0, by, 0], [w, h, l]);
    if (c.belly) R.add('sph', c.belly, [0, by - h * 0.12, 0.02], [w * 0.86, h * 0.82, l * 0.82]);
    if (c.spots) for (let i = 0; i < 10; i++) { const a = i * 2.4, z = ((i * 37) % 10) / 10 - 0.5; R.add('sph', c.spots, [Math.cos(a) * w * 0.42, by + Math.abs(Math.sin(a)) * h * 0.38, z * l * 0.75], [w * 0.14, h * 0.12, w * 0.14]); }
    if (c.stripes) for (let i = 0; i < 5; i++) R.add('sph', c.stripes, [0, by + h * 0.05, (i / 4 - 0.5) * l * 0.7], [w * 1.02, h * 0.95, l * 0.05]);
    const hs = c.head, nk = c.neck || 0;
    const hz = l * 0.45 + hs * 0.25 + nk * 0.4, hy = by + h * 0.3 + nk;
    if (nk) R.add('cyl', c.col, [0, by + h * 0.2 + nk / 2, l * 0.42 + nk * 0.2], [w * 0.4, nk + h * 0.4, w * 0.4], [0.4, 0, 0]);
    if (c.mane) R.add('sph', c.mane, [0, hy, hz - hs * 0.2], [hs * 1.6, hs * 1.5, hs * 1.1]);
    R.add('sph', c.col, [0, hy, hz], [hs, hs * 0.9, hs]);
    const sn = c.snout || 0;
    if (sn) R.add('sph', c.snoutc || c.col, [0, hy - hs * 0.15, hz + hs * 0.42], [hs * 0.55, hs * 0.45, sn]);
    R.add('sph', 0x111111, [0, hy - hs * 0.1, hz + hs * 0.42 + sn * 0.48], [hs * 0.18, hs * 0.14, hs * 0.12]);
    for (const s of [-1, 1]) {
      R.add('sph', 0x111111, [s * hs * 0.3, hy + hs * 0.15, hz + hs * 0.38], hs * 0.15);
      if (c.mask) R.add('sph', c.mask, [s * hs * 0.3, hy + hs * 0.13, hz + hs * 0.34], [hs * 0.34, hs * 0.22, hs * 0.18]);
      if (c.ears === 'round') R.add('sph', c.earc || c.col, [s * hs * 0.38, hy + hs * 0.45, hz - hs * 0.05], [hs * 0.38, hs * 0.38, hs * 0.12]);
      if (c.ears === 'point') R.add('cone4', c.earc || c.col, [s * hs * 0.3, hy + hs * 0.6, hz - hs * 0.05], [hs * 0.32, hs * 0.5, hs * 0.16]);
      if (c.ears === 'floppy') R.add('sph', c.earc || c.col, [s * hs * 0.5, hy - hs * 0.05, hz - hs * 0.1], [hs * 0.16, hs * 0.65, hs * 0.38]);
      if (c.ears === 'big') R.add('sph', c.earc || c.col, [s * hs * 0.7, hy + hs * 0.1, hz - hs * 0.2], [hs * 0.15, hs * 1.1, hs * 0.9]);
      if (c.tusks) R.add('cone', 0xf4ecd4, [s * hs * 0.3, hy - hs * 0.55, hz + hs * 0.75], [hs * 0.14, hs * 1.4, hs * 0.14], [1.9, 0, 0]);
    }
    if (c.trunk) { R.add('tcyl', c.col, [0, hy - hs * 0.7, hz + hs * 0.55], [hs * 0.3, hs * 1.3, hs * 0.3], [0.25, 0, 0]); }
    if (c.horn) R.add('cone', 0xe8e0cc, [0, hy + hs * 0.1, hz + hs * 0.75], [hs * 0.2, hs * 0.6, hs * 0.2], [0.5, 0, 0]);
    if (c.tail) {
      const tl = c.tailLen || l * 0.6;
      const t = L([0, by + h * 0.15, -l * 0.46], 'tail', 0, 0.35);
      const up = c.tailUp == null ? 0.5 : c.tailUp;
      const dy = Math.sin(up), dz = -Math.cos(up);
      const tw = c.tail === 'bushy' ? w * 0.38 : w * 0.1;
      t.add(c.tail === 'bushy' ? 'sph' : 'cyl', c.tailc || c.col, [0, dy * tl / 2, dz * tl / 2], c.tail === 'bushy' ? [tw, tl * 1.05, tw] : [tw, tl, tw], [-PI / 2 + up, 0, 0]);
      if (c.tail === 'ringed') for (let i = 1; i < 4; i++) t.add('cyl', 0x222222, [0, dy * tl * i / 4, dz * tl * i / 4], [w * 0.12, tl * 0.08, w * 0.12], [-PI / 2 + up, 0, 0]);
    }
    const lw = c.legw || w * 0.22;
    for (const [sx, sz, ph] of [[1, 1, 0], [-1, 1, PI], [1, -1, PI], [-1, -1, 0]]) {
      const leg = L([sx * w * 0.3, lg + h * 0.05, sz * l * 0.3], 'leg', ph, 0.55);
      leg.add('cyl', c.legc || c.col, [0, -(lg + h * 0.05) / 2, 0], [lw, lg + h * 0.05, lw]);
      leg.add('sph', c.paw || c.legc || c.col, [0, -(lg + h * 0.05) + lw * 0.25, lw * 0.15], [lw * 1.1, lw * 0.6, lw * 1.4]);
    }
  };

  BLD.bird = c => (R, L) => {
    R.add('sph', c.col, [0, 0.45, 0], [0.42, 0.42, 0.72]);
    if (c.belly) R.add('sph', c.belly, [0, 0.4, 0.06], [0.36, 0.36, 0.6]);
    R.add('sph', c.head || c.col, [0, 0.74, 0.32], 0.32);
    R.add('cone', c.beak || 0xe8a33a, [0, 0.72, c.bigBeak ? 0.72 : 0.54], c.bigBeak ? [0.22, 0.6, 0.26] : [0.1, 0.24, 0.1], [PI / 2, 0, 0]);
    for (const s of [-1, 1]) R.add('sph', 0x111111, [s * 0.12, 0.8, 0.43], 0.07);
    R.add('box', c.tailc || c.col, [0, 0.5, -0.46], [0.26, 0.05, 0.4], [-0.35, 0, 0]);
    for (const s of [-1, 1]) {
      const leg = L([s * 0.1, 0.27, 0], 'leg', s > 0 ? 0 : PI, 0.5);
      leg.add('cyl', 0xd08a3a, [0, -0.13, 0], [0.04, 0.27, 0.04]);
      const wing = L([s * 0.2, 0.55, 0], 'wing', s, 0.9);
      wing.add('sph', c.wing || c.col, [s * 0.3, 0, -0.06], [0.62, 0.06, 0.42]);
    }
  };

  BLD.frog = c => (R, L) => {
    R.add('sph', c.col, [0, 0.32, 0], [0.75, 0.48, 0.85]);
    R.add('sph', c.belly || c.col, [0, 0.26, 0.15], [0.62, 0.32, 0.62]);
    for (const s of [-1, 1]) {
      R.add('sph', c.col, [s * 0.2, 0.55, 0.25], 0.24);
      R.add('sph', c.eye || 0xffcc22, [s * 0.22, 0.6, 0.32], 0.16);
      R.add('sph', 0x111111, [s * 0.23, 0.61, 0.38], 0.08);
      R.add('sph', c.col, [s * 0.38, 0.18, -0.3], [0.25, 0.22, 0.45]);
      R.add('box', c.col, [s * 0.45, 0.06, -0.15], [0.16, 0.05, 0.45]);
      const leg = L([s * 0.25, 0.25, 0.3], 'leg', s > 0 ? 0 : PI, 0.4);
      leg.add('cyl', c.col, [0, -0.12, 0.04], [0.08, 0.26, 0.08]);
    }
    if (c.spots) for (let i = 0; i < 6; i++) R.add('sph', c.spots, [Math.sin(i * 2.1) * 0.22, 0.52, Math.cos(i * 1.7) * 0.25 - 0.1], [0.12, 0.05, 0.12]);
  };

  BLD.lizard = c => (R, L) => {
    const sn = c.snout || 0.2;
    R.add('sph', c.col, [0, 0.12, 0], [0.22, 0.13, 0.55]);
    R.add('sph', c.col, [0, 0.13, 0.3 + sn * 0.2], [0.17, 0.11, 0.18 + sn]);
    if (c.belly) R.add('sph', c.belly, [0, 0.09, 0], [0.19, 0.08, 0.5]);
    R.add('cone', c.col, [0, 0.1, -0.6], [0.14, 0.75, 0.1], [-PI / 2, 0, 0]);
    for (const s of [-1, 1]) R.add('sph', c.eye || 0xffd23a, [s * 0.07, 0.19, 0.32 + sn * 0.1], 0.05);
    if (c.ridges) for (let i = 0; i < 7; i++) R.add('cone4', c.ridges, [0, 0.21 - i * 0.005, 0.25 - i * 0.12], [0.06, 0.07, 0.06]);
    for (const [sx, sz, ph] of [[1, 1, 0], [-1, 1, PI], [1, -1, PI], [-1, -1, 0]]) {
      const leg = L([sx * 0.1, 0.1, sz * 0.18], 'bugleg', ph, 0.6);
      leg.add('box', c.col, [sx * 0.1, -0.05, 0], [0.2, 0.05, 0.05], [0, 0, sx * -0.5]);
      leg.add('sph', c.col, [sx * 0.2, -0.09, 0.02], [0.08, 0.03, 0.08]);
    }
  };

  BLD.snake = c => (R) => {
    const N = 16;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1); const r = 0.075 * (1 - t * 0.7) + 0.02;
      R.add('sph', i % 3 === 0 && c.band ? c.band : c.col, [Math.sin(t * 7) * 0.12, r, 0.45 - t], [r * 2.1, r * 1.6, 0.14]);
    }
    R.add('sph', c.col, [0, 0.07, 0.52], [0.17, 0.11, 0.2]);
    for (const s of [-1, 1]) R.add('sph', 0xffcc00, [s * 0.06, 0.11, 0.58], 0.04);
    R.add('box', 0xdd2222, [0, 0.06, 0.66], [0.02, 0.01, 0.1]);
  };

  BLD.ape = c => (R, L) => {
    const s = c.stocky || 1;
    R.add('sph', c.col, [0, 0.6, 0], [0.5 * s, 0.62, 0.42 * s], [0.45, 0, 0]);
    if (c.chest) R.add('sph', c.chest, [0, 0.58, 0.12], [0.36 * s, 0.45, 0.25], [0.45, 0, 0]);
    R.add('sph', c.col, [0, 0.95, 0.24], 0.32);
    R.add('sph', c.face || c.col, [0, 0.92, 0.36], [0.24, 0.22, 0.14]);
    for (const k of [-1, 1]) { R.add('sph', 0x111111, [k * 0.07, 0.97, 0.42], 0.045); if (c.ears) R.add('sph', c.face || c.col, [k * 0.17, 0.97, 0.22], [0.06, 0.12, 0.1]); }
    if (c.tail) { const t = L([0, 0.45, -0.22], 'tail', 0, 0.4); t.add('cyl', c.col, [0, 0.2, -0.3], [0.04, 0.7, 0.04], [-1, 0, 0]); }
    for (const k of [-1, 1]) {
      const arm = L([k * 0.28 * s, 0.85, 0.12], 'leg', k > 0 ? PI : 0, 0.5);
      arm.add('cyl', c.col, [0, -0.38, 0.08], [0.12 * s, 0.82, 0.12 * s], [0.2, 0, 0]);
      const leg = L([k * 0.15, 0.36, -0.12], 'leg', k > 0 ? 0 : PI, 0.5);
      leg.add('cyl', c.col, [0, -0.18, 0], [0.13 * s, 0.36, 0.13 * s]);
    }
  };

  BLD.human = c => (R, L) => {
    const kid = c.kid ? 1.25 : 1; // bigger head ratio for kids
    const skin = c.skin || 0xe0ac7e;
    R.add('box', c.shirt, [0, 1.18, 0], [0.42, 0.6, 0.24]);
    if (c.coat) R.add('box', c.coat, [0, 1.0, 0], [0.46, 0.85, 0.27]);
    if (c.vest) R.add('box', c.vest, [0, 1.22, 0.02], [0.44, 0.4, 0.25]);
    R.add('cyl', skin, [0, 1.52, 0], [0.1, 0.1, 0.1]);
    R.add('sph', skin, [0, 1.65, 0], [0.24 * kid, 0.27 * kid, 0.25 * kid]);
    R.add('sph', c.hair || 0x3a2414, [0, 1.71 + 0.02 * kid, -0.02], [0.26 * kid, 0.2 * kid, 0.26 * kid]);
    for (const s of [-1, 1]) R.add('sph', 0x111111, [s * 0.06, 1.66, 0.12 * kid], 0.035);
    if (c.hat) { R.add('cyl', c.hat, [0, 1.81, 0], [0.27, 0.1, 0.27]); R.add('box', c.hat, [0, 1.77, 0.12], [0.24, 0.02, 0.14]); }
    if (c.badge) R.add('box', c.badge, [0.1, 1.3, 0.13], [0.06, 0.06, 0.02]);
    for (const s of [-1, 1]) {
      const leg = L([s * 0.11, 0.88, 0], 'leg', s > 0 ? 0 : PI, 0.6);
      leg.add('box', c.pants, [0, -0.42, 0], [0.16, 0.84, 0.18]);
      leg.add('box', c.shoes || 0x222222, [0, -0.84, 0.05], [0.16, 0.08, 0.26]);
      const arm = L([s * 0.27, 1.44, 0], 'leg', s > 0 ? PI : 0, 0.5);
      arm.add('box', c.sleeve || c.shirt, [0, -0.25, 0], [0.12, 0.5, 0.13]);
      arm.add('box', skin, [0, -0.56, 0], [0.1, 0.14, 0.1]);
    }
  };

  BLD.car = c => (R, L) => {
    const big = c.long || 4.4;
    R.add('box', c.col, [0, 0.62, 0], [1.85, 0.62, big]);
    R.add('box', c.top || c.col, [0, 1.15, -0.2], [1.6, 0.48, big * 0.5]);
    R.add('box', 0x2a3a4a, [0, 1.15, -0.2], [1.62, 0.34, big * 0.46]);
    R.add('box', 0x2a3a4a, [0, 1.12, -0.2], [1.5, 0.36, big * 0.52]);
    for (const s of [-1, 1]) { R.add('box', 0xfff3b0, [s * 0.65, 0.68, big / 2], [0.3, 0.15, 0.04]); R.add('box', 0xcc2222, [s * 0.65, 0.68, -big / 2], [0.3, 0.12, 0.04]); }
    if (c.sign) R.add('box', 0xffe14a, [0, 1.5, -0.2], [0.5, 0.18, 0.25]);
    if (c.siren) { R.add('box', 0x2244ff, [-0.25, 1.45, -0.2], [0.4, 0.14, 0.25]); R.add('box', 0xff2222, [0.25, 1.45, -0.2], [0.4, 0.14, 0.25]); }
    for (const [x, z] of [[0.92, big * 0.32], [-0.92, big * 0.32], [0.92, -big * 0.32], [-0.92, -big * 0.32]]) R.add('cyl', 0x161616, [x, 0.36, z], [0.72, 0.28, 0.72], [0, 0, PI / 2]);
  };

  BLD.bus = c => (R) => {
    R.add('box', c.col, [0, 1.75, 0], [2.5, 2.6, 12]);
    R.add('box', 0x2a3a4a, [0, 2.2, 0.2], [2.54, 0.9, 10.5]);
    R.add('box', 0x2a3a4a, [0, 1.9, 6.0], [2.2, 1.6, 0.06]);
    R.add('box', c.stripe || 0xffffff, [0, 1.15, 0], [2.54, 0.25, 12.02]);
    for (const z of [4, -4]) for (const x of [1.2, -1.2]) R.add('cyl', 0x161616, [x, 0.5, z], [1, 0.35, 1], [0, 0, PI / 2]);
  };

  BLD.truck = c => (R) => {
    R.add('box', c.col, [0, 1.6, 2.6], [2.4, 2.2, 2.2]);
    R.add('box', 0x2a3a4a, [0, 2.1, 3.72], [2.1, 0.9, 0.06]);
    R.add('box', c.box || 0xeeeeee, [0, 2.1, -1.4], [2.5, 3.0, 6]);
    if (c.logo) R.add('box', c.logo, [1.26, 2.1, -1.4], [0.02, 1.2, 3]);
    for (const z of [2.6, -0.5, -3]) for (const x of [1.15, -1.15]) R.add('cyl', 0x161616, [x, 0.5, z], [1, 0.35, 1], [0, 0, PI / 2]);
  };

  BLD.tank = c => (R, L) => {
    R.add('box', c.col, [0, 0.9, 0], [3.2, 0.9, 6.5]);
    for (const s of [-1, 1]) R.add('box', 0x2a2a22, [s * 1.6, 0.55, 0], [0.7, 1.1, 6.8]);
    const tur = L([0, 1.35, -0.3], 'turret', 0, 0.6);
    tur.add('box', c.col, [0, 0.35, 0], [2.2, 0.7, 2.6]);
    tur.add('cyl', c.col, [0, 0.4, 2.6], [0.28, 3.5, 0.28], [PI / 2, 0, 0]);
  };

  BLD.heli = c => (R, L) => {
    R.add('sph', c.col, [0, 1.6, 0.6], [2.4, 2.2, 4]);
    R.add('sph', 0x2a3a4a, [0, 1.85, 1.9], [1.8, 1.3, 1.4]);
    R.add('cyl', c.col, [0, 1.9, -3.4], [0.5, 5, 0.5], [PI / 2, 0, 0]);
    R.add('box', c.col, [0, 2.6, -5.6], [0.15, 1.4, 0.8]);
    for (const s of [-1, 1]) { R.add('box', 0x333333, [s * 1, 0.15, 0.6], [0.15, 0.15, 3.6]); R.add('box', 0x333333, [s * 0.9, 0.5, 0.6], [0.08, 0.7, 0.08]); }
    const rot = L([0, 3.0, 0.6], 'rotor', 0, 1);
    rot.add('cyl', 0x333333, [0, -0.2, 0], [0.2, 0.4, 0.2]);
    rot.add('box', 0x222222, [0, 0, 0], [10, 0.08, 0.4]);
    rot.add('box', 0x222222, [0, 0, 0], [0.4, 0.08, 10]);
  };

  BLD.tree = c => (R) => {
    R.add('cyl', c.trunk || 0x6b4426, [0, 1.6, 0], [0.5, 3.2, 0.5]);
    R.add('ico1', c.leaf || 0x3e8a3a, [0, 4.0, 0], [3.2, 2.8, 3.2]);
    R.add('ico1', c.leaf2 || 0x4c9e42, [0.7, 4.9, 0.3], [2.2, 2.0, 2.2]);
    R.add('ico1', c.leaf || 0x3e8a3a, [-0.6, 4.6, -0.6], [2.0, 1.8, 2.0]);
  };

  BLD.house = c => (R) => {
    R.add('box', c.col, [0, 2.5, 0], [8, 5, 8]);
    R.add('cone4', c.roof || 0x8a3a2a, [0, 6.5, 0], [12, 3, 12], [0, PI / 4, 0]);
    R.add('box', 0x5a3a22, [0, 1.2, 4.02], [1.4, 2.4, 0.1]);
    for (const x of [-2.5, 2.5]) for (const y of [1.6, 3.6]) R.add('box', 0x9bd0ff, [x, y, 4.02], [1.4, 1.1, 0.1]);
  };

  BLD.tower = c => (R) => {
    R.add('tcyl', 0xb8c4d0, [0, 20, 0], [14, 40, 14]);
    R.add('cyl', 0xd0dae4, [0, 55, 0], [5, 40, 5]);
    R.add('sph', 0x7fc6ff, [0, 82, 0], [16, 9, 16]);
    R.add('cyl', 0xd0dae4, [0, 88, 0], [9, 3, 9]);
    R.add('cyl', 0xc0c8d0, [0, 104, 0], [2, 30, 2]);
    R.add('cone', 0xff4444, [0, 121, 0], [1.2, 4, 1.2]);
  };

  BLD.trex = c => (R) => {
    const b = 0xeadfc4;
    R.add('box', 0x6a5a4a, [0, 0.2, 0], [3, 0.4, 7]);
    for (const s of [-1, 1]) { R.add('cyl', b, [s * 0.5, 1.3, 0], [0.2, 2.0, 0.2], [0.3, 0, 0]); R.add('cyl', b, [s * 0.5, 2.6, -0.3], [0.25, 1.4, 0.25], [-0.4, 0, 0]); }
    for (let i = 0; i < 14; i++) R.add('box', b, [0, 3.2 + Math.sin(i / 13 * PI) * 0.4 - i * 0.12, 1.6 - i * 0.38], [0.14, 0.2, 0.3]);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) R.add('box', b, [s * 0.35, 2.8, 1.0 - i * 0.28], [0.06, 0.9, 0.06], [0, 0, s * 0.4]);
    R.add('box', b, [0, 3.9, 2.4], [0.7, 0.75, 1.3]);
    R.add('box', b, [0, 3.35, 2.5], [0.6, 0.2, 1.2], [0.25, 0, 0]);
    for (const s of [-1, 1]) R.add('box', b, [s * 0.4, 3.1, 1.5], [0.05, 0.4, 0.05], [0.8, 0, 0]);
    R.add('cyl', b, [0, 1.9, -3.4], [0.15, 3, 0.15], [-1.2, 0, 0]);
  };

  BLD.roomba = c => (R) => {
    R.add('cyl', 0x2a2a30, [0, 0.1, 0], [1, 0.2, 1]);
    R.add('cyl', 0x5a5a66, [0, 0.21, 0], [0.86, 0.03, 0.86]);
    R.add('box', 0x111111, [0, 0.11, 0.46], [0.6, 0.14, 0.08]);
    R.add('sph', 0x30ff60, [0, 0.24, 0.22], 0.07);
    R.add('cyl', 0x8a8a96, [0.25, 0.03, 0.35], [0.16, 0.04, 0.16]);
    R.add('cyl', 0x8a8a96, [-0.25, 0.03, 0.35], [0.16, 0.04, 0.16]);
  };

  BLD.blobby = c => (R) => { R.add('ico1', c.col, [0, 0.5, 0], 1); };

  // ------------------------------------------------------------------ alien builders (space levels)
  BLD.grey = c => (R, L) => {
    const sk = c.col || 0x9ab8a8;
    R.add('sph', c.suit || sk, [0, 0.95, 0], [0.34, 0.6, 0.24]);
    R.add('cyl', sk, [0, 1.3, 0], [0.07, 0.14, 0.07]);
    R.add('sph', sk, [0, 1.6, 0], [0.46, 0.52, 0.46]);
    R.add('sph', sk, [0, 1.45, 0.08], [0.26, 0.26, 0.3]);
    for (const s of [-1, 1]) R.add('sph', c.eye || 0x0a0a12, [s * 0.11, 1.6, 0.18], [0.14, 0.2, 0.08], [0, 0, s * -0.5]);
    if (c.armor) { R.add('box', c.armor, [0, 1.0, 0], [0.42, 0.5, 0.3]); R.add('sph', c.armor, [0, 1.78, -0.02], [0.5, 0.3, 0.5]); for (const s of [-1, 1]) R.add('sph', c.glow || 0x3aff8a, [s * 0.24, 1.22, 0.02], 0.12); }
    if (c.antenna) for (const s of [-1, 1]) { R.add('cyl', sk, [s * 0.12, 1.92, 0], [0.02, 0.25, 0.02], [0, 0, s * 0.4]); R.add('sph', c.glow || 0x3aff8a, [s * 0.18, 2.04, 0], 0.06); }
    for (const s of [-1, 1]) {
      const leg = L([s * 0.1, 0.72, 0], 'leg', s > 0 ? 0 : PI, 0.6);
      leg.add('cyl', c.suit || sk, [0, -0.36, 0], [0.08, 0.72, 0.08]);
      leg.add('sph', sk, [0, -0.72, 0.05], [0.12, 0.05, 0.2]);
      const arm = L([s * 0.2, 1.18, 0], 'leg', s > 0 ? PI : 0, 0.5);
      arm.add('cyl', c.suit || sk, [0, -0.32, 0], [0.06, 0.64, 0.06]);
      for (const f of [-1, 0, 1]) arm.add('cyl', sk, [f * 0.025, -0.68, 0.02], [0.015, 0.1, 0.015]);
    }
  };

  BLD.eyeball = c => (R, L) => {
    const y = c.float ? 0.75 : 0.9;
    R.add('sph', c.white || 0xf4f0e8, [0, y, 0], [0.7, 0.7, 0.7]);
    R.add('sph', c.iris || 0x3aff8a, [0, y, 0.24], [0.38, 0.38, 0.26]);
    R.add('sph', 0x050505, [0, y, 0.33], [0.18, 0.18, 0.1]);
    for (let i = 0; i < 5; i++) { const a = i * 1.3; R.add('box', 0xd83a3a, [Math.sin(a) * 0.3, y + Math.cos(a) * 0.3, -0.05], [0.02, 0.2, 0.02], [0, 0, a]); }
    if (c.lid) R.add('hemi', c.lid, [0, y + 0.02, 0], [0.74, 0.5, 0.74], [-0.5, 0, 0]);
    if (c.float) {
      for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2; const t = L([Math.cos(a) * 0.18, y - 0.28, Math.sin(a) * 0.18], 'tail', i, 0.5); t.add('cyl', c.lid || c.iris || 0x3aff8a, [0, -0.25, 0], [0.04, 0.5, 0.04]); }
    } else {
      for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.5; const leg = L([Math.cos(a) * 0.15, y - 0.25, Math.sin(a) * 0.15], 'leg', i * 2, 0.5); leg.add('cyl', c.leg || 0x5a3a6a, [Math.cos(a) * 0.12, -0.33, Math.sin(a) * 0.12], [0.06, 0.7, 0.06], [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]); }
    }
  };

  BLD.slime = c => (R, L) => {
    R.add('sph', c.col, [0, 0.3, 0], [0.9, 0.6, 0.9]);
    R.add('sph', c.col2 || c.col, [0, 0.55, 0.05], [0.6, 0.45, 0.6]);
    R.add('sph', c.core || 0xffffff, [0, 0.4, 0], [0.22, 0.22, 0.22]);
    const n = c.eyes || 3;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 0.2;
      const st = L([x, 0.7, 0.1], 'tail', i, 0.4);
      st.add('cyl', c.col, [0, 0.12, 0], [0.04, 0.24, 0.04]);
      st.add('sph', 0xf4f4f4, [0, 0.27, 0.02], 0.12); st.add('sph', 0x111111, [0, 0.27, 0.07], 0.05);
    }
  };

  BLD.jelly = c => (R, L) => {
    R.add('hemi', c.col, [0, 0.55, 0], [0.9, 0.7, 0.9]);
    R.add('sph', c.core || 0xffffff, [0, 0.7, 0], [0.4, 0.3, 0.4]);
    if (c.brain) for (let i = 0; i < 5; i++) R.add('sph', c.brain, [(i - 2) * 0.1, 0.78, Math.sin(i) * 0.08], [0.12, 0.2, 0.3]);
    R.add('cyl', c.rim || c.col, [0, 0.55, 0], [0.92, 0.05, 0.92]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; const t = L([Math.cos(a) * 0.3, 0.55, Math.sin(a) * 0.3], 'tail', i * 1.3, 0.5); t.add('cyl', c.ten || c.col, [0, -0.27, 0], [0.04, 0.55, 0.04]); }
  };

  BLD.shroom = c => (R, L) => {
    R.add('cyl', c.stem || 0xe8e0c8, [0, 0.42, 0], [0.32, 0.6, 0.32]);
    R.add('hemi', c.cap, [0, 0.68, 0], [1.0, 0.6, 1.0]);
    for (let i = 0; i < 7; i++) { const a = i * 2.3; R.add('sph', c.spots || 0xffffff, [Math.cos(a) * 0.3, 0.86 + (i % 2) * 0.04, Math.sin(a) * 0.3], [0.12, 0.06, 0.12]); }
    for (const s of [-1, 1]) { R.add('sph', 0xffffff, [s * 0.08, 0.5, 0.15], 0.09); R.add('sph', 0x111111, [s * 0.08, 0.5, 0.2], 0.045); }
    for (const s of [-1, 1]) { const leg = L([s * 0.1, 0.14, 0], 'leg', s > 0 ? 0 : PI, 0.7); leg.add('cyl', c.stem || 0xe8e0c8, [0, -0.07, 0], [0.1, 0.16, 0.1]); }
  };

  BLD.snail = c => (R, L) => {
    R.add('sph', c.body, [0, 0.12, 0.1], [0.35, 0.22, 1.0]);
    R.add('sph', c.body, [0, 0.25, 0.5], [0.25, 0.3, 0.25]);
    for (const s of [-1, 1]) { R.add('cyl', c.body, [s * 0.07, 0.48, 0.55], [0.03, 0.25, 0.03], [0.3, 0, s * 0.2]); R.add('sph', c.eye || 0xffe84a, [s * 0.1, 0.6, 0.6], 0.06); }
    if (c.crystal) for (let i = 0; i < 7; i++) { const a = i * 0.9; R.add('cone4', i % 2 ? c.crystal : (c.crystal2 || c.crystal), [Math.sin(a) * 0.15, 0.45 + (i % 3) * 0.08, -0.1 + Math.cos(a) * 0.15], [0.14, 0.55 + (i % 3) * 0.15, 0.14], [Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4]); }
    else { R.add('sph', c.shell, [0, 0.45, -0.08], [0.55, 0.55, 0.55]); R.add('sph', c.shell2 || c.shell, [0.05, 0.47, -0.05], [0.4, 0.4, 0.4]); }
  };

  BLD.crab = c => (R, L) => {
    R.add('sph', c.col, [0, 0.35, 0], [1.0, 0.4, 0.75]);
    if (c.back) for (let i = 0; i < 5; i++) R.add(c.backKind || 'hemi', c.back, [(i - 2) * 0.17, 0.5, Math.sin(i * 2) * 0.12], [0.2, 0.25, 0.2]);
    for (const s of [-1, 1]) { R.add('cyl', c.col, [s * 0.12, 0.55, 0.3], [0.04, 0.2, 0.04]); R.add('sph', c.eye || 0x111111, [s * 0.12, 0.67, 0.3], 0.08); }
    for (const s of [-1, 1]) { const cl = L([s * 0.42, 0.38, 0.3], 'leg', s > 0 ? 0 : PI, 0.4); cl.add('sph', c.claw || c.col, [s * 0.12, 0, 0.25], [0.3, 0.2, 0.42]); cl.add('cone', c.claw || c.col, [s * 0.15, 0.06, 0.5], [0.1, 0.25, 0.1], [PI / 2, 0, 0]); }
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const leg = L([s * 0.35, 0.32, 0.05 - i * 0.18], 'bugleg', i * 2 + (s > 0 ? 0 : 3), 0.5); leg.add('box', c.col, [s * 0.22, -0.14, 0], [0.45, 0.05, 0.05], [0, 0, s * -0.7]); }
  };

  BLD.golem = c => (R, L) => {
    R.add('ico', c.col, [0, 0.75, 0], [0.9, 0.85, 0.65]);
    R.add('ico', c.col2 || c.col, [0, 1.3, 0.1], [0.5, 0.45, 0.45]);
    if (c.glow) { R.add('sph', c.glow, [0, 0.8, 0.28], [0.3, 0.3, 0.1]); for (const s of [-1, 1]) R.add('sph', c.glow, [s * 0.1, 1.33, 0.3], 0.07); }
    for (let i = 0; i < 4; i++) R.add('ico', c.col2 || c.col, [Math.sin(i * 2) * 0.35, 1.1 + (i % 2) * 0.1, -0.2], [0.3, 0.25, 0.3]);
    for (const s of [-1, 1]) {
      const arm = L([s * 0.5, 1.05, 0], 'leg', s > 0 ? PI : 0, 0.4); arm.add('ico', c.col, [s * 0.05, -0.35, 0.05], [0.3, 0.7, 0.3]); arm.add('ico', c.col2 || c.col, [s * 0.05, -0.75, 0.08], 0.35);
      const leg = L([s * 0.22, 0.4, 0], 'leg', s > 0 ? 0 : PI, 0.45); leg.add('ico', c.col, [0, -0.2, 0], [0.3, 0.45, 0.3]);
    }
  };

  BLD.squid = c => (R, L) => {
    R.add('cone', c.col, [0, 0.95, -0.35], [0.5, 1.1, 0.5], [-PI / 2 + 0.3, 0, 0]);
    R.add('sph', c.col, [0, 0.72, 0.15], [0.55, 0.5, 0.55]);
    for (const s of [-1, 1]) { R.add('sph', 0xffffff, [s * 0.2, 0.78, 0.33], 0.16); R.add('sph', c.eye || 0x111111, [s * 0.21, 0.78, 0.4], 0.08); }
    if (c.glow) for (let i = 0; i < 6; i++) R.add('sph', c.glow, [Math.sin(i) * 0.2, 1.0 - i * 0.02, -0.3 - i * 0.12], 0.06);
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; const t = L([Math.cos(a) * 0.18, 0.5, 0.2 + Math.sin(a) * 0.18], 'tail', i, 0.6); t.add('cyl', c.ten || c.col, [0, -0.22, 0.15], [0.05, 0.55, 0.05], [0.5, 0, 0]); }
  };

  BLD.whale = c => (R, L) => {
    R.add('sph', c.col, [0, 0.5, 0], [0.8, 0.7, 1.7]);
    R.add('sph', c.belly || c.col, [0, 0.38, 0.1], [0.65, 0.5, 1.5]);
    for (const s of [-1, 1]) R.add('sph', c.eye || 0xffffff, [s * 0.34, 0.55, 0.55], 0.08);
    if (c.glow) for (let i = 0; i < 8; i++) R.add('sph', c.glow, [Math.sin(i * 1.7) * 0.25, 0.82, 0.6 - i * 0.18], 0.06);
    const t = L([0, 0.5, -0.8], 'tail', 0, 0.35); t.add('cone', c.col, [0, 0, -0.35], [0.25, 0.7, 0.25], [-PI / 2, 0, 0]); t.add('box', c.col, [0, 0, -0.68], [0.9, 0.05, 0.3]);
    for (const s of [-1, 1]) { const f = L([s * 0.35, 0.4, 0.3], 'wing', s, 0.6); f.add('sph', c.fin || c.col, [s * 0.35, 0, 0], [0.7, 0.05, 0.3]); }
  };

  BLD.saucer = c => (R, L) => {
    R.add('sph', c.col, [0, 0.35, 0], [1.0, 0.22, 1.0]);
    R.add('hemi', c.dome || 0x8af0ff, [0, 0.42, 0], [0.48, 0.4, 0.48]);
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; R.add('sph', i % 2 ? (c.light || 0xffe84a) : (c.light2 || 0x3aff8a), [Math.cos(a) * 0.46, 0.32, Math.sin(a) * 0.46], 0.06); }
    R.add('cyl', c.col2 || 0x5a6070, [0, 0.2, 0], [0.4, 0.12, 0.4]);
    R.add('cyl', c.beam || 0x8affd8, [0, 0.08, 0], [0.2, 0.16, 0.2]);
  };

  BLD.urchin = c => (R) => {
    R.add('ico1', c.col, [0, 0.5, 0], 0.55);
    for (let i = 0; i < 26; i++) {
      const y = 1 - (i / 25) * 2, rr = Math.sqrt(1 - y * y), a = i * 2.4;
      const dx = Math.cos(a) * rr, dz = Math.sin(a) * rr;
      if (y < -0.6) continue;
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, y, dz)), e = new THREE.Euler().setFromQuaternion(q);
      R.add('cone', i % 3 ? c.spike : (c.tip || c.spike), [dx * 0.45, 0.5 + y * 0.45, dz * 0.45], [0.07, 0.5, 0.07], [e.x, e.y, e.z]);
    }
    for (const s of [-1, 1]) R.add('sph', c.eye || 0xffe84a, [s * 0.14, 0.6, 0.27], 0.09);
  };

  BLD.hive = c => (R) => {
    R.add('ico1', c.col, [0, 50, 0], 100);
    R.add('ico1', c.col2, [12, 70, 10], 70);
    for (let i = 0; i < 14; i++) { const a = i * 2.39, y = 30 + (i % 5) * 12; R.add('sph', c.pit || 0x1a0a20, [Math.cos(a) * 44, y + 20, Math.sin(a) * 44], [14, 10, 14]); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; R.add('cone', c.spire || 0xc83aff, [Math.cos(a) * 30, 115 + (i % 2) * 10, Math.sin(a) * 30], [8, 60 + (i % 3) * 20, 8], [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3]); }
    R.add('cone', c.spire || 0xc83aff, [0, 150, 0], [14, 110, 14]);
    R.add('sph', c.glow || 0x8affd8, [0, 208, 0], 14);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + 0.3; R.add('sph', c.glow || 0x8affd8, [Math.cos(a) * 49, 60, Math.sin(a) * 49], 7); }
  };

  // ------------------------------------------------------------------ textures
  function canvasTex(w, h, draw, rep) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (rep) t.repeat.set(rep[0], rep[1]);
    t.anisotropy = 4;
    return t;
  }
  function speck(g, r, w, h, n, cols, s0, s1) { for (let i = 0; i < n; i++) { const c = cols[i % cols.length]; g.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${c[3] * (0.4 + r())})`; const s = s0 + r() * (s1 - s0); g.fillRect(r() * w, r() * h, s, s); } }
  function stains(g, r, w, h, n, col) { for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, rad = 15 + r() * 45; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { g.save(); g.translate(ox, oy); g.fillRect(x - rad, y - rad, rad * 2, rad * 2); g.restore(); } } }
  function cracks(g, r, w, h, n, col) { g.strokeStyle = col; g.lineWidth = 1; for (let i = 0; i < n; i++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (r() - 0.5) * 30; y += (r() - 0.3) * 22; g.lineTo(x, y); } g.stroke(); } }
  // world-space (triplanar) grime/grain over vertex-coloured scenery, so every box gets a surface
  function addDetail(mat, tex, scale, strength) {
    mat.onBeforeCompile = sh => {
      sh.uniforms.dTex = { value: tex }; sh.uniforms.dScale = { value: 1 / scale }; sh.uniforms.dAmt = { value: strength };
      sh.vertexShader = 'varying vec3 vWP; varying vec3 vWN;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = 'uniform sampler2D dTex; uniform float dScale; uniform float dAmt; varying vec3 vWP; varying vec3 vWN;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 vec3 bw = pow(abs(vWN), vec3(4.0)); bw /= (bw.x + bw.y + bw.z + 1e-4);
 float dt = texture2D(dTex, vWP.zy * dScale).r * bw.x + texture2D(dTex, vWP.xz * dScale).r * bw.y + texture2D(dTex, vWP.xy * dScale).r * bw.z;
 diffuseColor.rgb *= mix(1.0, dt * 1.28, dAmt);`);
    };
    mat.customProgramCacheKey = () => 'detail' + scale + strength;
    return mat;
  }
  function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  const TEX = {
    tiles: (a, b) => canvasTex(128, 128, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 2; g.strokeRect(0, 0, 64, 64); g.strokeRect(64, 64, 64, 64); }),
    noise: (base, spread, seed) => canvasTex(128, 128, (g, w, h) => { const r = rnd(seed || 7); g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${spread[0]},${spread[1]},${spread[2]},${r() * 0.35})`; g.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); } }),
    marble: () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e8e2d6'; g.fillRect(0, 0, w, h); const r = rnd(3); g.strokeStyle = 'rgba(120,110,100,.25)'; for (let i = 0; i < 14; i++) { g.beginPath(); let x = r() * w, y = 0; g.moveTo(x, y); while (y < h) { x += (r() - 0.5) * 30; y += 20; g.lineTo(x, y); } g.lineWidth = 1 + r() * 2; g.stroke(); } g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }),
    windows: (wall, lit) => canvasTex(64, 64, (g, w, h) => { g.fillStyle = wall; g.fillRect(0, 0, w, h); const r = rnd(11); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = r() < 0.3 ? lit : '#25344a'; g.fillRect(x * 16 + 3, y * 16 + 4, 10, 9); } }),
    road: () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#3a3d42'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8d35a'; g.fillRect(62, 0, 4, 60); }),
    // --- richer surfaces
    asphalt: (base) => canvasTex(256, 256, (g, w, h) => { const r = rnd(21); g.fillStyle = base || '#44474c'; g.fillRect(0, 0, w, h); speck(g, r, w, h, 2600, [[255, 255, 255, 0.07], [0, 0, 0, 0.18]], 1, 2.5); cracks(g, r, w, h, 3, 'rgba(20,20,22,.5)'); stains(g, r, w, h, 4, 'rgba(10,10,12,.12)'); }),
    concrete: (base) => canvasTex(256, 256, (g, w, h) => { const r = rnd(33); g.fillStyle = base || '#b4b0a6'; g.fillRect(0, 0, w, h); speck(g, r, w, h, 2200, [[255, 255, 255, 0.08], [60, 55, 50, 0.12]], 1, 3); stains(g, r, w, h, 5, 'rgba(70,65,55,.10)'); g.strokeStyle = 'rgba(60,58,52,.55)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); cracks(g, r, w, h, 2, 'rgba(60,58,52,.35)'); }),
    pavers: (a, b) => canvasTex(256, 256, (g, w, h) => { const r = rnd(5); g.fillStyle = '#6a645a'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { const ox = (y % 2) * 32; const c = r() < 0.5 ? a : b; g.fillStyle = c; g.fillRect(x * 64 + ox + 2, y * 32 + 2, 60, 28); g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(x * 64 + ox + 2, y * 32 + 2, 60, 28); } speck(g, r, w, h, 900, [[255, 255, 255, 0.06], [0, 0, 0, 0.1]], 1, 2); }),
    grass: (base) => canvasTex(256, 256, (g, w, h) => { const r = rnd(8); g.fillStyle = base || '#5a9a40'; g.fillRect(0, 0, w, h); stains(g, r, w, h, 8, 'rgba(30,70,20,.18)'); stains(g, r, w, h, 6, 'rgba(160,200,90,.14)'); for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * h, l = 3 + r() * 6; g.strokeStyle = r() < 0.5 ? `rgba(40,90,25,${0.3 + r() * 0.4})` : `rgba(150,210,90,${0.2 + r() * 0.35})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - l); g.stroke(); } }),
    dirt: (base) => canvasTex(256, 256, (g, w, h) => { const r = rnd(14); g.fillStyle = base || '#4a5a2a'; g.fillRect(0, 0, w, h); stains(g, r, w, h, 10, 'rgba(90,60,30,.25)'); for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, s = 3 + r() * 7; g.fillStyle = ['rgba(120,90,40,.55)', 'rgba(70,110,40,.6)', 'rgba(150,120,50,.45)', 'rgba(40,70,25,.6)'][i % 4]; g.beginPath(); g.ellipse(x, y, s, s * 0.45, r() * 3.14, 0, 6.3); g.fill(); } speck(g, r, w, h, 1500, [[0, 0, 0, 0.15], [255, 240, 200, 0.06]], 1, 2); }),
    water: () => canvasTex(256, 256, (g, w, h) => { const r = rnd(19); g.fillStyle = '#2a7aa8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, l = 14 + r() * 30; g.strokeStyle = `rgba(200,240,255,${0.12 + r() * 0.25})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 4, x + l, y); g.stroke(); } stains(g, r, w, h, 6, 'rgba(10,50,80,.2)'); }),
    wood: (base) => canvasTex(256, 256, (g, w, h) => { const r = rnd(27); g.fillStyle = base || '#8a5a32'; g.fillRect(0, 0, w, h); for (let p = 0; p < 8; p++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,220,170' : '40,20,5'},${r() * 0.12})`; g.fillRect(0, p * 32, w, 32); g.fillStyle = 'rgba(30,15,5,.45)'; g.fillRect(0, p * 32, w, 2); g.fillRect(((p * 97) % 200) + 20, p * 32, 2, 32); } for (let i = 0; i < 160; i++) { const y = r() * h; g.strokeStyle = `rgba(50,25,10,${r() * 0.25})`; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + (r() - 0.5) * 6, w * 2 / 3, y + (r() - 0.5) * 6, w, y); g.stroke(); } }),
    // grayscale detail for the triplanar scenery shader
    detail: (kind) => canvasTex(256, 256, (g, w, h) => { const r = rnd(kind === 'stone' ? 41 : kind === 'bark' ? 43 : 47); g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, w, h); stains(g, r, w, h, 14, 'rgba(0,0,0,.10)'); stains(g, r, w, h, 10, 'rgba(255,255,255,.12)'); speck(g, r, w, h, kind === 'fine' ? 3000 : 1800, [[255, 255, 255, 0.12], [0, 0, 0, 0.16]], 1, kind === 'fine' ? 1.6 : 3); if (kind === 'stone' || kind === 'concrete') cracks(g, r, w, h, 4, 'rgba(0,0,0,.25)'); if (kind === 'bark') for (let i = 0; i < 70; i++) { const x = r() * w; g.strokeStyle = `rgba(0,0,0,${0.1 + r() * 0.2})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 20, h / 3, x + (r() - 0.5) * 20, h * 2 / 3, x, h); g.stroke(); } }),
  };

  function boxUV(geo, w, h, d, tile) {
    // scale side uvs so windows/tiles repeat by world size
    const uv = geo.attributes.uv, n = geo.attributes.normal;
    for (let i = 0; i < uv.count; i++) {
      const ny = Math.abs(n.getY(i)), nx = Math.abs(n.getX(i));
      const su = ny > 0.5 ? w : (nx > 0.5 ? d : w), sv = ny > 0.5 ? d : h;
      uv.setXY(i, uv.getX(i) * su / tile, uv.getY(i) * sv / tile);
    }
    uv.needsUpdate = true;
  }

  window.MODELS = { Parts, merge, makeSpec, instantiate, BLD, TEX, BASE, boxUV, canvasTex, addDetail };
})();

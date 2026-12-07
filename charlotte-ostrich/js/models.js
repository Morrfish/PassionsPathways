/* Charlotte the Ostrich: 3D models built from simple shapes.
   Every hazard faces +x and is centred on (0,0,0); the game sets its height and direction. */
(function () {
'use strict';
const T = THREE;
if (T.ColorManagement) { if ('enabled' in T.ColorManagement) T.ColorManagement.enabled = true; T.ColorManagement.legacyMode = false; }

const gradTex = new T.DataTexture(new Uint8Array([80, 160, 225, 255]), 4, 1, T.RedFormat);
gradTex.minFilter = gradTex.magFilter = T.NearestFilter;
gradTex.needsUpdate = true;

const mats = new Map();
function mat(color, o) {
  o = o || {};
  const key = color + '|' + JSON.stringify(o);
  if (mats.has(key)) return mats.get(key);
  const m = new T.MeshToonMaterial(Object.assign({ color, gradientMap: gradTex }, o));
  mats.set(key, m);
  return m;
}
function glow(color, i) { return mat(color, { emissive: color, emissiveIntensity: i == null ? 0.8 : i }); }
const geos = new Map();
function geo(key, fn) { if (!geos.has(key)) geos.set(key, fn()); return geos.get(key); }
const SPH = () => geo('s', () => new T.SphereGeometry(1, 18, 14));
function part(g, m, x, y, z) { const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; return o; }
function S(c, sx, sy, sz, x, y, z, m) { const o = part(SPH(), m || mat(c), x, y, z); o.scale.set(sx, sy, sz); return o; }
function B(c, sx, sy, sz, x, y, z, m) { const o = part(geo('b', () => new T.BoxGeometry(1, 1, 1)), m || mat(c), x, y, z); o.scale.set(sx, sy, sz); return o; }
function Cy(c, rt, rb, h, x, y, z, seg, m) { return part(geo('c' + rt + '_' + rb + '_' + h + '_' + (seg || 12), () => new T.CylinderGeometry(rt, rb, h, seg || 12)), m || mat(c), x, y, z); }
function Co(c, r, h, x, y, z, seg, m) { return part(geo('k' + r + '_' + h + '_' + (seg || 12), () => new T.ConeGeometry(r, h, seg || 12)), m || mat(c), x, y, z); }
function pointX(o) { o.rotation.z = -Math.PI / 2; return o; } // cone/cylinder along +x

/* ------------------------------------------------------------------ Charlotte
   Matches the logo: black body, cream wing/tail fluff, peach neck and legs,
   fluffy cream head tuft, big brown eyes with lashes, grey beak, coral bandana. */
function charlotte() {
  const g = new T.Group();
  const BODY = 0x2a2530, BODY2 = 0x3a3340, FLUFF = 0xfbf1e1, SKIN = 0xf6c4a8, LEG = 0xf2a66a, BEAK = 0x8c8f99, MOUTH = 0xf59a2a, BAND = 0xf2735e;
  const rig = new T.Group(); g.add(rig);
  // body
  rig.add(S(BODY, 0.8, 0.62, 0.92, 0, 1.2, 0.05));
  rig.add(S(BODY2, 0.62, 0.45, 0.72, 0, 1.05, 0.15));
  // cream chest ruff
  [[0, 1.48, -0.55, 0.3], [-0.22, 1.38, -0.5, 0.24], [0.22, 1.38, -0.5, 0.24]].forEach(p =>
    rig.add(S(FLUFF, p[3], p[3] * 0.9, p[3] * 0.8, p[0], p[1], p[2])));
  // tail plume
  [[0, 1.6, 0.85, 0.34], [-0.28, 1.45, 0.9, 0.28], [0.28, 1.45, 0.9, 0.28], [0, 1.3, 1.02, 0.26], [0, 1.85, 0.75, 0.22]].forEach(p =>
    rig.add(S(FLUFF, p[3], p[3] * 1.1, p[3], p[0], p[1], p[2])));
  // wings: black with cream feather tips
  const wings = [];
  [-1, 1].forEach(s => {
    const w = new T.Group(); w.position.set(s * 0.72, 1.38, 0.05);
    w.add(S(BODY, 0.22, 0.36, 0.6, s * 0.05, -0.05, 0));
    [[-0.3, 0.2], [-0.05, 0.22], [0.2, 0.2], [0.42, 0.17]].forEach((f, i) =>
      w.add(S(FLUFF, 0.14, 0.16, f[1], s * (0.12 + i * 0.02), -0.32 + i * 0.03, f[0] + 0.05)));
    rig.add(w); wings.push(w);
  });
  // neck (curved tube)
  const curve = new T.CatmullRomCurve3([
    new T.Vector3(0, 1.45, -0.55), new T.Vector3(0, 1.95, -0.82), new T.Vector3(0, 2.4, -0.78), new T.Vector3(0, 2.6, -0.7)]);
  const neck = new T.Mesh(new T.TubeGeometry(curve, 16, 0.12, 10, false), mat(SKIN));
  neck.castShadow = true; rig.add(neck);
  // coral bandana with knot and point
  const band = new T.Mesh(new T.TorusGeometry(0.17, 0.07, 8, 20), mat(BAND));
  band.position.set(0, 1.72, -0.72); band.rotation.x = Math.PI / 2 + 0.45; band.castShadow = true; rig.add(band);
  const tri = Co(BAND, 0.2, 0.36, 0, 1.55, -0.88, 3); tri.rotation.x = Math.PI + 0.35; tri.scale.z = 0.35; rig.add(tri);
  const knot = new T.Group(); knot.position.set(0.17, 1.78, -0.62); rig.add(knot);
  knot.add(S(BAND, 0.07, 0.07, 0.07, 0, 0, 0));
  [-1, 1].forEach(s => { const e = Co(BAND, 0.07, 0.22, 0.06, s * 0.08, 0.06); e.rotation.z = -1.2 - s * 0.5; knot.add(e); });
  // head
  const head = new T.Group(); head.position.set(0, 2.7, -0.72); rig.add(head);
  head.add(S(SKIN, 0.3, 0.28, 0.32, 0, 0, 0));
  // fluffy cream tuft around the head
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    head.add(S(FLUFF, 0.14, 0.14, 0.14, Math.cos(a) * 0.24, 0.17 + Math.sin(a * 2) * 0.04, Math.sin(a) * 0.2 + 0.08));
  }
  head.add(S(FLUFF, 0.16, 0.13, 0.14, 0, 0.3, 0.02));
  [-1, 1].forEach(s => {
    head.add(S(0xffffff, 0.12, 0.14, 0.08, s * 0.15, 0.06, -0.24));
    head.add(S(0x6b3a1f, 0.085, 0.1, 0.05, s * 0.16, 0.05, -0.29));
    head.add(S(0x1a1020, 0.045, 0.055, 0.04, s * 0.165, 0.05, -0.32));
    head.add(S(0xffffff, 0.025, 0.025, 0.02, s * 0.14, 0.1, -0.34));
    for (let k = 0; k < 3; k++) {
      const lash = B(0x1a1020, 0.025, 0.1, 0.02, s * (0.2 + k * 0.04), 0.2 - k * 0.025, -0.24); lash.rotation.z = s * (-0.4 - k * 0.35); head.add(lash);
    }
    head.add(S(0xffa3a3, 0.06, 0.035, 0.03, s * 0.22, -0.08, -0.24)); // blush
  });
  // grey beak with orange smile
  head.add(S(BEAK, 0.15, 0.065, 0.25, 0, -0.03, -0.4));
  head.add(S(MOUTH, 0.14, 0.05, 0.22, 0, -0.1, -0.37));
  head.add(S(0xe0607a, 0.08, 0.035, 0.1, 0, -0.1, -0.42)); // tongue
  // legs (peach-orange with grey toenails)
  const legs = [];
  [-1, 1].forEach(s => {
    const hip = new T.Group(); hip.position.set(s * 0.3, 0.95, 0.05); rig.add(hip);
    hip.add(S(SKIN, 0.2, 0.26, 0.22, 0, 0.02, 0));
    const shin = new T.Group(); shin.position.set(0, -0.15, 0); hip.add(shin);
    shin.add(Cy(LEG, 0.07, 0.06, 0.78, 0, -0.38, 0));
    shin.add(S(LEG, 0.1, 0.1, 0.1, 0, -0.02, 0));
    shin.add(S(LEG, 0.15, 0.07, 0.26, 0, -0.78, -0.1));
    shin.add(S(0x7a7a80, 0.06, 0.045, 0.07, 0.04, -0.78, -0.33));
    legs.push({ hip, shin });
  });
  // wings for the ending (hidden)
  const flyWings = [];
  [-1, 1].forEach(s => {
    const fw = new T.Group(); fw.position.set(s * 0.6, 1.5, 0.1); fw.visible = false; fw.scale.setScalar(1.7);
    const k = new T.Group(); fw.add(k);
    for (let i = 0; i < 5; i++) {
      const f = S(i % 2 ? 0xfff6ee : 0xffe7f2, 0.18, 0.08, 0.7 - i * 0.06, s * (0.35 + i * 0.32), 0.05 - i * 0.02, 0.1 + i * 0.12, glow(i % 2 ? 0xfff6ee : 0xffe0ef, 0.35));
      f.rotation.y = s * 0.35; k.add(f);
    }
    rig.add(fw); flyWings.push(fw);
  });
  g.userData = { rig, head, legs, wings, flyWings, neck };
  return g;
}
// p: 0..1 hop progress (or -1 when idle)
function animCharlotte(g, t, p, flying) {
  const u = g.userData;
  if (flying) {
    u.flyWings.forEach((w, i) => { w.visible = true; w.rotation.z = (i ? -1 : 1) * Math.sin(t * 9) * 0.7; });
    u.legs.forEach((l) => { l.hip.rotation.x = 0.9; l.shin.rotation.x = 0.4; });
    u.head.rotation.x = -0.2;
    return;
  }
  if (p >= 0) {
    const k = Math.sin(p * Math.PI);
    u.legs.forEach((l, i) => { l.hip.rotation.x = 0.7 * k; l.shin.rotation.x = -0.9 * k + (i ? 0.1 : -0.1) * k; });
    u.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * 0.9 * k; });
    u.head.rotation.x = -0.25 * k;
    u.rig.scale.set(1 - 0.05 * k, 1 + 0.08 * k, 1);
  } else {
    u.legs.forEach(l => { l.hip.rotation.x *= 0.7; l.shin.rotation.x *= 0.7; });
    u.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.05 + 0.05 * Math.sin(t * 3)); });
    u.head.rotation.x = Math.sin(t * 2.2) * 0.08;
    u.head.rotation.y = Math.sin(t * 0.9) * 0.25;
    const b = 1 + Math.sin(t * 4) * 0.015;
    u.rig.scale.set(1, b, 1);
  }
}

/* ------------------------------------------------------------------ birds */
function bird(o) {
  const g = new T.Group(), k = new T.Group(); k.scale.setScalar(o.size || 1); g.add(k);
  k.add(S(o.body, 0.55, 0.38, 0.36, 0, 0, 0));
  if (o.belly) k.add(S(o.belly, 0.45, 0.27, 0.3, 0.05, -0.12, 0));
  k.add(S(o.head || o.body, 0.27, 0.27, 0.27, 0.55, 0.2, 0));
  [-1, 1].forEach(s => {
    const er = o.bigEyes ? 0.12 : 0.075;
    k.add(S(o.eyeWhite || 0xffffff, er, er, er, o.bigEyes ? 0.74 : 0.7, 0.27, s * (o.bigEyes ? 0.12 : 0.16)));
    k.add(S(0x111111, er * 0.6, er * 0.65, er * 0.6, (o.bigEyes ? 0.74 : 0.7) + er * 0.6, 0.28, s * (o.bigEyes ? 0.12 : 0.17)));
    if (o.ears) { const e = Co(o.head || o.body, 0.08, 0.22, 0.5, 0.48, s * 0.13); e.rotation.x = s * -0.3; k.add(e); }
  });
  k.add(pointX(Co(o.beak, 0.09, o.beakLen || 0.28, 0.9 + (o.beakLen || 0.28) / 2 - 0.14, 0.17, 0)));
  const tl = B(o.tail || o.wing, 0.38, 0.05, 0.32, -0.62, 0.05, 0); tl.rotation.z = 0.2; k.add(tl);
  const wings = [];
  [-1, 1].forEach(s => {
    const w = new T.Group(); w.position.set(0, 0.12, s * 0.3);
    w.add(B(o.wing, 0.45, 0.05, 0.85, 0, 0, s * 0.42));
    if (o.wingTip) w.add(B(o.wingTip, 0.3, 0.055, 0.3, -0.06, 0, s * 0.78));
    k.add(w); wings.push({ w, s });
  });
  if (o.extra) o.extra(k);
  const ph = Math.random() * 10, f = o.flap || 1;
  g.userData.anim = t => { const a = Math.sin((t + ph) * 13 * f) * 0.75; wings.forEach(x => x.w.rotation.x = x.s * a); k.position.y = Math.sin((t + ph) * 13 * f) * 0.06; };
  return g;
}
const sparrow = () => bird({ body: 0x9b6b43, belly: 0xe8d3b0, wing: 0x7a5230, wingTip: 0x5a3a20, beak: 0x3a3a3a, size: 0.65, flap: 1.4 });
const seagull = () => bird({ body: 0xffffff, wing: 0xc9d1da, wingTip: 0x222222, beak: 0xf2c14e, size: 0.95 });
const pigeon = () => bird({ body: 0x8e93a8, head: 0x5f6a8a, belly: 0xa9aec0, wing: 0x8189a0, wingTip: 0x444a5c, beak: 0xdddddd, size: 0.8, beakLen: 0.18 });
const crow = () => bird({ body: 0x26262e, wing: 0x1b1b22, beak: 0x111111, size: 0.85, eyeWhite: 0xffcc33 });
const eagle = () => bird({ body: 0x5b3a1f, head: 0xffffff, wing: 0x4a2e17, wingTip: 0x2e1c0e, beak: 0xffbf1f, tail: 0xffffff, size: 1.45, flap: 0.6 });
const owl = () => bird({ body: 0x8a6a48, belly: 0xd9c29a, head: 0x8a6a48, wing: 0x6d5236, beak: 0xd9a531, size: 0.95, bigEyes: true, eyeWhite: 0xffd34d, ears: true, beakLen: 0.14, flap: 0.8 });
const bat = () => bird({ body: 0x2d2236, wing: 0x3f2d4f, wingTip: 0x1f1528, beak: 0x2d2236, size: 0.8, ears: true, eyeWhite: 0xff4466, beakLen: 0.1, flap: 2 });
function goose() {
  const g = new T.Group(); const subs = [];
  [[1.6, 0], [0, 0.45], [-1.6, -0.45]].forEach(p => {
    const b = bird({ body: 0x8b8378, head: 0x1d1d1d, belly: 0xe6e0d6, wing: 0x6e665c, wingTip: 0x3d3833, beak: 0x1d1d1d, size: 0.9, flap: 0.9,
      extra: k => { const n = Cy(0x1d1d1d, 0.08, 0.1, 0.5, 0.45, 0.12, 0); n.rotation.z = -1.0; k.add(n); k.add(S(0xffffff, 0.05, 0.08, 0.2, 0.6, 0.2, 0)); } });
    b.position.set(p[0], 0, p[1]); g.add(b); subs.push(b);
  });
  g.userData.anim = t => subs.forEach(b => b.userData.anim(t));
  return g;
}

/* ------------------------------------------------------------------ machines */
function paperPlane() {
  const g = new T.Group();
  const geom = new T.BufferGeometry();
  const v = new Float32Array([1, 0, 0, -0.8, 0, 0.7, -0.8, 0, 0,   1, 0, 0, -0.8, 0, 0, -0.8, 0, -0.7,   1, 0, 0, -0.8, -0.25, 0, -0.8, 0, 0]);
  geom.setAttribute('position', new T.BufferAttribute(v, 3)); geom.computeVertexNormals();
  const m = mat(0xfdfdf7, { side: T.DoubleSide });
  const o = new T.Mesh(geom, m); o.castShadow = true; o.scale.setScalar(1.1); g.add(o);
  g.userData.anim = t => { g.rotation.x = Math.sin(t * 3) * 0.25; };
  return g;
}
function propPlane() {
  const g = new T.Group(), RED = 0xe23b3b, W = 0xf6f1e6;
  g.add(pointX(Cy(RED, 0.32, 0.22, 2.4, 0, 0, 0)));
  g.add(S(RED, 0.34, 0.34, 0.34, 1.18, 0, 0));
  g.add(S(0x9fe3ff, 0.25, 0.2, 0.22, 0.35, 0.28, 0, glow(0x9fe3ff, 0.3)));
  g.add(B(W, 0.6, 0.08, 2.8, 0.25, 0, 0));
  g.add(B(RED, 0.62, 0.09, 0.4, 0.25, 0.01, 1.2)); g.add(B(RED, 0.62, 0.09, 0.4, 0.25, 0.01, -1.2));
  g.add(B(W, 0.35, 0.06, 1.0, -1.1, 0.05, 0));
  g.add(B(RED, 0.4, 0.55, 0.06, -1.1, 0.3, 0));
  const prop = new T.Group(); prop.position.set(1.38, 0, 0); g.add(prop);
  prop.add(B(0x333333, 0.05, 1.1, 0.12, 0, 0, 0)); prop.add(B(0x333333, 0.05, 0.12, 1.1, 0, 0, 0));
  g.userData.anim = t => { prop.rotation.x = t * 40; g.rotation.x = Math.sin(t * 1.5) * 0.08; };
  return g;
}
function jet() {
  const g = new T.Group(), C = 0xd8dde6, D = 0x3b6fd1;
  g.add(pointX(Cy(C, 0.28, 0.3, 3.4, 0, 0, 0)));
  g.add(pointX(Co(C, 0.28, 0.8, 2.1, 0, 0)));
  g.add(S(0x1d2b44, 0.35, 0.14, 0.16, 1.3, 0.2, 0));
  [-1, 1].forEach(s => {
    const w = B(C, 1.0, 0.07, 1.6, -0.1, -0.05, s * 0.9); w.rotation.y = s * 0.5; g.add(w);
    const e = pointX(Cy(0x8d96a6, 0.13, 0.13, 0.6, 0.05, -0.22, s * 0.85)); g.add(e);
    const ts = B(C, 0.5, 0.05, 0.7, -1.5, 0.05, s * 0.4); ts.rotation.y = s * 0.5; g.add(ts);
  });
  const fin = B(D, 0.6, 0.8, 0.06, -1.45, 0.45, 0); fin.rotation.z = 0.5; g.add(fin);
  g.add(B(D, 3.0, 0.12, 0.62, 0, -0.06, 0));
  const flame = S(0xffa020, 0.35, 0.16, 0.16, -1.9, 0, 0, glow(0xffa020, 1)); g.add(flame);
  g.userData.anim = t => { flame.scale.x = 0.3 + Math.random() * 0.15; };
  return g;
}
function helicopter() {
  const g = new T.Group(), C = 0xf2c230;
  g.add(S(C, 0.85, 0.6, 0.6, 0, 0, 0));
  g.add(S(0x9fe3ff, 0.45, 0.42, 0.5, 0.45, 0.05, 0, glow(0x9fe3ff, 0.3)));
  g.add(pointX(Cy(C, 0.1, 0.16, 1.6, -1.4, 0.15, 0)));
  g.add(B(C, 0.3, 0.5, 0.06, -2.15, 0.35, 0));
  g.add(B(0x333333, 1.4, 0.05, 0.06, 0, -0.75, 0.35)); g.add(B(0x333333, 1.4, 0.05, 0.06, 0, -0.75, -0.35));
  g.add(B(0x333333, 0.05, 0.25, 0.05, 0.3, -0.62, 0.35)); g.add(B(0x333333, 0.05, 0.25, 0.05, 0.3, -0.62, -0.35));
  g.add(Cy(0x333333, 0.05, 0.05, 0.3, 0, 0.68, 0));
  const rotor = new T.Group(); rotor.position.set(0, 0.82, 0); g.add(rotor);
  rotor.add(B(0x333333, 3.2, 0.04, 0.16, 0, 0, 0)); rotor.add(B(0x333333, 0.16, 0.04, 3.2, 0, 0, 0));
  const tr = new T.Group(); tr.position.set(-2.15, 0.35, 0.07); g.add(tr);
  tr.add(B(0x333333, 0.6, 0.08, 0.02, 0, 0, 0));
  g.userData.anim = t => { rotor.rotation.y = t * 25; tr.rotation.z = t * 30; g.rotation.z = -0.08 + Math.sin(t * 2) * 0.03; };
  return g;
}
function blimp() {
  const g = new T.Group();
  g.add(S(0x9aa6b8, 3.6, 1.15, 1.15, 0, 0.6, 0));
  g.add(S(0xe85d5d, 3.62, 0.3, 1.17, 0, 0.6, 0));
  g.add(B(0x5a6476, 1.0, 0.35, 0.45, 0.2, -0.6, 0));
  [-1, 1].forEach(s => g.add(B(0xe85d5d, 0.8, 0.06, 0.7, -3.1, 0.6, s * 0.8)));
  g.add(B(0xe85d5d, 0.8, 0.8, 0.06, -3.1, 1.1, 0));
  g.userData.anim = t => { g.position.y = Math.sin(t * 0.8) * 0.15; };
  return g;
}
function weatherBalloon() {
  const g = new T.Group();
  const ball = S(0xffffff, 0.95, 1.05, 0.95, 0, 1.25, 0, mat(0xfafaff, { emissive: 0x334455, emissiveIntensity: 0.25 })); g.add(ball);
  g.add(S(0xdddddd, 0.15, 0.12, 0.15, 0, 0.2, 0));
  g.add(Cy(0x888888, 0.015, 0.015, 0.9, 0, -0.2, 0));
  g.add(B(0xf28c28, 0.4, 0.35, 0.35, 0, -0.75, 0));
  g.add(B(0xffffff, 0.42, 0.08, 0.37, 0, -0.68, 0));
  const ph = Math.random() * 6;
  g.userData.anim = t => { g.children[0].scale.y = 1.05 + Math.sin((t + ph) * 2) * 0.03; g.rotation.z = Math.sin((t + ph) * 1.3) * 0.12; };
  g.userData.bob = 0.4;
  return g;
}
function stripedSphere(a, b, n) {
  const geom = new T.SphereGeometry(1, 24, 16); const p = geom.attributes.position; const col = [];
  const ca = new T.Color(a), cb = new T.Color(b);
  for (let i = 0; i < p.count; i++) {
    const ang = Math.atan2(p.getZ(i), p.getX(i));
    const c = Math.floor((ang + Math.PI) / (2 * Math.PI) * n) % 2 ? ca : cb; col.push(c.r, c.g, c.b);
  }
  geom.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  return geom;
}
function hotAir() {
  const g = new T.Group();
  const cols = [[0xff5a5f, 0xffd23f], [0x3bc4ff, 0xffffff], [0x8b5cf6, 0x34d399], [0xff8a00, 0xff3d8b]][Math.floor(Math.random() * 4)];
  const env = new T.Mesh(stripedSphere(cols[0], cols[1], 10), mat(0xffffff, { vertexColors: true }));
  env.scale.set(1.25, 1.45, 1.25); env.position.y = 1.4; env.castShadow = true; g.add(env);
  g.add(Co(cols[0], 0.55, 0.6, 0, 0.0, 0, 16).rotateX(Math.PI));
  g.add(B(0x9a6a3b, 0.5, 0.4, 0.5, 0, -0.75, 0));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(p => g.add(B(0x555555, 0.02, 0.5, 0.02, p[0] * 0.22, -0.35, p[1] * 0.22)));
  const fire = S(0xffa020, 0.12, 0.2, 0.12, 0, -0.35, 0, glow(0xffa020, 1)); g.add(fire);
  g.userData.anim = t => { fire.scale.y = 0.15 + Math.random() * 0.1; };
  g.userData.bob = 0.3;
  return g;
}
function ufo() {
  const g = new T.Group();
  g.add(S(0xaab4c4, 1.45, 0.3, 1.45, 0, 0, 0, mat(0xb8c2d2, { emissive: 0x223344, emissiveIntensity: 0.3 })));
  g.add(S(0x6f7a8c, 0.9, 0.2, 0.9, 0, -0.15, 0));
  g.add(S(0x7cf2c8, 0.65, 0.5, 0.65, 0, 0.22, 0, glow(0x7cf2c8, 0.5)));
  g.add(S(0x8be87a, 0.18, 0.2, 0.18, 0, 0.28, 0));
  [-1, 1].forEach(s => g.add(S(0x111111, 0.05, 0.07, 0.04, 0.15, 0.35, s * 0.08)));
  const lights = [];
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const l = S(0xffffff, 0.1, 0.1, 0.1, Math.cos(a) * 1.25, 0, Math.sin(a) * 1.25, glow([0xff4d6d, 0xffe14d, 0x4dd2ff][i % 3], 1));
    g.add(l); lights.push(l);
  }
  const beam = new T.Mesh(geo('beam', () => new T.ConeGeometry(0.8, 1.6, 16, 1, true)), new T.MeshBasicMaterial({ color: 0xaaffdd, transparent: true, opacity: 0.25, depthWrite: false, side: T.DoubleSide }));
  beam.position.y = -0.9; g.add(beam);
  g.userData.anim = t => { lights.forEach((l, i) => l.visible = ((Math.floor(t * 8) + i) % 3) !== 0); g.rotation.y = 0; g.children[0].rotation.y = t * 3; beam.material.opacity = 0.15 + Math.sin(t * 6) * 0.1; };
  g.userData.ufo = true;
  return g;
}
function drone() {
  const g = new T.Group();
  g.add(B(0x2f3440, 0.5, 0.18, 0.5, 0, 0, 0));
  g.add(S(0xff3b3b, 0.06, 0.06, 0.06, 0.26, 0, 0, glow(0xff3b3b, 1)));
  const rotors = [];
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(p => {
    const arm = B(0x2f3440, 0.55, 0.05, 0.06, p[0] * 0.25, 0.05, p[1] * 0.25); arm.rotation.y = p[0] * p[1] * Math.PI / 4; g.add(arm);
    const r = B(0xbbbbbb, 0.55, 0.02, 0.06, p[0] * 0.45, 0.13, p[1] * 0.45); g.add(r); rotors.push(r);
  });
  g.userData.anim = t => { rotors.forEach((r, i) => r.rotation.y = t * 50 + i); g.position.y = Math.sin(t * 3) * 0.1; };
  return g;
}
function satellite() {
  const g = new T.Group(); const body = new T.Group(); g.add(body);
  body.add(B(0xd9b44a, 0.6, 0.6, 0.6, 0, 0, 0));
  [-1, 1].forEach(s => {
    body.add(B(0x888888, 0.05, 0.05, 0.4, 0, 0, s * 0.5));
    body.add(B(0x2448a8, 0.7, 0.04, 1.2, 0, 0, s * 1.3, mat(0x2a55c9, { emissive: 0x112266, emissiveIntensity: 0.5 })));
  });
  const dish = Co(0xeeeeee, 0.3, 0.2, 0.45, 0, 0); dish.rotation.z = Math.PI / 2; body.add(dish);
  g.userData.anim = t => { body.rotation.x = t * 0.8; };
  return g;
}
function rocket() {
  const g = new T.Group();
  g.add(pointX(Cy(0xf4f4f4, 0.34, 0.34, 2.2, 0, 0, 0)));
  g.add(pointX(Co(0xe63946, 0.34, 0.75, 1.47, 0, 0)));
  g.add(S(0x9fe3ff, 0.14, 0.14, 0.06, 0.4, 0.05, 0.31, glow(0x9fe3ff, 0.4)));
  [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(p => g.add(B(0xe63946, 0.5, 0.06 + Math.abs(p[0]) * 0.5, 0.06 + Math.abs(p[1]) * 0.5, -1.0, p[0] * 0.4, p[1] * 0.4)));
  const fl = S(0xffb020, 0.55, 0.22, 0.22, -1.5, 0, 0, glow(0xffb020, 1)); g.add(fl);
  const fl2 = S(0xff5020, 0.35, 0.15, 0.15, -1.75, 0, 0, glow(0xff5020, 1)); g.add(fl2);
  g.userData.anim = t => { fl.scale.x = 0.45 + Math.random() * 0.2; fl2.scale.x = 0.3 + Math.random() * 0.2; g.rotation.x = t * 4; };
  return g;
}

/* ------------------------------------------------------------------ mythical */
function dragon() {
  const g = new T.Group(), GR = 0x3fae5a, BE = 0xf4d35e;
  const k = new T.Group(); g.add(k);
  k.add(S(GR, 1.0, 0.5, 0.5, 0, 0, 0));
  k.add(S(BE, 0.85, 0.35, 0.4, 0.05, -0.15, 0));
  const nk = pointX(Cy(GR, 0.2, 0.3, 0.9, 1.1, 0.3, 0)); nk.rotation.z = -1.0; k.add(nk);
  k.add(S(GR, 0.45, 0.3, 0.32, 1.6, 0.65, 0));
  k.add(S(GR, 0.3, 0.17, 0.22, 1.95, 0.58, 0));
  [-1, 1].forEach(s => {
    k.add(S(0xffe14d, 0.07, 0.07, 0.05, 1.75, 0.78, s * 0.2, glow(0xffe14d, 0.8)));
    const h = Co(0xf6efe0, 0.06, 0.35, 1.4, 0.98, s * 0.15); h.rotation.z = 0.9; k.add(h);
  });
  let tail = k;
  const segs = [];
  for (let i = 0; i < 4; i++) {
    const seg = new T.Group(); seg.position.set(i === 0 ? -0.9 : -0.55, 0, 0); tail.add(seg);
    seg.add(S(GR, 0.35 - i * 0.06, 0.22 - i * 0.03, 0.22 - i * 0.03, -0.25, 0, 0));
    tail = seg; segs.push(seg);
  }
  tail.add(Co(0xd64545, 0.18, 0.3, -0.6, 0, 0).rotateZ(Math.PI / 2));
  for (let i = 0; i < 4; i++) k.add(Co(0xd64545, 0.1, 0.25, 0.6 - i * 0.4, 0.5, 0));
  const wings = [];
  [-1, 1].forEach(s => {
    const w = new T.Group(); w.position.set(0.1, 0.3, s * 0.35); k.add(w);
    w.add(B(GR, 0.12, 0.08, 1.6, 0.3, 0, s * 0.8));
    const mem = B(0x9be08f, 1.2, 0.03, 1.5, -0.25, -0.02, s * 0.8, mat(0x9be08f, { side: T.DoubleSide })); w.add(mem);
    wings.push({ w, s });
  });
  const ph = Math.random() * 6;
  g.userData.anim = t => {
    const a = Math.sin((t + ph) * 6) * 0.8; wings.forEach(x => x.w.rotation.x = x.s * a);
    segs.forEach((sg, i) => sg.rotation.y = Math.sin((t + ph) * 4 - i) * 0.3);
    k.position.y = -Math.sin((t + ph) * 6) * 0.12;
  };
  return g;
}
function griffin() {
  const g = new T.Group(), GO = 0xd9a441, WH = 0xffffff;
  const k = new T.Group(); g.add(k);
  k.add(S(GO, 0.85, 0.42, 0.42, -0.2, 0, 0));
  k.add(S(WH, 0.45, 0.42, 0.42, 0.45, 0.12, 0));
  k.add(S(WH, 0.3, 0.3, 0.3, 0.85, 0.45, 0));
  k.add(pointX(Co(0xffbf1f, 0.1, 0.32, 1.2, 0.4, 0)));
  [-1, 1].forEach(s => {
    k.add(S(0x111111, 0.05, 0.06, 0.04, 1.0, 0.55, s * 0.17));
    k.add(Cy(GO, 0.07, 0.06, 0.55, -0.6, -0.4, s * 0.2));
    k.add(Cy(0xffbf1f, 0.05, 0.05, 0.5, 0.35, -0.35, s * 0.2));
  });
  const tl = Cy(GO, 0.04, 0.04, 0.9, -1.25, 0.1, 0); tl.rotation.z = 1.1; k.add(tl);
  k.add(S(0x8a5a20, 0.14, 0.14, 0.14, -1.6, 0.35, 0));
  const wings = [];
  [-1, 1].forEach(s => {
    const w = new T.Group(); w.position.set(0.2, 0.25, s * 0.35); k.add(w);
    w.add(B(0xf0e6d0, 0.6, 0.06, 1.3, 0, 0, s * 0.65));
    w.add(B(0xb8873a, 0.35, 0.065, 0.5, -0.12, 0, s * 1.15));
    wings.push({ w, s });
  });
  const ph = Math.random() * 6;
  g.userData.anim = t => { const a = Math.sin((t + ph) * 9) * 0.8; wings.forEach(x => x.w.rotation.x = x.s * a); k.position.y = -Math.sin((t + ph) * 9) * 0.08; };
  return g;
}
function phoenix() {
  const b = bird({ body: 0xff6a1a, head: 0xffc83d, belly: 0xffd36b, wing: 0xff3d1a, wingTip: 0xffd23f, beak: 0xffe680, size: 1.25, flap: 0.8,
    extra: k => {
      for (let i = 0; i < 3; i++) { const f = B(0xffb020, 0.9, 0.03, 0.18, -1.0 - i * 0.1, 0.1 - i * 0.1, (i - 1) * 0.2, glow(0xff9020, 0.9)); f.rotation.y = (i - 1) * 0.3; k.add(f); }
      k.add(Co(0xffd23f, 0.06, 0.3, 0.55, 0.45, 0, 8, glow(0xffd23f, 1)));
    } });
  b.traverse(o => { if (o.isMesh) o.material = glow(o.material.color.getHex(), 0.55); });
  b.userData.fire = true;
  return b;
}

/* ------------------------------------------------------------------ world pieces */
function feather(gold) {
  const g = new T.Group();
  const c = gold ? 0xffcc2e : 0xff7eb6;
  const m = gold ? glow(0xffcc2e, 0.7) : glow(0xff7eb6, 0.35);
  const vane = S(c, 0.18, 0.5, 0.05, 0, 0, 0, m); g.add(vane);
  const tip = S(c, 0.12, 0.18, 0.045, 0.05, 0.38, 0, m); g.add(tip);
  g.add(Cy(0xffffff, 0.02, 0.02, 1.15, 0, -0.05, 0.02));
  g.rotation.z = 0.35;
  const w = new T.Group(); w.add(g); w.scale.setScalar(gold ? 1.25 : 1);
  return w;
}
function puffRaft(len, cloudMat) {
  const g = new T.Group(); const W = len * 2;
  g.add(B(0xffffff, W - 0.5, 0.35, 1.5, 0, -0.17, 0, cloudMat));
  const n = len * 2 + 1;
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + 0.45 + i * (W - 0.9) / (n - 1);
    const r = 0.5 + Math.random() * 0.25;
    const s = S(0xffffff, r * 1.05, r * 0.6, 0.85, x, -0.3, (Math.random() - 0.5) * 0.25, cloudMat);
    s.receiveShadow = true; g.add(s);
  }
  g.children.forEach(c => c.receiveShadow = true);
  return g;
}
function cloudMound(cloudMat) {
  const g = new T.Group();
  [[0, 0.45, 0, 0.75], [-0.45, 0.25, 0.2, 0.5], [0.45, 0.3, -0.1, 0.55], [0.1, 0.9, 0, 0.45]].forEach(p => {
    const s = S(0xffffff, p[3], p[3] * 0.9, p[3], p[0], p[1], p[2], cloudMat); s.receiveShadow = true; g.add(s);
  });
  return g;
}
function rainbowPost() {
  const g = new T.Group();
  const cols = [0xff5a5f, 0xffa53b, 0xffe14d, 0x5fd068, 0x4db8ff, 0x9b6bff];
  cols.forEach((c, i) => g.add(Cy(c, 0.16, 0.16, 0.18, 0, 0.09 + i * 0.18, 0, 10)));
  g.add(S(0xffffff, 0.22, 0.22, 0.22, 0, 1.2, 0, glow(0xfff6c0, 0.8)));
  return g;
}
function label(text, opts) {
  opts = opts || {};
  const c = document.createElement('canvas'); const fs = opts.size || 64;
  const ctx = c.getContext('2d'); ctx.font = `700 ${fs}px Fredoka, Trebuchet MS, sans-serif`;
  const w = Math.ceil(ctx.measureText(text).width) + fs; c.width = w; c.height = fs * 1.6;
  ctx.font = `700 ${fs}px Fredoka, Trebuchet MS, sans-serif`;
  ctx.fillStyle = opts.bg || '#ff5fa2';
  const r = fs * 0.5; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(0, 0, w, c.height, r) : ctx.rect(0, 0, w, c.height); ctx.fill();
  ctx.lineWidth = fs * 0.12; ctx.strokeStyle = opts.border || '#fff'; ctx.stroke();
  ctx.fillStyle = opts.color || '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, c.height / 2 + fs * 0.05);
  const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthWrite: false }));
  const h = opts.h || 1.2; sp.scale.set(h * w / c.height, h, 1);
  return sp;
}
function dodo() {
  const g = new T.Group(), BL = 0x8d9bb5, BL2 = 0x6e7d99;
  g.add(S(BL, 0.85, 0.8, 0.8, 0, 1.0, 0));
  g.add(S(0xc4cfdf, 0.55, 0.55, 0.45, 0, 0.9, -0.42));
  [[0, 1.35, 0.75], [-0.2, 1.2, 0.8], [0.2, 1.2, 0.8]].forEach(p => g.add(S(0xffffff, 0.22, 0.3, 0.22, p[0], p[1], p[2])));
  [-1, 1].forEach(s => {
    g.add(S(BL2, 0.12, 0.3, 0.4, s * 0.82, 1.05, 0.05));
    g.add(Cy(0xf2c84b, 0.08, 0.08, 0.4, s * 0.3, 0.2, 0));
    g.add(S(0xf2c84b, 0.15, 0.06, 0.24, s * 0.3, 0.03, -0.1));
  });
  const head = new T.Group(); head.position.set(0, 1.95, -0.3); g.add(head);
  head.add(S(BL, 0.42, 0.42, 0.42, 0, 0, 0));
  head.add(S(0xd8cfb8, 0.32, 0.28, 0.3, 0, -0.06, -0.3));
  const beak = S(0xd9c46a, 0.2, 0.2, 0.42, 0, -0.08, -0.6); head.add(beak);
  head.add(S(0x9aad55, 0.16, 0.14, 0.14, 0, -0.18, -0.95));
  [-1, 1].forEach(s => {
    head.add(S(0xffffff, 0.12, 0.12, 0.08, s * 0.22, 0.1, -0.3));
    head.add(S(0x111111, 0.07, 0.07, 0.05, s * 0.23, 0.1, -0.36));
  });
  // top hat + bowtie (shopkeeper)
  head.add(Cy(0x2b2340, 0.36, 0.36, 0.05, 0, 0.36, 0));
  head.add(Cy(0x2b2340, 0.24, 0.24, 0.45, 0, 0.6, 0));
  head.add(Cy(0xffcc2e, 0.245, 0.245, 0.08, 0, 0.42, 0));
  [-1, 1].forEach(s => { const b = Co(0x3fb68b, 0.1, 0.2, s * 0.1, 1.5, -0.55); b.rotation.z = s * Math.PI / 2; g.add(b); });
  g.userData.head = head;
  g.userData.anim = t => { head.rotation.z = Math.sin(t * 2) * 0.08; head.position.y = 1.95 + Math.abs(Math.sin(t * 3)) * 0.05; };
  return g;
}
function storeBooth() {
  const g = new T.Group();
  g.add(B(0x9a6a3b, 4.4, 1.0, 1.0, 0, 0.5, 0));
  g.add(B(0xffd23f, 4.5, 0.12, 1.1, 0, 1.04, 0));
  [-2.05, 2.05].forEach(x => g.add(Cy(0xf6efe0, 0.08, 0.08, 3.0, x, 1.5, 0.3)));
  for (let i = 0; i < 9; i++) {
    const a = B(i % 2 ? 0xffffff : 0xff5fa2, 0.5, 0.1, 1.4, -2.0 + i * 0.5, 3.05, 0.0); a.rotation.x = -0.35; g.add(a);
  }
  const sign = label('DODO DOLLAR STORE', { bg: '#7c4dff', h: 0.9 }); sign.position.set(0, 3.9, 0.3); g.add(sign);
  // goods on the counter
  [[0xff5fa2, -1.5], [0x9fe3ff, -0.7], [0xffd23f, 0.7], [0x7cf2c8, 1.5]].forEach(p => g.add(S(p[0], 0.18, 0.22, 0.18, p[1], 1.3, -0.2, glow(p[0], 0.3))));
  return g;
}
function macaroniPenguin() {
  const g = new T.Group(); const k = new T.Group(); g.add(k);
  const BK = 0x1b1e2b, WH = 0xffffff, OR = 0xff9a1f, YE = 0xffc93c;
  k.add(S(BK, 0.95, 1.25, 0.85, 0, 1.25, 0));
  k.add(S(WH, 0.75, 1.05, 0.55, 0, 1.15, -0.38));
  const head = new T.Group(); head.position.set(0, 2.55, -0.05); k.add(head);
  head.add(S(BK, 0.62, 0.58, 0.6, 0, 0, 0));
  [-1, 1].forEach(s => {
    head.add(S(0xff3b3b, 0.1, 0.1, 0.06, s * 0.27, 0.08, -0.5, glow(0xff3b3b, 0.5)));
    head.add(S(0x111111, 0.05, 0.05, 0.04, s * 0.28, 0.08, -0.55));
    // crest plumes sweeping back
    for (let i = 0; i < 5; i++) {
      const pl = new T.Group(); pl.position.set(s * 0.12, 0.32, -0.38 + i * 0.03); head.add(pl);
      const f = S(i % 2 ? YE : OR, 0.07, 0.07, 0.42 - i * 0.03, 0, 0, 0.4 - i * 0.03, glow(i % 2 ? YE : OR, 0.5));
      pl.add(f); pl.rotation.set(-0.5 - i * 0.18, s * (0.5 + i * 0.12), s * 0.3);
    }
  });
  head.add(S(0xd8582b, 0.18, 0.15, 0.32, 0, -0.12, -0.62));
  head.add(S(0xf3a0a0, 0.1, 0.06, 0.08, 0, -0.08, -0.4));
  const flips = [];
  [-1, 1].forEach(s => {
    const f = new T.Group(); f.position.set(s * 0.9, 1.75, 0); k.add(f);
    const fl = S(BK, 0.15, 0.7, 0.35, s * 0.1, -0.6, 0); fl.rotation.z = s * 0.25; f.add(fl);
    k.add(S(0xf29db0, 0.3, 0.1, 0.45, s * 0.35, 0.06, -0.25));
    flips.push({ f, s });
  });
  const halo = new T.Mesh(new T.TorusGeometry(0.55, 0.07, 10, 32), glow(0xffe680, 1.2)); halo.position.set(0, 3.45, 0); halo.rotation.x = Math.PI / 2; k.add(halo);
  g.userData = { head, flips, halo, k };
  g.userData.anim = t => {
    head.rotation.y = Math.sin(t * 0.8) * 0.25; halo.position.y = 3.45 + Math.sin(t * 2) * 0.08; halo.rotation.z = t;
    flips.forEach(x => x.f.rotation.z = x.s * (0.1 + Math.sin(t * 2) * 0.05));
  };
  return g;
}
function throne() {
  const g = new T.Group();
  const gold = glow(0xffd76a, 0.45);
  g.add(Cy(0xffd76a, 2.6, 3.0, 0.8, 0, 0.4, 0, 32, gold));
  g.add(Cy(0xfff1b8, 2.0, 2.4, 0.6, 0, 1.1, 0, 32, glow(0xfff1b8, 0.5)));
  for (let i = 0; i < 6; i++) {
    const a = Math.PI + (i / 5 - 0.5) * 2.4;
    const p = Cy(0xffe9a8, 0.22, 0.26, 4.2, Math.sin(a) * 3.3, 2.1, Math.cos(a) * 3.3, 12, glow(0xffe9a8, 0.4)); g.add(p);
    g.add(S(0xffffff, 0.4, 0.4, 0.4, p.position.x, 4.35, p.position.z, glow(0xffffff, 0.9)));
  }
  const arch = new T.Mesh(new T.TorusGeometry(3.4, 0.22, 10, 40, Math.PI), glow(0xffd76a, 0.6)); arch.position.set(0, 4.2, -3.2); g.add(arch);
  return g;
}

/* Cartoon outline: a slightly bigger dark copy of each part, drawn inside-out.
   Only parts whose geometry is centred on their origin (spheres, boxes, cylinders, cones). */
const outlineMat = new T.MeshBasicMaterial({ color: 0x1d1a3a, side: T.BackSide });
function outline(root, w) {
  w = w || 0.045;  // outline thickness in world units, the same for big and small parts
  root.updateMatrixWorld(true);
  const list = [], ws = new T.Vector3(), rs = new T.Vector3();
  root.getWorldScale(rs);
  root.traverse(o => { if (o.isMesh && !o.userData.isOutline && !o.userData.noOutline && !(o.material && o.material.transparent)) list.push(o); });
  list.forEach(o => {
    const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
    const bb = g.boundingBox, c = new T.Vector3(); bb.getCenter(c);
    if (c.length() > 0.02) return;
    o.getWorldScale(ws); ws.divide(rs);
    const h = new T.Vector3(); bb.getSize(h).multiplyScalar(0.5);
    const k = a => Math.min(4, 1 + w / Math.max(0.005, h[a] * Math.abs(ws[a])));
    const e = new T.Mesh(g, outlineMat); e.userData.isOutline = true; e.castShadow = false;
    e.scale.set(k('x'), k('y'), k('z'));
    o.add(e);
  });
  return root;
}
const HAZARDS = {
  sparrow: { make: sparrow, name: 'Sparrows', hw: 0.55, speed: 4.2, y: 1.35 },
  pigeon: { make: pigeon, name: 'Pigeons', hw: 0.65, speed: 3.4, y: 1.35 },
  seagull: { make: seagull, name: 'Seagulls', hw: 0.8, speed: 3.8, y: 1.45 },
  paperPlane: { make: paperPlane, name: 'Paper Airplanes', hw: 0.8, speed: 3.0, y: 1.3 },
  crow: { make: crow, name: 'Crows', hw: 0.7, speed: 4.8, y: 1.4 },
  goose: { make: goose, name: 'Geese Squadrons', hw: 2.3, speed: 3.3, y: 1.45 },
  propPlane: { make: propPlane, name: 'Propeller Planes', hw: 1.5, speed: 7.0, y: 1.45 },
  eagle: { make: eagle, name: 'Eagles', hw: 1.15, speed: 6.0, y: 1.5 },
  weatherBalloon: { make: weatherBalloon, name: 'Weather Balloons', hw: 0.95, speed: 1.7, y: 1.0 },
  hotAir: { make: hotAir, name: 'Hot Air Balloons', hw: 1.25, speed: 1.5, y: 1.0 },
  jet: { make: jet, name: 'Jets', hw: 2.0, speed: 11.0, y: 1.5 },
  helicopter: { make: helicopter, name: 'Helicopters', hw: 1.8, speed: 4.6, y: 1.55 },
  drone: { make: drone, name: 'Drones', hw: 0.65, speed: 5.0, y: 1.35 },
  blimp: { make: blimp, name: 'Blimps', hw: 3.6, speed: 1.9, y: 1.4 },
  ufo: { make: ufo, name: 'UFOs', hw: 1.35, speed: 5.5, y: 1.6 },
  owl: { make: owl, name: 'Owls', hw: 0.85, speed: 3.6, y: 1.4 },
  bat: { make: bat, name: 'Bats', hw: 0.65, speed: 5.4, y: 1.4 },
  satellite: { make: satellite, name: 'Satellites', hw: 1.7, speed: 2.6, y: 1.5 },
  dragon: { make: dragon, name: 'Dragons', hw: 2.4, speed: 5.8, y: 1.55 },
  griffin: { make: griffin, name: 'Griffins', hw: 1.5, speed: 6.6, y: 1.5 },
  phoenix: { make: phoenix, name: 'Phoenixes', hw: 1.2, speed: 8.0, y: 1.5 },
  rocket: { make: rocket, name: 'Rockets', hw: 1.6, speed: 13.0, y: 1.5 },
};

window.CM = { outline, bird, jet, pointX, stripedSphere, mat, glow, S, B, Cy, Co, charlotte, animCharlotte, feather, puffRaft, cloudMound, rainbowPost, label, dodo, storeBooth, macaroniPenguin, throne, HAZARDS };
})();

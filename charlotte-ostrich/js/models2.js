/* Charlotte the Ostrich: flyers for the added levels. Each faces +x, centred on (0,0,0). */
(function () {
'use strict';
const T = THREE, CM = window.CM;
const { S, B, Cy, Co, mat, glow, bird, pointX } = CM;

function flamingo() {
  return bird({ body: 0xff7eb6, belly: 0xffa3cc, head: 0xff8ec2, wing: 0xff5fa2, wingTip: 0x222222, beak: 0x2a2a2a, size: 1.0, flap: 0.8,
    extra: k => {
      const n = pointX(Cy(0xff8ec2, 0.07, 0.07, 0.7, 0.55, 0.12, 0)); k.add(n);
      [-1, 1].forEach(s => { const l = pointX(Cy(0xff5fa2, 0.04, 0.04, 1.1, -1.05, -0.12, s * 0.08)); k.add(l); });
    } });
}
function pelican() {
  return bird({ body: 0xf4f1ea, head: 0xfafafa, wing: 0xe2ddd2, wingTip: 0x333333, beak: 0xf5a623, beakLen: 0.75, size: 1.15, flap: 0.6,
    extra: k => k.add(S(0xf7b955, 0.3, 0.1, 0.09, 1.0, 0.07, 0)) });
}
function hummingbird() {
  const b = bird({ body: 0x1fbf7a, head: 0x17a86a, belly: 0xc8ffe6, wing: 0x7de8c0, beak: 0x222222, beakLen: 0.55, size: 0.55, flap: 3.5,
    extra: k => k.add(S(0xff2e63, 0.14, 0.1, 0.18, 0.5, 0.05, 0)) });
  b.userData.erratic = true; return b;
}
function parrot() {
  return bird({ body: 0xe8322b, head: 0xe8322b, belly: 0xffcf3a, wing: 0x2a7de1, wingTip: 0xffcf3a, tail: 0x2a7de1, beak: 0xf2f2f2, beakLen: 0.2, size: 0.95 });
}
function thunderbird() {
  const b = bird({ body: 0x2c4bd1, head: 0x2c4bd1, belly: 0xffd23f, wing: 0x1f36a3, wingTip: 0xffd23f, tail: 0xffd23f, beak: 0xffd23f, size: 1.9, flap: 0.5,
    extra: k => {
      for (let i = 0; i < 3; i++) { const z = B(0xffe14d, 0.08, 0.04, 0.5, -0.1 + i * 0.25, 0.25, (i % 2 ? 1 : -1) * 0.12, glow(0xffe14d, 1)); z.rotation.y = i % 2 ? 0.6 : -0.6; k.add(z); }
    } });
  return b;
}
function kite() {
  const g = new T.Group(), k = new T.Group(); g.add(k);
  const cols = [[0xff4f9a, 0x3fd6a8], [0xffc93c, 0x5aa8ff], [0x9b6bff, 0xff8a3d]][Math.floor(Math.random() * 3)];
  [[0, 0.35, cols[0]], [0, -0.35, cols[1]]].forEach(p => { const d = B(p[2], 0.7, 0.7, 0.04, 0, p[1] * 0.7, 0); d.rotation.z = Math.PI / 4; d.scale.set(0.55, 0.55, 0.04); k.add(d); });
  k.add(B(0x5a3a1a, 0.04, 1.2, 0.05, 0, 0, 0));
  k.add(B(0x5a3a1a, 0.9, 0.04, 0.05, 0, 0.1, 0));
  const tail = [];
  for (let i = 0; i < 4; i++) { const t = B(i % 2 ? cols[0] : cols[1], 0.14, 0.08, 0.08, -0.3 - i * 0.3, -0.7 - i * 0.12, 0); g.add(t); tail.push(t); }
  k.rotation.y = Math.PI / 2;
  const ph = Math.random() * 6;
  g.userData.anim = t => { k.rotation.z = Math.sin((t + ph) * 2) * 0.25; tail.forEach((b, i) => b.position.y = -0.7 - i * 0.12 + Math.sin((t + ph) * 4 - i) * 0.1); };
  g.userData.bob = 0.4;
  return g;
}
function hangGlider() {
  const g = new T.Group();
  const geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.BufferAttribute(new Float32Array([1.0, 0.3, 0, -0.6, 0, 1.8, -0.6, 0, -1.8]), 3)); geom.computeVertexNormals();
  const w = new T.Mesh(geom, mat([0xff5a5f, 0x3c9bff, 0xffc93c][Math.floor(Math.random() * 3)], { side: T.DoubleSide })); w.castShadow = true; g.add(w);
  g.add(B(0x333333, 0.04, 0.7, 0.04, 0.1, -0.3, 0));
  g.add(B(0x333333, 0.04, 0.04, 1.2, 0.1, -0.65, 0));
  g.add(B(0x3a7d44, 0.8, 0.22, 0.25, -0.1, -0.78, 0));
  g.add(S(0xf2c4a0, 0.15, 0.15, 0.15, 0.35, -0.72, 0));
  g.add(S(0xff4f4f, 0.16, 0.08, 0.16, 0.37, -0.62, 0));
  g.userData.anim = t => { g.rotation.x = Math.sin(t * 1.2) * 0.1; };
  return g;
}
function butterflies() {
  const g = new T.Group(); const flaps = [];
  [[0.8, 0.2, 0.3], [-0.4, -0.2, -0.3], [-1.1, 0.3, 0.2]].forEach((p, i) => {
    const b = new T.Group(); b.position.set(p[0], p[1], p[2]); g.add(b);
    b.add(Cy(0x222222, 0.04, 0.04, 0.35, 0, 0, 0).rotateZ(Math.PI / 2));
    const c = [0xff8a3d, 0x5aa8ff, 0xff4f9a][i];
    [-1, 1].forEach(s => { const w = new T.Group(); b.add(w); w.add(S(c, 0.2, 0.03, 0.22, 0.05, 0, s * 0.22)); w.add(S(0xffe14d, 0.12, 0.031, 0.13, -0.1, 0, s * 0.18)); flaps.push({ w, s }); });
  });
  const ph = Math.random() * 6;
  g.userData.anim = t => { flaps.forEach(f => f.w.rotation.x = f.s * Math.sin((t + ph) * 22) * 0.9); g.children.forEach((b, i) => b.position.y = Math.sin((t + ph) * 3 + i * 2) * 0.25); };
  return g;
}
function beeSwarm() {
  const g = new T.Group(); const bees = [];
  for (let i = 0; i < 7; i++) {
    const b = new T.Group(); g.add(b);
    b.add(S(0xffcc1f, 0.17, 0.13, 0.13, 0, 0, 0));
    b.add(Cy(0x222222, 0.135, 0.135, 0.05, -0.03, 0, 0).rotateZ(Math.PI / 2));
    b.add(Cy(0x222222, 0.11, 0.11, 0.05, -0.11, 0, 0).rotateZ(Math.PI / 2));
    b.add(S(0xffffff, 0.08, 0.02, 0.12, 0, 0.12, 0.05, mat(0xeaf6ff)));
    b.add(S(0xffffff, 0.08, 0.02, 0.12, 0, 0.12, -0.05, mat(0xeaf6ff)));
    bees.push({ b, ph: Math.random() * 6, ox: (Math.random() - 0.5) * 2.2, oz: (Math.random() - 0.5) * 1.1, oy: (Math.random() - 0.5) * 0.6 });
  }
  g.userData.anim = t => bees.forEach(e => e.b.position.set(e.ox + Math.sin(t * 5 + e.ph) * 0.25, e.oy + Math.sin(t * 7 + e.ph) * 0.15, e.oz + Math.cos(t * 4 + e.ph) * 0.15));
  return g;
}
function parachutist() {
  const g = new T.Group();
  const cols = [0xff5a5f, 0xffffff];
  const can = new T.Mesh(CM.stripedSphere(cols[0], cols[1], 8), mat(0xffffff, { vertexColors: true, side: T.DoubleSide }));
  can.scale.set(1.2, 0.6, 1.2); can.position.y = 1.4; can.castShadow = true; can.userData.noOutline = true; g.add(can);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(p => { const l = B(0x666666, 0.02, 1.2, 0.02, p[0] * 0.5, 0.75, p[1] * 0.5); l.rotation.set(p[1] * 0.4, 0, -p[0] * 0.4); g.add(l); });
  g.add(B(0x3c6fd1, 0.3, 0.45, 0.25, 0, 0, 0));
  g.add(S(0xf2c4a0, 0.15, 0.15, 0.15, 0, 0.33, 0));
  g.add(S(0xffc93c, 0.17, 0.09, 0.17, 0, 0.42, 0));
  [-1, 1].forEach(s => g.add(B(0x2a2a2a, 0.09, 0.35, 0.09, 0, -0.38, s * 0.08)));
  const ph = Math.random() * 6;
  g.userData.anim = t => { g.rotation.z = Math.sin((t + ph) * 1.5) * 0.12; };
  g.userData.bob = 0.3;
  return g;
}
function lanterns() {
  const g = new T.Group(); const ls = [];
  [[1.0, 0.2, 0.2], [-0.2, -0.1, -0.3], [-1.2, 0.3, 0.25]].forEach(p => {
    const l = new T.Group(); l.position.set(p[0], p[1], p[2]); g.add(l);
    l.add(Cy(0xff9a3d, 0.28, 0.2, 0.6, 0, 0, 0, 10, glow(0xff9a3d, 0.9)));
    l.add(Cy(0xffe14d, 0.12, 0.12, 0.05, 0, -0.32, 0, 8, glow(0xffe14d, 1)));
    ls.push(l);
  });
  const ph = Math.random() * 6;
  g.userData.anim = t => ls.forEach((l, i) => { l.position.y = [0.2, -0.1, 0.3][i] + Math.sin((t + ph) * 1.4 + i) * 0.15; });
  return g;
}
function fighterSquad() {
  const g = new T.Group(); const subs = [];
  [[1.6, 0, 0], [-0.4, 0, 0.55], [-0.4, 0, -0.55]].forEach(p => {
    const j = CM.jet(); j.scale.setScalar(0.55); j.position.set(p[0], p[1], p[2]); g.add(j); subs.push(j);
    j.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHex() === 0x3b6fd1) o.material = mat(0xe23b3b); });
  });
  g.userData.anim = t => subs.forEach(j => j.userData.anim(t));
  return g;
}
function biplane() {
  const g = new T.Group(), Y = 0xffc93c, R = 0xe23b3b;
  const body = new T.Group(); g.add(body);
  body.add(pointX(Cy(Y, 0.28, 0.18, 2.0, 0, 0, 0)));
  body.add(S(R, 0.3, 0.3, 0.3, 1.0, 0, 0));
  body.add(B(Y, 0.55, 0.07, 2.6, 0.2, 0.45, 0));
  body.add(B(Y, 0.55, 0.07, 2.6, 0.2, -0.2, 0));
  [-1, 1].forEach(s => body.add(B(0x5a3a1a, 0.04, 0.65, 0.04, 0.2, 0.12, s * 1.0)));
  body.add(B(R, 0.35, 0.5, 0.05, -0.9, 0.25, 0));
  body.add(B(Y, 0.3, 0.05, 0.9, -0.9, 0.05, 0));
  body.add(S(0x8b5a2b, 0.14, 0.14, 0.14, -0.1, 0.32, 0));
  const prop = new T.Group(); prop.position.set(1.18, 0, 0); body.add(prop);
  prop.add(B(0x333333, 0.05, 0.9, 0.1, 0, 0, 0));
  const ph = Math.random() * 6;
  g.userData.anim = t => { prop.rotation.x = t * 40; body.rotation.x = ((t + ph) % 4 < 1) ? ((t + ph) % 4) * Math.PI * 2 : 0; };
  return g;
}
function witch() {
  const g = new T.Group();
  g.add(pointX(Cy(0x8b5a2b, 0.05, 0.05, 2.0, 0, 0, 0)));
  g.add(pointX(Co(0xd9a441, 0.22, 0.5, -1.15, 0, 0)).rotateZ(Math.PI));
  g.add(Co(0x6b3fa0, 0.35, 0.7, 0, 0.35, 0));
  g.add(S(0x8be87a, 0.17, 0.17, 0.17, 0.05, 0.82, 0));
  g.add(S(0xff8a3d, 0.2, 0.12, 0.2, -0.05, 0.85, 0));
  g.add(Cy(0x2b2340, 0.3, 0.3, 0.03, 0.05, 0.95, 0));
  g.add(Co(0x2b2340, 0.17, 0.5, 0.0, 1.2, 0));
  g.add(S(0x111111, 0.03, 0.03, 0.03, 0.2, 0.85, 0.07));
  const cape = B(0x2b2340, 0.6, 0.5, 0.05, -0.3, 0.4, 0); g.add(cape);
  g.add(S(0x2b2340, 0.12, 0.1, 0.12, -0.45, 0.15, 0)); // cat
  g.add(Co(0x2b2340, 0.04, 0.1, -0.42, 0.27, 0.05));
  g.add(Co(0x2b2340, 0.04, 0.1, -0.42, 0.27, -0.05));
  const ph = Math.random() * 6;
  g.userData.anim = t => { cape.rotation.z = Math.sin((t + ph) * 8) * 0.2; g.rotation.z = Math.sin((t + ph) * 2) * 0.12; };
  g.userData.bob = 0.35;
  return g;
}
function flyingCarpet() {
  const g = new T.Group(); const segs = [];
  for (let i = 0; i < 6; i++) {
    const seg = B(i % 2 ? 0xc0263e : 0xd93a52, 0.5, 0.06, 1.4, -1.25 + i * 0.5, 0, 0); g.add(seg); segs.push(seg);
    g.add(B(0xffd23f, 0.5, 0.065, 0.1, -1.25 + i * 0.5, 0, 0.7)); g.add(B(0xffd23f, 0.5, 0.065, 0.1, -1.25 + i * 0.5, 0, -0.7));
  }
  g.add(S(0x3a3a8a, 0.2, 0.25, 0.2, 0, 0.3, 0)); g.add(S(0xd9a441, 0.14, 0.14, 0.14, 0, 0.6, 0)); g.add(S(0xffffff, 0.18, 0.1, 0.18, 0, 0.72, 0));
  const ph = Math.random() * 6;
  g.userData.anim = t => { segs.forEach((s, i) => s.position.y = Math.sin((t + ph) * 5 - i) * 0.1); };
  g.userData.bob = 0.25;
  return g;
}
function pegasus() {
  const g = new T.Group(), Wt = 0xffffff, M = 0x8fd0ff; const k = new T.Group(); g.add(k);
  k.add(S(Wt, 0.85, 0.42, 0.4, 0, 0, 0));
  const nk = pointX(Cy(Wt, 0.15, 0.22, 0.7, 0.85, 0.35, 0)); nk.rotation.z = -0.7; k.add(nk);
  k.add(S(Wt, 0.32, 0.18, 0.18, 1.2, 0.65, 0));
  k.add(S(M, 0.3, 0.12, 0.08, 0.85, 0.6, 0));
  k.add(S(0x111111, 0.04, 0.04, 0.03, 1.27, 0.72, 0.13)); k.add(S(0x111111, 0.04, 0.04, 0.03, 1.27, 0.72, -0.13));
  k.add(Co(Wt, 0.05, 0.15, 1.1, 0.85, 0));
  const legs = [];
  [[0.55, 1], [0.55, -1], [-0.55, 1], [-0.55, -1]].forEach(p => { const l = new T.Group(); l.position.set(p[0], -0.25, p[1] * 0.2); k.add(l); l.add(Cy(Wt, 0.06, 0.05, 0.6, 0, -0.3, 0)); l.add(Cy(0xd9a441, 0.07, 0.07, 0.08, 0, -0.62, 0)); legs.push(l); });
  const tl = S(M, 0.4, 0.1, 0.1, -1.05, 0.05, 0); tl.rotation.z = 0.5; k.add(tl);
  const wings = [];
  [-1, 1].forEach(s => { const w = new T.Group(); w.position.set(0.15, 0.3, s * 0.3); k.add(w); w.add(B(Wt, 0.6, 0.05, 1.4, 0, 0, s * 0.7)); w.add(B(0xffe680, 0.35, 0.055, 0.5, -0.15, 0, s * 1.25)); wings.push({ w, s }); });
  const ph = Math.random() * 6;
  g.userData.anim = t => { const a = Math.sin((t + ph) * 7) * 0.8; wings.forEach(x => x.w.rotation.x = x.s * a); legs.forEach((l, i) => l.rotation.z = Math.sin((t + ph) * 7 + i) * 0.4); k.position.y = -Math.sin((t + ph) * 7) * 0.1; };
  return g;
}
function shuttle() {
  const g = new T.Group();
  g.add(pointX(Cy(0xf4f4f4, 0.38, 0.4, 2.8, 0, 0, 0)));
  g.add(pointX(Co(0x2a2a2a, 0.38, 0.7, 1.75, 0, 0)));
  const geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.BufferAttribute(new Float32Array([0.6, -0.1, 0, -1.4, -0.1, 1.3, -1.4, -0.1, -1.3]), 3)); geom.computeVertexNormals();
  const w = new T.Mesh(geom, mat(0xe8e8e8, { side: T.DoubleSide })); w.castShadow = true; g.add(w);
  g.add(B(0xe8e8e8, 0.6, 0.8, 0.06, -1.1, 0.5, 0));
  g.add(B(0x2a2a2a, 1.8, 0.1, 0.6, -0.2, -0.36, 0));
  g.add(S(0x3a5ad1, 0.25, 0.1, 0.25, 0.8, 0.28, 0));
  const fl = S(0xffb020, 0.5, 0.25, 0.25, -1.8, 0, 0, glow(0xffb020, 1)); g.add(fl);
  g.userData.anim = t => { fl.scale.x = 0.4 + Math.random() * 0.2; };
  return g;
}
function comet() {
  const g = new T.Group();
  g.add(S(0xbfe8ff, 0.55, 0.55, 0.55, 0, 0, 0, glow(0xbfe8ff, 0.9)));
  g.add(S(0x8a9bb0, 0.4, 0.4, 0.4, 0.1, 0.05, 0.1));
  const tail = new T.Mesh(new T.ConeGeometry(0.55, 4, 16, 1, true), new T.MeshBasicMaterial({ color: 0x9fe3ff, transparent: true, opacity: 0.45, depthWrite: false }));
  tail.rotation.z = Math.PI / 2; tail.position.x = -2.2; g.add(tail);
  const sparks = [];
  for (let i = 0; i < 6; i++) { const s = S(0xffffff, 0.08, 0.08, 0.08, -1 - i * 0.5, 0, 0, glow(0xffffff, 1)); g.add(s); sparks.push(s); }
  g.userData.anim = t => sparks.forEach((s, i) => { s.position.y = Math.sin(t * 9 + i * 2) * 0.25; s.position.z = Math.cos(t * 7 + i) * 0.25; });
  return g;
}

Object.assign(CM.HAZARDS, {
  flamingo: { make: flamingo, name: 'Flamingos', hw: 1.15, speed: 3.6, y: 1.45 },
  pelican: { make: pelican, name: 'Pelicans', hw: 1.2, speed: 3.2, y: 1.5 },
  kite: { make: kite, name: 'Kites', hw: 0.8, speed: 2.2, y: 1.6 },
  butterfly: { make: butterflies, name: 'Butterfly Flocks', hw: 1.5, speed: 2.6, y: 1.3 },
  hangGlider: { make: hangGlider, name: 'Hang Gliders', hw: 1.5, speed: 4.0, y: 1.9 },
  hummingbird: { make: hummingbird, name: 'Hummingbirds', hw: 0.55, speed: 6.5, y: 1.35 },
  parrot: { make: parrot, name: 'Parrots', hw: 0.85, speed: 4.6, y: 1.4 },
  beeSwarm: { make: beeSwarm, name: 'Bee Swarms', hw: 1.4, speed: 3.0, y: 1.3 },
  parachutist: { make: parachutist, name: 'Skydivers', hw: 1.3, speed: 1.9, y: 1.0 },
  lantern: { make: lanterns, name: 'Sky Lanterns', hw: 1.6, speed: 1.5, y: 1.3 },
  fighterSquad: { make: fighterSquad, name: 'Fighter Jet Squadrons', hw: 2.6, speed: 12.0, y: 1.5 },
  biplane: { make: biplane, name: 'Stunt Biplanes', hw: 1.4, speed: 7.0, y: 1.45 },
  witch: { make: witch, name: 'Witches on Broomsticks', hw: 1.15, speed: 6.0, y: 1.2 },
  carpet: { make: flyingCarpet, name: 'Flying Carpets', hw: 1.6, speed: 4.6, y: 1.25 },
  pegasus: { make: pegasus, name: 'Pegasi', hw: 1.6, speed: 6.4, y: 1.55 },
  shuttle: { make: shuttle, name: 'Space Shuttles', hw: 2.2, speed: 10.0, y: 1.5 },
  comet: { make: comet, name: 'Comets', hw: 0.8, speed: 9.0, y: 1.4 },
  thunderbird: { make: thunderbird, name: 'Thunderbirds', hw: 1.9, speed: 7.0, y: 1.6 },
});
})();

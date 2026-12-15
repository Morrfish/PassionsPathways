// RENAGADE: people and zombies built from the Blender body (js/models.js).
// 30 zombie looks, mini + mega zombies, the Hollow Titan boss, survivors, Sarah and Zach.
'use strict';
const ACTORS = (() => {
  const A = {};
  let human = null; // { scene, animations }
  A.vehicles = null;

  function b64ToBuf(b64) {
    const bin = atob(b64), buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    return buf.buffer;
  }
  A.load = () => new Promise((res, rej) => {
    const ld = new GLTFLoader();
    ld.parse(b64ToBuf(RENAGADE_MODELS.humanoid), '', g => {
      human = g;
      ld.parse(b64ToBuf(RENAGADE_MODELS.vehicles), '', v => { A.vehicles = v.scene; res(); }, rej);
    }, rej);
  });

  // ---------- cloning a skinned model ----------
  function parallel(a, b, cb) { cb(a, b); for (let i = 0; i < a.children.length; i++) parallel(a.children[i], b.children[i], cb); }
  function cloneSkinned(src) {
    const clone = src.clone(true);
    const srcOf = new Map(), cloneOf = new Map();
    parallel(src, clone, (a, b) => { srcOf.set(b, a); cloneOf.set(a, b); });
    clone.traverse(n => {
      if (!n.isSkinnedMesh) return;
      const s = srcOf.get(n);
      n.skeleton = s.skeleton.clone();
      n.bindMatrix.copy(s.bindMatrix);
      n.skeleton.bones = s.skeleton.bones.map(b => cloneOf.get(b));
      n.bind(n.skeleton, n.bindMatrix);
      n.frustumCulled = false;
    });
    return clone;
  }
  function bones(model) { const m = {}; model.traverse(o => { if (o.isBone) m[o.name] = o; }); return m; }
  // stick obj onto a bone, given where it should sit on the model in its rest pose
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion();
  function attach(model, bone, obj, pos, rot) {
    // positions are given for the unscaled model standing at the origin
    const sc = model.scale.x; model.scale.setScalar(1);
    const par = model.parent; if (par) par.remove(model);
    model.updateMatrixWorld(true);
    if (par) par.add(model);
    model.scale.setScalar(sc);
    bone.add(obj);
    _v.set(pos[0], pos[1], pos[2]);
    obj.position.copy(bone.worldToLocal(_v));
    bone.getWorldQuaternion(_q);
    const want = new THREE.Quaternion().setFromEuler(new THREE.Euler(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0));
    obj.quaternion.copy(_q.invert().multiply(want));
    return obj;
  }

  // ---------- animation helper ----------
  class Anim {
    constructor(model) {
      this.mixer = new THREE.AnimationMixer(model);
      this.actions = {};
      for (const c of human.animations) this.actions[c.name] = this.mixer.clipAction(c);
      for (const n of ['attack', 'hit', 'die', 'slam', 'roar']) { const a = this.actions[n]; a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; }
      this.cur = null; this.curName = '';
    }
    play(name, fade = 0.25, speed = 1, restart = false) {
      const a = this.actions[name]; if (!a) return;
      a.timeScale = speed;
      if (this.curName === name && !restart) return a;
      a.reset(); a.enabled = true; a.setEffectiveWeight(1);
      if (this.cur && fade > 0) a.crossFadeFrom(this.cur, fade, false); else if (this.cur) this.cur.stop();
      a.play(); this.cur = a; this.curName = name;
      return a;
    }
    update(dt) { this.mixer.update(dt); }
  }
  A.Anim = Anim;

  // ---------- looks ----------
  const lookCache = {};
  function zombieLook(i) {
    if (lookCache[i]) return lookCache[i];
    TEX.setSeed(1000 + i * 37);
    const pick = arr => arr[(i * 7 + arr.length * 3 + ((i * i) % 5)) % arr.length];
    const skinCols = [[52, 82, 42], [40, 70, 46], [62, 86, 36], [46, 62, 40], [36, 66, 52], [56, 76, 30], [44, 74, 38]];
    const glows = ['#66ff66', '#44ff88', '#88ff44', '#55ffaa'];
    const shirts = [[90, 70, 50], [40, 50, 70], [120, 30, 30], [60, 60, 60], [30, 60, 40], [140, 120, 90], [24, 24, 28], [100, 90, 40], [70, 40, 70], [150, 140, 130], [40, 70, 90], [110, 60, 30]];
    const pants = [[40, 45, 70], [60, 50, 40], [30, 30, 30], [70, 70, 60], [50, 60, 40], [80, 70, 55]];
    const skin = skinCols[i % skinCols.length], glow = glows[(i >> 1) % glows.length];
    const shirt = shirts[(i * 5) % shirts.length], pant = pants[(i * 3) % pants.length];
    const skinTex = TEX.make('skin', { col: skin, seed: 300 + i, bump: true });
    const veinTex = TEX.make('veins', { glow, n: 12 + (i % 4) * 3, seed: 400 + i, bump: false });
    const skinStr = skin.join(',');
    const mk = (t, extra = {}) => new THREE.MeshPhongMaterial(Object.assign({ map: t.map, bumpMap: t.bump, bumpScale: 0.03, shininess: 12, specular: 0x222222 }, extra));
    const L = {
      Skin: mk(skinTex, { emissiveMap: veinTex.map, emissive: new THREE.Color(glow), emissiveIntensity: 0.9, shininess: 30, specular: 0x334433 }),
      Shirt: mk(TEX.make('cloth', { col: shirt, skin: skinStr, torn: 3 + (i % 5), plaid: i % 6 === 2, stripes: i % 7 === 3, stains: 4 + (i % 4), seed: 500 + i })),
      Pants: mk(TEX.make('cloth', { col: pant, skin: skinStr, torn: 2 + (i % 3), stains: 3, seed: 600 + i })),
      Shoes: new THREE.MeshPhongMaterial({ color: i % 4 === 0 ? 0x4a5a3a : 0x1a1612, shininess: 5 }), // some lost their shoes
      hair: [null, 'short', 'long', 'messy', 'bald', 'short', 'cap'][i % 7],
      hairCol: [[30, 24, 18], [70, 50, 30], [20, 20, 20], [110, 90, 60], [60, 60, 60]][i % 5],
      build: [1, 1.12, 0.9, 1.05, 1.2, 0.95][i % 6],
      glow,
      jawless: i % 9 === 4,
    };
    lookCache[i] = L;
    return L;
  }
  A.ZOMBIE_LOOKS = 30;

  const humanMats = {};
  function plainMat(col, shine = 8) { return new THREE.MeshPhongMaterial({ color: new THREE.Color(col[0] / 255, col[1] / 255, col[2] / 255).convertSRGBToLinear(), shininess: shine, specular: 0x181818 }); }
  function clothMat(col, opts = {}) { const t = TEX.make('cloth', Object.assign({ col, torn: 0, stains: 1, skin: '0,0,0' }, opts)); return new THREE.MeshPhongMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 0.02, shininess: 6 }); }
  const PEOPLE = {
    zach: { skin: [214, 170, 140], shirt: [52, 46, 42], pants: [40, 48, 70], shoes: [40, 30, 24], hair: 'short', hairCol: [86, 56, 30], backpack: true },
    sarah: { skin: [232, 190, 165], shirt: [40, 80, 170], pants: [50, 70, 110], shoes: [220, 220, 220], hair: 'ponytail', hairCol: [226, 196, 120], eyes: [60, 120, 220], scale: 0.93 },
    marcus: { skin: [110, 72, 50], shirt: [150, 90, 40], pants: [40, 40, 44], shoes: [30, 26, 20], hair: 'beanie', hairCol: [90, 90, 96] },
    rosa: { skin: [196, 146, 108], shirt: [110, 170, 190], pants: [110, 170, 190], shoes: [230, 230, 230], hair: 'bun', hairCol: [24, 20, 18], scale: 0.95 },
    dale: { skin: [220, 176, 146], shirt: [150, 40, 30], plaid: true, pants: [50, 60, 90], shoes: [70, 50, 30], hair: 'cap', hairCol: [160, 30, 30], beard: [120, 90, 60] },
    tess: { skin: [210, 170, 130], shirt: [70, 80, 50], pants: [80, 80, 60], shoes: [30, 30, 26], hair: 'short', hairCol: [20, 18, 16], scale: 0.97, gun: 'rifle' },
    lou: { skin: [92, 60, 44], shirt: [100, 100, 104], pants: [24, 24, 26], shoes: [20, 20, 20], hair: 'bald', hairCol: [0, 0, 0], scale: 1.08, bulk: 1.18, gun: 'shotgun' },
  };
  A.PEOPLE = PEOPLE;

  // ---------- heads: eyes, hair, mouth ----------
  function headParts(model, B, look, zombie, eyeCol) {
    const head = B.head;
    if (zombie) {
      const em = new THREE.MeshBasicMaterial({ color: look.glow || '#8f8' });
      for (const s of [-1, 1]) attach(model, head, new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), em), [s * 0.042, 1.722, 0.116]);
      const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.06, look.jawless ? 0.05 : 0.02, 0.02), new THREE.MeshBasicMaterial({ color: 0x0a0505 }));
      attach(model, head, mouth, [0, 1.645, 0.114]);
    } else {
      const white = new THREE.MeshPhongMaterial({ color: 0xeeeeee, shininess: 60 });
      const iris = new THREE.MeshPhongMaterial({ color: new THREE.Color(...(eyeCol || [70, 50, 30]).map(c => c / 255)), shininess: 80 });
      for (const s of [-1, 1]) {
        attach(model, head, new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), white), [s * 0.04, 1.722, 0.113]);
        attach(model, head, new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), iris), [s * 0.04, 1.722, 0.126]);
        attach(model, head, new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.007, 0.01), new THREE.MeshBasicMaterial({ color: 0x2a1a10 })), [s * 0.042, 1.749, 0.121], [0, 0, s * -0.12]);
      }
      attach(model, head, new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.008, 0.01), new THREE.MeshBasicMaterial({ color: 0x6a3a30 })), [0, 1.652, 0.116]);
    }
    const hc = look.hairCol || [40, 30, 20];
    const hm = new THREE.MeshPhongMaterial({ map: TEX.make('hair', { col: hc, bump: false, seed: hc[0] + hc[1] }).map, shininess: 25, specular: 0x333333 });
    const cap = (sx, sy, sz, y, z) => { const g = new THREE.SphereGeometry(0.122, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55); const m = new THREE.Mesh(g, hm); m.scale.set(sx, sy, sz); attach(model, head, m, [0, y, z]); return m; };
    switch (look.hair) {
      case 'short': cap(0.93, 1.0, 1.05, 1.705, -0.005); break;
      case 'messy': cap(1.0, 1.15, 1.1, 1.70, -0.01); break;
      case 'long': cap(0.95, 1.05, 1.08, 1.705, -0.01); attach(model, head, new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.06), hm), [0, 1.62, -0.09]); break;
      case 'ponytail': {
        cap(0.96, 1.05, 1.08, 1.705, -0.008);
        attach(model, head, new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.16, 0.05), hm), [0, 1.66, -0.09]);
        const pt = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.2, 4, 8), hm);
        attach(model, head, pt, [0, 1.6, -0.14], [0.35, 0, 0]);
        break;
      }
      case 'bun': cap(0.94, 1.0, 1.05, 1.705, -0.005); attach(model, head, new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), hm), [0, 1.78, -0.08]); break;
      case 'beanie': { const m = cap(1.0, 1.1, 1.08, 1.71, -0.005); m.material = plainMat(hc, 4); break; }
      case 'cap': {
        const m = cap(0.98, 0.95, 1.06, 1.725, 0); m.material = plainMat(hc, 10);
        attach(model, head, new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.012, 0.1), m.material), [0, 1.74, 0.13], [-0.15, 0, 0]);
        break;
      }
    }
    if (look.beard) attach(model, head, new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.06), plainMat(look.beard, 4)), [0, 1.62, 0.07]);
  }

  // ---------- builders ----------
  function baseModel() {
    const m = cloneSkinned(human.scene);
    m.traverse(o => { if (o.isMesh) { o.castShadow = false; o.userData.slot = o.material.name; } });
    return m;
  }
  function applyMats(model, mats) { model.traverse(o => { if (o.isMesh && o.userData.slot && mats[o.userData.slot]) o.material = mats[o.userData.slot]; }); }

  A.makeZombie = (type, lookId) => {
    const look = zombieLook(lookId % A.ZOMBIE_LOOKS);
    const model = baseModel();
    applyMats(model, look);
    const B = bones(model);
    headParts(model, B, look, true);
    // body shape
    const bw = look.build;
    if (B.spine) B.spine.scale.set(bw, 1, bw);
    if (B.chest) B.chest.scale.set(bw, 1, bw);
    const root = new THREE.Group(); root.add(model);
    if (type === 'mini') {
      model.scale.setScalar(0.36);
      B.head.scale.setScalar(1.6);
      B.chest.scale.set(0.9, 1, 0.9);
    } else if (type === 'mega') {
      model.scale.setScalar(1.45);
      B.chest.scale.set(1.5, 1.05, 1.4); B.spine.scale.set(1.35, 1, 1.35);
      B.upperarmL.scale.set(1.35, 1, 1.35); B.upperarmR.scale.set(1.35, 1, 1.35);
      B.head.scale.setScalar(0.75);
      // lumpy growths with glowing veins
      const gm = look.Skin;
      for (const [bn, p, r] of [['chest', [0.12, 1.45, -0.08], 0.11], ['chest', [-0.1, 1.5, -0.1], 0.09], ['upperarmR', [-0.3, 1.38, -0.02], 0.07], ['spine', [0.05, 1.25, -0.1], 0.08]]) {
        attach(model, B[bn], new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), gm), p);
      }
    } else if (type === 'boss') {
      model.scale.setScalar(4.0);
      B.chest.scale.set(1.6, 1.1, 1.5); B.spine.scale.set(1.4, 1, 1.4);
      B.upperarmL.scale.set(1.5, 1.1, 1.5); B.upperarmR.scale.set(1.5, 1.1, 1.5);
      B.forearmL.scale.set(1.4, 1.05, 1.4); B.forearmR.scale.set(1.4, 1.05, 1.4);
      B.head.scale.setScalar(0.85);
      const bone = new THREE.MeshPhongMaterial({ color: 0xcfc6a8, shininess: 30 });
      const spike = r => new THREE.Mesh(new THREE.ConeGeometry(r, r * 5, 6), bone);
      for (let k = 0; k < 6; k++) attach(model, B.spine, spike(0.025), [0, 1.2 + k * 0.06, -0.12], [-1.2, 0, 0]);
      for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) attach(model, B.chest, spike(0.03), [s * (0.16 + k * 0.04), 1.5 + k * 0.01, -0.02], [0, 0, -s * (0.6 + k * 0.2)]); }
      for (const s of [-1, 1]) attach(model, B.head, spike(0.02), [s * 0.07, 1.82, -0.02], [0, 0, -s * 0.5]);
      look.Skin = look.Skin.clone(); look.Skin.emissiveIntensity = 2.6;
      applyMats(model, look);
    }
    const anim = new Anim(model);
    return { root, model, B, anim, look };
  };

  A.makePerson = id => {
    const P = PEOPLE[id];
    const model = baseModel();
    const key = id;
    if (!humanMats[key]) humanMats[key] = {
      Skin: plainMat(P.skin, 14),
      Shirt: clothMat(P.shirt, { plaid: P.plaid, stains: id === 'sarah' ? 0 : 2, seed: 900 + id.length }),
      Pants: clothMat(P.pants, { stains: 1, seed: 950 + id.length }),
      Shoes: plainMat(P.shoes, 10),
    };
    applyMats(model, humanMats[key]);
    const B = bones(model);
    headParts(model, B, P, false, P.eyes);
    if (P.bulk) { B.chest.scale.set(P.bulk, 1, P.bulk); B.spine.scale.set(P.bulk, 1, P.bulk); }
    if (P.backpack) attach(model, B.chest, new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.38, 0.16), plainMat([60, 66, 44], 6)), [0, 1.36, -0.18]);
    if (P.scale) model.scale.setScalar(P.scale);
    let gun = null;
    if (P.gun) {
      gun = A.gunModel(P.gun);
    }
    const root = new THREE.Group(); root.add(model);
    if (gun) root.add(gun);
    const p = { root, model, B, anim: new Anim(model), gun };
    // the gun follows the right hand but always points where the person faces
    p.updateGun = () => {
      if (!gun) return;
      B.handR.getWorldPosition(_v); root.worldToLocal(_v);
      gun.position.copy(_v); gun.position.y += 0.03;
    };
    return p;
  };

  // ---------- vehicles + guns from vehicles.glb ----------
  const GUNMATS = {};
  A.gunModel = kind => {
    const src = A.vehicles.getObjectByName(kind);
    const g = src.clone(true);
    g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
    return g;
  };
  A.vehicleModel = (kind, opts = {}) => {
    const src = A.vehicles.getObjectByName(kind);
    const g = src.clone(true);
    g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
    const paintCol = opts.color != null ? new THREE.Color(opts.color) : new THREE.Color(0x7a2020);
    const c255 = [paintCol.r * 255 | 0, paintCol.g * 255 | 0, paintCol.b * 255 | 0];
    const paint = opts.burnt ? new THREE.MeshPhongMaterial({ color: 0x1a1612, shininess: 2 })
      : opts.rust ? TEX.mat('rust', { seed: 70 })
        : TEX.mat('paint', { col: c255, seed: c255[0] + c255[1] * 3, shine: 40, spec: 0x555555, bumpScale: 0.01 });
    const wheels = [];
    g.traverse(o => {
      if (o.isMesh) {
        const n = o.material.name;
        if (n === 'Paint' || n === 'BusYellow' || n === 'Trailer') o.material = (n === 'Paint' || opts.burnt || opts.rust) ? paint : (n === 'Trailer' ? TEX.mat('metal', { seed: 71, shine: 30 }) : TEX.mat('paint', { col: [200, 140, 20], seed: 72 }));
        else if (opts.burnt && n !== 'Glass') o.material = new THREE.MeshPhongMaterial({ color: 0x141210, shininess: 1 });
        else if (n === 'Glass' && (opts.burnt || opts.broken)) o.material = new THREE.MeshBasicMaterial({ color: 0x050505 });
        else if (n === 'Light') o.material = new THREE.MeshPhongMaterial({ color: 0xffeecc, emissive: 0x332a20, shininess: 80 });
      }
      if (o.name && o.name.startsWith('wheel_')) { o.rotation.order = 'YXZ'; wheels.push(o); }
    });
    return { root: g, wheels };
  };
  A.attach = attach;
  A.bones = bones;
  return A;
})();

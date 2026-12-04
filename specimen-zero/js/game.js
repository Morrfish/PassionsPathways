// Specimen Zero — main game: blob physics, creature AI, absorbing, forms, levels, HUD.
(function () {
  'use strict';
  const { SPECIES, LEVELS, ABILITIES, TIERS } = GAMEDATA;
  const { makeSpec, instantiate, boxUV } = MODELS;
  const V3 = THREE.Vector3;
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;
  const angLerp = (a, b, t) => { const d = ((((b - a + Math.PI) % TAU) + TAU) % TAU) - Math.PI; return a + d * t; };

  // ------------------------------------------------------------------ save
  const SAVE_KEY = 'specimen-zero-v1';
  function loadSave() { try { return Object.assign({ maxLevel: 0, dna: [], allies: [] }, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) { return { maxLevel: 0, dna: [], allies: [] }; } }
  let save = loadSave();
  function store() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { } }

  // ------------------------------------------------------------------ three setup
  const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  $('game').appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, 1, 0.01, 1000);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
  const sun = new THREE.DirectionalLight(0xffffff, 1);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004;
  scene.add(hemi, sun, sun.target);
  const entGroup = new THREE.Group(); scene.add(entGroup);
  function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  const gooMat = new THREE.MeshPhysicalMaterial({ color: 0x1c2438, roughness: 0.13, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0x060a16, emissiveIntensity: 1 });
  // symbiote version of a creature: its own markings, darkened to glossy navy-black
  const formMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, color: 0x3a4460, roughness: 0.14, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.06, emissive: 0x04060c });
  const webMat = new THREE.MeshStandardMaterial({ color: 0x0b0f1a, roughness: 0.18, metalness: 0.35 });
  const redEyeMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
  const vrMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: 0x0a3040, emissiveIntensity: 1, flatShading: true });
  const virusMat = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xff9090, emissive: 0x900018, emissiveIntensity: 1, flatShading: true });
  const creatureMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, flatShading: true });
  const allyMat = new THREE.MeshPhysicalMaterial({ color: 0x2a1040, emissive: 0x7a2ad8, emissiveIntensity: 0.4, roughness: 0.2, clearcoat: 1 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const specCache = {};
  const spec = id => specCache[id] || (specCache[id] = makeSpec(SPECIES[id].build));

  // ------------------------------------------------------------------ blob
  const blob = {
    pos: new V3(), vel: new V3(), size: 0.01, target: 0.01, onGround: false, climbing: false, wallN: null,
    form: null, formObj: null, formLimbs: [], stamina: 3, inv: 0, stun: 0, facing: 0, squash: 0, jumpBuf: 0, coyote: 0, animT: 0,
  };
  blob.group = new THREE.Group(); scene.add(blob.group);
  const rig = SYMBIOTE.create(gooMat); blob.rig = rig.group; blob.group.add(rig.group);
  blob.eatT = 0; blob.lock = null; blob.dripT = 0;
  blob.formHolder = new THREE.Group(); blob.formHolder.position.y = -0.5; blob.group.add(blob.formHolder);
  const gooTime = SYMBIOTE.gooify(formMat);
  // reaching tentacles that grab the ground ahead and pull the blob along
  const blobTent = SYMBIOTE.tentacles(gooMat, {
    anchors: Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + 0.5; return { x: Math.sin(a) * 0.34, y: -0.36, z: Math.cos(a) * 0.34, a }; }),
    ground: -0.5, reach: 0.95, r0: 0.04,
  });
  rig.group.add(blobTent.group);
  blob.formTent = null;
  const _lm = { mx: 0, mz: 0 };
  function localMove() {
    const sb = speedBase() + 1e-9, c = Math.cos(blob.facing), sn = Math.sin(blob.facing);
    const vx = blob.vel.x / sb, vz = blob.vel.z / sb;
    _lm.mx = clamp(vx * c - vz * sn, -1, 1); _lm.mz = clamp(vx * sn + vz * c, -1, 1);
    return _lm;
  }
  function wobbleBlob(t, dt) {
    const m = localMove();
    rig.update(t, dt || 0.016, { mx: m.mx, mz: m.mz, eat: blob.eatT > 0 || blob.lock ? 1 : 0, speed01: clamp(Math.hypot(m.mx, m.mz), 0, 1), climbing: blob.climbing });
    tentacleTick(t, dt || 0.016);
  }
  function tentacleTick(t, dt) {
    const m = localMove(), eat = blob.eatT > 0 || blob.lock ? 1 : 0;
    const spd = Math.hypot(blob.vel.x, blob.vel.z) / Math.max(blob.size, 1e-6);
    blob.group.updateMatrixWorld(true);
    gooTime.value = t;
    if (!blob.form) blobTent.update(t, dt, { parent: blob.group, mx: m.mx, mz: m.mz, climbing: blob.climbing, eat, spd });
    else if (blob.formTent) blob.formTent.update(t, dt, { parent: blob.formHolder, mx: m.mx, mz: m.mz, climbing: blob.climbing, eat, spd });
  }

  // ------------------------------------------------------------------ particles
  const parts = [];
  const partGeo = new THREE.IcosahedronGeometry(0.5, 0);
  for (let i = 0; i < 50; i++) { const m = new THREE.Mesh(partGeo, gooMat); m.visible = false; scene.add(m); parts.push({ m, v: new V3(), life: 0, s: 1 }); }
  let partIdx = 0;
  function burst(pos, s, n = 10, up = 1) {
    for (let i = 0; i < n; i++) {
      const p = parts[partIdx++ % parts.length];
      p.m.visible = true; p.m.position.copy(pos); p.life = rand(0.4, 0.8); p.s = s * rand(0.08, 0.18);
      p.v.set(rand(-1, 1), rand(0.5, 1.5) * up, rand(-1, 1)).multiplyScalar(s * 6);
      p.g = s * 30;
    }
  }
  function drip(pos, s) {
    const p = parts[partIdx++ % parts.length];
    p.m.visible = true; p.m.position.set(pos.x + rand(-0.3, 0.3) * s, pos.y - s * 0.48, pos.z + rand(-0.3, 0.3) * s);
    p.life = 1.4; p.s = s * rand(0.06, 0.12); p.v.set(0, 0, 0); p.g = 0;
  }
  function updateParts(dt) {
    for (const p of parts) {
      if (!p.m.visible) continue;
      p.life -= dt; if (p.life <= 0) { p.m.visible = false; continue; }
      p.v.y -= p.g * dt; p.m.position.addScaledVector(p.v, dt); p.m.scale.setScalar(p.s * Math.min(1, p.life * 3));
    }
  }

  // ------------------------------------------------------------------ guide arrow + exit
  const arrow = new THREE.Group();
  const arrowMat = new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.8, depthTest: false, side: THREE.DoubleSide });
  {
    const sh = new THREE.Shape(); sh.moveTo(0, 0.5); sh.lineTo(0.38, 0.05); sh.lineTo(0.14, 0.05); sh.lineTo(0.14, -0.35); sh.lineTo(-0.14, -0.35); sh.lineTo(-0.14, 0.05); sh.lineTo(-0.38, 0.05); sh.closePath();
    const c = new THREE.Mesh(new THREE.ShapeGeometry(sh), arrowMat); c.rotation.x = Math.PI / 2; c.renderOrder = 5; arrow.add(c);
  }
  scene.add(arrow);
  let guideOn = true;
  const strands = SYMBIOTE.strandPool(scene, webMat, 40); let strandIdx = 0;

  const exitRingMat = new THREE.MeshBasicMaterial({ color: 0xff4a4a });
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x7affa0, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });

  // ------------------------------------------------------------------ audio
  let AC = null, master = null, muted = false;
  function audio() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.35; master.connect(AC.destination); } catch (e) { } }
    if (AC && AC.state === 'suspended') AC.resume();
  }
  function tone(type, f0, f1, dur, vol = 0.3, delay = 0) {
    if (!AC || muted) return;
    const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  let noiseBuf = null;
  function noise(dur, f0, f1, vol = 0.3) {
    if (!AC || muted) return;
    if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
  }
  const pitch = () => clamp(1.6 - 0.22 * Math.log10(blob.size / 0.01), 0.45, 1.7);
  const SFX = {
    eat() { const p = pitch(); tone('sine', 700 * p, 110 * p, 0.22, 0.35); noise(0.2, 1400 * p, 300 * p, 0.3); },
    hurt() { tone('square', 220, 70, 0.3, 0.2); noise(0.25, 600, 200, 0.25); },
    jump() { const p = pitch(); tone('sine', 260 * p, 520 * p, 0.14, 0.15); },
    dna() { [0, 4, 7, 12].forEach((n, i) => tone('triangle', 440 * Math.pow(2, n / 12), 440 * Math.pow(2, n / 12), 0.18, 0.18, i * 0.08)); },
    morph() { noise(0.35, 300, 2400, 0.25); tone('sine', 180, 520, 0.3, 0.15); },
    goal() { [0, 7, 12, 16, 19].forEach((n, i) => tone('triangle', 330 * Math.pow(2, n / 12), 330 * Math.pow(2, n / 12), 0.3, 0.18, i * 0.1)); },
    exhibit() { [0, 5, 9, 14].forEach((n, i) => tone('sine', 392 * Math.pow(2, n / 12), 392 * Math.pow(2, n / 12), 0.35, 0.18, i * 0.09)); },
  };

  // ------------------------------------------------------------------ game state
  const G = { state: 'title', li: 0, L: null, W: null, ents: [], boxes: [], grid: null, cell: 1, time: 0, exit: null, exitOpen: false, exhibits: 0, respawnQ: [], stats: { eaten: 0, t0: 0 }, prey: [], guideT: 0, guideTarget: null, msgT: {}, step: 0, ended: false };

  // ---- collision grid
  function buildGrid() {
    const m = new Map(), c = G.cell;
    for (const b of G.boxes) addToGrid(b, m, c);
    G.grid = m;
  }
  function addToGrid(b, m, c) {
    m = m || G.grid; c = c || G.cell;
    for (let ix = Math.floor(b.min[0] / c); ix <= Math.floor(b.max[0] / c); ix++)
      for (let iz = Math.floor(b.min[2] / c); iz <= Math.floor(b.max[2] / c); iz++) {
        const k = ix + ',' + iz; let a = m.get(k); if (!a) m.set(k, a = []); a.push(b);
      }
  }
  let qid = 0; const qOut = [];
  function query(x0, z0, x1, z1) {
    qid++; qOut.length = 0; const c = G.cell;
    const ax = Math.floor(x0 / c), bx = Math.floor(x1 / c), az = Math.floor(z0 / c), bz = Math.floor(z1 / c);
    if ((bx - ax) * (bz - az) > 400) { for (const b of G.boxes) if (!b.dead && b.max[0] >= x0 && b.min[0] <= x1 && b.max[2] >= z0 && b.min[2] <= z1) qOut.push(b); return qOut; }
    for (let ix = ax; ix <= bx; ix++) for (let iz = az; iz <= bz; iz++) {
      const a = G.grid.get(ix + ',' + iz); if (!a) continue;
      for (const b of a) { if (b.q === qid || b.dead) continue; b.q = qid; qOut.push(b); }
    }
    return qOut;
  }
  function blockedAt(x, z, y, rad, h) {
    for (const b of query(x - rad, z - rad, x + rad, z + rad)) {
      if (b.max[1] > y + 0.01 + h * 0.15 && b.min[1] < y + h && x > b.min[0] - rad && x < b.max[0] + rad && z > b.min[2] - rad && z < b.max[2] + rad) return true;
    }
    return false;
  }
  function boxDist(p, b) {
    const cx = clamp(p.x, b.min[0], b.max[0]), cy = clamp(p.y, b.min[1], b.max[1]), cz = clamp(p.z, b.min[2], b.max[2]);
    return Math.hypot(p.x - cx, p.y - cy, p.z - cz);
  }

  // ---- helpers
  const ability = () => (blob.form ? SPECIES[blob.form].ability || null : null);
  // every creature you take over lends you its speed, strength and toughness
  function formStats(id) {
    if (!id) return { spd: 1, str: 1, tough: 1 };
    const sp = SPECIES[id];
    let spd = sp.static ? 0.8 : clamp(sp.spd || 1, 0.6, 1.5), str = sp.aggr ? 1.15 : 1, tough = sp.aggr ? 0.6 : 1;
    if (sp.ability === 'brute') { str = 1.3; tough = 0.5; }
    if (sp.ability === 'dash') spd *= 1.5;
    return { spd, str, tough };
  }
  const eatMul = () => formStats(blob.form).str;
  const canEat = sz => sz <= blob.size * eatMul();
  const speedBase = () => 6 * Math.pow(blob.size, 0.75);
  function fmt(m) {
    if (m < 0.01) return (m * 1000).toFixed(1) + ' mm';
    if (m < 1) return (m * 100).toFixed(m < 0.1 ? 1 : 0) + ' cm';
    if (m >= 1000) return (m / 1000).toFixed(m < 10000 ? 2 : 0) + ' km';
    return m.toFixed(m < 10 ? 2 : 0) + ' m';
  }
  const tier = s => { for (const [lim, n] of TIERS) if (s < lim) return n; return 'World-Eater'; };

  // ------------------------------------------------------------------ entities
  function makeEnt(id, x, y, z, o = {}) {
    const sp = SPECIES[id];
    const e = { sp, id, pos: new V3(x, y, z), y, heading: o.heading != null ? o.heading : rand(0, TAU), alt: 0, altT: 0, state: 'wander', t: rand(0, 2), moving: true, animT: rand(0, 6), aggrCD: 0, chaseT: 0, mv: 0, zone: o.zone || null, ally: !!o.ally, dead: false, absorb: null, air: false, ft: rand(1, 5), respawn: o.respawn || null, retT: 0, target: null };
    e.wHeading = e.heading;
    if (sp.building) {
      e.size = Math.max(o.h, o.w * 0.8, o.d * 0.8);
      const g = new THREE.BoxGeometry(o.w, o.h, o.d); boxUV(g, o.w, o.h, o.d, 6); g.translate(0, o.h / 2, 0);
      const m = new THREE.Mesh(g, o.mat); m.castShadow = m.receiveShadow = true; m.userData.own = true;
      const gr = new THREE.Group(); gr.add(m);
      const rg = new THREE.BoxGeometry(o.w * 0.5, Math.min(4, o.h * 0.08), o.d * 0.5); rg.translate(0, o.h + Math.min(2, o.h * 0.04), 0);
      const rm = new THREE.Mesh(rg, creatureRoof); rm.userData.own = true; gr.add(rm);
      e.obj = gr; e.limbs = []; e.hw = o.w / 2; e.hd = o.d / 2; e.h = o.h; e.baseScale = 1; e.heading = 0;
    } else {
      const s = spec(id), inst = instantiate(s, o.ally ? allyMat : (o.mat || creatureMat), true);
      e.obj = inst.g; e.limbs = inst.limbs;
      e.size = o.size || sp.size * (sp.static ? 1 : rand(0.9, 1.1));
      e.baseScale = e.size; e.obj.scale.setScalar(e.size);
      e.hw = s.dims.x * e.size / 2; e.hd = s.dims.z * e.size / 2; e.h = s.dims.y * e.size;
    }
    e.rad = Math.max(e.hw, e.hd);
    e.aggr = !!(sp.aggr || o.aggr);
    if ((sp.static && o.collide && !e.ally) || sp.building) {
      const sw = Math.abs(Math.sin(e.heading)) > 0.7, hw = sw ? e.hd : e.hw, hd = sw ? e.hw : e.hd;
      e.box = { min: [x - hw, y, z - hd], max: [x + hw, y + e.h, z + hd], dead: false, ent: e };
      G.boxes.push(e.box); if (G.grid) addToGrid(e.box);
    }
    if (sp.road && o.road) e.road = o.road;
    if (sp.fly && !e.ally) { e.air = Math.random() < 0.6; const am = altMax(e); e.alt = e.air ? rand(am * 0.3, am) : 0; e.altT = e.alt; }
    if (o.tutorial) { e.air = false; e.alt = 0; e.altT = 0; e.ft = 25; e.tutorial = true; }
    e.obj.position.set(x, y + e.alt, z); e.obj.rotation.y = e.heading;
    entGroup.add(e.obj); G.ents.push(e);
    return e;
  }
  const creatureRoof = new THREE.MeshStandardMaterial({ color: 0x5a5a60, roughness: 0.9 });
  const altMax = e => Math.min((e.zone && e.zone.altMax) || e.size * 30, e.size * 35);

  function spawnIn(id, zoneName, far, respawn) {
    const z = G.W.zones[zoneName], sp = SPECIES[id];
    for (let k = 0; k < 25; k++) {
      let x = rand(z.x0, z.x1), zz = rand(z.z0, z.z1), y = z.y, road = null;
      if (sp.road && G.W.roads) {
        const R = G.W.roads, c = R[Math.floor(Math.random() * R.length)], dir = Math.random() < 0.5 ? 1 : -1, lane = G.W.laneOff || 5;
        if (G.W.roadAxis === 'z' || (!G.W.roadAxis && Math.random() < 0.5)) { zz = c - dir * lane; road = { h: dir > 0 ? Math.PI / 2 : -Math.PI / 2, c, axis: 'z' }; }
        else { x = c + dir * lane; road = { h: dir > 0 ? 0 : Math.PI, c, axis: 'x' }; }
        y = 0;
      }
      if (far && Math.hypot(x - blob.pos.x, zz - blob.pos.z) < far) continue;
      if (!road && blockedAt(x, zz, y, sp.size * 0.35, sp.size * 0.5)) continue;
      return makeEnt(id, x, y, zz, { zone: z, road, respawn: respawn ? { id, zone: zoneName } : null, heading: road ? road.h : undefined });
    }
    return null;
  }

  function updateEnt(e, dt) {
    if (e.absorb) { updateAbsorb(e, dt); return; }
    const sp = e.sp;
    if (sp.static && !e.ally) return;
    const s = blob.size, dx = blob.pos.x - e.pos.x, dz = blob.pos.z - e.pos.z, d = Math.hypot(dx, dz);
    const base = 6 * Math.pow(e.size, 0.75) * (e.ally ? 1.1 : sp.spd || 1);
    const edible = canEat(e.size);
    let mv = 0, th = e.heading; const z = e.zone;
    e.aggrCD -= dt;
    if (e.ally) {
      e.retT -= dt;
      if (e.retT < 0 || !e.target || e.target.dead || e.target.absorb) { e.retT = 0.8; e.target = allyTarget(e); }
      const t = e.target;
      if (t) {
        const tx = t.pos.x - e.pos.x, tz = t.pos.z - e.pos.z, td = Math.hypot(tx, tz);
        th = Math.atan2(tx, tz); mv = base * 1.3;
        e.alt = lerp(e.alt, t.alt, Math.min(1, dt * 3));
        if (td < e.rad * 0.8 + t.rad * 0.8 + 0.15 * e.size) { startAbsorb(t, e); e.target = null; }
      } else {
        e.alt = lerp(e.alt, 0, Math.min(1, dt * 3));
        if (d > 4 * s + e.size) { th = Math.atan2(dx, dz); mv = base * 1.25; }
      }
    } else if (e.aggr && !edible && d < 8 * e.size + 4 * s && e.aggrCD <= 0 && !blob.lock) {
      e.state = 'chase'; th = Math.atan2(dx, dz); mv = Math.min(base * 0.95, speedBase() * 1.15); // a sprinting symbiote can escape e.chaseT += dt;
      if (e.chaseT > 7) { e.aggrCD = 4; e.chaseT = 0; }
    } else if (edible && !e.tutorial && d < 5 * e.size + 5 * s && spooked(e, d, s, dt)) {
      e.state = 'flee'; th = Math.atan2(-dx, -dz) + Math.sin(G.time * 2 + e.animT) * 0.6; mv = base * 1.15; e.chaseT = 0;
    } else {
      e.state = 'wander'; e.chaseT = 0;
      if (e.road) {
        th = e.road.h; mv = base * 0.6;
        if (Math.abs((e.road.axis === 'z' ? e.pos.z : e.pos.x) - e.road.c) > 9) e.road = null; // chased off the road
      } else {
        e.t -= dt;
        if (e.t < 0) { e.t = rand(1, 4); e.wHeading = e.heading + rand(-1.3, 1.3); e.moving = Math.random() < 0.7; }
        th = e.wHeading; mv = e.moving ? base * 0.4 : 0;
      }
    }
    // fliers
    if (sp.fly && !e.ally) {
      const am = altMax(e);
      if (e.state === 'chase') { e.air = true; e.altT = clamp(blob.pos.y - e.y - e.h * 0.4, 0, am * 1.5); }
      else if (e.state === 'flee') { e.air = true; e.altT = am; e.ft = rand(3, 6); }
      else {
        e.ft -= dt;
        if (e.ft < 0) { e.air = !e.air; e.ft = e.air ? rand(4, 9) : rand(3, 7); e.altT = e.air ? rand(am * 0.3, am) : 0; }
        if (e.air && Math.random() < dt * 0.3) e.altT = rand(am * 0.3, am);
        if (e.air) mv = base; else if (e.alt < e.size * 0.05) mv = 0;
      }
      const vs = base * 0.6;
      e.alt += clamp(e.altT - e.alt, -vs * dt, vs * dt);
    }
    e.heading = angLerp(e.heading, th, Math.min(1, dt * 6));
    if (mv > 0) {
      const sx = Math.sin(e.heading) * mv * dt, sz = Math.cos(e.heading) * mv * dt;
      let nx = e.pos.x + sx, nz = e.pos.z + sz;
      if (e.road && e.state === 'wander') {
        const H = G.W.half; if (nx > H) nx = -H; if (nx < -H) nx = H; if (nz > H) nz = -H; if (nz < -H) nz = H;
        e.pos.x = nx; e.pos.z = nz;
      } else {
        let ok = true;
        if (z && !e.ally && (nx < z.x0 || nx > z.x1 || nz < z.z0 || nz > z.z1)) {
          nx = clamp(nx, z.x0, z.x1); nz = clamp(nz, z.z0, z.z1);
          e.wHeading = Math.atan2((z.x0 + z.x1) / 2 - e.pos.x, (z.z0 + z.z1) / 2 - e.pos.z) + rand(-0.6, 0.6); e.t = rand(1, 2);
        }
        const H = G.W.half; nx = clamp(nx, -H, H); nz = clamp(nz, -H, H);
        const flying = e.alt > e.h * 0.5;
        if (!flying && blockedAt(nx, nz, e.y, e.rad * 0.6, e.h)) {
          ok = false;
          if (!blockedAt(nx, e.pos.z, e.y, e.rad * 0.6, e.h)) { e.pos.x = nx; }
          else if (!blockedAt(e.pos.x, nz, e.y, e.rad * 0.6, e.h)) { e.pos.z = nz; }
          else { e.wHeading = e.heading + Math.PI + rand(-1, 1); e.t = rand(0.5, 1.5); }
        }
        if (ok) { e.pos.x = nx; e.pos.z = nz; }
      }
    }
    e.mv = mv;
    e.obj.position.set(e.pos.x, e.y + e.alt, e.pos.z);
    e.obj.rotation.y = e.heading;
    if (e.obj.visible) animLimbs(e.limbs, e, dt, mv / (base + 1e-9), sp.fly && (e.air || e.alt > e.size * 0.1));
  }

  // perched fliers only notice you when you're close, and take a moment to react
  function spooked(e, d, s, dt) {
    if (!e.sp.fly || e.air || e.alt > e.size * 0.3) return true;
    if (d > 1.5 * e.size + 2.5 * s) { e.spook = 0; return false; }
    e.spook = (e.spook || 0) + dt;
    return e.spook > 0.5;
  }
  function animLimbs(limbs, e, dt, moveAmt, flying) {
    e.animT += dt * (4 + moveAmt * 10);
    for (const l of limbs) {
      switch (l.type) {
        case 'leg': l.o.rotation.x = Math.sin(e.animT + l.phase) * l.amp * Math.min(1, moveAmt) * (flying ? 0.2 : 1); break;
        case 'bugleg': l.o.rotation.y = Math.sin(e.animT * 1.4 + l.phase) * l.amp * Math.min(1, moveAmt); break;
        case 'wing': l.o.rotation.z = flying ? Math.sin(G.time * (e.size < 0.1 ? 60 : 16)) * 0.7 * l.phase : 0; break;
        case 'tail': l.o.rotation.y = Math.sin(G.time * 3 + e.animT * 0.2) * l.amp; break;
        case 'rotor': l.o.rotation.y += dt * 25; break;
        case 'turret': if (e.state === 'chase') l.o.rotation.y = angLerp(l.o.rotation.y, Math.atan2(blob.pos.x - e.pos.x, blob.pos.z - e.pos.z) - e.heading, dt * 3); break;
      }
    }
  }

  function allyTarget(a) {
    let best = null, bd = 30 * a.size + 15 * blob.size;
    for (const e of G.ents) {
      if (e === a || e.ally || e.dead || e.absorb || e.sp.final || e.size > a.size) continue;
      const d = Math.hypot(e.pos.x - a.pos.x, e.pos.z - a.pos.z);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  // Taking things over: web strands shoot out, wrap the target and turn it black.
  // Something at least half your size gets fully taken over — you become its symbiote form.
  function startAbsorb(e, by) {
    if (e.absorb || e.dead) return;
    const take = by === blob && !blob.lock && !e.sp.noForm && !e.sp.building && !e.sp.final && e.size >= blob.size * 0.5;
    const a = e.absorb = { t: 0, by, from: e.obj.position.clone(), dur: take ? 1.1 : by === blob ? 0.5 : 0.6, take, st: [] };
    e.mats = [];
    e.obj.traverse(o => { if (o.isMesh) { const m = o.material.clone(); o.material = m; e.mats.push(m); } });
    if (e.box) e.box.dead = true;
    if (by === blob) {
      SFX.eat(); blob.eatT = 0.6;
      if (take) { blob.lock = e; blob.inv = Math.max(blob.inv, 1.3); }
      const n = take ? 10 : 3;
      for (let i = 0; i < n; i++) {
        a.st.push({ m: strands.list[strandIdx++ % strands.list.length], o: new V3(rand(-0.3, 0.3), rand(-0.2, 0.35), rand(-0.3, 0.3)), p: new V3(rand(-1, 1) * e.hw, rand(0.15, 1) * e.h, rand(-1, 1) * e.hd), d: rand(0, 0.25) });
      }
    }
  }
  const _tv = new V3(), _sa = new V3(), _sb = new V3();
  function updateAbsorb(e, dt) {
    const a = e.absorb; a.t += dt / a.dur; const k = Math.min(1, a.t);
    const dark = Math.min(1, k * 1.5);
    for (const m of e.mats) m.color.setRGB(lerp(1, 0.13, dark), lerp(1, 0.16, dark), lerp(1, 0.24, dark));
    const s = blob.size;
    if (a.take) {
      const tp = e.obj.position;
      _tv.set(tp.x, tp.y + Math.max(s * 0.5, e.h * 0.4), tp.z);
      blob.pos.lerp(_tv, Math.min(1, dt * (k > 0.5 ? 8 : 2))); blob.vel.set(0, 0, 0);
      e.obj.rotation.z = Math.sin(G.time * 45) * 0.07 * (1 - k);
      e.obj.position.y = a.from.y + Math.abs(Math.sin(G.time * 30)) * e.size * 0.03 * (1 - k);
    } else {
      if (a.by === blob) _tv.copy(blob.pos); else _tv.copy(a.by.obj.position).y += a.by.h * 0.5;
      e.obj.position.lerpVectors(a.from, _tv, k * k);
      e.obj.scale.setScalar(e.baseScale * (1 - k * 0.93));
      e.obj.rotation.y += dt * 5;
    }
    for (const st of a.st) {
      const reach = clamp((k - st.d) * (a.take ? 3 : 4), 0, 1);
      _sa.copy(blob.pos).addScaledVector(st.o, s);
      const c = Math.cos(e.obj.rotation.y), sn = Math.sin(e.obj.rotation.y), sc = e.obj.scale.x / e.baseScale;
      _sb.set(e.obj.position.x + (st.p.x * c + st.p.z * sn) * sc, e.obj.position.y + st.p.y * sc, e.obj.position.z + (-st.p.x * sn + st.p.z * c) * sc);
      _sb.lerpVectors(_sa, _sb, reach);
      strands.set(st.m, _sa, _sb, s * (a.take ? 0.035 : 0.025) * (1 - Math.max(0, k - 0.85) * 4));
    }
    if (a.t >= 1) finishAbsorb(e);
  }
  function finishAbsorb(e) {
    const a = e.absorb, by = a.by;
    for (const st of a.st) st.m.visible = false;
    e.dead = true; entGroup.remove(e.obj);
    e.obj.traverse(o => { if (o.isMesh && o.userData.own) o.geometry.dispose(); });
    for (const m of e.mats || []) m.dispose();
    if (e.respawn) G.respawnQ.push({ ...e.respawn, t: rand(6, 12) });
    if (by === blob) {
      growBlob(e.size, 1);
      if (a.take) {
        blob.lock = null; blob.pos.set(e.pos.x, Math.max(blob.pos.y, e.y + blob.size * 0.5), e.pos.z);
        setForm(e.id, true); burst(blob.pos, blob.size, 16);
        const st = formStats(e.id), ab = e.sp.ability ? ABILITIES[e.sp.ability] : null;
        const bits = [ab ? `${ab.icon} ${ab.name}` : null, st.spd !== 1 ? `speed ×${st.spd.toFixed(1)}` : null, st.str > 1 ? `strength +${Math.round((st.str - 1) * 100)}%` : null, st.tough < 1 ? `tough skin` : null].filter(Boolean);
        toast(`🖤 You took over the <b>${e.sp.name}</b>!${bits.length ? ' You got its ' + bits.join(', ') + '.' : ''}`, 'good', 3.5);
      }
      onAbsorbed(e);
    }
    else if (!by.dead) {
      by.size = Math.min(blob.size * 0.8, Math.cbrt(by.size ** 3 + 0.5 * e.size ** 3)); by.baseScale = by.size; by.obj.scale.setScalar(by.size);
      const s = spec(by.id); by.hw = s.dims.x * by.size / 2; by.hd = s.dims.z * by.size / 2; by.h = s.dims.y * by.size; by.rad = Math.max(by.hw, by.hd);
      growBlob(e.size, 0.6);
      if (!save.dna.includes(e.id)) onAbsorbed(e);
      if (!G.msgT.ally || G.time - G.msgT.ally > 4) { G.msgT.ally = G.time; toast(`${by.sp.emoji} Your ${by.sp.name} replica fed you a ${e.sp.name}!`, 'ally'); }
    }
  }
  function growBlob(p, eff) {
    blob.target = Math.cbrt(blob.target ** 3 + 1.3 * eff * p ** 3);
    G.stats.eaten++;
  }
  function onAbsorbed(e) {
    if (!save.dna.includes(e.id)) {
      save.dna.push(e.id); store();
      const ab = e.sp.ability ? ABILITIES[e.sp.ability] : null;
      toast(`<b>NEW DNA:</b> ${e.sp.emoji} ${e.sp.name}${ab ? ` — unlocks <b>${ab.icon} ${ab.name}</b> form` : ''}<br><small>${e.sp.fact}</small>`, 'dna', 5);
      SFX.dna(); updateFormBar();
    }
    if (G.step === 0 && G.L.obj0 && e.id === 'fly') { G.step = 1; updateObjective(); toast('Nice! You covered the fly. Now keep growing!', 'good'); }
    if (e.sp.final) { G.ended = true; setTimeout(showEnding, 1400); }
  }

  // ------------------------------------------------------------------ hurt
  function hurt(e, runOver) {
    if (blob.inv > 0 || blob.lock) return;
    const loss = (runOver ? 0.2 : 0.1) * formStats(blob.form).tough;
    const minS = G.L.endless ? 0.35 : G.L.start * 0.6;
    blob.target = Math.max(minS, blob.target * (1 - loss));
    blob.size = Math.min(blob.size, lerp(blob.size, blob.target, 0.6));
    const dx = blob.pos.x - e.pos.x, dz = blob.pos.z - e.pos.z, d = Math.hypot(dx, dz) || 1, sp = speedBase();
    blob.vel.set(dx / d * sp * (runOver ? 0.8 : 1.4), (runOver ? 3 : 7) * blob.size, dz / d * sp * (runOver ? 0.8 : 1.4));
    blob.inv = 1.4; if (e.sp.stun) blob.stun = 0.8;
    if (runOver) { blob.squash = 0.75; blob.stun = Math.max(blob.stun, 0.5); }
    const fl = $('flash'); fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on');
    if (!G.msgT.hurt || G.time - G.msgT.hurt > 2.5) {
      G.msgT.hurt = G.time;
      toast(runOver ? `${e.sp.emoji} SPLAT! You got run over by the ${e.sp.name} and lost goo!` : `${e.sp.emoji} The ${e.sp.name} ${e.sp.stun ? 'zapped' : 'attacked'} you! You got smaller.`, 'bad');
    }
    SFX.hurt(); burst(blob.pos, blob.size, runOver ? 18 : 10);
  }

  // ------------------------------------------------------------------ forms
  function setForm(id, quiet) {
    if (id === blob.form) return;
    if (blob.formObj) { blob.formHolder.remove(blob.formObj); blob.formObj = null; blob.formLimbs = []; blob.formTent = null; }
    blob.form = id;
    if (id) {
      const sp = spec(id), inst = instantiate(sp, formMat, true);
      // glowing red eyes and webbing strands make it the symbiote version of the creature
      const es = SYMBIOTE.eyeSpot(sp);
      for (const k of [-1, 1]) { const ey = new THREE.Mesh(eyeGeo, redEyeMat); ey.scale.setScalar(Math.max(0.035, es.w * 0.55)); ey.position.set(k * es.w, es.y, es.z); inst.g.add(ey); }
      inst.g.add(SYMBIOTE.webOver(sp, webMat, 14));
      // goo still oozing out of it: a puddle underneath, hanging drips and living tentacles
      const d = sp.dims, pud = new THREE.Mesh(pudGeo, gooMat);
      pud.scale.set(d.x * 1.25 + 0.15, 0.04, d.z * 1.15 + 0.15); pud.position.y = 0.01; pud.receiveShadow = true; inst.g.add(pud);
      for (let k = 0; k < 6; k++) {
        const dr = new THREE.Mesh(eyeGeo, gooMat), a = k * 2.4;
        dr.scale.set(0.05, 0.09 + (k % 3) * 0.03, 0.05); dr.position.set(Math.sin(a) * d.x * 0.35, d.y * (0.15 + (k % 2) * 0.12), Math.cos(a) * d.z * 0.35); inst.g.add(dr);
      }
      const big = Math.max(d.x, d.z);
      blob.formTent = SYMBIOTE.tentacles(gooMat, { anchors: SYMBIOTE.formAnchors(sp, 5), ground: 0, reach: 0.35 + big * 0.45, r0: 0.022 + d.y * 0.012 });
      inst.g.add(blob.formTent.group);
      blob.formObj = inst.g; blob.formLimbs = inst.limbs; blob.formHolder.add(inst.g);
    }
    blob.rig.visible = !id;
    if (!quiet) { SFX.morph(); burst(blob.pos, blob.size, 12); }
    updateFormBar();
  }
  const eyeGeo = new THREE.SphereGeometry(0.5, 10, 8), pudGeo = new THREE.SphereGeometry(0.5, 28, 10);
  function cycleForm(dir) {
    const list = [null, ...save.dna];
    let i = list.indexOf(blob.form); i = (i + dir + list.length) % list.length;
    setForm(list[i]);
  }
  function quickAbility(ab) {
    for (let i = save.dna.length - 1; i >= 0; i--) if (SPECIES[save.dna[i]].ability === ab) { setForm(blob.form === save.dna[i] ? null : save.dna[i]); return; }
    toast(`You haven't absorbed a creature with ${ABILITIES[ab].icon} ${ABILITIES[ab].name} yet.`, 'info');
  }

  // ------------------------------------------------------------------ input
  const keys = {};
  let pointerLocked = false, dragging = false;
  const cam = { yaw: 0, pitch: 0.38, zoom: 1, pos: new V3() };
  addEventListener('keydown', e => {
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    audio();
    if (e.repeat) { keys[e.code] = true; return; }
    keys[e.code] = true;
    if (G.state === 'play') {
      if (e.code === 'Space') blob.jumpBuf = 0.15;
      if (e.code === 'KeyQ') cycleForm(1);
      if (e.code === 'KeyZ') cycleForm(-1);
      if (e.code === 'KeyR') setForm(null);
      if (e.code === 'Digit1') quickAbility('flight');
      if (e.code === 'Digit2') quickAbility('leap');
      if (e.code === 'Digit3') quickAbility('dash');
      if (e.code === 'Digit4') quickAbility('cling');
      if (e.code === 'Digit5') quickAbility('brute');
      if (e.code === 'KeyE') interact();
      if (e.code === 'KeyG') { guideOn = !guideOn; toast(guideOn ? 'Guide arrow on' : 'Guide arrow off', 'info', 1.5); }
      if (e.code === 'KeyM') { muted = !muted; toast(muted ? 'Sound off' : 'Sound on', 'info', 1.5); }
      if (e.code === 'Tab') openJournal('play');
      if (e.code === 'Escape' || e.code === 'KeyP') pause();
    } else if (G.state === 'journal' && (e.code === 'Tab' || e.code === 'Escape')) closeJournal();
    else if (G.state === 'pause' && (e.code === 'Escape' || e.code === 'KeyP')) resume();
    else if (G.state === 'card' && (e.code === 'Enter' || e.code === 'Space')) $('cardBtn').click();
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  const cv = renderer.domElement;
  cv.addEventListener('mousedown', () => {
    audio();
    if (G.state !== 'play') return;
    dragging = true;
    lockPointer();
  });
  addEventListener('mouseup', () => { dragging = false; });
  addEventListener('mousemove', e => {
    if (G.state !== 'play') return;
    if (pointerLocked || dragging) { cam.yaw -= e.movementX * 0.0026; cam.pitch = clamp(cam.pitch + e.movementY * 0.0022, -0.25, 1.3); }
  });
  cv.addEventListener('wheel', e => { e.preventDefault(); cam.zoom = clamp(cam.zoom * (1 + e.deltaY * 0.001), 0.45, 3); }, { passive: false });
  document.addEventListener('pointerlockchange', () => {
    const was = pointerLocked; pointerLocked = document.pointerLockElement === cv;
    if (was && !pointerLocked && G.state === 'play') pause();
  });
  const lockHintEl = $('lockHint');
  function lockPointer() {
    if (pointerLocked || !cv.requestPointerLock) return;
    try { const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { }
  }
  function releasePointer() { if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock(); }

  function interact() {
    if (G.L.id !== 'museum') return;
    const ped = nearPedestal(); if (!ped) return;
    if (ped.sp) { toast(`This pedestal already shows the ${SPECIES[ped.sp].name}.`, 'info'); return; }
    const shown = new Set(G.W.pedestals.map(p => p.sp).filter(Boolean));
    let id = blob.form && !shown.has(blob.form) ? blob.form : null;
    if (!id && blob.form && shown.has(blob.form)) { toast(`The ${SPECIES[blob.form].name} is already on display — press Q to pick another form.`, 'info'); return; }
    if (!id) id = save.dna.slice().reverse().find(d => !shown.has(d));
    if (!id) { toast('Absorb more creatures to recreate them here!', 'info'); return; }
    createExhibit(ped, id);
  }
  function nearPedestal() {
    if (!G.W || !G.W.pedestals.length) return null;
    let best = null, bd = 1.9 + blob.size * 0.5;
    for (const p of G.W.pedestals) { const d = Math.hypot(p.x - blob.pos.x, p.z - blob.pos.z); if (d < bd) { bd = d; best = p; } }
    return best;
  }
  function createExhibit(ped, id) {
    const inst = instantiate(spec(id), allyMat, true);
    inst.g.scale.setScalar(1.9); inst.g.position.set(ped.x, ped.y + 0.05, ped.z); inst.g.rotation.y = ped.z < 0 ? 0 : Math.PI;
    G.W.group.add(inst.g); ped.obj = inst.g;
    G.W.group.add(makeLabel(SPECIES[id].name, [ped.x, 3.6, ped.z], 0.55, '#e8c8ff'));
    ped.sp = id; G.exhibits++;
    const allies = G.ents.filter(e => e.ally && !e.dead).length;
    if (allies < 6) {
      const a = makeEnt(id, ped.x, G.W.zones.all.y, ped.z + (ped.z < 0 ? 2.5 : -2.5), { ally: true, size: blob.size * 0.6, zone: G.W.zones.all });
      burst(a.obj.position, a.size, 14);
      toast(`${SPECIES[id].emoji} You recreated the <b>${SPECIES[id].name}</b>! Its goo replica comes alive to hunt for you. (${G.exhibits}/${G.L.needExhibits} exhibits)`, 'dna', 4);
    } else toast(`${SPECIES[id].emoji} ${SPECIES[id].name} exhibit recreated! (${G.exhibits} exhibits)`, 'dna', 3);
    SFX.exhibit(); updateObjective();
  }

  // ------------------------------------------------------------------ labels
  function makeLabel(text, pos, h, color) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    g.font = 'bold 64px Fredoka, Trebuchet MS, sans-serif';
    const w = Math.ceil(g.measureText(text).width) + 40; c.width = w; c.height = 96;
    g.font = 'bold 64px Fredoka, Trebuchet MS, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center';
    g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,.55)'; g.strokeText(text, w / 2, 50);
    g.fillStyle = color || '#fff'; g.fillText(text, w / 2, 50);
    const t = new THREE.CanvasTexture(c);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true }));
    s.scale.set(h * w / 96, h, 1); s.position.set(pos[0], pos[1], pos[2]);
    return s;
  }

  // ------------------------------------------------------------------ level load
  function clearLevel() {
    if (G.W) {
      scene.remove(G.W.group);
      G.W.group.traverse(o => { if (o.isMesh && o.geometry) o.geometry.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } });
    }
    for (const e of G.ents) { entGroup.remove(e.obj); e.obj.traverse(o => { if (o.isMesh && o.userData.own) o.geometry.dispose(); }); }
    G.ents = []; G.boxes = []; G.respawnQ = []; blob.lock = null; for (const m of strands.list) m.visible = false; G.exhibits = 0; G.exit = null; G.exitOpen = false; G.ended = false;
  }

  function loadLevel(i) {
    clearLevel();
    G.li = i; G.L = LEVELS[i]; G.step = G.L.obj0 ? 0 : 1;
    const W = new WORLD.W(scene); G.W = W;
    WORLD.builders[G.L.id](W);
    W.finish();
    G.boxes = W.boxes; G.cell = W.cell;
    // env
    const env = W.env;
    scene.background = new THREE.Color(env.bg);
    scene.fog = new THREE.Fog(env.bg, env.fog[0], env.fog[1]);
    hemi.color.set(env.hemi[0]); hemi.groundColor.set(env.hemi[1]); hemi.intensity = env.hemi[2];
    sun.color.set(env.sun[0]); sun.intensity = env.sun[1];
    G.sunDir = new V3(...env.sunDir).normalize();
    // blob
    blob.size = blob.target = G.L.start;
    blob.pos.set(W.start[0], W.start[1] + blob.size / 2, W.start[2]); blob.vel.set(0, 0, 0);
    blob.inv = 0; blob.stun = 0; blob.stamina = 3;
    // statics & placed creatures
    G.grid = null;
    for (const p of W.places) {
      if (p.sp === 'building') makeEnt('building', p.x, p.y, p.z, { w: p.w, d: p.d, h: p.h, mat: p.mat });
      else makeEnt(p.sp, p.x, p.y, p.z, { heading: p.heading, collide: p.collide, zone: SPECIES[p.sp].static ? null : nearestZone(p), tutorial: p.tutorial });
    }
    buildGrid();
    G.vr = G.L.endless ? { stage: 0, exp: 0, spawnT: 0 } : null;
    if (G.vr) for (let k = 0; k < 40; k++) vrSpawn(true);
    else for (const r of W.spawns) for (let k = 0; k < r.n; k++) spawnIn(r.sp, r.zone, SPECIES[r.sp].aggr || SPECIES[r.sp].road ? blob.size * 30 : 0, true);
    $('board').classList.toggle('hide', !!G.L.endless);
    // allies carried over from the museum
    if (G.L.id === 'metro') for (const id of save.allies || []) { const a = makeEnt(id, blob.pos.x + rand(-8, 8), W.zones.all.y, blob.pos.z + rand(-8, 8), { ally: true, size: blob.size * 0.6, zone: W.zones.all }); a.alt = 0; }
    // labels
    for (const l of W.labels) W.group.add(makeLabel(l.text, l.pos, l.h, l.color));
    // pedestal glow rings
    for (const p of W.pedestals) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.06, 6, 28), new THREE.MeshBasicMaterial({ color: 0xc88aff }));
      ring.rotation.x = Math.PI / 2; ring.position.set(p.x, p.y + 0.06, p.z); W.group.add(ring); p.ring = ring;
    }
    if (W.doorMesh) W.group.add(W.doorMesh);
    // exit
    if (W.exit) {
      const ex = W.exit, g = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(ex.r, ex.r * 0.08, 8, 40), exitRingMat.clone()); ring.position.y = ex.r; g.add(ring);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(ex.r * 0.85, ex.r * 0.85, ex.r * 10, 24, 1, true), beamMat); beam.position.y = ex.r * 5; beam.visible = false; g.add(beam);
      const lab = makeLabel(G.L.exitLabel, [0, ex.r * 2.6, 0], ex.r * 0.6, '#ffffff'); g.add(lab);
      g.position.set(ex.pos[0], ex.pos[1], ex.pos[2]); W.group.add(g);
      G.exit = { g, ring, beam, pos: new V3(ex.pos[0], ex.pos[1] + ex.r, ex.pos[2]), r: ex.r };
    }
    // camera faces level centre
    const fx = -W.start[0], fz = -W.start[2], fl = Math.hypot(fx, fz) || 1;
    cam.yaw = Math.atan2(-fx / fl, -fz / fl); cam.pitch = 0.38;
    cam.pos.set(blob.pos.x + Math.sin(cam.yaw) * blob.size * 5, blob.pos.y + blob.size * 2, blob.pos.z + Math.cos(cam.yaw) * blob.size * 5);
    if (blob.form) { const f = blob.form; blob.form = null; setForm(f); }
    // prey list
    const ids = new Set(); for (const r of W.spawns) ids.add(r.sp); for (const p of W.places) ids.add(p.sp);
    G.prey = [...ids].sort((a, b) => SPECIES[a].size - SPECIES[b].size);
    G.stats.t0 = performance.now(); G.stats.eaten = 0;
    $('lvlName').textContent = `${G.L.num}. ${G.L.name}`;
    updateObjective(); updateFormBar(); updateBoard();
    showIntro();
  }
  function nearestZone(p) {
    let best = null, bd = 1e9;
    for (const k in G.W.zones) { const z = G.W.zones[k]; const inside = p.x >= z.x0 && p.x <= z.x1 && p.z >= z.z0 && p.z <= z.z1; const d = Math.abs(z.y - p.y) + (inside ? 0 : 100); if (d < bd) { bd = d; best = z; } }
    return best;
  }

  // ------------------------------------------------------------------ main update
  const _d = new V3(), _t = new V3(), _c = new V3();
  function updateBlob(dt) {
    const s = blob.size, r = s / 2, ab = ability(), locked = !!blob.lock;
    let ix = 0, iz = 0;
    if (blob.stun <= 0 && !locked) {
      if (keys.KeyW) iz -= 1; if (keys.KeyS) iz += 1;
      if (keys.KeyA) ix -= 1; if (keys.KeyD) ix += 1;
    }
    const il = Math.hypot(ix, iz); if (il > 0) { ix /= il; iz /= il; }
    // camera-relative
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
    const dx = rx * ix + fx * -iz, dz = rz * ix + fz * -iz;
    const sprint = keys.ShiftLeft || keys.ShiftRight;
    const speed = speedBase() * (sprint ? 1.5 : 1) * formStats(blob.form).spd;
    let flying = false;
    if (!locked) {
    const acc = blob.onGround || blob.climbing ? 12 : 3.5;
    blob.vel.x += (dx * speed - blob.vel.x) * Math.min(1, acc * dt);
    blob.vel.z += (dz * speed - blob.vel.z) * Math.min(1, acc * dt);
    const g = 40 * s;
    blob.jumpBuf -= dt; blob.coyote -= dt;
    if (blob.onGround) { blob.coyote = 0.12; blob.stamina = Math.min(3, blob.stamina + dt * 1.5); }
    if (blob.jumpBuf > 0 && (blob.coyote > 0 || blob.climbing)) {
      blob.vel.y = (ab === 'leap' ? 20 : 11.3) * s; blob.jumpBuf = 0; blob.coyote = 0;
      if (blob.climbing && blob.wallN) { blob.vel.x += blob.wallN.x * speed * 0.8; blob.vel.z += blob.wallN.z * speed * 0.8; }
      blob.climbing = false; SFX.jump(); blob.squash = -0.25;
    }
    flying = ab === 'flight' && keys.Space && !blob.onGround && blob.stamina > 0 && !blob.climbing;
    if (flying) { blob.vel.y = lerp(blob.vel.y, speed * 0.55, Math.min(1, dt * 4)); blob.stamina -= dt; }
    else if (blob.climbing) { blob.vel.y = speed * (ab === 'cling' ? 1.1 : 0.55); }
    else blob.vel.y -= g * dt;
    blob.vel.y = Math.max(blob.vel.y, -45 * s);
    // integrate with substeps
    const dist = blob.vel.length() * dt; const n = clamp(Math.ceil(dist / (r * 0.5)), 1, 10);
    const wasGround = blob.onGround, vyBefore = blob.vel.y;
    blob.onGround = false; blob.wallN = null;
    for (let k = 0; k < n; k++) { blob.pos.addScaledVector(blob.vel, dt / n); collideBlob(r); }
    if (!wasGround && blob.onGround && vyBefore < -8 * s) blob.squash = clamp(-vyBefore / (40 * s), 0.1, 0.35);
    // climbing: pushing into a wall
    blob.climbing = false;
    if (blob.wallN && il > 0 && !blob.onGround) blob.climbing = (dx * -blob.wallN.x + dz * -blob.wallN.z) > 0.3;
    else if (blob.wallN && il > 0 && blob.onGround && (dx * -blob.wallN.x + dz * -blob.wallN.z) > 0.3) blob.climbing = true;
    if (blob.climbing) { blob.vel.x -= blob.wallN.x * speed * 0.3; blob.vel.z -= blob.wallN.z * speed * 0.3; }
    }
    // arrow keys: turn the camera and face that way (for playing without a mouse)
    const turn = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0), tilt = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
    if (turn) cam.yaw += turn * 2.3 * dt;
    if (tilt) cam.pitch = clamp(cam.pitch + tilt * 1.2 * dt, -0.25, 1.3);
    // facing
    const hs = Math.hypot(blob.vel.x, blob.vel.z);
    if (turn && !blob.climbing && hs < speedBase() * 0.15) blob.facing = angLerp(blob.facing, cam.yaw + Math.PI, Math.min(1, dt * 12));
    if (hs > speedBase() * 0.15 && !blob.climbing) blob.facing = angLerp(blob.facing, Math.atan2(blob.vel.x, blob.vel.z), Math.min(1, dt * 10));
    else if (blob.climbing) blob.facing = angLerp(blob.facing, Math.atan2(-blob.wallN.x, -blob.wallN.z), Math.min(1, dt * 10));
    blob.inv -= dt; blob.stun -= dt; blob.eatT -= dt;
    blob.dripT -= dt;
    if (blob.dripT < 0 && hs > speedBase() * 0.3 && blob.onGround) { blob.dripT = 0.14; drip(blob.pos, s); }
    // size smoothing
    blob.size = lerp(blob.size, blob.target, Math.min(1, dt * 2.5));
    // visuals
    blob.squash = lerp(blob.squash, 0, Math.min(1, dt * 8));
    const sq = blob.squash, ss = blob.size;
    blob.group.position.copy(blob.pos);
    blob.group.scale.set(ss * (1 + sq * 0.6), ss * Math.max(0.2, 1 - sq), ss * (1 + sq * 0.6));
    blob.group.rotation.y = blob.facing;
    blob.group.rotation.x = blob.climbing ? -0.5 : 0;
    blob.group.visible = locked || !(blob.inv > 0 && Math.floor(G.time * 14) % 2 === 0);
    blob.animT += dt;
    if (!blob.form) wobbleBlob(G.time, dt);
    else { animLimbs(blob.formLimbs, blob, dt, clamp(hs / speedBase(), 0, 1.4), flying || (!blob.onGround && ab === 'flight')); tentacleTick(G.time, dt); }
  }

  function collideBlob(r) {
    const p = blob.pos, v = blob.vel;
    if (p.y - r < 0) { p.y = r; if (v.y < 0) v.y = 0; blob.onGround = true; }
    const H = G.W.half; p.x = clamp(p.x, -H, H); p.z = clamp(p.z, -H, H);
    for (const b of query(p.x - r, p.z - r, p.x + r, p.z + r)) {
      if (p.y - r > b.max[1] || p.y + r < b.min[1]) continue;
      const cx = clamp(p.x, b.min[0], b.max[0]), cy = clamp(p.y, b.min[1], b.max[1]), cz = clamp(p.z, b.min[2], b.max[2]);
      let nx = p.x - cx, ny = p.y - cy, nz = p.z - cz; const d2 = nx * nx + ny * ny + nz * nz;
      if (d2 >= r * r) continue;
      if (b.ent && !b.ent.dead && !b.ent.absorb && canEat(b.ent.size)) { startAbsorb(b.ent, blob); continue; }
      if (d2 < 1e-14) { // centre inside the box: pop out the nearest face
        const opts = [[b.max[1] + r - p.y, 0, 1, 0], [p.x - (b.min[0] - r), -1, 0, 0], [(b.max[0] + r) - p.x, 1, 0, 0], [p.z - (b.min[2] - r), 0, 0, -1], [(b.max[2] + r) - p.z, 0, 0, 1]];
        opts.sort((a, c) => a[0] - c[0]); const o = opts[0];
        p.x += o[1] * o[0]; p.y += o[2] * o[0]; p.z += o[3] * o[0];
        if (o[2]) { blob.onGround = true; if (v.y < 0) v.y = 0; }
        continue;
      }
      const d = Math.sqrt(d2); nx /= d; ny /= d; nz /= d;
      const pen = r - d; p.x += nx * pen; p.y += ny * pen; p.z += nz * pen;
      if (ny > 0.6) { blob.onGround = true; if (v.y < 0) v.y = 0; }
      else if (ny < -0.6) { if (v.y > 0) v.y = 0; }
      else {
        const hl = Math.hypot(nx, nz) || 1; const wx = nx / hl, wz = nz / hl;
        blob.wallN = { x: wx, z: wz };
        const vn = v.x * wx + v.z * wz; if (vn < 0) { v.x -= vn * wx; v.z -= vn * wz; }
      }
    }
  }

  function interactions() {
    if (blob.lock || (G.vr && G.vr.exp > 0)) return;
    const s = blob.size, r = s / 2, p = blob.pos;
    for (const e of G.ents) {
      if (e.dead || e.absorb || e.ally) continue;
      const dx = p.x - e.pos.x, dz = p.z - e.pos.z;
      if (Math.abs(dx) > r + e.rad + 1 || Math.abs(dz) > r + e.rad + 1) continue;
      if (e.box) { if (canEat(e.size) && boxDist(p, e.box) < r * 1.15) startAbsorb(e, blob); continue; }
      const ey = e.y + e.alt, hd = Math.hypot(dx, dz) || 1e-6;
      const reach = r + e.rad * 0.75 + (e.size < s * 0.3 ? r * 0.15 : 0);
      if (hd < reach && p.y + r > ey - s * 0.05 && p.y - r < ey + e.h) {
        if (canEat(e.size)) startAbsorb(e, blob);
        else {
          const push = reach - hd; p.x += dx / hd * push; p.z += dz / hd * push;
          if (e.aggr) hurt(e, !!e.sp.road || e.id === 'tank');
          else if (e.sp.road && e.mv > 0) hurt(e, true);
        }
      }
    }
  }

  function goalMet() {
    const L = G.L;
    if (L.final) return false;
    return blob.size >= L.goal * 0.995 && (!L.needExhibits || G.exhibits >= L.needExhibits);
  }

  function updateExit(dt) {
    if (!G.exit) return;
    const open = goalMet();
    if (open && !G.exitOpen) {
      G.exitOpen = true; SFX.goal();
      toast(`<b>Big enough!</b> Head to the ${G.L.exitLabel.toLowerCase()} — follow the arrow.`, 'good', 4);
      if (G.W.doorBox) { G.W.doorBox.dead = true; if (G.W.doorMesh) G.W.doorMesh.visible = false; }
      updateObjective();
    }
    G.exit.ring.material.color.set(G.exitOpen ? 0x5aff8a : 0xff4a4a);
    G.exit.ring.material.opacity = 1;
    G.exit.beam.visible = G.exitOpen;
    G.exit.ring.rotation.y += dt * (G.exitOpen ? 2 : 0.5);
    const d = blob.pos.distanceTo(G.exit.pos);
    if (d < G.exit.r + blob.size * 0.5) {
      if (G.exitOpen) completeLevel();
      else if (!G.msgT.exit || G.time - G.msgT.exit > 4) {
        G.msgT.exit = G.time;
        const need = blob.size < G.L.goal ? `Grow to ${fmt(G.L.goal)} first` : `Recreate ${G.L.needExhibits - G.exhibits} more exhibit(s) first`;
        toast(`🔒 ${need}.`, 'info');
      }
    }
  }

  // ------------------------------------------------------------------ VR arena (endless)
  const VR_POOL = Object.keys(SPECIES).filter(id => !SPECIES[id].static && !SPECIES[id].building && !SPECIES[id].final);
  function vrSpawn(initial) {
    const z = G.W.zones.arena, S = blob.target, id = VR_POOL[Math.floor(Math.random() * VR_POOL.length)];
    const r = Math.random(), size = r < 0.62 ? S * rand(0.2, 0.85) : r < 0.86 ? S * rand(1.1, 1.8) : S * rand(1.8, 3.2);
    const virus = size > S && Math.random() < 0.5;
    for (let k = 0; k < 20; k++) {
      const x = rand(z.x0, z.x1), zz = rand(z.z0, z.z1);
      if (Math.hypot(x - blob.pos.x, zz - blob.pos.z) < 5 * S + size) continue;
      if (blockedAt(x, zz, 0, size * 0.35, size * 0.5)) continue;
      const e = makeEnt(id, x, 0, zz, { zone: z, size, aggr: virus, mat: virus ? virusMat : vrMat });
      e.spawnT = initial ? 1 : 0; if (!initial) e.obj.scale.setScalar(0.001);
      return e;
    }
    return null;
  }
  function updateVR(dt) {
    const V = G.vr;
    for (const e of G.ents) if (!e.dead && !e.absorb && e.spawnT != null && e.spawnT < 0.6) { e.spawnT += dt; e.obj.scale.setScalar(e.baseScale * Math.min(1, e.spawnT / 0.6)); }
    if (V.exp > 0) {
      V.exp -= dt;
      for (const e of G.ents) if (!e.dead && !e.absorb) e.obj.scale.multiplyScalar(Math.max(0, 1 - dt * 2.5));
      if (V.exp <= 0) {
        for (const e of G.ents) if (!e.dead && !e.absorb) { e.dead = true; entGroup.remove(e.obj); }
        G.ents = G.ents.filter(e => !e.dead);
        for (let k = 0; k < 40; k++) vrSpawn(true);
      }
      return;
    }
    let alive = 0; for (const e of G.ents) if (!e.dead) alive++;
    V.spawnT -= dt;
    if (alive < 42 && V.spawnT <= 0) { vrSpawn(false); V.spawnT = 0.2; }
    for (const e of G.ents) if (!e.dead && !e.absorb && e.size < blob.size * 0.06) { e.dead = true; entGroup.remove(e.obj); }
    if (blob.size >= 3.98 && !blob.lock) {
      V.stage++; V.exp = 1.6; blob.target /= 4;
      const real = blob.target * Math.pow(4, V.stage);
      if (real > (save.vrBest || 0)) { save.vrBest = real; store(); }
      SFX.goal();
      const fl = $('flash'); fl.classList.remove('on', 'vr'); void fl.offsetWidth; fl.classList.add('on', 'vr');
      toast(`⚡ <b>THE ROOM IS EXPANDING!</b> ⚡<br>Stage ${V.stage + 1}: everything just got 4× bigger. Eat to grow again!`, 'dna', 4);
      updateObjective();
    }
  }
  function updateRespawns(dt) {
    for (let i = G.respawnQ.length - 1; i >= 0; i--) {
      const q = G.respawnQ[i]; q.t -= dt;
      if (q.t <= 0) { G.respawnQ.splice(i, 1); spawnIn(q.id, q.zone, blob.size * 8 + 1, true); }
    }
    if (G.ents.length > 50 && G.ents.some(e => e.dead)) G.ents = G.ents.filter(e => !e.dead);
  }

  function updateCamera(dt) {
    const s = blob.size;
    const dist = s * 4.4 * cam.zoom + 0.0;
    _t.set(blob.pos.x, blob.pos.y + s * 0.55, blob.pos.z);
    _d.set(Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch)).multiplyScalar(dist).add(_t);
    // pull in if a wall is in the way
    const steps = 12, pad = s * 0.12;
    let hit = false;
    for (let i = 1; i <= steps && !hit; i++) {
      _c.lerpVectors(_t, _d, i / steps);
      for (const b of query(_c.x - pad, _c.z - pad, _c.x + pad, _c.z + pad)) {
        if (_c.x > b.min[0] - pad && _c.x < b.max[0] + pad && _c.y > b.min[1] - pad && _c.y < b.max[1] + pad && _c.z > b.min[2] - pad && _c.z < b.max[2] + pad) {
          _d.lerpVectors(_t, _d, Math.max(0.08, (i - 1) / steps)); hit = true; break;
        }
      }
    }
    if (_d.y < s * 0.15) _d.y = s * 0.15;
    if (hit) cam.pos.lerp(_d, Math.min(1, dt * 25)); else cam.pos.lerp(_d, Math.min(1, dt * 10));
    camera.position.copy(cam.pos); camera.lookAt(_t);
    const env = G.W.env;
    const far = env.fog[1] + (env.fogScale ? s * env.fogScale : 0);
    scene.fog.near = env.fog[0] + (env.fogScale ? s * env.fogScale * 0.3 : 0); scene.fog.far = far;
    camera.near = Math.max(0.0004, s * 0.04); camera.far = far * 1.6; camera.updateProjectionMatrix();
    // shadows follow the blob
    const ext = s * 22 + (G.L.id === 'lab' ? 0.5 : 0);
    sun.target.position.copy(_t); sun.position.copy(_t).addScaledVector(G.sunDir, ext * 3);
    const sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = ext * 0.05; sc.far = ext * 7; sc.updateProjectionMatrix();
    sun.shadow.normalBias = s * 0.02;
    // culling: hide tiny far-away creatures
    for (const e of G.ents) {
      if (e.dead) continue;
      const d = Math.hypot(e.pos.x - blob.pos.x, e.pos.z - blob.pos.z);
      e.obj.visible = d < far * 1.2 && !(e.size < s * 0.03 && d > s * 12) && d < e.size * 400 + s * 20;
    }
  }

  function updateGuide(dt) {
    G.guideT -= dt;
    if (G.guideT <= 0) {
      G.guideT = 0.35; G.guideTarget = null;
      const s = blob.size;
      if (G.exitOpen && G.exit) G.guideTarget = { p: G.exit.pos, exit: true };
      else if (G.L.needExhibits && blob.size >= G.L.goal && G.exhibits < G.L.needExhibits) {
        const ped = G.W.pedestals.filter(p => !p.sp).sort((a, b) => Math.hypot(a.x - blob.pos.x, a.z - blob.pos.z) - Math.hypot(b.x - blob.pos.x, b.z - blob.pos.z))[0];
        if (ped) G.guideTarget = { p: new V3(ped.x, ped.y, ped.z), exit: true };
      } else {
        let best = null, bs = 1e9;
        for (const e of G.ents) {
          if (e.dead || e.absorb || e.ally || !canEat(e.size)) continue;
          if (G.step === 0 && e.id !== 'fly') continue;
          const d = Math.hypot(e.pos.x - blob.pos.x, e.pos.z - blob.pos.z);
          const sc = d * (save.dna.includes(e.id) ? 1.5 : 1) / (0.25 + e.size / s) / (e.sp.final ? 10 : 1);
          if (sc < bs) { bs = sc; best = e; }
        }
        if (best) G.guideTarget = { p: best.obj.position, ent: best };
      }
    }
    const t = G.guideTarget;
    if (!guideOn || !t || G.state !== 'play') { arrow.visible = false; return; }
    const dx = t.p.x - blob.pos.x, dz = t.p.z - blob.pos.z, d = Math.hypot(dx, dz);
    arrow.visible = d > blob.size * 1.8;
    const s = blob.size;
    arrow.position.set(blob.pos.x + dx / (d || 1) * s * 0.9, blob.pos.y + s * 1.05 + Math.sin(G.time * 4) * s * 0.08, blob.pos.z + dz / (d || 1) * s * 0.9);
    arrow.rotation.y = Math.atan2(dx, dz);
    arrow.scale.setScalar(s * 0.9);
    arrowMat.color.set(t.exit ? 0x5aff8a : 0xffe14a);
  }

  // ------------------------------------------------------------------ HUD
  function updateHUD() {
    const s = blob.size, L = G.L;
    let k;
    if (L.endless) {
      const mult = Math.pow(4, G.vr.stage), real = blob.target * mult;
      $('sizeVal').textContent = fmt(real); $('tierVal').textContent = tier(real);
      $('lvlName').textContent = `${L.num}. ${L.name} · Stage ${G.vr.stage + 1}`;
      k = clamp(Math.log(Math.max(1, blob.size)) / Math.log(4), 0, 1);
      $('progFill').style.width = (k * 100).toFixed(1) + '%';
      $('progGoal').textContent = 'Room expands at ' + fmt(4 * mult);
    } else {
    $('sizeVal').textContent = fmt(s);
    $('tierVal').textContent = tier(s);
    if (L.final) { const tower = G.ents.find(e => e.sp.final && !e.dead); k = tower ? clamp(Math.log(s / L.start) / Math.log(tower.size / eatMul() / L.start), 0, 1) : 1; }
    else k = clamp(Math.log(s / L.start) / Math.log(L.goal / L.start), 0, 1);
    $('progFill').style.width = (k * 100).toFixed(1) + '%';
    $('progGoal').textContent = L.final ? 'Sky Tower 125 m' : 'Goal ' + fmt(L.goal);
    }
    // stamina
    const showSt = ability() === 'flight';
    $('stamina').classList.toggle('hide', !showSt);
    if (showSt) $('stamFill').style.width = (blob.stamina / 3 * 100) + '%';
    // pedestal prompt
    const ped = G.L.id === 'museum' ? nearPedestal() : null;
    const pr = $('prompt');
    if (ped && !ped.sp) { pr.classList.remove('hide'); const f = blob.form ? SPECIES[blob.form] : null; pr.innerHTML = `<b>E</b> — recreate ${f ? f.emoji + ' ' + f.name : 'your latest creature'} here`; }
    else pr.classList.add('hide');
    drawRadar();
  }

  function updateObjective() {
    const L = G.L; let h = G.step === 0 && L.obj0 ? L.obj0 : L.obj;
    if (L.needExhibits) h += `<div class="sub">Exhibits: <b>${G.exhibits}/${L.needExhibits}</b></div>`;
    if (L.endless) h += `<div class="sub">Best size ever: <b>${fmt(save.vrBest || 1)}</b></div>`;
    if (G.exitOpen) h = `<b>Exit open!</b> Get to the ${L.exitLabel.toLowerCase()}.`;
    $('objective').innerHTML = h;
  }

  function updateBoard() {
    if (!G.L) return;
    let h = '';
    for (const id of G.prey) {
      const sp = SPECIES[id];
      let sz = sp.size;
      if (sp.building) { const bs = G.ents.filter(e => e.id === 'building' && !e.dead).map(e => e.size); sz = bs.length ? Math.min(...bs) : 40; }
      const got = save.dna.includes(id), ok = canEat(sz);
      const ab = sp.ability ? ABILITIES[sp.ability].icon : '';
      h += `<div class="row ${ok ? 'ok' : 'no'} ${got ? 'got' : ''}"><span class="em">${sp.emoji}</span><span class="nm">${sp.name}${sp.aggr || sp.road ? ' <i title="can hurt you">⚠️</i>' : ''}</span><span class="ab">${ab}</span><span class="sz">${ok ? (got ? '✓' : 'EAT') : '🔒 ' + fmt(sz / eatMul())}</span></div>`;
    }
    $('boardList').innerHTML = h;
  }

  function updateFormBar() {
    const f = blob.form ? SPECIES[blob.form] : null;
    const ab = f && f.ability ? ABILITIES[f.ability] : null;
    const fs = formStats(blob.form), stx = [fs.spd !== 1 ? `Speed ×${fs.spd.toFixed(1)}` : '', fs.str > 1 ? `Strength +${Math.round((fs.str - 1) * 100)}%` : '', fs.tough < 1 ? 'Tough skin' : ''].filter(Boolean).join(' · ');
    $('formNow').innerHTML = f ? `<span class="em">${f.emoji}</span><div><b>Symbiote ${f.name}</b><small>${ab ? ab.icon + ' ' + ab.name + ': ' + ab.desc : 'No special ability'}${stx ? '<br>' + stx : ''}</small></div>` : `<span class="em blobem"></span><div><b>Blob form</b><small>Climb any wall · cover anything smaller than you</small></div>`;
    const order = ['flight', 'leap', 'dash', 'cling', 'brute'];
    $('abilSlots').innerHTML = order.map((a, i) => {
      const has = save.dna.some(d => SPECIES[d].ability === a), on = ab && f.ability === a;
      return `<div class="slot ${has ? 'has' : ''} ${on ? 'on' : ''}" title="${ABILITIES[a].name}: ${ABILITIES[a].desc}"><span>${i + 1}</span>${ABILITIES[a].icon}</div>`;
    }).join('');
    $('dnaCount').textContent = `${save.dna.length}/${Object.keys(SPECIES).length} DNA`;
  }

  const radar = $('radar'), rg = radar.getContext('2d');
  function drawRadar() {
    const W = radar.width, R = W / 2, s = blob.size, range = Math.min(s * 30, 450);
    rg.clearRect(0, 0, W, W);
    rg.fillStyle = 'rgba(20,8,36,.72)'; rg.beginPath(); rg.arc(R, R, R - 2, 0, TAU); rg.fill();
    rg.strokeStyle = 'rgba(200,140,255,.35)'; rg.lineWidth = 1.5; for (const k of [0.33, 0.66]) { rg.beginPath(); rg.arc(R, R, (R - 4) * k, 0, TAU); rg.stroke(); }
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const plot = (x, z, col, rad) => {
      const dx = x - blob.pos.x, dz = z - blob.pos.z;
      let px = dx * cy - dz * sy, py = -(dx * -sy + dz * -cy);
      const d = Math.hypot(px, py), lim = range;
      if (d > lim) { px *= lim / d; py *= lim / d; }
      rg.fillStyle = col; rg.beginPath(); rg.arc(R + px / range * (R - 8), R - py / range * (R - 8), rad, 0, TAU); rg.fill();
    };
    for (const e of G.ents) {
      if (e.dead || e.absorb) continue;
      const d = Math.hypot(e.pos.x - blob.pos.x, e.pos.z - blob.pos.z); if (d > range) continue;
      if (e.size < s * (s > 5 ? 0.12 : 0.05)) continue;
      const ok = canEat(e.size);
      plot(e.pos.x, e.pos.z, e.ally ? '#c88aff' : ok ? '#6aff7a' : e.aggr ? '#ff4a4a' : 'rgba(255,255,255,.45)', e.sp.final ? 6 : ok ? 3 : 3.5);
    }
    if (G.exit) plot(G.exit.pos.x, G.exit.pos.z, G.exitOpen ? '#5aff8a' : '#ff8a4a', 5.5);
    rg.fillStyle = '#e8d0ff'; rg.beginPath(); rg.moveTo(R, R - 7); rg.lineTo(R - 5, R + 5); rg.lineTo(R + 5, R + 5); rg.fill();
  }

  // toasts
  function toast(html, cls = 'info', secs = 3) {
    const box = $('toasts'); const d = document.createElement('div');
    d.className = 'toast ' + cls; d.innerHTML = html; box.appendChild(d);
    while (box.children.length > 4) box.removeChild(box.firstChild);
    setTimeout(() => d.classList.add('out'), secs * 1000);
    setTimeout(() => d.remove(), secs * 1000 + 500);
  }

  // ------------------------------------------------------------------ screens
  function show(id) { for (const s of ['title', 'card', 'pause', 'journal', 'ending']) $(s).classList.toggle('hide', s !== id); $('hud').classList.toggle('hide', !(id === null || id === 'pause' || id === 'journal')); }
  function showIntro() {
    G.state = 'card'; releasePointer();
    const L = G.L;
    $('cardKicker').textContent = `Level ${L.num} of ${LEVELS.length}`;
    $('cardTitle').textContent = L.name;
    $('cardBody').innerHTML = `<p>${L.story}</p><div class="cobj">🎯 ${L.obj0 || L.obj}</div>` + (L.num === 1 ? controlsHTML() : '');
    $('cardBtn').textContent = 'Start ▶';
    $('cardBtn').onclick = () => startPlay();
    show('card');
  }
  function controlsHTML() {
    return `<div class="ctrls"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move</span><span><kbd>Mouse</kbd> turn &amp; look (locks when you play)</span><span><kbd>←</kbd><kbd>→</kbd> turn &amp; face · <kbd>↑</kbd><kbd>↓</kbd> tilt camera</span><span><kbd>Space</kbd> jump · walk into walls to climb</span><span><kbd>Shift</kbd> sprint</span><span><kbd>Q</kbd>/<kbd>Z</kbd> change form · <kbd>1</kbd>–<kbd>5</kbd> ability forms · <kbd>R</kbd> blob</span><span><kbd>Tab</kbd> DNA journal · <kbd>G</kbd> guide arrow · <kbd>Esc</kbd> pause</span></div>`;
  }
  function startPlay() { audio(); G.state = 'play'; show(null); last = performance.now(); lockPointer(); }
  function pause() { if (G.state !== 'play') return; G.state = 'pause'; releasePointer(); lockHintEl.classList.add('hide'); $('pauseCtrls').innerHTML = controlsHTML(); show('pause'); }
  function resume() { G.state = 'play'; show(null); last = performance.now(); lockPointer(); }
  function completeLevel() {
    if (G.state !== 'play') return;
    G.state = 'card'; releasePointer(); SFX.goal();
    save.maxLevel = Math.max(save.maxLevel, G.li + 1);
    if (G.L.id === 'museum') save.allies = G.ents.filter(e => e.ally && !e.dead).map(e => e.id).slice(0, 6);
    store();
    const secs = Math.round((performance.now() - G.stats.t0) / 1000);
    $('cardKicker').textContent = 'Level complete!';
    $('cardTitle').textContent = G.L.name + ' ✓';
    $('cardBody').innerHTML = `<p>${G.L.next}</p><div class="stats"><div><b>${fmt(blob.size)}</b>final size</div><div><b>${G.stats.eaten}</b>absorbed</div><div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b>time</div><div><b>${save.dna.length}</b>DNA</div></div>`;
    $('cardBtn').textContent = 'Next level ▶';
    $('cardBtn').onclick = () => loadLevel(G.li + 1);
    show('card');
  }
  function showEnding() {
    G.state = 'ending'; releasePointer(); SFX.goal();
    save.maxLevel = Math.max(save.maxLevel, 4); save.won = true; store();
    $('endStats').innerHTML = `<div><b>${fmt(blob.size)}</b>final size</div><div><b>${save.dna.length}/${Object.keys(SPECIES).length}</b>species absorbed</div><div><b>${tier(blob.size)}</b>rank</div>`;
    show('ending');
  }
  function openJournal(from) {
    G.jFrom = from || G.state; G.state = 'journal'; releasePointer();
    let h = '';
    for (const L of LEVELS) {
      if (!JOURNAL[L.id]) continue;
      h += `<h3>${L.num}. ${L.name}</h3><div class="jgrid">`;
      for (const id of JOURNAL[L.id] || []) {
        const sp = SPECIES[id], got = save.dna.includes(id), ab = sp.ability ? ABILITIES[sp.ability] : null;
        h += got ? `<div class="jc got"><div class="em">${sp.emoji}</div><b>${sp.name}</b><small>${sp.building ? 'varies' : fmt(sp.size)}${ab ? ' · ' + ab.icon + ' ' + ab.name : ''}</small><p>${sp.fact}</p></div>`
          : `<div class="jc"><div class="em q">❓</div><b>???</b><small>${sp.building ? 'big' : fmt(sp.size)}</small><p>Absorb it to learn more.</p></div>`;
      }
      h += '</div>';
    }
    $('jList').innerHTML = h; $('jCount').textContent = `${save.dna.length} / ${Object.keys(SPECIES).length} species`;
    show('journal');
  }
  function closeJournal() {
    if (G.jFrom === 'title') { G.state = 'title'; show('title'); return; }
    if (G.jFrom === 'pause') { G.state = 'pause'; show('pause'); return; }
    G.state = 'play'; show(null); last = performance.now();
  }
  const JOURNAL = {
    lab: ['gnat', 'ant', 'fly', 'ladybug', 'spider', 'cricket', 'roach', 'beetle', 'moth', 'mouse', 'hamster', 'labrat', 'roomba'],
    city: ['sparrow', 'rat', 'pigeon', 'squirrel', 'chihuahua', 'cat', 'raccoon', 'dog'],
    jungle: ['frog', 'gecko', 'toucan', 'parrot', 'monkey', 'sloth', 'capybara', 'snake', 'jaguar', 'gorilla', 'croc'],
    museum: ['kid', 'visitor', 'scientist', 'janitor', 'guard', 'mammoth', 'trex'],
    metro: ['person', 'cop', 'car', 'taxi', 'police', 'tree', 'tank', 'truck', 'house', 'bus', 'heli', 'building', 'skytower'],
  };

  function buildTitle() {
    const lv = $('levelPick'); lv.innerHTML = '';
    LEVELS.forEach((L, i) => {
      const b = document.createElement('button'); b.className = 'lvl' + (i <= save.maxLevel ? '' : ' locked');
      b.innerHTML = `<span>${L.num}</span>${L.name}`; b.disabled = i > save.maxLevel && !L.endless; if (L.endless) b.className = 'lvl vr';
      b.onclick = () => { audio(); loadLevel(i); };
      lv.appendChild(b);
    });
    $('btnContinue').classList.toggle('hide', save.maxLevel === 0 && save.dna.length === 0);
    $('btnContinue').textContent = `Continue — ${LEVELS[Math.min(save.maxLevel, 4)].name}`;
    $('titleDna').textContent = save.dna.length ? `${save.dna.length} species absorbed so far` : '';
  }
  $('btnNew').onclick = () => {
    const bn = $('btnNew');
    if (save.dna.length && !bn.dataset.armed) { bn.dataset.armed = '1'; bn.textContent = 'Click again to erase DNA'; setTimeout(() => { delete bn.dataset.armed; bn.textContent = 'New Game'; }, 3000); return; }
    delete bn.dataset.armed; bn.textContent = 'New Game';
    save = { maxLevel: 0, dna: [], allies: [] }; store(); blob.form = null; if (blob.formObj) { blob.formHolder.remove(blob.formObj); blob.formObj = null; } blob.rig.visible = true; audio(); loadLevel(0);
  };
  $('btnContinue').onclick = () => { audio(); loadLevel(Math.min(save.maxLevel, 4)); };
  $('btnEndVR').onclick = () => { audio(); loadLevel(LEVELS.findIndex(l => l.endless)); };
  $('btnResume').onclick = resume;
  $('btnJournal').onclick = () => { openJournal('pause'); };
  $('btnQuit').onclick = () => { G.state = 'title'; buildTitle(); show('title'); };
  $('jClose').onclick = () => closeJournal();
  $('btnTitleJournal').onclick = () => { openJournal('title'); $('hud').classList.add('hide'); };
  $('btnRoam').onclick = () => { G.state = 'play'; show(null); last = performance.now(); };
  $('btnEndTitle').onclick = () => { G.state = 'title'; buildTitle(); show('title'); };
  $('btnRestartLvl').onclick = () => { loadLevel(G.li); };

  // ------------------------------------------------------------------ loop
  let last = performance.now(), boardT = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (G.state === 'play' && G.W) {
      G.time += dt;
      updateBlob(dt);
      for (let i = 0; i < G.ents.length; i++) { const e = G.ents[i]; if (!e.dead) updateEnt(e, dt); }
      interactions();
      updateExit(dt);
      updateRespawns(dt);
      if (G.vr) updateVR(dt);
      updateParts(dt);
      lockHintEl.classList.toggle('hide', pointerLocked || dragging);
      if (G.W && G.W.water) { G.W.water.offset.x += dt * 0.04; G.W.water.offset.y += dt * 0.11; }
      updateCamera(dt);
      updateGuide(dt);
      updateHUD();
      boardT -= dt; if (boardT < 0) { boardT = 0.5; updateBoard(); }
      for (const p of G.W.pedestals) if (p.ring) p.ring.visible = !p.sp;
    } else if (G.W) {
      if (G.state === 'card' || G.state === 'title' || G.state === 'ending') { G.time += dt; cam.yaw += dt * 0.08; wobbleBlob(G.time, dt); blob.group.position.copy(blob.pos); updateCamera(dt); }
      arrow.visible = false;
    } else { // title backdrop: slowly spinning blob
      G.time += dt; wobbleBlob(G.time, dt);
      blob.group.position.set(0, 0, 0); blob.group.scale.setScalar(1); blob.group.rotation.y = Math.sin(G.time * 0.5) * 0.6;
      camera.position.set(0, 0.0, 2.7); camera.lookAt(0, -0.72, 0); arrow.visible = false; camera.near = 0.01; camera.far = 50; camera.updateProjectionMatrix();
      scene.background = new THREE.Color(0x140a22);
      sun.position.set(2, 3, 2); sun.target.position.set(0, 0, 0);
    }
    renderer.render(scene, camera);
  }
  buildTitle(); show('title');
  requestAnimationFrame(frame);
  window.__SZ = { G, blob, cam, SPECIES, loadLevel, setForm, save: () => save };
})();

// Specimen Zero — main game: blob physics, creature AI, absorbing, forms, levels, HUD.
(function () {
  'use strict';
  const { SPECIES, LEVELS, ABILITIES, TIERS, EXTRAS } = GAMEDATA;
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

  // ------------------------------------------------------------------ settings (kept apart from the save, so New Game doesn't reset them)
  const SET_KEY = 'specimen-zero-settings';
  const BIND_DEF = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', jump: 'Space', sprint: 'ShiftLeft', action: 'KeyF', grab: 'KeyC', interact: 'KeyE', formNext: 'KeyQ', formPrev: 'KeyZ', blobForm: 'KeyR', view: 'KeyV', split: 'KeyX', photo: 'KeyO', journal: 'Tab', guide: 'KeyG', mute: 'KeyM' };
  const BIND_NAMES = { up: 'Move forward', down: 'Move back', left: 'Move left', right: 'Move right', jump: 'Jump / climb off', sprint: 'Sprint', action: 'Form action', grab: 'Tentacle grab (hold)', interact: 'Interact / recreate', formNext: 'Next form', formPrev: 'Previous form', blobForm: 'Back to blob', view: '1st / 3rd person', split: 'Split / merge', photo: 'Photo mode', journal: 'DNA journal', guide: 'Guide arrow on/off', mute: 'Sound on/off' };
  const SET_DEF = { vol: 0.8, mute: false, diffMode: 'normal', guide: true, shake: true, fps: false, quality: 'high', fov: 62, sens: 1, invY: false, padSens: 1, padInvY: false, rumble: true };
  function loadSet() { let s = {}; try { s = JSON.parse(localStorage.getItem(SET_KEY) || '{}') || {}; } catch (e) { } const o = Object.assign({}, SET_DEF, s); o.binds = Object.assign({}, BIND_DEF, s.binds || {}); return o; }
  let SET = loadSet();
  const B = () => SET.binds;
  function storeSet() { try { localStorage.setItem(SET_KEY, JSON.stringify(SET)); } catch (e) { } }
  function keyName(c) {
    if (!c) return '—';
    const m = { Space: 'Space', ShiftLeft: 'L-Shift', ShiftRight: 'R-Shift', ControlLeft: 'L-Ctrl', ControlRight: 'R-Ctrl', AltLeft: 'L-Alt', AltRight: 'R-Alt', Tab: 'Tab', Enter: 'Enter', Backspace: 'Backspace', CapsLock: 'Caps', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Escape: 'Esc', Slash: '/', Backslash: '\\', Comma: ',', Period: '.', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`' };
    if (m[c]) return m[c];
    if (c.startsWith('Key')) return c.slice(3);
    if (c.startsWith('Digit')) return c.slice(5);
    if (c.startsWith('Numpad')) return 'Num ' + c.slice(6);
    return c;
  }

  // ------------------------------------------------------------------ three setup
  const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  $('game').appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const mainCamera = new THREE.PerspectiveCamera(62, 1, 0.01, 1000), cam2 = new THREE.PerspectiveCamera(62, 1, 0.01, 1000);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
  const sun = new THREE.DirectionalLight(0xffffff, 1);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004;
  scene.add(hemi, sun, sun.target);
  const entGroup = new THREE.Group(); scene.add(entGroup);
  function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h); for (const c of [mainCamera, cam2]) { c.aspect = (G && G.twoP ? w / 2 : w) / h; c.updateProjectionMatrix(); } }
  addEventListener('resize', resize);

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

  // ------------------------------------------------------------------ bodies
  // The player is a "body". Most code works on whichever body is current in `blob`
  // (and its camera state in `cam`); withBody() swaps them so a second body (the split-off
  // mini-blob, or player 2) runs through exactly the same physics, eating and camera code.
  const gooTime = SYMBIOTE.gooify(formMat);
  function makeBody(o = {}) {
    const b = {
      isBody: true, ctrl: o.ctrl || 'p1', name: o.name || 'P1',
      pos: new V3(), vel: new V3(), size: 0.01, target: 0.01, onGround: false, climbing: false, wallN: null,
      form: null, formObj: null, formLimbs: [], stamina: 3, inv: 0, stun: 0, facing: 0, squash: 0, jumpBuf: 0, coyote: 0, animT: 0,
      eatT: 0, lock: null, dripT: 0, formTent: null, rope: null, slowT: 0, actCD: 0, dive: null, lunge: 0, eye: new V3(0, 0.42, 0.2),
      cam: { yaw: 0, pitch: 0.38, zoom: 1, pos: new V3() }, camera: o.camera || null, mat: o.mat || gooMat,
    };
    b.group = new THREE.Group(); scene.add(b.group);
    b.rigObj = SYMBIOTE.create(b.mat); b.rig = b.rigObj.group; b.group.add(b.rig);
    b.formHolder = new THREE.Group(); b.formHolder.position.y = -0.5; b.group.add(b.formHolder);
    // reaching tentacles that grab the ground ahead and pull the blob along
    b.tent = SYMBIOTE.tentacles(b.mat, {
      anchors: Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + 0.5; return { x: Math.sin(a) * 0.34, y: -0.36, z: Math.cos(a) * 0.34, a }; }),
      ground: -0.5, reach: 0.95, r0: 0.04,
    });
    b.rig.add(b.tent.group);
    return b;
  }
  function destroyBody(b) {
    scene.remove(b.group);
    b.group.traverse(o => { if (o.isMesh && o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
    if (b.ropeMesh) b.ropeMesh.visible = false;
  }
  const P1 = makeBody({ ctrl: 'p1', name: 'P1' });
  let blob = P1;
  let cam = P1.cam;
  let camera = mainCamera;
  function withBody(b, fn) {
    if (b === blob) return fn();
    const pb = blob, pc = cam, pcam = camera;
    blob = b; cam = b.cam; if (b.camera) camera = b.camera;
    try { return fn(); } finally { blob = pb; cam = pc; camera = pcam; }
  }
  const _lm = { mx: 0, mz: 0 };
  function localMove() {
    const sb = speedBase() + 1e-9, c = Math.cos(blob.facing), sn = Math.sin(blob.facing);
    const vx = blob.vel.x / sb, vz = blob.vel.z / sb;
    _lm.mx = clamp(vx * c - vz * sn, -1, 1); _lm.mz = clamp(vx * sn + vz * c, -1, 1);
    return _lm;
  }
  function wobbleBlob(t, dt) {
    const m = localMove();
    blob.rigObj.update(t, dt || 0.016, { mx: m.mx, mz: m.mz, eat: blob.eatT > 0 || blob.lock ? 1 : 0, speed01: clamp(Math.hypot(m.mx, m.mz), 0, 1), climbing: blob.climbing });
    tentacleTick(t, dt || 0.016);
  }
  function tentacleTick(t, dt) {
    const m = localMove(), eat = blob.eatT > 0 || blob.lock ? 1 : 0;
    const spd = Math.hypot(blob.vel.x, blob.vel.z) / Math.max(blob.size, 1e-6);
    blob.group.updateMatrixWorld(true);
    gooTime.value = t;
    if (!blob.form) blob.tent.update(t, dt, { parent: blob.group, mx: m.mx, mz: m.mz, climbing: blob.climbing, eat, spd });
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
  const strands = SYMBIOTE.strandPool(scene, webMat, 40); let strandIdx = 0;

  const exitRingMat = new THREE.MeshBasicMaterial({ color: 0xff4a4a });
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x7affa0, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });

  // ------------------------------------------------------------------ audio
  let AC = null, master = null;
  function audio() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.35 * SET.vol; master.connect(AC.destination); } catch (e) { } }
    if (AC && AC.state === 'suspended') AC.resume();
  }
  function tone(type, f0, f1, dur, vol = 0.3, delay = 0) {
    if (!AC || SET.mute) return;
    const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  let noiseBuf = null;
  function noise(dur, f0, f1, vol = 0.3) {
    if (!AC || SET.mute) return;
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
    gulp(n) { const p = pitch() * (1 + Math.min(n, 12) * 0.05); tone('sine', 320 * p, 80 * p, 0.16, 0.3); noise(0.12, 2600 * p, 700, 0.22); if (n >= 3) tone('triangle', 660 * Math.pow(2, Math.min(n, 15) / 12), 990 * Math.pow(2, Math.min(n, 15) / 12), 0.12, 0.12, 0.05); },
    combo(n) { [0, 4, 7, 11, 14].slice(0, Math.min(5, 2 + Math.floor(n / 3))).forEach((k, i) => tone('triangle', 523 * Math.pow(2, k / 12), 523 * Math.pow(2, k / 12), 0.16, 0.15, i * 0.06)); },
    whip() { noise(0.16, 3800, 600, 0.22); tone('sine', 900, 200, 0.12, 0.08); },
    smash() { noise(0.45, 260, 60, 0.4); tone('sine', 110, 40, 0.45, 0.35); },
    boss() { [0, -1, -5, -6].forEach((n, i) => tone('sawtooth', 220 * Math.pow(2, n / 12), 220 * Math.pow(2, n / 12), 0.3, 0.12, i * 0.22)); },
    bonk() { tone('square', 520, 180, 0.12, 0.15); noise(0.1, 2000, 800, 0.15); },
    exhibit() { [0, 5, 9, 14].forEach((n, i) => tone('sine', 392 * Math.pow(2, n / 12), 392 * Math.pow(2, n / 12), 0.35, 0.18, i * 0.09)); },
  };

  // ------------------------------------------------------------------ game state
  const G = { state: 'title', li: 0, L: null, W: null, ents: [], boxes: [], grid: null, cell: 1, time: 0, exit: null, exitOpen: false, exhibits: 0, respawnQ: [], stats: { eaten: 0, t0: 0 }, prey: [], guideT: 0, guideTarget: null, msgT: {}, step: 0, ended: false, view: save.view || 'third', shake: 0, punch: 0, twoP: false, bodies: [P1], ctl: P1 };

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
  const DIFF0 = { grow: 1, pred: 1, chase: 1.15, dmg: 1, flee: 1 };
  const DIFF_MODES = {
    easy: d => ({ grow: lerp(d.grow, 1, 0.6) * 1.1, pred: lerp(d.pred, 1, 0.6) * 0.8, chase: Math.min(d.chase, 1.1), dmg: lerp(d.dmg, 1, 0.6) * 0.6, flee: lerp(d.flee, 1, 0.6) }),
    normal: d => d,
    hard: d => ({ grow: d.grow * 0.9, pred: d.pred * 1.25, chase: d.chase * 1.08, dmg: d.dmg * 1.25, flee: d.flee * 1.1 }),
  };
  const diff = () => (DIFF_MODES[SET.diffMode] || DIFF_MODES.normal)((G.L && G.L.diff) || DIFF0);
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
    if (e.absorb) { const by = e.absorb.by; if (by.isBody && by !== blob) withBody(by, () => updateAbsorb(e, dt)); else updateAbsorb(e, dt); return; }
    const sp = e.sp;
    if (e.stunT > 0) {
      e.stunT -= dt; e.mv = 0; e.obj.rotation.z = Math.sin(G.time * 18) * 0.12;
      if (e.stunT <= 0) { e.obj.rotation.z = 0; if (e.webBall) { e.obj.remove(e.webBall); e.webBall = null; } }
      return;
    }
    if (e.boss) { updateBoss(e, dt); return; }
    if (sp.static && !e.ally) return;
    const s = blob.size, dx = blob.pos.x - e.pos.x, dz = blob.pos.z - e.pos.z, d = Math.hypot(dx, dz);
    const base = 6 * Math.pow(e.size, 0.75) * (e.ally ? 1.1 : sp.spd || 1);
    const edible = edibleEnt(e);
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
    } else if (e.aggr && !edible && d < (8 * e.size + 4 * s) * Math.min(1.5, 0.5 + diff().chase * 0.6) && e.aggrCD <= 0 && !blob.lock) {
      const df = diff(); // later levels: predators are faster, notice you sooner and chase longer
      e.state = 'chase'; th = Math.atan2(dx, dz); mv = Math.min(base * (0.95 + (df.chase - 1.15)), speedBase() * df.chase); e.chaseT += dt;
      if (e.chaseT > 7 * df.chase / 1.15) { e.aggrCD = 4 / df.chase; e.chaseT = 0; }
    } else if (e.golden && d < 10 * s + 6 * e.size) {
      e.state = 'flee'; th = Math.atan2(-dx, -dz) + Math.sin(G.time * 3 + e.animT) * 0.8; mv = base * 1.75;
    } else if (edible && !e.tutorial && d < 5 * e.size + 5 * s && spooked(e, d, s, dt)) {
      e.state = 'flee'; th = Math.atan2(-dx, -dz) + Math.sin(G.time * 2 + e.animT) * 0.6; mv = base * 1.15 * diff().flee; e.chaseT = 0;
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
    const take = by.isBody && !by.noTake && !blob.lock && !e.sp.noForm && !e.sp.building && !e.sp.final && e.size >= blob.size * 0.5;
    const a = e.absorb = { t: 0, by, from: e.obj.position.clone(), dur: take ? 1.1 : by.isBody ? 0.5 : 0.6, take, st: [] };
    e.mats = [];
    e.obj.traverse(o => { if (o.isMesh) { const m = o.material.clone(); o.material = m; e.mats.push(m); } });
    if (e.box) e.box.dead = true;
    if (by.isBody) {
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
      if (a.by.isBody) _tv.copy(blob.pos); else _tv.copy(a.by.obj.position).y += a.by.h * 0.5;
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
    if (by.isBody) {
      eatJuice(e);
      growBlob(e.boss ? Math.min(e.size, blob.size * 0.9) : e.size, comboBonus());
      addHeat(e);
      if (e.golden) caughtGolden(e);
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
    blob.target = Math.cbrt(blob.target ** 3 + 1.3 * eff * diff().grow * p ** 3);
    G.stats.eaten++;
  }
  function onAbsorbed(e) {
    if (!save.dna.includes(e.id)) {
      save.dna.push(e.id); store();
      const ab = e.sp.ability ? ABILITIES[e.sp.ability] : null;
      toast(`<b>NEW DNA:</b> ${e.sp.emoji} ${e.sp.name}${ab ? ` — unlocks <b>${ab.icon} ${ab.name}</b> form` : ''}<br><small>${e.sp.fact}</small>`, 'dna', 5);
      SFX.dna(); updateFormBar();
      for (const k of EXTRAS.skins) if (k.level && (JOURNAL[k.level] || []).includes(e.id) && rowDone(k.level)) setTimeout(() => toast(`✨ <b>Hall of Forms row complete!</b> You absorbed every creature from ${LEVELS.find(L => L.id === k.level).name}.<br>Unlocked goo color: <b>${k.name}</b> (Style, in the pause menu)`, 'dna', 6), 900);
    }
    if (G.step === 0 && G.L.obj0 && e.id === 'fly') { G.step = 1; updateObjective(); toast('Nice! You covered the fly. Now keep growing!', 'good'); }
    if (e.sp.final) { if (G.L.last) { G.ended = true; setTimeout(showEnding, 1400); } else { G.ended = true; setTimeout(completeLevel, 1400); } }
  }

  // ------------------------------------------------------------------ juice: eating feel + feeding frenzy combo
  G.combo = { n: 0, t: 0, best: 0, shown: 0 };
  const popsEl = $('pops'), _pp = new V3();
  function popAt(pos, html, cls) {
    _pp.copy(pos).project(camera);
    if (_pp.z > 1) return;
    const vw = G.twoP ? innerWidth / 2 : innerWidth;
    const d = document.createElement('div'); d.className = 'pop ' + (cls || ''); d.innerHTML = html;
    d.style.left = ((_pp.x + 1) / 2 * vw) + 'px'; d.style.top = ((1 - _pp.y) / 2 * innerHeight) + 'px';
    popsEl.appendChild(d); setTimeout(() => d.remove(), 1100);
  }
  function eatJuice(e) {
    const C = G.combo;
    C.n = C.t > 0 ? C.n + 1 : 1; C.t = 2.6; C.best = Math.max(C.best, C.n);
    const rel = Math.min(1.2, e.size / Math.max(blob.size, 1e-6));
    G.shake = Math.min(1, G.shake + 0.25 + rel * 0.45); G.punch = Math.min(1, G.punch + 0.35 + rel * 0.4);
    SFX.gulp(C.n);
    _tv.copy(e.obj.position); _tv.y += e.h * 0.6;
    popAt(_tv, `+${e.sp.emoji}${C.n >= 3 ? ` <b>×${C.n}</b>` : ''}`, C.n >= 3 ? 'hot' : '');
    const sv = $('sizeVal'); sv.classList.remove('bump'); void sv.offsetWidth; sv.classList.add('bump');
  }
  function comboBonus() { return 1 + 0.1 * Math.min(10, Math.max(0, G.combo.n - 1)); }
  function updateJuice(dt) {
    G.shake *= Math.exp(-dt * 7); G.punch *= Math.exp(-dt * 6);
    const C = G.combo;
    if (C.t > 0) {
      C.t -= dt;
      if (C.t <= 0) {
        if (C.n >= 3) { toast(`🔥 Feeding frenzy ×${C.n}! Bonus growth +${Math.round((comboBonus() - 1) * 100)}%`, 'good', 2.2); SFX.combo(C.n); }
        C.n = 0;
      }
    }
    const el = $('combo');
    if (C.n >= 2 && C.t > 0) {
      el.classList.remove('hide');
      if (C.shown !== C.n) { C.shown = C.n; el.innerHTML = `<b>×${C.n}</b> ${C.n >= 8 ? 'UNSTOPPABLE' : C.n >= 5 ? 'FEEDING FRENZY' : 'COMBO'}<small>+${Math.round((comboBonus() - 1) * 100)}% growth</small><div class="cbar"><i></i></div>`; el.classList.remove('kick'); void el.offsetWidth; el.classList.add('kick'); }
      el.querySelector('i').style.width = (C.t / 2.6 * 100) + '%';
    } else { el.classList.add('hide'); C.shown = 0; }
  }

  // ------------------------------------------------------------------ fx: lines, shockwave rings, projectiles
  const lineGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 6, 1, true); lineGeo.translate(0, 0.5, 0); lineGeo.userData.shared = true;
  const tongueMat = new THREE.MeshStandardMaterial({ color: 0xd8485a, roughness: 0.4 });
  const fxLines = [];
  function fxLine(body, to, w, mat, dur) {
    let L = fxLines.find(l => !l.m.visible);
    if (!L) { L = { m: new THREE.Mesh(lineGeo, mat) }; L.m.frustumCulled = false; scene.add(L.m); fxLines.push(L); }
    L.m.material = mat; L.body = body; L.to = to.clone ? to.clone() : to; L.w = w; L.t = 0; L.dur = dur; L.m.visible = true;
  }
  function updateFxLines(dt) {
    for (const L of fxLines) {
      if (!L.m.visible) continue;
      L.t += dt; const k = L.t / L.dur; if (k >= 1) { L.m.visible = false; continue; }
      const out = k < 0.4 ? k / 0.4 : 1 - (k - 0.4) / 0.6;
      _sa.copy(L.body.pos); _sb.lerpVectors(_sa, L.to.isVector3 ? L.to : L.to.pos, out);
      strands.set(L.m, _sa, _sb, L.w * (0.6 + 0.4 * out));
    }
  }
  const ringGeo = new THREE.RingGeometry(0.82, 1, 40); ringGeo.rotateX(-Math.PI / 2);
  const rings = [];
  function shockRing(pos, R, color) {
    let r = rings.find(x => !x.m.visible);
    if (!r) { r = { m: new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide, depthWrite: false })) }; scene.add(r.m); rings.push(r); }
    r.m.material.color.set(color || 0x8aa8ff); r.m.position.copy(pos); r.t = 0; r.R = R; r.m.visible = true;
  }
  function updateRings(dt) {
    for (const r of rings) {
      if (!r.m.visible) continue;
      r.t += dt / 0.45; if (r.t >= 1) { r.m.visible = false; continue; }
      r.m.scale.setScalar(Math.max(0.001, r.R * r.t)); r.m.material.opacity = 1 - r.t;
    }
  }
  const projGeo = new THREE.IcosahedronGeometry(0.5, 1);
  const PROJ_MAT = {
    web: new THREE.MeshStandardMaterial({ color: 0xeef2ff, roughness: 0.6, wireframe: true }),
    freeze: new THREE.MeshBasicMaterial({ color: 0x9ae8ff, transparent: true, opacity: 0.8 }),
    net: new THREE.MeshStandardMaterial({ color: 0xd8c070, wireframe: true }),
    laser: new THREE.MeshBasicMaterial({ color: 0xff2a3a }),
    missile: new THREE.MeshStandardMaterial({ color: 0x5a6050, emissive: 0xff6a00, emissiveIntensity: 0.6 }),
  };
  G.proj = [];
  function fireProj(kind, owner, from, vel, r, life) {
    const m = new THREE.Mesh(projGeo, PROJ_MAT[kind]); m.scale.setScalar(r * 2); m.position.copy(from); scene.add(m);
    G.proj.push({ kind, owner, m, pos: m.position, vel: vel.clone(), r, life: life || 2.5 });
  }
  function projHitsBox(p, r) {
    if (p.y - r < 0) return true;
    for (const b of query(p.x - r, p.z - r, p.x + r, p.z + r)) if (!b.ent && p.x > b.min[0] - r && p.x < b.max[0] + r && p.y > b.min[1] - r && p.y < b.max[1] + r && p.z > b.min[2] - r && p.z < b.max[2] + r) return true;
    return false;
  }
  function updateProj(dt) {
    for (let i = G.proj.length - 1; i >= 0; i--) {
      const P = G.proj[i];
      P.life -= dt; P.pos.addScaledVector(P.vel, dt); P.m.rotation.y += dt * 8;
      if (P.kind === 'missile') P.vel.y -= 4 * dt * P.r;
      let done = P.life <= 0, at = null;
      if (P.owner.isBody) {
        for (const e of G.ents) {
          if (e.dead || e.absorb || e.ally) continue;
          _tv.set(e.pos.x, e.y + e.alt + e.h * 0.5, e.pos.z);
          if (_tv.distanceTo(P.pos) < P.r + Math.max(e.rad, e.h * 0.5)) { at = P.pos.clone(); break; }
        }
      } else {
        for (const b of G.bodies) {
          if (b.pos.distanceTo(P.pos) < P.r + b.size * 0.5) { at = P.pos.clone(); withBody(b, () => projHitBody(P)); break; }
        }
      }
      if (!at && projHitsBox(P.pos, P.r * 0.5)) at = P.pos.clone();
      if (at) {
        done = true;
        if (P.kind === 'web') withBody(P.owner, () => { const R = P.owner.size * 1.7; shockRing(at, R, 0xeef2ff); for (const e of entsNear(at, R)) hitEnt(e, 1, 'web'); });
        if (P.kind === 'missile') { shockRing(at, P.r * 7, 0xff8a2a); burst(at, P.r * 4, 14); for (const b of G.bodies) if (b.pos.distanceTo(at) < P.r * 6 + b.size * 0.5) withBody(b, () => hurt(P.owner, false)); }
      }
      if (done) { scene.remove(P.m); G.proj.splice(i, 1); }
    }
  }
  function projHitBody(P) {
    const e = P.owner;
    if (P.kind === 'freeze') { if (blob.inv <= 0) { blob.slowT = 2.6; toast('❄️ Frozen! You slowed down.', 'bad', 1.6); SFX.hurt(); } }
    else if (P.kind === 'net') { if (blob.inv <= 0) { blob.stun = 1.3; blob.inv = 1.6; toast('🥅 Netted! Wriggle free…', 'bad', 1.6); SFX.hurt(); } }
    else if (P.kind === 'laser') hurt(e, false);
  }

  // ------------------------------------------------------------------ form actions (F)
  const ACTIONS = {
    none: { name: 'Tentacle Lash', icon: '🌀', cd: 0.9 },
    flight: { name: 'Dive Bomb', icon: '☄️', cd: 2.4 },
    leap: { name: 'Sticky Tongue', icon: '👅', cd: 1.3 },
    dash: { name: 'Pounce', icon: '🐾', cd: 1.7 },
    cling: { name: 'Web Shot', icon: '🕸️', cd: 2.0 },
    brute: { name: 'Ground Smash', icon: '💥', cd: 3.0 },
  };
  const edibleEnt = e => !e.boss && !e.noEat && canEat(e.size) && !(e.sp.final && G.boss && !G.boss.dead);
  const _en = new V3();
  function entsNear(p, R) {
    const out = [];
    for (const e of G.ents) {
      if (e.dead || e.absorb || e.ally) continue;
      _en.set(e.pos.x, e.y + e.alt + e.h * 0.5, e.pos.z);
      if (_en.distanceTo(p) < R + Math.max(e.rad, e.h * 0.5)) out.push(e);
    }
    return out;
  }
  function hitEnt(e, dmg, kind) {
    if (e.boss) { bossHit(e, dmg); return; }
    if (edibleEnt(e)) { if (kind !== 'web') startAbsorb(e, blob); else stunEnt(e, 4, true); return; }
    stunEnt(e, kind === 'web' ? 4 : 2.2, kind === 'web');
    const dx = e.pos.x - blob.pos.x, dz = e.pos.z - blob.pos.z, d = Math.hypot(dx, dz) || 1, kb = Math.min(e.rad, blob.size) * (kind === 'web' ? 0 : 1.2);
    if (!e.box && !e.road && !blockedAt(e.pos.x + dx / d * kb, e.pos.z + dz / d * kb, e.y, e.rad * 0.6, e.h)) { e.pos.x += dx / d * kb; e.pos.z += dz / d * kb; }
  }
  function stunEnt(e, t, web) {
    if (e.sp.static || e.sp.building) return;
    e.stunT = Math.max(e.stunT || 0, t);
    if (web && !e.webBall) { const s = spec(e.id), w = new THREE.Mesh(projGeo, PROJ_MAT.web); w.scale.set(s.dims.x * 1.4, s.dims.y * 1.4, s.dims.z * 1.4); w.position.y = s.dims.y * 0.5; e.obj.add(w); e.webBall = w; }
  }
  const fwdOf = b => _fw.set(Math.sin(b.facing), 0, Math.cos(b.facing));
  const _fw = new V3(), _aim = new V3();
  function aimDir() {
    if (blob.ctrl !== 'p1') return _aim.copy(fwdOf(blob));
    camera.getWorldDirection(_aim);
    if (!firstPerson()) { _aim.y = Math.max(_aim.y, -0.25) + 0.12; }
    return _aim.normalize();
  }
  function formAction() {
    if (G.state !== 'play' || blob.actCD > 0 || blob.lock || blob.stun > 0) return;
    const ab = ability() || 'none', A = ACTIONS[ab], s = blob.size, f = fwdOf(blob);
    blob.actCD = A.cd;
    if (ab === 'none') {
      const R = s * 2.4;
      for (let k = -1; k <= 1; k++) { _tv.copy(f).applyAxisAngle(_up, k * 0.35).multiplyScalar(R).add(blob.pos); fxLine(blob, _tv, s * 0.09, gooMat, 0.32); }
      SFX.whip();
      for (const e of entsNear(_tv.copy(f).multiplyScalar(R * 0.55).add(blob.pos), R * 0.6)) hitEnt(e, 1, 'lash');
    } else if (ab === 'flight') {
      if (blob.onGround) { blob.vel.y = 15 * s; blob.dive = { t: 0.32, slam: false }; }
      else blob.dive = { t: 0, slam: false };
      SFX.jump();
    } else if (ab === 'leap') {
      const d = aimDir(), R = s * 8;
      let best = null, bs = 0.9;
      for (const e of G.ents) {
        if (e.dead || e.absorb || e.ally || e.sp.building) continue;
        _tv.set(e.pos.x, e.y + e.alt + e.h * 0.5, e.pos.z).sub(blob.pos); const dist = _tv.length();
        if (dist > R + e.rad) continue;
        const dot = _tv.dot(d) / (dist || 1); if (dot > bs) { bs = dot; best = e; }
      }
      SFX.whip();
      if (best) {
        _tv.set(best.pos.x, best.y + best.alt + best.h * 0.5, best.pos.z); fxLine(blob, _tv, s * 0.07, tongueMat, 0.3);
        if (best.boss) bossHit(best, 1);
        else if (edibleEnt(best)) startAbsorb(best, blob);
        else { stunEnt(best, 1.5); blob.vel.copy(_tv.sub(blob.pos).normalize().multiplyScalar(speedBase() * 3)); blob.inv = Math.max(blob.inv, 0.5); }
      } else fxLine(blob, _tv.copy(d).multiplyScalar(R).add(blob.pos), s * 0.07, tongueMat, 0.3);
    } else if (ab === 'dash') {
      blob.lunge = 0.38; blob.inv = Math.max(blob.inv, 0.45); blob.vel.y = Math.max(blob.vel.y, 4 * s); SFX.jump(); blob.squash = -0.3;
    } else if (ab === 'cling') {
      const d = aimDir();
      fireProj('web', blob, _tv.copy(blob.pos).addScaledVector(d, s * 0.6), d.clone().multiplyScalar(Math.max(speedBase() * 3.5, 14 * s)), s * 0.22, 1.4);
      SFX.whip();
    } else if (ab === 'brute') {
      const R = s * 3.4;
      _tv.copy(blob.pos); _tv.y -= s * 0.45; shockRing(_tv, R, 0xffb04a); burst(blob.pos, s, 16);
      G.shake = 1; SFX.smash();
      for (const e of entsNear(blob.pos, R)) hitEnt(e, 3, 'smash');
    }
  }
  const _up = new V3(0, 1, 0);
  // per-frame bits of the actions (dive, lunge)
  function updateActionBody(dt) {
    const s = blob.size;
    if (blob.dive) {
      const D = blob.dive;
      if (!D.slam) { D.t -= dt; if (D.t <= 0) { D.slam = true; const f = fwdOf(blob); blob.vel.set(f.x * speedBase() * 2.4, -32 * s, f.z * speedBase() * 2.4); } }
      else if (blob.onGround || blob.climbing) {
        blob.dive = null; const R = s * 2.6;
        _tv.copy(blob.pos); _tv.y -= s * 0.45; shockRing(_tv, R, 0x8af0ff); burst(blob.pos, s, 14); G.shake = 0.8; SFX.smash();
        for (const e of entsNear(blob.pos, R)) hitEnt(e, 2, 'dive');
      }
    }
    if (blob.lunge > 0) {
      blob.lunge -= dt; const f = fwdOf(blob), sp = speedBase() * 3;
      blob.vel.x = f.x * sp; blob.vel.z = f.z * sp;
      for (const e of entsNear(blob.pos, s * 0.7)) { if (!e.lunged || e.lunged < G.time) { e.lunged = G.time + 0.5; hitEnt(e, 2, 'pounce'); } }
    }
  }

  // ------------------------------------------------------------------ tentacle grapple (right mouse / C)
  const _ro = new V3(), _rd = new V3(), _hit = new V3();
  function rayBox(o, d, b, tMax) {
    let t0 = 0, t1 = tMax;
    for (let a = 0; a < 3; a++) {
      const oa = a === 0 ? o.x : a === 1 ? o.y : o.z, da = a === 0 ? d.x : a === 1 ? d.y : d.z;
      if (Math.abs(da) < 1e-9) { if (oa < b.min[a] || oa > b.max[a]) return -1; continue; }
      let ta = (b.min[a] - oa) / da, tb = (b.max[a] - oa) / da; if (ta > tb) { const x = ta; ta = tb; tb = x; }
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return -1;
    }
    return t0;
  }
  // what's under the crosshair: { t, ent, point }
  function aimProbe() {
    const s = blob.size;
    camera.getWorldDirection(_rd);
    _ro.copy(camera.position);
    const t0 = firstPerson() ? 0 : _ro.distanceTo(blob.pos) * 0.9, range = t0 + s * 15;
    let best = { t: range, ent: null, box: null };
    for (const e of G.ents) {
      if (e.dead || e.absorb || e.ally) continue;
      _tv.set(e.pos.x, e.y + e.alt + e.h * 0.5, e.pos.z);
      const rr = Math.max(e.rad, e.h * 0.5) * (e.size < s ? 1.6 : 1);
      const tc = _tv.sub(_ro).dot(_rd); if (tc < t0 || tc > best.t) continue;
      const dd2 = _tv.lengthSq() - tc * tc; if (dd2 > rr * rr) continue;
      best = { t: tc - Math.sqrt(rr * rr - dd2), ent: e, box: null };
    }
    const step = Math.max(G.cell, s * 2);
    for (let tt = t0; tt < best.t + step; tt += step) {
      _c.copy(_ro).addScaledVector(_rd, tt);
      for (const b of query(_c.x - step, _c.z - step, _c.x + step, _c.z + step)) {
        if (b.ent && !b.ent.sp.building) continue;
        const th = rayBox(_ro, _rd, b, best.t); if (th >= t0 && th < best.t) best = { t: th, ent: b.ent && b.ent.sp.building ? b.ent : null, box: b };
      }
      if (best.box) break;
    }
    if (!best.ent && !best.box) {
      // ground
      if (_rd.y < -1e-4) { const tg = -_ro.y / _rd.y; if (tg > t0 && tg < best.t) best = { t: tg, ent: null, box: null, ground: true }; }
    }
    best.point = _ro.clone().addScaledVector(_rd, best.t);
    best.miss = !best.ent && !best.box && !best.ground;
    return best;
  }
  function grabStart() {
    if (G.state !== 'play' || blob.lock || blob.stun > 0 || blob.rope) return;
    const s = blob.size, h = aimProbe();
    SFX.whip();
    if (h.ent && !h.ent.sp.building) {
      const e = h.ent;
      _tv.set(e.pos.x, e.y + e.alt + e.h * 0.5, e.pos.z); fxLine(blob, _tv, s * 0.08, gooMat, 0.35);
      if (e.boss) { bossHit(e, 1); return; }
      if (edibleEnt(e)) { startAbsorb(e, blob); return; }
      blob.rope = { ent: e, anchor: _tv.clone(), L: blob.pos.distanceTo(_tv) };
    } else if (!h.miss && (h.box || h.ent || h.ground)) {
      if (h.ground) { fxLine(blob, h.point, s * 0.08, gooMat, 0.3); return; }
      blob.rope = { ent: null, anchor: h.point.clone(), L: blob.pos.distanceTo(h.point) };
    } else fxLine(blob, h.point, s * 0.08, gooMat, 0.3);
    if (blob.rope) { blob.climbing = false; if (!blob.ropeMesh) { blob.ropeMesh = new THREE.Mesh(lineGeo, blob.mat); blob.ropeMesh.frustumCulled = false; scene.add(blob.ropeMesh); } }
  }
  function grabEnd() {
    const R = blob.rope; if (!R) return;
    blob.rope = null; if (blob.ropeMesh) blob.ropeMesh.visible = false;
    blob.vel.multiplyScalar(1.12); blob.vel.y += 4 * blob.size;
  }
  function updateRope(dt) {
    const R = blob.rope; if (!R) { if (blob.ropeMesh) blob.ropeMesh.visible = false; return; }
    if (R.ent) { if (R.ent.dead || R.ent.absorb) { grabEnd(); return; } R.anchor.set(R.ent.pos.x, R.ent.y + R.ent.alt + R.ent.h * 0.7, R.ent.pos.z); }
    const s = blob.size;
    R.L = Math.max(s * 1.1, R.L - speedBase() * 0.85 * dt);
    _tv.copy(blob.pos).sub(R.anchor); const d = _tv.length();
    if (d > R.L) {
      _tv.multiplyScalar(1 / d); blob.pos.copy(R.anchor).addScaledVector(_tv, R.L);
      const vr = blob.vel.dot(_tv); if (vr > 0) blob.vel.addScaledVector(_tv, -vr);
    }
    strands.set(blob.ropeMesh, blob.pos, R.anchor, s * 0.07);
  }
  let aimT = 0;
  function updateCrosshair(dt) {
    const el = $('cross');
    el.classList.toggle('hide', G.state !== 'play' || G.twoP);
    aimT -= dt; if (aimT > 0) return; aimT = 0.12;
    if (G.state !== 'play') return;
    const h = aimProbe();
    el.classList.toggle('aim', !!(h.ent && !h.ent.boss && edibleEnt(h.ent)));
    el.classList.toggle('big', !!(h.box || (h.ent && !edibleEnt(h.ent))));
  }

  // ------------------------------------------------------------------ secrets: DNA vials, golden creature, stars, style
  function ensureSave() {
    save.stars = save.stars || {}; save.vials = save.vials || {}; save.gold = save.gold || {};
    save.skin = save.skin || 'navy'; if (save.hat === undefined) save.hat = null; save.vrStage = save.vrStage || 0;
  }
  ensureSave();
  const rowDone = lid => (JOURNAL[lid] || []).length > 0 && JOURNAL[lid].every(id => save.dna.includes(id));
  const hatUnlocked = h => h.level === 'vr' ? save.vrStage >= 2 : (save.vials[h.level] || []).filter(Boolean).length >= 3;
  const skinUnlocked = k => !k.level || rowDone(k.level);
  const vialMat = new THREE.MeshStandardMaterial({ color: 0x8af4ff, emissive: 0x18c8ff, emissiveIntensity: 1, roughness: 0.1, metalness: 0.1 });
  const vialCapMat = new THREE.MeshStandardMaterial({ color: 0xe8ecf4, metalness: 0.8, roughness: 0.3 });
  const glowMat = new THREE.SpriteMaterial({ map: MODELS.canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(140,240,255,.9)'); gr.addColorStop(1, 'rgba(140,240,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  function seeded(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function placeVials() {
    G.vials = [];
    const L = G.L; if (L.endless) return;
    const got = save.vials[L.id] || [false, false, false];
    const v = L.start * 0.8, hMin = L.start * 4, hMax = Math.min(L.goal * 12, 60), H = G.W.half, r = seeded(L.num * 977 + 13);
    const st = G.W.start;
    const cand = G.boxes.filter(b => !b.ent && b.max[1] >= hMin && b.max[1] <= hMax && b.max[0] - b.min[0] > v * 2.5 && b.max[2] - b.min[2] > v * 2.5 && Math.abs(b.max[0]) < H && Math.abs(b.max[2]) < H);
    for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = cand[i]; cand[i] = cand[j]; cand[j] = t; }
    const spots = [];
    for (const b of cand) {
      if (spots.length >= 3) break;
      const x = lerp(b.min[0] + v, b.max[0] - v, r()), z = lerp(b.min[2] + v, b.max[2] - v, r());
      if (Math.hypot(x - st[0], z - st[2]) < H * 0.12) continue;
      if (spots.some(p => Math.hypot(p.x - x, p.z - z) < H * 0.3)) continue;
      if (G.boxes.some(o => o !== b && x > o.min[0] && x < o.max[0] && z > o.min[2] && z < o.max[2] && o.min[1] <= b.max[1] + v * 2 && o.max[1] > b.max[1])) continue;
      spots.push(new V3(x, b.max[1] + v * 0.75, z));
    }
    const zs = Object.values(G.W.zones);
    for (let k = 0; spots.length < 3 && k < 60; k++) {
      const z = zs[Math.floor(r() * zs.length)], x = lerp(z.x0, z.x1, r()), zz = lerp(z.z0, z.z1, r());
      if (Math.hypot(x - st[0], zz - st[2]) < H * 0.3 || blockedAt(x, zz, z.y, v, v)) continue;
      spots.push(new V3(x, z.y + v * 0.75, zz));
    }
    spots.forEach((p, k) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.75, 12), vialMat); g.add(body);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.16, 12), vialCapMat); cap.position.y = 0.45; g.add(cap);
      const bot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), vialMat); bot.position.y = -0.375; g.add(bot);
      const glow = new THREE.Sprite(glowMat); glow.scale.setScalar(2.6); g.add(glow);
      g.scale.setScalar(v); g.position.copy(p); g.visible = !got[k];
      G.W.group.add(g);
      G.vials.push({ p, g, k, v, got: !!got[k] });
    });
  }
  function updateVials(dt) {
    for (const V of G.vials || []) {
      if (V.got) continue;
      V.g.rotation.y += dt * 1.6; V.g.position.y = V.p.y + Math.sin(G.time * 2.2 + V.k) * V.v * 0.15;
      if (blob.pos.distanceTo(V.p) < blob.size * 0.6 + V.v) {
        V.got = true; V.g.visible = false;
        const arr = save.vials[G.L.id] = save.vials[G.L.id] || [false, false, false]; arr[V.k] = true; store();
        const n = arr.filter(Boolean).length;
        SFX.dna(); burst(V.p, V.v * 2, 12); popAt(V.p, '🧪', 'hot');
        const hat = EXTRAS.hats.find(h => h.level === G.L.id);
        toast(n >= 3 ? `🧪 All 3 DNA vials found! Unlocked <b>${hat.icon} ${hat.name}</b> — equip it in <b>Style</b> (pause menu).` : `🧪 Secret DNA vial found! <b>${n}/3</b> in this level.`, 'dna', n >= 3 ? 5 : 3);
        updateObjective();
      }
    }
  }
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd04a, metalness: 0.85, roughness: 0.22, emissive: 0x6a4200, emissiveIntensity: 0.7, flatShading: true });
  function spawnGolden() {
    if (G.L.endless) return;
    const W = G.W, L = G.L;
    const opts = [];
    for (const r of W.spawns) { const sp = SPECIES[r.sp]; if (!sp.road && !sp.aggr && !sp.fly && sp.size <= L.start * 1.05 && sp.size >= L.start * 0.2) opts.push(r); }
    if (!opts.length) for (const r of W.spawns) { const sp = SPECIES[r.sp]; if (!sp.road && !sp.aggr && sp.size <= L.start * 1.05) opts.push(r); }
    if (!opts.length) return;
    opts.sort((a, b) => SPECIES[b.sp].size - SPECIES[a.sp].size);
    const r = opts[0], e = spawnIn(r.sp, r.zone, blob.size * 25 + 2, false);
    if (!e) return;
    e.obj.traverse(o => { if (o.isMesh) o.material = goldMat; });
    e.golden = true;
    const sp = new THREE.Sprite(glowMat); sp.material = glowMat.clone(); sp.material.color.set(0xffd24a); sp.scale.setScalar(2.2); sp.position.y = spec(e.id).dims.y * 0.5; e.obj.add(sp);
  }
  function caughtGolden(e) {
    growBlob(e.size * 1.5, 1.4);
    const first = !save.gold[G.L.id]; save.gold[G.L.id] = true; store();
    SFX.goal(); G.shake = 1;
    toast(`🌟 You caught the <b>GOLDEN ${e.sp.name.toUpperCase()}</b>! Huge growth boost!${first ? '<br><small>Golden trophy added to this level.</small>' : ''}`, 'dna', 4.5);
  }
  const starsOf = id => save.stars[id] || [false, false, false];
  const starStr = a => a.map(x => (x ? '★' : '☆')).join('');
  function mmss(t) { return Math.floor(t / 60) + ':' + String(Math.round(t % 60)).padStart(2, '0'); }
  function challengesHTML(L) {
    if (L.endless) return '';
    const st = starsOf(L.id), par = EXTRAS.par[L.id];
    const row = (ok, txt) => `<div class="chal ${ok ? 'ok' : ''}">${ok ? '★' : '☆'} ${txt}</div>`;
    return `<div class="chals"><b>Challenges</b>${row(st[0], 'Finish the level')}${row(st[1], `Finish in under ${mmss(par)}`)}${row(st[2], 'Never get hurt')}<div class="chal sec">🧪 Secret DNA vials: ${(save.vials[L.id] || []).filter(Boolean).length}/3 · 🌟 Golden creature: ${save.gold[L.id] ? 'caught' : 'somewhere…'}</div>${EXTRAS.bosses[L.id] ? `<div class="chal sec">👹 Boss: <b>${EXTRAS.bosses[L.id].name}</b> ${(save.bosses || {})[L.id] ? '— beaten 🏆' : 'waits for you near the end'}</div>` : ''}${EXTRAS.wanted[L.id] ? '<div class="chal sec">🚨 Eating in front of people raises your WANTED level — hide in floor vents ⬛ to lose the cops.</div>' : ''}</div>`;
  }
  function awardStars(secs) {
    const L = G.L, old = starsOf(L.id);
    const now = [true, secs <= EXTRAS.par[L.id], G.run.hurt === 0];
    save.stars[L.id] = old.map((x, i) => x || now[i]); store();
    return now;
  }
  // ---- style: skins + hats
  const baseEmis = new THREE.Color(0x060a16), formEmis = new THREE.Color(0x04060c);
  function applyStyle() {
    const sk = EXTRAS.skins.find(k => k.id === save.skin && skinUnlocked(k)) || EXTRAS.skins[0];
    gooMat.color.set(sk.color); gooMat.metalness = sk.id === 'gold' ? 0.75 : 0.15; gooMat.roughness = sk.id === 'gold' ? 0.2 : 0.13;
    formMat.color.set(sk.color).multiplyScalar(2.1);
    const hat = EXTRAS.hats.find(h => h.id === save.hat && hatUnlocked(h));
    G.veins = !!(hat && hat.id === 'veins');
    if (!G.veins) { gooMat.emissive.copy(baseEmis); formMat.emissive.copy(formEmis); }
    for (const b of G.bodies) {
      if (b.ctrl === 'p2') continue;
      if (b.hatObj) { b.hatObj.parent && b.hatObj.parent.remove(b.hatObj); b.hatObj = null; }
      if (hat && hat.id !== 'veins') { b.hatObj = SYMBIOTE.makeHat(hat.id); b.rigObj.skull.add(b.hatObj); }
    }
    G.hatId = hat && hat.id !== 'veins' ? hat.id : null;
  }
  function updateVeins() {
    if (!G.veins) return;
    const k = 0.5 + 0.5 * Math.sin(G.time * 3.2);
    gooMat.emissive.setRGB(0.02, 0.12 + 0.22 * k, 0.22 + 0.3 * k); formMat.emissive.setRGB(0.01, 0.08 + 0.16 * k, 0.15 + 0.22 * k);
  }
  function openStyle(from) {
    G.sFrom = from; G.state = 'style'; releasePointer();
    const sk = EXTRAS.skins.map(k => { const u = skinUnlocked(k), on = save.skin === k.id; return `<button class="sty ${u ? '' : 'locked'} ${on ? 'on' : ''}" data-skin="${k.id}" ${u ? '' : 'disabled'}><i class="sw" style="background:#${new THREE.Color(k.color).multiplyScalar(2.2).getHexString()}"></i><b>${k.name}</b><small>${u ? (on ? 'Equipped' : 'Click to wear') : '🔒 ' + k.how}</small></button>`; }).join('');
    const ht = [{ id: null, name: 'No hat', icon: '🚫' }, ...EXTRAS.hats].map(h => { const u = !h.id || hatUnlocked(h), on = save.hat === h.id; return `<button class="sty ${u ? '' : 'locked'} ${on ? 'on' : ''}" data-hat="${h.id || ''}" ${u ? '' : 'disabled'}><i class="ic">${h.icon}</i><b>${h.name}</b><small>${u ? (on ? 'Equipped' : 'Click to wear') : '🔒 ' + h.how}</small></button>`; }).join('');
    const golds = LEVELS.filter(L => !L.endless).map(L => `<span class="gt ${save.gold[L.id] ? 'on' : ''}" title="${L.name}">🌟</span>`).join('');
    $('styleBody').innerHTML = `<h3>Goo color <small>— complete a row in the Hall of Forms (DNA Journal)</small></h3><div class="sgrid">${sk}</div><h3>Headwear <small>— find the secret DNA vials</small></h3><div class="sgrid">${ht}</div><h3>Golden trophies</h3><div class="golds">${golds}</div>`;
    $('styleBody').querySelectorAll('[data-skin]').forEach(b => b.onclick = () => { save.skin = b.dataset.skin; store(); applyStyle(); openStyle(from); });
    $('styleBody').querySelectorAll('[data-hat]').forEach(b => b.onclick = () => { save.hat = b.dataset.hat || null; store(); applyStyle(); if (blob.form) { const f = blob.form; blob.form = null; setForm(f, true); } openStyle(from); });
    show('style');
  }
  function closeStyle() {
    if (G.sFrom === 'title') { G.state = 'title'; show('title'); return; }
    G.state = 'pause'; show('pause');
  }

  // ------------------------------------------------------------------ bosses
  const metalMat = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xb8c8d8, metalness: 0.85, roughness: 0.25, flatShading: true });
  const swatMat = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0x40444c, roughness: 0.7, flatShading: true });
  function farSpot(size, far) {
    const zs = Object.values(G.W.zones).filter(z => z.x1 - z.x0 > size * 2 && z.z1 - z.z0 > size * 2);
    for (let k = 0; k < 40; k++) {
      const z = zs[Math.floor(Math.random() * zs.length)] || G.W.zones.all;
      const x = rand(z.x0, z.x1), zz = rand(z.z0, z.z1), d = Math.hypot(x - blob.pos.x, zz - blob.pos.z);
      if (d < far || d > far * 3 + 20) continue;
      if (blockedAt(x, zz, z.y, size * 0.35, size * 0.5)) continue;
      return { x, z: zz, y: z.y, zone: z };
    }
    return null;
  }
  function spawnBoss(def) {
    const s = blob.size, far = Math.max(def.size * 1.5, s * 8);
    const sp = farSpot(def.size, far) || farSpot(def.size, far * 0.5) || { x: blob.pos.x + far, z: blob.pos.z, y: 0, zone: null };
    const mat = def.metal ? metalMat : creatureMat;
    const e = makeEnt(def.id, sp.x, sp.y, sp.z, { size: def.size, aggr: true, mat, zone: sp.zone });
    e.mats = []; e.obj.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); if (def.tint) o.material.color.set(def.tint); e.mats.push(o.material); } });
    e.boss = { def, state: 'move', t: 2.5, invT: 0, dead: false, flash: 0, dir: 0 };
    e.hp = e.hpMax = def.hp; e.air = false; e.alt = def.attack === 'missile' ? def.size * 0.5 : 0; e.altT = e.alt;
    e.heading = Math.atan2(blob.pos.x - e.pos.x, blob.pos.z - e.pos.z);
    G.boss = e;
    SFX.boss(); G.shake = 0.6;
    const fl = $('flash'); fl.classList.remove('on', 'vr'); void fl.offsetWidth; fl.classList.add('on');
    toast(`⚠️ <b>BOSS: ${def.name.toUpperCase()}</b><br><small>${def.intro}</small>`, 'bad', 6);
    $('bossBar').classList.remove('hide'); updateBossBar(); updateObjective();
  }
  function updateBossBar() {
    const e = G.boss; if (!e) { $('bossBar').classList.add('hide'); return; }
    $('bossBar').innerHTML = `<b>${e.boss.def.name}</b><div class="bb"><i style="width:${Math.max(0, e.hp / e.hpMax * 100)}%"></i></div>`;
  }
  function moveEnt(e, th, mv, dt) {
    e.heading = angLerp(e.heading, th, Math.min(1, dt * 5));
    if (mv === 0) return false;
    const nx = clamp(e.pos.x + Math.sin(e.heading) * mv * dt, -G.W.half, G.W.half), nz = clamp(e.pos.z + Math.cos(e.heading) * mv * dt, -G.W.half, G.W.half);
    if (e.alt > e.h * 0.5 || !blockedAt(nx, nz, e.y, e.rad * 0.6, e.h)) { e.pos.x = nx; e.pos.z = nz; return false; }
    return true;
  }
  function updateBoss(e, dt) {
    const B = e.boss, def = B.def, s = blob.size;
    if (B.dead) return;
    B.invT -= dt; B.t -= dt;
    const dx = blob.pos.x - e.pos.x, dz = blob.pos.z - e.pos.z, d = Math.hypot(dx, dz), toP = Math.atan2(dx, dz);
    const base = 6 * Math.pow(e.size, 0.75) * 0.32, angry = e.hp < e.hpMax * 0.5;
    let th = toP, mv = 0;
    if (B.state === 'move') {
      if (def.attack === 'charge') mv = base * 0.5;
      else { const pref = s * 5 + e.rad * 2; mv = d > pref * 1.2 ? base * 0.8 : d < pref * 0.6 ? -base * 0.5 : 0; if (mv === 0) { th = toP + Math.PI / 2; mv = base * 0.3 * Math.sin(G.time * 0.7); } }
      if (B.t <= 0) { B.state = 'wind'; B.t = angry ? 0.45 : 0.75; }
    } else if (B.state === 'wind') {
      for (const m of e.mats) m.emissive && m.emissive.setRGB(0.5 * (1 - B.t), 0.05, 0.05);
      if (B.t <= 0) {
        for (const m of e.mats) m.emissive && m.emissive.setRGB(0, 0, 0);
        if (def.attack === 'charge') { B.state = 'charge'; B.t = 1.2; B.dir = toP; SFX.whip(); }
        else { bossFire(e, angry); B.state = 'move'; B.t = (angry ? 1.4 : 2.2) + rand(0, 0.6); }
      }
    } else if (B.state === 'charge') {
      th = B.dir; e.heading = B.dir; mv = base * 5.5;
      if (B.t <= 0) { B.state = 'move'; B.t = 1.6; }
    } else if (B.state === 'dizzy') {
      e.obj.rotation.z = Math.sin(G.time * 14) * 0.12;
      if (B.t <= 0) { B.state = 'move'; B.t = 1.2; e.obj.rotation.z = 0; }
    }
    const blocked = moveEnt(e, th, mv, dt);
    if (blocked && B.state === 'charge') { B.state = 'dizzy'; B.t = 2.6; SFX.bonk(); G.shake = 0.7; burst(e.obj.position, e.size * 0.5, 10); toast(`💫 ${def.name} slammed into a wall — it's dizzy! Hit it now for double damage!`, 'good', 2.5); }
    if (def.attack === 'missile') { e.altT = Math.max(def.size * 0.45, blob.pos.y - e.y + s * 2); e.alt = lerp(e.alt, e.altT + Math.sin(G.time * 1.3) * e.size * 0.05, Math.min(1, dt * 1.5)); }
    e.mv = mv; e.obj.position.set(e.pos.x, e.y + e.alt, e.pos.z); e.obj.rotation.y = e.heading;
    if (e.obj.visible) animLimbs(e.limbs, e, dt, Math.abs(mv) / (base + 1e-9), def.attack === 'missile');
    if (B.flash > 0) { B.flash -= dt; for (const m of e.mats) m.emissive && m.emissive.setRGB(B.flash * 2, B.flash * 2, B.flash * 2); }
  }
  function bossFire(e, angry) {
    const def = e.boss.def, s = blob.size, kind = def.attack;
    const from = new V3(e.pos.x, e.y + e.alt + e.h * (kind === 'missile' ? 0.3 : 0.7), e.pos.z);
    const spd = speedBase() * (kind === 'laser' ? 2.4 : kind === 'missile' ? 1.4 : 1.7);
    const n = angry ? 3 : 1;
    for (let i = 0; i < n; i++) {
      const tgt = blob.pos.clone().addScaledVector(blob.vel, 0.35); if (i) { tgt.x += (i === 1 ? 1 : -1) * s * 2.2; }
      const v = tgt.sub(from).normalize().multiplyScalar(spd);
      fireProj(kind, e, from, v, s * (kind === 'net' ? 0.5 : kind === 'laser' ? 0.18 : kind === 'missile' ? 0.38 : 0.36), 3.5);
    }
    if (kind === 'laser') tone('sawtooth', 1400, 300, 0.2, 0.12); else if (kind === 'missile') noise(0.4, 800, 200, 0.3); else noise(0.25, 3000, 1200, 0.2);
  }
  function bossHit(e, dmg) {
    const B = e.boss; if (!B || B.dead || B.invT > 0) return;
    const mult = B.state === 'dizzy' ? 2 : 1;
    e.hp -= dmg * mult; B.invT = 0.3; B.flash = 0.25;
    _tv.set(e.pos.x, e.y + e.alt + e.h * 0.8, e.pos.z); popAt(_tv, `-${dmg * mult}${mult > 1 ? ' 💫' : ''}`, 'dmg');
    SFX.bonk(); G.shake = Math.min(1, G.shake + 0.3);
    updateBossBar();
    if (e.hp <= 0) defeatBoss(e);
  }
  function defeatBoss(e) {
    const B = e.boss; B.dead = true; G.bossDone = true;
    save.bosses = save.bosses || {}; save.bosses[G.L.id] = true; store();
    for (const P of G.proj.slice()) if (P.owner === e) { scene.remove(P.m); G.proj.splice(G.proj.indexOf(P), 1); }
    SFX.goal(); G.shake = 1;
    toast(`🏆 <b>${B.def.name} defeated!</b> You absorb its DNA…`, 'dna', 4);
    $('bossBar').classList.add('hide');
    e.noEat = false; startAbsorb(e, blob);
    updateObjective();
  }

  // ------------------------------------------------------------------ wanted level
  G.heat = 0; G.heatSeen = 0; G.hunters = [];
  function addHeat(e) {
    const W = EXTRAS.wanted[G.L.id]; if (!W || e.boss) return;
    if (!W.witness.includes(e.id) && !e.hunter) return;
    const before = Math.floor(G.heat);
    G.heat = Math.min(5, G.heat + (e.hunter ? 0.9 : W.heat)); G.heatSeen = 0;
    if (Math.floor(G.heat) > before) { toast(`🚨 <b>WANTED ${'★'.repeat(Math.floor(G.heat))}</b> — ${Math.floor(G.heat) >= 4 ? 'the army is coming!' : Math.floor(G.heat) >= 3 ? 'SWAT is on the way!' : 'someone called the cops!'} Hide in a vent to lose them.`, 'bad', 3); SFX.boss(); }
  }
  function placeHides() {
    G.hides = [];
    if (!EXTRAS.wanted[G.L.id]) return;
    const r = seeded(G.L.num * 331 + 7), zs = Object.values(G.W.zones), R = G.L.start * 1.6;
    const tex = MODELS.canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#1a1c20'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a5e66'; for (let i = 0; i < 8; i++) g.fillRect(4, 4 + i * 7.5, 56, 3.5); g.strokeStyle = '#7a7e86'; g.lineWidth = 4; g.strokeRect(2, 2, 60, 60); });
    const mat = new THREE.MeshStandardMaterial({ map: tex, metalness: 0.5, roughness: 0.6 });
    for (let k = 0, tries = 0; k < 5 && tries < 80; tries++) {
      const z = zs[Math.floor(r() * zs.length)], x = lerp(z.x0, z.x1, r()), zz = lerp(z.z0, z.z1, r());
      if (blockedAt(x, zz, z.y, R, R * 0.2) || G.hides.some(h => Math.hypot(h.x - x, h.z - zz) < G.W.half * 0.25)) continue;
      const m = new THREE.Mesh(new THREE.CircleGeometry(R, 20), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, z.y + 0.004 * Math.max(1, R), zz); m.receiveShadow = true;
      G.W.group.add(m); G.hides.push({ x, z: zz, y: z.y, r: R }); k++;
    }
  }
  function onHide() {
    for (const h of G.hides || []) if (Math.hypot(blob.pos.x - h.x, blob.pos.z - h.z) < h.r && blob.pos.y - blob.size * 0.5 < h.y + h.r * 0.5 && blob.size < h.r * 2.2) return h;
    return null;
  }
  let hunterT = 0;
  function updateWanted(dt) {
    const W = EXTRAS.wanted[G.L.id];
    const el = $('wanted');
    if (!W) { el.classList.add('hide'); return; }
    G.hunters = G.hunters.filter(e => !e.dead);
    const hidden = onHide();
    for (const e of G.hunters) e.aggr = !hidden;
    let seen = false;
    for (const e of G.hunters) { if (!e.absorb && Math.hypot(e.pos.x - blob.pos.x, e.pos.z - blob.pos.z) < 14 * blob.size + 6 * e.size) seen = true; }
    if (hidden) { G.heat = Math.max(0, G.heat - dt * 0.9); seen = false; }
    if (seen) G.heatSeen = 0; else G.heatSeen += dt;
    if (G.heatSeen > 4) G.heat = Math.max(0, G.heat - dt * 0.35);
    const stars = Math.ceil(G.heat - 0.001);
    if (G.heat <= 0) { for (const e of G.hunters) e.hunter = false, e.aggr = !!e.sp.aggr; G.hunters = []; }
    else {
      const want = W.hunters.filter(h => h[0] <= stars);
      hunterT -= dt;
      if (G.hunters.length < want.length && hunterT <= 0) {
        hunterT = 2.2;
        const h = want[G.hunters.length], sp = farSpot(SPECIES[h[1]].size, Math.max(blob.size * 14, SPECIES[h[1]].size * 3));
        if (sp) {
          const swat = h[2] === 'swat';
          const e = makeEnt(h[1], sp.x, sp.y, sp.z, { zone: sp.zone, aggr: true, size: SPECIES[h[1]].size * (swat ? 1.15 : 1), mat: swat ? swatMat : undefined });
          e.hunter = true; e.air = false; e.alt = 0; e.altT = 0; G.hunters.push(e);
          if (h[1] === 'heli') { e.air = true; e.alt = e.altT = e.size * 0.5; }
        }
      }
    }
    el.classList.toggle('hide', G.heat <= 0);
    if (G.heat > 0) el.innerHTML = `<b>WANTED</b> <span>${'★'.repeat(stars)}<i>${'★'.repeat(5 - stars)}</i></span>${hidden ? '<small>Hiding… they\'re losing you</small>' : G.heatSeen > 4 ? '<small>Out of sight — cooling down</small>' : '<small>Hide in a vent ⬛ or get out of sight</small>'}`;
    el.classList.toggle('hid', !!hidden);
  }
  // ------------------------------------------------------------------ hurt
  function hurt(e, runOver, msg) {
    if (blob.inv > 0 || blob.lock) return;
    if (G.run) G.run.hurt++;
    const loss = (runOver ? 0.2 : 0.1) * formStats(blob.form).tough * diff().dmg;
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
      toast(msg || (runOver ? `${e.sp.emoji} SPLAT! You got run over by the ${e.sp.name} and lost goo!` : `${e.sp.emoji} The ${e.sp.name} ${e.sp.stun ? 'zapped' : 'attacked'} you! You got smaller.`), 'bad');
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
      blob.eye.set(0, -0.5 + es.y + 0.03, es.z + 0.06);
      if (G.hatId && blob.ctrl !== 'p2') { const hs = es.w * 8.5, hm = SYMBIOTE.makeHat(G.hatId); hm.scale.setScalar(hs); hm.position.set(0, es.y - 0.06 * hs, es.z - 0.13 * hs); inst.g.add(hm); }
    } else blob.eye.set(0, 0.42, 0.2);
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
  addEventListener('keydown', e => {
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    audio();
    if (e.repeat) { keys[e.code] = true; return; }
    keys[e.code] = true;
    if (G.rebind) { // waiting for a key in Settings → Controls
      e.preventDefault(); keys[e.code] = false;
      if (e.code !== 'Escape' && e.code !== 'KeyP' && !/^Digit[1-5]$/.test(e.code)) setBind(G.rebind, e.code);
      G.rebind = null; renderSettings(); return;
    }
    const b = B();
    if (G.state === 'play') {
      if (e.code === b.jump) blob.jumpBuf = 0.15;
      if (e.code === b.formNext) cycleForm(1);
      if (e.code === b.formPrev) cycleForm(-1);
      if (e.code === b.blobForm) setForm(null);
      if (e.code === 'Digit1') quickAbility('flight');
      if (e.code === 'Digit2') quickAbility('leap');
      if (e.code === 'Digit3') quickAbility('dash');
      if (e.code === 'Digit4') quickAbility('cling');
      if (e.code === 'Digit5') quickAbility('brute');
      if (e.code === b.interact) interact();
      if (e.code === b.view) toggleView();
      if (e.code === b.action) formAction();
      if (e.code === b.split) splitBlob();
      if (e.code === b.photo) enterPhoto();
      if (e.code === b.grab) grabStart();
      if (e.code === 'Slash' && G.twoP) withBody(P2(), formAction);
      if ((e.code === 'Enter' || e.code === 'NumpadEnter') && G.twoP) P2().jumpBuf = 0.15;
      if (e.code === b.guide) { SET.guide = !SET.guide; storeSet(); toast(SET.guide ? 'Guide arrow on' : 'Guide arrow off', 'info', 1.5); }
      if (e.code === b.mute) { SET.mute = !SET.mute; storeSet(); toast(SET.mute ? 'Sound off' : 'Sound on', 'info', 1.5); }
      if (e.code === b.journal) openJournal('play');
      if (e.code === 'Escape' || e.code === 'KeyP') pause();
    } else if (G.state === 'journal' && (e.code === B().journal || e.code === 'Tab' || e.code === 'Escape')) closeJournal();
    else if (G.state === 'settings' && e.code === 'Escape') closeSettings();
    else if (G.state === 'style' && e.code === 'Escape') closeStyle();
    else if (G.state === 'photo') {
      if (e.code === 'KeyO' || e.code === 'Escape') exitPhoto();
      else if (e.code === 'KeyF' || e.code === 'KeyE') { G.photo.f = (G.photo.f + 1) % FILTERS.length; updatePhotoUI(); }
      else if (e.code === 'KeyQ') { G.photo.f = (G.photo.f + FILTERS.length - 1) % FILTERS.length; updatePhotoUI(); }
      else if (e.code === 'Space' || e.code === 'Enter') snapPhoto();
    }
    else if (G.state === 'pause' && (e.code === 'Escape' || e.code === 'KeyP')) resume();
    else if (G.state === 'card' && (e.code === 'Enter' || e.code === 'Space')) $('cardBtn').click();
  });
  addEventListener('keyup', e => { keys[e.code] = false; if (e.code === B().grab && G.state === 'play') grabEnd(); });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  const cv = renderer.domElement;
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('mousedown', e => {
    audio();
    if (G.state === 'photo') { dragging = true; return; }
    if (G.state !== 'play') return;
    if (e.button === 2) { grabStart(); return; }
    if (e.button === 0 && pointerLocked) { formAction(); return; }
    dragging = true;
    lockPointer();
  });
  addEventListener('mouseup', e => { dragging = false; if (e.button === 2 && G.state === 'play') grabEnd(); });
  addEventListener('mousemove', e => {
    if (G.state !== 'play' && G.state !== 'photo') return;
    if (pointerLocked || dragging) { const c = G.ctl.cam; c.yaw -= e.movementX * 0.0026 * SET.sens; c.pitch = clamp(c.pitch + e.movementY * 0.0022 * SET.sens * (SET.invY ? -1 : 1), G.view === 'first' ? -1.3 : -0.25, 1.3); }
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

  function toggleView() {
    G.view = G.view === 'first' ? 'third' : 'first'; save.view = G.view; store();
    const c = G.ctl.cam;
    if (G.view === 'first') c.pitch = clamp(c.pitch - 0.35, -1.3, 1.3); else c.pitch = clamp(c.pitch + 0.35, -0.25, 1.3);
    toast(G.view === 'first' ? '👁️ First-person view (V to switch back)' : '🎥 Third-person view', 'info', 1.6);
  }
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
    if (G.split) finishMerge();
    end2P();
    if (G.W) {
      scene.remove(G.W.group);
      G.W.group.traverse(o => { if (o.isMesh && o.geometry) o.geometry.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } });
    }
    for (const e of G.ents) { entGroup.remove(e.obj); e.obj.traverse(o => { if (o.isMesh && o.userData.own) o.geometry.dispose(); }); }
    for (const P of G.proj) scene.remove(P.m); G.proj = []; for (const L of fxLines) L.m.visible = false;
    for (const b of G.bodies) { b.rope = null; b.dive = null; b.lunge = 0; b.slowT = 0; if (b.ropeMesh) b.ropeMesh.visible = false; }
    G.combo.n = 0; G.combo.t = 0;
    G.boss = null; G.bossDone = false; G.heat = 0; G.heatSeen = 0; G.hunters = []; G.hides = []; $('bossBar').classList.add('hide'); $('wanted').classList.add('hide');
    G.ents = []; G.boxes = []; G.respawnQ = []; blob.lock = null; for (const m of strands.list) m.visible = false; G.exhibits = 0; G.exit = null; G.exitOpen = false; G.ended = false;
  }

  function loadLevel(i) {
    clearLevel();
    blob.group.visible = true;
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
    else for (const r of W.spawns) for (let k = 0, n = SPECIES[r.sp].aggr ? Math.round(r.n * diff().pred) : r.n; k < n; k++) spawnIn(r.sp, r.zone, SPECIES[r.sp].aggr || SPECIES[r.sp].road ? blob.size * 30 : 0, true);
    G.run = { hurt: 0 };
    placeVials(); spawnGolden(); placeHides();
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
  function readInput() {
    const I = { ix: 0, iz: 0, sprint: false, jumpHeld: false, turn: 0, tilt: 0 };
    if (blob.ctrl === 'p1') {
      const b = B();
      if (keys[b.up]) I.iz -= 1; if (keys[b.down]) I.iz += 1; if (keys[b.left]) I.ix -= 1; if (keys[b.right]) I.ix += 1;
      I.sprint = !!(keys[b.sprint] || (!G.twoP && b.sprint === 'ShiftLeft' && keys.ShiftRight)); I.jumpHeld = !!keys[b.jump];
      if (!G.twoP) { I.turn = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0); I.tilt = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0); }
      padInput(0, I);
    } else if (blob.ctrl === 'p2') {
      if (keys.ArrowUp) I.iz -= 1; if (keys.ArrowDown) I.iz += 1;
      I.turn = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0);
      I.sprint = !!keys.ShiftRight; I.jumpHeld = !!(keys.Enter || keys.NumpadEnter);
      padInput(1, I);
    }
    return I;
  }
  const firstPerson = () => G.view === 'first' && blob.ctrl === 'p1' && !G.twoP;
  function updateBlob(dt) {
    const s = blob.size, r = s / 2, ab = ability(), locked = !!blob.lock;
    const I = readInput();
    let ix = 0, iz = 0;
    if (blob.stun <= 0 && !locked) { ix = I.ix; iz = I.iz; }
    const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; } // a controller stick can walk slowly
    // camera-relative
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
    const dx = rx * ix + fx * -iz, dz = rz * ix + fz * -iz;
    const sprint = I.sprint;
    const speed = speedBase() * (sprint ? 1.5 : 1) * formStats(blob.form).spd * (blob.slowT > 0 ? 0.45 : 1);
    let flying = false;
    if (!locked) updateActionBody(dt);
    if (!locked) {
    const acc = blob.onGround || blob.climbing ? 12 : 3.5;
    blob.vel.x += (dx * speed - blob.vel.x) * Math.min(1, acc * dt);
    blob.vel.z += (dz * speed - blob.vel.z) * Math.min(1, acc * dt);
    const g = 40 * s * (G.L.grav || 1);
    blob.jumpBuf -= dt; blob.coyote -= dt;
    if (blob.onGround) { blob.coyote = 0.12; blob.stamina = Math.min(3, blob.stamina + dt * 1.5); }
    if (blob.jumpBuf > 0 && (blob.coyote > 0 || blob.climbing)) {
      blob.vel.y = (ab === 'leap' ? 20 : 11.3) * s; blob.jumpBuf = 0; blob.coyote = 0;
      if (blob.climbing && blob.wallN) { blob.vel.x += blob.wallN.x * speed * 0.8; blob.vel.z += blob.wallN.z * speed * 0.8; }
      blob.climbing = false; SFX.jump(); blob.squash = -0.25;
    }
    flying = ab === 'flight' && I.jumpHeld && !blob.onGround && blob.stamina > 0 && !blob.climbing;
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
    updateRope(dt);
    blob.climbing = false;
    if (blob.rope) { /* swinging */ }
    else if (blob.wallN && il > 0 && !blob.onGround) blob.climbing = (dx * -blob.wallN.x + dz * -blob.wallN.z) > 0.3;
    else if (blob.wallN && il > 0 && blob.onGround && (dx * -blob.wallN.x + dz * -blob.wallN.z) > 0.3) blob.climbing = true;
    if (blob.climbing) { blob.vel.x -= blob.wallN.x * speed * 0.3; blob.vel.z -= blob.wallN.z * speed * 0.3; }
    }
    // arrow keys: turn the camera and face that way (for playing without a mouse)
    const turn = I.turn, tilt = I.tilt, fp = firstPerson();
    if (turn) cam.yaw += turn * 2.3 * dt;
    if (tilt) cam.pitch = clamp(cam.pitch + tilt * 1.2 * dt, fp ? -1.3 : -0.25, 1.3);
    // facing
    const hs = Math.hypot(blob.vel.x, blob.vel.z);
    if (fp && !blob.climbing) blob.facing = angLerp(blob.facing, cam.yaw + Math.PI, Math.min(1, dt * 16));
    else if (turn && !blob.climbing && hs < speedBase() * 0.15) blob.facing = angLerp(blob.facing, cam.yaw + Math.PI, Math.min(1, dt * 12));
    else if (hs > speedBase() * 0.15 && !blob.climbing) blob.facing = angLerp(blob.facing, Math.atan2(blob.vel.x, blob.vel.z), Math.min(1, dt * 10));
    else if (blob.climbing) blob.facing = angLerp(blob.facing, Math.atan2(-blob.wallN.x, -blob.wallN.z), Math.min(1, dt * 10));
    blob.inv -= dt; blob.stun -= dt; blob.eatT -= dt; blob.slowT -= dt; blob.actCD -= dt;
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
      if (b.ent && !b.ent.dead && !b.ent.absorb && edibleEnt(b.ent)) { startAbsorb(b.ent, blob); continue; }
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
      if (e.box) { if (edibleEnt(e) && boxDist(p, e.box) < r * 1.15) startAbsorb(e, blob); continue; }
      const ey = e.y + e.alt, hd = Math.hypot(dx, dz) || 1e-6;
      const reach = r + e.rad * 0.75 + (e.size < s * 0.3 ? r * 0.15 : 0);
      if (hd < reach && p.y + r > ey - s * 0.05 && p.y - r < ey + e.h) {
        if (edibleEnt(e)) startAbsorb(e, blob);
        else {
          const push = reach - hd; p.x += dx / hd * push; p.z += dz / hd * push;
          if (e.aggr) hurt(e, !!e.sp.road || e.id === 'tank');
          else if (e.sp.road && e.mv > 0) hurt(e, true);
        }
      }
    }
  }

  function rawGoal() {
    const L = G.L;
    return blob.size >= L.goal * 0.995 && (!L.needExhibits || G.exhibits >= L.needExhibits);
  }
  function goalMet() {
    const L = G.L;
    if (L.final) return false;
    return rawGoal() && (!EXTRAS.bosses[L.id] || G.bossDone);
  }
  function updateBossFlow() {
    const def = EXTRAS.bosses[G.L.id];
    if (!def || G.boss || G.bossDone || G.ended) return;
    if (G.L.final ? blob.size >= def.at : rawGoal()) spawnBoss(def);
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
        const need = blob.size < G.L.goal ? `Grow to ${fmt(G.L.goal)} first` : !rawGoal() ? `Recreate ${G.L.needExhibits - G.exhibits} more exhibit(s) first` : `Defeat the boss first`;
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
    if (G.bodies.some(b => b.size >= 3.98 && !b.lock)) {
      V.stage++; V.exp = 1.6; for (const b of G.bodies) b.target /= 4;
      if (V.stage > save.vrStage) { save.vrStage = V.stage; store(); if (V.stage === 2) setTimeout(() => toast('😇 Stage 3 reached! Unlocked the <b>Neon Halo</b> (Style, in the pause menu).', 'dna', 5), 1800); }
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

  // lava and other floor hazards (Planet Magmor): touching them burns off goo
  const LAVA = { sp: { name: 'lava', emoji: '🌋' }, pos: new V3() };
  function updateHazards() {
    const hz = G.W && G.W.hazards; if (!hz || G.state !== 'play' || blob.inv > 0) return;
    const p = blob.pos; if (!blob.onGround || p.y - blob.size * 0.5 > 0.4) return;
    for (const h of hz) if (p.x > h.x0 && p.x < h.x1 && p.z > h.z0 && p.z < h.z1) {
      const v = blob.vel, vl = Math.hypot(v.x, v.z) || 1;
      LAVA.pos.set(p.x + v.x / vl, p.y, p.z + v.z / vl); // bounce back the way you came
      hurt(LAVA, false, '🌋 <b>LAVA!</b> It burned off some of your goo. Use the stone bridges!');
      return;
    }
  }
  function updateSky() {
    const sk = G.W && G.W.sky; if (!sk) return;
    sk.position.copy(camera.position); sk.scale.setScalar(camera.far * 0.55 / 900);
  }
  function updateCamera(dt) {
    const s = blob.size, fp = firstPerson() && G.state === 'play';
    blob.rigObj.head.visible = !fp;
    if (fp) {
      blob.group.updateMatrixWorld(true);
      _t.copy(blob.eye); blob.group.localToWorld(_t);
      const cp = Math.cos(cam.pitch);
      _d.set(-Math.sin(cam.yaw) * cp, -Math.sin(cam.pitch), -Math.cos(cam.yaw) * cp);
      cam.pos.copy(_t); applyShake(_t, s); camera.position.copy(_t); _c.copy(_t).add(_d); camera.lookAt(_c);
      cameraCommon(s, true);
      return;
    }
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
    _c.copy(cam.pos); applyShake(_c, s); camera.position.copy(_c); camera.lookAt(_t);
    cameraCommon(s, false);
  }
  // camera shake + FOV punch (eating juice)
  function applyShake(p, s) {
    if (G.shake > 0.001 && SET.shake) p.add(_sh.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(G.shake * s * 0.12));
  }
  const _sh = new V3();
  function cameraCommon(s, fp) {
    _t.set(blob.pos.x, blob.pos.y + s * 0.55, blob.pos.z);
    const fov = SET.fov + (SET.shake ? G.punch || 0 : 0) * 9 + (fp ? 8 : 0);
    if (Math.abs(camera.fov - fov) > 0.01) camera.fov = fov;
    const env = G.W.env;
    const far = env.fog[1] + (env.fogScale ? s * env.fogScale : 0);
    scene.fog.near = env.fog[0] + (env.fogScale ? s * env.fogScale * 0.3 : 0); scene.fog.far = far;
    camera.near = Math.max(0.0004, s * (fp ? 0.02 : 0.04)); camera.far = far * 1.6; camera.updateProjectionMatrix();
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
          if (e.dead || e.absorb || e.ally || !edibleEnt(e)) continue;
          if (G.step === 0 && e.id !== 'fly') continue;
          const d = Math.hypot(e.pos.x - blob.pos.x, e.pos.z - blob.pos.z);
          const sc = d * (save.dna.includes(e.id) ? 1.5 : 1) / (0.25 + e.size / s) / (e.sp.final ? 10 : 1);
          if (sc < bs) { bs = sc; best = e; }
        }
        if (best) G.guideTarget = { p: best.obj.position, ent: best };
      }
    }
    const t = G.guideTarget;
    if (!SET.guide || !t || G.state !== 'play') { arrow.visible = false; return; }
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
    $('progGoal').textContent = L.final ? (L.finalLabel || 'Final target') : 'Goal ' + fmt(L.goal);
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
    const abk = ability() || 'none', A = ACTIONS[abk], chip = $('actChip');
    if (chip.dataset.ab !== abk) { chip.dataset.ab = abk; chip.innerHTML = `<kbd>F</kbd> ${A.icon} ${A.name}<span class="cd"></span>`; }
    const cdk = Math.max(0, blob.actCD) / A.cd; chip.lastChild.style.width = (cdk * 100) + '%'; chip.classList.toggle('ready', cdk <= 0);
    drawRadar();
  }

  function updateObjective() {
    const L = G.L; let h = G.step === 0 && L.obj0 ? L.obj0 : L.obj;
    if (L.needExhibits) h += `<div class="sub">Exhibits: <b>${G.exhibits}/${L.needExhibits}</b></div>`;
    if (!L.endless && G.vials) h += `<div class="sub">🧪 Secret vials: <b>${G.vials.filter(v => v.got).length}/3</b>${save.gold[L.id] ? ' · 🌟' : ''}</div>`;
    if (L.endless) h += `<div class="sub">Best size ever: <b>${fmt(save.vrBest || 1)}</b></div>`;
    if (G.exitOpen) h = `<b>Exit open!</b> Get to the ${L.exitLabel.toLowerCase()}.`;
    else if (G.boss && !G.boss.boss.dead) h = `<b>⚠️ BOSS:</b> defeat <b>${G.boss.boss.def.name}</b>! Hit it with your action (<b>F</b> / click) or a tentacle grab (<b>right-click</b> / <b>C</b>).${L.final ? `<div class="sub">The ${(L.finalLabel || 'final target').replace(/ [\d.]+ ?m$/, '')} is shielded until the boss falls.</div>` : ''}`;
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
    $('formNow').innerHTML = f ? `<span class="em">${f.emoji}</span><div><b>Symbiote ${f.name}</b><small>${ab ? ab.icon + ' ' + ab.name + ': ' + ab.desc : 'No special ability'}${stx ? '<br>' + stx : ''}</small></div>` : `<span class="em blobem"></span><div><b>Blob form</b><small>Climb walls · eat smaller things</small></div>`;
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
      const ok = edibleEnt(e);
      plot(e.pos.x, e.pos.z, e.golden ? '#ffd24a' : e.boss ? '#ff2a6a' : e.ally ? '#c88aff' : ok ? '#6aff7a' : e.aggr ? '#ff4a4a' : 'rgba(255,255,255,.45)', e.sp.final || e.boss ? 6 : e.golden ? 4.5 : ok ? 3 : 3.5);
    }
    for (const V of G.vials || []) {
      if (!V.got && blob.pos.distanceTo(V.p) < Math.max(blob.size * 10, V.v * 40)) plot(V.p.x, V.p.z, '#5af0ff', 3.5);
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
  function show(id) { for (const s of ['title', 'card', 'pause', 'journal', 'ending', 'style', 'settings']) $(s).classList.toggle('hide', s !== id); $('hud').classList.toggle('hide', !(id === null || id === 'pause' || id === 'journal' || (id === 'style' && G.sFrom !== 'title') || (id === 'settings' && G.setFrom !== 'title'))); }
  function showIntro() {
    G.state = 'card'; releasePointer();
    const L = G.L;
    $('cardKicker').textContent = `Level ${L.num} of ${LEVELS.length}`;
    $('cardTitle').textContent = L.name;
    $('cardBody').innerHTML = `<p>${L.story}</p><div class="cobj">🎯 ${L.obj0 || L.obj}</div>` + challengesHTML(L) + (L.num === 1 ? controlsHTML() : '');
    $('cardBtn').textContent = 'Start ▶';
    $('cardBtn').onclick = () => startPlay();
    show('card');
  }
  function controlsHTML() {
    const b = B(), K = c => `<kbd>${keyName(b[c])}</kbd>`;
    if (padRecent()) return `<div class="ctrls">${PAD_HELP.map(([k, t]) => `<span><kbd>${k}</kbd> ${t}</span>`).join('')}</div>`;
    return `<div class="ctrls"><span>${K('up')}${K('left')}${K('down')}${K('right')} move</span><span><kbd>Mouse</kbd> turn &amp; look (locks when you play)</span><span><kbd>←</kbd><kbd>→</kbd> turn &amp; face · <kbd>↑</kbd><kbd>↓</kbd> tilt camera</span><span>${K('jump')} jump · walk into walls to climb</span><span>${K('sprint')} sprint</span><span>${K('action')} / <kbd>Click</kbd> form action · <kbd>Right-click</kbd> / ${K('grab')} tentacle grab &amp; swing</span><span>${K('view')} 1st / 3rd person · ${K('split')} split · ${K('photo')} photo mode</span><span>${K('formNext')}/${K('formPrev')} change form · <kbd>1</kbd>–<kbd>5</kbd> ability forms · ${K('blobForm')} blob</span><span>${K('journal')} DNA journal · ${K('guide')} guide arrow · <kbd>Esc</kbd> pause · change keys in ⚙️ Settings</span></div>`;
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
    const got = awardStars(secs);
    $('cardKicker').textContent = 'Level complete!';
    $('cardTitle').textContent = G.L.name + ' ✓';
    $('cardBody').innerHTML = `<p>${G.L.next}</p><div class="stats"><div><b>${fmt(blob.size)}</b>final size</div><div><b>${G.stats.eaten}</b>absorbed</div><div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b>time</div><div><b>${save.dna.length}</b>DNA</div></div><div class="bigstars">${got.map((x, i) => `<span class="${x ? 'on' : ''}" style="animation-delay:${0.2 + i * 0.25}s">★</span>`).join('')}</div>` + challengesHTML(G.L);
    $('cardBtn').textContent = 'Next level ▶';
    $('cardBtn').onclick = () => loadLevel(G.li + 1);
    show('card');
  }
  function showEnding() {
    G.state = 'ending'; releasePointer(); SFX.goal();
    save.maxLevel = Math.max(save.maxLevel, LAST_LV); save.won = true; store();
    const got = awardStars(Math.round((performance.now() - G.stats.t0) / 1000));
    $('endStats').innerHTML = `<div><b>${fmt(blob.size)}</b>final size</div><div><b>${save.dna.length}/${Object.keys(SPECIES).length}</b>species absorbed</div><div><b>${tier(blob.size)}</b>rank</div><div><b class="st">${starStr(got)}</b>stars</div>`;
    show('ending');
  }
  function openJournal(from) {
    G.jFrom = from || G.state; G.state = 'journal'; releasePointer();
    let h = '';
    for (const L of LEVELS) {
      if (!JOURNAL[L.id]) continue;
      const ids = JOURNAL[L.id], nGot = ids.filter(i => save.dna.includes(i)).length, sk = EXTRAS.skins.find(k => k.level === L.id);
      h += `<h3>${L.num}. ${L.name} <span class="rowp ${nGot === ids.length ? 'done' : ''}">Hall of Forms ${nGot}/${ids.length} · ${nGot === ids.length ? '✨ unlocked' : 'complete the row to unlock'} <b>${sk.name}</b> goo</span></h3><div class="jgrid">`;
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
  const LAST_LV = Math.max(0, LEVELS.findIndex(L => L.last));
  const JOURNAL = {
    lab: ['gnat', 'ant', 'fly', 'ladybug', 'spider', 'cricket', 'roach', 'beetle', 'moth', 'mouse', 'hamster', 'labrat', 'roomba'],
    city: ['sparrow', 'rat', 'pigeon', 'squirrel', 'chihuahua', 'cat', 'raccoon', 'dog'],
    jungle: ['frog', 'gecko', 'toucan', 'parrot', 'monkey', 'sloth', 'capybara', 'snake', 'jaguar', 'gorilla', 'croc'],
    museum: ['kid', 'visitor', 'scientist', 'janitor', 'guard', 'mammoth', 'trex'],
    metro: ['person', 'cop', 'car', 'taxi', 'police', 'tree', 'tank', 'truck', 'house', 'bus', 'heli', 'building', 'skytower'],
    ship: ['zib', 'glorp', 'crawlbot', 'tentacat', 'brainjelly', 'grey', 'alienguard'],
    fungoria: ['sporebunny', 'shroomling', 'crystalsnail', 'jellyfloat', 'stalkeye', 'fungcrab', 'mossback', 'sporebeast'],
    magmor: ['emberbug', 'lavanewt', 'magmaslug', 'firebird', 'rockgolem', 'magmacrab', 'lavaworm'],
    void: ['starmite', 'moonslug', 'voidsquid', 'comethound', 'starurchin', 'saucer', 'hivedrone', 'spacewhale', 'hivemoon'],
  };

  function buildTitle() {
    const lv = $('levelPick'); lv.innerHTML = '';
    LEVELS.forEach((L, i) => {
      const b = document.createElement('button'); b.className = 'lvl' + (i <= save.maxLevel ? '' : ' locked');
      const st = starsOf(L.id), nv = (save.vials[L.id] || []).filter(Boolean).length;
      b.innerHTML = `<span>${L.num}</span>${L.name}` + (L.endless ? (save.vrBest ? `<em>best ${fmt(save.vrBest)}</em>` : '') : `<em>${starStr(st)}${save.gold[L.id] ? ' 🌟' : ''}${nv ? ' 🧪' + nv : ''}</em>`); b.disabled = i > save.maxLevel && !L.endless; if (L.endless) b.className = 'lvl vr';
      b.onclick = () => { audio(); loadLevel(i); };
      lv.appendChild(b);
    });
    $('btnContinue').classList.toggle('hide', save.maxLevel === 0 && save.dna.length === 0);
    $('btnContinue').textContent = `Continue — ${LEVELS[Math.min(save.maxLevel, LAST_LV)].name}`;
    $('titleDna').textContent = save.dna.length ? `${save.dna.length} species absorbed so far` : '';
  }
  $('btnNew').onclick = () => {
    const bn = $('btnNew');
    if (save.dna.length && !bn.dataset.armed) { bn.dataset.armed = '1'; bn.textContent = 'Click again to erase DNA'; setTimeout(() => { delete bn.dataset.armed; bn.textContent = 'New Game'; }, 3000); return; }
    delete bn.dataset.armed; bn.textContent = 'New Game';
    save = { maxLevel: 0, dna: [], allies: [] }; ensureSave(); store(); applyStyle(); blob.form = null; if (blob.formObj) { blob.formHolder.remove(blob.formObj); blob.formObj = null; } blob.rig.visible = true; audio(); loadLevel(0);
  };
  $('btnContinue').onclick = () => { audio(); loadLevel(Math.min(save.maxLevel, LAST_LV)); };
  $('btn2P').onclick = start2P;
  $('vsAgain').onclick = () => { $('vsEnd').classList.add('hide'); start2P(); };
  $('vsTitle').onclick = () => { $('vsEnd').classList.add('hide'); end2P(); G.state = 'title'; buildTitle(); show('title'); };
  $('btnEndVR').onclick = () => { audio(); loadLevel(LEVELS.findIndex(l => l.endless)); };
  $('btnResume').onclick = resume;
  $('btnStyle').onclick = () => openStyle('pause');
  $('btnTitleStyle').onclick = () => { openStyle('title'); $('hud').classList.add('hide'); };
  $('styleClose').onclick = () => closeStyle();
  $('btnJournal').onclick = () => { openJournal('pause'); };
  $('btnQuit').onclick = () => { G.state = 'title'; buildTitle(); show('title'); };
  $('jClose').onclick = () => closeJournal();
  $('btnTitleJournal').onclick = () => { openJournal('title'); $('hud').classList.add('hide'); };
  $('btnRoam').onclick = () => { G.state = 'play'; show(null); last = performance.now(); };
  $('btnEndTitle').onclick = () => { G.state = 'title'; buildTitle(); show('title'); };
  $('btnRestartLvl').onclick = () => { loadLevel(G.li); };

  // ------------------------------------------------------------------ split & merge (X)
  // A quarter of your goo breaks off as a mini-blob you control; the big body waits.
  // Press X again (or wait 20 s) and the big body zips over and merges back.
  G.split = null;
  function splitBlob() {
    if (G.twoP || G.state !== 'play') return;
    if (G.split) { G.split.merging = true; return; }
    const main = blob;
    if (main.lock || main.rope) return;
    if (main.size < G.L.start * 1.2) { toast('You need to grow a bit before you can split off a mini-blob.', 'info', 2); return; }
    const mini = makeBody({ ctrl: 'p1', name: 'Mini', mat: main.mat });
    mini.noTake = true;
    const s = main.size;
    mini.size = mini.target = s * 0.63;
    main.size = main.target = s * 0.909; main.ctrl = 'idle';
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    mini.pos.set(main.pos.x + fx * s * 0.6, main.pos.y + s * 0.3, main.pos.z + fz * s * 0.6);
    mini.vel.set(fx * speedBase() * 1.6, 8 * s, fz * speedBase() * 1.6);
    mini.cam.yaw = cam.yaw; mini.cam.pitch = cam.pitch; mini.cam.zoom = cam.zoom; mini.cam.pos.copy(cam.pos); mini.facing = main.facing;
    mini.inv = 0.6;
    G.bodies.push(mini);
    G.split = { main, mini, t: 20, merging: false };
    blob = mini; cam = mini.cam; G.ctl = mini;
    SFX.morph(); burst(mini.pos, s, 14);
    toast('✂️ <b>Split!</b> You\'re the mini-blob now — squeeze into tiny places. Your big body waits. <b>X</b> to merge back (auto in 20 s).', 'good', 3.5);
  }
  function updateSplit(dt) {
    const S = G.split; if (!S) return;
    S.t -= dt; if (S.t <= 0) S.merging = true;
    if (S.mini.dead) { finishMerge(); return; }
    if (S.merging) {
      const m = S.main, d = m.pos.distanceTo(S.mini.pos);
      m.pos.lerp(S.mini.pos, Math.min(1, dt * 5)); m.vel.set(0, 0, 0);
      if (d < (m.size + S.mini.size) * 0.5 || S.merging === 'now') finishMerge();
    }
    $('splitT').classList.toggle('hide', false);
    $('splitT').innerHTML = S.merging ? 'Merging…' : `✂️ Mini-blob · merge in <b>${Math.ceil(S.t)}</b>s <small>(X)</small>`;
  }
  function finishMerge() {
    const S = G.split; if (!S) return;
    const m = S.main, mini = S.mini;
    m.size = m.target = Math.cbrt(m.target ** 3 + mini.target ** 3);
    m.pos.copy(mini.pos); m.pos.y = Math.max(m.pos.y, mini.pos.y); m.vel.set(0, 0, 0);
    m.cam.yaw = mini.cam.yaw; m.cam.pitch = mini.cam.pitch; m.cam.zoom = mini.cam.zoom; m.cam.pos.copy(mini.cam.pos);
    m.ctrl = 'p1'; m.inv = Math.max(m.inv, 0.5);
    if (mini.ropeMesh) mini.ropeMesh.visible = false;
    destroyBody(mini); G.bodies = G.bodies.filter(b => b !== mini);
    blob = m; cam = m.cam; G.ctl = m; G.split = null;
    $('splitT').classList.add('hide');
    if (G.state === 'play') { SFX.gulp(3); burst(m.pos, m.size, 14); }
  }

  // ------------------------------------------------------------------ photo mode (O)
  const FILTERS = [
    { name: 'Normal', css: '' },
    { name: 'Noir', css: 'grayscale(1) contrast(1.35)' },
    { name: 'Vintage', css: 'sepia(.75) contrast(1.1) brightness(1.06) saturate(1.2)' },
    { name: 'Comic', css: 'contrast(1.7) saturate(2)' },
    { name: 'Neon', css: 'hue-rotate(150deg) saturate(2.4) contrast(1.2)' },
    { name: 'Dream', css: 'saturate(1.5) brightness(1.18) contrast(.9) blur(.6px)' },
  ];
  G.photo = { f: 0, saved: 0 };
  function enterPhoto() {
    if (G.state !== 'play' || G.twoP) return;
    G.state = 'photo'; releasePointer();
    $('hud').classList.add('hide'); $('photo').classList.remove('hide'); arrow.visible = false; $('cross').classList.add('hide');
    G.photo.view = G.view; G.view = 'third';
    updatePhotoUI();
  }
  function exitPhoto() {
    G.state = 'play'; G.view = G.photo.view || G.view;
    $('photo').classList.add('hide'); $('hud').classList.remove('hide'); cv.style.filter = ''; last = performance.now();
  }
  function updatePhotoUI() {
    const F = FILTERS[G.photo.f]; cv.style.filter = F.css;
    $('photoFilter').textContent = F.name;
  }
  function snapPhoto() {
    renderer.render(scene, camera);
    const w = cv.width, h = cv.height, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.filter = FILTERS[G.photo.f].css || 'none'; g.drawImage(cv, 0, 0); g.filter = 'none';
    const fs = Math.round(h * 0.035);
    g.font = `900 ${fs}px Fredoka, sans-serif`; g.fillStyle = 'rgba(255,255,255,.85)'; g.shadowColor = '#000'; g.shadowBlur = 8;
    g.fillText('SPECIMEN ZERO', fs * 0.8, h - fs * 0.9);
    g.font = `600 ${Math.round(fs * 0.55)}px Fredoka, sans-serif`;
    g.fillText(`${G.L.name} · ${fmt(blob.size)}${blob.form ? ' · Symbiote ' + SPECIES[blob.form].name : ''}`, fs * 0.8, h - fs * 0.9 + fs * 0.8);
    const url = c.toDataURL('image/png');
    const a = document.createElement('a'); a.href = url; a.download = `specimen-zero-${Date.now()}.png`; document.body.appendChild(a); a.click(); a.remove();
    $('photoShot').src = url; $('photoShot').classList.remove('hide');
    const fl = $('flash'); fl.classList.remove('on', 'vr', 'snap'); void fl.offsetWidth; fl.classList.add('on', 'snap');
    tone('square', 2400, 1800, 0.05, 0.15); noise(0.12, 4000, 2000, 0.2);
    G.photo.saved++;
  }
  function updatePhoto(dt) {
    const k = (a, b) => (keys[a] ? 1 : 0) - (keys[b] ? 1 : 0);
    cam.yaw += (k('ArrowLeft', 'ArrowRight') + k('KeyA', 'KeyD')) * dt * 1.6;
    cam.pitch = clamp(cam.pitch + (k('ArrowUp', 'ArrowDown')) * dt * 1.0, -0.25, 1.4);
    cam.zoom = clamp(cam.zoom * (1 + k('KeyS', 'KeyW') * dt * 1.2), 0.3, 4);
    const pa = padAxes(0);
    if (pa) { cam.yaw -= (pa.lx + pa.rx) * dt * 1.6 * SET.padSens; cam.pitch = clamp(cam.pitch + pa.ry * (SET.padInvY ? -1 : 1) * dt * 1.0 * SET.padSens, -0.25, 1.4); cam.zoom = clamp(cam.zoom * (1 + pa.ly * dt * 1.2), 0.3, 4); }
    blob.group.position.copy(blob.pos);
    updateCamera(dt);
  }

  // ------------------------------------------------------------------ 2 players (VR Arena, split-screen)
  const p2Mat = new THREE.MeshPhysicalMaterial({ color: 0xc8520e, roughness: 0.13, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0x4a1400, emissiveIntensity: 1 });
  const P2 = () => G.bodies.find(b => b.ctrl === 'p2');
  function start2P() {
    audio();
    const vi = LEVELS.findIndex(l => l.endless);
    loadLevel(vi);
    const p2 = makeBody({ ctrl: 'p2', name: 'P2', mat: p2Mat, camera: cam2 });
    p2.size = p2.target = blob.size;
    const z = G.W.zones.arena, open = (x, zz) => !blockedAt(x, zz, 0, 2.5, 2);
    let sx = 8;
    for (let k = 0; k < 30; k++) { const t = rand(4, 14); if (open(blob.pos.x - t, blob.pos.z) && open(blob.pos.x + t, blob.pos.z)) { sx = t; break; } }
    p2.pos.set(blob.pos.x + sx, blob.pos.y, blob.pos.z); P1.pos.x -= sx;
    p2.cam.yaw = cam.yaw; p2.cam.pitch = cam.pitch;
    for (const b of [P1, p2]) { b.cam.pos.set(b.pos.x + Math.sin(b.cam.yaw) * 4, b.pos.y + 2, b.pos.z + Math.cos(b.cam.yaw) * 4); }
    G.bodies.push(p2); G.twoP = true;
    G.pvp = { t: 180, score: { P1: 0, P2: 0 }, over: false };
    resize();
    $('vs').classList.remove('hide'); $('board').classList.add('hide'); $('radarWrap') && $('radarWrap').classList.add('hide');
    document.body.classList.add('twoP');
  }
  function end2P() {
    if (!G.twoP) return;
    for (const b of G.bodies.filter(b => b.ctrl === 'p2')) destroyBody(b);
    G.bodies = G.bodies.filter(b => b.ctrl !== 'p2');
    G.twoP = false; G.pvp = null; resize();
    renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight);
    $('vs').classList.add('hide'); $('vsEnd').classList.add('hide'); $('radarWrap') && $('radarWrap').classList.remove('hide');
    document.body.classList.remove('twoP');
  }
  function nearestBody(e) {
    if (G.bodies.length === 1) return blob;
    let best = blob, bd = 1e18;
    for (const b of G.bodies) { if (b.ctrl === 'idle' && G.split) continue; const d = (b.pos.x - e.pos.x) ** 2 + (b.pos.z - e.pos.z) ** 2; if (d < bd) { bd = d; best = b; } }
    return best;
  }
  function updatePvP(dt) {
    const V = G.pvp; if (!V || V.over) return;
    V.t -= dt;
    const a = P1, b = P2(); if (!b) return;
    const d = a.pos.distanceTo(b.pos);
    if (d < (a.size + b.size) * 0.5 && !a.lock && !b.lock) {
      const [big, small] = a.size >= b.size ? [a, b] : [b, a];
      if (big.size >= small.size * 1.25 && small.inv <= 0) {
        big.target = Math.cbrt(big.target ** 3 + 0.8 * small.target ** 3);
        V.score[big.name]++;
        small.size = small.target = Math.max(0.35, small.target * 0.5); small.inv = 2.5;
        const z = G.W.zones.arena; small.pos.set(rand(z.x0, z.x1) * 0.8, small.size, rand(z.z0, z.z1) * 0.8); small.vel.set(0, 0, 0);
        withBody(big, () => { SFX.gulp(4); burst(small.pos, big.size, 20); G.shake = 1; });
        toast(`${big.name === 'P1' ? '🟦' : '🟧'} <b>${big.name} ATE ${small.name}!</b> ${small.name} respawns smaller.`, big.name === 'P1' ? 'good' : 'dna', 2.5);
      } else {
        // bounce off each other
        const nx = (a.pos.x - b.pos.x) / (d || 1), nz = (a.pos.z - b.pos.z) / (d || 1), push = ((a.size + b.size) * 0.5 - d) * 0.5;
        a.pos.x += nx * push; a.pos.z += nz * push; b.pos.x -= nx * push; b.pos.z -= nz * push;
      }
    }
    const real = x => x.target * Math.pow(4, G.vr.stage);
    $('vs').innerHTML = `<div class="p p1"><b>P1</b> ${fmt(real(a))}<small>ate P2 ×${V.score.P1}</small></div><div class="clock">${mmss(Math.max(0, V.t))}</div><div class="p p2"><b>P2</b> ${fmt(real(b))}<small>ate P1 ×${V.score.P2}</small></div>`;
    if (V.t <= 0) {
      V.over = true; G.state = 'vsEnd'; releasePointer();
      const sa = a.target * 1000 + V.score.P1 * 0.01, sb = b.target * 1000 + V.score.P2 * 0.01;
      const win = Math.abs(sa - sb) < 1e-6 ? 'It\'s a tie!' : sa > sb ? '🟦 Player 1 wins!' : '🟧 Player 2 wins!';
      $('vsEndBody').innerHTML = `<h2>${win}</h2><p>P1: <b>${fmt(real(a))}</b> (ate P2 ${V.score.P1}×) · P2: <b>${fmt(real(b))}</b> (ate P1 ${V.score.P2}×)</p>`;
      $('vsEnd').classList.remove('hide'); SFX.goal();
    }
  }
  function render2P() {
    const w = innerWidth, h = innerHeight, hw = Math.floor(w / 2);
    renderer.setScissorTest(true);
    renderer.setViewport(0, 0, hw, h); renderer.setScissor(0, 0, hw, h);
    withBody(P1, () => { cameraCommon(P1.size, false); renderer.render(scene, mainCamera); });
    renderer.setViewport(hw, 0, w - hw, h); renderer.setScissor(hw, 0, w - hw, h);
    withBody(P2(), () => { cameraCommon(P2().size, false); renderer.render(scene, cam2); });
    renderer.setScissorTest(false);
  }


  // ------------------------------------------------------------------ title: glowing DNA strands drifting sideways
  (function dnaBackdrop() {
    const c = $('dnaBg'), g = c.getContext('2d'), title = $('title');
    // y = height (0..1 of screen), a = amplitude, k = wavelength px, v = speed px/s (negative = leftward), z = depth (dim/thin when far)
    const strands = [
      { y: 0.14, a: 34, k: 300, v: 38, z: 0.55, ph: 0.0 },
      { y: 0.33, a: 20, k: 200, v: -24, z: 0.35, ph: 1.7 },
      { y: 0.52, a: 52, k: 420, v: 55, z: 1.0, ph: 3.1 },
      { y: 0.71, a: 26, k: 250, v: -32, z: 0.5, ph: 0.9 },
      { y: 0.88, a: 40, k: 340, v: 46, z: 0.75, ph: 2.4 },
    ];
    let t0 = performance.now(), W = 0, H = 0, dpr = 1;
    function size() { dpr = Math.min(2, devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; }
    function strand(S, t) {
      const cy = S.y * H, A = S.a * (H / 800 + 0.4) * 0.8, K = S.k, w = 2 * Math.PI / K, off = S.v * t + S.ph * K;
      const al = 0.07 + S.z * 0.17, lw = 1.2 + S.z * 2.6;
      // rungs between the two backbones
      const step = K / 10, start = -((off % step) + step) % step;
      for (let x = start - step; x < W + step; x += step) {
        const p = (x + off) * w, y1 = cy + Math.sin(p) * A, y2 = cy + Math.sin(p + Math.PI) * A, front = Math.cos(p);
        g.strokeStyle = `rgba(120,255,200,${al * (0.45 + 0.35 * Math.abs(front))})`; g.lineWidth = lw * 0.6;
        g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y2); g.stroke();
        g.fillStyle = `rgba(170,255,220,${al * 1.4})`;
        for (const yy of [y1, y2]) { g.beginPath(); g.arc(x, yy, lw * 0.9, 0, 6.283); g.fill(); }
      }
      // two glowing backbones
      for (const sh of [0, Math.PI]) {
        g.beginPath();
        for (let x = -10; x <= W + 10; x += 6) { const y = cy + Math.sin((x + off) * w + sh) * A; x < -5 ? g.moveTo(x, y) : g.lineTo(x, y); }
        g.strokeStyle = `rgba(110,255,190,${al * 1.6})`; g.lineWidth = lw; g.shadowColor = 'rgba(90,255,180,.9)'; g.shadowBlur = 10 * S.z; g.stroke(); g.shadowBlur = 0;
      }
    }
    function draw(now) {
      requestAnimationFrame(draw);
      if (title.classList.contains('hide')) return;
      if (c.clientWidth !== W || c.clientHeight !== H) size();
      const t = (now - t0) / 1000;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      for (const S of strands) strand(S, t);
    }
    addEventListener('resize', size); size(); requestAnimationFrame(draw);
  })();

  // ------------------------------------------------------------------ settings screen
  function setBind(act, code) {
    const b = B();
    for (const k in b) if (k !== act && b[k] === code) b[k] = b[act]; // swap with whatever had that key
    b[act] = code; storeSet();
  }
  function applySettings() {
    if (master) master.gain.value = 0.35 * SET.vol;
    const q = SET.quality;
    renderer.setPixelRatio(q === 'low' ? 0.75 : q === 'medium' ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    sun.castShadow = q !== 'low';
    const ms = q === 'high' ? 2048 : 1024;
    if (sun.shadow.mapSize.x !== ms) { sun.shadow.mapSize.set(ms, ms); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    resize();
    $('fps').classList.toggle('hide', !SET.fps);
  }
  let setTab = 'game';
  function openSettings(from) {
    G.setFrom = from || G.state; G.state = 'settings'; releasePointer(); G.rebind = null;
    renderSettings(); show('settings');
  }
  function closeSettings() {
    G.rebind = null;
    if (G.setFrom === 'title') { G.state = 'title'; show('title'); return; }
    G.state = 'pause'; show('pause');
  }
  function renderSettings() {
    const focusKey = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key : null;
    const seg = (id, label, opts, note) => `<div class="srow"><span>${label}${note ? `<small>${note}</small>` : ''}</span><div class="seg">${opts.map(([v, t]) => `<button data-key="${id}:${v}" data-set="${id}" data-val="${v}" class="${String(id === 'view' ? G.view : SET[id]) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div></div>`;
    const onoff = (id, label, note) => seg(id, label, [[true, 'On'], [false, 'Off']], note);
    const range = (id, label, min, max, step, show) => `<div class="srow"><span>${label}</span><div class="rng"><input type="range" data-key="${id}" data-range="${id}" min="${min}" max="${max}" step="${step}" value="${SET[id]}"><output>${show(SET[id])}</output></div></div>`;
    const pct = v => Math.round(v * 100) + '%';
    const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
    let h = '';
    if (setTab === 'game') {
      h += seg('diffMode', 'Difficulty', [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']], 'Easy: bigger meals, fewer predators, hits hurt less. Hard: the opposite.');
      h += onoff('guide', 'Guide arrow', 'Points to the next goal');
      h += onoff('shake', 'Camera shake', 'Turn off if the shaking feels uncomfortable');
      h += seg('view', 'Camera view', [['third', '3rd person'], ['first', '1st person']]);
    } else if (setTab === 'audio') {
      h += range('vol', 'Volume', 0, 1, 0.05, pct);
      h += onoff('mute', 'Mute all sound');
    } else if (setTab === 'graphics') {
      h += seg('quality', 'Quality', [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']], 'Low turns off shadows and lowers resolution, for slower computers');
      h += range('fov', 'Field of view', 50, 90, 1, v => v + '°');
      h += onoff('fps', 'Show frame rate');
      h += `<div class="srow"><span>Screen</span><div class="seg"><button data-key="fullscreen" data-act="fullscreen">${document.fullscreenElement ? 'Exit fullscreen' : 'Go fullscreen'}</button></div></div>`;
    } else if (setTab === 'controls') {
      h += range('sens', 'Mouse sensitivity', 0.2, 3, 0.05, pct);
      h += onoff('invY', 'Invert mouse up/down');
      h += `<h4>Keys <small>— click one, then press the new key. Mouse: left-click form action, right-click tentacle grab, wheel zoom. 1–5 ability forms, Esc pause.</small></h4><div class="binds">`;
      for (const k in BIND_DEF) h += `<div class="bind"><span>${BIND_NAMES[k]}</span><button data-key="bind:${k}" data-bind="${k}" class="${G.rebind === k ? 'wait' : ''}">${G.rebind === k ? 'Press a key…' : keyName(B()[k])}</button></div>`;
      h += '</div>';
    } else if (setTab === 'pad') {
      h += `<div class="padst ${pads.length ? 'ok' : ''}">${pads.length ? pads.map((p, i) => `🎮 <b>Player ${i + 1}:</b> ${p.id.replace(/\s*\(.*$/, '').slice(0, 40) || 'Controller'}`).join('<br>') : '🎮 No controller found. Plug one in (or pair it) and press any button on it.'}</div>`;
      h += range('padSens', 'Look sensitivity', 0.3, 2.5, 0.05, pct);
      h += onoff('padInvY', 'Invert look up/down');
      h += onoff('rumble', 'Vibration');
      h += `<h4>Layout</h4><div class="padmap">${PAD_HELP.map(([b, t]) => `<div><kbd>${b}</kbd><span>${t}</span></div>`).join('')}</div><p class="small">In menus: D-pad or left stick to move, <kbd>A</kbd> to choose, <kbd>B</kbd> to go back. In 2-player VR the second controller plays Player 2.</p>`;
    }
    $('setTabs').querySelectorAll('[data-tab]').forEach(t => t.classList.toggle('on', t.dataset.tab === setTab));
    $('setBody').innerHTML = h;
    if (focusKey) { const el = document.querySelector(`#settings [data-key="${focusKey}"]`); if (el) { el.focus({ preventScroll: true }); if (PAD.focus) padFocus(el); } }
  }
  const parseVal = v => v === 'true' ? true : v === 'false' ? false : v;
  $('settings').addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.tab) { setTab = t.dataset.tab; G.rebind = null; renderSettings(); return; }
    if (t.dataset.set) {
      const k = t.dataset.set, v = parseVal(t.dataset.val);
      if (k === 'view') { if (G.view !== v) toggleView(); renderSettings(); return; }
      SET[k] = v; storeSet(); applySettings(); renderSettings(); return;
    }
    if (t.dataset.bind) { G.rebind = G.rebind === t.dataset.bind ? null : t.dataset.bind; renderSettings(); return; }
    if (t.dataset.act === 'fullscreen') { toggleFullscreen(); return; }
    if (t.id === 'setReset') { const binds = setTab === 'controls'; if (binds) SET.binds = Object.assign({}, BIND_DEF); else { const b = SET.binds; SET = Object.assign({}, SET_DEF, { binds: b }); } storeSet(); applySettings(); renderSettings(); toast(binds ? 'Keys reset' : 'Settings reset', 'info', 1.5); return; }
    if (t.id === 'setClose') closeSettings();
  });
  $('settings').addEventListener('input', e => {
    const t = e.target; if (!t.dataset.range) return;
    SET[t.dataset.range] = +t.value; storeSet(); applySettings();
    const o = t.parentNode.querySelector('output'); if (o) o.textContent = t.dataset.range === 'fov' ? t.value + '°' : Math.round(t.value * 100) + '%';
  });
  function toggleFullscreen() {
    const done = () => setTimeout(() => { if (G.state === 'settings') renderSettings(); }, 250);
    try { if (document.fullscreenElement) document.exitFullscreen().then(done, done); else document.documentElement.requestFullscreen().then(done, done); } catch (e) { }
  }
  $('btnSettings').onclick = () => openSettings('pause');
  $('btnTitleSettings').onclick = () => { audio(); openSettings('title'); };

  // ------------------------------------------------------------------ controllers (standard gamepad layout: Xbox / PlayStation / Switch Pro)
  const PAD_HELP = [['Left stick', 'Move'], ['Right stick', 'Look around'], ['A / ✕', 'Jump'], ['X / □', 'Form action'], ['RT / R2', 'Form action'], ['B / ○', 'Tentacle grab (hold)'], ['Y / △', 'Interact / recreate'], ['LT / L2', 'Sprint (or click left stick)'], ['LB / RB', 'Previous / next form'], ['Click right stick', '1st / 3rd person'], ['D-pad ←', 'Back to blob'], ['D-pad ↓', 'Split / merge'], ['D-pad ↑', 'Photo mode'], ['D-pad →', 'Guide arrow on/off'], ['View / Share', 'DNA journal'], ['Menu / Options', 'Pause']];
  const PAD = { prev: [[], []], lastT: -1e9, focus: null, navDir: null, navT: 0 };
  const padRecent = () => performance.now() - PAD.lastT < 6000;
  const DZ = v => Math.abs(v) < 0.18 ? 0 : (v - Math.sign(v) * 0.18) / 0.82;
  function getPad(i) { const l = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []; return l[i] || null; }
  function padAxes(i) {
    const gp = getPad(i); if (!gp || gp.mapping !== 'standard' && gp.axes.length < 4) return null;
    return { lx: DZ(gp.axes[0] || 0), ly: DZ(gp.axes[1] || 0), rx: DZ(gp.axes[2] || 0), ry: DZ(gp.axes[3] || 0) };
  }
  const btn = (gp, j) => !!(gp && gp.buttons[j] && (gp.buttons[j].pressed || gp.buttons[j].value > 0.4));
  function padInput(i, I) {
    if (i === 1 && !G.twoP) return;
    const gp = getPad(i), a = padAxes(i); if (!gp || !a) return;
    I.ix += a.lx; I.iz += a.ly;
    I.turn -= a.rx * 1.15 * SET.padSens; I.tilt += a.ry * 1.3 * SET.padSens * (SET.padInvY ? -1 : 1);
    if (btn(gp, 6) || btn(gp, 10)) I.sprint = true;
    if (btn(gp, 0)) I.jumpHeld = true;
  }
  function rumble(strong, weak, ms, body) {
    if (!SET.rumble) return;
    const gp = getPad(body && body.ctrl === 'p2' ? 1 : 0), va = gp && gp.vibrationActuator;
    if (va && va.playEffect) va.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak }).catch(() => { });
  }
  for (const [k, st, wk, ms] of [['hurt', 0.8, 0.6, 260], ['smash', 1, 0.7, 320], ['eat', 0, 0.25, 70], ['gulp', 0.3, 0.5, 140], ['boss', 0.6, 0.4, 400], ['bonk', 0.4, 0.3, 120], ['goal', 0.2, 0.5, 250]]) {
    const f = SFX[k]; SFX[k] = function () { rumble(st, wk, ms, blob); return f.apply(this, arguments); };
  }
  function fakeKey(code) { dispatchEvent(new KeyboardEvent('keydown', { code, key: code })); dispatchEvent(new KeyboardEvent('keyup', { code, key: code })); }
  function navEls() {
    const roots = [...document.querySelectorAll('.screen:not(.hide)')];
    const out = [];
    for (const r of roots) r.querySelectorAll('button, input[type=range]').forEach(el => { if (!el.disabled && el.offsetParent !== null && !el.closest('.hide')) out.push(el); });
    return out;
  }
  function padFocus(el) {
    if (PAD.focus && PAD.focus !== el) PAD.focus.classList.remove('padfocus');
    PAD.focus = el; if (!el) return;
    el.classList.add('padfocus'); el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function navMove(dx, dy) {
    const els = navEls(); if (!els.length) return;
    const cur = PAD.focus && els.includes(PAD.focus) ? PAD.focus : null;
    if (!cur) { padFocus(els.find(e => e.classList.contains('btn') && !e.classList.contains('alt')) || els[0]); return; }
    if (cur.type === 'range' && dx) { const st = +cur.step || 1; cur.value = clamp(+cur.value + dx * st * (+cur.max - +cur.min > 5 ? 2 : 2), +cur.min, +cur.max); cur.dispatchEvent(new Event('input', { bubbles: true })); return; }
    const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, bs = 1e9;
    for (const e of els) {
      if (e === cur) continue;
      const b = e.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2;
      const along = (bx - ax) * dx + (by - ay) * dy; if (along <= 4) continue;
      const side = Math.abs(dx ? by - ay : bx - ax), sc = along + side * 2.5;
      if (sc < bs) { bs = sc; best = e; }
    }
    if (best) padFocus(best);
  }
  function padPress() {
    const els = navEls();
    if (PAD.focus && els.includes(PAD.focus)) { if (PAD.focus.type !== 'range') PAD.focus.click(); return; }
    const prim = els.find(e => e.classList.contains('btn') && !e.classList.contains('alt'));
    if (prim && (G.state === 'card' || G.state === 'ending')) { prim.click(); return; }
    navMove(0, 0);
  }
  function pollPads(dt) {
    if (!navigator.getGamepads) return;
    for (let i = 0; i < 2; i++) {
      const gp = getPad(i), cur = gp ? gp.buttons.map((b, j) => btn(gp, j)) : [], prev = PAD.prev[i] || [];
      PAD.prev[i] = cur; if (!gp) continue;
      const down = j => cur[j] && !prev[j];
      const ax = padAxes(i);
      if (cur.some(Boolean) || (ax && (ax.lx || ax.ly || ax.rx || ax.ry))) PAD.lastT = performance.now();
      if (cur.some((c, j) => c && !prev[j])) audio();
      if (G.rebind) continue;
      if (G.state === 'play') {
        if (i === 1) { // second controller = Player 2 in 2-player VR
          if (!G.twoP) continue;
          if (down(0)) P2().jumpBuf = 0.15;
          if (down(2) || down(7)) withBody(P2(), formAction);
          if (down(9)) pause();
          continue;
        }
        if (down(0)) blob.jumpBuf = 0.15;
        if (down(2) || down(7)) formAction();
        if (down(1)) grabStart();
        if (!cur[1] && prev[1]) grabEnd();
        if (down(3)) interact();
        if (down(4)) cycleForm(-1);
        if (down(5)) cycleForm(1);
        if (down(11)) toggleView();
        if (down(14)) setForm(null);
        if (down(13)) splitBlob();
        if (down(12)) enterPhoto();
        if (down(15)) { SET.guide = !SET.guide; storeSet(); toast(SET.guide ? 'Guide arrow on' : 'Guide arrow off', 'info', 1.5); }
        if (down(8)) openJournal('play');
        if (down(9)) pause();
        continue;
      }
      if (i !== 0) continue;
      if (G.state === 'photo') {
        if (down(0)) fakeKey('Space'); if (down(1) || down(9)) fakeKey('Escape');
        if (down(4)) fakeKey('KeyQ'); if (down(5)) fakeKey('KeyF');
        continue;
      }
      // menus
      const dir = cur[12] || (ax && ax.ly < -0.5) ? [0, -1] : cur[13] || (ax && ax.ly > 0.5) ? [0, 1] : cur[14] || (ax && ax.lx < -0.5) ? [-1, 0] : cur[15] || (ax && ax.lx > 0.5) ? [1, 0] : null;
      const dk = dir ? dir.join(',') : null;
      if (dk !== PAD.navDir) { PAD.navDir = dk; PAD.navT = 0.38; if (dir) navMove(dir[0], dir[1]); }
      else if (dir) { PAD.navT -= dt; if (PAD.navT <= 0) { PAD.navT = 0.11; navMove(dir[0], dir[1]); } }
      if (down(0)) padPress();
      if (down(1)) { fakeKey('Escape'); PAD.focus = null; }
      if (down(9) && G.state === 'pause') fakeKey('Escape');
      if (G.state === 'settings' && (down(4) || down(5))) { const tabs = ['game', 'controls', 'pad', 'graphics', 'audio']; setTab = tabs[(tabs.indexOf(setTab) + (down(5) ? 1 : 4)) % 5]; G.rebind = null; renderSettings(); }
    }
    if (G.state === 'play' && PAD.focus) { PAD.focus.classList.remove('padfocus'); PAD.focus = null; }
  }
  addEventListener('gamepadconnected', e => { PAD.lastT = performance.now(); toast(`🎮 Controller ${e.gamepad.index + 1} connected`, 'info', 2); if (G.state === 'settings') renderSettings(); });
  addEventListener('gamepaddisconnected', e => { toast(`🎮 Controller ${e.gamepad.index + 1} disconnected`, 'info', 2); if (G.state === 'play' && e.gamepad.index === 0) pause(); if (G.state === 'settings') renderSettings(); });
  addEventListener('mousemove', () => { if (PAD.focus && G.state !== 'play') { PAD.focus.classList.remove('padfocus'); PAD.focus = null; } });
  // frame-rate counter
  const fpsEl = $('fps'); let fpsN = 0, fpsT = 0;
  let hintMode = '';
  function updateKeysHint() {
    const pad = padRecent(), b = B(), mode = pad ? 'pad' : JSON.stringify(b);
    if (mode === hintMode) return; hintMode = mode;
    const K = c => `<kbd>${keyName(b[c])}</kbd>`, mv = [b.up, b.left, b.down, b.right].every(c => /^Key.$/.test(c)) ? `<kbd>${[b.up, b.left, b.down, b.right].map(keyName).join('')}</kbd>` : K('up') + K('left') + K('down') + K('right');
    $('keysHint').innerHTML = pad ? '<kbd>A</kbd> jump · <kbd>X</kbd>/<kbd>RT</kbd> action · <kbd>B</kbd> grab · <kbd>LT</kbd> sprint<br><kbd>LB</kbd>/<kbd>RB</kbd> form · <kbd>R3</kbd> view · <kbd>D-pad</kbd> blob/split/photo · <kbd>Menu</kbd> pause'
      : `${mv} move · ${K('jump')} jump · ${K('action')} action · <kbd>RMB</kbd>/${K('grab')} grab<br>${K('formNext')} form · ${K('view')} view · ${K('split')} split · ${K('photo')} photo · <kbd>Esc</kbd> pause`;
  }
  function updateFps(dt) { if (!SET.fps) return; fpsN++; fpsT += dt; if (fpsT >= 0.5) { fpsEl.textContent = Math.round(fpsN / fpsT) + ' FPS'; fpsN = 0; fpsT = 0; } }

  // ------------------------------------------------------------------ loop
  let last = performance.now(), boardT = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = Math.min(0.05, (now - last) / 1000); last = now;
    const rdt = Math.min(0.1, (now - (frame.t || now)) / 1000); frame.t = now;
    pollPads(rdt); updateFps(rdt); updateKeysHint();
    if (G.state === 'play' && G.W) {
      G.time += dt;
      for (const b of G.bodies.slice()) withBody(b, () => updateBlob(dt));
      if (G.bodies.length > 1) for (let i = 0; i < G.ents.length; i++) { const e = G.ents[i]; if (!e.dead) withBody(nearestBody(e), () => updateEnt(e, dt)); }
      else for (let i = 0; i < G.ents.length; i++) { const e = G.ents[i]; if (!e.dead) updateEnt(e, dt); }
      for (const b of G.bodies.slice()) withBody(b, interactions);
      updateSplit(dt); if (G.twoP) updatePvP(dt);
      updateExit(dt); updateBossFlow(); updateWanted(dt);
      updateRespawns(dt);
      if (G.vr) updateVR(dt);
      updateParts(dt);
      updateJuice(dt); updateVials(dt); updateVeins(); updateFxLines(dt); updateRings(dt); updateProj(dt); updateCrosshair(dt);
      lockHintEl.classList.toggle('hide', pointerLocked || dragging || padRecent());
      if (G.W && G.W.water) { G.W.water.offset.x += dt * 0.04; G.W.water.offset.y += dt * 0.11; }
      if (G.W && G.W.lava) { G.W.lava.offset.x += dt * 0.025; G.W.lava.offset.y -= dt * 0.04; }
      updateHazards();
      if (G.twoP) withBody(P2(), () => updateCamera(dt));
      updateCamera(dt); updateSky();
      if (G.twoP) arrow.visible = false; else updateGuide(dt);
      updateHUD();
      boardT -= dt; if (boardT < 0) { boardT = 0.5; updateBoard(); }
      for (const p of G.W.pedestals) if (p.ring) p.ring.visible = !p.sp;
    } else if (G.W && G.state === 'photo') {
      updatePhoto(dt); arrow.visible = false;
    } else if (G.W) {
      if (G.state === 'card' || G.state === 'title' || G.state === 'ending') { G.time += dt; cam.yaw += dt * 0.08; wobbleBlob(G.time, dt); blob.group.position.copy(blob.pos); updateCamera(dt); }
      arrow.visible = false;
    } else { // title backdrop: slowly spinning blob
      G.time += dt; blob.group.visible = true; wobbleBlob(G.time, dt);
      blob.group.position.set(0, 1.0, 0); blob.group.scale.setScalar(1.05); blob.group.rotation.y = Math.sin(G.time * 0.5) * 0.6;
      camera.position.set(0, 0.25, 2.4); camera.lookAt(0, 0.25, 0); if (camera.fov !== 62) { camera.fov = 62; } arrow.visible = false; camera.near = 0.01; camera.far = 50; camera.updateProjectionMatrix();
      scene.background = new THREE.Color(0x140a22);
      sun.position.set(1.5, 2.5, 3); sun.target.position.set(0, 0, 0); sun.intensity = 1.7; hemi.intensity = 1.1; hemi.color.set(0xc8a8ff); hemi.groundColor.set(0x3a1a6a);
    }
    if (G.twoP && G.W && P2()) render2P(); else renderer.render(scene, camera);
  }
  resize(); applyStyle(); applySettings();
  buildTitle(); show('title');
  requestAnimationFrame(frame);
  window.__SZ = { G, get blob() { return blob; }, get cam() { return cam; }, P1, SPECIES, loadLevel, setForm, save: () => save, withBody, dbg: { splitBlob, finishMerge, start2P, end2P, enterPhoto, exitPhoto, snapPhoto, formAction, grabStart, grabEnd, bossHit, addHeat, spawnBoss, aimProbe: () => { const h = aimProbe(); return { t: h.t, ent: h.ent && h.ent.id, box: !!h.box, ground: !!h.ground, miss: h.miss }; } } };
})();

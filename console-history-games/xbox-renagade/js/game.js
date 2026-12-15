// RENAGADE: the game itself. Player, weapons, zombies, survivors, vehicles,
// the Hollow Titan, checkpoints, saving, menus and the HUD.
'use strict';
const G = { state: 'boot', t: 0, frame: 0, session: false };
const P = {};   // the player (Zach)
let F = {};     // story flags
let renderer, scene, camera, vmScene, vmCam, hemi, sun, flashlight, skyMat, rain, moon;
const lampPool = [], zombies = [], npcs = {}, items = [], checkpoints = [], vehicles = [], particles = [], noises = [];
let spawnState = [], killed = new Set(), collected = new Set(), boss = null, layout = null;
const $ = id => document.getElementById(id);
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);

const SETTINGS = Object.assign({ music: 0.6, sfx: 0.9, sens: 1, invertY: false, display: '480p' }, JSON.parse(localStorage.getItem('renagade_settings') || '{}'));
function saveSettings() { localStorage.setItem('renagade_settings', JSON.stringify(SETTINGS)); applySettings(); }
function applySettings() { AUDIO.setVolumes(SETTINGS.music, SETTINGS.sfx); INPUT.sens = SETTINGS.sens; INPUT.invertY = SETTINGS.invertY; resize(); }

// ===================== weapons =====================
const GUNS = {
  pistol: { name: 'M9 SIDEARM', dmg: 26, mag: 12, rate: 0.17, auto: false, spread: 0.014, aimSpread: 0.004, range: 120, recoil: 0.025, reload: 1.3, pellets: 1, sfx: 'pistol', start: [12, 36], hip: [0.16, -0.17, -0.36], aim: [0, -0.098, -0.3], tip: -0.2, fov: 55 },
  shotgun: { name: 'PUMP SHOTGUN', dmg: 15, mag: 6, rate: 0.85, auto: false, spread: 0.075, aimSpread: 0.05, range: 45, recoil: 0.07, reload: 2.2, pellets: 8, sfx: 'shotgun', start: [6, 12], hip: [0.17, -0.19, -0.34], aim: [0, -0.115, -0.26], tip: -0.84, fov: 55 },
  rifle: { name: 'ASSAULT RIFLE', dmg: 30, mag: 30, rate: 0.1, auto: true, spread: 0.022, aimSpread: 0.006, range: 160, recoil: 0.018, reload: 2.0, pellets: 1, sfx: 'rifle', start: [30, 60], hip: [0.16, -0.18, -0.32], aim: [0, -0.142, -0.24], tip: -0.84, fov: 45 },
};
const ORDER = ['pistol', 'shotgun', 'rifle'];
const ZT = {
  std: { hp: 100, speed: 3.9, anim: 'shamble', ts: 1.25, dmg: 12, reach: 1.45, r: 0.4, h: 1.8, head: 0.85, sight: 30 },
  mini: { hp: 45, speed: 7.2, anim: 'sprint', ts: 1.35, dmg: 7, reach: 1.0, r: 0.28, h: 0.68, head: 0.68, sight: 34 },
  mega: { hp: 450, speed: 3.6, anim: 'shamble', ts: 0.85, dmg: 30, reach: 2.3, r: 0.75, h: 2.6, head: 0.85, sight: 30 },
};

function resetPlayer() {
  Object.assign(P, {
    x: layout.start.x, z: layout.start.z, y: 0, vy: 0, yaw: layout.start.yaw, pitch: 0, health: 100, stamina: 100, winded: false, staminaCD: 0,
    onGround: true, vehicle: null, weapons: {}, mag: {}, reserve: {}, cur: null, medkits: 0, flashlight: false, checkpoint: 0,
    fireCD: 0, reloading: 0, swapT: 0, aimT: 0, recoil: 0, kick: 0, bob: 0, stepT: 0, hurtT: 0, ringCD: 0, shake: 0, dead: false,
  });
}

// ===================== setup =====================
async function boot() {
  renderer = new THREE.WebGLRenderer({ canvas: $('game'), antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.autoClear = false;
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x6e6054, 0.008);
  camera = new THREE.PerspectiveCamera(70, 4 / 3, 0.08, 700); camera.rotation.order = 'YXZ';
  scene.add(camera);
  hemi = new THREE.HemisphereLight(0xc8c0b8, 0x3a3428, 0.8); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xffc890, 0.8); sun.position.set(-60, 80, 40); scene.add(sun); scene.add(sun.target);
  flashlight = new THREE.SpotLight(0xfff4dd, 0, 45, 0.42, 0.45, 1.4); flashlight.position.set(0.2, -0.1, 0); camera.add(flashlight); camera.add(flashlight.target); flashlight.target.position.set(0, -0.3, -10);
  for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xffc880, 0, 22, 1.6); scene.add(l); lampPool.push(l); }
  G.muzzleLight = new THREE.PointLight(0xffc060, 0, 14, 2); scene.add(G.muzzleLight);
  // sky dome: gradient that follows the time of day
  skyMat = new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color(0x6a5a50) }, bot: { value: new THREE.Color(0xb08a60) }, flash: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bot; uniform float flash; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6+0.15,0.0,1.0); vec3 c = mix(bot, top, h); float n = fract(sin(dot(floor(vP.xz*40.0+vP.y*20.0), vec2(12.9898,78.233)))*43758.5453); c *= 0.96 + 0.06*n; gl_FragColor = vec4(c + flash, 1.0); }',
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
  G.sky = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 12), skyMat); scene.add(G.sky);
  moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#dfe6ff', '#8090c0'), color: 0xffffff, fog: false, transparent: true, depthWrite: false }));
  moon.scale.set(40, 40, 1); scene.add(moon);

  setLoading('Building the world...');
  await ACTORS.load();
  await frameWait();
  layout = WORLD.build(scene, ACTORS);
  setLoading('Placing zombies and survivors...');
  await frameWait();
  buildLampsAndFires();
  buildWrecks();
  buildItems();
  buildCheckpoints();
  buildNPCs();
  buildVehicles();
  buildSpecial();
  buildViewmodel();
  buildRain();
  spawnState = layout.spawns.map(s => Object.assign({}, s, { obj: null }));
  resetPlayer();
  G.titleCam = { t: 0 };
  // title screen background: a few zombies shambling down main street
  G.titleZombies = [];
  for (let i = 0; i < 5; i++) {
    const z = new Zombie({ type: 'std', x: rnd(-6, 6), z: -40 - i * 9, id: 'title' + i }, i * 5);
    z.root.visible = true; G.titleZombies.push(z);
  }
  applySettings();
  addEventListener('resize', resize);
  INPUT.onUnlock = () => { if (G.state === 'play' && !INPUT.touch && !INPUT.usingPad) pauseGame(); };
  UI.init();
  $('loading').style.display = 'none';
  $('boot').style.display = 'flex';
  G.state = 'boot';
  requestAnimationFrame(loop);
}
const frameWait = () => new Promise(r => setTimeout(r, 20));
function setLoading(t) { $('loadText').textContent = t; }

function resize() {
  const wide = SETTINGS.display === '720p';
  const w = wide ? 1280 : 640, h = wide ? 720 : 480;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (vmCam) { vmCam.aspect = w / h; vmCam.updateProjectionMatrix(); }
  const scale = Math.min(innerWidth / w, innerHeight / h);
  const st = $('screen').style;
  st.width = (w * scale) + 'px'; st.height = (h * scale) + 'px';
  $('screen').style.setProperty('--u', (h * scale / 480) + 'px');
}

function glowTex(inner, outer) {
  const c = TEX.canvas(64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, inner); g.addColorStop(0.35, outer); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
}
const TEXS = {};
function ptex(kind) {
  if (TEXS[kind]) return TEXS[kind];
  const c = TEX.canvas(64), x = c.getContext('2d');
  if (kind === 'flash') {
    x.translate(32, 32);
    for (let i = 0; i < 7; i++) { x.rotate(Math.PI * 2 / 7); const g = x.createLinearGradient(0, 0, 30, 0); g.addColorStop(0, 'rgba(255,240,180,1)'); g.addColorStop(1, 'rgba(255,140,20,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, -4); x.lineTo(30, 0); x.lineTo(0, 4); x.fill(); }
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 14); g.addColorStop(0, 'rgba(255,255,230,1)'); g.addColorStop(1, 'rgba(255,180,60,0)'); x.fillStyle = g; x.fillRect(-14, -14, 28, 28);
  } else {
    const col = { puff: ['rgba(160,150,140,0.8)', 'rgba(120,110,100,0)'], ichor: ['rgba(30,70,20,1)', 'rgba(20,40,10,0)'], spark: ['rgba(255,230,140,1)', 'rgba(255,120,20,0)'], smoke: ['rgba(50,48,46,0.7)', 'rgba(40,38,36,0)'], fire: ['rgba(255,220,120,1)', 'rgba(255,80,10,0)'], glow: ['rgba(255,255,200,1)', 'rgba(255,200,80,0)'], green: ['rgba(140,255,160,1)', 'rgba(40,200,80,0)'], dust: ['rgba(120,100,80,0.7)', 'rgba(100,80,60,0)'] }[kind];
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; TEXS[kind] = t; return t;
}

// ===================== particles =====================
function puff(kind, x, y, z, opts = {}) {
  let p = particles.find(q => !q.alive && q.kind === kind);
  if (!p) {
    if (particles.length > 260) return;
    const add = ['spark', 'fire', 'glow', 'green', 'flash'].includes(kind);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ptex(kind), transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !add }));
    p = { s, kind }; scene.add(s); particles.push(p);
  }
  p.alive = true; p.t = 0; p.life = opts.life || 0.6; p.size = opts.size || 0.4; p.grow = opts.grow || 1.5;
  p.vx = opts.vx || rnd(-0.5, 0.5); p.vy = opts.vy != null ? opts.vy : rnd(0.2, 1.2); p.vz = opts.vz || rnd(-0.5, 0.5); p.g = opts.g || 0;
  p.s.position.set(x, y, z); p.s.visible = true; p.s.material.opacity = 1; p.s.material.rotation = Math.random() * 6;
}
function updateParticles(dt) {
  for (const p of particles) {
    if (!p.alive) continue;
    p.t += dt;
    if (p.t >= p.life) { p.alive = false; p.s.visible = false; continue; }
    const k = p.t / p.life;
    p.vy -= p.g * dt;
    p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt;
    const sz = p.size * (1 + (p.grow - 1) * k); p.s.scale.set(sz, sz, 1);
    p.s.material.opacity = 1 - k;
  }
}

// ===================== world dressing =====================
function buildLampsAndFires() {
  const headGeo = [];
  for (const l of layout.lights) {
    if (l.broken) continue;
    const g = new THREE.BoxGeometry(0.7, 0.18, 0.35).toNonIndexed(); g.translate(l.x, l.y, l.z); headGeo.push(g);
  }
  G.lampMat = new THREE.MeshBasicMaterial({ color: 0x554433 });
  if (headGeo.length) {
    let n = 0; headGeo.forEach(g => (n += g.attributes.position.count));
    const pos = new Float32Array(n * 3); let o = 0; headGeo.forEach(g => { pos.set(g.attributes.position.array, o); o += g.attributes.position.array.length; });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Mesh(geo, G.lampMat));
  }
  G.lampGlows = [];
  for (const l of layout.lights) {
    if (l.broken) continue;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ptex('glow'), color: 0xffd9a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    s.position.set(l.x, l.y - 0.2, l.z); s.scale.set(3, 3, 1); scene.add(s); l.glow = s; G.lampGlows.push(l);
  }
  // burning barrels + burning wrecks
  const fireSpots = layout.fires.concat(layout.wrecks.filter(w => w.burnt).map(w => ({ x: w.x + 1.5, z: w.z + 1, noBarrel: true })));
  G.fires = fireSpots.map(f => {
    const y = Math.max(0, WORLD.height(f.x, f.z));
    if (!f.noBarrel) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.9, 10), WORLD.M.rust); b.position.set(f.x, y + 0.45, f.z); scene.add(b);
      WORLD.addCollider(f.x, f.z, 0.35, 0.35, 0, 1);
    }
    return { x: f.x, y: y + (f.noBarrel ? 0.6 : 0.95), z: f.z, t: Math.random() * 10 };
  });
}
function buildWrecks() {
  for (const w of layout.wrecks) {
    const m = ACTORS.vehicleModel(w.kind, { rust: w.rust, burnt: w.burnt, broken: true, color: [0x5a4a3a, 0x3a4a5a, 0x5a2a2a, 0x4a4a4a][Math.abs(Math.round(w.x + w.z)) % 4] });
    const g = new THREE.Group(); g.add(m.root);
    const spec = VEHICLES.SPECS[w.kind] || { len: w.kind === 'trailer' ? 12 : w.kind === 'bus' ? 11 : 7, wid: 2.5 };
    const len = w.kind === 'trailer' ? 12 : w.kind === 'bus' ? 11 : spec.len, wid = w.kind === 'trailer' || w.kind === 'bus' ? 2.5 : spec.wid;
    let hgt = w.kind === 'trailer' ? 4 : w.kind === 'bus' ? 3 : w.kind === 'semi' ? 3.5 : 1.6;
    const y = Math.max(0, WORLD.height(w.x, w.z));
    g.position.set(w.x, y, w.z); g.rotation.y = w.ry;
    if (w.flip) { m.root.rotation.z = Math.PI; m.root.position.y = hgt * 0.95; }
    if (w.side) { m.root.rotation.z = Math.PI / 2; m.root.position.set(-hgt * 0.35, wid * 0.5, 0); hgt = wid; }
    m.wheels.forEach((wh, i) => { if (w.burnt && i % 2) wh.visible = false; });
    scene.add(g);
    WORLD.addCollider(w.x, w.z, wid / 2, len / 2, w.ry, y + hgt);
  }
}
function itemMesh(type) {
  const g = new THREE.Group();
  if (GUNS[type]) { const gun = ACTORS.gunModel(type); gun.scale.setScalar(1.6); gun.rotation.set(0, Math.PI / 2, 0.2); g.add(gun); }
  else if (type === 'ammo') { const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.34, 0.4), WORLD.M.crate); m.position.y = 0.17; g.add(m); }
  else if (type === 'medkit') { const m = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.16), WORLD.M.medkit); m.position.y = 0.17; g.add(m); }
  else if (type === 'keys') {
    const gold = new THREE.MeshPhongMaterial({ color: 0xd8b040, shininess: 90, specular: 0xffffff });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 16), gold); g.add(ring);
    for (const a of [0.4, -0.5]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.1, 0.006), gold); k.position.set(Math.sin(a) * 0.08, -0.07, 0); k.rotation.z = a; g.add(k); }
    const tag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 0.01), new THREE.MeshPhongMaterial({ color: 0xaa2222 })); tag.position.set(0, 0.06, 0); g.add(tag);
    g.scale.setScalar(1.8);
  }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: ptex(GUNS[type] || type === 'keys' ? 'glow' : 'green'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 }));
  glow.scale.set(1.1, 1.1, 1); glow.position.y = 0.2; g.add(glow);
  return g;
}
function buildItems() {
  for (const d of layout.items) {
    const m = itemMesh(d.type);
    const y = d.y != null ? d.y : Math.max(0, WORLD.height(d.x, d.z)) + 0.12;
    m.position.set(d.x, y, d.z); scene.add(m);
    items.push({ ...d, mesh: m, baseY: y, respawn: d.type === 'ammo' && d.id.startsWith('plaza') ? 25 : 0, timer: 0 });
  }
}
function buildCheckpoints() {
  for (const c of layout.checkpoints) {
    const y = Math.max(0, WORLD.height(c.x, c.z));
    const g = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 6), WORLD.M.metal); post.position.y = 0.6; g.add(post);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 30, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0x40ff70, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    beam.position.y = 15; g.add(beam);
    const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: ptex('green'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); flare.scale.set(1.4, 1.4, 1); flare.position.y = 1.3; g.add(flare);
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.34, 0.4), WORLD.M.crate); crate.position.set(0.7, 0.17, 0.3); g.add(crate);
    g.position.set(c.x, y, c.z); scene.add(g);
    checkpoints.push({ ...c, mesh: g, beam, crate, supplies: true });
  }
}
function buildNPCs() {
  for (const d of layout.npcs) {
    const p = ACTORS.makePerson(d.id);
    p.root.position.set(d.x, Math.max(0, WORLD.height(d.x, d.z)), d.z); p.root.rotation.y = d.ry || 0;
    scene.add(p.root);
    p.anim.play(p.gun ? 'gunidle' : 'idle', 0);
    npcs[d.id] = { ...d, ...p, x: d.x, z: d.z, home: { x: d.x, z: d.z, ry: d.ry }, follow: false, shootCD: 1, flashT: 0 };
    WORLD.addCollider(d.x, d.z, 0.3, 0.3, 0, 1.8, -2, 'npc:' + d.id).npc = d.id;
  }
  for (const id in npcs) if (npcs[id].gun) {
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: ptex('flash'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    f.scale.set(0.5, 0.5, 1); f.visible = false; npcs[id].root.add(f); npcs[id].flash = f;
  }
}
function buildVehicles() {
  for (const d of layout.vehicles) vehicles.push(new VEHICLES.Vehicle(d, scene));
  // a driver model shown on the motorcycle / four-wheeler / when you look at cars from outside
  G.rider = ACTORS.makePerson('zach'); G.rider.root.visible = false; scene.add(G.rider.root); G.rider.anim.play('sit', 0);
  G.headL = new THREE.SpotLight(0xfff0d0, 0, 60, 0.5, 0.5, 1.2); scene.add(G.headL); scene.add(G.headL.target);
}
function buildSpecial() {
  // the barricade on the river bridge (separate pieces so it can be smashed apart)
  const bz = layout.barricade.z;
  G.barricadePieces = [];
  const add = (mesh, x, y, z, ry) => { mesh.position.set(x, y, z); mesh.rotation.y = ry; scene.add(mesh); G.barricadePieces.push({ mesh, vx: 0, vy: 0, vz: 0, spin: 0 }); };
  for (let i = 0; i < 4; i++) add(new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.0, 0.8), WORLD.M.concrete), -4.8 + i * 3.2, 0.5, bz + 1.2, rnd(-0.1, 0.1));
  const c1 = ACTORS.vehicleModel('car', { rust: true }).root, c2 = ACTORS.vehicleModel('car', { burnt: true }).root;
  add(c1, -3, 0, bz - 0.8, 1.45); add(c2, 3.2, 0, bz - 0.6, -1.6);
  const tl = ACTORS.vehicleModel('suv', { rust: true }).root; tl.rotation.z = Math.PI; add(tl, 0, 0, bz - 3, 0.2); tl.position.y = 1.9; tl.rotation.z = Math.PI;
  const sgn = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.5), new THREE.MeshPhongMaterial({ map: TEX.make('sign', { text: 'NO ENTRY\nQUARANTINE', bg: '#8a1a1a', size: 56, bump: false }, 512).map, side: THREE.DoubleSide }));
  add(sgn, 0, 1.8, bz + 1.7, 0);
  // the Old Hall door
  G.hallDoor = new THREE.Mesh(new THREE.BoxGeometry(4.6, 5.9, 0.25), WORLD.M.wood); G.hallDoor.position.set(0, 2.95, WORLD.hallDoorMeshZ); scene.add(G.hallDoor);
  // plaza gate rubble (drops in when the boss fight starts)
  G.gate = new THREE.Group();
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(rnd(1.5, 3), rnd(1, 2.5), rnd(1.5, 2.5)), i % 2 ? WORLD.M.concrete : WORLD.M.brick); b.position.set(-7 + i * 1.75, rnd(0.6, 1.2), rnd(-1, 1)); b.rotation.set(rnd(-0.3, 0.3), rnd(0, 3), rnd(-0.3, 0.3)); G.gate.add(b); }
  G.gate.position.set(layout.plazaGate.x, -6, layout.plazaGate.z); scene.add(G.gate);
  G.gateCollider = WORLD.addCollider(0, layout.plazaGate.z, 8.5, 1.5, 0, 4, -3, 'gate'); G.gateCollider.on = false;
  // smoke columns over the ruins
  G.smoke = [[-30, -150], [60, -455], [10, -940], [-40, -1300], [50, -1500], [-20, -1700]].map(([x, z]) => ({ x, z, t: Math.random() * 5 }));
}

// ===================== first-person viewmodel =====================
function buildViewmodel() {
  vmScene = new THREE.Scene();
  vmCam = new THREE.PerspectiveCamera(55, 4 / 3, 0.01, 10);
  G.vmHemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8); vmScene.add(G.vmHemi);
  G.vmSun = new THREE.DirectionalLight(0xffffff, 0.7); G.vmSun.position.set(1, 2, 1); vmScene.add(G.vmSun);
  G.vmFlash = new THREE.PointLight(0xffc060, 0, 3); vmScene.add(G.vmFlash);
  const sleeve = new THREE.MeshPhongMaterial({ color: 0x2c2724, shininess: 6 });
  const cuff = new THREE.MeshPhongMaterial({ color: 0x1c1a18, shininess: 4 });
  const skin = new THREE.MeshPhongMaterial({ color: new THREE.Color(214 / 255, 170 / 255, 140 / 255).convertSRGBToLinear(), shininess: 14 });
  const limb = (a, b, r, mat) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), len = va.distanceTo(vb);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, len, 10), mat);
    m.position.copy(va).add(vb).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
    return m;
  };
  const hand = (p, rot) => { const h = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.05, 4, 8), skin); h.position.set(...p); h.rotation.set(...rot); return h; };
  G.vm = {};
  for (const k of ORDER) {
    const W = new THREE.Group();
    const gun = ACTORS.gunModel(k); gun.rotation.y = Math.PI; W.add(gun);
    let rh = [0, -0.035, 0.01], lh;
    if (k === 'pistol') lh = [-0.012, -0.05, 0.0]; else lh = [0, -0.005, -0.38];
    W.add(hand(rh, [0.3, 0, 0])); W.add(hand(lh, k === 'pistol' ? [0.2, 0, 0.5] : [1.4, 0, 0]));
    W.add(limb([rh[0] + 0.01, rh[1] - 0.03, rh[2] + 0.05], [0.14, -0.3, 0.42], 0.045, sleeve));
    W.add(limb([rh[0] + 0.005, rh[1] - 0.02, rh[2] + 0.03], [rh[0] + 0.02, rh[1] - 0.05, rh[2] + 0.1], 0.047, cuff));
    const le = k === 'pistol' ? [-0.2, -0.32, 0.38] : [-0.2, -0.34, 0.0];
    W.add(limb([lh[0] - 0.01, lh[1] - 0.03, lh[2] + 0.04], le, 0.045, sleeve));
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: ptex('flash'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    flash.position.set(0, 0.065, GUNS[k].tip); flash.scale.set(0.22, 0.22, 1); flash.visible = false; W.add(flash);
    W.visible = false; vmScene.add(W);
    G.vm[k] = { W, flash };
  }
}
function buildRain() {
  const n = 1800, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = rnd(-30, 30); pos[i * 3 + 1] = rnd(0, 25); pos[i * 3 + 2] = rnd(-30, 30); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  rain = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x8890a0, size: 0.08, transparent: true, opacity: 0.55, depthWrite: false }));
  rain.visible = false; rain.frustumCulled = false; scene.add(rain);
}

// ===================== zombies =====================
class Zombie {
  constructor(sp, lookId) {
    this.sp = sp; this.type = sp.type; this.T = ZT[sp.type];
    const m = ACTORS.makeZombie(sp.type, lookId != null ? lookId : Math.abs(hash(sp.id)) % ACTORS.ZOMBIE_LOOKS);
    Object.assign(this, m);
    this.x = sp.x; this.z = sp.z; this.y = Math.max(-0.2, WORLD.height(sp.x, sp.z)); this.yaw = Math.random() * 6.28;
    this.hp = this.T.hp; this.state = 'idle'; this.alert = false; this.t = 0; this.attackCD = rnd(0.2, 1); this.groanCD = rnd(2, 8);
    this.wander = null; this.vx = 0; this.vz = 0; this.vy = 0; this.deadT = 0; this.hitT = 0;
    this.anim.play('zidle', 0, rnd(0.8, 1.2));
    this.anim.mixer.setTime(Math.random() * 2);
    scene.add(this.root);
    this.sync();
  }
  get alive() { return this.state !== 'dead' && this.state !== 'dying'; }
  sync() { this.root.position.set(this.x, this.y, this.z); this.root.rotation.y = this.yaw; }
  damage(d, from, knock) {
    if (!this.alive) return;
    this.hp -= d; this.alert = true; this.hitT = 0.12;
    AUDIO.play('hitFlesh', { x: this.x, y: this.y + 1, z: this.z });
    if (this.hp <= 0) return this.die(knock);
    if (d >= 40 && this.type !== 'mega' && this.state !== 'attack') { this.state = 'stagger'; this.t = 0; this.anim.play('hit', 0.08, 1, true); }
  }
  die(knock) {
    this.state = 'dying'; this.t = 0;
    this.anim.play('die', 0.1, this.type === 'mini' ? 1.3 : 1, true);
    if (knock) { this.vx = knock.x; this.vz = knock.z; this.vy = knock.y || 0; }
    AUDIO.play('zDie', { x: this.x, y: this.y + 1, z: this.z });
    killed.add(this.sp.id);
    G.kills = (G.kills || 0) + 1;
    if (this.onDie) this.onDie();
  }
  update(dt, near) {
    const T = this.T;
    if (this.state === 'dying' || this.state === 'dead') {
      this.t += dt;
      if (this.vx || this.vz || this.vy) {
        this.x += this.vx * dt; this.z += this.vz * dt; this.y += this.vy * dt; this.vy -= 20 * dt;
        const g = WORLD.height(this.x, this.z); if (this.y < g) { this.y = g; this.vy = 0; this.vx *= 0.5; this.vz *= 0.5; if (Math.abs(this.vx) < 0.3) this.vx = this.vz = 0; }
        WORLD.collide(this, T.r, this.y, T.h);
      }
      if (this.t > 1.2) this.state = 'dead';
      if (this.t > 20) this.root.position.y -= dt * 0.3;
      if (near) this.anim.update(dt);
      this.root.position.set(this.x, this.root.position.y && this.t > 20 ? this.root.position.y : this.y, this.z);
      return this.t > 24;
    }
    // what is it chasing? the player (or the vehicle they're in), else a survivor nearby
    const tx = P.vehicle ? P.vehicle.x : P.x, tz = P.vehicle ? P.vehicle.z : P.z;
    const dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz);
    const night = G.tod ? G.tod.night : 0;
    const sight = T.sight * (1 - night * 0.35) + (P.flashlight ? 8 : 0);
    if (!this.alert && !P.dead && (d < sight || (d < 6))) this.alert = true;
    for (const n of noises) if (dist2(n.x, n.z, this.x, this.z) < n.r) this.alert = true;
    if (this.alert && d > 90) this.alert = false;
    if (P.dead || G.state === 'ending') this.alert = false;
    this.attackCD -= dt; this.hitT -= dt;
    let mx = 0, mz = 0, spd = 0;
    if (this.state === 'stagger') { this.t += dt; if (this.t > 0.45) this.state = 'idle'; }
    else if (this.state === 'attack') {
      this.t += dt;
      this.yaw = lerpAngle(this.yaw, Math.atan2(dx, dz), dt * 8);
      if (!this.hitDone && this.t > 0.36 / T.ts * 1.2) {
        this.hitDone = true;
        if (d < T.reach + 0.6 && !P.dead) hurtPlayer(P.vehicle ? T.dmg * 0.5 : T.dmg, this);
      }
      if (this.t > 0.8) { this.state = 'chase'; this.attackCD = rnd(0.6, 1.1); }
    } else if (this.alert) {
      this.state = 'chase';
      const reach = T.reach + (P.vehicle ? P.vehicle.spec.wid * 0.5 : 0);
      if (d < reach && this.attackCD <= 0 && (!P.vehicle || Math.abs(P.vehicle.speed) < 6)) {
        this.state = 'attack'; this.t = 0; this.hitDone = false; this.anim.play('attack', 0.1, T.ts, true);
        AUDIO.play('zAttack', { x: this.x, y: this.y + 1, z: this.z });
      } else if (d > reach * 0.8) { mx = dx / d; mz = dz / d; spd = T.speed; }
    } else {
      // wander around slowly
      this.t -= dt;
      if (!this.wander || this.t < 0) { this.t = rnd(3, 8); this.wander = Math.random() < 0.5 ? null : { x: this.sp.x + rnd(-6, 6), z: this.sp.z + rnd(-6, 6) }; }
      if (this.wander) { const wx = this.wander.x - this.x, wz = this.wander.z - this.z, wd = Math.hypot(wx, wz); if (wd > 0.5) { mx = wx / wd; mz = wz / wd; spd = 0.9; } else this.wander = null; }
    }
    if (spd > 0) {
      // keep a little space from other zombies
      for (const o of near ? zombies : []) {
        if (o === this || !o.alive) continue;
        const ox = this.x - o.x, oz = this.z - o.z, od = ox * ox + oz * oz, rr = (T.r + o.T.r) * 1.3;
        if (od < rr * rr && od > 1e-4) { const k = (rr - Math.sqrt(od)) / rr; mx += ox * k * 2; mz += oz * k * 2; }
      }
      const ml = Math.hypot(mx, mz) || 1;
      const surf = WORLD.surface(this.x, this.z) === 'rubble' ? 0.8 : 1;
      this.x += mx / ml * spd * dt * surf; this.z += mz / ml * spd * dt * surf;
      const hit = WORLD.collide(this, T.r, this.y, T.h);
      if (hit && this.state === 'chase') { // slide around obstacles: nudge sideways
        this.x += -hit.nz * spd * dt * 0.8 * (this.side || (this.side = Math.random() < 0.5 ? 1 : -1));
        this.z += hit.nx * spd * dt * 0.8 * this.side;
      }
      this.yaw = lerpAngle(this.yaw, Math.atan2(mx, mz), dt * 6);
      if (this.state === 'chase') this.anim.play(T.anim, 0.25, T.ts * (this.type === 'mini' ? 1 : spd / T.speed));
      else this.anim.play('shamble', 0.4, 0.55);
    } else if (this.state === 'idle' || (this.state === 'chase' && this.attackCD > 0)) this.anim.play('zidle', 0.3);
    this.y = Math.max(-0.3, WORLD.height(this.x, this.z));
    // groans
    this.groanCD -= dt;
    if (this.groanCD < 0 && d < 45) { this.groanCD = rnd(4, 11); AUDIO.play(this.type === 'mini' ? 'screech' : 'groan', { x: this.x, y: this.y + 1.5, z: this.z }, this.type === 'mega' ? 0.6 : this.type === 'mini' ? 1.6 : 1); }
    if (near || G.frame % 4 === 0) this.anim.update(near ? dt : dt * 4);
    this.sync();
    if (this.hitT > 0) { this.root.position.x += rnd(-0.03, 0.03); }
    return false;
  }
}
function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }
function lerpAngle(a, b, t) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * Math.min(1, t); }

function manageZombies(dt) {
  const px = P.vehicle ? P.vehicle.x : P.x, pz = P.vehicle ? P.vehicle.z : P.z;
  if (G.frame % 15 === 0) {
    for (const s of spawnState) {
      if (killed.has(s.id)) continue;
      const d = dist2(px, pz, s.x, s.z);
      if (!s.obj && d < 85) { s.obj = new Zombie(s); zombies.push(s.obj); }
      else if (s.obj && d > 150 && !s.obj.alert && s.obj.alive) { removeZombie(s.obj); s.obj = null; }
    }
    // extra wanderers in the dark
    if (G.tod.night > 0.7 && !P.dead) {
      const extras = zombies.filter(z => z.sp.extra && z.alive).length;
      if (extras < 6 && Math.random() < 0.25) {
        const a = Math.random() * 6.28, r = rnd(45, 65), x = clamp(px + Math.cos(a) * r, -90, 90), z = pz + Math.sin(a) * r;
        if (!WORLD.near(x, z, 2).size && Math.abs(WORLD.height(x, z)) < 3 && !(z < WORLD.RIVER.z0 + 6 && z > WORLD.RIVER.z1 - 6) && !(z < WORLD.CREEK.z0 + 6 && z > WORLD.CREEK.z1 - 6)) {
          const sp = { type: Math.random() < 0.3 ? 'mini' : 'std', x, z, id: 'x' + G.frame + '_' + Math.random().toString(36).slice(2, 6), extra: true };
          const zz = new Zombie(sp); zz.alert = Math.random() < 0.5; zombies.push(zz); sp.obj = zz;
        }
      }
    }
  }
  let chasing = 0;
  for (let i = zombies.length - 1; i >= 0; i--) {
    const z = zombies[i];
    const d = dist2(px, pz, z.x, z.z);
    if (z.sp.extra && d > 120 && z.alive) { removeZombie(z); continue; }
    const remove = z.update(dt, d < 60);
    if (z.alive && z.alert && d < 35) chasing++;
    z.root.visible = d < 140;
    if (remove) { removeZombie(z); const s = spawnState.find(q => q.obj === z); if (s) s.obj = null; }
  }
  G.chasing = chasing;
  for (let i = noises.length - 1; i >= 0; i--) { noises[i].t -= dt; if (noises[i].t <= 0) noises.splice(i, 1); }
}
function removeZombie(z) {
  scene.remove(z.root);
  z.anim.mixer.stopAllAction();
  const i = zombies.indexOf(z); if (i >= 0) zombies.splice(i, 1);
}
function clearZombies() { for (const z of [...zombies]) removeZombie(z); for (const s of spawnState) s.obj = null; }

// ===================== the Hollow Titan =====================
class Boss {
  constructor() {
    const m = ACTORS.makeZombie('boss', 7);
    Object.assign(this, m);
    this.x = layout.bossSpawn.x; this.z = layout.bossSpawn.z; this.y = 0; this.yaw = 0;
    this.hpMax = 3500; this.hp = this.hpMax; this.state = 'intro'; this.t = 0; this.cd = 3; this.summons = [0.66, 0.33];
    this.r = 1.7; this.h = 7.4; this.head = 0.83;
    scene.add(this.root); this.sync();
    this.anim.play('roar', 0, 0.7, true);
    AUDIO.play('roar', { x: this.x, y: 5, z: this.z });
    P.shake = 1.2;
  }
  get alive() { return this.state !== 'dead' && this.state !== 'dying'; }
  sync() { this.root.position.set(this.x, this.y, this.z); this.root.rotation.y = this.yaw; }
  damage(d, from, knock, head) {
    if (!this.alive || this.state === 'intro') return;
    if (this.state === 'stunned') d *= 1.5;
    this.hp -= d;
    AUDIO.play('hitFlesh', { x: this.x, y: 4, z: this.z });
    for (const s of this.summons) if (this.hp / this.hpMax < s) { this.summons = this.summons.filter(q => q !== s); this.summon(); }
    if (this.hp <= 0) {
      this.hp = 0; this.state = 'dying'; this.t = 0; this.anim.play('die', 0.2, 0.6, true);
      AUDIO.play('roar', { x: this.x, y: 4, z: this.z }); P.shake = 1.5;
      F.bossDead = true; AUDIO.setMood('explore');
      UI.toast('THE HOLLOW TITAN IS DEAD', 4);
      setTimeout(() => UI.toast('Find Sarah in the Old Hall', 4), 4200);
      G.gateCollider.on = false; G.gate.position.y = -6;
      G.hallDoorGlow = true;
    }
  }
  summon() {
    AUDIO.play('roar', { x: this.x, y: 4, z: this.z }); this.state = 'roar'; this.t = 0; this.anim.play('roar', 0.2, 1, true);
    for (let i = 0; i < 4; i++) {
      const sp = { type: 'mini', x: this.x + rnd(-10, 10), z: this.z + rnd(-6, 6), id: 'bm' + Math.random().toString(36).slice(2, 7), extra: true, boss: true };
      const z = new Zombie(sp); z.alert = true; zombies.push(z);
    }
  }
  update(dt) {
    this.t += dt; this.cd -= dt;
    const tx = P.vehicle ? P.vehicle.x : P.x, tz = P.vehicle ? P.vehicle.z : P.z;
    const dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz);
    const face = (k = 4) => { this.yaw = lerpAngle(this.yaw, Math.atan2(dx, dz), dt * k); };
    switch (this.state) {
      case 'intro': if (this.t > 2.8) { this.state = 'chase'; this.t = 0; } break;
      case 'roar': if (this.t > 1.6) { this.state = 'chase'; this.t = 0; } break;
      case 'chase': {
        face(3);
        if (d < 6.5 && this.cd < 1.5) { this.state = 'swipe'; this.t = 0; this.hit = false; this.anim.play('attack', 0.15, 0.75, true); AUDIO.play('zAttack', { x: this.x, y: 4, z: this.z }); break; }
        if (d < 10 && this.cd <= 0) { this.state = 'slam'; this.t = 0; this.hit = false; this.anim.play('slam', 0.15, 0.75, true); break; }
        if (d > 16 && this.cd <= 0) { this.state = 'windup'; this.t = 0; this.anim.play('roar', 0.2, 1.4, true); AUDIO.play('roar', { x: this.x, y: 4, z: this.z }); break; }
        const sp = 3.4;
        this.x += dx / d * sp * dt; this.z += dz / d * sp * dt;
        WORLD.collide(this, this.r, 0, this.h);
        this.anim.play('shamble', 0.3, 0.65);
        if (G.frame % 40 === 0) { P.shake = Math.max(P.shake, 0.15); }
        break;
      }
      case 'swipe':
        face(5);
        if (!this.hit && this.t > 0.55) { this.hit = true; if (d < 7.5) hurtPlayer(25, this); }
        if (this.t > 1.2) { this.state = 'chase'; this.cd = 2.2; }
        break;
      case 'slam':
        if (!this.hit && this.t > 0.95) {
          this.hit = true; AUDIO.play('slam', { x: this.x, y: 1, z: this.z }); P.shake = 1;
          for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28; puff('dust', this.x + Math.cos(a) * 3, 0.4, this.z + Math.sin(a) * 3, { vx: Math.cos(a) * 9, vz: Math.sin(a) * 9, vy: 0.5, size: 1.5, grow: 3, life: 0.9 }); }
          if (d < 9 && (P.vehicle || P.y - WORLD.height(P.x, P.z) < 0.4)) hurtPlayer(35, this);
        }
        if (this.t > 1.5) { this.state = 'chase'; this.cd = 3; }
        break;
      case 'windup':
        face(6);
        if (this.t > 1.1) { this.state = 'charge'; this.t = 0; this.cx = Math.sin(this.yaw); this.cz = Math.cos(this.yaw); this.anim.play('sprint', 0.15, 0.9); }
        break;
      case 'charge': {
        const sp = 14;
        this.x += this.cx * sp * dt; this.z += this.cz * sp * dt;
        this.x = clamp(this.x, -52, 52); this.z = clamp(this.z, WORLD.plaza.z1 + 2, WORLD.plaza.z0 - 2);
        const hit = WORLD.collide(this, this.r, 0, this.h);
        if (G.frame % 6 === 0) { P.shake = Math.max(P.shake, 0.4); puff('dust', this.x, 0.3, this.z, { size: 1.2, grow: 2 }); }
        if (d < 3.8 && !this.hit) { this.hit = true; hurtPlayer(40, this); const k = 8; if (!P.vehicle) { P.kx = this.cx * k; P.kz = this.cz * k; } }
        const wall = hit || Math.abs(this.x) >= 52 || this.z <= WORLD.plaza.z1 + 2 || this.z >= WORLD.plaza.z0 - 2;
        if (wall) { this.state = 'stunned'; this.t = 0; this.anim.play('hit', 0.1, 0.5, true); AUDIO.play('crash', { x: this.x, y: 2, z: this.z }, 1.2); P.shake = 1; UI.toast('It\'s stunned! Hit it hard!', 2); }
        else if (this.t > 2.6) { this.state = 'chase'; this.cd = 2; this.hit = false; }
        break;
      }
      case 'stunned':
        if (this.t > 0.7 && this.anim.curName !== 'zidle') this.anim.play('zidle', 0.3, 0.5);
        if (this.t > 3.5) { this.state = 'chase'; this.cd = 1.5; this.hit = false; }
        break;
      case 'dying':
        if (this.t > 2 && this.t < 2.1) { AUDIO.play('slam', { x: this.x, y: 1, z: this.z }); P.shake = 1.2; }
        if (this.t > 2.5) this.state = 'dead';
        break;
    }
    this.anim.update(dt);
    this.sync();
    // stomping on survivors' feet is not allowed: keep companions away
  }
}
function startBoss() {
  if (F.bossStarted || F.bossDead) return;
  F.bossStarted = true;
  G.gateCollider.on = true; G.gateDrop = 1;
  boss = new Boss();
  AUDIO.setMood('boss');
  UI.bossCard();
  for (let i = 0; i < 3; i++) { const sp = { type: 'mini', x: rnd(-20, 20), z: -1720 + rnd(-5, 5), id: 'bi' + i, extra: true, boss: true }; const z = new Zombie(sp); z.alert = true; zombies.push(z); }
}
function resetBoss() {
  if (boss) { scene.remove(boss.root); boss = null; }
  F.bossStarted = false;
  G.gateCollider.on = false; G.gate.position.y = -6;
  for (const z of [...zombies]) if (z.sp.boss) removeZombie(z);
}

// ===================== player =====================
function hurtPlayer(d, src) {
  if (P.dead || G.state !== 'play' || G.god) return;
  P.health -= d; P.hurtT = 1; P.shake = Math.max(P.shake, 0.35);
  if (P.ringCD <= 0) { AUDIO.play('hurt'); P.ringCD = 1.2; }
  if (src) { const a = Math.atan2(src.x - P.x, src.z - P.z); UI.hitDir(a - (P.yaw + Math.PI)); }
  if (P.health <= 0) { P.health = 0; die(); }
}
function die() {
  P.dead = true; G.state = 'dead';
  AUDIO.setMood('none'); AUDIO.engine(false);
  INPUT.unlock();
  setTimeout(() => UI.show('dead'), 700);
}
function respawn() {
  const c = checkpoints.find(q => q.id === P.checkpoint) || checkpoints[0];
  if (P.vehicle) exitVehicle(true);
  P.x = c.x + 1.5; P.z = c.z; P.y = Math.max(0, WORLD.height(P.x, P.z)); P.vy = 0;
  P.health = 100; P.stamina = 100; P.dead = false; P.medkits = 0;
  // supplies are lost: no spare ammo, an empty gun except one pistol clip
  for (const k of ORDER) { if (P.weapons[k]) { P.reserve[k] = 0; P.mag[k] = k === 'pistol' ? GUNS.pistol.mag : 0; } }
  if (!P.weapons.pistol && P.cur) P.mag[P.cur] = GUNS[P.cur].mag;
  for (const ch of checkpoints) ch.supplies = true;
  if (F.bossStarted && !F.bossDead) resetBoss();
  // push zombies away from the checkpoint
  for (const z of zombies) if (z.alive && dist2(z.x, z.z, P.x, P.z) < 20) { const a = Math.atan2(z.x - P.x, z.z - P.z); z.x = P.x + Math.sin(a) * 24; z.z = P.z + Math.cos(a) * 24; z.alert = false; }
  for (const id in npcs) if (npcs[id].follow) placeNear(npcs[id], P.x, P.z);
  G.state = 'play'; UI.hide('dead'); UI.toast('Back at checkpoint: ' + c.name + '. Your supplies are gone.', 3.5);
  INPUT.lock();
}
function give(type, silent) {
  if (GUNS[type]) {
    const first = !P.weapons[type];
    P.weapons[type] = true;
    if (first) { P.mag[type] = GUNS[type].start[0]; P.reserve[type] = (P.reserve[type] || 0) + GUNS[type].start[1]; switchTo(type); }
    else P.reserve[type] += GUNS[type].mag;
    if (!silent) UI.toast((first ? 'Picked up ' : 'Ammo: ') + GUNS[type].name, 2);
  } else if (type === 'ammo') {
    const got = [];
    for (const k of ORDER) if (P.weapons[k]) { const n = { pistol: 24, shotgun: 8, rifle: 45 }[k]; P.reserve[k] += n; got.push('+' + n + ' ' + k); }
    if (!got.length) { P.reserve.pistol = (P.reserve.pistol || 0) + 24; got.push('+24 pistol'); }
    if (!silent) UI.toast('Ammo  ' + got.join('   '), 2);
  } else if (type === 'medkit') {
    if (P.health < 100 && P.medkits === 0) { P.health = 100; AUDIO.play('heal'); if (!silent) UI.toast('Med kit used: health restored', 2); }
    else { P.medkits = Math.min(5, P.medkits + 1); if (!silent) UI.toast('Med kit (' + P.medkits + ')  -  press H to use', 2.2); }
  } else if (type === 'keys') { F.keys = true; if (!silent) UI.toast('Semi truck keys', 2); }
  if (!silent) AUDIO.play('pickup');
}
function switchTo(k) {
  if (!P.weapons[k] || P.cur === k && P.swapT <= 0) return;
  P.cur = k; P.swapT = 0.4; P.reloading = 0; AUDIO.play('swap');
}
function useMedkit() {
  if (P.medkits > 0 && P.health < 100) { P.medkits--; P.health = 100; AUDIO.play('heal'); UI.toast('Health restored', 1.5); }
  else if (P.medkits === 0) UI.toast('No med kits', 1.2);
}
function reload() {
  const g = GUNS[P.cur]; if (!g || P.reloading > 0 || P.mag[P.cur] >= g.mag || P.reserve[P.cur] <= 0) return;
  P.reloading = g.reload; P.reloadTotal = g.reload; AUDIO.play('reload', P.cur);
}
function fire() {
  const k = P.cur, g = GUNS[k];
  if (!g || P.reloading > 0 || P.swapT > 0 || P.fireCD > 0) return;
  if (P.mag[k] <= 0) { AUDIO.play('empty'); P.fireCD = 0.25; if (P.reserve[k] > 0) reload(); return; }
  P.mag[k]--; P.fireCD = g.rate;
  AUDIO.play(g.sfx);
  if (k === 'shotgun') setTimeout(() => AUDIO.play('pump'), 250);
  noises.push({ x: P.x, z: P.z, r: 55, t: 0.3 });
  P.kick = 1; P.recoil += g.recoil * (P.aimT > 0.5 ? 0.6 : 1);
  G.vm[k].flash.visible = true; G.vm[k].flash.material.rotation = Math.random() * 6; G.flashT = 0.05;
  G.muzzleLight.intensity = 2.5; G.muzzleLight.position.copy(camera.position);
  const spread = g.spread + (g.aimSpread - g.spread) * P.aimT + (P.moving ? 0.01 : 0);
  camera.getWorldDirection(tmpV);
  const o = camera.position.clone();
  for (let i = 0; i < g.pellets; i++) {
    const d = tmpV.clone();
    d.x += rnd(-spread, spread); d.y += rnd(-spread, spread); d.z += rnd(-spread, spread); d.normalize();
    shoot(o, d, g.dmg, g.range);
  }
}
function shoot(o, d, dmg, range) {
  let best = WORLD.rayHit(o, d, range), target = null, head = false, hitY = 0;
  const test = (t, x, z, y, r, h, hf) => {
    // ray vs upright cylinder
    const ox = o.x - x, oz = o.z - z, a = d.x * d.x + d.z * d.z, b = 2 * (ox * d.x + oz * d.z), c = ox * ox + oz * oz - r * r;
    const disc = b * b - 4 * a * c; if (disc < 0) return;
    const s = (-b - Math.sqrt(disc)) / (2 * a); if (s < 0 || s > best) return;
    const yy = o.y + d.y * s; if (yy < y || yy > y + h) return;
    best = s; target = t; head = yy > y + h * hf; hitY = yy;
  };
  for (const z of zombies) if (z.alive) test(z, z.x, z.z, z.y, z.T.r, z.T.h, z.T.head);
  if (boss && boss.alive) test(boss, boss.x, boss.z, boss.y, boss.r, boss.h, boss.head);
  const hx = o.x + d.x * best, hy = o.y + d.y * best, hz = o.z + d.z * best;
  if (target) {
    const mult = head ? 2.2 : 1;
    target.damage(dmg * mult, 'player', { x: d.x * 3, z: d.z * 3, y: 1.5 }, head);
    for (let i = 0; i < 4; i++) puff('ichor', hx, hy, hz, { vx: d.x * 2 + rnd(-1, 1), vy: rnd(0, 2), vz: d.z * 2 + rnd(-1, 1), g: 6, size: 0.18, grow: 1.5, life: 0.5 });
    UI.hitmark(head);
  } else if (best < range) {
    puff('puff', hx - d.x * 0.1, hy, hz - d.z * 0.1, { size: 0.25, grow: 3, life: 0.6, vy: 0.4 });
    puff('spark', hx - d.x * 0.1, hy, hz - d.z * 0.1, { size: 0.12, life: 0.12 });
  }
}

function updatePlayer(dt, s) {
  if (P.vehicle) return updateDriving(dt, s);
  // look
  P.yaw -= s.lookX * (1 - P.aimT * 0.4); P.pitch -= s.lookY * (1 - P.aimT * 0.4);
  P.pitch = clamp(P.pitch, -1.45, 1.45);
  // move
  const want = s.sprint && s.my > 0 && !P.winded && P.aimT < 0.3;
  let mx = s.mx, my = s.my; const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
  P.moving = ml > 0.1;
  const sprinting = want && P.moving && P.stamina > 0;
  if (sprinting) { P.stamina -= 22 * dt; P.staminaCD = 0.8; if (P.stamina <= 0) { P.stamina = 0; P.winded = true; } }
  else { P.staminaCD -= dt; if (P.staminaCD <= 0) P.stamina = Math.min(100, P.stamina + 16 * dt); if (P.stamina > 30) P.winded = false; }
  const surf = WORLD.surface(P.x, P.z);
  const speed = (sprinting ? 7.5 : 4.2) * (P.aimT > 0.5 ? 0.6 : 1) * (surf === 'rubble' ? 0.75 : 1);
  const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
  P.x += (fx * my + rx * mx) * speed * dt; P.z += (fz * my + rz * mx) * speed * dt;
  if (P.kx) { P.x += P.kx * dt; P.z += P.kz * dt; P.kx *= 0.9; P.kz *= 0.9; if (Math.abs(P.kx) < 0.1) P.kx = P.kz = 0; }
  P.x = clamp(P.x, -WORLD.LIMIT_X, WORLD.LIMIT_X);
  WORLD.collide(P, 0.35, P.y, 1.75);
  for (const v of vehicles) { const dx = P.x - v.x, dz = P.z - v.z; const c = Math.cos(v.yaw), sn = Math.sin(v.yaw); const lx = dx * c - dz * sn, lz = dx * sn + dz * c; const hx = v.spec.wid / 2 + 0.35, hz = v.spec.len / 2 + 0.35; if (Math.abs(lx) < hx && Math.abs(lz) < hz) { const px = hx - Math.abs(lx), pz = hz - Math.abs(lz); if (px < pz) { const n = Math.sign(lx) * px; P.x += n * c; P.z -= n * sn; } else { const n = Math.sign(lz) * pz; P.x += n * sn; P.z += n * c; } } }
  // jump + gravity
  const ground = Math.max(-0.3, WORLD.height(P.x, P.z));
  if (s.jump && P.onGround) { P.vy = 5.2; P.onGround = false; }
  P.vy -= 15 * dt; P.y += P.vy * dt;
  if (P.y <= ground) { if (!P.onGround && P.vy < -4) AUDIO.play('jumpLand'); P.y = ground; P.vy = 0; P.onGround = true; }
  else if (P.y - ground > 0.05 && P.vy <= 0 && P.y - ground < 0.4 && P.onGround) P.y = ground; // walking downhill
  else P.onGround = P.y - ground < 0.02;
  // footsteps + bob
  if (P.moving && P.onGround) {
    P.bob += dt * speed * 1.9;
    P.stepT -= dt * speed;
    if (P.stepT <= 0) { P.stepT = 2.3; AUDIO.play('step', null, surf === 'road' ? 0.18 : 0.24); }
  } else P.bob += dt * 1.2;
  // weapons
  P.aimT = clamp(P.aimT + (s.aim && P.cur && P.reloading <= 0 && !sprinting ? 1 : -1) * dt * 6, 0, 1);
  P.fireCD -= dt; P.swapT -= dt;
  if (P.reloading > 0) { P.reloading -= dt; if (P.reloading <= 0) { const g = GUNS[P.cur], need = g.mag - P.mag[P.cur], n = Math.min(need, P.reserve[P.cur]); P.mag[P.cur] += n; P.reserve[P.cur] -= n; } }
  if (P.cur) {
    const g = GUNS[P.cur];
    if (g.auto ? s.fire : s.firePressed) fire();
    if (s.reload && !(s.padX && G.interact)) reload();
  }
  if (s.weapon && P.weapons[ORDER[s.weapon - 1]]) switchTo(ORDER[s.weapon - 1]);
  if (s.swap) { const owned = ORDER.filter(k => P.weapons[k]); if (owned.length > 1) { const i = owned.indexOf(P.cur); switchTo(owned[(i + (s.swap > 0 ? 1 : owned.length - 1)) % owned.length]); } }
  if (s.med) useMedkit();
  if (s.light) { P.flashlight = !P.flashlight; P.lightManual = true; AUDIO.play('menuMove'); }
  P.recoil *= Math.pow(0.0005, dt); P.kick *= Math.pow(0.0001, dt);
  P.ringCD -= dt; P.hurtT = Math.max(0, P.hurtT - dt * 0.8);
  // camera
  P.shake = Math.max(0, P.shake - dt * 1.5);
  const bobY = P.moving && P.onGround ? Math.abs(Math.sin(P.bob)) * 0.05 * (sprinting ? 1.6 : 1) : 0;
  camera.position.set(P.x + rnd(-1, 1) * P.shake * 0.08, P.y + 1.62 + bobY + rnd(-1, 1) * P.shake * 0.08, P.z);
  camera.rotation.set(P.pitch + P.recoil, P.yaw, (P.moving ? Math.sin(P.bob * 0.5) * 0.004 : 0));
  const fov = 70 - (70 - (GUNS[P.cur] ? GUNS[P.cur].fov : 70)) * P.aimT + (sprinting ? 4 : 0);
  if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 12); camera.updateProjectionMatrix(); }
  // interact
  const it = findInteract();
  G.interact = it;
  if (s.use && it) doInteract(it);
  P.sprinting = sprinting;
}
function findInteract() {
  let best = null, bd = 1e9;
  const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
  const consider = (o, x, z, r, label) => {
    const d = dist2(P.x, P.z, x, z); if (d > r) return;
    const dot = ((x - P.x) * fx + (z - P.z) * fz) / (d || 1);
    const score = d - dot * 1.2;
    if (dot > -0.2 || d < 1.2) if (score < bd) { bd = score; best = { o, label }; }
  };
  for (const id in npcs) { const n = npcs[id]; consider({ npc: id }, n.root.position.x, n.root.position.z, 3.4, 'Talk to ' + STORY.names[id]); }
  for (const it of items) if (it.mesh.visible) consider({ item: it }, it.x, it.z, 2.2, 'Pick up ' + ({ pistol: 'pistol', shotgun: 'shotgun', rifle: 'assault rifle', ammo: 'ammo', medkit: 'med kit', keys: 'semi truck keys' }[it.type]));
  for (const c of checkpoints) if (c.supplies && dist2(P.x, P.z, c.x, c.z) < 2.6) consider({ supply: c }, c.x + 0.7, c.z + 0.3, 2.6, 'Take supplies');
  for (const v of vehicles) consider({ vehicle: v }, v.x, v.z, v.spec.len / 2 + 1.6, (v.kind === 'semi' && !F.keys ? 'Locked: find the keys' : 'Drive ' + v.spec.name));
  if (F.bossDead && dist2(P.x, P.z, layout.hallDoorPos.x, layout.hallDoorPos.z) < 5) consider({ hall: true }, layout.hallDoorPos.x, layout.hallDoorPos.z, 5, 'Open the Old Hall');
  return best;
}
function doInteract(it) {
  const o = it.o;
  if (o.npc) talk(o.npc);
  else if (o.item) {
    const i = o.item; i.mesh.visible = false; i.timer = i.respawn;
    if (!i.respawn) collected.add(i.id);
    give(i.type);
  } else if (o.supply) { o.supply.supplies = false; give('ammo'); }
  else if (o.vehicle) {
    if (o.vehicle.kind === 'semi' && !F.keys) { UI.toast('It\'s locked. Tess said the keys are in the depot office.', 2.5); return; }
    enterVehicle(o.vehicle);
  } else if (o.hall) startEnding();
}

// ===================== survivors =====================
function talk(id) {
  const n = npcs[id];
  let lines, after = null;
  if (id === 'marcus') { if (!F.marcus) { lines = STORY.talk.marcus; after = () => { F.marcus = true; give('ammo'); }; } else lines = STORY.talk.marcus2; }
  else if (id === 'rosa') {
    if (!F.rosa) { lines = STORY.talk.rosa; after = () => { F.rosa = true; P.health = 100; P.medkits = Math.min(5, P.medkits + 2); AUDIO.play('heal'); UI.toast('Health restored  +2 med kits', 2.5); }; }
    else if (P.health < 100) { lines = STORY.talk.rosa2; after = () => { P.health = 100; AUDIO.play('heal'); }; }
    else lines = STORY.talk.rosa3;
  } else if (id === 'dale') {
    if (!F.dale) { lines = STORY.talk.dale; after = () => { F.dale = true; F.farm = true; n.follow = true; UI.toast('Dale joined you', 2); }; }
    else lines = F.daleLeft ? STORY.talk.dale3 : STORY.talk.dale2;
  } else if (id === 'tess') {
    if (!F.tess) { lines = STORY.talk.tess; after = () => { F.tess = true; n.follow = true; UI.toast('Tess joined you', 2); }; }
    else lines = F.keys ? STORY.talk.tess3 : STORY.talk.tess2;
  } else if (id === 'lou') { if (!F.lou) { lines = STORY.talk.lou; after = () => { F.lou = true; }; } else lines = STORY.talk.lou2; }
  n.root.rotation.y = Math.atan2(P.x - n.root.position.x, P.z - n.root.position.z);
  UI.dialog(STORY.names[id], lines, after);
}
function placeNear(n, x, z) {
  for (let i = 0; i < 12; i++) {
    const a = P.yaw + Math.PI + rnd(-1.2, 1.2), r = rnd(2, 4);
    const p = { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r };
    const q = { x: p.x, z: p.z }; WORLD.collide(q, 0.35, WORLD.height(p.x, p.z), 1.8);
    if (Math.hypot(q.x - p.x, q.z - p.z) < 0.05) { n.root.position.set(p.x, Math.max(0, WORLD.height(p.x, p.z)), p.z); return; }
  }
  n.root.position.set(x, Math.max(0, WORLD.height(x, z)), z);
}
function updateNPCs(dt) {
  // Dale stays at Fort Hope
  if (npcs.dale.follow && P.z < -845 && !F.daleLeft) {
    F.daleLeft = true; npcs.dale.follow = false; npcs.dale.home = { x: -10, z: -850, ry: 0 };
    UI.dialog(STORY.names.dale, STORY.talk.daleLeaves);
  }
  let k = 0;
  for (const id in npcs) {
    const n = npcs[id], r = n.root;
    const pd = dist2(P.x, P.z, r.position.x, r.position.z);
    if (pd > 120 && !n.follow) { r.visible = false; continue; }
    r.visible = !(n.follow && P.vehicle);
    let moving = false;
    if (n.follow) {
      if (P.vehicle) { r.position.set(P.vehicle.x, P.vehicle.y, P.vehicle.z); continue; }
      if (n.justOut) { placeNear(n, P.x, P.z); n.justOut = false; }
      const side = k++ === 0 ? 1 : -1;
      const tx = P.x + Math.sin(P.yaw) * 2.5 + Math.cos(P.yaw) * 1.6 * side, tz = P.z + Math.cos(P.yaw) * 2.5 - Math.sin(P.yaw) * 1.6 * side;
      const dx = tx - r.position.x, dz = tz - r.position.z, d = Math.hypot(dx, dz);
      if (pd > 45) placeNear(n, P.x, P.z);
      else if (d > 1.2) {
        const sp = d > 6 ? 6.8 : 4.0;
        const pos = { x: r.position.x + dx / d * sp * dt, z: r.position.z + dz / d * sp * dt };
        WORLD.collide(pos, 0.35, r.position.y, 1.8);
        r.position.x = pos.x; r.position.z = pos.z; r.position.y = Math.max(-0.2, WORLD.height(pos.x, pos.z));
        r.rotation.y = lerpAngle(r.rotation.y, Math.atan2(dx, dz), dt * 8);
        n.anim.play(sp > 5 ? 'run' : (n.gun ? 'gunwalk' : 'walk'), 0.25);
        moving = true;
      }
      // shoot at zombies
      n.shootCD -= dt;
      let tgt = null, td = 24;
      for (const z of zombies) if (z.alive) { const zd = dist2(z.x, z.z, r.position.x, r.position.z); if (zd < td) { td = zd; tgt = z; } }
      if (boss && boss.alive && boss.state !== 'intro' && dist2(boss.x, boss.z, r.position.x, r.position.z) < 30 && !tgt) tgt = boss;
      if (tgt) {
        if (!moving) { r.rotation.y = lerpAngle(r.rotation.y, Math.atan2(tgt.x - r.position.x, tgt.z - r.position.z), dt * 10); n.anim.play(n.gun ? 'gunidle' : 'idle', 0.2); }
        if (n.shootCD <= 0) {
          const o = new THREE.Vector3(r.position.x, r.position.y + 1.4, r.position.z), d = new THREE.Vector3(tgt.x - o.x, tgt.y + (tgt.T ? tgt.T.h * 0.6 : 3) - o.y, tgt.z - o.z);
          const len = d.length(); d.normalize();
          if (WORLD.rayHit(o, d, len) >= len - 0.6) {
            n.shootCD = id === 'tess' ? 0.55 : 0.9;
            tgt.damage(id === 'tess' ? 16 : 22, 'npc');
            AUDIO.play('npcShot', { x: o.x, y: o.y, z: o.z });
            if (n.flash) { n.flash.visible = true; n.flashT = 0.06; n.flash.position.set(n.gun.position.x, n.gun.position.y + 0.06, n.gun.position.z + 0.75); }
          } else n.shootCD = 0.4;
        }
      } else if (!moving) n.anim.play(n.gun ? 'gunidle' : 'idle', 0.4);
    } else {
      // go home and stand there
      const h = n.home, dx = h.x - r.position.x, dz = h.z - r.position.z, d = Math.hypot(dx, dz);
      if (d > 0.6) { r.position.x += dx / d * 3.5 * dt; r.position.z += dz / d * 3.5 * dt; r.position.y = Math.max(0, WORLD.height(r.position.x, r.position.z)); r.rotation.y = lerpAngle(r.rotation.y, Math.atan2(dx, dz), dt * 6); n.anim.play('walk', 0.25); }
      else { n.anim.play(n.gun ? 'gunidle' : 'idle', 0.4); if (pd > 4) r.rotation.y = lerpAngle(r.rotation.y, h.ry || 0, dt * 2); }
    }
    if (n.flashT > 0) { n.flashT -= dt; if (n.flashT <= 0) n.flash.visible = false; }
    if (pd < 70) n.anim.update(dt);
    if (n.updateGun) n.updateGun();
  }
}

// ===================== vehicles =====================
function enterVehicle(v) {
  P.vehicle = v; v.occupied = true; P.reloading = 0; P.aimT = 0;
  AUDIO.play('door'); AUDIO.engine(true, 0, v.kind);
  G.camYaw = v.yaw; G.camLook = 0;
  for (const id in npcs) if (npcs[id].follow) npcs[id].root.visible = false;
  UI.toast(v.spec.name + ':  W/S gas + brake,  A/D steer,  Space handbrake,  E get out', 3.5);
}
function exitVehicle(force) {
  const v = P.vehicle; if (!v) return;
  if (!force && Math.abs(v.speed) > 6) { UI.toast('Slow down to get out', 1); return; }
  const p = v.exitSpot();
  P.x = p.x; P.z = p.z; P.y = Math.max(0, WORLD.height(p.x, p.z)); P.yaw = v.yaw + Math.PI; P.pitch = 0;
  v.occupied = false; v.speed *= 0.3; P.vehicle = null;
  G.rider.root.visible = false; G.headL.intensity = 0;
  AUDIO.engine(false); AUDIO.play('door');
  for (const id in npcs) if (npcs[id].follow) npcs[id].justOut = true;
}
function updateDriving(dt, s) {
  const v = P.vehicle;
  const res = v.update(dt, { throttle: s.throttle, steer: s.steer, handbrake: s.handbrake }, vehicles, (what, veh, imp) => {
    if (what === 'barricade' && veh.kind === 'semi' && imp > 5) smashBarricade();
    else if (what === 'barricade' && imp > 5 && !G.barricadeHint) { G.barricadeHint = true; UI.toast('Too light! Only the semi truck can smash through this.', 3); }
    if (what === 'crash') { AUDIO.play('crash', { x: veh.x, y: veh.y + 1, z: veh.z }, Math.min(1, imp / 14)); P.shake = Math.min(1, imp / 15); if (imp > 16) hurtPlayer(Math.round((imp - 16) * 1.5 / v.spec.tough), null); }
  });
  AUDIO.engine(true, Math.min(1, Math.abs(v.speed) / v.spec.max), v.kind);
  AUDIO.skid(res.slide > 2.5 ? (res.slide - 2.5) / 4 : 0);
  if (res.slide > 3 && G.frame % 3 === 0) puff('dust', v.x, v.y + 0.2, v.z, { size: 0.8, grow: 3, life: 0.8 });
  // run over zombies
  const c = Math.cos(v.yaw), sn = Math.sin(v.yaw);
  for (const z of zombies) {
    if (!z.alive) continue;
    const dx = z.x - v.x, dz = z.z - v.z;
    if (dx * dx + dz * dz > 40) continue;
    const lx = dx * c - dz * sn, lz = dx * sn + dz * c;
    const hx = v.spec.wid / 2 + z.T.r, hz = v.spec.len / 2 + z.T.r;
    if (Math.abs(lx) < hx && Math.abs(lz) < hz) {
      const spd = Math.abs(v.speed);
      if (spd > 4) {
        const k = { x: Math.sin(v.yaw) * v.speed * 0.8 + rnd(-2, 2), z: Math.cos(v.yaw) * v.speed * 0.8 + rnd(-2, 2), y: spd * 0.35 };
        z.damage(spd * 13, 'vehicle', k);
        if (z.alive) { z.x += k.x * 0.1; z.z += k.z * 0.1; }
        AUDIO.play('splat', { x: z.x, y: 1, z: z.z });
        for (let i = 0; i < 5; i++) puff('ichor', z.x, z.y + 0.8, z.z, { vx: rnd(-2, 2), vy: rnd(1, 4), vz: rnd(-2, 2), g: 9, size: 0.3, life: 0.7 });
        v.speed *= z.type === 'mega' ? 0.55 : z.type === 'mini' ? 0.97 : 0.88;
        P.shake = Math.max(P.shake, 0.25);
      } else { // push it out of the way
        const px = hx - Math.abs(lx), pz = hz - Math.abs(lz);
        if (px < pz) { const n = Math.sign(lx) * px; z.x += n * c; z.z -= n * sn; } else { const n = Math.sign(lz) * pz; z.x += n * sn; z.z += n * c; }
      }
    }
  }
  if (boss && boss.alive && dist2(boss.x, boss.z, v.x, v.z) < 3 + v.spec.len / 2) {
    const spd = Math.abs(v.speed);
    if (spd > 5 && !G.bossRamCD) { boss.damage(spd * 9, 'vehicle'); AUDIO.play('crash', { x: v.x, y: 1, z: v.z }, 1); G.bossRamCD = 1; }
    const dx = v.x - boss.x, dz = v.z - boss.z, d = Math.hypot(dx, dz) || 1; v.x = boss.x + dx / d * (3 + v.spec.len / 2); v.z = boss.z + dz / d * (3 + v.spec.len / 2); v.speed *= -0.3;
  }
  if (G.bossRamCD) G.bossRamCD = Math.max(0, G.bossRamCD - dt);
  P.x = v.x; P.z = v.z; P.y = v.y;
  // camera: chase cam that swings behind the vehicle; mouse / right stick looks around
  G.camLook = clamp((G.camLook || 0) - s.lookX * 1.2, -2.6, 2.6); G.camLook *= Math.pow(0.4, dt);
  G.camYaw = lerpAngle(G.camYaw, v.yaw + (v.speed < -1 ? Math.PI : 0), dt * 3);
  const yaw = G.camYaw + G.camLook, sc = v.spec.cam;
  const cx = v.x - Math.sin(yaw) * -sc[2], cz = v.z - Math.cos(yaw) * -sc[2];
  const camP = { x: cx, z: cz };
  const cy = Math.max(WORLD.height(cx, cz) + 1.2, v.y + sc[1]);
  camera.position.lerp(tmpV.set(camP.x, cy, camP.z), Math.min(1, dt * 10));
  P.shake = Math.max(0, P.shake - dt * 1.5);
  camera.position.x += rnd(-1, 1) * P.shake * 0.1; camera.position.y += rnd(-1, 1) * P.shake * 0.1;
  camera.lookAt(v.x, v.y + sc[1] * 0.45, v.z);
  const fov = 70 + Math.min(14, Math.abs(v.speed) * 0.5);
  camera.fov += (fov - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix();
  P.yaw = yaw + Math.PI; P.pitch = 0;
  // rider on bikes
  const r = G.rider.root;
  if (v.spec.rider) {
    r.visible = true;
    v.seatWorld(tmpV2); r.position.set(tmpV2.x, tmpV2.y - 0.98 + 0.05, tmpV2.z);
    r.rotation.set(v.pitch, v.yaw, v.roll, 'YXZ'); G.rider.anim.update(dt);
  } else r.visible = false;
  // headlights at night
  G.headL.intensity = G.tod.night > 0.3 ? 2.2 : 0;
  G.headL.position.set(v.x + Math.sin(v.yaw) * v.spec.len * 0.45, v.y + 1.1, v.z + Math.cos(v.yaw) * v.spec.len * 0.45);
  G.headL.target.position.set(v.x + Math.sin(v.yaw) * 30, v.y, v.z + Math.cos(v.yaw) * 30);
  if (s.use) exitVehicle();
  G.interact = null;
}
function smashBarricade() {
  if (F.barricade) return;
  F.barricade = true; layout.barricadeCollider.on = false;
  AUDIO.play('crash', { x: 0, y: 1, z: layout.barricade.z }, 1); AUDIO.play('crash', { x: 0, y: 1, z: layout.barricade.z }, 1);
  P.shake = 1.2;
  for (const p of G.barricadePieces) { p.vx = rnd(-8, 8); p.vy = rnd(4, 9); p.vz = -rnd(6, 14); p.spin = rnd(-4, 4); p.fly = true; }
  for (let i = 0; i < 20; i++) puff('dust', rnd(-6, 6), 0.8, layout.barricade.z, { size: 1.5, grow: 3, life: 1.4, vy: rnd(1, 3) });
  UI.toast('BARRICADE SMASHED!  Welcome to Boston.', 3);
  P.vehicle.speed *= 0.5;
}
function updateBarricadeFly(dt) {
  for (const p of G.barricadePieces) {
    if (!p.fly) continue;
    p.vy -= 20 * dt; p.mesh.position.x += p.vx * dt; p.mesh.position.y += p.vy * dt; p.mesh.position.z += p.vz * dt; p.mesh.rotation.x += p.spin * dt; p.mesh.rotation.z += p.spin * 0.6 * dt;
    if (p.mesh.position.y < -6) { p.fly = false; p.mesh.visible = false; }
  }
}

// ===================== world updates (light, sky, music) =====================
function updateWorld(dt) {
  const z = P.vehicle ? P.vehicle.z : (G.state === 'title' ? camera.position.z : P.z);
  const tod = G.tod = WORLD.tod(z);
  scene.fog.color.setHex(tod.fog); scene.fog.density = tod.fogD;
  skyMat.uniforms.top.value.setHex(tod.skyTop); skyMat.uniforms.bot.value.setHex(tod.skyBot);
  G.sky.position.copy(camera.position);
  hemi.intensity = tod.hemi; hemi.color.setHex(tod.sunC).lerp(new THREE.Color(0xc8c8d0), 0.5);
  hemi.groundColor.setHex(0x3a3428).multiplyScalar(0.4 + 0.6 * (1 - tod.night));
  sun.intensity = tod.sun; sun.color.setHex(tod.sunC);
  sun.position.set(camera.position.x - 60, 70 - tod.night * 20, camera.position.z + 40); sun.target.position.copy(camera.position);
  moon.visible = tod.night > 0.3; moon.position.set(camera.position.x + 150, camera.position.y + 200, camera.position.z - 300);
  moon.material.opacity = tod.night;
  G.vmHemi.intensity = 0.25 + tod.hemi * 0.8; G.vmSun.intensity = 0.2 + tod.sun * 0.6;
  // flashlight comes on by itself at night (F toggles it)
  if (!P.lightManual) P.flashlight = tod.night > 0.45;
  if (P.lightManual && G.lastNight !== undefined && (tod.night > 0.45) !== (G.lastNight > 0.45)) { P.lightManual = false; }
  G.lastNight = tod.night;
  flashlight.intensity = P.flashlight && !P.vehicle && G.state !== 'title' ? 2.4 : 0;
  // lamps + fires: use the nearest few real lights
  const cand = [];
  if (tod.night > 0.2 || tod.storm > 0.5) for (const l of layout.lights) { if (l.broken) continue; const d = dist2(l.x, l.z, camera.position.x, camera.position.z); if (d < 70) cand.push({ d, l, fire: false }); }
  for (const f of G.fires) { const d = dist2(f.x, f.z, camera.position.x, camera.position.z); if (d < 70) cand.push({ d, l: f, fire: true }); }
  cand.sort((a, b) => a.d - b.d);
  lampPool.forEach((pl, i) => {
    const c = cand[i];
    if (!c) { pl.intensity = 0; return; }
    pl.position.set(c.l.x, c.l.y, c.l.z);
    if (c.fire) { pl.color.setHex(0xff8030); pl.intensity = 1.6 + Math.sin(G.t * 17 + i) * 0.3 + Math.sin(G.t * 7.3) * 0.3; pl.distance = 16; }
    else { pl.color.setHex(0xffc880); pl.distance = 22; pl.intensity = (c.l.flicker ? (Math.sin(G.t * 23 + c.l.x) > 0.6 || Math.random() < 0.05 ? 0.1 : 1.5) : 1.5) * Math.max(tod.night, tod.storm * 0.5); }
  });
  const lampOn = Math.max(tod.night, tod.storm * 0.5);
  G.lampMat.color.setScalar(0.25 + lampOn * 0.75);
  for (const l of G.lampGlows) { l.glow.visible = lampOn > 0.2; l.glow.material.opacity = lampOn * (l.flicker && Math.sin(G.t * 23 + l.x) > 0.6 ? 0.1 : 0.9); }
  // fire + smoke particles near the camera
  if (G.frame % 3 === 0) {
    for (const f of G.fires) if (dist2(f.x, f.z, camera.position.x, camera.position.z) < 60) { puff('fire', f.x + rnd(-0.2, 0.2), f.y, f.z + rnd(-0.2, 0.2), { vy: rnd(1, 2), size: 0.7, grow: 0.3, life: 0.6 }); if (Math.random() < 0.3) puff('smoke', f.x, f.y + 1, f.z, { vy: 1.5, size: 1, grow: 4, life: 3 }); }
    for (const s of G.smoke) if (dist2(s.x, s.z, camera.position.x, camera.position.z) < 220 && Math.random() < 0.5) puff('smoke', s.x + rnd(-2, 2), 2, s.z + rnd(-2, 2), { vy: rnd(3, 5), vx: 1, size: 5, grow: 5, life: 7 });
  }
  // storm over the plaza: rain + lightning
  rain.visible = tod.storm > 0.3;
  if (rain.visible) {
    rain.position.set(camera.position.x, camera.position.y - 8, camera.position.z);
    const p = rain.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * 22; if (y < 0) y += 25; p.setY(i, y); }
    p.needsUpdate = true;
    G.lightning = (G.lightning || 5) - dt;
    if (G.lightning < 0) { G.lightning = rnd(5, 12); G.flashSky = 1; setTimeout(() => AUDIO.play('thunder'), rnd(200, 1200)); }
  }
  G.flashSky = Math.max(0, (G.flashSky || 0) - dt * 3);
  skyMat.uniforms.flash.value = G.flashSky * 0.6;
  if (G.flashSky > 0) hemi.intensity += G.flashSky * 1.5;
  AUDIO.setWind(0.03 + tod.night * 0.05 + tod.storm * 0.08);
  // music: none at night, boss theme in the plaza, combat layer when zombies chase you
  if (G.state === 'play') {
    if (boss && boss.alive) AUDIO.setMood('boss');
    else if (tod.night > 0.55) AUDIO.setMood('none');
    else AUDIO.setMood('explore');
    AUDIO.setCombat(clamp((G.chasing || 0) / 4, 0, 1));
  }
  // water shimmer
  if (WORLD.waters) for (const w of WORLD.waters) w.material.opacity = 0.88 + Math.sin(G.t) * 0.04;
}

function updateItems(dt) {
  for (const i of items) {
    if (!i.mesh.visible) {
      if (i.respawn && !collected.has(i.id)) { i.timer -= dt; if (i.timer <= 0) i.mesh.visible = true; }
      continue;
    }
    if (dist2(i.x, i.z, P.x, P.z) > 80) continue;
    i.mesh.rotation.y += dt * 1.2;
    i.mesh.position.y = i.baseY + Math.sin(G.t * 2 + i.x) * 0.05;
  }
  for (const c of checkpoints) {
    c.crate.visible = c.supplies;
    if (!P.vehicle || true) {
      const d = dist2(c.x, c.z, P.x, P.z);
      if (d < 7 && P.checkpoint !== c.id && c.id >= (P.checkpoint === undefined ? 0 : 0)) {
        if (c.id > P.checkpoint || !G.cpSeen) { P.checkpoint = c.id; G.cpSeen = true; AUDIO.play('beacon'); UI.toast('CHECKPOINT  -  ' + c.name, 2.5); }
      }
    }
    c.beam.material.color.setHex(c.id === P.checkpoint ? 0x60c0ff : 0x40ff70);
  }
}

function updateTriggers() {
  if (P.dead) return;
  const r = WORLD.region(P.z);
  if (r !== G.region) { G.region = r; if (G.state === 'play') UI.region(r); }
  for (const t of layout.triggers) {
    if (F[t.id]) continue;
    if (dist2(P.x, P.z, t.x, t.z) < t.r) { F[t.id] = true; if (t.id === 'bridgeOut') UI.toast('The bridge is out! Take the farm road west.', 3.5); }
  }
  if (!F.farm && P.z < -560 && P.x < -20) F.farm = true;
  if (!F.bossStarted && !F.bossDead && P.z < layout.bossTrigger.z && Math.abs(P.x) < 50) startBoss();
  if (G.gateDrop) { G.gate.position.y += (0 - G.gate.position.y) * 0.15; if (G.gate.position.y > -0.05) { G.gateDrop = 0; G.gate.position.y = 0; } }
}

// ===================== viewmodel =====================
function updateViewmodel(dt, s) {
  for (const k of ORDER) G.vm[k].W.visible = false;
  if (!P.cur || P.vehicle || P.dead) return;
  const g = GUNS[P.cur], vm = G.vm[P.cur], W = vm.W;
  W.visible = true;
  const a = P.aimT;
  const bx = Math.sin(P.bob * 0.5) * 0.012 * (1 - a * 0.8), by = -Math.abs(Math.cos(P.bob * 0.5)) * 0.012 * (1 - a * 0.8);
  G.sway = G.sway || { x: 0, y: 0 };
  G.sway.x += (-(s.lookX || 0) * 0.6 - G.sway.x) * Math.min(1, dt * 8); G.sway.y += ((s.lookY || 0) * 0.6 - G.sway.y) * Math.min(1, dt * 8);
  let x = g.hip[0] + (g.aim[0] - g.hip[0]) * a + bx + G.sway.x * 0.1;
  let y = g.hip[1] + (g.aim[1] - g.hip[1]) * a + by + G.sway.y * 0.1;
  let z = g.hip[2] + (g.aim[2] - g.hip[2]) * a + P.kick * 0.05;
  let rx = P.kick * 0.12, rz = 0;
  if (P.sprinting) { x += 0.04; y -= 0.05; rz = 0.35; rx = -0.15; }
  if (P.reloading > 0) { const k = Math.sin(Math.PI * (1 - P.reloading / P.reloadTotal)); y -= k * 0.16; rx -= k * 0.7; rz += k * 0.4; }
  if (P.swapT > 0) { y -= P.swapT * 0.5; rx -= P.swapT * 1.2; }
  W.position.set(x, y, z); W.rotation.set(rx, G.sway.x * 0.2, rz + G.sway.x * 0.3);
  vmCam.fov = 55 - a * 8; vmCam.updateProjectionMatrix();
  if (G.flashT > 0) { G.flashT -= dt; G.vmFlash.intensity = 3; G.vmFlash.position.set(x, y + 0.05, z + g.tip); if (G.flashT <= 0) { for (const k of ORDER) G.vm[k].flash.visible = false; } }
  else G.vmFlash.intensity = 0;
  G.muzzleLight.intensity = Math.max(0, G.muzzleLight.intensity - dt * 50);
}

// ===================== cinematics =====================
function startIntro() {
  G.state = 'intro'; G.introT = 0;
  UI.show('intro'); UI.introText(STORY.intro);
  AUDIO.setMood('menu');
}
function startEnding() {
  if (G.state === 'ending') return;
  G.state = 'ending'; G.endT = 0; F.ended = true;
  INPUT.unlock();
  UI.hud(false);
  AUDIO.setMood('explore'); AUDIO.setCombat(0);
  clearZombies();
  for (const id in npcs) if (npcs[id].follow) npcs[id].root.visible = false;
  const door = layout.hallDoorPos;
  G.zach = ACTORS.makePerson('zach'); scene.add(G.zach.root);
  G.zach.root.position.set(door.x + 1.2, 0, door.z + 7); G.zach.root.rotation.y = Math.PI;
  G.zach.anim.play('idle', 0);
  G.sarah = ACTORS.makePerson('sarah'); scene.add(G.sarah.root);
  G.sarah.root.position.set(door.x, 0, door.z - 3.5); G.sarah.root.rotation.y = 0;
  G.sarah.anim.play('idle', 0);
  UI.subtitle('');
}
function updateEnding(dt) {
  G.endT += dt;
  const t = G.endT, door = layout.hallDoorPos, Z = G.zach, S = G.sarah;
  // door swings open
  if (t > 1) G.hallDoor.position.x = Math.min(4.6, (t - 1) * 3);
  // Sarah runs out and they hug
  const meet = { x: door.x + 0.9, z: door.z + 6.3 };
  if (t > 2 && t < 4.6) {
    S.anim.play('run', 0.2);
    const k = Math.min(1, (t - 2) / 2.6), sx = door.x + (meet.x - door.x) * k, sz = door.z - 3.5 + (meet.z - (door.z - 3.5)) * k;
    S.root.position.set(sx, 0, sz); S.root.rotation.y = Math.atan2(meet.x - door.x, meet.z - door.z + 3.5);
    Z.anim.play('walk', 0.3, 0.8); Z.root.position.z = door.z + 7 - Math.min(0.5, (t - 2) * 0.3);
  }
  if (t > 4.6 && !G.hugging) {
    G.hugging = true;
    S.root.position.set(Z.root.position.x - 0.05, 0, Z.root.position.z - 0.42); S.root.rotation.y = 0;
    Z.root.rotation.y = Math.PI; S.anim.play('hug', 0.3); Z.anim.play('hug', 0.3);
  }
  const lines = STORY.ending;
  const li = Math.floor((t - 3) / 3.2);
  if (li >= 0 && li < lines.length) UI.subtitle(STORY.names[lines[li][0]] + ':  ' + lines[li][1]); else if (li >= lines.length) UI.subtitle('');
  // camera: slow orbit around them
  const cx = Z.root.position.x, cz = Z.root.position.z - 0.2;
  const ang = 0.9 + t * 0.06, r = t < 4.6 ? 9 : Math.max(3.2, 9 - (t - 4.6) * 1.2);
  camera.position.set(cx + Math.sin(ang) * r, 1.9 + (t < 4.6 ? 1 : 0.2), cz + Math.cos(ang) * r);
  camera.lookAt(cx, 1.45, cz - (t < 4.6 ? 2 : 0));
  camera.fov = 50; camera.updateProjectionMatrix();
  Z.anim.update(dt); S.anim.update(dt);
  const end = 3 + lines.length * 3.2 + 2;
  if (t > end && !G.epilogue) { G.epilogue = true; UI.ending(STORY.epilogue); }
}
function cleanupEnding() {
  if (G.zach) { scene.remove(G.zach.root); G.zach = null; }
  if (G.sarah) { scene.remove(G.sarah.root); G.sarah = null; }
  G.hugging = false; G.epilogue = false; G.hallDoor.position.x = 0;
}

// ===================== saving =====================
const SAVE_KEY = 'renagade_save_v1';
function snapshot() {
  return {
    v: 1, time: Date.now(), region: WORLD.region(P.z),
    P: { x: P.x, z: P.z, yaw: P.yaw, health: P.health, weapons: P.weapons, mag: P.mag, reserve: P.reserve, cur: P.cur, medkits: P.medkits, checkpoint: P.checkpoint, inVehicle: P.vehicle ? P.vehicle.id : null },
    F: Object.assign({}, F, { bossStarted: false }),
    killed: [...killed].filter(id => !id.startsWith('x') && !id.startsWith('b')), collected: [...collected],
    vehicles: vehicles.map(v => ({ id: v.id, x: v.x, z: v.z, yaw: v.yaw })),
    npcs: Object.fromEntries(Object.entries(npcs).map(([k, n]) => [k, { follow: n.follow, x: n.root.position.x, z: n.root.position.z, home: n.home }])),
    playTime: G.playTime || 0, kills: G.kills || 0,
  };
}
function saveGame() {
  if (!G.session) return false;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot())); AUDIO.play('save'); return true; } catch (e) { return false; }
}
function readSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }
function applyState(data) {
  // reset everything that changes during play, then apply the save (or a new game)
  clearZombies(); resetBoss(); cleanupEnding();
  if (P.vehicle) exitVehicle(true);
  resetPlayer();
  F = {}; killed = new Set(); collected = new Set();
  G.playTime = 0; G.kills = 0; G.region = null; G.cpSeen = false;
  for (const ch of checkpoints) ch.supplies = true;
  for (const v of vehicles) { v.x = v.def.x; v.z = v.def.z; v.yaw = v.def.ry || 0; v.speed = 0; v.y = WORLD.height(v.x, v.z); v.sync(); }
  for (const id in npcs) { const n = npcs[id]; n.follow = false; n.home = { x: n.x, z: n.z, ry: n.ry }; n.root.position.set(n.x, Math.max(0, WORLD.height(n.x, n.z)), n.z); n.root.rotation.y = n.ry || 0; }
  if (data) {
    Object.assign(P, { x: data.P.x, z: data.P.z, yaw: data.P.yaw, health: data.P.health, weapons: data.P.weapons || {}, mag: data.P.mag || {}, reserve: data.P.reserve || {}, cur: data.P.cur, medkits: data.P.medkits || 0, checkpoint: data.P.checkpoint || 0 });
    F = data.F || {}; F.bossStarted = false;
    killed = new Set(data.killed || []); collected = new Set(data.collected || []);
    for (const s of data.vehicles || []) { const v = vehicles.find(q => q.id === s.id); if (v) { v.x = s.x; v.z = s.z; v.yaw = s.yaw; v.y = WORLD.height(v.x, v.z); v.sync(); } }
    for (const id in data.npcs || {}) { const s = data.npcs[id], n = npcs[id]; if (!n) continue; n.follow = s.follow; if (s.home) n.home = s.home; n.root.position.set(s.x, Math.max(0, WORLD.height(s.x, s.z)), s.z); }
    G.playTime = data.playTime || 0; G.kills = data.kills || 0;
    G.cpSeen = true;
  }
  P.y = Math.max(0, WORLD.height(P.x, P.z));
  for (const i of items) i.mesh.visible = !collected.has(i.id);
  // barricade
  layout.barricadeCollider.on = !F.barricade;
  for (const p of G.barricadePieces) { p.mesh.visible = !F.barricade; p.fly = false; }
  if (!F.barricade) { /* pieces stay where they were built */ }
  G.gateCollider.on = false; G.gate.position.y = -6;
  if (data && data.P.inVehicle) { const v = vehicles.find(q => q.id === data.P.inVehicle); if (v) { enterVehicle(v); } }
}
function newGame() {
  applyState(null);
  G.session = true;
  startIntro();
}
function loadGame() {
  const d = readSave(); if (!d) return false;
  applyState(d);
  G.session = true;
  beginPlay();
  UI.toast('Loaded: ' + d.region, 2.5);
  return true;
}
function beginPlay() {
  G.state = 'play'; hideTitleZombies();
  UI.hideAll(); UI.hud(true);
  INPUT.lock();
  camera.fov = 70; camera.updateProjectionMatrix();
  G.region = null;
}
function pauseGame() {
  if (G.state !== 'play') return;
  G.state = 'pause'; INPUT.unlock(); UI.show('pause'); AUDIO.engine(false);
}
function resumeGame() {
  G.state = 'play'; UI.hide('pause'); INPUT.lock();
  if (P.vehicle) AUDIO.engine(true, 0, P.vehicle.kind);
}
function quitToTitle() {
  G.state = 'title'; UI.hideAll(); UI.show('title'); UI.hud(false); AUDIO.setMood('menu'); AUDIO.engine(false);
  INPUT.unlock();
}

// ===================== main loop =====================
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  G.t += dt; G.frame++;
  const s = INPUT.poll(dt, !!P.vehicle);
  UI.input(s);
  if (G.state === 'play') {
    G.playTime = (G.playTime || 0) + dt;
    if (s.pause) { pauseGame(); }
    else if (UI.dialogOpen()) { if (s.use || s.confirm || s.firePressed) UI.dialogNext(); updateViewmodel(dt, {}); }
    else updatePlayer(dt, s);
    manageZombies(dt);
    if (boss) boss.update(dt);
    updateNPCs(dt);
    for (const v of vehicles) if (v !== P.vehicle && Math.abs(v.speed) > 0.05) v.update(dt, null, vehicles, null);
    updateItems(dt);
    updateTriggers();
    updateBarricadeFly(dt);
    updateViewmodel(dt, s);
    UI.updateHUD(dt);
    AUDIO.setListener(camera.position, camera.getWorldDirection(tmpV));
  } else if (G.state === 'title' || G.state === 'boot' || G.state === 'intro') {
    // slow camera drift down main street
    G.titleCam.t += dt;
    const t = G.titleCam.t;
    camera.position.set(Math.sin(t * 0.05) * 4, 2.2 + Math.sin(t * 0.13) * 0.3, -8 - Math.sin(t * 0.03) * 6);
    camera.rotation.set(-0.04, Math.PI * 0 + Math.sin(t * 0.07) * 0.25, 0);
    camera.fov = 60; camera.updateProjectionMatrix();
    for (const z of G.titleZombies) {
      z.z += dt * 0.7; z.yaw = Math.PI * 0 + 0; if (z.z > -12) z.z = -70;
      z.anim.play('shamble', 0.2, 0.6); z.anim.update(dt); z.y = WORLD.height(z.x, z.z); z.sync();
    }
    if (G.state === 'intro') { G.introT += dt; if (G.introT > UI.introLength() || s.confirm || s.back || s.firePressed) { UI.hide('intro'); hideTitleZombies(); beginPlay(); UI.region(WORLD.region(P.z)); UI.toast('Grab the pistol from the table  (E)', 4); } }
    AUDIO.setListener(camera.position, camera.getWorldDirection(tmpV));
  } else if (G.state === 'ending') {
    updateEnding(dt);
  } else if (G.state === 'dead') {
    camera.position.y = Math.max(P.y + 0.3, camera.position.y - dt * 2);
    camera.rotation.z = Math.min(1.2, camera.rotation.z + dt * 1.5);
  }
  if (G.state !== 'boot') updateWorld(dt);
  updateParticles(dt);
  renderer.clear();
  renderer.render(scene, camera);
  if (G.state === 'play' && !P.vehicle) { renderer.clearDepth(); renderer.render(vmScene, vmCam); }
}
function hideTitleZombies() { for (const z of G.titleZombies) z.root.visible = false; }
function showTitleZombies() { for (const z of G.titleZombies) z.root.visible = true; }

window.addEventListener('load', () => boot().catch(e => { console.error(e); setLoading('Error: ' + e.message); }));

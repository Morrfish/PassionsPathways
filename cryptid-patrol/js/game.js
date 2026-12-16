// Cryptid Patrol: lead a squad of cryptid hunters down a haunted road.
// Drag left/right to steer. The squad shoots by itself. Shoot gates to raise their numbers,
// break supply crates for better guns, free caged hunters, and stop the cryptid hordes and bosses.
// Models come from js/models.js (built in Blender by tools/build_models.py).
'use strict';
(() => {
const $ = id => document.getElementById(id);
const SAVE_KEY = 'cryptidPatrol.v1';
const CHEAT_CODE = 'BIGFOOT';
const DEBUG = /[?&]debug/.test(location.search);

// ================================================================ data
const GUNS = [
  { name: 'Flare Pistol', mul: 1, col: 0xff9a3a, pel: 1, spread: 0.04 },
  { name: 'Revolver', mul: 1.45, col: 0xffe070, pel: 1, spread: 0.04 },
  { name: 'Hunting Rifle', mul: 2, col: 0xfff6c8, pel: 1, spread: 0.02, pierce: 1 },
  { name: 'Pump Shotgun', mul: 2.7, col: 0xffb070, pel: 3, spread: 0.16 },
  { name: 'Crossbow', mul: 3.5, col: 0x8ae8ff, pel: 1, spread: 0.03, pierce: 3 },
  { name: 'Tranq SMG', mul: 4.6, col: 0x8aff8a, pel: 2, spread: 0.08 },
  { name: 'Silver Minigun', mul: 6, col: 0xeaf2ff, pel: 2, spread: 0.07 },
  { name: 'Lantern Cannon', mul: 8, col: 0xfff07a, pel: 1, spread: 0.05, splash: 1.7 },
];
// crowd cryptids. hp is in "damage units", bite = hunters lost when one reaches the squad
const CRYPTIDS = {
  chupa: { name: 'Chupacabra', hp: 3, bite: 1, sp: 4.5, r: 0.42, s: 1.0, from: 1, trig: 20,
    text: 'A spiny, red-eyed goat-sucker from the desert. Always hunts in big packs.' },
  jack: { name: 'Jackalope', hp: 1.8, bite: 1, sp: 8.5, r: 0.34, s: 1.1, from: 3, trig: 28,
    text: 'A rabbit with deer antlers. Tiny, but VERY fast. Shoot it before it reaches you!' },
  ape: { name: 'Skunk Ape', hp: 16, bite: 4, sp: 3, r: 0.75, s: 1.0, from: 6, trig: 18,
    text: 'A huge, smelly swamp ape. It soaks up bullets and knocks out 4 hunters.' },
  moth: { name: 'Mothling', hp: 2.5, bite: 1, sp: 6, r: 0.45, s: 1.4, from: 9, trig: 26, fly: true,
    text: 'A little moth creature that flies over logs and dives at your squad.' },
  crawl: { name: 'Nightcrawler', hp: 7, bite: 2, sp: 3.6, r: 0.45, s: 1.0, from: 13, trig: 22,
    text: 'A tall white creature that is all legs. It weaves from side to side.' },
  frog: { name: 'Frogman', hp: 5, bite: 2, sp: 4.2, r: 0.5, s: 1.0, from: 18, trig: 24,
    text: 'A frog that walks like a person. It hops across lanes to cut you off!' },
};
const CKEYS = Object.keys(CRYPTIDS);
const BOSSES = [
  { id: 'bigfoot', name: 'BIGFOOT', kind: 'arms', scale: 1.25, skills: ['slam', 'lob'], minion: 'chupa',
    text: 'Stomps one side of the road: move to the other side! Throws boulders: stay out of the circles.' },
  { id: 'mothman', name: 'MOTHMAN', kind: 'wings', scale: 1.2, skills: ['dive', 'summon', 'dive'], minion: 'moth', fly: 1.2,
    text: 'Swoops down a lane (dodge the red strip) and calls Mothlings to help.' },
  { id: 'jersey', name: 'THE JERSEY DEVIL', kind: 'wings', scale: 1.2, skills: ['lob', 'dive'], minion: 'jack', fly: 0.8,
    text: 'Spits fireballs (stay out of the circles) and dives down a lane.' },
  { id: 'wendigo', name: 'WENDIGO', kind: 'arms', scale: 1.15, skills: ['summon', 'slam', 'beam'], minion: 'chupa',
    text: 'Calls a pack of chupacabras, slams the ground, and breathes an icy blast down a lane.' },
  { id: 'yeti', name: 'YETI', kind: 'arms', scale: 1.3, skills: ['lob', 'slam', 'lob'], minion: 'ape',
    text: 'Throws snowball boulders and stomps the ground. Keep moving!' },
  { id: 'flatwoods', name: 'FLATWOODS MONSTER', kind: 'arms', scale: 1.2, skills: ['beam', 'lob', 'beam'], minion: 'crawl',
    text: 'Fires a glowing beam down a lane and lobs stinky gas bombs.' },
  { id: 'dover', name: 'DOVER DEMON', kind: 'arms', scale: 1.25, skills: ['summon', 'dive', 'beam'], minion: 'jack', teleport: true,
    text: 'Teleports from side to side, calls jackalopes and stares a beam down a lane.' },
  { id: 'thunder', name: 'THUNDERBIRD', kind: 'wings', scale: 1.15, skills: ['lob', 'dive', 'lob'], minion: 'moth', fly: 1.6,
    text: 'Calls lightning (stay out of the circles) and dives with its giant wings.' },
  { id: 'loch', name: 'LOCH SERPENT', kind: 'none', scale: 1.3, skills: ['slam', 'beam', 'lob'], minion: 'frog',
    text: 'Sends a wave down one side of the road, spits water down a lane, and calls Frogmen.' },
  { id: 'sovereign', name: 'SASQUATCH SOVEREIGN', kind: 'arms', scale: 1.5, skills: ['slam', 'lob', 'summon', 'dive'], minion: 'ape',
    text: 'The king of all cryptids. Uses every attack: stomps, boulders, dives and Skunk Ape guards.' },
];
const WORLDS = [
  { name: 'Whispering Pines', sky: 0x8fd3ff, ground: 0x6cc04a, road: 0x5c626e, leaves: 0x2f8f3a, trunk: 0x7a4a2a },
  { name: 'Moth Hollow', sky: 0xc9a6e8, ground: 0x5aa868, road: 0x5a566c, leaves: 0x3a7a62, trunk: 0x5a3a3a },
  { name: 'Pine Barrens', sky: 0xffd9a0, ground: 0xd9c27e, road: 0x6a5e58, leaves: 0x4a8a3a, trunk: 0x7a4a2a },
  { name: 'Frostbite Ridge', sky: 0xbfe4ff, ground: 0xeef6ff, road: 0x6a7a8c, leaves: 0x3a7a6a, trunk: 0x5a4030 },
  { name: 'Glacier Pass', sky: 0xa6d6ff, ground: 0xdcefff, road: 0x7a8a9c, leaves: 0x4a8a8a, trunk: 0x5a4030 },
  { name: 'Flatwoods Hills', sky: 0xb6f0c0, ground: 0x7ad060, road: 0x5a6058, leaves: 0x3aa04a, trunk: 0x6a4a2a },
  { name: 'Dover Lanes', sky: 0xffc8a0, ground: 0x8ab858, road: 0x625a5a, leaves: 0x5a8a3a, trunk: 0x6a4a2a },
  { name: 'Thunder Mesa', sky: 0xffba90, ground: 0xd88a50, road: 0x7a5a48, leaves: 0x7a9a3a, trunk: 0x8a5a3a },
  { name: 'Misty Loch', sky: 0xa8e0e0, ground: 0x5ab888, road: 0x586a6a, leaves: 0x2a7a5a, trunk: 0x5a4030 },
  { name: 'Sasquatch Summit', sky: 0xff9e8c, ground: 0x6a9a4a, road: 0x5a4a48, leaves: 0x2a6a3a, trunk: 0x5a3a2a },
];
const UPS = [
  { k: 'dmg', name: 'DAMAGE', ic: '💥', base: 30, grow: 1.15, max: 60, eff: l => 1 + (l - 1) * 0.2 },
  { k: 'rate', name: 'FIRE RATE', ic: '⚡', base: 30, grow: 1.16, max: 40, eff: l => 1 + (l - 1) * 0.08 },
  { k: 'rev', name: 'REVENUE', ic: '🪙', base: 40, grow: 1.17, max: 40, eff: l => 1 + (l - 1) * 0.12 },
  { k: 'squad', name: 'SQUAD', ic: '🧢', base: 50, grow: 1.22, max: 30, eff: l => 5 + l },
];
const TASKS = [
  { k: 'kills', n: [150, 400, 900], t: 'Defeat {0} cryptids' },
  { k: 'gates', n: [8, 15, 25], t: 'Pass through {0} gates' },
  { k: 'obst', n: [8, 16, 30], t: 'Destroy {0} obstacles' },
  { k: 'levels', n: [2, 3, 5], t: 'Complete {0} levels' },
  { k: 'ups', n: [3, 5, 8], t: 'Buy {0} upgrades' },
  { k: 'squad', n: [30, 80, 200], t: 'Build a squad of {0} hunters', max: true },
  { k: 'crates', n: [3, 6, 10], t: 'Break {0} supply crates' },
  { k: 'dps', n: [60, 250, 900], t: 'Reach {0} DPS', max: true },
  { k: 'rescue', n: [2, 4, 8], t: 'Free {0} caged hunters' },
  { k: 'boss', n: [1, 1, 2], t: 'Defeat {0} boss', minLevel: 5 },
];
const GIFTS = [100, 150, 250, 350, 500, 700, 1500];
const MILES = [[250, 100], [500, 200], [1000, 400], [2000, 800], [4000, 1500]];
const TIPS = ['Upgrade DAMAGE to hit harder!', 'Upgrade FIRE RATE to shoot faster!', 'Shoot red gates to flip them blue!',
  'Break supply crates for a better gun!', 'A bigger squad shoots more bullets!', 'Lock your best gun on the home screen!'];

// ================================================================ save
let save;
function loadSave() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); } catch (e) {}
  save = Object.assign({ level: 1, coins: 0, up: { dmg: 1, rate: 1, rev: 1, squad: 1 }, lockGun: 0, locked: false,
    seen: {}, best: 0, endless: false, music: true, sound: true, vib: true, daily: { day: '', list: [], prog: {}, got: [] },
    gift: { last: '', streak: 0 }, endlessTold: false }, s);
  save.up = Object.assign({ dmg: 1, rate: 1, rev: 1, squad: 1 }, save.up);
}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
loadSave();
const upEff = k => UPS.find(u => u.k === k).eff(save.up[k]);
const upCost = u => Math.round(u.base * Math.pow(u.grow, save.up[u.k] - 1) / 5) * 5;
const today = (d = new Date()) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();

// ================================================================ helpers
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
function fmt(n) { n = Math.round(n); const a = Math.abs(n); return a < 10000 ? '' + n : a < 1e6 ? (n / 1000).toFixed(a < 1e5 ? 1 : 0) + 'K' : (n / 1e6).toFixed(1) + 'M'; }
const hpS = D => 1 + 0.1 * (D - 1) + 0.002 * (D - 1) * (D - 1);

// ================================================================ three.js setup
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputEncoding = THREE.sRGBEncoding;
$('game').appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x8fd3ff, 40, 110);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 220);
const hemi = new THREE.HemisphereLight(0xffffff, 0x667755, 0.85); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff4e0, 0.95); sun.position.set(-6, 14, -4); scene.add(sun);
let portrait = false;
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h);
  camera.aspect = w / h; portrait = w / h < 0.85;
  camera.fov = portrait ? 62 : 52; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

// ---- models
const GEO = {};
function b64(s, T) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new T(u.buffer); }
for (const [k, m] of Object.entries(window.CP_MODELS || {})) {
  const g = new THREE.BufferGeometry();
  const p = b64(m.p, Int16Array), pos = new Float32Array(p.length); for (let i = 0; i < p.length; i++) pos[i] = p[i] * m.q;
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(b64(m.n, Int8Array), 3, true));
  g.setAttribute('color', new THREE.BufferAttribute(b64(m.c, Uint8Array), 3, true));
  g.setIndex(new THREE.BufferAttribute(b64(m.i, m.b ? Uint32Array : Uint16Array), 1));
  g.userData.pivot = m.o; g.computeBoundingSphere();
  GEO[k] = g;
}
// vertex colors are sRGB: convert to linear once so they look right with sRGB output
for (const g of Object.values(GEO)) {
  const c = g.attributes.color, f = new Float32Array(c.count * 3);
  for (let i = 0; i < c.count * 3; i++) { const v = c.array[i] / 255; f[i] = v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  g.setAttribute('color', new THREE.BufferAttribute(f, 3));
}
const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const tintMat = c => new THREE.MeshLambertMaterial({ vertexColors: true, color: c });

// ---- instanced pools
function pool(geo, mat, n, colors) {
  const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false;
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  if (colors) { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); }
  scene.add(m); return m;
}
const HUNTER_CAP = 220;
const hunterMesh = pool(GEO.hunter, MAT, HUNTER_CAP);
const enemyMesh = {}; for (const k of CKEYS) enemyMesh[k] = pool(GEO[k], MAT, 320, true);
const bulletMesh = pool(new THREE.BoxGeometry(0.1, 0.1, 0.8), new THREE.MeshBasicMaterial({ color: 0xffffff }), 500);
const fxMesh = pool(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshBasicMaterial({ color: 0xffffff }), 600, true);
const shadowMesh = pool(new THREE.CircleGeometry(0.5, 12).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }), 900);
const DUM = new THREE.Object3D(), COL = new THREE.Color();

// ---- world: ground, road, scenery that recycles as you run
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x6cc04a }));
ground.position.y = -0.02; scene.add(ground);
const roadCanvas = document.createElement('canvas'); roadCanvas.width = 256; roadCanvas.height = 256;
const roadTex = new THREE.CanvasTexture(roadCanvas); roadTex.wrapT = THREE.RepeatWrapping; roadTex.encoding = THREE.sRGBEncoding; roadTex.anisotropy = 4;
const ROAD_LEN = 240, ROAD_TILE = 8;
const road = new THREE.Mesh(new THREE.PlaneGeometry(1, ROAD_LEN).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: roadTex }));
scene.add(road);
const curbs = [-1, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.25, ROAD_LEN), new THREE.MeshLambertMaterial({ color: 0xeeeeee })); scene.add(m); return m; });
function drawRoad(W, lanes, col) {
  const c = roadCanvas.getContext('2d'); c.fillStyle = '#' + new THREE.Color(col).getHexString(); c.fillRect(0, 0, 256, 256);
  c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 60; i++) c.fillRect((i * 97) % 256, (i * 57) % 256, 3, 3);
  c.fillStyle = '#ffffff'; c.fillRect(4, 0, 6, 256); c.fillRect(246, 0, 6, 256);
  c.fillStyle = '#ffd23f';
  for (let i = 1; i < lanes; i++) { const x = 256 * i / lanes; c.fillRect(x - 4, 20, 8, 100); c.fillRect(x - 4, 148, 8, 100); }
  roadTex.needsUpdate = true;
  road.scale.x = W; roadTex.repeat.set(1, ROAD_LEN / ROAD_TILE);
  curbs[0].position.x = -W / 2 - 0.15; curbs[1].position.x = W / 2 + 0.15;
}
const SCEN = { trunk: 90, leaves: 90, bush: 50, rock: 30, lamp: 16, sign: 4, tent: 6 };
const scen = {}, scenMat = { trunk: tintMat(0x7a4a2a), leaves: tintMat(0x2f8f3a), bush: tintMat(0x3a9a3a), rock: tintMat(0x9a9a9a), tent: tintMat(0xff7a3a) };
for (const [k, n] of Object.entries(SCEN)) { scen[k] = pool(GEO[k], scenMat[k] || MAT, n); scen[k].count = n; }
let props = [];
function layoutScenery(W, z0, seed) {
  const r = rng(seed); props = [];
  const span = 150;
  const add = (kind, i, side, near) => props.push({ kind, i, x: side * (W / 2 + near), z: z0 - 20 + r() * span, s: 0.8 + r() * 0.6, rot: r() * 6.28 });
  for (let i = 0; i < SCEN.trunk; i++) { const side = i % 2 ? 1 : -1; add('tree', i, side, 3 + r() * 22); }
  for (let i = 0; i < SCEN.bush; i++) add('bush', i, i % 2 ? 1 : -1, 1.2 + r() * 10);
  for (let i = 0; i < SCEN.rock; i++) add('rock', i, i % 2 ? 1 : -1, 1.5 + r() * 16);
  for (let i = 0; i < SCEN.lamp; i++) { props.push({ kind: 'lamp', i, x: (i % 2 ? 1 : -1) * (W / 2 + 0.8), z: z0 + i * 10, s: 1, rot: i % 2 ? Math.PI / 2 : -Math.PI / 2, step: 160 }); }
  for (let i = 0; i < SCEN.sign; i++) props.push({ kind: 'sign', i, x: (i % 2 ? 1 : -1) * (W / 2 + 1.6), z: z0 + 30 + i * 40, s: 1, rot: 0, step: 160 });
  for (let i = 0; i < SCEN.tent; i++) add('tent', i, i % 2 ? 1 : -1, 6 + r() * 10);
  for (const p of props) placeProp(p);
  for (const k in scen) scen[k].instanceMatrix.needsUpdate = true;
}
function placeProp(p) {
  DUM.position.set(p.x, 0, p.z); DUM.rotation.set(0, p.rot, 0); DUM.scale.setScalar(p.s); DUM.updateMatrix();
  if (p.kind === 'tree') { scen.trunk.setMatrixAt(p.i, DUM.matrix); scen.leaves.setMatrixAt(p.i, DUM.matrix); }
  else scen[p.kind].setMatrixAt(p.i, DUM.matrix);
}
function recycleScenery(camZ) {
  let moved = false;
  for (const p of props) if (p.z < camZ - 14) { p.z += p.step || 150; placeProp(p); moved = true; }
  if (moved) for (const k in scen) scen[k].instanceMatrix.needsUpdate = true;
}
function setWorld(w, W, lanes) {
  scene.background = new THREE.Color(w.sky); scene.fog.color.set(w.sky);
  ground.material.color.set(w.ground); scenMat.leaves.color.set(w.leaves); scenMat.trunk.color.set(w.trunk);
  scenMat.bush.color.set(w.leaves).multiplyScalar(1.15); hemi.groundColor.set(w.ground).multiplyScalar(0.6);
  drawRoad(W, lanes, w.road);
}

// ---- text labels drawn on canvases
function label(w, h, pw = 256, ph = 128, sprite = false) {
  const cv = document.createElement('canvas'); cv.width = pw; cv.height = ph;
  const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
  let obj;
  if (sprite) { obj = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, fog: false })); obj.scale.set(w, h, 1); }
  else obj = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  return { cv, ctx: cv.getContext('2d'), tex, obj, last: null };
}
function drawNum(L, text, color = '#fff', sub = null) {
  const key = text + '|' + color + '|' + sub; if (L.last === key) return; L.last = key;
  const c = L.ctx, W = L.cv.width, H = L.cv.height; c.clearRect(0, 0, W, H);
  c.font = `900 ${sub ? H * 0.5 : H * 0.62}px Trebuchet MS, Arial`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = H * 0.1; c.strokeStyle = '#000'; c.lineJoin = 'round';
  const y = sub ? H * 0.38 : H * 0.52;
  c.strokeText(text, W / 2, y); c.fillStyle = color; c.fillText(text, W / 2, y);
  if (sub) { c.font = `900 ${H * 0.3}px Trebuchet MS, Arial`; c.lineWidth = H * 0.07; c.strokeText(sub, W / 2, H * 0.8); c.fillStyle = '#ffd23f'; c.fillText(sub, W / 2, H * 0.8); }
  L.tex.needsUpdate = true;
}
function drawGate(L, text, kind, fill) {
  const key = text + kind + (fill == null ? '' : Math.round(fill * 20)); if (L.last === key) return; L.last = key;
  const c = L.ctx, W = L.cv.width, H = L.cv.height; c.clearRect(0, 0, W, H);
  const col = kind === 'good' ? ['rgba(60,200,90,.62)', '#1f8a3a'] : kind === 'mul' ? ['rgba(255,200,40,.66)', '#c88a00'] : ['rgba(240,60,60,.62)', '#a01818'];
  c.fillStyle = col[0]; c.strokeStyle = col[1]; c.lineWidth = 10;
  c.beginPath(); c.roundRect ? c.roundRect(6, 6, W - 12, H - 12, 18) : c.rect(6, 6, W - 12, H - 12); c.fill(); c.stroke();
  if (fill != null) { c.fillStyle = 'rgba(80,220,255,.7)'; c.fillRect(20, H - 32, (W - 40) * fill, 16); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(20, H - 32, W - 40, 16); }
  c.font = `900 ${H * 0.5}px Trebuchet MS, Arial`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 12; c.strokeStyle = 'rgba(0,0,0,.65)'; c.strokeText(text, W / 2, H * 0.48); c.fillStyle = '#fff'; c.fillText(text, W / 2, H * 0.48);
  L.tex.needsUpdate = true;
}

// ================================================================ audio
let actx = null, master = null, musicGain = null;
function audio() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); master = actx.createGain(); master.gain.value = 0.5; master.connect(actx.destination);
    musicGain = actx.createGain(); musicGain.gain.value = 0.32; musicGain.connect(master); } catch (e) {} }
  if (actx && actx.state === 'suspended') actx.resume();
  return actx;
}
function tone(f, d, type = 'square', vol = 0.12, slide = 0, delay = 0, dest) {
  if (!actx || (!dest && !save.sound)) return;
  const t = actx.currentTime + delay, o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + 0.02);
}
function noise(d, vol = 0.15, freq = 800, delay = 0, dest) {
  if (!actx || (!dest && !save.sound)) return;
  const t = actx.currentTime + delay, len = Math.floor(actx.sampleRate * d), buf = actx.createBuffer(1, len, actx.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
  s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(dest || master); s.start(t);
}
let lastShot = 0;
const SFX = {
  shoot() { const n = performance.now(); if (n - lastShot < 70) return; lastShot = n; noise(0.05, 0.05, 2500); },
  hit() { tone(220 + Math.random() * 80, 0.05, 'square', 0.03); },
  pop() { tone(500, 0.08, 'triangle', 0.08, -300); },
  good() { [523, 659, 784].forEach((f, i) => tone(f, 0.12, 'triangle', 0.12, 0, i * 0.06)); },
  bad() { [392, 311, 233].forEach((f, i) => tone(f, 0.14, 'sawtooth', 0.07, 0, i * 0.07)); },
  gun() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'square', 0.08, 0, i * 0.07)); },
  hurt() { noise(0.15, 0.2, 400); tone(140, 0.15, 'sawtooth', 0.08, -60); },
  boom() { noise(0.5, 0.35, 300); tone(80, 0.5, 'sine', 0.3, -40); },
  roar() { tone(110, 0.9, 'sawtooth', 0.15, -60); tone(165, 0.9, 'sawtooth', 0.08, -90); noise(0.8, 0.12, 500); },
  warn() { tone(880, 0.1, 'square', 0.05); tone(880, 0.1, 'square', 0.05, 0, 0.15); },
  coin() { tone(988, 0.07, 'square', 0.06); tone(1319, 0.12, 'square', 0.06, 0, 0.07); },
  win() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', 0.13, 0, i * 0.11)); },
  lose() { [392, 349, 311, 262].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.08, 0, i * 0.18)); },
  click() { tone(660, 0.05, 'triangle', 0.08); },
};
function buzz(ms) { if (save.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

// music: a spooky little loop made in code. boss levels get a faster one.
const MUS = {
  home: { bpm: 96, bass: [45, 45, 41, 43], arp: [0, 3, 7, 10, 7, 3, 0, 3], lead: [69, 0, 72, 0, 71, 0, 67, 0, 69, 0, 0, 0, 64, 0, 0, 0] },
  run: { bpm: 128, bass: [45, 41, 43, 40], arp: [0, 7, 12, 7, 3, 7, 12, 15], lead: [76, 0, 74, 72, 74, 0, 72, 69, 71, 0, 72, 0, 69, 0, 0, 0], drums: true },
  boss: { bpm: 146, bass: [40, 40, 41, 39], arp: [0, 1, 7, 6, 0, 1, 7, 10], lead: [64, 65, 64, 0, 71, 70, 69, 0, 64, 65, 67, 0, 63, 0, 0, 0], drums: true },
};
let musTrack = null, musStep = 0, musNext = 0, musTimer = null;
const mf = n => 440 * Math.pow(2, (n - 69) / 12);
function music(name) {
  musTrack = MUS[name] || null;
  if (!musTimer) musTimer = setInterval(() => {
    if (!actx || !musTrack || !save.music || document.hidden) { if (actx) musNext = actx.currentTime + 0.05; return; }
    const st = 60 / musTrack.bpm / 4;
    if (musNext < actx.currentTime) musNext = actx.currentTime + 0.05;
    while (musNext < actx.currentTime + 0.2) {
      const d = musNext - actx.currentTime, s = musStep % 64, bar = Math.floor(s / 16), b = musTrack.bass[bar];
      if (s % 4 === 0) tone(mf(b - 12), st * 3.5, 'triangle', 0.22, 0, d, musicGain);
      if (s % 2 === 0) tone(mf(b + 12 + musTrack.arp[(s / 2) % 8]), st * 1.6, 'square', 0.035, 0, d, musicGain);
      const ln = musTrack.lead[s % 16]; if (ln && bar % 2 === 1) tone(mf(ln), st * 1.8, 'sine', 0.06, 0, d, musicGain);
      if (musTrack.drums) { if (s % 8 === 0) tone(110, 0.12, 'sine', 0.3, -70, d, musicGain); if (s % 8 === 4) noise(0.08, 0.12, 3000, d, musicGain); if (s % 2 === 1) noise(0.02, 0.03, 8000, d, musicGain); }
      musStep++; musNext += st;
    }
  }, 40);
}

// ================================================================ game state
let mode = 'home';      // home | ready | play | paused | over
let G = null;
let T = 0;
const objs = [];        // gates, logs, crates, cages, reward blocks, fences
const enemies = [];
const bullets = [];
const fx = [];
const warns = [];
const flying = [];      // boss projectiles (boulders etc.)
let boss = null;

function dpsOf(count, gun) { return 2.2 * upEff('dmg') * upEff('rate') * GUNS[gun].mul * Math.pow(Math.max(count, 1), 0.75); }
function startCount() { return upEff('squad'); }

// ---- level generation (same level number always gives the same layout)
function laneSetup(n) { const W = n === 3 ? 10.5 : 8.4; const lw = W / n; return { W, lw, xs: [...Array(n)].map((_, i) => -W / 2 + lw * (i + 0.5)) }; }
function poolFor(D) { return CKEYS.filter(k => CRYPTIDS[k].from <= D); }

function genChunk(ev, z, D, r, lanes, kind, opts = {}) {
  const { W, lw, xs } = lanes, step = 2.0 * hpS(D);
  const goodAdd = () => Math.max(3, Math.round((4 + D * 2.4) * (0.8 + r() * 0.5)));
  if (kind === 'gates') {
    const good = Math.floor(r() * xs.length);
    const row = [];
    xs.forEach((x, i) => {
      let g;
      if (i === good) {
        if (D >= 3 && r() < 0.35) { const m = D < 10 ? 2 : D < 25 ? 2 + Math.floor(r() * 2) : 3 + Math.floor(r() * 3); g = { t: 'mul', v: m, cap: m + 1, step: step * 3 }; }
        else { const v = goodAdd(); g = { t: 'add', v, cap: Math.round(v * 1.8 + 5), step }; }
      } else {
        const roll = r();
        if (D >= 8 && roll < 0.25) g = { t: 'div', v: 2, need: step * (8 + D * 0.4) };
        else if (roll < 0.6) { const v = -Math.max(2, Math.round((3 + D * 1.8) * (0.8 + r() * 0.5))); g = { t: 'add', v, cap: Math.round(goodAdd() * 0.9), step }; }
        else { const v = Math.max(1, Math.round(goodAdd() * 0.35)); g = { t: 'add', v, cap: Math.round(v * 3 + 6), step }; }
      }
      g.x = x; g.w = lw - 0.2; row.push(g);
    });
    ev.push({ z, type: 'gates', row });
    if (opts.fence && xs.length === 2) ev.push({ z: z - 14, type: 'fence', z1: z + 1, x: 0 });
    return z + 15;
  }
  if (kind === 'mover') {
    const v = goodAdd() + Math.round(D);
    ev.push({ z, type: 'gates', row: [{ t: 'add', v, cap: v * 2 + 5, step, x: 0, w: lw * 0.85, mover: { amp: W / 2 - lw * 0.45, sp: 1.2 + r() * 0.8, ph: r() * 6 } }] });
    return z + 14;
  }
  if (kind === 'pack') {
    const types = poolFor(D);
    const main = types[Math.floor(r() * types.length)];
    let n = Math.round((4 + D * 2.6) * (0.8 + r() * 0.5) * (opts.big || 1));
    n = clamp(n, 3, 180);
    const cfg = CRYPTIDS[main];
    const per = main === 'ape' ? Math.max(2, Math.round(n / 6)) : n;  // skunk apes are big, so fewer of them
    const spread = r() < 0.5 ? W * 0.9 : lw * 0.95, cx = spread > lw ? 0 : xs[Math.floor(r() * xs.length)];
    const cols = Math.max(2, Math.floor(spread / (cfg.r * 1.9)));
    const list = [];
    for (let i = 0; i < per; i++) {
      const t = (i % 7 === 6 && types.length > 1) ? types[Math.floor(r() * types.length)] : main;
      list.push({ t, x: cx + ((i % cols) - (cols - 1) / 2) * (spread / cols) + (r() - 0.5) * 0.3, z: z + Math.floor(i / cols) * (CRYPTIDS[t].r * 2.1) + r() * 0.3 });
    }
    ev.push({ z, type: 'pack', list });
    return z + 16 + Math.floor(per / cols) * 0.8;
  }
  if (kind === 'obst') {
    const row = [];
    let logs = 0;
    xs.forEach((x, i) => {
      const roll = r();
      let o;
      if (opts.crate === i) o = { t: 'crate', hp: 18 * hpS(D) * (1 + D * 0.12) };
      else if (roll < 0.48 && logs < xs.length - 1) { o = { t: 'logs', hp: 22 * hpS(D) * (1 + D * 0.15) }; logs++; }
      else if (roll < 0.8) o = { t: 'cage', hp: 12 * hpS(D) * (1 + D * 0.1), give: Math.round(3 + D * 1.6) };
      else return;
      o.x = x; o.w = Math.min(lw * 0.42, 1.5); row.push(o);
    });
    ev.push({ z, type: 'obst', row });
    return z + 14;
  }
  return z + 10;
}

function genLevel(L) {
  const r = rng(L * 7919 + 13);
  const isBoss = L % 5 === 0;
  const n = L <= 2 ? 2 : (r() < 0.4 ? 3 : 2);
  const lanes = laneSetup(n);
  const D = L;
  const len = Math.round((isBoss ? 120 : 170) + Math.min(L, 40) * 3);
  const ev = [];
  let z = 22;
  z = genChunk(ev, z, D, r, lanes, 'gates');
  let crates = L === 1 ? 1 : 2 + (r() < 0.4 ? 1 : 0), cratePlaced = 0;
  const order = [];
  while (z < len - 22) {
    const p = r();
    let kind = p < 0.3 ? 'gates' : p < 0.62 ? 'pack' : p < 0.85 ? 'obst' : (D >= 3 ? 'mover' : 'gates');
    if (order.length && order[order.length - 1] === kind && kind !== 'pack') kind = 'pack';
    const opts = {};
    if (kind === 'obst' && cratePlaced < crates) { opts.crate = Math.floor(r() * n); cratePlaced++; }
    if (kind === 'gates' && n === 2 && r() < 0.4) opts.fence = true;
    z = genChunk(ev, z, D, r, lanes, kind, opts);
    order.push(kind);
  }
  while (cratePlaced < crates) { z = genChunk(ev, z, D, r, lanes, 'obst', { crate: Math.floor(r() * n) }); cratePlaced++; }
  z = genChunk(ev, z, D, r, lanes, 'pack', { big: 1.4 });
  ev.sort((a, b) => a.z - b.z);
  return { L, D, lanes, len: Math.max(len, z + 8), ev, isBoss, world: WORLDS[Math.floor((L - 1) / 5) % WORLDS.length], boss: isBoss ? BOSSES[(L / 5 - 1) % BOSSES.length] : null };
}

// ================================================================ building objects
function makeGate(g, z, rowId) {
  const grp = new THREE.Group();
  const posts = [-1, 1].map(s => { const m = new THREE.Mesh(GEO.post, MAT); m.position.x = s * g.w / 2; grp.add(m); return m; });
  const L = label(g.w, 1.7, 256, 160); L.obj.position.y = 1.25; L.obj.rotation.y = Math.PI; grp.add(L.obj);
  grp.position.set(g.x, 0, z); scene.add(grp);
  const o = Object.assign({ kind: 'gate', z, row: rowId, grp, L, posts, acc: 0, alive: true }, g);
  refreshGate(o); return o;
}
function gateText(o) {
  if (o.t === 'add') return [(o.v >= 0 ? '+' : '') + fmt(o.v), o.v >= 0 ? 'good' : 'bad', null];
  if (o.t === 'mul') return ['×' + (Math.round(o.v * 10) / 10), 'mul', null];
  return ['÷' + o.v, 'bad', o.acc / o.need];
}
function refreshGate(o) { const [t, k, f] = gateText(o); drawGate(o.L, t, k, f); }
function makeObst(o, z) {
  const grp = new THREE.Group();
  const geo = GEO[o.t]; const m = new THREE.Mesh(geo, MAT); grp.add(m);
  const sc = o.t === 'logs' ? Math.min(1.6, o.w / 0.9 * 1.0) : o.t === 'crate' ? 1.15 : 1.0;
  m.scale.setScalar(sc);
  if (o.t === 'cage') { const h = new THREE.Mesh(GEO.hunter, MAT); h.position.set(0, 0.12, 0); h.rotation.y = Math.PI; grp.add(h); }
  const L = label(2.2, 1.1, 256, 128, true); L.obj.position.y = o.t === 'logs' ? 2.3 : 2.2; grp.add(L.obj);
  grp.position.set(o.x, 0, z); grp.rotation.y = Math.PI; scene.add(grp);
  const ob = Object.assign({ kind: o.t, z, grp, mesh: m, L, max: o.hp, alive: true, punch: 0 }, o);
  refreshObst(ob); return ob;
}
function refreshObst(o) {
  if (o.kind === 'crate') drawNum(o.L, fmt(Math.ceil(o.hp)), '#fff', '🔫 GUN UP');
  else if (o.kind === 'cage') drawNum(o.L, fmt(Math.ceil(o.hp)), '#fff', '+' + o.give + ' 🧢');
  else if (o.kind === 'reward') drawNum(o.L, '×' + o.mult + '   ' + fmt(Math.ceil(o.hp)), '#fff');
  else drawNum(o.L, fmt(Math.ceil(o.hp)), '#fff');
}
function makeFence(e) {
  const len = e.z1 - e.z, m = new THREE.Mesh(GEO.fence, tintMat(0xf4f4f4));
  m.scale.set(1, 1, len); m.position.set(e.x, 0, (e.z + e.z1) / 2); scene.add(m);
  return { kind: 'fence', z: e.z, z1: e.z1, x: e.x, mesh: m, alive: true };
}
function makeReward(i, z, W, D) {
  const mults = [1.2, 1.5, 2, 2.5, 3, 4, 5, 6];
  const colors = [0x5ad85a, 0x4ac8b0, 0x4aa0f0, 0x6a7af0, 0x9a6af0, 0xd060e0, 0xf05aa0, 0xffc83a];
  const grp = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(W, 1.1, 0.7), new THREE.MeshLambertMaterial({ color: colors[i] }));
  m.position.y = 0.55; grp.add(m);
  const L = label(Math.min(W - 0.4, 4.4), 1.05, 320, 76); L.obj.position.set(0, 0.56, -0.36); L.obj.rotation.y = Math.PI; grp.add(L.obj);
  grp.position.set(0, 0, z); scene.add(grp);
  const hp = (3 + i * i * 2.2) * 3 * hpS(D);
  const o = { kind: 'reward', t: 'reward', x: 0, w: W / 2, z, grp, mesh: m, L, hp, max: hp, mult: mults[i], idx: i, alive: true, punch: 0 };
  refreshObst(o); return o;
}
function removeObj(o) {
  o.alive = false;
  const g = o.grp || o.mesh; scene.remove(g);
  if (o.L) { o.L.tex.dispose(); o.L.obj.material.dispose(); if (o.L.obj.geometry && o.L.obj.geometry.type === 'PlaneGeometry') o.L.obj.geometry.dispose(); }
}
function addEnemy(t, x, z, D, extra = {}) {
  const c = CRYPTIDS[t];
  const hp = c.hp * hpS(D);
  enemies.push(Object.assign({ t, x, z, y: 0, hp, max: hp, st: 0, ph: Math.random() * 6, flash: 0, r: c.r, hop: 0, vx: 0 }, extra));
  if (!save.seen[t]) { save.seen[t] = 1; persist(); }
}

// ---- boss
function makeBoss(def, z, D, L) {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(GEO[def.id + '_body'], MAT); grp.add(body);
  const parts = [];
  for (const s of ['L', 'R']) {
    const key = def.id + (def.kind === 'wings' ? '_wing' : '_arm') + s;
    if (!GEO[key]) continue;
    const pv = GEO[key].userData.pivot, piv = new THREE.Group(); piv.position.set(pv[0], pv[1], pv[2]);
    const m = new THREE.Mesh(GEO[key], MAT); piv.add(m); grp.add(piv); parts.push(piv);
  }
  grp.scale.setScalar(def.scale * 1.15); grp.rotation.y = Math.PI; grp.position.set(0, 0, z); scene.add(grp);
  const final = L % 50 === 0;
  const hp = 420 * hpS(D) * (1 + D * 0.35) * (final ? 1.6 : 1) * (1 + Math.floor((L - 1) / 50) * 0.6);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(2.2 * def.scale, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.25, depthWrite: false }));
  shadow.position.set(0, 0.03, z); scene.add(shadow);
  if (!save.seen[def.id]) { save.seen[def.id] = 1; persist(); }
  return { def, grp, parts, body, shadow, x: 0, z, hp, max: hp, t: 0, cd: 2.2, flash: 0, atk: 0, melee: 0, dead: false, deadT: 0, anim: 0, hitW: 1.7 * def.scale, D };
}

// ================================================================ start / clear a run
function clearWorld() {
  for (const o of objs) if (o.alive) removeObj(o);
  objs.length = 0; enemies.length = 0; bullets.length = 0; fx.length = 0;
  for (const w of warns) scene.remove(w.mesh); warns.length = 0;
  for (const f of flying) scene.remove(f.mesh); flying.length = 0;
  if (boss) { scene.remove(boss.grp); scene.remove(boss.shadow); boss = null; }
  if (finishLine) { scene.remove(finishLine); finishLine = null; }
}
let finishLine = null;
function makeFinish(z, W) {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 16; const c = cv.getContext('2d');
  for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(i * 4, j * 4, 4, 4); }
  const tex = new THREE.CanvasTexture(cv); tex.magFilter = THREE.NearestFilter;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, 1.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex }));
  m.position.set(0, 0.02, z); scene.add(m); return m;
}

function prepare(kind, L) {
  clearWorld();
  const endless = kind === 'endless';
  let lv;
  if (endless) {
    const lanes = laneSetup(3);
    lv = { L: 0, D: 3, lanes, len: Infinity, ev: [], isBoss: false, world: WORLDS[Math.floor(Math.random() * WORLDS.length)], boss: null };
  } else lv = genLevel(L);
  G = { kind, lv, L, W: lv.lanes.W, count: startCount(), shown: 0, gun: save.locked ? save.lockGun : 0, x: 0, tx: 0, z: 0, speed: 8,
    phase: 'run', ei: 0, fireT: 0, coins: 0, kills: 0, gates: 0, obst: 0, crates: 0, rescued: 0, maxCount: 0, rowsUsed: new Set(),
    rewardMult: 1, rewardEnd: 0, endT: 0, shake: 0, hurtT: 0, genZ: 30, genR: rng(Date.now() & 0xffff), miles: [], fence: null, talkQ: [], rx: 0.5, t: 0, over: false };
  setWorld(lv.world, G.W, lv.lanes.xs.length);
  layoutScenery(G.W, 0, (L || 99) * 31);
  ox = new Float32Array(HUNTER_CAP); oz = new Float32Array(HUNTER_CAP);
  if (!endless) { finishLine = makeFinish(lv.len, G.W); }
  updateHUD(true);
}

// ================================================================ the squad (formation)
let ox = new Float32Array(HUNTER_CAP), oz = new Float32Array(HUNTER_CAP);
function updateSquad(dt) {
  const shown = Math.min(HUNTER_CAP, Math.max(0, Math.round(G.count)));
  const half = G.W / 2 - 0.4;
  const sp = Math.min(0.5, (half * 0.95) / Math.sqrt(Math.max(shown, 1)) * 1.25);
  G.rx = Math.max(0.35, sp * Math.sqrt(shown) * 0.8);
  for (let i = 0; i < shown; i++) {
    const a = i * 2.39996, rr = sp * Math.sqrt(i + 0.3) * 0.8;
    const tx = Math.cos(a) * rr, tz = Math.sin(a) * rr * 0.85;
    if (i >= G.shown) { ox[i] = tx + (Math.random() - 0.5); oz[i] = tz - 1.5; }
    ox[i] = lerp(ox[i], tx, Math.min(1, dt * 6)); oz[i] = lerp(oz[i], tz, Math.min(1, dt * 6));
  }
  G.shown = shown;
  const running = mode === 'play' && (G.phase === 'run' || G.phase === 'reward');
  const scl = shown > 120 ? 0.82 : shown > 50 ? 0.92 : 1;
  for (let i = 0; i < shown; i++) {
    const bob = running ? Math.abs(Math.sin(T * 11 + i * 1.7)) * 0.08 : 0;
    DUM.position.set(G.x + ox[i], bob, G.z + oz[i]); DUM.rotation.set(running ? 0.08 : 0, Math.sin(i) * 0.08, running ? Math.sin(T * 11 + i) * 0.05 : 0);
    DUM.scale.setScalar(scl); DUM.updateMatrix(); hunterMesh.setMatrixAt(i, DUM.matrix);
  }
  hunterMesh.count = shown; hunterMesh.instanceMatrix.needsUpdate = true;
}
function loseHunters(n, why) {
  n = Math.min(Math.ceil(n), Math.round(G.count));
  if (n <= 0) return;
  const before = G.shown;
  G.count -= n;
  for (let i = 0; i < Math.min(n, 18); i++) {
    const k = Math.floor(Math.random() * Math.max(1, before));
    burst(G.x + ox[k], 0.5, G.z + oz[k], 0xff8a2a, 3);
  }
  G.hurtT = 0.35; G.shake = Math.max(G.shake, 0.25); SFX.hurt(); buzz(30);
  popText(G.x, 2.2, G.z, '-' + fmt(n), '#ff5a5a');
  $('flash').style.opacity = 1; setTimeout(() => $('flash').style.opacity = 0, 120);
}
function gainHunters(n) {
  n = Math.round(n); if (!n) return;
  G.count += n; G.maxCount = Math.max(G.maxCount, G.count);
  task('squad', G.count, true);
}

// ================================================================ shooting
function fire(dt) {
  if (G.count < 1) return;
  G.fireT -= dt;
  const iv = 0.1 / Math.sqrt(upEff('rate'));
  while (G.fireT <= 0) {
    G.fireT += iv;
    const gun = GUNS[G.gun], shooters = Math.min(G.shown, 7), dps = dpsOf(G.count, G.gun);
    const dmg = dps * iv / (shooters * gun.pel);
    for (let s = 0; s < shooters; s++) {
      const k = Math.floor(Math.random() * G.shown);
      const bx = G.x + ox[k], bz = G.z + oz[k] + 0.6;
      for (let p = 0; p < gun.pel; p++) {
        const a = (Math.random() - 0.5) * 2 * gun.spread + ox[k] * 0.025 + (gun.pel > 1 ? (p - (gun.pel - 1) / 2) * gun.spread * 0.8 : 0);
        if (bullets.length < 480) bullets.push({ x: bx, z: bz, vx: Math.sin(a) * 40, vz: Math.cos(a) * 40, life: 0.85, dmg, pierce: gun.pierce || 0, splash: gun.splash || 0, last: null });
      }
    }
    SFX.shoot();
  }
}
function damageEnemy(e, d) {
  e.hp -= d; e.flash = 0.08;
  if (e.hp <= 0 && !e.dead) killEnemy(e);
}
function killEnemy(e) {
  e.dead = true; G.kills++; G.coins += 1; task('kills', 1);
  burst(e.x, 0.6 + (e.y || 0), e.z, e.t === 'crawl' ? 0xeeeeee : e.t === 'frog' ? 0x5ac85a : e.t === 'jack' ? 0xc8a070 : e.t === 'moth' ? 0x8a6a8a : 0x8aa070, 4);
  if (Math.random() < 0.3) SFX.pop();
}
function updateBullets(dt) {
  const front = G.z + 34;
  const act = enemies.filter(e => !e.dead && e.z < front);
  const targets = objs.filter(o => o.alive && o.kind !== 'fence' && o.z < front && (o.kind !== 'gate' || !G.rowsUsed.has(o.row)));
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    const z0 = b.z, x0 = b.x;
    b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt;
    let dead = b.life <= 0 || Math.abs(b.x) > G.W / 2 + 1;
    if (!dead) {
      // gates and obstacles stop bullets
      for (const o of targets) {
        if (o.z < z0 - 0.4 || o.z > b.z + 0.4) continue;
        const ox_ = o.kind === 'gate' ? o.curX : o.x;
        if (Math.abs(b.x - ox_) > o.w / (o.kind === 'gate' ? 2 : 1)) continue;
        hitObj(o, b.dmg); dead = true; break;
      }
    }
    if (!dead) {
      for (const e of act) {
        if (e.dead || e === b.last) continue;
        if (e.z + e.r < z0 || e.z - e.r > b.z) continue;
        if (Math.abs(e.x - b.x) > e.r) continue;
        damageEnemy(e, b.dmg);
        if (b.splash) { for (const e2 of act) if (e2 !== e && !e2.dead && Math.hypot(e2.x - e.x, e2.z - e.z) < b.splash) damageEnemy(e2, b.dmg * 0.5); burst(e.x, 0.6, e.z, 0xfff07a, 3); }
        if (b.pierce > 0) { b.pierce--; b.last = e; } else { dead = true; }
        break;
      }
    }
    if (!dead && boss && !boss.dead && b.z >= boss.z - 1.5 && z0 <= boss.z + 0.5 && Math.abs(b.x - boss.x) < boss.hitW) {
      boss.hp -= b.dmg; dead = true;
      if (boss.flashCd <= 0) { boss.flash = 0.05; boss.flashCd = 0.22; }
      if (Math.random() < 0.15) burst(b.x, 2 + Math.random() * 2, boss.z - 1, 0xffe08a, 1);
      if (boss.hp <= 0) bossDie();
    }
    if (dead) bullets.splice(i, 1);
  }
}
function hitObj(o, d) {
  if (o.kind === 'gate') {
    o.acc += d;
    if (o.t === 'div') { if (o.acc >= o.need) { o.t = 'mul'; o.v = 2; o.cap = 3; o.step = o.need / 4; o.acc = 0; SFX.good(); popText(o.curX, 2.6, o.z, 'FLIPPED!', '#7aff9a'); } }
    else while (o.acc >= o.step) {
      o.acc -= o.step;
      if (o.t === 'add' && o.v < o.cap) o.v += 1;
      else if (o.t === 'mul' && o.v < o.cap - 0.01) o.v = Math.round((o.v + 0.1) * 10) / 10;
      else { o.acc = 0; break; }
    }
    refreshGate(o); o.punch = 0.1;
    return;
  }
  o.hp -= d; o.punch = 0.1;
  if (Math.random() < 0.2) SFX.hit();
  if (o.hp <= 0) breakObj(o, true); else refreshObst(o);
}
function breakObj(o, shot) {
  burst(o.x, 0.8, o.z, o.kind === 'logs' ? 0x8a5a2c : o.kind === 'crate' ? 0x6a7a3a : o.kind === 'cage' ? 0xb0b8c4 : 0xffd23f, 10);
  removeObj(o); G.shake = Math.max(G.shake, 0.12);
  if (o.kind === 'reward') { if (shot) { G.rewardMult = Math.max(G.rewardMult, o.mult); popText(0, 2.4, o.z, '×' + o.mult, '#ffd23f'); SFX.coin(); } return; }
  G.obst++; task('obst', 1); G.coins += 3;
  if (!shot) return;
  if (o.kind === 'crate') {
    G.crates++; task('crates', 1);
    if (G.gun < GUNS.length - 1) { G.gun++; banner('GUN UP!', GUNS[G.gun].name, true); SFX.gun(); buzz(40); }
    else { G.coins += 25; banner('MAX GUN!', '+25 coins', true); SFX.coin(); }
  } else if (o.kind === 'cage') {
    gainHunters(o.give); G.rescued += o.give; task('rescue', o.give); SFX.good();
    popText(o.x, 2.2, o.z, '+' + o.give + ' 🧢', '#7aff9a');
  } else SFX.pop();
}

// ================================================================ objects, enemies, boss
function spawnAhead() {
  const ev = G.lv.ev;
  while (G.ei < ev.length && ev[G.ei].z < G.z + 80) {
    const e = ev[G.ei], rowId = G.ei; G.ei++;
    if (e.type === 'gates') for (const g of e.row) { const o = makeGate(g, e.z, rowId); o.curX = g.x; objs.push(o); }
    else if (e.type === 'obst') for (const o of e.row) objs.push(makeObst(o, e.z));
    else if (e.type === 'fence') objs.push(makeFence(e));
    else if (e.type === 'pack') for (const p of e.list) addEnemy(p.t, p.x, p.z, G.kind === 'endless' ? e.D : G.lv.D);
  }
  if (G.kind === 'endless') {
    while (G.genZ < G.z + 90) {
      const D = 3 + G.genZ / 55, r = G.genR, p = r();
      const kind = p < 0.3 ? 'gates' : p < 0.62 ? 'pack' : p < 0.85 ? 'obst' : 'mover';
      const before = ev.length;
      const opts = kind === 'obst' && r() < 0.35 ? { crate: Math.floor(r() * 3) } : {};
      G.genZ = genChunk(ev, G.genZ, D, r, G.lv.lanes, kind, opts);
      for (let i = before; i < ev.length; i++) ev[i].D = D;
    }
  }
}
function updateObjs(dt) {
  const front = G.z + G.rx * 0.8;
  for (const o of objs) {
    if (!o.alive) continue;
    if (o.punch > 0) { o.punch -= dt; const s = 1 + Math.max(0, o.punch) * 1.2; if (o.grp) o.grp.scale.setScalar(s); }
    if (o.kind === 'gate') {
      if (o.mover) { o.curX = Math.sin(G.t * o.mover.sp + o.mover.ph) * o.mover.amp; o.grp.position.x = o.curX; }
      if (!G.rowsUsed.has(o.row) && G.z >= o.z) {
        G.rowsUsed.add(o.row);
        const row = objs.filter(q => q.kind === 'gate' && q.row === o.row && q.alive);
        const hit = row.find(q => Math.abs(G.x - q.curX) <= q.w / 2 + 0.1);
        if (hit) applyGate(hit);
        for (const q of row) { if (q !== hit) q.grp.scale.setScalar(0.85); fadeOut(q); }
      }
      continue;
    }
    if (o.kind === 'fence') { if (G.z > o.z1 + 4) removeObj(o); continue; }
    // crashing into an obstacle costs hunters
    if (o.z - 0.5 < front && o.z > G.z - G.rx - 1 && Math.abs(G.x - o.x) < o.w + G.rx * 0.7) {
      const per = 3 * hpS(G.kind === 'endless' ? 3 + G.z / 55 : G.lv.D);
      const lost = Math.ceil(o.hp / per);
      if (o.kind === 'reward') {
        if (G.count - lost >= 1) { G.rewardMult = Math.max(G.rewardMult, o.mult); popText(0, 2.4, o.z, '×' + o.mult, '#ffd23f'); }
        loseHunters(lost); breakObj(o, false);
      } else { loseHunters(lost); breakObj(o, false); }
      continue;
    }
    if (o.z < G.z - 8) removeObj(o);
  }
  for (let i = objs.length - 1; i >= 0; i--) if (!objs[i].alive) objs.splice(i, 1);
}
function fadeOut(o) { o.fade = 0.3; setTimeout(() => { if (o.alive) removeObj(o); }, 300); }
function applyGate(o) {
  G.gates++; task('gates', 1);
  if (o.t === 'add') {
    if (o.v >= 0) { gainHunters(o.v); SFX.good(); popText(G.x, 2.4, G.z, '+' + fmt(o.v), '#7aff9a'); }
    else { loseHunters(-o.v); SFX.bad(); }
  } else if (o.t === 'mul') {
    const add = Math.round(G.count * o.v) - Math.round(G.count); gainHunters(add); SFX.good(); popText(G.x, 2.4, G.z, '×' + o.v, '#ffd23f');
  } else { const lost = Math.round(G.count) - Math.round(G.count / o.v); loseHunters(lost); SFX.bad(); }
  buzz(20);
}
function updateEnemies(dt) {
  const front = G.z + G.rx * 0.7;
  for (const e of enemies) {
    if (e.dead) continue;
    const c = CRYPTIDS[e.t], dz = e.z - G.z;
    if (e.flash > 0) e.flash -= dt;
    if (e.st === 0 && dz < c.trig) e.st = 1;
    if (e.frozen) continue;
    e.ph += dt * (e.st ? 10 : 3);
    if (e.st === 1) {
      const dx = G.x - e.x, d = Math.hypot(dx, dz) || 1;
      let sp = c.sp;
      if (e.t === 'crawl') e.x += Math.sin(e.ph * 0.35) * dt * 2;
      if (e.t === 'frog') { e.hop -= dt; if (e.hop <= 0) { e.hop = 1.1 + Math.random() * 0.6; e.vx = clamp(dx, -3, 3) * 1.2; } e.x += e.vx * dt; e.vx *= 0.94; e.y = Math.max(0, Math.sin(Math.max(0, e.hop - 0.6) * 6) * 0.8); }
      e.x += dx / d * sp * dt * 0.55;
      e.z -= sp * dt;
      e.x = clamp(e.x, -G.W / 2 + 0.3, G.W / 2 - 0.3);
    } else e.x += Math.sin(e.ph) * dt * 0.2;
    if (c.fly) e.y = 1.3 + Math.sin(e.ph * 0.8) * 0.3 - (e.st && dz < 4 ? (4 - dz) * 0.25 : 0);
    if (e.z - e.r < front && e.z > G.z - G.rx - 1.5 && Math.abs(e.x - G.x) < G.rx + e.r) {
      e.dead = true; loseHunters(c.bite); burst(e.x, 0.6, e.z, 0xff8a2a, 2);
    } else if (e.z < G.z - 6) e.dead = true;
  }
  for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].dead) enemies.splice(i, 1);
}
function drawEnemies() {
  const counts = {}; for (const k of CKEYS) counts[k] = 0;
  let sh = 0;
  for (const e of enemies) {
    const m = enemyMesh[e.t], i = counts[e.t]++; if (i >= 320) continue;
    const c = CRYPTIDS[e.t];
    const bob = e.st ? Math.abs(Math.sin(e.ph)) * 0.1 : 0;
    DUM.position.set(e.x, (e.y || 0) + bob, e.z);
    DUM.rotation.set(e.st ? -0.12 : 0, Math.PI + (e.st ? Math.atan2(G.x - e.x, -(G.z - e.z)) * 0.5 : 0), Math.sin(e.ph) * (e.st ? 0.1 : 0.03));
    const s = c.s * (e.boss ? 1.4 : 1);
    if (c.fly) DUM.scale.set(s * (0.75 + Math.abs(Math.sin(e.ph * 1.6)) * 0.35), s, s); else DUM.scale.setScalar(s);
    DUM.updateMatrix(); m.setMatrixAt(i, DUM.matrix);
    const f = e.flash > 0 ? 2.2 : 1; COL.setRGB(f, f, f); m.setColorAt(i, COL);
    if (sh < 900) { DUM.position.set(e.x, 0.02, e.z); DUM.rotation.set(0, 0, 0); DUM.scale.setScalar(e.r * 2.2); DUM.updateMatrix(); shadowMesh.setMatrixAt(sh++, DUM.matrix); }
  }
  for (const k of CKEYS) { const m = enemyMesh[k]; m.count = Math.min(320, counts[k]); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  // squad shadow blobs
  for (let i = 0; i < G.shown && sh < 900; i++) { DUM.position.set(G.x + ox[i], 0.02, G.z + oz[i]); DUM.rotation.set(0, 0, 0); DUM.scale.setScalar(0.55); DUM.updateMatrix(); shadowMesh.setMatrixAt(sh++, DUM.matrix); }
  shadowMesh.count = sh; shadowMesh.instanceMatrix.needsUpdate = true;
}

// ---- boss fight
function updateBoss(dt) {
  if (!boss) return;
  const b = boss, def = b.def;
  b.t += dt; b.anim += dt;
  if (b.dead) {
    b.deadT += dt; b.grp.rotation.x = Math.min(1.4, b.deadT * 1.5); b.grp.position.y = -b.deadT * 0.6;
    if (b.deadT > 0.2 && Math.random() < 0.5) burst(b.x + (Math.random() - 0.5) * 3, 1 + Math.random() * 3, b.z, 0xffc84a, 2);
    return;
  }
  if (b.flash > 0) b.flash -= dt;
  b.flashCd = (b.flashCd || 0) - dt;
  // walk toward the squad until close, then swing
  const stopAt = G.z + 7 + def.scale * 0.6;
  if (b.z > stopAt) b.z -= dt * (b.z > stopAt + 8 ? 3.5 : 1.2);
  else { b.melee -= dt; if (b.melee <= 0) { b.melee = 0.9; loseHunters(Math.max(2, G.count * 0.07)); b.atk = 0.5; G.shake = 0.4; } }
  if (def.teleport) { b.tp = (b.tp || 4) - dt; if (b.tp <= 0) { b.tp = 4 + Math.random() * 2; b.x = (Math.random() < 0.5 ? -1 : 1) * G.W * 0.25; burst(b.x, 2, b.z, 0xff8a1a, 10); } }
  else b.x = lerp(b.x, clamp(G.x * 0.4, -1.5, 1.5), dt * 0.5);
  const fly = def.fly ? def.fly + Math.sin(b.anim * 2) * 0.3 : 0;
  b.grp.position.set(b.x, fly, b.z); b.shadow.position.set(b.x, 0.03, b.z);
  b.body.position.y = Math.abs(Math.sin(b.anim * 3)) * 0.08;
  const swing = b.atk > 0 ? Math.sin((0.5 - b.atk) * 12) * 0.9 : 0;
  b.atk -= dt;
  b.parts.forEach((p, i) => {
    const s = i ? 1 : -1;
    if (def.kind === 'wings') { p.rotation.y = s * (Math.sin(b.anim * (def.fly ? 6 : 3)) * 0.35); p.rotation.z = 0; }
    else p.rotation.x = Math.sin(b.anim * 3 + i * Math.PI) * 0.25 - swing;
  });
  b.grp.traverse(o => { if (o.isMesh) o.material = b.flash > 0 ? FLASH_MAT : MAT; });
  // special attacks
  b.cd -= dt;
  if (b.cd <= 0) {
    b.cd = Math.max(2.0, 3.4 - b.D * 0.02);
    const sk = def.skills[b.si = ((b.si ?? -1) + 1) % def.skills.length];
    b.atk = 0.5; doSkill(sk);
  }
}
const FLASH_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: 0.3 });
function warnMesh(geo) {
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0.35, depthWrite: false }));
  m.position.y = 0.04; scene.add(m); return m;
}
function doSkill(sk) {
  const W = G.W, def = boss.def;
  SFX.warn();
  if (sk === 'slam') {
    const side = G.x < 0 ? -1 : 1;
    const m = warnMesh(new THREE.PlaneGeometry(W / 2, 9).rotateX(-Math.PI / 2)); m.position.set(side * W / 4, 0.04, G.z + 1.5);
    warns.push({ kind: 'rect', mesh: m, x: side * W / 4, hw: W / 4, t: 0, dur: 1.4, frac: 0.3 });
    talkMaybe('Ground slam! Move to the other side!');
  } else if (sk === 'lob') {
    for (let i = 0; i < 3; i++) {
      const x = clamp(G.x + (i === 0 ? 0 : (i === 1 ? -1 : 1) * (1.8 + Math.random() * 1.2)), -W / 2 + 1, W / 2 - 1), z = G.z + (Math.random() - 0.3) * 2;
      const m = warnMesh(new THREE.CircleGeometry(1.5, 24).rotateX(-Math.PI / 2)); m.position.set(x, 0.05, z);
      const rock = new THREE.Mesh(GEO.boulder, def.id === 'jersey' ? FIRE_MAT : def.id === 'thunder' ? BOLT_MAT : def.id === 'flatwoods' ? GAS_MAT : MAT);
      rock.scale.setScalar(def.id === 'thunder' ? 0.6 : 1); scene.add(rock);
      flying.push({ mesh: rock, x0: boss.x, z0: boss.z - 1, x, z, t: 0, dur: 1.5 + i * 0.12 });
      warns.push({ kind: 'circle', mesh: m, x, z, r: 1.5, t: 0, dur: 1.5 + i * 0.12, frac: 0.15 });
    }
    talkMaybe('Incoming! Stay out of the red circles!');
  } else if (sk === 'dive' || sk === 'beam') {
    const x = clamp(G.x, -W / 2 + 1.3, W / 2 - 1.3);
    const len = sk === 'beam' ? boss.z - G.z + 4 : 12;
    const m = warnMesh(new THREE.PlaneGeometry(2.6, len).rotateX(-Math.PI / 2)); m.position.set(x, 0.05, sk === 'beam' ? G.z - 4 + len / 2 : G.z + 2);
    warns.push({ kind: 'rect', mesh: m, x, hw: 1.3, t: 0, dur: sk === 'beam' ? 1.1 : 1.2, frac: 0.28, beam: sk === 'beam', dive: sk === 'dive' });
    talkMaybe(sk === 'beam' ? 'Beam! Get out of that lane!' : 'It is diving! Dodge the red strip!');
  } else if (sk === 'summon') {
    const n = Math.round(5 + boss.D * 0.5);
    for (let i = 0; i < n; i++) addEnemy(def.minion, (Math.random() - 0.5) * (W - 1), boss.z - 2 - Math.random() * 2, boss.D, { st: 1 });
    talkMaybe('It called for help! Shoot them down!');
  }
}
const FIRE_MAT = new THREE.MeshBasicMaterial({ color: 0xff7a1a });
const BOLT_MAT = new THREE.MeshBasicMaterial({ color: 0x8ad8ff });
const GAS_MAT = new THREE.MeshBasicMaterial({ color: 0x9aff6a });
function updateWarns(dt) {
  for (let i = warns.length - 1; i >= 0; i--) {
    const w = warns[i]; w.t += dt;
    w.mesh.material.opacity = 0.25 + Math.abs(Math.sin(w.t * 10)) * 0.3;
    if (w.t >= w.dur) {
      let hit = false;
      if (w.kind === 'rect') hit = Math.abs(G.x - w.x) < w.hw + G.rx * 0.3;
      else hit = Math.hypot(G.x - w.x, G.z - w.z) < w.r + G.rx * 0.35;
      if (hit && G.count > 0) loseHunters(Math.max(2, G.count * w.frac));
      const cx = w.x, cz = w.kind === 'rect' ? G.z + 1 : w.z;
      for (let k = 0; k < 14; k++) burst(cx + (Math.random() - 0.5) * (w.hw || w.r) * 2, 0.3, cz + (Math.random() - 0.5) * 4, w.beam ? 0x8af0ff : 0xd8c8a8, 1);
      G.shake = Math.max(G.shake, 0.35); SFX.boom();
      scene.remove(w.mesh); w.mesh.geometry.dispose(); warns.splice(i, 1);
    }
  }
  for (let i = flying.length - 1; i >= 0; i--) {
    const f = flying[i]; f.t += dt; const k = Math.min(1, f.t / f.dur);
    f.mesh.position.set(lerp(f.x0, f.x, k), 4 + Math.sin(k * Math.PI) * 6 - k * 4, lerp(f.z0, f.z, k));
    f.mesh.rotation.x += dt * 5;
    if (k >= 1) { scene.remove(f.mesh); flying.splice(i, 1); }
  }
}
function bossDie() {
  boss.dead = true; SFX.roar(); SFX.boom(); G.shake = 0.8; buzz(120);
  for (let i = 0; i < 40; i++) burst(boss.x + (Math.random() - 0.5) * 4, Math.random() * 5, boss.z, 0xffc84a, 1);
  for (const e of enemies) if (!e.dead) killEnemy(e);
  for (const w of warns) scene.remove(w.mesh); warns.length = 0;
  G.coins += 60 + G.L * 4; task('boss', 1);
  banner(boss.def.name, 'DEFEATED!', true);
  setTimeout(() => { if (G && !G.over) win(); }, 1800);
}

// ================================================================ effects
function burst(x, y, z, color, n) {
  for (let i = 0; i < n; i++) {
    if (fx.length > 590) fx.shift();
    fx.push({ x, y, z, vx: (Math.random() - 0.5) * 5, vy: 2 + Math.random() * 4, vz: (Math.random() - 0.3) * 5, life: 0.5 + Math.random() * 0.4, c: color, s: 0.7 + Math.random() * 0.8 });
  }
}
function updateFx(dt) {
  let n = 0;
  for (let i = fx.length - 1; i >= 0; i--) {
    const p = fx[i]; p.life -= dt; if (p.life <= 0) { fx.splice(i, 1); continue; }
    p.vy -= 14 * dt; p.x += p.vx * dt; p.y = Math.max(0.05, p.y + p.vy * dt); p.z += p.vz * dt;
  }
  for (const p of fx) {
    DUM.position.set(p.x, p.y, p.z); DUM.rotation.set(p.life * 8, p.life * 6, 0); DUM.scale.setScalar(p.s * Math.min(1, p.life * 3)); DUM.updateMatrix();
    fxMesh.setMatrixAt(n, DUM.matrix); COL.set(p.c); fxMesh.setColorAt(n, COL); n++;
  }
  fxMesh.count = n; fxMesh.instanceMatrix.needsUpdate = true; if (fxMesh.instanceColor) fxMesh.instanceColor.needsUpdate = true;
  // bullets
  let k = 0;
  for (const b of bullets) { DUM.position.set(b.x, 0.6, b.z); DUM.rotation.set(0, Math.atan2(b.vx, b.vz), 0); DUM.scale.setScalar(1); DUM.updateMatrix(); bulletMesh.setMatrixAt(k++, DUM.matrix); }
  bulletMesh.count = k; bulletMesh.instanceMatrix.needsUpdate = true;
}
function popText(x, y, z, text, color) {
  const v = new THREE.Vector3(x, y, z).project(camera);
  const d = document.createElement('div');
  d.className = 'out'; d.textContent = text;
  d.style.cssText = `position:fixed;left:${(v.x + 1) / 2 * innerWidth}px;top:${(1 - v.y) / 2 * innerHeight}px;transform:translate(-50%,-50%);font:900 26px Trebuchet MS,Arial;color:${color};pointer-events:none;z-index:7;transition:transform .9s,opacity .9s`;
  document.body.appendChild(d);
  requestAnimationFrame(() => { d.style.transform = 'translate(-50%,-160%) scale(1.15)'; d.style.opacity = '0'; });
  setTimeout(() => d.remove(), 950);
}
let bannerT = null;
function banner(text, sub, good) {
  const b = $('banner'); b.innerHTML = text + (sub ? '<small>' + sub + '</small>' : ''); b.className = 'show' + (good ? ' good' : '');
  clearTimeout(bannerT); bannerT = setTimeout(() => b.className = good ? 'good' : '', 1500);
}
let talkT = null, talkLast = 0;
function talk(text, ms = 2600) {
  const t = $('talk'); t.querySelector('span').textContent = text; t.classList.add('show');
  clearTimeout(talkT); talkT = setTimeout(() => t.classList.remove('show'), ms);
}
function talkMaybe(text) { if (G.L <= 10 && performance.now() - talkLast > 5000) { talkLast = performance.now(); talk(text, 1800); } }

// ================================================================ main update
function update(dt) {
  G.t += dt;
  if (G.hurtT > 0) G.hurtT -= dt;
  G.x = lerp(G.x, G.tx, Math.min(1, dt * 14));
  const lim = Math.max(0.4, G.W / 2 - Math.min(G.rx, G.W / 2 - 0.6) * 0.75 - 0.3);
  G.tx = clamp(G.tx, -lim, lim); G.x = clamp(G.x, -lim, lim);
  // a fence between lanes: you have to stay on the side you picked
  for (const o of objs) if (o.kind === 'fence' && o.alive && G.z > o.z - 1 && G.z < o.z1) {
    if (!G.fence || G.fence.o !== o) G.fence = { o, side: G.x < 0 ? -1 : 1 };
    const m = 0.3 + G.rx * 0.6;
    if (G.fence.side < 0) { G.x = Math.min(G.x, -m); G.tx = Math.min(G.tx, -m); } else { G.x = Math.max(G.x, m); G.tx = Math.max(G.tx, m); }
  }
  if (G.phase === 'run' || G.phase === 'reward') G.z += G.speed * dt;
  if (G.kind === 'endless') {
    const m = Math.floor(G.z);
    for (const [d, c] of MILES) if (m >= d && !G.miles.includes(d)) { G.miles.push(d); G.coins += c; banner(d + ' m!', '+' + c + ' coins', true); SFX.coin(); }
  } else if (G.phase === 'run' && G.z >= G.lv.len) {
    if (G.lv.isBoss) startBoss(); else startReward();
  }
  spawnAhead();
  updateSquad(dt);
  if (G.count >= 1) fire(dt);
  updateBullets(dt);
  updateObjs(dt);
  updateEnemies(dt);
  updateBoss(dt);
  updateWarns(dt);
  if (G.phase === 'reward' && !G.over) {
    if (G.count < 1 || G.z > G.rewardEnd) { G.count = Math.max(0, G.count); win(); }
  } else if (G.count < 1 && !G.over) { G.count = 0; lose(); }
  task('dps', dpsOf(G.count, G.gun), true);
  updateHUD();
}
function startBoss() {
  G.phase = 'boss'; G.z = G.lv.len;
  const def = G.lv.boss;
  boss = makeBoss(def, G.z + 30, G.lv.D, G.L);
  $('bossWrap').classList.remove('hide'); $('bossName').textContent = def.name;
  SFX.roar(); G.shake = 0.6; music('boss');
  banner(def.name, 'BOSS FIGHT!', false);
}
function startReward() {
  G.phase = 'reward';
  const z0 = G.lv.len + 6;
  for (let i = 0; i < 8; i++) objs.push(makeReward(i, z0 + i * 6, G.W, G.lv.D));
  G.rewardEnd = z0 + 8 * 6;
  banner('FINISH!', 'Break the bonus walls!', true);
}

// ================================================================ camera + idle animation
const camPos = new THREE.Vector3(0, 10, -10), camLook = new THREE.Vector3();
function updateCamera(dt) {
  if (!G) return;
  const k = (portrait ? 1.22 : 1) * (1 + Math.min(0.45, Math.max(0, G.rx - 1.2) * 0.12));
  const bossy = G.phase === 'boss' ? 1 : 0;
  const tgt = new THREE.Vector3(G.x * 0.45, (8.5 + bossy * 2) * k, G.z - (8.5 + bossy * 2) * k);
  if (mode === 'home') { tgt.set(Math.sin(T * 0.25) * 2.5, portrait ? 4.4 : 3.4, G.z - (portrait ? 8 : 6.5)); }
  camPos.lerp(tgt, Math.min(1, dt * (mode === 'home' ? 1.5 : 5)));
  camera.position.copy(camPos);
  if (G.shake > 0) { G.shake -= dt; camera.position.x += (Math.random() - 0.5) * G.shake; camera.position.y += (Math.random() - 0.5) * G.shake; }
  camLook.set(G.x * 0.3, mode === 'home' ? (portrait ? -0.6 : 0.4) : 0, G.z + (mode === 'home' ? 0.5 : 12 + bossy * 6));
  camera.lookAt(camLook);
  ground.position.set(G.x, -0.02, G.z + 60);
  road.position.z = Math.floor(G.z / ROAD_TILE) * ROAD_TILE + ROAD_LEN / 2 - 30;
  curbs.forEach(c => c.position.z = road.position.z);
  recycleScenery(camera.position.z);
}

// ================================================================ HUD
function updateHUD(force) {
  if (!G) return;
  const c = Math.max(0, Math.round(G.count));
  const v = new THREE.Vector3(G.x, 1.7 + Math.min(1.2, G.rx * 0.25), G.z + G.rx * 0.3).project(camera);
  const el = $('count');
  el.style.left = (v.x + 1) / 2 * innerWidth + 'px'; el.style.top = (1 - v.y) / 2 * innerHeight + 'px';
  if (el._v !== c || force) { el._v = c; el.textContent = fmt(c); }
  el.classList.toggle('hurt', G.hurtT > 0);
  $('coinPill').textContent = '🪙 ' + fmt(save.coins + Math.round(G.coins));
  if (G.kind === 'endless') { $('distPill').textContent = Math.floor(G.z) + ' m'; $('lvlText').textContent = 'Best ' + save.best + ' m'; $('prog').firstChild.style.width = Math.min(100, G.z / Math.max(250, save.best) * 100) + '%'; }
  else { $('lvlText').textContent = 'Level ' + G.L; $('prog').firstChild.style.width = Math.min(100, G.z / G.lv.len * 100) + '%'; }
  const gn = GUNS[G.gun].name;
  if ($('gunName')._v !== gn || force) { $('gunName')._v = gn; bulletMesh.material.color.set(GUNS[G.gun].col); $('gunName').innerHTML = '🔫 <b>' + gn + '</b> <span style="opacity:.7">Lv ' + (G.gun + 1) + '</span>'; }
  $('dpsText').textContent = 'DPS ' + fmt(dpsOf(Math.max(1, c), G.gun));
  if (boss) $('bossBar').firstChild.style.width = Math.max(0, boss.hp / boss.max * 100) + '%';
}

// ================================================================ screens
const SCREENS = ['home', 'pause', 'result', 'endRes', 'card', 'tasks', 'gift', 'book', 'settings'];
function showOnly(id) { for (const s of SCREENS) $(s).classList.toggle('hide', s !== id); }
function goHome() {
  mode = 'home'; showOnly('home'); $('hud').classList.add('hide');
  prepare(save.endless ? 'endless' : 'level', save.level);
  G.x = G.tx = 0;
  refreshHome(); music('home');
}
function refreshHome() {
  $('homeCoins').textContent = '🪙 ' + fmt(save.coins);
  const unlocked = save.level >= 7;
  if (!unlocked) save.endless = false;
  $('modeBtn').innerHTML = save.endless ? '♾️ ENDLESS MODE ⇄' : (unlocked ? '🗺️ ADVENTURE ⇄' : '🗺️ ADVENTURE · 🔒 Endless at level 7');
  $('playBtn').innerHTML = save.endless ? 'PLAY<small>Best: ' + save.best + ' m</small>' : 'PLAY<small>Level ' + save.level + (save.level % 5 === 0 ? ' · BOSS' : '') + '</small>';
  $('lockGun').textContent = GUNS[save.locked ? save.lockGun : 0].name;
  $('lockBtn').textContent = save.locked ? '🔒 LOCKED' : '🔓 UNLOCKED';
  $('lockBtn').classList.toggle('on', save.locked);
  $('lockBtn').disabled = save.lockGun === 0;
  $('gunLocker').title = 'Lock to start every level with your best gun.';
  const ups = $('ups'); ups.innerHTML = '';
  for (const u of UPS) {
    const lv = save.up[u.k], max = lv >= u.max, cost = upCost(u);
    const d = document.createElement('div'); d.className = 'up ' + u.k;
    d.innerHTML = `<div class="ic">${u.ic}</div><div class="nm">${u.name}</div><div class="lv">Lv ${lv}${u.k === 'squad' ? ' · ' + u.eff(lv) + ' 🧢' : ''}</div><button ${max || save.coins < cost ? 'disabled' : ''}>${max ? 'MAX' : '🪙 ' + fmt(cost)}</button>`;
    d.querySelector('button').onclick = () => buyUp(u);
    ups.appendChild(d);
  }
  ensureDaily();
  $('giftDot').classList.toggle('on', save.gift.last !== today());
  $('taskDot').classList.toggle('on', save.daily.list.some((t, i) => !save.daily.got[i] && (save.daily.prog[t.k] || 0) >= t.n));
  if (G) { G.count = startCount(); G.gun = save.locked ? save.lockGun : 0; }
}
function buyUp(u) {
  const cost = upCost(u); if (save.coins < cost || save.up[u.k] >= u.max) return;
  save.coins -= cost; save.up[u.k]++; task('ups', 1); persist(); SFX.coin(); buzz(15); refreshHome();
}
function startPlay() {
  audio();
  const L = save.level;
  prepare(save.endless ? 'endless' : 'level', L);
  showOnly(null); $('hud').classList.remove('hide'); $('bossWrap').classList.add('hide');
  $('distPill').classList.toggle('hide', !save.endless);
  // new cryptid or boss introduction
  const intro = [];
  if (!save.endless) {
    for (const k of CKEYS) if (CRYPTIDS[k].from === L && !save.seen['card_' + k]) intro.push(['NEW CRYPTID!', k, CRYPTIDS[k].name, CRYPTIDS[k].text]);
    if (G.lv.boss && !save.seen['card_' + G.lv.boss.id]) intro.push(['BOSS AHEAD!', G.lv.boss.id, G.lv.boss.name, G.lv.boss.text]);
  }
  const next = () => {
    if (intro.length) { const [h, k, n, t] = intro.shift(); save.seen['card_' + k] = 1; persist(); showCard(h, k, n, t, next); return; }
    showOnly(null); mode = 'ready'; $('ready').classList.remove('hide');
    $('hand').classList.toggle('hide', L > 2 && !save.endless);
    music('run');
  };
  next();
}
function showCard(h, k, n, t, done) {
  $('cardTitle').textContent = h; $('cardPic').src = 'img/guide/' + k + '.webp'; $('cardName').textContent = n; $('cardText').textContent = t;
  showOnly('card'); $('cardOk').onclick = () => { SFX.click(); done(); };
}
function beginRun() {
  if (mode !== 'ready') return;
  mode = 'play'; $('ready').classList.add('hide');
  if (G.kind === 'endless') talk('Go as far as you can! Beat your best record!');
  else if (G.L === 1) { setTimeout(() => talk('Hunter, there are cryptids up ahead!'), 300); setTimeout(() => talk('Drag left and right to aim. Shoot the gates to raise them!'), 3200); setTimeout(() => talk('Break the supply crates for a better gun!'), 8000); }
  else if (G.L === 2) talk('Spend your coins on upgrades between levels!');
  else if (G.lv.isBoss) talk('A big one is waiting at the end. Grow your squad!');
  else if (Math.random() < 0.3) talk(TIPS[Math.floor(Math.random() * TIPS.length)]);
}
function win() {
  if (G.over) return; G.over = true; mode = 'over';
  if (G.kind === 'endless') return endRun();
  const base = 20 + G.L * 8;
  const total = Math.round((G.coins + base) * upEff('rev') * G.rewardMult * (G.lv.isBoss ? 1.5 : 1));
  save.coins += total;
  const L = G.L; save.level = Math.max(save.level, L + 1);
  task('levels', 1); persist();
  SFX.win(); buzz([40, 60, 40]);
  setTimeout(() => {
    $('resTitle').textContent = 'YOU WIN!'; $('resTitle').style.color = '';
    $('resMsg').textContent = G.lv.isBoss ? G.lv.boss.name + ' is down!' : 'The road is safe. For now...';
    $('resCoins').textContent = '🪙 +' + fmt(total);
    $('resStats').innerHTML = `<div class="statLine">Cryptids defeated: <b>${G.kills}</b></div><div class="statLine">Hunters left: <b>${fmt(G.count)}</b>${G.rewardMult > 1 ? ' · Bonus <b>×' + G.rewardMult + '</b>' : ''}</div>`;
    const cap = Math.min(GUNS.length - 1, 1 + Math.floor(L / 5));
    const canLock = G.gun > 0 && (!save.locked || Math.min(G.gun, cap) !== save.lockGun);
    $('resGun').classList.toggle('hide', !canLock);
    if (canLock) {
      const g = Math.min(G.gun, cap);
      $('resGunText').textContent = 'You finished with the ' + GUNS[G.gun].name + '!' + (g < G.gun ? ' (You can lock up to the ' + GUNS[g].name + ' for now.)' : '');
      $('resLockBtn').disabled = false; $('resLockBtn').textContent = '🔒 Lock the ' + GUNS[g].name + ' as my start gun';
      $('resLockBtn').onclick = () => { save.lockGun = g; save.locked = true; persist(); SFX.gun(); $('resLockBtn').textContent = '🔒 Locked!'; $('resLockBtn').disabled = true; };
    }
    $('nextBtn').classList.remove('hide'); $('nextBtn').textContent = 'Next: Level ' + (L + 1);
    if (save.level === 7 && !save.endlessTold) { save.endlessTold = true; persist(); $('resMsg').textContent += ' Great job! Endless Mode is unlocked!'; }
    showOnly('result');
  }, 700);
}
function lose() {
  if (G.over) return; G.over = true; mode = 'over';
  if (G.kind === 'endless') return endRun();
  const earned = Math.round(G.coins * upEff('rev') * 0.5);
  save.coins += earned; persist();
  SFX.lose(); buzz(200);
  setTimeout(() => {
    $('resTitle').textContent = 'YOU LOSE!'; $('resTitle').style.color = '#ff6a6a';
    $('resMsg').textContent = 'The cryptids overran the squad! ' + TIPS[Math.floor(Math.random() * TIPS.length)];
    $('resCoins').textContent = '🪙 +' + fmt(earned);
    $('resStats').innerHTML = `<div class="statLine">Made it ${Math.min(100, Math.round(G.z / G.lv.len * 100))}% of the way</div><div class="statLine">Cryptids defeated: <b>${G.kills}</b></div>`;
    $('resGun').classList.add('hide'); $('nextBtn').classList.add('hide');
    showOnly('result');
  }, 900);
}
function endRun() {
  const m = Math.floor(G.z), best = save.best;
  const total = Math.round((G.coins + m / 5) * upEff('rev'));
  save.best = Math.max(save.best, m); save.coins += total; persist();
  SFX.lose();
  setTimeout(() => {
    $('endScore').textContent = m + ' m';
    $('endBest').textContent = m > best ? '🏆 NEW BEST!' : 'Best Score: ' + save.best + ' m';
    $('endMiles').innerHTML = MILES.map(([d, c]) => `<span class="${G.miles.includes(d) ? 'got' : ''}">${d}m<br>🪙${c}</span>`).join('');
    $('endCoins').textContent = '🪙 +' + fmt(total);
    showOnly('endRes');
  }, 800);
}

// ---- daily tasks and gift
function ensureDaily() {
  const d = today();
  if (save.daily.day === d) return;
  const r = rng([...d].reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
  const tier = save.level < 10 ? 0 : save.level < 25 ? 1 : 2;
  const pool = TASKS.filter(t => !t.minLevel || save.level >= t.minLevel);
  const list = [];
  while (list.length < 3 && pool.length) { const t = pool.splice(Math.floor(r() * pool.length), 1)[0]; list.push({ k: t.k, n: t.n[tier], t: t.t, max: !!t.max, reward: 80 + save.level * 12 + list.length * 40 }); }
  save.daily = { day: d, list, prog: {}, got: [] }; persist();
}
function task(k, v, isMax) {
  if (!save.daily.list.some(t => t.k === k)) return;
  const p = save.daily.prog;
  p[k] = isMax ? Math.max(p[k] || 0, Math.round(v)) : (p[k] || 0) + v;
  if (Math.random() < 0.05) persist();
}
function openTasks() {
  ensureDaily(); const list = $('taskList'); list.innerHTML = '';
  save.daily.list.forEach((t, i) => {
    const prog = Math.min(t.n, Math.floor(save.daily.prog[t.k] || 0)), done = prog >= t.n, got = save.daily.got[i];
    const d = document.createElement('div'); d.className = 'task';
    d.innerHTML = `<div class="tx">${t.t.replace('{0}', fmt(t.n))}<div class="bar"><i style="width:${prog / t.n * 100}%"></i></div><small>${fmt(prog)} / ${fmt(t.n)}</small></div><button ${!done || got ? 'disabled' : ''}>${got ? '✔ Done' : '🪙 ' + t.reward}</button>`;
    d.querySelector('button').onclick = () => { save.daily.got[i] = true; save.coins += t.reward; persist(); SFX.coin(); openTasks(); refreshHome(); };
    list.appendChild(d);
  });
  const now = new Date(), mid = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), h = Math.floor((mid - now) / 3.6e6), m = Math.floor((mid - now) / 6e4) % 60;
  $('taskReset').textContent = save.daily.got.filter(Boolean).length === 3 ? 'All tasks done! Come back tomorrow.' : `New tasks in ${h}h ${m}m`;
  showOnly('tasks');
}
function openGift() {
  const d = today(), y = today(new Date(Date.now() - 864e5));
  const can = save.gift.last !== d;
  let streak = save.gift.streak;
  if (can && save.gift.last !== y) streak = 0;
  const idx = can ? streak % 7 : (streak - 1 + 7) % 7;
  const grid = $('giftGrid'); grid.innerHTML = '';
  GIFTS.forEach((c, i) => {
    const el = document.createElement('div');
    el.className = 'gday' + (i === 6 ? ' big7' : '') + (i < idx || (!can && i === idx) ? ' done' : '') + (can && i === idx ? ' today' : '');
    el.innerHTML = `Day ${i + 1}<b>${i === 6 ? '🎁' : '🪙'}</b>${c}`; grid.appendChild(el);
  });
  $('giftClaim').disabled = !can; $('giftClaim').textContent = can ? 'CLAIM 🪙 ' + GIFTS[idx] : 'Come back tomorrow!';
  $('giftClaim').onclick = () => { save.coins += GIFTS[idx]; save.gift = { last: d, streak: streak + 1 }; persist(); SFX.win(); openGift(); refreshHome(); };
  showOnly('gift');
}
function openBook() {
  const list = $('bookList'); list.innerHTML = '';
  const entries = CKEYS.map(k => [k, CRYPTIDS[k].name, CRYPTIDS[k].text, 'Shows up from level ' + CRYPTIDS[k].from])
    .concat(BOSSES.map((b, i) => [b.id, b.name, b.text, 'Boss of level ' + (i + 1) * 5]));
  for (const [k, n, t, w] of entries) {
    const seen = save.seen[k];
    const d = document.createElement('div'); d.className = 'task';
    d.innerHTML = `<img src="img/guide/${k}.webp" style="width:64px;height:64px;${seen ? '' : 'filter:brightness(0) opacity(.6)'}"><div class="tx">${seen ? n : '???'}<br><small style="font-weight:600;color:#b8c6e8">${seen ? t : w}</small></div>`;
    list.appendChild(d);
  }
  showOnly('book');
}
function openSettings() {
  const set = (id, v) => { $(id).textContent = v ? 'ON' : 'OFF'; $(id).classList.toggle('off', !v); };
  set('setMusic', save.music); set('setSound', save.sound); set('setVib', save.vib);
  showOnly('settings');
}

// ---- buttons
$('playBtn').onclick = () => { SFX.click(); startPlay(); };
$('modeBtn').onclick = () => { audio(); if (save.level < 7) { talkHome('Beat level 6 to unlock Endless Mode!'); return; } save.endless = !save.endless; persist(); SFX.click(); goHome(); };
function talkHome(t) { $('modeBtn').innerHTML = t; setTimeout(refreshHome, 1600); }
$('lockBtn').onclick = () => { if (!save.lockGun) return; save.locked = !save.locked; persist(); SFX.click(); refreshHome(); };
$('giftBtn').onclick = () => { audio(); SFX.click(); openGift(); };
$('taskBtn').onclick = () => { audio(); SFX.click(); openTasks(); };
$('bookBtn').onclick = () => { audio(); SFX.click(); openBook(); };
$('gearBtn').onclick = () => { audio(); SFX.click(); openSettings(); };
for (const id of ['tasksClose', 'giftClose', 'bookClose', 'setClose']) $(id).onclick = () => { SFX.click(); showOnly('home'); refreshHome(); };
$('setMusic').onclick = () => { save.music = !save.music; persist(); openSettings(); };
$('setSound').onclick = () => { save.sound = !save.sound; persist(); openSettings(); };
$('setVib').onclick = () => { save.vib = !save.vib; persist(); openSettings(); };
$('cheatBtn').onclick = () => {
  const v = $('cheatIn').value.trim().toUpperCase(); $('cheatIn').value = '';
  if (v === CHEAT_CODE) { save.coins += 100000; persist(); SFX.win(); $('cheatBtn').textContent = '✔'; }
  else { SFX.bad(); $('cheatBtn').textContent = '✖'; }
  setTimeout(() => $('cheatBtn').textContent = 'OK', 1200);
};
$('resetBtn').onclick = () => { if (confirm('Erase all levels, coins and upgrades?')) { localStorage.removeItem(SAVE_KEY); loadSave(); goHome(); } };
function pause() { if (mode !== 'play' && mode !== 'ready') return; mode = 'paused'; showOnly('pause'); }
$('pauseBtn').onclick = pause;
$('resumeBtn').onclick = () => { mode = G && G.z > 0 ? 'play' : 'ready'; showOnly(null); if (mode === 'ready') $('ready').classList.remove('hide'); last = performance.now(); };
$('restartBtn').onclick = () => startPlay();
$('quitBtn').onclick = () => goHome();
$('nextBtn').onclick = () => startPlay();
$('retryBtn').onclick = () => startPlay();
$('resHomeBtn').onclick = () => goHome();
$('endAgainBtn').onclick = () => startPlay();
$('endHomeBtn').onclick = () => goHome();
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); persist(); } });
const capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
if (capApp) capApp.addListener('backButton', () => {
  if (mode === 'play' || mode === 'ready') pause();
  else if (mode === 'paused') $('resumeBtn').onclick();
  else if (!$('home').classList.contains('hide')) capApp.exitApp();
  else goHome();
});

// ---- input: drag anywhere to steer
let dragX = null;
const cvs = renderer.domElement;
function down(x) { dragX = x; audio(); if (mode === 'ready') beginRun(); }
cvs.addEventListener('pointerdown', e => down(e.clientX));
$('ready').addEventListener('pointerdown', e => down(e.clientX));
$('hud').addEventListener('pointerdown', e => { if (e.target.id !== 'pauseBtn') down(e.clientX); });
addEventListener('pointermove', e => {
  if (dragX == null || !G || (mode !== 'play' && mode !== 'ready')) return;
  G.tx += (e.clientX - dragX) * (G.W * 1.25 / Math.min(innerWidth, 640)); dragX = e.clientX;
});
addEventListener('pointerup', () => dragX = null);
addEventListener('pointercancel', () => dragX = null);
const keys = {};
addEventListener('keydown', e => {
  keys[e.key] = true;
  if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') { if (mode === 'play') pause(); else if (mode === 'paused') $('resumeBtn').onclick(); }
  if ((e.key === ' ' || e.key.startsWith('Arrow') || e.key === 'a' || e.key === 'd') && mode === 'ready') beginRun();
});
addEventListener('keyup', e => keys[e.key] = false);
$('hud').style.pointerEvents = 'auto';

// ================================================================ loop
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
  if (G) {
    if (mode === 'play') {
      const kd = (keys.ArrowLeft || keys.a ? -1 : 0) + (keys.ArrowRight || keys.d ? 1 : 0);
      if (kd) G.tx += kd * dt * 9;
      update(dt);
    } else if (mode !== 'paused') updateSquad(dt);
    if (mode !== 'paused') { updateFx(dt); drawEnemies(); }
    updateCamera(dt);
    if (mode !== 'play') updateHUD();
  }
  renderer.render(scene, camera);
}
goHome();
requestAnimationFrame(frame);

if (DEBUG) window.__cp = { get G() { return G; }, enemies, objs, save, persist, startPlay, beginRun, goHome, win: () => win(), lose: () => lose(), get boss() { return boss; }, set mode(v) { mode = v; }, get mode() { return mode; } };
})();

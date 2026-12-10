/* Frostfall Keep — ride, gather gold, build towers, hold the lodge.
   One file, three.js r149, no build step. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);

/* ================= SAVE ================= */
const SAVE_KEY = 'frostfall_keep_v1';
const save = Object.assign({ stars: {}, perks: {}, endlessBest: 0, mute: false }, (() => { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch (e) { return {}; } })());
const writeSave = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };
const perk = k => save.perks[k] || 0;

/* ================= AUDIO ================= */
let AC = null, master = null;
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = save.mute ? 0 : 0.5; master.connect(AC.destination); } catch (e) {} }
  if (AC && AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(f, dur, type = 'sine', vol = 0.2, f2 = 0, delay = 0) {
  if (!AC || save.mute) return;
  const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
let noiseBuf = null;
function noise(dur, vol = 0.2, freq = 1200, delay = 0) {
  if (!AC || save.mute) return;
  if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime + delay, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
}
let lastCoinSfx = 0;
const SFX = {
  coin() { const n = performance.now(); if (n - lastCoinSfx < 45) return; lastCoinSfx = n; tone(rand(1300, 1600), 0.09, 'square', 0.05, 2200); },
  pour() { tone(rand(700, 900), 0.05, 'triangle', 0.06); },
  hit() { noise(0.08, 0.12, 2500); },
  swing() { noise(0.1, 0.06, 900); },
  bolt() { noise(0.12, 0.08, 4000); tone(300, 0.1, 'sawtooth', 0.03, 120); },
  boom() { noise(0.4, 0.25, 500); tone(90, 0.3, 'sine', 0.2, 40); },
  frost() { tone(1800, 0.15, 'sine', 0.04, 2600); },
  build() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', 0.12, 0, i * 0.07)); },
  upgrade() { [659, 880, 1175].forEach((f, i) => tone(f, 0.22, 'square', 0.06, 0, i * 0.06)); },
  horn() { tone(196, 0.9, 'sawtooth', 0.09, 220); tone(294, 0.9, 'sawtooth', 0.05, 330, 0.05); },
  lodge() { tone(140, 0.25, 'square', 0.1, 70); },
  charge() { tone(200, 0.35, 'sawtooth', 0.08, 900); noise(0.3, 0.1, 1500); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.4, 'triangle', 0.13, 0, i * 0.12)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'sawtooth', 0.08, 0, i * 0.2)); },
  shatter() { for (let i = 0; i < 6; i++) tone(rand(1500, 3000), 0.2, 'sine', 0.05, 0, i * 0.04); noise(0.3, 0.1, 6000); },
  click() { tone(900, 0.05, 'square', 0.05); },
};

/* ================= THREE SETUP ================= */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
$('game').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xc9c1ee);
scene.fog = new THREE.Fog(0xc9c1ee, 50, 115);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.5, 250);

const hemi = new THREE.HemisphereLight(0xe2dcff, 0x6258a0, 0.62);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe8d0, 0.62);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 140 });
sun.shadow.bias = -0.0008;
scene.add(sun, sun.target);

const vig = document.createElement('div');
vig.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2;background:radial-gradient(ellipse at 50% 45%,transparent 50%,rgba(70,40,140,.42) 100%)';
document.body.appendChild(vig);

window.addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
});

/* ================= TEXTURES / MATERIALS ================= */
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); }
  return t;
}
const groundTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#ddd7f5'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * w, y = Math.random() * h, r = rand(10, 60);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const c = Math.random() < 0.5 ? '255,255,255' : '190,180,235';
    gr.addColorStop(0, `rgba(${c},0.35)`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr;
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { g.save(); g.translate(ox, oy); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${rand(0.4, 0.9)})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
}, 10);
const pathTex = canvasTex(128, 256, (g, w, h) => {
  for (let x = 0; x < w; x++) {
    const e = Math.min(x, w - 1 - x) / (w * 0.28), a = clamp(e, 0, 1);
    g.fillStyle = `rgba(176,142,138,${a * 0.95})`; g.fillRect(x, 0, 1, h);
  }
  g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 90; i++) {
    const x = rand(w * 0.15, w * 0.85), y = Math.random() * h, r = rand(6, 18);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const c = Math.random() < 0.5 ? '130,95,100' : '215,190,195';
    gr.addColorStop(0, `rgba(${c},0.35)`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(245,240,255,0.5)'; g.fillRect(rand(0, w), rand(0, h), 2, 2); }
  g.globalCompositeOperation = 'source-over';
});
pathTex.wrapT = THREE.RepeatWrapping;
const stoneTex = canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#4e5170'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) {
    const off = (r % 2) * 16;
    g.fillStyle = `hsl(232,${rand(10, 20)}%,${rand(34, 48)}%)`;
    g.fillRect(c * 32 + off - 16 + 2, r * 16 + 2, 28, 12);
  }
});
const woodTex = canvasTex(64, 64, (g, w, h) => {
  g.fillStyle = '#7a4a2c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(40,20,10,${rand(0.1, 0.3)})`; g.fillRect(0, Math.random() * h, w, 1); }
});
const roofTex = canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#7e4f5a'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 12) { g.fillStyle = 'rgba(50,20,30,0.5)'; g.fillRect(x, 0, 2, h); }
  for (let y = 0; y < h; y += 26) { g.fillStyle = 'rgba(255,220,230,0.12)'; g.fillRect(0, y, w, 3); }
});

const M = {};
const mat = (key, opts, Kind = THREE.MeshLambertMaterial) => M[key] || (M[key] = new Kind(opts));
mat('snow', { color: 0xffffff });
mat('ground', { map: groundTex });
mat('path', { map: pathTex, transparent: true, depthWrite: false });
mat('stone', { map: stoneTex });
mat('wood', { map: woodTex });
mat('darkwood', { color: 0x4a2c1c });
mat('roof', { map: roofTex });
mat('wall', { color: 0xe2c79c });
mat('beam', { color: 0x5a3622 });
mat('window', { color: 0xffd36a, emissive: 0xffb030, emissiveIntensity: 1 });
mat('pine', { color: 0x2e5a50 });
mat('pine2', { color: 0x3a6c5c });
mat('trunk', { color: 0x5a3a28 });
mat('rock', { color: 0x6e6a9a });
mat('red', { color: 0xc8283a });
mat('dred', { color: 0x8a1626 });
mat('steel', { color: 0xc9cfe0 }, THREE.MeshPhongMaterial);
mat('blue', { color: 0x3a62d8 }, THREE.MeshPhongMaterial);
mat('dblue', { color: 0x1f3488 });
mat('gold', { color: 0xffc22e, emissive: 0x7a4a00, emissiveIntensity: 0.55, shininess: 80, specular: 0xffffaa }, THREE.MeshPhongMaterial);
mat('green', { color: 0x2a8a4a });
mat('ice', { color: 0xaee8ff, emissive: 0x2a7aa8, emissiveIntensity: 0.35, transparent: true, opacity: 0.85, shininess: 120 }, THREE.MeshPhongMaterial);
mat('white', { color: 0xffffff });
mat('black', { color: 0x222233 });
mat('orange', { color: 0xff8a1a });
mat('bulbR', { color: 0xff4050, emissive: 0xff2030, emissiveIntensity: 1 });
mat('bulbG', { color: 0x50ff80, emissive: 0x20c040, emissiveIntensity: 1 });
mat('bulbY', { color: 0xffe060, emissive: 0xffc020, emissiveIntensity: 1 });
mat('bulbB', { color: 0x60a0ff, emissive: 0x3060ff, emissiveIntensity: 1 });
const BULBS = ['bulbR', 'bulbG', 'bulbY', 'bulbB'];

const G = {
  box: new THREE.BoxGeometry(1, 1, 1),
  sphere: new THREE.SphereGeometry(1, 14, 10),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 12),
  cone: new THREE.ConeGeometry(1, 1, 10),
  pyr: new THREE.ConeGeometry(1, 1, 4),
  coin: new THREE.CylinderGeometry(0.3, 0.3, 0.08, 16),
  bulb: new THREE.SphereGeometry(0.09, 6, 5),
  oct: new THREE.OctahedronGeometry(1, 0),
  dodec: new THREE.DodecahedronGeometry(1, 0),
  plane: new THREE.PlaneGeometry(1, 1),
};
G.pyr.rotateY(Math.PI / 4);

function mesh(geo, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, parent, shadow = true) {
  const o = new THREE.Mesh(G[geo] || geo, M[m] || m);
  o.position.set(x, y, z); o.scale.set(sx, sy, sz);
  if (shadow) { o.castShadow = true; o.receiveShadow = true; }
  if (parent) parent.add(o);
  return o;
}

/* ================= MODELS ================= */
function makeLodge() {
  const L = new THREE.Group();
  // main hall
  mesh('box', 'wall', 0, 1.6, 0, 8, 3.2, 5, L);
  mesh('pyr', 'roof', 0, 4.4, 0, 6.4 * 1.0, 2.6, 4.4, L).scale.set(6.6, 2.6, 4.6);
  // wing toward camera
  mesh('box', 'wall', 2.2, 1.4, 3.6, 3.6, 2.8, 3.4, L);
  mesh('pyr', 'roof', 2.2, 3.7, 3.6, 3.2, 1.9, 3.2, L);
  // tower
  mesh('box', 'wall', -2.2, 3.8, -0.6, 2.4, 3.6, 2.4, L);
  mesh('pyr', 'roof', -2.2, 6.8, -0.6, 2.4, 2.4, 2.4, L);
  // beams
  for (const x of [-4, -1.3, 1.3, 4]) mesh('box', 'beam', x, 1.6, 2.52, 0.25, 3.2, 0.1, L);
  mesh('box', 'beam', 0, 3.15, 2.52, 8, 0.22, 0.1, L);
  mesh('box', 'beam', 0, 0.12, 2.52, 8, 0.22, 0.1, L);
  for (const x of [0.4, 4]) mesh('box', 'beam', x, 1.4, 5.32, 0.22, 2.8, 0.1, L);
  // windows (glowing)
  for (const x of [-3, -0.4]) mesh('box', 'window', x, 1.7, 2.55, 1.0, 1.1, 0.06, L, false);
  mesh('box', 'window', 2.2, 1.5, 5.33, 1.1, 1.0, 0.06, L, false);
  mesh('box', 'window', -2.2, 4.2, 0.62, 0.8, 0.9, 0.06, L, false);
  mesh('box', 'window', 4.02, 1.6, 0.6, 0.06, 1.0, 1.0, L, false);
  // door
  mesh('box', 'darkwood', 0.9, 1.0, 5.33, 1.3, 2.0, 0.08, L);
  mesh('box', 'darkwood', -1.2, 0.9, 2.56, 1.2, 1.8, 0.08, L);
  // wreath
  const wr = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.14, 6, 14), M.green); wr.position.set(2.2, 2.4, 5.36); L.add(wr);
  mesh('sphere', 'red', 2.2, 2.05, 5.45, 0.12, 0.12, 0.12, L);
  // chimney
  mesh('box', 'stone', 2.6, 5.0, -1.2, 0.8, 2, 0.8, L);
  // roof lights
  for (let i = 0; i < 14; i++) mesh(G.bulb, BULBS[i % 4], -3.6 + i * 0.55, 3.25, 2.62, 1, 1, 1, L, false);
  // flag
  mesh('cyl', 'darkwood', -2.2, 8.6, -0.6, 0.06, 2.6, 0.06, L);
  const flagGeo = new THREE.PlaneGeometry(1.8, 0.8, 8, 2); flagGeo.translate(0.9, 0, 0);
  const flag = new THREE.Mesh(flagGeo, new THREE.MeshLambertMaterial({ color: 0x2c64e8, side: THREE.DoubleSide }));
  flag.position.set(-2.2, 9.4, -0.6); flag.castShadow = true; L.add(flag);
  L.userData.flag = flag; L.userData.flagBase = flagGeo.attributes.position.array.slice();
  // gifts around
  for (let i = 0; i < 4; i++) { const p = makeGift(); p.position.set(rand(4.8, 5.6) * (i < 2 ? 1 : -1), 0, rand(1, 5)); L.add(p); }
  const light = new THREE.PointLight(0xffa040, 0.7, 9, 2); light.position.set(1, 2.2, 6.5); L.add(light);
  return L;
}
function makeGift() {
  const g = new THREE.Group(), s = rand(0.45, 0.8);
  const cols = [0xd6303c, 0x2e9a5a, 0x3a6ae0, 0xf0c040, 0xb040c0];
  const m = new THREE.MeshLambertMaterial({ color: cols[(Math.random() * cols.length) | 0] });
  mesh('box', m, 0, s / 2, 0, s, s, s, g);
  mesh('box', 'white', 0, s / 2, 0, s * 1.02, s * 1.02, s * 0.18, g);
  mesh('box', 'white', 0, s / 2, 0, s * 0.18, s * 1.02, s * 1.02, g);
  g.rotation.y = Math.random() * TAU;
  return g;
}
function makeSnowman() {
  const g = new THREE.Group();
  mesh('sphere', 'snow', 0, 0.7, 0, 0.8, 0.75, 0.8, g);
  mesh('sphere', 'snow', 0, 1.7, 0, 0.55, 0.52, 0.55, g);
  mesh('sphere', 'snow', 0, 2.45, 0, 0.38, 0.38, 0.38, g);
  mesh('cone', 'orange', 0, 2.45, 0.45, 0.07, 0.4, 0.07, g).rotation.x = Math.PI / 2;
  mesh('cyl', 'red', 0, 2.8, 0, 0.34, 0.08, 0.34, g);
  mesh('cone', 'red', 0, 3.1, 0, 0.28, 0.55, 0.28, g);
  mesh('sphere', 'white', 0, 3.4, 0, 0.1, 0.1, 0.1, g);
  mesh('box', 'red', 0, 2.05, 0.1, 0.9, 0.14, 0.6, g);
  return g;
}
function makeXmasTree() {
  const g = new THREE.Group();
  mesh('cyl', 'trunk', 0, 0.4, 0, 0.25, 0.8, 0.25, g);
  for (let i = 0; i < 4; i++) {
    const r = 1.9 - i * 0.42, y = 1.2 + i * 1.05;
    mesh('cone', 'pine2', 0, y, 0, r, 1.6, r, g);
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + i; mesh(G.bulb, BULBS[(k + i) % 4], Math.cos(a) * r * 0.75, y - 0.45, Math.sin(a) * r * 0.75, 1.4, 1.4, 1.4, g, false); }
  }
  const star = mesh('oct', 'bulbY', 0, 5.6, 0, 0.35, 0.45, 0.12, g, false);
  g.userData.star = star;
  return g;
}

function makeHero() {
  const H = new THREE.Group(), body = new THREE.Group(); H.add(body);
  const capsule = new THREE.CapsuleGeometry(0.48, 1.3, 6, 12); capsule.rotateX(Math.PI / 2);
  mesh(capsule, 'blue', 0, 1.15, 0, 1, 1, 1, body);
  mesh('box', 'dblue', 0, 1.15, 0, 1.05, 0.3, 1.9, body); // saddle cloth
  // neck + head
  const neck = mesh('box', 'blue', 0, 1.65, 0.85, 0.38, 0.9, 0.4, body); neck.rotation.x = -0.6;
  const head = mesh('box', 'steel', 0, 2.05, 1.25, 0.34, 0.36, 0.75, body); head.rotation.x = 0.25;
  mesh('cone', 'steel', 0, 2.45, 1.05, 0.06, 0.4, 0.06, body);
  // legs
  const legs = [];
  for (const [x, z] of [[-0.28, 0.6], [0.28, 0.6], [-0.28, -0.6], [0.28, -0.6]]) {
    const leg = new THREE.Group(); leg.position.set(x, 0.85, z); body.add(leg);
    mesh('box', 'dblue', 0, -0.42, 0, 0.18, 0.85, 0.2, leg);
    mesh('box', 'steel', 0, -0.82, 0.02, 0.22, 0.14, 0.26, leg);
    legs.push(leg);
  }
  // tail
  const tail = mesh('box', 'dblue', 0, 1.2, -1.05, 0.15, 0.6, 0.15, body); tail.rotation.x = 0.6;
  // rider
  const rider = new THREE.Group(); rider.position.set(0, 1.6, -0.05); body.add(rider);
  mesh('cyl', 'steel', 0, 0.45, 0, 0.3, 0.8, 0.26, rider);
  mesh('sphere', 'steel', 0, 1.05, 0, 0.26, 0.28, 0.26, rider);
  mesh('box', 'black', 0, 1.05, 0.2, 0.3, 0.08, 0.1, rider);
  const plume = mesh('cone', 'blue', 0, 1.45, -0.08, 0.12, 0.45, 0.12, rider);
  const cape = mesh('box', 'blue', 0, 0.45, -0.32, 0.55, 0.9, 0.05, rider); cape.rotation.x = 0.35;
  mesh('sphere', 'steel', -0.36, 0.72, 0, 0.14, 0.14, 0.14, rider);
  mesh('sphere', 'steel', 0.36, 0.72, 0, 0.14, 0.14, 0.14, rider);
  // lance / sword arm
  const arm = new THREE.Group(); arm.position.set(0.38, 0.6, 0.05); rider.add(arm);
  const lance = mesh('cyl', 'steel', 0, 0, 0.9, 0.05, 2.2, 0.05, arm); lance.rotation.x = Math.PI / 2;
  mesh('cone', 'gold', 0, 0, 2.1, 0.11, 0.4, 0.11, arm).rotation.x = Math.PI / 2;
  // shield
  const sh = mesh('box', 'blue', -0.42, 0.5, 0.1, 0.08, 0.6, 0.5, rider);
  mesh('box', 'gold', -0.47, 0.5, 0.1, 0.02, 0.3, 0.08, rider);
  // shadow blob ring for visibility
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.45, 32), new THREE.MeshBasicMaterial({ color: 0x4a8aff, transparent: true, opacity: 0.55, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; H.add(ring);
  H.userData = { body, legs, arm, rider, cape, ring, plume };
  return H;
}

function makeSoldier(kind) {
  const S = new THREE.Group(), body = new THREE.Group(); S.add(body);
  const ally = kind === 'ally';
  const cloak = ally ? 'blue' : kind === 'runner' ? 'orangeRed' : kind === 'shield' ? 'dred' : 'red';
  if (!M.orangeRed) mat('orangeRed', { color: 0xe0482a });
  const legs = [];
  for (const x of [-0.13, 0.13]) { const l = new THREE.Group(); l.position.set(x, 0.5, 0); body.add(l); mesh('box', 'black', 0, -0.25, 0, 0.14, 0.5, 0.16, l); legs.push(l); }
  mesh('cyl', cloak, 0, 0.85, 0, 0.3, 0.75, 0.26, body);
  mesh('cone', cloak, 0, 0.62, 0, 0.42, 0.5, 0.42, body);
  mesh('sphere', 'steel', 0, 1.38, 0, 0.24, 0.25, 0.24, body);
  if (kind === 'runner') mesh('cone', cloak, 0, 1.6, -0.05, 0.22, 0.4, 0.22, body);
  else mesh('box', ally ? 'blue' : 'red', 0, 1.62, 0, 0.06, 0.18, 0.3, body);
  const arm = new THREE.Group(); arm.position.set(0.3, 0.95, 0); body.add(arm);
  if (kind === 'runner') { mesh('box', 'steel', 0, 0, 0.35, 0.05, 0.05, 0.6, arm); }
  else { const sp = mesh('cyl', 'darkwood', 0, 0.3, 0.2, 0.03, 1.5, 0.03, arm); sp.rotation.x = 0.3; mesh('cone', 'steel', 0, 1.02, 0.42, 0.06, 0.2, 0.06, arm).rotation.x = 0.3; }
  if (kind === 'shield' || ally) {
    mesh('box', ally ? 'blue' : 'steel', -0.15, 0.95, 0.33, 0.55, 0.7, 0.08, body);
    mesh('box', ally ? 'gold' : 'red', -0.15, 0.95, 0.38, 0.1, 0.5, 0.02, body);
    mesh('box', ally ? 'gold' : 'red', -0.15, 1.02, 0.38, 0.4, 0.1, 0.02, body);
  }
  S.userData = { body, legs, arm };
  return S;
}
function makeRam() {
  const S = new THREE.Group(), body = new THREE.Group(); S.add(body);
  mesh('box', 'wood', 0, 0.8, 0, 1.4, 0.5, 2.4, body);
  mesh('pyr', 'dred', 0, 1.6, 0, 1.2, 1.1, 1.6, body).scale.set(1.3, 1.0, 1.9);
  const log = mesh('cyl', 'wood', 0, 1.05, 1.3, 0.28, 2.6, 0.28, body); log.rotation.x = Math.PI / 2;
  mesh('sphere', 'steel', 0, 1.05, 2.6, 0.38, 0.38, 0.38, body);
  const wheels = [];
  for (const [x, z] of [[-0.75, 0.7], [0.75, 0.7], [-0.75, -0.7], [0.75, -0.7]]) { const w = mesh('cyl', 'darkwood', x, 0.45, z, 0.42, 0.12, 0.42, body); w.rotation.z = Math.PI / 2; wheels.push(w); }
  S.userData = { body, legs: [], wheels };
  return S;
}
function makeGiant() {
  const S = makeSoldier('footman');
  S.scale.setScalar(2.4);
  const b = S.userData.body;
  mesh('cone', 'white', -0.2, 1.62, 0, 0.06, 0.3, 0.06, b).rotation.z = 0.7;
  mesh('cone', 'white', 0.2, 1.62, 0, 0.06, 0.3, 0.06, b).rotation.z = -0.7;
  mesh('box', 'steel', 0.3, 1.5, 0.35, 0.5, 0.35, 0.06, b);
  mesh('box', 'dred', 0, 0.9, -0.24, 0.6, 0.85, 0.05, b);
  return S;
}

/* ---- towers ---- */
function towerBase(h, parent) {
  mesh('box', 'stone', 0, h / 2, 0, 1.7, h, 1.7, parent);
  mesh('box', 'stone', 0, h + 0.12, 0, 2.0, 0.25, 2.0, parent);
  mesh('box', 'snow', 0, h + 0.27, 0, 1.9, 0.06, 1.9, parent);
  for (let i = 0; i < 12; i++) {
    const s = i % 3, side = (i / 3) | 0, t = -0.75 + s * 0.75;
    const x = side === 0 ? t : side === 1 ? 1.01 : side === 2 ? -t : -1.01, z = side === 0 ? 1.01 : side === 1 ? t : side === 2 ? -1.01 : -t;
    mesh(G.bulb, BULBS[i % 4], x, h - 0.05, z, 1, 1, 1, parent, false);
  }
}
const TOWER_MODELS = {
  ballista(T) {
    towerBase(3, T);
    const head = new THREE.Group(); head.position.y = 3.4; T.add(head);
    mesh('box', 'darkwood', 0, 0.15, 0, 0.5, 0.3, 0.5, head);
    mesh('box', 'wood', 0, 0.45, 0.1, 0.25, 0.25, 2.2, head);
    for (const s of [-1, 1]) { const a = mesh('box', 'blue', s * 0.75, 0.45, 0.55, 1.5, 0.14, 0.18, head); a.rotation.y = s * 0.45; }
    mesh('box', 'white', 0, 0.45, 0.25, 2.3, 0.03, 0.03, head, false);
    const bolt = mesh('cyl', 'steel', 0, 0.62, 0.3, 0.05, 1.6, 0.05, head); bolt.rotation.x = Math.PI / 2;
    T.userData.head = head;
  },
  catapult(T) {
    towerBase(2, T);
    const head = new THREE.Group(); head.position.y = 2.35; T.add(head);
    mesh('box', 'wood', 0, 0.2, 0, 1.3, 0.3, 1.5, head);
    for (const s of [-1, 1]) mesh('box', 'darkwood', s * 0.5, 0.7, 0, 0.15, 1.0, 0.15, head);
    const arm = new THREE.Group(); arm.position.set(0, 1.1, 0); head.add(arm);
    mesh('box', 'wood', 0, 0, -0.5, 0.15, 0.15, 1.8, arm);
    mesh('sphere', 'snow', 0, 0.2, -1.35, 0.32, 0.32, 0.32, arm);
    arm.rotation.x = 0.35;
    T.userData.head = head; T.userData.arm = arm;
  },
  frost(T) {
    towerBase(2.4, T);
    const head = new THREE.Group(); head.position.y = 3.9; T.add(head);
    mesh('oct', 'ice', 0, 0, 0, 0.6, 1.2, 0.6, head);
    for (let i = 0; i < 3; i++) { const c = mesh('oct', 'ice', 0, 0, 0, 0.2, 0.4, 0.2, head); c.userData.orbit = i; }
    const l = new THREE.PointLight(0x7ad8ff, 0.5, 5); l.position.y = 3.9; T.add(l);
    T.userData.head = head;
  },
  barracks(T) {
    mesh('box', 'wall', 0, 1.0, 0, 2.6, 2.0, 2.2, T);
    mesh('pyr', 'blue', 0, 2.75, 0, 2.2, 1.5, 1.9, T).scale.set(2.3, 1.5, 2.0);
    mesh('box', 'darkwood', 0, 0.7, 1.12, 0.8, 1.4, 0.06, T);
    mesh('cyl', 'darkwood', 1.2, 2.6, 1.0, 0.04, 2.0, 0.04, T);
    const f = mesh('box', 'blue', 1.5, 3.3, 1.0, 0.6, 0.4, 0.03, T);
    mesh('box', 'gold', 1.5, 3.3, 1.02, 0.15, 0.15, 0.02, T);
    T.userData.flag = f;
  },
  mine(T) {
    mesh('dodec', 'rock', 0, 0.6, 0, 1.5, 1.2, 1.4, T);
    mesh('box', 'snow', 0, 1.6, 0, 1.4, 0.15, 1.2, T);
    for (const s of [-1, 1]) mesh('box', 'wood', s * 0.6, 0.8, 1.15, 0.18, 1.6, 0.18, T);
    mesh('box', 'wood', 0, 1.6, 1.15, 1.5, 0.2, 0.2, T);
    mesh('box', 'black', 0, 0.7, 1.1, 1.0, 1.3, 0.1, T, false);
    const cart = new THREE.Group(); cart.position.set(1.4, 0, 1.4); T.add(cart);
    mesh('box', 'darkwood', 0, 0.45, 0, 0.8, 0.45, 0.6, cart);
    for (let i = 0; i < 5; i++) mesh('dodec', 'gold', rand(-0.25, 0.25), 0.75, rand(-0.15, 0.15), 0.16, 0.16, 0.16, cart);
    for (let i = 0; i < 6; i++) mesh('dodec', 'gold', rand(-1, 1), rand(0.4, 1.2), rand(0.5, 1.2), 0.12, 0.12, 0.12, T);
    T.userData.cart = cart;
  },
  firework(T) {
    towerBase(2.6, T);
    const head = new THREE.Group(); head.position.y = 2.95; T.add(head);
    mesh('box', 'darkwood', 0, 0.15, 0, 0.6, 0.3, 0.6, head);
    const tubes = [];
    for (const [x, m] of [[-0.3, 'red'], [0, 'green'], [0.3, 'bulbY']]) { const t = mesh('cyl', m, x, 0.7, 0.2, 0.14, 1.1, 0.14, head); t.rotation.x = 0.6; tubes.push(t); }
    T.userData.head = head;
  },
};

/* ================= GAME DATA ================= */
const TOWERS = {
  ballista: { name: 'Ballista Tower', icon: '🏹', desc: 'Fires heavy bolts. Great against one tough Raider.', range: [10, 11, 12.5], dmg: [16, 28, 45], rate: [1.0, 0.85, 0.7] },
  catapult: { name: 'Snowball Catapult', icon: '☃️', desc: 'Lobs giant snowballs that hit a whole crowd.', range: [11, 12, 13], dmg: [11, 19, 30], rate: [2.3, 2.0, 1.8], splash: 2.8 },
  frost: { name: 'Frost Spire', icon: '❄️', desc: 'Ice beams slow up to 3 Raiders at once.', range: [8, 9, 10], dmg: [4, 7, 11], rate: [0.6, 0.55, 0.5], slow: [0.45, 0.55, 0.65], multi: 3 },
  barracks: { name: 'Guard Hall', icon: '🛡️', desc: 'Sends guards to block the road and fight.', allies: [2, 3, 4], ahp: [50, 85, 130], adm: [6, 10, 15] },
  mine: { name: 'Gold Mine', icon: '⛏️', desc: 'Digs up coins for you to collect. Pays off over time.', every: [3.6, 2.6, 1.8] },
  firework: { name: 'Firework Cannon', icon: '🎆', desc: 'Huge colorful blasts. Slow to reload, big damage.', range: [10, 11, 12], dmg: [34, 58, 90], rate: [3.0, 2.7, 2.4], splash: 2.3 },
};
const ENEMIES = {
  f: { kind: 'footman', hp: 32, speed: 2.4, coins: 2, lodge: 1, atk: 5 },
  r: { kind: 'runner', hp: 20, speed: 4.3, coins: 2, lodge: 1, atk: 3 },
  s: { kind: 'shield', hp: 75, speed: 2.0, coins: 4, lodge: 2, atk: 7, armor: 0.4 },
  m: { kind: 'ram', hp: 240, speed: 1.4, coins: 12, lodge: 6, atk: 0, ignore: true },
  g: { kind: 'giant', hp: 1000, speed: 1.15, coins: 45, lodge: 12, atk: 22, boss: true },
};
const GAP = { f: 0.85, r: 0.5, s: 1.2, m: 3.2, g: 4 };

/* plots: [x, z, cost, optA, optB, group]  expand: [x, z, cost, 'open', groupToOpen, group] */
const LEVELS = [
  {
    name: 'Snowy Hollow', sub: 'Learn the ropes', lodge: [0, -16], hpMult: 1, start: 5,
    paths: [[[-34, 30], [-22, 28], [-12, 24], [-5, 17], [3, 13], [9, 6], [7, -2], [2, -7], [0, -10.6]]],
    plots: [[-3, 5, 5, 'ballista', 'catapult'], [14, 13, 15, 'ballista', 'frost'], [-15, 16, 20, 'catapult', 'barracks'], [15, -3, 25, 'ballista', 'mine'],
      [-7, -6, 30, 'open', 1], [-19, 7, 20, 'frost', 'catapult', 1], [5, 23, 30, 'ballista', 'barracks', 1], [-26, 20, 25, 'firework', 'catapult', 1]],
    waves: ['f4', 'f6', 'f5,r4', 'f6,s2', 'r6,f6,s3', 's4,f8,r6', 'm1,f10,s4'],
  },
  {
    name: 'Frozen Fork', sub: 'Two roads, one lodge', lodge: [0, -18], hpMult: 1.15, start: 10,
    paths: [[[-36, 22], [-25, 20], [-15, 15], [-8, 7], [-3, 0], [0, -6], [0, -12.6]],
            [[36, 26], [25, 22], [16, 14], [9, 5], [3, -1], [0, -6], [0, -12.6]]],
    plots: [[0, 4, 5, 'ballista', 'catapult'], [-15, 6, 15, 'ballista', 'frost'], [15, 4, 15, 'ballista', 'frost'], [8, -10, 20, 'barracks', 'catapult'],
      [-9, -9, 30, 'open', 1], [-24, 12, 25, 'catapult', 'mine', 1], [0, 15, 30, 'firework', 'ballista', 1], [24, 13, 25, 'frost', 'barracks', 1],
      [-26, 28, 35, 'open', 2], [22, 30, 30, 'ballista', 'firework', 2], [-10, 22, 30, 'catapult', 'barracks', 2]],
    waves: ['f4,f4@1', 'r4,f5@1', 's2,f6,f6@1', 'r6@1,s3', 'f8,f8@1', 'm1,s4@1', 'r8,r8@1,s4', 's6,f10@1,m2@0'],
  },
  {
    name: 'Pinebreak Pass', sub: 'The long winding road', lodge: [0, -21], hpMult: 1.3, start: 10,
    paths: [[[36, 32], [22, 30], [8, 27], [-6, 27], [-18, 22], [-22, 13], [-14, 7], [0, 7], [13, 5], [20, -2], [17, -10], [8, -13], [2, -14], [0, -15.6]]],
    plots: [[-8, 14, 5, 'ballista', 'catapult'], [6, 14, 15, 'catapult', 'frost'], [8, -2, 15, 'ballista', 'barracks'], [-28, 16, 20, 'frost', 'mine'],
      [26, 6, 20, 'ballista', 'catapult'], [-8, -6, 30, 'open', 1], [10, 36, 25, 'firework', 'ballista', 1], [-12, 34, 25, 'catapult', 'frost', 1], [28, -12, 25, 'barracks', 'firework', 1],
      [-22, -2, 40, 'open', 2], [-30, 4, 30, 'ballista', 'firework', 2], [-2, 0, 30, 'frost', 'catapult', 2]],
    waves: ['f6', 'r6,f4', 'f8,s2', 's4,r6', 'f10,r6', 'm1,s4,f6', 'r10,s5', 'f12,m1,s4', 'r8,s6,m2', 'g1,f10,r8'],
  },
  {
    name: 'Lodge of Lights', sub: 'Three roads. The Raider King comes.', lodge: [0, -14], hpMult: 1.45, start: 15,
    paths: [[[-38, 8], [-26, 10], [-16, 4], [-8, -4], [-3, -8], [0, -8.6]],
            [[38, 12], [27, 14], [17, 6], [8, -2], [3, -7], [0, -8.6]],
            [[0, 38], [-7, 28], [5, 19], [-3, 10], [0, 2], [0, -8.6]]],
    plots: [[-7, 4, 5, 'ballista', 'catapult'], [7, 7, 15, 'ballista', 'catapult'], [-18, 14, 15, 'frost', 'barracks'], [17, -4, 20, 'frost', 'barracks'],
      [-12, -14, 30, 'open', 1], [-26, 0, 25, 'mine', 'firework', 1], [14, 24, 25, 'ballista', 'firework', 1], [-12, 24, 30, 'catapult', 'frost', 1],
      [12, -14, 40, 'open', 2], [27, 4, 30, 'firework', 'catapult', 2], [-30, 18, 30, 'ballista', 'barracks', 2], [8, 34, 30, 'frost', 'mine', 2]],
    waves: ['f4,f4@1', 'r5@2,f4', 's2@1,f6@2', 'f6,f6@1,r4@2', 's4,r6@1', 'm1@2,f8', 'r8@1,s4@0,f6@2', 'f10,f10@1,m1@2', 's6@2,r10', 'm2@0,s6@1', 'r10@2,f12,s4@1', 'g1@2,f10,f10@1,s6'],
  },
];
const ENDLESS = Object.assign({}, LEVELS[3], { name: 'Endless Blizzard', sub: 'How long can you hold?', endless: true, start: 20 });

const PERKS = [
  { k: 'might', icon: '⚔️', name: 'Hero Might', desc: '+25% hero damage per level' },
  { k: 'swift', icon: '🐎', name: 'Swift Steed', desc: '+10% riding speed per level' },
  { k: 'magnet', icon: '🧲', name: 'Gold Magnet', desc: 'Grab coins from farther away' },
  { k: 'purse', icon: '👛', name: 'Full Purse', desc: '+10 starting coins per level' },
  { k: 'engineer', icon: '🔧', name: 'Engineer', desc: '+12% tower damage per level' },
  { k: 'walls', icon: '🏠', name: 'Thick Walls', desc: '+15 lodge health per level' },
];
const PERK_MAX = 3;

/* ================= WORLD STATE ================= */
let world = null;   // THREE.Group with everything level-specific
let S = null;       // game state
let mode = 'menu';  // menu | play | choice | paused | over

const snow = (() => {
  const N = 700, pos = new Float32Array(N * 3), vel = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = rand(-35, 35); pos[i * 3 + 1] = rand(0, 30); pos[i * 3 + 2] = rand(-35, 35); vel[i] = rand(1.2, 2.6); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const tex = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.35, map: tex, transparent: true, depthWrite: false, opacity: 0.9 }));
  scene.add(pts);
  return { pts, pos, vel, N };
})();

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function buildPath(points) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'catmullrom', 0.5);
  const len = curve.getLength();
  const n = Math.ceil(len);
  const samples = curve.getSpacedPoints(n);
  // ribbon
  const W = 3.4, verts = [], uvs = [], idx = [];
  let acc = 0;
  for (let i = 0; i <= n; i++) {
    const p = samples[i], q = samples[Math.min(n, i + 1)], o = samples[Math.max(0, i - 1)];
    const dx = q.x - o.x, dz = q.z - o.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
    if (i > 0) acc += samples[i].distanceTo(samples[i - 1]);
    verts.push(p.x + nx * W / 2, 0.03, p.z + nz * W / 2, p.x - nx * W / 2, 0.03, p.z - nz * W / 2);
    uvs.push(0, acc / 7, 1, acc / 7);
    if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const ribbon = new THREE.Mesh(geo, M.path); ribbon.receiveShadow = true; ribbon.renderOrder = 1;
  return { curve, len, samples, ribbon };
}
function distToPaths(x, z, paths) {
  let best = 1e9, bp = null;
  for (const P of paths) for (const s of P.samples) { const d = (s.x - x) ** 2 + (s.z - z) ** 2; if (d < best) { best = d; bp = s; } }
  return { d: Math.sqrt(best), p: bp };
}

/* ---- plot texture ---- */
function drawPlot(p) {
  const g = p.ctx, w = 256;
  g.clearRect(0, 0, w, w);
  const icy = p.open !== undefined;
  g.fillStyle = icy ? 'rgba(70,180,230,0.55)' : 'rgba(84,78,196,0.62)';
  rr(g, 18, 18, 220, 220, 28); g.fill();
  const frac = p.paid / p.cost;
  if (frac > 0) { g.save(); rr(g, 18, 18, 220, 220, 28); g.clip(); g.fillStyle = 'rgba(255,200,50,0.55)'; g.fillRect(18, 238 - 220 * frac, 220, 220 * frac); g.restore(); }
  g.strokeStyle = '#fff'; g.lineWidth = 12; g.setLineDash([40, 26]); g.lineDashOffset = 20; rr(g, 18, 18, 220, 220, 28); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#fff'; g.font = '900 96px Trebuchet MS, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowOffsetY = 4;
  g.fillText(String(p.cost - p.paid), 128, icy ? 96 : 104);
  g.shadowColor = 'transparent';
  if (icy) { // snowflake
    g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(128 - Math.cos(a) * 34, 182 - Math.sin(a) * 34); g.lineTo(128 + Math.cos(a) * 34, 182 + Math.sin(a) * 34); g.stroke(); }
  } else { // coin with crown
    g.fillStyle = '#ffc22e'; g.beginPath(); g.arc(128, 182, 30, 0, TAU); g.fill();
    g.strokeStyle = '#9a6200'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#9a6200'; g.beginPath(); g.moveTo(110, 192); g.lineTo(108, 172); g.lineTo(118, 180); g.lineTo(128, 166); g.lineTo(138, 180); g.lineTo(148, 172); g.lineTo(146, 192); g.closePath(); g.fill();
  }
  p.tex.needsUpdate = true;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

function drawUpgradePad(t) {
  const g = t.padCtx, w = 256;
  g.clearRect(0, 0, w, w);
  if (t.lvl >= 3) { t.padTex.needsUpdate = true; return; }
  const frac = t.paid / t.upCost;
  g.lineWidth = 16; g.strokeStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.arc(128, 128, 110, 0, TAU); g.stroke();
  g.strokeStyle = '#ffcc3a'; g.beginPath(); g.arc(128, 128, 110, -Math.PI / 2, -Math.PI / 2 + TAU * frac); g.stroke();
  g.setLineDash([22, 18]); g.lineWidth = 6; g.strokeStyle = '#fff'; g.beginPath(); g.arc(128, 128, 92, 0, TAU); g.stroke(); g.setLineDash([]);
  g.fillStyle = 'rgba(40,30,90,0.75)'; rr(g, 78, 168, 100, 40, 18); g.fill();
  g.fillStyle = '#ffe680'; g.font = '900 30px Trebuchet MS, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('⬆ ' + (t.upCost - t.paid), 128, 189);
  t.padTex.needsUpdate = true;
}

/* ================= LEVEL LOAD ================= */
function clearWorld() {
  if (!world) return;
  scene.remove(world);
  world.traverse(o => { if (o.geometry && !Object.values(G).includes(o.geometry)) o.geometry.dispose(); if (o.material && o.material.map && o.material.map.userData.temp) o.material.map.dispose(); });
  world = null;
}

function loadLevel(def, idx) {
  clearWorld();
  world = new THREE.Group(); scene.add(world);
  const rng = mulberry(idx * 977 + 13);
  const r = (a, b) => a + rng() * (b - a);

  // ground
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), M.ground);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; world.add(ground);

  const paths = def.paths.map(buildPath);
  paths.forEach(p => world.add(p.ribbon));

  const lodgePos = new THREE.Vector3(def.lodge[0], 0, def.lodge[1]);
  const lodge = makeLodge(); lodge.position.copy(lodgePos); world.add(lodge);
  lodge.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  // plots
  const plots = [];
  for (const d of def.plots) {
    let x = d[0], z = d[1];
    for (let it = 0; it < 40; it++) {
      const { d: dd, p } = distToPaths(x, z, paths);
      let moved = false;
      if (dd < 3.6) { const k = (3.7 - dd) / (dd || 1); x += (x - p.x) * k; z += (z - p.z) * k; moved = true; }
      const dl = Math.hypot(x - lodgePos.x, z - lodgePos.z);
      if (dl < 8) { const k = (8.1 - dl) / dl; x += (x - lodgePos.x) * k; z += (z - lodgePos.z) * k; moved = true; }
      for (const q of plots) { const dq = Math.hypot(x - q.x, z - q.z); if (dq < 4.2) { const k = (4.3 - dq) / (dq || 1); x += (x - q.x) * k; z += (z - q.z) * k; moved = true; } }
      if (!moved) break;
    }
    const open = d[3] === 'open';
    const p = { x, z, cost: d[2], paid: 0, opts: open ? null : [d[3], d[4]], open: open ? d[4] : undefined, group: (open ? d[5] : d[5]) || 0, active: false, dwell: 0 };
    const c = document.createElement('canvas'); c.width = c.height = 256; p.ctx = c.getContext('2d');
    p.tex = new THREE.CanvasTexture(c); p.tex.encoding = THREE.sRGBEncoding; p.tex.userData.temp = true;
    p.mesh = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({ map: p.tex, transparent: true, depthWrite: false }));
    p.mesh.rotation.x = -Math.PI / 2; p.mesh.rotation.z = 0; p.mesh.scale.set(3.4, 3.4, 1); p.mesh.position.set(x, 0.06, z); p.mesh.renderOrder = 2;
    world.add(p.mesh);
    drawPlot(p);
    plots.push(p);
  }
  // ice over hidden plots
  for (const p of plots) {
    if (p.group === 0) { p.active = true; continue; }
    p.mesh.visible = false;
    const ice = new THREE.Group(); ice.position.set(p.x, 0, p.z); world.add(ice);
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU + r(0, 0.6), d = r(0.2, 1.9), h = r(1.2, 3.2);
      const c = mesh('oct', 'ice', Math.cos(a) * d, h * 0.45, Math.sin(a) * d, r(0.4, 0.8), h, r(0.4, 0.8), ice);
      c.rotation.set(r(-0.3, 0.3), r(0, TAU), r(-0.3, 0.3));
    }
    p.ice = ice;
  }

  // decorations
  const blocked = (x, z, pad) => {
    if (Math.hypot(x - lodgePos.x, z - lodgePos.z) < 9 + pad) return true;
    if (distToPaths(x, z, paths).d < 3.4 + pad) return true;
    for (const p of plots) if (Math.hypot(x - p.x, z - p.z) < 3.2 + pad) return true;
    return false;
  };
  // instanced pine trees
  const treeSpots = [];
  for (let i = 0; i < 1200 && treeSpots.length < 230; i++) {
    const x = r(-60, 60), z = r(-55, 60);
    const edge = Math.max(Math.abs(x), Math.abs(z)) > 33;
    if (!edge && rng() > 0.12) continue;
    if (blocked(x, z, 1.5)) continue;
    if (treeSpots.some(t => Math.hypot(t[0] - x, t[1] - z) < 2.6)) continue;
    treeSpots.push([x, z, r(0.7, 1.5), r(0, TAU)]);
  }
  const tiers = 3, nT = treeSpots.length;
  const trunkI = new THREE.InstancedMesh(G.cyl, M.trunk, nT);
  const pineI = new THREE.InstancedMesh(G.cone, M.pine, nT * tiers);
  const capI = new THREE.InstancedMesh(G.cone, M.snow, nT * tiers);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  treeSpots.forEach(([x, z, s, rot], i) => {
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot);
    trunkI.setMatrixAt(i, m4.compose(v.set(x, 0.5 * s, z), q, sc.set(0.25 * s, 1 * s, 0.25 * s)));
    for (let k = 0; k < tiers; k++) {
      const rad = (1.6 - k * 0.42) * s, y = (1.4 + k * 1.05) * s;
      pineI.setMatrixAt(i * tiers + k, m4.compose(v.set(x, y, z), q, sc.set(rad, 1.7 * s, rad)));
      capI.setMatrixAt(i * tiers + k, m4.compose(v.set(x, y + 0.38 * s, z), q, sc.set(rad * 0.62, 0.95 * s, rad * 0.62)));
    }
  });
  for (const I of [trunkI, pineI, capI]) { I.castShadow = true; I.receiveShadow = true; world.add(I); }

  // rock ridges (like the icy cliffs)
  const ridges = [];
  for (let k = 0; k < 4; k++) {
    let x = r(-28, 28), z = r(-20, 30), a = r(0, TAU);
    for (let i = 0; i < 14; i++) {
      x += Math.cos(a) * 1.3; z += Math.sin(a) * 1.3; a += r(-0.3, 0.3);
      if (blocked(x, z, 0.4)) continue;
      ridges.push([x, z, r(0.6, 1.3)]);
    }
  }
  const rockI = new THREE.InstancedMesh(G.dodec, M.rock, Math.max(1, ridges.length));
  const rockCap = new THREE.InstancedMesh(G.dodec, M.snow, Math.max(1, ridges.length));
  ridges.forEach(([x, z, s], i) => {
    q.setFromEuler(new THREE.Euler(r(0, 1), r(0, TAU), r(0, 1)));
    rockI.setMatrixAt(i, m4.compose(v.set(x, s * 0.3, z), q, sc.set(s, s * 0.7, s)));
    rockCap.setMatrixAt(i, m4.compose(v.set(x, s * 0.62, z), q, sc.set(s * 0.8, s * 0.35, s * 0.8)));
  });
  rockI.count = rockCap.count = ridges.length;
  for (const I of [rockI, rockCap]) { I.castShadow = true; I.receiveShadow = true; world.add(I); }

  // xmas trees, snowmen, gifts
  const decor = [];
  const place = (fn, n, pad) => { for (let i = 0; i < 200 && n > 0; i++) { const x = r(-32, 32), z = r(-26, 34); if (blocked(x, z, pad)) continue; const o = fn(); o.position.set(x, 0, z); o.rotation.y = r(0, TAU); world.add(o); decor.push(o); n--; } };
  place(makeXmasTree, 3, 2);
  place(makeSnowman, 4, 1);
  place(makeGift, 10, 0.5);
  // a big tree beside the lodge, like a town square
  const bigTree = makeXmasTree(); bigTree.scale.setScalar(1.3); bigTree.position.set(lodgePos.x + 9, 0, lodgePos.z + 1); world.add(bigTree); decor.push(bigTree);

  return { paths, lodge, lodgePos, plots, decor };
}

/* ================= GAME ================= */
const hero = { obj: makeHero(), pos: new THREE.Vector3(), vel: new THREE.Vector3(), face: 0, hp: 120, maxHp: 120, atkT: 0, dead: 0, charge: 0, chargeCd: 0, chargeDir: new THREE.Vector3(), hurtT: 0, swing: 0, hitSet: null };
hero.obj.scale.setScalar(1.25);
scene.add(hero.obj); hero.obj.visible = false;
hero.obj.traverse(o => { if (o.isMesh) o.castShadow = true; });

function heroStats() {
  return {
    speed: 9 * (1 + 0.1 * perk('swift')),
    dmg: 14 * (1 + 0.25 * perk('might')),
    magnet: 2.6 + perk('magnet') * 1.1,
  };
}

function startLevel(idx) {
  const def = idx === 'endless' ? ENDLESS : LEVELS[idx];
  const W = loadLevel(def, idx === 'endless' ? 9 : idx);
  const lodgeHp = 40 + perk('walls') * 15;
  S = {
    idx, def, ...W,
    coins: def.start + perk('purse') * 10,
    lodgeHp, lodgeMax: lodgeHp,
    enemies: [], allies: [], towers: [], projectiles: [], coinsOnGround: [], flyers: [], particles: [],
    wave: 0, totalWaves: def.endless ? Infinity : def.waves.length,
    phase: 'countdown', countdown: idx === 0 ? 20 : 14, spawnQueue: [], spawnT: 0,
    time: 0, kills: 0, coinsEarned: 0, shake: 0, hintStep: 0, hintT: 0, built: 0,
    lodgeFlash: 0,
  };
  hero.pos.set(W.lodgePos.x, 0, W.lodgePos.z + 8);
  hero.hp = hero.maxHp; hero.dead = 0; hero.charge = 0; hero.chargeCd = 0; hero.face = Math.PI;
  hero.obj.visible = true;
  camPos.set(hero.pos.x, 0, hero.pos.z);
  $('lvlName').textContent = def.name;
  showHUD(true);
  setMode('play');
  updateHUD(true);
  banner(def.name, def.sub, 2.6);
  if (idx === 0) hint('Drag anywhere (or use WASD) to ride your frost-steed.');
}

/* ---------- waves ---------- */
function parseWave(str) {
  const groups = str.split(',').map(s => { const m = s.match(/^([a-z])(\d+)(?:@(\d))?$/); return { t: m[1], n: +m[2], path: m[3] !== undefined ? +m[3] : -1 }; });
  return groups;
}
function endlessWave(w) {
  const groups = [], np = S.paths.length;
  groups.push({ t: 'f', n: 4 + w, path: w % np });
  if (w >= 2) groups.push({ t: 'r', n: Math.min(16, 2 + w), path: (w + 1) % np });
  if (w >= 4) groups.push({ t: 's', n: Math.floor(w / 2), path: (w + 2) % np });
  if (w >= 6) groups.push({ t: 'm', n: Math.floor(w / 6), path: w % np });
  if (w % 10 === 0) groups.push({ t: 'g', n: w / 10, path: (w / 10) % np });
  return groups;
}
function startWave() {
  S.wave++;
  const groups = S.def.endless ? endlessWave(S.wave) : parseWave(S.def.waves[S.wave - 1]);
  S.spawnQueue = [];
  groups.forEach((g, gi) => {
    for (let i = 0; i < g.n; i++) {
      const path = g.path >= 0 ? g.path % S.paths.length : (i + gi) % S.paths.length;
      S.spawnQueue.push({ at: gi * 3.2 + i * GAP[g.t], t: g.t, path });
    }
  });
  S.spawnQueue.sort((a, b) => a.at - b.at);
  S.spawnT = 0; S.phase = 'wave';
  const boss = groups.some(g => g.t === 'g');
  banner(boss ? 'THE RAIDER KING!' : `Wave ${S.wave}`, boss ? 'Defend the lodge!' : S.def.endless ? 'Endless Blizzard' : `of ${S.totalWaves}`, 1.8);
  SFX.horn();
  $('sendBtn').classList.add('hide');
}
function hpMult() { return S.def.endless ? (1 + 0.13 * (S.wave - 1)) * 1.1 : S.def.hpMult * (1 + 0.04 * (S.wave - 1)); }

function spawnEnemy(t, pathIdx) {
  const E = ENEMIES[t];
  const obj = t === 'm' ? makeRam() : t === 'g' ? makeGiant() : makeSoldier(E.kind);
  if (t !== 'g') obj.scale.setScalar(1.15);
  obj.traverse(o => { if (o.isMesh) o.castShadow = true; });
  world.add(obj);
  const hp = Math.round(E.hp * hpMult());
  const bar = makeBar(t === 'g' ? 1.0 : t === 'm' ? 1.6 : 1.1);
  bar.position.y = t === 'g' ? 2.05 : t === 'm' ? 2.9 : 2.1; obj.add(bar);
  const e = { t, E, obj, bar, hp, maxHp: hp, path: S.paths[pathIdx], d: 0, off: rand(-0.9, 0.9), slow: 0, slowT: 0, pos: new THREE.Vector3(), engaged: null, atkT: 0, phase: Math.random() * TAU, dead: false, flash: 0 };
  if (t === 'g') { e.off = 0; }
  placeEnemy(e, 0);
  S.enemies.push(e);
}
function makeBar(w) {
  const g = new THREE.Group();
  const bg = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({ color: 0x220010, depthTest: false })); bg.scale.set(w + 0.08, 0.2, 1);
  const fg = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({ color: 0xff3a4a, depthTest: false })); fg.scale.set(w, 0.13, 1); fg.position.z = 0.01;
  bg.renderOrder = fg.renderOrder = 10;
  g.add(bg, fg); g.userData = { fg, w }; g.visible = false;
  return g;
}
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
function placeEnemy(e, dt) {
  const P = e.path, u = clamp(e.d / P.len, 0, 1);
  P.curve.getPointAt(u, tmpV); P.curve.getTangentAt(u, tmpV2);
  const nx = -tmpV2.z, nz = tmpV2.x;
  e.pos.set(tmpV.x + nx * e.off, 0, tmpV.z + nz * e.off);
  e.obj.position.copy(e.pos);
  if (!e.engaged) e.obj.rotation.y = Math.atan2(tmpV2.x, tmpV2.z);
}

/* ---------- coins ---------- */
function dropCoins(pos, n, spread = 1) {
  let left = n;
  while (left > 0) {
    const v = left >= 10 && n > 10 ? 5 : 1; left -= v;
    const m = new THREE.Mesh(G.coin, M.gold); m.castShadow = true;
    if (v === 5) m.scale.setScalar(1.5);
    m.position.set(pos.x, 0.6, pos.z); world.add(m);
    const a = Math.random() * TAU, sp = rand(1.5, 4.5) * spread;
    S.coinsOnGround.push({ m, v, vel: new THREE.Vector3(Math.cos(a) * sp, rand(5, 8), Math.sin(a) * sp), state: 'pop', t: 0, spin: rand(2, 5) });
  }
}
function collect(c) {
  S.coins += c.v; S.coinsEarned += c.v; SFX.coin();
  world.remove(c.m);
  const cb = $('coinBox'); cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump');
}

/* ---------- particles ---------- */
function burst(pos, color, n = 10, speed = 4, size = 0.15, life = 0.7, up = 4) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true });
  for (let i = 0; i < n; i++) {
    if (S.particles.length > 400) break;
    const o = new THREE.Mesh(G.box, m); o.scale.setScalar(size * rand(0.6, 1.4));
    o.position.copy(pos); world.add(o);
    const a = Math.random() * TAU, s = rand(0.3, 1) * speed;
    S.particles.push({ o, vel: new THREE.Vector3(Math.cos(a) * s, rand(0.5, 1) * up, Math.sin(a) * s), life, max: life, m });
  }
}
function snowPuff(pos, n = 8, big = 1) { burst(pos, 0xffffff, n, 3 * big, 0.22 * big, 0.8, 3); }

/* ---------- floating text ---------- */
const floatPool = [];
function floatText(pos, text, color = '#fff', size = 18) {
  let el = floatPool.find(f => !f.busy);
  if (!el) { if (floatPool.length > 50) return; const d = document.createElement('div'); d.className = 'float'; $('hud').appendChild(d); el = { d }; floatPool.push(el); }
  el.busy = true; el.t = 0; el.pos = pos.clone(); el.pos.y += 2;
  el.d.textContent = text; el.d.style.color = color; el.d.style.fontSize = size + 'px'; el.d.style.display = 'block';
}
function updateFloats(dt) {
  for (const f of floatPool) {
    if (!f.busy) continue;
    f.t += dt; f.pos.y += dt * 1.6;
    if (f.t > 0.9) { f.busy = false; f.d.style.display = 'none'; continue; }
    tmpV.copy(f.pos).project(camera);
    f.d.style.left = ((tmpV.x * 0.5 + 0.5) * innerWidth) + 'px';
    f.d.style.top = ((-tmpV.y * 0.5 + 0.5) * innerHeight) + 'px';
    f.d.style.opacity = String(1 - Math.max(0, f.t - 0.5) / 0.4);
  }
}

/* ---------- damage ---------- */
function damageEnemy(e, dmg, src, color) {
  if (e.dead) return;
  if (e.E.armor && src !== 'splash') dmg *= (1 - e.E.armor);
  e.hp -= dmg; e.flash = 0.12;
  if (src === 'hero' || dmg >= 20) floatText(e.pos, String(Math.round(dmg)), color || '#fff', dmg >= 40 ? 24 : 17);
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  e.dead = true; S.kills++;
  const p = e.pos.clone(); p.y = 0.8;
  burst(p, 0xffe080, 10, 4, 0.12, 0.6, 5);
  snowPuff(p, 6);
  dropCoins(e.pos, e.E.coins, e.t === 'g' ? 2 : 1);
  if (e.t === 'g') { S.shake = 0.6; SFX.boom(); }
  world.remove(e.obj);
  if (e.engaged && e.engaged.blocking) e.engaged.blocking = e.engaged.blocking.filter(x => x !== e);
}

/* ---------- towers ---------- */
function buildTower(p, type) {
  const T = new THREE.Group(); T.position.set(p.x, 0, p.z); world.add(T);
  TOWER_MODELS[type](T);
  T.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const padC = document.createElement('canvas'); padC.width = padC.height = 256;
  const padTex = new THREE.CanvasTexture(padC); padTex.userData.temp = true;
  const pad = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({ map: padTex, transparent: true, depthWrite: false }));
  pad.rotation.x = -Math.PI / 2; pad.scale.set(5.4, 5.4, 1); pad.position.set(p.x, 0.07, p.z); pad.renderOrder = 2; world.add(pad);
  const t = { type, def: TOWERS[type], obj: T, x: p.x, z: p.z, pos: new THREE.Vector3(p.x, 0, p.z), lvl: 1, cd: 0.5, paid: 0, upCost: Math.max(15, Math.round(p.cost * 1.2)), baseCost: p.cost, pad, padTex, padCtx: padC.getContext('2d'), dwell: 0, rise: 0, mineT: 0, aim: 0 };
  drawUpgradePad(t);
  T.scale.setScalar(0.01);
  S.towers.push(t); S.built++;
  if (type === 'barracks') { t.rally = distToPaths(p.x, p.z, S.paths).p.clone(); t.spawnT = 0; }
  SFX.build(); snowPuff(new THREE.Vector3(p.x, 0.5, p.z), 20, 1.5);
  floatText(new THREE.Vector3(p.x, 1, p.z), TOWERS[type].name + '!', '#ffe680', 20);
  return t;
}
function upgradeTower(t) {
  t.lvl++; t.paid = 0; t.upCost = Math.round(t.upCost * 1.6);
  SFX.upgrade();
  burst(new THREE.Vector3(t.x, 3, t.z), 0xffd040, 24, 5, 0.18, 0.9, 6);
  floatText(new THREE.Vector3(t.x, 3, t.z), 'LEVEL ' + t.lvl + '!', '#ffe680', 22);
  // visual: gold/silver bands + bigger
  const band = mesh('box', t.lvl === 2 ? 'steel' : 'gold', 0, 0.35 + t.lvl * 0.2, 0, 1.78, 0.18, 1.78, t.obj);
  if (t.lvl === 3) mesh('oct', 'gold', 0, t.type === 'barracks' ? 4.2 : t.type === 'mine' ? 2.4 : 5.2, 0, 0.3, 0.45, 0.3, t.obj).userData.spin = true;
  t.rise = 0.6;
  drawUpgradePad(t);
  if (t.type === 'barracks') for (const a of S.allies) if (a.tower === t) { a.maxHp = t.def.ahp[t.lvl - 1]; a.hp = a.maxHp; }
}
function engineerMult() { return 1 + 0.12 * perk('engineer'); }

function towerTarget(t, range) {
  let best = null, bd = -1;
  for (const e of S.enemies) {
    if (e.dead) continue;
    const dx = e.pos.x - t.x, dz = e.pos.z - t.z;
    if (dx * dx + dz * dz > range * range) continue;
    const prog = e.d / e.path.len;
    if (prog > bd) { bd = prog; best = e; }
  }
  return best;
}

function updateTowers(dt) {
  for (const t of S.towers) {
    if (t.obj.scale.x < 1 + (t.lvl - 1) * 0.08) t.obj.scale.setScalar(Math.min(1 + (t.lvl - 1) * 0.08, t.obj.scale.x + dt * 3.5));
    if (t.rise > 0) { t.rise -= dt; t.obj.position.y = Math.sin(t.rise / 0.6 * Math.PI) * 0.6; }
    t.obj.children.forEach(c => { if (c.userData.spin) c.rotation.y += dt * 2; });
    const L = t.lvl - 1, D = t.def;
    t.cd -= dt;
    if (t.type === 'mine') {
      t.mineT += dt;
      if (t.mineT >= D.every[L]) {
        t.mineT = 0;
        const near = S.coinsOnGround.filter(c => Math.hypot(c.m.position.x - t.x, c.m.position.z - t.z) < 5).length;
        if (near < 25) { dropCoins(new THREE.Vector3(t.x + 1.4, 0, t.z + 1.4), 1, 0.6); if (t.obj.userData.cart) t.obj.userData.cart.position.y = 0.3; }
      }
      if (t.obj.userData.cart) t.obj.userData.cart.position.y = Math.max(0, t.obj.userData.cart.position.y - dt);
      continue;
    }
    if (t.type === 'barracks') {
      const mine = S.allies.filter(a => a.tower === t);
      if (mine.length < D.allies[L]) { t.spawnT += dt; if (t.spawnT > (mine.length === 0 ? 1 : 6)) { t.spawnT = 0; spawnAlly(t, mine.length); } }
      if (t.obj.userData.flag) t.obj.userData.flag.rotation.y = Math.sin(S.time * 3) * 0.3;
      continue;
    }
    const head = t.obj.userData.head;
    if (t.type === 'frost' && head) {
      head.rotation.y += dt; head.position.y = 3.9 + Math.sin(S.time * 2) * 0.15;
      head.children.forEach(c => { if (c.userData.orbit !== undefined) { const a = S.time * 2 + c.userData.orbit * TAU / 3; c.position.set(Math.cos(a) * 1.0, Math.sin(a * 2) * 0.3, Math.sin(a) * 1.0); } });
    }
    const range = D.range[L];
    const tgt = towerTarget(t, range);
    if (tgt && head && t.type !== 'frost') {
      const want = Math.atan2(tgt.pos.x - t.x, tgt.pos.z - t.z);
      let diff = want - head.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      head.rotation.y += diff * Math.min(1, dt * 10);
    }
    if (t.type === 'catapult' && t.obj.userData.arm) t.obj.userData.arm.rotation.x = lerp(t.obj.userData.arm.rotation.x, 0.35, dt * 3);
    if (!tgt || t.cd > 0) continue;
    t.cd = D.rate[L];
    const dmg = (D.dmg ? D.dmg[L] : 0) * engineerMult();
    const from = new THREE.Vector3(t.x, t.type === 'catapult' ? 3.6 : 3.9, t.z);
    if (t.type === 'ballista') { fireProjectile('bolt', from, tgt, dmg, 0); SFX.bolt(); }
    else if (t.type === 'catapult') { fireProjectile('snowball', from, tgt, dmg, D.splash); if (t.obj.userData.arm) t.obj.userData.arm.rotation.x = -1.2; noise(0.15, 0.06, 700); }
    else if (t.type === 'firework') { fireProjectile('rocket', from, tgt, dmg, D.splash); tone(500, 0.3, 'sawtooth', 0.04, 1500); }
    else if (t.type === 'frost') {
      const targets = S.enemies.filter(e => !e.dead && e.pos.distanceTo(t.pos) < range).sort((a, b) => b.d / b.path.len - a.d / a.path.len).slice(0, D.multi);
      for (const e of targets) { beam(from, e.pos); e.slow = D.slow[L]; e.slowT = 2; damageEnemy(e, dmg, 'frost'); }
      SFX.frost();
    }
  }
}
function beam(from, to) {
  const a = from.clone(), b = to.clone(); b.y = 1;
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(G.cyl, new THREE.MeshBasicMaterial({ color: 0x9ae8ff, transparent: true, opacity: 0.9 }));
  m.scale.set(0.09, len, 0.09); m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  world.add(m);
  S.particles.push({ o: m, vel: new THREE.Vector3(), life: 0.15, max: 0.15, m: m.material, beam: true });
  burst(b, 0xbff0ff, 3, 2, 0.1, 0.4, 2);
}
function fireProjectile(kind, from, tgt, dmg, splash) {
  let o;
  if (kind === 'bolt') { o = new THREE.Group(); const b = mesh('cyl', 'steel', 0, 0, 0, 0.06, 1.4, 0.06, o); b.rotation.x = Math.PI / 2; mesh('cone', 'blue', 0, 0, 0.75, 0.1, 0.25, 0.1, o).rotation.x = Math.PI / 2; }
  else if (kind === 'snowball') o = mesh('sphere', 'snow', 0, 0, 0, 0.42, 0.42, 0.42);
  else { o = mesh('cyl', 'red', 0, 0, 0, 0.12, 0.5, 0.12); }
  o.position.copy(from); world.add(o);
  const dist = from.distanceTo(tgt.pos);
  const speed = kind === 'bolt' ? 32 : kind === 'snowball' ? 13 : 15;
  S.projectiles.push({ kind, o, from: from.clone(), tgt, aim: tgt.pos.clone(), dmg, splash, t: 0, dur: dist / speed, arc: kind === 'bolt' ? 0.5 : 4 + dist * 0.15 });
}
function updateProjectiles(dt) {
  for (let i = S.projectiles.length - 1; i >= 0; i--) {
    const p = S.projectiles[i];
    if (!p.tgt.dead) p.aim.copy(p.tgt.pos);
    p.t += dt / p.dur;
    const t = Math.min(1, p.t);
    const prev = p.o.position.clone();
    p.o.position.lerpVectors(p.from, tmpV.copy(p.aim).setY(1), t);
    p.o.position.y += Math.sin(t * Math.PI) * p.arc;
    if (p.kind !== 'snowball') p.o.lookAt(p.o.position.clone().add(p.o.position.clone().sub(prev)));
    if (p.kind === 'rocket' && p.o.lookAt) { p.o.rotateX(Math.PI / 2); if (Math.random() < 0.6) burst(p.o.position, 0xffc060, 1, 0.5, 0.1, 0.3, 0.5); }
    else if (p.kind === 'snowball') p.o.rotation.x += dt * 8;
    if (t >= 1) {
      world.remove(p.o); S.projectiles.splice(i, 1);
      const at = p.aim.clone();
      if (p.splash) {
        for (const e of S.enemies) if (!e.dead && e.pos.distanceTo(at) < p.splash) damageEnemy(e, p.dmg, 'splash');
        if (p.kind === 'snowball') { snowPuff(at.setY(0.5), 16, 1.4); noise(0.2, 0.1, 900); }
        else { const cols = [0xff4060, 0x40ff80, 0xffe040, 0x60a0ff, 0xff80ff]; for (let k = 0; k < 4; k++) burst(at.clone().setY(1.5), cols[(Math.random() * 5) | 0], 9, 7, 0.14, 0.8, 6); SFX.boom(); S.shake = Math.max(S.shake, 0.15); }
      } else if (!p.tgt.dead) { damageEnemy(p.tgt, p.dmg, 'bolt'); SFX.hit(); burst(at.setY(1), 0xffffff, 4, 2, 0.08, 0.3, 2); }
    }
  }
}

/* ---------- allies ---------- */
function spawnAlly(t, i) {
  const obj = makeSoldier('ally'); obj.traverse(o => { if (o.isMesh) o.castShadow = true; });
  obj.position.set(t.x, 0, t.z); world.add(obj);
  const hp = t.def.ahp[t.lvl - 1];
  const a = { tower: t, obj, pos: obj.position, hp, maxHp: hp, slot: i, blocking: [], atkT: 0, bar: makeBar(0.9) };
  a.bar.position.y = 2.1; obj.add(a.bar);
  S.allies.push(a);
}
function updateAllies(dt) {
  for (let i = S.allies.length - 1; i >= 0; i--) {
    const a = S.allies[i], t = a.tower;
    if (a.hp <= 0) { snowPuff(a.pos.clone().setY(0.6), 8); world.remove(a.obj); a.blocking.forEach(e => e.engaged = null); S.allies.splice(i, 1); continue; }
    const ang = a.slot / 4 * TAU;
    const home = tmpV.set(t.rally.x + Math.cos(ang) * 1.1, 0, t.rally.z + Math.sin(ang) * 1.1);
    a.blocking = a.blocking.filter(e => !e.dead);
    let goal = home;
    if (a.blocking.length) goal = a.blocking[0].pos;
    else {
      // look for an enemy near the rally point to block
      for (const e of S.enemies) {
        if (e.dead || e.engaged || e.E.ignore) continue;
        if (e.pos.distanceTo(t.rally) < 3.2) { e.engaged = a; a.blocking.push(e); break; }
      }
    }
    const dx = goal.x - a.pos.x, dz = goal.z - a.pos.z, d = Math.hypot(dx, dz);
    const ud = a.obj.userData;
    if (d > (a.blocking.length ? 1.1 : 0.2)) {
      const s = Math.min(d, 5 * dt); a.pos.x += dx / d * s; a.pos.z += dz / d * s;
      a.obj.rotation.y = Math.atan2(dx, dz);
      ud.legs.forEach((l, k) => l.rotation.x = Math.sin(S.time * 12 + k * Math.PI) * 0.6);
    } else {
      ud.legs.forEach(l => l.rotation.x = 0);
      if (a.blocking.length) {
        a.obj.rotation.y = Math.atan2(dx, dz);
        a.atkT -= dt;
        if (a.atkT <= 0) { a.atkT = 0.8; damageEnemy(a.blocking[0], t.def.adm[t.lvl - 1] * engineerMult(), 'ally'); ud.arm.rotation.x = -1; SFX.hit(); }
      }
    }
    ud.arm.rotation.x = lerp(ud.arm.rotation.x, 0, dt * 8);
    a.bar.visible = a.hp < a.maxHp; a.bar.userData.fg.scale.x = a.bar.userData.w * Math.max(0, a.hp / a.maxHp);
    a.bar.userData.fg.position.x = -(a.bar.userData.w - a.bar.userData.fg.scale.x) / 2;
    a.bar.quaternion.copy(a.obj.quaternion).invert().multiply(camera.quaternion);
    if (!a.blocking.length && a.hp < a.maxHp) a.hp = Math.min(a.maxHp, a.hp + dt * 4);
  }
}

/* ---------- enemies ---------- */
function updateEnemies(dt) {
  const heroAlive = !hero.dead;
  let heroAttackers = 0;
  for (const e of S.enemies) if (!e.dead && e.engaged === 'hero') heroAttackers++;
  for (let i = S.enemies.length - 1; i >= 0; i--) {
    const e = S.enemies[i];
    if (e.dead) { S.enemies.splice(i, 1); continue; }
    e.slowT -= dt; if (e.slowT <= 0) e.slow = 0;
    const ud = e.obj.userData;
    // engage hero?
    if (!e.E.ignore && heroAlive && !e.engaged && heroAttackers < (e.t === 'g' ? 99 : 5)) {
      if (e.pos.distanceTo(hero.pos) < (e.t === 'g' ? 3.2 : 1.9)) { e.engaged = 'hero'; heroAttackers++; }
    }
    if (e.engaged === 'hero' && (hero.dead || e.pos.distanceTo(hero.pos) > (e.t === 'g' ? 4.5 : 3))) e.engaged = null;
    if (e.engaged && e.engaged !== 'hero' && (e.engaged.hp <= 0)) e.engaged = null;
    if (e.engaged) {
      const tp = e.engaged === 'hero' ? hero.pos : e.engaged.pos;
      e.obj.rotation.y = Math.atan2(tp.x - e.pos.x, tp.z - e.pos.z);
      e.atkT -= dt;
      if (e.atkT <= 0) {
        e.atkT = e.t === 'g' ? 1.6 : 1.0;
        if (e.engaged === 'hero') { if (hero.charge <= 0) hurtHero(e.E.atk * (S.def.endless ? 1 + S.wave * 0.03 : 1)); }
        else e.engaged.hp -= e.E.atk;
        if (ud.arm) ud.arm.rotation.x = -1.1;
        if (e.t === 'g') { S.shake = 0.3; SFX.boom(); snowPuff(tp.clone().setY(0.3), 12, 1.3); }
      }
      ud.legs.forEach(l => l.rotation.x *= 0.8);
    } else {
      e.d += e.E.speed * (1 - e.slow) * dt;
      placeEnemy(e, dt);
      e.phase += dt * e.E.speed * 3.2 * (1 - e.slow);
      ud.legs.forEach((l, k) => l.rotation.x = Math.sin(e.phase + k * Math.PI) * 0.7);
      if (ud.wheels) ud.wheels.forEach(w => w.rotation.x += dt * 3);
      ud.body.position.y = Math.abs(Math.sin(e.phase)) * 0.08;
      if (e.d >= e.path.len) {
        // hits the lodge
        S.lodgeHp -= e.E.lodge; S.lodgeFlash = 0.4; S.shake = Math.max(S.shake, 0.25); SFX.lodge();
        floatText(S.lodgePos.clone().setY(5), '-' + e.E.lodge, '#ff6070', 26);
        snowPuff(e.pos.clone().setY(0.5), 10);
        e.dead = true; world.remove(e.obj); S.enemies.splice(i, 1);
        if (S.lodgeHp <= 0) { S.lodgeHp = 0; endGame(false); return; }
        continue;
      }
    }
    if (ud.arm) ud.arm.rotation.x = lerp(ud.arm.rotation.x, 0, dt * 6);
    // tint
    if (e.flash > 0) { e.flash -= dt; ud.body.scale.setScalar(1 + e.flash); } else ud.body.scale.setScalar(1);
    if (e.slow > 0 && Math.random() < dt * 4) burst(e.pos.clone().setY(1), 0xbfefff, 1, 0.5, 0.08, 0.4, 1);
    e.bar.visible = e.hp < e.maxHp;
    if (e.bar.visible) {
      e.bar.userData.fg.scale.x = e.bar.userData.w * Math.max(0, e.hp / e.maxHp);
      e.bar.userData.fg.position.x = -(e.bar.userData.w - e.bar.userData.fg.scale.x) / 2;
      e.bar.quaternion.copy(e.obj.quaternion).invert().multiply(camera.quaternion);
    }
  }
}

/* ---------- hero ---------- */
function hurtHero(d) {
  if (hero.dead) return;
  hero.hp -= d; hero.hurtT = 3;
  floatText(hero.pos, '-' + Math.round(d), '#ff7080', 16);
  if (hero.hp <= 0) {
    hero.hp = 0; hero.dead = 5;
    hero.obj.visible = false;
    snowPuff(hero.pos.clone().setY(1), 24, 1.5);
    banner('Your hero fell!', 'Back at the lodge in 5...', 2);
    for (const e of S.enemies) if (e.engaged === 'hero') e.engaged = null;
    tone(300, 0.6, 'sawtooth', 0.08, 80);
  }
}
const input = { x: 0, z: 0, keys: {}, joy: null };
function updateHero(dt) {
  const ud = hero.obj.userData, st = heroStats();
  if (hero.dead) {
    hero.dead -= dt;
    if (hero.dead <= 0) { hero.dead = 0; hero.hp = hero.maxHp; hero.pos.set(S.lodgePos.x, 0, S.lodgePos.z + 8); hero.obj.visible = true; snowPuff(hero.pos.clone().setY(0.5), 14); }
    return;
  }
  let mx = input.x, mz = input.z;
  const k = input.keys;
  if (k.KeyW || k.ArrowUp) mz -= 1; if (k.KeyS || k.ArrowDown) mz += 1;
  if (k.KeyA || k.ArrowLeft) mx -= 1; if (k.KeyD || k.ArrowRight) mx += 1;
  const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
  hero.chargeCd = Math.max(0, hero.chargeCd - dt);
  if (hero.charge > 0) {
    hero.charge -= dt;
    hero.pos.addScaledVector(hero.chargeDir, 30 * dt);
    if (Math.random() < 0.8) snowPuff(hero.pos.clone().setY(0.3), 2, 0.8);
    for (const e of S.enemies) {
      if (e.dead || hero.hitSet.has(e)) continue;
      if (e.pos.distanceTo(hero.pos) < (e.t === 'g' ? 2.8 : 2)) { hero.hitSet.add(e); damageEnemy(e, st.dmg * 3, 'hero', '#9fd0ff'); if (!e.E.boss && !e.dead) e.d = Math.max(0, e.d - 2.5); SFX.hit(); }
    }
  } else {
    const sp = st.speed;
    hero.vel.x = lerp(hero.vel.x, mx * sp, Math.min(1, dt * 10));
    hero.vel.z = lerp(hero.vel.z, mz * sp, Math.min(1, dt * 10));
    hero.pos.addScaledVector(hero.vel, dt);
  }
  // bounds & collisions
  hero.pos.x = clamp(hero.pos.x, -38, 38); hero.pos.z = clamp(hero.pos.z, -32, 40);
  const pushOut = (cx, cz, r) => { const dx = hero.pos.x - cx, dz = hero.pos.z - cz, d = Math.hypot(dx, dz); if (d < r && d > 0.001) { hero.pos.x = cx + dx / d * r; hero.pos.z = cz + dz / d * r; } };
  pushOut(S.lodgePos.x, S.lodgePos.z, 5.4);
  pushOut(S.lodgePos.x + 2.2, S.lodgePos.z + 3.6, 2.6);
  for (const t of S.towers) pushOut(t.x, t.z, t.type === 'barracks' || t.type === 'mine' ? 1.8 : 1.4);
  for (const p of S.plots) if (p.ice) pushOut(p.x, p.z, 2.4);

  const speed = Math.hypot(hero.vel.x, hero.vel.z);
  const moving = speed > 0.6 || hero.charge > 0;
  // attack
  hero.atkT -= dt;
  let target = null, td = 1e9;
  for (const e of S.enemies) { if (e.dead) continue; const d = e.pos.distanceTo(hero.pos); const rr = e.t === 'g' ? 3.6 : 2.8; if (d < rr && d < td) { td = d; target = e; } }
  if (target && hero.atkT <= 0 && hero.charge <= 0) {
    hero.atkT = 0.42; hero.swing = 0.25;
    damageEnemy(target, st.dmg * rand(0.85, 1.15), 'hero');
    // cleave one more
    const other = S.enemies.find(e => e !== target && !e.dead && e.pos.distanceTo(hero.pos) < 2.4);
    if (other) damageEnemy(other, st.dmg * 0.6, 'hero');
    SFX.swing(); SFX.hit();
    burst(target.pos.clone().setY(1.2), 0xfff0a0, 6, 3, 0.1, 0.35, 3);
  }
  // facing
  let wantFace = hero.face;
  if (hero.charge > 0) wantFace = Math.atan2(hero.chargeDir.x, hero.chargeDir.z);
  else if (target && !moving) wantFace = Math.atan2(target.pos.x - hero.pos.x, target.pos.z - hero.pos.z);
  else if (moving) wantFace = Math.atan2(hero.vel.x, hero.vel.z);
  let df = wantFace - hero.face; df = Math.atan2(Math.sin(df), Math.cos(df)); hero.face += df * Math.min(1, dt * 12);
  hero.obj.position.copy(hero.pos); hero.obj.rotation.y = hero.face;
  // anims
  const gait = S.time * (8 + speed * 0.9);
  ud.legs.forEach((l, i) => l.rotation.x = moving ? Math.sin(gait + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.8 : l.rotation.x * 0.8);
  ud.body.position.y = moving ? Math.abs(Math.sin(gait)) * 0.15 : 0;
  ud.body.rotation.x = moving ? Math.sin(gait * 2) * 0.03 : 0;
  hero.swing = Math.max(0, hero.swing - dt);
  ud.arm.rotation.x = hero.swing > 0 ? -Math.sin(hero.swing / 0.25 * Math.PI) * 0.6 : 0.1;
  ud.arm.position.z = 0.05 + (hero.swing > 0 ? Math.sin(hero.swing / 0.25 * Math.PI) * 0.5 : 0);
  ud.cape.rotation.x = 0.35 + speed * 0.05;
  ud.ring.material.opacity = 0.35 + Math.sin(S.time * 4) * 0.15;
  // regen
  hero.hurtT -= dt;
  if (hero.hurtT <= 0 && hero.hp < hero.maxHp) hero.hp = Math.min(hero.maxHp, hero.hp + dt * 12);
  if (moving && Math.random() < dt * 10) snowPuff(hero.pos.clone().setY(0.1), 1, 0.6);
}
function doCharge() {
  if (mode !== 'play' || hero.dead || hero.chargeCd > 0) return;
  audio();
  let dx = hero.vel.x, dz = hero.vel.z;
  if (Math.hypot(dx, dz) < 0.5) { dx = Math.sin(hero.face); dz = Math.cos(hero.face); }
  hero.chargeDir.set(dx, 0, dz).normalize();
  hero.charge = 0.35; hero.chargeCd = 7; hero.hitSet = new Set();
  SFX.charge();
}

/* ---------- coins on ground ---------- */
function updateCoins(dt) {
  const mag = heroStats().magnet;
  for (let i = S.coinsOnGround.length - 1; i >= 0; i--) {
    const c = S.coinsOnGround[i], m = c.m;
    c.t += dt;
    m.rotation.y += dt * c.spin; m.rotation.z = 0.3;
    if (c.state === 'pop') {
      c.vel.y -= 22 * dt; m.position.addScaledVector(c.vel, dt);
      if (m.position.y < 0.15) { m.position.y = 0.15; if (Math.abs(c.vel.y) > 2) { c.vel.y *= -0.35; c.vel.x *= 0.5; c.vel.z *= 0.5; } else { c.state = 'rest'; } }
    } else if (c.state === 'rest') {
      m.position.y = 0.3 + Math.sin(c.t * 3 + i) * 0.08;
      if (!hero.dead && c.t > 0.35 && Math.hypot(m.position.x - hero.pos.x, m.position.z - hero.pos.z) < mag) c.state = 'fly';
    }
    if (c.state === 'fly') {
      tmpV.copy(hero.pos).setY(1.5).sub(m.position);
      const d = tmpV.length();
      if (d < 0.6 || hero.dead) { if (!hero.dead) collect(c); else { c.state = 'rest'; continue; } S.coinsOnGround.splice(i, 1); continue; }
      m.position.addScaledVector(tmpV.normalize(), Math.min(d, (14 + c.t * 4) * dt));
    }
  }
  // flyers: coins poured from hero into a plot / tower
  for (let i = S.flyers.length - 1; i >= 0; i--) {
    const f = S.flyers[i]; f.t += dt / 0.35;
    const t = Math.min(1, f.t);
    f.m.position.lerpVectors(f.a, f.b, t); f.m.position.y += Math.sin(t * Math.PI) * 2.2;
    f.m.rotation.y += dt * 10;
    if (t >= 1) { world.remove(f.m); S.flyers.splice(i, 1); }
  }
}
function pourFx(from, to) {
  if (S.flyers.length > 30) return;
  const m = new THREE.Mesh(G.coin, M.gold); world.add(m);
  S.flyers.push({ m, a: from.clone().setY(1.6), b: to.clone().setY(0.3), t: 0 });
}

/* ---------- plots & upgrades ---------- */
let pendingPlot = null;
function updatePlots(dt) {
  if (hero.dead) return;
  for (const p of S.plots) {
    if (!p.active || p.done) continue;
    const inside = Math.abs(hero.pos.x - p.x) < 1.8 && Math.abs(hero.pos.z - p.z) < 1.8;
    p.mesh.scale.setScalar(3.4 * (inside ? 1.06 + Math.sin(S.time * 8) * 0.02 : 1)); p.mesh.scale.z = 1;
    if (!inside) { p.dwell = 0; continue; }
    p.dwell += dt;
    if (p.dwell < 0.2) continue;
    if (S.coins <= 0) { if (!p.warned) { floatText(hero.pos, 'Need coins!', '#ffcc3a', 16); p.warned = true; } continue; }
    p.warned = false;
    const rate = Math.max(14, p.cost * 0.9);
    p.acc = (p.acc || 0) + dt * rate;
    let changed = false;
    while (p.acc >= 1 && S.coins > 0 && p.paid < p.cost) { p.acc -= 1; S.coins--; p.paid++; changed = true; }
    if (changed) { drawPlot(p); pourFx(hero.pos, new THREE.Vector3(p.x, 0, p.z)); SFX.pour(); }
    if (p.paid >= p.cost) completePlot(p);
  }
  for (const t of S.towers) {
    const near = hero.pos.distanceTo(t.pos);
    t.pad.material.opacity = t.lvl >= 3 ? 0 : near < 7 ? 1 : 0.35;
    if (t.lvl >= 3) continue;
    if (near > 2.6) { t.dwell = 0; continue; }
    t.dwell += dt;
    if (t.dwell < 0.45 || S.coins <= 0) continue;
    t.acc = (t.acc || 0) + dt * Math.max(14, t.upCost * 0.8);
    let changed = false;
    while (t.acc >= 1 && S.coins > 0 && t.paid < t.upCost) { t.acc -= 1; S.coins--; t.paid++; changed = true; }
    if (changed) { drawUpgradePad(t); pourFx(hero.pos, t.pos); SFX.pour(); if (Math.random() < 0.1) floatText(t.pos.clone().setY(3), `⬆ ${t.upCost - t.paid}`, '#ffe680', 16); }
    if (t.paid >= t.upCost) upgradeTower(t);
  }
}
function completePlot(p) {
  p.done = true; world.remove(p.mesh);
  if (p.open !== undefined) {
    SFX.shatter();
    snowPuff(new THREE.Vector3(p.x, 0.5, p.z), 16);
    banner('New ground opened!', 'The ice melts away...', 1.8);
    for (const q of S.plots) if (q.group === p.open && q.ice) {
      for (const c of q.ice.children) burst(c.getWorldPosition(new THREE.Vector3()), 0xaee8ff, 5, 5, 0.18, 0.9, 6);
      world.remove(q.ice); q.ice = null; q.active = true; q.mesh.visible = true; q.popT = 0.5;
    }
    S.shake = 0.3;
    return;
  }
  pendingPlot = p;
  openChoice(p);
}
function openChoice(p) {
  setMode('choice');
  $('choiceTitle').textContent = 'Choose what to build';
  const wrap = $('choiceCards'); wrap.innerHTML = '';
  p.opts.forEach((k, i) => {
    const T = TOWERS[k];
    const b = document.createElement('button'); b.className = 'card';
    b.innerHTML = `<div class="ic">${T.icon}</div><b>${T.name}</b><span>${T.desc}</span><span style="opacity:.6;margin-top:6px">[${i + 1}]</span>`;
    b.onclick = () => chooseBuild(k);
    wrap.appendChild(b);
  });
  $('choice').classList.remove('hide');
}
function chooseBuild(k) {
  if (!pendingPlot) return;
  SFX.click();
  $('choice').classList.add('hide');
  buildTower(pendingPlot, k);
  pendingPlot = null;
  setMode('play');
  if (S.idx === 0 && S.hintStep < 4) { S.hintStep = 4; hint('Stand next to your tower to pour in more coins and level it up!', 5); }
}

/* ---------- particles ---------- */
function updateParticles(dt) {
  for (let i = S.particles.length - 1; i >= 0; i--) {
    const p = S.particles[i];
    p.life -= dt;
    if (p.life <= 0) { world.remove(p.o); S.particles.splice(i, 1); continue; }
    if (p.beam) { p.o.material.opacity = p.life / p.max; continue; }
    p.vel.y -= 12 * dt; p.o.position.addScaledVector(p.vel, dt);
    if (p.o.position.y < 0.05) { p.o.position.y = 0.05; p.vel.multiplyScalar(0.5); }
    p.o.scale.multiplyScalar(1 - dt * 1.2);
    p.o.rotation.x += dt * 5;
  }
}

/* ---------- waves ---------- */
function updateWaves(dt) {
  if (S.phase === 'countdown') {
    S.countdown -= dt;
    const sb = $('sendBtn');
    if (S.wave > 0 || S.countdown < 15) { sb.classList.remove('hide'); sb.textContent = `Send wave now +${Math.max(0, Math.floor(S.countdown / 2))}🪙`; }
    if (S.countdown <= 0) startWave();
  } else if (S.phase === 'wave') {
    S.spawnT += dt;
    while (S.spawnQueue.length && S.spawnQueue[0].at <= S.spawnT) { const s = S.spawnQueue.shift(); spawnEnemy(s.t, s.path); }
    if (!S.spawnQueue.length && !S.enemies.length) {
      if (S.wave >= S.totalWaves) { endGame(true); return; }
      S.phase = 'countdown'; S.countdown = 13;
      if (S.def.endless && S.wave % 5 === 0) { dropCoins(S.lodgePos.clone().add(new THREE.Vector3(0, 0, 7)), 10 + S.wave, 1.5); banner('Supply drop!', 'Coins by the lodge', 1.5); }
      else banner('Wave cleared!', 'Spend your gold', 1.4);
    }
  }
}
function sendNow() {
  if (mode !== 'play' || S.phase !== 'countdown') return;
  const bonus = Math.max(0, Math.floor(S.countdown / 2));
  if (bonus) { S.coins += bonus; floatText(hero.pos, '+' + bonus + ' bonus', '#ffe680', 18); SFX.coin(); }
  S.countdown = 0;
}

/* ---------- tutorial hints ---------- */
let hintTimer = 0;
function hint(text, dur = 6) { const h = $('hint'); h.textContent = text; h.style.opacity = 1; hintTimer = dur; }
function updateHints(dt) {
  if (hintTimer > 0) { hintTimer -= dt; if (hintTimer <= 0) $('hint').style.opacity = 0; }
  if (S.idx !== 0) return;
  S.hintT += dt;
  if (S.hintStep === 0 && S.hintT > 5) { S.hintStep = 1; hint('Red Raiders come down the road. Ride into them to attack!', 6); }
  if (S.hintStep === 1 && S.coinsOnGround.length) { S.hintStep = 2; hint('They dropped gold! Ride over the coins to scoop them up.', 6); }
  if (S.hintStep === 2 && S.coins >= 5) { S.hintStep = 3; hint('Now stand on the blue build spot marked 5. Your coins pour in!', 8); }
  if (S.hintStep === 4 && S.built >= 2) { S.hintStep = 5; hint('The icy spot melts the ice walls and opens new build spots. ⚡ Charge = Space / button.', 7); }
}

/* ---------- banner ---------- */
let bannerTimer = 0;
function banner(big, small, dur = 2) { const b = $('banner'); b.innerHTML = big + (small ? `<small>${small}</small>` : ''); b.classList.add('show'); bannerTimer = dur; }

/* ---------- HUD ---------- */
const hudCache = {};
function setTxt(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
function updateHUD(force) {
  if (force) for (const k in hudCache) delete hudCache[k];
  setTxt('coins', String(S.coins));
  $('hpBar').firstElementChild.style.width = (S.lodgeHp / S.lodgeMax * 100) + '%';
  $('heroBar').firstElementChild.style.width = (hero.hp / hero.maxHp * 100) + '%';
  const wt = S.phase === 'countdown'
    ? (S.wave === 0 ? `First wave in ${Math.ceil(S.countdown)}` : `Next wave in ${Math.ceil(S.countdown)}`)
    : `Wave ${S.wave}${S.def.endless ? '' : ' / ' + S.totalWaves}`;
  setTxt('waveTxt', wt);
  const cd = hero.chargeCd / 7;
  $('abilityBtn').firstElementChild.style.transform = `scaleY(${cd})`;
}

/* ---------- camera ---------- */
const camPos = new THREE.Vector3();
function updateCamera(dt) {
  camPos.x = lerp(camPos.x, hero.pos.x, Math.min(1, dt * 4));
  camPos.z = lerp(camPos.z, hero.pos.z, Math.min(1, dt * 4));
  const portrait = camera.aspect < 1;
  const dist = portrait ? 1.85 : 1.2;
  const sx = S.shake > 0 ? rand(-1, 1) * S.shake : 0, sz = S.shake > 0 ? rand(-1, 1) * S.shake : 0;
  S.shake = Math.max(0, S.shake - dt);
  camera.position.set(camPos.x + sx, 25 * dist, camPos.z + 17 * dist + sz);
  camera.lookAt(camPos.x + sx, 0, camPos.z + (portrait ? -1 : 0) + sz);
  sun.position.set(camPos.x - 18, 40, camPos.z + 14);
  sun.target.position.set(camPos.x, 0, camPos.z);
}
function updateSnow(dt) {
  const p = snow.pos, cx = camPos.x, cz = camPos.z;
  for (let i = 0; i < snow.N; i++) {
    p[i * 3 + 1] -= snow.vel[i] * dt;
    p[i * 3] += Math.sin(S ? S.time + i : i) * 0.3 * dt;
    if (p[i * 3 + 1] < 0) { p[i * 3 + 1] = 28; p[i * 3] = cx + rand(-35, 35); p[i * 3 + 2] = cz + rand(-35, 35); }
    if (Math.abs(p[i * 3] - cx) > 38) p[i * 3] = cx + rand(-35, 35);
    if (Math.abs(p[i * 3 + 2] - cz) > 38) p[i * 3 + 2] = cz + rand(-35, 35);
  }
  snow.pts.geometry.attributes.position.needsUpdate = true;
}

/* ---------- misc world animation ---------- */
function updateWorldAnim(dt) {
  const L = S.lodge, f = L.userData.flag, base = L.userData.flagBase, arr = f.geometry.attributes.position.array;
  for (let i = 0; i < arr.length; i += 3) { const x = base[i]; arr[i + 2] = Math.sin(S.time * 6 - x * 3) * 0.18 * x; }
  f.geometry.attributes.position.needsUpdate = true;
  if (S.lodgeFlash > 0) { S.lodgeFlash -= dt; L.position.x = S.lodgePos.x + Math.sin(S.time * 60) * S.lodgeFlash * 0.3; } else L.position.x = S.lodgePos.x;
  for (const d of S.decor) if (d.userData.star) d.userData.star.rotation.y += dt * 2;
  for (const p of S.plots) if (p.popT > 0) { p.popT -= dt; const s = 3.4 * (1 + Math.sin((0.5 - p.popT) / 0.5 * Math.PI) * 0.4); p.mesh.scale.set(s, s, 1); }
}

/* ================= MAIN LOOP ================= */
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (S && mode === 'play') {
    S.time += dt;
    updateWaves(dt);
    if (mode === 'play') {
      updateHero(dt); updateEnemies(dt);
    }
    if (mode === 'play') {
      updateAllies(dt); updateTowers(dt); updateProjectiles(dt); updateCoins(dt); updatePlots(dt); updateParticles(dt); updateHints(dt);
      updateWorldAnim(dt); updateHUD();
    }
    if (bannerTimer > 0) { bannerTimer -= dt; if (bannerTimer <= 0) $('banner').classList.remove('show'); }
  } else if (S && mode === 'menu') {
    S.time += dt; updateWorldAnim(dt);
  } else if (S && mode === 'over') {
    S.time += dt; updateCoins(dt); updateParticles(dt); updateWorldAnim(dt);
  }
  if (S) { updateCamera(mode === 'play' ? dt : dt * 0.3); updateFloats(mode === 'play' ? dt : 0); }
  else menuCam(dt);
  updateSnow(dt);
  renderer.render(scene, camera);
}

/* menu background: show level 1 with a slow pan */
let menuT = 0;
function menuCam(dt) {
  menuT += dt * 0.05;
  camera.position.set(Math.sin(menuT) * 30, 26, Math.cos(menuT) * 30);
  camera.lookAt(0, 0, -6);
  camPos.set(0, 0, 0);
}

/* ================= INPUT ================= */
const joyEl = $('joy'), knob = joyEl.firstElementChild;
const isUI = el => el.closest && el.closest('button,.screen,#choice');
window.addEventListener('pointerdown', ev => {
  audio();
  if (mode !== 'play' || isUI(ev.target)) return;
  input.joy = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
  joyEl.style.display = 'block'; joyEl.style.left = ev.clientX + 'px'; joyEl.style.top = ev.clientY + 'px';
  knob.style.transform = 'translate(0,0)';
});
window.addEventListener('pointermove', ev => {
  const j = input.joy; if (!j || j.id !== ev.pointerId) return;
  let dx = ev.clientX - j.x, dy = ev.clientY - j.y; const d = Math.hypot(dx, dy), R = 50;
  if (d > R) { dx = dx / d * R; dy = dy / d * R; }
  knob.style.transform = `translate(${dx}px,${dy}px)`;
  if (d > 6) { input.x = dx / R; input.z = dy / R; } else input.x = input.z = 0;
});
const endJoy = ev => { if (input.joy && input.joy.id === ev.pointerId) { input.joy = null; input.x = input.z = 0; joyEl.style.display = 'none'; } };
window.addEventListener('pointerup', endJoy); window.addEventListener('pointercancel', endJoy);
window.addEventListener('keydown', ev => {
  input.keys[ev.code] = true; audio();
  if (ev.code === 'Space') { ev.preventDefault(); doCharge(); }
  if (ev.code === 'Escape' || ev.code === 'KeyP') { if (mode === 'play') pauseGame(); else if (mode === 'paused') resumeGame(); }
  if (mode === 'choice' && pendingPlot && (ev.code === 'Digit1' || ev.code === 'Digit2')) chooseBuild(pendingPlot.opts[ev.code === 'Digit1' ? 0 : 1]);
  if (ev.code === 'Enter' && mode === 'play') sendNow();
});
window.addEventListener('keyup', ev => { input.keys[ev.code] = false; });
window.addEventListener('blur', () => { input.keys = {}; if (mode === 'play') pauseGame(); });

$('abilityBtn').addEventListener('pointerdown', ev => { ev.stopPropagation(); doCharge(); });
$('sendBtn').addEventListener('click', sendNow);
$('pauseBtn').addEventListener('click', () => pauseGame());

/* ================= SCREENS ================= */
const screens = ['title', 'how', 'select', 'perkScreen', 'pause', 'end'];
let backTo = 'title';
function show(id) { screens.forEach(s => $(s).classList.toggle('hide', s !== id)); }
function showHUD(on) { $('hud').classList.toggle('hide', !on); }
function setMode(m) { mode = m; if (m !== 'play') { input.joy = null; input.x = input.z = 0; joyEl.style.display = 'none'; } }

function pauseGame() { if (mode !== 'play') return; setMode('paused'); show('pause'); $('muteBtn').textContent = 'Sound: ' + (save.mute ? 'off' : 'on'); }
function resumeGame() { show(null); setMode('play'); last = performance.now(); }

function totalStars() { return Object.values(save.stars).reduce((a, b) => a + b, 0) + endlessStars(); }
function endlessStars() { const b = save.endlessBest; return b >= 30 ? 3 : b >= 20 ? 2 : b >= 10 ? 1 : 0; }
function spentStars() { return Object.values(save.perks).reduce((a, b) => a + b, 0); }

function renderLevels() {
  const L = $('levelList'); L.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const unlocked = i === 0 || save.stars[i - 1] > 0;
    const st = save.stars[i] || 0;
    const b = document.createElement('button'); b.className = 'lvl' + (unlocked ? '' : ' locked');
    b.innerHTML = `<div class="n">Battle ${i + 1}</div><b>${lv.name}</b><div style="font-size:13px;opacity:.8">${lv.sub}</div><div class="st">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></div>${unlocked ? '' : '🔒'}`;
    if (unlocked) b.onclick = () => { SFX.click(); show(null); startLevel(i); };
    L.appendChild(b);
  });
  const unlockedE = save.stars[3] > 0;
  const b = document.createElement('button'); b.className = 'lvl' + (unlockedE ? '' : ' locked');
  const es = endlessStars();
  b.innerHTML = `<div class="n">Bonus</div><b>${ENDLESS.name}</b><div style="font-size:13px;opacity:.8">Best: wave ${save.endlessBest || 0}</div><div class="st">${'★'.repeat(es)}<i>${'★'.repeat(3 - es)}</i></div>${unlockedE ? '' : '🔒 Beat battle 4'}`;
  if (unlockedE) b.onclick = () => { SFX.click(); show(null); startLevel('endless'); };
  L.appendChild(b);
}
function renderPerks() {
  const free = totalStars() - spentStars();
  $('starCount').textContent = `★ ${free} star${free === 1 ? '' : 's'} to spend (earned ${totalStars()})`;
  const L = $('perkList'); L.innerHTML = '';
  for (const p of PERKS) {
    const lv = perk(p.k);
    const d = document.createElement('div'); d.className = 'perk';
    d.innerHTML = `<div class="ic">${p.icon}</div><div class="t"><b>${p.name}</b><span>${p.desc}</span><div class="pips">${'●'.repeat(lv)}${'○'.repeat(PERK_MAX - lv)}</div></div>`;
    const btn = document.createElement('button');
    btn.textContent = lv >= PERK_MAX ? 'MAX' : '★ 1';
    btn.disabled = lv >= PERK_MAX || free < 1;
    btn.onclick = () => { save.perks[p.k] = lv + 1; writeSave(); SFX.upgrade(); renderPerks(); };
    d.appendChild(btn); L.appendChild(d);
  }
  const reset = document.createElement('button'); reset.className = 'big alt small'; reset.textContent = 'Refund all stars';
  reset.onclick = () => { save.perks = {}; writeSave(); renderPerks(); };
  const wrap = document.createElement('div'); wrap.style.gridColumn = '1/-1'; wrap.appendChild(reset); L.appendChild(wrap);
}

function endGame(win) {
  if (mode === 'over') return;
  setMode('over');
  const def = S.def;
  let stars = 0;
  if (def.endless) {
    const reached = win ? S.wave : S.wave - 1;
    if (reached > (save.endlessBest || 0)) save.endlessBest = reached;
    writeSave();
    $('endTitle').textContent = 'The blizzard wins...';
    $('endStars').innerHTML = `Wave ${S.wave}`;
    $('endStats').innerHTML = `You held out until wave <b>${S.wave}</b>. Best: wave ${save.endlessBest}.<br>Raiders defeated: ${S.kills} · Gold gathered: ${S.coinsEarned}`;
    $('nextBtn').classList.add('hide');
    SFX.lose();
  } else if (win) {
    const f = S.lodgeHp / S.lodgeMax;
    stars = f >= 0.8 ? 3 : f >= 0.45 ? 2 : 1;
    const prev = save.stars[S.idx] || 0;
    if (stars > prev) save.stars[S.idx] = stars;
    writeSave();
    $('endTitle').textContent = 'Victory!';
    $('endStars').innerHTML = '★'.repeat(stars) + `<i>${'★'.repeat(3 - stars)}</i>`;
    $('endStats').innerHTML = `Lodge health: ${S.lodgeHp} / ${S.lodgeMax}<br>Raiders defeated: ${S.kills} · Gold gathered: ${S.coinsEarned} · Towers built: ${S.built}` + (stars > prev ? `<br><b style="color:#ffcc3a">+${stars - prev} new star${stars - prev > 1 ? 's' : ''}! Spend them on Upgrades.</b>` : '');
    $('nextBtn').textContent = S.idx >= LEVELS.length - 1 ? 'Endless Blizzard ❄️' : 'Next battle';
    SFX.win();
    dropCoins(S.lodgePos.clone().add(new THREE.Vector3(0, 0, 6)), 30, 2);
  } else {
    $('endTitle').textContent = 'The lodge has fallen!';
    $('endStars').innerHTML = '<i>★★★</i>';
    $('endStats').innerHTML = `You held out until wave ${S.wave} of ${S.totalWaves}.<br>Tip: build towers early, and upgrade them by standing beside them.`;
    $('nextBtn').classList.add('hide');
    SFX.lose();
  }
  setTimeout(() => { show('end'); }, win ? 900 : 600);
  $('nextBtn').classList.toggle('hide', !(win && !def.endless));
}

$('playBtn').onclick = () => { audio(); SFX.click(); renderLevels(); show('select'); backTo = 'title'; };
$('howBtn').onclick = () => { SFX.click(); show('how'); };
$('perkBtn').onclick = () => { SFX.click(); renderPerks(); show('perkScreen'); backTo = 'title'; };
$('perkBtn2').onclick = () => { SFX.click(); renderPerks(); show('perkScreen'); backTo = 'select'; };
$('perkDone').onclick = () => { SFX.click(); if (backTo === 'select') renderLevels(); show(backTo); };
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { SFX.click(); show('title'); });
$('resumeBtn').onclick = () => { SFX.click(); resumeGame(); };
$('restartBtn').onclick = () => { SFX.click(); show(null); startLevel(S.idx); };
$('quitBtn').onclick = () => toMap();
$('muteBtn').onclick = () => { save.mute = !save.mute; writeSave(); if (master) master.gain.value = save.mute ? 0 : 0.5; $('muteBtn').textContent = 'Sound: ' + (save.mute ? 'off' : 'on'); };
$('retryBtn').onclick = () => { SFX.click(); show(null); startLevel(S.idx); };
$('mapBtn').onclick = () => toMap();
$('nextBtn').onclick = () => {
  SFX.click(); show(null);
  if (S.idx === LEVELS.length - 1) startLevel('endless'); else startLevel(S.idx + 1);
};
function toMap() {
  SFX.click(); showHUD(false); setMode('menu');
  hero.obj.visible = false;
  renderLevels(); show('select');
}

/* ================= BOOT ================= */
// menu backdrop: load level 1 scenery
(function boot() {
  const W = loadLevel(LEVELS[0], 0);
  S = { ...W, time: 0, plots: W.plots, decor: W.decor, lodgePos: W.lodgePos, lodge: W.lodge, def: LEVELS[0], idx: 0, enemies: [], shake: 0, menu: true };
  setMode('menu');
  $('loading').remove();
  show('title');
})();
// in menu, orbit camera around lodge instead of following hero
const _updateCamera = updateCamera;
updateCamera = function (dt) {
  if (mode === 'menu' || (S && S.menu)) {
    menuT += dt * 0.15;
    const c = S.lodgePos;
    camera.position.set(c.x + Math.sin(menuT) * 30, 24, c.z + 16 + Math.cos(menuT) * 22);
    camera.lookAt(c.x, 0, c.z + 8);
    camPos.set(c.x, 0, c.z + 8);
    sun.position.set(c.x - 18, 40, c.z + 20); sun.target.position.set(c.x, 0, c.z + 8);
    return;
  }
  _updateCamera(dt);
};
if (/[?&]debug/.test(location.search)) window.__ff = { get S() { return S; }, hero, startLevel, chooseBuild, startWave, spawnEnemy };
requestAnimationFrame(frame);
})();

/* Atomic Knockout: game engine.
   A 3D platform fighter: fighters move on a flat plane (x, y) drawn in 3D.
   Models come from models/*.glb (built in Blender by blender/build_models.py and build_stages.py). */
(function () {
'use strict';
const D = window.PB;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const sgn = (v) => (v < 0 ? -1 : 1);
const $ = (s) => document.querySelector(s);
const ROSTER = D.ROSTER;
const BY_SYM = {}; ROSTER.forEach((e) => { BY_SYM[e.sym] = e; });
const VERSION = 4;

// ------------------------------------------------------------------ renderer
const canvas = $('#game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 600);
camera.position.set(0, 5, 30);
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x30243a, 0.85);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.5);
sun.position.set(8, 18, 14);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 16, bottom: -8, near: 1, far: 70 });
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);
// a soft studio environment so metals (gold, iron, chrome) have something to reflect
(function makeEnv() {
  const es = new THREE.Scene();
  const geo = new THREE.SphereGeometry(50, 32, 16);
  const cols = [];
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 50;
    const c = new THREE.Color().setHSL(0.09, 0.12, clamp(0.3 + y * 0.6, 0.1, 0.95));
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  es.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = (x, y, z, w, h, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  panel(0, 40, 10, 40, 20, 0xffffff);
  panel(35, 15, 20, 18, 26, 0xfff0d8);
  panel(-35, 10, 15, 14, 22, 0xd8e8ff);
  panel(0, 8, -40, 30, 10, 0xffe8c0);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(es, 0.02).texture;
})();
const rim = new THREE.DirectionalLight(0x88aaff, 0.5);
rim.position.set(-10, 6, -12);
scene.add(rim);

// ------------------------------------------------------------------ textures drawn in the browser
function hexCss(c) { return '#' + new THREE.Color(c).getHexString(); }
function shade(hex, f) {
  const c = new THREE.Color(hex);
  if (f < 1) c.multiplyScalar(f); else c.lerp(new THREE.Color(1, 1, 1), f - 1);
  return '#' + c.getHexString();
}
function tileCanvas(el, size) {
  size = size || 256;
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const g = cv.getContext('2d');
  const col = D.CAT[el.cat].color;
  const grd = g.createLinearGradient(0, 0, 0, size);
  grd.addColorStop(0, shade(col, 1.25));
  grd.addColorStop(1, shade(col, 0.82));
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  g.strokeStyle = shade(col, 0.55);
  g.lineWidth = size * 0.035;
  g.strokeRect(size * 0.02, size * 0.02, size * 0.96, size * 0.96);
  g.fillStyle = '#1a1a2e';
  g.textAlign = 'left';
  g.font = '700 ' + Math.round(size * 0.12) + 'px Fredoka, sans-serif';
  g.fillText(String(el.z), size * 0.07, size * 0.15);
  g.textAlign = 'center';
  g.font = '700 ' + Math.round(size * (el.sym.length > 1 ? 0.36 : 0.42)) + 'px Fredoka, sans-serif';
  g.fillText(el.sym, size * 0.5, size * 0.76);
  g.font = '600 ' + Math.round(size * 0.085) + 'px Fredoka, sans-serif';
  g.fillText(el.name, size * 0.5, size * 0.9);
  return cv;
}
const texCache = {};
function tileTexture(el) {
  if (texCache[el.sym]) return texCache[el.sym];
  const t = new THREE.CanvasTexture(tileCanvas(el, 256));
  t.flipY = false;
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = 4;
  return (texCache[el.sym] = t);
}
function glowTexture() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g = cv.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.35, 'rgba(255,255,255,.55)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
}
const GLOW = glowTexture();
function skyTexture(top, bot) {
  const cv = document.createElement('canvas');
  cv.width = 4; cv.height = 256;
  const g = cv.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, top);
  grd.addColorStop(1, bot);
  g.fillStyle = grd;
  g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(cv);
  t.encoding = THREE.sRGBEncoding;
  return t;
}

// ------------------------------------------------------------------ loading models
const loader = new window.GLTFLoader();
const glbCache = {};
function loadGLB(name) {
  if (!glbCache[name]) {
    glbCache[name] = new Promise((res, rej) => loader.load('models/' + name + '.glb?v=' + VERSION, (g) => res(g.scene), undefined, rej));
  }
  return glbCache[name];
}
let PARTS = null;
let RIG = null;
const partsReady = Promise.all([loadGLB('fighter'), fetch('models/rig.json?v=' + VERSION).then((r) => r.json())]).then(([root, rig]) => {
  PARTS = {};
  root.children.forEach((c) => { PARTS[c.name] = c; });
  RIG = rig;
  return PARTS;
});

// ------------------------------------------------------------------ sound (tiny synth)
let AC = null;
function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
  if (AC && AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(f, dur, type, vol, slide) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type || 'square';
  o.frequency.setValueAtTime(f, a.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), a.currentTime + dur);
  g.gain.setValueAtTime(vol || 0.08, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g); g.connect(a.destination);
  o.start(); o.stop(a.currentTime + dur);
}
function noise(dur, vol, freq) {
  const a = ac(); if (!a) return;
  const n = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, n, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(); s.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 1200;
  const g = a.createGain(); g.gain.value = vol || 0.15;
  s.connect(f); f.connect(g); g.connect(a.destination);
  s.start();
}
const SFX = {
  hit(d) { noise(0.12 + d * 0.006, 0.1 + d * 0.01, 600 + d * 80); tone(220 - d * 4, 0.12, 'square', 0.05, 0.5); },
  jump() { tone(420, 0.1, 'sine', 0.05, 1.8); },
  swing() { noise(0.06, 0.04, 3000); },
  shield() { tone(880, 0.08, 'triangle', 0.05, 0.7); },
  special() { tone(300, 0.18, 'sawtooth', 0.04, 2.2); },
  boom() { noise(0.5, 0.25, 500); tone(90, 0.5, 'sine', 0.15, 0.4); },
  ko() { noise(0.9, 0.3, 900); tone(600, 0.9, 'sawtooth', 0.06, 0.15); },
  click() { tone(660, 0.05, 'square', 0.04); },
  count() { tone(520, 0.15, 'square', 0.06); },
  go() { tone(780, 0.35, 'square', 0.07, 1.5); }
};

// ------------------------------------------------------------------ input
const keys = {};
let gameState = 'title';
let kbUsed = false; // has anyone used the keyboard on the select screen

addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (gameState === 'select' && !e.repeat) kbUsed = true;
  if (gameState === 'battle' && /^(Arrow|Space|Slash|Quote|Semicolon)/.test(e.code)) e.preventDefault();
  if ((e.code === 'Escape' || e.code === 'KeyP') && (gameState === 'battle' || gameState === 'paused')) togglePause();
});
addEventListener('keyup', (e) => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

const SCHEMES = {
  k1: { l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], j: ['KeyW', 'Space'], a: ['KeyF'], s: ['KeyG'], h: ['KeyH', 'ShiftLeft'], x: ['KeyR'] },
  k2: { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], j: ['ArrowUp'], a: ['KeyK', 'Period', 'Numpad1'], s: ['KeyL', 'Slash', 'Numpad2'], h: ['Semicolon', 'ShiftRight', 'Numpad3'], x: ['Quote', 'Numpad0'] }
};
const touch = { l: false, r: false, u: false, d: false, j: false, a: false, s: false, h: false };
function blank() { return { l: false, r: false, u: false, d: false, j: false, a: false, s: false, h: false, x: false }; }
function readRaw(src) {
  const o = blank();
  if (src === 'k1' || src === 'k2') {
    const sc = SCHEMES[src];
    for (const k in sc) o[k] = sc[k].some((c) => keys[c]);
    if (src === 'k1') for (const k in touch) o[k] = o[k] || touch[k];
  } else if (src && src.startsWith('pad')) {
    const gp = (navigator.getGamepads ? navigator.getGamepads() : [])[+src.slice(3)];
    if (gp) {
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0, b = (i) => gp.buttons[i] && gp.buttons[i].pressed;
      o.l = ax < -0.45 || b(14); o.r = ax > 0.45 || b(15); o.u = ay < -0.5 || b(12); o.d = ay > 0.5 || b(13);
      o.a = b(0); o.s = b(1); o.j = b(2) || b(3); o.h = b(4) || b(5) || b(6) || b(7); o.x = b(3);
      if (b(9) && !padStartPrev[src] && (gameState === 'battle' || gameState === 'paused')) togglePause();
      padStartPrev[src] = b(9);
    }
  }
  return o;
}
const padStartPrev = {};
class Controller {
  constructor(src) { this.src = src; this.prev = blank(); this.cur = blank(); }
  poll(raw) {
    this.prev = this.cur;
    this.cur = raw || readRaw(this.src);
    const c = this.cur, p = this.prev;
    c.jP = c.j && !p.j; c.aP = c.a && !p.a; c.sP = c.s && !p.s; c.dP = c.d && !p.d; c.hP = c.h && !p.h;
    c.uP = c.u && !p.u; c.xP = c.x && !p.x;
    return c;
  }
}

// ------------------------------------------------------------------ effects: particles, sprites, shake
const fx = [];
function spark(x, y, color, n, speed, size, life, z) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.SpriteMaterial({ map: GLOW, color: color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const s = new THREE.Sprite(m);
    const a = Math.random() * TAU, v = speed * rand(0.3, 1);
    s.position.set(x, y, (z || 0.6) + rand(-0.2, 0.2));
    const sz = size * rand(0.6, 1.2);
    s.scale.set(sz, sz, 1);
    scene.add(s);
    fx.push({ s, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: life, max: life, sz, g: 0.004 });
  }
}
function ringBurst(x, y, color, r, life) {
  const m = new THREE.SpriteMaterial({ map: GLOW, color: color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const s = new THREE.Sprite(m);
  s.position.set(x, y, 0.8);
  scene.add(s);
  fx.push({ s, vx: 0, vy: 0, life, max: life, sz: r * 2.4, grow: true, g: 0 });
}
function updateFx() {
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i];
    f.life--;
    const t = f.life / f.max;
    f.s.position.x += f.vx; f.s.position.y += f.vy;
    f.vy -= f.g; f.vx *= 0.94; f.vy *= 0.94;
    if (f.grow) { const k = f.sz * (1.2 - t); f.s.scale.set(k, k, 1); } else { const k = f.sz * (0.3 + t * 0.7); f.s.scale.set(k, k, 1); }
    f.s.material.opacity = f.twinkle ? Math.sin(t * Math.PI) * (f.op || 1) : t * (f.op || 1);
    if (f.twinkle) { const k = f.sz * Math.sin(t * Math.PI); f.s.scale.set(k, k, 1); }
    if (f.life <= 0) { scene.remove(f.s); f.s.material.dispose(); fx.splice(i, 1); }
  }
}
let shake = 0;

// ------------------------------------------------------------------ stage
let stage = null; // {S, root, plats:[...], spinners, bobs, blast}
const PLAT_THICK = 0.25;
// ---- the newer elements' home stages: put together from the Blender stage kit (see js/stages2.js)
let KIT = null;
const kitTex = {};
const HAS_NORMAL = { rock: 1, wood: 1, grate: 1, wall: 1, ice: 1, salt: 1, pcb: 1, crater: 1, bark: 1, brick: 1 };
function kitTexture(name, normal) {
  const key = name + (normal ? '_n' : '');
  if (!kitTex[key]) {
    const t = new THREE.TextureLoader().load('models/tex/' + key + '.png?v=' + VERSION);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (!normal) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    kitTex[key] = t;
  }
  return kitTex[key];
}
async function loadKit() {
  if (!KIT) {
    const root = await loadGLB('stage_kit');
    KIT = {};
    root.children.forEach((o) => { if (/^Kit_/.test(o.name)) KIT[o.name.slice(4)] = o; });
  }
  return KIT;
}
const FLOATING = { planet: 1, moon: 1, satellite: 1, atom: 1, cloud: 1, gear: 1, ring: 0 };
function seeded(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
const ENV_FLOOR = { room: 'wood', lab: 'epoxy', factory: 'concrete', city: 'concrete', forest: 'moss', cave: 'rock', sea: 'salt', snow: 'ice', desert: 'dirt', volcano: 'crust', outdoor: 'dirt' };
const STYLE_SIDE = { grate: ['steel', '#9aa0a8'], log: ['wood', '#a07850'], stone: ['brick', '#b0a090'], beam: ['steel', '#9aa0a8'], panel: ['steel', '#6b7280'], ice: ['ice', '#d0ebff'], crystal: ['rock', '#7a7a8a'], cloud: ['concrete', '#ffffff'], wood: ['wood', '#c49a6c'] };
async function buildKitStage(S) {
  const kit = await loadKit(), K = S.kit, env = K.env || 'outdoor', style = K.style || 'slab';
  const rnd = seeded(BY_SYM[S.el] ? BY_SYM[S.el].z * 7 + 3 : 11);
  const rr = (a, b) => a + rnd() * (b - a);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const root = new THREE.Group();
  const C = (h) => new THREE.Color(h).convertSRGBToLinear();   // hex colors are sRGB; the renderer works in linear
  const texMat = (tex, tint, rough, rep) => {
    const m = new THREE.MeshStandardMaterial({ map: kitTexture(tex), color: C(tint), roughness: rough || 0.75, metalness: tex === 'steel' || tex === 'grate' ? 0.35 : 0.0 });
    if (HAS_NORMAL[tex]) { m.normalMap = kitTexture(tex, true); m.normalScale.set(0.8, 0.8); }
    return m;
  };
  const grassC = { snow: '#f1f3f5', desert: '#d9b48a', volcano: '#4a3a30', sea: '#d9c7a0', cave: '#4a4a52' }[env] || '#5c940d';
  const mats = {};
  const remat = (m) => {
    if (!m || !m.name) return m;
    if (mats[m.name]) return mats[m.name];
    let c = m.clone();
    switch (m.name) {
      case 'kA': c.color.copy(C(K.a)); break;
      case 'kB': c.color.copy(C(K.b)); break;
      case 'kG': c.color.copy(C(K.g).lerp(C('#ffffff'), 0.25)); c.emissive = C(K.g); c.emissiveIntensity = 1.0; break;
      case 'kM': c.color.lerp(C(K.a), 0.18); break;
      case 'kGround': case 'kPlat': c = texMat(K.tex, K.tint); if (m.name === 'kPlat') c.color.lerp(C('#ffffff'), 0.2); break;
      case 'kSide': { const sd = STYLE_SIDE[style] || [K.tex, K.tint]; c = texMat(sd[0], sd[1]); c.color.lerp(C(K.b), 0.25); break; }
      case 'kTrim': c = texMat('hazard', '#ffffff', 0.5); break;
      case 'kWall': {
        // each room and lab gets its own wall: light textures take the stage's color, dark ones keep their own
        const z = BY_SYM[S.el] ? BY_SYM[S.el].z : 0;
        if (env === 'room') { const t = ['porcelain', 'marble', 'salt', 'wood', 'wall', 'porcelain', 'marble'][z % 7]; c = texMat(t, '#ffffff', 0.85); if (t !== 'wood' && t !== 'wall') c.color.copy(C(K.a).lerp(C('#ffffff'), 0.35)); }
        else if (env === 'lab') { const t = ['porcelain', 'marble', 'salt'][z % 3]; c = texMat(t, '#ffffff', 0.6); c.color.copy(C(K.g).lerp(C('#ffffff'), 0.55)); }
        else if (env === 'factory') { c = texMat(['brick', 'concrete', 'brick'][z % 3], '#ffffff', 0.9); c.color.lerp(C(K.b), 0.15); }
        else { c = texMat('steel', '#adb5bd', 0.6); c.color.lerp(C(K.a), 0.3); }
        break;
      }
      case 'kRock': c = texMat('rock', '#9a9a9a', 0.95); c.color.lerp(C(K.b), 0.5); break;
      case 'kBark': c = texMat('bark', '#8a6b4a', 0.95); break;
      case 'kLeaf': c = texMat('leaf', env === 'forest' ? K.a : env === 'snow' ? '#2b6b3d' : '#4a9a4a', 0.8); break;
      case 'kGrass': c.color.copy(C(grassC)); break;
      case 'kRay': c = new THREE.MeshBasicMaterial({ color: C(K.g).lerp(C('#ffffff'), 0.5), transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }); break;
    }
    c.name = m.name;
    mats[m.name] = c;
    return c;
  };
  const put = (name, x, y, z, s, parent, rename) => {
    const src = kit[name];
    if (!src) return null;
    const o = src.clone(true);
    o.traverse((q) => { if (q.isMesh) { q.material = Array.isArray(q.material) ? q.material.map(remat) : remat(q.material); } });
    o.position.set(x, y, z);
    if (s) { if (typeof s === 'number') o.scale.setScalar(s); else o.scale.set(s[0], s[1], s[2]); }
    if (rename) o.name = rename;
    (parent || root).add(o);
    return o;
  };
  // ---- the stage itself
  const w = S.main.x2 - S.main.x1, cx = (S.main.x1 + S.main.x2) / 2;
  const ground = put(style === 'slab' ? 'ground' + w : 'g_' + style + '_' + w, cx, 0, 0, null, null, 'Ground');
  if (ground) ground.traverse((q) => { if (q.isMesh) q.castShadow = true; });
  const u = K.under;
  if (u === 'rock') put('under_rock', cx, -0.4, 0, [w * 0.95, 1, 1]);
  else if (u === 'truss') put('under_truss', cx, -0.4, 0, [w, 1, 1]);
  else if (u === 'pillar') put('under_pillar', cx, -0.4, 0, [w / 8, 1, 1]);
  else if (u === 'crystal') put('under_crystal', cx, -0.4, 0, [w * 0.45, 1, 1]);
  S.plats.forEach((p, i) => {
    const pw = p.x2 - p.x1, g = new THREE.Group();
    g.name = 'Plat' + i; g.position.set((p.x1 + p.x2) / 2, p.y, 0);
    if (style === 'slab') { put(('plat' + pw).replace('.', '_'), 0, 0, 0, null, g); put('platunder', 0, 0, 0, [pw * 0.9, 1, 1], g); }
    else put(('p_' + style + '_' + pw).replace('.', '_'), 0, 0, 0, null, g);
    g.traverse((q) => { if (q.isMesh) q.castShadow = true; });
    root.add(g);
  });
  // ---- what is underneath: a floor far below, or water, slime, lava or clouds
  const floating = env === 'space' || env === 'sky';
  const floorY = -3.5;
  if (K.below === 'water' || K.below === 'slime' || K.below === 'lava') {
    const tex = kitTexture(K.below === 'lava' ? 'lava' : 'water').clone(); tex.repeat.set(24, 10); tex.needsUpdate = true;
    const tint = K.below === 'slime' ? C(K.g).lerp(C('#ffffff'), 0.2) : C('#ffffff');
    const lm = K.below === 'lava' ? new THREE.MeshBasicMaterial({ map: tex, color: tint, toneMapped: false })
      : new THREE.MeshStandardMaterial({ map: tex, color: tint, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92 });
    const liq = new THREE.Mesh(new THREE.PlaneGeometry(170, 80), lm);
    liq.rotation.x = -Math.PI / 2; liq.position.set(0, floorY - 0.5, -30); liq.name = 'Liquid';
    root.add(liq);
  } else if (K.below === 'clouds') {
    for (let x = -50; x <= 50; x += 17) put('cloudbank', x + rr(-3, 3), -9 + rr(-1, 1), rr(-30, 2), rr(1, 1.6));
  } else if (!floating) {
    const fm = texMat(ENV_FLOOR[env] || K.tex, env === 'room' || env === 'lab' ? '#ffffff' : K.tint, 0.95);
    fm.color.multiplyScalar(0.75); fm.map = fm.map.clone(); fm.map.repeat.set(36, 16); fm.map.needsUpdate = true;
    if (fm.normalMap) { fm.normalMap = fm.normalMap.clone(); fm.normalMap.repeat.set(36, 16); fm.normalMap.needsUpdate = true; }
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(170, 80), fm);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, floorY, -30); floor.receiveShadow = true;
    root.add(floor);
  }
  const fy = floating ? -8 : floorY;
  // ---- the close-up surroundings
  const row = (x1, x2, step, fn) => { for (let x = x1; x <= x2; x += step) fn(x + rr(-step * 0.15, step * 0.15)); };
  const hang = (name, n, z1, z2, s) => { for (let i = 0; i < n; i++) put(name, rr(-30, 30), rr(16, 19), rr(z1, z2), s ? s * rr(0.8, 1.2) : rr(0.8, 1.3)); };
  const interior = env === 'room' || env === 'lab' || env === 'factory';
  if (interior) {
    for (let x = -36; x <= 36; x += 8) put('wallpanel', x, fy, -16, [1, 1.5, 1]);
    for (let x = -32; x <= 32; x += 16) put('window', x + 4, fy + 6, -15.5, 1.2);
  }
  switch (env) {
    case 'room':
      row(-28, 28, 9, (x) => put(pick(['frame', 'frame', 'shelf']), x, fy + (rnd() < 0.5 ? 8 : 4), -15.4, 1.3));
      row(-30, 30, 10, (x) => { if (Math.abs(x) > 8) put('cabinet', x, fy, -14, 1.2); });
      hang('ceilinglamp', 5, -12, -5, 1.2);
      break;
    case 'lab':
      row(-28, 28, 7, (x) => put('shelf', x, fy + 6.5, -15.4, 1.2));
      row(-30, 30, 6, (x) => { if (Math.abs(x) > 7) put('cabinet', x, fy, -14, 1.1); });
      row(-26, 26, 13, (x) => put(pick(['flask', 'beaker', 'tubes']), x, fy + 3.4, -14, 1));
      hang('ceilinglamp', 6, -12, -5, 1.1);
      break;
    case 'factory':
      row(-32, 32, 8, (x) => put('girder', x, fy, -12, [1, 1.4, 1]));
      put('hgirder', -12, 15, -9, [2.2, 1.4, 1.4]); put('hgirder', 14, 16, -11, [2.2, 1.4, 1.4]);
      row(-30, 30, 20, (x) => put('piperun', x, fy + 10, -15.2, 1.3));
      put('catwalk', 0, fy + 7, -13, [5, 1, 1]);
      hang('chain', 6, -10, -4, 1); hang('ceilinglamp', 4, -12, -6, 1.3);
      break;
    case 'city':
      row(-36, 36, 6.5, (x) => put(pick(['facade_s', 'facade_m', 'facade_t']), x, fy, -18 - rr(0, 3), [1, rr(0.9, 1.3), 1]));
      row(-30, 30, 7, (x) => { if (Math.abs(x) > 6) put('streetlamp', x, fy, -7, 1.2); });
      for (let i = 0; i < 8; i++) put('skyscraper', rr(-50, 50), fy, rr(-40, -34), rr(1.4, 2.2));
      break;
    case 'forest':
      row(-34, 34, 7, (x) => put('bigtree', x, fy, -rr(10, 17), rr(0.9, 1.25)));
      hang('vine', 9, -9, -3, 1.2);
      for (let i = 0; i < 18; i++) put(pick(['tuft', 'tuft', 'bush', 'flower', 'pebbles']), rr(-30, 30), fy, rr(-9, -3), rr(1, 1.6));
      put('hill', -20, fy - 2, -40, [2, 1.6, 1]); put('hill', 22, fy - 2, -44, [2, 1.8, 1]);
      break;
    case 'cave':
      row(-36, 36, 12, (x) => put('cavewall', x, fy - 1, -18, [1, 1.3, 1]));
      for (const s of [-1, 1]) put('cavewall', s * 26, fy - 1, -6, [0.7, 1.4, 1]);
      for (let i = 0; i < 12; i++) put('stalactite', rr(-28, 28), rr(15, 18), rr(-14, -4), rr(0.8, 1.6));
      for (let i = 0; i < 10; i++) put(pick(['crystal', 'pebbles', 'rock']), rr(-28, 28), fy, rr(-12, -4), rr(0.8, 1.5));
      break;
    case 'sea':
      for (let i = 0; i < 16; i++) put('kelp', rr(-30, 30), fy, rr(-18, -4), [1, rr(0.9, 1.6), 1]);
      put('rockarch', -18, fy, -16, 1.5); put('rockarch', 20, fy, -20, 1.8);
      for (let i = 0; i < 6; i++) put('lightray', rr(-25, 25), 26, rr(-20, -8), [rr(1, 2), 1, 1]).rotation.z = rr(-0.3, 0.3);
      for (let i = 0; i < 10; i++) put(pick(['coral', 'pebbles', 'rock']), rr(-28, 28), fy, rr(-12, -3), rr(0.9, 1.6));
      break;
    case 'snow':
      for (let i = 0; i < 14; i++) put('snowpine', rr(-34, 34), fy, -rr(8, 22), rr(1.2, 2.2));
      put('hill', -18, fy - 2, -36, [2, 1.8, 1]); put('hill', 20, fy - 2, -42, [2.2, 2, 1]); put('mountain', 0, fy, -60, 2.4);
      break;
    case 'desert':
      for (let i = 0; i < 4; i++) put('mesa', rr(-40, 40), fy, -rr(28, 42), rr(1, 1.8));
      for (let i = 0; i < 6; i++) put(pick(['spire', 'rock', 'cactus']), rr(-30, 30), fy, -rr(8, 18), rr(1, 1.8));
      for (let i = 0; i < 10; i++) put('pebbles', rr(-28, 28), fy, rr(-8, -3), rr(1, 2));
      break;
    case 'volcano':
      for (let i = 0; i < 8; i++) put('spire', rr(-34, 34), fy - 2, -rr(9, 20), rr(1.2, 2.4));
      put('volcano', -22, fy, -46, 2.2); put('volcano', 26, fy, -52, 1.8);
      break;
    case 'outdoor':
      put('hill', -22, fy - 2, -34, [2, 1.5, 1]); put('hill', 18, fy - 2, -38, [2.4, 1.8, 1]); put('mountain', 6, fy, -62, 2.2);
      for (let i = 0; i < 8; i++) put(pick(['tree', 'pine', 'fence']), rr(-32, 32), fy, -rr(8, 18), rr(1, 1.5));
      for (let i = 0; i < 14; i++) put(pick(['tuft', 'tuft', 'flower', 'pebbles']), rr(-30, 30), fy, rr(-8, -3), rr(1, 1.6));
      break;
    case 'space':
      put('truss', -10, 14, -10, [2, 1.4, 1.4]); put('truss', 16, 12, -14, [2, 1.4, 1.4]); put('truss', 0, -7, -8, [3, 1.4, 1.4]);
      for (let i = 0; i < 4; i++) put('satellite', rr(-30, 30), rr(-4, 14), -rr(14, 30), rr(0.8, 1.4), null, 'Bobsat' + i);
      break;
    case 'sky':
      for (let i = 0; i < 6; i++) put('island', rr(-34, 34), rr(-3, 10), -rr(12, 32), rr(0.8, 1.4), null, 'Bobisl' + i);
      for (let i = 0; i < 6; i++) put('cloudbank', rr(-40, 40), rr(10, 18), -rr(20, 40), rr(0.6, 1.1));
      break;
  }
  // the big centerpiece behind the stage
  if (K.center) {
    const fl = FLOATING[K.center] || floating;
    const o = put(K.center, 0, fl ? (K.center === 'ring' ? -5 : 7) : fy, fl ? -40 : -28, fl ? 3.0 : 2.2, null, fl ? 'SpinCenter' : 'Center');
    if (K.center === 'turbine' && o) put('blades', 0, fy + 10 * 2.2, -28 + 0.8, 2.2, null, 'SpinZBlades');
  }
  // this element's own scenery (closer in, between the walls and the stage)
  let n = 0;
  K.props.forEach(([kind, count]) => {
    for (let i = 0; i < count; i++, n++) {
      const side = n % 2 ? 1 : -1;
      const fl = FLOATING[kind] || floating;
      const x = side * rr(5, 26), z = fl ? -rr(10, 26) : -rr(5, interior ? 12 : 16);
      const y = fl ? rr(-2, 14) : fy;
      const s = rr(0.8, 1.4) * (fl ? 0.8 : 1);
      const o = put(kind, x, y, z, s, null, (fl ? 'Bob' : '') + kind + n);
      if (o) o.rotation.y = rr(-0.6, 0.6);
      if (kind === 'turbine') put('blades', x, y + 10 * s, z + 0.8 * s, s, null, 'SpinZb' + n);
    }
  });
  return root;
}
function makeWeather(fx, color) {
  if (!fx || fx === 'none') return null;
  const N = fx === 'stars' ? 260 : fx === 'rain' ? 300 : 140;
  const pos = new Float32Array(N * 3), vel = [];
  for (let i = 0; i < N; i++) {
    pos[i * 3] = rand(-40, 40); pos[i * 3 + 1] = rand(-6, 22); pos[i * 3 + 2] = fx === 'stars' ? rand(-90, -50) : rand(-25, 4);
    vel.push(rand(0, TAU));
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const tint = { snow: '#ffffff', embers: '#ff8a3d', bubbles: '#c5f6fa', sparkle: color, leaves: '#8ce99a', dust: '#e9dcc0', stars: '#ffffff', rain: '#a5d8ff' }[fx] || color;
  const size = { snow: 0.35, embers: 0.3, bubbles: 0.4, sparkle: 0.35, leaves: 0.45, dust: 0.25, stars: 0.6, rain: 0.18 }[fx] || 0.3;
  const m = new THREE.PointsMaterial({ map: GLOW, color: new THREE.Color(tint), size, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(geo, m);
  pts.userData = { fx, vel };
  return pts;
}
function updateWeather(p, t) {
  const a = p.geometry.attributes.position, d = a.array, { fx, vel } = p.userData;
  for (let i = 0; i < vel.length; i++) {
    const k = i * 3, ph = vel[i];
    if (fx === 'snow') { d[k + 1] -= 0.03; d[k] += Math.sin(t + ph) * 0.01; }
    else if (fx === 'rain') { d[k + 1] -= 0.5; d[k] -= 0.08; }
    else if (fx === 'embers') { d[k + 1] += 0.04; d[k] += Math.sin(t * 2 + ph) * 0.015; }
    else if (fx === 'bubbles') { d[k + 1] += 0.035; d[k] += Math.sin(t * 3 + ph) * 0.01; }
    else if (fx === 'leaves') { d[k + 1] -= 0.025; d[k] += Math.sin(t * 1.5 + ph) * 0.03; }
    else if (fx === 'dust') { d[k] += 0.012; d[k + 1] += Math.sin(t + ph) * 0.004; }
    if (d[k + 1] < -6) d[k + 1] = 22; if (d[k + 1] > 22) d[k + 1] = -6;
    if (d[k] > 40) d[k] = -40; if (d[k] < -40) d[k] = 40;
  }
  a.needsUpdate = true;
  if (fx === 'sparkle' || fx === 'stars') p.material.opacity = 0.6 + Math.sin(t * 2) * 0.25;
}
async function buildStage(S) {
  const src = S.kit ? await buildKitStage(S) : await loadGLB('stage_' + S.id);
  const root = src.clone(true);
  const st = { S, root, plats: [], spin: [], spinZ: [], bob: [], t: 0 };
  // collision boxes
  st.main = { x1: S.main.x1, x2: S.main.x2, y: 0, bottom: -3, solid: true, dx: 0, dy: 0 };
  st.plats.push(st.main);
  S.plats.forEach((p, i) => {
    const node = root.getObjectByName('Plat' + i);
    st.plats.push({ x1: p.x1, x2: p.x2, y: p.y, cx: (p.x1 + p.x2) / 2, hw: (p.x2 - p.x1) / 2, baseX: (p.x1 + p.x2) / 2, baseY: p.y,
      move: p.move || null, node, rest: node ? node.position.clone() : null, thin: true, dx: 0, dy: 0 });
  });
  root.traverse((o) => {
    if (o.isMesh) {
      o.receiveShadow = true;
      const n = (o.name + ' ' + (o.parent ? o.parent.name : ''));
      if (/Plat|Ground|Bench|Deck|Cart|Faucet|Duck|Cup|AC|Transformer|Tower|Stack/.test(n)) o.castShadow = true;
      const m = o.material;
      if (m && m.transparent) { m.depthWrite = false; o.castShadow = false; }
      // very strong glow turns white on screen; keep the color
      if (m && m.emissiveIntensity > 1.2) m.emissiveIntensity = 1.2;
      if (m && !m.map && m.emissive && m.emissive.getHSL({}).s > 0.3 && m.color.getHSL({}).s < 0.25) m.color.copy(m.emissive).lerp(new THREE.Color(1, 1, 1), 0.25);
      if (m && m.name && /^PeakFace(\d)/.test(m.name)) {
        const k = +m.name.match(/\d/)[0];
        o.material = m.clone();
        o.material.map = tileTexture(ROSTER[(k * 5 + 3) % ROSTER.length]);
        o.material.color.set(0xffffff);
      }
    }
    if (/^SpinZ/.test(o.name)) st.spinZ.push(o);
    else if (/^Spin/.test(o.name)) st.spin.push(o);
    else if (/^Bob/.test(o.name)) st.bob.push({ o, y: o.position.y, ph: Math.random() * TAU, amp: rand(0.3, 0.8) });
  });
  if (S.kit) { st.weather = makeWeather(S.kit.fx, S.kit.g); if (st.weather) root.add(st.weather); st.liquid = root.getObjectByName('Liquid'); }
  const ext = Math.max(-S.main.x1, S.main.x2, ...S.plats.map((p) => Math.max(-p.x1, p.x2)));
  st.blast = { l: -ext - 14, r: ext + 14, t: 20, b: -12 };
  return st;
}
function updateStage(dt) {
  if (!stage) return;
  stage.t += dt;
  const t = stage.t;
  for (const p of stage.plats) {
    if (!p.thin) continue;
    let cx = p.baseX, y = p.baseY;
    if (p.move) {
      const off = Math.sin(t * p.move.spd + p.move.ph) * p.move.amp;
      if (p.move.ax === 'x') cx += off; else y += off;
    }
    p.dx = cx - p.cx; p.dy = y - p.y;
    p.cx = cx; p.y = y; p.x1 = cx - p.hw; p.x2 = cx + p.hw;
    if (p.node) p.node.position.set(p.rest.x + (cx - p.baseX), p.rest.y + (y - p.baseY), p.rest.z);
  }
  if (stage.weather) updateWeather(stage.weather, t);
  if (stage.liquid) { stage.liquid.material.map.offset.x += 0.0006; stage.liquid.material.map.offset.y += 0.0004; }
  stage.spin.forEach((o) => { o.rotateY(0.004); });
  stage.spinZ.forEach((o) => { o.rotateZ(0.0025); });
  stage.bob.forEach((b) => { b.o.position.y = b.y + Math.sin(t * 0.8 + b.ph) * b.amp; });
}

// ------------------------------------------------------------------ fighter model
/* How each element looks. fam = body build from Blender (slim, avg, round, heavy).
   kind: gas = see-through and glowing, metal = shiny, liquid = mirror chrome that wobbles,
   glow = lit from inside, rock/solid = matte. aura = the particles that flow off them. */
const STYLE = {
  H:  { fam: 'slim',  kind: 'gas',    color: '#c5d3ff', glow: '#5c7cfa', opacity: 0.55,  aura: 'wisp',   auraColor: '#cfe0ff' },
  He: { fam: 'round', kind: 'gas',    color: '#eebefa', glow: '#be4bdb', opacity: 0.72, aura: 'wisp',   auraColor: '#f3d9fa', gloss: true },
  Li: { fam: 'slim',  kind: 'metal',  color: '#e3d3f5', map: 'softmetal', metal: 0.9, rough: 0.25, aura: 'spark', auraColor: '#ff4d8d', glow: '#ff4d8d' },
  C:  { fam: 'avg',   kind: 'solid',  color: '#ffffff', map: 'graphite', metal: 0.45, rough: 0.4, aura: 'sparkle', auraColor: '#c5f6fa' },
  N:  { fam: 'avg',   kind: 'gas',    color: '#d0ebff', glow: '#339af0', opacity: 0.6,  aura: 'frost',  auraColor: '#e7f5ff' },
  O:  { fam: 'round', kind: 'gas',    color: '#66d9e8', glow: '#1098ad', opacity: 0.55, aura: 'bubble', auraColor: '#d0ebff' },
  F:  { fam: 'slim',  kind: 'gas',    color: '#e3f76a', glow: '#94d82d', opacity: 0.6,  aura: 'flame',  auraColor: '#e9fac8' },
  Ne: { fam: 'slim',  kind: 'glow',   color: '#ff3d1f', glow: '#ff2200', opacity: 0.95, aura: 'glow',   auraColor: '#ff8a6b' },
  Na: { fam: 'avg',   kind: 'metal',  color: '#fff1d6', map: 'softmetal', metal: 0.85, rough: 0.3, aura: 'spark', auraColor: '#ffb347' },
  Cl: { fam: 'round', kind: 'gas',    color: '#a9e34b', glow: '#5c940d', opacity: 0.62, aura: 'toxic',  auraColor: '#a9e34b' },
  Ca: { fam: 'avg',   kind: 'solid',  color: '#ffffff', map: 'chalk', metal: 0, rough: 0.85, aura: 'dust', auraColor: '#fff4e6' },
  Fe: { fam: 'heavy', kind: 'metal',  color: '#ffffff', map: 'rust', metal: 0.8, rough: 0.5, aura: 'spark', auraColor: '#ffa94d' },
  Cu: { fam: 'avg',   kind: 'metal',  color: '#ffffff', map: 'patina', metal: 0.9, rough: 0.3, aura: 'zap', auraColor: '#74c0fc' },
  Au: { fam: 'heavy', kind: 'metal',  color: '#ffc531', metal: 1.0, rough: 0.16, aura: 'glint', auraColor: '#fff3bf' },
  Hg: { fam: 'avg',   kind: 'liquid', color: '#eef0f3', metal: 1.0, rough: 0.03, aura: 'drip', auraColor: '#dee2e6' },
  U:  { fam: 'heavy', kind: 'rock',   color: '#ffffff', map: 'urock', glowMap: 'uglow', glow: '#2ee86b', metal: 0.3, rough: 0.6, aura: 'radiation', auraColor: '#69db7c' }
};
/* the other 102 elements get a style built from their look in elements.js */
function styleOf(el) {
  if (STYLE[el.sym]) return STYLE[el.sym];
  const y = el.sty, w = el.stats.w, g = y.glow;
  // most metals are silvery in real life, so tint them a little toward their signature color to tell them apart
  const tint = { soft: 0.55, metal: 0.45, shiny: 0.3, rainbow: 0.3, hot: 0.35, super: 0.4 }[y.look] || 0;
  const c = '#' + new THREE.Color(y.color).lerp(new THREE.Color(g), tint).getHexString();
  const big = w > 1.38 ? 'heavy' : 'avg';
  let S;
  switch (y.look) {
    case 'soft': S = { fam: 'slim', kind: 'metal', color: c, map: 'softmetal', metal: 0.85, rough: 0.28, aura: 'flame', auraColor: g, glow: g }; break;
    case 'shiny': S = { fam: big, kind: 'metal', color: c, metal: 1, rough: 0.09, aura: 'glint', auraColor: g, glow: g, coat: true }; break;
    case 'rainbow': S = { fam: big, kind: 'metal', color: c, metal: 0.9, rough: 0.2, aura: 'sparkle', auraColor: g, glow: g, iri: 1 }; break;
    case 'liquid': S = { fam: 'avg', kind: 'liquid', color: c, metal: y.metal != null && !isNaN(y.metal) ? y.metal : 1, rough: 0.03, aura: 'drip', auraColor: g, glow: g }; break;
    case 'solid': S = { fam: 'avg', kind: 'solid', color: c, map: 'chalk', metal: 0, rough: 0.75, aura: 'dust', auraColor: g, glow: g }; break;
    case 'crystal': S = { fam: 'avg', kind: 'solid', color: c, map: 'crystal', metal: 0.6, rough: 0.18, aura: 'sparkle', auraColor: g, glow: g, iri: 0.5, coat: true }; break;
    case 'gas': S = { fam: w < 0.95 ? 'slim' : 'round', kind: 'gas', color: c, glow: g, opacity: 0.6, aura: el.cat === 'noble' && el.z > 80 ? 'radiation' : 'wisp', auraColor: c }; break;
    case 'glow': S = { fam: 'slim', kind: 'glow', color: c, glow: g, opacity: 0.95, aura: 'glow', auraColor: g }; break;
    case 'hot': S = { fam: big, kind: 'rock', color: c, map: 'hotrock', glowMap: 'hotglow', glow: g, metal: 0.3, rough: 0.55, aura: 'radiation', auraColor: g }; break;
    case 'super': S = { fam: big, kind: 'rock', color: c, map: 'hotrock', glowMap: 'hotglow', glow: g, metal: 0.4, rough: 0.4, aura: 'glitch', auraColor: g, glitch: true }; break;
    default: S = { fam: big, kind: 'metal', color: c, metal: 0.85, rough: 0.32, aura: 'spark', auraColor: g, glow: g };
  }
  if (S.kind === 'metal') S.accent = g;
  STYLE[el.sym] = S;
  return S;
}
const skinTex = {};
function skin(name) {
  if (!skinTex[name]) {
    const t = new THREE.TextureLoader().load('models/skin/' + name + '.png?v=' + VERSION);
    t.encoding = name === 'uglow' || name === 'hotglow' ? THREE.LinearEncoding : THREE.sRGBEncoding;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.flipY = false;
    skinTex[name] = t;
  }
  return skinTex[name];
}
function skinMaterial(el) {
  const S = styleOf(el);
  if (S.kind === 'gas' || S.kind === 'glow') {
    // a swirl texture that scrolls upward makes the gas look like it is flowing
    const sw = skin('swirl').clone();
    sw.needsUpdate = true;
    sw.repeat.set(1.5, 1.5);
    return new THREE.MeshPhysicalMaterial({
      color: S.color, map: sw, transparent: true, opacity: S.opacity, roughness: S.gloss ? 0.15 : 0.35, metalness: 0,
      clearcoat: S.gloss ? 1 : 0.3, emissive: new THREE.Color(S.glow), emissiveMap: S.kind === 'glow' ? null : sw, emissiveIntensity: S.kind === 'glow' ? 0.8 : 0.3,
      depthWrite: S.kind === 'glow', envMapIntensity: 0.6
    });
  }
  const m = new THREE.MeshPhysicalMaterial({ color: S.color, metalness: S.metal, roughness: S.rough, envMapIntensity: S.kind === 'metal' || S.kind === 'liquid' ? 1.4 : 0.8 });
  if (S.map) m.map = skin(S.map);
  if (S.kind === 'liquid') { m.clearcoat = 1; m.clearcoatRoughness = 0.02; }
  if (S.iri) { m.iridescence = S.iri; m.iridescenceIOR = 1.8; m.iridescenceThicknessRange = [200, 900]; }
  if (S.coat) { m.clearcoat = 0.6; m.clearcoatRoughness = 0.05; }
  if (S.accent) { m.emissive = new THREE.Color(S.accent); m.emissiveIntensity = 0.14; }
  if (el.sym === 'Au') { m.clearcoat = 0.5; m.emissive = new THREE.Color('#8a5a00'); m.emissiveIntensity = 0.25; }
  if (S.glowMap) { m.emissive = new THREE.Color(S.glow); m.emissiveMap = skin(S.glowMap); m.emissiveIntensity = 1.6; }
  return m;
}

function buildFighterModel(el) {
  const S = styleOf(el);
  const R = RIG[S.fam];
  const root = new THREE.Group();
  const turn = new THREE.Group(); root.add(turn);
  const tumble = new THREE.Group(); turn.add(tumble);
  const body = new THREE.Group(); body.position.y = R.hipY; tumble.add(body);
  const mat = skinMaterial(el);
  const glowShell = (S.kind === 'gas' || S.kind === 'glow' || S.kind === 'rock')
    ? new THREE.MeshBasicMaterial({ color: S.glow, transparent: true, opacity: S.kind === 'rock' ? 0.18 : S.kind === 'glow' ? 0.35 : 0.3, blending: S.kind === 'gas' ? THREE.NormalBlending : THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false })
    : null;
  function part(name, keepOwn) {
    const c = PARTS[name].clone(true);
    c.position.set(0, 0, 0);
    const shells = [];
    c.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = S.kind !== 'gas';
      if (!keepOwn) o.material = mat;
      if (!keepOwn && glowShell) {
        const sh = new THREE.Mesh(o.geometry, glowShell);
        sh.scale.setScalar(S.kind === 'gas' ? 1.14 : 1.1);
        shells.push([o, sh]);
      }
    });
    shells.forEach(([o, sh]) => o.add(sh));
    return c;
  }
  body.add(part('Torso_' + S.fam));
  if (PARTS['Extra_' + el.sym]) body.add(part('Extra_' + el.sym, true));
  const head = new THREE.Group(); head.position.y = R.neck; body.add(head);
  head.add(part('Head_' + S.fam));
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = part('Eye', true);
    e.position.set(s * R.hr * 0.4, 0.26, R.hr * 0.8);
    e.rotation.y = s * 0.25;
    head.add(e); eyes.push(e);
  }
  const arms = [], legs = [];
  for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(s * R.sh, R.shZ, 0); body.add(piv);
    piv.add(part('Arm_' + S.fam)); arms.push(piv);
    const lp = new THREE.Group(); lp.position.set(s * R.hx, R.hipY, 0); tumble.add(lp);
    lp.add(part('Leg_' + S.fam)); legs.push(lp);
  }
  let acc = null;
  if (PARTS['Acc_' + el.sym]) {
    acc = part('Acc_' + el.sym, true);
    acc.position.set(0, R.headTop - 0.02, 0);
    acc.scale.setScalar(el.sym === 'Cl' ? 1 : 0.72);
    head.add(acc);
  }
  // valence electrons orbiting the fighter
  const orbit = new THREE.Group(); orbit.position.y = 1.05; tumble.add(orbit);
  const eMat = new THREE.SpriteMaterial({ map: GLOW, color: 0x9fe8ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const eCore = new THREE.MeshBasicMaterial({ color: 0xe8fbff });
  const electrons = [];
  for (let i = 0; i < Math.min(el.val, 8); i++) {
    const g = new THREE.Group();
    const sp = new THREE.Sprite(eMat); sp.scale.set(0.26, 0.26, 1); g.add(sp);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), eCore));
    orbit.add(g);
    electrons.push(g);
  }
  // inner light for glowing elements
  if (S.kind === 'glow' || S.kind === 'gas' || S.kind === 'rock') {
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: S.glow, transparent: true, opacity: S.kind === 'glow' ? 0.5 : S.kind === 'gas' ? 0.12 : 0.25, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.scale.set(2.4, 3.0, 1); halo.position.y = 1.0; tumble.add(halo);
  }
  const shieldM = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, emissive: 0xffffff, emissiveIntensity: 0.4, depthWrite: false });
  const shield = new THREE.Mesh(new THREE.SphereGeometry(1.15, 32, 20), shieldM);
  shield.position.y = 1.0; shield.visible = false; root.add(shield);
  const ice = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 1.1), new THREE.MeshStandardMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.1, depthWrite: false }));
  ice.position.y = 1.05; ice.visible = false; root.add(ice);
  // name tag over the head: player color + element symbol
  const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffffff, transparent: true, depthWrite: false, depthTest: false }));
  marker.renderOrder = 10;
  marker.scale.set(0.9, 0.45, 1); marker.position.y = 2.6; root.add(marker);
  return { root, turn, tumble, body, head, arms, legs, eyes, acc, orbit, electrons, shield, ice, marker, hipY: R.hipY, style: S,
    mats: { side: mat, limb: mat, skin: mat } };
}
function tagTexture(text, color) {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 64;
  const g = cv.getContext('2d');
  g.fillStyle = 'rgba(10,14,40,.75)';
  g.beginPath(); g.roundRect ? g.roundRect(6, 8, 116, 48, 20) : g.rect(6, 8, 116, 48); g.fill();
  g.strokeStyle = color; g.lineWidth = 5; g.stroke();
  g.fillStyle = color; g.font = '700 34px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 64, 34);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding;
  return t;
}

// flowing element particles
function puff(x, y, z, vx, vy, color, size, life, opt) {
  if (fx.length > 700) return;
  opt = opt || {};
  const m = new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, opacity: opt.op || 0.8, blending: opt.normal ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false });
  const s = new THREE.Sprite(m);
  s.position.set(x, y, z);
  s.scale.set(size, size, 1);
  scene.add(s);
  fx.push({ s, vx, vy, life, max: life, sz: size, g: opt.g || 0, grow: !!opt.grow, keep: true, op: opt.op || 0.8, twinkle: opt.twinkle });
}
function aura(f) {
  const M = f.m, S = M.style;
  const moving = Math.abs(f.vx) + Math.abs(f.vy);
  const x = f.x, y = f.y, c = S.auraColor;
  const trail = -f.vx * 0.4;
  const r = Math.random;
  const headY = y + 1.85;
  switch (S.aura) {
    case 'wisp':
      for (let i = 0; i < 2; i++) puff(x + rand(-0.3, 0.3), y + rand(0.6, 1.9), rand(-0.2, 0.2), trail + rand(-0.01, 0.01), rand(0.01, 0.03), c, rand(0.4, 0.8), 45, { grow: true, op: 0.45 });
      if (r() < 0.5) puff(x + rand(-0.2, 0.2), headY, 0, trail - f.face * 0.01, 0.035, c, 0.5, 40, { grow: true, op: 0.5 });
      break;
    case 'flame':
      for (let i = 0; i < 3; i++) puff(x + rand(-0.18, 0.18), headY - 0.1 + rand(0, 0.15), rand(-0.1, 0.1), trail + rand(-0.01, 0.01), rand(0.04, 0.07), r() < 0.5 ? c : '#fff3bf', rand(0.3, 0.5), 22, {});
      if (r() < 0.6) puff(x + rand(-0.4, 0.4), y + rand(0.4, 1.4), 0.1, trail, 0.03, c, 0.35, 20, {});
      break;
    case 'frost':
      for (let i = 0; i < 2; i++) puff(x + rand(-0.5, 0.5), y + rand(0.2, 1.6), rand(-0.2, 0.3), trail * 0.5 + rand(-0.01, 0.01), -rand(0.005, 0.02), c, rand(0.5, 0.9), 50, { grow: true, op: 0.35 });
      if (r() < 0.3) puff(x + rand(-0.4, 0.4), y + rand(0.5, 1.7), 0.3, 0, -0.01, '#ffffff', 0.12, 50, { twinkle: true });
      break;
    case 'bubble':
      if (r() < 0.7) puff(x + rand(-0.45, 0.45), y + rand(0.3, 1.8), rand(-0.2, 0.3), trail + rand(-0.01, 0.01), rand(0.02, 0.035), c, rand(0.12, 0.28), 55, { op: 0.9 });
      if (r() < 0.6) puff(x + rand(-0.3, 0.3), y + rand(0.6, 1.8), 0, trail, 0.02, c, 0.7, 40, { grow: true, op: 0.3 });
      break;
    case 'toxic':
      for (let i = 0; i < 2; i++) {
        const a = frame * 0.12 + i * Math.PI;
        puff(x + Math.cos(a) * 0.55, y + 0.9 + Math.sin(a * 0.7) * 0.6, Math.sin(a) * 0.4, trail + Math.cos(a) * 0.01, 0.012, c, rand(0.5, 0.9), 55, { grow: true, op: 0.4 });
      }
      break;
    case 'glow':
      if (r() < 0.8) puff(x + rand(-0.4, 0.4), y + rand(0.3, 1.9), 0.3, trail, rand(0.005, 0.02), c, rand(0.15, 0.3), 30, {});
      if (frame % 40 < 2) puff(x, y + 1, 0.2, 0, 0, S.glow, 2.2, 10, { op: 0.4 });
      break;
    case 'spark':
      if (r() < 0.15 + moving) puff(x + rand(-0.4, 0.4), y + rand(0.4, 1.6), 0.3, rand(-0.06, 0.06), rand(0.03, 0.08), c, rand(0.12, 0.22), 22, { g: 0.006 });
      break;
    case 'zap':
      if (r() < 0.3) { const s = r() < 0.5 ? -1 : 1; puff(x + s * 0.45 * f.face, y + rand(0.6, 1.3), 0.3, rand(-0.05, 0.05), rand(-0.05, 0.05), c, rand(0.15, 0.3), 10, {}); }
      if (frame % 50 === 0) for (let i = 0; i < 6; i++) puff(x + rand(-0.5, 0.5), y + rand(0.3, 1.7), 0.3, rand(-0.08, 0.08), rand(-0.08, 0.08), '#e7f5ff', 0.2, 12, {});
      break;
    case 'glint':
      if (r() < 0.25) puff(x + rand(-0.45, 0.45), y + rand(0.3, 1.9), 0.45, 0, 0, c, rand(0.25, 0.45), 20, { twinkle: true });
      if (moving > 0.1 && r() < 0.5) puff(x + rand(-0.3, 0.3), y + rand(0.3, 1.5), 0.2, trail, 0, '#ffd43b', 0.25, 18, {});
      break;
    case 'drip':
      if (r() < 0.12 + moving * 0.5) puff(x + (r() < 0.5 ? -0.42 : 0.42), y + rand(0.3, 0.9), 0.25, trail * 0.3, -0.01, c, rand(0.12, 0.2), 30, { g: 0.008, normal: true, op: 1 });
      break;
    case 'radiation':
      if (r() < 0.6) puff(x + rand(-0.6, 0.6), y + rand(0.2, 1.9), rand(-0.2, 0.4), trail + rand(-0.01, 0.01), rand(0.008, 0.02), c, rand(0.15, 0.35), 45, {});
      if (frame % 60 < 2) puff(x, y + 1, 0.2, 0, 0, S.glow, 2.6, 14, { op: 0.35 });
      break;
    case 'sparkle':
      if (r() < 0.12) puff(x + rand(-0.4, 0.4), y + rand(0.5, 1.7), 0.4, 0, 0, c, rand(0.25, 0.4), 18, { twinkle: true });
      break;
    case 'glitch':
      // lab-made atoms that barely hold together: flickering bits break off
      if (r() < 0.35) puff(x + rand(-0.55, 0.55), y + rand(0.2, 1.9), 0.35, trail + rand(-0.03, 0.03), rand(-0.02, 0.03), r() < 0.5 ? c : '#ffffff', rand(0.1, 0.22), 14, { twinkle: true });
      if (frame % 90 < 2) puff(x, y + 1, 0.2, 0, 0, c, 2.4, 10, { op: 0.4 });
      break;
    case 'dust':
      if (r() < 0.15 + moving) puff(x + rand(-0.4, 0.4), y + rand(0.1, 1.2), 0.2, trail + rand(-0.02, 0.02), rand(-0.01, 0.01), c, rand(0.15, 0.3), 30, { op: 0.6, normal: true });
      break;
  }
}

// ------------------------------------------------------------------ moves
/* hit box: f:[first,last] frames, ox/oy offset (ox is forward), r radius, dmg, kb base knockback,
   kg knockback growth, ang launch angle in degrees (0 = forward, 90 = up, negative = down) */
const NORMALS = {
  jab: { dur: 16, pose: 'punch', hits: [{ f: [3, 6], ox: 0.85, oy: 1.0, r: 0.55, dmg: 3, kb: 2.2, kg: 0.3, ang: 35 }] },
  side: { dur: 34, pose: 'swing', lunge: [10, 0.12], hits: [{ f: [11, 15], ox: 1.05, oy: 0.95, r: 0.72, dmg: 12, kb: 4.6, kg: 1.0, ang: 38 }] },
  up: { dur: 28, pose: 'up', hits: [{ f: [7, 12], ox: 0.2, oy: 2.0, r: 0.8, dmg: 9, kb: 4.2, kg: 0.9, ang: 88 }] },
  down: { dur: 24, pose: 'sweep', hits: [{ f: [6, 10], ox: 0.95, oy: 0.3, r: 0.62, dmg: 7, kb: 3.6, kg: 0.75, ang: 25, out: true }, { f: [6, 10], ox: -0.95, oy: 0.3, r: 0.62, dmg: 7, kb: 3.6, kg: 0.75, ang: 25, out: true }] },
  nair: { dur: 26, air: true, pose: 'spin', hits: [{ f: [5, 14], ox: 0, oy: 0.95, r: 0.95, dmg: 6, kb: 2.6, kg: 0.6, ang: 45, out: true }] },
  fair: { dur: 28, air: true, pose: 'kick', hits: [{ f: [8, 12], ox: 0.95, oy: 0.85, r: 0.66, dmg: 10, kb: 3.8, kg: 0.95, ang: 40 }] },
  bair: { dur: 26, air: true, pose: 'backkick', hits: [{ f: [7, 11], ox: -0.95, oy: 0.85, r: 0.66, dmg: 11, kb: 4.2, kg: 1.0, ang: 140 }] },
  uair: { dur: 24, air: true, pose: 'up', hits: [{ f: [5, 10], ox: 0, oy: 1.95, r: 0.72, dmg: 7, kb: 3.2, kg: 0.85, ang: 85 }] },
  dair: { dur: 30, air: true, pose: 'stomp', hits: [{ f: [10, 14], ox: 0, oy: -0.05, r: 0.72, dmg: 10, kb: 3.2, kg: 0.8, ang: -80 }] }
};

function specialMove(f, slot) {
  const sp = f.el.sp[slot];
  const m = { name: sp.name, slot, sp, dur: sp.dur || 30, pose: 'cast', hits: [], special: true };
  const T = sp.type;
  if (T === 'proj') { m.dur = 26; m.pose = 'cast'; }
  if (T === 'rise') { m.dur = 30; m.pose = 'rise'; m.helpless = true; }
  if (T === 'float') { m.dur = sp.frames; m.pose = 'rise'; m.helpless = true; }
  if (T === 'zip') { m.dur = sp.frames + 8; m.pose = 'dash'; m.helpless = true; }
  if (T === 'teleport') { m.dur = 30; m.pose = 'cast'; m.helpless = true; }
  if (T === 'burst') { m.dur = sp.dur; m.pose = sp.charge ? 'charge' : 'burst'; }
  if (T === 'armor') { m.dur = sp.frames + 8; m.pose = 'charge'; }
  if (T === 'counter') { m.dur = sp.dur; m.pose = 'guard'; }
  if (T === 'reflect') { m.dur = sp.frames + 6; m.pose = 'guard'; }
  if (T === 'cloud') { m.dur = 28; m.pose = 'cast'; }
  if (T === 'dash') { m.dur = sp.frames + 10; m.pose = 'dash'; }
  if (T === 'pound') { m.dur = 200; m.pose = 'stomp'; }
  if (T === 'pull') { m.dur = sp.frames + 10; m.pose = 'cast'; }
  if (T === 'buff') { m.dur = 30; m.pose = 'charge'; }
  if (T === 'frenzy') { m.dur = sp.frames + 10; m.pose = 'punch'; }
  if (T === 'puddle') { m.dur = 26; m.pose = 'cast'; }
  return m;
}

// ------------------------------------------------------------------ fighter
const PCOLORS = ['#ff5c5c', '#4dabf7', '#ffd43b', '#51cf66'];
const POISON_C = new THREE.Color('#2f9e44'), RUST_C = new THREE.Color('#a8461a'), BUFF_C = new THREE.Color('#fff36b'),
  ARMOR_C = new THREE.Color('#66d9e8'), COUNTER_C = new THREE.Color('#ffe066'), WHITE_C = new THREE.Color('#ffffff');
let fighters = [];
let menuFighters = [];
let projectiles = [];
let hazards = [];
let frame = 0;

class Fighter {
  constructor(slot, el, ctrl, cpu, stocks) {
    this.slot = slot; this.el = el; this.ctrl = ctrl; this.cpu = cpu; this.st = el.stats;
    this.m = buildFighterModel(el);
    this.m.marker.material.map = tagTexture('P' + (slot + 1) + ' ' + el.sym, PCOLORS[slot]);
    this.m.marker.material.needsUpdate = true;
    scene.add(this.m.root);
    this.stocks = stocks; this.damage = 0;
    this.kos = 0; this.falls = 0; this.dealt = 0; this.meter = 0;
    this.cd = { n: 0, u: 0, d: 0 };
    this.ai = { t: 0, inp: blank(), think: 0 };
    this.spawn(true);
  }
  spawn(first) {
    const n = fighters.length || 4;
    const xs = [-5, 5, -2, 2];
    this.x = first ? xs[this.slot] : 0;
    this.y = first ? 0.01 : 9;
    this.vx = 0; this.vy = 0; this.face = this.x > 0 ? -1 : 1;
    this.state = first ? 'normal' : 'respawn';
    this.respawnT = first ? 0 : 140;
    this.onGround = first; this.plat = first ? stage.main : null;
    this.jumps = this.st.jumps; this.upUsed = false;
    this.act = null; this.hitstun = 0; this.hitlag = 0; this.landLag = 0;
    this.invuln = first ? 0 : 150; this.shieldHP = 60; this.dropT = 0; this.ledgeCd = 0;
    this.freezeT = 0; this.poisonT = 0; this.rustT = 0; this.buffT = 0; this.slipT = 0;
    this.armor = false; this.counterOn = false; this.reflectOn = false; this.hidden = false;
    this.dead = false; this.out = false; this.fastFall = false; this.lastHit = null;
    this.walkT = 0; this.blinkT = rand(60, 200);
  }
  get alive() { return !this.out && !this.dead; }
  pow() { return this.st.pow * (this.buffT > 0 ? 1.25 : 1); }
  spd() { return this.st.spd * (this.buffT > 0 ? 1.2 : 1); }

  update(inp) {
    if (this.out) return;
    // remember an ultimate press for a moment, so it still works if pressed during a hit pause
    if (inp.xP || (inp.a && inp.s && (inp.aP || inp.sP))) this.ultBuf = 12;
    else if (this.ultBuf > 0) this.ultBuf--;
    if (this.dead) {
      if (--this.respawnT <= 0) { if (this.stocks > 0) this.spawn(false); else this.out = true; }
      return;
    }
    if (this.hitlag > 0) { this.hitlag--; return; }
    if (this.invuln > 0) this.invuln--;
    if (this.landLag > 0) this.landLag--;
    if (this.dropT > 0) this.dropT--;
    if (this.ledgeCd > 0) this.ledgeCd--;
    for (const k in this.cd) if (this.cd[k] > 0) this.cd[k]--;
    if (this.rustT > 0) this.rustT--;
    if (this.buffT > 0) this.buffT--;
    if (this.poisonT > 0) { this.poisonT--; if (this.poisonT % 30 === 0) { this.damage += 1; spark(this.x, this.y + 1, 0x8ce99a, 2, 0.05, 0.5, 20); } }
    if (!this.shielding && this.shieldHP < 60) this.shieldHP += 0.12;

    if (this.state === 'respawn') {
      this.vx = 0; this.vy = 0;
      if (--this.respawnT <= 0 || inp.l || inp.r || inp.jP || inp.d) { this.state = 'normal'; this.invuln = 120; }
      return;
    }
    if (this.freezeT > 0) {
      this.freezeT--;
      this.vx *= 0.9;
      this.physics(inp, true);
      return;
    }
    const st = this.st;
    this.shielding = false;
    switch (this.state) {
      case 'hitstun':
        if (--this.hitstun <= 0) this.state = this.onGround ? 'normal' : 'normal';
        if (!this.onGround) { if (inp.l) this.vx -= 0.004; if (inp.r) this.vx += 0.004; }
        break;
      case 'shieldbreak':
        if (--this.hitstun <= 0) { this.state = 'normal'; this.shieldHP = 30; }
        break;
      case 'ledge':
        this.ledgeT++;
        this.vx = 0; this.vy = 0;
        if (inp.jP) { this.climb(); this.vy = st.jv; this.onGround = false; this.jumps = st.jumps - 1; SFX.jump(); }
        else if (inp.uP || inp.aP || (this.ledgeSide < 0 ? inp.r : inp.l) || this.ledgeT > 110) this.climb();
        else if (inp.dP || (this.ledgeSide < 0 ? inp.l : inp.r)) { this.state = 'normal'; this.ledgeCd = 40; this.vy = -0.05; }
        return;
      case 'action':
        this.stepAction(inp);
        break;
      case 'helpless':
        if (inp.l) this.vx = Math.max(this.vx - 0.006, -st.air * 0.7);
        if (inp.r) this.vx = Math.min(this.vx + 0.006, st.air * 0.7);
        if (this.onGround) { this.state = 'normal'; this.landLag = 10; }
        break;
    }
    if (this.state === 'normal') this.control(inp);
    this.physics(inp, false);
  }

  control(inp) {
    const st = this.st;
    const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
    // ultimate: the ULT button (R / ' / gamepad Y), or Attack + Special together
    if (this.ultBuf > 0 && this.meter >= 100 && !ultCine) { this.ultBuf = 0; if (dir) this.face = dir; this.startUlt(); return; }
    if (this.landLag > 0) { this.vx *= 0.8; return; }
    // shield
    if (inp.h && this.onGround && this.state === 'normal') {
      if (inp.jP) { this.jump(); return; }
      this.shielding = true;
      this.shieldHP -= 0.18;
      this.vx *= 0.7;
      if (this.shieldHP <= 0) this.breakShield();
      return;
    }
    // specials
    if (inp.sP) {
      const slot = inp.u ? 'u' : inp.d ? 'd' : 'n';
      if (dir) this.face = dir;
      if (slot === 'u' && this.upUsed) { /* already used up special this airtime */ }
      else if (this.cd[slot] > 0 && slot !== 'u') { spark(this.x, this.y + 1.2, 0x888888, 3, 0.04, 0.4, 14); }
      else { this.startAction(specialMove(this, slot)); if (slot === 'u') this.upUsed = true; SFX.special(); return; }
    }
    // attacks
    if (inp.aP) {
      let mv;
      if (this.onGround) {
        if (inp.u) mv = 'up'; else if (inp.d) mv = 'down'; else if (dir) { this.face = dir; mv = 'side'; } else mv = 'jab';
      } else {
        if (inp.u) mv = 'uair'; else if (inp.d) mv = 'dair'; else if (dir && dir !== this.face) mv = 'bair'; else if (dir) mv = 'fair'; else mv = 'nair';
      }
      this.startAction(NORMALS[mv]);
      SFX.swing();
      return;
    }
    // jump
    if (inp.jP) { this.jump(); }
    // drop through thin platforms
    if (this.onGround && this.plat && this.plat.thin && inp.dP) { this.dropT = 14; this.onGround = false; this.plat = null; this.y -= 0.05; }
    // move
    if (this.onGround) {
      const target = dir * this.spd();
      if (this.slipT > 0) this.vx = lerp(this.vx, target, 0.03);
      else this.vx = lerp(this.vx, target, dir ? 0.3 : 0.35);
      if (dir) this.face = dir;
    } else {
      if (dir) this.vx = clamp(this.vx + dir * st.air * 0.12, -st.air, st.air);
      else this.vx *= 0.97;
      if (inp.dP && this.vy < 0.1) this.fastFall = true;
    }
  }

  jump() {
    const st = this.st;
    if (this.onGround) {
      this.vy = st.jv; this.onGround = false; this.plat = null; this.jumps = st.jumps - 1;
      SFX.jump();
      spark(this.x, this.y + 0.1, 0xffffff, 4, 0.06, 0.4, 14);
    } else if (this.jumps > 0) {
      this.jumps--;
      this.vy = st.jv * 0.92; this.fastFall = false;
      const dir = (this.ctrl && this.lastInp) ? ((this.lastInp.r ? 1 : 0) - (this.lastInp.l ? 1 : 0)) : 0;
      if (dir) { this.vx = dir * st.air; this.face = dir; }
      SFX.jump();
      ringBurst(this.x, this.y + 0.2, 0xffffff, 0.4, 14);
    }
  }

  breakShield() {
    this.state = 'shieldbreak'; this.hitstun = 150; this.shieldHP = 0; this.vy = 0.35; this.onGround = false;
    SFX.boom(); spark(this.x, this.y + 1, 0xffffff, 20, 0.2, 0.6, 30);
  }

  climb() {
    const p = stage.main;
    this.state = 'normal';
    this.x = this.ledgeSide < 0 ? p.x1 + 0.6 : p.x2 - 0.6;
    this.y = p.y; this.vy = 0; this.vx = 0; this.onGround = true; this.plat = p;
    this.invuln = Math.max(this.invuln, 20);
  }

  startUlt() {
    const u = this.el.ult;
    this.meter = 0; this.ultBuf = 0;
    const dur = 40 + ULT_OP_LEN[u.op] + ULT_FIN_LEN[u.fin] + 8;
    this.startAction({ name: u.name, ult: true, sp: u, dur, pose: u.op === 'rush' || u.op === 'cyclone' ? 'dash' : 'charge', hits: [] });
    this.invuln = Math.max(this.invuln, 45);
    ultCine = { f: this, t: 40 };
    showUlt(this);
  }

  startAction(m) {
    this.state = 'action';
    this.act = { m, f: 0, hit: new Set(), data: {} };
    this.fastFall = false;
  }

  endAction() {
    const m = this.act.m;
    this.act = null;
    this.armor = false; this.counterOn = false; this.reflectOn = false; this.hidden = false;
    this.state = m.helpless && !this.onGround ? 'helpless' : 'normal';
  }

  stepAction(inp) {
    const a = this.act, m = a.m;
    a.f++;
    const f = a.f;
    if (m.lunge && f === m.lunge[0]) this.vx = this.face * m.lunge[1] * 2;
    if (m.ult) this.doUlt(a, inp);
    else if (m.special) this.doSpecial(a, inp);
    else if (!this.onGround) {
      const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
      if (dir) this.vx = clamp(this.vx + dir * this.st.air * 0.08, -this.st.air, this.st.air);
    } else this.vx *= 0.82;
    for (const h of m.hits) if (f >= h.f[0] && f <= h.f[1]) this.emitHit(h, a);
    if (this.act && f >= m.dur) this.endAction();
  }

  emitHit(h, a, opt) {
    hitboxes.push({ owner: this, act: a, x: this.x + (h.ox || 0) * this.face, y: this.y + (h.oy || 0), r: h.r, h, face: this.face, opt: opt || {} });
    if (frame % 2 === 0) spark(this.x + (h.ox || 0) * this.face, this.y + (h.oy || 0), new THREE.Color(this.el.color).lerp(new THREE.Color(1, 1, 1), 0.4), 1, 0.03, h.r * 1.2, 8);
  }

  // ---- ultimates: an OPENER, then a FINISHER, with the element's own SHAPE (see ULT_ROWS in elements.js)
  doUlt(a, inp) {
    const u = a.m.sp, f = a.f, W = 40, me = this, mn = stage.main;
    const col = new THREE.Color(u.color);
    a.data.float = false;
    const foes = () => fighters.filter((o) => o !== me && o.alive && o.state !== 'respawn' && !o.hidden && o.invuln <= 0);
    const near = () => { let b = null, bd = 1e9; for (const o of foes()) { const d = Math.hypot(o.x - me.x, o.y - me.y); if (d < bd) { bd = d; b = o; } } return b; };
    const strike = (o, h, effect) => applyHit({ owner: me, x: o.x, y: o.y + 0.9, r: 1, face: sgn(o.x - me.x) || me.face, h: Object.assign({ ult: true, out: true }, h), opt: { effect } }, o, false);
    const hit = (x, y, r, h) => hitboxes.push({ owner: me, act: a, x, y, r, face: sgn(x - me.x) || me.face, h: Object.assign({ ult: true }, h), opt: {} });
    const shot = (o) => ultShot(me, u, o);
    const deco = (x, y, vx, vy, r, life) => ultShot(me, u, { x, y, vx, vy, r: r || 0.35, deco: true, life: life || 30 });
    const floorAt = (x, y) => { let fy = -99; for (const p of stage.plats) if (x > p.x1 && x < p.x2 && p.y <= y + 0.05 && p.y > fy) fy = p.y; return fy; };
    const onStage = (x) => clamp(x, mn.x1 + 0.6, mn.x2 - 0.6);
    const KO = { kb: 8.5, kg: 1.3 };
    if (f <= W) {
      // wind up: hang in the air while the power gathers
      this.vx = 0; this.vy = 0;
      this.invuln = Math.max(this.invuln, 4);
      if (f % 2 === 0) { const an = Math.random() * TAU; puff(this.x + Math.cos(an) * 2.2, this.y + 1 + Math.sin(an) * 2.2, 0.5, -Math.cos(an) * 0.09, -Math.sin(an) * 0.09, col, 0.35, 22, {}); }
      if (f % 10 === 0) { const an = Math.random() * TAU; deco(this.x + Math.cos(an) * 3, this.y + 1 + Math.sin(an) * 3, -Math.cos(an) * 0.1, -Math.sin(an) * 0.1, 0.3, 28); }
      if (f % 8 === 0) tone(160 + f * 12, 0.12, 'sawtooth', 0.05);
      if (f === W) { flashScreen(u.color); SFX.boom(); shake = Math.max(shake, 0.6); }
      return;
    }
    const k = f - W - 1;   // 0 on the first frame after the wind-up
    this.invuln = Math.max(this.invuln, 2);
    const L = ULT_OP_LEN[u.op];
    if (k < L) this.ultOpener(u.op, k, L, a, { col, foes, near, strike, hit, shot, deco, floorAt, onStage, mn });
    else this.ultFinisher(u.fin, k - L, a, { col, foes, near, strike, hit, shot, deco, floorAt, onStage, mn, KO });
  }

  ultOpener(op, k, L, a, c) {
    const u = a.m.sp, me = this, { col, foes, near, strike, hit, shot, deco, mn } = c;
    const small = { dmg: 4, kb: 2.5, kg: 0.12, ang: 70 };
    switch (op) {
      case 'rain':
        a.data.float = true;
        if (k % 3 === 0) shot(Object.assign({ x: rand(mn.x1 - 2, mn.x2 + 2), y: 15, vx: rand(-0.03, 0.03), vy: -0.34, r: 0.45, grav: 0.004, life: 90 }, small));
        break;
      case 'fan':
        a.data.float = true;
        if (k % 15 === 0) {
          for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + k * 0.1; shot(Object.assign({ x: me.x, y: me.y + 1, vx: Math.cos(an) * 0.33, vy: Math.sin(an) * 0.33, r: 0.4, life: 55 }, small)); }
          ringBurst(me.x, me.y + 1, col, 2, 16); SFX.boom();
        }
        break;
      case 'spiral':
        a.data.float = true;
        if (k % 2 === 0) for (const s of [0, Math.PI]) { const an = k * 0.42 + s; shot(Object.assign({ x: me.x, y: me.y + 1, vx: Math.cos(an) * 0.28, vy: Math.sin(an) * 0.28, r: 0.38, life: 55 }, small, { dmg: 3 })); }
        break;
      case 'homing':
        a.data.float = true;
        if (k % 8 === 0 && k < 40) for (const o of foes()) shot(Object.assign({ x: me.x, y: me.y + 1.2, vx: rand(-0.2, 0.2), vy: 0.3, home: o, speed: 0.32, r: 0.42, life: 100 }, small, { dmg: 5 }));
        break;
      case 'orbit': {
        a.data.float = true;
        if (k === 0) for (let i = 0; i < 8; i++) shot(Object.assign({ x: me.x, y: me.y + 1, vx: 0, vy: 0, r: 0.42, life: 110, pierce: true, orbit: { r: 2.2, a0: i / 8 * TAU, t: 36 } }, small));
        const o = near();
        if (o && k < 36) { const dx = o.x - me.x, dy = o.y - me.y; if (Math.abs(dx) > 2.5) me.x += sgn(dx) * 0.13; me.y += clamp(dy, -0.06, 0.06); me.face = sgn(dx) || me.face; }
        break;
      }
      case 'rush':
        a.data.float = true;
        if ((me.x > mn.x2 - 0.6 && me.face > 0) || (me.x < mn.x1 + 0.6 && me.face < 0)) me.face = -me.face;
        if (k % 10 === 0) a.hit = new Set();
        me.x += me.face * 0.7;
        me.emitHit({ ox: 0.6, oy: 0.9, r: 1.4, dmg: 5, kb: 3, kg: 0.15, ang: 40, ult: true }, a);
        spark(me.x - me.face * 0.6, me.y + 1, col, 3, 0.05, 1.0, 18);
        if (k % 6 === 0) deco(me.x, me.y + 1, -me.face * 0.15, rand(-0.05, 0.1), 0.35, 20);
        break;
      case 'blink': {
        a.data.float = true;
        if (k === 0) a.data.list = foes().slice(0, 3);
        const i = k / 16, o = a.data.list[i];
        if (Number.isInteger(i) && o && o.alive) {
          spark(me.x, me.y + 1, col, 16, 0.15, 0.6, 18);
          me.x = c.onStage(o.x + (me.x < o.x ? 1.3 : -1.3)); me.y = Math.max(o.y, mn.y); me.face = sgn(o.x - me.x) || me.face;
          ringBurst(me.x, me.y + 1, col, 1.4, 14);
          strike(o, { dmg: 7, kb: 2, kg: 0.05, ang: 80 }, 'stun');
          for (let j = 0; j < 6; j++) { const an = j / 6 * TAU; deco(o.x, o.y + 1, Math.cos(an) * 0.2, Math.sin(an) * 0.2, 0.3, 18); }
          tone(900, 0.08, 'square', 0.05, 0.5);
        }
        break;
      }
      case 'pull': {
        a.data.float = true;
        const px = me.x + me.face * 2, py = me.y + 1;
        for (const o of foes()) {
          const dx = px - o.x, dy = py - 0.9 - o.y, d = Math.hypot(dx, dy), pull = Math.min(0.26, Math.max(0, d - 0.8));
          if (d > 0.01) { o.x += dx / d * pull; o.y += dy / d * pull; }
          o.vx = 0; o.vy = 0; o.onGround = false; o.plat = null;
          if (o.state !== 'hitstun') { o.state = 'hitstun'; o.hitstun = 10; } else o.hitstun = Math.max(o.hitstun, 4);
        }
        if (k % 3 === 0) { const an = Math.random() * TAU; deco(px + Math.cos(an) * 6, py + Math.sin(an) * 6, -Math.cos(an) * 0.22, -Math.sin(an) * 0.22, 0.35, 26); }
        if (k % 8 === 0) ringBurst(px, py, col, 1.2, 14);
        if (k === L - 1) for (const o of foes()) strike(o, { dmg: 6, kb: 1, kg: 0, ang: 90 }, 'stun');
        break;
      }
      case 'wave': {
        if (k === 0) {
          a.data.wx = me.x - me.face * 1.2; a.data.wy = me.y;
          const g = new THREE.Group();
          for (let i = 0; i < 12; i++) {
            const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: i % 3 ? col : new THREE.Color(0xffffff), transparent: true, opacity: 0.8, depthWrite: false }));
            const s = rand(1.4, 2.4); sp.scale.set(s, s, 1); sp.position.set(rand(-0.5, 0.5), i * 0.3, rand(-0.5, 0.5)); g.add(sp);
          }
          for (let i = 0; i < 5; i++) { const m = projMesh({ shape: u.shape, color: u.color, r: 0.5 }); m.position.set(rand(-0.4, 0.4), 0.4 + i * 0.75, 0.6); g.add(m); }
          g.position.set(a.data.wx, a.data.wy, 0.6);
          a.data.wave = addUltObj(g, L, (o, t) => { o.children.forEach((ch, i) => { ch.position.x = Math.sin(t * 0.4 + i) * 0.4; ch.rotation.z += 0.1; }); });
          SFX.boom();
        }
        a.data.wx += me.face * 0.42;
        a.data.wave.mesh.position.x = a.data.wx;
        if (k % 6 === 0) a.hit = new Set();
        hit(a.data.wx, a.data.wy + 1.5, 2.4, { dmg: 3, kb: 2, kg: 0, ang: 25 });
        for (const o of foes()) if (Math.abs(o.x - a.data.wx) < 2.2 && Math.abs(o.y - a.data.wy) < 4) o.x += me.face * 0.36;
        break;
      }
      case 'sweep': {
        a.data.float = true;
        const ang0 = 1.2, ang1 = -0.45, t = k / L;
        const an = ang0 + (ang1 - ang0) * t;
        const dirx = Math.cos(an) * me.face, diry = Math.sin(an);
        if (k === 0) a.data.beam = addUltObj(beamMesh(col, 28, 0.6), L, null);
        const g = a.data.beam.mesh;
        g.position.set(me.x + dirx * 14.6, me.y + 1.1 + diry * 14.6, 0.5);
        g.rotation.z = Math.atan2(diry, dirx) - Math.PI / 2;
        if (k % 8 === 0) a.hit = new Set();
        for (let i = 0; i < 20; i++) hit(me.x + dirx * (1 + i * 1.4), me.y + 1.1 + diry * (1 + i * 1.4), 0.9, { dmg: 3, kb: 1.5, kg: 0.05, ang: 30 });
        if (k % 4 === 0) deco(me.x + dirx * rand(3, 24), me.y + 1.1 + diry * rand(3, 24), rand(-0.05, 0.05), -0.08, 0.3, 24);
        break;
      }
      case 'bolts':
        if (k % 15 === 0) { for (const o of foes()) { bolt(o.x, o.y, u.color); strike(o, { dmg: 5, kb: 1.5, kg: 0.05, ang: 85 }, 'stun'); deco(o.x, o.y + 1, 0, 0.2, 0.35, 20); } SFX.boom(); shake = Math.max(shake, 0.6); flashScreen(u.color); }
        break;
      case 'geyser':
        if (k % 15 === 0) {
          for (const o of foes()) {
            const fy = Math.max(c.floorAt(o.x, o.y), o.y - 3);
            column(o.x, fy, col, 0.8, 7, 22);
            strike(o, { dmg: 5, kb: 4, kg: 0.1, ang: 90 });
            for (let j = 0; j < 4; j++) deco(o.x + rand(-0.5, 0.5), fy, rand(-0.05, 0.05), rand(0.25, 0.4), 0.35, 26);
          }
          SFX.boom(); shake = Math.max(shake, 0.6);
        }
        break;
      case 'cloud':
        if (k === 0) {
          spawnHazard('cloud', me, { r: 8, life: 300, tick: 18, dmg: 2, effect: 'poison', color: u.color }, (mn.x1 + mn.x2) / 2, 3.5);
          for (const o of foes()) strike(o, { dmg: 4, kb: 2, kg: 0.1, ang: 70 }, 'poison');
          flashScreen(u.color);
        }
        if (k % 3 === 0) deco(rand(mn.x1, mn.x2), rand(0, 2), rand(-0.02, 0.02), rand(0.05, 0.1), 0.35, 50);
        break;
      case 'freeze':
        if (k === 0) {
          for (const o of foes()) { strike(o, { dmg: 8, kb: 1, kg: 0, ang: 90 }); o.freezeT = 110; ringBurst(o.x, o.y + 1, 0xd0ebff, 1.6, 24); }
          for (let i = 0; i < 30; i++) puff(rand(mn.x1 - 4, mn.x2 + 4), rand(0, 9), 1, rand(-0.02, 0.02), -rand(0.01, 0.04), 0xe7f5ff, rand(0.2, 0.5), 60, { twinkle: true });
          flashScreen('#d0ebff');
        }
        if (k % 2 === 0) deco(rand(mn.x1 - 3, mn.x2 + 3), 12, rand(-0.02, 0.02), -0.18, 0.3, 70);
        break;
      case 'bounce':
        a.data.float = true;
        if (k % 7 === 0) { const d = (k / 7) % 2 ? -me.face : me.face; shot(Object.assign({ x: me.x, y: me.y + 1, vx: d * 0.22, vy: 0.3, grav: 0.016, bounce: true, r: 0.5, life: 110 }, small, { dmg: 5 })); }
        break;
      case 'cyclone': {
        a.data.float = true; me.spinT = 2;
        const o = near();
        if (o) { me.x += clamp(o.x - me.x, -0.16, 0.16); me.y += clamp(o.y - me.y, -0.08, 0.08); }
        for (const q of foes()) { const dx = me.x - q.x, dy = me.y - q.y, d = Math.hypot(dx, dy); if (d < 6 && d > 0.3) { q.x += dx / d * 0.1; q.y += dy / d * 0.06; } }
        if (k % 8 === 0) a.hit = new Set();
        me.emitHit({ ox: 0, oy: 1, r: 1.9, dmg: 3, kb: 1.5, kg: 0.05, ang: 80, ult: true }, a);
        const an = k * 0.5;
        deco(me.x + Math.cos(an) * 1.8, me.y + 0.3 + (k % 10) * 0.25, -Math.sin(an) * 0.15, 0.05, 0.3, 14);
        puff(me.x + Math.cos(-an) * 1.4, me.y + rand(0, 3), 0.5, 0, 0.04, col, 0.5, 16, {});
        break;
      }
      case 'barrage':
        a.data.float = true;
        if (k % 8 === 0) {
          const fs = foes(); const o = fs[Math.floor(Math.random() * fs.length)];
          if (o) { const T = 30, g = 0.012; shot(Object.assign({ x: me.x, y: me.y + 1.4, vx: (o.x - me.x) / T, vy: (o.y + 0.6 - me.y - 1.4) / T + 0.5 * g * T, grav: g, boom: true, r: 0.5, life: 80 }, small, { dmg: 6, kb: 4, kg: 0.2, ang: 60 })); }
        }
        break;
      case 'grow':
        me.ultScale = Math.min(2, 1 + k / 20);
        if (k === 20 || k === 32 || k === 44) {
          const y = me.y;
          for (let x = mn.x1; x <= mn.x2; x += 2.5) { ringBurst(x, y + 0.2, u.color, 1.3, 16); deco(x, y + 0.2, 0, 0.2, 0.3, 18); }
          for (const o of foes()) if (o.onGround || o.y - y < 1.2) strike(o, { dmg: 5, kb: 3.5, kg: 0.1, ang: 85 });
          SFX.boom(); shake = Math.max(shake, 1.2);
        }
        break;
    }
  }

  ultFinisher(fin, j, a, c) {
    const u = a.m.sp, me = this, { col, foes, near, strike, hit, deco, floorAt, onStage, mn, KO } = c;
    if (j === 0) a.hit = new Set();
    switch (fin) {
      case 'nova':
        a.data.float = true;
        if (j < 12) {   // suck everyone close, then explode
          for (const o of foes()) { const dx = me.x - o.x, dy = me.y - o.y, d = Math.hypot(dx, dy); if (d < 10 && d > 2) { o.x += dx / d * 0.35; o.y += dy / d * 0.2; o.vx = 0; o.vy = 0; if (o.state !== 'hitstun') { o.state = 'hitstun'; o.hitstun = 6; } } }
          if (j % 2 === 0) { const an = Math.random() * TAU; deco(me.x + Math.cos(an) * 5, me.y + 1 + Math.sin(an) * 5, -Math.cos(an) * 0.35, -Math.sin(an) * 0.35, 0.35, 14); }
          break;
        }
        j -= 12;
        if (j === 0) {
          for (let i = 0; i < 3; i++) ringBurst(me.x, me.y + 1, i ? 0xffffff : col, 5.5 * (1 - i * 0.25), 30 + i * 6);
          spark(me.x, me.y + 1, col, 60, 0.6, 1.2, 40);
          for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; deco(me.x, me.y + 1, Math.cos(an) * 0.4, Math.sin(an) * 0.4, 0.5, 26); }
          SFX.ko(); shake = Math.max(shake, 1.4); flashScreen('#ffffff');
        }
        if (j < 5) hit(me.x, me.y + 0.9, 5.5, Object.assign({ dmg: 22, ang: 50, out: true }, KO));
        break;
      case 'pillar':
        if (j === 0) {
          a.data.cols = foes().map((o) => { const fy = Math.max(floorAt(o.x, o.y), o.y - 4); column(o.x, fy, col, 1.1, 16, 34, 8); return { x: o.x, y: fy }; });
          tone(400, 0.3, 'sawtooth', 0.06, 2);
        }
        if (j === 8) { SFX.ko(); shake = Math.max(shake, 1); flashScreen(u.color); for (const p of a.data.cols) for (let i = 0; i < 5; i++) deco(p.x, p.y + i, 0, 0.45, 0.45, 26); }
        if (j >= 8 && j < 13) for (const p of a.data.cols) for (let h = 0; h < 7; h += 1.5) hit(p.x, p.y + 0.8 + h, 1.6, Object.assign({ dmg: 20, ang: 88 }, KO));
        break;
      case 'meteor': {
        a.data.float = true;
        if (j === 0) {
          const o = near(), tx = onStage(o ? o.x : me.x);
          const fy = floorAt(tx, o ? o.y + 0.5 : 0);
          const m = projMesh({ shape: u.shape, color: u.color, r: 1.7 });
          a.data.met = { x: tx, y: (fy > -50 ? fy : 0) + 16, fy: fy > -50 ? fy : 0, obj: addUltObj(m, 60, (g) => { g.children[1].rotation.z += 0.08; g.children[1].rotation.x += 0.05; }) };
          tone(700, 0.8, 'sawtooth', 0.05, 0.3);
        }
        const mt = a.data.met;
        if (mt.obj && mt.y > mt.fy + 1.2) {
          mt.y -= 0.55; mt.obj.mesh.position.set(mt.x, mt.y, 0.5);
          if (j % 2 === 0) puff(mt.x, mt.y + 1.2, 0.4, 0, 0.05, col, 1.2, 20, {});
          hit(mt.x, mt.y, 1.8, Object.assign({ dmg: 10, ang: 270 }, { kb: 4, kg: 0.2 }));
        } else if (mt.obj) {
          mt.obj.life = mt.obj.t + 1; mt.obj = null;
          for (let i = 0; i < 3; i++) ringBurst(mt.x, mt.fy + 0.5, i ? 0xffffff : col, 3.6 * (1 - i * 0.2), 28);
          spark(mt.x, mt.fy + 0.5, col, 50, 0.5, 1, 34); SFX.ko(); shake = Math.max(shake, 1.5); flashScreen(u.color);
          a.data.boomT = 5; a.hit = new Set();
        }
        if (a.data.boomT > 0) { a.data.boomT--; hit(mt.x, mt.fy + 1, 3.8, Object.assign({ dmg: 22, ang: 70, out: true }, KO)); }
        break;
      }
      case 'cannon': {
        a.data.float = true;
        if (j === 0) {
          const o = near(); if (o) me.face = sgn(o.x - me.x) || me.face;
          const g = beamMesh(col, 34, 1.3);
          g.rotation.z = Math.PI / 2; g.position.set(me.x + me.face * 17.8, me.y + 1.1, 0.5);
          addUltObj(g, 52, (q, t) => { const s = t < 8 ? t / 8 : t > 44 ? (52 - t) / 8 : 1 + Math.sin(t * 0.8) * 0.08; q.scale.set(s, 1, s); });
          SFX.ko();
        }
        if (j < 50) {
          if (j % 10 === 0) a.hit = new Set();
          for (let i = 0; i < 26; i++) hit(me.x + me.face * (1.2 + i * 1.3), me.y + 1.1, 1.5, j < 40 ? { dmg: 4, kb: 1.5, kg: 0.05, ang: 20 } : Object.assign({ dmg: 12, ang: 28 }, { kb: 8, kg: 1.25 }));
          if (j % 3 === 0) deco(me.x + me.face * rand(2, 30), me.y + 1.1 + rand(-0.8, 0.8), me.face * 0.3, 0, 0.35, 16);
          shake = Math.max(shake, 0.25);
        }
        break;
      }
      case 'implode': {
        a.data.float = true;
        if (j === 0) {
          const o = near();
          a.data.px = o ? o.x : me.x + me.face * 4; a.data.py = o ? o.y + 1.4 : me.y + 2.4;
          const ball = new THREE.Group();
          const rim = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
          rim.scale.set(4.6, 4.6, 1); rim.position.z = -0.3;
          const core = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0x07000f }));
          const disk = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.18, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).lerp(col, 0.5), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
          disk.rotation.x = 1.25;
          ball.add(rim, core, disk);
          ball.position.set(a.data.px, a.data.py, 0.6);
          addUltObj(ball, 52, (q, t) => { const s = 0.2 + Math.min(1, t / 20) * 0.9 + (t > 42 ? (t - 42) * 0.25 : 0); q.scale.setScalar(s); disk.rotation.z = t * 0.25; });
        }
        const px = a.data.px, py = a.data.py;
        if (j < 40) {
          for (const o of foes()) {
            const dx = px - o.x, dy = py - 0.9 - o.y, d = Math.hypot(dx, dy), pull = Math.min(0.32, Math.max(0, d - 1));
            if (d > 0.01) { o.x += dx / d * pull; o.y += dy / d * pull; }
            o.vx = 0; o.vy = 0; o.onGround = false; o.plat = null;
            if (o.state !== 'hitstun') { o.state = 'hitstun'; o.hitstun = 10; } else o.hitstun = Math.max(o.hitstun, 4);
          }
          if (j % 3 === 0) { const an = Math.random() * TAU; deco(px + Math.cos(an) * 5, py + Math.sin(an) * 5, -Math.cos(an) * 0.2, -Math.sin(an) * 0.2, 0.35, 24); }
        }
        if (j === 40) { ringBurst(px, py, 0xffffff, 3.5, 26); ringBurst(px, py, col, 4.5, 32); spark(px, py, col, 40, 0.5, 1, 34); SFX.ko(); shake = Math.max(shake, 1.2); flashScreen(u.color); }
        if (j >= 40 && j < 45) hit(px, py, 3.4, Object.assign({ dmg: 24, ang: 55, out: true }, KO));
        break;
      }
      case 'quake':
        if (j === 0 || j === 12 || j === 24) {
          const last = j === 24;
          for (let x = mn.x1; x <= mn.x2; x += 2.5) { ringBurst(x, mn.y + 0.2, u.color, 1.4, 18); deco(x, mn.y + 0.2, rand(-0.05, 0.05), 0.3, 0.4, 20); }
          for (const o of foes()) if (o.onGround || o.y - (o.plat ? o.plat.y : mn.y) < 1.5) strike(o, last ? Object.assign({ dmg: 18, ang: 85 }, KO) : { dmg: 5, kb: 2.5, kg: 0.1, ang: 88 });
          SFX.boom(); shake = Math.max(shake, 1.3);
        }
        break;
      case 'dive': {
        a.data.float = true;
        if (j === 0) { const o = near(); a.data.tx = onStage(o ? o.x : me.x); a.data.fy = Math.max(floorAt(a.data.tx, 30), mn.y); }
        if (j < 16) { me.y += 0.45; me.x += (a.data.tx - me.x) * 0.18; if (j % 2 === 0) deco(me.x, me.y, 0, -0.1, 0.35, 16); }
        else if (!a.data.landed) {
          me.y = Math.max(a.data.fy, me.y - 1.0);
          me.emitHit({ ox: 0, oy: 0.5, r: 1.5, dmg: 10, kb: 4, kg: 0.2, ang: 280, ult: true }, a);
          spark(me.x, me.y + 2, col, 4, 0.05, 1, 14);
          if (me.y <= a.data.fy + 0.01) {
            a.data.landed = j; a.hit = new Set();
            for (let i = 0; i < 3; i++) ringBurst(me.x, me.y + 0.3, i ? 0xffffff : col, 3.2 * (1 - i * 0.2), 26);
            for (let i = 0; i < 10; i++) { const an = Math.PI * i / 9; deco(me.x, me.y + 0.3, Math.cos(an) * 0.35, Math.sin(an) * 0.35, 0.4, 22); }
            SFX.ko(); shake = Math.max(shake, 1.5); flashScreen(u.color);
          }
        }
        if (a.data.landed && j - a.data.landed < 5) hit(me.x, me.y + 0.8, 3.2, Object.assign({ dmg: 22, ang: 80, out: true }, KO));
        break;
      }
      case 'roller': {
        if (j === 0) {
          a.data.rx = me.x - me.face * 2; a.data.ry = Math.max(me.onGround ? me.y : floorAt(me.x, me.y + 1), mn.y) + 1.9;
          if (a.data.ry < -40) a.data.ry = mn.y + 1.9;
          a.data.roll = addUltObj(projMesh({ shape: u.shape, color: u.color, r: 1.9 }), 70, null);
          SFX.boom();
        }
        a.data.rx += me.face * 0.42;
        const m = a.data.roll.mesh; m.position.set(a.data.rx, a.data.ry, 0.6); m.children[1].rotation.z -= me.face * 0.22;
        if (j % 3 === 0) puff(a.data.rx - me.face * 1.6, a.data.ry - 1.6, 0.4, -me.face * 0.03, 0.04, col, 0.8, 20, {});
        hit(a.data.rx, a.data.ry, 2.0, Object.assign({ dmg: 22, ang: 45 }, { kb: 8, kg: 1.25 }));
        shake = Math.max(shake, 0.2);
        break;
      }
      case 'thunder':
        if (j === 0) {
          for (const o of foes()) {
            for (const dx of [-0.5, 0, 0.5]) bolt(o.x + dx, o.y, u.color);
            column(o.x, o.y, col, 1.2, 18, 14, 0);
            strike(o, Object.assign({ dmg: 22, ang: 80 }, KO));
          }
          SFX.ko(); shake = Math.max(shake, 1.5); flashScreen('#ffffff');
        }
        break;
      case 'shatter':
        if (j === 0) {
          a.data.caged = foes().map((o) => {
            o.freezeT = 20; o.state = 'hitstun'; o.hitstun = 20; o.vx = 0; o.vy = 0;
            const g = new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 0), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.4, transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.3, depthWrite: false }));
            g.scale.set(0.9, 1.3, 0.9); g.position.set(o.x, o.y + 1, 0.6);
            addUltObj(g, 14, (q, t) => { q.rotation.y = t * 0.2; q.scale.setScalar(0.9 + t * 0.01); });
            return o;
          });
          tone(1200, 0.3, 'triangle', 0.05, 0.5);
        }
        if (j === 14) {
          for (const o of a.data.caged) {
            if (!o.alive) continue;
            for (let i = 0; i < 10; i++) { const an = i / 10 * TAU; deco(o.x, o.y + 1, Math.cos(an) * 0.35, Math.sin(an) * 0.35, 0.4, 24); }
            ringBurst(o.x, o.y + 1, 0xffffff, 2.2, 20);
            o.freezeT = 0; o.invuln = 0;
            strike(o, Object.assign({ dmg: 22, ang: 62 }, KO));
          }
          SFX.ko(); shake = Math.max(shake, 1.3); flashScreen(u.color);
        }
        break;
      case 'shock': {
        a.data.float = true;
        if (j === 0) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 8, 64), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false }));
          ring.position.set(me.x, me.y + 1, 0.6);
          addUltObj(ring, 40, (q, t) => { q.scale.setScalar(0.1 + t * 0.6); q.material.opacity = 0.9 * (1 - t / 40); });
          SFX.ko(); flashScreen(u.color);
        }
        const R = 0.1 + j * 0.6;
        for (const o of foes()) {
          if (a.hit.has(o)) continue;
          const d = Math.hypot(o.x - me.x, o.y + 0.9 - me.y - 1);
          if (Math.abs(d - R) < 1.2) { a.hit.add(o); strike(o, Object.assign({ dmg: 20, ang: 45 }, KO)); }
        }
        if (j % 2 === 0) { const an = Math.random() * TAU; deco(me.x + Math.cos(an) * R, me.y + 1 + Math.sin(an) * R, Math.cos(an) * 0.1, Math.sin(an) * 0.1, 0.35, 12); }
        break;
      }
      case 'uppercut': {
        a.data.float = true;
        if (j === 0) a.data.list = foes().slice(0, 3);
        const i = j / 12, o = a.data.list[i];
        if (Number.isInteger(i) && o && o.alive) {
          spark(me.x, me.y + 1, col, 14, 0.15, 0.6, 16);
          me.x = onStage(o.x - me.face * 0.6); me.y = Math.max(o.y - 0.4, mn.y);
          strike(o, Object.assign({ dmg: 21, ang: 86 }, KO));
          column(me.x, me.y, col, 0.6, 6, 16, 0);
          for (let q = 0; q < 6; q++) deco(me.x + rand(-0.4, 0.4), me.y + q * 0.6, 0, 0.4, 0.35, 18);
          SFX.ko(); shake = Math.max(shake, 1);
        }
        if (j % 12 < 6) me.y += 0.2;
        break;
      }
      case 'tidal': {
        if (j === 0) {
          a.data.tx = me.x - me.face * 1.5; a.data.ty = me.y;
          const wave = new THREE.Group();
          for (let i = 0; i < 14; i++) {
            const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: i % 3 ? col : new THREE.Color(0xffffff), transparent: true, opacity: 0.85, depthWrite: false }));
            const s = rand(1.8, 3.0); sp.scale.set(s, s, 1); sp.position.set(rand(-0.6, 0.6), i * 0.36, rand(-0.5, 0.5)); wave.add(sp);
          }
          wave.position.set(a.data.tx, a.data.ty, 0.6);
          a.data.tw = addUltObj(wave, 70, (q, t) => { q.children.forEach((ch, i) => { ch.position.x = Math.sin(t * 0.4 + i) * 0.4; }); });
          SFX.boom();
        }
        if (j < 70) {
          a.data.tx += me.face * 0.48; a.data.tw.mesh.position.x = a.data.tx;
          hit(a.data.tx, a.data.ty + 1.6, 2.8, Object.assign({ dmg: 22, ang: 35 }, { kb: 7.8, kg: 1.2 }));
          if (j % 2 === 0) deco(a.data.tx, a.data.ty + rand(0, 5), me.face * 0.1, rand(0, 0.1), 0.35, 16);
        }
        break;
      }
      case 'overload':
        a.data.float = true;
        if (j < 30) { me.armor = true; if (j % 2 === 0) { const an = Math.random() * TAU; deco(me.x + Math.cos(an) * 4, me.y + 1 + Math.sin(an) * 4, -Math.cos(an) * 0.13, -Math.sin(an) * 0.13, 0.35, 28); } if (j % 6 === 0) tone(300 + j * 20, 0.1, 'square', 0.05); }
        if (j === 30) {
          me.armor = false;
          for (let i = 0; i < 3; i++) ringBurst(me.x, me.y + 1, i ? 0xffffff : col, 7.5 * (1 - i * 0.25), 30 + i * 6);
          spark(me.x, me.y + 1, col, 60, 0.6, 1.2, 40); spark(me.x, me.y + 1, 0xffffff, 30, 0.4, 0.8, 30);
          SFX.ko(); shake = Math.max(shake, 1.4); flashScreen('#ffffff');
          me.damage += 8;
        }
        if (j >= 30 && j < 35) hit(me.x, me.y + 0.9, 7.5, Object.assign({ dmg: 30, ang: 50, out: true }, KO));
        break;
    }
  }

  // ---- the element powers
  doSpecial(a, inp) {
    const sp = a.m.sp, f = a.f, T = sp.type, me = this;
    const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
    const color = new THREE.Color(sp.color || this.el.color);
    const setCd = () => { if (sp.cd) this.cd[a.m.slot] = sp.cd; };
    const H = (o) => Object.assign({ ox: 0, oy: 0.9, r: 0.8, dmg: sp.dmg, kb: sp.kb, kg: sp.kg, ang: sp.ang }, o);
    if (!this.onGround && T !== 'rise' && T !== 'float' && T !== 'zip' && T !== 'teleport' && T !== 'pound' && T !== 'dash') {
      this.vy = Math.max(this.vy, -0.12); // specials slow your fall a little
    }
    switch (T) {
      case 'proj':
        if (this.onGround) this.vx *= 0.8;
        if (f === 8) {
          setCd();
          const n = sp.count || 1;
          for (let i = 0; i < n; i++) {
            const spread = n > 1 ? (i - (n - 1) / 2) * (sp.spread || 0.06) : 0;
            spawnProjectile(this, sp, spread, i);
          }
        }
        break;
      case 'rise':
        if (f === 1) { this.vy = sp.vy; this.vx = (dir || 0) * sp.vx; this.onGround = false; this.plat = null; if (dir) this.face = dir; spark(this.x, this.y, color, 10, 0.12, 0.5, 20); }
        if (f < 24) { if (dir) this.vx = lerp(this.vx, dir * sp.vx, 0.1); }
        if (f <= sp.hitFrames) this.emitHit(H({ r: 0.95, ang: sp.ang }), a);
        if (f % 3 === 0) spark(this.x, this.y + 0.2, this.el.color, 1, 0.03, 0.6, 16);
        break;
      case 'float':
        this.vy = sp.vy * (1 - f / (sp.frames * 1.4)); this.onGround = false; this.plat = null;
        if (dir) { this.vx = lerp(this.vx, dir * sp.drift, 0.15); this.face = dir; } else this.vx *= 0.95;
        if (f % 4 === 0) spark(this.x, this.y + 0.1, 0xffffff, 1, 0.02, 0.5, 18);
        break;
      case 'zip': {
        if (f === 1) {
          let dx = dir, dy = inp.d ? -1 : 1;
          if (inp.u || !dx) dy = 1;
          const l = Math.hypot(dx, dy) || 1;
          a.data.vx = dx / l * sp.speed; a.data.vy = dy / l * sp.speed;
          if (dx) this.face = dx;
          this.onGround = false; this.plat = null;
        }
        if (f <= sp.frames) {
          this.vx = a.data.vx; this.vy = a.data.vy;
          this.emitHit(H({ r: 0.85 }), a);
          spark(this.x, this.y + 0.9, color.getHex() || 0x74c0fc, 2, 0.04, 0.5, 14);
        } else { this.vx *= 0.85; this.vy *= 0.85; }
        break;
      }
      case 'teleport':
        if (f === 8) { this.hidden = true; this.invuln = Math.max(this.invuln, 14); ringBurst(this.x, this.y + 1, color, 1, 16); SFX.special(); }
        if (f > 8 && f < 20) { this.vx = 0; this.vy = 0; }
        if (f === 20) {
          let dx = dir, dy = inp.d ? -1 : (inp.u || !dir ? 1 : 0.4);
          const l = Math.hypot(dx, dy) || 1;
          this.x += dx / l * sp.dist; this.y += dy / l * sp.dist;
          this.hidden = false; this.onGround = false; this.plat = null; this.vy = 0.05;
          ringBurst(this.x, this.y + 1, color, 1.2, 18); spark(this.x, this.y + 1, color, 12, 0.15, 0.5, 20);
        }
        break;
      case 'burst':
        if (this.onGround) this.vx *= 0.7;
        if (sp.charge && f < sp.at) {
          this.armor = f > 10;
          if (f % 3 === 0) spark(this.x + rand(-1.5, 1.5), this.y + rand(0, 2), color, 1, 0.02, 0.6, 18);
          if (f % 12 === 0) tone(200 + f * 6, 0.1, 'sawtooth', 0.04);
        }
        if (f === sp.at) {
          setCd();
          this.armor = false;
          ringBurst(this.x, this.y + 0.9, color, sp.r, 26);
          spark(this.x, this.y + 0.9, color, 26, 0.3, 0.7, 28);
          SFX.boom(); shake = Math.max(shake, sp.r * 0.15);
          if (sp.selfDmg) this.damage += sp.selfDmg;
        }
        if (f >= sp.at && f < sp.at + 4) this.emitHit(H({ r: sp.r, out: true }), a, { effect: sp.effect });
        break;
      case 'armor':
        this.armor = f < sp.frames;
        if (this.onGround) this.vx *= 0.6;
        if (f % 4 === 0) spark(this.x + rand(-0.6, 0.6), this.y + rand(0.3, 1.8), 0x99e9f2, 1, 0.02, 0.5, 16);
        if (f >= sp.hitAt && f < sp.hitAt + 5) this.emitHit(H({ ox: 0.6, r: sp.r }), a);
        if (f === sp.hitAt) { setCd(); ringBurst(this.x + this.face * 0.6, this.y + 0.9, 0x99e9f2, sp.r, 18); SFX.boom(); }
        break;
      case 'counter':
        this.counterOn = f >= sp.window[0] && f <= sp.window[1];
        if (this.onGround) this.vx *= 0.7;
        if (this.counterOn && f % 5 === 0) spark(this.x + this.face * 0.6, this.y + 1.2, 0xffe066, 1, 0.02, 0.6, 10);
        break;
      case 'reflect':
        this.reflectOn = f <= sp.frames;
        this.invuln = Math.max(this.invuln, this.reflectOn ? 2 : 0);
        if (this.onGround) this.vx *= 0.7;
        if (f === 2) this.emitHit({ ox: 0, oy: 0.9, r: 1.2, dmg: 2, kb: 3, kg: 0.2, ang: 40, out: true }, a);
        break;
      case 'cloud':
        if (f === 12) { setCd(); spawnHazard('cloud', this, sp, this.x + this.face * 2.2, this.y + 1); }
        break;
      case 'dash':
        if (f === 1 && dir) this.face = dir;
        if (f <= sp.frames) {
          this.vx = this.face * sp.speed; if (!this.onGround) this.vy = Math.max(this.vy, 0);
          this.emitHit(H({ ox: 0.7, r: 0.8 }), a);
          if (f % 2 === 0) spark(this.x - this.face * 0.4, this.y + 0.9, this.el.color, 1, 0.02, 0.8, 14);
        } else this.vx *= 0.8;
        if (f === sp.frames) setCd();
        break;
      case 'pound':
        if (f === 1 && this.onGround) { this.vy = 0.3; this.onGround = false; this.plat = null; }
        if (f > 8 && !this.onGround) {
          this.vy = -0.75; this.vx *= 0.8;
          this.emitHit(H({ oy: 0.1, r: 0.85, ang: -75 }), a);
        }
        if (f > 8 && this.onGround && !a.data.landed) {
          a.data.landed = f;
          a.hit = new Set();
          ringBurst(this.x, this.y + 0.2, this.el.color, 2.2, 20);
          spark(this.x, this.y + 0.1, this.el.color, 18, 0.25, 0.6, 24);
          SFX.boom(); shake = Math.max(shake, 0.4);
        }
        if (a.data.landed) {
          const k = f - a.data.landed;
          if (k < 4) for (const s of [-1, 1]) this.emitHit({ ox: s * 1.4 * this.face, oy: 0.3, r: 0.95, dmg: sp.wave, kb: 4, kg: 0.7, ang: 45, out: true }, a);
          if (k > 14) this.endAction();
        }
        if (f > 150) this.endAction();
        break;
      case 'pull':
        if (this.onGround) this.vx *= 0.7;
        if (f > 6 && f < sp.frames) {
          for (const o of fighters) {
            if (o === this || !o.alive || o.state === 'respawn') continue;
            const dx = this.x - o.x, dy = (this.y - o.y);
            if (Math.abs(dx) < sp.range && Math.abs(dy) < 2.8 && sgn(-dx) === this.face) {
              o.x += sgn(dx) * Math.min(sp.strength, Math.abs(dx) - 0.9 > 0 ? sp.strength : 0);
              if (f % 4 === 0) spark(o.x, o.y + 1, 0xff6b6b, 1, 0.03, 0.4, 12);
            }
          }
          if (f % 6 === 0) ringBurst(this.x + this.face * 0.8, this.y + 1, 0xff8787, 0.5, 12);
        }
        if (f >= sp.frames && f < sp.frames + 4) { if (f === sp.frames) setCd(); this.emitHit(H({ ox: 0.9, r: 1.0 }), a); }
        break;
      case 'buff':
        if (f === 15) {
          setCd(); this.buffT = sp.frames; this.damage += sp.selfDmg || 0;
          ringBurst(this.x, this.y + 1, 0xfff36b, 1.6, 22); spark(this.x, this.y + 1, 0xfff36b, 20, 0.2, 0.5, 24);
          tone(400, 0.3, 'square', 0.05, 2.5);
        }
        break;
      case 'frenzy':
        if (this.onGround) this.vx *= 0.7;
        if (f >= 6 && f < sp.frames && f % 4 === 0) { a.hit = new Set(); this.emitHit({ ox: 0.9, oy: rand(0.6, 1.3), r: 0.7, dmg: sp.dmg, kb: 1.2, kg: 0.05, ang: 20 }, a); }
        if (f === sp.frames) { a.hit = new Set(); setCd(); }
        if (f >= sp.frames && f < sp.frames + 3) this.emitHit({ ox: 1.0, oy: 1.0, r: 0.8, dmg: sp.finDmg, kb: sp.kb, kg: sp.kg, ang: 40 }, a);
        break;
      case 'puddle':
        if (f === 12) { setCd(); spawnHazard('puddle', this, sp, this.x + this.face * 1.8, this.y); }
        break;
    }
  }

  physics(inp, frozen) {
    const st = this.st;
    // carried by moving platform
    if (this.onGround && this.plat) { this.x += this.plat.dx; this.y = this.plat.y; }
    if (!this.onGround) {
      const g = st.g;
      let maxFall = this.fastFall ? st.fall * 1.6 : st.fall;
      if (this.state === 'action' && this.act && this.act.m.special && ['zip', 'teleport'].includes(this.act.m.sp.type) && this.act.f <= (this.act.m.sp.frames || 20)) { /* no gravity */ }
      else if (this.state === 'action' && this.act && this.act.m.ult && (this.act.f <= 40 || this.act.data.float)) { this.vy = 0; this.vx = 0; }
      else {
        this.vy -= g;
        if (this.state === 'hitstun') { this.vx *= 0.985; this.vy = Math.max(this.vy, -st.fall * 2); }
        else this.vy = Math.max(this.vy, -maxFall);
        if (this.fastFall && this.vy < 0) this.vy = Math.min(this.vy, -st.fall * 1.5);
      }
    } else if (this.state === 'hitstun') this.vx *= 0.9;
    if (this.slipT > 0) this.slipT--;
    const px = this.x, py = this.y;
    this.x += this.vx; this.y += this.vy;
    const wasGround = this.onGround;
    this.onGround = false;
    let landed = null;
    for (const p of stage.plats) {
      if (this.vy > 0.0001 && !(wasGround && this.plat === p)) continue;
      if (p.thin && this.dropT > 0) continue;
      if (this.x < p.x1 - 0.2 || this.x > p.x2 + 0.2) continue;
      const prevTop = p.y - p.dy;
      if (py >= prevTop - 0.02 && this.y <= p.y + 0.001) { landed = p; break; }
    }
    if (landed) {
      if (this.state === 'hitstun' && this.vy < -0.35) {
        // bounce off the ground when launched into it
        this.vy = -this.vy * 0.45; this.y = landed.y + 0.01;
        spark(this.x, this.y, 0xffffff, 6, 0.1, 0.5, 14);
      } else {
        this.y = landed.y; this.vy = 0; this.onGround = true; this.plat = landed;
        if (!wasGround) this.land();
      }
    } else this.plat = null;
    // solid sides and underside of the main stage
    const mn = stage.main;
    if (this.y < mn.y - 0.05 && this.y + 1.6 > mn.bottom) {
      if (this.x > mn.x1 - 0.45 && this.x < mn.x2 + 0.45) {
        if (py + 1.6 <= mn.bottom + 0.05 && this.vy > 0) { this.y = mn.bottom - 1.6; this.vy = 0; }
        else if (px <= mn.x1 - 0.44) { this.x = mn.x1 - 0.45; this.vx = Math.min(this.vx, 0); }
        else if (px >= mn.x2 + 0.44) { this.x = mn.x2 + 0.45; this.vx = Math.max(this.vx, 0); }
        else { this.x = this.x < (mn.x1 + mn.x2) / 2 ? mn.x1 - 0.45 : mn.x2 + 0.45; }
      }
    }
    // ledge grab
    if (!frozen && !this.onGround && this.vy <= 0 && this.ledgeCd <= 0 && (this.state === 'normal' || this.state === 'helpless' || (this.state === 'hitstun' && this.hitstun < 10))) {
      for (const side of [-1, 1]) {
        const ex = side < 0 ? mn.x1 : mn.x2;
        if (Math.abs(this.x - (ex + side * 0.5)) < 0.65 && this.y < mn.y - 0.4 && this.y > mn.y - 2.2) {
          if (fighters.some((o) => o !== this && o.state === 'ledge' && o.ledgeSide === side)) continue;
          this.state = 'ledge'; this.ledgeSide = side; this.ledgeT = 0;
          this.x = ex + side * 0.5; this.y = mn.y - 1.45; this.face = -side;
          this.vx = 0; this.vy = 0; this.jumps = st.jumps; this.upUsed = false; this.fastFall = false;
          this.invuln = Math.max(this.invuln, 30);
          this.act = null;
          break;
        }
      }
    }
    // blast zones
    const b = stage.blast;
    if (this.x < b.l || this.x > b.r || this.y < b.b || this.y > b.t) this.ko();
  }

  land() {
    this.jumps = this.st.jumps; this.upUsed = false; this.fastFall = false;
    if (this.state === 'action' && this.act && this.act.m.air) { this.endAction(); this.landLag = 6; }
    if (this.state === 'helpless') { this.state = 'normal'; this.landLag = 10; }
    spark(this.x, this.y + 0.05, 0xdddddd, 3, 0.05, 0.4, 12);
  }

  ko() {
    const b = stage.blast;
    const x = clamp(this.x, b.l + 2, b.r - 2), y = clamp(this.y, b.b + 2, b.t - 2);
    ringBurst(x, y, this.el.color, 5, 40);
    spark(x, y, this.el.color, 40, 0.5, 1.1, 40);
    spark(x, y, 0xffffff, 20, 0.4, 0.8, 30);
    SFX.ko(); shake = 1.2;
    this.stocks--; this.falls++;
    if (this.lastHit && this.lastHit !== this && this.lastHitT > frame - 600) this.lastHit.kos++;
    this.dead = true; this.respawnT = 70; this.damage = 0;
    this.m.root.visible = false;
    this.state = 'dead'; this.act = null;
    this.freezeT = this.poisonT = this.rustT = this.buffT = 0;
  }
}

// ------------------------------------------------------------------ projectiles and hazards
const projCache = {};
const METAL_SHAPES = { coin: 1, bar: 1, gear: 1, can: 1, magnet: 1, battery: 1 };
function shapeGeo(shape, r, m, col) {
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat || m); o.position.set(x || 0, y || 0, z || 0); g.add(o); return o; };
  const solid = (c, e) => new THREE.MeshStandardMaterial({ color: c, emissive: e || c, emissiveIntensity: 0.35, roughness: 0.35, metalness: 0.2 });
  switch (shape) {
    case 'ring': add(new THREE.TorusGeometry(r * 0.8, r * 0.18, 10, 28)); break;
    case 'rod': add(new THREE.CylinderGeometry(r * 0.4, r * 0.4, r * 4, 8)).rotation.z = Math.PI / 2; break;
    case 'beam': add(new THREE.CapsuleGeometry(r * 0.6, r * 5, 4, 8)).rotation.z = Math.PI / 2; break;
    case 'cube': { add(new THREE.BoxGeometry(r * 1.5, r * 1.5, r * 0.4)); add(new THREE.BoxGeometry(r * 0.8, r * 0.8, r * 0.5), solid(0x222222, 0x111111)); break; }
    case 'coin': { m.color.set('#ffc61a'); m.emissive.set('#7a5300'); if (col.getHSL({}).s < 0.25) { m.color.set('#e9ecef'); m.emissive.set('#495057'); } add(new THREE.CylinderGeometry(r, r, r * 0.3, 20)).rotation.x = Math.PI / 2; break; }
    case 'bone': { const bm = solid(0xf4e8cc, 0x5c4a2a); add(new THREE.CapsuleGeometry(r * 0.3, r * 2.2, 4, 8), bm).rotation.z = Math.PI / 2; for (const s of [-1, 1]) for (const t of [-1, 1]) add(new THREE.SphereGeometry(r * 0.32, 10, 8), bm, s * r * 1.3, t * r * 0.25); break; }
    case 'bolt': add(new THREE.OctahedronGeometry(r * 1.1, 0)).scale.set(1.8, 0.6, 0.6); break;
    case 'star': { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + Math.PI / 2, rr = i % 2 ? r * 0.5 : r * 1.2; i ? sh.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : sh.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); }
      const geo = new THREE.ExtrudeGeometry(sh, { depth: r * 0.35, bevelEnabled: true, bevelSize: r * 0.08, bevelThickness: r * 0.08, bevelSegments: 1 }); geo.center(); add(geo); break; }
    case 'bubble': { const bm = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.3, transparent: true, opacity: 0.45, roughness: 0.05, metalness: 0.1, depthWrite: false }); add(new THREE.SphereGeometry(r, 18, 14), bm); add(new THREE.SphereGeometry(r * 0.22, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), -r * 0.4, r * 0.4, r * 0.6); break; }
    case 'battery': { add(new THREE.CylinderGeometry(r * 0.5, r * 0.5, r * 1.8, 16)).rotation.z = Math.PI / 2; add(new THREE.CylinderGeometry(r * 0.52, r * 0.52, r * 0.6, 16), solid(0x222222, 0x111111), -r * 0.6).rotation.z = Math.PI / 2; add(new THREE.CylinderGeometry(r * 0.18, r * 0.18, r * 0.3, 10), solid(0xdee2e6, 0x555555), r * 1.0).rotation.z = Math.PI / 2; break; }
    case 'can': { m.color.set('#ced4da'); m.emissive.set('#333'); add(new THREE.CylinderGeometry(r * 0.55, r * 0.55, r * 1.6, 18)); add(new THREE.CylinderGeometry(r * 0.56, r * 0.56, r * 0.7, 18), solid(col)); break; }
    case 'crystal': add(new THREE.OctahedronGeometry(r, 0)).scale.set(0.7, 1.4, 0.7); break;
    case 'shard': add(new THREE.ConeGeometry(r * 0.45, r * 2.2, 5)).rotation.z = -Math.PI / 2; break;
    case 'drop': { add(new THREE.SphereGeometry(r * 0.7, 14, 10), null, 0, -r * 0.2); add(new THREE.ConeGeometry(r * 0.6, r * 1.0, 14), null, 0, r * 0.55); break; }
    case 'flake': { for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(r * 2.2, r * 0.18, r * 0.12)).rotation.z = i * Math.PI / 3; add(new THREE.OctahedronGeometry(r * 0.35, 0)); break; }
    case 'flame': { const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).lerp(col, 0.4), toneMapped: false }); add(new THREE.SphereGeometry(r * 0.6, 12, 10), fm); add(new THREE.ConeGeometry(r * 0.55, r * 1.3, 12), fm, 0, r * 0.75); break; }
    case 'bulb': { const gm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).lerp(col, 0.5), toneMapped: false }); add(new THREE.SphereGeometry(r * 0.75, 16, 12), gm, 0, r * 0.25); add(new THREE.CylinderGeometry(r * 0.32, r * 0.32, r * 0.55, 12), solid(0xadb5bd, 0x444444), 0, -r * 0.65); break; }
    case 'rock': { const rm = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x6b5a4e).lerp(col, 0.35), emissive: col, emissiveIntensity: 0.25, roughness: 0.9, flatShading: true }); add(new THREE.DodecahedronGeometry(r, 0), rm).scale.set(1.1, 0.9, 1); break; }
    case 'banana': { const bm = solid(0xffe066, 0x8a6d00); add(new THREE.TorusGeometry(r * 0.9, r * 0.28, 8, 16, Math.PI * 0.9), bm).rotation.z = Math.PI * 1.05; break; }
    case 'bar': add(new THREE.BoxGeometry(r * 1.9, r * 0.6, r * 0.8)); break;
    case 'gear': { add(new THREE.CylinderGeometry(r * 0.8, r * 0.8, r * 0.35, 20)).rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; const t = add(new THREE.BoxGeometry(r * 0.35, r * 0.35, r * 0.35), null, Math.cos(an) * r * 0.9, Math.sin(an) * r * 0.9); t.rotation.z = an; } break; }
    case 'magnet': { add(new THREE.TorusGeometry(r * 0.7, r * 0.25, 8, 16, Math.PI), solid(0xe03131, 0x5c0000)); for (const s of [-1, 1]) add(new THREE.CylinderGeometry(r * 0.26, r * 0.26, r * 0.5, 10), solid(0xdee2e6, 0x555555), s * r * 0.7, -r * 0.2); break; }
    case 'atom': { const nm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).lerp(col, 0.4), toneMapped: false }); add(new THREE.SphereGeometry(r * 0.4, 12, 10), nm); for (let i = 0; i < 3; i++) { const t = add(new THREE.TorusGeometry(r, r * 0.06, 6, 28)); t.rotation.set(Math.PI / 2, i * Math.PI / 3, 0); } break; }
    default: add(new THREE.IcosahedronGeometry(r, 2));
  }
  return g;
}
function projMesh(sp) {
  const key = (sp.shape || 'orb') + '|' + sp.r + '|' + (sp.color || '#ffffff');
  if (!projCache[key]) {
    const col = new THREE.Color(sp.color || '#ffffff');
    const g = new THREE.Group();
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.scale.set(sp.r * 4, sp.r * 4, 1);
    g.add(glow);
    const m = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.7, roughness: 0.3, metalness: METAL_SHAPES[sp.shape] ? 0.9 : 0.1 });
    g.add(shapeGeo(sp.shape, sp.r, m, col));
    projCache[key] = g;
  }
  return projCache[key].clone();
}
// an ultimate's flying shape: o = {x, y, vx, vy, r, dmg, kb, kg, ang, life, grav, bounce, home, speed, orbit, boom, pierce, deco}
function ultShot(owner, u, o) {
  const sp = { r: o.r || 0.4, dmg: o.dmg || 4, kb: o.kb || 2.5, kg: o.kg || 0.1, ang: o.ang || 60, life: o.life || 60, color: u.color, shape: u.shape, ult: true,
    grav: o.grav || 0, bounce: o.bounce, boom: o.boom, pierce: o.pierce, deco: o.deco, orbit: o.orbit, speed: o.speed || 0.3 };
  const p = { owner, sp, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, life: sp.life, hit: new Set(), r: sp.r, mesh: projMesh(sp), age: 0, face: owner.face, home: o.home };
  p.mesh.position.set(p.x, p.y, 0.3);
  scene.add(p.mesh);
  projectiles.push(p);
  return p;
}
function beamMesh(col, L, w) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * w, 0.22 * w, L, 16, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).lerp(col, 0.35), transparent: true, opacity: 1, depthWrite: false, toneMapped: false }));
  const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * w, 0.55 * w, L, 16, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false }));
  const glow2 = new THREE.Mesh(new THREE.CylinderGeometry(0.9 * w, 0.9 * w, L, 16, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false }));
  const muzzle = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  muzzle.scale.set(3 * w, 3 * w, 1); muzzle.position.y = -L / 2;
  g.add(core, glow, glow2, muzzle);
  return g;
}
// a glowing column rising from the floor (geysers, pillars, uppercuts)
function column(x, y, col, r, h, life, delay) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.2, h, 20, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  m.position.set(x, y + h / 2, 0.5);
  delay = delay || 0;
  addUltObj(m, life, (q, t) => {
    if (t < delay) { q.scale.set(0.25, 0.05, 0.25); q.position.y = y; q.material.opacity = 0.5; return; }
    const k = Math.min(1, (t - delay) / 4);
    q.scale.set(1, k, 1); q.position.y = y + h * k / 2;
    q.material.opacity = 0.75 * (1 - Math.max(0, t - delay - 6) / (life - delay - 6 || 1));
  });
  ringBurst(x, y + 0.2, col, r * 1.6, 16);
}
function spawnProjectile(owner, sp, spread, i) {
  const vx = owner.face * sp.speed;
  const p = { owner, sp, x: owner.x + owner.face * 0.8, y: owner.y + 1.0 + (i || 0) * 0.08, vx, vy: (sp.arc || 0) + spread * 2, life: sp.life, hit: new Set(),
    r: sp.r, mesh: projMesh(sp), age: 0, face: owner.face };
  if (sp.count > 1 && !sp.arc) p.vy = spread * 3;
  if (sp.arc) p.vx *= (1 + spread * 3);
  p.mesh.position.set(p.x, p.y, 0.3);
  scene.add(p.mesh);
  projectiles.push(p);
}
function updateProjectiles() {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i], sp = p.sp;
    p.age++;
    if (sp.orbit && p.age <= sp.orbit.t) {
      const o = p.owner, an = sp.orbit.a0 + p.age * 0.2;
      p.vx = -Math.sin(an) * 0.3; p.vy = Math.cos(an) * 0.3;
      p.x = o.x + Math.cos(an) * sp.orbit.r - p.vx; p.y = o.y + 1 + Math.sin(an) * sp.orbit.r - p.vy;
      if (p.age === sp.orbit.t) { let b = null, bd = 1e9; for (const q of fighters) { if (q === o || !q.alive || q.state === 'respawn') continue; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; b = q; } } p.home = b; sp.speed = 0.42; p.hit = new Set(); }
    }
    if (p.home && !(sp.orbit && p.age <= sp.orbit.t)) {
      const t = p.home;
      if (t.alive && t.state !== 'respawn') {
        const dx = t.x - p.x, dy = t.y + 0.9 - p.y, d = Math.hypot(dx, dy) || 1;
        p.vx += (dx / d * sp.speed - p.vx) * 0.09; p.vy += (dy / d * sp.speed - p.vy) * 0.09;
      } else p.home = null;
    }
    if (sp.grav) p.vy -= sp.grav;
    if (sp.boomerang && p.age > 28) {
      const o = p.owner;
      p.vx += sgn(o.x - p.x) * 0.025;
      p.vy += clamp((o.y + 1 - p.y) * 0.004, -0.02, 0.02);
      p.vx = clamp(p.vx, -sp.speed, sp.speed);
      if (p.age > 40 && Math.hypot(o.x - p.x, o.y + 1 - p.y) < 0.9) p.life = 0;
    }
    p.x += p.vx; p.y += p.vy;
    p.life--;
    const mesh = p.mesh;
    mesh.position.set(p.x, p.y, 0.3);
    mesh.children[1].rotation.z += sp.shape === 'bone' ? 0.4 : sp.shape === 'coin' || sp.shape === 'drop' || sp.shape === 'flame' || sp.shape === 'bulb' ? 0 : 0.1;
    if (sp.shape === 'coin') mesh.children[1].rotation.y += 0.3;
    if (sp.shape === 'ring') mesh.children[1].scale.setScalar(1 + p.age * 0.008);
    if (p.age % 3 === 0 && !sp.deco) spark(p.x, p.y, sp.color || 0xffffff, 1, 0.01, p.r * 1.5, 10, 0.3);
    if (sp.deco) mesh.scale.setScalar(Math.min(1, p.life / 10));
    // hit ground
    const overMain = p.x > stage.main.x1 && p.x < stage.main.x2;
    if (sp.bounce && overMain && p.vy < 0 && p.y < stage.main.y + p.r) { p.y = stage.main.y + p.r; p.vy = Math.max(0.18, -p.vy * 0.85); }
    else if (sp.grav && p.y < 0.1 && overMain) p.life = 0;
    if (sp.boom && p.life <= 0) {
      ringBurst(p.x, p.y, sp.color, 1.8, 18); spark(p.x, p.y, sp.color, 12, 0.2, 0.6, 20); SFX.hit(6);
      for (const o of fighters) if (o.alive && o !== p.owner && o.invuln <= 0 && o.state !== 'respawn' && touches(p.x, p.y, 1.6, o))
        resolveHit({ owner: p.owner, x: p.x, y: p.y, r: 1.6, face: sgn(o.x - p.x), h: { dmg: sp.dmg, kb: sp.kb, kg: sp.kg, ang: sp.ang, ult: true, out: true }, opt: { proj: true } }, o);
      sp.boom = false;
    }
    if (!sp.deco) for (const o of fighters) {
      if (!o.alive || o === p.owner || p.hit.has(o) || o.state === 'respawn' || o.hidden) continue;
      if (!touches(p.x, p.y, p.r, o)) continue;
      if (o.reflectOn) {
        p.owner = o; p.vx = -p.vx * 1.2; p.vy = -p.vy; p.face = -p.face; p.hit = new Set(); p.life = Math.max(p.life, 40);
        SFX.shield(); ringBurst(p.x, p.y, 0xd0bfff, 0.8, 12);
        break;
      }
      if (o.invuln > 0) continue;
      p.hit.add(o);
      const hb = { owner: p.owner, x: p.x, y: p.y, r: p.r, face: sgn(p.vx), h: { dmg: sp.dmg, kb: sp.kb, kg: sp.kg, ang: sp.ang, ult: sp.ult }, opt: { effect: sp.effect, proj: true } };
      resolveHit(hb, o);
      if (!sp.pierce) { p.life = 0; break; }
    }
    if (p.life <= 0 || Math.abs(p.x) > 60 || p.y < -20) {
      scene.remove(mesh);
      projectiles.splice(i, 1);
    }
  }
}
function spawnHazard(kind, owner, sp, x, y) {
  const h = { kind, owner, sp, x, y, life: sp.life, t: 0 };
  if (kind === 'cloud') {
    const g = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: new THREE.Color(sp.color), transparent: true, opacity: 0.55, depthWrite: false }));
      const k = sp.r * rand(1.0, 1.8);
      s.scale.set(k, k, 1);
      s.position.set(rand(-sp.r * 0.6, sp.r * 0.6), rand(-sp.r * 0.4, sp.r * 0.4), rand(-0.3, 0.3));
      s.userData.ph = Math.random() * TAU;
      g.add(s);
    }
    g.position.set(x, y, 0.4);
    h.mesh = g;
  } else {
    // drop to the floor below
    let fy = -99;
    for (const p of stage.plats) if (x > p.x1 && x < p.x2 && p.y <= y + 0.01 && p.y > fy) fy = p.y;
    if (fy < -50) return;
    h.y = fy;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(sp.w, sp.w, 0.06, 32), new THREE.MeshStandardMaterial({ color: 0xdee2e6, metalness: 1, roughness: 0.05 }));
    m.scale.set(1, 1, 0.45);
    m.position.set(x, fy + 0.03, 0.3);
    h.mesh = m;
    h.plat = stage.plats.find((p) => p.y === fy && x > p.x1 && x < p.x2);
    h.offX = h.plat ? x - h.plat.cx : 0;
  }
  scene.add(h.mesh);
  hazards.push(h);
}
function updateHazards() {
  for (let i = hazards.length - 1; i >= 0; i--) {
    const h = hazards[i], sp = h.sp;
    h.t++; h.life--;
    if (h.kind === 'cloud') {
      h.mesh.children.forEach((s) => { s.position.x += Math.sin(h.t * 0.03 + s.userData.ph) * 0.004; s.material.opacity = Math.min(0.55, h.life / 60); });
      if (h.t % sp.tick === 0) {
        for (const o of fighters) {
          if (!o.alive || o === h.owner || o.invuln > 0 || o.state === 'respawn') continue;
          if (Math.hypot(o.x - h.x, o.y + 0.9 - h.y) < sp.r + 0.4) {
            o.damage += sp.dmg; o.lastHit = h.owner; o.lastHitT = frame; h.owner.dealt += sp.dmg;
            applyEffect(o, sp.effect, 0.5);
            spark(o.x, o.y + 1, sp.color, 4, 0.06, 0.5, 18);
          }
        }
      }
    } else {
      if (h.plat && h.plat.thin) { h.x = h.plat.cx + h.offX; h.y = h.plat.y; h.mesh.position.set(h.x, h.y + 0.03, 0.3); }
      for (const o of fighters) {
        if (!o.alive || o === h.owner || o.invuln > 0 || !o.onGround || o.state !== 'normal') continue;
        if (Math.abs(o.x - h.x) < sp.w && Math.abs(o.y - h.y) < 0.2 && Math.abs(o.vx) > 0.04) {
          // trip!
          o.state = 'hitstun'; o.hitstun = 40; o.vx = sgn(o.vx) * 0.12; o.vy = 0.12; o.onGround = false; o.plat = null;
          o.damage += 4; o.lastHit = h.owner; o.lastHitT = frame; o.slipT = 30;
          spark(o.x, o.y + 0.2, 0xdee2e6, 8, 0.1, 0.4, 16); SFX.hit(4);
        }
      }
      h.mesh.material.opacity = 1;
    }
    if (h.life <= 0) { scene.remove(h.mesh); hazards.splice(i, 1); }
  }
}

// ------------------------------------------------------------------ hit resolution
let hitboxes = [];
let ultCine = null;   // {f: caster, t: frames left}: everyone else freezes while an ultimate starts
let ultObjs = [];     // beams, waves and black holes
const ULT_OP_LEN = { rain: 60, fan: 45, spiral: 50, homing: 50, orbit: 55, rush: 40, blink: 48, pull: 45, wave: 60, sweep: 50, bolts: 45, geyser: 45, cloud: 36, freeze: 30, bounce: 55, cyclone: 60, barrage: 50, grow: 50 };
const ULT_FIN_LEN = { nova: 40, pillar: 34, meteor: 56, cannon: 52, implode: 50, quake: 36, dive: 46, roller: 70, thunder: 30, shatter: 34, shock: 42, uppercut: 40, tidal: 72, overload: 40 };
function addUltObj(mesh, life, upd) { scene.add(mesh); const o = { mesh, life, t: 0, upd }; ultObjs.push(o); return o; }
function updateUlts() {
  if (ultCine && --ultCine.t <= 0) ultCine = null;
  if (ultCine) for (const o of fighters) if (o !== ultCine.f && o.alive) o.hitlag = Math.max(o.hitlag, 1);
  for (let i = ultObjs.length - 1; i >= 0; i--) {
    const u = ultObjs[i];
    u.t++;
    if (u.upd) u.upd(u.mesh, u.t);
    if (u.t >= u.life) { scene.remove(u.mesh); ultObjs.splice(i, 1); }
  }
  // a full meter glows
  for (const f of fighters) if (f.alive && f.meter >= 100 && frame % 24 === f.slot * 6) ringBurst(f.x, f.y + 1, f.el.ult.color, 1.1, 18);
}
function bolt(x, y, color) {
  const g = new THREE.Group();
  let px = x, py = y + 16;
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const gm = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < 8; i++) {
    const nx = x + (i === 7 ? 0 : rand(-0.9, 0.9)), ny = y + 16 - (i + 1) * 2;
    const L = Math.hypot(nx - px, ny - py);
    for (const [m, r] of [[mat, 0.09], [gm, 0.32]]) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 6), m);
      c.position.set((px + nx) / 2, (py + ny) / 2, 0.7);
      c.rotation.z = Math.atan2(-(nx - px), ny - py);
      g.add(c);
    }
    px = nx; py = ny;
  }
  addUltObj(g, 14, (o, t) => { o.visible = t % 4 < 3; });
  ringBurst(x, y + 0.5, color, 1.6, 18);
  spark(x, y + 0.5, color, 14, 0.25, 0.6, 20);
}
function flashScreen(color) {
  const fl = $('#flash');
  fl.style.background = color;
  fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');
}
function showUlt(f) {
  const u = f.el.ult, b = $('#ultBanner');
  b.innerHTML = '<div class="who" style="color:' + PCOLORS[f.slot] + '">P' + (f.slot + 1) + ' · ' + f.el.name.toUpperCase() + ' ULTIMATE</div><div class="nm" style="text-shadow:0 0 24px ' + u.color + ',0 5px 0 rgba(0,0,0,.6)">' + u.name + '</div>';
  b.style.setProperty('--c', u.color);
  b.classList.remove('hide', 'go'); void b.offsetWidth; b.classList.add('go');
  clearTimeout(showUlt.t); showUlt.t = setTimeout(() => b.classList.add('hide'), 1500);
  tone(220, 0.5, 'sawtooth', 0.07, 3); setTimeout(() => tone(660, 0.4, 'square', 0.05, 1.5), 200);
}
function touches(x, y, r, o) {
  // fighter = vertical capsule from y+0.35 to y+1.45, radius 0.5
  const cy = clamp(y, o.y + 0.35, o.y + 1.45);
  return Math.hypot(x - o.x, y - cy) < r + 0.5;
}
function applyEffect(o, effect, scale) {
  scale = scale || 1;
  if (effect === 'freeze') o.freezeT = Math.max(o.freezeT, Math.round((40 + o.damage * 0.3) * scale));
  if (effect === 'poison') o.poisonT = Math.max(o.poisonT, Math.round(240 * scale));
  if (effect === 'stun' && scale >= 1) { o.hitstun += 24; o.state = 'hitstun'; }
  if (effect === 'rust') o.rustT = Math.max(o.rustT, 360);
}
function resolveHit(hb, o) {
  const src = hb.owner, h = hb.h;
  if (h.ult) { applyHit(hb, o, false); return; }
  if (o.counterOn && !hb.opt.proj) {
    // Gold's Gleam Counter
    o.counterOn = false;
    const mult = o.act ? o.act.m.sp.mult : 1.4;
    o.invuln = 20;
    ringBurst(o.x, o.y + 1, 0xffe066, 1.6, 20);
    SFX.boom();
    const fake = { owner: o, x: o.x, y: o.y + 1, r: 1, face: sgn(src.x - o.x), h: { dmg: h.dmg * mult * src.pow(), kb: 6, kg: 1.0, ang: 40 }, opt: {} };
    o.face = sgn(src.x - o.x);
    applyHit(fake, src, true);
    return;
  }
  if (o.shielding) {
    o.shieldHP -= h.dmg * 1.4;
    o.hitlag = 4; if (src) src.hitlag = 4;
    o.vx = sgn(o.x - hb.x) * 0.08;
    SFX.shield();
    spark(hb.x, hb.y, 0xffffff, 4, 0.08, 0.5, 12);
    if (o.shieldHP <= 0) o.breakShield();
    return;
  }
  applyHit(hb, o, false);
}
function applyHit(hb, o, raw) {
  const src = hb.owner, h = hb.h;
  const dmg = raw ? h.dmg : h.dmg * (src ? src.pow() : 1);
  o.damage = Math.min(999, o.damage + dmg);
  if (src) { src.dealt += dmg; o.lastHit = src; o.lastHitT = frame; }
  // the power meter fills from hitting (and a little from getting hit)
  if (!h.ult) { if (src) src.meter = Math.min(100, src.meter + dmg * 1.0); o.meter = Math.min(100, o.meter + dmg * 0.45); }
  const lag = Math.floor(3 + dmg * 0.35);
  o.hitlag = lag; if (src && !hb.opt.proj) src.hitlag = lag;
  spark(hb.x * 0.5 + o.x * 0.5, hb.y * 0.5 + (o.y + 0.9) * 0.5, 0xffffff, 5 + dmg | 0, 0.12 + dmg * 0.01, 0.6, 16);
  spark(o.x, o.y + 0.9, new THREE.Color(src ? src.el.color : '#ffffff'), 4, 0.1, 0.5, 14);
  SFX.hit(dmg);
  if (o.armor) { o.hitlag = 3; return; }
  let kb = (h.kb + o.damage * h.kg * 0.12) / o.st.w;
  if (o.rustT > 0) kb *= 1.25;
  if (o.freezeT > 0) { o.freezeT = 0; kb *= 1.1; spark(o.x, o.y + 1, 0xd0ebff, 14, 0.2, 0.5, 20); }
  let dir = hb.face;
  if (h.out) dir = sgn(o.x - hb.x) || hb.face;
  const ang = h.ang * Math.PI / 180;
  const v = kb * 0.058;
  o.vx = Math.cos(ang) * v * dir;
  o.vy = Math.sin(ang) * v;
  if (o.onGround && o.vy > 0) { o.onGround = false; o.plat = null; o.y += 0.02; }
  if (o.onGround && o.vy < 0) o.vy = -o.vy * 0.5;
  o.hitstun = Math.max(8, Math.floor(kb * 2.5));
  o.state = 'hitstun';
  o.act = null; o.armor = false; o.counterOn = false; o.reflectOn = false; o.hidden = false;
  o.upUsed = false; o.fastFall = false;
  if (o.jumps < 1) o.jumps = 1;
  if (hb.opt.effect) applyEffect(o, hb.opt.effect, 1);
  if (kb > 9) shake = Math.max(shake, kb * 0.03);
  if (kb > 11) { ringBurst(o.x, o.y + 1, 0xffffff, 1.2, 14); }
}
function resolveHitboxes() {
  for (const hb of hitboxes) {
    for (const o of fighters) {
      if (o === hb.owner || !o.alive || o.invuln > 0 || o.state === 'respawn' || o.hidden) continue;
      if (hb.act.hit.has(o)) continue;
      if (!touches(hb.x, hb.y, hb.r, o)) continue;
      hb.act.hit.add(o);
      resolveHit(hb, o);
    }
  }
  hitboxes = [];
}

// ------------------------------------------------------------------ CPU players
const CPU_LEVELS = [
  { name: 'Easy', think: 22, aim: 0.35, shield: 0.02, special: 0.1, err: 1.6 },
  { name: 'Normal', think: 12, aim: 0.65, shield: 0.08, special: 0.18, err: 0.8 },
  { name: 'Hard', think: 5, aim: 0.9, shield: 0.18, special: 0.25, err: 0.25 }
];
let cpuLevel = 1;
function cpuInput(f) {
  const L = CPU_LEVELS[cpuLevel];
  const ai = f.ai;
  const out = blank();
  const mn = stage.main;
  if (f.state === 'ledge') { if (Math.random() < 0.05) out.u = true; return out; }
  if (f.state === 'respawn') { if (Math.random() < 0.02) out.d = true; return out; }
  // recover if off stage
  const offL = f.x < mn.x1 - 0.2, offR = f.x > mn.x2 + 0.2;
  if ((offL || offR || f.y < -0.5) && !f.onGround) {
    const toward = offL ? 1 : offR ? -1 : sgn(-f.x);
    out[toward > 0 ? 'r' : 'l'] = true;
    if (f.vy < 0.05 && f.jumps > 0 && ai.jumpHold <= 0) { out.j = true; ai.jumpHold = 10; }
    else if (f.jumps === 0 && !f.upUsed && f.vy < 0 && f.y < 1) { out.u = true; out.s = true; }
    ai.jumpHold = (ai.jumpHold || 0) - 1;
    if (ai.jumpHold > 6) out.j = true;
    return out;
  }
  // pick a target
  let tgt = null, best = 1e9;
  for (const o of fighters) {
    if (o === f || !o.alive || o.state === 'respawn') continue;
    const d = Math.hypot(o.x - f.x, o.y - f.y);
    if (d < best) { best = d; tgt = o; }
  }
  if (f.meter >= 100 && tgt && best < 7 && f.state === 'normal' && Math.random() < 0.04 + cpuLevel * 0.03) { out.x = true; return out; }
  if (--ai.think > 0) { Object.assign(out, ai.inp); out.j = ai.inp.j && ai.hold-- > 0; out.a = false; out.s = false; return out; }
  ai.think = L.think + Math.floor(Math.random() * 6);
  if (!tgt) return out;
  const dx = tgt.x - f.x + rand(-L.err, L.err) * 0.3, dy = tgt.y - f.y;
  const adx = Math.abs(dx);
  const dir = sgn(dx);
  // shield when threatened
  if (tgt.state === 'action' && adx < 2.2 && Math.abs(dy) < 1.5 && f.onGround && Math.random() < L.shield) { out.h = true; ai.inp = Object.assign(blank(), { h: true }); ai.think = 10; return out; }
  if (adx < 1.6 && Math.abs(dy) < 1.4) {
    if (Math.random() < L.aim) {
      out.a = true;
      if (dy > 0.8) out.u = true;
      else if (f.onGround && tgt.damage > 70 && Math.random() < 0.6) out[dir > 0 ? 'r' : 'l'] = true;
      else if (!f.onGround && tgt.y < f.y - 0.6) out.d = true;
      else if (!f.onGround) out[dir > 0 ? 'r' : 'l'] = true;
      if (Math.random() < L.special * 0.5) { out.a = false; out.s = true; if (Math.random() < 0.5) out.d = true; }
    }
    f.face = dir;
  } else {
    // approach, but don't walk off the edge
    const nx = f.x + dir * 1.2;
    const safe = nx > mn.x1 + 0.4 && nx < mn.x2 - 0.4 || !f.onGround || stage.plats.some((p) => p.thin && nx > p.x1 && nx < p.x2 && Math.abs(p.y - f.y) < 0.1);
    if (safe || f.y > 0.5) out[dir > 0 ? 'r' : 'l'] = true;
    if (dy > 1.8 && f.onGround && Math.random() < 0.6) { out.j = true; ai.hold = 6; }
    if (dy < -1.5 && f.onGround && f.plat && f.plat.thin && Math.random() < 0.4) out.d = true;
    if (adx > 4 && Math.abs(dy) < 1.5 && Math.random() < L.special && f.cd.n <= 0) { out.s = true; f.face = dir; out.l = false; out.r = false; }
  }
  ai.inp = Object.assign(blank(), { l: out.l, r: out.r, j: out.j, d: out.d && !out.a && !out.s, h: out.h });
  return out;
}

// ------------------------------------------------------------------ HUD
const hud = $('#hud');
function miniTile(el, cls) {
  return '<div class="' + (cls || 'mini') + '" style="background:linear-gradient(' + shade(D.CAT[el.cat].color, 1.25) + ',' + shade(D.CAT[el.cat].color, 0.85) + ')"><i>' + el.z + '</i>' + el.sym + '</div>';
}
function buildHud() {
  hud.innerHTML = fighters.map((f) =>
    '<div class="card" id="card' + f.slot + '" style="border-color:' + PCOLORS[f.slot] + '">' + miniTile(f.el) +
    '<div><div class="who" style="color:' + PCOLORS[f.slot] + '">P' + (f.slot + 1) + (f.cpu ? ' CPU' : '') + ' · ' + f.el.name + '</div>' +
    '<div class="pct">0<small>%</small></div><div class="stocks"></div><div class="meter"><b></b><span>ULT</span></div></div></div>').join('');
  fighters.forEach((f) => { f.hud = { card: $('#card' + f.slot), pct: $('#card' + f.slot + ' .pct'), st: $('#card' + f.slot + ' .stocks'), mt: $('#card' + f.slot + ' .meter'), lastD: -1, lastS: -1, lastM: -1 }; f.hud.mt.style.setProperty('--c', f.el.ult.color); });
}
function updateHud() {
  for (const f of fighters) {
    const d = Math.floor(f.damage);
    if (d !== f.hud.lastD) {
      f.hud.lastD = d;
      f.hud.pct.innerHTML = d + '<small>%</small>';
      const t = clamp(d / 150, 0, 1);
      f.hud.pct.style.color = 'rgb(255,' + Math.round(255 - t * 200) + ',' + Math.round(255 - t * 230) + ')';
      f.hud.pct.style.transform = 'scale(1.15)';
      setTimeout(() => { f.hud.pct.style.transform = ''; }, 90);
    }
    const mv = Math.floor(f.meter);
    if (mv !== f.hud.lastM) {
      f.hud.lastM = mv;
      f.hud.mt.firstChild.style.width = mv + '%';
      f.hud.mt.classList.toggle('full', mv >= 100);
    }
    if (f.stocks !== f.hud.lastS) {
      f.hud.lastS = f.stocks;
      f.hud.st.innerHTML = Array.from({ length: Math.max(0, f.stocks) }, () => '<b style="background:' + D.CAT[f.el.cat].color + '"></b>').join('');
      f.hud.card.classList.toggle('out', f.stocks <= 0);
    }
  }
}

// ------------------------------------------------------------------ fighter animation
function animateFighter(f, t) {
  const M = f.m;
  M.root.visible = !f.dead && !f.out && !f.hidden;
  if (!M.root.visible) return;
  M.root.position.set(f.x, f.y, 0);
  if (f.state === 'ledge') M.root.position.z = 0.3;
  const blink = f.invuln > 0 && Math.floor(frame / 4) % 2 === 0;
  // glow for status: flashing when invincible, yellow when charged, green when poisoned, orange when rusted
  const sm = M.mats.skin;
  if (!M.baseEm) { M.baseEm = sm.emissive.clone(); M.baseEi = sm.emissiveIntensity; }
  let em = M.baseEm, ei = M.baseEi;
  if (f.poisonT > 0) { em = POISON_C; ei = Math.max(ei, 0.5); }
  if (f.rustT > 0) { em = RUST_C; ei = Math.max(ei, 0.5); }
  if (f.buffT > 0) { em = BUFF_C; ei = 0.4 + Math.sin(frame * 0.4) * 0.25; }
  if (f.armor) { em = ARMOR_C; ei = 0.6 + Math.sin(frame * 0.6) * 0.3; }
  if (f.counterOn) { em = COUNTER_C; ei = 0.9; }
  if (blink) { em = WHITE_C; ei = M.baseEi + 0.6; }
  sm.emissive.copy(em); sm.emissiveIntensity = ei;
  if (!f.dead && !f.hidden && f.state !== 'respawn' || f.state === 'respawn' && frame % 3 === 0) aura(f);
  // gases and liquid metal ripple and sway
  const fluid = M.style.kind === 'gas' || M.style.kind === 'liquid' || M.style.kind === 'glow';
  if (sm.map && (M.style.kind === 'gas' || M.style.kind === 'glow')) { sm.map.offset.y -= 0.006; sm.map.offset.x += Math.sin(t * 0.7) * 0.002; }
  if (fluid) {
    const w = M.style.kind === 'liquid' ? 0.03 : 0.045;
    M.head.scale.set(1 + Math.sin(t * 5 + f.slot) * w, 1 + Math.sin(t * 4.3 + 1) * w, 1 + Math.cos(t * 5.2) * w);
    M.head.rotation.z = Math.sin(t * 2.1 + f.slot) * 0.08;
    M.arms.forEach((a, i) => { a.scale.set(1 + Math.sin(t * 6 + i * 2) * w, 1, 1 + Math.cos(t * 6 + i) * w); });
  }
  // lab-made superheavy atoms glitch now and then
  if (M.style.glitch) { const gl = (frame + f.slot * 37) % 110 < 4; M.turn.position.x = gl ? rand(-0.14, 0.14) : 0; M.turn.scale.x = gl ? rand(0.8, 1.25) : 1; }
  // face direction
  const want = f.face * 0.75;
  M.turn.rotation.y = lerp(M.turn.rotation.y, want, 0.25);
  // ultimates: spin into a tornado, or grow giant
  if (f.spinT > 0) { f.spinT--; M.turn.rotation.y += frame * 0.7 % TAU; }
  const wantS = f.act && f.act.m.ult ? (f.ultScale || 1) : 1;
  if (!(f.act && f.act.m.ult)) f.ultScale = 1;
  const cs = M.root.scale.x, ns = lerp(cs, wantS, 0.2);
  if (Math.abs(ns - cs) > 0.001 || cs !== 1) M.root.scale.setScalar(Math.abs(ns - 1) < 0.002 ? 1 : ns);
  // pose targets: [armL.x, armR.x, armL.z, armR.z, legL.x, legR.x, bodyLean, squash]
  let aL = 0.15, aR = 0.15, zL = 0.15, zR = -0.15, lL = 0, lR = 0, lean = 0, squash = 1, spin = 0, tumble = 0;
  const run = f.onGround && Math.abs(f.vx) > 0.03;
  if (run) {
    f.walkT += Math.abs(f.vx) * 2.2;
    const s = Math.sin(f.walkT);
    lL = s * 0.9; lR = -s * 0.9; aL = -s * 0.8; aR = s * 0.8; lean = 0.12;
  } else if (f.onGround) {
    squash = 1 + Math.sin(t * 3 + f.slot) * 0.015;
  }
  if (!f.onGround && f.state !== 'ledge') { lL = 0.5; lR = -0.2; aL = 2.2; aR = 2.0; zL = 0.5; zR = -0.5; }
  if (f.state === 'hitstun') { aL = 2.8; aR = 2.6; zL = 0.9; zR = -0.9; lL = 0.6; lR = -0.6; if (Math.abs(f.vx) + Math.abs(f.vy) > 0.45) tumble = frame * 0.35; }
  if (f.state === 'helpless') { aL = 2.9; aR = 2.9; zL = 0.3; zR = -0.3; lL = 0.2; lR = 0.2; }
  if (f.shielding) { aL = 1.4; aR = 1.4; zL = -0.5; zR = 0.5; squash = 0.94; }
  if (f.state === 'ledge') { aL = 3.0; aR = 3.0; lL = 0.3; lR = -0.1; }
  if (f.state === 'shieldbreak') { tumble = Math.sin(frame * 0.3) * 0.3; aL = 0.4; aR = 0.4; }
  if (f.state === 'action' && f.act) {
    const m = f.act.m, p = f.act.f / m.dur;
    const k = f.act.f;
    switch (m.pose) {
      case 'punch': aR = k % 8 < 4 ? 1.6 : 0.4; aL = k % 8 < 4 ? 0.3 : 1.5; lean = 0.2; break;
      case 'swing': aR = p < 0.3 ? -0.9 : 1.9; aL = p < 0.3 ? 0.4 : -0.4; lean = p < 0.3 ? -0.15 : 0.35; lL = 0.5; lR = -0.4; break;
      case 'up': aL = 3.0; aR = 3.0; zL = 0.2; zR = -0.2; squash = p < 0.3 ? 0.9 : 1.08; break;
      case 'sweep': lL = 1.3; lR = -1.3; aL = 0.6; aR = 0.6; zL = 1.2; zR = -1.2; squash = 0.85; spin = p * TAU * 0.5; break;
      case 'spin': spin = p * TAU; aL = 1.5; aR = 1.5; zL = 1.4; zR = -1.4; lL = 0.6; lR = 0.6; break;
      case 'kick': lR = p > 0.2 && p < 0.6 ? 1.7 : 0.3; lL = -0.3; aL = 1.0; aR = -0.4; lean = -0.1; break;
      case 'backkick': lL = p > 0.2 && p < 0.6 ? -1.7 : -0.3; lR = 0.4; lean = 0.25; break;
      case 'stomp': lL = -0.2; lR = -0.2; aL = 2.6; aR = 2.6; zL = 0.6; zR = -0.6; squash = 1.05; break;
      case 'cast': aL = p < 0.3 ? 0.4 : 1.6; aR = p < 0.3 ? 0.4 : 1.6; zL = -0.2; zR = 0.2; lean = p < 0.3 ? -0.1 : 0.2; break;
      case 'rise': aL = 3.0; aR = 3.0; zL = 0.25; zR = -0.25; lL = -0.2; lR = -0.2; squash = 1.08; break;
      case 'dash': aL = -0.8; aR = -0.8; lean = 0.5; lL = 0.8; lR = -0.6; break;
      case 'burst': aL = p < 0.4 ? 0.3 : 1.5; aR = aL; zL = p < 0.4 ? 0.1 : 1.5; zR = -zL; squash = p < 0.4 ? 0.88 : 1.12; break;
      case 'charge': aL = 1.2; aR = 1.2; zL = -0.6; zR = 0.6; squash = 0.92 + Math.sin(k * 0.8) * 0.04; M.body.position.x = Math.sin(k * 2.1) * 0.03; break;
      case 'guard': aL = 1.5; aR = 1.5; zL = -0.6; zR = 0.6; lean = -0.1; break;
    }
  } else M.body.position.x = 0;
  const L = 0.35;
  M.arms[0].rotation.x = lerp(M.arms[0].rotation.x, -aL, L);
  M.arms[1].rotation.x = lerp(M.arms[1].rotation.x, -aR, L);
  M.arms[0].rotation.z = lerp(M.arms[0].rotation.z, -zL, L);
  M.arms[1].rotation.z = lerp(M.arms[1].rotation.z, -zR, L);
  M.legs[0].rotation.x = lerp(M.legs[0].rotation.x, -lL, L);
  M.legs[1].rotation.x = lerp(M.legs[1].rotation.x, -lR, L);
  M.tumble.rotation.x = lerp(M.tumble.rotation.x, lean, 0.2);
  M.tumble.rotation.z = tumble ? tumble : lerp(M.tumble.rotation.z, 0, 0.3);
  M.body.rotation.y = spin ? spin * 1 : lerp(M.body.rotation.y, 0, 0.3);
  M.body.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
  // diamond armor and gold counter shine
  // blink
  if (--f.blinkT < 0) f.blinkT = rand(90, 240);
  const eyeS = f.blinkT < 6 ? 0.15 : f.state === 'hitstun' ? 1.25 : 1;
  M.eyes.forEach((e) => { e.scale.y = lerp(e.scale.y, eyeS, 0.5); });
  // electrons
  M.electrons.forEach((e, i) => {
    const n = M.electrons.length;
    const a = t * 2.4 + i / n * TAU;
    const tilt = (i % 2 ? 0.5 : -0.5);
    e.position.set(Math.cos(a) * 0.85, Math.sin(a) * 0.35 * tilt + Math.sin(a) * 0.25, Math.sin(a) * 0.6);
  });
  M.shield.visible = !!f.shielding;
  if (f.shielding) { const s = 0.4 + 0.6 * (f.shieldHP / 60); M.shield.scale.setScalar(s); M.shield.material.color.set(PCOLORS[f.slot]); M.shield.material.emissive.set(PCOLORS[f.slot]); }
  M.ice.visible = f.freezeT > 0;
  if (f.reflectOn) { M.shield.visible = true; M.shield.scale.setScalar(1.1); M.shield.material.color.set(0xd0bfff); M.shield.material.emissive.set(0xb197fc); }
  M.marker.visible = fighters.length > 1;
  M.marker.position.y = 2.55 + Math.sin(t * 4) * 0.05;
  if (M.acc) M.acc.rotation.y = f.el.sym === 'H' || f.el.sym === 'Ne' ? t * 1.2 : 0;
}

// ------------------------------------------------------------------ camera
const camPos = new THREE.Vector3(0, 5, 30), camLook = new THREE.Vector3(0, 2, 0);
function updateCamera(snap) {
  let x1 = 1e9, x2 = -1e9, y1 = 1e9, y2 = -1e9, n = 0;
  for (const f of fighters) {
    if (f.out || f.dead) continue;
    const b = stage.blast;
    const x = clamp(f.x, b.l + 6, b.r - 6), y = clamp(f.y, b.b + 4, b.t - 5);
    x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y + 2); n++;
  }
  if (!n) { x1 = -8; x2 = 8; y1 = 0; y2 = 4; }
  x1 = Math.min(x1, -4); x2 = Math.max(x2, 4); y1 = Math.min(y1, 0); y2 = Math.max(y2, 3);
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  const w = (x2 - x1) + 8, h = (y2 - y1) + 6;
  const vf = camera.fov * Math.PI / 180;
  const dist = clamp(Math.max(h / (2 * Math.tan(vf / 2)), w / (2 * Math.tan(vf / 2) * camera.aspect)), 16, 46);
  let tp = new THREE.Vector3(cx * 0.9, cy + 2.2 + dist * 0.06, dist);
  let tl = new THREE.Vector3(cx * 0.9, cy + 0.6, 0);
  if (ultCine) { const c = ultCine.f; tp = new THREE.Vector3(c.x, c.y + 2.2, 10); tl = new THREE.Vector3(c.x, c.y + 1.1, 0); }
  const k = snap ? 1 : 0.07;
  camPos.lerp(tp, k); camLook.lerp(tl, k);
  camera.position.copy(camPos);
  if (shake > 0.01) { camera.position.x += rand(-shake, shake) * 0.4; camera.position.y += rand(-shake, shake) * 0.4; shake *= 0.88; } else shake = 0;
  camera.lookAt(camLook);
}

// ------------------------------------------------------------------ battle flow
let battle = null; // {slots, stocks, stageId, countdown, endT}
const banner = $('#banner');
function showBanner(text, ms) {
  banner.textContent = text;
  banner.classList.remove('hide');
  clearTimeout(showBanner.t);
  if (ms) showBanner.t = setTimeout(() => banner.classList.add('hide'), ms);
}
function clearBattle() {
  fighters.forEach((f) => scene.remove(f.m.root));
  projectiles.forEach((p) => scene.remove(p.mesh));
  hazards.forEach((h) => scene.remove(h.mesh));
  fx.forEach((f) => scene.remove(f.s));
  ultObjs.forEach((u) => scene.remove(u.mesh));
  fighters = []; projectiles = []; hazards = []; fx.length = 0; hitboxes = []; ultObjs = []; ultCine = null;
  menuFighters.forEach((m) => scene.remove(m.root));
  menuFighters = [];
  if (stage) scene.remove(stage.root);
  stage = null;
}
async function startBattle(cfg) {
  // a Start button still held from the menu should not pause the new match
  for (let i = 0; i < 4; i++) padStartPrev['pad' + i] = true;
  clearBattle();
  showScreen(null);
  showBanner('LOADING...', 0);
  gameState = 'loading';
  await partsReady;
  const S = D.STAGES.find((s) => s.id === cfg.stage);
  stage = await buildStage(S);
  scene.add(stage.root);
  scene.background = skyTexture(S.sky[0], S.sky[1]);
  scene.fog = S.kit ? new THREE.Fog(S.fog, 75, 230) : new THREE.Fog(S.fog, 55, 170);
  sun.color.set(S.light);
  hemi.color.set(S.light);
  hemi.groundColor.set(S.fog);
  battle = { cfg, countdown: 200, endT: 0, t: 0 };
  cfg.slots.forEach((sl, i) => {
    if (sl.type === 'off') return;
    const cpu = sl.type === 'cpu';
    const f = new Fighter(i, BY_SYM[sl.el], cpu ? null : new Controller(sl.type), cpu, cfg.stocks);
    fighters.push(f);
  });
  buildHud();
  hud.classList.remove('hide');
  $('#touch').classList.toggle('hide', !(('ontouchstart' in window) && cfg.slots.some((s) => s.type === 'k1')));
  updateCamera(true);
  gameState = 'battle';
  frame = 0;
}
function stepBattle() {
  if (battle.countdown > 0) {
    const c = battle.countdown;
    if (c === 200) { showBanner('3'); SFX.count(); }
    if (c === 150) { showBanner('2'); SFX.count(); }
    if (c === 100) { showBanner('1'); SFX.count(); }
    if (c === 50) { showBanner('GO!', 700); SFX.go(); }
    battle.countdown--;
    if (battle.countdown > 50) { fighters.forEach((f) => { if (f.ctrl) f.ctrl.poll(); }); return; }
  }
  frame++;
  for (const f of fighters) {
    let inp;
    if (f.cpu) { const raw = f.out || f.dead ? blank() : cpuInput(f); if (!f.aiCtrl) f.aiCtrl = new Controller(null); inp = f.aiCtrl.poll(raw); }
    else inp = f.ctrl.poll();
    f.lastInp = inp;
    f.update(inp);
  }
  updateUlts();
  resolveHitboxes();
  updateProjectiles();
  updateHazards();
  // fighters gently push apart when overlapping on the ground
  for (let i = 0; i < fighters.length; i++) for (let j = i + 1; j < fighters.length; j++) {
    const a = fighters[i], b = fighters[j];
    if (!a.alive || !b.alive || a.state === 'respawn' || b.state === 'respawn') continue;
    const dx = b.x - a.x;
    if (Math.abs(dx) < 0.7 && Math.abs(a.y - b.y) < 1) { const p = (0.7 - Math.abs(dx)) * 0.1 * (sgn(dx) || 1); a.x -= p; b.x += p; }
  }
  // game over?
  const left = fighters.filter((f) => !f.out && (f.stocks > 0 || !f.dead));
  if (!battle.endT && (left.length <= 1 && fighters.length > 1 || fighters.length === 1 && fighters[0].out)) {
    battle.endT = 1;
    showBanner('GAME!', 1600);
    SFX.boom();
  }
  if (battle.endT && ++battle.endT > 110) endBattle();
}
function endBattle() {
  if (gameState !== 'battle') return;
  gameState = 'results';
  hud.classList.add('hide');
  $('#touch').classList.add('hide');
  const ranked = fighters.slice().sort((a, b) => (b.out ? 0 : 1) - (a.out ? 0 : 1) || b.stocks - a.stocks || a.damage - b.damage);
  const w = ranked[0];
  const el = w.el;
  const human = battle.cfg.slots.find((sl) => sl.type !== 'cpu' && sl.type !== 'off');
  const after = afterMatch(w);
  const unl = after.got.map(([sym, why]) => { const u = BY_SYM[sym]; return '<div class="unl">' + miniTile(u) + '<div><b>NEW FIGHTER UNLOCKED: ' + u.name + '!</b><br>' + why + '</div></div>'; }).join('');
  if (after.got.length) setTimeout(() => { tone(523, 0.12, 'square', 0.06); setTimeout(() => tone(784, 0.25, 'square', 0.06), 130); }, 300);
  const chal = battle.cfg.challenger ? (isOpen(battle.cfg.challenger) ? '' : '<div class="hint">' + BY_SYM[battle.cfg.challenger].name + ' got away. It will be back!</div>') : '';
  $('#resPanel').innerHTML =
    '<h2>' + (fighters.length > 1 ? el.name + ' wins!' : 'Training over') + '</h2>' +
    '<div class="res">' + miniTile(el, 'tile') + '<div><div style="color:' + PCOLORS[w.slot] + ';font-weight:700">Player ' + (w.slot + 1) + (w.cpu ? ' (CPU)' : '') + '</div>' +
    '<div style="color:#ffd43b">' + el.nick + ' · ' + D.CAT[el.cat].name + '</div>' +
    '<div style="font-size:15px;line-height:1.4;margin-top:6px;color:#d7ddff"><b>Science fact:</b> ' + el.fact + '</div></div></div>' +
    '<table class="st"><tr><th></th><th>Element</th><th>KOs</th><th>Falls</th><th>Damage dealt</th></tr>' +
    ranked.map((f, i) => '<tr><td>' + (i + 1) + '.</td><td style="color:' + PCOLORS[f.slot] + '">P' + (f.slot + 1) + ' ' + f.el.name + '</td><td>' + f.kos + '</td><td>' + f.falls + '</td><td>' + Math.round(f.dealt) + '%</td></tr>').join('') +
    '</table>' + unl + chal + (after.got.length ? '<div class="hint">' + progText() + '</div>' : '') +
    '<div class="row">' + (after.challenger && human ? '<button class="btn" id="btnNext" style="background:linear-gradient(#ff8787,#e03131);color:#fff">Continue ▶</button>' :
      '<button class="btn" id="btnRematch">' + (battle.cfg.challenger && !isOpen(battle.cfg.challenger) ? 'Try Again' : 'Rematch') + '</button><button class="btn alt" id="btnToSelect">Character Select</button>') + '</div>';
  showScreen('results');
  if (after.challenger && human) { $('#btnNext').onclick = () => { SFX.click(); clearBattle(); showChallenger(after.challenger, human); }; return; }
  $('#btnRematch').onclick = () => { SFX.click(); startBattle(battle.cfg); };
  $('#btnToSelect').onclick = () => { SFX.click(); toSelect(); };
}
function togglePause() {
  if (gameState === 'battle') { gameState = 'paused'; showScreen('pause'); }
  else if (gameState === 'paused') { gameState = 'battle'; showScreen(null); }
}

// ------------------------------------------------------------------ unlocks
/* 16 elements are open from the start. The rest open up by playing:
   1. win a match as an element next to a locked one on the table
   2. beat a challenger, who shows up after every few matches
   3. every 15 KOs opens one more */
const PROG_KEY = 'ak_prog';
const prog = { u: ROSTER.filter((e) => e.starter).map((e) => e.sym), matches: 0, kos: 0, nextKo: 15, wins: {}, fresh: [] };
try { const p = JSON.parse(localStorage.getItem(PROG_KEY) || 'null'); if (p && p.u) Object.assign(prog, p); } catch (e) { /* ignore */ }
function saveProg() { try { localStorage.setItem(PROG_KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } }
function isOpen(sym) { return prog.u.indexOf(sym) >= 0; }
function unlock(sym) {
  if (isOpen(sym)) return false;
  prog.u.push(sym); prog.fresh.push(sym);
  saveProg();
  return true;
}
// each locked element's "parent" is a neighbor on the table one step closer to the starting 16
const PARENT = {};
(function () {
  const at = {};
  ROSTER.forEach((e) => { const c = D.cellOf(e.z); at[c[0] + ',' + c[1]] = e.sym; });
  const extra = { Ba: 'La', La: 'Ba', Ra: 'Ac', Ac: 'Ra' };
  const nb = (sym) => {
    const c = D.cellOf(BY_SYM[sym].z);
    const out = [[c[0] - 1, c[1]], [c[0] + 1, c[1]], [c[0], c[1] - 1], [c[0], c[1] + 1]].map((p) => at[p[0] + ',' + p[1]]).filter(Boolean);
    if (extra[sym]) out.push(extra[sym]);
    return out;
  };
  const q = ROSTER.filter((e) => e.starter).map((e) => e.sym);
  const seen = {}; q.forEach((x) => { seen[x] = 1; });
  while (q.length) { const x = q.shift(); nb(x).forEach((n) => { if (!seen[n]) { seen[n] = 1; PARENT[n] = x; q.push(n); } }); }
})();
function lockedList() { return ROSTER.filter((e) => !isOpen(e.sym)).map((e) => e.sym); }
function pickLocked() {
  const all = lockedList();
  if (!all.length) return null;
  const front = all.filter((x) => isOpen(PARENT[x]));
  const pool = front.length ? front : all;
  return pool[Math.floor(Math.random() * pool.length)];
}
function homeStage(el) { return D.STAGES.find((s) => s.el === el.sym) || D.STAGES.find((s) => s.id === el.home) || D.STAGES[0]; }
function progText() { return prog.u.length + ' / ' + ROSTER.length + ' elements unlocked'; }
function unlockHint(sym) {
  const p = BY_SYM[PARENT[sym]];
  return '<b>🔒 How to unlock:</b> win a match as <b>' + p.name + '</b> (its neighbor on the table)' + (isOpen(p.sym) ? '' : ', after you unlock ' + p.name) +
    '. Or beat it when it shows up as a challenger. Every 15 KOs also opens a new element (' + Math.max(0, prog.nextKo - prog.kos) + ' KOs to go).';
}
// what this match opened up, and whether a challenger shows up
function afterMatch(w) {
  const got = [];
  const humans = fighters.filter((f) => !f.cpu);
  if (fighters.length < 2 || !humans.length) return { got, challenger: null };
  const cfg = battle.cfg;
  prog.matches++;
  humans.forEach((f) => { prog.kos += f.kos; });
  if (cfg.challenger) {
    if (!w.cpu && unlock(cfg.challenger)) got.push([cfg.challenger, 'You beat the challenger!']);
  } else if (!w.cpu) {
    prog.wins[w.el.sym] = (prog.wins[w.el.sym] || 0) + 1;
    const kids = lockedList().filter((x) => PARENT[x] === w.el.sym);
    if (kids.length) { unlock(kids[0]); got.push([kids[0], 'You won as ' + w.el.name + ', its neighbor on the table.']); }
  }
  while (prog.kos >= prog.nextKo) {
    const x = pickLocked();
    if (x) { unlock(x); got.push([x, prog.nextKo + ' total KOs!']); }
    prog.nextKo += 15;
  }
  saveProg();
  let challenger = null;
  if (!cfg.challenger && lockedList().length && (prog.matches % 3 === 0 || prog.pending)) challenger = prog.pending && !isOpen(prog.pending) ? prog.pending : pickLocked();
  return { got, challenger };
}
function showChallenger(sym, human) {
  const el = BY_SYM[sym];
  prog.pending = sym; saveProg();
  gameState = 'results';
  $('#chPanel').innerHTML = '<div class="res">' + miniTile(el, 'tile') + '<div><h2 style="margin:0">' + el.name + '</h2><div style="color:#ffd43b">"' + el.nick + '" · ' + D.CAT[el.cat].name + '</div>' +
    '<div style="font-size:15px;line-height:1.4;margin-top:6px;color:#d7ddff">Beat ' + el.name + ' one-on-one to unlock it!</div></div></div>' +
    '<div class="row"><button class="btn" id="btnChFight">FIGHT!</button><button class="btn alt" id="btnChLater">Later</button></div>' +
    '<div class="hint">If you lose or skip, it will come back after a later match.</div>';
  showScreen('challenger');
  tone(220, 0.25, 'sawtooth', 0.08, 2); setTimeout(() => tone(330, 0.4, 'sawtooth', 0.08, 1.5), 260);
  $('#btnChFight').onclick = () => {
    SFX.click();
    const slots = [{ type: human.type, el: human.el }, { type: 'cpu', el: sym }, { type: 'off', el: 'H' }, { type: 'off', el: 'H' }];
    startBattle({ slots, stocks: 2, stage: homeStage(el).id, challenger: sym });
  };
  $('#btnChLater').onclick = () => { SFX.click(); toSelect(); };
}
// teachers: type UNLOCKALL on the title screen to open every element, LOCKALL to start over
(function () {
  let typed = '';
  addEventListener('keydown', (e) => {
    if (gameState !== 'title' || e.key.length !== 1) return;
    typed = (typed + e.key.toUpperCase()).slice(-9);
    if (typed.endsWith('UNLOCKALL')) { prog.u = ROSTER.map((x) => x.sym); prog.fresh = []; saveProg(); updateProgText(); showBanner('ALL UNLOCKED', 1400); }
    else if (typed.endsWith('LOCKALL') && !typed.endsWith('UNLOCKALL')) {
      prog.u = ROSTER.filter((x) => x.starter).map((x) => x.sym); prog.fresh = []; prog.pending = null; saveProg();
      sel.slots.forEach((sl) => { if (!isOpen(sl.el)) sl.el = 'H'; }); saveSel(); updateProgText(); showBanner('RESET', 1200);
    }
  });
})();
function updateProgText() { const t = $('#progTitle'); if (t) t.textContent = progText(); }

// ------------------------------------------------------------------ menus
const SCREENS = ['title', 'help', 'select', 'pause', 'results', 'challenger'];
function showScreen(id) { SCREENS.forEach((s) => $('#' + s).classList.toggle('hide', s !== id)); }
const TYPES = ['k1', 'k2', 'pad0', 'pad1', 'pad2', 'pad3', 'cpu', 'off'];
const TYPE_NAME = { k1: 'Keys 1 (WASD)', k2: 'Keys 2 (Arrows)', pad0: 'Gamepad 1', pad1: 'Gamepad 2', pad2: 'Gamepad 3', pad3: 'Gamepad 4', cpu: 'CPU', off: 'Off' };
const sel = {
  slots: [{ type: 'k1', el: 'H' }, { type: 'cpu', el: 'Fe' }, { type: 'off', el: 'O' }, { type: 'off', el: 'Au' }],
  active: 0, stage: 'random', stocks: 3, hover: null
};
try { const s = JSON.parse(localStorage.getItem('ak_sel') || 'null'); if (s && s.slots) Object.assign(sel, s, { hover: null }); } catch (e) { /* ignore */ }
function saveSel() { try { localStorage.setItem('ak_sel', JSON.stringify({ slots: sel.slots, stage: sel.stage, stocks: sel.stocks, cpu: cpuLevel })); } catch (e) { /* ignore */ } }
try { const s = JSON.parse(localStorage.getItem('ak_sel') || 'null'); if (s && s.cpu != null) cpuLevel = s.cpu; } catch (e) { /* ignore */ }

function buildTable() {
  const t = $('#ptable');
  let html = '';
  for (let z = 1; z <= 118; z++) {
    const [row, col] = D.cellOf(z);
    const sym = D.SYMBOLS[z - 1];
    const cat = D.catOf(z);
    const play = isOpen(sym);
    html += '<div class="cell' + (play ? ' play' : ' locked') + (prog.fresh.indexOf(sym) >= 0 ? ' fresh' : '') + '" data-sym="' + sym + '" style="grid-row:' + row + ';grid-column:' + col + ';background:' + D.CAT[cat].color + '"><i>' + z + '</i>' + sym + '<span class="pick"></span><span class="cur"></span></div>';
  }
  t.innerHTML = html;
  t.querySelectorAll('.cell.locked').forEach((c) => {
    c.onmouseenter = () => { sel.hover = c.dataset.sym; renderInfo(); };
    c.onclick = () => { tone(150, 0.08, 'square', 0.04); sel.hover = c.dataset.sym; renderInfo(); };
  });
  t.querySelectorAll('.cell.play').forEach((c) => {
    c.onmouseenter = () => { sel.hover = c.dataset.sym; renderInfo(); };
    c.onclick = () => {
      SFX.click();
      prog.fresh = prog.fresh.filter((x) => x !== c.dataset.sym); saveProg(); c.classList.remove('fresh');
      const s = sel.slots[sel.active];
      s.el = c.dataset.sym;
      if (s.type === 'off') s.type = 'cpu';
      // next slot that is on
      for (let k = 1; k <= 4; k++) { const n = (sel.active + k) % 4; if (sel.slots[n].type !== 'off') { sel.active = n; break; } }
      sel.hover = c.dataset.sym;
      renderSelect();
    };
  });
}
function bar(label, v) { return '<div class="stat"><span>' + label + '</span><div><b style="width:' + Math.round(clamp(v, 0.05, 1) * 100) + '%"></b></div></div>'; }
function renderInfo() {
  const el = BY_SYM[sel.hover || sel.slots[sel.active].el];
  const st = el.stats;
  const home = homeStage(el);
  const locked = !isOpen(el.sym);
  const eff = (s) => (s.effect ? ' <span style="color:#99e9f2">(' + D.EFFECT_TEXT[s.effect] + ')</span>' : '');
  $('#info').innerHTML = '<div class="big">' + '<div class="tile" style="background:linear-gradient(' + shade(D.CAT[el.cat].color, 1.25) + ',' + shade(D.CAT[el.cat].color, 0.85) + ')"><i>' + el.z + '</i>' + el.sym + '<s>' + el.mass + '</s></div>' +
    '<div><h3>' + el.name + '</h3><div class="nick">"' + el.nick + '"</div><div class="cat">' + D.CAT[el.cat].name + ' · ' + el.val + ' valence electron' + (el.val > 1 ? 's' : '') + '</div></div></div>' +
    '<div class="fact">' + el.fact + '</div>' +
    (locked ? '<div class="lock">' + unlockHint(el.sym) + '</div>' : '') + (locked ? '' :
    bar('Weight', (st.w - 0.5) / 1.1) + bar('Speed', (st.spd - 0.09) / 0.12) + bar('Jumps', st.jumps / 4) + bar('Power', (st.pow - 0.8) / 0.5) +
    '<div class="moves"><b>Special:</b> ' + el.sp.n.name + eff(el.sp.n) + '<br><b>Up + Special:</b> ' + el.sp.u.name + '<br><b>Down + Special:</b> ' + el.sp.d.name + eff(el.sp.d) +
    '<br><b style="color:' + el.ult.color + '">★ Ultimate:</b> ' + el.ult.name + ' <span style="color:#99e9f2">(' + el.ult.desc + ')</span>' +
    '<br><b>' + (home.el === el.sym ? 'Home stage' : 'Plays at') + ':</b> ' + home.name + '</div>');
}
function renderSelect() {
  $('#progSel').textContent = '· ' + progText();
  sel.slots.forEach((s) => { if (!isOpen(s.el)) s.el = 'H'; });
  // picks on the table
  document.querySelectorAll('#ptable .pick').forEach((p) => { p.innerHTML = ''; });
  sel.slots.forEach((s, i) => {
    if (s.type === 'off') return;
    const c = document.querySelector('#ptable .cell[data-sym="' + s.el + '"] .pick');
    if (c) c.innerHTML += '<b style="background:' + PCOLORS[i] + '">' + (i + 1) + '</b>';
  });
  $('#slots').innerHTML = sel.slots.map((s, i) => {
    const el = BY_SYM[s.el];
    return '<div class="slot' + (i === sel.active ? ' active' : '') + (s.type === 'off' ? ' off' : '') + '" data-i="' + i + '" style="border-color:' + (i === sel.active ? '#fff' : PCOLORS[i]) + '">' +
      '<div class="ptag" style="color:' + PCOLORS[i] + '">P' + (i + 1) + '</div>' + miniTile(el) + '<div class="nm">' + (s.type === 'off' ? '-' : el.name) + '</div>' +
      '<button class="type" data-i="' + i + '">' + TYPE_NAME[s.type] + ' ▾</button></div>';
  }).join('');
  document.querySelectorAll('.slot').forEach((d) => { d.onclick = () => { sel.active = +d.dataset.i; SFX.click(); renderSelect(); }; });
  document.querySelectorAll('.slot .type').forEach((b) => {
    b.onclick = (e) => {
      e.stopPropagation(); SFX.click();
      const s = sel.slots[+b.dataset.i];
      s.type = TYPES[(TYPES.indexOf(s.type) + 1) % TYPES.length];
      sel.active = +b.dataset.i;
      renderSelect();
    };
  });
  const stOpts = [['random', 'Random']].concat(D.STAGES.map((s) => [s.id, s.name + (s.el ? ' (' + s.el + ')' : '')]));
  $('#optStage').innerHTML = '<select id="stageSel" style="font:inherit;background:#0b1026;color:#fff;border-radius:8px;padding:4px">' +
    stOpts.map((o) => '<option value="' + o[0] + '"' + (sel.stage === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>';
  $('#stageSel').onchange = (e) => { sel.stage = e.target.value; saveSel(); };
  $('#optStock').innerHTML = [1, 2, 3, 4, 5].map((n) => '<button class="' + (sel.stocks === n ? 'on' : '') + '" data-n="' + n + '">' + n + '</button>').join('');
  $('#optStock').querySelectorAll('button').forEach((b) => { b.onclick = () => { sel.stocks = +b.dataset.n; SFX.click(); renderSelect(); }; });
  $('#optCpu').innerHTML = CPU_LEVELS.map((l, i) => '<button class="' + (cpuLevel === i ? 'on' : '') + '" data-n="' + i + '">' + l.name + '</button>').join('');
  $('#optCpu').querySelectorAll('button').forEach((b) => { b.onclick = () => { cpuLevel = +b.dataset.n; SFX.click(); renderSelect(); }; });
  renderInfo();
  saveSel();
}
function toSelect() {
  clearBattle();
  buildTable();
  kbUsed = false;
  gameState = 'select';
  showScreen('select');
  renderSelect();
  setMenuScene();
  renderCursors();
}
function fight() {
  const on = sel.slots.filter((s) => s.type !== 'off');
  if (on.length < 1) { alert('Turn on at least one player.'); return; }
  SFX.click();
  let stageId = sel.stage;
  if (stageId === 'random') {
    // usually a home stage of one of the fighters
    const homes = on.map((s) => homeStage(BY_SYM[s.el]));
    stageId = (Math.random() < 0.7 && homes.length ? homes[Math.floor(Math.random() * homes.length)] : D.STAGES[Math.floor(Math.random() * D.STAGES.length)]).id;
  }
  startBattle({ slots: sel.slots.map((s) => Object.assign({}, s)), stocks: sel.stocks, stage: stageId });
}

// ------------------------------------------------------------------ controllers on the menus
/* Each gamepad gets its own cursor on the periodic table. A = join / pick, B = let go / back,
   Y = random element, LB/RB = stage, Start = FIGHT!. On the other screens A and B press the buttons. */
const padMenu = {}; // pad index -> {prev buttons, held direction, repeat timer, cursor element}
function moveCursor(sym, dx, dy) {
  const [r0, c0] = D.cellOf(BY_SYM[sym].z);
  // the closest cell that way, preferring one in the same row or column
  let best = null, bd = 1e9;
  ROSTER.forEach((e) => {
    const [r, c] = D.cellOf(e.z);
    const ddx = c - c0, ddy = r - r0;
    if (dx && Math.sign(ddx) !== dx) return;
    if (dy && Math.sign(ddy) !== dy) return;
    const along = dx ? Math.abs(ddx) : Math.abs(ddy);
    const side = dx ? Math.abs(ddy) : Math.abs(ddx);
    const d = along + side * 3;
    if (d < bd) { bd = d; best = e.sym; }
  });
  return best || sym;
}
function padSlot(i) { return sel.slots.findIndex((s) => s.type === 'pad' + i); }
function renderCursors() {
  document.querySelectorAll('#ptable .cur').forEach((c) => { c.innerHTML = ''; c.parentNode.classList.remove('hasCur'); });
  if (gameState !== 'select') return;
  let k = 0;
  for (const i in padMenu) {
    const pm = padMenu[i];
    if (!pm.cur) continue;
    const si = padSlot(i);
    const color = si >= 0 ? PCOLORS[si] : '#ffffff';
    const c = document.querySelector('#ptable .cell[data-sym="' + pm.cur + '"] .cur');
    if (c) c.parentNode.classList.add('hasCur');
    if (c) c.innerHTML += '<em style="border-color:' + color + ';inset:' + (-3 - k * 3) + 'px"></em>';
    k++;
  }
}
function pressBtn(id) { const b = $('#' + id); if (b && !b.closest('.hide')) b.click(); }
function padSelect(i, pm, ev) {
  let si = padSlot(i);
  if (!pm.cur) pm.cur = sel.slots[Math.max(0, si)].el;
  if (si < 0 && (ev.a || ev.start)) {
    // join: take Player 1 if nobody used the keyboard, else the first CPU or empty spot
    si = sel.slots[0].type.startsWith('k') && !kbUsed ? 0 : sel.slots.findIndex((s, k) => k > 0 && (s.type === 'cpu' || s.type === 'off'));
    if (si < 0) return;
    pm.was = sel.slots[si].type;
    sel.slots[si].type = 'pad' + i;
    sel.active = si;
    pm.cur = sel.slots[si].el;
    SFX.click(); renderSelect(); renderCursors();
    return;
  }
  if (ev.dx || ev.dy) {
    pm.cur = moveCursor(pm.cur, ev.dx, ev.dy);
    sel.hover = pm.cur; renderInfo(); renderCursors();
    tone(880, 0.03, 'square', 0.02);
  }
  if (si >= 0 && ev.a) {
    if (!isOpen(pm.cur)) { tone(150, 0.08, 'square', 0.04); sel.hover = pm.cur; renderInfo(); return; }
    SFX.click();
    sel.slots[si].el = pm.cur;
    prog.fresh = prog.fresh.filter((x) => x !== pm.cur); saveProg();
    const fc = document.querySelector('#ptable .cell[data-sym="' + pm.cur + '"]'); if (fc) fc.classList.remove('fresh');
    sel.active = si; sel.hover = pm.cur;
    renderSelect(); renderCursors();
  }
  if (si >= 0 && ev.y) {
    SFX.click();
    sel.slots[si].el = prog.u[Math.floor(Math.random() * prog.u.length)];
    pm.cur = sel.slots[si].el; sel.hover = pm.cur;
    renderSelect(); renderCursors();
  }
  if (ev.lb || ev.rb) {
    const ids = ['random'].concat(D.STAGES.map((st) => st.id));
    sel.stage = ids[(ids.indexOf(sel.stage) + (ev.rb ? 1 : ids.length - 1)) % ids.length];
    SFX.click(); renderSelect(); renderCursors();
  }
  if (ev.start && si >= 0) { fight(); return; }
  if (ev.b) {
    // first B lets go of the controller's spot, a second B goes back to the title
    if (si >= 0) { sel.slots[si].type = pm.was || (si === 0 ? 'k1' : 'off'); pm.was = null; SFX.click(); renderSelect(); renderCursors(); }
    else pressBtn('btnBack');
  }
}
function pollMenuPads() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (let i = 0; i < pads.length; i++) {
    const gp = pads[i];
    if (!gp) continue;
    const pm = padMenu[i] || (padMenu[i] = { prev: {}, hold: '', t: 0, cur: null });
    const b = (k) => !!(gp.buttons[k] && gp.buttons[k].pressed);
    const now = { a: b(0), b: b(1), y: b(3), lb: b(4), rb: b(5), start: b(9) };
    const ev = {};
    for (const k in now) ev[k] = now[k] && !pm.prev[k];
    pm.prev = now;
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    const dir = (ax < -0.5 || b(14)) ? 'l' : (ax > 0.5 || b(15)) ? 'r' : (ay < -0.5 || b(12)) ? 'u' : (ay > 0.5 || b(13)) ? 'd' : '';
    ev.dx = 0; ev.dy = 0;
    if (dir && (dir !== pm.hold || --pm.t <= 0)) {
      pm.t = dir !== pm.hold ? 16 : 6;   // move once, then repeat while held
      ev.dx = dir === 'l' ? -1 : dir === 'r' ? 1 : 0;
      ev.dy = dir === 'u' ? -1 : dir === 'd' ? 1 : 0;
    }
    pm.hold = dir;
    if (gameState === 'battle' || gameState === 'loading') continue;
    if (!(ev.a || ev.b || ev.y || ev.lb || ev.rb || ev.start || ev.dx || ev.dy)) continue;
    ac();
    if (gameState === 'title') { if (ev.a || ev.start) pressBtn('btnPlay'); else if (ev.y) pressBtn('btnHelp'); }
    else if (gameState === 'help') { if (ev.a || ev.b) pressBtn('btnHelpBack'); }
    else if (gameState === 'select') padSelect(i, pm, ev);
    else if (gameState === 'paused') { if (ev.a || ev.start) pressBtn('btnResume'); else if (ev.b) pressBtn('btnQuit'); }
    else if (gameState === 'results') {
      if (!$('#challenger').classList.contains('hide')) { if (ev.a || ev.start) pressBtn('btnChFight'); else if (ev.b) pressBtn('btnChLater'); }
      else if (ev.a || ev.start) { if ($('#btnNext')) pressBtn('btnNext'); else pressBtn('btnRematch'); }
      else if (ev.b) pressBtn('btnToSelect');
    }
  }
}

// a slowly turning display on the menus
async function setMenuScene() {
  await partsReady;
  if (gameState !== 'title' && gameState !== 'select' && gameState !== 'help') return;
  if (!stage || stage.S.id !== 'peaks') {
    clearBattle();
    const S = D.STAGES.find((s) => s.id === 'peaks');
    stage = await buildStage(S);
    if (gameState === 'battle' || gameState === 'loading') return;
    scene.add(stage.root);
    scene.background = skyTexture(S.sky[0], S.sky[1]);
    scene.fog = S.kit ? new THREE.Fog(S.fog, 75, 230) : new THREE.Fog(S.fog, 55, 170);
    sun.color.set(S.light); hemi.color.set(S.light);
  }
  menuFighters.forEach((m) => scene.remove(m.root));
  menuFighters = [];
  const lineup = setMenuScene.lineup || ['H', 'Au', 'Ne', 'Fe', 'Cl', 'Hg', 'U'];
  lineup.forEach((s, i) => {
    const m = buildFighterModel(BY_SYM[s]);
    m.root.position.set((i - (lineup.length - 1) / 2) * (lineup.length > 8 ? 1.0 : 2.1), 0, 0);
    m.sym = s;
    m.marker.visible = false;
    scene.add(m.root);
    menuFighters.push(m);
  });
}

$('#btnPlay').onclick = () => { ac(); SFX.click(); toSelect(); };
$('#btnHelp').onclick = () => { ac(); SFX.click(); gameState = 'help'; showScreen('help'); };
$('#btnHelpBack').onclick = () => { SFX.click(); gameState = 'title'; showScreen('title'); };
$('#btnBack').onclick = () => { SFX.click(); gameState = 'title'; updateProgText(); showScreen('title'); };
$('#btnFight').onclick = fight;
$('#btnRandom').onclick = () => {
  SFX.click();
  sel.slots.forEach((s) => { if (s.type !== 'off') s.el = prog.u[Math.floor(Math.random() * prog.u.length)]; });
  renderSelect();
};
$('#btnResume').onclick = () => togglePause();
$('#btnQuit').onclick = () => { SFX.click(); toSelect(); };
buildTable();
updateProgText();

// touch controls (Keys 1 player)
(function setupTouch() {
  const pad = $('#tpad'), knob = pad.querySelector('b');
  let pid = null;
  const setDir = (e) => {
    const r = pad.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
    touch.l = dx < -0.35; touch.r = dx > 0.35; touch.u = dy < -0.5; touch.d = dy > 0.5;
    knob.style.transform = 'translate(' + clamp(dx, -1, 1) * 40 + 'px,' + clamp(dy, -1, 1) * 40 + 'px)';
  };
  pad.addEventListener('pointerdown', (e) => { pid = e.pointerId; pad.setPointerCapture(pid); setDir(e); });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === pid) setDir(e); });
  const up = () => { pid = null; touch.l = touch.r = touch.u = touch.d = false; knob.style.transform = ''; };
  pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  document.querySelectorAll('#touch .tb').forEach((b) => {
    const k = b.dataset.k;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); touch[k] = true; b.classList.add('on'); });
    const off = () => { touch[k] = false; b.classList.remove('on'); };
    b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
  });
})();

// ------------------------------------------------------------------ main loop
let last = performance.now(), acc = 0;
const STEP = 1000 / 60;
function loop(now) {
  requestAnimationFrame(loop);
  pollMenuPads();
  let dt = now - last; last = now;
  if (dt > 250) dt = 250;
  const t = now / 1000;
  if (gameState === 'battle') {
    acc += window.AK && window.AK.hold ? 0 : dt;
    let steps = 0;
    while (gameState === 'battle' && acc >= STEP && steps < 5) { stepBattle(); updateStage(1 / 60); updateFx(); acc -= STEP; steps++; }
    if (gameState === 'battle' || gameState === 'results') { fighters.forEach((f) => animateFighter(f, t)); updateHud(); updateCamera(false); }
  } else if (gameState === 'title' || gameState === 'select' || gameState === 'help') {
    updateStage(dt / 1000);
    menuFighters.forEach((m, i) => {
      m.turn.rotation.y = Math.sin(t * 0.6 + i) * 0.6;
      m.body.position.y = m.hipY + Math.abs(Math.sin(t * 2.2 + i)) * 0.08;
      m.arms[0].rotation.x = Math.sin(t * 2.2 + i) * 0.5; m.arms[1].rotation.x = -Math.sin(t * 2.2 + i) * 0.5;
      m.electrons.forEach((e, k) => { const a = t * 2.4 + k / m.electrons.length * TAU; e.position.set(Math.cos(a) * 0.85, Math.sin(a) * 0.3, Math.sin(a) * 0.6); });
      if (Math.random() < 0.5) aura({ m, x: m.root.position.x, y: 0, vx: 0, vy: 0, face: 1, slot: i });
    });
    frame++;
    updateFx();
    const a = t * 0.08;
    const co = window.AK && window.AK.cam;
    if (co) { camera.position.set(co[0], co[1], co[2]); camera.lookAt(co[3], co[4], co[5]); }
    else { camera.position.set(Math.sin(a) * 6, 4.5, 17 + Math.cos(a) * 2); camera.lookAt(0, 1.6, 0); }
  } else if (gameState === 'paused' || gameState === 'results') {
    updateFx();
  }
  renderer.render(scene, camera);
}
showScreen('title');
setMenuScene();
requestAnimationFrame(loop);

// for testing in the browser console
window.AK = { cam: null, get info() { return renderer.info.render; }, ultLen: { op: ULT_OP_LEN, fin: ULT_FIN_LEN }, hold: false, snap() { fighters.forEach((f) => animateFighter(f, performance.now() / 1000)); updateHud(); updateCamera(true); }, get prog() { return prog; }, afterMatch, get fighters() { return fighters; }, get stage() { return stage; }, startBattle, sel, get state() { return gameState; },
  preview(list) { setMenuScene.lineup = list; return setMenuScene(); },
  step(n) { for (let i = 0; i < n && gameState === 'battle'; i++) { stepBattle(); updateStage(1 / 60); updateFx(); } } };
})();

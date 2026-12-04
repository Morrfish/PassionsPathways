/* Elephantman Destroys the World: game engine. */
(function () {
'use strict';
const T = THREE, M = EM_MODELS, D = EM_DATA, W = EM_WORLD;
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ================= save ================= */
const SAVE_KEY = 'elephantman_dtw_v1';
function freshSave() { return { cash: 0, unlocked: 0, upg: {}, total: 0, bonus: {} }; }
let save = freshSave();
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && typeof s === 'object') save = Object.assign(freshSave(), s); } catch (e) { /* storage unavailable */ }
if (!save.bonus || typeof save.bonus !== 'object') save.bonus = {};
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } }
const up = id => save.upg[id] || 0;

/* ================= renderer / scene ================= */
const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputEncoding = T.sRGBEncoding;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
$('game').appendChild(renderer.domElement);
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(62, innerWidth / innerHeight, 0.5, 2000);
const bars = $('bars'), bctx = bars.getContext('2d');
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  bars.width = innerWidth; bars.height = innerHeight;
}
addEventListener('resize', resize); resize();

/* ================= audio ================= */
const AU = { ctx: null, master: null, muted: false, music: null };
function audioInit() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  try {
    AU.ctx = new (window.AudioContext || window.webkitAudioContext)();
    AU.master = AU.ctx.createGain(); AU.master.gain.value = 0.55; AU.master.connect(AU.ctx.destination);
    const len = AU.ctx.sampleRate * 1.5, buf = AU.ctx.createBuffer(1, len, AU.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    AU.noise = buf;
    startMusic();
  } catch (e) { AU.ctx = null; }
}
function noiseHit(dur, freq, vol, q, type) {
  if (!AU.ctx || AU.muted) return;
  const c = AU.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = AU.noise; f.type = type || 'lowpass'; f.frequency.value = freq; f.Q.value = q || 1;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(AU.master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
function tone(f0, f1, dur, vol, type) {
  if (!AU.ctx || AU.muted) return;
  const c = AU.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(AU.master); o.start(t); o.stop(t + dur + 0.05);
}
const SFX = {
  punch() { tone(180, 50, 0.18, 0.5, 'sine'); noiseHit(0.12, 1200, 0.35); },
  crash() { noiseHit(1.4, 500, 0.7); tone(90, 30, 1.0, 0.5, 'sine'); },
  boom() { noiseHit(0.9, 900, 0.6); tone(120, 30, 0.7, 0.6, 'sine'); },
  shot() { noiseHit(0.06, 3000, 0.08, 1, 'bandpass'); },
  pick() { tone(700, 1400, 0.12, 0.15, 'triangle'); },
  hurt() { tone(220, 110, 0.15, 0.15, 'square'); },
  roar() {
    if (!AU.ctx || AU.muted) return;
    const c = AU.ctx, t = c.currentTime;
    [1, 1.5, 2.02].forEach((m, i) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(260 * m, t); o.frequency.linearRampToValueAtTime(420 * m, t + 0.25); o.frequency.linearRampToValueAtTime(300 * m, t + 1.1);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18 / (i + 1), t + 0.08); g.gain.exponentialRampToValueAtTime(0.001, t + 1.3);
      o.connect(g); g.connect(AU.master); o.start(t); o.stop(t + 1.4);
    });
    noiseHit(1.0, 600, 0.3, 2, 'bandpass');
  },
  stomp() { tone(70, 25, 0.8, 0.8, 'sine'); noiseHit(0.6, 300, 0.6); },
  jump() { tone(140, 260, 0.2, 0.12, 'triangle'); },
  rage() { tone(60, 400, 1.2, 0.4, 'sawtooth'); noiseHit(1.2, 800, 0.4); },
  scream() {
    if (!AU.ctx || AU.muted || AU.ctx.currentTime - (SFX.lastScream || 0) < 0.5) return;
    SFX.lastScream = AU.ctx.currentTime;
    const c = AU.ctx, t = c.currentTime, o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), g = c.createGain();
    const f = rand(700, 1100); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.3, t + 0.15); o.frequency.linearRampToValueAtTime(f * 0.8, t + 0.5);
    lfo.frequency.value = 14; lg.gain.value = 40; lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    o.connect(g); g.connect(AU.master); o.start(t); lfo.start(t); o.stop(t + 0.6); lfo.stop(t + 0.6);
  }
};
/* simple drum + bass loop */
function startMusic() {
  if (!AU.ctx) return;
  const c = AU.ctx; const bpm = 128, step = 60 / bpm / 2; let n = 0, next = c.currentTime + 0.1;
  const bassLine = [0, 0, 12, 0, 3, 3, 15, 3, 5, 5, 17, 5, 3, 3, 15, 2];
  AU.music = setInterval(() => {
    if (!AU.ctx || AU.muted || state !== 'play') { next = c.currentTime + 0.1; return; }
    while (next < c.currentTime + 0.25) {
      const k = n % 16, t = next, root = 41.2 * Math.pow(2, (LV ? LV.idx % 3 : 0) / 12);
      if (k % 4 === 0) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15); g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(g); g.connect(AU.master); o.start(t); o.stop(t + 0.25); }
      if (k % 8 === 4) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = AU.noise; f.type = 'highpass'; f.frequency.value = 1500; g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15); s.connect(f); f.connect(g); g.connect(AU.master); s.start(t, Math.random()); s.stop(t + 0.2); }
      { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = AU.noise; f.type = 'highpass'; f.frequency.value = 7000; g.gain.setValueAtTime(0.03, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.04); s.connect(f); f.connect(g); g.connect(AU.master); s.start(t, Math.random()); s.stop(t + 0.06); }
      { const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = root * Math.pow(2, bassLine[k] / 12); f.type = 'lowpass'; f.frequency.value = 500; g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + step * 0.9); o.connect(f); f.connect(g); g.connect(AU.master); o.start(t); o.stop(t + step); }
      next += step; n++;
    }
  }, 60);
}

/* ================= input ================= */
const keys = {}; let pressed = new Set();
const KEYMAP = { KeyJ: 'punch', Space: 'jump', KeyE: 'grab', KeyK: 'grab', KeyF: 'fists', KeyL: 'fists', ShiftLeft: 'charge', ShiftRight: 'charge', KeyR: 'roar', KeyQ: 'rage', KeyP: 'pause', Escape: 'pause', KeyM: 'mute' };
const held = {};
addEventListener('keydown', e => {
  audioInit();
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  if (keys[e.code]) return;
  keys[e.code] = true;
  const a = KEYMAP[e.code]; if (a) { pressed.add(a); held[a] = (held[a] || 0) + 1; }
});
addEventListener('keyup', e => {
  keys[e.code] = false;
  const a = KEYMAP[e.code]; if (a) held[a] = Math.max(0, (held[a] || 0) - 1);
});
addEventListener('blur', () => { for (const k in keys) keys[k] = false; for (const k in held) held[k] = 0; });
let mouseDown = false, dragging = false, locked = false;
const canvas = renderer.domElement;
canvas.addEventListener('mousedown', e => {
  audioInit();
  if (state !== 'play') return;
  if (e.button === 0) {
    if (!locked) { try { const p = canvas.requestPointerLock && canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (err) { /* not allowed */ } }
    mouseDown = true; pressed.add('punch');
  }
  if (e.button === 2) dragging = true;
});
addEventListener('mouseup', e => { if (e.button === 0) mouseDown = false; if (e.button === 2) dragging = false; });
canvas.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', e => {
  if (state !== 'play') return;
  if (locked || dragging) { cam.yaw -= e.movementX * 0.0032; cam.pitch = clamp(cam.pitch + e.movementY * 0.0026, 0.05, 1.2); }
});
document.addEventListener('pointerlockchange', () => {
  const was = locked; locked = document.pointerLockElement === canvas;
  if (was && !locked && state === 'play') pauseGame();
});
/* gamepad */
const GP = { prev: [], active: false, mx: 0, mz: 0, lx: 0, ly: 0, charge: false, rt: false, punch: false, jump: false };
const PADMAP = { 0: 'jump', 1: 'grab', 2: 'punch', 3: 'fists', 4: 'roar', 5: 'charge', 9: 'pause' };
let menuNavCd = 0;
function pollPad(dt) {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  let p = null; for (const q of pads) if (q && q.connected) { p = q; break; }
  GP.mx = GP.mz = GP.lx = GP.ly = 0; GP.charge = GP.punch = GP.jump = false;
  if (!p) return;
  const dz = v => (Math.abs(v) < 0.18 ? 0 : v);
  const b = p.buttons.map(x => x.pressed || x.value > 0.5);
  if (b.some(Boolean)) { GP.active = true; audioInit(); }
  GP.mx = dz(p.axes[0] || 0); GP.mz = dz(p.axes[1] || 0); GP.lx = dz(p.axes[2] || 0); GP.ly = dz(p.axes[3] || 0);
  if (state === 'play') {
    for (const i in PADMAP) if (b[i] && !GP.prev[i]) pressed.add(PADMAP[i]);
    if (b[7] && !GP.prev[7]) pressed.add('rage');
    GP.charge = b[5]; GP.punch = b[2]; GP.jump = b[0];
  } else {
    // menu navigation: D-pad / stick move focus, A clicks, B goes back
    menuNavCd -= dt;
    const dir = (b[13] || b[15] || GP.mz > 0.5 || GP.mx > 0.5) ? 1 : (b[12] || b[14] || GP.mz < -0.5 || GP.mx < -0.5) ? -1 : 0;
    if (dir && menuNavCd <= 0) { menuNavCd = 0.22; moveFocus(dir); }
    if (!dir) menuNavCd = 0;
    if (b[0] && !GP.prev[0]) { const a = document.activeElement; if (a && a.tagName === 'BUTTON' && !a.disabled) a.click(); else moveFocus(0); }
    if (b[1] && !GP.prev[1]) { const bk = visibleScreen() && visibleScreen().querySelector('[data-back]'); if (bk) bk.click(); else if (state === 'paused') resumeGame(); }
    if (b[9] && !GP.prev[9] && state === 'paused') resumeGame();
  }
  GP.prev = b;
}
function visibleScreen() { return [...document.querySelectorAll('.screen')].find(s => !s.classList.contains('hide')); }
function moveFocus(dir) {
  const s = visibleScreen(); if (!s) return;
  const list = [...s.querySelectorAll('button:not([disabled])')]; if (!list.length) return;
  let i = list.indexOf(document.activeElement);
  i = i < 0 ? 0 : (i + dir + list.length) % list.length;
  list[i].focus();
}

/* ================= shared textures ================= */
function softTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(c);
}
const SOFT = softTex();
function windowTex(wall, lit, night, emissive) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  g.fillStyle = emissive ? '#000' : hex(wall); g.fillRect(0, 0, 128, 128);
  if (!emissive) { g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < 128; y += 32) g.fillRect(0, y + 28, 128, 4); }
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const on = Math.random() < (night ? 0.55 : 0.25);
    if (emissive) g.fillStyle = on ? hex(lit) : '#000';
    else g.fillStyle = on ? hex(lit) : (night ? '#141820' : '#2a3a4a');
    g.fillRect(x * 32 + 7, y * 32 + 6, 18, 20);
    if (!emissive && !on) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x * 32 + 8, y * 32 + 7, 6, 18); }
  }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (!emissive) t.encoding = T.sRGBEncoding;
  return t;
}
function signTex(text, bg, fg) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 256, 96);
  g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(6, 6, 244, 84);
  g.fillStyle = fg; g.font = 'bold 44px Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 50);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
}

/* ================= FX pools ================= */
const FX = { debris: [], puffs: [], rings: [], lights: [], di: 0, pi: 0, ri: 0, li: 0 };
(function initFX() {
  const bg = new T.BoxGeometry(1, 1, 1);
  const cols = [0x8a8a8a, 0x6a5a4a, 0xb0a890, 0x4a4a4a, 0xc84a2a];
  for (let i = 0; i < 260; i++) {
    const m = new T.Mesh(bg, M.mat(cols[i % cols.length], { roughness: 0.9 }));
    m.visible = false; m.castShadow = true; scene.add(m);
    FX.debris.push({ m, v: new T.Vector3(), r: new T.Vector3(), life: 0 });
  }
  for (let i = 0; i < 320; i++) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: SOFT, transparent: true, depthWrite: false, color: 0xffffff }));
    s.visible = false; scene.add(s);
    FX.puffs.push({ s, v: new T.Vector3(), life: 0, max: 1, g0: 1, g1: 2, a: 1, add: false });
  }
  for (let i = 0; i < 8; i++) {
    const r = new T.Mesh(new T.RingGeometry(0.85, 1, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: T.DoubleSide, depthWrite: false }));
    r.rotation.x = -Math.PI / 2; r.visible = false; scene.add(r);
    FX.rings.push({ m: r, life: 0, max: 1, size: 10 });
  }
  for (let i = 0; i < 4; i++) { const l = new T.PointLight(0xffa040, 0, 60, 2); scene.add(l); FX.lights.push(l); }
})();
function debris(pos, n, spread, power, size) {
  for (let i = 0; i < n; i++) {
    const d = FX.debris[FX.di++ % FX.debris.length];
    d.m.visible = true; d.life = rand(1.5, 3);
    d.m.position.set(pos.x + rand(-spread, spread), pos.y + rand(-spread * 0.5, spread * 0.5), pos.z + rand(-spread, spread));
    const s = (size || 1) * rand(0.3, 1.4); d.m.scale.set(s, s * rand(0.4, 1), s);
    d.v.set(rand(-1, 1) * power, rand(0.4, 1.3) * power, rand(-1, 1) * power);
    d.r.set(rand(-6, 6), rand(-6, 6), rand(-6, 6));
  }
}
function puff(pos, color, size, life, vel, add, rise) {
  const p = FX.puffs[FX.pi++ % FX.puffs.length];
  p.s.visible = true; p.life = p.max = life; p.g0 = size; p.g1 = size * 2.4;
  p.s.position.copy(pos); p.v.copy(vel || new T.Vector3(rand(-2, 2), rise == null ? rand(1, 4) : rise, rand(-2, 2)));
  p.s.material.color.setHex(color); p.s.material.blending = add ? T.AdditiveBlending : T.NormalBlending;
  p.a = add ? 1 : 0.75; p.s.material.opacity = p.a; p.s.scale.setScalar(size);
}
function ring(pos, size, color, life) {
  const r = FX.rings[FX.ri++ % FX.rings.length];
  r.m.visible = true; r.life = r.max = life || 0.6; r.size = size; r.m.position.set(pos.x, 0.4, pos.z);
  r.m.material.color.setHex(color || 0xffffff);
}
function flash(pos, intensity, color) {
  const l = FX.lights[FX.li++ % FX.lights.length];
  l.position.copy(pos); l.position.y += 4; l.intensity = intensity; l.color.setHex(color || 0xffa040);
}
function updateFX(dt) {
  for (const d of FX.debris) {
    if (d.life <= 0) continue;
    d.life -= dt; d.v.y -= 40 * dt;
    d.m.position.addScaledVector(d.v, dt);
    if (d.m.position.y < 0.3) { d.m.position.y = 0.3; d.v.y *= -0.3; d.v.x *= 0.6; d.v.z *= 0.6; d.r.multiplyScalar(0.6); }
    d.m.rotation.x += d.r.x * dt; d.m.rotation.y += d.r.y * dt; d.m.rotation.z += d.r.z * dt;
    if (d.life <= 0) d.m.visible = false;
  }
  for (const p of FX.puffs) {
    if (p.life <= 0) continue;
    p.life -= dt; const k = 1 - p.life / p.max;
    p.s.position.addScaledVector(p.v, dt); p.v.multiplyScalar(1 - 1.5 * dt);
    p.s.scale.setScalar(lerp(p.g0, p.g1, k)); p.s.material.opacity = p.a * (1 - k);
    if (p.life <= 0) p.s.visible = false;
  }
  for (const r of FX.rings) {
    if (r.life <= 0) continue;
    r.life -= dt; const k = 1 - r.life / r.max;
    r.m.scale.setScalar(1 + k * r.size); r.m.material.opacity = 1 - k;
    if (r.life <= 0) r.m.visible = false;
  }
  for (const l of FX.lights) if (l.intensity > 0) l.intensity = Math.max(0, l.intensity - dt * 12);
}
function explosionFX(pos, scale) {
  const s = scale || 1;
  for (let i = 0; i < 10 * s; i++) puff(new T.Vector3(pos.x + rand(-1, 1) * s, pos.y + rand(0, 2) * s, pos.z + rand(-1, 1) * s), [0xffd040, 0xff7a20, 0xff4010][i % 3], rand(2, 4) * s, rand(0.3, 0.7), new T.Vector3(rand(-6, 6), rand(2, 9), rand(-6, 6)), true);
  for (let i = 0; i < 8 * s; i++) puff(new T.Vector3(pos.x + rand(-2, 2) * s, pos.y + rand(0, 3) * s, pos.z + rand(-2, 2) * s), 0x3a3a3a, rand(3, 5) * s, rand(1.2, 2.2), null, false, rand(2, 6));
  debris(pos, 8 * s, 1, 14, 0.6 * s);
  flash(pos, 8 * s);
}

/* ================= world state ================= */
let LV = null;                 // current level runtime
let levelRoot = null;
let state = 'loading';
const player = {};
const cam = { yaw: Math.PI, pitch: 0.38, dist: 24, shake: 0 };
const ROAD = 12;

function clearLevel() {
  if (levelRoot) {
    scene.remove(levelRoot);
    levelRoot.traverse(o => { if (o.isMesh && o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
  }
  levelRoot = new T.Group(); scene.add(levelRoot);
  for (const d of FX.debris) { d.life = 0; d.m.visible = false; }
  for (const p of FX.puffs) { p.life = 0; p.s.visible = false; }
}

function buildLevel(idx) {
  clearLevel();
  const L = D.LEVELS[idx];
  const N = L.grid, B = L.block, S = (N * B) / 2;
  LV = { idx, L, S, N, B, buildings: [], props: [], enemies: [], shots: [], pickups: [], time: 0, destroyed: 0, kills: 0, earned: 0, heat: 0, spawnT: 4, boss: null, bossSpawned: false, done: false, combo: 0, comboT: 0, smokeT: 0, hurtTaken: 0, targets: 0, targetsLeft: 0, civs: [], bonusDone: [false, false, false], stats: { scared: 0, topples: 0, maxCombo: 0, fistHits: 0, throwHits: 0, roarBest: 0, poundHits: 0, landmark: 0 } };
  scene.fog = new T.Fog(L.fog, 160, 720);
  LV.skyMat = W.skyMaterial(L.sky[0], L.sky[1], new T.Vector3(L.sun[0], L.sun[1], L.sun[2]), L.night, L.night ? new T.Color(L.fog).multiplyScalar(1.6) : new T.Color(0xfff4ea).lerp(new T.Color(L.sky[1]), 0.35));
  levelRoot.add(new T.Mesh(new T.SphereGeometry(1200, 32, 16), LV.skyMat));
  if (L.night) {
    const pts = []; for (let i = 0; i < 900; i++) { const th = Math.random() * 6.283, ph = Math.random() * 1.3; pts.push(Math.cos(th) * Math.sin(ph) * 1100, Math.cos(ph) * 1100, Math.sin(th) * Math.sin(ph) * 1100); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    levelRoot.add(new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false })));
  }
  // lights
  const hemi = new T.HemisphereLight(L.sky[1], L.ground, L.night ? 0.55 : 0.75); levelRoot.add(hemi);
  const sun = new T.DirectionalLight(L.light, L.night ? 0.9 : 1.7);
  sun.position.set(L.sun[0], L.sun[1], L.sun[2]); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = sc.bottom = -90; sc.right = sc.top = 90; sc.near = 1; sc.far = 400;
  sun.shadow.bias = -0.0008;
  levelRoot.add(sun); levelRoot.add(sun.target);
  LV.fill = new T.PointLight(L.night ? 0xc8d8ff : 0xfff0e0, L.night ? 0.9 : 0.3, 30, 2); levelRoot.add(LV.fill); LV.sun = sun; LV.sunOff = new T.Vector3(L.sun[0], L.sun[1], L.sun[2]).normalize().multiplyScalar(160);
  // ground and roads
  const gTex = W.grass(L.ground); gTex.repeat.set((S * 2 + 600) / 10, (S * 2 + 600) / 10);
  const ground = new T.Mesh(new T.PlaneGeometry(S * 2 + 600, S * 2 + 600), new T.MeshStandardMaterial({ map: gTex, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; levelRoot.add(ground);
  const roadMats = [0, 1].map(dir => {
    const t = W.asphalt(L.road, L.night ? '#ffd060' : '#f0e0a0', dir);
    t.repeat.set(dir ? 1 : (S * 2 + ROAD) / 12, dir ? (S * 2 + ROAD) / 12 : 1);
    return new T.MeshStandardMaterial({ map: t, roughness: 0.8 });
  });
  for (let k = 0; k <= N; k++) {
    const c = -S + k * B;
    [0, 1].forEach(dir => {
      const r = new T.Mesh(new T.PlaneGeometry(dir ? ROAD : S * 2 + ROAD, dir ? S * 2 + ROAD : ROAD), roadMats[dir]);
      r.rotation.x = -Math.PI / 2; r.position.set(dir ? c : 0, dir ? 0.05 : 0.07, dir ? 0 : c); r.receiveShadow = true; levelRoot.add(r);
    });
  }
  // materials per style
  const styles = L.styles.map(([wall, lit]) => ({ wall, lit, tex: windowTex(wall, lit, L.night, false), kinds: { brick: W.facade(wall, lit, L.night, 'brick'), concrete: W.facade(wall, lit, L.night, 'concrete'), glass: W.facade(wall, lit, L.night, 'glass') } }));
  LV.shopTex = W.storefront(L.night);
  const treeSpots = [];
  const roofMat = new T.MeshStandardMaterial({ color: 0x3a3a3e, roughness: 0.9 });
  const parkTex = W.grass(L.night ? 0x1a3a1a : 0x4a8a3a); parkTex.repeat.set(4, 4);
  const parkMat = new T.MeshStandardMaterial({ map: parkTex, roughness: 1 });
  const mid = Math.floor(N / 2);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const cx = -S + B * (i + 0.5), cz = -S + B * (j + 0.5), inner = B - ROAD;
    if (i === mid && j === mid) continue; // player start plaza
    if (i === mid && j === mid - 2) { addLandmark(L.landmark, cx, cz, inner, styles); continue; }
    if (Math.random() > L.density) {
      const p = new T.Mesh(new T.PlaneGeometry(inner - 1, inner - 1), parkMat); p.rotation.x = -Math.PI / 2; p.position.set(cx, 0.37, cz); p.receiveShadow = true; levelRoot.add(p);
      for (let t = 0; t < 9; t++) treeSpots.push([cx + rand(-inner / 2 + 3, inner / 2 - 3), cz + rand(-inner / 2 + 3, inner / 2 - 3)]);
      continue;
    }
    const centerBoost = 1 - Math.hypot(i - mid, j - mid) / (N * 0.75);
    const split = Math.random();
    const lots = split < 0.3 ? [[0, 0, 1, 1]] : split < 0.65 ? [[-0.25, 0, 0.5, 1], [0.25, 0, 0.5, 1]] : [[-0.25, -0.25, 0.5, 0.5], [0.25, -0.25, 0.5, 0.5], [-0.25, 0.25, 0.5, 0.5], [0.25, 0.25, 0.5, 0.5]];
    for (const [ox, oz, fw, fd] of lots) {
      const w = inner * fw - 3 - rand(0, 3), d = inner * fd - 3 - rand(0, 3);
      const h = lerp(L.hMin, L.hMax, clamp(Math.random() * 0.6 + centerBoost * 0.6, 0, 1));
      addBuilding(cx + ox * inner, cz + oz * inner, w, d, h, styles[(Math.random() * styles.length) | 0], roofMat);
    }
  }
  // targets for 'targets' goal
  if (L.goal.type === 'targets') {
    const lm = LV.buildings.find(b => b.landmark);
    const pool = LV.buildings.filter(b => !b.landmark && b.h > 20).sort(() => Math.random() - 0.5);
    const list = [lm].concat(pool.slice(0, L.goal.count - 1)).filter(Boolean);
    list.forEach(b => markTarget(b, "ACE'S"));
  }
  LV.targetsLeft = LV.targets;
  LV.decor = W.decorate({ root: levelRoot, L, S, N, B, ROAD, treeSpots, soft: SOFT, skylineTex: styles[0].kinds.concrete,
    onTopple(it, charging) { LV.stats.topples++; puff(new T.Vector3(it.x, 1, it.z), 0xa89a88, 3, 1); if (it.fall === 0 && Math.random() < 0.5) addRage(1); tone(charging ? 160 : 220, 60, 0.25, 0.12, 'triangle'); } });
  // parked + driving cars
  for (let n = 0; n < 46; n++) {
    const k = (Math.random() * (N + 1)) | 0, along = rand(-S + 6, S - 6), side = Math.random() < 0.5 ? -1 : 1, dir = Math.random() < 0.5;
    const drive = n < 18;
    const x = dir ? -S + k * B + side * (drive ? 3 : 5) : along, z = dir ? along : -S + k * B + side * (drive ? 3 : 5);
    if (Math.hypot(x, z) < 14) continue;
    addProp(Math.random() < 0.1 ? 'bus' : 'car', x, z, dir ? 0 : Math.PI / 2, drive ? { axis: dir ? 'z' : 'x', sgn: side } : null);
  }
  for (let i = 0; i < 46; i++) spawnCivilian(null);
  resetPlayer();
  updateObjectiveText();
}

function addBuilding(x, z, w, d, h, st, roofMat) {
  const kind = h > 38 && Math.random() < 0.6 ? 'glass' : ['brick', 'concrete', 'brick', 'glass'][(Math.random() * 4) | 0];
  const F = st.kinds[kind];
  const rx = Math.max(1, Math.round(w / 8)), ry = Math.max(1, Math.round(h / 8));
  const cl = t => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return c; };
  const wallMat = new T.MeshStandardMaterial({ color: 0xffffff, map: cl(F.map), bumpMap: cl(F.bump), bumpScale: kind === 'glass' ? 0.02 : 0.06, roughness: kind === 'glass' ? 0.25 : 0.85, metalness: kind === 'glass' ? 0.45 : 0.02, emissive: F.emi ? 0xffffff : 0x000000, emissiveMap: F.emi ? cl(F.emi) : null, emissiveIntensity: F.emi ? 0.9 : 0 });
  const rm = roofMat.clone();
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), [wallMat, wallMat, rm, rm, wallMat, wallMat]);
  m.position.set(0, h / 2, 0); m.castShadow = true; m.receiveShadow = true;
  const g = new T.Group(); g.position.set(x, 0, z); g.add(m);
  const extra = [rm];
  // ledge around the roof
  const capMat = new T.MeshStandardMaterial({ color: new T.Color(st.wall).multiplyScalar(kind === 'glass' ? 0.4 : 0.7), roughness: 0.8 });
  const cap = new T.Mesh(new T.BoxGeometry(w + 0.8, 0.9, d + 0.8), capMat); cap.position.y = h + 0.45; cap.castShadow = true; g.add(cap); extra.push(capMat);
  // shops along the street
  if (h > 14) {
    const st2 = LV.shopTex.clone(); st2.needsUpdate = true; st2.repeat.set(Math.max(1, Math.round(w / 14)), 1);
    const shopMat = new T.MeshStandardMaterial({ map: st2, roughness: 0.6, emissive: LV.L.night ? 0xffffff : 0x000000, emissiveMap: LV.L.night ? st2 : null, emissiveIntensity: 0.45 });
    const shop = new T.Mesh(new T.BoxGeometry(w + 0.3, 5, d + 0.3), [shopMat, shopMat, rm, rm, shopMat, shopMat]); shop.position.y = 2.5; shop.receiveShadow = true; g.add(shop); extra.push(shopMat);
  }
  // rooftop details
  if (Math.random() < 0.6) { const ac = new T.Mesh(new T.BoxGeometry(w * 0.3, 2, d * 0.3), roofMat); ac.position.set(rand(-w / 4, w / 4), h + 1, rand(-d / 4, d / 4)); ac.castShadow = true; g.add(ac); }
  if (Math.random() < 0.35 && kind !== 'glass') { // wooden water tank on legs
    const wood = M.mat(0x7a5a3a, { roughness: 0.9 });
    const tk = new T.Mesh(new T.CylinderGeometry(1.8, 1.8, 3, 12), wood); tk.position.set(rand(-w / 4, w / 4), h + 4, rand(-d / 4, d / 4)); tk.castShadow = true; g.add(tk);
    const top = new T.Mesh(new T.ConeGeometry(2, 1.2, 12), M.mat(0x3a3a3a)); top.position.set(tk.position.x, h + 6.1, tk.position.z); g.add(top);
    for (let k = 0; k < 4; k++) { const lg = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 2.5, 4), M.mat(0x333333)); lg.position.set(tk.position.x + Math.cos(k * 1.57) * 1.3, h + 1.3, tk.position.z + Math.sin(k * 1.57) * 1.3); g.add(lg); }
  }
  if (Math.random() < 0.25 && h > 25) { const ant = new T.Mesh(new T.CylinderGeometry(0.15, 0.3, 8, 6), M.mat(0x888888, { metalness: 0.8 })); ant.position.set(0, h + 4, 0); g.add(ant); }
  levelRoot.add(g);
  const hp = Math.round((w * d * 0.25 + h * 6) * (1 + LV.idx * 0.18));
  const b = { g, x, z, w, d, h, hp, maxHp: hp, mats: [wallMat].concat(extra), wall: wallMat, base: 1, alive: true, collapsing: false, t: 0, shake: 0, target: false, landmark: false, tilt: new T.Vector3(), decals: 0 };
  LV.buildings.push(b); return b;
}

function addLandmark(type, x, z, inner, styles) {
  const g = new T.Group(); levelRoot.add(g);
  const st = styles[0];
  let w = inner * 0.6, d = inner * 0.6, h = 40;
  const metal = new T.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.7, roughness: 0.35 });
  const mats = [metal];
  const add = (geo, m, px, py, pz) => { const o = new T.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  if (type === 'watertower') {
    w = d = 12; h = 30;
    [[-4, -4], [4, -4], [-4, 4], [4, 4]].forEach(([a, c]) => add(new T.CylinderGeometry(0.5, 0.6, 22, 8), metal, a, 11, c));
    const tankMat = new T.MeshStandardMaterial({ color: 0x5ab8d8, metalness: 0.5, roughness: 0.4 }); mats.push(tankMat);
    add(new T.CylinderGeometry(7, 7, 8, 24), tankMat, 0, 26, 0);
    add(new T.ConeGeometry(7.4, 4, 24), tankMat, 0, 32, 0);
    const sign = new T.Mesh(new T.PlaneGeometry(9, 3.4), new T.MeshBasicMaterial({ map: signTex('MILLBROOK', '#5ab8d8', '#ffffff'), transparent: true }));
    sign.position.set(0, 26, 7.05); g.add(sign);
  } else if (type === 'casino') {
    w = d = inner * 0.7; h = 70;
    const gold = new T.MeshStandardMaterial({ color: 0xffc83a, metalness: 0.9, roughness: 0.25, emissive: 0x6a4a00, emissiveIntensity: 0.5 }); mats.push(gold);
    add(new T.BoxGeometry(w, 20, d), gold, 0, 10, 0);
    add(new T.CylinderGeometry(w * 0.32, w * 0.4, 50, 8), gold, 0, 45, 0);
    // giant playing cards on top
    ['A♠', 'A♥', 'A♦', 'A♣'].forEach((t, i) => {
      const card = new T.Mesh(new T.PlaneGeometry(8, 11), new T.MeshBasicMaterial({ map: signTex(t, '#ffffff', i % 3 ? '#d01020' : '#101010'), side: T.DoubleSide }));
      card.position.set((i - 1.5) * 6, 76, 0); card.rotation.z = (i - 1.5) * -0.25; g.add(card);
    });
  } else if (type === 'spire') {
    w = d = inner * 0.55; h = 110;
    const glass = new T.MeshStandardMaterial({ color: 0xffffff, map: st.tex.clone(), metalness: 0.6, roughness: 0.25 }); glass.map.needsUpdate = true; glass.map.repeat.set(6, 16); mats.push(glass);
    add(new T.BoxGeometry(w, 60, d), glass, 0, 30, 0);
    add(new T.BoxGeometry(w * 0.75, 30, d * 0.75), glass, 0, 75, 0);
    add(new T.BoxGeometry(w * 0.5, 14, d * 0.5), glass, 0, 97, 0);
    add(new T.ConeGeometry(1.5, 26, 8), metal, 0, 117, 0);
  } else if (type === 'pagoda') {
    w = d = inner * 0.6; h = 60;
    const red = new T.MeshStandardMaterial({ color: 0xc83a2a, roughness: 0.6 }); const roof = new T.MeshStandardMaterial({ color: 0x1a3a3a, roughness: 0.7 }); mats.push(red, roof);
    for (let k = 0; k < 5; k++) {
      const s = 1 - k * 0.15;
      add(new T.BoxGeometry(w * 0.7 * s, 9, d * 0.7 * s), red, 0, 4.5 + k * 11, 0);
      add(new T.ConeGeometry(w * 0.62 * s, 4, 4), roof, 0, 10.5 + k * 11, 0).rotation.y = Math.PI / 4;
    }
  } else if (type === 'irontower') {
    w = d = 18; h = 90;
    const iron = new T.MeshStandardMaterial({ color: 0x6a5a4a, metalness: 0.6, roughness: 0.5 }); mats.push(iron);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => { const leg = add(new T.CylinderGeometry(0.8, 1.6, 50, 6), iron, a * 6, 24, c * 6); leg.rotation.set(c * 0.18, 0, -a * 0.18); });
    add(new T.BoxGeometry(16, 1.5, 16), iron, 0, 22, 0);
    add(new T.CylinderGeometry(1.5, 4, 36, 6), iron, 0, 64, 0);
    add(new T.BoxGeometry(8, 1.2, 8), iron, 0, 52, 0);
    add(new T.ConeGeometry(1.5, 10, 6), iron, 0, 87, 0);
  } else if (type === 'vault') {
    w = d = inner * 0.75; h = 40;
    const steel = new T.MeshStandardMaterial({ color: 0x4a4a52, metalness: 0.85, roughness: 0.3 }); const gold = new T.MeshStandardMaterial({ color: 0xffc83a, metalness: 0.9, roughness: 0.25 }); mats.push(steel, gold);
    add(new T.BoxGeometry(w, 22, d), steel, 0, 11, 0);
    add(new T.SphereGeometry(w * 0.42, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), gold, 0, 22, 0);
    const door = add(new T.CylinderGeometry(7, 7, 1, 24), gold, 0, 10, d / 2 + 0.5); door.rotation.x = Math.PI / 2;
  }
  g.position.set(x, 0, z);
  const hp = Math.round(1400 * (1 + LV.idx * 0.25));
  const b = { g, x, z, w, d, h, hp, maxHp: hp, mats, base: 1, alive: true, collapsing: false, t: 0, shake: 0, target: false, landmark: true, tilt: new T.Vector3() };
  LV.buildings.push(b);
  if (LV.L.goal.type !== 'targets') markTarget(b, null);
  return b;
}

function markTarget(b, sign) {
  if (b.target) return;
  b.target = true; LV.targets++;
  const gem = new T.Mesh(new T.OctahedronGeometry(2.2), new T.MeshStandardMaterial({ color: 0xffc83a, emissive: 0xffa000, emissiveIntensity: 1.2, metalness: 0.6, roughness: 0.2 }));
  gem.position.set(0, b.h + 8, 0); b.marker = gem;
  b.g.add(gem);
  if (sign && !b.landmark) {
    const s = new T.Mesh(new T.PlaneGeometry(Math.min(b.w, 16), Math.min(b.w, 16) * 0.38), new T.MeshBasicMaterial({ map: signTex(sign, '#1a0a20', '#ffc83a') }));
    s.position.set(0, b.h * 0.35, b.d / 2 + 0.1); b.g.children[0].add(s);
    b.mats[0].color.setHex(0xffe0a0);
  }
}

/* ================= props (cars) ================= */
function addProp(kind, x, z, rot, drive) {
  const m = M.car(kind); m.position.set(x, 0, z); m.rotation.y = rot; levelRoot.add(m);
  const p = { m, kind, pos: m.position, vel: new T.Vector3(), state: drive ? 'drive' : 'park', drive, t: 0, size: m.userData.size, spin: new T.Vector3() };
  LV.props.push(p); return p;
}
function removeProp(p) { levelRoot.remove(p.m); p.state = 'gone'; }

/* ================= player ================= */
const PM = M.elephantman();
scene.add(PM.root);
PM.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
function resetPlayer() {
  Object.assign(player, {
    pos: new T.Vector3(0, 0, 0), vy: 0, onGround: true, facing: 0, speed: 0,
    maxHp: 100 * (1 + 0.2 * up('hide')), hp: 0, rage: 0, stamina: 100,
    punchCd: 0, punchT: 0, punchArm: 0, combo: 0,
    holding: null, carFists: 0, roarCd: 0, roarT: 0, rageT: 0, pounding: false, gliding: false,
    charging: false, chargeTick: 0, hurtT: 0, regenDelay: 0, scale: 1, walk: 0, dead: false, grabT: 0
  });
  player.hp = player.maxHp;
  PM.root.position.set(0, 0, 0); PM.root.scale.setScalar(1);
  PM.carFists.forEach(c => (c.visible = false)); PM.fists.forEach(f => (f.visible = true));
  while (PM.held.children.length) PM.held.remove(PM.held.children[0]);
  cam.yaw = Math.PI; cam.pitch = 0.38;
}
const moveUnlocked = id => { const m = D.MOVES.find(x => x.id === id); return !m || Math.max(save.unlocked, LV ? LV.idx : 0) >= m.unlock; };
function dmgMult() { return (1 + 0.25 * up('fist')) * (player.rageT > 0 ? 2 : 1); }
function fwd() { return new T.Vector3(Math.sin(player.facing), 0, Math.cos(player.facing)); }
function camFwd() { return new T.Vector3(-Math.sin(cam.yaw), 0, -Math.cos(cam.yaw)); }
function distToBox(px, pz, b) { const dx = Math.max(Math.abs(px - b.x) - b.w / 2, 0), dz = Math.max(Math.abs(pz - b.z) - b.d / 2, 0); return Math.hypot(dx, dz); }

function toast(text, sub, time) {
  const t = $('toast'); t.innerHTML = ''; t.append(text);
  if (sub) { const s = document.createElement('small'); s.textContent = sub; t.append(s); }
  t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), (time || 1.6) * 1000);
}

function addRage(v) { if (player.rageT > 0) return; player.rage = Math.min(100, player.rage + v); }
function addCash(v) { const c = Math.round(v * (1 + Math.min(LV.combo, 10) * 0.1)); save.cash += c; LV.earned += c; }
function bumpCombo() { LV.combo++; LV.comboT = 4; LV.stats.maxCombo = Math.max(LV.stats.maxCombo, LV.combo); }

function hitBuilding(b, dmg, point, byPlayer) {
  if (!b.alive || b.collapsing) return;
  b.hp -= dmg; b.shake = 0.25;
  if (byPlayer) addRage(dmg * 0.05);
  const k = clamp(b.hp / b.maxHp, 0, 1);
  b.mats.forEach(m => { if (!m.userData.base) m.userData.base = m.color.clone(); m.color.copy(m.userData.base).multiplyScalar(0.45 + 0.55 * k); });
  if (b.wall && b.wall.emissiveMap) b.wall.emissiveIntensity = 0.9 * k * k;
  if (point) { debris(point, Math.min(8, 2 + dmg / 25), 1, 10, 0.8); puff(point, 0x8a8a8a, 3, 1.2); if (!b.landmark && b.decals < 12 && b.hp > 0) addCrack(b, point, dmg); }
  if (b.hp <= 0) collapse(b);
}
const CRACK = W.crackTex();
const DECAL_G = new T.PlaneGeometry(1, 1); DECAL_G.userData.shared = true;
function addCrack(b, p, dmg) {
  if (!b.crackMat) {
    b.crackMat = new T.MeshStandardMaterial({ map: CRACK, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 1 });
    b.crackMat.userData.decal = true; b.mats.push(b.crackMat);
  }
  const s = clamp(rand(3, 5) * (0.6 + dmg / 80), 2.5, Math.min(9, b.w, b.d, b.h));
  const lx = p.x - b.x, lz = p.z - b.z, ex = Math.abs(lx) - b.w / 2, ez = Math.abs(lz) - b.d / 2;
  const dm = new T.Mesh(DECAL_G, b.crackMat); dm.scale.set(s, s, 1); dm.rotation.z = rand(0, 6.28);
  const y = clamp(p.y + rand(0, 7), s / 2 + 0.5, b.h - s / 2);
  if (ex > ez) { const sg = Math.sign(lx) || 1; dm.position.set(sg * (b.w / 2 + 0.22), y, clamp(lz, -b.d / 2 + s / 2, b.d / 2 - s / 2)); dm.rotation.y = sg * Math.PI / 2; }
  else { const sg = Math.sign(lz) || 1; dm.position.set(clamp(lx, -b.w / 2 + s / 2, b.w / 2 - s / 2), y, sg * (b.d / 2 + 0.22)); dm.rotation.y = sg > 0 ? 0 : Math.PI; }
  dm.rotation.order = 'YXZ';
  b.g.add(dm); b.decals++;
}
function collapse(b) {
  b.collapsing = true; b.t = 0; b.hp = 0;
  b.tilt.set(rand(-0.25, 0.25), 0, rand(-0.25, 0.25));
  SFX.crash(); cam.shake = Math.max(cam.shake, 1.2); panicAt(b, 70);
  if (b.landmark) LV.stats.landmark = 1;
  LV.destroyed++; LV.heat += b.landmark ? 4 : 1; bumpCombo();
  addCash((b.landmark ? 600 : 60 + b.h * 3) * (1 + LV.idx * 0.3));
  if (b.marker) { b.marker.visible = false; }
  if (b.target) { LV.targetsLeft--; toast(b.landmark && LV.L.goal.type !== 'targets' ? 'LANDMARK DOWN!' : 'TARGET DESTROYED!', LV.targetsLeft > 0 ? LV.targetsLeft + ' to go' : null); }
  const n = 3 + Math.floor(b.h / 12);
  for (let i = 0; i < n; i++) dropPickup('cash', b.x + rand(-b.w / 2, b.w / 2), b.z + rand(-b.d / 2, b.d / 2));
  if (Math.random() < 0.35) dropPickup('health', b.x, b.z);
  if (Math.random() < 0.45) dropPickup('rage', b.x + 2, b.z);
  if (Math.random() < 0.08 && moveUnlocked('carfists')) dropPickup('fists', b.x - 2, b.z);
  if (LV.L.goal.type === 'smash' && LV.destroyed < LV.L.goal.count) toast(LV.destroyed + ' / ' + LV.L.goal.count, null, 0.9);
}
function updateBuildings(dt) {
  LV.smokeT -= dt;
  const smoke = LV.smokeT <= 0; if (smoke) LV.smokeT = 0.25;
  for (const b of LV.buildings) {
    if (!b.alive) continue;
    if (b.marker) b.marker.rotation.y += dt * 2;
    if (b.collapsing) {
      b.t += dt; const k = Math.min(1, b.t / 2.4), e = k * k;
      b.g.position.y = -b.h * 0.95 * e; b.g.rotation.x = b.tilt.x * e; b.g.rotation.z = b.tilt.z * e;
      b.g.position.x = b.x + Math.sin(b.t * 40) * 0.3;
      if (Math.random() < 0.7) puff(new T.Vector3(b.x + rand(-b.w / 2, b.w / 2), rand(0, 4), b.z + rand(-b.d / 2, b.d / 2)), 0x9a9088, rand(5, 9), rand(1.5, 2.5), new T.Vector3(rand(-6, 6), rand(1, 4), rand(-6, 6)));
      if (Math.random() < 0.4) debris(new T.Vector3(b.x, b.h * (1 - e), b.z), 2, b.w / 2, 8, 1.2);
      if (k >= 1) {
        b.alive = false; levelRoot.remove(b.g);
        const rub = new T.Mesh(new T.BoxGeometry(b.w * 0.9, 1.6, b.d * 0.9), M.mat(0x5a5048, { roughness: 1 }));
        rub.position.set(b.x, 0.8, b.z); rub.rotation.y = rand(-0.2, 0.2); rub.receiveShadow = true; levelRoot.add(rub);
        for (let i = 0; i < 5; i++) { const ch = new T.Mesh(new T.BoxGeometry(rand(1, 4), rand(1, 3), rand(1, 4)), M.mat(0x6a6058)); ch.position.set(b.x + rand(-b.w / 3, b.w / 3), 1.5, b.z + rand(-b.d / 3, b.d / 3)); ch.rotation.set(rand(0, 1), rand(0, 3), rand(0, 1)); levelRoot.add(ch); }
      }
      continue;
    }
    if (b.shake > 0) {
      b.shake -= dt; const s = b.shake > 0 ? 0.35 : 0;
      const ox = rand(-s, s), oz = rand(-s, s);
      b.g.position.set(b.x + ox, 0, b.z + oz);
    }
    if (smoke && b.hp < b.maxHp * 0.5 && Math.random() < 0.5) {
      const tp = new T.Vector3(b.x + rand(-b.w / 3, b.w / 3), b.h * rand(0.5, 1), b.z + rand(-b.d / 3, b.d / 3));
      puff(tp, 0x2a2a2a, rand(3, 5), 2.5, new T.Vector3(rand(-1, 1), 5, rand(-1, 1)));
      if (b.hp < b.maxHp * 0.25) puff(tp, 0xff6a20, 2.5, 0.6, new T.Vector3(0, 3, 0), true);
    }
  }
}

/* ================= pickups ================= */
function dropPickup(type, x, z) {
  const m = M.pickup(type); m.position.set(x, 1.5, z); levelRoot.add(m);
  LV.pickups.push({ m, type, vy: rand(8, 14), vx: rand(-4, 4), vz: rand(-4, 4), t: 0, alive: true });
}
function updatePickups(dt) {
  const pc = player.pos;
  for (const p of LV.pickups) {
    if (!p.alive) continue;
    p.t += dt; const o = p.m.position;
    if (p.vy !== 0 || o.y > 1.5) { p.vy -= 30 * dt; o.y += p.vy * dt; o.x += p.vx * dt; o.z += p.vz * dt; if (o.y < 1.5) { o.y = 1.5; p.vy = 0; p.vx = p.vz = 0; } }
    else o.y = 1.5 + Math.sin(p.t * 3) * 0.3;
    p.m.rotation.y += dt * 2.5;
    const d = Math.hypot(o.x - pc.x, o.z - pc.z);
    if (d < 9 * player.scale && p.t > 0.4) { o.x += (pc.x - o.x) * dt * 6; o.z += (pc.z - o.z) * dt * 6; }
    if (d < 3.5 * player.scale && p.t > 0.4) {
      p.alive = false; levelRoot.remove(p.m); SFX.pick();
      if (p.type === 'cash') addCash(10 * (1 + LV.idx * 0.4));
      if (p.type === 'health') { player.hp = Math.min(player.maxHp, player.hp + player.maxHp * 0.25); toast('+HEALTH', null, 0.7); }
      if (p.type === 'rage') addRage(20);
      if (p.type === 'fists') { equipCarFists(); }
    }
    if (p.t > 40) { p.alive = false; levelRoot.remove(p.m); }
  }
  LV.pickups = LV.pickups.filter(p => p.alive);
}

/* ================= enemies ================= */
const EDEF = {
  police: { veh: 'police', hp: 60, speed: 20, range: 26, rate: 1.0, proj: 'bullet', dmg: 2, r: 2.8, cash: 40, minStar: 1, crew: 'cop' },
  swat: { veh: 'swat', hp: 130, speed: 17, range: 28, rate: 0.8, proj: 'bullet', dmg: 2.5, r: 3, cash: 70, minStar: 2, crew: 'swatman' },
  army: { veh: 'army', hp: 150, speed: 16, range: 32, rate: 0.7, proj: 'bullet', dmg: 3, r: 3, cash: 80, minStar: 3, crew: 'soldier' },
  cop: { foot: 'police', hp: 18, speed: 9, range: 30, rate: 1.5, proj: 'bullet', dmg: 1.5, r: 1.2, cash: 15 },
  swatman: { foot: 'swat', hp: 32, speed: 9, range: 30, rate: 1.2, proj: 'bullet', dmg: 2, r: 1.2, cash: 20 },
  soldier: { foot: 'army', hp: 38, speed: 10, range: 34, rate: 1.1, proj: 'bullet', dmg: 2.5, r: 1.2, cash: 25 },
  tank: { tank: 1, hp: 320, speed: 7, range: 50, rate: 3.2, proj: 'shell', dmg: 10, r: 4.5, cash: 200, minStar: 3 },
  heli: { heli: 1, hp: 200, speed: 15, range: 50, rate: 2.6, proj: 'rocket', dmg: 7, r: 5, cash: 220, minStar: 4, fly: 17 }
};
function spawnEnemy(kind, x, z, boss) {
  const def = EDEF[kind] || EDEF.tank;
  let m;
  if (boss) {
    if (boss.kind === 'tank') m = M.tank(boss.scale);
    else if (boss.kind === 'gunship') m = M.heli(boss.scale, 0x2a2a3a);
    else m = M.mech(boss.scale, boss.kind === 'titan');
  } else if (def.veh) m = M.car(def.veh);
  else if (def.foot) m = M.trooper(def.foot);
  else if (def.tank) m = M.tank(1);
  else m = M.heli(1);
  m.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const e = {
    kind, boss: boss || null, m, pos: m.position, def, hp: 0, maxHp: 0, fireT: rand(1, 2.5), stun: 0, alive: true,
    fly: boss && boss.kind === 'gunship' ? 24 : def.fly || 0, r: boss ? 4 * boss.scale * (boss.kind === 'tank' ? 1 : 0.8) : def.r,
    kb: new T.Vector3(), knocked: 0, t: rand(0, 6), ang: 0, special: 6, summon: 15, enraged: false
  };
  e.hp = e.maxHp = boss ? boss.hp : Math.round(def.hp * (1 + LV.idx * 0.2));
  m.position.set(x, e.fly, z); levelRoot.add(m);
  LV.enemies.push(e);
  return e;
}
function spawnWave() {
  const stars = curStars();
  const allowed = LV.L.enemies.filter(k => (EDEF[k].minStar || 1) <= stars);
  if (!allowed.length) return;
  const kind = allowed[Math.random() < 0.55 ? allowed.length - 1 : (Math.random() * allowed.length) | 0];
  const a = rand(0, Math.PI * 2), dist = rand(85, 120);
  const x = clamp(player.pos.x + Math.cos(a) * dist, -LV.S + 4, LV.S - 4), z = clamp(player.pos.z + Math.sin(a) * dist, -LV.S + 4, LV.S - 4);
  spawnEnemy(kind, x, z);
  const crew = EDEF[kind].crew;
  if (crew) for (let i = 0; i < 2; i++) spawnEnemy(crew, x + rand(-6, 6), z + rand(-6, 6));
}
function curStars() { if (LV.heat <= 0 && LV.time < 12) return 0; return clamp(1 + Math.floor(LV.heat / 4), 1, LV.L.heatMax); }
function maybeSpawnBoss() {
  const bd = LV.L.boss; if (!bd || LV.bossSpawned) return;
  if (LV.destroyed >= 5 || LV.time > 50) {
    LV.bossSpawned = true;
    const a = Math.atan2(player.pos.z, player.pos.x) + Math.PI;
    const x = clamp(Math.cos(a) * LV.S * 0.6, -LV.S + 20, LV.S - 20), z = clamp(Math.sin(a) * LV.S * 0.6, -LV.S + 20, LV.S - 20);
    LV.boss = spawnEnemy(bd.kind === 'gunship' ? 'heli' : 'tank', x, z, bd);
    $('bossBar').classList.remove('hide'); $('bossName').textContent = bd.name;
    toast('WARNING!', bd.name + ' incoming', 2.5); SFX.rage();
  }
}
function hitEnemy(e, dmg, from, knock) {
  if (!e.alive) return;
  e.hp -= dmg; addRage(dmg * 0.04);
  if (e.def.foot && from) { e.kb.set(e.pos.x - from.x, 0, e.pos.z - from.z).normalize().multiplyScalar(knock || 25); e.kb.y = 14; e.knocked = 1.2; }
  puff(new T.Vector3(e.pos.x, e.pos.y + 2, e.pos.z), 0xffe080, 2, 0.25, null, true);
  if (e.hp <= 0 && !(e.def.foot && e.knocked > 0)) killEnemy(e);
}
function killEnemy(e) {
  if (!e.alive) return;
  e.alive = false; LV.kills++; LV.heat += e.boss ? 0 : 0.3; bumpCombo();
  addCash((e.boss ? 1500 : e.def.cash) * (1 + LV.idx * 0.3));
  if (e.def.foot) {
    puff(new T.Vector3(e.pos.x, e.pos.y + 1, e.pos.z), 0xffffff, 3, 0.6);
    levelRoot.remove(e.m);
  } else {
    explosionFX(new T.Vector3(e.pos.x, e.pos.y + 1, e.pos.z), e.boss ? 4 : 1.4); SFX.boom(); cam.shake = Math.max(cam.shake, e.boss ? 2 : 0.6);
    if (e.boss) { for (let i = 0; i < 10; i++) setTimeout(() => { if (LV) explosionFX(new T.Vector3(e.pos.x + rand(-8, 8), rand(2, 14), e.pos.z + rand(-8, 8)), 2); }, i * 160); }
    // leave a wreck (vehicles can be thrown as wrecks)
    if (e.def.veh && !e.boss) { const p = addProp('car', e.pos.x, e.pos.z, e.m.rotation.y, null); levelRoot.remove(p.m); p.m = e.m; p.pos = e.m.position; p.m.rotation.x = 0; p.state = 'wreck'; p.size = e.m.userData.size || p.size; p.m.traverse(o => { if (o.isMesh) { o.material = M.mat(0x2a2624, { roughness: 1 }); } }); }
    else levelRoot.remove(e.m);
  }
  for (let i = 0; i < (e.boss ? 25 : 2); i++) dropPickup('cash', e.pos.x + rand(-3, 3), e.pos.z + rand(-3, 3));
  if (Math.random() < (e.boss ? 1 : 0.15)) dropPickup('health', e.pos.x, e.pos.z);
  if (e.boss) { $('bossBar').classList.add('hide'); toast('BOSS DEFEATED!', e.boss.name, 2.5); }
}
const tmpV = new T.Vector3();
function enemyFire(e, kind, dmg, fromY, spread) {
  const from = new T.Vector3(e.pos.x, (e.fly ? e.pos.y : 0) + (fromY || 2), e.pos.z);
  const to = new T.Vector3(player.pos.x + rand(-1, 1) * (spread || 2), player.pos.y + 4 * player.scale, player.pos.z + rand(-1, 1) * (spread || 2));
  shoot(kind, from, to, dmg, false);
}
function shoot(kind, from, to, dmg, byPlayer) {
  const speed = kind === 'bullet' ? 75 : kind === 'rocket' ? 42 : 45;
  const dir = to.clone().sub(from); const dist = dir.length();
  let vel;
  if (kind === 'shell') { const t = Math.max(0.5, dist / speed); vel = new T.Vector3(dir.x / t, (dir.y + 0.5 * 30 * t * t) / t, dir.z / t); }
  else vel = dir.normalize().multiplyScalar(speed);
  const geo = kind === 'bullet' ? new T.SphereGeometry(0.18, 6, 4) : kind === 'rocket' ? new T.CylinderGeometry(0.25, 0.25, 1.6, 6) : new T.SphereGeometry(0.5, 8, 6);
  const m = new T.Mesh(geo, M.mat(kind === 'bullet' ? 0xffe060 : 0x444444, { emissive: kind === 'bullet' ? 0xffc020 : 0x000000, emissiveIntensity: 2 }));
  m.position.copy(from); levelRoot.add(m);
  LV.shots.push({ m, kind, vel, dmg, life: kind === 'bullet' ? 1.2 : 4, byPlayer });
  if (kind === 'bullet') SFX.shot();
}
function updateShots(dt) {
  const pc = new T.Vector3(player.pos.x, player.pos.y + 4.5 * player.scale, player.pos.z);
  for (const s of LV.shots) {
    if (s.life <= 0) continue;
    s.life -= dt;
    if (s.kind === 'shell') s.vel.y -= 30 * dt;
    s.m.position.addScaledVector(s.vel, dt);
    if (s.kind === 'rocket') { s.m.lookAt(tmpV.copy(s.m.position).add(s.vel)); s.m.rotateX(Math.PI / 2); if (Math.random() < 0.6) puff(s.m.position, 0xbbbbbb, 1.2, 0.7, new T.Vector3(0, 1, 0)); }
    const p = s.m.position;
    let hit = false;
    if (p.distanceTo(pc) < 3.4 * player.scale) { hurtPlayer(s.dmg); hit = true; }
    if (!hit && p.y <= 0.3) hit = true;
    if (!hit && s.kind !== 'bullet') for (const b of LV.buildings) if (b.alive && !b.collapsing && p.y < b.h && distToBox(p.x, p.z, b) < 0.5) { hitBuilding(b, s.dmg * 3, p.clone(), false); hit = true; break; }
    if (hit || s.life <= 0) {
      if (s.kind !== 'bullet') { explosionFX(p, 0.8); SFX.boom(); if (p.distanceTo(pc) < 7 && !(p.distanceTo(pc) < 3.4 * player.scale)) hurtPlayer(s.dmg * 0.5); }
      s.life = 0; levelRoot.remove(s.m); s.m.geometry.dispose();
    }
  }
  LV.shots = LV.shots.filter(s => s.life > 0);
}
function hurtPlayer(d) {
  if (player.dead || state !== 'play') return;
  const dmg = d * (player.rageT > 0 ? 0.5 : 1) * (1 - Math.min(0.3, up('hide') * 0.04));
  player.hp -= dmg; LV.hurtTaken += dmg; player.hurtT = 0.25; player.regenDelay = 5;
  if (Math.random() < 0.3) SFX.hurt();
  if (player.hp <= 0) { player.hp = 0; player.dead = true; setTimeout(gameOver, 1200); toast('KNOCKED OUT!', null, 2); }
}
function updateEnemies(dt) {
  const pp = player.pos;
  for (const e of LV.enemies) {
    if (!e.alive) continue;
    e.t += dt;
    const dx = pp.x - e.pos.x, dz = pp.z - e.pos.z, dist = Math.hypot(dx, dz);
    if (e.knocked > 0) {
      e.knocked -= dt; e.kb.y -= 40 * dt; e.pos.addScaledVector(e.kb, dt); e.m.rotation.x += dt * 12;
      if (e.pos.y <= 0) { e.pos.y = 0; e.kb.set(0, 0, 0); if (e.hp <= 0) killEnemy(e); }
      continue;
    }
    if (e.stun > 0) { e.stun -= dt; e.m.rotation.z = Math.sin(e.t * 20) * 0.15; continue; }
    e.m.rotation.z = 0;
    const B = e.boss;
    const range = B ? (B.kind === 'tank' ? 38 : B.kind === 'gunship' ? 50 : 20) : e.def.range;
    const speed = (B ? (B.kind === 'gunship' ? 18 : B.kind === 'tank' ? 9 : 8) : e.def.speed) * (e.enraged ? 1.5 : 1);
    if (e.fly) {
      // circle the player
      e.ang += dt * 0.5;
      const rr = B ? 45 : 35;
      const tx = pp.x + Math.cos(e.ang + e.t * 0.1) * rr, tz = pp.z + Math.sin(e.ang) * rr;
      const ddx = tx - e.pos.x, ddz = tz - e.pos.z, dd = Math.hypot(ddx, ddz) || 1;
      e.pos.x += (ddx / dd) * Math.min(dd, speed * dt * 1.5); e.pos.z += (ddz / dd) * Math.min(dd, speed * dt * 1.5);
      const swoop = B ? (Math.sin(e.t * 0.6) > 0.6 ? 11 : 24) : e.def.fly + Math.sin(e.t) * 2;
      e.pos.y = lerp(e.pos.y, swoop, dt * 1.5);
      e.m.rotation.y = Math.atan2(dx, dz); e.m.rotation.x = 0.15;
      if (e.m.userData.rotor) e.m.userData.rotor.rotation.y += dt * 30;
    } else if (dist > range) {
      const vx = dx / dist * speed, vz = dz / dist * speed;
      e.pos.x += vx * dt; e.pos.z += vz * dt;
      e.m.rotation.y = lerpAngle(e.m.rotation.y, Math.atan2(dx, dz), dt * 4);
      collideBuildings(e.pos, e.r, false);
      if (e.m.userData.legs) e.m.userData.legs.forEach((l, i) => (l.rotation.x = Math.sin(e.t * 4 + i * Math.PI) * 0.4));
    } else {
      e.m.rotation.y = lerpAngle(e.m.rotation.y, Math.atan2(dx, dz), dt * 4);
      if (e.m.userData.legs) e.m.userData.legs.forEach(l => (l.rotation.x *= 0.9));
    }
    if (e.m.userData.turret) e.m.userData.turret.rotation.y = 0;
    // separation from player
    if (!e.fly && dist < e.r + 3 * player.scale) { e.pos.x -= dx / dist * (e.r + 3 * player.scale - dist); e.pos.z -= dz / dist * (e.r + 3 * player.scale - dist); }
    e.pos.x = clamp(e.pos.x, -LV.S - 20, LV.S + 20); e.pos.z = clamp(e.pos.z, -LV.S - 20, LV.S + 20);
    // attacks
    e.fireT -= dt;
    if (dist > 0.01 && dist < (B ? 90 : e.def.range * 1.8) && e.fireT <= 0 && !player.dead) {
      if (!B) {
        e.fireT = e.def.rate * rand(0.8, 1.3);
        enemyFire(e, e.def.proj, e.def.dmg * (1 + LV.idx * 0.12), e.def.foot ? 1.6 : e.def.tank ? 3 : 2);
      } else if (B.kind === 'tank') {
        e.fireT = e.enraged ? 2 : 3;
        for (let i = 0; i < 3; i++) setTimeout(() => { if (e.alive && LV) enemyFire(e, 'shell', 12, 3 * B.scale, 6); }, i * 250);
        if (e.enraged) for (let i = 0; i < 6; i++) setTimeout(() => { if (e.alive && LV) enemyFire(e, 'bullet', 3, 3 * B.scale, 3); }, 800 + i * 100);
      } else if (B.kind === 'gunship') {
        e.fireT = e.enraged ? 1.8 : 2.6;
        for (let i = 0; i < 4; i++) setTimeout(() => { if (e.alive && LV) enemyFire(e, 'rocket', 7, 0, 5); }, i * 220);
      } else {
        e.fireT = e.enraged ? 1.0 : 1.5;
        enemyFire(e, 'rocket', B.kind === 'titan' ? 10 : 8, 6 * B.scale, 3);
      }
    }
    if (B && (B.kind === 'mech' || B.kind === 'titan')) {
      e.special -= dt;
      if (e.special <= 0 && dist < 30) { // stomp shockwave: jump to dodge!
        e.special = e.enraged ? 4 : 6;
        ring(e.pos, 28, 0xff6a3a, 1.0); SFX.stomp(); cam.shake = Math.max(cam.shake, 1);
        setTimeout(() => { if (LV && e.alive && player.onGround && player.pos.distanceTo(e.pos) < 30) hurtPlayer(B.kind === 'titan' ? 18 : 14); }, 350);
        toast('JUMP!', null, 0.7);
      }
      if (B.kind === 'titan') { e.summon -= dt; if (e.summon <= 0) { e.summon = 15; for (let i = 0; i < 3; i++) spawnEnemy('soldier', e.pos.x + rand(-10, 10), e.pos.z + rand(-10, 10)); } }
    }
    if (B && !e.enraged && e.hp < e.maxHp * 0.5) { e.enraged = true; toast('IT\'S ANGRY!', B.name + ' powers up', 1.5); }
  }
  LV.enemies = LV.enemies.filter(e => e.alive);
  // spawning
  const stars = curStars();
  LV.spawnT -= dt;
  const cap = stars === 0 ? 0 : 3 + stars * 3;
  const count = LV.enemies.filter(e => !e.boss).length;
  if (LV.spawnT <= 0 && count < cap) { LV.spawnT = Math.max(2.5, 8 - stars * 1.2); spawnWave(); }
  maybeSpawnBoss();
}
function lerpAngle(a, b, t) { let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; return a + d * Math.min(1, t); }
function collideBuildings(pos, r, isPlayer) {
  for (const b of LV.buildings) {
    if (!b.alive || b.collapsing) continue;
    if (Math.abs(pos.x - b.x) > b.w / 2 + r + 1 || Math.abs(pos.z - b.z) > b.d / 2 + r + 1) continue;
    if (isPlayer && pos.y >= b.h - 0.5) continue;
    const cx = clamp(pos.x, b.x - b.w / 2, b.x + b.w / 2), cz = clamp(pos.z, b.z - b.d / 2, b.z + b.d / 2);
    let dx = pos.x - cx, dz = pos.z - cz, d = Math.hypot(dx, dz);
    if (d < r) {
      if (d < 0.001) { // inside: push out along the shortest side
        const px = b.w / 2 - Math.abs(pos.x - b.x), pz = b.d / 2 - Math.abs(pos.z - b.z);
        if (px < pz) pos.x = b.x + Math.sign(pos.x - b.x || 1) * (b.w / 2 + r); else pos.z = b.z + Math.sign(pos.z - b.z || 1) * (b.d / 2 + r);
      } else { pos.x = cx + dx / d * r; pos.z = cz + dz / d * r; }
      if (isPlayer) return b;
    }
  }
  return null;
}

/* ================= civilians ================= */
const BANG = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#ffd83a'; g.strokeStyle = '#000'; g.lineWidth = 6; g.font = 'bold 56px Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('!', 32, 34); g.fillText('!', 32, 34); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return new T.SpriteMaterial({ map: t, depthTest: false }); })();
function sidewalkSpot(near) {
  for (let tries = 0; tries < 14; tries++) {
    const i = (Math.random() * LV.N) | 0, j = (Math.random() * LV.N) | 0, inner = LV.B - ROAD;
    const cx = -LV.S + LV.B * (i + 0.5), cz = -LV.S + LV.B * (j + 0.5), along = rand(-inner / 2, inner / 2), side = Math.random() < 0.5 ? -1 : 1;
    const horiz = Math.random() < 0.5, e = inner / 2 + 0.2;
    const x = horiz ? cx + along : cx + side * e, z = horiz ? cz + side * e : cz + along;
    if (near && (Math.hypot(x - near.x, z - near.z) < 60 || Math.hypot(x - near.x, z - near.z) > 140)) continue;
    if (!near && Math.hypot(x, z) < 20) continue;
    return { x, z, heading: horiz ? (Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2) : (Math.random() < 0.5 ? 0 : Math.PI) };
  }
  return null;
}
function spawnCivilian(near) {
  const sp = sidewalkSpot(near); if (!sp) return;
  const m = M.civilian(); m.g.position.set(sp.x, 0.35, sp.z); levelRoot.add(m.g);
  const bang = new T.Sprite(BANG); bang.scale.set(1.6, 1.6, 1); bang.position.y = 3.6; bang.visible = false; m.g.add(bang);
  LV.civs.push({ m, pos: m.g.position, heading: sp.heading, state: 'walk', t: rand(0, 6), turnT: rand(3, 7), calm: 0, scared: false, vy: 0, bang, bangT: 0 });
}
function panicAt(p, r) {
  if (!LV) return;
  for (const c of LV.civs) if (Math.hypot(c.pos.x - p.x, c.pos.z - p.z) < r) scare(c);
}
function scare(c) {
  if (c.state !== 'panic') { c.bangT = 1.4; if (Math.random() < 0.6) SFX.scream(); }
  c.state = 'panic'; c.calm = 0;
  if (!c.scared) { c.scared = true; LV.stats.scared++; }
}
function updateCivilians(dt) {
  const pp = player.pos, sc = player.scale;
  LV.civT = (LV.civT || 0) - dt;
  const relocate = LV.civT <= 0; if (relocate) LV.civT = 2;
  for (const c of LV.civs) {
    c.t += dt;
    const dx = c.pos.x - pp.x, dz = c.pos.z - pp.z, d = Math.hypot(dx, dz) || 1;
    if (d < 26 * sc || (player.charging && d < 45)) scare(c);
    let speed;
    if (c.state === 'panic') {
      c.calm += dt; if (d < 40) c.calm = 0;
      if (c.calm > 4) c.state = 'walk';
      const want = Math.atan2(dx / d, dz / d) + Math.sin(c.t * 3) * 0.35;
      c.heading = lerpAngle(c.heading, want, dt * 6); speed = 11;
    } else {
      speed = 2.6; c.turnT -= dt;
      if (c.turnT <= 0) { c.turnT = rand(3, 8); c.heading += [Math.PI / 2, -Math.PI / 2, Math.PI][(Math.random() * 3) | 0]; }
    }
    c.pos.x += Math.sin(c.heading) * speed * dt; c.pos.z += Math.cos(c.heading) * speed * dt;
    const before = c.pos.x + c.pos.z;
    collideBuildings(c.pos, 0.7, false);
    if (Math.abs(c.pos.x + c.pos.z - before) > 0.001 && c.state === 'walk') c.heading += Math.PI / 2;
    if (Math.abs(c.pos.x) > LV.S || Math.abs(c.pos.z) > LV.S) { c.pos.x = clamp(c.pos.x, -LV.S, LV.S); c.pos.z = clamp(c.pos.z, -LV.S, LV.S); c.heading += Math.PI; }
    // dive out of the way when Elephantman gets too close
    if (d < 5.5 * sc && c.vy === 0 && c.pos.y <= 0.36) { c.vy = 10; c.pos.x += dx / d * 2; c.pos.z += dz / d * 2; }
    if (c.vy !== 0 || c.pos.y > 0.35) { c.vy -= 30 * dt; c.pos.y += c.vy * dt; if (c.pos.y <= 0.35) { c.pos.y = 0.35; c.vy = 0; } }
    // animate
    const f = c.state === 'panic' ? 16 : 6, sw = Math.sin(c.t * f) * (c.state === 'panic' ? 0.9 : 0.5);
    c.m.g.rotation.y = c.heading;
    c.m.legs[0].rotation.x = sw; c.m.legs[1].rotation.x = -sw;
    if (c.state === 'panic') { c.m.arms[0].rotation.x = Math.PI - 0.3 + Math.sin(c.t * 18) * 0.3; c.m.arms[1].rotation.x = Math.PI - 0.3 - Math.sin(c.t * 18) * 0.3; }
    else { c.m.arms[0].rotation.x = -sw; c.m.arms[1].rotation.x = sw; }
    c.bangT -= dt; c.bang.visible = c.bangT > 0;
    if (relocate && c.state === 'walk' && d > 170) { const sp = sidewalkSpot(pp); if (sp) { c.pos.set(sp.x, 0.35, sp.z); c.heading = sp.heading; } }
  }
}

/* ================= bonus challenges ================= */
function bonusValue(b) {
  const st = LV.stats;
  return { scared: st.scared, topples: st.topples, combo: st.maxCombo, fistHits: st.fistHits, throwHits: st.throwHits, roarBest: st.roarBest, poundHits: st.poundHits, landmark: st.landmark, kills: LV.kills, smashed: LV.destroyed, time: LV.time, nohurt: LV.hurtTaken }[b.type] || 0;
}
const isEndBonus = b => b.type === 'time' || b.type === 'nohurt';
function checkBonuses(final) {
  const list = LV.L.bonus || [];
  list.forEach((b, i) => {
    if (LV.bonusDone[i]) return;
    const v = bonusValue(b);
    const ok = isEndBonus(b) ? final && v < b.n : v >= b.n;
    if (!ok) return;
    LV.bonusDone[i] = true;
    const reward = 200 + 150 * LV.idx; save.cash += reward; LV.earned += reward;
    const rec = save.bonus[LV.L.id] || [false, false, false]; rec[i] = true; save.bonus[LV.L.id] = rec; persist();
    if (!final) { toast('BONUS!', b.text + '  +$' + reward, 2); SFX.pick(); }
  });
}
function bonusLines(final) {
  return (LV.L.bonus || []).map((b, i) => {
    const done = LV.bonusDone[i], v = bonusValue(b);
    let prog = '';
    if (!done && !isEndBonus(b) && b.n > 1) prog = ' (' + Math.min(Math.floor(v), b.n) + '/' + b.n + ')';
    if (!done && b.type === 'time') prog = final ? '' : ' (' + Math.floor(v / 60) + ':' + String(Math.floor(v % 60)).padStart(2, '0') + ')';
    if (!done && b.type === 'nohurt') prog = ' (' + Math.round(v) + ' taken)';
    return { done, text: b.text + prog };
  });
}

/* ================= player actions ================= */
function doPunch() {
  player.punchCd = player.carFists > 0 ? 0.34 : 0.28; player.punchT = 0.22; player.punchArm ^= 1; player.combo++;
  const f = fwd(), sc = player.scale, reach = 5.2 * sc;
  const pt = new T.Vector3(player.pos.x + f.x * reach, player.pos.y + 4.5 * sc, player.pos.z + f.z * reach);
  let dmg = 34 * dmgMult() * (player.combo % 3 === 0 ? 1.6 : 1);
  const fisted = player.carFists > 0;
  if (player.carFists > 0) { dmg *= 3; player.carFists--; if (player.carFists <= 0) dropCarFists(); }
  let hitAny = false;
  for (const b of LV.buildings) {
    if (!b.alive || b.collapsing || pt.y > b.h + 2) continue;
    if (distToBox(pt.x, pt.z, b) < 3 * sc) { hitBuilding(b, dmg, pt, true); hitAny = true; }
  }
  for (const e of LV.enemies) {
    if (!e.alive) continue;
    const ey = e.fly ? e.pos.y : e.pos.y + 1.5;
    if (Math.hypot(e.pos.x - pt.x, e.pos.z - pt.z) < e.r + 3.2 * sc && Math.abs(ey - pt.y) < (e.fly ? 9 : 7) * sc) { hitEnemy(e, dmg, player.pos, 30); hitAny = true; }
  }
  for (const p of LV.props) {
    if (p.state !== 'park' && p.state !== 'drive' && p.state !== 'wreck') continue;
    if (Math.hypot(p.pos.x - pt.x, p.pos.z - pt.z) < 4 * sc) { launchProp(p, f.clone().multiplyScalar(38).setY(16)); hitAny = true; }
  }
  if (hitAny && fisted) LV.stats.fistHits++;
  if (hitAny) { SFX.punch(); cam.shake = Math.max(cam.shake, player.carFists > 0 ? 0.6 : 0.35); puff(pt, 0xffffff, 2.5, 0.2, new T.Vector3(), true); if (player.carFists > 0) debris(pt, 4, 0.5, 12, 0.5); }
  else tone(300, 120, 0.1, 0.06, 'triangle');
}
function launchProp(p, v) {
  p.state = 'fly'; p.vel.copy(v); p.t = 0; p.spin.set(rand(-5, 5), rand(-5, 5), rand(-5, 5)); p.thrown = true;
  if (p.pos.y < 0.5) p.pos.y = 0.5;
}
function nearestProp(maxD) {
  let best = null, bd = maxD * player.scale;
  for (const p of LV.props) {
    if (p.state !== 'park' && p.state !== 'drive' && p.state !== 'wreck') continue;
    const d = Math.hypot(p.pos.x - player.pos.x, p.pos.z - player.pos.z);
    if (d < bd) { bd = d; best = p; }
  }
  // enemy vehicles (not bosses / tanks / helis) can be grabbed too
  let be = null;
  for (const e of LV.enemies) {
    if (!e.alive || e.boss || !e.def.veh) continue;
    const d = Math.hypot(e.pos.x - player.pos.x, e.pos.z - player.pos.z);
    if (d < bd) { bd = d; be = e; }
  }
  if (be) { // convert the enemy vehicle into a grabbable prop
    be.alive = false; LV.kills++; addCash(be.def.cash); bumpCombo();
    const p = { m: be.m, kind: 'car', pos: be.m.position, vel: new T.Vector3(), state: 'park', t: 0, size: be.m.userData.size, spin: new T.Vector3() };
    LV.props.push(p); return p;
  }
  return best;
}
function doGrab() {
  if (player.holding) return doThrow();
  const p = nearestProp(9);
  if (!p) { toast('Nothing to grab', 'get close to a car', 0.8); return; }
  levelRoot.remove(p.m); PM.held.add(p.m); p.m.position.set(0, 0, 0); p.m.rotation.set(0, Math.PI / 2, 0);
  p.state = 'held'; player.holding = p; player.grabT = 0.4; SFX.jump();
  $('held').textContent = 'Holding a ' + (p.kind === 'bus' ? 'bus' : 'car') + ': E throw' + (moveUnlocked('carfists') ? ' · F Car Fists' : '');
  $('held').classList.remove('hide');
}
function doThrow() {
  const p = player.holding; if (!p) return;
  player.holding = null; $('held').classList.add('hide');
  const wp = new T.Vector3(); p.m.getWorldPosition(wp);
  PM.held.remove(p.m); levelRoot.add(p.m); p.m.position.copy(wp); p.pos = p.m.position;
  // aim assist: nearest enemy (or target building) in front of the camera
  const cf = camFwd(); let target = null, best = 0.8;
  for (const e of LV.enemies) {
    if (!e.alive) continue;
    const v = new T.Vector3(e.pos.x - wp.x, 0, e.pos.z - wp.z); const d = v.length(); if (d > 110) continue;
    const dot = v.normalize().dot(cf) + (e.boss ? 0.15 : 0); if (dot > best) { best = dot; target = new T.Vector3(e.pos.x, e.fly ? e.pos.y : 1.5, e.pos.z); }
  }
  let vel;
  if (target) { const t = Math.max(0.3, wp.distanceTo(target) / 60); vel = new T.Vector3((target.x - wp.x) / t, (target.y - wp.y + 0.5 * 40 * t * t) / t, (target.z - wp.z) / t); }
  else vel = cf.multiplyScalar(58).setY(12);
  player.facing = Math.atan2(cf.x || vel.x, cf.z || vel.z);
  launchProp(p, vel); SFX.jump(); player.punchT = 0.3;
}
function equipCarFists() {
  player.carFists = 10 + 6 * up('fists');
  PM.carFists.forEach(c => (c.visible = true)); PM.fists.forEach(f => (f.visible = false));
  toast('CAR FISTS!', player.carFists + ' mega punches', 1.2); SFX.crash(); cam.shake = 0.6;
}
function dropCarFists() { PM.carFists.forEach(c => (c.visible = false)); PM.fists.forEach(f => (f.visible = true)); toast('Car Fists wore out', null, 0.9); }
function doCarFists() {
  if (!moveUnlocked('carfists')) { toast('Locked', 'Car Fists unlock in level 2', 1); return; }
  let p = player.holding;
  if (p) { player.holding = null; PM.held.remove(p.m); $('held').classList.add('hide'); p.state = 'gone'; }
  else { p = nearestProp(9); if (!p) { toast('Need a car!', 'grab or stand by a car', 0.9); return; } levelRoot.remove(p.m); p.state = 'gone'; }
  debris(new T.Vector3(player.pos.x, 6, player.pos.z), 10, 1, 10, 0.6);
  equipCarFists();
}
function doRoar() {
  if (!moveUnlocked('roar')) { toast('Locked', 'Trumpet Roar unlocks in level 3', 1); return; }
  if (player.roarCd > 0) return;
  const lvl = up('roar');
  player.roarCd = 10 - lvl * 2; player.roarT = 1.2;
  const R = (32 + lvl * 9) * player.scale;
  SFX.roar(); ring(player.pos, R, 0xc8ffa0, 0.8); ring(player.pos, R * 0.6, 0xffffff, 0.6); cam.shake = Math.max(cam.shake, 1);
  let stunned = 0;
  for (const e of LV.enemies) { const d = e.pos.distanceTo(player.pos); if (d < R && e.alive) { stunned++; e.stun = e.boss ? 1 : 3 + lvl; hitEnemy(e, 30 * dmgMult(), player.pos, 40); } }
  LV.stats.roarBest = Math.max(LV.stats.roarBest, stunned); panicAt(player.pos, R);
  for (const b of LV.buildings) if (b.alive && !b.collapsing && distToBox(player.pos.x, player.pos.z, b) < R) hitBuilding(b, 30 * dmgMult(), null, true);
  for (const p of LV.props) if ((p.state === 'park' || p.state === 'drive' || p.state === 'wreck') && p.pos.distanceTo(player.pos) < R * 0.7) { const v = p.pos.clone().sub(player.pos).setY(0).normalize().multiplyScalar(25).setY(14); launchProp(p, v); }
}
function doRage() {
  if (!moveUnlocked('rage')) { toast('Locked', 'JUMBO RAGE unlocks in level 4', 1); return; }
  if (player.rage < 100 || player.rageT > 0) { if (player.rage < 100) toast('Rage not full', null, 0.7); return; }
  player.rageT = 12 + up('rage') * 5; player.rage = 100;
  SFX.rage(); toast('JUMBO RAGE!', null, 1.4); ring(player.pos, 40, 0x5adf3a, 1); cam.shake = 1.5;
}
function groundPound() {
  const lvl = up('stomp'), sc = player.scale, R = (11 + lvl * 3) * sc;
  const dmg = 55 * (1 + lvl * 0.3) * dmgMult() * (player.pounding ? 1.6 : 0.6);
  SFX.stomp(); ring(player.pos, R, 0xffd8a0, 0.6); cam.shake = Math.max(cam.shake, player.pounding ? 1.4 : 0.5);
  for (let i = 0; i < 14; i++) puff(new T.Vector3(player.pos.x + rand(-R, R) * 0.5, 0.5, player.pos.z + rand(-R, R) * 0.5), 0xa89a88, rand(3, 6), 1.2, new T.Vector3(rand(-10, 10), 2, rand(-10, 10)));
  if (!player.pounding) return;
  debris(player.pos, 12, 3, 14, 0.8); panicAt(player.pos, R * 2);
  for (const b of LV.buildings) if (b.alive && !b.collapsing && distToBox(player.pos.x, player.pos.z, b) < R) { hitBuilding(b, dmg, new T.Vector3(player.pos.x, 2, player.pos.z), true); LV.stats.poundHits++; }
  for (const e of LV.enemies) if (!e.fly && e.alive && e.pos.distanceTo(player.pos) < R) { hitEnemy(e, dmg, player.pos, 35); LV.stats.poundHits++; }
  for (const p of LV.props) if ((p.state === 'park' || p.state === 'drive' || p.state === 'wreck') && p.pos.distanceTo(player.pos) < R) launchProp(p, new T.Vector3(rand(-6, 6), 22, rand(-6, 6)));
}

function updatePlayer(dt) {
  const P = player, sc = P.scale;
  P.punchCd -= dt; P.punchT -= dt; P.roarCd -= dt; P.roarT -= dt; P.hurtT -= dt; P.regenDelay -= dt; P.grabT -= dt;
  if (P.dead) return;
  if (P.regenDelay <= 0 && P.hp < P.maxHp) P.hp = Math.min(P.maxHp, P.hp + 2.5 * dt);
  if (P.rageT > 0) { P.rageT -= dt; P.rage = Math.max(0, 100 * P.rageT / (12 + up('rage') * 5)); if (P.rageT <= 0) { P.rage = 0; toast('Rage over', null, 0.8); } }
  P.scale = lerp(P.scale, P.rageT > 0 ? 1.6 : 1, dt * 3);
  // movement input
  let mx = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + GP.mx, mz = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) - GP.mz;
  const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
  const f = camFwd(), r = new T.Vector3(Math.cos(cam.yaw), 0, -Math.sin(cam.yaw));
  const dir = new T.Vector3().addScaledVector(f, mz).addScaledVector(r, mx);
  const wantCharge = (held.charge > 0 || GP.charge) && P.stamina > 5 && (dir.lengthSq() > 0.01 || P.charging);
  P.charging = wantCharge;
  if (P.charging) { P.stamina -= dt * (34 - up('stampede') * 4); if (P.stamina <= 0) P.charging = false; }
  else P.stamina = Math.min(100, P.stamina + dt * 22);
  let speed = P.charging ? 40 + up('stampede') * 3 : 15;
  speed *= (P.rageT > 0 ? 1.2 : 1);
  if (P.charging && dir.lengthSq() < 0.01) dir.copy(fwd());
  if (dir.lengthSq() > 0.001) {
    dir.normalize();
    P.facing = lerpAngle(P.facing, Math.atan2(dir.x, dir.z), dt * (P.charging ? 5 : 10));
    const mv = P.charging ? fwd() : dir;
    P.pos.x += mv.x * speed * dt; P.pos.z += mv.z * speed * dt;
    P.walk += dt * (P.charging ? 14 : 8);
    P.moving = true;
    if (P.charging && Math.random() < 0.5) puff(new T.Vector3(P.pos.x, 0.5, P.pos.z), 0xa89a88, 3, 0.8, new T.Vector3(rand(-2, 2), 1, rand(-2, 2)));
  } else P.moving = false;
  // jump / glide / pound
  if (pressed.has('jump')) {
    if (P.onGround) { P.vy = 30; P.onGround = false; P.pounding = false; SFX.jump(); }
    else if (!P.pounding) { P.pounding = true; P.vy = -65; }
  }
  const jumpHeld = keys.Space || GP.jump;
  P.vy -= 55 * dt;
  P.gliding = !P.onGround && !P.pounding && jumpHeld && P.vy < 0;
  if (P.gliding) P.vy = Math.max(P.vy, -5);
  P.pos.y += P.vy * dt;
  if (P.pos.y <= 0) {
    if (!P.onGround) groundPound();
    P.pos.y = 0; P.vy = 0; P.onGround = true; P.pounding = false;
  }
  // stand on rooftops
  for (const b of LV.buildings) {
    if (!b.alive || b.collapsing) continue;
    if (Math.abs(P.pos.x - b.x) < b.w / 2 && Math.abs(P.pos.z - b.z) < b.d / 2 && P.pos.y <= b.h && P.pos.y > b.h - 3 && P.vy <= 0) {
      if (!P.onGround) groundPound();
      P.pos.y = b.h; P.vy = 0; P.onGround = true; P.pounding = false;
    }
  }
  if (P.onGround && P.pos.y > 0) { // walked off a roof?
    const on = LV.buildings.some(b => b.alive && !b.collapsing && Math.abs(P.pos.x - b.x) < b.w / 2 && Math.abs(P.pos.z - b.z) < b.d / 2 && Math.abs(P.pos.y - b.h) < 0.5);
    if (!on) P.onGround = false;
  }
  // collide + charge damage
  const hitB = collideBuildings(P.pos, 2.8 * sc, true);
  P.chargeTick -= dt;
  if (hitB && P.charging && P.chargeTick <= 0) {
    P.chargeTick = 0.18;
    hitBuilding(hitB, 50 * (1 + up('stampede') * 0.35) * dmgMult(), new T.Vector3(P.pos.x + fwd().x * 3, 3, P.pos.z + fwd().z * 3), true);
    SFX.punch(); cam.shake = Math.max(cam.shake, 0.5);
  }
  if (P.charging) {
    for (const e of LV.enemies) if (!e.fly && e.pos.distanceTo(P.pos) < e.r + 3.5 * sc && (e.lastRam || 0) < LV.time - 0.5) { e.lastRam = LV.time; hitEnemy(e, 45 * (1 + up('stampede') * 0.35) * dmgMult(), P.pos, 45); }
    for (const p of LV.props) if ((p.state === 'park' || p.state === 'drive' || p.state === 'wreck') && p.pos.distanceTo(P.pos) < 4.5 * sc) launchProp(p, fwd().multiplyScalar(30).setY(14));
  }
  P.pos.x = clamp(P.pos.x, -LV.S - 4, LV.S + 4); P.pos.z = clamp(P.pos.z, -LV.S - 4, LV.S + 4);
  // actions
  if ((pressed.has('punch') || mouseDown || held.punch > 0 || GP.punch) && P.punchCd <= 0) { if (P.holding) doThrow(); else doPunch(); }
  if (pressed.has('grab')) doGrab();
  if (pressed.has('fists')) doCarFists();
  if (pressed.has('roar')) doRoar();
  if (pressed.has('rage')) doRage();
  animatePlayer(dt);
}
function animatePlayer(dt) {
  const P = player, t = performance.now() / 1000;
  PM.root.position.copy(P.pos);
  PM.root.rotation.y = P.facing;
  PM.root.scale.setScalar(P.scale);
  const sw = Math.sin(P.walk), amp = (P.moving ? 1 : 0) * (P.onGround ? 1 : 0.2);
  [1, -1, -1, 1].forEach((sg, i) => { PM.legs[i].rotation.x = lerp(PM.legs[i].rotation.x, sg * sw * 0.55 * amp * (PM.legSwing || 1), Math.min(1, dt * 12)); });
  PM.root.position.y += Math.abs(Math.cos(P.walk)) * 0.25 * amp;
  PM.root.rotation.x = P.charging ? 0.12 : P.pounding ? -0.2 : 0;
  PM.tail.rotation.z = Math.sin(t * 3) * 0.3;
  // trunk
  const curl = P.roarT > 0 ? -0.42 : P.holding ? -0.3 : P.grabT > 0 ? -0.38 : 0;
  PM.trunk.forEach((s, k) => { s.rotation.x = lerp(s.rotation.x, PM.skinned ? (curl + Math.sin(t * 2 + k * 0.6) * 0.1) * PM.trunkGain[k] : curl + Math.sin(t * 2 + k * 0.6) * 0.08 + (k > 5 && !curl ? -0.35 : 0), dt * 8); });
  // ears
  const flap = P.gliding || P.roarT > 0 ? Math.sin(t * 22) * 0.6 : Math.sin(t * 1.5) * 0.08;
  PM.ears[0].rotation.y = -flap; PM.ears[1].rotation.y = flap;
  // arms
  if (PM.liftPose && P.holding) PM.liftPose(Math.min(1, dt * 14));
  else PM.arms.forEach((a, i) => {
    let sx = -0.25 + Math.sin(t * 2 + i) * 0.05, ex = -0.9, sz = a.side * 0.25;
    if (P.holding) { sx = -2.9; ex = -0.3; sz = a.side * 0.35; }
    else if (P.punchT > 0 && P.punchArm === i) { sx = -1.6; ex = -0.05; sz = a.side * -0.1; }
    else if (P.roarT > 0) { sx = -2.2; ex = -1.2; sz = a.side * 0.8; }
    else if (P.charging) { sx = 0.5; ex = -1.3; }
    a.sh.rotation.x = lerp(a.sh.rotation.x, sx, dt * 18); a.elbow.rotation.x = lerp(a.elbow.rotation.x, ex, dt * 18);
    a.sh.rotation.z = lerp(a.sh.rotation.z, sz * (PM.skinned ? 0.4 : 1), dt * 12);
  });
  PM.torso.rotation.y = P.punchT > 0 ? (P.punchArm ? -0.3 : 0.3) : 0;
  PM.held.rotation.y = Math.sin(t * 2) * 0.1;
  PM.rim.power.value = lerp(PM.rim.power.value, P.rageT > 0 ? 1.3 + Math.sin(t * 8) * 0.35 : P.hurtT > 0 ? 0.9 : 0.2, Math.min(1, dt * 6));
}

/* ================= props update ================= */
function updateProps(dt) {
  for (const p of LV.props) {
    if (p.state === 'drive') {
      const near = Math.hypot(p.pos.x - player.pos.x, p.pos.z - player.pos.z) < 18;
      if (!near) {
        const v = 11 * dt * p.drive.sgn;
        if (p.drive.axis === 'z') { p.pos.z += v; if (p.pos.z > LV.S) p.pos.z = -LV.S; if (p.pos.z < -LV.S) p.pos.z = LV.S; p.m.rotation.y = p.drive.sgn > 0 ? 0 : Math.PI; }
        else { p.pos.x += v; if (p.pos.x > LV.S) p.pos.x = -LV.S; if (p.pos.x < -LV.S) p.pos.x = LV.S; p.m.rotation.y = p.drive.sgn > 0 ? Math.PI / 2 : -Math.PI / 2; }
      }
    } else if (p.state === 'fly') {
      p.t += dt; p.vel.y -= 40 * dt; p.pos.addScaledVector(p.vel, dt);
      p.m.rotation.x += p.spin.x * dt; p.m.rotation.y += p.spin.y * dt; p.m.rotation.z += p.spin.z * dt;
      const dmg = (p.kind === 'bus' ? 170 : 120) * (1 + up('trunk') * 0.3) * (player.rageT > 0 ? 2 : 1);
      let hit = false;
      for (const b of LV.buildings) if (b.alive && !b.collapsing && p.pos.y < b.h && distToBox(p.pos.x, p.pos.z, b) < 1.5) { hitBuilding(b, dmg, p.pos.clone(), true); hit = true; break; }
      if (!hit) for (const e of LV.enemies) { if (!e.alive) continue; const ey = e.fly ? e.pos.y : 1.5; if (Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z) < e.r + 2 && Math.abs(ey - p.pos.y) < e.r + 3) { hitEnemy(e, dmg, p.pos, 30); hit = true; break; } }
      if (hit && p.thrown) LV.stats.throwHits++;
      if (hit || (p.pos.y <= 0.4 && p.vel.y < 0 && p.t > 0.15)) {
        panicAt(p.pos, 30);
        if (hit || p.vel.length() > 25) {
          explosionFX(p.pos, 1); SFX.boom(); cam.shake = Math.max(cam.shake, 0.4);
          for (const b of LV.buildings) if (b.alive && !b.collapsing && distToBox(p.pos.x, p.pos.z, b) < 6) hitBuilding(b, 25, null, true);
          for (const e of LV.enemies) if (e.alive && e.pos.distanceTo(p.pos) < 7) hitEnemy(e, 30, p.pos, 20);
        }
        p.pos.y = 0; p.state = 'wreck'; p.t = 0; p.m.rotation.x = 0; p.m.rotation.z = Math.random() < 0.5 ? Math.PI : 0; if (p.m.rotation.z) p.pos.y = 2;
        p.m.traverse(o => { if (o.isMesh) o.material = M.mat(0x2a2624, { roughness: 1 }); });
      }
      if (p.t > 6) { p.state = 'wreck'; p.pos.y = 0; }
    } else if (p.state === 'wreck') {
      p.t += dt; if (p.t > 25) removeProp(p);
      else if (Math.random() < dt * 2 && p.t < 8) puff(new T.Vector3(p.pos.x, p.pos.y + 1.5, p.pos.z), 0x333333, 2, 1.5, new T.Vector3(0, 3, 0));
    }
  }
  LV.props = LV.props.filter(p => p.state !== 'gone');
}

/* ================= camera ================= */
function updateCamera(dt) {
  const turn = ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0)) * 2.2 - GP.lx * 3;
  cam.yaw += turn * dt;
  cam.pitch = clamp(cam.pitch + (((keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0)) * 1.2 + GP.ly * 1.8) * dt, 0.05, 1.2);
  const dist = cam.dist * (0.7 + 0.3 * player.scale) * (player.charging ? 1.1 : 1);
  const tgt = new T.Vector3(player.pos.x, player.pos.y + 7 * player.scale, player.pos.z);
  const want = new T.Vector3(tgt.x + Math.sin(cam.yaw) * Math.cos(cam.pitch) * dist, tgt.y + Math.sin(cam.pitch) * dist, tgt.z + Math.cos(cam.yaw) * Math.cos(cam.pitch) * dist);
  want.y = Math.max(want.y, 2);
  camera.position.lerp(want, Math.min(1, dt * 10));
  cam.shake = Math.max(0, cam.shake - dt * 2.5);
  const s = cam.shake * cam.shake * 1.2;
  camera.position.x += rand(-s, s); camera.position.y += rand(-s, s);
  camera.lookAt(tgt);
  camera.fov = lerp(camera.fov, player.charging ? 72 : 62, dt * 4); camera.updateProjectionMatrix();
  if (LV) { LV.sun.position.copy(player.pos).add(LV.sunOff); LV.sun.target.position.copy(player.pos); }
  if (LV) {
    fadeBlockers(tgt, camera.position);
    LV.fill.position.set(lerp(player.pos.x, camera.position.x, 0.4), player.pos.y + 9 * player.scale, lerp(player.pos.z, camera.position.z, 0.4));
  }
}
/* buildings between the camera and Elephantman turn see-through */
function segHitsBox(ax, az, bx, bz, b, pad) {
  let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az;
  const test = (p, q) => { if (p === 0) return q >= 0; const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } return true; };
  return test(-dx, ax - (b.x - b.w / 2 - pad)) && test(dx, (b.x + b.w / 2 + pad) - ax) && test(-dz, az - (b.z - b.d / 2 - pad)) && test(dz, (b.z + b.d / 2 + pad) - az);
}
function fadeBlockers(tgt, cp) {
  for (const b of LV.buildings) {
    if (!b.alive) continue;
    const block = !b.collapsing && b.h > Math.min(tgt.y, cp.y) - 2 && segHitsBox(tgt.x, tgt.z, cp.x, cp.z, b, 1.5);
    if (block !== !!b.faded) {
      b.faded = block;
      b.mats.forEach(m => { const dec = !!m.userData.decal; m.transparent = block || dec; m.opacity = block ? 0.22 : 1; m.depthWrite = !block && !dec; m.needsUpdate = true; });
    }
  }
}

/* ================= HUD ================= */
const moveEls = {};
function buildMoveBar() {
  const box = $('moves'); box.innerHTML = '';
  for (const m of D.MOVES) {
    const el = document.createElement('div'); el.className = 'mv';
    const k = document.createElement('span'); k.className = 'k'; k.textContent = GP.active ? m.pad : m.key.split(' / ')[0];
    const n = document.createElement('span'); n.textContent = m.name.replace(' / Ground Pound / Ear Glide', '');
    const cd = document.createElement('i'); cd.className = 'cd';
    el.append(k, n, cd); box.append(el); moveEls[m.id] = { el, cd };
  }
}
function updateHUD() {
  const P = player;
  $('hpFill').style.width = (100 * P.hp / P.maxHp) + '%';
  $('hpTxt').textContent = 'HEALTH ' + Math.ceil(P.hp) + ' / ' + Math.round(P.maxHp);
  $('rageFill').style.width = P.rage + '%';
  $('rageFill').classList.toggle('full', P.rage >= 100 && P.rageT <= 0 && moveUnlocked('rage'));
  $('rageTxt').textContent = !moveUnlocked('rage') ? 'RAGE (unlocks in level 4)' : P.rageT > 0 ? 'JUMBO RAGE!' : P.rage >= 100 ? 'RAGE FULL: press Q / RT' : 'RAGE';
  $('stamFill').style.width = P.stamina + '%';
  const stars = curStars(); let w = ''; for (let i = 0; i < LV.L.heatMax; i++) w += i < stars ? '<b>★</b>' : '★';
  $('wanted').innerHTML = w;
  $('cash').textContent = '$' + save.cash.toLocaleString();
  const c = $('combo'); c.textContent = LV.combo > 1 ? 'COMBO x' + LV.combo : ''; c.classList.toggle('on', LV.combo > 1);
  if (LV.boss) $('bossFill').style.width = Math.max(0, 100 * LV.boss.hp / LV.boss.maxHp) + '%';
  $('hurt').style.opacity = P.hurtT > 0 ? 0.8 : P.hp < P.maxHp * 0.25 ? 0.35 : 0;
  $('rageGlow').style.opacity = P.rageT > 0 ? 1 : 0;
  const cds = { roar: P.roarCd > 0 ? P.roarCd / (10 - up('roar') * 2) : 0, rage: P.rageT > 0 ? 0 : 1 - P.rage / 100, charge: 1 - P.stamina / 100, carfists: 0, punch: 0, grab: 0, jump: 0 };
  for (const m of D.MOVES) {
    const o = moveEls[m.id]; if (!o) continue;
    const un = moveUnlocked(m.id);
    o.el.classList.toggle('lock', !un);
    o.cd.style.height = (un ? clamp(cds[m.id] || 0, 0, 1) * 100 : 0) + '%';
    o.el.classList.toggle('ready', un && (m.id === 'rage' ? P.rage >= 100 : m.id === 'carfists' ? P.carFists > 0 : m.id === 'roar' ? P.roarCd <= 0 : false));
  }
  if (P.carFists > 0) moveEls.carfists.el.querySelector('span:last-of-type').textContent = 'Car Fists x' + P.carFists;
  else moveEls.carfists.el.querySelector('span:last-of-type').textContent = 'Car Fists';
  updateObjectiveText();
}
function updateObjectiveText() {
  if (!LV) return;
  const g = LV.L.goal;
  $('objTitle').textContent = LV.L.name;
  let t = g.text;
  if (g.type === 'smash') t += ' (' + Math.min(LV.destroyed, g.count) + '/' + g.count + ')';
  if (g.type === 'targets') t += ' (' + (LV.targets - LV.targetsLeft) + '/' + LV.targets + ')';
  if (g.type === 'boss' && !LV.bossSpawned) t += '. Smash the city to draw it out.';
  $('objText').textContent = t;
  const lines = bonusLines(false), key = lines.map(l => (l.done ? 1 : 0) + l.text).join('|');
  if (key !== LV.bonusKey) {
    LV.bonusKey = key; const box = $('bonusList'); box.innerHTML = '';
    lines.forEach(l => { const d = document.createElement('div'); d.className = l.done ? 'done' : ''; d.textContent = (l.done ? '✓ ' : '☆ ') + l.text; box.append(d); });
  }
}
const mini = $('mini').getContext('2d');
function drawMinimap() {
  const W = 160, R = 140, sc = W / R / 2;
  mini.clearRect(0, 0, W, W);
  mini.save(); mini.beginPath(); mini.arc(80, 80, 78, 0, Math.PI * 2); mini.clip();
  mini.fillStyle = 'rgba(20,24,36,.7)'; mini.fillRect(0, 0, W, W);
  mini.translate(80, 80); mini.rotate(cam.yaw);
  const px = player.pos.x, pz = player.pos.z;
  for (const b of LV.buildings) {
    if (!b.alive) continue;
    const x = (b.x - px) * sc, z = (b.z - pz) * sc;
    if (Math.abs(x) > 120 || Math.abs(z) > 120) continue;
    mini.fillStyle = b.target ? '#ffc83a' : b.collapsing ? '#553' : 'rgba(200,210,230,' + (0.3 + 0.5 * b.hp / b.maxHp) + ')';
    mini.fillRect(x - b.w * sc / 2, z - b.d * sc / 2, b.w * sc, b.d * sc);
  }
  for (const e of LV.enemies) {
    let x = (e.pos.x - px) * sc, z = (e.pos.z - pz) * sc; const d = Math.hypot(x, z);
    if (d > 74) { x *= 74 / d; z *= 74 / d; }
    mini.fillStyle = e.boss ? '#ff2a2a' : e.fly ? '#ff9a3a' : '#ff5a5a';
    mini.beginPath(); mini.arc(x, z, e.boss ? 6 : e.def.foot ? 1.8 : 3, 0, 7); mini.fill();
  }
  mini.rotate(-player.facing);
  mini.fillStyle = '#5adf3a'; mini.strokeStyle = '#000'; mini.lineWidth = 1.5; mini.beginPath();
  mini.moveTo(0, 9); mini.lineTo(6, -5); mini.lineTo(-6, -5); mini.closePath(); mini.fill(); mini.stroke();
  mini.restore();
}
/* floating health bars over buildings and enemies */
const projV = new T.Vector3();
function drawBars() {
  bctx.clearRect(0, 0, bars.width, bars.height);
  if (state !== 'play' && state !== 'paused') return;
  const list = [];
  for (const b of LV.buildings) {
    if (!b.alive || b.collapsing) continue;
    const d = Math.hypot(b.x - player.pos.x, b.z - player.pos.z);
    if (d > 130 || (d > 45 && b.hp >= b.maxHp && !b.target)) continue;
    list.push({ x: b.x, y: b.h + 3, z: b.z, k: b.hp / b.maxHp, d, w: b.target ? 90 : 64, gold: b.target });
  }
  for (const e of LV.enemies) {
    if (!e.alive || e.boss || e.hp >= e.maxHp) continue;
    list.push({ x: e.pos.x, y: e.pos.y + (e.def.foot ? 3.5 : e.fly ? 4 : 4.5), z: e.pos.z, k: e.hp / e.maxHp, d: e.pos.distanceTo(player.pos), w: 36, enemy: true });
  }
  list.sort((a, b) => a.d - b.d);
  for (const it of list.slice(0, 40)) {
    projV.set(it.x, it.y, it.z).project(camera);
    if (projV.z > 1 || projV.z < -1) continue;
    const sx = (projV.x * 0.5 + 0.5) * bars.width, sy = (-projV.y * 0.5 + 0.5) * bars.height;
    if (sx < -100 || sx > bars.width + 100 || sy < -20 || sy > bars.height) continue;
    const w = it.w * clamp(70 / Math.max(it.d, 30), 0.55, 1.4), h = it.enemy ? 5 : 8;
    bctx.fillStyle = 'rgba(0,0,0,.7)'; bctx.fillRect(sx - w / 2 - 2, sy - 2, w + 4, h + 4);
    bctx.fillStyle = it.enemy ? '#ff4a3a' : it.k > 0.6 ? '#5adf3a' : it.k > 0.3 ? '#ffc83a' : '#ff4a3a';
    bctx.fillRect(sx - w / 2, sy, w * clamp(it.k, 0, 1), h);
    if (it.gold) { bctx.strokeStyle = '#ffc83a'; bctx.lineWidth = 2; bctx.strokeRect(sx - w / 2 - 2, sy - 2, w + 4, h + 4); }
  }
}

/* ================= game flow ================= */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hide'));
  if (id) { $(id).classList.remove('hide'); const b = $(id).querySelector('.btn.go') || $(id).querySelector('button'); if (b) setTimeout(() => b.focus({ preventScroll: true }), 30); }
}
let screenBack = 'title';
let storyQueue = [], storyIdx = 0, storyThen = null, storyLevel = 0;
function playStory(key, then) {
  const panels = D.STORY[key]; if (!panels) { then(); return; }
  storyQueue = panels; storyIdx = 0; storyThen = then; storyLevel = key;
  state = 'story'; showScreen('story'); renderStory();
}
function renderStory() {
  const [title, text] = storyQueue[storyIdx];
  const L = D.LEVELS[storyLevel];
  $('storyPlace').textContent = L ? 'Level ' + (storyLevel + 1) + ' · ' + L.place : 'Epilogue';
  $('storyNum').textContent = L ? String(storyLevel + 1) : '★';
  $('storyTitle').textContent = title; $('storyText').textContent = text;
  $('storyDots').innerHTML = storyQueue.map((_, i) => '<i class="' + (i === storyIdx ? 'on' : '') + '"></i>').join('');
  $('bNext').textContent = storyIdx === storyQueue.length - 1 ? (L ? 'Smash!' : 'Finish') : 'Next';
}
$('bNext').onclick = () => { storyIdx++; if (storyIdx >= storyQueue.length) storyThen(); else renderStory(); };
$('bSkip').onclick = () => storyThen();

function startLevel(i) {
  i = clamp(i, 0, D.LEVELS.length - 1);
  playStory(i, () => beginLevel(i));
}
function beginLevel(i) {
  buildLevel(i);
  save.unlocked = Math.max(save.unlocked, i); persist();
  showScreen(null); $('hud').classList.remove('hide'); $('bossBar').classList.add('hide');
  buildMoveBar();
  state = 'play';
  const L = D.LEVELS[i];
  toast('LEVEL ' + (i + 1) + ': ' + L.name.toUpperCase(), L.intro, 3.2);
}
function levelDone() {
  if (LV.done) return; LV.done = true;
  const fin = () => {
    if (state === 'paused') { setTimeout(fin, 500); return; }
    if (state !== 'play') return;
    state = 'results'; exitLock();
    const last = LV.idx === D.LEVELS.length - 1;
    if (!last) save.unlocked = Math.max(save.unlocked, LV.idx + 1);
    save.total += LV.earned; persist();
    $('hud').classList.add('hide');
    checkBonuses(true);
    const t = Math.round(LV.time), stars = LV.hurtTaken < player.maxHp * 0.5 ? 3 : LV.hurtTaken < player.maxHp * 1.5 ? 2 : 1;
    $('resTitle').textContent = last ? 'The World Is Smashed!' : 'Level Smashed!';
    $('resSub').textContent = D.LEVELS[LV.idx].place + ' · ' + '★'.repeat(stars) + '☆'.repeat(3 - stars);
    const stats = [['Buildings smashed', LV.destroyed], ['Enemies beaten', LV.kills], ['Smash Bucks earned', '$' + LV.earned.toLocaleString()], ['Time', Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0')]];
    $('resStats').innerHTML = stats.map(([a, b]) => '<div><b>' + b + '</b>' + a + '</div>').join('');
    $('bResGo').textContent = last ? 'See the ending' : 'Upgrade Shop';
    showBonusResults();
    showScreen('results');
  };
  setTimeout(fin, 2200);
}
function showBonusResults() {
  const box = $('resBonus'); box.innerHTML = '';
  const h = document.createElement('h3'); h.textContent = 'Bonus challenges'; box.append(h);
  bonusLines(true).forEach(l => { const d = document.createElement('div'); d.className = 'bl' + (l.done ? ' done' : ''); d.textContent = (l.done ? '✓ ' : '✗ ') + l.text; box.append(d); });
}
function checkGoal() {
  if (LV.done || player.dead) return;
  const g = LV.L.goal;
  if (g.type === 'smash' && LV.destroyed >= g.count) { toast('CITY SMASHED!', null, 2); levelDone(); }
  if (g.type === 'targets' && LV.targets > 0 && LV.targetsLeft <= 0) { toast('ALL CASINOS DOWN!', null, 2); levelDone(); }
  if (g.type === 'boss' && LV.bossSpawned && LV.boss && !LV.boss.alive) levelDone();
}
function gameOver() {
  if (state !== 'play') return;
  state = 'results'; exitLock(); persist(); $('hud').classList.add('hide');
  $('resTitle').textContent = 'Knocked Out!';
  $('resSub').textContent = 'You keep the Smash Bucks you collected. Buy upgrades and try again.';
  $('resStats').innerHTML = [['Buildings smashed', LV.destroyed], ['Enemies beaten', LV.kills], ['Smash Bucks earned', '$' + LV.earned.toLocaleString()]].map(([a, b]) => '<div><b>' + b + '</b>' + a + '</div>').join('');
  $('bResGo').textContent = 'Upgrade Shop'; LV.failed = true;
  showBonusResults();
  showScreen('results');
}
function exitLock() { try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) { /* ignore */ } }
let pausedAt = 0;
function pauseGame() { if (state !== 'play') return; pausedAt = performance.now(); state = 'paused'; exitLock(); showScreen('pause'); }
function resumeGame() { state = 'play'; showScreen(null); }
$('bResume').onclick = resumeGame;
$('bRestart').onclick = () => beginLevel(LV.idx);
$('bQuit').onclick = toTitle;
$('bHow2').onclick = () => { screenBack = 'pause'; showScreen('how'); };
$('bResRetry').onclick = () => beginLevel(LV.idx);
$('bResMenu').onclick = toTitle;
$('bResGo').onclick = () => {
  if (!LV.failed && LV.idx === D.LEVELS.length - 1) { playStory('end', () => { toTitle(); toast('THANKS FOR PLAYING!', null, 3); }); return; }
  openShop(LV.failed ? LV.idx : LV.idx + 1);
};
let shopNext = 0;
function openShop(next) {
  shopNext = next; state = 'shop'; screenBack = 'title'; renderShop(); showScreen('shop');
  $('bShopGo').textContent = 'Play Level ' + (next + 1) + ': ' + D.LEVELS[next].name;
}
function renderShop() {
  $('bucks').textContent = '$' + save.cash.toLocaleString();
  const grid = $('upGrid'); grid.innerHTML = '';
  for (const u of D.UPGRADES) {
    const lvl = up(u.id), max = lvl >= u.max, locked = u.needs != null && save.unlocked < u.needs, cost = max ? 0 : u.cost[lvl];
    const b = document.createElement('button');
    b.className = 'up' + (max ? ' max' : '') + (locked ? ' locked' : '') + (!max && !locked && save.cash < cost ? ' poor' : '');
    const nm = document.createElement('b'); nm.textContent = u.name;
    const ds = document.createElement('small'); ds.textContent = locked ? 'Unlocks later in the story' : u.desc;
    const pips = document.createElement('div'); pips.className = 'pips'; pips.innerHTML = Array.from({ length: u.max }, (_, i) => '<i class="' + (i < lvl ? 'on' : '') + '"></i>').join('');
    const pr = document.createElement('span'); pr.className = 'price'; pr.textContent = max ? 'MAXED' : locked ? 'Locked' : '$' + cost.toLocaleString();
    b.append(nm, ds, pips, pr);
    b.onclick = () => {
      if (max || locked) return;
      if (save.cash < cost) { tone(200, 100, 0.2, 0.1, 'square'); return; }
      save.cash -= cost; save.upg[u.id] = lvl + 1; persist(); SFX.pick(); renderShop();
      const again = [...grid.children][D.UPGRADES.indexOf(u)]; if (again) again.focus();
    };
    grid.append(b);
  }
}
$('bShopGo').onclick = () => startLevel(shopNext);
function toTitle() {
  state = 'title'; exitLock(); $('hud').classList.add('hide');
  buildLevel(0); LV.enemies.length = 0; player.pos.set(0, 0, 0);
  showScreen('title');
  $('bPlay').textContent = save.unlocked > 0 ? 'Continue: Level ' + (save.unlocked + 1) : 'Play';
}
$('bPlay').onclick = () => { audioInit(); startLevel(save.unlocked); };
$('bLevels').onclick = () => {
  screenBack = 'title';
  $('lvlGrid').innerHTML = '';
  D.LEVELS.forEach((L, i) => {
    const b = document.createElement('button'); const lock = i > save.unlocked;
    b.className = 'lvl' + (lock ? ' locked' : '');
    const t = document.createElement('b'); t.textContent = (i + 1) + '. ' + L.name;
    const got = (save.bonus[L.id] || []).filter(Boolean).length;
    const s = document.createElement('small'); s.textContent = lock ? 'Locked' : L.place + ' · ' + L.goal.text + ' · Bonus ' + got + '/3';
    b.append(t, s); b.disabled = lock;
    b.onclick = () => { audioInit(); startLevel(i); };
    $('lvlGrid').append(b);
  });
  showScreen('levels');
};
$('bShop').onclick = () => openShop(save.unlocked);
$('bHow').onclick = () => { screenBack = 'title'; showScreen('how'); };
$('bNew').onclick = () => { screenBack = 'title'; showScreen('confirm'); };
$('bYes').onclick = () => { save = freshSave(); persist(); toTitle(); };
document.querySelectorAll('[data-back]').forEach(b => (b.onclick = () => { if (screenBack === 'pause' && state === 'paused') showScreen('pause'); else toTitle(); }));

/* ================= main loop ================= */
const clock = new T.Clock();
let titleT = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05);
  pollPad(dt);
  if (pressed.has('mute')) { AU.muted = !AU.muted; toast(AU.muted ? 'Sound off' : 'Sound on', null, 0.8); }
  if (state === 'play') {
    if (pressed.has('pause')) { pressed.clear(); pauseGame(); }
    else {
      LV.time += dt;
      LV.comboT -= dt; if (LV.comboT <= 0) LV.combo = 0;
      updatePlayer(dt); updateProps(dt); updateEnemies(dt); updateShots(dt); updatePickups(dt); updateBuildings(dt); updateCivilians(dt);
      if (!LV.done) checkBonuses(false);
      checkGoal(); updateHUD(); drawMinimap();
    }
    updateCamera(dt);
  } else if (state === 'paused') {
    if (pressed.has('pause') && performance.now() - pausedAt > 400) resumeGame();
  } else if (LV && state === 'title') {
    // attract mode: orbit Elephantman
    titleT += dt;
    animatePlayer(dt);
    const a = titleT * 0.15;
    camera.position.set(Math.sin(a) * 26, 9 + Math.sin(titleT * 0.3) * 2, Math.cos(a) * 26);
    camera.lookAt(0, 6, 0);
    updateBuildings(dt);
    if (LV.sun) { LV.sun.position.copy(LV.sunOff); LV.sun.target.position.set(0, 0, 0); }
  }
  if (LV) {
    LV.skyMat.uniforms.time.value += dt;
    if (LV.decor) LV.decor.update(dt, state === 'play' ? player.pos : new T.Vector3(0, 100, 0), 3.2 * player.scale, player.charging);
  }
  updateFX(dt);
  drawBars();
  pressed.clear();
  renderer.render(scene, camera);
}
// boot
window.__em = { lv: () => LV, player, cam };
toTitle();
$('loading').classList.add('hide');
frame();
window.addEventListener('gamepadconnected', () => { GP.active = true; if (state === 'play') buildMoveBar(); toast('Controller connected', null, 1.2); });
})();

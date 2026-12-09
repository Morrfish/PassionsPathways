/* Rotdolph the Dread-Nosed Reindeer: a first-person Christmas horror escape through the North Pole's reindeer stables.
 Sequel to The 12 Frights of Xmas (same engine ideas, rebuilt for the stables). One level per reindeer; Rotdolph is the last. */
(function () {
'use strict';
const T = THREE;
const C = 3, WH = 4, EYE = 1.6, PR = 0.35;
const SAVE_KEY = 'rotdolph-v1';
const HOUR = 30; // seconds per in-game hour (12 AM -> 6 AM = 3 minutes)
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ================================================================ the stables map
 # wall  . floor  S start  D doorway  1-9 stall gates (1 Dasher ... 8 Blitzen, 9 the ninth stall)
 H hay pile (hide in it)  b stacked hay bales  t feed trough  k tack rack  Z sleigh
 Y the door back to Peppermint House (locked)  X the big barn doors (chained shut) */
const MAP = [
  '################################',
  '#...#...#...#...#..............#',
  '#.H.#...#...#.H.#..b.....H...b.#',
  '#...#...#...#...#..............#',
  '##1###2###3###4###...#####...###',
  '#..............................#',
  'Y.S............................X',
  '#..............................#',
  '##5###6###7###8####9#####D######',
  '#...#...#...#...#.....#........#',
  '#.H.#...#...#.H.#.....#.k..t.k.#',
  '#...#...#...#...#.....#........#',
  '######D#######D############D####',
  '#..............................#',
  '#..b.....H......ZZ.....b....H..#',
  '#..............................#',
  '################################',
];
const COLS = MAP[0].length, ROWS = MAP.length;
let grid = MAP.map(r => r.split(''));
const cellAt = (c, r) => (r < 0 || r >= ROWS || c < 0 || c >= COLS) ? '#' : grid[r][c];
const isDoor = ch => ch === 'D' || (ch >= '1' && ch <= '9');
const WALK = ch => ch === '.' || ch === 'S' || isDoor(ch);
const wc = i => i * C + C / 2;
const tc = v => Math.floor(v / C);
const OPAQUE = ch => ch === '#' || ch === 'X' || ch === 'Y' || ch === 'H' || ch === 'b';
const SOLID = ch => ch === '#' || ch === 'X' || ch === 'Y' || ch === 'Z';
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const STALL_NAMES = ['DASHER', 'DANCER', 'PRANCER', 'VIXEN', 'COMET', 'CUPID', 'DONNER', 'BLITZEN', 'ROTDOLPH'];

/* ================================================================ the levels (one per reindeer) */
const LEVELS = [
  { deer: 'Dasher', name: 'Dasher the Slasher', spawn: [['dasher', 1]], built: true,
    tip: 'Dasher is the fastest thing in the stables. When he spots you down a straight line, he stops, paws the ground and lowers his antlers. Then he CHARGES, and he can\'t turn. Wait for it... and sidestep at the last second. If he hits a wall, he\'s stuck for a moment: get away. The long aisles are where he is deadliest. Stalls and corners are where you are safe.' },
  { deer: 'Dancer', name: 'Dancer the Danse Macabre', spawn: [], tip: 'A rattling skeleton reindeer that moves to the beat of its hooves. You can only move on the off-beat.' },
  { deer: 'Prancer', name: 'Prancer the Pouncer', spawn: [], tip: 'Lurks in the hayloft rafters and drops from above. Watch the ceiling and listen for creaking.' },
  { deer: 'Vixen', name: 'Vixen the Vile', spawn: [], tip: 'A trickster that copies sounds: sleigh bells, doors, even your own footsteps. You can\'t trust what you hear.' },
  { deer: 'Comet', name: 'Comet the Scorched', spawn: [], tip: 'Burns as it runs and leaves a trail of fire that lights the stables but blocks your path.' },
  { deer: 'Cupid', name: 'Cupid the Heart-Eater', spawn: [], tip: 'Its gaze pulls you toward it. Break eye contact before your heartbeat gives out.' },
  { deer: 'Donner', name: 'Donner the Devourer', spawn: [], tip: 'Always hungry. It follows the smell of the feed buckets you must carry to open the gates.' },
  { deer: 'Blitzen', name: 'Blitzen the Storm', spawn: [], tip: 'Lightning shows everything for a split second, then pitch black. It moves between the flashes.' },
  { deer: 'Rotdolph', name: 'Rotdolph the Dread-Nosed Reindeer', spawn: [], tip: 'His red nose lights the dark, so you see him coming. But anything that red glow touches, he sees too.' },
];

const DEFS = {
  dasher: { kind: 'charger', wander: 1.8, stalk: 2.4, charge: 9, windup: 1.0, sight: 16, reach: 1.0, stun: 2.4, who: 'Dasher the Slasher',
    death: 'Dasher was always the fastest. Nobody ever beats Dasher in a straight line.',
    deaths: ['Dasher was always the fastest. Nobody ever beats Dasher in a straight line.', 'You sidestepped a moment too late. Dasher\'s antlers don\'t miss twice.', 'Dasher lowered his antlers, and the whole barn shook.'] },
};

/* ================================================================ save */
function freshSave() { return { unlocked: 1, done: [], nl: [] }; }
function loadSave() { try { return Object.assign(freshSave(), JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) { return freshSave(); } }
let save = loadSave();
function writeSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } }

/* ================================================================ audio (all made in code, no sound files) */
const AU = { ctx: null, master: null, on: true, noise: null, drone: null };
function initAudio() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  const ctx = AU.ctx = new Ctx();
  AU.master = ctx.createGain(); AU.master.gain.value = AU.on ? 0.85 : 0; AU.master.connect(ctx.destination);
  const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  AU.noise = buf;
  // low drone + the North Pole wind howling through the barn boards
  const dg = ctx.createGain(); dg.gain.value = 0.0; dg.connect(AU.master);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 200; lp.connect(dg);
  [49, 49.5, 73.4].forEach(f => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(); });
  const wn = ctx.createBufferSource(); wn.buffer = buf; wn.loop = true;
  const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 650; wf.Q.value = 1.4;
  const wg = ctx.createGain(); wg.gain.value = 0.55; wn.connect(wf); wf.connect(wg); wg.connect(dg); wn.start();
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09; const lg = ctx.createGain(); lg.gain.value = 420; lfo.connect(lg); lg.connect(wf.frequency); lfo.start();
  AU.drone = dg;
}
function setSound(on) { AU.on = on; if (AU.master) AU.master.gain.setTargetAtTime(on ? 0.85 : 0, AU.ctx.currentTime, 0.05); }
function out(pan) {
  const ctx = AU.ctx;
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); p.connect(AU.master); return p; }
  return AU.master;
}
function tone(f, dur, o = {}) {
  if (!AU.ctx || !AU.on) return;
  const ctx = AU.ctx, t0 = ctx.currentTime + (o.delay || 0);
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t0);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + dur);
  if (o.detune) osc.detune.value = o.detune;
  const v = (o.vol == null ? 0.2 : o.vol);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t0 + (o.attack || 0.01));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  let node = osc;
  if (o.lp) { const f2 = ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; osc.connect(f2); node = f2; }
  node.connect(g); g.connect(out(o.pan)); osc.start(t0); osc.stop(t0 + dur + 0.05);
}
function noise(dur, o = {}) {
  if (!AU.ctx || !AU.on) return;
  const ctx = AU.ctx, t0 = ctx.currentTime + (o.delay || 0);
  const src = ctx.createBufferSource(); src.buffer = AU.noise; src.playbackRate.value = o.rate || 1;
  const f = ctx.createBiquadFilter(); f.type = o.ft || 'lowpass'; f.frequency.setValueAtTime(o.f || 1000, t0); f.Q.value = o.q || 0.7;
  if (o.fto) f.frequency.exponentialRampToValueAtTime(o.fto, t0 + dur);
  const g = ctx.createGain(); const v = o.vol == null ? 0.2 : o.vol;
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t0 + (o.attack || 0.005));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f); f.connect(g); g.connect(out(o.pan)); src.start(t0, Math.random() * 1.5); src.stop(t0 + dur + 0.05);
}
// 3D-ish placement: volume falls off with distance, muffled behind walls, panned by angle
function spatial(x, z, range = 24) {
  const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz);
  if (d > range) return null;
  const ang = Math.atan2(dx, dz) - Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw));
  const pan = -Math.sin(ang);
  let vol = clamp(1 - d / range, 0, 1); vol *= vol;
  const clear = los(P.x, P.z, x, z);
  return { vol: vol * (clear ? 1 : 0.45), pan, lp: clear ? 0 : 900, d };
}
const SFX = {
  step(v) { noise(0.08, { f: 700, vol: v, ft: 'bandpass', q: 0.8 }); noise(0.05, { ft: 'highpass', f: 3500, vol: v * 0.4, delay: 0.02 }); }, // boots on straw
  hoof(s, hard) { if (!s) return; tone(hard ? 80 : 120, 0.09, { to: 45, vol: (hard ? 0.4 : 0.22) * s.vol, pan: s.pan }); noise(0.05, { ft: 'bandpass', f: 1400, q: 2, vol: (hard ? 0.2 : 0.1) * s.vol, pan: s.pan }); },
  snort(s) { if (!s) return; noise(0.45, { ft: 'bandpass', f: 900, q: 1.2, vol: 0.35 * s.vol, pan: s.pan, fto: 300, attack: 0.03 }); tone(90, 0.35, { to: 60, type: 'sawtooth', vol: 0.12 * s.vol, pan: s.pan, lp: 400 }); },
  scrape(s) { if (!s) return; noise(0.3, { ft: 'bandpass', f: 2200, q: 3, vol: 0.18 * s.vol, pan: s.pan, fto: 900 }); },
  bellow(s) { if (!s) return; tone(140, 0.9, { to: 70, type: 'sawtooth', vol: 0.32 * s.vol, pan: s.pan, lp: 900 }); tone(147, 0.9, { to: 72, type: 'square', vol: 0.12 * s.vol, pan: s.pan, lp: 700 }); noise(0.8, { ft: 'bandpass', f: 600, q: 1, vol: 0.2 * s.vol, pan: s.pan }); },
  crash(s) { const v = s ? s.vol : 0.6, p = s ? s.pan : 0; tone(55, 0.6, { to: 30, vol: 0.6 * v, pan: p }); noise(0.7, { ft: 'lowpass', f: 1800, vol: 0.45 * v, pan: p, fto: 200 }); noise(0.25, { ft: 'highpass', f: 2500, vol: 0.25 * v, pan: p, delay: 0.05 }); },
  hayHit(s) { const v = s ? s.vol : 0.6, p = s ? s.pan : 0; noise(0.6, { ft: 'bandpass', f: 1500, q: 0.6, vol: 0.4 * v, pan: p, fto: 600 }); tone(70, 0.3, { to: 40, vol: 0.3 * v, pan: p }); },
  jingle(s) { if (!s) return; for (let i = 0; i < 4; i++) { tone(rnd(2400, 3400), 0.18, { vol: 0.05 * s.vol, pan: s.pan, delay: i * 0.05 }); noise(0.05, { ft: 'highpass', f: 6000, vol: 0.07 * s.vol, pan: s.pan, delay: i * 0.05 }); } },
  growl(s) { if (!s) return; tone(62, 1.6, { to: 48, type: 'sawtooth', vol: 0.3 * s.vol, pan: s.pan, lp: 300, attack: 0.3 }); noise(1.4, { ft: 'lowpass', f: 250, vol: 0.25 * s.vol, pan: s.pan, attack: 0.3 }); },
  scream() { tone(240, 1.3, { to: 1300, type: 'sawtooth', vol: 0.5 }); tone(360, 1.3, { to: 1800, type: 'square', vol: 0.25, detune: 30 }); noise(1.3, { ft: 'bandpass', f: 1600, q: 0.8, vol: 0.55, fto: 4000 }); },
  heart(v) { tone(58, 0.12, { vol: 0.5 * v }); tone(52, 0.12, { vol: 0.4 * v, delay: 0.18 }); },
  battery() { tone(880, 0.08, { type: 'square', vol: 0.08 }); tone(1320, 0.1, { type: 'square', vol: 0.08, delay: 0.08 }); },
  click() { noise(0.02, { ft: 'highpass', f: 3000, vol: 0.12 }); },
  gasp() { noise(0.5, { ft: 'bandpass', f: 1200, q: 1.5, vol: 0.25, fto: 500 }); },
  rustle() { noise(0.5, { ft: 'bandpass', f: 2600, q: 0.7, vol: 0.22, fto: 1200 }); noise(0.3, { ft: 'highpass', f: 5000, vol: 0.1, delay: 0.1 }); },
  creak(s) { const v = s ? s.vol : 0.6, p = s ? s.pan : 0; tone(90, 1.4, { to: 140, type: 'sawtooth', vol: 0.18 * v, lp: 700, pan: p }); noise(1.2, { ft: 'bandpass', f: 400, q: 6, vol: 0.12 * v, pan: p }); },
  chime() { [523, 659, 784].forEach((f, i) => tone(f, 1.8, { vol: 0.08, delay: i * 0.5, type: 'triangle' })); },
  whisper() { noise(1.6, { ft: 'bandpass', f: 2600, q: 4, vol: 0.12, pan: rnd(-1, 1), attack: 0.3 }); },
  stinger() { tone(65, 2.2, { to: 49, type: 'sawtooth', vol: 0.25, lp: 500 }); noise(1.8, { ft: 'lowpass', f: 300, vol: 0.2 }); },
};
// "Jingle Bells" (1857, public domain) on an old music box, in a minor key and out of tune on purpose
const MEL = [[622, .25], [622, .25], [622, .5], [622, .25], [622, .25], [622, .5], [622, .25], [784, .25], [523, .375], [587, .125], [622, 1],
  [698, .25], [698, .25], [698, .375], [698, .125], [698, .25], [622, .25], [622, .25], [622, .125], [622, .125], [622, .25], [587, .25], [587, .25], [622, .25], [587, .5], [784, .5]];
function boxNote(f, t, vol) {
  if (!AU.ctx || !AU.on || !f) return;
  const det = rnd(-40, 40);
  tone(f, 1.1, { vol, type: 'sine', detune: det, delay: t });
  tone(f * 2, 0.5, { vol: vol * 0.35, type: 'triangle', detune: det, delay: t });
}
function playTune(vol = 0.08, tempo = 0.62) {
  if (!AU.ctx) return;
  let t = 0.1;
  MEL.forEach(([f, d]) => { boxNote(f * 0.5, t, vol); t += d * tempo * 2; });
}

/* ================================================================ renderer & scene */
const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
$('game').appendChild(renderer.domElement);
const scene = new T.Scene();
scene.background = new T.Color(0x020102);
scene.fog = new T.Fog(0x020102, 3, 26);
const camera = new T.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 90);
camera.rotation.order = 'YXZ';
scene.add(camera);
const hemi = new T.HemisphereLight(0x4a3a40, 0x140a06, 0.5);
scene.add(hemi);
const flash = new T.SpotLight(0xfff0d2, 2.4, 26, 0.46, 0.55, 1.1);
flash.position.set(0.15, -0.15, 0);
const flashTarget = new T.Object3D(); flashTarget.position.set(0, 0, -5);
camera.add(flash); camera.add(flashTarget); flash.target = flashTarget;
window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });

/* ---------- canvas textures */
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return { c, x: c.getContext('2d') }; }
function texOf(c, rx = 1, ry = 1) { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; }
// old barn boards, standing up
function boardWall() {
  const S = 512, { c, x } = cv(S, S);
  for (let i = 0; i < 8; i++) {
    const w = S / 8, base = [74, 46, 28].map(v => v + rnd(-14, 10));
    x.fillStyle = `rgb(${base})`; x.fillRect(i * w, 0, w, S);
    for (let k = 0; k < 60; k++) { x.fillStyle = `rgba(20,10,4,${rnd(0.05, 0.25)})`; x.fillRect(i * w + rnd(0, w), rnd(0, S), 1, rnd(20, 140)); }
    for (let k = 0; k < 2; k++) { const ky = rnd(40, S - 40), kx = i * w + rnd(10, w - 10); x.fillStyle = 'rgba(25,12,5,.7)'; x.beginPath(); x.ellipse(kx, ky, 4, 9, 0, 0, 7); x.fill(); }
    x.fillStyle = '#0c0603'; x.fillRect(i * w, 0, 3, S);
    // nail heads
    x.fillStyle = '#2a2a2a'; [60, S - 90].forEach(y => { x.fillRect(i * w + 8, y, 3, 3); x.fillRect(i * w + w - 12, y, 3, 3); });
  }
  // cross rail and kick board
  x.fillStyle = '#3a2112'; x.fillRect(0, S * 0.45, S, 26); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(0, S * 0.45 + 26, S, 4);
  x.fillStyle = '#26150a'; x.fillRect(0, S - 50, S, 50);
  // frost creeping in at the top, damp at the bottom
  const fr = x.createLinearGradient(0, 0, 0, 90); fr.addColorStop(0, 'rgba(200,220,235,.35)'); fr.addColorStop(1, 'rgba(200,220,235,0)'); x.fillStyle = fr; x.fillRect(0, 0, S, 90);
  const dm = x.createLinearGradient(0, S - 120, 0, S); dm.addColorStop(0, 'rgba(0,0,0,0)'); dm.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = dm; x.fillRect(0, S - 120, S, 120);
  // gouges: something with antlers has been here
  x.strokeStyle = 'rgba(15,6,3,.75)'; x.lineWidth = 3;
  for (let s = 0; s < 3; s++) { const sx = rnd(60, 420), sy = rnd(150, 300); for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(sx + k * 10, sy); x.lineTo(sx + 30 + k * 10, sy + rnd(60, 110)); x.stroke(); } }
  return texOf(c);
}
function strawTex() {
  const S = 256, { c, x } = cv(S, S); x.fillStyle = '#3a2a14'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) { x.strokeStyle = pick(['#a8843a', '#c9a24c', '#7a5a24', '#d8b860', '#5a4220']); x.globalAlpha = rnd(0.3, 0.85); x.lineWidth = rnd(1, 2); x.beginPath(); const a = rnd(0, 6.28), l = rnd(6, 22), px = rnd(0, S), py = rnd(0, S); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  x.globalAlpha = 1; return c;
}
function floorTexture() {
  const { c, x } = cv(256, 256); x.drawImage(strawTex(), 0, 0);
  // bare plank showing through the straw
  for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(40,24,12,.55)'; x.beginPath(); x.ellipse(rnd(0, 256), rnd(0, 256), rnd(20, 50), rnd(8, 20), rnd(0, 3), 0, 7); x.fill(); }
  return texOf(c, COLS * C / 5, ROWS * C / 5);
}
function ceilTexture() {
  const S = 256, { c, x } = cv(S, S);
  for (let i = 0; i < 8; i++) { x.fillStyle = `rgb(${[30, 18, 10].map(v => v + rnd(-6, 6))})`; x.fillRect(0, i * 32, S, 32); x.fillStyle = '#080402'; x.fillRect(0, i * 32, S, 2); }
  for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(180,180,180,.12)'; x.beginPath(); const px = rnd(0, S), py = rnd(0, S); x.moveTo(px, py); x.lineTo(px + rnd(-30, 30), py + rnd(-30, 30)); x.stroke(); } // cobwebs
  return texOf(c, COLS * C / 6, ROWS * C / 6);
}
function stripeTex(a, b, n = 8) {
  const S = 128, { c, x } = cv(S, S);
  x.fillStyle = a; x.fillRect(0, 0, S, S); x.fillStyle = b;
  const w = S / n;
  for (let i = -S; i < S * 2; i += w * 2) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + w, 0); x.lineTo(i + w - S, S); x.lineTo(i - S, S); x.fill(); }
  return texOf(c);
}
function glowTex(color) {
  const { c, x } = cv(64, 64); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(c);
}
const glowSprite = (color, s) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex(color), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); sp.scale.set(s, s, 1); return sp; };

/* ---------- material + mesh helpers */
const L = (c, o = {}) => new T.MeshLambertMaterial(Object.assign({ color: c }, o));
const BM = (c, o = {}) => new T.MeshBasicMaterial(Object.assign({ color: c }, o));
const SPH = (r, w = 14, h = 10, ...a) => new T.SphereGeometry(r, w, h, ...a);
const BOX = (a, b, c) => new T.BoxGeometry(a, b, c);
const CYL = (a, b, h, s = 12, ...x) => new T.CylinderGeometry(a, b, h, s, ...x);
const CONE = (r, h, s = 12, ...x) => new T.ConeGeometry(r, h, s, ...x);
function M(geo, mat, x = 0, y = 0, z = 0, parent) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (parent) parent.add(m); return m; }
const wood = L(0x5a3620), darkWood = L(0x2a170c), iron = L(0x4a4a4e);
const strawMat = new T.MeshLambertMaterial({ map: texOf(strawTex(), 1.5, 1.5) });
const baleMat = new T.MeshLambertMaterial({ map: texOf(strawTex(), 1, 1), color: 0xd8c08a });

/* ================================================================ build the stables */
const barn = new T.Group(); scene.add(barn);
const floorCells = [], hayPiles = [], roomLights = [];
let ninthDoor = null;
function buildStables() {
  const wallMat = new T.MeshLambertMaterial({ map: boardWall() });
  const walls = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ch = grid[r][c];
    if (WALK(ch)) floorCells.push([c, r]);
    if (ch === '#') { if (DIRS.some(([dc, dr]) => !SOLID(cellAt(c + dc, r + dr)) || cellAt(c + dc, r + dr) === 'Z')) walls.push([c, r]); }
  }
  const inst = new T.InstancedMesh(BOX(C, WH, C), wallMat, walls.length);
  const m4 = new T.Matrix4();
  walls.forEach(([c, r], i) => { m4.makeTranslation(wc(c), WH / 2, wc(r)); inst.setMatrixAt(i, m4); });
  barn.add(inst);
  const floor = M(new T.PlaneGeometry(COLS * C, ROWS * C), L(0xffffff, { map: floorTexture() }), COLS * C / 2, 0, ROWS * C / 2, barn); floor.rotation.x = -Math.PI / 2;
  const ceil = M(new T.PlaneGeometry(COLS * C, ROWS * C), L(0xffffff, { map: ceilTexture() }), COLS * C / 2, WH, ROWS * C / 2, barn); ceil.rotation.x = Math.PI / 2;
  // roof beams across the barn
  for (let c = 1; c < COLS; c += 3) M(BOX(0.3, 0.35, ROWS * C), darkWood, c * C, WH - 0.2, ROWS * C / 2, barn);

  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ch = grid[r][c], x = wc(c), z = wc(r);
    if (isDoor(ch)) doorway(c, r, x, z, ch);
    else if (ch === 'H') { const g = hayPile(); g.position.set(x, 0, z); g.rotation.y = rnd(0, 6); barn.add(g); hayPiles.push({ c, r, x, z, g }); }
    else if (ch === 'b') { const g = bales(); g.position.set(x, 0, z); g.rotation.y = pick([0, Math.PI / 2]) + rnd(-0.1, 0.1); barn.add(g); }
    else if (ch === 't') { const g = trough(); g.position.set(x, 0, z); g.rotation.y = rnd(-0.3, 0.3); barn.add(g); }
    else if (ch === 'k') { const g = tackRack(); g.position.set(x, 0, z); g.rotation.y = facing(c, r); barn.add(g); }
    else if (ch === 'Z' && cellAt(c - 1, r) !== 'Z') { const g = sleigh(); g.position.set(x + C / 2, 0, z); barn.add(g); }
    else if (ch === 'Y') houseDoor(x, z);
    else if (ch === 'X') barnDoors(x, z);
  }
  [[6, 6], [16, 6], [26, 6], [23, 2], [6, 2], [5, 14], [20, 14], [27, 10], [2, 10], [11, 10]].forEach(([c, r]) => lantern(wc(c), wc(r)));
}
// rotation that faces an object away from the wall it stands against
function facing(c, r) {
  const wall = DIRS.find(([dc, dr]) => cellAt(c + dc, r + dr) === '#' && WALK(cellAt(c - dc, r - dr)));
  return wall ? Math.atan2(-wall[0], -wall[1]) : 0;
}
function nameplate(text, scratched) {
  const { c, x } = cv(256, 64); x.fillStyle = '#2a1a0e'; x.fillRect(0, 0, 256, 64); x.strokeStyle = '#c9a24c'; x.lineWidth = 4; x.strokeRect(4, 4, 248, 56);
  x.fillStyle = '#e8c46a'; x.font = 'bold 34px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 34);
  if (scratched) { x.strokeStyle = '#120806'; x.lineWidth = 5; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(30 + i * 8, 8); x.lineTo(200 + i * 10, 58); x.stroke(); } x.fillStyle = '#d11a2a'; x.globalAlpha = 0.5; x.fillRect(150, 40, 60, 6); }
  return new T.Mesh(new T.PlaneGeometry(1.1, 0.28), new T.MeshLambertMaterial({ map: new T.CanvasTexture(c) }));
}
function doorway(c, r, x, z, ch) {
  const alongX = cellAt(c - 1, r) === '#' && cellAt(c + 1, r) === '#';
  const g = new T.Group(); g.position.set(x, 0, z); if (!alongX) g.rotation.y = Math.PI / 2;
  M(BOX(0.3, WH - 0.9, C), darkWood, -1.35, (WH - 0.9) / 2, 0, g); M(BOX(0.3, WH - 0.9, C), darkWood, 1.35, (WH - 0.9) / 2, 0, g);
  M(BOX(C, 0.9, C), wood, 0, WH - 0.45, 0, g);
  barn.add(g);
  if (ch === 'D') return;
  // a stall gate, swung open on its hinges, and the reindeer's name above
  const n = +ch, side = r < 6 ? 1 : -1, ninth = n === 9;
  const gate = new T.Group(); gate.position.set(x - 1.2, 0, z + side * 1.5); barn.add(gate);
  const leaf = new T.Group(); gate.add(leaf);
  for (let k = 0; k < 4; k++) M(BOX(2.3, 0.1, 0.08), wood, 1.15, 0.25 + k * 0.32, 0, leaf);
  M(BOX(0.1, 1.3, 0.1), wood, 0.05, 0.65, 0, leaf); M(BOX(0.1, 1.3, 0.1), wood, 2.25, 0.65, 0, leaf);
  const brace = M(BOX(2.5, 0.1, 0.08), wood, 1.15, 0.65, 0, leaf); brace.rotation.z = 0.48;
  if (ninth) { gate.position.set(x + 0.6, 0.05, z + side * 2.2); leaf.rotation.set(Math.PI / 2, 0.5, 0.2); ninthDoor = { c, r, x, z }; } // torn off its hinges
  else leaf.rotation.y = side * rnd(1.2, 1.7);
  const np = nameplate(STALL_NAMES[n - 1], ninth); np.position.set(x, WH - 0.95, z + side * (C / 2 + 0.02)); if (side < 0) np.rotation.y = Math.PI; barn.add(np);
  if (ninth) { // claw marks around the ninth gate
    for (let i = 0; i < 4; i++) { const cl = M(BOX(0.04, 1.0, 0.02), BM(0x080303), x + 1.6 + i * 0.16, 2.0, z + side * (C / 2 + 0.03), barn); cl.rotation.z = 0.3; }
  }
  // a snapped chain hangs where the gate used to latch
  for (let i = 0; i < 5; i++) M(new T.TorusGeometry(0.06, 0.016, 4, 8), iron, x + 1.42, 1.5 - i * 0.12, z + side * 1.55, barn).rotation.y = i % 2 ? Math.PI / 2 : 0;
}
function hayPile() {
  const g = new T.Group();
  const m = M(SPH(1.3, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), strawMat, 0, 0, 0, g); m.scale.set(1.05, 1.35, 1.05);
  for (let i = 0; i < 5; i++) { const lump = M(SPH(rnd(0.4, 0.7), 10, 8), strawMat, rnd(-0.8, 0.8), rnd(0.2, 1.0), rnd(-0.8, 0.8), g); lump.scale.y = 0.7; }
  return g;
}
function bales() {
  const g = new T.Group();
  [[0, 0.35, 0], [0, 1.05, 0.05], [0.05, 1.75, -0.05]].forEach(([bx, by, bz], i) => {
    const b = M(BOX(2.2, 0.7, 1.1), baleMat, bx, by, bz - 0.6, g); b.rotation.y = rnd(-0.08, 0.08);
    M(BOX(2.22, 0.72, 1.12), baleMat, bx + rnd(-0.1, 0.1), by, bz + 0.6, g).rotation.y = rnd(-0.08, 0.08);
    for (const s of [-0.6, 0.6]) { M(BOX(0.04, 0.73, 1.13), L(0x6a3a1a), bx + s, by, bz - 0.6, g); M(BOX(0.04, 0.73, 1.13), L(0x6a3a1a), bx + s, by, bz + 0.6, g); }
    if (i === 2) g.children[g.children.length - 1].visible = Math.random() < 0.5;
  });
  return g;
}
function trough() {
  const g = new T.Group();
  M(BOX(2.2, 0.12, 0.9), darkWood, 0, 0.5, 0, g);
  for (const s of [-1, 1]) { M(BOX(2.2, 0.5, 0.08), wood, 0, 0.75, s * 0.45, g); M(BOX(0.08, 0.5, 0.9), wood, s * 1.1, 0.75, 0, g); M(BOX(0.12, 0.5, 0.12), darkWood, s * 0.95, 0.25, 0, g); }
  M(BOX(2.0, 0.1, 0.8), L(0x6a5a2a), 0, 0.62, 0, g); // old feed
  return g;
}
function tackRack() {
  const g = new T.Group();
  M(BOX(2.4, 0.15, 0.2), darkWood, 0, 2.1, -1.3, g);
  for (let i = 0; i < 3; i++) {
    const hx = -0.8 + i * 0.8;
    M(CYL(0.03, 0.03, 0.3, 6), iron, hx, 2.0, -1.2, g).rotation.x = Math.PI / 2;
    // a harness with sleigh bells, hanging still... mostly
    const strap = M(new T.TorusGeometry(0.32, 0.04, 6, 14, Math.PI * 1.4), L(0x4a1a10), hx, 1.65, -1.15, g); strap.rotation.z = Math.PI * 0.8;
    for (let k = 0; k < 3; k++) M(SPH(0.06, 8, 6), L(0xc9a24c, { emissive: 0x2a1a00 }), hx + Math.sin(k) * 0.28, 1.4 + k * 0.08, -1.1, g);
  }
  return g;
}
function sleigh() {
  const g = new T.Group(), red = L(0x7a0a14), gold = L(0xb8902c);
  M(BOX(1.7, 0.7, 3.6), red, 0, 0.85, 0, g);
  M(BOX(1.7, 1.1, 0.25), red, 0, 1.3, -1.7, g); // high back
  const front = M(BOX(1.7, 0.25, 1.0), red, 0, 1.15, 1.9, g); front.rotation.x = -0.6;
  for (const s of [-1, 1]) {
    M(BOX(0.08, 0.08, 4.4), gold, s * 0.8, 0.12, 0.1, g);
    const curl = M(new T.TorusGeometry(0.35, 0.04, 6, 12, Math.PI), gold, s * 0.8, 0.47, 2.3, g); curl.rotation.y = Math.PI / 2;
    for (const z of [-1.2, 0, 1.2]) M(BOX(0.06, 0.5, 0.06), gold, s * 0.8, 0.38, z, g);
  }
  M(BOX(1.5, 0.12, 1.2), L(0x1a3a1a), 0, 1.25, -0.9, g); // seat
  const sack = M(SPH(0.55, 10, 8), L(0x5a4a30), 0.2, 1.5, 0.6, g); sack.scale.set(1, 0.8, 1.2);
  return g;
}
function houseDoor(x, z) {
  const g = new T.Group(); g.position.set(x + C / 2 - 0.05, 0, z); g.rotation.y = -Math.PI / 2; barn.add(g);
  M(BOX(1.4, 2.5, 0.1), new T.MeshLambertMaterial({ map: stripeTex('#efe4d2', '#c4142b', 8) }), 0, 1.25, 0, g); // Peppermint House's last door
  M(SPH(0.06, 8, 6), L(0xc9a24c), 0.5, 1.2, 0.08, g);
}
function barnDoors(x, z) {
  const g = new T.Group(); g.position.set(x - C / 2 + 0.05, 0, z); g.rotation.y = -Math.PI / 2; barn.add(g);
  for (const s of [-1, 1]) {
    const d = M(BOX(2.6, 3.4, 0.15), L(0x4a2a16), s * 1.32, 1.7, 0, g);
    const x2 = M(BOX(0.14, 3.6, 0.05), darkWood, s * 1.32, 1.7, 0.1, g); x2.rotation.z = s * 0.62;
    M(BOX(0.14, 3.6, 0.05), darkWood, s * 1.32, 1.7, 0.1, g).rotation.z = -s * 0.62;
    void d;
  }
  // a heavy chain and padlock: these lead out to the Workshop
  for (let i = 0; i < 9; i++) M(new T.TorusGeometry(0.08, 0.022, 4, 8), iron, -0.65 + i * 0.16, 1.5 + Math.sin(i / 8 * Math.PI) * -0.15, 0.16, g).rotation.y = i % 2 ? Math.PI / 2 : 0;
  M(BOX(0.25, 0.3, 0.12), L(0x8a7a3a), 0, 1.25, 0.2, g);
}
function lantern(x, z) {
  const g = new T.Group(); g.position.set(x, WH - 1.1, z); barn.add(g);
  M(CYL(0.012, 0.012, 0.9, 4), iron, 0, 0.6, 0, g);
  M(BOX(0.24, 0.04, 0.24), iron, 0, 0.18, 0, g); M(BOX(0.24, 0.04, 0.24), iron, 0, -0.18, 0, g);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) M(BOX(0.02, 0.36, 0.02), iron, a * 0.11, 0, b * 0.11, g);
  const bulb = M(SPH(0.07, 8, 6), BM(0xffb060), 0, 0, 0, g);
  const glow = glowSprite('rgba(255,170,80,0.7)', 1.1); g.add(glow);
  const l = new T.PointLight(0xffa050, 1.25, 14, 1.4); l.position.y = -0.2; g.add(l);
  roomLights.push({ l, base: 1.25, bulb, glow, flick: 0 });
}

/* ================================================================ grid helpers */
function blocked(x, z, r, player) {
  const c0 = tc(x), r0 = tc(z);
  for (let rr = r0 - 1; rr <= r0 + 1; rr++) for (let cc = c0 - 1; cc <= c0 + 1; cc++) {
    const ch = cellAt(cc, rr), cx = wc(cc), cz = wc(rr);
    if (WALK(ch)) {
      if (isDoor(ch)) { // door posts
        const alongX = cellAt(cc - 1, rr) === '#' && cellAt(cc + 1, rr) === '#';
        for (const s of [-1, 1]) {
          const px = alongX ? cx + s * 1.35 : cx, pz = alongX ? cz : cz + s * 1.35;
          const hx = alongX ? 0.15 : C / 2, hz = alongX ? C / 2 : 0.15;
          const dx = Math.max(Math.abs(x - px) - hx, 0), dz = Math.max(Math.abs(z - pz) - hz, 0);
          if (dx * dx + dz * dz < r * r) return true;
        }
      }
      continue;
    }
    const h = SOLID(ch) ? C / 2 : player ? 1.25 : 0.98; // the player can't squeeze into the gaps beside props
    const dx = Math.max(Math.abs(x - cx) - h, 0), dz = Math.max(Math.abs(z - cz) - h, 0);
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}
function moveBody(e, dx, dz, r) {
  const pl = e === P;
  if (!blocked(e.x + dx, e.z, r, pl)) e.x += dx;
  if (!blocked(e.x, e.z + dz, r, pl)) e.z += dz;
}
function los(x1, z1, x2, z2) {
  const d = Math.hypot(x2 - x1, z2 - z1), n = Math.ceil(d / 0.3);
  for (let i = 1; i < n; i++) { const t = i / n; if (OPAQUE(cellAt(tc(x1 + (x2 - x1) * t), tc(z1 + (z2 - z1) * t)))) return false; }
  return true;
}
// is there room for a reindeer to charge in a straight line from (x1,z1) to (x2,z2)? (stops `short` metres before the end)
function clearLane(x1, z1, x2, z2, r = 0.45, short = 0) {
  const d = Math.hypot(x2 - x1, z2 - z1) - short, n = Math.ceil(d / 0.4);
  if (d <= 0) return true;
  for (let i = 1; i <= n; i++) { const t = (i / n) * d / (d + short); if (blocked(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t, r)) return false; }
  return true;
}
let flow = new Int16Array(ROWS * COLS), flowT = 0;
function computeFlow(x, z) {
  flow.fill(-1);
  let sc = tc(x), sr = tc(z);
  if (!WALK(cellAt(sc, sr))) { const n = DIRS.map(([dc, dr]) => [sc + dc, sr + dr]).find(([c, r]) => WALK(cellAt(c, r))); if (n) [sc, sr] = n; }
  const q = [[sc, sr]]; flow[sr * COLS + sc] = 0;
  for (let h = 0; h < q.length; h++) {
    const [c, r] = q[h], v = flow[r * COLS + c];
    DIRS.forEach(([dc, dr]) => { const nc = c + dc, nr = r + dr; if (WALK(cellAt(nc, nr)) && flow[nr * COLS + nc] < 0) { flow[nr * COLS + nc] = v + 1; q.push([nc, nr]); } });
  }
}
const flowAt = (c, r) => (r < 0 || r >= ROWS || c < 0 || c >= COLS) ? -1 : flow[r * COLS + c];
function pathTo(c0, r0, c1, r1) {
  const prev = new Int32Array(ROWS * COLS).fill(-2), q = [[c0, r0]]; prev[r0 * COLS + c0] = -1;
  for (let h = 0; h < q.length; h++) {
    const [c, r] = q[h]; if (c === c1 && r === r1) break;
    DIRS.forEach(([dc, dr]) => { const nc = c + dc, nr = r + dr; if (WALK(cellAt(nc, nr)) && prev[nr * COLS + nc] === -2) { prev[nr * COLS + nc] = r * COLS + c; q.push([nc, nr]); } });
  }
  if (prev[r1 * COLS + c1] === -2) return null;
  const res = []; let k = r1 * COLS + c1;
  while (k >= 0) { res.push([k % COLS, Math.floor(k / COLS)]); k = prev[k]; }
  return res.reverse();
}

/* ================================================================ reindeer models (face +Z, hooves at y=0)
 One builder for all nine: fur colour, eyes, nose, antler style and harness bells change per reindeer. */
function deerModel(o = {}) {
  const g = new T.Group(), p = {}, fur = L(o.fur || 0x3a2418), dark = L(o.dark || 0x1c120c), bone = L(0xd8ccb0), ant = L(o.antler || 0x2a1a10);
  const body = M(SPH(0.55, 16, 12), fur, 0, 1.4, 0, g); body.scale.set(0.8, 0.85, 1.9);
  for (let i = 0; i < 24; i++) { const a = rnd(-1.2, 1.2), z = rnd(-0.9, 0.9); const f = M(CONE(0.05, rnd(0.16, 0.32), 4), dark, Math.sin(a) * 0.42, 1.4 + Math.cos(a) * 0.45, z, g); f.rotation.set(rnd(-0.6, 0.6), 0, -a); }
  for (let i = 0; i < 6; i++) M(CONE(0.05, 0.2, 4), bone, 0, 1.9, -0.7 + i * 0.28, g); // spine
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const rb = M(BOX(0.02, 0.5, 0.05), bone, s * 0.44, 1.32, -0.3 + i * 0.2, g); rb.rotation.z = s * 0.25; } // ribs
  p.legs = [];
  for (const [lx, lz] of [[-0.28, 0.75], [0.28, 0.75], [-0.28, -0.75], [0.28, -0.75]]) {
    const leg = new T.Group(); leg.position.set(lx, 1.2, lz); g.add(leg);
    M(CYL(0.08, 0.05, 1.2, 6), fur, 0, -0.6, 0, leg); M(BOX(0.13, 0.1, 0.16), L(0x0a0a0a), 0, -1.17, 0.03, leg);
    p.legs.push(leg);
  }
  const tail = M(CONE(0.1, 0.3, 5), dark, 0, 1.6, -1.1, g); tail.rotation.x = -2.2;
  const neck = M(CYL(0.16, 0.24, 0.9, 8), fur, 0, 1.9, 0.95, g); neck.rotation.x = 0.7;
  const head = p.head = new T.Group(); head.position.set(0, 2.25, 1.35); g.add(head);
  const skull = M(SPH(0.24, 14, 10), fur, 0, 0, 0, head); skull.scale.set(1, 1, 1.7);
  M(BOX(0.26, 0.12, 0.3), bone, 0, -0.04, 0.33, head);
  const jaw = p.jaw = new T.Group(); jaw.position.set(0, -0.12, 0.1); head.add(jaw);
  M(BOX(0.22, 0.06, 0.45), fur, 0, -0.03, 0.2, jaw);
  for (let i = 0; i < 7; i++) { const tz = 0.05 + i * 0.06; for (const s of [-1, 1]) { M(CONE(0.018, 0.08, 4), bone, s * 0.09, 0.03, tz, jaw); const up = M(CONE(0.02, 0.1, 4), bone, s * 0.1, -0.12, 0.2 + i * 0.045, head); up.rotation.x = Math.PI; } }
  if (o.nose) {
    const nose = p.nose = M(SPH(0.12, 14, 10), BM(o.nose), 0, -0.02, 0.52, head);
    p.glow = glowSprite('rgba(255,30,40,0.95)', 1.6); nose.add(p.glow);
  } else M(SPH(0.08, 10, 8), L(0x0a0606), 0, -0.02, 0.52, head);
  p.eyes = [];
  for (const s of [-1, 1]) {
    p.eyes.push(M(SPH(0.05, 8, 6), BM(o.eye || 0xfff0c0), s * 0.15, 0.08, 0.22, head)); M(SPH(0.022, 6, 4), BM(o.pupil || 0xff0010), s * 0.165, 0.08, 0.26, head);
    M(CONE(0.06, 0.2, 5), fur, s * 0.2, 0.16, -0.05, head).rotation.z = -s * 1.1; // ears
    if (o.antlers === 'blades') {
      // Dasher: long swept-back antlers honed to blades
      for (let k = 0; k < 3; k++) {
        const bl = M(BOX(0.04, 0.95 - k * 0.22, 0.1), L(0x8a9098, { emissive: 0x111418 }), s * (0.2 + k * 0.16), 0.55 + k * 0.08, -0.25 - k * 0.12, head);
        bl.rotation.set(-0.9 - k * 0.1, 0, -s * (0.35 + k * 0.25));
        const tip = M(CONE(0.05, 0.3, 4), L(0xb0b6be, { emissive: 0x1a1d22 }), s * (0.34 + k * 0.28), 0.95 + k * 0.02, -0.6 - k * 0.12, head); tip.rotation.set(-1.4, 0, -s * 0.6);
      }
    } else {
      // jagged antlers (Rotdolph's are wrapped in broken Christmas lights)
      let x = s * 0.1, y = 0.18, z = -0.05;
      for (let k = 0; k < 4; k++) {
        const len = 0.55 - k * 0.06, a = s * (0.5 + k * 0.15), b = -0.2 - k * 0.1;
        const seg = M(CYL(0.035 - k * 0.006, 0.045 - k * 0.006, len, 5), ant, 0, 0, 0, head);
        const nx = x + Math.sin(a) * len, ny = y + Math.cos(a) * len * 0.9, nz = z + b * len;
        seg.position.set((x + nx) / 2, (y + ny) / 2, (z + nz) / 2); seg.rotation.set(b, 0, -a);
        const tine = M(CONE(0.025, 0.25, 4), ant, nx, ny + 0.08, nz + 0.05, head); tine.rotation.set(0.5, 0, -s * 0.3);
        if (o.lights) M(SPH(0.03, 6, 4), BM(pick([0xff3030, 0x30ff60, 0x3070ff, 0xffd040])), nx, ny - 0.03, nz, head);
        x = nx; y = ny; z = nz;
      }
    }
  }
  if (o.bells) { // a harness of sleigh bells around the neck: you can hear him coming
    const strap = M(new T.TorusGeometry(0.3, 0.04, 6, 16), L(0x4a1a10), 0, 1.95, 1.0, g); strap.rotation.x = 0.85;
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; M(SPH(0.065, 8, 6), L(0xc9a24c, { emissive: 0x3a2400 }), Math.sin(a) * 0.32, 1.72 + Math.cos(a) * 0.08, 1.12 - Math.cos(a) * 0.05, g); }
  }
  // eye shine so you can spot one in the dark
  p.shine = glowSprite('rgba(255,60,60,0.55)', 0.5); p.shine.position.set(0, 0.1, 0.3); head.add(p.shine);
  return { g, p };
}
const MODELS = {
  dasher: () => deerModel({ fur: 0x4a4038, dark: 0x221c18, antlers: 'blades', bells: true, eye: 0xfff6e0, pupil: 0xff1020 }),
  rotdolph: () => deerModel({ fur: 0x3a2418, antlers: 'jagged', lights: true, nose: 0xff1a2a }),
};

/* ================================================================ mini map
 Each part of the barn you walk into is drawn on the map (fresh every level). It shows walls, gates,
 hay piles and batteries you've seen, never the reindeer: just a red ping when you HEAR one. */
let ROOM = null;
const NOROOM = ch => ch === '#' || ch === 'X' || ch === 'Y' || isDoor(ch);
function buildRooms() {
  ROOM = MAP.map(row => row.split('').map(() => -1)); let id = 0;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (ROOM[r][c] >= 0 || NOROOM(MAP[r][c])) continue;
    const q = [[c, r]]; ROOM[r][c] = id;
    while (q.length) { const [x, y] = q.pop(); DIRS.forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy; if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS && ROOM[ny][nx] < 0 && !NOROOM(MAP[ny][nx])) { ROOM[ny][nx] = id; q.push([nx, ny]); } }); }
    id++;
  }
}
const MAPW = { small: 5, big: 10 };
const mm = { size: 'small', t: 0, pings: [], seen: new Set() };
function mapOn() { const m = save.map || 'notnl'; return m === 'on' || (m === 'notnl' && !G.nl); }
function mapReset() { mm.seen = new Set(); mm.pings = []; }
function mapPing(x, z) { if (G.state === 'play') mm.pings.push({ x, z, t: 1.6 }); }
function mapCycle() { mm.size = mm.size === 'small' ? 'big' : mm.size === 'big' ? 'hidden' : 'small'; mm.t = 0; }
function mapLabel() { return { on: 'On', notnl: 'On (off on the Naughty List)', off: 'Off' }[save.map || 'notnl']; }
function drawMap(dt) {
  const el = $('minimap');
  if (!mapOn() || mm.size === 'hidden' || P.hidden) { el.classList.add('hide'); return; }
  el.classList.remove('hide');
  mm.pings.forEach(p => p.t -= dt); mm.pings = mm.pings.filter(p => p.t > 0);
  if (!ROOM) buildRooms();
  const pc = tc(P.x), pr = tc(P.z);
  if (ROOM[pr] && ROOM[pr][pc] >= 0) mm.seen.add(ROOM[pr][pc]);
  mm.t -= dt; if (mm.t > 0) return; mm.t = 0.08;
  const k = MAPW[mm.size];
  const show = (c, r) => {
    if (ROOM[r][c] >= 0) return mm.seen.has(ROOM[r][c]);
    return DIRS.concat([[1, 1], [1, -1], [-1, 1], [-1, -1]]).some(([dx, dy]) => { const y = r + dy, x = c + dx; return y >= 0 && y < ROWS && x >= 0 && x < COLS && ROOM[y][x] >= 0 && mm.seen.has(ROOM[y][x]); });
  };
  const W = COLS * k, H = ROWS * k;
  if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
  const x = el.getContext('2d'); x.clearRect(0, 0, W, H);
  const col = { '#': '#9a8270', X: '#e0b040', Y: '#e05060', H: '#c9a24c', b: '#a8843a', t: '#6a4a2a', k: '#6a4a2a', Z: '#a01020' };
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (!show(c, r)) continue;
    const ch = cellAt(c, r);
    x.fillStyle = isDoor(ch) ? '#e0b040' : col[ch] || 'rgba(60,40,30,.9)';
    x.fillRect(c * k, r * k, k, k);
  }
  G.batteries.forEach(b => { const c = tc(b.x), r = tc(b.z); if (show(c, r)) { x.fillStyle = '#7fffb0'; x.beginPath(); x.arc(b.x / C * k, b.z / C * k, k * 0.35, 0, 7); x.fill(); } });
  mm.pings.forEach(p => { const a = p.t / 1.6, px = p.x / C * k, pz = p.z / C * k; x.strokeStyle = `rgba(255,40,60,${a})`; x.lineWidth = 2; x.beginPath(); x.arc(px, pz, k * (0.5 + (1 - a) * 2.5), 0, 7); x.stroke(); x.fillStyle = `rgba(255,40,60,${a})`; x.beginPath(); x.arc(px, pz, k * 0.4, 0, 7); x.fill(); });
  const px = P.x / C * k, pz = P.z / C * k, fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), s = Math.max(4, k * 0.9);
  x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 1.5; x.beginPath();
  x.moveTo(px + fx * s, pz + fz * s); x.lineTo(px - fx * s * 0.6 + fz * s * 0.6, pz - fz * s * 0.6 - fx * s * 0.6); x.lineTo(px - fx * s * 0.6 - fz * s * 0.6, pz - fz * s * 0.6 + fx * s * 0.6); x.closePath(); x.fill(); x.stroke();
}

/* ================================================================ game state */
const P = { x: 0, z: 0, vx: 0, vz: 0, yaw: 0, pitch: 0, bob: 0, crouch: 0, stam: 100, stamWait: 0, bat: 100, light: true, hidden: null, breath: 100, moving: false, noise: 0, stepT: 0, speed: 0 };
let G = { state: 'title', level: 0, time: 0, monsters: [], batteries: [], danger: 0, heartT: 0, jump: null, stats: { deaths: 0 }, shake: 0, blackout: 0 };
const keys = {};
const mon = new T.Group(); scene.add(mon);

function startLevel(n, nl) {
  G.nl = !!nl;
  initAudio();
  if (G.jump) camera.remove(G.jump.g);
  camera.rotation.z = 0;
  G.level = n; G.time = 0; G.danger = 0; G.jump = null; G.shake = 0; G.blackout = 0; G.said = {};
  adaptReset();
  const s = floorCells.find(([c, r]) => MAP[r][c] === 'S');
  P.x = wc(s[0]); P.z = wc(s[1]); P.yaw = -Math.PI / 2; P.pitch = 0; P.stam = 100; P.bat = 100; P.light = true; P.hidden = null; P.breath = 100; P.crouch = 0; P.vx = P.vz = 0;
  $('hideView').classList.add('hide'); $('breathWrap').classList.add('hide'); $('warn').classList.add('hide');
  for (const k in keys) keys[k] = false;
  G.monsters.forEach(m => mon.remove(m.g)); G.monsters = [];
  G.batteries.forEach(b => scene.remove(b.g)); G.batteries = [];
  computeFlow(P.x, P.z);
  const def = LEVELS[n];
  const used = new Set();
  def.spawn.forEach(([type, count]) => { for (let i = 0; i < count + (G.nl ? 1 : 0); i++) spawnMonster(type, used); });
  const nb = G.nl ? 3 : 5;
  for (let i = 0; i < nb; i++) spawnBattery();
  G.diff = G.nl ? 1.12 : 1; G.lightMul = G.nl ? 0.5 : 1;
  G.campX = P.x; G.campZ = P.z; G.campT = 0; G.campPulse = 0; G.campWarned = false;
  G.peekT = rnd(25, 40); peek.t = 0; peek.g.visible = false;
  mapReset();
  setHud();
  showScreen(null);
  $('hud').classList.remove('hide');
  if (isTouch) $('touch').classList.remove('hide');
  G.state = 'play';
  if (AU.drone) AU.drone.gain.setTargetAtTime(0.07, AU.ctx.currentTime, 1);
  SFX.stinger();
  msg(`Stall ${n + 1}: ${def.deer} is back. Survive until 6 AM.`, 4);
  lockPointer();
}
function spawnMonster(type, used) {
  const def = DEFS[type], mdl = MODELS[type]();
  const m = { type, def, g: mdl.g, p: mdl.p, x: 0, z: 0, state: 'wander', t: 0, path: null, pi: 0, lost: 99, cool: 2, heading: rnd(0, 6.28), anim: rnd(0, 10), lastX: 0, lastZ: 0, seenX: 0, seenZ: 0, sndT: rnd(1, 3), still: 0, gait: 0 };
  let cand = floorCells.filter(([c, r]) => flowAt(c, r) >= 10 && !used.has(c + ',' + r) && !isDoor(MAP[r][c]));
  if (!cand.length) cand = floorCells.filter(([c, r]) => flowAt(c, r) >= 6);
  const [c, r] = pick(cand); used.add(c + ',' + r);
  m.x = wc(c); m.z = wc(r);
  m.g.position.set(m.x, 0, m.z);
  mon.add(m.g); G.monsters.push(m);
  return m;
}
function spawnBattery() {
  const free = ([c, r]) => !G.batteries.some(b => b.c === c && b.r === r);
  const far = floorCells.filter(([c, r]) => flowAt(c, r) >= 3 && !isDoor(grid[r][c]) && free([c, r]));
  if (!far.length) return;
  const [c, r] = pick(far);
  const g = new T.Group();
  const body = M(CYL(0.07, 0.07, 0.28, 10), L(0x1a1a1a), 0, 0, 0, g); body.rotation.z = Math.PI / 2;
  M(CYL(0.071, 0.071, 0.1, 10), L(0xc8a040), 0.09, 0, 0, g).rotation.z = Math.PI / 2;
  M(CYL(0.025, 0.025, 0.04, 8), L(0xc0c0c0), 0.16, 0, 0, g).rotation.z = Math.PI / 2;
  g.add(glowSprite('rgba(120,255,170,0.7)', 0.9));
  const x = wc(c) + rnd(-0.8, 0.8), z = wc(r) + rnd(-0.8, 0.8);
  g.position.set(x, 0.3, z); scene.add(g);
  G.batteries.push({ g, c, r, x, z, t: rnd(0, 6) });
}

/* ================================================================ the stables learn how you play
 Every trick you lean on fills a meter, and the reindeer change how they hunt to beat it.
 The meters carry over between levels. Fair rule: adapting never makes the right play useless. */
const HABITS = ['light', 'hide', 'sprint', 'sneak', 'dodge'];
const HABIT_NOTES = {
  light: ['Your flashlight is easy to spot in the dark...', 'They can see your flashlight from across the barn now.'],
  hide: ['Something is sniffing at the hay piles...', 'They know you hide in the hay. Don\'t let them see you dive in!'],
  sprint: ['The barn boards echo when you run...', 'Every running step rings through the whole stables now.'],
  sneak: ['They are listening harder...', 'Even sneaking in the dark won\'t hide you for long now.'],
  dodge: ['Dasher is learning how you dodge...', 'Dasher aims where you are GOING now. Change direction late!'],
};
function adaptReset() {
  const base = save.habits || {};
  G.adapt = { base, said: {} };
  HABITS.forEach(k => { G.adapt[k] = 0; });
}
function lvl(k) {
  const A = G.adapt; if (!A) return 0;
  return clamp((A.base[k] || 0) * 0.5 + A[k] + (G.nl ? 0.15 : 0), 0, 1);
}
function adaptAdd(k, amt) {
  const A = G.adapt; if (!A) return;
  const before = lvl(k); A[k] = Math.min(1, A[k] + amt); const after = lvl(k);
  [0.35, 0.7].forEach((t, i) => { if (before < t && after >= t && !A.said[k + i]) { A.said[k + i] = true; say([{ text: HABIT_NOTES[k][i], dur: 3.5, who: '🦌 The stables', italic: true }]); flashRed(0.15); SFX.whisper(); } });
}
function commitHabits() {
  const A = G.adapt; if (!A || A.committed) return; A.committed = true;
  save.habits = save.habits || {};
  HABITS.forEach(k => { save.habits[k] = +clamp((save.habits[k] || 0) * 0.5 + A[k] * 0.6, 0, 1).toFixed(3); });
  writeSave();
}

/* ================================================================ perception */
const _v = new T.Vector3();
function onScreen(x, y, z) {
  _v.set(x, y, z).project(camera);
  if (_v.z > 1 || Math.abs(_v.x) > 1.05 || Math.abs(_v.y) > 1.1) return false;
  return los(P.x, P.z, x, z);
}
function canSee(m, ignoreHide) {
  if (P.hidden && !ignoreHide) return false;
  const d = Math.hypot(P.x - m.x, P.z - m.z);
  let range = m.def.sight || 14;
  if (P.light && P.bat > 0) range *= 1.2 + 0.3 * lvl('light');
  else range *= 0.75;
  if (P.crouch > 0.5) range *= 0.55 + 0.25 * lvl('sneak');
  if (d > range) return false;
  if (d < 2) return true;
  return los(m.x, m.z, P.x, P.z);
}

/* ================================================================ movement helpers */
function face(m, dx, dz, dt, rate = 8) {
  const target = Math.atan2(dx, dz);
  let diff = target - m.heading; while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
  m.heading += diff * Math.min(1, dt * rate);
}
function stepToward(m, tx, tz, speed, dt) {
  const dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz);
  if (d < 0.01) return true;
  const s = Math.min(d, speed * dt);
  moveBody(m, dx / d * s, dz / d * s, 0.4);
  face(m, dx, dz, dt, 5);
  return d < 0.25;
}
function stepFlow(m, speed, dt) {
  const d = Math.hypot(P.x - m.x, P.z - m.z);
  if (d < C * 1.2 && los(m.x, m.z, P.x, P.z)) { stepToward(m, P.x, P.z, speed, dt); return; }
  const c = tc(m.x), r = tc(m.z), here = flowAt(c, r);
  let best = null, bv = here < 0 ? 9999 : here;
  DIRS.forEach(([dc, dr]) => { const v = flowAt(c + dc, r + dr); if (v >= 0 && v < bv) { bv = v; best = [c + dc, r + dr]; } });
  if (!best) { stepToward(m, P.x, P.z, speed, dt); return; }
  stepToward(m, wc(best[0]), wc(best[1]), speed, dt);
}
function navCell(m) {
  const c = tc(m.x), r = tc(m.z);
  if (WALK(cellAt(c, r))) return [c, r];
  let best = [c, r], bd = 1e9;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!WALK(cellAt(c + dc, r + dr))) continue;
    const d = (wc(c + dc) - m.x) ** 2 + (wc(r + dr) - m.z) ** 2; if (d < bd) { bd = d; best = [c + dc, r + dr]; }
  }
  return best;
}
function newWander(m, target) {
  let tgt = target;
  if (!tgt && Math.random() < 0.3 && !P.hidden) { const pc = tc(P.x), pr = tc(P.z); const near = floorCells.filter(([c, r]) => Math.abs(c - pc) <= 4 && Math.abs(r - pr) <= 4); if (near.length) tgt = pick(near); }
  if (!tgt) tgt = pick(floorCells);
  const [c0, r0] = navCell(m);
  m.path = pathTo(c0, r0, tgt[0], tgt[1]); m.pi = 0;
}
function followPath(m, speed, dt) {
  if (!m.path) { newWander(m); if (!m.path) return true; }
  if (m.pi >= m.path.length) return true;
  const [c, r] = m.path[m.pi];
  if (stepToward(m, wc(c), wc(r), speed, dt)) m.pi++;
  return m.pi >= m.path.length;
}
function sfxFor(m, name, extra) { const s = spatial(m.x, m.z); if (s) { SFX[name](s, extra); mapPing(m.x, m.z); } }
function caught(m) { if (cheat.god || G.state !== 'play') return; jumpscare(m); }
function hint(key, text, dur = 3) { if (G.said[key]) return; G.said[key] = true; msg(text, dur); }

/* ================================================================ Dasher the Slasher: the charger
 wander -> (sees you) stalk -> (straight clear line, 6.5 to 20 m) windup: paws the ground, aims, then the aim LOCKS
 -> charge: 9 m/s in a straight line, can't turn -> hits a wall: crash (stunned) / runs out of room: skid.
 Fair: stalking is slower than your walk (2.4 vs 3.0); only the telegraphed charge is faster than your sprint. */
function updateCharger(m, dt) {
  const def = m.def, diff = G.diff || 1, see = canSee(m);
  const dist = Math.hypot(P.x - m.x, P.z - m.z);
  if (see) { m.seenX = P.x; m.seenZ = P.z; m.lost = 0; } else m.lost += dt;
  m.cool = Math.max(0, m.cool - dt);
  // where does he want to charge? at you, or at the hay pile he saw you dive into
  let tx = null, tz = null, pile = null;
  if (P.hidden && m.knowsHide) { pile = P.hidden.pile; tx = pile.x; tz = pile.z; }
  else if (see) { tx = P.x; tz = P.z; }
  switch (m.state) {
    case 'wander': {
      if (followPath(m, def.wander * diff, dt)) newWander(m);
      m.gait = def.wander;
      if (tx !== null) { m.state = 'stalk'; m.path = null; sfxFor(m, 'snort'); break; }
      // he hears you running
      if (P.noise >= 15 && dist < 12 + 10 * lvl('sprint')) { m.state = 'stalk'; m.lost = 1; m.seenX = P.x; m.seenZ = P.z; m.path = null; sfxFor(m, 'snort'); break; }
      // he has learned to check the hay piles
      m.hayT = (m.hayT || rnd(8, 14)) - dt;
      if (m.hayT <= 0) {
        m.hayT = rnd(9, 15);
        if (Math.random() < lvl('hide')) {
          const hp = hayPiles.filter(h => { const d = Math.hypot(h.x - m.x, h.z - m.z); return d > 5 && d < 15 && clearLane(m.x, m.z, h.x, h.z, 0.45, 1.8); });
          if (hp.length) { const h = pick(hp); startWindup(m, h.x, h.z, h, 1.3); if (P.hidden && P.hidden.pile === h) msg('Dasher is pawing at YOUR hay pile... get out!', 2.5); }
        }
      }
      break;
    }
    case 'stalk': {
      m.gait = def.stalk;
      if (tx === null) {
        // lost sight: go to where he last saw (or heard) you
        if (!m.path) { const [c0, r0] = navCell(m); m.path = pathTo(c0, r0, tc(m.seenX), tc(m.seenZ)); m.pi = 0; }
        if (followPath(m, def.stalk * diff, dt) || m.lost > 6) { m.state = 'wander'; m.path = null; m.knowsHide = false; }
        break;
      }
      m.path = null;
      const d = Math.hypot(tx - m.x, tz - m.z);
      if (m.cool <= 0 && d >= 6.5 && d <= 20 && clearLane(m.x, m.z, tx, tz, 0.45, pile ? 1.8 : 0)) { startWindup(m, tx, tz, pile, def.windup - 0.3 * lvl('dodge')); break; }
      if (pile) { if (d > 6) stepToward(m, tx, tz, def.stalk * diff, dt); else face(m, tx - m.x, tz - m.z, dt, 4); }
      else stepFlow(m, def.stalk * diff, dt);
      if (!P.hidden && dist < def.reach + 0.3) caught(m);
      break;
    }
    case 'windup': {
      m.gait = 0; m.t -= dt;
      // aim follows you until the last moment, then it is locked in
      if (m.t > 0.35 && (tx !== null || m.pile)) {
        let ax = m.pile ? m.pile.x : tx, az = m.pile ? m.pile.z : tz;
        if (!m.pile && !P.hidden) { const lead = 0.2 * lvl('dodge'); ax += P.vx * lead; az += P.vz * lead; }
        m.aim = Math.atan2(ax - m.x, az - m.z);
      }
      face(m, Math.sin(m.aim), Math.cos(m.aim), dt, 10);
      m.paw -= dt; if (m.paw <= 0) { m.paw = 0.28; sfxFor(m, 'scrape'); sfxFor(m, 'hoof'); }
      if (!P.hidden && dist < def.reach + 0.3) { caught(m); break; }
      if (m.t <= 0) {
        m.state = 'charge'; m.run = 0; m.heading = m.aim; m.side = null;
        sfxFor(m, 'bellow'); sfxFor(m, 'jingle');
        if (!m.pile) hint('charge1', 'HERE HE COMES! Sidestep!', 1.8);
      }
      break;
    }
    case 'charge': {
      const sp = def.charge, dx = Math.sin(m.aim), dz = Math.cos(m.aim);
      let left = sp * dt;
      m.gait = sp;
      m.hoofT = (m.hoofT || 0) - dt; if (m.hoofT <= 0) { m.hoofT = 0.11; const s = spatial(m.x, m.z); if (s) SFX.hoof(s, true); G.shake = Math.max(G.shake, s ? s.vol * 0.6 : 0); }
      while (left > 0 && m.state === 'charge') {
        const st = Math.min(0.25, left); left -= st;
        const nx = m.x + dx * st, nz = m.z + dz * st;
        if (blocked(nx, nz, 0.45)) { crash(m, nx, nz); break; }
        m.x = nx; m.z = nz; m.run += st;
        if (!P.hidden && Math.hypot(P.x - m.x, P.z - m.z) < def.reach - 0.1) { caught(m); return; }
        // did you get past him? (you were beside his path as he went by)
        const along = (P.x - m.x) * dx + (P.z - m.z) * dz, side = (P.x - m.x) * dz - (P.z - m.z) * dx;
        if (m.side === null) m.side = along;
        if (m.side > 0 && along <= 0 && Math.abs(side) < 4 && !P.hidden) { m.side = -1; adaptAdd('dodge', 0.18); hint('dodge1', 'He thundered right past you! He can\'t turn while he charges.', 2.6); }
      }
      if (m.state === 'charge' && m.run > 30) { m.state = 'skid'; m.t = 0.8; }
      break;
    }
    case 'skid': {
      m.t -= dt; m.gait = 3;
      const sp = def.charge * 0.5 * Math.max(0, m.t);
      moveBody(m, Math.sin(m.aim) * sp * dt, Math.cos(m.aim) * sp * dt, 0.45);
      if (m.t <= 0) { m.state = 'stalk'; m.cool = 1.4; }
      break;
    }
    case 'crash': {
      m.t -= dt; m.gait = 0;
      if (m.t <= 0) { m.state = 'stalk'; m.cool = 1.0; m.lost = see ? 0 : 1; m.seenX = P.x; m.seenZ = P.z; }
      break;
    }
  }
  if (m.state !== 'windup' && m.state !== 'charge') m.pile = null;
  // jingling harness bells now and then, so you can hear where he is
  m.sndT -= dt;
  if (m.sndT <= 0) { m.sndT = m.state === 'wander' ? rnd(2.5, 4.5) : rnd(1.2, 2); sfxFor(m, 'jingle'); if (Math.random() < 0.35) sfxFor(m, 'snort'); }
  if (m.gait > 0.5 && m.state !== 'charge') { m.stepT = (m.stepT || 0) - dt * m.gait; if (m.stepT <= 0) { m.stepT = 1.1; const s = spatial(m.x, m.z, 18); if (s) SFX.hoof(s); } }
  // danger + warning on screen
  if (m.state === 'windup' || m.state === 'charge') G.danger = Math.max(G.danger, clamp(1 - dist / 22, 0.35, 1));
  else if (m.state === 'stalk') G.danger = Math.max(G.danger, clamp(1 - dist / 18, 0, 0.7));
  else G.danger = Math.max(G.danger, clamp(1 - dist / 10, 0, 0.5));
  if ((m.state === 'windup' || m.state === 'charge') && !m.pile && !G.nl) G.warn = m.state === 'windup' ? 'He\'s aiming...' : 'SIDESTEP!';
}
function startWindup(m, tx, tz, pile, time) {
  m.state = 'windup'; m.t = time; m.paw = 0; m.pile = pile || null; m.path = null;
  m.aim = Math.atan2(tx - m.x, tz - m.z);
  sfxFor(m, 'snort');
  if (!pile) hint('windup1', 'Dasher is pawing the ground... get ready to sidestep!', 2.5);
}
function crash(m, nx, nz) {
  const h = hayPiles.find(p => Math.hypot(p.x - nx, p.z - nz) < 2.3);
  m.state = 'crash'; m.t = m.def.stun * (h ? 1.3 : 1);
  const s = spatial(m.x, m.z, 30);
  if (h) {
    SFX.hayHit(s || { vol: 0.5, pan: 0 });
    h.shakeT = 0.6;
    if (P.hidden && P.hidden.pile === h) { caught(m); return; }
    hint('hay1', 'Dasher plowed into the hay and got his antlers stuck!', 2.5);
  } else {
    SFX.crash(s || { vol: 0.4, pan: 0 });
    hint('crash1', 'CRASH! Dasher hit the wall. Get away while he\'s dazed!', 2.8);
  }
  if (s) G.shake = Math.max(G.shake, s.vol * 1.2);
  mapPing(m.x, m.z);
}

function updateMonster(m, dt) {
  m.anim += dt;
  // watchdog: a wandering reindeer that hasn't moved for 3 s picks a fresh route
  if (m.state === 'wander') {
    if (Math.hypot(m.x - m.lastX, m.z - m.lastZ) < 0.002) { m.still += dt; if (m.still > 3) { m.still = 0; m.path = null; newWander(m, pick(floorCells)); } }
    else m.still = 0;
  }
  m.lastX = m.x; m.lastZ = m.z;
  if (m.def.kind === 'charger') updateCharger(m, dt);
  m.g.position.set(m.x, 0, m.z);
  m.g.rotation.y = m.heading;
  animate(m, dt);
}
function animate(m, dt) {
  const p = m.p, sp = m.gait || 0;
  m.cyc = (m.cyc || 0) + dt * (2 + sp * 1.6);
  const amp = sp > 6 ? 0.9 : sp > 0.5 ? 0.45 : 0;
  p.legs.forEach((leg, i) => {
    const ph = sp > 6 ? (i < 2 ? 0 : Math.PI) + (i % 2) * 0.4 : [0, Math.PI, Math.PI, 0][i];
    leg.rotation.x = Math.sin(m.cyc + ph) * amp;
  });
  let headX = 0, bodyBob = sp > 0.5 ? Math.abs(Math.sin(m.cyc)) * (sp > 6 ? 0.12 : 0.04) : 0;
  if (m.state === 'windup') { headX = 0.55; p.legs[0].rotation.x = Math.sin(m.anim * 20) * 0.7 - 0.3; }
  else if (m.state === 'charge') headX = 0.6;
  else if (m.state === 'crash') { headX = 0.4; p.head.rotation.z = Math.sin(m.anim * 9) * 0.35; }
  if (m.state !== 'crash') p.head.rotation.z *= 0.9;
  p.head.rotation.x += (headX - p.head.rotation.x) * Math.min(1, dt * 8);
  p.jaw.rotation.x = m.state === 'charge' || m.state === 'windup' ? 0.3 + Math.sin(m.anim * 14) * 0.08 : Math.max(0, Math.sin(m.anim * 1.3)) * 0.12;
  m.g.position.y = bodyBob;
}

/* ================================================================ the ninth stall: something red glows in there now and then */
const peek = (() => {
  const g = new T.Group(); g.visible = false; scene.add(g);
  const nose = glowSprite('rgba(255,30,40,1)', 1.2); g.add(nose);
  const eyes = [-0.16, 0.16].map(x => { const e = glowSprite('rgba(255,240,200,0.9)', 0.18); e.position.set(x, 0.32, -0.25); g.add(e); return e; });
  const l = new T.PointLight(0xff1a2a, 0, 9, 1.6); g.add(l);
  return { g, nose, eyes, l, t: 0 };
})();
function updatePeek(dt) {
  if (!ninthDoor) return;
  G.peekT -= dt;
  if (G.peekT <= 0 && !peek.t) {
    const d = Math.hypot(P.x - ninthDoor.x, P.z - ninthDoor.z);
    if (d > 6 && d < 32) { peek.t = 4; peek.g.position.set(ninthDoor.x + rnd(-1, 1), 2.1, ninthDoor.z + C * 1.2); const s = spatial(peek.g.position.x, peek.g.position.z, 34); if (s) SFX.growl(s); }
    G.peekT = rnd(35, 60);
  }
  if (peek.t > 0) {
    peek.t = Math.max(0, peek.t - dt);
    const a = Math.min(1, peek.t, 4 - peek.t);
    peek.g.visible = a > 0.01;
    peek.nose.material.opacity = a * (0.8 + Math.sin(performance.now() / 200) * 0.2); peek.eyes.forEach(e => { e.material.opacity = a; });
    peek.l.intensity = a * 1.6;
    if (peek.t === 0) peek.g.visible = false;
  }
}

/* ================================================================ subtitles */
const SAY = { q: [], t: 0 };
function say(lines) { lines.forEach(l => SAY.q.push(l)); }
function updateSay(dt) {
  const el = $('say');
  if (SAY.t > 0) { SAY.t -= dt; if (SAY.t <= 0) el.classList.add('hide'); return; }
  const l = SAY.q.shift(); if (!l) return;
  el.innerHTML = (l.who ? `<b>${l.who}:</b> ` : '') + (l.italic ? `<i>${l.text}</i>` : l.text);
  el.classList.remove('hide'); SAY.t = l.dur || 3;
}

/* ================================================================ player */
function updatePlayer(dt) {
  if (P.hidden) {
    P.breath -= dt * 9;
    const h = P.hidden;
    camera.position.set(h.cx, 0.8, h.cz);
    camera.rotation.set(P.pitch * 0.3, P.yaw, 0);
    if (h.pile.shakeT > 0) camera.position.x += rnd(-0.05, 0.05);
    if (P.breath <= 0) { SFX.gasp(); unhide(); P.noise = 9; msg('You gasp for air and tumble out of the hay!', 2); }
    P.noise = 0; P.vx = P.vz = 0;
    flash.intensity = 0;
    return;
  }
  P.breath = Math.min(100, P.breath + dt * 12);
  campCheck(dt);
  let fx = 0, fz = 0;
  if (keys.KeyW || keys.ArrowUp) fz += 1; if (keys.KeyS || keys.ArrowDown) fz -= 1;
  if (keys.KeyA || keys.ArrowLeft) fx -= 1; if (keys.KeyD || keys.ArrowRight) fx += 1;
  fx += touch.mx; fz += touch.mz;
  const len = Math.hypot(fx, fz); if (len > 1) { fx /= len; fz /= len; }
  const wantCrouch = keys.KeyC || keys.ControlLeft || keys.ControlRight;
  P.crouch += ((wantCrouch ? 1 : 0) - P.crouch) * Math.min(1, dt * 8);
  const sprint = (keys.ShiftLeft || keys.ShiftRight || touch.run) && len > 0.1 && !wantCrouch && P.stam > 0;
  if (sprint && !cheat.stam) { P.stam -= dt * 22; P.stamWait = 0.9; if (P.stam <= 0) { P.stam = 0; P.stamWait = 2.2; } }
  else { P.stamWait -= dt; if (P.stamWait <= 0) P.stam = Math.min(100, P.stam + dt * 15); }
  const speed = wantCrouch ? 1.5 : sprint ? 5.4 : 3.0;
  const sx = Math.sin(P.yaw), cz = Math.cos(P.yaw);
  const vx = (-sx * fz + cz * fx) * speed, vz = (-cz * fz - sx * fx) * speed;
  const ox = P.x, oz = P.z;
  moveBody(P, vx * dt, vz * dt, PR);
  P.vx = (P.x - ox) / dt; P.vz = (P.z - oz) / dt;
  const moved = Math.hypot(P.vx, P.vz);
  P.moving = moved > 0.4; P.speed = moved;
  P.noise = !P.moving ? 0 : wantCrouch ? 2.2 : sprint ? 15 : 7;
  if (P.moving && sprint) adaptAdd('sprint', dt / 35); else if (P.moving && wantCrouch) adaptAdd('sneak', dt / 30);
  if (P.moving) {
    P.bob += dt * (sprint ? 13 : wantCrouch ? 6 : 9);
    P.stepT -= dt; if (P.stepT <= 0) { P.stepT = sprint ? 0.3 : wantCrouch ? 0.65 : 0.45; SFX.step(sprint ? 0.16 : wantCrouch ? 0.04 : 0.09); }
  }
  // flashlight
  if (cheat.light) P.bat = 100;
  if (P.light && P.bat > 0 && !cheat.light) { P.bat = Math.max(0, P.bat - dt * 1.3); if (P.bat <= 0) msg('Your flashlight died. Find a battery!', 2.5); }
  const lightOn = P.light && P.bat > 0;
  if (lightOn) adaptAdd('light', dt / 260);
  let inten = lightOn ? 2.4 : 0;
  if (lightOn && P.bat < 18 && Math.random() < 0.12) inten *= rnd(0, 0.5);
  flash.intensity = G.blackout > 0 ? 0 : inten;
  // camera (with a rumble when Dasher charges or crashes nearby)
  const h = EYE - P.crouch * 0.6 + (P.moving ? Math.sin(P.bob) * 0.05 : 0);
  const shake = (G.danger > 0.6 ? (G.danger - 0.6) * 0.02 : 0) + G.shake * 0.03;
  camera.position.set(P.x, h + rnd(-1, 1) * G.shake * 0.04, P.z);
  camera.rotation.set(P.pitch + rnd(-shake, shake), P.yaw + rnd(-shake, shake), P.moving ? Math.sin(P.bob * 0.5) * 0.008 : 0);
  // batteries
  for (let i = G.batteries.length - 1; i >= 0; i--) {
    const b = G.batteries[i];
    if (Math.hypot(b.x - P.x, b.z - P.z) < 1.0) {
      scene.remove(b.g); G.batteries.splice(i, 1); P.bat = Math.min(100, P.bat + 35); SFX.battery(); msg('🔋 Battery +35%', 1.5);
      setTimeout(() => { if (G.state === 'play' || G.state === 'pause') spawnBattery(); }, 20000);
    }
  }
}
// staying in one spot too long: the stables give you away
function campCheck(dt) {
  if (Math.hypot(P.x - G.campX, P.z - G.campZ) > 4.5) { G.campX = P.x; G.campZ = P.z; G.campT = 0; G.campPulse = 0; return; }
  G.campT += dt;
  if (G.campT < 22) return;
  G.campPulse -= dt;
  if (G.campPulse > 0) return;
  G.campPulse = 10;
  G.blackout = Math.max(G.blackout, 1.2);
  SFX.stinger();
  msg(G.campWarned ? 'The stables know where you are...' : 'You stayed in one place too long. The stables know where you are... MOVE!', 3);
  G.campWarned = true;
  G.monsters.forEach(m => { if (m.state === 'wander') { m.state = 'stalk'; m.lost = 1; m.seenX = P.x; m.seenZ = P.z; m.path = null; if (P.hidden) m.knowsHide = true; } });
}
function nearHay() {
  let best = null, bd = 2.7;
  hayPiles.forEach(h => { const d = Math.hypot(P.x - h.x, P.z - h.z); if (d < bd) { bd = d; best = h; } });
  return best;
}
function hide(h) {
  if (P.breath < 25) { msg('You are too out of breath to hide!', 1.6); return; }
  adaptAdd('hide', 0.2);
  const face = Math.atan2(P.x - h.x, P.z - h.z);
  // anyone who sees you dive in knows exactly which pile you're in
  G.monsters.forEach(m => { m.knowsHide = canSee(m, true); if (m.knowsHide) hint('seenHide', `${m.def.who} saw you dive into the hay...`, 2.5); });
  P.hidden = { pile: h, cx: h.x + Math.sin(face) * 1.5, cz: h.z + Math.cos(face) * 1.5, fx: P.x, fz: P.z, face };
  P.pitch = 0; P.yaw = face + Math.PI;
  SFX.rustle();
  $('hideView').classList.remove('hide'); $('breathWrap').classList.remove('hide');
}
function unhide() {
  if (!P.hidden) return;
  const h = P.hidden; P.hidden = null;
  P.x = h.pile.x + Math.sin(h.face) * 2.0; P.z = h.pile.z + Math.cos(h.face) * 2.0;
  if (blocked(P.x, P.z, PR, true)) { P.x = h.fx; P.z = h.fz; }
  G.monsters.forEach(m => { m.knowsHide = false; });
  SFX.rustle();
  $('hideView').classList.add('hide'); $('breathWrap').classList.add('hide');
}

/* ================================================================ the clock and dawn */
function updateClock(dt) {
  G.time += dt;
  if (G.time >= HOUR * 6) dawn();
}
function updateAmbient(dt) {
  // heartbeat when something is close
  G.heartT -= dt;
  if (G.danger > 0.25 && G.heartT <= 0) { SFX.heart(G.danger); G.heartT = 1.1 - G.danger * 0.6; }
  // the barn creaks and the wind finds the gaps
  G.creakT = (G.creakT || rnd(6, 12)) - dt;
  if (G.creakT <= 0) { G.creakT = rnd(7, 16); SFX.creak({ vol: rnd(0.15, 0.45), pan: rnd(-1, 1) }); }
  G.shake = Math.max(0, G.shake - dt * 2.5);
  hayPiles.forEach(h => { if (h.shakeT > 0) { h.shakeT -= dt; h.g.position.x = h.x + rnd(-0.06, 0.06); if (h.shakeT <= 0) h.g.position.x = h.x; } });
}
const DAWN_TEXT = [
  'The sleigh bells ring at dawn. Dasher trots back into his stall and stands there, still as a statue, staring at the wall. From the ninth stall comes a low, snorting laugh. Tomorrow night, the next gate swings open.',
];
function dawn() {
  if (G.state !== 'play') return;
  G.state = 'dawn'; commitHabits(); releasePointer();
  if (P.hidden) unhide();
  const n = G.level;
  if (!save.done.includes(n)) save.done.push(n);
  if (G.nl && !save.nl.includes(n)) save.nl.push(n);
  save.unlocked = Math.max(save.unlocked, Math.min(9, n + 2)); writeSave();
  SFX.chime(); setTimeout(() => SFX.jingle({ vol: 0.7, pan: 0 }), 600);
  if (AU.drone) AU.drone.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.5);
  $('dawnTitle').textContent = G.nl ? `6 AM · Naughty List beaten!` : '6 AM: You survived';
  $('dawnText').textContent = DAWN_TEXT[n] || 'The sleigh bells ring at dawn.';
  $('bNL').classList.toggle('hide', G.nl);
  $('bNext').textContent = n >= 8 ? 'Title' : `Next: Stall ${n + 2}`;
  showScreen('dawn');
}

/* ================================================================ jump scare + caught */
function jumpscare(m) {
  G.state = 'jump'; G.stats.deaths++; commitHabits();
  if (P.hidden) { P.hidden = null; $('hideView').classList.add('hide'); $('breathWrap').classList.add('hide'); }
  const mdl = MODELS[m.type]();
  const g = mdl.g;
  g.position.set(0, -2.3, -3.6); // charges in until his head is right in your face
  camera.add(g);
  G.jump = { g, p: mdl.p, t: 0, m };
  SFX.scream(); flashRed(0.6);
  $('warn').classList.add('hide'); $('prompt').classList.add('hide'); P.pitch = 0;
  if (AU.drone) AU.drone.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.3);
}
function updateJump(dt) {
  const j = G.jump; j.t += dt;
  const k = Math.min(1, j.t / 0.22);
  j.g.position.z = -3.6 + k * 1.15;
  j.g.position.x = rnd(-0.04, 0.04); j.g.position.y = -2.3 + rnd(-0.04, 0.04);
  j.p.jaw.rotation.x = 0.5 + Math.sin(j.t * 30) * 0.15;
  camera.rotation.z = rnd(-0.05, 0.05);
  if (j.t > 1.4) {
    camera.remove(j.g); G.jump = null; G.state = 'dead';
    releasePointer();
    $('deadTitle').textContent = `${j.m.def.who} got you`;
    const h = Math.min(5, Math.floor(G.time / HOUR));
    $('gotYou').innerHTML = `${pick(j.m.def.deaths || [j.m.def.death])}<br><br><span style="opacity:.75">Stall ${G.level + 1}: ${LEVELS[G.level].name}, ${h === 0 ? 12 : h} AM</span>`;
    showScreen('dead');
  }
}

/* ================================================================ HUD + screens */
let msgTimer = 0;
function msg(text, dur = 2) { $('msg').textContent = text; $('msg').classList.add('show'); msgTimer = dur; }
function flashRed(a) { const f = $('flash'); f.style.transition = 'none'; f.style.opacity = a; requestAnimationFrame(() => { f.style.transition = 'opacity .8s'; f.style.opacity = 0; }); }
function setHud() {
  $('levelName').innerHTML = `<b>${G.nl ? '📜 ' : ''}${LEVELS[G.level].name}</b>Stall ${G.level + 1} of 9${G.nl ? ' · <span style="color:#ff5a6e">NAUGHTY LIST</span>' : ''}`;
}
function updateHud(dt) {
  drawMap(dt);
  const h = Math.min(5, Math.floor(G.time / HOUR)), mins = Math.floor((G.time % HOUR) / HOUR * 60);
  $('clock').innerHTML = `${h === 0 ? 12 : h}:${String(mins).padStart(2, '0')} AM<small>Survive until 6 AM</small>`;
  $('batBar').firstElementChild.style.width = P.bat + '%';
  $('batBar').firstElementChild.style.background = P.bat < 20 ? '#d11a2a' : '';
  $('stamBar').firstElementChild.style.width = P.stam + '%';
  $('breathBar').firstElementChild.style.width = Math.max(0, P.breath) + '%';
  $('danger').style.boxShadow = `inset 0 0 160px ${20 + G.danger * 40}px rgba(209,26,42,${(G.danger * 0.55).toFixed(2)})`;
  const w = $('warn'); if (G.warn) { w.textContent = G.warn; w.classList.remove('hide'); } else w.classList.add('hide');
  msgTimer -= dt; if (msgTimer <= 0) $('msg').classList.remove('show');
  const pr = $('prompt');
  if (P.hidden) { pr.textContent = isTouch ? 'Tap Hide to climb out' : 'E: climb out'; pr.classList.remove('hide'); }
  else if (nearHay()) { pr.textContent = isTouch ? 'Tap Hide to dive into the hay' : 'E: dive into the hay'; pr.classList.remove('hide'); }
  else pr.classList.add('hide');
}
function showScreen(id) {
  ['title', 'intro', 'pause', 'settings', 'dead', 'dawn'].forEach(s => $(s).classList.toggle('hide', s !== id));
  if (id && id !== 'pause') { $('hud').classList.add('hide'); $('touch').classList.add('hide'); }
}
// the reindeer roll call from "A Visit from St. Nicholas" (1823, public domain): beaten names scratched out
function rollCall(n) {
  const nm = i => { const d = LEVELS[i].deer; return i === n ? `<span class="now">${d}</span>` : save.done.includes(i) ? `<s>${d}</s>` : d; };
  return `Now, ${nm(0)}! now, ${nm(1)}! now, ${nm(2)} and ${nm(3)}!<br>On, ${nm(4)}! on, ${nm(5)}! on, ${nm(6)} and ${nm(7)}!` +
    `<span class="ninth">${n === 8 ? '<span class="now">...and the ninth name, the one nobody ever called.</span>' : '...and the ninth name, the one nobody ever called.'}</span><span class="src">from "A Visit from St. Nicholas" (1823)</span>`;
}
function showIntro(n, nl) {
  G.level = n; G.state = 'intro'; G.nl = !!nl;
  const L0 = LEVELS[n];
  $('intro').classList.toggle('nlmode', G.nl);
  $('introNum').textContent = G.nl ? `📜 STALL ${n + 1} OF 9 · THE NAUGHTY LIST VERSION 📜` : `STALL ${n + 1} OF 9`;
  $('introName').textContent = L0.name;
  $('introVerse').innerHTML = rollCall(n);
  let tip = (G.nl ? '<b style="color:#ff5a6e">Naughty List version:</b> more of them, faster, a darker barn and fewer batteries.<br><br>' : '') + `<b>How to survive:</b> ${L0.tip}`;
  if (n === 0 && !G.nl) tip = 'You stepped through the last door of Peppermint House, and it slammed and locked behind you. This isn\'t home. It\'s the North Pole\'s reindeer stables, and the red glow that charged at you has gone back into the dark.<br><br>' + tip;
  if (!L0.built) tip += '<br><br><b style="color:#e8c46a">🔨 This stall is still being built. Coming soon!</b>';
  else tip += '<br><br><i>The stables learn how you play. Lean on one trick too much and the reindeer will learn to beat it.</i>';
  $('introTip').innerHTML = tip;
  $('bStart').disabled = !L0.built;
  $('bStartNL').classList.toggle('hide', G.nl || !save.done.includes(n) || !L0.built);
  $('bStartNormal').classList.toggle('hide', !G.nl);
  showScreen('intro');
  initAudio(); playTune(0.06, 0.62);
}
function buildTitle() {
  const gEl = $('stallGrid'); gEl.innerHTML = '';
  LEVELS.forEach((L0, i) => {
    const b = document.createElement('button');
    const note = !L0.built ? '<span class="note" style="color:#e8c46a">🔨 Coming soon</span>' : save.done.includes(i) ? `<span class="note">${save.nl.includes(i) ? 'Naughty List beaten!' : '📜 Naughty List unlocked'}</span>` : '';
    b.innerHTML = `<b>Stall ${i + 1}${save.nl.includes(i) ? ' 📜' : ''}</b>${L0.name}${note}`;
    b.disabled = i + 1 > save.unlocked;
    if (save.done.includes(i)) b.classList.add('done');
    if (i === 8) b.classList.add('last');
    b.onclick = () => showIntro(i);
    gEl.appendChild(b);
  });
  $('bCont').disabled = save.unlocked <= 1;
  $('bCont').textContent = save.unlocked > 1 ? `Continue: Stall ${Math.min(9, save.unlocked)}` : 'Continue';
}
function toTitle() { G.state = 'title'; releasePointer(); if (AU.drone && AU.ctx) AU.drone.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.3); buildTitle(); showScreen('title'); }
function pause() {
  if (G.state !== 'play') return;
  G.state = 'pause'; releasePointer(); for (const k in keys) keys[k] = false; $('pauseInfo').textContent = `Stall ${G.level + 1}: ${LEVELS[G.level].name}`;
  showScreen('pause'); $('hud').classList.remove('hide');
  if (AU.ctx) AU.ctx.suspend();
}
function resume() { if (G.state !== 'pause') return; showScreen(null); G.state = 'play'; if (isTouch) $('touch').classList.remove('hide'); if (AU.ctx) AU.ctx.resume(); lockPointer(); }

$('bNew').onclick = () => showIntro(0);
$('bCont').onclick = () => showIntro(Math.min(8, save.unlocked - 1));
$('bStart').onclick = () => startLevel(G.level, G.nl);
$('bStartNL').onclick = () => showIntro(G.level, true);
$('bStartNormal').onclick = () => showIntro(G.level, false);
$('bIntroBack').onclick = toTitle;
$('bNL').onclick = () => showIntro(G.level, true);
$('bResume').onclick = resume;
$('bQuit').onclick = () => { if (AU.ctx) AU.ctx.resume(); toTitle(); };
$('bRetry').onclick = () => showIntro(G.level, G.nl);
$('bDeadQuit').onclick = toTitle;
$('bNext').onclick = () => { if (G.level >= 8) toTitle(); else showIntro(G.level + 1); };
$('bDawnQuit').onclick = toTitle;
// the Windows (Steam) app adds a Quit button on the title screen
if (window.desktop && window.desktop.quit) { $('bQuitGame').classList.remove('hide'); $('bQuitGame').onclick = () => window.desktop.quit(); }

/* ---------- settings + cheat codes */
const cheat = { god: false, light: false, stam: false, sens: 1 };
const CODES = {
  GUMDROP: { key: 'god', icon: '🍬', name: 'Invincible', on: 'Nothing in the stables can catch you.' },
  NORTHSTAR: { key: 'light', icon: '🔦', name: 'Unlimited flashlight', on: 'Your flashlight will never run out.' },
  HOTCOCOA: { key: 'stam', icon: '☕', name: 'Unlimited stamina', on: 'You can run forever.' },
};
let setFrom = 'title';
function openSettings(from) {
  setFrom = from;
  $('sSound').textContent = AU.on ? 'On' : 'Off'; $('sMap').textContent = mapLabel();
  $('sCode').value = ''; $('sCodeMsg').textContent = ''; resetArm = 0; $('bResetAll').textContent = 'Reset everything';
  showCheats();
  showScreen('settings');
  if (from === 'pause') $('hud').classList.remove('hide');
}
function closeSettings() { showScreen(setFrom); if (setFrom === 'pause') $('hud').classList.remove('hide'); }
function updateBadge() {
  const on = Object.values(CODES).filter(c => cheat[c.key]);
  $('cheatBadge').innerHTML = on.map(c => `${c.icon} ${c.name.toUpperCase()}`).join('<br>');
  $('cheatBadge').classList.toggle('hide', !on.length);
}
function showCheats() {
  const box = $('sCheats'); box.innerHTML = '';
  Object.values(CODES).forEach(c => {
    if (!cheat[c.key]) return;
    const row = document.createElement('div'); row.style.margin = '6px 0';
    row.innerHTML = `${c.icon} ${c.name} is ON `;
    const b = document.createElement('button'); b.className = 'btn alt sm'; b.style.marginLeft = '8px'; b.textContent = 'Turn off';
    b.onclick = () => { cheat[c.key] = false; $('sCodeMsg').style.color = '#7fe0b8'; $('sCodeMsg').textContent = `${c.name} OFF.`; showCheats(); updateBadge(); };
    row.appendChild(b); box.appendChild(row);
  });
}
function enterCode() {
  const code = $('sCode').value.trim().toUpperCase().replace(/\s+/g, '');
  const m = $('sCodeMsg');
  if (!code) return;
  const c = CODES[code];
  if (code === 'SKELETONKEY') {
    save.unlocked = 9; writeSave(); buildTitle();
    initAudio(); SFX.battery();
    m.style.color = '#7fe0b8'; m.textContent = setFrom === 'pause' ? 'All 9 stalls unlocked! Quit to the title to pick any stall.' : 'All 9 stalls unlocked! Go back and pick any stall.';
    $('sCode').value = ''; return;
  }
  if (c) {
    cheat[c.key] = !cheat[c.key];
    initAudio(); cheat[c.key] ? SFX.battery() : SFX.click();
    m.style.color = '#7fe0b8'; m.textContent = cheat[c.key] ? `Code accepted! ${c.on}` : `${c.name} OFF.`;
  } else { m.style.color = '#ff6070'; m.textContent = 'Nothing happens. Something in the ninth stall snorts at you.'; }
  $('sCode').value = ''; showCheats(); updateBadge();
}
function allCheatsOff() { Object.values(CODES).forEach(c => { cheat[c.key] = false; }); showCheats(); updateBadge(); }
$('bCheatsOff').onclick = () => { allCheatsOff(); $('sCodeMsg').style.color = '#7fe0b8'; $('sCodeMsg').textContent = 'All cheats are off.'; };
let resetArm = 0;
$('bResetAll').onclick = () => {
  const m = $('sCodeMsg');
  if (Date.now() - resetArm > 4000) { resetArm = Date.now(); m.style.color = '#ff6070'; m.textContent = 'Are you sure? This relocks every stall and erases your progress. Click Reset everything again to confirm.'; $('bResetAll').textContent = 'Yes, reset!'; return; }
  resetArm = 0; $('bResetAll').textContent = 'Reset everything';
  save = freshSave(); writeSave(); allCheatsOff(); buildTitle();
  m.style.color = '#7fe0b8'; m.textContent = setFrom === 'pause' ? 'Everything is reset and all cheats are off. Quit to the title to start over.' : 'Everything is reset and all cheats are off. Back to Stall 1!';
};
$('bSet').onclick = () => openSettings('title');
$('bPauseSet').onclick = () => openSettings('pause');
$('bSetBack').onclick = closeSettings;
$('sCodeGo').onclick = enterCode;
$('sMap').onclick = () => { const o = ['notnl', 'on', 'off']; save.map = o[(o.indexOf(save.map || 'notnl') + 1) % 3]; writeSave(); $('sMap').textContent = mapLabel(); };
$('sSound').onclick = () => { initAudio(); setSound(!AU.on); $('sSound').textContent = AU.on ? 'On' : 'Off'; };
$('sSens').oninput = e => { cheat.sens = +e.target.value; };

/* ================================================================ input */
const isTouch = ('ontouchstart' in window) && (navigator.maxTouchPoints > 0) && !matchMedia('(pointer:fine)').matches;
let usingLock = false, dragging = false;
function lockPointer() { if (isTouch) return; try { const r = renderer.domElement.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* drag fallback */ } }
function releasePointer() { if (document.pointerLockElement) document.exitPointerLock(); }
document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === renderer.domElement;
  if (locked) usingLock = true;
  else if (usingLock && G.state === 'play') pause();
});
renderer.domElement.addEventListener('mousedown', e => {
  if (G.state !== 'play') return;
  if (e.button === 2) { toggleLight(); return; }
  if (!document.pointerLockElement) { lockPointer(); dragging = true; }
});
window.addEventListener('mouseup', () => { dragging = false; });
renderer.domElement.addEventListener('contextmenu', e => e.preventDefault());
window.addEventListener('mousemove', e => {
  if (G.state !== 'play') return;
  if (document.pointerLockElement || dragging) look(e.movementX, e.movementY, 0.0023);
});
function look(dx, dy, s) {
  s *= cheat.sens;
  P.yaw -= dx * s; P.pitch = clamp(P.pitch - dy * s, -1.25, 1.25);
  if (P.hidden) { const base = P.hidden.face + Math.PI; let d = P.yaw - base; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; P.yaw = base + clamp(d, -0.45, 0.45); }
}
function toggleLight() {
  if (P.hidden) return;
  if (P.bat <= 0) { msg('No battery left!', 1.2); return; }
  P.light = !P.light; SFX.click();
}
function useHide() { if (P.hidden) unhide(); else { const h = nearHay(); if (h) hide(h); } }
window.addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT') { if (e.code === 'Enter') enterCode(); return; }
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyM') setSound(!AU.on);
  if (G.state === 'play') {
    if (e.code === 'KeyF') toggleLight();
    if (e.code === 'KeyE' && !e.repeat) useHide();
    if (e.code === 'KeyN' && !e.repeat) mapCycle();
    if (e.code === 'Escape' || e.code === 'KeyP') pause();
  } else if (G.state === 'pause' && e.code === 'KeyP') resume();
  else if (G.state === 'intro' && (e.code === 'Enter' || e.code === 'Space') && LEVELS[G.level].built) startLevel(G.level, G.nl);
});
window.addEventListener('keyup', e => { keys[e.code] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

// touch controls
const touch = { mx: 0, mz: 0, run: false, stickId: null, lookId: null, lx: 0, ly: 0 };
if (isTouch) {
  const st = $('tStick'), knob = st.firstElementChild;
  st.addEventListener('touchstart', e => { touch.stickId = e.changedTouches[0].identifier; e.preventDefault(); }, { passive: false });
  st.addEventListener('touchmove', e => {
    for (const t of e.changedTouches) if (t.identifier === touch.stickId) {
      const r = st.getBoundingClientRect(), dx = t.clientX - (r.left + r.width / 2), dy = t.clientY - (r.top + r.height / 2);
      const d = Math.min(1, Math.hypot(dx, dy) / 55), a = Math.atan2(dy, dx);
      touch.mx = Math.cos(a) * d; touch.mz = -Math.sin(a) * d;
      knob.style.transform = `translate(${Math.cos(a) * d * 40}px,${Math.sin(a) * d * 40}px)`;
    }
    e.preventDefault();
  }, { passive: false });
  const endStick = e => { for (const t of e.changedTouches) if (t.identifier === touch.stickId) { touch.stickId = null; touch.mx = touch.mz = 0; knob.style.transform = ''; } };
  st.addEventListener('touchend', endStick); st.addEventListener('touchcancel', endStick);
  const lk = $('tLook');
  lk.addEventListener('touchstart', e => { const t = e.changedTouches[0]; touch.lookId = t.identifier; touch.lx = t.clientX; touch.ly = t.clientY; e.preventDefault(); }, { passive: false });
  lk.addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === touch.lookId) { look(t.clientX - touch.lx, t.clientY - touch.ly, 0.005); touch.lx = t.clientX; touch.ly = t.clientY; } e.preventDefault(); }, { passive: false });
  $('tLight').addEventListener('touchstart', e => { e.preventDefault(); toggleLight(); });
  $('tHide').addEventListener('touchstart', e => { e.preventDefault(); useHide(); });
  $('tRun').addEventListener('touchstart', e => { e.preventDefault(); touch.run = true; });
  $('tRun').addEventListener('touchend', () => { touch.run = false; });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

/* ================================================================ main loop */
let last = performance.now(), titleT = 0;
function tick(dt) {
  G.danger = 0; G.warn = null;
  updatePlayer(dt);
  flowT -= dt; if (flowT <= 0) { flowT = 0.25; computeFlow(P.x, P.z); }
  for (const m of G.monsters) { updateMonster(m, dt); if (G.state !== 'play') return; }
  G.batteries.forEach(b => { b.t += dt; b.g.position.y = 0.3 + Math.sin(b.t * 2) * 0.06; b.g.rotation.y = b.t; });
  updatePeek(dt); updateAmbient(dt); updateClock(dt); updateSay(dt);
  G.blackout = Math.max(0, G.blackout - dt);
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  roomLights.forEach(o => {
    const lb = o.base * (G.lightMul || 1);
    if (G.blackout > 0 && G.state === 'play') o.l.intensity = 0;
    else if (o.flick > 0) { o.flick -= dt; o.l.intensity = Math.random() < 0.5 ? 0.05 : lb; }
    else { o.l.intensity = lb * (0.9 + Math.random() * 0.1); if (Math.random() < dt * 0.06) o.flick = rnd(0.2, 1.0); }
    const on = o.l.intensity > 0.2; o.bulb.material.color.setHex(on ? 0xffb060 : 0x201008); o.glow.visible = on;
  });
  if (G.state === 'play') { tick(dt); if (G.state === 'play') updateHud(dt); }
  else if (G.state === 'jump') updateJump(dt);
  else if (G.state !== 'pause') {
    // slow drift down the main aisle behind the menus
    titleT += dt * 0.05;
    camera.position.set(wc(16) + Math.sin(titleT) * 14, 1.7, wc(6) + Math.cos(titleT * 1.3) * 1.5);
    camera.rotation.set(0.04, Math.PI / 2 + Math.sin(titleT * 0.7) * 1.2, 0);
    flash.intensity = 0;
    if (ninthDoor) updatePeekTitle(dt);
  }
  renderer.render(scene, camera);
}
// on the title screen the ninth stall glows every so often
function updatePeekTitle(dt) {
  peek.tt = (peek.tt || 6) - dt;
  if (peek.tt <= 0) { peek.tt = rnd(10, 16); peek.t = 4; peek.g.position.set(ninthDoor.x, 2.1, ninthDoor.z + C * 1.2); }
  if (peek.t > 0) { peek.t = Math.max(0, peek.t - dt); const a = Math.min(1, peek.t, 4 - peek.t); peek.g.visible = a > 0.01; peek.nose.material.opacity = a; peek.eyes.forEach(e => { e.material.opacity = a; }); peek.l.intensity = a * 1.6; }
}

/* ================================================================ boot */
buildStables();
buildTitle();
showScreen('title');
requestAnimationFrame(frame);
// test hooks (used by the headless tests)
window.FX = { G, P, LEVELS, save: () => save, startLevel, showIntro, dawn, lvl, adaptAdd, useHide, hayPiles, monsters: () => G.monsters, setTime: t => { G.time = t; },
  sim: (steps, dt = 0.05) => { for (let i = 0; i < steps && G.state === 'play'; i++) tick(dt); }, nav: { pathTo, moveBody, los, clearLane, WALK, tc, wc, blocked }, cam: camera, cheat };
})();

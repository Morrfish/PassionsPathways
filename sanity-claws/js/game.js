/* Sanity Claws' Workshop: a first-person Christmas horror escape through the North Pole Workshop.
 Game 3 of the series, after The 12 Frights of Xmas and Rotdolph the Dread-Nosed Reindeer (same engine ideas).
 One level per monster (elves gone wrong and toys come alive); Sanity Claws is level 13. Never "Santa". */
(function () {
'use strict';
const T = THREE;
const C = 3, WH = 4, EYE = 1.6, PR = 0.35;
const SAVE_KEY = 'sanity-claws-v1';
const HOUR = 30; // seconds per in-game hour (12 AM -> 6 AM = 3 minutes)
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ================================================================ the Workshop map
 # wall  . floor  S start  D doorway
 H toy chest (hide in it)  b stack of presents  w workbench  k elf bunk beds  p wrapping paper rack
 F the big fireplace  c the big red chair  m mail sacks (the List)  o coal heap
 Y the door back to the Reindeer Run (locked)  X the big doors at the end of the Workshop (chained shut)
 North wing: Toy Closet, Elf Bunkhouse, Wrapping Room, Mail Room. Middle: the Workshop Floor.
 South wing: Paint Shop, Toy Storage, Sanity Claws' Study, the Coal Room. */
const MAP = [
  '################################',
  '#......#.......#......#........#',
  '#.H..b.#..k.k..#..pp..#..m..H..#',
  '#......D.......D......D........#',
  '#..b...#..k.k..#..H...#..m..m..#',
  '#......#.......#......#........#',
  '###D######D#######D#######D#####',
  '#..............................#',
  'Y.S...w..w..w..w..w..w...H.....X',
  '#..............................#',
  '#.H...w..w..w..w..w..w.........#',
  '#..............................#',
  '####D#####D######D#######D######',
  '#.......#.......#......#.......#',
  '#..b....D...H...#......D...o...#',
  '#.......#.......#..c...#.......#',
  '#....H..#..b....#..F...#...H...#',
  '################################',
];
const COLS = MAP[0].length, ROWS = MAP.length;
let grid = MAP.map(r => r.split(''));
const cellAt = (c, r) => (r < 0 || r >= ROWS || c < 0 || c >= COLS) ? '#' : grid[r][c];
const isDoor = ch => ch === 'D';
const WALK = ch => ch === '.' || ch === 'S' || ch === 'E' || isDoor(ch);
const MAP_COLS = 32; // the part of the map the mini map draws
const wc = i => i * C + C / 2;
const tc = v => Math.floor(v / C);
const OPAQUE = ch => ch === '#' || ch === 'X' || ch === 'Y' || ch === 'b' || ch === 'F' || ch === 'm';
const SOLID = ch => ch === '#' || ch === 'X' || ch === 'Y';
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// the rooms, for the sign over each doorway and the level's opening message
const ROOMS = [
  { name: 'TOY CLOSET', c: [1, 6], r: [1, 5] }, { name: 'ELF BUNKHOUSE', c: [8, 14], r: [1, 5] },
  { name: 'WRAPPING ROOM', c: [16, 21], r: [1, 5] }, { name: 'MAIL ROOM', c: [23, 30], r: [1, 5] },
  { name: 'PAINT SHOP', c: [1, 7], r: [13, 16] }, { name: 'TOY STORAGE', c: [9, 15], r: [13, 16] },
  { name: 'THE STUDY', c: [17, 22], r: [13, 16] }, { name: 'COAL ROOM', c: [24, 30], r: [13, 16] },
];

/* ================================================================ the levels (one per monster; Sanity Claws is 13)
 ready: false = not built yet (shows on the title as "coming soon"). */
const LEVELS = [
  { who: 'Jingles', name: 'Jingles the Mangled', spawn: [['jingles', 1]], ready: true,
    tip: 'Jingles is blind: his eyes are sewn shut. He hunts by SOUND. Walking makes noise, running makes a LOT of noise, and sneaking (C) is almost silent. Standing still is silent. The bells on his curly shoes jingle with every step, so you can always hear where he is... until the bells STOP. That means he is standing still, listening. Freeze, or sneak away. Squeaky toys are scattered on the floor: sneak over them or go around. Your flashlight can\'t give you away, because he can\'t see it.' },
  { who: 'Tangles', name: 'Tangles the Marionette', spawn: [], tip: '' },
  { who: 'Snips', name: 'Snips the Wrapper', spawn: [], tip: '' },
  { who: 'Teddy', name: 'Teddy No-Eyes', spawn: [], tip: '' },
  { who: 'Jack', name: 'Jack the Box-Ripper', spawn: [], tip: '' },
  { who: 'Tinsel', name: 'Tinsel the Twisted', spawn: [], tip: '' },
  { who: 'the Night-Mare', name: 'The Night-Mare', spawn: [], tip: '' },
  { who: 'Pinch', name: 'Pinch the Pickpocket', spawn: [], tip: '' },
  { who: 'the Express', name: 'The Midnight Express', spawn: [], tip: '' },
  { who: 'Sooty', name: 'Sooty the Chimney Elf', spawn: [], tip: '' },
  { who: 'Clang', name: 'Clang the Cymbal Monkey', spawn: [], tip: '' },
  { who: 'Grimble', name: 'Grimble, the Last Elf', spawn: [], tip: '' },
  { who: 'Sanity Claws', name: 'Sanity Claws', spawn: [], tip: '' },
];
const NLEV = LEVELS.length;

const DEFS = {
  // blind: hears you. wander < walk; rush (to a sound) faster than your walk, slower than your sprint
  jingles: { kind: 'hearer', wander: 1.6, search: 1.5, rush: 3.5, reach: 1.0, who: 'Jingles the Mangled', short: 'Jingles', jy: -1.2, jz: -1.0,
    deaths: ['Jingle, jingle... then silence. He was right beside you, listening.', 'You ran. Jingles heard every single step.', 'A squeaky toy squeaked under your foot. Jingles knew exactly where you were.', 'His bells stopped. You didn\'t.'] },
};
/* ================================================================ save */
function freshSave() { return { unlocked: 1, done: [], rg: [] }; }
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
  // low drone + the North Pole wind howling outside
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
  rattle(s) { if (!s) return; for (let i = 0; i < 6; i++) { tone(rnd(900, 1600), 0.04, { type: 'square', vol: 0.06 * s.vol, pan: s.pan, delay: i * 0.035, lp: 3000 }); noise(0.03, { ft: 'bandpass', f: 2500, q: 5, vol: 0.12 * s.vol, pan: s.pan, delay: i * 0.035 }); } },
  screech(s) { if (!s) return; tone(1400, 0.5, { to: 2600, type: 'sawtooth', vol: 0.2 * s.vol, pan: s.pan, lp: 4000 }); noise(0.45, { ft: 'bandpass', f: 3000, q: 2, vol: 0.18 * s.vol, pan: s.pan }); },
  yip(s) { if (!s) return; [0, 0.13, 0.26].forEach((d, i) => tone(820 + i * 90, 0.1, { to: 1300, type: 'triangle', vol: 0.14 * s.vol, pan: s.pan, delay: d })); },
  crackle(s) { if (!s) return; for (let i = 0; i < 5; i++) noise(0.03, { ft: 'highpass', f: 2500, vol: rnd(0.05, 0.15) * s.vol, pan: s.pan, delay: rnd(0, 0.45) }); noise(0.5, { ft: 'lowpass', f: 400, vol: 0.1 * s.vol, pan: s.pan }); },
  whoosh(s) { if (!s) return; noise(0.8, { ft: 'bandpass', f: 500, q: 0.8, vol: 0.4 * s.vol, pan: s.pan, fto: 1600, attack: 0.1 }); },
  coo(s) { if (!s) return; tone(520, 0.9, { to: 470, type: 'sine', vol: 0.1 * s.vol, pan: s.pan, attack: 0.2 }); tone(780, 0.9, { to: 700, type: 'sine', vol: 0.05 * s.vol, pan: s.pan, attack: 0.25 }); },
  pour() { noise(0.6, { ft: 'bandpass', f: 1800, q: 0.6, vol: 0.2, fto: 900 }); tone(300, 0.15, { type: 'square', vol: 0.05, lp: 1200 }); },
  munch(s) { if (!s) return; noise(0.12, { ft: 'bandpass', f: 900, q: 1.5, vol: 0.35 * s.vol, pan: s.pan }); tone(110, 0.1, { to: 70, vol: 0.2 * s.vol, pan: s.pan }); },
  sniff(s) { if (!s) return; [0, 0.18, 0.36].forEach(d => noise(0.12, { ft: 'bandpass', f: 1600, q: 2, vol: 0.2 * s.vol, pan: s.pan, delay: d, attack: 0.04 })); },
  thunder() { noise(2.8, { ft: 'lowpass', f: 600, vol: 0.55, fto: 80, attack: 0.02 }); tone(45, 2.2, { to: 30, vol: 0.35 }); noise(0.4, { ft: 'highpass', f: 1500, vol: 0.2 }); },
  zap(s) { if (!s) return; noise(0.08, { ft: 'highpass', f: 4000, vol: 0.18 * s.vol, pan: s.pan }); tone(rnd(2000, 4000), 0.05, { type: 'square', vol: 0.05 * s.vol, pan: s.pan }); },
  slam() { tone(60, 0.8, { to: 35, vol: 0.7 }); noise(0.5, { ft: 'lowpass', f: 1500, vol: 0.6, fto: 200 }); for (let i = 0; i < 8; i++) tone(rnd(2400, 3400), 0.3, { vol: 0.06, delay: 0.05 + i * 0.03 }); },
  stinger() { tone(65, 2.2, { to: 49, type: 'sawtooth', vol: 0.25, lp: 500 }); noise(1.8, { ft: 'lowpass', f: 300, vol: 0.2 }); },
};
// Workshop sounds
Object.assign(SFX, {
  // little shoe bells: a light, tinny jingle
  bells(s) { if (!s) return; for (let i = 0; i < 3; i++) { tone(rnd(3200, 4200), 0.12, { vol: 0.06 * s.vol, pan: s.pan, delay: i * 0.04, type: 'triangle' }); noise(0.04, { ft: 'highpass', f: 7000, vol: 0.05 * s.vol, pan: s.pan, delay: i * 0.04 }); } },
  squeak() { tone(900, 0.12, { to: 1500, type: 'square', vol: 0.18, lp: 2600 }); tone(1500, 0.18, { to: 700, type: 'square', vol: 0.14, lp: 2600, delay: 0.12 }); },
  giggle(s) { if (!s) return; [0, 0.1, 0.2, 0.32].forEach((d, i) => tone(1100 + (i % 2) * 220, 0.08, { to: 1500, type: 'triangle', vol: 0.13 * s.vol, pan: s.pan, delay: d })); },
  hammer(s) { [0, 0.28, 0.56].forEach(d => { tone(1800, 0.05, { type: 'square', vol: 0.06 * s.vol, pan: s.pan, delay: d, lp: 3000 }); noise(0.04, { ft: 'bandpass', f: 2400, q: 3, vol: 0.12 * s.vol, pan: s.pan, delay: d }); }); },
  lid() { tone(160, 0.6, { to: 260, type: 'sawtooth', vol: 0.1, lp: 800 }); noise(0.5, { ft: 'bandpass', f: 500, q: 5, vol: 0.12 }); tone(70, 0.15, { vol: 0.25, delay: 0.5 }); },
  whistle() { tone(392, 2.4, { type: 'sawtooth', vol: 0.12, lp: 1400, attack: 0.15 }); tone(494, 2.4, { type: 'sawtooth', vol: 0.1, lp: 1400, attack: 0.15 }); noise(2.4, { ft: 'bandpass', f: 1200, q: 2, vol: 0.08, attack: 0.15 }); },
  // a deep, slow laugh
  hoho(v = 1) { [0, 0.45, 0.9].forEach((d, i) => { tone(78 - i * 6, 0.45, { to: 60 - i * 6, type: 'sawtooth', vol: 0.4 * v, lp: 500, delay: d }); tone(39 - i * 3, 0.5, { type: 'sine', vol: 0.45 * v, delay: d }); }); },
});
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
// the Workshop's walls: green and red striped wallpaper over dark wood panelling, peeling and scratched
function wallTex() {
  const S = 512, { c, x } = cv(S, S);
  x.fillStyle = '#16301e'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#5a1018' : '#1e3a26'; x.fillRect(i * 32 + 6, 0, 14, S * 0.62); x.fillStyle = 'rgba(232,196,106,.25)'; x.fillRect(i * 32 + 24, 0, 2, S * 0.62); }
  // little gold stars in the gaps
  x.fillStyle = 'rgba(232,196,106,.35)'; for (let i = 0; i < 16; i++) for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(i * 32 + 22, 30 + k * 80 + (i % 2) * 40, 2.5, 0, 7); x.fill(); }
  // wood panelling below a rail
  for (let i = 0; i < 8; i++) { x.fillStyle = `rgb(${[60, 34, 20].map(v => v + rnd(-10, 8))})`; x.fillRect(i * 64, S * 0.64, 64, S * 0.36); x.fillStyle = '#140904'; x.fillRect(i * 64, S * 0.64, 3, S * 0.36); }
  x.fillStyle = '#3a2112'; x.fillRect(0, S * 0.6, S, 18); x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, S * 0.6 + 18, S, 4);
  // peeling patches, stains and something's claw marks
  for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(70,52,30,.75)'; x.beginPath(); x.ellipse(rnd(0, S), rnd(20, S * 0.55), rnd(8, 26), rnd(14, 40), rnd(0, 3), 0, 7); x.fill(); }
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(0,0,0,${rnd(0.05, 0.25)})`; x.fillRect(rnd(0, S), rnd(0, S), rnd(2, 8), rnd(20, 90)); }
  x.strokeStyle = 'rgba(10,4,2,.8)'; x.lineWidth = 3;
  for (let s = 0; s < 2; s++) { const sx = rnd(60, 420), sy = rnd(120, 230); for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(sx + k * 11, sy); x.quadraticCurveTo(sx + k * 11 + 18, sy + 60, sx + k * 11 + 8, sy + rnd(100, 150)); x.stroke(); } }
  const dm = x.createLinearGradient(0, S - 120, 0, S); dm.addColorStop(0, 'rgba(0,0,0,0)'); dm.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = dm; x.fillRect(0, S - 120, S, 120);
  return texOf(c);
}
// old wooden floorboards with sawdust and glitter
function floorTexture() {
  const S = 256, { c, x } = cv(S, S);
  for (let i = 0; i < 8; i++) { x.fillStyle = `rgb(${[78, 50, 30].map(v => v + rnd(-12, 10))})`; x.fillRect(0, i * 32, S, 32); x.fillStyle = '#1a0c05'; x.fillRect(0, i * 32, S, 2); x.fillRect(rnd(0, S), i * 32, 2, 32); }
  for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(20,10,4,${rnd(0.05, 0.2)})`; x.fillRect(rnd(0, S), rnd(0, S), rnd(4, 30), 1); }
  for (let i = 0; i < 120; i++) { x.fillStyle = pick(['rgba(216,184,96,.5)', 'rgba(200,160,80,.4)', 'rgba(232,196,106,.7)', 'rgba(209,26,42,.6)', 'rgba(60,160,90,.6)']); x.fillRect(rnd(0, S), rnd(0, S), 1.5, 1.5); }
  return texOf(c, COLS * C / 6, ROWS * C / 6);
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
const red = L(0x8a0a14), green = L(0x1e5a2e), gold = L(0xc9a24c), cream = L(0xe8e0d0);
const TOYC = [0xc4142b, 0x2a7a3a, 0x2a4a9a, 0xd8b030, 0xe8e0d0, 0x7a2a8a];

/* ================================================================ build the Workshop */
const shop = new T.Group(); scene.add(shop);
const floorCells = [], hideSpots = [], roomLights = [], shopCells = [];
// the monsters only ever wander the part of the map you are in
function useCells(list) { floorCells.length = 0; list.forEach(x => floorCells.push(x)); }
function buildWorkshop() {
  const wallMat = new T.MeshLambertMaterial({ map: wallTex() });
  const walls = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ch = grid[r][c];
    if (WALK(ch) && ch !== 'E') shopCells.push([c, r]);
    if (ch === '#') { if (DIRS.some(([dc, dr]) => !SOLID(cellAt(c + dc, r + dr)))) walls.push([c, r]); }
  }
  const inst = new T.InstancedMesh(BOX(C, WH, C), wallMat, walls.length);
  const m4 = new T.Matrix4();
  walls.forEach(([c, r], i) => { m4.makeTranslation(wc(c), WH / 2, wc(r)); inst.setMatrixAt(i, m4); });
  shop.add(inst);
  useCells(shopCells);
  const floor = M(new T.PlaneGeometry(COLS * C, ROWS * C), L(0xffffff, { map: floorTexture() }), COLS * C / 2, 0, ROWS * C / 2, shop); floor.rotation.x = -Math.PI / 2;
  const ceil = M(new T.PlaneGeometry(COLS * C, ROWS * C), L(0xffffff, { map: ceilTexture() }), COLS * C / 2, WH, ROWS * C / 2, shop); ceil.rotation.x = Math.PI / 2;
  for (let c = 1; c < COLS; c += 3) M(BOX(0.3, 0.35, ROWS * C), darkWood, c * C, WH - 0.2, ROWS * C / 2, shop);

  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ch = grid[r][c], x = wc(c), z = wc(r);
    let g = null;
    if (isDoor(ch)) doorway(c, r, x, z);
    else if (ch === 'H') { g = toyChest(); g.rotation.y = facing(c, r); hideSpots.push({ c, r, x, z, g, face: g.rotation.y }); }
    else if (ch === 'b') { g = presents(); g.rotation.y = rnd(0, 6); }
    else if (ch === 'w') { g = workbench(); g.rotation.y = pick([0, Math.PI]); }
    else if (ch === 'k') g = bunks();
    else if (ch === 'p') { g = paperRack(); g.rotation.y = facing(c, r); }
    else if (ch === 'm') { g = mailSacks(); g.rotation.y = rnd(0, 6); }
    else if (ch === 'o') g = coalHeap();
    else if (ch === 'F') { g = fireplace(); g.rotation.y = facing(c, r); }
    else if (ch === 'c') { g = bigChair(); g.rotation.y = facing(c, r + 1) || 0; }
    else if (ch === 'Y') runDoor(x, z);
    else if (ch === 'X') bigDoors(x, z);
    if (g) { g.position.set(x, 0, z); shop.add(g); }
  }
  [[5, 8], [13, 8], [21, 8], [28, 8], [4, 3], [11, 3], [19, 3], [27, 3], [4, 15], [12, 15], [19, 14], [27, 15]].forEach(([c, r]) => lamp(wc(c), wc(r)));
  // a sign over the way into each room, on the Workshop Floor side
  ROOMS.forEach(R => {
    for (let c = R.c[0]; c <= R.c[1]; c++) for (const r of [R.r[0] - 1, R.r[1] + 1]) {
      if (!isDoor(cellAt(c, r))) continue;
      const side = r < R.r[0] ? -1 : 1, sg = roomSign(R.name);
      sg.position.set(wc(c), WH - 0.95, wc(r) + side * (C / 2 + 0.02)); sg.rotation.y = side > 0 ? 0 : Math.PI; shop.add(sg);
    }
  });
  xmasLights();
}
// rotation that faces an object away from the wall it stands against
function facing(c, r) {
  const wall = DIRS.find(([dc, dr]) => cellAt(c + dc, r + dr) === '#' && WALK(cellAt(c - dc, r - dr)));
  return wall ? Math.atan2(-wall[0], -wall[1]) : 0;
}
function roomSign(text) {
  const { c, x } = cv(256, 64); x.fillStyle = '#1e3a26'; x.fillRect(0, 0, 256, 64); x.strokeStyle = '#c9a24c'; x.lineWidth = 4; x.strokeRect(4, 4, 248, 56);
  x.fillStyle = '#e8c46a'; x.font = 'bold 28px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 34);
  x.fillStyle = '#d11a2a'; [[14, 14], [242, 14], [14, 50], [242, 50]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 4, 0, 7); x.fill(); });
  return new T.Mesh(new T.PlaneGeometry(1.4, 0.35), new T.MeshLambertMaterial({ map: new T.CanvasTexture(c) }));
}
function doorway(c, r, x, z) {
  const alongX = cellAt(c - 1, r) === '#' && cellAt(c + 1, r) === '#';
  const g = new T.Group(); g.position.set(x, 0, z); if (!alongX) g.rotation.y = Math.PI / 2;
  const post = L(0x7a0a14);
  M(BOX(0.3, WH - 0.9, C), post, -1.35, (WH - 0.9) / 2, 0, g); M(BOX(0.3, WH - 0.9, C), post, 1.35, (WH - 0.9) / 2, 0, g);
  M(BOX(C, 0.9, C), darkWood, 0, WH - 0.45, 0, g);
  // candy-stripe trim on the posts
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const st = M(BOX(0.32, 0.12, 0.06), cream, s * 1.35, 0.4 + i * 0.6, 0.02, g); st.rotation.z = 0.5; }
  shop.add(g);
}
function toyChest() {
  const g = new T.Group();
  M(BOX(1.7, 0.85, 1.0), L(0x6a1a12), 0, 0.43, 0, g);
  for (const y of [0.15, 0.7]) M(BOX(1.74, 0.08, 1.04), gold, 0, y, 0, g);
  const lid = new T.Group(); lid.position.set(0, 0.86, -0.5); g.add(lid);
  M(BOX(1.72, 0.12, 1.02), L(0x7a2016), 0, 0.06, 0.5, lid); lid.rotation.x = -0.12; // lid left open a crack
  M(BOX(0.16, 0.2, 0.05), gold, 0, 0.6, 0.52, g); // the latch
  // painted stars on the side
  for (let i = 0; i < 3; i++) M(new T.CircleGeometry(0.1, 5), BM(0xe8c46a), -0.5 + i * 0.5, 0.43, 0.505, g);
  return g;
}
function presents() {
  const g = new T.Group();
  let y = 0;
  for (let i = 0; i < 4; i++) {
    const w = rnd(0.7, 1.3), h = rnd(0.5, 0.9), d = rnd(0.7, 1.2), col = pick(TOYC);
    const b = M(BOX(w, h, d), L(col), rnd(-0.3, 0.3), y + h / 2, rnd(-0.3, 0.3), g); b.rotation.y = rnd(-0.5, 0.5);
    M(BOX(w + 0.02, h + 0.02, 0.1), L(col === 0xd8b030 ? 0xc4142b : 0xd8b030), 0, 0, 0, b); M(BOX(0.1, h + 0.02, d + 0.02), L(0xd8b030), 0, 0, 0, b);
    y += h;
  }
  return g;
}
function workbench() {
  const g = new T.Group();
  M(BOX(2.3, 0.12, 1.3), L(0x5a3620), 0, 0.95, 0, g);
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) M(BOX(0.12, 0.95, 0.12), L(0x3a2010), dx * 1.0, 0.47, dz * 0.5, g);
  M(BOX(2.1, 0.06, 1.1), L(0x3a2010), 0, 0.3, 0, g);
  // half-built toys: faceless dolls, eyeless bears, unpainted horses, a hammer still warm
  for (let k = 0; k < 5; k++) {
    const tx = rnd(-0.9, 0.9), tz = rnd(-0.45, 0.45), kind = k % 5, col = L(pick(TOYC));
    if (kind === 0) { M(CYL(0.08, 0.1, 0.3, 8), col, tx, 1.16, tz, g); M(SPH(0.08, 8, 6), L(0xe8c8a8), tx, 1.38, tz, g); }
    else if (kind === 1) { M(SPH(0.13, 10, 8), L(0x8a5a30), tx, 1.13, tz, g); M(SPH(0.09, 8, 6), L(0x8a5a30), tx, 1.32, tz, g); }
    else if (kind === 2) { const b = M(BOX(0.25, 0.25, 0.25), col, tx, 1.14, tz, g); b.rotation.y = rnd(0, 3); }
    else if (kind === 3) { const h = M(CYL(0.015, 0.015, 0.32, 4), L(0x5a3a20), tx, 1.03, tz, g); h.rotation.z = Math.PI / 2; M(BOX(0.06, 0.06, 0.12), iron, tx + 0.16, 1.03, tz, g); }
    else { M(BOX(0.36, 0.14, 0.1), L(0xd8c8a8), tx, 1.2, tz, g); M(BOX(0.08, 0.2, 0.08), L(0xd8c8a8), tx + 0.18, 1.3, tz, g); }
  }
  M(CYL(0.05, 0.05, 0.25, 6), L(0x2a2a2a), 0.95, 1.14, 0.45, g); // a pot of paint
  return g;
}
function bunks() {
  const g = new T.Group();
  for (const y of [0.35, 1.45]) {
    M(BOX(1.0, 0.18, 2.0), L(0x5a3620), 0, y, 0, g); M(BOX(0.95, 0.1, 1.9), L(0x2a7a3a), 0, y + 0.14, 0, g);
    M(BOX(0.6, 0.12, 0.35), cream, 0, y + 0.24, -0.75, g);
    const hat = M(CONE(0.1, 0.32, 8), L(0xc4142b), rnd(-0.2, 0.2), y + 0.3, rnd(-0.2, 0.5), g); hat.rotation.z = 1.3; // a little hat, left behind
  }
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) M(BOX(0.08, 2.0, 0.08), L(0x3a2010), dx * 0.48, 1.0, dz * 0.96, g);
  return g;
}
function paperRack() {
  const g = new T.Group();
  M(BOX(2.2, 0.1, 0.6), darkWood, 0, 1.6, -1.0, g); M(BOX(2.2, 0.1, 0.6), darkWood, 0, 0.8, -1.0, g);
  for (const s of [-1, 1]) M(BOX(0.1, 2.0, 0.6), darkWood, s * 1.1, 1.0, -1.0, g);
  for (let i = 0; i < 6; i++) for (const y of [1.0, 1.8]) { const r = M(CYL(0.09, 0.09, 0.55, 10), L(pick(TOYC)), -0.9 + i * 0.36, y, -1.0, g); r.rotation.x = Math.PI / 2; }
  // ribbon trailing on the floor
  const rb = M(BOX(0.08, 0.01, 1.6), L(0xd11a2a), 0.3, 0.01, -0.2, g); rb.rotation.y = 0.4;
  return g;
}
function mailSacks() {
  const g = new T.Group();
  for (let i = 0; i < 3; i++) { const s = M(SPH(0.55, 10, 8), L(0x7a6a4a), rnd(-0.6, 0.6), 0.5 + i * 0.35, rnd(-0.6, 0.6), g); s.scale.set(1, 1.2, 0.9); }
  for (let i = 0; i < 10; i++) { const l = M(BOX(0.3, 0.01, 0.2), L(0xefe6d2), rnd(-1.2, 1.2), 0.01, rnd(-1.2, 1.2), g); l.rotation.y = rnd(0, 3); } // letters everywhere
  return g;
}
function coalHeap() {
  const g = new T.Group(), coal = L(0x141414);
  const m = M(SPH(1.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), coal, 0, 0, 0, g); m.scale.y = 0.8;
  for (let i = 0; i < 14; i++) M(new T.DodecahedronGeometry(rnd(0.08, 0.18)), coal, rnd(-1.4, 1.4), 0.06, rnd(-1.4, 1.4), g);
  return g;
}
function fireplace() {
  const g = new T.Group();
  M(BOX(2.8, 3.0, 0.8), L(0x3a1a12), 0, 1.5, -1.1, g); M(BOX(1.8, 1.4, 0.3), BM(0x0a0302), 0, 0.7, -0.75, g);
  M(BOX(3.2, 0.18, 1.0), darkWood, 0, 2.2, -0.95, g);
  for (let i = 0; i < 4; i++) { M(BOX(0.25, 0.5, 0.12), L(pick([0xc4142b, 0x2a7a3a])), -1.05 + i * 0.7, 1.85, -0.5, g); M(BOX(0.27, 0.12, 0.14), cream, -1.05 + i * 0.7, 2.1, -0.5, g); }
  const fire = glowSprite('rgba(255,110,30,0.9)', 1.8); fire.position.set(0, 0.5, -0.7); g.add(fire);
  const l = new T.PointLight(0xff7a30, 1.4, 10, 1.4); l.position.set(0, 0.8, 0); g.add(l);
  roomLights.push({ l, base: 1.4, bulb: fire, glow: fire, flick: 0, g, fire: true });
  return g;
}
function bigChair() {
  const g = new T.Group(), velvet = L(0x6a0810);
  M(BOX(2.0, 0.5, 1.4), velvet, 0, 0.5, 0, g); M(BOX(2.0, 2.8, 0.3), velvet, 0, 1.9, -0.6, g);
  for (const s of [-1, 1]) { M(BOX(0.3, 0.9, 1.4), velvet, s * 1.0, 0.9, 0, g); M(SPH(0.12, 8, 6), gold, s * 1.0, 3.3, -0.6, g); }
  // claw marks gouged into the armrests
  for (let i = 0; i < 4; i++) M(BOX(0.02, 0.02, 0.5), BM(0x0a0202), -1.0 + i * 0.06 - 0.09, 1.36, 0.1, g);
  return g;
}
function runDoor(x, z) {
  // the door you came in by, from the Reindeer Run: shut, and locked behind you
  const g = new T.Group(); g.position.set(x + C / 2 - 0.05, 0, z); g.rotation.y = -Math.PI / 2; shop.add(g);
  M(BOX(2.2, 3.0, 0.12), L(0x4a2a16), 0, 1.5, 0, g);
  for (let i = 0; i < 4; i++) M(BOX(2.22, 0.1, 0.14), darkWood, 0, 0.4 + i * 0.75, 0, g);
  M(BOX(0.25, 0.3, 0.12), L(0x8a7a3a), 0.7, 1.3, 0.1, g);
}
function bigDoors(x, z) {
  const g = new T.Group(); g.position.set(x - C / 2 + 0.05, 0, z); g.rotation.y = -Math.PI / 2; shop.add(g);
  for (const s of [-1, 1]) { M(BOX(1.4, 3.6, 0.15), L(0x6a0a14), s * 0.72, 1.8, 0, g); M(BOX(1.2, 0.12, 0.05), gold, s * 0.72, 2.6, 0.1, g); M(BOX(1.2, 0.12, 0.05), gold, s * 0.72, 1.0, 0.1, g); }
  for (let i = 0; i < 9; i++) M(new T.TorusGeometry(0.08, 0.022, 4, 8), iron, -0.65 + i * 0.16, 1.7 + Math.sin(i / 8 * Math.PI) * -0.15, 0.16, g).rotation.y = i % 2 ? Math.PI / 2 : 0;
  M(BOX(0.25, 0.3, 0.12), L(0x8a7a3a), 0, 1.45, 0.2, g);
}
function lamp(x, z) {
  // hanging brass lamps with a red shade
  const g = new T.Group(); g.position.set(x, WH - 1.1, z); shop.add(g);
  M(CYL(0.012, 0.012, 0.9, 4), iron, 0, 0.6, 0, g);
  M(CONE(0.3, 0.3, 12, 1, true), L(0x7a0a14, { side: T.DoubleSide }), 0, 0.05, 0, g);
  const bulb = M(SPH(0.08, 8, 6), BM(0xffb060), 0, -0.08, 0, g);
  const glow = glowSprite('rgba(255,170,80,0.7)', 1.1); glow.position.y = -0.1; g.add(glow);
  const l = new T.PointLight(0xffa050, 1.2, 14, 1.4); l.position.y = -0.3; g.add(l);
  roomLights.push({ l, base: 1.2, bulb, glow, flick: 0, g, home: [x, z] });
}
// strings of Christmas lights along the top of every wall that faces a floor (they flicker)
let bulbs = null;
function xmasLights() {
  const pts = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (grid[r][c] !== '#') continue;
    DIRS.forEach(([dc, dr]) => {
      if (!WALK(cellAt(c + dc, r + dr)) && !'Hbwkpmoc'.includes(cellAt(c + dc, r + dr))) return;
      for (let i = 0; i < 4; i++) {
        const t = -1.2 + i * 0.8, x = wc(c) + dc * (C / 2 + 0.03) + (dr ? t : 0), z = wc(r) + dr * (C / 2 + 0.03) + (dc ? t : 0);
        pts.push([x, WH - 0.35 - Math.abs(Math.sin(t * 1.3)) * 0.18, z]);
      }
    });
  }
  const inst = new T.InstancedMesh(SPH(0.05, 6, 4), new T.MeshBasicMaterial(), pts.length);
  const m4 = new T.Matrix4(), col = new T.Color(), cols = [0xff3030, 0x30ff60, 0x3070ff, 0xffd040];
  pts.forEach(([x, y, z], i) => { m4.makeTranslation(x, y, z); inst.setMatrixAt(i, m4); inst.setColorAt(i, col.setHex(cols[i % 4])); });
  shop.add(inst);
  bulbs = { inst, n: pts.length, cols, off: new Set() };
}
function updateBulbs(dt) {
  if (!bulbs) return;
  const col = new T.Color();
  if (Math.random() < dt * 6) {
    const i = Math.floor(Math.random() * bulbs.n);
    if (bulbs.off.has(i)) { bulbs.off.delete(i); bulbs.inst.setColorAt(i, col.setHex(bulbs.cols[i % 4])); }
    else { bulbs.off.add(i); bulbs.inst.setColorAt(i, col.setHex(0x1a1010)); }
    bulbs.inst.instanceColor.needsUpdate = true;
  }
}
// squeaky toys dropped on the floor: step on one (unless you sneak) and it squeaks
const squeakies = [];
function squeakyModel() {
  const g = new T.Group(), col = L(pick(TOYC));
  const k = Math.floor(Math.random() * 3);
  if (k === 0) { M(SPH(0.12, 10, 8), L(0xd8b030), 0, 0.1, 0, g); M(SPH(0.07, 8, 6), L(0xd8b030), 0.1, 0.2, 0, g); M(CONE(0.03, 0.06, 5), L(0xe07020), 0.17, 0.2, 0, g).rotation.z = -Math.PI / 2; } // a rubber duck
  else if (k === 1) { M(SPH(0.11, 10, 8), col, 0, 0.11, 0, g); M(BOX(0.24, 0.03, 0.03), cream, 0, 0.11, 0, g); } // a squeaky ball
  else { M(SPH(0.1, 8, 6), L(0x8a5a30), 0, 0.08, 0, g); M(SPH(0.07, 8, 6), L(0x8a5a30), 0, 0.2, 0, g); } // a little bear
  return g;
}
function spawnSqueakies(n) {
  squeakies.length = 0;
  const ok = floorCells.filter(([c, r]) => !isDoor(grid[r][c]) && MAP[r][c] !== 'S' && Math.hypot(wc(c) - P.x, wc(r) - P.z) > 6);
  for (let i = 0; i < n && ok.length; i++) {
    const k = Math.floor(Math.random() * ok.length), [c, r] = ok.splice(k, 1)[0];
    const x = wc(c) + rnd(-0.9, 0.9), z = wc(r) + rnd(-0.9, 0.9), g = squeakyModel(); g.position.set(x, 0, z); g.rotation.y = rnd(0, 6); lvlGroup.add(g);
    squeakies.push({ x, z, g, cool: 0 });
  }
}
function updateSqueakies(dt) {
  squeakies.forEach(s => {
    s.cool = Math.max(0, s.cool - dt);
    if (s.cool > 0 || P.hidden || !P.moving) return;
    if (Math.hypot(P.x - s.x, P.z - s.z) < 0.6) {
      s.cool = 1.2;
      if (P.crouch > 0.5) return; // sneaking: you step over it carefully
      SFX.squeak(); s.g.scale.y = 0.6; setTimeout(() => { s.g.scale.y = 1; }, 150);
      makeNoise(P.x, P.z, 13); hint('squeak', 'SQUEAK! Sneak (C) over the toys, or go around them.', 2.6);
    }
  });
}
// a sound the monsters can hear: where, and how loud (walk 7, run 15, squeak 13...)
function makeNoise(x, z, loud) { G.noises.push({ x, z, loud }); }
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
// is there room for something to charge in a straight line from (x1,z1) to (x2,z2)? (stops `short` metres before the end)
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
/* ================================================================ monster models (face +Z, feet at y=0)
 elfModel: one builder for the elves gone wrong (Jingles, and later Snips, Tinsel, Pinch, Sooty and Grimble). */
function elfModel(o = {}) {
  const g = new T.Group(), p = {};
  const skin = L(o.skin || 0xb8c0a0), tunic = L(o.tunic || 0x1e5a2e), trim = L(o.trim || 0x8a0a14), dark = L(0x141010);
  const stripeA = L(o.legA || 0xc4142b), stripeB = L(0xe8e0d0);
  p.legs = [];
  for (const s of [-1, 1]) {
    const leg = new T.Group(); leg.position.set(s * 0.1, 0.52, 0); g.add(leg);
    for (let i = 0; i < 5; i++) M(CYL(0.045, 0.045, 0.1, 6), i % 2 ? stripeB : stripeA, 0, -0.05 - i * 0.1, 0, leg); // stripy stockings, all bones
    // curly shoes, with a bell on the curled tip
    const shoe = new T.Group(); shoe.position.set(0, -0.5, 0.06); leg.add(shoe);
    M(BOX(0.12, 0.08, 0.26), L(o.shoe || 0x2a1a10), 0, 0, 0.02, shoe);
    const curl = M(new T.TorusGeometry(0.07, 0.025, 5, 10, Math.PI * 1.3), L(o.shoe || 0x2a1a10), 0, 0.06, 0.16, shoe); curl.rotation.y = Math.PI / 2;
    if (o.bells) M(SPH(0.035, 8, 6), L(0xc9a24c, { emissive: 0x3a2400 }), 0, 0.14, 0.17, shoe);
    p.legs.push(leg);
  }
  // a ragged tunic with a jagged hem
  const body = M(CYL(0.16, 0.26, 0.5, 10), tunic, 0, 0.72, 0, g);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, t = M(CONE(0.06, 0.14, 4), tunic, Math.sin(a) * 0.24, 0.43, Math.cos(a) * 0.24, g); t.rotation.x = Math.PI; }
  M(CYL(0.21, 0.21, 0.06, 10), dark, 0, 0.6, 0, g); M(BOX(0.08, 0.07, 0.04), L(0xc9a24c), 0, 0.6, 0.21, g);
  M(CYL(0.19, 0.17, 0.06, 10), trim, 0, 0.98, 0, g); // collar
  if (o.patches) for (let i = 0; i < 3; i++) M(BOX(0.1, 0.09, 0.02), L(pick([0x5a4630, 0x34402c, 0x6a2a1a])), rnd(-0.1, 0.1), 0.7 + rnd(-0.1, 0.1), 0.2, g);
  void body;
  p.arms = [-1, 1].map(s => {
    const arm = new T.Group(); arm.position.set(s * 0.2, 0.95, 0); g.add(arm);
    M(CYL(0.045, 0.035, 0.42, 6), tunic, 0, -0.21, 0, arm);
    // long, thin fingers
    for (let f = 0; f < 4; f++) { const fg = M(CYL(0.012, 0.006, 0.18, 4), skin, (f - 1.5) * 0.022, -0.5, 0.01, arm); fg.rotation.z = (f - 1.5) * 0.15; }
    arm.rotation.z = s * 0.12; return arm;
  });
  // a big head with long pointed ears
  const head = p.head = new T.Group(); head.position.set(0, 1.18, 0.02); g.add(head);
  const sk = M(SPH(0.2, 14, 10), skin, 0, 0, 0, head); sk.scale.set(1, 1.08, 0.95);
  for (const s of [-1, 1]) { const ear = M(CONE(0.06, 0.34, 5), skin, s * 0.26, 0.06, -0.02, head); ear.rotation.z = -s * 1.25; ear.rotation.y = s * 0.2; }
  M(CONE(0.04, 0.13, 5), skin, 0, -0.01, 0.22, head).rotation.x = Math.PI / 2.2; // a long pointy nose
  if (o.blind) {
    // eyes sewn shut: big black X stitches
    for (const s of [-1, 1]) for (const a of [-0.8, 0.8]) M(BOX(0.11, 0.018, 0.02), dark, s * 0.08, 0.05, 0.185, head).rotation.z = a;
    p.shine = null;
  } else {
    p.eyes = [-1, 1].map(s => M(SPH(0.04, 8, 6), BM(o.eye || 0xfff0a0), s * 0.08, 0.05, 0.17, head));
    p.shine = glowSprite(o.shine || 'rgba(255,220,120,0.6)', 0.35); p.shine.position.set(0, 0.05, 0.22); head.add(p.shine);
  }
  // a wide, wide grin
  const jaw = p.jaw = new T.Group(); jaw.position.set(0, -0.08, 0.12); head.add(jaw);
  M(BOX(0.2, 0.06, 0.08), BM(0x0a0202), 0, -0.02, 0.05, jaw);
  for (let i = 0; i < 7; i++) { const t = M(CONE(0.012, 0.04, 4), cream, -0.075 + i * 0.025, -0.0, 0.09, jaw); t.rotation.x = Math.PI; M(CONE(0.012, 0.035, 4), cream, -0.075 + i * 0.025, -0.045, 0.09, jaw); }
  // a floppy hat with a bell, bent over
  const hat = new T.Group(); hat.position.set(0, 0.14, -0.02); hat.rotation.z = 0.25; head.add(hat);
  M(CYL(0.1, 0.21, 0.24, 12), L(o.hat || 0x8a0a14), 0, 0.1, 0, hat);
  const tip = new T.Group(); tip.position.set(0, 0.22, 0); tip.rotation.z = -1.4; hat.add(tip);
  M(CONE(0.1, 0.42, 10), L(o.hat || 0x8a0a14), 0, 0.2, 0, tip);
  if (o.bells) M(SPH(0.05, 8, 6), L(0xc9a24c, { emissive: 0x3a2400 }), 0, 0.43, 0, tip); else M(SPH(0.06, 8, 6), cream, 0, 0.43, 0, tip);
  M(new T.TorusGeometry(0.2, 0.04, 6, 14), cream, 0, 0.14, -0.02, head).rotation.x = Math.PI / 2;
  if (o.scale) g.scale.setScalar(o.scale);
  return { g, p };
}
const MODELS = {
  jingles: () => elfModel({ blind: true, bells: true, skin: 0x8e9a80, tunic: 0x1e4a26, hat: 0x7a0a14, patches: true, scale: 1.05 }),
};
// how the elves move: little legs and swinging arms; a blind one reaches out in front
function animate(m, dt) {
  const p = m.p, sp = m.gait || 0;
  m.cyc = (m.cyc || 0) + dt * (3 + sp * 2.4);
  const amp = sp > 3.2 ? 0.8 : sp > 0.3 ? 0.45 : 0;
  p.legs.forEach((leg, i) => { leg.rotation.x = Math.sin(m.cyc + i * Math.PI) * amp; });
  const reach = m.reach || 0; // 0 = arms down, 1 = arms out in front, feeling for you
  p.arms.forEach((a, i) => { const want = -reach * 1.45 + Math.sin(m.cyc + i * Math.PI + Math.PI) * amp * (1 - reach) * 0.8; a.rotation.x += (want - a.rotation.x) * Math.min(1, dt * 10); });
  const bob = sp > 0.3 ? Math.abs(Math.sin(m.cyc)) * (sp > 3.2 ? 0.07 : 0.03) : 0;
  // head tilt: cocked to one side when he listens; a twitch now and then
  m.twT = (m.twT || 0) - dt; if (m.twT <= 0) { m.twT = rnd(0.3, 2.5); m.tw = rnd(-0.25, 0.25); }
  const tilt = (m.tilt || 0) + (m.tw || 0) * 0.5;
  p.head.rotation.z += (tilt - p.head.rotation.z) * Math.min(1, dt * (Math.abs(tilt - p.head.rotation.z) > 0.3 ? 20 : 6));
  p.jaw.rotation.x = m.state === 'rush' ? 0.35 + Math.sin(m.anim * 14) * 0.1 : Math.max(0, Math.sin(m.anim * 1.3)) * 0.12;
  m.g.position.y = (m.y || 0) + bob;
}
/* ================================================================ mini map
 Each room you walk into is drawn on the map (fresh every level). It shows walls, doorways,
 toy chests and batteries you've seen, never the monsters: just a red ping when you HEAR one. */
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
function mapOn() { const m = save.map || 'notrg'; return m === 'on' || (m === 'notrg' && !G.rg); }
function mapReset() { mm.seen = new Set(); mm.pings = []; }
function mapPing(x, z) { if (G.state === 'play') mm.pings.push({ x, z, t: 1.6 }); }
function mapCycle() { mm.size = mm.size === 'small' ? 'big' : mm.size === 'big' ? 'hidden' : 'small'; mm.t = 0; }
function mapLabel() { return { on: 'On', notrg: 'On (off in the Naughty List)', off: 'Off' }[save.map || 'notrg']; }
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
  const W = MAP_COLS * k, H = ROWS * k;
  if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
  const x = el.getContext('2d'); x.clearRect(0, 0, W, H);
  const col = { '#': '#9a8270', X: '#e0b040', Y: '#e05060', H: '#c9a24c', b: '#a8843a', w: '#6a4a2a', k: '#6a4a2a', p: '#6a4a2a', m: '#6a4a2a', o: '#3a3a3a', F: '#c04020', c: '#a01020' };
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < MAP_COLS; c++) {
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
let G = { state: 'title', level: 0, time: 0, monsters: [], batteries: [], noises: [], danger: 0, heartT: 0, jump: null, stats: { deaths: 0 }, shake: 0, blackout: 0, peekT: 30 };
const keys = {};
const mon = new T.Group(); scene.add(mon);
const lvlGroup = new T.Group(); scene.add(lvlGroup); // things that only exist for one level (squeaky toys...)
// put the Workshop back the way it was
function resetEnv() {
  grid = MAP.map(r => r.split(''));
  while (lvlGroup.children.length) lvlGroup.remove(lvlGroup.children[0]);
  squeakies.length = 0; G.noises = [];
  hideSpots.forEach(h => { h.g.visible = true; });
  G.dark = false; G.heart = 0;
  useCells(shopCells);
  hemi.intensity = 0.5; hemi.color.setHex(0x4a3a40); scene.fog.far = 26; flash.distance = 26;
  peek.t = 0; peek.g.visible = false;
  ['obj', 'heartWrap'].forEach(id => $(id).classList.add('hide'));
}

function startLevel(n, rg) {
  G.rg = !!rg;
  initAudio();
  if (G.jump) camera.remove(G.jump.g);
  camera.rotation.z = 0;
  G.level = n; G.time = 0; G.danger = 0; G.jump = null; G.shake = 0; G.blackout = 0; G.said = {};
  resetEnv();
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
  def.spawn.forEach(([type, count]) => { for (let i = 0; i < count + (G.rg ? (def.rgExtra == null ? 1 : def.rgExtra) : 0); i++) spawnMonster(type, used); });
  const nb = (def.dark ? 8 : 5) - (G.rg ? 2 : 0);
  for (let i = 0; i < nb; i++) spawnBattery();
  G.diff = G.rg ? 1.12 : 1; G.lightMul = G.rg ? 0.5 : 1;
  G.campX = P.x; G.campZ = P.z; G.campT = 0; G.campPulse = 0; G.campWarned = false;
  G.peekT = rnd(25, 40);
  const kind = DEFS[def.spawn[0][0]].kind;
  if (kind === 'hearer') spawnSqueakies(G.rg ? 16 : 12);
  if (def.goal) $('obj').classList.remove('hide');
  mapReset();
  setHud();
  showScreen(null);
  $('hud').classList.remove('hide');
  if (isTouch) $('touch').classList.remove('hide');
  G.state = 'play';
  if (AU.drone) AU.drone.gain.setTargetAtTime(0.07, AU.ctx.currentTime, 1);
  SFX.stinger();
  msg(`Level ${n + 1}: ${def.who} is loose in the Workshop. Survive until 6 AM.`, 4);
  lockPointer();
}
function spawnMonster(type, used, cells) {
  const def = DEFS[type], mdl = MODELS[type]();
  const m = { type, def, g: mdl.g, p: mdl.p, x: 0, z: 0, state: 'wander', t: 0, path: null, pi: 0, lost: 99, cool: 2, heading: rnd(0, 6.28), anim: rnd(0, 10), lastX: 0, lastZ: 0, seenX: 0, seenZ: 0, sndT: rnd(1, 3), still: 0, gait: 0 };
  let cand = cells ? cells.filter(([c, r]) => !used.has(c + ',' + r)) : floorCells.filter(([c, r]) => flowAt(c, r) >= 10 && !used.has(c + ',' + r) && !isDoor(MAP[r][c]));
  if (!cand.length) cand = cells || floorCells.filter(([c, r]) => flowAt(c, r) >= 6);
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

/* ================================================================ the Workshop learns how you play
 Every trick you lean on fills a meter, and the monsters change how they hunt to beat it.
 The meters carry over between levels. Fair rule: adapting never makes the right play useless. */
const HABITS = ['light', 'hide', 'sprint', 'sneak', 'dodge', 'freeze', 'stare'];
const HABIT_NOTES = {
  light: ['Your flashlight is easy to spot in the dark...', 'They can see your flashlight from across the Workshop now.'],
  hide: ['Something is tapping on the toy chests...', 'They know you hide in the toy chests. Don\'t let them hear you climb in!'],
  sprint: ['The floorboards echo when you run...', 'Every running step rings through the whole Workshop now.'],
  sneak: ['They are listening harder...', 'Even sneaking in the dark won\'t hide you for long now.'],
  dodge: ['They are learning how you dodge...', 'They aim where you are GOING now. Change direction late!'],
  freeze: ['They are watching for you to move...', 'They want to catch you out!'],
  stare: ['Its stare is getting stronger...', 'One look and your heart races now!'],
};
function adaptReset() {
  const base = save.habits || {};
  G.adapt = { base, said: {} };
  HABITS.forEach(k => { G.adapt[k] = 0; });
}
function lvl(k) {
  const A = G.adapt; if (!A) return 0;
  return clamp((A.base[k] || 0) * 0.5 + A[k] + (G.rg ? 0.15 : 0), 0, 1);
}
function adaptAdd(k, amt) {
  const A = G.adapt; if (!A) return;
  const before = lvl(k); A[k] = Math.min(1, A[k] + amt); const after = lvl(k);
  [0.35, 0.7].forEach((t, i) => { if (before < t && after >= t && !A.said[k + i]) { A.said[k + i] = true; say([{ text: HABIT_NOTES[k][i], dur: 3.5, who: '🎄 The Workshop', italic: true }]); flashRed(0.15); SFX.whisper(); } });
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
/* ================================================================ Level 1: Jingles the Mangled
 Blind (eyes sewn shut): he hunts by SOUND. Walking is heard about 9 m away, running about 20 m, sneaking only when he
 has stopped to listen and you are right beside him. Walls muffle sound. When he hears you he rushes to the sound (3.5: faster than your
 walk, slower than your sprint) and gropes around the spot. His shoe bells jingle as he walks, so you can track him;
 every so often he stops dead and LISTENS (the bells go quiet) and hears much further.
 Fair: the right play (freeze, then sneak away) always works; he can only catch what he can hear or bump into. */
// how far away he hears a sound: sneaking only when he is standing still listening, close by
function hearRange(m, loud) {
  if (loud < 3) return m.state === 'listen' ? 2.6 * (1 + 0.6 * lvl('sneak')) : 0;
  let r = loud >= 15 ? 20 * (1 + 0.25 * lvl('sprint')) : loud * 1.3; // run 20 m, walk 9 m, a squeak 17 m
  if (m.state === 'listen') r *= 1.5;
  return r * (G.rg ? 1.15 : 1);
}
function hears(m, x, z, loud) {
  let d = Math.hypot(x - m.x, z - m.z);
  if (!los(m.x, m.z, x, z)) d *= 1.6; // walls muffle it
  return d < hearRange(m, loud);
}
function rushTo(m, x, z) {
  const first = m.state !== 'rush';
  m.state = 'rush'; m.tx = x; m.tz = z; m.lost = 0;
  const cell = tc(x) + ',' + tc(z);
  if (first || m.pathFor !== cell) { m.repath = (m.repath || 0); if (first || m.repath <= 0) { const [c0, r0] = navCell(m); m.path = pathTo(c0, r0, tc(x), tc(z)); m.pi = 0; m.pathFor = cell; m.repath = 0.3; } }
  if (first) { sfxFor(m, 'giggle'); hint('heard1', 'He HEARD you! Freeze... then sneak away (C).', 2.8); }
}
function updateHearer(m, dt) {
  const def = m.def, diff = G.diff || 1, dist = Math.hypot(P.x - m.x, P.z - m.z);
  m.repath = (m.repath || 0) - dt;
  // what can he hear right now? your footsteps, and any squeak or thump
  let best = null;
  if (!P.hidden && P.moving && hears(m, P.x, P.z, P.noise)) best = { x: P.x, z: P.z, loud: P.noise };
  G.noises.forEach(n => { if ((!best || n.loud > best.loud) && hears(m, n.x, n.z, n.loud)) best = n; });
  if (best && m.state !== 'dig') { if (m.state === 'listen') hint('listen2', 'The bells stopped... and he heard you.', 2.2); rushTo(m, best.x, best.z); if (best.loud >= 15) adaptAdd('sprint', 0.04); }
  if (P.hidden && m.knowsHide) m.state = 'dig';
  m.tilt = 0; m.reach = 0;
  switch (m.state) {
    case 'wander': {
      m.gait = def.wander;
      if (followPath(m, def.wander * diff, dt)) newWander(m);
      m.listenT = (m.listenT == null ? rnd(6, 10) : m.listenT) - dt;
      if (m.listenT <= 0) { m.state = 'listen'; m.t = rnd(2.4, 3.6) + 0.8 * lvl('sneak'); m.listenT = rnd(7, 12) * (G.rg ? 0.75 : 1); if (dist < 16) hint('listen1', 'The jingling stopped. He\'s standing still... LISTENING.', 2.8); }
      break;
    }
    case 'listen': {
      m.gait = 0; m.t -= dt; m.tilt = 0.55;
      face(m, P.x - m.x, P.z - m.z, dt, 0.6); // he turns his head slowly, ear first
      if (m.t <= 0) { m.state = 'wander'; m.path = null; }
      break;
    }
    case 'rush': {
      m.gait = def.rush; m.reach = 0.6;
      const d = Math.hypot(m.tx - m.x, m.tz - m.z);
      if (d < 3 && los(m.x, m.z, m.tx, m.tz)) stepToward(m, m.tx, m.tz, def.rush * diff, dt);
      else if (!m.path || followPath(m, def.rush * diff, dt)) stepToward(m, m.tx, m.tz, def.rush * diff, dt);
      if (d < 0.9) { m.state = 'search'; m.t = 3.5 + 1.5 * lvl('sneak'); m.path = null; m.sx = m.tx; m.sz = m.tz; m.wt = null; sfxFor(m, 'sniff'); }
      break;
    }
    case 'search': {
      // groping around the spot where the sound was, arms out
      m.gait = def.search; m.reach = 1; m.tilt = 0.35; m.t -= dt;
      if (!m.wt || Math.hypot(m.wt[0] - m.x, m.wt[1] - m.z) < 0.4) { const a = rnd(0, 6.28), r = rnd(0.8, 2.6); m.wt = [m.sx + Math.sin(a) * r, m.sz + Math.cos(a) * r]; }
      stepToward(m, m.wt[0], m.wt[1], def.search * diff, dt);
      if (m.t <= 0) { m.state = 'wander'; m.path = null; m.listenT = rnd(2, 4); if (dist < 14) hint('lost1', 'He gave up... for now. The bells wander away.', 2.4); }
      break;
    }
    case 'dig': {
      m.reach = 1; m.gait = def.rush;
      if (!P.hidden) { m.state = 'search'; m.t = 3; m.sx = P.x; m.sz = P.z; m.wt = null; break; }
      digOut(m, dt, def.rush * diff);
      break;
    }
  }
  // he bumps into you
  if (!P.hidden && dist < def.reach) { caught(m); return; }
  // his bells jingle with every step (not while he stands still)
  if (m.gait > 0.3) { m.stepT = (m.stepT || 0) - dt * m.gait; if (m.stepT <= 0) { m.stepT = 1.0; const s = spatial(m.x, m.z, 28); if (s) { SFX.bells(s); if (Math.random() < 0.3) mapPing(m.x, m.z); } } }
  // danger + warning
  if (m.state === 'rush') G.danger = Math.max(G.danger, clamp(1 - dist / 18, 0.3, 1));
  else if (m.state === 'search') G.danger = Math.max(G.danger, clamp(1 - dist / 8, 0, 0.9));
  else if (m.state === 'listen') { G.danger = Math.max(G.danger, clamp(1 - dist / 14, 0, 0.7)); if (dist < 14 && !G.rg) G.warn = 'He\'s listening...'; }
  else G.danger = Math.max(G.danger, clamp(1 - dist / 10, 0, 0.5));
}
const BRAIN = { hearer: updateHearer };
function updateMonster(m, dt) {
  m.anim += dt;
  // watchdog: a wandering monster that hasn't moved for 3 s picks a fresh route
  if (m.state === 'wander') {
    if (Math.hypot(m.x - m.lastX, m.z - m.lastZ) < 0.002) { m.still += dt; if (m.still > 3) { m.still = 0; m.path = null; newWander(m, pick(floorCells)); } }
    else m.still = 0;
  }
  m.lastX = m.x; m.lastZ = m.z;
  BRAIN[m.def.kind](m, dt);
  m.g.position.set(m.x, m.y || 0, m.z);
  m.g.rotation.y = m.heading;
  animate(m, dt);
}
/* ================================================================ shared helpers for the monsters */
function inBeam(x, y, z, range) {
  if (!P.light || P.bat <= 0 || P.hidden || G.blackout > 0) return false;
  const dx = x - P.x, dz = z - P.z, dy = y - camera.position.y, d = Math.hypot(dx, dz);
  if (d > (range || flash.distance * 0.7)) return false;
  const fx = -Math.sin(P.yaw) * Math.cos(P.pitch), fy = Math.sin(P.pitch), fz = -Math.cos(P.yaw) * Math.cos(P.pitch);
  const dd = Math.hypot(dx, dy, dz) || 1;
  if ((dx * fx + dy * fy + dz * fz) / dd < Math.cos(0.42)) return false;
  return los(P.x, P.z, x, z);
}
// a monster that knows which toy chest you're in walks over and drags you out
function digOut(m, dt, speed) {
  const h = P.hidden.pile, d = Math.hypot(h.x - m.x, h.z - m.z);
  if (d > 2.4) {
    if (!m.path || m.digFor !== h) { const [c0, r0] = navCell(m); const t = DIRS.map(([dc, dr]) => [h.c + dc, h.r + dr]).find(([c, r]) => WALK(cellAt(c, r))) || [h.c, h.r]; m.path = pathTo(c0, r0, t[0], t[1]); m.pi = 0; m.digFor = h; }
    if (!m.path || followPath(m, speed, dt)) stepToward(m, h.x, h.z, speed, dt);
    m.dig = 0;
  } else {
    face(m, h.x - m.x, h.z - m.z, dt, 6);
    m.dig = (m.dig || 0) + dt; h.shakeT = 0.2;
    if (m.dig > 1.3) { msg(`${m.def.who} dragged you out of the toy chest!`, 2); caught(m); }
  }
}
// wander -> chase on sight -> search where it last saw you -> wander
function hunt(m, dt, see, o = {}) {
  const def = m.def, diff = G.diff || 1, dist = Math.hypot(P.x - m.x, P.z - m.z);
  if (see) { m.seenX = P.x; m.seenZ = P.z; m.lost = 0; } else m.lost += dt;
  const chaseSp = (o.chase || def.chase) * diff, wanderSp = (o.wander || def.wander) * diff;
  if (P.hidden && m.knowsHide) { m.state = 'chase'; m.gait = chaseSp; digOut(m, dt, chaseSp); return; }
  if (m.state === 'wander') {
    m.gait = wanderSp;
    if (followPath(m, wanderSp, dt)) newWander(m);
    if (see) { m.state = 'chase'; m.path = null; if (o.onSpot) o.onSpot(); }
    else if (P.noise >= 15 && dist < 14 + 10 * lvl('sprint')) { m.state = 'chase'; m.lost = 1; m.seenX = P.x; m.seenZ = P.z; m.path = null; }
  } else if (m.state === 'chase') {
    m.gait = chaseSp;
    if (see || m.lost < 0.5) { m.path = null; stepFlow(m, chaseSp, dt); }
    else {
      if (!m.path) { const [c0, r0] = navCell(m); m.path = pathTo(c0, r0, tc(m.seenX), tc(m.seenZ)); m.pi = 0; }
      if (followPath(m, chaseSp * 0.85, dt) || m.lost > (def.lose || 3)) { m.state = 'wander'; m.path = null; }
    }
    if (!P.hidden && dist < def.reach) caught(m);
  }
}
function dangerFrom(m, near, far) {
  const d = Math.hypot(P.x - m.x, P.z - m.z);
  G.danger = Math.max(G.danger, clamp(1 - d / (m.state === 'chase' || m.hunting ? far : near), 0, 1) * (m.state === 'chase' || m.hunting ? 1 : 0.5));
}
/* ================================================================ Sanity Claws is watching
 Two red eyes open in a dark doorway now and then (and on the title screen). He is level 13: until then he only watches. */
const peek = (() => {
  const g = new T.Group(); g.visible = false; scene.add(g);
  const eyes = [-1, 1].map(s => { const e = glowSprite('rgba(255,40,30,1)', s < 0 ? 0.32 : 0.24); e.position.set(s * 0.2, s < 0 ? 0.03 : -0.03, 0); g.add(e); return e; });
  const l = new T.PointLight(0xff2a20, 0, 5, 2); g.add(l);
  return { g, eyes, l, t: 0, tt: 6 };
})();
// dark doorways he can peek from
const PEEK_SPOTS = MAP.flatMap((row, r) => row.split('').map((ch, c) => (ch === 'D' ? [c, r] : null))).filter(Boolean);
function showPeek(dt) {
  if (peek.t <= 0) { peek.g.visible = false; peek.l.intensity = 0; return; }
  peek.t = Math.max(0, peek.t - dt);
  const a = Math.min(1, peek.t, 4 - peek.t) * (Math.sin(peek.t * 40) > -0.95 ? 1 : 0); // a blink
  peek.g.visible = a > 0.01; peek.eyes.forEach(e => { e.material.opacity = a; }); peek.l.intensity = a * 0.8;
  peek.g.lookAt(camera.position.x, peek.g.position.y, camera.position.z);
}
function startPeek(far) {
  const spots = PEEK_SPOTS.filter(([c, r]) => { const d = Math.hypot(wc(c) - P.x, wc(r) - P.z); return d > far && d < far + 16 && los(P.x, P.z, wc(c), wc(r)); });
  if (!spots.length) return false;
  const [c, r] = pick(spots); peek.g.position.set(wc(c), 2.55, wc(r)); peek.t = 4; return true;
}
function updatePeek(dt) {
  G.peekT -= dt;
  if (G.peekT <= 0 && peek.t <= 0) { if (startPeek(9)) { G.peekT = rnd(35, 55); setTimeout(() => { if (G.state === 'play') SFX.hoho(0.25); }, 900); } else G.peekT = 3; }
  showPeek(dt);
}
function updatePeekTitle(dt) {
  peek.tt -= dt;
  if (peek.tt <= 0) { peek.tt = rnd(9, 15); P.x = camera.position.x; P.z = camera.position.z; startPeek(6); }
  showPeek(dt);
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
    camera.position.set(h.cx, 0.62, h.cz);
    camera.rotation.set(P.pitch * 0.3, P.yaw, 0);
    if (h.pile.shakeT > 0) camera.position.x += rnd(-0.05, 0.05);
    if (P.breath <= 0) { SFX.gasp(); unhide(); P.noise = 9; msg('You gasp for air and tumble out of the toy chest!', 2); makeNoise(P.x, P.z, 9); }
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
  const heavy = false;
  const sprint = (keys.ShiftLeft || keys.ShiftRight || touch.run) && len > 0.1 && !wantCrouch && P.stam > 0 && !heavy;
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
  // camera (with a rumble when something big is close)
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
// staying in one spot too long: the Workshop gives you away
function campCheck(dt) {
  if (Math.hypot(P.x - G.campX, P.z - G.campZ) > 4.5) { G.campX = P.x; G.campZ = P.z; G.campT = 0; G.campPulse = 0; return; }
  G.campT += dt;
  if (G.campT < 22) return;
  G.campPulse -= dt;
  if (G.campPulse > 0) return;
  G.campPulse = 10;
  G.blackout = Math.max(G.blackout, 1.2);
  SFX.stinger();
  msg(G.campWarned ? 'The Workshop knows where you are...' : 'You stayed in one place too long. The Workshop knows where you are... MOVE!', 3);
  G.campWarned = true;
  G.monsters.forEach(m => { if (!m.dormant) alertTo(m); });
}
function alertTo(m) {
  m.seenX = P.x; m.seenZ = P.z; m.lost = 1; if (P.hidden) m.knowsHide = true;
  const k = m.def.kind;
  if (k === 'hearer') rushTo(m, P.x, P.z);
  else if (m.state === 'wander') { m.state = 'chase'; m.path = null; }
}
function nearChest() {
  let best = null, bd = 2.3;
  hideSpots.forEach(h => { const d = Math.hypot(P.x - h.x, P.z - h.z); if (d < bd) { bd = d; best = h; } });
  return best;
}
// climb into a toy chest: you peek out through the crack under the lid
function hide(h) {
  if (P.breath < 25) { msg('You are too out of breath to hide!', 1.6); return; }
  adaptAdd('hide', 0.2);
  // the lid creaks: anything that sees you (or, if it's blind, hears you) knows which chest you're in
  makeNoise(h.x, h.z, 6);
  G.monsters.forEach(m => {
    m.knowsHide = m.def.kind === 'hearer' ? hears(m, h.x, h.z, 6) : canSee(m, true);
    if (m.knowsHide) hint('seenHide', m.def.kind === 'hearer' ? `${m.def.short} heard the lid creak...` : `${m.def.who} saw you climb in...`, 2.5);
  });
  const face = h.face;
  P.hidden = { pile: h, cx: h.x + Math.sin(face) * 0.15, cz: h.z + Math.cos(face) * 0.15, fx: P.x, fz: P.z, face };
  P.pitch = 0; P.yaw = face + Math.PI;
  h.g.visible = false; // you're inside it now
  SFX.lid();
  $('hideView').classList.remove('hide'); $('breathWrap').classList.remove('hide');
}
function unhide() {
  if (!P.hidden) return;
  const h = P.hidden; P.hidden = null; h.pile.g.visible = true;
  P.x = h.pile.x + Math.sin(h.face) * 1.9; P.z = h.pile.z + Math.cos(h.face) * 1.9;
  if (blocked(P.x, P.z, PR, true)) { P.x = h.fx; P.z = h.fz; }
  G.monsters.forEach(m => { m.knowsHide = false; });
  SFX.lid(); makeNoise(h.x, h.z, 5);
  $('hideView').classList.add('hide'); $('breathWrap').classList.add('hide');
}

/* ================================================================ the clock and 6 AM */
function updateClock(dt) {
  G.time += dt;
  if (G.time >= HOUR * 6) dawn();
}
function updateAmbient(dt) {
  // heartbeat when something is close
  G.heartT -= dt;
  if (G.danger > 0.25 && G.heartT <= 0) { SFX.heart(G.danger); G.heartT = 1.1 - G.danger * 0.6; }
  // the Workshop creaks, and somewhere a little hammer is still tapping away
  G.creakT = (G.creakT || rnd(6, 12)) - dt;
  if (G.creakT <= 0) { G.creakT = rnd(7, 16); if (Math.random() < 0.5) SFX.creak({ vol: rnd(0.15, 0.4), pan: rnd(-1, 1) }); else SFX.hammer({ vol: rnd(0.08, 0.2), pan: rnd(-1, 1) }); }
  G.shake = Math.max(0, G.shake - dt * 2.5);
  hideSpots.forEach(h => { if (h.shakeT > 0) { h.shakeT -= dt; h.g.position.x = h.x + rnd(-0.05, 0.05); if (h.shakeT <= 0) h.g.position.x = h.x; } });
}
const DAWN_TEXT = [
  'The factory whistle blows at 6 AM. Jingles stops in the middle of the Workshop floor, turns his stitched-up eyes toward you, and grins. Then he jingles away into the Elf Bunkhouse and climbs into a tiny bed. Something in the Study laughs, very softly.',
];

function dawn() {
  if (G.state !== 'play') return;
  G.state = 'dawn'; commitHabits(); releasePointer();
  if (P.hidden) unhide();
  const n = G.level;
  if (!save.done.includes(n)) save.done.push(n);
  if (G.rg && !save.rg.includes(n)) save.rg.push(n);
  save.unlocked = Math.max(save.unlocked, Math.min(NLEV, n + 2)); writeSave();
  SFX.whistle(); setTimeout(() => SFX.bells({ vol: 0.6, pan: 0 }), 1500);
  if (AU.drone) AU.drone.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.5);
  $('dawnTitle').textContent = G.rg ? 'Naughty List beaten!' : '6 AM: You survived';
  $('dawnText').textContent = DAWN_TEXT[n] || 'The factory whistle blows at 6 AM.';
  $('bRG').classList.toggle('hide', G.rg);
  const next = n + 1 < NLEV && LEVELS[n + 1].ready;
  $('bNext').textContent = `Next: Level ${n + 2}`; $('bNext').classList.toggle('hide', !next);
  $('dawnSoon').classList.toggle('hide', next || n + 1 >= NLEV);
  showScreen('dawn');
}

/* ================================================================ jump scare + caught */
function jumpscare(m) {
  G.state = 'jump'; G.stats.deaths++; commitHabits();
  if (P.hidden) { P.hidden.pile.g.visible = true; P.hidden = null; $('hideView').classList.add('hide'); $('breathWrap').classList.add('hide'); }
  const mdl = MODELS[m.type]();
  const g = mdl.g, jy = m.def.jy == null ? -1.1 : m.def.jy, jz = m.def.jz == null ? -1.2 : m.def.jz;
  g.position.set(0, jy, jz - 2.4); // leaps in until its face is right in yours
  if (mdl.p.arms) mdl.p.arms.forEach(a => { a.rotation.x = -1.7; a.rotation.z *= 3; });
  camera.add(g);
  G.jump = { g, p: mdl.p, t: 0, m, jy, jz };
  SFX.scream(); flashRed(0.6);
  $('warn').classList.add('hide'); $('prompt').classList.add('hide'); P.pitch = 0;
  if (AU.drone) AU.drone.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.3);
}
function updateJump(dt) {
  const j = G.jump; j.t += dt;
  const k = Math.min(1, j.t / 0.22);
  j.g.position.z = j.jz - 2.4 + k * 2.4;
  j.g.position.x = rnd(-0.03, 0.03); j.g.position.y = j.jy + Math.sin(k * Math.PI) * 0.35 + rnd(-0.03, 0.03);
  j.p.jaw.rotation.x = 0.5 + Math.sin(j.t * 30) * 0.15;
  if (j.p.head) j.p.head.rotation.z = Math.sin(j.t * 23) * 0.2;
  camera.rotation.z = rnd(-0.05, 0.05);
  if (j.t > 1.4) {
    camera.remove(j.g); G.jump = null; G.state = 'dead';
    releasePointer();
    $('deadTitle').textContent = `${j.m.def.who} got you`;
    const h = Math.min(5, Math.floor(G.time / HOUR));
    $('gotYou').innerHTML = `${pick(j.m.def.deaths)}<br><br><span style="opacity:.75">Level ${G.level + 1}: ${LEVELS[G.level].name}, ${h === 0 ? 12 : h} AM</span>`;
    showScreen('dead');
  }
}

/* ================================================================ HUD + screens */
let msgTimer = 0;
function msg(text, dur = 2) { $('msg').textContent = text; $('msg').classList.add('show'); msgTimer = dur; }
function flashRed(a) { const f = $('flash'); f.style.transition = 'none'; f.style.opacity = a; requestAnimationFrame(() => { f.style.transition = 'opacity .8s'; f.style.opacity = 0; }); }
function setHud() {
  const rgTag = G.rg ? ' · <span style="color:#ff5a6e">THE NAUGHTY LIST</span>' : '';
  $('levelName').innerHTML = `<b>${G.rg ? '📜 ' : ''}${LEVELS[G.level].name}</b>Level ${G.level + 1} of ${NLEV}${rgTag}`;
}
function updateHud(dt) {
  drawMap(dt);
  const goal = LEVELS[G.level].goal;
  $('clock').classList.toggle('hide', !!goal);
  $('heartBar').firstElementChild.style.width = (G.heart || 0) + '%';
  const h = Math.min(5, Math.floor(G.time / HOUR)), mins = Math.floor((G.time % HOUR) / HOUR * 60);
  $('clock').innerHTML = `${h === 0 ? 12 : h}:${String(mins).padStart(2, '0')} AM<small>Survive until the 6 AM whistle</small>`;
  $('batBar').firstElementChild.style.width = P.bat + '%';
  $('batBar').firstElementChild.style.background = P.bat < 20 ? '#d11a2a' : '';
  $('stamBar').firstElementChild.style.width = P.stam + '%';
  $('breathBar').firstElementChild.style.width = Math.max(0, P.breath) + '%';
  // how loud you are right now
  const nz = P.hidden ? 0 : P.noise;
  $('noiseBar').firstElementChild.style.width = clamp(nz / 15 * 100, 0, 100) + '%';
  $('noiseBar').firstElementChild.style.background = nz >= 15 ? '#d11a2a' : nz >= 7 ? '#e8c46a' : '#7fe0b8';
  $('danger').style.boxShadow = `inset 0 0 160px ${20 + G.danger * 40}px rgba(209,26,42,${(G.danger * 0.55).toFixed(2)})`;
  const w = $('warn'); if (G.warn) { w.textContent = G.warn; w.classList.remove('hide'); } else w.classList.add('hide');
  msgTimer -= dt; if (msgTimer <= 0) $('msg').classList.remove('show');
  const pr = $('prompt');
  if (P.hidden) { pr.textContent = isTouch ? 'Tap Hide to climb out' : 'E: climb out'; pr.classList.remove('hide'); }
  else if (nearChest()) { pr.textContent = isTouch ? 'Tap Hide to climb into the toy chest' : 'E: climb into the toy chest'; pr.classList.remove('hide'); }
  else pr.classList.add('hide');
}
function showScreen(id) {
  ['title', 'intro', 'pause', 'settings', 'dead', 'dawn'].forEach(s => $(s).classList.toggle('hide', s !== id));
  if (id && id !== 'pause') { $('hud').classList.add('hide'); $('touch').classList.add('hide'); }
}
// THE LIST: every monster in the Workshop, checked off as you survive them
function theList(n) {
  const row = (L0, i) => {
    const done = save.done.includes(i), now = i === n, last = i === NLEV - 1;
    return `<li class="${now ? 'now' : ''}${done ? ' done' : ''}${last ? ' last' : ''}">${done ? '<s>' + L0.name + '</s> ✔' : L0.name}</li>`;
  };
  return `<div class="lhead">THE LIST <span>(checked twice)</span></div><ol>${LEVELS.map(row).join('')}</ol>` +
    `<span class="src">"He was chubby and plump, a right jolly old elf,<br>And I laughed when I saw him, in spite of myself."<br>from "A Visit from St. Nicholas" (1823)</span>`;
}
function showIntro(n, rg) {
  if (!LEVELS[n].ready) return;
  G.level = n; G.state = 'intro'; G.rg = !!rg;
  const L0 = LEVELS[n];
  $('intro').classList.toggle('rgmode', G.rg);
  $('introNum').textContent = G.rg ? `📜 LEVEL ${n + 1} OF ${NLEV} · THE NAUGHTY LIST VERSION 📜` : `LEVEL ${n + 1} OF ${NLEV}`;
  $('introName').textContent = L0.name;
  $('introVerse').innerHTML = theList(n);
  let tip = (G.rg ? '<b style="color:#ff5a6e">Naughty List version:</b> more of them, faster, a darker Workshop and fewer batteries.<br><br>' : '') + `<b>How to survive:</b> ${L0.tip}`;
  if (n === 0 && !G.rg) tip = 'You ran out of the Reindeer Run toward the daylight... and landed in Sanity Claws\' Workshop. The door slammed and locked behind you. He lunged, and then he was gone, laughing somewhere in the dark. The elves are missing. The toys are half-built. And something small is jingling closer.<br><br>' + tip;
  tip += '<br><br><i>The Workshop learns how you play. Lean on one trick too much and it will learn to beat it.</i>';
  $('introTip').innerHTML = tip;
  $('bStart').textContent = n === NLEV - 1 ? 'Face Sanity Claws' : 'Enter the Workshop';
  $('bStartRG').classList.toggle('hide', G.rg || !save.done.includes(n));
  $('bStartNormal').classList.toggle('hide', !G.rg);
  showScreen('intro');
  initAudio(); playTune(0.06, 0.62);
}
function buildTitle() {
  const gEl = $('levelGrid'); gEl.innerHTML = '';
  LEVELS.forEach((L0, i) => {
    const b = document.createElement('button');
    const note = !L0.ready ? '<span class="note soon">Coming soon</span>' : save.done.includes(i) ? `<span class="note">${save.rg.includes(i) ? 'Naughty List beaten!' : '📜 Naughty List unlocked'}</span>` : '';
    b.innerHTML = `<b>Level ${i + 1}${save.rg.includes(i) ? ' 📜' : ''}</b>${L0.name}${note}`;
    b.disabled = i + 1 > save.unlocked || !L0.ready;
    if (save.done.includes(i)) b.classList.add('done');
    if (i === NLEV - 1) b.classList.add('last');
    b.onclick = () => showIntro(i);
    gEl.appendChild(b);
  });
  const cont = lastReady();
  $('bCont').disabled = cont <= 0;
  $('bCont').textContent = cont > 0 ? `Continue: Level ${cont + 1}` : 'Continue';
}
// the furthest level you can play now
function lastReady() { let k = 0; for (let i = 0; i < Math.min(NLEV, save.unlocked); i++) if (LEVELS[i].ready) k = i; return k; }
function toTitle() { resetEnv(); G.state = 'title'; releasePointer(); if (AU.drone && AU.ctx) AU.drone.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.3); buildTitle(); showScreen('title'); }
function pause() {
  if (G.state !== 'play') return;
  G.state = 'pause'; releasePointer(); for (const k in keys) keys[k] = false; $('pauseInfo').textContent = `Level ${G.level + 1}: ${LEVELS[G.level].name}`;
  showScreen('pause'); $('hud').classList.remove('hide');
  if (AU.ctx) AU.ctx.suspend();
}
function resume() { if (G.state !== 'pause') return; showScreen(null); G.state = 'play'; if (isTouch) $('touch').classList.remove('hide'); if (AU.ctx) AU.ctx.resume(); lockPointer(); }

$('bNew').onclick = () => showIntro(0);
$('bCont').onclick = () => showIntro(lastReady());
$('bStart').onclick = () => startLevel(G.level, G.rg);
$('bStartRG').onclick = () => showIntro(G.level, true);
$('bStartNormal').onclick = () => showIntro(G.level, false);
$('bIntroBack').onclick = toTitle;
$('bRG').onclick = () => showIntro(G.level, true);
$('bResume').onclick = resume;
$('bQuit').onclick = () => { if (AU.ctx) AU.ctx.resume(); toTitle(); };
$('bRetry').onclick = () => showIntro(G.level, G.rg);
$('bDeadQuit').onclick = toTitle;
$('bNext').onclick = () => { if (G.level + 1 < NLEV && LEVELS[G.level + 1].ready) showIntro(G.level + 1); else toTitle(); };
$('bDawnQuit').onclick = toTitle;
// the Windows (Steam) app adds a Quit button on the title screen
if (window.desktop && window.desktop.quit) { $('bQuitGame').classList.remove('hide'); $('bQuitGame').onclick = () => window.desktop.quit(); }

/* ---------- settings + cheat codes */
const cheat = { god: false, light: false, stam: false, sens: 1 };
const CODES = {
  GUMDROP: { key: 'god', icon: '🍬', name: 'Invincible', on: 'Nothing in the Workshop can catch you.' },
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
    save.unlocked = NLEV; writeSave(); buildTitle();
    initAudio(); SFX.battery();
    m.style.color = '#7fe0b8'; m.textContent = setFrom === 'pause' ? 'Every level that is built so far is unlocked! Quit to the title to pick one.' : 'Every level that is built so far is unlocked! Go back and pick one.';
    $('sCode').value = ''; return;
  }
  if (c) {
    cheat[c.key] = !cheat[c.key];
    initAudio(); cheat[c.key] ? SFX.battery() : SFX.click();
    m.style.color = '#7fe0b8'; m.textContent = cheat[c.key] ? `Code accepted! ${c.on}` : `${c.name} OFF.`;
  } else { m.style.color = '#ff6070'; m.textContent = 'Nothing happens. Somewhere in the Workshop, someone giggles at you.'; }
  $('sCode').value = ''; showCheats(); updateBadge();
}
function allCheatsOff() { Object.values(CODES).forEach(c => { cheat[c.key] = false; }); showCheats(); updateBadge(); }
$('bCheatsOff').onclick = () => { allCheatsOff(); $('sCodeMsg').style.color = '#7fe0b8'; $('sCodeMsg').textContent = 'All cheats are off.'; };
let resetArm = 0;
$('bResetAll').onclick = () => {
  const m = $('sCodeMsg');
  if (Date.now() - resetArm > 4000) { resetArm = Date.now(); m.style.color = '#ff6070'; m.textContent = 'Are you sure? This relocks every level and erases your progress. Click Reset everything again to confirm.'; $('bResetAll').textContent = 'Yes, reset!'; return; }
  resetArm = 0; $('bResetAll').textContent = 'Reset everything';
  save = freshSave(); writeSave(); allCheatsOff(); buildTitle();
  m.style.color = '#7fe0b8'; m.textContent = setFrom === 'pause' ? 'Everything is reset and all cheats are off. Quit to the title to start over.' : 'Everything is reset and all cheats are off. Back to Level 1!';
};
$('bSet').onclick = () => openSettings('title');
$('bPauseSet').onclick = () => openSettings('pause');
$('bSetBack').onclick = closeSettings;
$('sCodeGo').onclick = enterCode;
$('sMap').onclick = () => { const o = ['notrg', 'on', 'off']; save.map = o[(o.indexOf(save.map || 'notrg') + 1) % 3]; writeSave(); $('sMap').textContent = mapLabel(); };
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
function useHide() { if (P.hidden) unhide(); else { const h = nearChest(); if (h) hide(h); } }
function useE() { if (G.state !== 'play') return; useHide(); }
window.addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT') { if (e.code === 'Enter') enterCode(); return; }
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyM') setSound(!AU.on);
  if (G.state === 'play') {
    if (e.code === 'KeyF') toggleLight();
    if (e.code === 'KeyE' && !e.repeat) useE();
    if (e.code === 'KeyN' && !e.repeat) mapCycle();
    if (e.code === 'Escape' || e.code === 'KeyP') pause();
  } else if (G.state === 'pause' && e.code === 'KeyP') resume();
  else if (G.state === 'intro' && (e.code === 'Enter' || e.code === 'Space') && G.level >= 0) startLevel(G.level, G.rg);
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
  $('tHide').addEventListener('touchstart', e => { e.preventDefault(); useE(); });
  $('tRun').addEventListener('touchstart', e => { e.preventDefault(); touch.run = true; });
  $('tRun').addEventListener('touchend', () => { touch.run = false; });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

/* ================================================================ main loop */
let last = performance.now(), titleT = 0;
function tick(dt) {
  G.danger = 0; G.warn = null;
  updatePlayer(dt);
  updateSqueakies(dt);
  flowT -= dt; if (flowT <= 0) { flowT = 0.25; computeFlow(P.x, P.z); }
  for (const m of G.monsters) { updateMonster(m, dt); if (G.state !== 'play') return; }
  G.noises.length = 0;
  if (G.state !== 'play') return;
  G.batteries.forEach(b => { b.t += dt; b.g.position.y = 0.3 + Math.sin(b.t * 2) * 0.06; b.g.rotation.y = b.t; });
  updatePeek(dt); updateAmbient(dt); updateSay(dt);
  if (LEVELS[G.level].goal) G.time += dt; else updateClock(dt);
  G.blackout = Math.max(0, G.blackout - dt);
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  roomLights.forEach(o => {
    const lb = o.base * (G.lightMul || 1);
    if (o.fire) { o.l.intensity = lb * (0.75 + Math.random() * 0.35); o.glow.material.opacity = 0.7 + Math.random() * 0.3; return; }
    if ((G.blackout > 0 || G.dark) && G.state === 'play') o.l.intensity = 0;
    else if (o.flick > 0) { o.flick -= dt; o.l.intensity = Math.random() < 0.5 ? 0.05 : lb; }
    else { o.l.intensity = lb * (0.9 + Math.random() * 0.1); if (Math.random() < dt * 0.06) o.flick = rnd(0.2, 1.0); }
    const on = o.l.intensity > 0.2; o.bulb.material.color.setHex(on ? 0xffb060 : 0x201008); o.glow.visible = on;
  });
  updateBulbs(dt);
  if (G.state === 'play') { tick(dt); if (G.state === 'play') updateHud(dt); }
  else if (G.state === 'jump') updateJump(dt);
  else if (G.state !== 'pause') {
    // a slow drift down the Workshop floor behind the menus
    titleT += dt * 0.05;
    camera.position.set(wc(16) + Math.sin(titleT) * 13, 1.7, wc(9) + Math.cos(titleT * 1.3) * 1.5);
    camera.rotation.set(0.04, Math.PI / 2 + Math.sin(titleT * 0.7) * 1.2, 0);
    flash.intensity = 0;
    updatePeekTitle(dt);
  }
  renderer.render(scene, camera);
}

/* ================================================================ boot */
buildWorkshop();
buildTitle();
showScreen('title');
requestAnimationFrame(frame);
// test hooks (used by the headless tests)
window.FX = { G, P, LEVELS, DEFS, save: () => save, startLevel, showIntro, dawn, lvl, adaptAdd, useHide, hideSpots, squeakies, useE, keys, cell: cellAt, monsters: () => G.monsters, setTime: t => { G.time = t; }, makeNoise,
  sim: (steps, dt = 0.05) => { for (let i = 0; i < steps && G.state === 'play'; i++) tick(dt); }, nav: { pathTo, moveBody, los, clearLane, WALK, tc, wc, blocked }, cam: camera, cheat };
})();

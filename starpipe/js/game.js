/* Starpipe: Hop the Void — an original tube-runner. All art is drawn in code. */
(() => {
'use strict';

// ---------- constants ----------
const ROW = 2;          // length of a tile row along the tube
const SIDE = 3;         // width of one panel (wall) of the tube
const C = 3;            // tiles across one panel
const TW = SIDE / C;    // tile width
const VIEW = 34;        // rows drawn ahead
const GRAV = 24;
const PI = Math.PI, TAU = PI * 2;
// tile codes
const EMPTY = 0, SOLID = 1, CRACK = 2, PAD = 3, FINISH = 4;
const PAD_LAUNCH = 10;   // launch pads throw you this hard

const WORLDS = [
  { name: 'Nebula Run',   sub: 'A square tube through pink gas clouds', sides: 4, crack: 0,
    bg: [26, 6, 44], a: [255, 79, 216], b: [176, 60, 255], cr: [255, 170, 90], neb: ['#5a1170', '#1a0738'], planet: '#ff8ad8',
    names: ['First Steps', 'Pink Drift', 'Gap Hopper', 'Wall Walker', 'Cloud Skip', 'Nebula Gate'] },
  { name: 'Comet Ducts',  sub: 'Five-sided pipes in the tail of a comet', sides: 5, crack: .4,
    bg: [4, 24, 36], a: [60, 242, 255], b: [40, 160, 255], cr: [255, 230, 120], neb: ['#0d4a5e', '#03121c'], planet: '#7ff7ff',
    names: ['Ice Trail', 'Five Faces', 'Tail Spin', 'Frost Gaps', 'Comet Core', 'Duct Escape'] },
  { name: 'Solar Spiral', sub: 'Six sides, hot and fast near a young sun', sides: 6, crack: .6,
    bg: [40, 12, 4], a: [255, 170, 40], b: [255, 90, 60], cr: [255, 240, 200], neb: ['#7a2a06', '#200802'], planet: '#ffd84a',
    names: ['Sunrise', 'Flare Path', 'Hex Loop', 'Corona', 'Heat Wave', 'Solar Gate'] },
  { name: 'Glass Belt',   sub: 'An eight-sided crystal tube that cracks', sides: 8, crack: 1.3,
    bg: [8, 14, 40], a: [170, 220, 255], b: [120, 140, 255], cr: [255, 255, 255], neb: ['#253a8a', '#060a22'], planet: '#c8e6ff',
    names: ['Clear View', 'Shatter', 'Prism Run', 'Thin Ice', 'Octo Spin', 'Crystal Gate'] },
  { name: 'Void Rift',    sub: 'The last stretch, where the tube falls apart', sides: 6, crack: 1.6,
    bg: [20, 0, 8], a: [255, 50, 90], b: [140, 30, 200], cr: [255, 140, 140], neb: ['#5a0620', '#080004'], planet: '#ff3060',
    names: ['Edge of Night', 'Broken Rings', 'Rift Runner', 'No Floor', 'Last Light', 'The Far Side'] },
  { name: 'Aurora Loop',  sub: 'Seven-sided tube wrapped in dancing northern lights', sides: 7, crack: .8,
    bg: [4, 30, 22], a: [90, 255, 170], b: [60, 200, 255], cr: [220, 255, 140], neb: ['#0c5a40', '#021510'], planet: '#9effc8',
    names: ['Green Glow', 'Light Curtain', 'Seven Ways', 'Polar Drift', 'Shimmer', 'Aurora Gate'] },
  { name: 'Lava Moon',    sub: 'A five-sided tube over a moon of melted rock', sides: 5, crack: 2,
    bg: [44, 8, 0], a: [255, 110, 20], b: [220, 40, 20], cr: [255, 220, 120], neb: ['#8a1e00', '#1a0400'], planet: '#ff6a1a',
    names: ['Hot Rocks', 'Magma Steps', 'Crumble Run', 'Fire Floor', 'Ash Cloud', 'Lava Gate'] },
  { name: 'Storm Nebula', sub: 'Nine sides crackling with space lightning', sides: 9, crack: 1,
    bg: [16, 8, 40], a: [255, 240, 80], b: [150, 90, 255], cr: [200, 255, 255], neb: ['#3a1a7a', '#08031a'], planet: '#fff27a',
    names: ['Thunder Road', 'Static', 'Nine Lives', 'Zap Zone', 'Eye of the Storm', 'Storm Gate'] },
  { name: 'Candy Comet',  sub: 'A ten-sided sugar tube spinning through sweet dust', sides: 10, crack: 1.2,
    bg: [40, 10, 34], a: [255, 140, 200], b: [140, 230, 255], cr: [255, 255, 180], neb: ['#7a2a6a', '#1a0616'], planet: '#ffb3e6',
    names: ['Sugar Rush', 'Gumdrop Gaps', 'Swirl', 'Taffy Twist', 'Sprinkle Storm', 'Candy Gate'] },
  { name: 'Star Core',    sub: 'The twelve-sided heart of the galaxy. The final run.', sides: 12, crack: 1.5,
    bg: [30, 24, 10], a: [255, 250, 220], b: [255, 200, 80], cr: [255, 160, 120], neb: ['#6a5418', '#120e02'], planet: '#fff6c8',
    names: ['Bright Lights', 'Golden Halls', 'Twelve Faces', 'Supernova', 'Heart of Light', 'The Core'] },
  // Worlds 11-15 each add a new twist: darkness, a tube that spins by itself, and launch pads
  { name: 'Shadow Hollow', sub: 'A dark six-sided tube. You can only see a little way ahead', sides: 6, crack: .8, dark: true,
    tip: 'It is dark in here. Watch closely!',
    bg: [6, 4, 14], a: [130, 110, 255], b: [70, 200, 190], cr: [200, 180, 255], neb: ['#140c30', '#020106'], planet: '#8a7aff',
    names: ['Lights Out', 'Blind Corner', 'Whisper Run', 'Night Crawl', 'Pitch Black', 'Shadow Gate'] },
  { name: 'Spin Cycle',    sub: 'An eight-sided tube that turns all by itself', sides: 8, crack: .6, drift: 1.1,
    tip: 'The tube spins on its own. Steer against it!',
    bg: [0, 26, 40], a: [80, 220, 255], b: [255, 255, 255], cr: [255, 220, 120], neb: ['#06506e', '#00121c'], planet: '#a8f0ff',
    names: ['Rinse', 'Whirl', 'Tumble', 'Side Step', 'Dizzy', 'Spin Gate'] },
  { name: 'Bounce Belt',   sub: 'Six sides of launch pads that fling you across huge gaps', sides: 6, crack: .6, pads: true,
    tip: 'Land on the green pads to launch over big gaps!',
    bg: [10, 30, 4], a: [170, 255, 60], b: [60, 190, 90], cr: [255, 240, 120], neb: ['#2a5a0a', '#061402'], planet: '#c8ff6a',
    names: ['Boing', 'Springboard', 'Sky Hop', 'Trampoline', 'Big Air', 'Bounce Gate'] },
  { name: 'Twister Galaxy', sub: 'A spinning seven-sided tube full of launch pads', sides: 7, crack: 1, drift: 1.2, pads: true,
    tip: 'Spinning tube AND launch pads. Hold on!',
    bg: [36, 6, 30], a: [255, 90, 200], b: [255, 200, 60], cr: [200, 255, 255], neb: ['#6a0e56', '#14020f'], planet: '#ff8ae0',
    names: ['Swirl Start', 'Corkscrew', 'Pinwheel', 'Vortex', 'Cyclone', 'Twister Gate'] },
  { name: 'Void Heart',    sub: 'The deepest, darkest tube of all. Eleven sides of everything', sides: 11, crack: 1.6, dark: true, pads: true,
    tip: 'Darkness, launch pads and cracks. The final test!',
    bg: [4, 0, 6], a: [255, 255, 255], b: [255, 60, 120], cr: [255, 160, 60], neb: ['#1a0020', '#000000'], planet: '#ffffff',
    names: ['Into the Dark', 'Heartbeat', 'Deep Pulse', 'Lost Signal', 'Final Leap', 'The Heart'] },
];
const LAST = WORLDS.length * 6 - 1;
const CLASSIC_LAST = 59;   // sectors 1-60 keep their original layout and speed
const PLAIN_WORLDS = WORLDS.filter(w => !w.dark && !w.drift && !w.pads);  // Endless cycles these

// Silhouette animals. Every one can clear every sector; the power just helps in its own way.
const RUNNERS = [
  { id: 'elephant', name: 'Elephant', cost: 0, glow: '#3cf2ff',
    power: 'Trunk Grab', desc: 'Its long trunk grabs star cells from far away, and its careful steps make cracked tiles hold twice as long.',
    jump: 7.6, lat: 6.0, size: 1.15, magnet: 1.9, crackHold: 2 },
  { id: 'bunny', name: 'Bunny', cost: 150, glow: '#ffffff',
    power: 'Lucky Foot', desc: 'Every star cell it grabs counts double. The fastest way to save up for other animals.',
    jump: 7.8, lat: 6.4, size: .85, cellMult: 2 },
  { id: 'monkey', name: 'Monkey', cost: 300, glow: '#ffd84a',
    power: 'Double Jump', desc: 'Jump again in mid-air to reach farther or save a bad jump. Steers fast, too.',
    jump: 7.2, lat: 7.4, size: .9, airJumps: 1 },
  { id: 'turtle', name: 'Turtle', cost: 450, glow: '#7dffb0',
    power: 'Shell Shield', desc: 'Slow and steady. Cracked tiles never break under its strong shell.',
    jump: 7.2, lat: 5.6, size: 1.05, crackHold: Infinity },
  { id: 'flamingo', name: 'Flamingo', cost: 650, glow: '#ff4fd8',
    power: 'Glide', desc: 'Hold jump while coming down to spread its wings and float slowly over long gaps.',
    jump: 7.6, lat: 5.9, size: 1.05, glide: true },
  { id: 'penguin', name: 'Penguin', cost: 850, glow: '#8fd8ff',
    power: 'Belly Slide', desc: 'Slides right over one-tile holes without falling in, as long as it stays on the ground.',
    jump: 7.3, lat: 6.3, size: .95, slide: true },
  { id: 'kangaroo', name: 'Kangaroo', cost: 1100, glow: '#ffb060',
    power: 'Auto Hop', desc: 'Its springy legs jump all by themselves when a hole comes up. You can still jump too.',
    jump: 7.9, lat: 6.0, size: 1.1, autoHop: true },
  { id: 'owl', name: 'Owl', cost: 1400, glow: '#c9a0ff',
    power: 'Night Vision', desc: 'Sees much farther down the tube with no fog, and spots holes with a red warning glow.',
    jump: 7.5, lat: 6.2, size: 1, nightVision: true },
  { id: 'trex', name: 'T-Rex', cost: 1800, glow: '#7dff5a',
    power: 'Mighty Roar', desc: 'A huge jumper. Once per run, if it falls into the void, it ROARS and bounces back up.',
    jump: 8.1, lat: 5.6, size: 1.2, rescue: 1 },
  { id: 'dragon', name: 'Dragon', cost: 2500, glow: '#ff5a3c',
    power: 'Fly', desc: 'Hold jump in the air to flap its wings and fly. Its flying power refills whenever it lands.',
    jump: 7.8, lat: 6.2, size: 1.15, fly: 1.1 },
];

// ---------- save ----------
const SAVE_KEY = 'starpipe_v1';
let save = { unlocked: 0, done: [], cells: 0, owned: ['elephant'], runner: 'elephant', best: 0 };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) {}
save.owned = save.owned.filter(id => RUNNERS.some(r => r.id === id));
if (save.done.length) save.unlocked = Math.min(LAST, Math.max(save.unlocked, Math.max(...save.done) + 1));
if (!save.owned.includes('elephant')) save.owned.unshift('elephant');
if (!save.owned.includes(save.runner)) save.runner = 'elephant';
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };

// ---------- helpers ----------
function rng32(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const $ = id => document.getElementById(id);
const rgb = (c, k = 1, bg = null, f = 1) => {
  let r = c[0] * k, g = c[1] * k, b = c[2] * k;
  if (bg) { r = lerp(bg[0], r, f); g = lerp(bg[1], g, f); b = lerp(bg[2], b, f); }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
};

// ---------- audio ----------
let actx = null, muted = localStorage.getItem('starpipe_mute') === '1', musicTimer = null, musicStep = 0, musicNext = 0;
function audio() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (actx && actx.state === 'suspended') actx.resume();
  return actx;
}
function tone(f, dur, type = 'square', vol = .06, slide = 0, when = 0) {
  if (muted || !audio()) return;
  const t = actx.currentTime + when, o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + .02);
}
const sfx = {
  jump: () => tone(380, .14, 'square', .045, 420),
  cell: () => { tone(988, .08, 'triangle', .07); tone(1480, .12, 'triangle', .06, 0, .06); },
  fall: () => tone(500, .9, 'sawtooth', .06, -440),
  win:  () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .07, 0, i * .1)),
  crack: () => tone(160, .12, 'square', .03, -80),
  pad: () => { tone(220, .35, 'triangle', .07, 700); tone(440, .25, 'square', .03, 900, .03); },
};
// little space arpeggio loop
const SCALE = [0, 3, 5, 7, 10, 12, 15];
const BASS = [0, 0, -4, -2];
function musicTick() {
  if (!actx || muted || state !== 'play') return;
  const spb = .14;
  while (musicNext < actx.currentTime + .3) {
    const bar = Math.floor(musicStep / 16) % 4, s = musicStep % 16;
    const root = 110 * Math.pow(2, BASS[bar] / 12);
    const when = musicNext - actx.currentTime;
    if (s % 4 === 0) tone(root / 2, .3, 'triangle', .07, 0, when);
    const n = SCALE[(s * 5 + bar * 2) % SCALE.length];
    if (s % 2 === 0 || s % 3 === 0) tone(root * 2 * Math.pow(2, n / 12), .12, 'square', .018, 0, when);
    musicNext += spb; musicStep++;
  }
}
function startMusic() { if (!audio()) return; musicNext = actx.currentTime + .05; clearInterval(musicTimer); musicTimer = setInterval(musicTick, 80); }

// ---------- level generation ----------
function makeLevel(opts) {
  const { sides: S, seed, d, speed, length, crack, drift = 0, pads = false } = opts;
  const latEff = 5.2 - drift;   // slowest steering, minus the spin pushing against you
  const N = S * C, rnd = rng32(seed);
  const rows = [], cells = [];
  let path = Math.floor(C / 2);              // unwrapped column the safe path follows
  const maxGap = Math.max(1, Math.floor(speed * (2 * 7.1 / GRAV) * .72 / ROW));
  const shiftEvery = Math.max(1, Math.ceil(TW / latEff * speed / ROW));
  const launchGap = Math.max(maxGap + 1, Math.floor(speed * (2 * PAD_LAUNCH / GRAV) * .7 / ROW));
  const m = c => ((c % N) + N) % N;
  const full = (v = SOLID) => new Uint8Array(N).fill(v);
  const push = (r, cell = -1) => { rows.push(r); cells.push(cell); };
  const maybeCell = () => rnd() < .3 ? m(path + (rnd() < .5 ? 0 : 1)) : -1;

  const P = {
    open(k) { for (let i = 0; i < k; i++) { const r = full(); if (rnd() < d * .3) r[Math.floor(rnd() * N)] = EMPTY;
      r[m(path)] = r[m(path + 1)] = SOLID; push(r, maybeCell()); if (rnd() < .2) path += rnd() < .5 ? -1 : 1; } },
    holes(k) {
      const p = .22 + .38 * d;
      for (let i = 0; i < k; i++) {
        const r = full(); for (let c = 0; c < N; c++) if (rnd() < p) r[c] = EMPTY;
        if (i % shiftEvery === 0 && rnd() < .5) path += rnd() < .5 ? -1 : 1;
        r[m(path)] = r[m(path + 1)] = SOLID; push(r, maybeCell());
      }
    },
    gap() {
      const g = 1 + Math.floor(rnd() * Math.min(maxGap, 1 + Math.floor(d * maxGap + .5)));
      push(full()); push(full());
      for (let i = 0; i < g; i++) push(full(EMPTY), i === Math.floor(g / 2) ? m(path) : -1);
      push(full()); push(full());
    },
    spin(k) {  // narrow path that winds around the tube, onto the walls
      const dir = rnd() < .5 ? -1 : 1, w = d > .6 ? 2 : 3;
      push(full());
      for (let i = 0; i < k; i++) {
        if (i % shiftEvery === 0 && i > 0) path += dir;
        const r = full(EMPTY); for (let j = 0; j < w; j++) r[m(path + j - (w > 2 ? 1 : 0))] = SOLID;
        push(r, i % 4 === 2 ? m(path) : -1);
      }
    },
    panel(k) { // only one or two walls are solid
      const cur = Math.floor(path / C), q = cur + (rnd() < .5 ? -1 : 1);
      const target = q * C + 1, lead = Math.ceil(Math.abs(target - path) * TW / latEff * speed / ROW) + 2;
      for (let i = 0; i < lead; i++) push(full());
      path = target;
      const opp = rnd() < .5 && S >= 6;
      for (let i = 0; i < k; i++) {
        const r = full(EMPTY);
        for (let j = 0; j < C; j++) { r[m(q * C + j)] = SOLID; if (opp) r[m((q + S / 2) * C + j)] = SOLID; }
        if (rnd() < d * .5) { const h = Math.floor(rnd() * C); if (m(q * C + h) !== m(path)) r[m(q * C + h)] = EMPTY; }
        push(r, i % 3 === 1 ? m(path) : -1);
      }
      push(full());
    },
    launch() {   // a row of launch pads, then a gap too long to jump
      push(full()); push(full()); push(full(PAD));
      const g = maxGap + 1 + Math.floor(rnd() * (launchGap - maxGap));
      for (let i = 0; i < g; i++) push(full(EMPTY), i === Math.floor(g / 2) ? m(path) : -1);
      push(full()); push(full()); push(full());
    },
    cracked(k) {
      for (let i = 0; i < k; i++) { const r = full(CRACK); for (let c = 0; c < N; c++) if (rnd() < .18 * d) r[c] = EMPTY;
        r[m(path)] = r[m(path + 1)] = CRACK; if (i % shiftEvery === 0 && rnd() < .4) path += rnd() < .5 ? -1 : 1; push(r, maybeCell()); }
    },
  };
  const weights = [['open', 3 - 2 * d], ['holes', 3], ['gap', 1 + 2 * d], ['spin', .6 + 2 * d], ['panel', .8 + d], ['cracked', crack], ['launch', pads ? 1.6 : 0]];
  const total = weights.reduce((s, w) => s + Math.max(0, w[1]), 0);
  function pattern() {
    let x = rnd() * total;
    for (const [n, w] of weights) { x -= Math.max(0, w); if (x <= 0) return n; }
    return 'open';
  }

  for (let i = 0; i < 10; i++) push(full());
  const finiteLen = length || Infinity;
  let finished = false, finishRow = Infinity;
  function ensure(r) {
    while (rows.length <= r || (rows.length >= finiteLen && !finished)) {
      if (rows.length >= finiteLen) {
        if (!finished) { finished = true; finishRow = rows.length; for (let i = 0; i < 3; i++) push(full(FINISH)); }
        push(full()); continue;
      }
      const name = pattern(), k = 6 + Math.floor(rnd() * 10);
      P[name](k);
    }
  }
  if (length) ensure(length + 2);
  return {
    S, N, speed,
    tile(r, c) { if (r < 0) return SOLID; ensure(r); return rows[r][m(c)]; },
    cell(r) { if (r < 0) return -1; ensure(r); return cells[r]; },
    takeCell(r) { cells[r] = -1; },
    get finishRow() { return finishRow; },
  };
}

// ---------- canvas ----------
const cv = $('c'), ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
addEventListener('resize', resize); resize();

const stars = Array.from({ length: 360 }, () => ({ a: Math.random() * TAU, r: Math.pow(Math.random(), .6), s: Math.random() * 1.8 + .3, t: Math.random() * TAU }));

// ---------- game state ----------
let state = 'title';
let mode = 'level', levelIdx = 0, world = WORLDS[0], level = null, runner = RUNNERS[0];
let geo = null; // tube geometry
let p = null;   // player
let roll = 0, camY = 0, camX = 0, time = 0, runCells = 0, crumbles = new Map(), deadT = 0, winT = 0;
const keys = { l: false, r: false, j: false, jh: false };
let roarT = -9;
let driftNow = 0;   // how hard the tube spins you sideways (Spin Cycle, Twister Galaxy) // time of the last T-Rex roar, for the on-screen flash
let jumpBuf = 0;

function buildGeo(S) {
  const alpha = TAU / S, Rv = SIDE / (2 * Math.sin(PI / S)), Ra = Rv * Math.cos(PI / S);
  const verts = [];
  for (let j = 0; j <= S; j++) { const a = -PI / 2 - PI / S + j * alpha; verts.push([Rv * Math.cos(a), Rv * Math.sin(a)]); }
  const centers = []; for (let k = 0; k < S; k++) centers.push(-PI / 2 + k * alpha);
  return { S, alpha, Rv, Ra, verts, centers };
}

function startRun(m, idx) {
  mode = m; levelIdx = idx || 0;
  runner = RUNNERS.find(r => r.id === save.runner) || RUNNERS[0];
  if (mode === 'level') {
    world = WORLDS[Math.floor(levelIdx / 6)];
    const d = Math.min(levelIdx, CLASSIC_LAST) / CLASSIC_LAST, sub = levelIdx % 6, extra = Math.max(0, levelIdx - CLASSIC_LAST);
    level = makeLevel({ sides: world.sides, seed: 9001 + levelIdx * 7919, d, speed: 12.5 + d * 10.5 + extra * .04,
      length: 110 + sub * 18 + Math.floor(levelIdx / 6) * 12, crack: world.crack,
      drift: world.drift || 0, pads: !!world.pads });
    driftNow = (world.drift || 0) * (sub % 2 ? -1 : 1);
  } else {
    world = WORLDS[0]; driftNow = 0;
    level = makeLevel({ sides: 6, seed: (Math.random() * 1e9) | 0, d: .25, speed: 13, length: 0, crack: .8 });
  }
  geo = buildGeo(level.S);
  p = { u: Math.floor(C / 2) * TW + TW / 2, z: ROW * 2, h: 0, vh: 0, grounded: true, coyote: 0, falling: false, run: 0, speed: level.speed,
        airJumps: 0, rescues: runner.rescue || 0, gliding: false, fuel: runner.fly || 0, flying: false, sliding: false };
  roarT = -9;
  roll = 0; camX = 0; camY = -geo.Ra + 1.7; time = 0; runCells = 0; crumbles = new Map(); deadT = 0; winT = 0; jumpBuf = 0;
  show(null); $('hudBtns').classList.remove('hide');
  state = 'play'; startMusic();
}

// ---------- physics ----------
const modN = c => ((c % level.N) + level.N) % level.N;
function colAt(u) { return modN(Math.floor(u / TW)); }
function solidAt(r, c) {
  const t = level.tile(r, c);
  if (t === EMPTY) return false;
  if (t === CRACK) { const k = r * 1000 + modN(c), t0 = crumbles.get(k); if (t0 !== undefined && time - t0 > crackDelay()) return false; }
  return true;
}

const crackDelay = () => .32 * (runner.crackHold || 1);
function gainCell() { runCells += runner.cellMult || 1; sfx.cell(); }

function update(dt) {
  time += dt;
  if (state === 'dying') { deadT += dt; p.vh -= GRAV * dt; p.h += p.vh * dt; p.z += p.speed * .4 * dt; if (deadT > 1.3) endRun(false); return; }
  if (state === 'won') { winT += dt; p.z += p.speed * dt * Math.max(0, 1 - winT); if (winT > 1.1) endRun(true); return; }
  if (state !== 'play') return;

  if (mode === 'endless') {
    p.speed = Math.min(27, 13 + p.z / 160);
    const zone = Math.floor(p.z / ROW / 260) % PLAIN_WORLDS.length;
    world = PLAIN_WORLDS[zone];
  }
  const dir = (keys.r ? 1 : 0) - (keys.l ? 1 : 0);
  steer += (dir - steer) * Math.min(1, dt * 10);
  p.u += (dir * runner.lat + driftNow) * dt;
  p.z += p.speed * dt;
  p.run += dt * p.speed;

  if (keys.j) jumpBuf = .14; else jumpBuf -= dt;
  p.vh -= GRAV * dt;
  // Flamingo: hold jump on the way down to glide
  p.gliding = !!(runner.glide && keys.jh && p.vh < 0 && !p.grounded && !p.falling);
  if (p.gliding) p.vh = Math.max(p.vh, -2.4);
  // Dragon: hold jump in the air to fly while it has flying power
  p.flying = !!(runner.fly && keys.jh && !p.grounded && !p.falling && p.fuel > 0 && p.vh < 3.5);
  if (p.flying) { p.vh = Math.min(3.5, p.vh + 55 * dt); p.fuel -= dt; }
  p.h += p.vh * dt;
  const maxH = Math.min(p.flying ? 1.5 : 9, (geo.Ra + geo.Rv) * .7);
  if (p.h > maxH) { p.h = maxH; if (p.vh > 0) p.vh = 0; }

  const r = Math.floor(p.z / ROW), half = .24 * runner.size;
  const cA = Math.floor((p.u - half) / TW), cB = Math.floor((p.u + half) / TW);
  let support = !p.falling && (solidAt(r, cA) || solidAt(r, cB));
  // Penguin: slide across a one-row hole while on the ground
  p.sliding = false;
  if (!support && runner.slide && !p.falling && p.h <= .01 && p.vh <= 0 && p.coyote > 0 &&
      (solidAt(r + 1, cA) || solidAt(r + 1, cB)) && (solidAt(r - 1, cA) || solidAt(r - 1, cB))) { support = true; p.sliding = true; }
  if (p.h <= 0 && p.h > -.4 && p.vh <= 0 && support) {
    p.h = 0; p.vh = 0; p.grounded = true; p.coyote = .09; p.airJumps = runner.airJumps || 0; p.fuel = runner.fly || 0;
    for (const c of [cA, cB]) if (level.tile(r, c) === CRACK) { const k = r * 1000 + modN(c); if (!crumbles.has(k)) { crumbles.set(k, time); sfx.crack(); } }
    if (level.tile(r, cA) === PAD || level.tile(r, cB) === PAD) {   // launch pad: fling up and over
      p.vh = PAD_LAUNCH; p.grounded = false; p.coyote = 0; jumpBuf = 0; sfx.pad();
    }
  } else {
    p.grounded = false; p.coyote -= dt;
    if (p.h < -.4) p.falling = true;
  }
  if (runner.autoHop && p.grounded && level.tile(r, cA) !== PAD) {
    const ra = Math.floor((p.z + .9) / ROW);
    if (ra > r && !solidAt(ra, cA) && !solidAt(ra, cB)) jumpBuf = .1;
  }
  if (jumpBuf > 0 && (p.grounded || p.coyote > 0) && !p.falling) {
    p.vh = runner.jump; p.grounded = false; p.coyote = 0; jumpBuf = 0; keys.j = false; sfx.jump();
  } else if (jumpBuf > 0 && p.airJumps > 0 && !p.grounded && !p.falling) {
    // Monkey: second jump in mid-air
    p.vh = runner.jump * .9; p.airJumps--; jumpBuf = 0; keys.j = false; sfx.jump(); tone(760, .1, 'triangle', .05, 300);
  }
  // cells
  const cell = level.cell(r);
  if (cell >= 0) {
    const cu = cell * TW + TW / 2, N = level.N * TW;
    let du = ((p.u - cu) % N + N) % N; if (du > N / 2) du -= N;
    const reach = runner.magnet || .75;
    if (Math.abs(du) < reach && p.h < 1.8 + reach && p.h > -.5) { level.takeCell(r); gainCell(); }
  }
  // Elephant's trunk also reaches a row ahead
  if (runner.magnet) {
    const c2 = level.cell(r + 1);
    if (c2 >= 0) { const cu = c2 * TW + TW / 2, N = level.N * TW; let du = ((p.u - cu) % N + N) % N; if (du > N / 2) du -= N;
      if (Math.abs(du) < runner.magnet && p.h > -.5) { level.takeCell(r + 1); gainCell(); } }
  }
  if (p.falling && p.h < -1.2 && state === 'play') {
    if (p.rescues > 0) {
      // T-Rex: roar and bounce back out of the void
      p.rescues--; p.falling = false; p.vh = 11.5; roarT = time;
      tone(90, .7, 'sawtooth', .09, 60); tone(140, .6, 'square', .05, -60, .05);
    } else { state = 'dying'; sfx.fall(); }
  }
  if (mode === 'level' && r >= level.finishRow) { state = 'won'; sfx.win(); }

  // camera
  const pk = Math.floor(p.u / SIDE);
  roll += (pk * geo.alpha - roll) * Math.min(1, dt * 11);
}

// ---------- rendering ----------
function playerPos() {
  const pk = Math.floor(p.u / SIDE), k = ((pk % geo.S) + geo.S) % geo.S, s = (p.u - pk * SIDE) / SIDE;
  const A = geo.verts[k], B = geo.verts[k + 1], th = geo.centers[k];
  return { x: A[0] + (B[0] - A[0]) * s - Math.cos(th) * p.h, y: A[1] + (B[1] - A[1]) * s - Math.sin(th) * p.h, z: p.z, th };
}

function render() {
  const bg = world.bg;
  const cx = W / 2, cy = H * .44, f = Math.min(W, H * 1.25) * .85;
  // background
  const gr = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(W, H) * .8);
  gr.addColorStop(0, world.neb[0]); gr.addColorStop(1, world.neb[1]);
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  const R = Math.hypot(W, H) * .6;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-roll * .35);
  for (const s of stars) {
    const tw = .5 + .5 * Math.sin(time * 2 + s.t);
    ctx.globalAlpha = .35 + .65 * tw; ctx.fillStyle = '#fff';
    ctx.fillRect(Math.cos(s.a) * s.r * R, Math.sin(s.a) * s.r * R, s.s, s.s);
  }
  ctx.globalAlpha = .8;
  const pr = Math.min(W, H) * .16, pxp = R * .55, pyp = -R * .35;
  const pg = ctx.createRadialGradient(pxp - pr * .4, pyp - pr * .4, pr * .1, pxp, pyp, pr);
  pg.addColorStop(0, world.planet); pg.addColorStop(1, 'rgba(0,0,0,.9)');
  ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(pxp, pyp, pr, 0, TAU); ctx.fill();
  ctx.strokeStyle = world.planet; ctx.globalAlpha = .35; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(pxp, pyp, pr * 1.7, pr * .35, -.3, 0, TAU); ctx.stroke();
  ctx.restore(); ctx.globalAlpha = 1;

  if (!level) return;
  const cr = Math.cos(roll), sr = Math.sin(roll);
  const pp = playerPos();
  const pvx = pp.x * cr + pp.y * sr;
  camX += (pvx * .55 - camX) * .15;
  const targetCamY = -geo.Ra + 1.75 + Math.max(0, p.h) * (runner.fly ? .6 : .25);
  camY += (targetCamY - camY) * .12;
  const camZ = p.z - 3.4;
  const proj = (x, y, z) => {
    const xv = x * cr + y * sr, yv = -x * sr + y * cr, dz = z - camZ;
    return [cx + f * (xv - camX) / dz, cy - f * (yv - camY) / dz];
  };
  const S = geo.S, rp = Math.floor(p.z / ROW), r0 = Math.max(Math.floor((camZ + .2) / ROW), rp - 3);
  const dark = world.dark && mode === 'level';
  const view = runner.nightVision ? (dark ? 30 : 52) : (dark ? 13 : VIEW), maxD = view * ROW * (runner.nightVision && !dark ? 1.6 : 1);

  function drawRow(r) {
    const z0 = Math.max(r * ROW + .08, camZ + .25), z1 = r * ROW + ROW - .08;
    if (z1 <= z0) return;
    const fog = clamp(1 - (z0 - camZ) / maxD, 0, 1), fogF = Math.pow(fog, .7);
    for (let k = 0; k < S; k++) {
      const A = geo.verts[k], B = geo.verts[k + 1];
      const ang = geo.centers[k] - roll, light = .5 + .5 * (-Math.sin(ang));
      for (let j = 0; j < C; j++) {
        const c = k * C + j, t = level.tile(r, c);
        if (t === EMPTY) {
          if (runner.nightVision && z0 - camZ < 30 && r >= 0) {   // Owl spots holes
            const s0 = (j * TW + .08) / SIDE, s1 = ((j + 1) * TW - .08) / SIDE;
            const q1 = proj(A[0] + (B[0] - A[0]) * s0, A[1] + (B[1] - A[1]) * s0, z0), q2 = proj(A[0] + (B[0] - A[0]) * s1, A[1] + (B[1] - A[1]) * s1, z0);
            const q3 = proj(A[0] + (B[0] - A[0]) * s1, A[1] + (B[1] - A[1]) * s1, z1), q4 = proj(A[0] + (B[0] - A[0]) * s0, A[1] + (B[1] - A[1]) * s0, z1);
            ctx.strokeStyle = `rgba(255,60,60,${.6 * fog})`; ctx.lineWidth = Math.max(.6, 2 * fog);
            ctx.beginPath(); ctx.moveTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.lineTo(q3[0], q3[1]); ctx.lineTo(q4[0], q4[1]); ctx.closePath(); ctx.stroke();
          }
          continue;
        }
        let fallOff = 0, col;
        if (t === CRACK) {
          const t0 = crumbles.get(r * 1000 + c);
          if (t0 !== undefined) { const e = time - t0; if (e > crackDelay()) { fallOff = .5 * 14 * (e - crackDelay()) * (e - crackDelay()); if (fallOff > 6) continue; } }
          col = world.cr;
        } else if (t === PAD) col = (Math.floor(time * 8) + r) % 2 ? [120, 255, 120] : [230, 255, 200];
        else if (t === FINISH) col = (Math.floor(time * 6) + j + r) % 2 ? [255, 255, 255] : [255, 216, 74];
        else col = (r + c) % 2 ? world.a : world.b;
        const s0 = (j * TW + .05) / SIDE, s1 = ((j + 1) * TW - .05) / SIDE;
        const ox = Math.cos(geo.centers[k]) * fallOff, oy = Math.sin(geo.centers[k]) * fallOff;
        const ax = A[0] + (B[0] - A[0]) * s0 + ox, ay = A[1] + (B[1] - A[1]) * s0 + oy;
        const bx = A[0] + (B[0] - A[0]) * s1 + ox, by = A[1] + (B[1] - A[1]) * s1 + oy;
        const q1 = proj(ax, ay, z0), q2 = proj(bx, by, z0), q3 = proj(bx, by, z1), q4 = proj(ax, ay, z1);
        const k2 = (.35 + .65 * light) * (t === CRACK ? .8 : 1);
        ctx.fillStyle = rgb(col, k2 * .55, bg, fogF);
        ctx.beginPath(); ctx.moveTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.lineTo(q3[0], q3[1]); ctx.lineTo(q4[0], q4[1]); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = rgb(col, Math.min(1.2, k2 * 1.15), bg, fogF);
        ctx.lineWidth = Math.max(.6, 2.2 * fog); ctx.stroke();
        if (t === PAD && fog > .25) {   // chevron pointing up the tube
          const mx = (q1[0] + q2[0]) / 2, my = (q1[1] + q2[1]) / 2, tx = (q3[0] + q4[0]) / 2, ty = (q3[1] + q4[1]) / 2;
          const lx = (q1[0] + q4[0]) / 2, ly = (q1[1] + q4[1]) / 2, rx = (q2[0] + q3[0]) / 2, ry = (q2[1] + q3[1]) / 2;
          ctx.strokeStyle = `rgba(20,80,20,${fog})`; ctx.lineWidth = Math.max(1, 3 * fog);
          ctx.beginPath(); ctx.moveTo((lx + mx) / 2, (ly + my) / 2); ctx.lineTo(tx, ty); ctx.lineTo((rx + mx) / 2, (ry + my) / 2); ctx.stroke();
        }
        if (t === CRACK && fog > .4) {
          ctx.beginPath(); ctx.moveTo((q1[0] + q2[0]) / 2, (q1[1] + q2[1]) / 2); ctx.lineTo((q1[0] + q3[0]) / 2, (q1[1] + q3[1]) / 2);
          ctx.lineTo((q3[0] + q4[0]) / 2, (q3[1] + q4[1]) / 2); ctx.stroke();
        }
      }
    }
    // star cell
    const cell = level.cell(r);
    if (cell >= 0 && fog > 0) {
      const k = Math.floor(cell / C), j = cell % C, A = geo.verts[k], B = geo.verts[k + 1], th = geo.centers[k];
      const s = (j + .5) / C, lift = 1 + Math.sin(time * 4 + r) * .15;
      const x = A[0] + (B[0] - A[0]) * s - Math.cos(th) * lift, y = A[1] + (B[1] - A[1]) * s - Math.sin(th) * lift;
      const zc = r * ROW + ROW / 2; if (zc - camZ < .5) return;
      const q = proj(x, y, zc), sz = f * .22 / (zc - camZ);
      ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(time * 3); ctx.globalAlpha = fogF;
      ctx.shadowColor = '#ffd84a'; ctx.shadowBlur = 14;
      ctx.fillStyle = '#ffe680'; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const rr = i % 2 ? sz * .45 : sz; ctx.lineTo(Math.cos(i * PI / 5) * rr, Math.sin(i * PI / 5) * rr); }
      ctx.closePath(); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
    }
  }

  for (let r = rp + view; r > rp; r--) drawRow(r);
  if (p.falling) { drawPlayer(proj, pp, f, camZ); drawRow(rp); }
  else { drawRow(rp); drawPlayer(proj, pp, f, camZ); }
  for (let r = rp - 1; r >= r0; r--) drawRow(r);

  // vignette
  const vg = ctx.createRadialGradient(cx, cy, Math.min(W, H) * .3, cx, cy, Math.max(W, H) * .75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  drawHUD();
}

function drawPlayer(proj, pp, f, camZ) {
  const dz = pp.z - camZ; if (dz < .3) return;
  const q = proj(pp.x, pp.y, pp.z);
  // up direction in screen space
  const phi = pp.th + PI - roll, nx = Math.cos(phi), ny = Math.sin(phi);
  const psi = Math.atan2(nx, ny);
  const sz = f * .55 * runner.size / dz;
  // shadow
  if (!p.falling && p.h > 0) {
    const g = proj(pp.x + Math.cos(pp.th) * p.h, pp.y + Math.sin(pp.th) * p.h, pp.z);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(g[0], g[1], sz * .35 / (1 + p.h * .4), sz * .1, psi, 0, TAU); ctx.fill();
  }
  ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(psi); ctx.scale(sz / 100, sz / 100);
  drawRunner(ctx, runner, p.run, !p.grounded, p.gliding || p.flying);
  ctx.restore();
}

// ---------- animal silhouettes ----------
// Each animal is a black silhouette with a glowing rim. The shape is drawn with a glow
// (twice, for a strong rim), then plain on top so the glow only shows around the outside.
function silhouette(g, glow, blur, shape) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = g.strokeStyle = '#06040c';
  const pass = () => { g.save(); shape(g); g.restore(); };   // each pass starts from the same transform
  g.shadowColor = glow; g.shadowBlur = blur; pass(); pass();
  g.shadowBlur = 0; g.shadowColor = 'transparent'; pass();
  g.restore();
}
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
const line = (g, w, pts) => { g.lineWidth = w; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); };

// Side view facing right, feet at (0,0), about 120 units wide.
// t = run clock (legs move), air = in the air, glide = flamingo wings out
function drawProfile(g, rn, t = 0, air = false, glide = false) {
  const s = Math.sin(t * 2.4), c = Math.cos(t * 2.4);
  const sw = air ? 0 : s, sw2 = air ? 0 : c;     // leg swing
  const tuck = air ? 1 : 0;
  const shapes = {
    bunny(g) {
      ell(g, 14, -6, 18, 6); ell(g, -6, -34, 22, 24); ell(g, 18, -56, 14, 12);
      ell(g, 10, -80, 5, 18, -.4); ell(g, 18, -82, 5, 18, -.15); ell(g, -28, -38, 8, 8);
      line(g, 5, [10, -30, 18, -12]);
    },
    turtle(g) {
      for (const x of [-22, -8, 10, 24]) line(g, 9, [x, -14, x + (x % 2 ? 3 : -3), 0]);
      g.beginPath(); g.moveTo(-40, -12); g.bezierCurveTo(-36, -60, 30, -60, 36, -12); g.closePath(); g.fill();
      ell(g, -2, -12, 40, 6);
      line(g, 9, [32, -18, 46, -26]); ell(g, 50, -28, 10, 8);
      line(g, 4, [-40, -12, -50, -8]);
    },
    penguin(g) {
      ell(g, 6, -2, 12, 4); ell(g, 0, -42, 20, 38, .08);
      ell(g, 6, -82, 14, 13); g.beginPath(); g.moveTo(18, -84); g.lineTo(32, -80); g.lineTo(18, -76); g.fill();
      ell(g, -6, -46, 6, 24, .35);
    },
    kangaroo(g) {
      g.beginPath(); g.moveTo(-12, -34); g.quadraticCurveTo(-44, -16, -70, -2); g.quadraticCurveTo(-40, -6, -8, -20); g.fill();
      ell(g, 8, -4, 22, 5); line(g, 12, [-2, -30, 4, -6]);
      ell(g, 0, -46, 18, 28, .25); ell(g, 18, -84, 15, 10, .2);
      ell(g, 8, -102, 4, 12, -.3); ell(g, 14, -100, 4, 12, -.05);
      line(g, 4, [12, -60, 24, -54, 26, -48]);
    },
    owl(g) {
      line(g, 5, [0, -18, 0, 0]); line(g, 5, [8, -18, 10, 0]);
      ell(g, 0, -44, 24, 30); ell(g, 6, -80, 19, 17);
      g.beginPath(); g.moveTo(-6, -90); g.lineTo(-8, -108); g.lineTo(4, -94); g.fill();
      g.beginPath(); g.moveTo(14, -92); g.lineTo(18, -110); g.lineTo(22, -92); g.fill();
      g.beginPath(); g.moveTo(24, -80); g.lineTo(32, -74); g.lineTo(23, -70); g.fill();
      ell(g, -8, -42, 12, 24, .3);
    },
    dragon(g) {
      g.beginPath(); g.moveTo(-14, -50); g.quadraticCurveTo(-50, -44, -76, -16); g.lineTo(-86, -20); g.lineTo(-80, -8);
      g.lineTo(-70, -12); g.quadraticCurveTo(-46, -32, -14, -34); g.fill();
      line(g, 11, [8, -36, 14, -16, 10, 0]); line(g, 11, [-10, -36, -16, -16, -12, 0]);
      g.beginPath(); g.moveTo(-6, -62); g.lineTo(-30, -118); g.lineTo(-18, -100); g.lineTo(-4, -116); g.lineTo(2, -96); g.lineTo(16, -106); g.lineTo(12, -62); g.fill();
      ell(g, 0, -48, 26, 18, -.2);
      line(g, 10, [18, -56, 30, -80]);
      g.beginPath(); g.moveTo(24, -92); g.lineTo(54, -88); g.lineTo(52, -80); g.lineTo(28, -76); g.fill();
      ell(g, 30, -86, 11, 10);
      g.beginPath(); g.moveTo(26, -94); g.lineTo(18, -110); g.lineTo(32, -96); g.fill();
    },
    elephant(g) {
      // four legs, diagonal pairs swing together
      [[-30, sw], [-14, -sw], [14, -sw], [30, sw]].forEach(([x, k]) => line(g, 13, [x, -30, x + k * 9, -tuck * 8]));
      ell(g, 0, -50, 46, 30);
      ell(g, 42, -66, 22, 20);
      ell(g, 30, -62, 13, 20, .1 + Math.sin(t * 1.3) * .15);            // flapping ear
      g.lineWidth = 9; g.beginPath(); g.moveTo(58, -62);
      if (air) g.quadraticCurveTo(80, -70, 76, -92);                   // trunk up when jumping
      else g.quadraticCurveTo(72 + sw * 4, -40, 64 + sw * 6, -14);
      g.stroke();
      line(g, 3, [-45, -56, -54, -34 + sw * 4]);
    },
    monkey(g) {
      line(g, 7, [-6, -32, -14 + sw * 8, -14 - tuck * 6, -8 + sw * 14, -tuck * 10]);
      line(g, 7, [4, -32, 12 - sw * 8, -14 - tuck * 6, 18 - sw * 14, -tuck * 10]);
      ell(g, 0, -46, 15, 22, .3);
      ell(g, 12, -76, 15, 14); ell(g, 25, -72, 8, 7); ell(g, 4, -86, 6, 6);
      if (air) line(g, 6, [8, -60, 24, -80, 30, -98]);                  // arm up when jumping
      else line(g, 6, [8, -60, 26 + sw2 * 6, -48, 34 + sw2 * 8, -34]);
      g.lineWidth = 5; g.beginPath(); g.moveTo(-10, -32); g.bezierCurveTo(-46, -30, -48, -76, -30, -78); g.bezierCurveTo(-20, -78, -20, -66, -28, -66); g.stroke();
    },
    flamingo(g) {
      if (air) { line(g, 3, [0, -50, -14, -40, -30, -42]); line(g, 3, [0, -50, -12, -36, -28, -34]); }  // legs trail behind
      else { line(g, 3, [0, -50, 2 + sw * 8, -24, sw * 14, 0]); line(g, 3, [0, -50, 2 - sw * 8, -24, -sw * 14, 0]); }
      ell(g, -4, -60, 24, 13, -.15);
      if (glide) { g.beginPath(); g.moveTo(-14, -66); g.quadraticCurveTo(-30, -120, 10, -124); g.quadraticCurveTo(0, -90, 8, -66); g.fill(); } // wing raised
      else { g.beginPath(); g.moveTo(-24, -64); g.lineTo(-40, -70); g.lineTo(-22, -56); g.fill(); }
      g.lineWidth = 5; g.beginPath(); g.moveTo(14, -64);
      if (glide || air) g.bezierCurveTo(30, -66, 40, -70, 50, -74); else g.bezierCurveTo(34, -78, 0, -96, 16, -112);
      g.stroke();
      if (glide || air) { ell(g, 54, -75, 7, 6); line(g, 3, [60, -75, 68, -71, 66, -64]); }
      else { ell(g, 20, -114, 7, 6); line(g, 3, [26, -114, 34, -110, 32, -102]); }
    },
    trex(g) {
      const wag = air ? -6 : sw2 * 4;
      g.beginPath(); g.moveTo(-10, -62); g.quadraticCurveTo(-50, -60 + wag, -82, -46 + wag * 2); g.quadraticCurveTo(-46, -42, -10, -42); g.fill();
      line(g, 14, [-4, -46, 4 + sw * 10, -24 - tuck * 6, sw * 16, -tuck * 10]);
      line(g, 12, [-14, -46, -20 - sw * 10, -24 - tuck * 6, -14 - sw * 16, -tuck * 10]);
      ell(g, 0, -56, 24, 20, -.4);
      const jaw = air ? 8 : 0;
      g.beginPath(); g.moveTo(10, -80); g.lineTo(46, -84); g.lineTo(48, -72); g.lineTo(30, -66); g.lineTo(44, -62 + jaw); g.lineTo(40, -56 + jaw); g.lineTo(12, -60); g.fill(); // head + jaw
      ell(g, 16, -74, 12, 12);
      line(g, 4, [18, -54, 28, -48, 30, -42]);
    },
  };
  silhouette(g, rn.glow, 16, shapes[rn.id]);
}

// In-game: seen from behind, running into the tube. Feet at (0,0), about 110 units tall.
// The animal leans the way you steer.
let steer = 0;
function drawRunner(g, rn, t, air, glide) {
  const s = Math.sin(t * 2.4), c = Math.cos(t * 2.4);
  const bob = air ? 0 : Math.abs(s) * 3;
  const L = air ? -4 : s * 8, R = air ? 4 : -s * 8;   // leg swing (left / right)
  const shapes = {
    bunny(g) {
      const hop = air ? 0 : Math.abs(s) * 6;
      g.translate(0, -hop);
      ell(g, -10, -6, 9, 6); ell(g, 10, -6, 9, 6);                                         // big feet
      ell(g, 0, -32, 20, 24);                                                              // body
      ell(g, 0, -62, 14, 13);                                                              // head
      ell(g, -7, -88, 5.5, 19, -.12 + s * .08); ell(g, 7, -88, 5.5, 19, .12 - s * .08);    // long ears
      ell(g, 0, -14, 9, 9);                                                                // puffy tail
    },
    turtle(g) {
      line(g, 10, [-24, -14, -28 + L * .5, 0]); line(g, 10, [24, -14, 28 + R * .5, 0]);
      line(g, 8, [-16, -14, -18 + R * .5, 0]); line(g, 8, [16, -14, 18 + L * .5, 0]);
      g.beginPath(); g.moveTo(-38, -14); g.bezierCurveTo(-38, -62, 38, -62, 38, -14); g.closePath(); g.fill();   // shell dome
      ell(g, 0, -12, 38, 6);
      ell(g, 0, -56, 8, 8);                                                                // head peeking over
      line(g, 4, [0, -10, s * 4, 2]);                                                      // tiny tail
    },
    penguin(g) {
      const waddle = air ? 0 : s * .12;
      g.rotate(waddle);
      ell(g, -8, -2, 8, 4); ell(g, 8, -2, 8, 4);                                           // feet
      ell(g, 0, -42, 21, 38);                                                              // body
      ell(g, 0, -82, 15, 14);                                                              // head
      const fl = air ? -.9 : -.25 + s * .15;
      ell(g, -24, -48, 6, 22, fl); ell(g, 24, -48, 6, 22, -fl);                            // flippers
    },
    kangaroo(g) {
      const sway = air ? 0 : c * 6;
      g.beginPath(); g.moveTo(-7, -30); g.quadraticCurveTo(sway, -8, sway, 14); g.quadraticCurveTo(4 + sway, -8, 7, -30); g.fill(); // tail
      ell(g, -12, -4, 10, 6); ell(g, 12, -4, 10, 6);                                       // big feet
      line(g, 12, [-12, -26, -12, -6]); line(g, 12, [12, -26, 12, -6]);
      ell(g, 0, -48, 20, 28);                                                              // body
      ell(g, 0, -86, 12, 13);                                                              // head
      ell(g, -9, -104, 4.5, 12, -.3); ell(g, 9, -104, 4.5, 12, .3);                        // pointy ears
      line(g, 4, [-17, -62, -24, -54]); line(g, 4, [17, -62, 24, -54]);                    // little arms
    },
    owl(g) {
      line(g, 5, [-8, -18, -9 + L * .4, 0]); line(g, 5, [8, -18, 9 + R * .4, 0]);
      ell(g, 0, -44, 26, 30);                                                              // round body
      ell(g, 0, -80, 20, 17);                                                              // head
      g.beginPath(); g.moveTo(-18, -88); g.lineTo(-20, -106); g.lineTo(-8, -94); g.fill(); // ear tufts
      g.beginPath(); g.moveTo(18, -88); g.lineTo(20, -106); g.lineTo(8, -94); g.fill();
      if (air) { for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 18, -56); g.quadraticCurveTo(d * 60, -80 + s * 10, d * 66, -50); g.quadraticCurveTo(d * 40, -40, d * 18, -36); g.fill(); } }
      else { ell(g, -24, -44, 8, 22, .15); ell(g, 24, -44, 8, 22, -.15); }
      g.beginPath(); g.moveTo(-10, -16); g.lineTo(0, -4); g.lineTo(10, -16); g.fill();     // tail feathers
    },
    dragon(g) {
      const sway = air ? 0 : c * 10, flap = glide ? Math.sin(t * 9) : (air ? .3 : -.6);
      g.beginPath(); g.moveTo(-12, -40); g.quadraticCurveTo(sway, -14, sway * 1.4, 10); g.lineTo(sway * 1.4 + 6, 4); g.lineTo(sway * 1.4 - 6, 4);
      g.lineTo(sway * 1.4, 10); g.quadraticCurveTo(8 + sway, -14, 12, -40); g.fill();      // tail with spade tip
      line(g, 13, [-15, -38, -18 + L, -18, -16 + L, air ? -6 : 0]); line(g, 13, [15, -38, 18 + R, -18, 16 + R, air ? -6 : 0]);
      for (const d of [-1, 1]) {                                                           // bat wings
        const tipY = -100 - flap * 26;
        g.beginPath(); g.moveTo(d * 12, -72); g.lineTo(d * 58, tipY); g.lineTo(d * 52, tipY + 22); g.lineTo(d * 62, tipY + 30);
        g.lineTo(d * 46, tipY + 40); g.lineTo(d * 50, tipY + 52); g.lineTo(d * 16, -54); g.fill();
      }
      ell(g, 0, -60, 22, 26);
      ell(g, 0, -94, 15, 14);
      g.beginPath(); g.moveTo(-10, -102); g.lineTo(-16, -122); g.lineTo(-3, -106); g.fill(); // horns
      g.beginPath(); g.moveTo(10, -102); g.lineTo(16, -122); g.lineTo(3, -106); g.fill();
    },
    elephant(g) {
      line(g, 11, [-28, -36, -30 + R * .6, -6]); line(g, 11, [28, -36, 30 + L * .6, -6]);   // front legs peeking out
      line(g, 18, [-16, -34, -17 + L, 0]); line(g, 18, [16, -34, 17 + R, 0]);               // back legs
      ell(g, 0, -58, 38, 34);                                                              // body
      ell(g, 0, -92, 18, 16);                                                              // head
      const flap = Math.sin(t * 1.3) * .22;
      ell(g, -36, -90, 24, 30, -.35 - flap); ell(g, 36, -90, 24, 30, .35 + flap);          // big ears
      const sway = Math.sin(t * 1.1) * 8;
      g.lineWidth = 9; g.beginPath(); g.moveTo(0, -100);
      g.bezierCurveTo(-6, -120, 4 + sway, -136, 16 + sway, -134); g.stroke();             // trunk raised up
      g.lineWidth = 6; g.beginPath(); g.moveTo(16 + sway, -134); g.quadraticCurveTo(24 + sway, -130, 20 + sway, -124); g.stroke(); // curled tip
      line(g, 3, [0, -30, s * 4, -16]); ell(g, s * 4, -14, 3.5, 5);                       // tail
    },
    monkey(g) {
      line(g, 8, [-8, -30, -15 + L, -14 - (air ? 6 : 0), -10 + L, air ? -8 : 0]);
      line(g, 8, [8, -30, 15 + R, -14 - (air ? 6 : 0), 10 + R, air ? -8 : 0]);
      ell(g, 0, -46, 16, 21);
      ell(g, 0, -77, 15, 15); ell(g, -17, -79, 8, 8); ell(g, 17, -79, 8, 8);             // head + round ears
      const up = air ? -1 : s;
      line(g, 7, [-12, -58, -26, -56 - up * 14, -30, -46 - up * 34]);                     // arms swinging high
      line(g, 7, [12, -58, 26, -56 + (air ? -14 : up * 14), 30, -46 + (air ? -34 : up * 34)]);
      g.lineWidth = 5; g.beginPath(); g.moveTo(2, -28); g.bezierCurveTo(32, -24, 40, -62, 24, -64);
      g.bezierCurveTo(14, -64, 15, -53, 23, -54); g.stroke();                              // curly tail
    },
    flamingo(g) {
      if (air) { line(g, 3.5, [-4, -48, -7, -30]); line(g, 3.5, [4, -48, 7, -30]); }
      else { line(g, 3.5, [-4, -48, -5 + L * .6, -24, -4 + L, 0]); line(g, 3.5, [4, -48, 5 + R * .6, -24, 4 + R, 0]); }
      ell(g, 0, -58, 18, 15);
      if (glide) {
        for (const d of [-1, 1]) {                                                          // wings spread wide
          g.beginPath(); g.moveTo(d * 10, -64); g.lineTo(d * 62, -78); g.lineTo(d * 56, -70); g.lineTo(d * 60, -66);
          g.lineTo(d * 52, -60); g.lineTo(d * 54, -56); g.lineTo(d * 10, -52); g.fill();
        }
      } else { ell(g, -13, -60, 9, 13, -.3); ell(g, 13, -60, 9, 13, .3); }
      g.lineWidth = 5; g.beginPath(); g.moveTo(0, -70); g.bezierCurveTo(-16, -84, 14, -96, 2, -112); g.stroke(); // S-neck
      ell(g, 2, -116, 7, 6);
      line(g, 3.5, [8, -116, 15, -112, 13, -104]);                                          // bent beak
    },
    trex(g) {
      const sway = air ? 0 : c * 10;
      g.beginPath(); g.moveTo(-18, -46); g.quadraticCurveTo(-8 + sway, -16, sway * 1.5, 12);
      g.quadraticCurveTo(8 + sway, -16, 18, -46); g.fill();                                // tail toward you
      line(g, 16, [-18, -42, -22 + L, -20, -20 + L, air ? -8 : 0]); line(g, 16, [18, -42, 22 + R, -20, 20 + R, air ? -8 : 0]);
      ell(g, 0, -64, 26, 30);
      ell(g, 0, -100, 20, 17);
      const jaw = air ? 7 : 0;
      g.beginPath(); g.moveTo(12, -110); g.lineTo(34, -114); g.lineTo(36, -104); g.lineTo(22, -100);
      g.lineTo(34, -96 + jaw); g.lineTo(32, -90 + jaw); g.lineTo(12, -92); g.fill();      // snout poking out
      for (let i = 0; i < 4; i++) { const y = -112 + i * 12; g.beginPath(); g.moveTo(-6, y + 6); g.lineTo(0, y - 6); g.lineTo(6, y + 6); g.fill(); } // ridges
      line(g, 5, [-24, -74, -33, -68, -31, -62]); line(g, 5, [24, -74, 33, -68, 31, -62]); // tiny arms
    },
  };
  g.save(); g.translate(0, -bob); g.rotate(steer * .14); g.scale(.95, .95);
  silhouette(g, rn.glow, 16, shapes[rn.id]);
  g.restore();
}

function drawHUD() {
  ctx.save();
  ctx.font = '900 18px Trebuchet MS, sans-serif'; ctx.textBaseline = 'top';
  ctx.shadowBlur = 8;
  if (mode === 'level') {
    const prog = clamp(p.z / ROW / level.finishRow, 0, 1), bw = Math.min(360, W * .5), bx = (W - bw) / 2;
    ctx.shadowColor = rgb(world.a); ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.fillText(`${Math.floor(levelIdx / 6) + 1}-${levelIdx % 6 + 1}  ${world.names[levelIdx % 6]}`, W / 2, 14);
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(bx, 42, bw, 8);
    ctx.fillStyle = rgb(world.a); ctx.fillRect(bx, 42, bw * prog, 8);
    if (world.tip && time < 4) {   // explain a new world's twist at the start
      ctx.globalAlpha = Math.min(1, 4 - time); ctx.font = '900 22px Trebuchet MS, sans-serif';
      ctx.shadowColor = rgb(world.a); ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; ctx.fillText(world.tip, W / 2, H * .2);
      ctx.globalAlpha = 1; ctx.font = '900 18px Trebuchet MS, sans-serif';
    }
  } else {
    ctx.shadowColor = rgb(world.a); ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.fillText(`${Math.floor(p.z)} m   ·   best ${save.best} m`, W / 2, 14);
    ctx.font = '700 13px Trebuchet MS, sans-serif'; ctx.fillText(world.name, W / 2, 38);
  }
  ctx.textAlign = 'left'; ctx.shadowColor = '#ffd84a'; ctx.fillStyle = '#ffd84a'; ctx.font = '900 18px Trebuchet MS, sans-serif';
  ctx.fillText(`★ ${runCells}`, 14, 44);
  ctx.font = '700 14px Trebuchet MS, sans-serif'; ctx.shadowColor = runner.glow; ctx.fillStyle = runner.glow;
  let pw = `${runner.name}: ${runner.power}`;
  if (runner.rescue) pw += p.rescues ? ' (ready)' : ' (used)';
  if (runner.airJumps && !p.grounded) pw += p.airJumps ? ' (ready)' : '';
  if (p.gliding) pw += ' (gliding!)';
  if (p.sliding) pw += ' (sliding!)';
  if (runner.fly) pw += ` (power ${Math.round(clamp(p.fuel / runner.fly, 0, 1) * 100)}%)`;
  ctx.fillText(pw, 14, 70);
  const re = time - roarT;
  if (re < 1.2) {
    ctx.globalAlpha = 1 - re / 1.2; ctx.textAlign = 'center'; ctx.font = `900 ${60 + re * 60}px Trebuchet MS, sans-serif`;
    ctx.shadowColor = runner.glow; ctx.shadowBlur = 24; ctx.fillStyle = '#fff'; ctx.fillText('ROAR!', W / 2, H * .28);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// ---------- flow ----------
function endRun(won) {
  state = 'end'; $('hudBtns').classList.add('hide');
  save.cells += runCells;
  let title, text;
  if (mode === 'level') {
    if (won) {
      if (!save.done.includes(levelIdx)) save.done.push(levelIdx);
      save.unlocked = Math.max(save.unlocked, Math.min(LAST, levelIdx + 1));
      title = levelIdx === LAST ? 'You Crossed the Void!' : 'Sector Clear!';
      text = `You grabbed ${runCells} star cell${runCells === 1 ? '' : 's'}.` + (levelIdx === LAST ? ' Every sector is done. Try Endless and see how far you can go.' : '');
    } else { title = 'Lost in the Void'; text = `You made it ${Math.round(clamp(p.z / ROW / level.finishRow, 0, 1) * 100)}% of the way. Star cells you grabbed are still yours.`; }
    $('bNext').classList.toggle('hide', !won || levelIdx >= LAST);
  } else {
    const dist = Math.floor(p.z), best = dist > save.best;
    if (best) save.best = dist;
    title = best ? 'New Record!' : 'Lost in the Void';
    text = `You ran ${dist} m and grabbed ${runCells} star cell${runCells === 1 ? '' : 's'}. Best: ${save.best} m.`;
    $('bNext').classList.add('hide');
  }
  persist();
  $('eTitle').textContent = title; $('eText').textContent = text;
  show('sEnd');
}

const SCREENS = ['sTitle', 'sLevels', 'sRunners', 'sHelp', 'sPause', 'sEnd'];
function show(id) {
  SCREENS.forEach(s => $(s).classList.toggle('hide', s !== id));
  if (id === 'sTitle') { $('tCells').textContent = `★ ${save.cells} star cells` + (save.best ? `   ·   Endless best ${save.best} m` : ''); }
}
function toMenu() { state = 'title'; level = null; $('hudBtns').classList.add('hide'); show('sTitle'); }

function buildLevels() {
  const box = $('worlds'); box.innerHTML = '';
  WORLDS.forEach((w, wi) => {
    const h = document.createElement('div'); h.className = 'world'; h.style.color = rgb(w.a); h.style.textShadow = `0 0 10px ${rgb(w.a)}`;
    h.innerHTML = `World ${wi + 1}: ${w.name}<small style="color:#fff;text-shadow:none">${w.sub} (${w.sides} sides)</small>`;
    box.appendChild(h);
    const g = document.createElement('div'); g.className = 'lvls';
    for (let i = 0; i < 6; i++) {
      const idx = wi * 6 + i, b = document.createElement('button');
      const locked = idx > save.unlocked;
      b.className = 'lv' + (locked ? ' locked' : '') + (save.done.includes(idx) ? ' done' : '');
      b.style.borderColor = rgb(w.a); b.innerHTML = `<b>${wi + 1}-${i + 1}</b><i>${w.names[i]}</i>`;
      if (!locked) b.onclick = () => { audio(); startRun('level', idx); };
      g.appendChild(b);
    }
    box.appendChild(g);
  });
}

function buildRunners() {
  $('rCells').textContent = `★ ${save.cells} star cells`;
  const box = $('runners'); box.innerHTML = '';
  RUNNERS.forEach(rn => {
    const owned = save.owned.includes(rn.id), sel = save.runner === rn.id;
    const d = document.createElement('div'); d.className = 'rn' + (sel ? ' sel' : '');
    const c = document.createElement('canvas'); c.width = 240; c.height = 240;
    const g = c.getContext('2d'); g.translate(120, 205); g.scale(1.55, 1.55);
    if (!owned) g.globalAlpha = .55;
    drawProfile(g, rn);
    d.appendChild(c);
    const bar = v => `<span style="width:${v}px"></span>`;
    d.insertAdjacentHTML('beforeend', `<h3 style="color:${rn.glow};text-shadow:0 0 8px ${rn.glow}">${rn.name}</h3>
      <div class="pow" style="color:${rn.glow}">Power: ${rn.power}</div><p>${rn.desc}</p>
      <div class="stat">Jump ${bar((rn.jump - 6.5) * 40)}</div><div class="stat">Steer ${bar((rn.lat - 4.5) * 25)}</div>`);
    const b = document.createElement('button'); b.className = 'btn small' + (sel ? ' pink' : '');
    if (sel) b.textContent = 'Selected';
    else if (owned) { b.textContent = 'Choose'; b.onclick = () => { save.runner = rn.id; persist(); buildRunners(); }; }
    else {
      b.textContent = `Unlock ★ ${rn.cost}`;
      if (save.cells >= rn.cost) b.onclick = () => { save.cells -= rn.cost; save.owned.push(rn.id); save.runner = rn.id; persist(); tone(660, .2, 'triangle', .07); buildRunners(); };
      else b.style.opacity = .45;
    }
    d.appendChild(b); box.appendChild(d);
  });
}

// ---------- input ----------
const KEYMAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'j', ArrowUp: 'j', KeyW: 'j' };
addEventListener('keydown', e => {
  const k = KEYMAP[e.code];
  if (k) { e.preventDefault(); if (k === 'j') { keys.jh = true; if (e.repeat) return; } keys[k] = true; }
  if ((e.code === 'Escape' || e.code === 'KeyP') && state === 'play') pause();
  else if (e.code === 'Escape' && state === 'pause') resume();
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k === 'j') keys.jh = false; else if (k) keys[k] = false; });
function bindTouch(id, k) {
  const el = $(id);
  const on = e => { e.preventDefault(); audio(); keys[k] = true; if (k === 'j') keys.jh = true; el.classList.add('on'); };
  const off = e => { e.preventDefault(); if (k === 'j') keys.jh = false; else keys[k] = false; el.classList.remove('on'); };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
}
bindTouch('tL', 'l'); bindTouch('tR', 'r'); bindTouch('tJ', 'j');
if ('ontouchstart' in window || navigator.maxTouchPoints > 0) document.body.classList.add('touch');
addEventListener('blur', () => { keys.l = keys.r = keys.jh = false; if (state === 'play') pause(); });

function pause() { state = 'pause'; show('sPause'); }
function resume() { show(null); state = 'play'; last = performance.now(); }

$('bPlay').onclick = () => { audio(); buildLevels(); show('sLevels'); };
$('bEndless').onclick = () => { audio(); startRun('endless'); };
$('bRunners').onclick = () => { buildRunners(); show('sRunners'); };
$('bHelp').onclick = () => show('sHelp');
document.querySelectorAll('[data-go="title"]').forEach(b => b.onclick = () => show('sTitle'));
$('bPause').onclick = pause;
$('bResume').onclick = resume;
$('bRestart').onclick = () => startRun(mode, levelIdx);
$('bQuit').onclick = toMenu;
$('bRetry').onclick = () => startRun(mode, levelIdx);
$('bNext').onclick = () => startRun('level', levelIdx + 1);
$('bMenu').onclick = () => { if (mode === 'level') { buildLevels(); state = 'title'; level = null; show('sLevels'); } else toMenu(); };
const setMute = () => { $('bMute').style.opacity = muted ? .4 : 1; };
$('bMute').onclick = () => { muted = !muted; localStorage.setItem('starpipe_mute', muted ? '1' : '0'); setMute(); if (!muted) startMusic(); };
setMute();

// ---------- loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(.033, (now - last) / 1000); last = now;
  if (state === 'title' || !level) { time += dt; roll += dt * .15; }
  else update(dt);
  render();
  requestAnimationFrame(frame);
}
show('sTitle');
requestAnimationFrame(frame);

// test hook
window.__starpipe = { get p() { return p; }, get drift() { return driftNow; }, get state() { return state; }, get level() { return level; }, keys, startRun };
})();

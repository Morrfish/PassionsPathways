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
const EMPTY = 0, SOLID = 1, CRACK = 2, FINISH = 4;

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
];

// Silhouette animals. Every one can clear every sector; the power just helps in its own way.
const RUNNERS = [
  { id: 'elephant', name: 'Elephant', cost: 0, glow: '#3cf2ff',
    power: 'Trunk Grab', desc: 'Its long trunk grabs star cells from far away, and its careful steps make cracked tiles hold twice as long.',
    jump: 7.6, lat: 6.0, size: 1.15, magnet: 1.9, crackHold: 2 },
  { id: 'monkey', name: 'Monkey', cost: 60, glow: '#ffd84a',
    power: 'Double Jump', desc: 'Jump again in mid-air to reach farther or save a bad jump. Steers fast, too.',
    jump: 7.2, lat: 7.4, size: .9, airJumps: 1 },
  { id: 'flamingo', name: 'Flamingo', cost: 120, glow: '#ff4fd8',
    power: 'Glide', desc: 'Hold jump while coming down to spread its wings and float slowly over long gaps.',
    jump: 7.6, lat: 5.9, size: 1.05, glide: true },
  { id: 'trex', name: 'T-Rex', cost: 200, glow: '#7dff5a',
    power: 'Mighty Roar', desc: 'The biggest jumper. Once per run, if it falls into the void, it ROARS and bounces back up.',
    jump: 8.1, lat: 5.6, size: 1.2, rescue: 1 },
];

// ---------- save ----------
const SAVE_KEY = 'starpipe_v1';
let save = { unlocked: 0, done: [], cells: 0, owned: ['elephant'], runner: 'elephant', best: 0 };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) {}
save.owned = save.owned.filter(id => RUNNERS.some(r => r.id === id));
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
  const { sides: S, seed, d, speed, length, crack } = opts;
  const N = S * C, rnd = rng32(seed);
  const rows = [], cells = [];
  let path = Math.floor(C / 2);              // unwrapped column the safe path follows
  const maxGap = Math.max(1, Math.floor(speed * (2 * 7.1 / GRAV) * .72 / ROW));
  const shiftEvery = Math.max(1, Math.ceil(TW / 5.2 * speed / ROW));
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
      const target = q * C + 1, lead = Math.ceil(Math.abs(target - path) * TW / 5.2 * speed / ROW) + 2;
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
    cracked(k) {
      for (let i = 0; i < k; i++) { const r = full(CRACK); for (let c = 0; c < N; c++) if (rnd() < .18 * d) r[c] = EMPTY;
        r[m(path)] = r[m(path + 1)] = CRACK; if (i % shiftEvery === 0 && rnd() < .4) path += rnd() < .5 ? -1 : 1; push(r, maybeCell()); }
    },
  };
  const weights = [['open', 3 - 2 * d], ['holes', 3], ['gap', 1 + 2 * d], ['spin', .6 + 2 * d], ['panel', .8 + d], ['cracked', crack]];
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
let roarT = -9; // time of the last T-Rex roar, for the on-screen flash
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
    const d = levelIdx / 29, sub = levelIdx % 6;
    level = makeLevel({ sides: world.sides, seed: 9001 + levelIdx * 7919, d, speed: 12.5 + d * 9, length: 110 + sub * 18 + Math.floor(levelIdx / 6) * 15, crack: world.crack });
  } else {
    world = WORLDS[0];
    level = makeLevel({ sides: 6, seed: (Math.random() * 1e9) | 0, d: .25, speed: 13, length: 0, crack: .8 });
  }
  geo = buildGeo(level.S);
  p = { u: Math.floor(C / 2) * TW + TW / 2, z: ROW * 2, h: 0, vh: 0, grounded: true, coyote: 0, falling: false, run: 0, speed: level.speed,
        airJumps: 0, rescues: runner.rescue || 0, gliding: false };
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

function update(dt) {
  time += dt;
  if (state === 'dying') { deadT += dt; p.vh -= GRAV * dt; p.h += p.vh * dt; p.z += p.speed * .4 * dt; if (deadT > 1.3) endRun(false); return; }
  if (state === 'won') { winT += dt; p.z += p.speed * dt * Math.max(0, 1 - winT); if (winT > 1.1) endRun(true); return; }
  if (state !== 'play') return;

  if (mode === 'endless') {
    p.speed = Math.min(27, 13 + p.z / 160);
    const zone = Math.floor(p.z / ROW / 260) % WORLDS.length;
    world = WORLDS[zone];
  }
  const dir = (keys.r ? 1 : 0) - (keys.l ? 1 : 0);
  steer += (dir - steer) * Math.min(1, dt * 10);
  p.u += dir * runner.lat * dt;
  p.z += p.speed * dt;
  p.run += dt * p.speed;

  if (keys.j) jumpBuf = .14; else jumpBuf -= dt;
  p.vh -= GRAV * dt;
  // Flamingo: hold jump on the way down to glide
  p.gliding = !!(runner.glide && keys.jh && p.vh < 0 && !p.grounded && !p.falling);
  if (p.gliding) p.vh = Math.max(p.vh, -2.4);
  p.h += p.vh * dt;

  const r = Math.floor(p.z / ROW), half = .24 * runner.size;
  const cA = Math.floor((p.u - half) / TW), cB = Math.floor((p.u + half) / TW);
  const support = !p.falling && (solidAt(r, cA) || solidAt(r, cB));
  if (p.h <= 0 && p.h > -.4 && p.vh <= 0 && support) {
    p.h = 0; p.vh = 0; p.grounded = true; p.coyote = .09; p.airJumps = runner.airJumps || 0;
    for (const c of [cA, cB]) if (level.tile(r, c) === CRACK) { const k = r * 1000 + modN(c); if (!crumbles.has(k)) { crumbles.set(k, time); sfx.crack(); } }
  } else {
    p.grounded = false; p.coyote -= dt;
    if (p.h < -.4) p.falling = true;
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
    if (Math.abs(du) < reach && p.h < 1.8 + reach && p.h > -.5) { level.takeCell(r); runCells++; sfx.cell(); }
  }
  // Elephant's trunk also reaches a row ahead
  if (runner.magnet) {
    const c2 = level.cell(r + 1);
    if (c2 >= 0) { const cu = c2 * TW + TW / 2, N = level.N * TW; let du = ((p.u - cu) % N + N) % N; if (du > N / 2) du -= N;
      if (Math.abs(du) < runner.magnet && p.h > -.5) { level.takeCell(r + 1); runCells++; sfx.cell(); } }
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
  const targetCamY = -geo.Ra + 1.75 + Math.max(0, p.h) * .25;
  camY += (targetCamY - camY) * .12;
  const camZ = p.z - 3.4;
  const proj = (x, y, z) => {
    const xv = x * cr + y * sr, yv = -x * sr + y * cr, dz = z - camZ;
    return [cx + f * (xv - camX) / dz, cy - f * (yv - camY) / dz];
  };
  const S = geo.S, rp = Math.floor(p.z / ROW), r0 = Math.max(Math.floor((camZ + .2) / ROW), rp - 3);
  const maxD = VIEW * ROW;

  function drawRow(r) {
    const z0 = Math.max(r * ROW + .08, camZ + .25), z1 = r * ROW + ROW - .08;
    if (z1 <= z0) return;
    const fog = clamp(1 - (z0 - camZ) / maxD, 0, 1), fogF = Math.pow(fog, .7);
    for (let k = 0; k < S; k++) {
      const A = geo.verts[k], B = geo.verts[k + 1];
      const ang = geo.centers[k] - roll, light = .5 + .5 * (-Math.sin(ang));
      for (let j = 0; j < C; j++) {
        const c = k * C + j, t = level.tile(r, c);
        if (t === EMPTY) continue;
        let fallOff = 0, col;
        if (t === CRACK) {
          const t0 = crumbles.get(r * 1000 + c);
          if (t0 !== undefined) { const e = time - t0; if (e > crackDelay()) { fallOff = .5 * 14 * (e - crackDelay()) * (e - crackDelay()); if (fallOff > 6) continue; } }
          col = world.cr;
        } else if (t === FINISH) col = (Math.floor(time * 6) + j + r) % 2 ? [255, 255, 255] : [255, 216, 74];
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

  for (let r = rp + VIEW; r > rp; r--) drawRow(r);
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
  drawRunner(ctx, runner, p.run, !p.grounded, p.gliding);
  ctx.restore();
}

// ---------- animal silhouettes ----------
// Each animal is a black silhouette with a glowing rim. The shape is drawn with a glow
// (twice, for a strong rim), then plain on top so the glow only shows around the outside.
function silhouette(g, glow, blur, shape) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = g.strokeStyle = '#06040c';
  g.shadowColor = glow; g.shadowBlur = blur; shape(g); shape(g);
  g.shadowBlur = 0; g.shadowColor = 'transparent'; shape(g);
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
      save.unlocked = Math.max(save.unlocked, Math.min(29, levelIdx + 1));
      title = levelIdx === 29 ? 'You Crossed the Void!' : 'Sector Clear!';
      text = `You grabbed ${runCells} star cell${runCells === 1 ? '' : 's'}.` + (levelIdx === 29 ? ' Every sector is done. Try Endless and see how far you can go.' : '');
    } else { title = 'Lost in the Void'; text = `You made it ${Math.round(clamp(p.z / ROW / level.finishRow, 0, 1) * 100)}% of the way. Star cells you grabbed are still yours.`; }
    $('bNext').classList.toggle('hide', !won || levelIdx >= 29);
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
  $('back').classList.toggle('hide', id !== 'sTitle');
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
window.__starpipe = { get p() { return p; }, get state() { return state; }, get level() { return level; }, keys, startRun };
})();

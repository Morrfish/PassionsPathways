/* The 12 Frights of Xmas: a first-person Christmas horror escape in Peppermint House. */
(function () {
'use strict';
const T = THREE;
const C = 3, WH = 3.2, EYE = 1.6, PR = 0.35;
const SAVE_KEY = 'twelve-frights-xmas-v1';
const HOUR = 30; // seconds per in-game hour (12 AM -> 6 AM = 3 minutes)
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ================================================================ house map
 # wall  . floor  D doorway  S start  X front door  W wardrobe (hide)
 T fruit tree  Y Christmas tree  F fireplace  t table  c couch  k cabinet */
const HOUSE = [
  '##############################',
  '#........#.......#...........#',
  '#.k....t.#..W....#.....Y.....#',
  '#........D.......D...........#',
  '#..T.....#.......#....c...c..#',
  '#........####D######D#########',
  '###D######...........#.......#',
  '#........#...........#.......#',
  '#..W.....D...........D....T..#',
  '#........#.....S.....#.......#',
  '#.t....k.#...........#...W...#',
  '#####D######D#####D######D####',
  '#........#.....#.....#.......#',
  '#..T.....#.....#.....#..t....#',
  '#........D..W..D..t..D.......#',
  '#........#.....#.....#....W..#',
  '#...F....#.....#..T..#.......#',
  '######D######D#####D#####D####',
  '#..........................T.#',
  '#.W.......Y..................#',
  '#....................F.......#',
  '##########################X###',
];
const COLS = HOUSE[0].length;

/* ================================================================ the escape run (night 12, after 6 AM)
 The front door doesn't lead outside. It leads into a room for every night you survived,
 and you have to run through all of them to reach the real way out (Z). 'h' is each room's big prop. */
const RUN_ROW = HOUSE.length;
const RUN = [
  { name: 'Petey\'s Orchard', c: [25, 28], r: [22, 26], entry: [26, 21], spawn: [['petey', 1]], props: [[28, 23, 'T'], [26, 25, 'T']],
    say: 'Rotten fruit trees growing right through the floor. Petey roosts in here. Have your light ready.' },
  { name: 'The Dollhouse', c: [19, 23], r: [22, 26], entry: [24, 23], spawn: [['doll', 2]], props: [[21, 22, 'h'], [19, 22, 'k'], [23, 26, 'k']],
    say: 'A nursery full of dolls. Keep them on your screen, and back toward the next door.' },
  { name: 'The Chicken Coop', c: [13, 17], r: [22, 26], entry: [18, 25], spawn: [['hen', 3]], props: [[15, 22, 'h'], [13, 26, 'h'], [16, 26, 'h']],
    say: 'Frozen straw and frostbitten hens. They hear everything. Sneak (C).' },
  { name: 'The Snowy Street', c: [7, 11], r: [22, 26], entry: [12, 23], spawn: [['caroler', 2]], props: [[8, 22, 'h'], [11, 26, 'h']],
    say: 'Snow is falling inside the house. Somewhere down the street, the carolers start to sing.' },
  { name: 'The Golden Gallery', c: [1, 5], r: [22, 26], entry: [6, 25], spawn: [['grin', 3]], props: [[1, 22, 'h'], [5, 22, 'h'], [3, 22, 'W']],
    say: 'Pitch dark, and full of golden grins. Light them up!' },
  { name: 'The Haunted Parlor', c: [1, 5], r: [28, 32], entry: [2, 27], spawn: [['ghost', 2]], props: [[4, 28, 'h'], [1, 31, 'h'], [3, 32, 'h']],
    say: 'Sheets over the furniture and wailing in the walls. The ghosts drift right through them. Keep moving.' },
  { name: 'The Snowfield', c: [7, 11], r: [28, 32], entry: [6, 31], spawn: [['snowman', 3]], props: [[8, 28, 'h'], [10, 32, 'h']],
    say: 'A field of snow, and snowmen. They only freeze while your LIGHT is on them.' },
  { name: 'The Nutcracker Barracks', c: [13, 17], r: [28, 32], entry: [12, 29], spawn: [['nutcracker', 2]], props: [[15, 28, 'h'], [14, 32, 'h'], [17, 32, 'h']],
    say: 'Nutcrackers standing guard. Don\'t let them see you, or run!' },
  { name: 'The Ballet Stage', c: [19, 23], r: [28, 32], entry: [18, 31], spawn: [['ballerina', 3]], props: [[21, 30, 'h']],
    say: 'A giant music box is playing. When the music STOPS, FREEZE.' },
  { name: 'Sanity Claws\' Workshop', c: [25, 28], r: [28, 32], entry: [24, 29], spawn: [['elf', 3]], props: [[25, 31, 't'], [28, 28, 'h'], [28, 31, 'h']],
    say: 'Jingle bells. The elves are working late. Hold your light on one to stun it.' },
  { name: 'The Peppermint Hall', c: [25, 28], r: [34, 38], entry: [27, 33], spawn: [['peeper', 4], ['petey', 1]], props: [[28, 38, 'W']],
    say: 'Eyes in the peppermint walls, and Petey is waiting for them to scream.' },
  { name: 'The Frozen Hall', c: [1, 23], r: [34, 38], entry: [24, 37], spawn: [['kingRun', 1], ['soldier', 1]], props: [[19, 35, 'Y'], [13, 37, 'Y'], [7, 35, 'Y']],
    say: null },
];
const EXIT_CELL = [2, 39];
function buildRunRows() {
  const rows = []; for (let r = RUN_ROW; r <= EXIT_CELL[1]; r++) rows.push(Array(COLS).fill('#'));
  const set = (c, r, ch) => { rows[r - RUN_ROW][c] = ch; };
  RUN.forEach((z, i) => {
    for (let r = z.r[0]; r <= z.r[1]; r++) for (let c = z.c[0]; c <= z.c[1]; c++) set(c, r, '.');
    z.props.forEach(([c, r, ch]) => set(c, r, ch));
    if (i > 0) set(z.entry[0], z.entry[1], 'D');
  });
  set(EXIT_CELL[0], EXIT_CELL[1], 'Z');
  return rows.map(a => a.join(''));
}
const MAP = HOUSE.concat(buildRunRows());
const ROWS = MAP.length;
// which escape-run room a cell belongs to (0 = the house)
const ZONE = MAP.map((row, r) => row.split('').map((ch, c) => { const i = RUN.findIndex(z => c >= z.c[0] && c <= z.c[1] && r >= z.r[0] && r <= z.r[1]); return i + 1; }));
const zoneOf = (c, r) => (ZONE[r] && ZONE[r][c]) || 0;
let grid = MAP.map(r => r.split(''));
const cellAt = (c, r) => (r < 0 || r >= ROWS || c < 0 || c >= COLS) ? '#' : grid[r][c];
const WALK = ch => ch === '.' || ch === 'D' || ch === 'S' || ch === 'E';
const wc = i => i * C + C / 2;
const tc = v => Math.floor(v / C);
const OPAQUE = ch => ch === '#' || ch === 'X' || ch === 'Z' || ch === 'W' || ch === 'k';
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/* ================================================================ the nights */
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const NIGHTS = [
  { name: 'Petey and the Fruit Tree', line: 'Petey in a fruit tree', spawn: [['petey', 1]],
    tip: 'Petey is a plucked bird as tall as a man. He roosts in the rotten fruit trees and swoops when he spots you. Hold your flashlight on him to make him flinch and flee. Run, hide, and watch for the glint of his button eyes.' },
  { name: 'Two Tattle Dolls', line: 'Two tattle dolls', spawn: [['doll', 2]],
    tip: 'The dolls only move when nobody is looking. Keep them on your screen. The moment you turn away, they come. They cannot catch you while you are watching.' },
  { name: 'Three Frostbit Hens', line: 'Three frostbit hens', spawn: [['hen', 3]],
    tip: 'The hens are frozen blind, but they hear everything. Running is loud. Walking is risky. Sneak (C) and they will walk right past you.' },
  { name: 'Four Crawling Carolers', line: 'Four crawling carolers', spawn: [['caroler', 4]],
    tip: 'You are not alone tonight. Find Nicky and PROTECT him until 6 AM. The carolers will try to take him, and light does not bother them. They are slow, so keep moving and he will keep up with you. If you hide in a wardrobe, he squeezes in with you.' },
  { name: 'Five Golden Grins', line: 'Five golden grins', spawn: [['grin', 5]],
    tip: 'The grins creep closer in the dark and hate the light. Shine your flashlight on one and it flees, but every second of light drains your battery.' },
  { name: 'Six Ghosts a-Wailing', line: 'Six ghosts a-wailing', spawn: [['ghost', 6]],
    tip: 'The ghosts drift straight through the walls toward you. They are slow. Keep moving around the house, and listen for the wailing.' },
  { name: 'Seven Snowmen a-Stalking', line: 'Seven snowmen a-stalking', spawn: [['snowman', 7]],
    tip: 'Snowmen freeze ONLY while your flashlight beam is on them. Looking at them in the dark is not enough. Extra batteries are hidden around the house tonight.' },
  { name: 'Eight Nutcrackers a-Snapping', line: 'Eight nutcrackers a-snapping', spawn: [['nutcracker', 8]],
    tip: 'The nutcrackers march their rounds through the house. Stay out of their sight. Once one spots you it charges, jaw snapping. Sprint, break line of sight, or hide.' },
  { name: 'Nine Ballerinas Spinning', line: 'Nine ballerinas spinning', spawn: [['ballerina', 9]],
    tip: 'A music box plays all night. When the music STOPS, FREEZE. Do not take a single step until it starts again, or every ballerina in the house will come spinning for you.' },
  { name: 'Ten Elves a-Leaping', line: 'Ten elves a-leaping', spawn: [['elf', 10]],
    tip: 'The elves leap at you in quick bursts. Listen for jingle bells. Your flashlight stuns them, so hold it on one until it tumbles away.' },
  { name: 'Eleven Peppermint Peepers', line: 'Eleven peppermint peepers', spawn: [['peeper', 11], ['petey', 2]],
    tip: 'Eyes have opened in the candy-striped walls. If a peeper sees you, it shrieks and Petey comes running. Sneak past in the dark, or shine your light in their eyes to make them shut.' },
  { name: 'Twelve Tin Soldiers Drumming', line: 'Twelve tin soldiers drumming', spawn: [['soldier', 12], ['petey', 1]],
    tip: 'Follow the drums to know where they are. Soldiers march the halls and charge when they see you, and Petey is back. Survive until 6 AM and the front door opens, but it does not lead outside. It leads into a room for every night you survived, and you have to run through all of them to find the real way out.' },
];

const DEFS = {
  petey: { kind: 'chaser', wander: 1.7, chase: 3.45, sight: 13, stun: true, lose: 4, reach: 1.05, who: 'Petey', death: 'Petey tucked you under one plucked wing and sang the first verse, very softly, right in your ear.' },
  doll: { kind: 'statueView', speed: 2.8, reach: 0.95, who: 'The Tattle Dolls', death: 'You looked away for one second. The dolls giggled. Now you are on the shelf with them.' },
  hen: { kind: 'hearer', wander: 1.4, hunt: 4.5, reach: 1.0, who: 'A Frostbit Hen', death: 'The hens heard your footsteps. Their frozen beaks were very, very cold.' },
  caroler: { kind: 'stalker', speed: 1.7, reach: 1.05, who: 'The Carolers', death: 'The carolers circled you and sang. You are singing with them now. You always will be.' },
  grin: { kind: 'lightfear', speed: 1.9, dark: 2.6, reach: 1.0, who: 'A Golden Grin', death: 'The dark got too dark, and a golden grin got too close. It is still smiling.' },
  ghost: { kind: 'phaser', speed: 1.05, reach: 0.9, who: 'A Wailing Ghost', death: 'The ghost passed straight through the wall, and then straight through you. So cold.' },
  snowman: { kind: 'statueBeam', speed: 1.75, reach: 1.05, who: 'The Snowmen', death: 'Your light was not on them. Seven crooked coal smiles closed in around you.' },
  nutcracker: { kind: 'chaser', wander: 1.55, chase: 3.35, sight: 12, stun: false, lose: 3, reach: 1.05, who: 'A Nutcracker', death: 'SNAP. The nutcracker found something tougher than a walnut to crack.' },
  ballerina: { kind: 'chaser', dancer: true, wander: 1.2, chase: 2.7, hunt: 4.4, sight: 10, stun: false, lose: 3, reach: 1.0, who: 'A Ballerina', death: 'You moved when the music stopped. The ballerinas pirouetted in close, and the music box played again.' },
  elf: { kind: 'chaser', hop: true, wander: 1.6, chase: 3.5, sight: 12, stun: true, lose: 3.5, reach: 1.0, who: 'An Elf', death: 'Jingle, jingle, GOTCHA. The elves have a new helper for the workshop.' },
  peeper: { kind: 'peeper', who: 'The Peepers' },
  frostking: { kind: 'chaser', wander: 1.8, chase: 3.3, sight: 13, stun: false, lose: 5, reach: 1.15, who: 'Nicky, the Snow King', death: 'Nicky smiled with a mouth full of icicles. "Now you can stay with me. Forever and ever."' },
  kingRun: { kind: 'statueBeam', speed: 2.4, reach: 1.15, who: 'Nicky, the Snow King', death: 'Daylight was right there. Nicky wrapped you in his icy arms. "Nobody leaves the party early, partner."' },
  soldier: { kind: 'chaser', wander: 1.5, chase: 3.4, sight: 11, stun: false, lose: 3, reach: 1.05, who: 'A Tin Soldier', death: 'The drums stopped. The tin soldier stood at attention right in front of you.' },
};

/* ================================================================ save */
function loadSave() { try { return Object.assign({ unlocked: 1, done: [], tl: [] }, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) { return { unlocked: 1, done: [], tl: [] }; } }
let save = loadSave();
function writeSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } }

/* ================================================================ audio */
const AU = { ctx: null, master: null, on: true, noise: null, drone: null, choir: null, wail: null, nextBeat: 0, box: null };
function initAudio() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  const ctx = AU.ctx = new Ctx();
  AU.master = ctx.createGain(); AU.master.gain.value = AU.on ? 0.85 : 0; AU.master.connect(ctx.destination);
  const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  AU.noise = buf;
  // ambient drone + wind
  const dg = ctx.createGain(); dg.gain.value = 0.0; dg.connect(AU.master);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; lp.connect(dg);
  [55, 55.6, 82.4].forEach(f => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(); });
  const wn = ctx.createBufferSource(); wn.buffer = buf; wn.loop = true;
  const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 500; wf.Q.value = 0.8;
  const wg = ctx.createGain(); wg.gain.value = 0.35; wn.connect(wf); wf.connect(wg); wg.connect(dg); wn.start();
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07; const lg = ctx.createGain(); lg.gain.value = 300; lfo.connect(lg); lg.connect(wf.frequency); lfo.start();
  AU.drone = dg;
  // caroler choir (continuous, volume follows nearest caroler)
  const cg = ctx.createGain(); cg.gain.value = 0; const cpan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  const cf = ctx.createBiquadFilter(); cf.type = 'bandpass'; cf.frequency.value = 900; cf.Q.value = 1.4;
  [220, 261.6, 329.6, 221.3, 262.9].forEach(f => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const v = ctx.createOscillator(); v.frequency.value = rnd(4, 6); const vg = ctx.createGain(); vg.gain.value = 3; v.connect(vg); vg.connect(o.frequency); v.start(); o.connect(cf); o.start(); });
  cf.connect(cg); if (cpan) { cg.connect(cpan); cpan.connect(AU.master); } else cg.connect(AU.master);
  AU.choir = { g: cg, pan: cpan };
  // ghost wail (continuous)
  const gg = ctx.createGain(); gg.gain.value = 0; const go = ctx.createOscillator(); go.type = 'sine'; go.frequency.value = 420;
  const gl = ctx.createOscillator(); gl.frequency.value = 0.3; const glg = ctx.createGain(); glg.gain.value = 160; gl.connect(glg); glg.connect(go.frequency); gl.start();
  const gv = ctx.createOscillator(); gv.frequency.value = 6; const gvg = ctx.createGain(); gvg.gain.value = 12; gv.connect(gvg); gvg.connect(go.frequency); gv.start();
  const gpan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  go.connect(gg); if (gpan) { gg.connect(gpan); gpan.connect(AU.master); } else gg.connect(AU.master); go.start();
  AU.wail = { g: gg, pan: gpan };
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
function spatial(x, z, range = 22) {
  const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz);
  if (d > range) return null;
  const ang = Math.atan2(dx, dz) - Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw));
  const pan = -Math.sin(ang);
  let vol = clamp(1 - d / range, 0, 1); vol *= vol;
  const clear = los(P.x, P.z, x, z);
  return { vol: vol * (clear ? 1 : 0.45), pan, lp: clear ? 0 : 900, d };
}
const SFX = {
  step(v) { noise(0.07, { f: 520, vol: v, ft: 'lowpass' }); tone(70, 0.06, { vol: v * 0.6 }); },
  chirp(s) { if (!s) return; tone(1900, 0.11, { to: 900, type: 'sawtooth', vol: 0.12 * s.vol, pan: s.pan, lp: s.lp || 4000 }); tone(1500, 0.16, { to: 600, type: 'sawtooth', vol: 0.1 * s.vol, pan: s.pan, delay: 0.14, lp: s.lp || 4000 }); },
  squawk(s) { if (!s) return; tone(700, 0.45, { to: 1400, type: 'sawtooth', vol: 0.22 * s.vol, pan: s.pan, lp: s.lp || 3000 }); noise(0.4, { ft: 'bandpass', f: 1800, q: 3, vol: 0.15 * s.vol, pan: s.pan }); },
  giggle(s) { if (!s) return; [0, 0.09, 0.18, 0.27].forEach((dl, i) => tone(950 + i * 60 * (i % 2 ? -1 : 1), 0.08, { vol: 0.09 * s.vol, pan: s.pan, delay: dl, type: 'triangle' })); },
  cluck(s) { if (!s) return; tone(340, 0.07, { to: 240, type: 'square', vol: 0.1 * s.vol, pan: s.pan, lp: s.lp || 2000 }); tone(360, 0.07, { to: 250, type: 'square', vol: 0.09 * s.vol, pan: s.pan, delay: 0.12, lp: s.lp || 2000 }); },
  bawk(s) { if (!s) return; tone(500, 0.3, { to: 900, type: 'square', vol: 0.15 * s.vol, pan: s.pan, lp: 2200 }); },
  chuckle(s) { if (!s) return; [0, 0.16, 0.32].forEach(dl => tone(110, 0.12, { to: 90, type: 'sawtooth', vol: 0.14 * s.vol, pan: s.pan, delay: dl, lp: 600 })); },
  crunch(s) { if (!s) return; noise(0.12, { ft: 'highpass', f: 2200, vol: 0.12 * s.vol, pan: s.pan }); },
  snap(s) { if (!s) return; noise(0.03, { ft: 'bandpass', f: 2600, q: 4, vol: 0.4 * s.vol, pan: s.pan }); noise(0.03, { ft: 'bandpass', f: 2200, q: 4, vol: 0.35 * s.vol, pan: s.pan, delay: 0.09 }); },
  jingle(s) { if (!s) return; for (let i = 0; i < 4; i++) { tone(rnd(2400, 3400), 0.18, { vol: 0.05 * s.vol, pan: s.pan, delay: i * 0.05 }); noise(0.05, { ft: 'highpass', f: 6000, vol: 0.07 * s.vol, pan: s.pan, delay: i * 0.05 }); } },
  shriek(s) { const v = s ? s.vol : 0.6, p = s ? s.pan : 0; tone(1100, 0.9, { to: 2600, type: 'sawtooth', vol: 0.25 * Math.max(v, 0.35), pan: p }); noise(0.8, { ft: 'bandpass', f: 3000, q: 2, vol: 0.2 * Math.max(v, 0.35), pan: p }); },
  drum(s, hard) { if (!s) return; tone(hard ? 95 : 140, 0.14, { to: 50, vol: 0.4 * s.vol, pan: s.pan }); noise(0.08, { ft: 'highpass', f: 1800, vol: (hard ? 0.18 : 0.12) * s.vol, pan: s.pan }); },
  scream() { tone(260, 1.3, { to: 1400, type: 'sawtooth', vol: 0.5 }); tone(390, 1.3, { to: 1900, type: 'square', vol: 0.25, detune: 30 }); noise(1.3, { ft: 'bandpass', f: 1600, q: 0.8, vol: 0.55, fto: 4000 }); },
  heart(v) { tone(58, 0.12, { vol: 0.5 * v }); tone(52, 0.12, { vol: 0.4 * v, delay: 0.18 }); },
  battery() { tone(880, 0.08, { type: 'square', vol: 0.08 }); tone(1320, 0.1, { type: 'square', vol: 0.08, delay: 0.08 }); },
  click() { noise(0.02, { ft: 'highpass', f: 3000, vol: 0.12 }); },
  gasp() { noise(0.5, { ft: 'bandpass', f: 1200, q: 1.5, vol: 0.25, fto: 500 }); },
  creak() { tone(90, 1.4, { to: 140, type: 'sawtooth', vol: 0.18, lp: 700 }); noise(1.2, { ft: 'bandpass', f: 400, q: 6, vol: 0.12 }); },
  chime() { [523, 659, 784].forEach((f, i) => tone(f, 1.8, { vol: 0.08, delay: i * 0.5, type: 'triangle' })); },
  talk(s, deep) { if (!s) return; for (let i = 0; i < 4; i++) tone((deep ? 140 : 320) + rnd(-40, 60), 0.06, { type: deep ? 'sawtooth' : 'square', vol: 0.05 * s.vol, pan: s.pan, delay: i * 0.07, lp: 1800 }); },
  kidScream(s) { tone(700, 1.1, { to: 1500, type: 'sawtooth', vol: 0.3 * s.vol, pan: s.pan, lp: 3500 }); tone(900, 1.0, { to: 1100, type: 'square', vol: 0.12 * s.vol, pan: s.pan, delay: 0.05, lp: 2500 }); noise(0.9, { ft: 'bandpass', f: 1800, q: 2, vol: 0.12 * s.vol, pan: s.pan }); },
  whisper() { noise(1.6, { ft: 'bandpass', f: 2600, q: 4, vol: 0.12, pan: rnd(-1, 1), attack: 0.3 }); },
  stinger() { tone(73, 2.2, { to: 55, type: 'sawtooth', vol: 0.25, lp: 500 }); noise(1.8, { ft: 'lowpass', f: 300, vol: 0.2 }); },
};
// "Twelve Days" music box melody (traditional tune), slightly out of tune on purpose
const MEL = [[392, .5], [392, .25], [392, .25], [523, .5], [523, .25], [523, .25], [494, .5], [523, .25], [587, .25], [659, .25], [698, .25], [587, .25], [659, .75], [0, .25], [698, .5], [784, .25], [880, .25], [698, .25], [587, .25], [659, .5], [523, 1], [0, .5]];
function boxNote(f, t, vol) {
  if (!AU.ctx || !AU.on || !f) return;
  const det = rnd(-35, 35);
  tone(f, 1.1, { vol, type: 'sine', detune: det, delay: t });
  tone(f * 2, 0.5, { vol: vol * 0.35, type: 'triangle', detune: det, delay: t });
}
function playVerse(vol = 0.09, tempo = 0.55) {
  if (!AU.ctx) return;
  let t = 0.1;
  MEL.forEach(([f, d]) => { boxNote(f, t, vol); t += d * tempo * 2; });
}

/* ================================================================ renderer & scene */
const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
$('game').appendChild(renderer.domElement);
const scene = new T.Scene();
scene.background = new T.Color(0x030102);
scene.fog = new T.Fog(0x030102, 3, 24);
const camera = new T.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 80);
camera.rotation.order = 'YXZ';
scene.add(camera);
const hemi = new T.HemisphereLight(0x5a3a48, 0x1a0a0c, 0.55);
scene.add(hemi);
const flash = new T.SpotLight(0xfff0d2, 2.4, 24, 0.46, 0.55, 1.1);
flash.position.set(0.15, -0.15, 0);
const flashTarget = new T.Object3D(); flashTarget.position.set(0, 0, -5);
camera.add(flash); camera.add(flashTarget); flash.target = flashTarget;
window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });

/* ---------- canvas textures */
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return { c, x: c.getContext('2d') }; }
function texOf(c, rx = 1, ry = 1) { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; }
function wallTexture() {
  const S = 512, { c, x } = cv(S, S), img = x.createImageData(S, S), d = img.data, P2 = 64;
  for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
    const k = (px + py) % P2, i = (py * S + px) * 4, n = Math.random() * 18 - 9;
    let r, g, b;
    if (k < P2 * 0.42) { r = 170 + n; g = 22 + n * 0.4; b = 38 + n * 0.4; }
    else if (k > P2 * 0.62 && k < P2 * 0.68) { r = 175 + n; g = 40; b = 52; }
    else { r = 228 + n; g = 214 + n; b = 190 + n; }
    const age = py / S; r *= 1 - age * 0.25; g *= 1 - age * 0.3; b *= 1 - age * 0.3;
    d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  // peeling paper patches
  for (let i = 0; i < 6; i++) {
    x.fillStyle = 'rgba(120,105,90,.75)'; x.beginPath();
    const cx = rnd(0, S), cy = rnd(60, S - 80), r = rnd(10, 32);
    for (let a = 0; a < 6.28; a += 0.5) x.lineTo(cx + Math.cos(a) * r * rnd(0.6, 1.3), cy + Math.sin(a) * r * rnd(0.6, 1.3));
    x.fill();
  }
  // water stains
  for (let i = 0; i < 5; i++) {
    const cx = rnd(0, S), cy = rnd(0, S * 0.6), r = rnd(40, 120);
    const gr = x.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, 'rgba(70,40,20,.35)'); gr.addColorStop(1, 'rgba(70,40,20,0)');
    x.fillStyle = gr; x.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  // drips from the top
  for (let i = 0; i < 14; i++) { const dx = rnd(0, S); x.fillStyle = 'rgba(60,25,15,.4)'; x.fillRect(dx, 0, rnd(2, 4), rnd(40, 220)); }
  // claw scratches
  x.strokeStyle = 'rgba(40,10,10,.6)'; x.lineWidth = 2;
  if (Math.random() < 1) for (let s = 0; s < 4; s++) { const sx = 300 + s * 12, sy = 230; x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(sx + 16, sy + 60, sx + 6, sy + 120); x.stroke(); }
  // crown molding and baseboard
  x.fillStyle = '#4a2416'; x.fillRect(0, 0, S, 18); x.fillStyle = '#6b3520'; x.fillRect(0, 18, S, 5);
  x.fillStyle = '#2e1409'; x.fillRect(0, S - 46, S, 46); x.fillStyle = '#4e2614'; x.fillRect(0, S - 50, S, 6);
  return texOf(c);
}
function floorTexture() {
  const S = 256, { c, x } = cv(S, S);
  for (let i = 0; i < 4; i++) {
    const base = [58, 36, 22].map(v => v + rnd(-8, 8));
    x.fillStyle = `rgb(${base})`; x.fillRect(0, i * 64, S, 64);
    for (let k = 0; k < 40; k++) { x.fillStyle = `rgba(20,10,5,${rnd(0.05, 0.2)})`; x.fillRect(rnd(0, S), i * 64 + rnd(0, 64), rnd(20, 90), 1); }
    x.fillStyle = '#120804'; x.fillRect(0, i * 64, S, 3);
    const off = rnd(30, 220); x.fillRect(off, i * 64, 3, 64);
  }
  return texOf(c, COLS * C / 4, ROWS * C / 4);
}
function ceilTexture() {
  const S = 256, { c, x } = cv(S, S);
  x.fillStyle = '#2a1216'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(0,0,0,${rnd(0.05, 0.2)})`; x.fillRect(rnd(0, S), rnd(0, S), rnd(2, 12), rnd(2, 12)); }
  x.strokeStyle = 'rgba(200,40,60,.25)'; x.lineWidth = 6; x.strokeRect(10, 10, S - 20, S - 20);
  return texOf(c, COLS * C / 6, ROWS * C / 6);
}
function stripeTex(a, b, n = 8, diag = false) {
  const S = 128, { c, x } = cv(S, S);
  x.fillStyle = a; x.fillRect(0, 0, S, S); x.fillStyle = b;
  const w = S / n;
  if (diag) { for (let i = -S; i < S * 2; i += w * 2) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + w, 0); x.lineTo(i + w - S, S); x.lineTo(i - S, S); x.fill(); } }
  else for (let i = 0; i < n; i += 2) x.fillRect(i * w, 0, w, S);
  return texOf(c);
}

/* ---------- material + mesh helpers */
const L = (c, o = {}) => new T.MeshLambertMaterial(Object.assign({ color: c }, o));
const BM = (c, o = {}) => new T.MeshBasicMaterial(Object.assign({ color: c }, o));
const SPH = (r, w = 14, h = 10, ...a) => new T.SphereGeometry(r, w, h, ...a);
const BOX = (a, b, c) => new T.BoxGeometry(a, b, c);
const CYL = (a, b, h, s = 12, ...x) => new T.CylinderGeometry(a, b, h, s, ...x);
const CONE = (r, h, s = 12, ...x) => new T.ConeGeometry(r, h, s, ...x);
function M(geo, mat, x = 0, y = 0, z = 0, parent) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (parent) parent.add(m); return m; }
const candyMat = new T.MeshLambertMaterial({ map: stripeTex('#efe4d2', '#c4142b', 8, true) });
const woodMat = L(0x3b1e10), darkWood = L(0x24110a);

/* ================================================================ build the house */
const house = new T.Group(); scene.add(house);
const floorCells = [], fruitTrees = [], wardrobes = [], roomLights = [];
const zoneCells = RUN.map(() => []).concat([[]]), runCells = [];
let frontDoor = null, frontDoorCell = null, exitLight = null;
function buildHouse() {
  const wallMat = new T.MeshLambertMaterial({ map: wallTexture() });
  const walls = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ch = grid[r][c];
    const z = zoneOf(c, r);
    if (WALK(ch)) { if (!z && r < RUN_ROW) floorCells.push([c, r]); else if (z && ch !== 'D') { zoneCells[z].push([c, r]); runCells.push([c, r]); } }
    if (ch === '#') { if (DIRS.some(([dc, dr]) => WALK(cellAt(c + dc, r + dr)) || 'WTYFtckh'.includes(cellAt(c + dc, r + dr)))) walls.push([c, r]); }
  }
  const inst = new T.InstancedMesh(BOX(C, WH, C), wallMat, walls.length);
  const m4 = new T.Matrix4();
  walls.forEach(([c, r], i) => { m4.makeTranslation(wc(c), WH / 2, wc(r)); inst.setMatrixAt(i, m4); });
  house.add(inst);
  const floor = M(new T.PlaneGeometry(COLS * C, ROWS * C), L(0xffffff, { map: floorTexture() }), COLS * C / 2, 0, ROWS * C / 2, house); floor.rotation.x = -Math.PI / 2;
  const ceil = M(new T.PlaneGeometry(COLS * C, ROWS * C), L(0xffffff, { map: ceilTexture() }), COLS * C / 2, WH, ROWS * C / 2, house); ceil.rotation.x = Math.PI / 2;

  // furniture & features
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ch = grid[r][c], x = wc(c), z = wc(r);
    const face = facing(c, r);
    if (ch === 'D') doorway(c, r, x, z);
    else if (ch === 'W') { const g = wardrobe(); g.position.set(x, 0, z); g.rotation.y = face; house.add(g); wardrobes.push({ c, r, x, z, face, g }); }
    else if (ch === 'T') { const g = fruitTree(); g.position.set(x, 0, z); house.add(g); if (!zoneOf(c, r)) fruitTrees.push({ c, r, x, z, g }); }
    else if (ch === 'h') { const g = runProp(zoneOf(c, r)); g.position.set(x, 0, z); g.rotation.y = face; house.add(g); }
    else if (ch === 'Z') buildExitDoor(x, z);
    else if (ch === 'Y') { const g = xmasTree(); g.position.set(x, 0, z); house.add(g); }
    else if (ch === 'F') { const g = fireplace(); g.position.set(x, 0, z); g.rotation.y = face; house.add(g); const l = new T.PointLight(0xff6a20, 1.2, 9, 1.2); l.position.set(x + Math.sin(face) * 1.2, 0.8, z + Math.cos(face) * 1.2); house.add(l); roomLights.push({ l, base: 1.2, fire: true }); }
    else if (ch === 't') { const g = table(); g.position.set(x, 0, z); house.add(g); }
    else if (ch === 'c') { const g = couch(); g.position.set(x, 0, z); g.rotation.y = face; house.add(g); }
    else if (ch === 'k') { const g = cabinet(); g.position.set(x, 0, z); g.rotation.y = face; house.add(g); }
    else if (ch === 'X') { frontDoorCell = [c, r]; buildFrontDoor(x, z); }
  }
  buildRoomLights();
  buildFairyLights();
  buildRun();
}
// rotation that faces an object toward its most open side
function facing(c, r) {
  // anything standing against a wall faces away from it
  const wall = DIRS.find(([dc, dr]) => cellAt(c + dc, r + dr) === '#' && WALK(cellAt(c - dc, r - dr)));
  if (wall) return Math.atan2(-wall[0], -wall[1]);
  let best = 0, bestN = -1;
  DIRS.forEach(([dc, dr]) => {
    let n = 0; for (let k = 1; k <= 3; k++) { if (WALK(cellAt(c + dc * k, r + dr * k))) n++; else break; }
    if (n > bestN) { bestN = n; best = Math.atan2(dc, dr); }
  });
  return best;
}
function doorway(c, r, x, z) {
  const alongX = cellAt(c - 1, r) === '#' && cellAt(c + 1, r) === '#';
  const g = new T.Group(); g.position.set(x, 0, z); if (!alongX) g.rotation.y = Math.PI / 2;
  M(BOX(0.3, 2.5, C), darkWood, -1.35, 1.25, 0, g); M(BOX(0.3, 2.5, C), darkWood, 1.35, 1.25, 0, g);
  M(BOX(C, WH - 2.5, C), woodMat, 0, 2.5 + (WH - 2.5) / 2, 0, g);
  // wreath on a few doorways
  if (Math.random() < 0.45) { const w = M(new T.TorusGeometry(0.28, 0.09, 8, 16), L(0x1d3a1c), 0, 2.85, C / 2 + 0.02, g); M(SPH(0.07), L(0x9a0f1f), 0, 2.6, C / 2 + 0.1, g); w.rotation.y = 0; }
  house.add(g);
}
function wardrobe() {
  const g = new T.Group();
  M(BOX(1.9, 2.7, 1.3), darkWood, 0, 1.35, 0, g);
  M(BOX(0.88, 2.3, 0.05), woodMat, -0.46, 1.3, 0.66, g);
  M(BOX(0.88, 2.3, 0.05), woodMat, 0.46, 1.3, 0.66, g);
  M(SPH(0.05), L(0xc8a040), -0.08, 1.35, 0.7, g); M(SPH(0.05), L(0xc8a040), 0.08, 1.35, 0.7, g);
  M(BOX(2.0, 0.15, 1.4), woodMat, 0, 2.75, 0, g);
  // candy-cane trim
  const t = M(CYL(0.05, 0.05, 2.6, 8), candyMat, -0.93, 1.35, 0.66, g); t.rotation.z = 0;
  M(CYL(0.05, 0.05, 2.6, 8), candyMat, 0.93, 1.35, 0.66, g);
  return g;
}
function fruitTree() {
  const g = new T.Group(), bark = L(0x2b1a10), leaf = L(0x3a3a16), rot = L(0x6b6a2a), rot2 = L(0x4a3a1a);
  M(CYL(0.6, 0.7, 0.5, 10), L(0x5a1a1a), 0, 0.25, 0, g);
  const trunk = M(CYL(0.12, 0.2, 2.0, 7), bark, 0, 1.4, 0, g); trunk.rotation.z = 0.08;
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + rnd(-0.3, 0.3), len = rnd(0.8, 1.2);
    const b = M(CYL(0.03, 0.07, len, 5), bark, Math.cos(a) * len * 0.4, 2.1 + rnd(-0.2, 0.4), Math.sin(a) * len * 0.4, g);
    b.rotation.z = -Math.cos(a) * 0.9; b.rotation.x = Math.sin(a) * 0.9;
    for (let k = 0; k < 3; k++) { const lf = M(BOX(0.16, 0.02, 0.1), leaf, Math.cos(a) * len * rnd(0.5, 0.9), 2.2 + rnd(0, 0.5), Math.sin(a) * len * rnd(0.5, 0.9), g); lf.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3)); }
    const p = M(SPH(0.11, 8, 6), Math.random() < 0.5 ? rot : rot2, Math.cos(a) * len * 0.7, 1.85 + rnd(-0.1, 0.2), Math.sin(a) * len * 0.7, g); p.scale.set(1, 1.35, 1);
  }
  // fallen rotten fruit
  for (let i = 0; i < 3; i++) M(SPH(0.1, 8, 6), rot2, rnd(-0.9, 0.9), 0.08, rnd(-0.9, 0.9), g).scale.set(1, 0.6, 1.3);
  return g;
}
function xmasTree() {
  const g = new T.Group(), green = L(0x12301a);
  M(CYL(0.12, 0.15, 0.6, 8), L(0x3b1e10), 0, 0.3, 0, g);
  [[1.2, 1.2, 0.9], [0.95, 1.1, 1.6], [0.7, 1.0, 2.25]].forEach(([r, h, y]) => { const k = M(CONE(r, h, 9), green, 0, y, 0, g); k.rotation.z = rnd(-0.06, 0.06); });
  const cols = [0x9a0f1f, 0xc8a040, 0xe8e0d0, 0x2a4a8a];
  for (let i = 0; i < 16; i++) { const y = rnd(0.7, 2.4), rr = (2.9 - y) * 0.42; const a = rnd(0, 6.28); M(SPH(0.07, 8, 6), L(pick(cols), { emissive: 0x200000 }), Math.cos(a) * rr, y, Math.sin(a) * rr, g); }
  const star = M(new T.OctahedronGeometry(0.2), L(0xc8a040, { emissive: 0x302000 }), 0.15, 2.85, 0, g); star.rotation.z = 0.7;
  for (let i = 0; i < 4; i++) { const b = M(BOX(rnd(0.3, 0.5), rnd(0.25, 0.4), rnd(0.3, 0.5)), i % 2 ? candyMat : L(0x1d3a1c), rnd(-0.9, 0.9), 0.15, rnd(-0.9, 0.9), g); b.rotation.y = rnd(0, 3); b.position.y = b.geometry.parameters.height / 2; }
  return g;
}
function fireplace() {
  const g = new T.Group(), brick = L(0x5a1f18);
  M(BOX(2.6, 1.6, 0.9), brick, 0, 0.8, -1.0, g);
  M(BOX(1.3, 0.9, 0.5), BM(0x080303), 0, 0.5, -0.65, g);
  M(BOX(2.9, 0.15, 1.1), woodMat, 0, 1.65, -0.95, g);
  const fire = M(CONE(0.3, 0.6, 6), BM(0xff6a20), 0, 0.35, -0.75, g); fire.userData.fire = true;
  M(CONE(0.18, 0.4, 6), BM(0xffc040), 0.15, 0.25, -0.7, g);
  // stockings
  for (let i = -1; i <= 1; i++) { const s = M(BOX(0.22, 0.45, 0.08), i === 0 ? candyMat : L(0x8a0f1c), i * 0.7, 1.35, -0.42, g); M(BOX(0.24, 0.1, 0.1), L(0xe8e0d0), i * 0.7, 1.55, -0.42, g); s.rotation.z = rnd(-0.1, 0.1); }
  M(BOX(1.6, 1.6, 0.05), L(0x3a2a20), 0, 2.5, -1.4, g); // painting frame
  M(BOX(1.3, 1.3, 0.06), L(0x1a1410), 0, 2.5, -1.38, g);
  M(SPH(0.12, 8, 6), BM(0xb01020), -0.25, 2.6, -1.33, g); M(SPH(0.12, 8, 6), BM(0xb01020), 0.25, 2.6, -1.33, g);
  return g;
}
function table() {
  const g = new T.Group();
  M(BOX(1.8, 0.1, 1.1), woodMat, 0, 0.85, 0, g);
  [[-0.8, -0.45], [0.8, -0.45], [-0.8, 0.45], [0.8, 0.45]].forEach(([x, z]) => M(BOX(0.1, 0.85, 0.1), darkWood, x, 0.42, z, g));
  M(BOX(1.9, 0.02, 0.5), candyMat, 0, 0.91, 0, g);
  M(CYL(0.04, 0.04, 0.3, 8), L(0xe8e0d0), 0.4, 1.05, 0.1, g);
  const fl = M(SPH(0.04, 6, 4), BM(0xffb040), 0.4, 1.23, 0.1, g); fl.scale.y = 1.8;
  // plate with an old gingerbread man
  M(CYL(0.18, 0.18, 0.02, 14), L(0xe8e0d0), -0.4, 0.92, 0, g);
  M(BOX(0.12, 0.02, 0.2), L(0x7a4420), -0.4, 0.94, 0, g);
  return g;
}
function couch() {
  const g = new T.Group(), fab = new T.MeshLambertMaterial({ map: stripeTex('#7a0d1a', '#d8c8b0', 10) });
  M(BOX(2.2, 0.5, 0.9), fab, 0, 0.45, 0, g); M(BOX(2.2, 0.8, 0.25), fab, 0, 0.9, -0.4, g);
  M(BOX(0.25, 0.7, 0.9), fab, -1.1, 0.6, 0, g); M(BOX(0.25, 0.7, 0.9), fab, 1.1, 0.6, 0, g);
  return g;
}
function cabinet() {
  const g = new T.Group();
  M(BOX(1.6, 2.4, 0.6), darkWood, 0, 1.2, -0.9, g);
  for (let s = 0; s < 3; s++) M(BOX(1.5, 0.05, 0.55), woodMat, 0, 0.6 + s * 0.65, -0.88, g);
  // creepy porcelain heads on the shelves
  for (let s = 0; s < 3; s++) for (let k = -1; k <= 1; k += 2) {
    M(SPH(0.13, 10, 8), L(0xeee2d2), k * 0.35, 0.78 + s * 0.65, -0.85, g);
    M(SPH(0.03, 6, 4), BM(0x000000), k * 0.35 - 0.05, 0.8 + s * 0.65, -0.73, g); M(SPH(0.03, 6, 4), BM(0x000000), k * 0.35 + 0.05, 0.8 + s * 0.65, -0.73, g);
  }
  return g;
}
function buildFrontDoor(x, z) {
  const g = new T.Group(); g.position.set(x - 1.2, 0, z - C / 2 + 0.05);
  const d = M(BOX(2.4, 2.8, 0.15), L(0x4a0a12), 1.2, 1.4, 0, g);
  M(new T.TorusGeometry(0.4, 0.13, 8, 18), L(0x1d3a1c), 1.2, 2.0, -0.12, g);
  M(SPH(0.09), L(0x9a0f1f), 1.2, 1.62, -0.2, g);
  M(SPH(0.07), L(0xc8a040), 2.1, 1.3, -0.12, g);
  M(BOX(2.2, 0.3, 0.05), L(0xc8a040), 1.2, 2.55, -0.1, g);
  frontDoor = g; frontDoor.userData.door = d; house.add(g);
  // outside: cold snowy light, waiting
  exitLight = new T.PointLight(0xbfd8ff, 0, 10, 1); exitLight.position.set(x, 1.6, z + 1); house.add(exitLight);
}
function buildRoomLights() {
  // flood-fill rooms (doorways split rooms) and hang a flickering bulb in each
  const seen = new Set(), key = (c, r) => r * COLS + c;
  floorCells.forEach(([c0, r0]) => {
    if (seen.has(key(c0, r0)) || grid[r0][c0] === 'D') return;
    const q = [[c0, r0]], cells = []; seen.add(key(c0, r0));
    while (q.length) {
      const [c, r] = q.pop(); cells.push([c, r]);
      DIRS.forEach(([dc, dr]) => { const nc = c + dc, nr = r + dr, ch = cellAt(nc, nr); if (WALK(ch) && ch !== 'D' && !seen.has(key(nc, nr))) { seen.add(key(nc, nr)); q.push([nc, nr]); } });
    }
    if (cells.length < 6) return;
    let sx = 0, sz = 0; cells.forEach(([c, r]) => { sx += wc(c); sz += wc(r); });
    let cx = sx / cells.length, cz = sz / cells.length;
    const near = cells.reduce((b, [c, r]) => { const d = (wc(c) - cx) ** 2 + (wc(r) - cz) ** 2; return d < b[0] ? [d, c, r] : b; }, [1e9, 0, 0]);
    cx = wc(near[1]); cz = wc(near[2]);
    const warm = Math.random() < 0.25 ? 0xff4050 : 0xffa860;
    const l = new T.PointLight(warm, 0.85, 12, 1.3); l.position.set(cx, WH - 0.7, cz); house.add(l);
    M(CYL(0.01, 0.01, 0.5, 4), BM(0x111111), cx, WH - 0.25, cz, house);
    const bulb = M(SPH(0.09, 8, 6), BM(warm), cx, WH - 0.55, cz, house);
    const shade = M(CONE(0.3, 0.25, 10, 1, true), L(0x6a1018, { side: T.DoubleSide }), cx, WH - 0.45, cz, house);
    roomLights.push({ l, base: 0.85, bulb, shade, flick: 0, col: warm });
  });
}
let fairy = null;
function buildFairyLights() {
  const spots = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (!WALK(grid[r][c]) || grid[r][c] === 'D') continue;
    const zt = zoneOf(c, r) && THEMES[zoneOf(c, r)];
    if (zt && zt.sky) continue;
    DIRS.forEach(([dc, dr]) => {
      if (cellAt(c + dc, r + dr) !== '#') return;
      for (let k = 0; k < 4; k++) {
        const t = (k + 0.5) / 4 - 0.5, sag = Math.sin((k + 0.5) / 4 * Math.PI) * 0.18;
        spots.push([wc(c) + dc * 1.44 + (dr ? t * C : 0), WH - 0.25 - sag, wc(r) + dr * 1.44 + (dc ? t * C : 0)]);
      }
    });
  }
  const cols = [0xff2a3a, 0x2aff6a, 0xffd040, 0x4a8aff, 0xffffff];
  const im = new T.InstancedMesh(SPH(0.045, 6, 4), BM(0xffffff), spots.length);
  const m4 = new T.Matrix4(), col = new T.Color();
  spots.forEach((p, i) => { m4.makeTranslation(p[0], p[1], p[2]); im.setMatrixAt(i, m4); im.setColorAt(i, col.setHex(cols[i % cols.length])); });
  im.instanceColor.needsUpdate = true;
  house.add(im);
  fairy = { im, cols, n: spots.length, t: 0 };
}
function updateFairy(dt) {
  if (!fairy) return;
  fairy.t -= dt; if (fairy.t > 0) return; fairy.t = 0.12;
  const col = new T.Color();
  for (let k = 0; k < 14; k++) {
    const i = Math.floor(Math.random() * fairy.n), on = Math.random() < 0.72;
    col.setHex(fairy.cols[i % fairy.cols.length]); if (!on) col.multiplyScalar(0.12);
    fairy.im.setColorAt(i, col);
  }
  fairy.im.instanceColor.needsUpdate = true;
}

/* ================================================================ escape run: room themes */
function paint(S, draw, rx = 1, ry = 1) { const { c, x } = cv(S, S); draw(x, S); return texOf(c, rx, ry); }
function specks(x, S, n, rgb, a0, a1, s0, s1) { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${rgb},${rnd(a0, a1).toFixed(2)})`; const s = rnd(s0, s1); x.fillRect(rnd(0, S), rnd(0, S), s, s); } }
function trim(x, S, top, bottom) { x.fillStyle = top; x.fillRect(0, 0, S, 14); x.fillStyle = bottom; x.fillRect(0, S - 34, S, 34); }
function checker(a, b, n = 4) { return paint(128, (x, S) => { const w = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * w, j * w, w, w); } specks(x, S, 200, '0,0,0', 0.03, 0.12, 1, 4); }); }
function boards(base, line, vertical = false) {
  return paint(256, (x, S) => {
    x.fillStyle = base; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 6; i++) { x.fillStyle = `rgba(0,0,0,${rnd(0, 0.18).toFixed(2)})`; vertical ? x.fillRect(i * S / 6, 0, S / 6, S) : x.fillRect(0, i * S / 6, S, S / 6); }
    x.fillStyle = line; for (let i = 0; i < 6; i++) vertical ? x.fillRect(i * S / 6, 0, 3, S) : x.fillRect(0, i * S / 6, S, 3);
    specks(x, S, 300, '20,10,5', 0.05, 0.2, 1, 3);
  });
}
const RUNTEX = {
  orchardWall: () => paint(256, (x, S) => {
    x.fillStyle = '#2b2712'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(12,8,3,${rnd(0.2, 0.6).toFixed(2)})`; x.lineWidth = rnd(1, 4); x.beginPath(); const sx = rnd(0, S); x.moveTo(sx, 0); x.bezierCurveTo(sx + rnd(-20, 20), S / 3, sx + rnd(-20, 20), S * 2 / 3, sx + rnd(-10, 10), S); x.stroke(); }
    for (let i = 0; i < 8; i++) { x.strokeStyle = '#3c4a18'; x.lineWidth = 3; x.beginPath(); const sx = rnd(0, S); x.moveTo(sx, 0); for (let y = 0; y < S * rnd(0.3, 0.8); y += 12) x.lineTo(sx + Math.sin(y * 0.08) * 8, y); x.stroke(); }
    for (let i = 0; i < 6; i++) { const cx = rnd(0, S), cy = rnd(0, S), r = rnd(10, 28), g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(110,90,20,.6)'); g.addColorStop(1, 'rgba(110,90,20,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
    trim(x, S, '#1a1206', '#1a1206');
  }),
  orchardFloor: () => paint(256, (x, S) => {
    x.fillStyle = '#3a2814'; x.fillRect(0, 0, S, S); specks(x, S, 600, '15,8,2', 0.1, 0.4, 1, 5);
    for (let i = 0; i < 40; i++) { x.fillStyle = pick(['#4a4a18', '#5a3a10', '#6b5a1a']); x.beginPath(); x.ellipse(rnd(0, S), rnd(0, S), rnd(3, 8), rnd(2, 4), rnd(0, 3), 0, 6.28); x.fill(); }
  }),
  dollWall: () => paint(256, (x, S) => {
    x.fillStyle = '#e2a0bc'; x.fillRect(0, 0, S, S);
    x.fillStyle = '#f2cede'; for (let i = 0; i < S; i += 32) x.fillRect(i, 0, 12, S);
    for (let i = 0; i < S; i += 32) for (let j = 16; j < S; j += 32) { x.fillStyle = '#b8507a'; x.beginPath(); x.arc(i + 22, j, 3, 0, 6.28); x.fill(); }
    specks(x, S, 200, '90,30,50', 0.05, 0.2, 2, 10);
    trim(x, S, '#f8eef2', '#f8eef2');
  }),
  dollFloor: () => checker('#f2dce6', '#b85c84'),
  coopWall: () => paint(256, (x, S) => {
    x.fillStyle = '#5a3a20'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(0,0,0,${rnd(0, 0.25).toFixed(2)})`; x.fillRect(0, i * 32, S, 32); x.fillStyle = '#1e1208'; x.fillRect(0, i * 32, S, 3); }
    x.strokeStyle = 'rgba(200,215,230,.45)'; x.lineWidth = 1.5;
    for (let i = -S; i < S * 2; i += 18) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + S, S); x.stroke(); x.beginPath(); x.moveTo(i, S); x.lineTo(i + S, 0); x.stroke(); }
    const g = x.createLinearGradient(0, S * 0.6, 0, S); g.addColorStop(0, 'rgba(220,240,255,0)'); g.addColorStop(1, 'rgba(220,240,255,.7)'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  }),
  coopFloor: () => paint(256, (x, S) => {
    x.fillStyle = '#6a4a20'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 700; i++) { x.strokeStyle = pick(['#c8a040', '#e0c060', '#9a7a30', '#dfe8f0']); x.lineWidth = 1.2; x.beginPath(); const sx = rnd(0, S), sy = rnd(0, S), a = rnd(0, 6.28), l = rnd(6, 22); x.moveTo(sx, sy); x.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l); x.stroke(); }
  }),
  streetWall: () => paint(256, (x, S) => {
    x.fillStyle = '#5a2218'; x.fillRect(0, 0, S, S);
    x.fillStyle = '#2e120c'; for (let j = 0; j < S; j += 16) { x.fillRect(0, j, S, 2); for (let i = (j / 16) % 2 ? 0 : 16; i < S; i += 32) x.fillRect(i, j, 2, 16); }
    for (const wx of [40, 150]) { x.fillStyle = '#2a1a10'; x.fillRect(wx - 6, 50, 76, 96); x.fillStyle = '#ffd27a'; x.fillRect(wx, 56, 64, 84); x.fillStyle = 'rgba(255,150,60,.5)'; x.fillRect(wx, 100, 64, 40); x.fillStyle = '#2a1a10'; x.fillRect(wx + 30, 56, 4, 84); x.fillRect(wx, 96, 64, 4); x.fillStyle = '#f4f8ff'; x.fillRect(wx - 8, 144, 80, 8); }
    x.fillStyle = '#1d3a1c'; x.beginPath(); x.arc(118, 40, 14, 0, 6.28); x.fill(); x.fillStyle = '#5a2218'; x.beginPath(); x.arc(118, 40, 7, 0, 6.28); x.fill();
    x.fillStyle = '#eef4ff'; x.beginPath(); x.moveTo(0, S); for (let i = 0; i <= S; i += 16) x.lineTo(i, S - 30 - Math.sin(i * 0.1) * 8 - rnd(0, 6)); x.lineTo(S, S); x.fill();
  }),
  snowFloor: () => paint(256, (x, S) => {
    x.fillStyle = '#dbe6f2'; x.fillRect(0, 0, S, S); specks(x, S, 500, '120,150,190', 0.05, 0.25, 1, 4);
    for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(140,165,200,.5)'; x.beginPath(); x.ellipse(rnd(0, S), rnd(0, S), 5, 9, rnd(0, 3), 0, 6.28); x.fill(); }
  }),
  sky: () => paint(256, (x, S) => {
    x.fillStyle = '#05071a'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,255,${rnd(0.3, 1).toFixed(2)})`; const s = rnd(1, 2.5); x.fillRect(rnd(0, S), rnd(0, S), s, s); }
  }),
  galleryWall: () => paint(256, (x, S) => {
    x.fillStyle = '#100a05'; x.fillRect(0, 0, S, S);
    x.strokeStyle = '#b8902e'; x.lineWidth = 10; x.strokeRect(48, 40, 160, 150); x.fillStyle = '#1c1408'; x.fillRect(53, 45, 150, 140);
    x.strokeStyle = '#e8c050'; x.lineWidth = 6; x.beginPath(); x.arc(128, 100, 52, 0.25, Math.PI - 0.25); x.stroke();
    x.fillStyle = '#fff2b0'; for (let i = -3; i <= 3; i++) x.fillRect(128 + i * 13 - 4, 132 + Math.abs(i) * -3.2 + 8, 8, 12);
    x.fillStyle = '#e8c050'; x.beginPath(); x.arc(102, 82, 6, 0, 6.28); x.arc(154, 82, 6, 0, 6.28); x.fill();
    trim(x, S, '#3a2a0a', '#2a1a06');
  }),
  galleryFloor: () => paint(128, (x, S) => {
    x.fillStyle = '#18100a'; x.fillRect(0, 0, S, S); x.strokeStyle = 'rgba(200,160,60,.35)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(S / 2, 0); x.lineTo(S, S / 2); x.lineTo(S / 2, S); x.lineTo(0, S / 2); x.closePath(); x.stroke();
  }),
  hauntWall: () => paint(256, (x, S) => {
    x.fillStyle = '#4c5650'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < S; i += 64) for (let j = 0; j < S; j += 64) { x.strokeStyle = 'rgba(120,135,125,.5)'; x.lineWidth = 3; x.beginPath(); x.ellipse(i + 32, j + 32, 14, 24, 0, 0, 6.28); x.stroke(); x.beginPath(); x.arc(i + 32, j + 32, 5, 0, 6.28); x.stroke(); }
    for (let i = 0; i < 6; i++) { const cx = rnd(0, S), cy = rnd(0, S * 0.7), r = rnd(30, 90), g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(30,25,15,.45)'); g.addColorStop(1, 'rgba(30,25,15,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
    x.strokeStyle = 'rgba(230,230,230,.45)'; x.lineWidth = 1;
    for (let k = 1; k < 6; k++) { x.beginPath(); x.arc(0, 0, k * 14, 0, Math.PI / 2); x.stroke(); }
    for (let a = 0; a < Math.PI / 2; a += 0.3) { x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 80, Math.sin(a) * 80); x.stroke(); }
    trim(x, S, '#2a302c', '#2a302c');
  }),
  hauntFloor: () => boards('#4a4640', '#25221e'),
  iceWall: () => paint(256, (x, S) => {
    const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#e8f4ff'); g.addColorStop(1, '#88aed8'); x.fillStyle = g; x.fillRect(0, 0, S, S);
    x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1.5;
    for (let i = 0; i < 10; i++) { x.beginPath(); let px = rnd(0, S), py = rnd(0, S); x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += rnd(-30, 30); py += rnd(-30, 30); x.lineTo(px, py); } x.stroke(); }
    x.fillStyle = '#ffffff'; for (let i = 0; i < S; i += 14) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 10, 0); x.lineTo(i + 5, rnd(15, 45)); x.fill(); }
  }),
  iceFloor: () => paint(256, (x, S) => {
    x.fillStyle = '#9ab8d8'; x.fillRect(0, 0, S, S); specks(x, S, 300, '255,255,255', 0.1, 0.4, 1, 3);
    x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1;
    for (let i = 0; i < 8; i++) { x.beginPath(); let px = rnd(0, S), py = rnd(0, S); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += rnd(-40, 40); py += rnd(-40, 40); x.lineTo(px, py); } x.stroke(); }
  }),
  barracksWall: () => paint(256, (x, S) => {
    x.fillStyle = '#7a0c18'; x.fillRect(0, 0, S, S);
    x.fillStyle = '#c8a040'; for (let i = 20; i < S; i += 64) x.fillRect(i, 0, 8, S);
    x.fillStyle = '#1a1a3a'; x.fillRect(0, 90, S, 20); x.fillStyle = '#c8a040'; x.fillRect(0, 88, S, 3); x.fillRect(0, 110, S, 3);
    for (let i = 52; i < S; i += 64) { x.fillStyle = '#c8a040'; x.beginPath(); x.arc(i, 60, 9, 0, 6.28); x.fill(); x.fillStyle = '#7a0c18'; x.beginPath(); x.arc(i, 60, 4, 0, 6.28); x.fill(); }
    specks(x, S, 200, '0,0,0', 0.05, 0.2, 2, 6);
    trim(x, S, '#c8a040', '#1a1010');
  }),
  barracksFloor: () => checker('#141010', '#5e0b16'),
  stageWall: () => paint(256, (x, S) => {
    for (let i = 0; i < S; i += 32) { const g = x.createLinearGradient(i, 0, i + 32, 0); g.addColorStop(0, '#3a0610'); g.addColorStop(0.5, '#a0142e'); g.addColorStop(1, '#3a0610'); x.fillStyle = g; x.fillRect(i, 0, 32, S); }
    x.fillStyle = '#c8a040'; x.fillRect(0, 0, S, 10); for (let i = 0; i < S; i += 32) { x.beginPath(); x.moveTo(i, 10); x.lineTo(i + 32, 10); x.lineTo(i + 16, 30); x.fill(); }
  }),
  stageFloor: () => boards('#a8703e', '#5a3418'),
  workshopWall: () => paint(256, (x, S) => {
    x.fillStyle = '#6a4022'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(0,0,0,${rnd(0, 0.2).toFixed(2)})`; x.fillRect(i * 32, 0, 32, S); x.fillStyle = '#2a160a'; x.fillRect(i * 32, 0, 3, S); }
    x.fillStyle = '#3a2210'; x.fillRect(0, 96, S, 10);
    for (let i = 10; i < S - 30; i += 40) { x.fillStyle = pick(['#c4142b', '#1d6a2c', '#2a4a9a', '#c8a040']); x.fillRect(i, 70, 26, 26); x.fillStyle = '#f0e6d0'; x.fillRect(i + 11, 70, 4, 26); }
    x.strokeStyle = '#1a1a1a'; x.lineWidth = 5; x.beginPath(); x.moveTo(60, 140); x.lineTo(60, 200); x.stroke(); x.fillStyle = '#1a1a1a'; x.fillRect(48, 134, 24, 12);
    x.beginPath(); x.moveTo(170, 140); x.lineTo(190, 200); x.stroke();
    trim(x, S, '#2a160a', '#c4142b');
  }),
  workshopFloor: () => boards('#4a2c16', '#24140a'),
  peeperWall: () => paint(256, (x, S) => {
    x.fillStyle = '#f4ece0'; x.fillRect(0, 0, S, S);
    for (let k = 0; k < 4; k++) {
      const cx = (k % 2) * 128 + 64, cy = Math.floor(k / 2) * 128 + 64;
      for (let a = 0; a < 8; a++) { x.fillStyle = a % 2 ? '#f4ece0' : '#c4142b'; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, 54, a / 8 * 6.28 + 0.3, (a + 1) / 8 * 6.28 + 0.3); x.fill(); }
      x.fillStyle = '#f4ece0'; x.beginPath(); x.arc(cx, cy, 10, 0, 6.28); x.fill();
    }
    specks(x, S, 200, '120,20,30', 0.05, 0.25, 2, 8);
  }),
  peeperFloor: () => checker('#f4ece0', '#c4142b', 8),
};
// light: colour, strength; sky: an open night sky instead of a ceiling; snow: falling snow
const THEMES = [null,
  { wall: 'orchardWall', floor: 'orchardFloor', light: 0xc8c060, li: 0.95 },
  { wall: 'dollWall', floor: 'dollFloor', light: 0xff9ac8, li: 0.95 },
  { wall: 'coopWall', floor: 'coopFloor', light: 0xbfe0ff, li: 0.75 },
  { wall: 'streetWall', floor: 'snowFloor', light: 0xffcf80, li: 0.9, sky: true, snow: true },
  { wall: 'galleryWall', floor: 'galleryFloor', light: 0x806020, li: 0.3 },
  { wall: 'hauntWall', floor: 'hauntFloor', light: 0x80ffc0, li: 0.55, flicker: true },
  { wall: 'iceWall', floor: 'snowFloor', light: 0x9fc8ff, li: 0.85, sky: true, snow: true },
  { wall: 'barracksWall', floor: 'barracksFloor', light: 0xffb060, li: 0.95 },
  { wall: 'stageWall', floor: 'stageFloor', light: 0xffc8e4, li: 1.0 },
  { wall: 'workshopWall', floor: 'workshopFloor', light: 0xffc070, li: 0.95 },
  { wall: 'peeperWall', floor: 'peeperFloor', light: 0xff5060, li: 0.85 },
  { wall: 'iceWall', floor: 'iceFloor', light: 0x9fd0ff, li: 1.05 },
];

/* ---------- escape run: props */
function runProp(z) {
  const g = new T.Group();
  if (z === 2) { // a dollhouse as big as a wardrobe
    M(BOX(2.2, 1.5, 1.3), L(0xd87aa0), 0, 0.75, 0, g);
    const roof = M(CONE(1.75, 0.9, 4), L(0x7a2040), 0, 1.95, 0, g); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.62;
    for (const [wx, wy] of [[-0.6, 1.1], [0.6, 1.1], [-0.6, 0.45], [0.6, 0.45]]) { M(BOX(0.42, 0.36, 0.04), BM(0xffd890), wx, wy, 0.66, g); M(BOX(0.04, 0.36, 0.05), L(0xf4e8ec), wx, wy, 0.67, g); }
    M(BOX(0.36, 0.6, 0.04), L(0x5a1030), 0, 0.3, 0.66, g);
    // a tiny doll face in the top window
    M(SPH(0.09, 8, 6), L(0xf2e4d8), -0.6, 1.08, 0.6, g);
  } else if (z === 3) { // hay bale with a frozen nest
    M(BOX(1.8, 0.8, 1.1), L(0xb08a3a), 0, 0.4, 0, g);
    for (let i = 0; i < 3; i++) M(BOX(1.82, 0.05, 1.12), L(0x7a5a20), 0, 0.15 + i * 0.25, 0, g);
    const nest = M(new T.TorusGeometry(0.28, 0.1, 6, 12), L(0x8a6a2a), 0, 0.86, 0, g); nest.rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) M(SPH(0.09, 8, 6), L(0xcfe6ff), Math.cos(i * 2) * 0.12, 0.88, Math.sin(i * 2) * 0.12, g).scale.y = 1.3;
  } else if (z === 4) { // street lamp in a snowbank
    M(SPH(1.0, 12, 8), L(0xeef4ff), 0, -0.25, 0, g).scale.set(1, 0.55, 1);
    M(CYL(0.07, 0.1, 2.6, 8), L(0x1a1a1a), 0, 1.3, 0, g);
    M(BOX(0.36, 0.42, 0.36), BM(0xffd27a), 0, 2.6, 0, g);
    M(CONE(0.32, 0.25, 4), L(0x1a1a1a), 0, 2.93, 0, g).rotation.y = Math.PI / 4;
    const w = M(new T.TorusGeometry(0.2, 0.06, 6, 12), L(0x1d3a1c), 0, 2.0, 0.1, g);
  } else if (z === 5) { // a golden bust that grins
    M(CYL(0.42, 0.52, 1.1, 10), L(0x2a1a0a), 0, 0.55, 0, g);
    const gold = L(0xc8a040, { emissive: 0x2a1a00 });
    M(SPH(0.42, 14, 10), gold, 0, 1.5, 0, g);
    M(BOX(0.46, 0.12, 0.1), BM(0x050302), 0, 1.38, 0.37, g);
    for (let i = -2; i <= 2; i++) M(BOX(0.06, 0.07, 0.05), BM(0xfff2b0), i * 0.085, 1.4, 0.42, g);
    M(SPH(0.05, 6, 4), BM(0x000000), -0.14, 1.6, 0.37, g); M(SPH(0.05, 6, 4), BM(0x000000), 0.14, 1.6, 0.37, g);
  } else if (z === 6) { // furniture under a dust sheet, with a candle
    const sheet = L(0xd8d6cc);
    M(BOX(1.7, 0.9, 1.0), sheet, 0, 0.45, 0, g); M(SPH(0.7, 12, 8), sheet, 0, 0.9, -0.1, g).scale.set(1.2, 0.6, 0.7);
    M(CYL(0.05, 0.05, 0.25, 8), L(0xeee8d8), 0.55, 1.05, 0.3, g); M(SPH(0.04, 6, 4), BM(0x9affc8), 0.55, 1.22, 0.3, g).scale.y = 1.8;
  } else if (z === 7) { // a melted snowman
    const snow = L(0xeef4ff);
    M(SPH(0.9, 14, 10), snow, 0, 0.2, 0, g).scale.set(1.2, 0.45, 1.1);
    M(SPH(0.4, 12, 8), snow, 0.2, 0.55, 0.1, g);
    M(CONE(0.06, 0.4, 8), L(0xe07020), 0.2, 0.6, 0.5, g).rotation.x = Math.PI / 2;
    for (let i = 0; i < 5; i++) M(SPH(0.05, 6, 4), BM(0x111111), rnd(-0.6, 0.6), 0.45, rnd(0.2, 0.7), g);
    M(CYL(0.4, 0.4, 0.04, 12), L(0x1a1a1a), -0.4, 0.38, -0.3, g).rotation.z = 0.5; // the fallen hat
  } else if (z === 8) { // a sentry box and a toy drum
    const stripe = new T.MeshLambertMaterial({ map: stripeTex('#e8e0d0', '#9a0f1f', 6) });
    M(BOX(1.1, 2.3, 1.1), stripe, -0.3, 1.15, -0.3, g);
    M(BOX(0.8, 1.7, 0.05), BM(0x0a0505), -0.3, 1.0, 0.26, g);
    M(CONE(0.95, 0.6, 4), L(0xc8a040), -0.3, 2.6, -0.3, g).rotation.y = Math.PI / 4;
    M(CYL(0.32, 0.32, 0.45, 14), L(0x9a0f1f), 0.75, 0.22, 0.45, g); M(CYL(0.33, 0.33, 0.05, 14), L(0xc8a040), 0.75, 0.46, 0.45, g);
  } else if (z === 9) { // a giant music box with a spinning dancer
    const box = L(0x5a1020), gold = L(0xc8a040);
    M(BOX(1.6, 0.8, 1.2), box, 0, 0.4, 0, g); M(BOX(1.64, 0.06, 1.24), gold, 0, 0.8, 0, g); M(BOX(1.64, 0.06, 1.24), gold, 0, 0.03, 0, g);
    const lid = M(BOX(1.6, 0.06, 1.2), box, 0, 1.15, -0.55, g); lid.rotation.x = -1.1;
    const spin = new T.Group(); spin.position.set(0, 0.83, 0); g.add(spin);
    M(CYL(0.03, 0.03, 0.2, 6), gold, 0, 0.1, 0, spin);
    M(CONE(0.22, 0.18, 12), L(0xf0b0d0), 0, 0.3, 0, spin);
    M(CYL(0.05, 0.07, 0.28, 8), L(0xf0b0d0), 0, 0.5, 0, spin);
    M(SPH(0.07, 8, 6), L(0xf2e4d8), 0, 0.7, 0, spin);
    runFx.spin.push(spin);
  } else { // z === 10 and anything else: a pile of presents
    const cols = [0x9a0f1f, 0x1d5a2c, 0x2a4a9a, 0xc8a040];
    for (let i = 0; i < 5; i++) {
      const w = rnd(0.5, 0.9), h = rnd(0.4, 0.8), d = rnd(0.5, 0.9);
      const y = i < 3 ? h / 2 : 0.8 + h / 2;
      const b = M(BOX(w, h, d), L(cols[i % 4]), i < 3 ? (i - 1) * 0.75 : (i - 3.5) * 0.6, y, i < 3 ? rnd(-0.2, 0.2) : 0, g); b.rotation.y = rnd(-0.4, 0.4);
      M(BOX(w + 0.02, h + 0.02, 0.1), candyMat, 0, 0, 0, b); M(BOX(0.1, h + 0.02, d + 0.02), candyMat, 0, 0, 0, b);
    }
  }
  return g;
}
function buildExitDoor(x, z) {
  // the real way out, in the bottom wall of the Frozen Hall: a door with morning light behind it
  const g = new T.Group(); g.position.set(x, 0, z - C / 2);
  M(BOX(0.3, WH, 0.4), darkWood, -1.35, WH / 2, 0, g); M(BOX(0.3, WH, 0.4), darkWood, 1.35, WH / 2, 0, g);
  M(BOX(C, WH - 2.8, 0.4), darkWood, 0, 2.8 + (WH - 2.8) / 2, 0, g);
  M(BOX(2.4, 2.8, 0.05), BM(0xfff4d8), 0, 1.4, 0.15, g); // daylight
  const d = M(BOX(1.2, 2.8, 0.12), L(0x4a0a12), 0, 1.4, 0, new T.Group()); // the door, hanging open
  const hinge = new T.Group(); hinge.position.set(-1.2, 0, -0.05); d.position.set(0.6, 1.4, 0); hinge.add(d); hinge.rotation.y = -1.2; g.add(hinge);
  const sign = M(BOX(1.0, 0.32, 0.06), BM(0x2aff6a), 0, 2.98, -0.25, g);
  const { c, x: cx } = cv(128, 40); cx.fillStyle = '#0a3a14'; cx.fillRect(0, 0, 128, 40); cx.fillStyle = '#6aff9a'; cx.font = 'bold 30px sans-serif'; cx.textAlign = 'center'; cx.fillText('EXIT', 64, 31);
  sign.material = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) });
  house.add(g);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(255,240,200,0.8)'), blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.scale.set(3.4, 3.4, 1); glow.position.set(x, 1.4, z - C / 2 - 0.2); glow.material.opacity = 0.6; house.add(glow);
}
const runFx = { spin: [], snow: [], lights: [], specs: [] };
function buildRun() {
  const plane = new T.PlaneGeometry(C, WH), m4 = new T.Matrix4(), rot = new T.Matrix4();
  for (let z = 1; z <= RUN.length; z++) {
    const R = RUN[z - 1], th = THEMES[z];
    // wall panels on every side of the room that faces a wall
    const spots = [];
    for (let r = R.r[0]; r <= R.r[1]; r++) for (let c = R.c[0]; c <= R.c[1]; c++) DIRS.forEach(([dc, dr]) => { if (cellAt(c + dc, r + dr) === '#') spots.push([c, r, dc, dr]); });
    const wm = new T.MeshLambertMaterial({ map: RUNTEX[th.wall]() });
    const im = new T.InstancedMesh(plane, wm, spots.length);
    spots.forEach(([c, r, dc, dr], i) => { rot.makeRotationY(Math.atan2(-dc, -dr)); m4.makeTranslation(wc(c) + dc * 1.49, WH / 2, wc(r) + dr * 1.49).multiply(rot); im.setMatrixAt(i, m4); });
    house.add(im);
    // floor and ceiling (or night sky)
    const w = R.c[1] - R.c[0] + 1, h = R.r[1] - R.r[0] + 1, cx = (R.c[0] + w / 2) * C, cz = (R.r[0] + h / 2) * C;
    const ft = RUNTEX[th.floor](); ft.repeat.set(w, h);
    M(new T.PlaneGeometry(w * C, h * C), L(0xffffff, { map: ft }), cx, 0.01, cz, house).rotation.x = -Math.PI / 2;
    if (th.sky) M(new T.PlaneGeometry(w * C, h * C), BM(0xffffff, { map: RUNTEX.sky() }), cx, WH - 0.01, cz, house).rotation.x = Math.PI / 2;
    // light spots for this room (the Frozen Hall is long and gets several)
    const xs = z === 12 ? [21, 14, 7] : [(R.c[0] + R.c[1]) / 2];
    xs.forEach(c => runFx.specs.push({ z, x: wc(c), zz: (R.r[0] + h / 2) * C, col: th.light, li: th.li, flicker: th.flicker }));
    if (z === 12) runFx.specs.push({ z, x: wc(EXIT_CELL[0]), zz: wc(EXIT_CELL[1]) - 2.2, col: 0xfff0c8, li: 1.6 });
    if (th.snow) { // falling snow
      const n = 260, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { pos[i * 3] = rnd(R.c[0] * C, (R.c[1] + 1) * C); pos[i * 3 + 1] = rnd(0, WH); pos[i * 3 + 2] = rnd(R.r[0] * C, (R.r[1] + 1) * C); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: 0.07, transparent: true, opacity: 0.85 }));
      house.add(pts); runFx.snow.push({ pts, z });
    }
    dressRoom(z);
  }
  // a fixed pool of lights follows you through the run (a fixed count keeps the shaders from recompiling)
  for (let i = 0; i < 4; i++) { const l = new T.PointLight(0xffffff, 0, 13, 1.3); l.position.set(0, WH - 0.7, 0); scene.add(l); runFx.lights.push(l); }
}
// small things scattered around each room (they don't block anything)
function dressRoom(z) {
  const cells = zoneCells[z], at = () => { const [c, r] = pick(cells); return [wc(c) + rnd(-1.1, 1.1), wc(r) + rnd(-1.1, 1.1)]; };
  const put = (n, make) => { for (let i = 0; i < n; i++) { const [x, zz] = at(), o = make(); o.position.x += x; o.position.z += zz; o.rotation.y = rnd(0, 6.28); house.add(o); } };
  const one = (geo, mat, y, sx = 1, sy = 1, sz = 1) => () => { const m = M(geo, mat, 0, y, 0); m.scale.set(sx, sy, sz); return m; };
  if (z === 1) { put(10, one(BOX(0.04, 0.01, 0.3), L(0x4a3426), 0.02)); put(6, one(SPH(0.1, 8, 6), L(0x4a3a1a), 0.06, 1, 0.6, 1.3)); }
  else if (z === 2) { const cols = [0xc4142b, 0x2a4a9a, 0xc8a040, 0x1d5a2c]; put(9, () => M(BOX(0.22, 0.22, 0.22), L(pick(cols)), 0, 0.11, 0)); put(3, () => { const g = new T.Group(); M(SPH(0.14, 10, 8), L(0xeee2d2), 0, 0.12, 0, g); M(SPH(0.025, 6, 4), BM(0x000000), -0.05, 0.15, 0.12, g); M(SPH(0.025, 6, 4), BM(0x000000), 0.05, 0.15, 0.12, g); return g; }); }
  else if (z === 3) { put(14, one(BOX(0.05, 0.01, 0.25), L(0xdfe8f0), 0.02)); put(4, one(SPH(0.08, 8, 6), L(0xcfe6ff), 0.08, 1, 1.3, 1)); }
  else if (z === 4 || z === 7) { put(z === 7 ? 6 : 4, one(SPH(0.6, 10, 8), L(0xeef4ff), 0, 1, 0.35, 1)); if (z === 7) put(8, one(SPH(0.06, 6, 4), BM(0x111111), 0.05)); }
  else if (z === 5) put(16, one(CYL(0.08, 0.08, 0.02, 10), L(0xc8a040, { emissive: 0x2a1a00 }), 0.02));
  else if (z === 6) put(6, () => { const g = new T.Group(); M(CYL(0.05, 0.05, 0.3, 8), L(0xeee8d8), 0, 0.15, 0, g); M(SPH(0.04, 6, 4), BM(0x9affc8), 0, 0.34, 0, g).scale.y = 1.8; return g; });
  else if (z === 8) put(3, () => { const g = new T.Group(); M(CYL(0.25, 0.25, 0.35, 12), L(0x9a0f1f), 0, 0.17, 0, g); M(CYL(0.26, 0.26, 0.04, 12), L(0xc8a040), 0, 0.35, 0, g); return g; });
  else if (z === 9) { put(16, one(BOX(0.08, 0.01, 0.06), L(0xb0102a), 0.02)); const R = RUN[8]; const disc = M(new T.CircleGeometry(2.4, 24), BM(0xffc8e4, { transparent: true, opacity: 0.12 }), wc((R.c[0] + R.c[1]) / 2), 0.03, wc((R.r[0] + R.r[1]) / 2), house); disc.rotation.x = -Math.PI / 2; }
  else if (z === 10) { const cols = [0x9a0f1f, 0x1d5a2c, 0x2a4a9a, 0xc8a040]; put(8, () => { const b = M(BOX(0.3, 0.25, 0.3), L(pick(cols)), 0, 0.13, 0); M(BOX(0.32, 0.27, 0.06), candyMat, 0, 0, 0, b); return b; }); }
  else if (z === 11) { const pm = new T.MeshLambertMaterial({ map: stripeTex('#f4ece0', '#c4142b', 8, true) }); put(10, one(CYL(0.12, 0.12, 0.04, 12), pm, 0.02)); }
  else if (z === 12) { // icicles along the walls
    const R = RUN[11], ice = L(0xcfe8ff, { emissive: 0x102030 });
    for (let c = R.c[0]; c <= R.c[1]; c++) for (const r of [R.r[0], R.r[1]]) for (let k = 0; k < 3; k++) { const s = r === R.r[0] ? -1 : 1; const ic = M(CONE(0.06, rnd(0.3, 0.8), 6), ice, wc(c) + rnd(-1.3, 1.3), WH - 0.3, wc(r) + s * 1.35, house); ic.rotation.x = Math.PI; }
    put(5, one(SPH(0.6, 10, 8), L(0xeef4ff), 0, 1, 0.3, 1));
  }
}

/* ---------- escape run: play */
function spawnCells(z) {
  const [ec, er] = RUN[z - 1].entry;
  const far = zoneCells[z].filter(([c, r]) => Math.hypot(c - ec, r - er) >= 2.5);
  return far.length ? far : zoneCells[z];
}
function enterRun() {
  // the front door slams behind you: whatever was chasing you is locked in the house
  const [dc, dr] = frontDoorCell;
  grid[dr][dc] = 'X'; frontDoor.rotation.y = 0; exitLight.intensity = 0;
  G.monsters.forEach(m => mon.remove(m.g)); G.monsters = [];
  G.batteries.forEach(b => scene.remove(b.g)); G.batteries = [];
  if (G.watcher) { scene.remove(G.watcher.g); G.watcher = null; }
  if (P.hidden) unhide();
  G.escape = true; G.music = null; $('freeze').classList.add('hide');
  G.run = { zone: 0, best: 0 };
  const used = new Set();
  RUN.forEach((R, i) => R.spawn.forEach(([type, count]) => {
    const extra = G.tl && type !== 'kingRun' ? 1 : 0;
    for (let k = 0; k < count + extra; k++) {
      const m = type === 'kingRun' ? spawnMonster('frostking', used, { cells: spawnCells(i + 1), def: DEFS.kingRun }) : spawnMonster(type, used, { cells: spawnCells(i + 1) });
      m.zone = i + 1; m.dormant = true;
    }
  }));
  (G.tl ? [5, 9] : [3, 5, 7, 10]).forEach(z => spawnBattery(z));
  P.bat = Math.max(P.bat, 60);
  G.campX = P.x; G.campZ = P.z; G.campT = 0; G.campPulse = 0;
  computeFlow(P.x, P.z);
  SFX.creak(); SFX.stinger(); flashRed(0.25);
  SAY.q = []; SAY.t = 0;
  say([{ text: 'SLAM! The front door locks behind you. It doesn\'t lead outside. The only way out is THROUGH.', dur: 4.5, who: '' }]);
  if (!save.run12) { save.run12 = true; writeSave(); }
}
// start straight at the escape run (after dying in it, or from the Night 12 intro)
function startRun(tl) {
  startNight(11, tl);
  G.time = 6 * HOUR; G.hour = 6;
  P.x = wc(frontDoorCell[0]); P.z = wc(RUN_ROW) + 0.2; P.yaw = Math.PI; P.pitch = 0;
  enterRun();
}
function enterRoom(z) {
  const R = RUN[z - 1];
  msg(`${z}. ${R.name}`, 3.5);
  if (z === 12) {
    SAY.q = []; SAY.t = 0; SFX.stinger(); SFX.whisper();
    say([{ text: 'Leaving so soon? You never even said goodbye.', dur: 3.5, who: 'Nicky, the Snow King' }, { text: 'Keep your light on me, partner. If you can.', dur: 3.5, who: 'Nicky, the Snow King' }, { text: 'That\'s daylight at the end of the hall. RUN!', dur: 3, who: 'You', italic: true }]);
  } else say([{ text: R.say, dur: 4, who: '' }]);
}
function updateRun(dt) {
  // the escape: step through the front door and it slams behind you
  if (G.escape && !G.run && P.z > wc(RUN_ROW) - 0.6) enterRun();
  const R = G.run;
  runFx.spin.forEach(s => { s.rotation.y += dt * 2.5; });
  if (!R) { runFx.lights.forEach(l => { l.intensity = 0; }); return; }
  const z = zoneOf(tc(P.x), tc(P.z));
  if (z && z !== R.zone) { R.zone = z; if (z > R.best) { R.best = z; enterRoom(z); } }
  // the room you're in and the one you just left are awake; the rest wait
  G.monsters.forEach(m => {
    if (!m.zone) return;
    const awake = R.zone >= m.zone && R.zone <= m.zone + 1;
    if (awake && m.dormant) { m.dormant = false; m.path = null; if (m.def.kind !== 'peeper') m.wait = 0.5; }
    else if (!awake && !m.dormant) m.dormant = true;
  });
  // the ballerinas' music box plays while you're on the stage (and just past it)
  const wantMusic = R.zone === 9 || R.zone === 10;
  if (wantMusic && !G.music) G.music = { phase: 'play', t: rnd(5, 8), idx: 0, next: 0, heard: false };
  if (!wantMusic && G.music) { G.music = null; $('freeze').classList.add('hide'); }
  // lights near you
  const near = runFx.specs.filter(s => Math.abs(s.z - R.zone) <= 1).sort((a, b) => Math.hypot(a.x - P.x, a.zz - P.z) - Math.hypot(b.x - P.x, b.zz - P.z));
  runFx.lights.forEach((l, i) => {
    const s = near[i];
    if (!s || G.blackout > 0) { l.intensity = 0; return; }
    l.position.set(s.x, THEMES[s.z].sky ? 2.7 : WH - 0.7, s.zz); l.color.setHex(G.tl ? 0xff2a3a : s.col);
    l.intensity = s.li * (G.lightMul || 1) * (s.flicker && Math.random() < 0.06 ? 0.15 : 1);
  });
  // falling snow
  runFx.snow.forEach(({ pts, z: sz }) => {
    if (Math.abs(sz - R.zone) > 1) return;
    const a = pts.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * 0.9; if (y < 0) y += WH; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(y * 3 + i) * dt * 0.15); }
    a.needsUpdate = true;
  });
  $('clock').innerHTML = `RUN!<small>${R.zone ? `Room ${R.zone} of 12: ${RUN[R.zone - 1].name}` : 'Get through the house'}</small>`;
  if (G.state === 'play' && Math.hypot(P.x - wc(EXIT_CELL[0]), P.z - wc(EXIT_CELL[1])) < 2.2) win();
}

/* ================================================================ grid helpers */
function blocked(x, z, r, player) {
  const c0 = tc(x), r0 = tc(z);
  for (let rr = r0 - 1; rr <= r0 + 1; rr++) for (let cc = c0 - 1; cc <= c0 + 1; cc++) {
    const ch = cellAt(cc, rr), cx = wc(cc), cz = wc(rr);
    if (WALK(ch)) {
      if (ch === 'D') { // door posts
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
    const h = (ch === '#' || ch === 'X' || ch === 'Z') ? C / 2 : player ? 1.25 : 0.98; // the player can't squeeze into the gaps beside furniture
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
  const out = []; let k = r1 * COLS + c1;
  while (k >= 0) { out.push([k % COLS, Math.floor(k / COLS)]); k = prev[k]; }
  return out.reverse();
}

/* ================================================================ monster models (all face +Z, feet at y=0) */
const MODELS = {
  petey() {
    const g = new T.Group(), p = {}, skin = L(0xc49a92), feath = L(0x4a3426), legM = L(0xa8582a);
    const body = M(SPH(0.5, 16, 12), skin, 0, 1.15, 0, g); body.scale.set(1, 1.15, 1.25);
    for (let i = 0; i < 16; i++) { const a = rnd(0, 6.28), b = rnd(-1, 1); const f = M(CONE(0.04, rnd(0.15, 0.3), 5), feath, Math.cos(a) * 0.48 * Math.sqrt(1 - b * b), 1.15 + b * 0.55, Math.sin(a) * 0.6 * Math.sqrt(1 - b * b), g); f.rotation.set(rnd(-1, 1), 0, rnd(-1, 1)); }
    for (let i = 0; i < 5; i++) { const t = M(CONE(0.05, 0.5, 5), feath, (i - 2) * 0.08, 1.1, -0.65, g); t.rotation.x = -2.1 + rnd(-0.2, 0.2); }
    const neck = M(CYL(0.07, 0.12, 0.6, 8), skin, 0, 1.75, 0.3, g); neck.rotation.x = 0.35;
    const head = p.head = new T.Group(); head.position.set(0, 2.05, 0.42); g.add(head);
    M(SPH(0.21, 14, 10), skin, 0, 0, 0, head);
    const beak = M(CONE(0.07, 0.3, 8), L(0x9a7a30), 0, -0.04, 0.27, head); beak.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) {
      const btn = M(CYL(0.075, 0.075, 0.03, 14), L(0x0a0a0a), s * 0.1, 0.05, 0.16, head); btn.rotation.x = Math.PI / 2; btn.rotation.z = s * 0.3;
      M(SPH(0.018, 6, 4), BM(0xff2030), s * 0.1, 0.05, 0.185, head);
      const th = M(BOX(0.1, 0.012, 0.01), BM(0xd8c8a0), s * 0.1, 0.05, 0.18, head); th.rotation.z = 0.8;
      const th2 = M(BOX(0.1, 0.012, 0.01), BM(0xd8c8a0), s * 0.1, 0.05, 0.18, head); th2.rotation.z = -0.8;
    }
    M(CONE(0.03, 0.18, 5), feath, 0.03, 0.25, 0, head).rotation.z = -0.3;
    for (const s of [-1, 1]) {
      const w = new T.Group(); w.position.set(s * 0.5, 1.35, 0); g.add(w);
      const wm = M(BOX(0.05, 0.55, 0.7), skin, s * 0.05, -0.2, 0, w); wm.rotation.z = s * 0.15;
      for (let i = 0; i < 4; i++) { const f = M(CONE(0.04, 0.35, 4), feath, s * 0.08, -0.55, -0.25 + i * 0.16, w); f.rotation.x = Math.PI; }
      p[s < 0 ? 'wl' : 'wr'] = w;
      const leg = M(CYL(0.03, 0.03, 0.7, 6), legM, s * 0.18, 0.35, 0, g); p[s < 0 ? 'll' : 'lr'] = leg;
      for (let i = -1; i <= 1; i++) { const t = M(BOX(0.025, 0.025, 0.22), legM, s * 0.18 + i * 0.06, 0.02, 0.08, g); t.rotation.y = i * 0.5; }
    }
    return { g, p };
  },
  doll() {
    const g = new T.Group(), p = {}, porc = L(0xf2e6d8);
    const dress = new T.MeshLambertMaterial({ map: stripeTex('#e8dcc8', '#a8102a', 10) });
    M(CONE(0.42, 0.75, 14), dress, 0, 0.45, 0, g);
    M(CYL(0.13, 0.16, 0.3, 10), L(0xa8102a), 0, 0.92, 0, g);
    M(BOX(0.3, 0.06, 0.02), BM(0xf8f0e0), 0, 1.03, 0.13, g);
    for (const s of [-1, 1]) { const a = M(CYL(0.035, 0.035, 0.42, 6), porc, s * 0.2, 0.78, 0, g); a.rotation.z = s * 0.25; p[s < 0 ? 'al' : 'ar'] = a; }
    const head = p.head = new T.Group(); head.position.set(0, 1.25, 0); g.add(head);
    M(SPH(0.2, 16, 12), porc, 0, 0, 0, head);
    const hair = M(SPH(0.215, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), L(0x3a1a0c), 0, 0.02, -0.02, head);
    for (const s of [-1, 1]) { M(SPH(0.05, 8, 6), BM(0x000000), s * 0.07, 0.03, 0.17, head); M(SPH(0.008, 4, 3), BM(0xffffff), s * 0.07 + 0.01, 0.04, 0.215, head); M(SPH(0.035, 8, 6), L(0xe08080), s * 0.11, -0.06, 0.15, head); const pig = M(SPH(0.07, 8, 6), L(0x3a1a0c), s * 0.2, -0.08, -0.05, head); pig.scale.y = 1.8; }
    M(BOX(0.05, 0.015, 0.01), BM(0x400008), 0, -0.1, 0.19, head);
    const crack = M(BOX(0.01, 0.16, 0.01), BM(0x1a1a1a), 0.06, 0.08, 0.185, head); crack.rotation.z = 0.5;
    M(BOX(0.14, 0.06, 0.05), L(0xa8102a), 0, 0.2, 0.05, head);
    return { g, p };
  },
  hen() {
    const g = new T.Group(), p = {}, ice = L(0xcfe4f0, { emissive: 0x0a1a28 }), frost = L(0xf4fbff);
    const body = M(SPH(0.4, 14, 10), ice, 0, 0.75, 0, g); body.scale.set(0.85, 0.85, 1.15);
    const tail = M(CONE(0.25, 0.45, 8), frost, 0, 0.95, -0.45, g); tail.rotation.x = -0.8;
    const head = p.head = new T.Group(); head.position.set(0, 1.2, 0.35); g.add(head);
    M(SPH(0.17, 12, 8), ice, 0, 0, 0, head);
    for (let i = 0; i < 3; i++) M(SPH(0.06, 6, 4), L(0xb0101c), 0, 0.17, -0.06 + i * 0.07, head);
    const beak = M(CONE(0.05, 0.16, 6), L(0xd8a020), 0, -0.02, 0.2, head); beak.rotation.x = Math.PI / 2;
    M(SPH(0.04, 6, 4), L(0xb0101c), 0, -0.12, 0.12, head);
    for (const s of [-1, 1]) {
      M(SPH(0.04, 8, 6), BM(0xf0f8ff), s * 0.1, 0.04, 0.12, head);
      const leg = M(CYL(0.025, 0.025, 0.4, 5), L(0xd8a020), s * 0.13, 0.2, 0, g); p[s < 0 ? 'll' : 'lr'] = leg;
      const w = M(SPH(0.25, 10, 8), frost, s * 0.3, 0.78, -0.05, g); w.scale.set(0.3, 0.7, 1); p[s < 0 ? 'wl' : 'wr'] = w;
    }
    for (let i = 0; i < 6; i++) { const ic = M(CONE(0.03, rnd(0.15, 0.3), 5), L(0xe8f6ff, { transparent: true, opacity: 0.8 }), rnd(-0.3, 0.3), 0.42, rnd(-0.3, 0.3), g); ic.rotation.x = Math.PI; }
    return { g, p };
  },
  caroler() {
    const g = new T.Group(), p = {}, coat = L(0x1a1416), pale = L(0xd8d4c8);
    M(CYL(0.22, 0.42, 1.5, 12), coat, 0, 0.75, 0, g);
    M(CYL(0.2, 0.22, 0.4, 12), coat, 0, 1.65, 0, g);
    const scarf = new T.MeshLambertMaterial({ map: stripeTex('#e8dcc8', '#a8102a', 6) });
    M(CYL(0.2, 0.2, 0.14, 12), scarf, 0, 1.86, 0, g);
    const tail = M(BOX(0.12, 0.5, 0.04), scarf, 0.1, 1.6, 0.2, g); tail.rotation.z = 0.15;
    const head = p.head = new T.Group(); head.position.set(0, 2.15, 0); g.add(head);
    const sk = M(SPH(0.2, 14, 10), pale, 0, 0, 0, head); sk.scale.y = 1.35;
    const mouth = p.mouth = M(SPH(0.08, 10, 8), BM(0x050000), 0, -0.1, 0.17, head); mouth.scale.set(0.8, 1.6, 0.4);
    for (const s of [-1, 1]) M(SPH(0.04, 8, 6), BM(0x000000), s * 0.08, 0.08, 0.17, head);
    M(CYL(0.26, 0.26, 0.03, 14), L(0x0a0a0a), 0, 0.26, 0, head); M(CYL(0.16, 0.17, 0.35, 14), L(0x0a0a0a), 0, 0.44, 0, head);
    M(CYL(0.165, 0.165, 0.06, 14), L(0x7a0a14), 0, 0.31, 0, head);
    const book = new T.Group(); book.position.set(0, 1.5, 0.35); g.add(book); p.book = book;
    const b1 = M(BOX(0.25, 0.32, 0.03), L(0x5a0a12), -0.12, 0, 0, book); b1.rotation.y = 0.4;
    const b2 = M(BOX(0.25, 0.32, 0.03), L(0x5a0a12), 0.12, 0, 0, book); b2.rotation.y = -0.4;
    for (const s of [-1, 1]) { const a = M(CYL(0.05, 0.05, 0.6, 6), coat, s * 0.25, 1.55, 0.18, g); a.rotation.x = -1.1; M(SPH(0.06, 8, 6), pale, s * 0.2, 1.45, 0.38, g); }
    return { g, p };
  },
  grin() {
    const g = new T.Group(), p = {}, gold = L(0xe8c46a, { emissive: 0x6a4a10 });
    const f = p.face = new T.Group(); f.position.y = 1.55; g.add(f);
    M(new T.TorusGeometry(0.5, 0.06, 8, 30), gold, 0, 0, 0, f);
    M(new T.TorusGeometry(0.42, 0.025, 6, 30), gold, 0, 0, 0, f);
    const lips = M(new T.TorusGeometry(0.28, 0.06, 8, 20, Math.PI), BM(0x9a0f1f), 0, -0.02, 0, f); lips.rotation.z = Math.PI;
    for (let i = 0; i < 9; i++) { const a = Math.PI + 0.25 + i * (Math.PI - 0.5) / 8; M(BOX(0.05, 0.08, 0.03), BM(0xfff6e0), Math.cos(a) * 0.24, -0.02 + Math.sin(a) * 0.24 + 0.04, 0.03, f); }
    for (const s of [-1, 1]) { M(SPH(0.07, 10, 8), BM(0xfff2b0), s * 0.17, 0.17, 0, f); M(SPH(0.03, 6, 4), BM(0x000000), s * 0.17, 0.17, 0.06, f); }
    const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(232,196,106,0.55)'), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); glow.scale.set(2, 2, 1); f.add(glow);
    return { g, p };
  },
  ghost() {
    const g = new T.Group(), p = {};
    const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new T.Vector2(0.05 + Math.sin(t * Math.PI * 0.5) * 0.48 + (t > 0.9 ? Math.sin(i * 3) * 0.05 : 0), 1.9 - t * 1.75)); }
    const sheet = p.sheet = M(new T.LatheGeometry(pts, 18), L(0xe8eef8, { transparent: true, opacity: 0.55, emissive: 0x202838, side: T.DoubleSide, depthWrite: false }), 0, 0, 0, g);
    for (const s of [-1, 1]) { const e = M(SPH(0.07, 8, 6), BM(0x000000), s * 0.13, 1.6, 0.29, g); e.scale.y = 1.6; }
    const m = M(SPH(0.07, 8, 6), BM(0x000000), 0, 1.38, 0.32, g); m.scale.set(0.8, 1.6, 0.5);
    M(new T.TorusGeometry(0.22, 0.06, 6, 14), L(0x1d3a1c), 0, 1.92, 0, g).rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) M(SPH(0.04, 6, 4), L(0x9a0f1f), Math.cos(i * 2) * 0.22, 1.95, Math.sin(i * 2) * 0.22, g);
    return { g, p };
  },
  snowman() {
    const g = new T.Group(), p = {}, snow = L(0xdfe5ea), coal = BM(0x0a0a0a);
    M(SPH(0.55, 14, 10), snow, 0, 0.5, 0, g); M(SPH(0.4, 14, 10), snow, 0, 1.25, 0, g);
    const head = p.head = new T.Group(); head.position.set(0, 1.85, 0); g.add(head);
    M(SPH(0.3, 14, 10), snow, 0, 0, 0, head);
    for (const s of [-1, 1]) M(SPH(0.045, 6, 4), coal, s * 0.1, 0.07, 0.27, head);
    const nose = M(CONE(0.05, 0.35, 8), L(0xd86a1a), 0, 0, 0.42, head); nose.rotation.x = Math.PI / 2;
    for (let i = 0; i < 7; i++) { const a = Math.PI + 0.4 + i * 0.36; M(SPH(0.025, 5, 4), coal, Math.cos(a) * 0.15, -0.1 + Math.sin(a) * 0.06 + (i % 2) * 0.02, 0.27, head); }
    const hat = M(CYL(0.18, 0.18, 0.32, 12), L(0x0a0a0a), 0.04, 0.35, 0, head); hat.rotation.z = -0.25;
    M(CYL(0.28, 0.28, 0.03, 12), L(0x0a0a0a), 0, 0.22, 0, head).rotation.z = -0.25;
    M(new T.TorusGeometry(0.32, 0.07, 6, 16), L(0x9a0f1f), 0, 1.55, 0, g).rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) M(SPH(0.04, 6, 4), coal, 0, 1.1 + i * 0.15, 0.39, g);
    for (const s of [-1, 1]) { const arm = M(CYL(0.025, 0.035, 0.9, 5), L(0x3a2210), s * 0.6, 1.4, 0.1, g); arm.rotation.z = s * -1.0; arm.rotation.x = -0.4; p[s < 0 ? 'al' : 'ar'] = arm; }
    return { g, p };
  },
  nutcracker() {
    const g = new T.Group(), p = {}, red = L(0x9a0f1f), blk = L(0x0e0e0e), gold = L(0xc8a040), skin = L(0xe8c8a8);
    for (const s of [-1, 1]) { const leg = M(BOX(0.16, 0.8, 0.18), blk, s * 0.12, 0.4, 0, g); p[s < 0 ? 'll' : 'lr'] = leg; }
    M(BOX(0.5, 0.7, 0.32), red, 0, 1.15, 0, g); M(BOX(0.52, 0.08, 0.34), BM(0xe8e0d0), 0, 0.85, 0, g);
    for (let i = 0; i < 4; i++) M(SPH(0.03, 6, 4), gold, 0, 0.95 + i * 0.14, 0.17, g);
    for (const s of [-1, 1]) { const a = M(BOX(0.13, 0.62, 0.15), red, s * 0.32, 1.2, 0, g); p[s < 0 ? 'al' : 'ar'] = a; M(BOX(0.16, 0.06, 0.18), gold, s * 0.32, 1.48, 0, g); }
    const head = p.head = new T.Group(); head.position.set(0, 1.62, 0); g.add(head);
    M(BOX(0.36, 0.32, 0.32), skin, 0, 0.12, 0, head);
    const jaw = p.jaw = M(BOX(0.34, 0.14, 0.3), skin, 0, -0.08, 0.01, head);
    M(BOX(0.38, 0.22, 0.08), BM(0xf0f0f0), 0, -0.1, 0.16, head); // beard
    for (let i = 0; i < 6; i++) M(BOX(0.04, 0.06, 0.02), BM(0xffffff), -0.13 + i * 0.052, 0.0, 0.165, head);
    for (const s of [-1, 1]) { M(BOX(0.07, 0.05, 0.02), BM(0xffffff), s * 0.09, 0.18, 0.165, head); M(BOX(0.03, 0.04, 0.02), BM(0x000000), s * 0.09, 0.18, 0.17, head); M(BOX(0.1, 0.02, 0.02), BM(0x000000), s * 0.09, 0.23, 0.165, head).rotation.z = s * -0.4; }
    M(CYL(0.2, 0.2, 0.5, 12), blk, 0, 0.53, 0, head); M(CYL(0.205, 0.205, 0.08, 12), gold, 0, 0.32, 0, head);
    M(SPH(0.06, 6, 4), L(0xe8e0d0), 0, 0.82, 0, head);
    return { g, p };
  },
  ballerina() {
    const g = new T.Group(), p = {}, porc = L(0xf2e6d8), pink = L(0xc89aa8);
    const spin = p.spin = new T.Group(); g.add(spin);
    const legL = M(CYL(0.035, 0.025, 0.85, 6), porc, -0.05, 0.43, 0, spin); legL.rotation.z = 0.03;
    const legR = M(CYL(0.035, 0.025, 0.6, 6), porc, 0.18, 0.75, 0.05, spin); legR.rotation.z = -1.0;
    const tutu = M(CYL(0.5, 0.55, 0.12, 18, 1, true), L(0xd8b8c0, { side: T.DoubleSide, transparent: true, opacity: 0.9 }), 0, 0.95, 0, spin);
    M(CYL(0.38, 0.5, 0.08, 18, 1, true), L(0xb898a8, { side: T.DoubleSide }), 0, 0.9, 0, spin);
    M(CYL(0.13, 0.11, 0.45, 10), pink, 0, 1.2, 0, spin);
    for (const s of [-1, 1]) { const a = M(CYL(0.025, 0.025, 0.55, 6), porc, s * 0.18, 1.6, 0, spin); a.rotation.z = s * 0.45; }
    const head = p.head = new T.Group(); head.position.set(0, 1.58, 0); spin.add(head);
    M(SPH(0.14, 14, 10), porc, 0, 0, 0, head);
    M(SPH(0.09, 8, 6), L(0x2a1a10), 0, 0.12, -0.06, head);
    for (const s of [-1, 1]) { const e = M(SPH(0.03, 6, 4), BM(0x000000), s * 0.05, 0.02, 0.125, head); e.scale.y = 1.5; M(BOX(0.005, 0.08, 0.005), BM(0x000000), s * 0.05, -0.05, 0.13, head); }
    M(BOX(0.05, 0.012, 0.01), BM(0x7a0010), 0, -0.07, 0.135, head);
    p.tutu = tutu;
    return { g, p };
  },
  elf() {
    const g = new T.Group(), p = {}, green = L(0x1f5a2a), skin = L(0xd8b898);
    const legs = new T.MeshLambertMaterial({ map: stripeTex('#e8dcc8', '#a8102a', 8) });
    for (const s of [-1, 1]) { M(CYL(0.05, 0.05, 0.35, 6), legs, s * 0.08, 0.2, 0, g); const sh = M(CONE(0.06, 0.25, 6), L(0x2a1a10), s * 0.08, 0.03, 0.08, g); sh.rotation.x = Math.PI / 2; }
    M(CONE(0.28, 0.5, 10), green, 0, 0.6, 0, g);
    M(CYL(0.24, 0.24, 0.05, 10), L(0x3a2210), 0, 0.5, 0, g);
    const head = p.head = new T.Group(); head.position.set(0, 0.98, 0); g.add(head);
    M(SPH(0.17, 12, 10), skin, 0, 0, 0, head);
    const hat = M(CONE(0.17, 0.5, 10), green, 0.05, 0.3, -0.03, head); hat.rotation.z = -0.4;
    M(SPH(0.05, 6, 4), L(0xc8a040, { emissive: 0x302000 }), 0.27, 0.48, -0.03, head);
    for (const s of [-1, 1]) {
      const ear = M(CONE(0.05, 0.25, 5), skin, s * 0.19, 0.05, 0, head); ear.rotation.z = s * -1.2;
      M(SPH(0.035, 8, 6), BM(0xffe040), s * 0.06, 0.04, 0.15, head);
      M(SPH(0.015, 4, 3), BM(0x000000), s * 0.06, 0.04, 0.18, head);
    }
    const grin = M(new T.TorusGeometry(0.08, 0.015, 4, 12, Math.PI), BM(0x300000), 0, -0.04, 0.14, head); grin.rotation.z = Math.PI;
    for (const s of [-1, 1]) { const a = M(CYL(0.03, 0.03, 0.3, 6), green, s * 0.2, 0.7, 0.05, g); a.rotation.z = s * 0.7; p[s < 0 ? 'al' : 'ar'] = a; }
    return { g, p };
  },
  peeper() {
    const g = new T.Group(), p = {};
    const lid = new T.MeshLambertMaterial({ map: stripeTex('#efe4d2', '#c4142b', 10, true) });
    const ring = M(new T.TorusGeometry(0.3, 0.09, 10, 22), lid, 0, 0, 0, g);
    const eye = p.eye = new T.Group(); g.add(eye);
    M(SPH(0.27, 16, 12), L(0xf4ece0, { emissive: 0x201010 }), 0, 0, -0.08, eye);
    for (let i = 0; i < 5; i++) { const v = M(BOX(0.008, 0.18, 0.005), BM(0xa02020), Math.cos(i) * 0.14, Math.sin(i * 1.7) * 0.12, 0.18, eye); v.rotation.z = i; }
    p.iris = M(SPH(0.11, 12, 8), BM(0x8a1020), 0, 0, 0.13, eye); p.iris.scale.z = 0.5;
    p.pupil = M(SPH(0.05, 8, 6), BM(0x000000), 0, 0, 0.18, eye);
    p.ring = ring;
    return { g, p };
  },
  nicky(frost) {
    const g = new T.Group(), p = {};
    const skin = frost ? L(0xa8d4f0, { emissive: 0x10304a }) : L(0xe8c4a0);
    const coat = frost ? L(0xdfeefa, { emissive: 0x0a1a2a }) : L(0x2a5a3a);
    const jeans = frost ? L(0x9ab8d8) : L(0x2a3a6a);
    const hatM = new T.MeshLambertMaterial({ map: stripeTex('#efe4d2', '#c4142b', 8) });
    for (const s of [-1, 1]) { const leg = M(CYL(0.07, 0.07, 0.6, 8), jeans, s * 0.1, 0.32, 0, g); p[s < 0 ? 'll' : 'lr'] = leg; M(BOX(0.14, 0.08, 0.22), L(0x2a1a10), s * 0.1, 0.04, 0.04, g); }
    M(CYL(0.2, 0.24, 0.55, 12), coat, 0, 0.88, 0, g);
    M(CYL(0.17, 0.17, 0.1, 12), L(0xa8102a), 0, 1.18, 0, g); // scarf
    const tail = M(BOX(0.09, 0.32, 0.03), L(0xa8102a), 0.08, 1.0, 0.18, g); tail.rotation.z = 0.1;
    for (const s of [-1, 1]) { const a = new T.Group(); a.position.set(s * 0.24, 1.1, 0); g.add(a); M(CYL(0.055, 0.05, 0.45, 6), coat, 0, -0.22, 0, a); M(SPH(0.06, 8, 6), skin, 0, -0.46, 0, a); p[s < 0 ? 'al' : 'ar'] = a; }
    // flashlight in his right hand
    const fl = M(CYL(0.035, 0.03, 0.2, 8), L(0x333333), 0, -0.5, 0.08, p.ar); fl.rotation.x = Math.PI / 2;
    const head = p.head = new T.Group(); head.position.set(0, 1.42, 0); g.add(head);
    M(SPH(0.19, 14, 10), skin, 0, 0, 0, head);
    M(SPH(0.195, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), L(frost ? 0xdfeefa : 0x4a2a14), 0, 0.02, -0.02, head);
    for (const s of [-1, 1]) { M(SPH(0.028, 6, 4), BM(frost ? 0x9fdcff : 0x101010), s * 0.07, 0.02, 0.17, head); M(SPH(0.03, 6, 4), L(0xe8a090), s * 0.12, -0.06, 0.14, head); }
    M(BOX(0.07, 0.015, 0.01), BM(0x400808), 0, -0.08, 0.18, head);
    M(CYL(0.19, 0.2, 0.2, 12), hatM, 0, 0.17, 0, head); M(SPH(0.07, 8, 6), L(0xefe4d2), 0, 0.3, 0, head);
    const eg = p.eyeGlow = new T.Group(); head.add(eg); eg.visible = false;
    for (const s of [-1, 1]) M(SPH(0.034, 6, 4), BM(0x8fd8ff), s * 0.07, 0.02, 0.172, eg);
    return { g, p };
  },
  nickyHat() {
    const g = new T.Group();
    M(CYL(0.19, 0.2, 0.2, 12), new T.MeshLambertMaterial({ map: stripeTex('#e8f4ff', '#c4142b', 8) }), 0, 0, 0, g);
    M(SPH(0.07, 8, 6), L(0xeef6ff), 0, 0.13, 0, g);
    for (let i = 0; i < 5; i++) { const ic = M(CONE(0.02, 0.1, 4), L(0xe8f6ff, { transparent: true, opacity: 0.85 }), Math.cos(i) * 0.18, -0.1, Math.sin(i) * 0.18, g); ic.rotation.x = Math.PI; }
    return g;
  },
  frostking() {
    // Nicky, grown huge and frozen: the leader of the snowmen
    const k = MODELS.nicky(true); const g = new T.Group(); k.g.scale.setScalar(1.55); g.add(k.g);
    const p = k.p; p.eyeGlow.visible = true;
    const crown = new T.Group(); crown.position.y = 0.3; p.head.add(crown);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const c = M(CONE(0.04, rnd(0.18, 0.32), 5), L(0xcfeeff, { emissive: 0x204060, transparent: true, opacity: 0.9 }), Math.cos(a) * 0.16, 0.12, Math.sin(a) * 0.16, crown); c.rotation.z = -Math.cos(a) * 0.25; c.rotation.x = Math.sin(a) * 0.25; }
    for (let i = 0; i < 6; i++) { const ic = M(CONE(0.025, rnd(0.12, 0.25), 4), L(0xe8f6ff, { transparent: true, opacity: 0.85 }), rnd(-0.2, 0.2), 0.62, rnd(-0.2, 0.2), k.g); ic.rotation.x = Math.PI; }
    const jaw = M(new T.TorusGeometry(0.08, 0.018, 4, 10, Math.PI), BM(0x0a1a30), 0, -0.07, 0.17, p.head); jaw.rotation.z = Math.PI;
    for (let i = 0; i < 5; i++) M(CONE(0.012, 0.05, 4), BM(0xffffff), -0.06 + i * 0.03, -0.075, 0.185, p.head).rotation.x = Math.PI;
    const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(120,190,255,0.45)'), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); glow.scale.set(2.6, 3.2, 1); glow.position.y = 1.4; g.add(glow);
    return { g, p };
  },
  soldier() {
    const g = new T.Group(), p = {}, blue = L(0x1a2a6a), wht = L(0xe8e0d0), blk = L(0x0e0e0e), skin = L(0xf0d8c0), gold = L(0xc8a040);
    for (const s of [-1, 1]) { const leg = M(CYL(0.08, 0.08, 0.8, 8), wht, s * 0.12, 0.4, 0, g); p[s < 0 ? 'll' : 'lr'] = leg; M(BOX(0.16, 0.1, 0.25), blk, s * 0.12, 0.05, 0.04, g); }
    M(CYL(0.24, 0.26, 0.7, 12), blue, 0, 1.15, 0, g);
    const x1 = M(BOX(0.06, 0.8, 0.02), wht, 0, 1.15, 0.25, g); x1.rotation.z = 0.6; const x2 = M(BOX(0.06, 0.8, 0.02), wht, 0, 1.15, 0.25, g); x2.rotation.z = -0.6;
    const head = p.head = new T.Group(); head.position.set(0, 1.68, 0); g.add(head);
    M(CYL(0.15, 0.15, 0.32, 12), skin, 0, 0, 0, head);
    for (const s of [-1, 1]) { M(SPH(0.035, 6, 4), BM(0x000000), s * 0.06, 0.05, 0.14, head); M(SPH(0.04, 6, 4), L(0xd06060), s * 0.09, -0.05, 0.13, head); }
    M(BOX(0.08, 0.015, 0.01), BM(0x000000), 0, -0.07, 0.15, head);
    M(CYL(0.17, 0.16, 0.45, 12), blk, 0, 0.38, 0, head); M(CYL(0.155, 0.155, 0.04, 12), gold, 0, -0.12, 0, head);
    const drumT = new T.MeshLambertMaterial({ map: stripeTex('#e8dcc8', '#a8102a', 12, true) });
    const drum = M(CYL(0.24, 0.24, 0.26, 16), drumT, 0, 0.95, 0.32, g); drum.rotation.x = 0.3;
    M(CYL(0.245, 0.245, 0.02, 16), wht, 0, 1.08, 0.36, g).rotation.x = 0.3;
    for (const s of [-1, 1]) {
      const arm = new T.Group(); arm.position.set(s * 0.28, 1.4, 0.05); g.add(arm);
      const a = M(CYL(0.05, 0.05, 0.4, 6), blue, 0, -0.18, 0.1, arm); a.rotation.x = -0.6;
      const stick = M(CYL(0.012, 0.012, 0.35, 5), L(0xd8c8a0), -s * 0.05, -0.32, 0.3, arm); stick.rotation.z = s * 1.2;
      p[s < 0 ? 'al' : 'ar'] = arm;
    }
    return { g, p };
  },
};
function glowTex(color) {
  const { c, x } = cv(64, 64); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(c);
}


/* ================================================================ mini map
 Each room you walk into is drawn on the map (a fresh map every night). It shows walls, doors, wardrobes
 and batteries in rooms you've seen, never the monsters: just a red ping when you HEAR one.
 There is no map on the escape run. N: small / big / hidden. Settings: on, off,
 or on except in the True Love version (the default). */
let ROOM = null;
function buildRooms() {
  ROOM = HOUSE.map(row => row.split('').map(() => -1)); let id = 0;
  for (let r = 0; r < RUN_ROW; r++) for (let c = 0; c < COLS; c++) {
    if (ROOM[r][c] >= 0 || '#DX'.includes(HOUSE[r][c])) continue;
    const q = [[c, r]]; ROOM[r][c] = id;
    while (q.length) { const [x, y] = q.pop(); DIRS.forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy; if (ny >= 0 && ny < RUN_ROW && nx >= 0 && nx < COLS && ROOM[ny][nx] < 0 && !'#DX'.includes(HOUSE[ny][nx])) { ROOM[ny][nx] = id; q.push([nx, ny]); } }); }
    id++;
  }
}
const MAPW = { small: 5, big: 10 };
const mm = { size: 'small', t: 0, pings: [], seen: new Set() };
function mapOn() { const m = save.map || 'notl'; return m === 'on' || (m === 'notl' && !G.tl); }
function mapReset() { mm.seen = new Set(); mm.pings = []; }
function mapPing(x, z) { if (G.state === 'play') mm.pings.push({ x, z, t: 1.6 }); }
function mapCycle() { mm.size = mm.size === 'small' ? 'big' : mm.size === 'big' ? 'hidden' : 'small'; mm.t = 0; }
function mapLabel() { return { on: 'On', notl: 'On (off in True Love)', off: 'Off' }[save.map || 'notl']; }
function drawMap(dt) {
  const cv = $('minimap');
  if (!mapOn() || mm.size === 'hidden' || P.hidden || G.run) { cv.classList.add('hide'); return; }
  cv.classList.remove('hide');
  mm.pings.forEach(p => p.t -= dt); mm.pings = mm.pings.filter(p => p.t > 0);
  if (!ROOM) buildRooms();
  const pc = tc(P.x), pr = tc(P.z);
  if (pr < RUN_ROW && ROOM[pr] && ROOM[pr][pc] >= 0) mm.seen.add(ROOM[pr][pc]);
  mm.t -= dt; if (mm.t > 0) return; mm.t = 0.08;
  const k = MAPW[mm.size], r0 = 0, r1 = RUN_ROW - 1, c0 = 0, c1 = COLS - 1;
  // draw only the house rooms you've seen
  const show = (c, r) => {
    if (r >= RUN_ROW) return false;
    if (ROOM[r][c] >= 0) return mm.seen.has(ROOM[r][c]);
    return DIRS.concat([[1, 1], [1, -1], [-1, 1], [-1, -1]]).some(([dx, dy]) => { const y = r + dy, x = c + dx; return y >= 0 && y < RUN_ROW && x >= 0 && x < COLS && ROOM[y][x] >= 0 && mm.seen.has(ROOM[y][x]); });
  };
  const W = (c1 - c0 + 1) * k, H = (r1 - r0 + 1) * k;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const x = cv.getContext('2d'); x.clearRect(0, 0, W, H);
  const col = { '#': '#b9a99a', D: '#e0b040', X: '#e0b040', W: '#8a5a32', F: '#c4142b', T: '#3f7a3a', Y: '#3f7a3a', Z: '#fff2c0' };
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    if (!show(c, r)) continue;
    const ch = cellAt(c, r);
    x.fillStyle = col[ch] || (WALK(ch) ? 'rgba(70,40,48,.9)' : '#5a4038');
    x.fillRect((c - c0) * k, (r - r0) * k, k, k);
  }
  G.batteries.forEach(b => { const c = tc(b.x), r = tc(b.z); if (c >= c0 && c <= c1 && r >= r0 && r <= r1 && show(c, r)) { x.fillStyle = '#ffe14a'; x.beginPath(); x.arc((b.x / C - c0) * k, (b.z / C - r0) * k, k * 0.35, 0, 7); x.fill(); } });
  mm.pings.forEach(p => { const a = p.t / 1.6, px = (p.x / C - c0) * k, pz = (p.z / C - r0) * k; x.strokeStyle = `rgba(255,40,60,${a})`; x.lineWidth = 2; x.beginPath(); x.arc(px, pz, k * (0.5 + (1 - a) * 2.5), 0, 7); x.stroke(); x.fillStyle = `rgba(255,40,60,${a})`; x.beginPath(); x.arc(px, pz, k * 0.4, 0, 7); x.fill(); });
  // you: an arrow pointing the way you face
  const px = (P.x / C - c0) * k, pz = (P.z / C - r0) * k, fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), s = Math.max(4, k * 0.9);
  x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 1.5; x.beginPath();
  x.moveTo(px + fx * s, pz + fz * s); x.lineTo(px - fx * s * 0.6 + fz * s * 0.6, pz - fz * s * 0.6 - fx * s * 0.6); x.lineTo(px - fx * s * 0.6 - fz * s * 0.6, pz - fz * s * 0.6 + fx * s * 0.6); x.closePath(); x.fill(); x.stroke();
}

/* ================================================================ game state */
const P = { x: 0, z: 0, yaw: 0, pitch: 0, bob: 0, crouch: 0, stam: 100, stamWait: 0, bat: 100, light: true, hidden: null, breath: 100, moving: false, noise: 0, stepT: 0, speed: 0 };
let G = { state: 'title', night: 0, time: 0, hour: 0, monsters: [], batteries: [], watcher: null, escape: false, danger: 0, heartT: 0, music: null, msgT: 0, jump: null, stats: { deaths: 0 }, thrown: [], bursts: [], globeFreeze: 0 };
const keys = {};
let mon = new T.Group(); scene.add(mon);

function startNight(n, tl) {
  G.tl = !!tl;
  initAudio();
  if (G.jump) { camera.remove(G.jump.g); }
  camera.rotation.z = 0;
  G.night = n; G.time = 0; G.hour = 0; G.escape = false; G.danger = 0; G.jump = null; G.run = null;
  adaptReset();
  // reset front door
  grid = MAP.map(r => r.split(''));
  if (frontDoor) { frontDoor.rotation.y = 0; exitLight.intensity = 0; }
  // player
  const s = floorCells.find(([c, r]) => MAP[r][c] === 'S');
  P.x = wc(s[0]); P.z = wc(s[1]); P.yaw = 0; P.pitch = 0; P.stam = 100; P.bat = 100; P.light = true; P.hidden = null; P.breath = 100; P.crouch = 0;
  $('hideView').classList.add('hide'); $('breathWrap').classList.add('hide'); $('freeze').classList.add('hide');
  for (const k in keys) keys[k] = false;
  // clear old
  G.monsters.forEach(m => mon.remove(m.g)); G.monsters = [];
  G.batteries.forEach(b => scene.remove(b.g)); G.batteries = [];
  if (G.watcher) { scene.remove(G.watcher.g); G.watcher = null; }
  computeFlow(P.x, P.z);
  const def = NIGHTS[n];
  const used = new Set();
  // the True Love version brings extra company
  def.spawn.forEach(([type, count]) => { const extra = !G.tl ? 0 : type === 'petey' ? (n === 0 ? 1 : 0) : Math.min(4, Math.ceil(count / 2)); for (let i = 0; i < count + extra; i++) spawnMonster(type, used); });
  const nb = Math.max(2, (n === 6 ? 9 : n === 4 ? 7 : 5) - (G.tl ? 2 : 0));
  for (let i = 0; i < nb; i++) spawnBattery();
  // a harmless Petey watches from a fruit tree on the nights he isn't hunting
  if (!def.spawn.some(([t]) => t === 'petey')) {
    const ft = pick(fruitTrees), m = MODELS.petey(); m.g.scale.setScalar(0.42); m.g.position.set(ft.x + 0.3, 1.55, ft.z); scene.add(m.g);
    G.watcher = { g: m.g, p: m.p, x: ft.x, z: ft.z, t: 0 };
  }
  G.clockFrozen = false; G.kingRage = 0; G.blackout = 0; G.globeFreeze = 0; mapReset();
  (G.thrown || []).forEach(t => scene.remove(t.g)); (G.bursts || []).forEach(b => scene.remove(b.s)); G.thrown = []; G.bursts = []; $('tGlobe').classList.add('hide');
  G.diff = (1.08 + n * 0.012) * (G.tl ? 1.25 : 1); G.lightMul = G.tl ? 0.55 : 1; G.campX = P.x; G.campZ = P.z; G.campT = 0; G.campPulse = 0; G.campWarned = false;
  roomLights.forEach(o => { if (o.col) { const c = G.tl ? 0xff2a3a : o.col; o.l.color.setHex(c); o.cur = c; } });
  storyStart(n);
  G.music = def.spawn.some(([t]) => t === 'ballerina') ? { phase: 'play', t: rnd(12, 18), idx: 0, next: 0, heard: false } : null;
  setHud();
  showScreen(null);
  $('hud').classList.remove('hide');
  if (isTouch) $('touch').classList.remove('hide');
  G.state = 'play';
  if (AU.drone) AU.drone.gain.setTargetAtTime(0.06, AU.ctx.currentTime, 1);
  SFX.stinger();
  playVerse(0.07, 0.6);
  msg(`The ${ORD[n]} night of Xmas. Survive until 6 AM.`, 4);
  lockPointer();
}
function spawnMonster(type, used, opts = {}) {
  const def = opts.def || DEFS[type], mdl = MODELS[type]();
  const m = { type, def, g: mdl.g, p: mdl.p, x: 0, z: 0, y: 0, state: 'wander', t: rnd(0, 3), path: null, pi: 0, lost: 0, stunAcc: 0, stunT: 0, immune: 0, sndT: rnd(1, 4), seen: false, heading: rnd(0, 6.28), hopT: 0, alertT: 0, watch: 0, shut: 0, cool: 0, anim: rnd(0, 10), lastX: 0, lastZ: 0 };
  if (type === 'peeper') {
    // mount on a wall next to a floor cell, away from the start
    const walls = [];
    (opts.cells || floorCells).forEach(([c, r]) => { if ((!opts.cells && flowAt(c, r) < 4) || used.has(c + ',' + r) || grid[r][c] === 'D') return; DIRS.forEach(([dc, dr]) => { if (cellAt(c + dc, r + dr) === '#') walls.push([c, r, dc, dr]); }); });
    const [c, r, dc, dr] = pick(walls); used.add(c + ',' + r);
    m.x = wc(c) + dc * 1.46; m.z = wc(r) + dr * 1.46; m.y = rnd(1.3, 2.2); m.nx = -dc; m.nz = -dr;
    m.g.position.set(m.x, m.y, m.z); m.g.rotation.y = Math.atan2(m.nx, m.nz);
  } else {
    let cand;
    if (opts.cells) { cand = opts.cells.filter(([c, r]) => !used.has(c + ',' + r)); if (!cand.length) cand = opts.cells; }
    else if (type === 'petey' && G.monsters.every(o => o.type !== 'petey')) { const ft = pick(fruitTrees); cand = DIRS.map(([dc, dr]) => [ft.c + dc, ft.r + dr]).filter(([c, r]) => WALK(cellAt(c, r))); }
    if (!cand || !cand.length) cand = floorCells.filter(([c, r]) => flowAt(c, r) >= 9 && !used.has(c + ',' + r));
    if (!cand.length) cand = floorCells.filter(([c, r]) => flowAt(c, r) >= 6);
    const [c, r] = pick(cand); used.add(c + ',' + r);
    m.x = wc(c) + rnd(-0.5, 0.5); m.z = wc(r) + rnd(-0.5, 0.5);
    if (type === 'ghost') m.y = 0.15;
    m.g.position.set(m.x, m.y, m.z);
  }
  m.idx = G.monsters.filter(o => o.type === type).length;
  mon.add(m.g); G.monsters.push(m);
  return m;
}
function spawnBattery(zone) {
  const free = ([c, r]) => !G.batteries.some(b => b.c === c && b.r === r);
  let far;
  if (zone) far = zoneCells[zone].filter(free);
  else if (G.run) far = runCells.filter(([c, r]) => zoneOf(c, r) > G.run.zone && free([c, r]));
  else far = floorCells.filter(([c, r]) => flowAt(c, r) >= 3 && grid[r][c] !== 'D' && free([c, r]));
  if (!far.length) return;
  const [c, r] = pick(far);
  const g = new T.Group();
  const body = M(CYL(0.07, 0.07, 0.28, 10), L(0x1a1a1a), 0, 0, 0, g); body.rotation.z = Math.PI / 2;
  M(CYL(0.071, 0.071, 0.1, 10), L(0xc8a040), 0.09, 0, 0, g).rotation.z = Math.PI / 2;
  M(CYL(0.025, 0.025, 0.04, 8), L(0xc0c0c0), 0.16, 0, 0, g).rotation.z = Math.PI / 2;
  const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(120,255,170,0.7)'), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); glow.scale.set(0.9, 0.9, 1); g.add(glow);
  const x = wc(c) + rnd(-0.8, 0.8), z = wc(r) + rnd(-0.8, 0.8);
  g.position.set(x, 0.3, z); scene.add(g);
  G.batteries.push({ g, c, r, x, z, t: rnd(0, 6) });
}

/* ================================================================ the house learns how you play
 Every trick you lean on (the flashlight, staring the statues down, hiding, sprinting, sneaking, freezing
 for the music box) fills a meter. As a meter fills, the creatures change how they attack to beat it.
 The meters carry over between nights, so the house remembers. */
const HABITS = ['light', 'stare', 'hide', 'sprint', 'sneak', 'freeze'];
const HABIT_NOTES = {
  light: ['The creatures are getting used to your flashlight...', 'They have learned to dodge your light!'],
  stare: ['The house does not like being stared at...', 'Stare all you want. The house knows how to make you blink.'],
  hide: ['They are starting to check the wardrobes...', 'They know where you hide. Don\'t let them see you climb in!'],
  sprint: ['They are learning to cut you off...', 'They lunge the moment you get close!'],
  sneak: ['The hens are listening harder...', 'Even your quietest footsteps give you away now.'],
  freeze: ['The music box is getting impatient...', 'You can never tell when the music will stop now!'],
};
function adaptReset() {
  const base = save.habits || {};
  G.adapt = { base, staring: false, said: {} };
  HABITS.forEach(k => { G.adapt[k] = 0; });
  G.blinkCd = 0; G.lightGlitch = 0;
}
// how well the house has learned a habit, 0..1
function lvl(k) {
  const A = G.adapt; if (!A) return 0;
  return clamp((A.base[k] || 0) * 0.5 + A[k] + (G.tl ? 0.15 : 0), 0, 1);
}
function adaptAdd(k, amt) {
  const A = G.adapt; if (!A) return;
  const before = lvl(k); A[k] = Math.min(1, A[k] + amt); const after = lvl(k);
  [0.35, 0.7].forEach((t, i) => { if (before < t && after >= t && !A.said[k + i]) { A.said[k + i] = true; say([{ text: HABIT_NOTES[k][i], dur: 3.5, who: '🏚️ The house', italic: true }]); flashRed(0.15); SFX.whisper(); } });
}
function adaptTick(dt) {
  const A = G.adapt; if (!A) return;
  if (A.staring) adaptAdd('stare', dt / 40); A.staring = false;
  G.blinkCd = Math.max(0, (G.blinkCd || 0) - dt); G.lightGlitch = Math.max(0, (G.lightGlitch || 0) - dt);
}
// remember tonight's habits for next time
function commitHabits() {
  const A = G.adapt; if (!A || A.committed) return; A.committed = true;
  save.habits = save.habits || {};
  HABITS.forEach(k => { save.habits[k] = +clamp((save.habits[k] || 0) * 0.5 + A[k] * 0.6, 0, 1).toFixed(3); });
  writeSave();
}
// stared at too long: the lights blink (dolls) or your flashlight sputters (snowmen)
function stareTrick(m, kind) {
  const L = lvl('stare');
  if (G.blinkCd > 0 || m.stared < 7.5 - 5 * L) return;
  m.stared = 0; G.blinkCd = rnd(6, 9) - 3 * L;
  if (kind === 'blink') { G.blackout = Math.max(G.blackout || 0, 0.35 + 0.4 * L); sfxFor(m, 'giggle'); if (!G.adapt.said.blink) { G.adapt.said.blink = true; msg('The lights blink... and the dolls move.', 3); } }
  else { G.lightGlitch = 0.4 + 0.45 * L; if (!G.adapt.said.glitch) { G.adapt.said.glitch = true; msg('Your flashlight sputters!', 2.5); } }
}
// sidestep across the flashlight beam instead of walking into it
function dodge(m, sp, dt) {
  const dx = P.x - m.x, dz = P.z - m.z, d = Math.hypot(dx, dz) || 1;
  m.dodgeT = (m.dodgeT || 0) - dt;
  if (m.dodgeT <= 0 || !m.dodgeDir) { m.dodgeT = rnd(0.5, 1.0); m.dodgeDir = Math.random() < 0.5 ? -1 : 1; }
  const ox = m.x, oz = m.z;
  moveBody(m, -dz / d * m.dodgeDir * sp * dt, dx / d * m.dodgeDir * sp * dt, 0.3);
  if (Math.hypot(m.x - ox, m.z - oz) < sp * dt * 0.3) m.dodgeDir *= -1;
}
// circle around and come at you from behind instead of straight down your flashlight
function flankMove(m, speed, dt) {
  const dist = Math.hypot(P.x - m.x, P.z - m.z);
  if (dist < 4.5 || P.hidden) { stepFlow(m, speed, dt); return; }
  m.navT = (m.navT || 0) - dt;
  if (m.navT <= 0 || !m.path) {
    m.navT = 0.8; m.flankSide = m.flankSide || (Math.random() < 0.5 ? -1 : 1);
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    let c = tc(P.x - fx * 4 - fz * m.flankSide * 2.5), r = tc(P.z - fz * 4 + fx * m.flankSide * 2.5);
    if (!WALK(cellAt(c, r))) { c = tc(P.x - fx * 3); r = tc(P.z - fz * 3); }
    if (!WALK(cellAt(c, r))) { c = tc(P.x); r = tc(P.z); }
    const [c0, r0] = navCell(m); m.path = pathTo(c0, r0, c, r); m.pi = 0;
  }
  if (!m.path || followPath(m, speed, dt)) { m.path = null; stepFlow(m, speed, dt); }
}
// a creature that saw you climb into a wardrobe waits outside it, and later learns to open it
function startGuard(m) {
  const h = P.hidden; m.state = 'guard'; m.guardT = 5 + 9 * lvl('hide'); m.gx = h.fx; m.gz = h.fz; m.atDoor = 0; m.rattle = 0; m.path = null;
  msg(`${m.def.who} saw you hide...`, 2.5);
}
function guardWardrobe(m, dt) {
  if (!P.hidden) { m.state = 'chase'; m.lost = 0; m.path = null; return; }
  m.guardT -= dt;
  if (Math.hypot(m.gx - m.x, m.gz - m.z) > 0.7) {
    if (!m.path) { const [c0, r0] = navCell(m); m.path = pathTo(c0, r0, tc(m.gx), tc(m.gz)); m.pi = 0; }
    if (!m.path || followPath(m, m.def.wander * 1.4, dt)) { m.path = null; stepToward(m, m.gx, m.gz, m.def.wander * 1.4, dt); }
  } else {
    m.atDoor += dt; face(m, P.hidden.cx - m.x, P.hidden.cz - m.z, dt, 5);
    m.rattle -= dt; if (m.rattle <= 0) { m.rattle = rnd(1.1, 1.8); SFX.creak(); flashRed(0.12); }
    if (lvl('hide') > 0.6 && m.atDoor > 3.2) { // it yanks the door open
      unhide(); msg(`${m.def.who} tore the wardrobe open!`, 2.5); m.state = 'chase'; m.lost = 0;
      if (!cheat.god && G.state === 'play') jumpscare(m);
      return;
    }
  }
  if (m.guardT <= 0) { m.state = 'wander'; m.path = null; }
}

/* ================================================================ perception */
const _v = new T.Vector3();
function onScreen(m, yOff = 1.0) {
  _v.set(m.x, (m.y || 0) + yOff, m.z).project(camera);
  if (_v.z > 1 || Math.abs(_v.x) > 1.05 || Math.abs(_v.y) > 1.1) return false;
  return los(P.x, P.z, m.x, m.z);
}
function inBeam(m, yOff = 1.0) {
  if (!P.light || P.bat <= 0 || P.hidden || G.blackout > 0 || G.lightGlitch > 0) return false;
  const dx = m.x - P.x, dz = m.z - P.z, dy = (m.y || 0) + yOff - camera.position.y, d = Math.hypot(dx, dz);
  if (d > 17) return false;
  const fx = -Math.sin(P.yaw) * Math.cos(P.pitch), fy = Math.sin(P.pitch), fz = -Math.cos(P.yaw) * Math.cos(P.pitch);
  const dd = Math.hypot(dx, dy, dz) || 1;
  if ((dx * fx + dy * fy + dz * fz) / dd < Math.cos(0.42)) return false;
  return los(P.x, P.z, m.x, m.z);
}
function canSee(m) {
  if (P.hidden) return false;
  const d = Math.hypot(P.x - m.x, P.z - m.z);
  let range = m.def.sight || 12;
  if (P.light && P.bat > 0) range *= 1.25; else if (P.crouch > 0.5) range *= 0.55;
  if (d > range) return false;
  if (d < 1.6) return true;
  return los(m.x, m.z, P.x, P.z);
}

/* ================================================================ monster movement */
function face(m, dx, dz, dt, rate = 8) {
  const target = Math.atan2(dx, dz);
  let diff = target - m.heading; while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
  m.heading += diff * Math.min(1, dt * rate);
}
function stepToward(m, tx, tz, speed, dt, phase = false) {
  const dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz);
  if (d < 0.01) return true;
  const s = Math.min(d, speed * dt);
  if (phase) { m.x += dx / d * s; m.z += dz / d * s; }
  else moveBody(m, dx / d * s, dz / d * s, 0.3);
  face(m, dx, dz, dt);
  return d < 0.2;
}
function stepFlow(m, speed, dt, away = false) {
  const d = Math.hypot(P.x - m.x, P.z - m.z);
  if (!away && d < C * 1.2 && los(m.x, m.z, P.x, P.z)) { stepToward(m, P.x, P.z, speed, dt); return; }
  const c = tc(m.x), r = tc(m.z), here = flowAt(c, r);
  let best = null, bv = away ? -1 : (here < 0 ? 9999 : here);
  DIRS.forEach(([dc, dr]) => {
    const v = flowAt(c + dc, r + dr); if (v < 0) return;
    if (away ? v > bv : v < bv) { bv = v; best = [c + dc, r + dr]; }
  });
  if (!best) { // already in the player's cell or stuck: head for the cell centre / the player
    if (away) return;
    stepToward(m, P.x, P.z, speed, dt); return;
  }
  stepToward(m, wc(best[0]), wc(best[1]), speed, dt);
}
function newWander(m, targetCell) {
  let tgt = targetCell;
  if (!tgt) {
    // hunters drift toward wherever you are: Petey most of all
    const prowl = m.type === 'petey' ? 0.5 : m.def.kind === 'chaser' || m.def.kind === 'hearer' ? 0.25 : 0;
    if (Math.random() < prowl && !P.hidden) tgt = nearPlayerCell(m.type === 'petey' ? 2 : 4);
    if (!tgt && m.type === 'petey' && !m.zone && Math.random() < 0.6) { const ft = pick(fruitTrees); tgt = DIRS.map(([dc, dr]) => [ft.c + dc, ft.r + dr]).find(([c, r]) => WALK(cellAt(c, r))); }
    if (!tgt) tgt = pick(m.zone ? zoneCells[m.zone] : walkCells());
  }
  const [c0, r0] = navCell(m);
  m.path = pathTo(c0, r0, tgt[0], tgt[1]); m.pi = 0;
}
const walkCells = () => G.run ? runCells : floorCells;
// the walkable cell a monster is in (or the nearest one, if it is standing beside furniture)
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
// a random walkable cell within a few steps of the player
function nearPlayerCell(rad = 3) {
  const pc = tc(P.x), pr = tc(P.z);
  const opts = walkCells().filter(([c, r]) => Math.abs(c - pc) <= rad && Math.abs(r - pr) <= rad);
  return opts.length ? pick(opts) : null;
}
function followPath(m, speed, dt) {
  if (!m.path) { newWander(m); if (!m.path) { m.path = null; return true; } }
  if (m.pi >= m.path.length) return true;
  const [c, r] = m.path[m.pi];
  if (stepToward(m, wc(c), wc(r), speed, dt)) m.pi++;
  return m.pi >= m.path.length;
}
function sfxFor(m, name, extra) { const s = spatial(m.x, m.z); if (s) { SFX[name](s, extra); mapPing(m.x, m.z); } }

function updateMonster(m, dt) {
  if (m.dormant) { m.g.position.set(m.x, m.y, m.z); return; }
  const iced = G.globeFreeze > 0 && (m.type === 'snowman' || m.type === 'frostking');
  if (iced || m.ice) {
    if (!m.ice) { m.ice = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(150,210,255,0.7)'), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); m.ice.scale.set(2.4, 3.2, 1); m.ice.position.y = 1.1; m.g.add(m.ice); }
    m.ice.visible = iced;
  }
  if (iced) { m.g.position.set(m.x, m.y, m.z); m.path = null; return; }
  if (m.wait > 0) { m.wait -= dt; face(m, P.x - m.x, P.z - m.z, dt, 3); animate(m, dt); return; }
  const def = m.def, kind = def.kind, dist = Math.hypot(P.x - m.x, P.z - m.z);
  const boost = (G.escape ? 1.15 : 1) * (G.diff || 1);
  m.anim += dt;
  // watchdog: a wandering monster that hasn't moved for 3 s picks a fresh route
  if (kind !== 'peeper' && kind !== 'phaser' && m.state === 'wander') {
    if (Math.hypot(m.x - m.lastX, m.z - m.lastZ) < 0.002) { m.still = (m.still || 0) + dt; if (m.still > 3) { m.still = 0; m.path = null; newWander(m, pick(m.zone ? zoneCells[m.zone] : walkCells())); } }
    else m.still = 0;
  }
  m.lastX = m.x; m.lastZ = m.z;
  m.sndT -= dt; m.immune = Math.max(0, m.immune - dt);
  let canCatch = true;

  if (kind === 'chaser') {
    const aL = lvl('light');
    m.lungeT = Math.max(0, (m.lungeT || 0) - dt); m.lungeCd = Math.max(0, (m.lungeCd || 0) - dt);
    if (m.state === 'stun') {
      m.stunT -= dt; stepFlow(m, 2.6, dt, true);
      if (m.stunT <= 0) { m.state = 'wander'; m.immune = def.hop ? Math.min(4, 2.5 + 3 * aL) : 2.5 + 3 * aL; m.path = null; m.lost = 0; }
      canCatch = false;
    } else if (m.state === 'guard') {
      guardWardrobe(m, dt); canCatch = false;
    } else {
      // flashlight stun: the more you use it, the longer it takes and the shorter it lasts
      if (def.stun && !m.immune && inBeam(m, 1.0) && dist < 12) {
        m.stunAcc += dt;
        if (aL > 0.3 && m.state === 'chase') dodge(m, def.chase * boost * (0.55 + 0.6 * aL), dt);
        if (m.stunAcc > 0.75 + (def.hop ? 0.55 : 1.1) * aL) { adaptAdd('light', 0.17); m.state = 'stun'; m.stunT = def.hop ? Math.max(2.2, 3.2 * (1 - 0.5 * aL)) : 3.2 * (1 - 0.5 * aL); m.stunAcc = 0; if (m.type === 'petey') sfxFor(m, 'squawk'); else sfxFor(m, 'jingle'); msg(m.type === 'petey' ? 'Petey flinches from the light!' : 'The elf tumbles away from the light!', 1.6); }
      } else m.stunAcc = Math.max(0, m.stunAcc - dt);
      if (m.state === 'stun') { canCatch = false; } else {
      const sees = canSee(m);
      if (m.state !== 'hunt' && sees) { if (m.state !== 'chase') { m.state = 'chase'; alertSound(m); if (m.type === 'soldier') rally(m); } m.lost = 0; }
      if (m.state === 'chase') {
        if (!sees) m.lost += dt;
        if (P.hidden && m.lost < 1.2 && dist < 10 && lvl('hide') > 0.25) startGuard(m);
        else if (P.hidden || m.lost > def.lose) { m.state = 'wander'; m.path = null; newWander(m, [tc(P.hidden ? P.hidden.fx : P.x), tc(P.hidden ? P.hidden.fz : P.z)]); }
        else {
          // the lunge: a sudden burst when it gets close
          // the fast chasers your light can't stop (the Snow King, nutcrackers, soldiers) get short lunges
          const king = m.type === 'frostking', short = king || m.type === 'nutcracker' || m.type === 'soldier';
          if (!def.hop && !m.lungeCd && dist < 4.5 && dist > 1.3 && sees) { m.lungeT = short ? 0.25 + 0.1 * lvl('sprint') : 0.45 + 0.2 * lvl('sprint'); m.lungeCd = rnd(3.5, 5.5) - 1.8 * lvl('sprint'); alertSound(m); }
          let sp = def.chase * boost * (m.lungeT > 0 ? (short ? 1.35 : 1.7) : 1);
          // the Snow King can't be stunned, but your light slows him (less, the more you lean on it)
          if (king && !P.hidden && inBeam(m, 1.0) && dist < 12) { sp *= 0.6 + 0.2 * aL; m.slowed = true; } else m.slowed = false;
          if (m.lungeT > 0) sp = Math.min(sp, 5.2); // a lunge never outruns your sprint
          hopMove(m, sp, dt, () => stepFlow(m, sp * (def.hop ? 1.7 : 1), dt));
        }
      } else if (m.state === 'hunt') {
        m.alertT -= dt;
        if (P.hidden || m.alertT <= 0) { m.state = sees ? 'chase' : 'wander'; m.path = null; }
        else stepFlow(m, def.dancer ? Math.min(def.hunt * boost, 5.2) : (def.hunt || def.chase * 1.15) * boost, dt); // ballerinas never outrun your sprint
      } else {
        hopMove(m, def.wander, dt, () => { if (followPath(m, def.wander * (def.hop ? 1.7 : 1), dt)) newWander(m); });
      }
      }
    }
    if (m.sndT <= 0) {
      m.sndT = m.state === 'chase' || m.state === 'hunt' ? rnd(1.2, 2.2) : rnd(3, 6);
      if (m.type === 'frostking' && m.state === 'chase') G.kingRage = 1.5;
      ({ frostking: () => sfxFor(m, 'crunch'), petey: () => sfxFor(m, 'chirp'), nutcracker: () => sfxFor(m, 'snap'), elf: () => sfxFor(m, 'jingle'), ballerina: () => {}, soldier: () => {} })[m.type]?.();
    }
  } else if (kind === 'statueView') {
    const watched = !P.hidden && !(G.blackout > 0) && onScreen(m, 1.0);
    if (watched) { canCatch = false; if (!m.seen && dist < 9) { sfxFor(m, 'giggle'); } m.seen = true; if (G.adapt) G.adapt.staring = true; m.stared = (m.stared || 0) + dt; stareTrick(m, 'blink'); }
    else {
      m.seen = false; m.stared = 0;
      if (P.hidden) { if (followPath(m, def.speed * 0.6, dt)) newWander(m); }
      else flankMove(m, def.speed * boost * (G.blackout > 0 ? 1.7 : 1), dt);
    }
  } else if (kind === 'statueBeam') {
    const lit = inBeam(m, 1.2), aS = lvl('stare');
    if (lit) {
      canCatch = false; m.seen = true; if (G.adapt) G.adapt.staring = true;
      m.stared = (m.stared || 0) + dt; stareTrick(m, 'glitch');
      if (aS > 0.25 && dist > 1.6) stepFlow(m, def.speed * boost * 0.4 * aS, dt); // they creep, even in the light
    } else {
      if (m.seen && dist < 10) sfxFor(m, 'crunch'); m.seen = false; m.stared = 0;
      const sp = def.speed * boost * (G.kingRage > 0 ? 1.4 : 1);
      if (P.hidden) { if (followPath(m, def.speed * 0.6, dt)) newWander(m); }
      else { if (aS > 0.3) flankMove(m, sp, dt); else stepFlow(m, sp, dt); if (m.sndT <= 0) { m.sndT = rnd(0.6, 1.4); sfxFor(m, 'crunch'); } }
    }
  } else if (kind === 'hearer') {
    const heard = P.noise * (P.crouch > 0.5 ? 1 + 1.6 * lvl('sneak') : 1);
    if (!P.hidden && heard > 0 && dist < heard) {
      if (m.state !== 'hunt') sfxFor(m, 'bawk');
      m.state = 'hunt'; m.tx = P.x; m.tz = P.z; m.alertT = 4;
      { const [c0, r0] = navCell(m); m.path = pathTo(c0, r0, tc(P.x), tc(P.z)); m.pi = 0; }
    }
    if (!P.hidden && dist < 1.8) { stepToward(m, P.x, P.z, def.hunt * 0.7, dt); }
    else if (m.state === 'hunt') {
      m.alertT -= dt;
      const done = followPath(m, def.hunt * boost, dt);
      if (done || m.alertT <= 0) { m.state = 'wander'; m.path = null; }
    } else if (followPath(m, def.wander, dt)) newWander(m);
    if (m.sndT <= 0) { m.sndT = rnd(2, 4.5); sfxFor(m, 'cluck'); }
  } else if (kind === 'stalker') {
    const nk = nickyTarget(m);
    if (nk) { // night 4: the carolers want Nicky
      m.navT = (m.navT || 0) - dt;
      if (m.navT <= 0 || !m.path) { m.navT = 0.5; const [c0, r0] = navCell(m), [c1, r1] = navCell(nk); m.path = pathTo(c0, r0, c1, r1); m.pi = 0; }
      if (Math.hypot(nk.x - m.x, nk.z - m.z) < C * 1.1 && los(m.x, m.z, nk.x, nk.z)) stepToward(m, nk.x, nk.z, def.speed * boost, dt);
      else if (followPath(m, def.speed * boost, dt)) m.path = null;
    }
    else if (P.hidden) { if (followPath(m, def.speed, dt)) newWander(m); }
    else if (dist > 4) { // they spread out and close in from every side
      m.navT = (m.navT || 0) - dt;
      if (m.navT <= 0 || !m.path) {
        m.navT = 1; const a = (m.idx || 0) * 2.4 + G.time * 0.05;
        let c = tc(P.x + Math.cos(a) * 3.2), r = tc(P.z + Math.sin(a) * 3.2); if (!WALK(cellAt(c, r))) { c = tc(P.x); r = tc(P.z); }
        const [c0, r0] = navCell(m); m.path = pathTo(c0, r0, c, r); m.pi = 0;
      }
      if (!m.path || followPath(m, def.speed * boost, dt)) { m.path = null; stepFlow(m, def.speed * boost, dt); }
    }
    else stepFlow(m, def.speed * boost, dt);
  } else if (kind === 'lightfear') {
    const aL = lvl('light');
    if (!m.immune && m.state !== 'flee' && inBeam(m, 0.5)) { sfxFor(m, 'chuckle'); m.state = 'flee'; m.alertT = 1.6 * (1 - 0.55 * aL); adaptAdd('light', 0.08); }
    if (m.state === 'flee') { m.alertT -= dt; stepFlow(m, 3.0, dt, true); canCatch = false; if (m.alertT <= 0) { m.state = 'wander'; m.immune = 2.6 * aL; } }
    else if (P.hidden) { if (followPath(m, def.speed, dt)) newWander(m); }
    else { const sp = (P.light && P.bat > 0 ? def.speed : def.dark) * boost; if (aL > 0.3) flankMove(m, sp, dt); else stepFlow(m, sp, dt); }
    if (m.sndT <= 0) { m.sndT = rnd(4, 8); if (dist < 12) sfxFor(m, 'chuckle'); }
  } else if (kind === 'phaser') {
    m.blinkT = (m.blinkT === undefined ? rnd(10, 18) : m.blinkT) - dt;
    if (m.blinkT <= 0 && !P.hidden && dist > 6 && !onScreen(m)) {
      // pick a spot 6-9 steps away, ahead of you if you've been running
      const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), ahead = lvl('sprint') > 0.3;
      const opts = walkCells().filter(([c, r]) => { const d = Math.hypot(wc(c) - P.x, wc(r) - P.z); return d > 6 && d < 9.5; });
      if (opts.length) {
        const best = ahead ? opts.reduce((b, o) => (wc(o[0]) - P.x) * fx + (wc(o[1]) - P.z) * fz > (wc(b[0]) - P.x) * fx + (wc(b[1]) - P.z) * fz ? o : b) : pick(opts);
        m.x = wc(best[0]) + rnd(-0.6, 0.6); m.z = wc(best[1]) + rnd(-0.6, 0.6); sfxFor(m, 'whisper');
      }
      m.blinkT = rnd(12, 20) - 6 * lvl('sprint');
    }
    if (P.hidden) { m.heading += rnd(-1, 1) * dt; m.x += Math.sin(m.heading) * 0.6 * dt; m.z += Math.cos(m.heading) * 0.6 * dt; m.x = clamp(m.x, C, (COLS - 1) * C); m.z = clamp(m.z, C, (ROWS - 1) * C); }
    else stepToward(m, P.x, P.z, def.speed * boost, dt, true);
    m.y = 0.15 + Math.sin(m.anim * 1.5) * 0.12;
  } else if (kind === 'peeper') {
    canCatch = false;
    m.cool = Math.max(0, m.cool - dt); m.shut = Math.max(0, m.shut - dt);
    if (m.shut <= 0 && inBeam(m, 0)) { m.stunAcc += dt; if (m.stunAcc > 0.6 + 0.8 * lvl('light')) { m.shut = 12 * (1 - 0.33 * lvl('light')); m.stunAcc = 0; m.watch = 0; adaptAdd('light', 0.08); } } else m.stunAcc = 0;
    const dx = P.x - m.x, dz = P.z - m.z, dd = Math.hypot(dx, dz);
    const sees = m.shut <= 0 && !P.hidden && dd < 11 && (dx * m.nx + dz * m.nz) / (dd || 1) > 0.15 && los(m.x + m.nx * 0.4, m.z + m.nz * 0.4, P.x, P.z);
    if (sees && m.cool <= 0) {
      m.watch += dt * (P.crouch > 0.5 && !(P.light && P.bat > 0) ? 0.35 : 1);
      if (m.watch > 1.0) {
        m.watch = 0; m.cool = 9;
        sfxFor(m, 'shriek'); msg('A PEEPER SCREAMS! Petey is coming!', 2.5); flashRed(0.25);
        G.monsters.forEach(o => { if (o.type === 'petey' && o.state !== 'stun') { o.state = 'hunt'; o.alertT = 7; } });
      }
    } else m.watch = Math.max(0, m.watch - dt * 0.5);
  }

  // music-box ballerinas
  if (def.dancer && G.music && G.music.phase === 'silence' && G.music.heardNow && m.state !== 'stun' && dist < 15) { m.state = 'hunt'; m.alertT = 6; }

  // separation between monsters
  if (kind !== 'peeper') for (const o of G.monsters) {
    if (o === m || o.def.kind === 'peeper') continue;
    const sx = m.x - o.x, sz = m.z - o.z, sd = Math.hypot(sx, sz);
    if (sd > 0 && sd < 0.7) { const push = (0.7 - sd) * 0.5; if (kind === 'phaser') { m.x += sx / sd * push; m.z += sz / sd * push; } else moveBody(m, sx / sd * push, sz / sd * push, 0.3); }
  }

  // catch
  if (canCatch && !P.hidden && !cheat.god && kind !== 'peeper' && dist < def.reach && G.state === 'play') jumpscare(m);

  // danger meter (for heartbeat + red edges)
  const hunting = kind === 'stalker' || kind === 'phaser' || kind === 'statueView' || kind === 'statueBeam' || kind === 'lightfear' || m.state === 'chase' || m.state === 'hunt';
  if (hunting && kind !== 'peeper') G.danger = Math.max(G.danger, clamp(1 - dist / 12, 0, 1));
  animate(m, dt);
}
// a tin soldier that spots you drums for the rest of the troop
function rally(m) {
  G.monsters.forEach(o => { if (o !== m && o.type === 'soldier' && !o.dormant && o.state === 'wander' && Math.hypot(o.x - m.x, o.z - m.z) < 15) { o.state = 'hunt'; o.alertT = 5; o.path = null; } });
}
function hopMove(m, speed, dt, mover) {
  if (!m.def.hop) { mover(); return; }
  m.hopT += dt;
  const cyc = m.hopT % 0.8;
  if (cyc < 0.45) { mover(); m.y = Math.sin(cyc / 0.45 * Math.PI) * 0.5; }
  else m.y = 0;
}
function alertSound(m) {
  if (m.type === 'petey') sfxFor(m, 'squawk');
  else if (m.type === 'nutcracker') sfxFor(m, 'snap');
  else if (m.type === 'elf') sfxFor(m, 'jingle');
  else if (m.type === 'soldier') sfxFor(m, 'drum', true);
}

/* ---------- per-type animation */
function animate(m, dt) {
  const g = m.g, p = m.p, t = m.anim, moved = Math.hypot(m.x - m.lastX, m.z - m.lastZ) / Math.max(dt, 1e-4), mv = moved > 0.2;
  if (m.type !== 'peeper') { g.position.set(m.x, m.y, m.z); g.rotation.y = m.heading; }
  const toP = Math.atan2(P.x - m.x, P.z - m.z) - m.heading;
  switch (m.type) {
    case 'petey': {
      const fast = m.state === 'chase' || m.state === 'hunt';
      const f = fast ? Math.sin(t * 18) * 0.6 : Math.sin(t * 3) * 0.08;
      p.wl.rotation.z = -0.2 - f; p.wr.rotation.z = 0.2 + f;
      p.head.rotation.y = clamp(Math.sin(t * 0.7) * 0.4 + (m.state === 'wander' ? 0 : 0), -1, 1);
      p.head.rotation.z = Math.sin(t * 1.3) * 0.3; // the creepy head tilt
      p.head.position.y = 2.05 + (mv ? Math.abs(Math.sin(t * 9)) * 0.06 : 0);
      if (mv) { p.ll.rotation.x = Math.sin(t * 10) * 0.5; p.lr.rotation.x = -Math.sin(t * 10) * 0.5; }
      if (m.state === 'stun') { p.head.rotation.x = 0.5; g.rotation.y += Math.sin(t * 30) * 0.05; p.wl.rotation.x = p.wr.rotation.x = -1.4; p.wl.rotation.z = -0.9; p.wr.rotation.z = 0.9; }
      else { p.head.rotation.x = 0; p.wl.rotation.x = p.wr.rotation.x = 0; }
      break;
    }
    case 'doll': {
      // frozen dolls hold a pose; when unseen they twitch towards you
      if (!m.seen) { g.position.y = Math.abs(Math.sin(t * 9)) * 0.05; p.head.rotation.z = Math.sin(t * 7) * 0.15; }
      p.head.rotation.y = clamp(toP, -1.2, 1.2) * 0.9;
      break;
    }
    case 'hen': {
      if (mv) { p.ll.rotation.x = Math.sin(t * 14) * 0.6; p.lr.rotation.x = -Math.sin(t * 14) * 0.6; p.head.position.z = 0.35 + Math.sin(t * 14) * 0.06; }
      const fl = m.state === 'hunt' ? Math.sin(t * 25) * 0.4 : 0; p.wl.rotation.z = fl; p.wr.rotation.z = -fl;
      p.head.rotation.y = Math.sin(t * 2.3) * 0.5;
      break;
    }
    case 'caroler': {
      p.mouth.scale.y = 1.3 + Math.sin(t * 3) * 0.4;
      p.head.rotation.z = Math.sin(t * 0.8) * 0.25;
      g.position.y = mv ? Math.abs(Math.sin(t * 4)) * 0.04 : 0;
      g.rotation.z = Math.sin(t * 2) * 0.05;
      break;
    }
    case 'grin': {
      p.face.position.y = 1.55 + Math.sin(t * 1.7) * 0.12;
      g.rotation.y = Math.atan2(P.x - m.x, P.z - m.z);
      p.face.rotation.z = Math.sin(t * 0.9) * 0.25;
      break;
    }
    case 'ghost': {
      p.sheet.rotation.y = Math.sin(t * 1.3) * 0.2; p.sheet.scale.x = 1 + Math.sin(t * 2.4) * 0.05;
      g.rotation.y = Math.atan2(P.x - m.x, P.z - m.z);
      break;
    }
    case 'frostking': {
      const sw = mv ? Math.sin(t * (m.state === 'chase' ? 11 : 6)) * 0.6 : 0;
      p.ll.rotation.x = sw; p.lr.rotation.x = -sw; p.al.rotation.x = -1.2 + Math.sin(t * 3) * 0.2; p.ar.rotation.x = -1.2 - Math.sin(t * 3) * 0.2;
      p.head.rotation.z = Math.sin(t * 1.1) * 0.25;
      break;
    }
    case 'snowman': {
      if (!m.seen && mv) { g.rotation.z = Math.sin(t * 8) * 0.06; p.head.rotation.y = clamp(toP, -1, 1); }
      break;
    }
    case 'nutcracker': {
      const fast = m.state === 'chase';
      const sp = fast ? 14 : 7;
      if (mv) { p.ll.rotation.x = Math.sin(t * sp) * 0.5; p.lr.rotation.x = -Math.sin(t * sp) * 0.5; p.al.rotation.x = -Math.sin(t * sp) * 0.4; p.ar.rotation.x = Math.sin(t * sp) * 0.4; }
      p.jaw.position.y = -0.08 - (fast ? Math.abs(Math.sin(t * 12)) * 0.12 : Math.abs(Math.sin(t * 2)) * 0.03);
      break;
    }
    case 'ballerina': {
      const frozen = G.music && G.music.phase === 'silence';
      if (!frozen) p.spin.rotation.y += dt * (m.state === 'hunt' ? 14 : m.state === 'chase' ? 7 : 3);
      p.tutu.rotation.y += dt;
      break;
    }
    case 'elf': {
      p.al.rotation.z = -0.7 + Math.sin(t * 12) * 0.4; p.ar.rotation.z = 0.7 - Math.sin(t * 12) * 0.4;
      p.head.rotation.y = clamp(toP, -1, 1); p.head.rotation.z = Math.sin(t * 5) * 0.2;
      break;
    }
    case 'peeper': {
      const open = m.shut > 0 ? 0 : (m.watch > 0 ? 1 : 0.65);
      p.eye.scale.y += ((m.shut > 0 ? 0.06 : open) - p.eye.scale.y) * Math.min(1, dt * 10);
      p.ring.scale.set(1, 0.7 + p.eye.scale.y * 0.3, 1);
      // eye tracks the player
      const lx = P.x - m.x, lz = P.z - m.z, ly = camera.position.y - m.y;
      const yaw = Math.atan2(lx, lz) - m.g.rotation.y;
      p.eye.rotation.y = clamp(Math.atan2(Math.sin(yaw), Math.cos(yaw)), -0.7, 0.7);
      p.eye.rotation.x = clamp(-Math.atan2(ly, Math.hypot(lx, lz)), -0.5, 0.5);
      p.iris.material.color.setHex(m.watch > 0.3 ? 0xff1030 : 0x8a1020);
      break;
    }
    case 'soldier': {
      const fast = m.state === 'chase', sp = fast ? 13 : 6;
      if (mv) { p.ll.rotation.x = Math.sin(t * sp) * 0.45; p.lr.rotation.x = -Math.sin(t * sp) * 0.45; }
      p.al.rotation.x = Math.sin(t * 16) * 0.35; p.ar.rotation.x = -Math.sin(t * 16) * 0.35;
      break;
    }
  }
}

/* ================================================================ story: Nicky (nights 4-7) */
// Nicky is a kid who got trapped in Peppermint House on a dare. You meet him on night 4,
// lose him on night 5, hear him in the walls on night 6, and on night 7 he comes back...
const SAY = { q: [], t: 0 };
function say(lines) { lines.forEach(l => SAY.q.push(l)); }
function sayNow(text, dur = 3, who = 'Nicky') { SAY.q = []; SAY.t = 0; say([{ text, dur, who }]); }
function updateSay(dt) {
  SAY.t -= dt;
  if (SAY.t > 0) return;
  const el = $('say');
  while (SAY.q.length && SAY.q[0].fn) SAY.q.shift().fn();
  if (!SAY.q.length) { el.classList.add('hide'); return; }
  const l = SAY.q.shift();
  SAY.t = l.dur || 3;
  const who = l.who === undefined ? 'Nicky' : l.who;
  el.innerHTML = (who ? `<b>${who}:</b> ` : '') + (l.italic ? `<i>${l.text}</i>` : l.text);
  el.classList.remove('hide');
  const S = G.story;
  if (who === 'Nicky' && S && S.nicky) { const s = spatial(S.nicky.x, S.nicky.z, 30); SFX.talk(s || { vol: 0.5, pan: 0 }, l.deep); }
  else if (who === 'Nicky') SFX.talk({ vol: 0.35, pan: rnd(-0.8, 0.8) }, l.deep);
}
const N = (text, dur, extra) => Object.assign({ text, dur, who: 'Nicky' }, extra);
const YOU = (text, dur) => ({ text, dur, who: 'You', italic: true });
const DO = fn => ({ fn });

function makeNicky(x, z) {
  const mdl = MODELS.nicky();
  const n = { g: mdl.g, p: mdl.p, x, z, y: 0, heading: 0, anim: 0, lastX: x, lastZ: z, mode: 'follow', def: {} };
  mdl.g.position.set(x, 0, z); scene.add(mdl.g);
  return n;
}
function removeNicky() { const S = G.story; if (S && S.nicky) { scene.remove(S.nicky.g); S.nicky = null; } }
function cellNearPlayer(minD, maxD) {
  const opts = floorCells.filter(([c, r]) => { const f = flowAt(c, r); return f >= minD && f <= maxD && grid[r][c] !== 'D'; });
  return opts.length ? pick(opts) : pick(floorCells);
}
function storyCleanup() {
  const S = G.story; if (!S) return;
  removeNicky();
  (S.props || []).forEach(o => scene.remove(o));
  SAY.q = []; SAY.t = 0; $('say').classList.add('hide'); $('obj').classList.add('hide'); $('nickyWrap').classList.add('hide');
  G.story = null; G.clockFrozen = false; G.kingRage = 0;
}

function storyStart(n) {
  storyCleanup();
  if (n < 3 || n > 6) return;
  const S = G.story = { n, t: 0, phase: 'start', props: [], warnT: 6, hintT: 22, flags: {} };
  if (n === 3) { // Night 4: meet Nicky
    const [c, r] = cellNearPlayer(4, 6);
    S.nicky = makeNicky(wc(c), wc(r)); S.nicky.mode = 'wait';
    S.phase = 'waiting';
  } else if (n === 4) { // Night 5: he vanishes
    const [c, r] = cellNearPlayer(1, 1);
    S.nicky = makeNicky(wc(c), wc(r));
    S.phase = 'together';
    say([N('Another night. At least we\'re in it together this time.', 3.5), N('The golden grins hate light. Shine it right in their teeth.', 3.5)]);
  } else if (n === 5) { // Night 6: whispers in the walls
    S.phase = 'whispers'; S.whisperT = 14;
    say([YOU('Nicky has to be in here somewhere...', 3)]);
  } else if (n === 6) { // Night 7: the trick
    G.clockFrozen = true;
    G.monsters.forEach(m => { if (m.type === 'snowman') { m.dormant = true; m.p.head.rotation.x = 0.5; } });
    const [c, r] = cellNearPlayer(2, 3);
    S.nicky = makeNicky(wc(c), wc(r));
    S.phase = 'trick'; S.globes = 0;
    say([
      N('There you are! I knew you\'d make it!', 3),
      N('Whatever took me... I got away. I\'ve been hiding inside the walls.', 3.5),
      N('Listen. I found the way out. The house runs on three snow globes, and someone took them off the fireplace mantel.', 5),
      N('Put all three back and the clocks start again. Morning comes, and the front door opens. For real this time.', 5),
      DO(() => { spawnGlobes(); updateObj(); }),
      N('Hurry. Before the snowmen notice.', 3),
    ]);
  }
}

/* ---------- night 7 snow globes */
let mantel = null;
function findMantel() {
  if (mantel) return mantel;
  // the fireplace in the lower-left room
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (MAP[r][c] === 'F' && c < 10) {
    const f = facing(c, r); mantel = { c, r, x: wc(c), z: wc(r), face: f, px: wc(c) + Math.sin(f) * 1.6, pz: wc(r) + Math.cos(f) * 1.6 };
  }
  return mantel;
}
function globeModel() {
  const g = new T.Group();
  M(CYL(0.16, 0.2, 0.1, 12), L(0x5a1f18), 0, 0.05, 0, g);
  M(SPH(0.17, 14, 10), L(0xcfe8ff, { transparent: true, opacity: 0.45, emissive: 0x203050 }), 0, 0.25, 0, g);
  M(CONE(0.07, 0.16, 6), L(0x1d3a1c), 0, 0.22, 0, g);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(140,200,255,0.8)'), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); glow.scale.set(1.1, 1.1, 1); glow.position.y = 0.25; g.add(glow);
  return g;
}
function spawnGlobes() {
  const S = G.story; S.globeList = [];
  const used = new Set();
  for (let i = 0; i < 3; i++) {
    const opts = floorCells.filter(([c, r]) => flowAt(c, r) >= 7 + i * 2 && grid[r][c] !== 'D' && !used.has(c + ',' + r) && ![...used].some(k => { const [uc, ur] = k.split(',').map(Number); return Math.abs(uc - c) + Math.abs(ur - r) < 6; }));
    const [c, r] = opts.length ? pick(opts) : pick(floorCells); used.add(c + ',' + r);
    const g = globeModel(); const x = wc(c) + rnd(-0.6, 0.6), z = wc(r) + rnd(-0.6, 0.6);
    g.position.set(x, 0.1, z); scene.add(g); S.props.push(g);
    S.globeList.push({ g, x, z, t: rnd(0, 6) });
  }
}
function updateObj() {
  const S = G.story, el = $('obj');
  if (!S || S.n !== 6 || S.phase !== 'trick' || !S.globeList) { el.classList.add('hide'); return; }
  el.innerHTML = S.globes < 3 ? `❄ Snow globes: ${S.globes} / 3` : '❄ Take the snow globes to the fireplace mantel';
  el.classList.remove('hide');
}
function canPlaceGlobes() {
  const S = G.story;
  if (!S || S.n !== 6 || S.phase !== 'trick' || S.globes < 3) return false;
  const m = findMantel(); return Math.hypot(P.x - m.px, P.z - m.pz) < 2.6;
}
// once the Snow King is out, take the globes back off the mantel and throw them:
// each one that shatters freezes every snowman and the Snow King for 10 seconds
const GLOBE_FREEZE = 10;
function canTakeGlobes() {
  const S = G.story;
  if (!S || S.n !== 6 || S.phase !== 'king' || !S.mantelGlobes || !S.mantelGlobes.length || P.hidden) return false;
  const m = findMantel(); return Math.hypot(P.x - m.px, P.z - m.pz) < 2.6;
}
function takeGlobes() {
  const S = G.story;
  S.mantelGlobes.forEach(g => scene.remove(g)); S.held = (S.held || 0) + S.mantelGlobes.length; S.mantelGlobes = [];
  SFX.battery();
  msg(isTouch ? '❄ You took the snow globes! Tap Globe to throw one.' : '❄ You took the snow globes! Press G to throw one.', 3.5);
}
function throwGlobe() {
  const S = G.story;
  if (G.state !== 'play' || !S || !S.held || P.hidden) return;
  S.held--;
  const g = globeModel(), fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
  g.position.set(P.x + fx * 0.5, 1.3, P.z + fz * 0.5); scene.add(g); S.props.push(g);
  G.thrown.push({ g, vx: fx * 7, vy: 3.2, vz: fz * 7 });
  SFX.step(0.2);
}
function shatterGlobe(t) {
  const p = t.g.position; scene.remove(t.g);
  G.globeFreeze = GLOBE_FREEZE;
  const burst = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(170,220,255,0.95)'), blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
  burst.position.set(p.x, 1, p.z); scene.add(burst); G.bursts.push({ s: burst, t: 0 });
  SFX.battery(); SFX.chime();
  const f = $('flash'); f.style.background = '#9fd8ff'; flashRed(0.45); setTimeout(() => { f.style.background = ''; }, 900);
  msg('❄ The snowmen and the Snow King are frozen solid!', 2.5);
}
function updateThrown(dt) {
  for (let i = G.thrown.length - 1; i >= 0; i--) {
    const t = G.thrown[i], p = t.g.position;
    t.vy -= 12 * dt; const nx = p.x + t.vx * dt, nz = p.z + t.vz * dt;
    const ch = cellAt(tc(nx), tc(nz)), hit = !WALK(ch);
    if (!hit) { p.x = nx; p.z = nz; }
    p.y += t.vy * dt; t.g.rotation.x += dt * 8;
    if (hit || p.y < 0.15) { shatterGlobe(t); G.thrown.splice(i, 1); }
  }
  for (let i = G.bursts.length - 1; i >= 0; i--) {
    const b = G.bursts[i]; b.t += dt; const k = b.t / 0.7;
    b.s.scale.setScalar(1 + k * 9); b.s.material.opacity = Math.max(0, 1 - k);
    if (k >= 1) { scene.remove(b.s); G.bursts.splice(i, 1); }
  }
  G.globeFreeze = Math.max(0, (G.globeFreeze || 0) - dt);
}
function placeGlobes() {
  const S = G.story, m = findMantel();
  S.phase = 'reveal'; $('obj').classList.add('hide');
  S.mantelGlobes = [];
  for (let i = -1; i <= 1; i++) { const g = globeModel(); g.position.set(m.x + Math.sin(m.face) * -0.95 + Math.cos(m.face) * i * 0.7, 1.72, m.z + Math.cos(m.face) * -0.95 - Math.sin(m.face) * i * 0.7); scene.add(g); S.props.push(g); S.mantelGlobes.push(g); }
  SFX.chime();
  const n = S.nicky;
  // bring him into the room if he lagged behind
  if (n && Math.hypot(n.x - P.x, n.z - P.z) > 6) { const [c, r] = cellNearPlayer(1, 2); n.x = wc(c); n.z = wc(r); }
  n.mode = 'stare';
  say([
    N('...', 1.5),
    N('Thank you.', 2.2, { deep: true }),
    DO(() => { G.blackout = 0.7; SFX.stinger(); }),
    N('Did you really think I got away?', 3.2, { deep: true }),
    N('It was so cold down there. So lonely. Then they made me their king.', 4, { deep: true }),
    N('And every king needs an army.', 3, { deep: true }),
    DO(revealKing),
  ]);
}
function revealKing() {
  const S = G.story, n = S.nicky;
  G.blackout = 0.5; flashRed(0.5); SFX.scream();
  roomLights.forEach(o => { if (!o.fire) { o.l.color.setHex(0x6fa8ff); o.cur = 0x9fc8ff; } });
  const m = spawnMonster('frostking', new Set());
  m.x = n.x; m.z = n.z; m.heading = n.heading; m.g.position.set(m.x, 0, m.z); m.wait = 2.5;
  removeNicky();
  G.monsters.forEach(o => { if (o.type === 'snowman') { o.dormant = false; o.p.head.rotation.x = 0; } });
  G.clockFrozen = false; G.time = 0; G.hour = 0;
  G.campX = P.x; G.campZ = P.z; G.campT = 0; G.campPulse = 0;
  S.phase = 'king';
  msg('Nicky is the SNOW KING! His snowmen are awake. Survive until 6 AM!', 5);
  say([{ text: 'Snowmen freeze only while your flashlight is on them. The Snow King does not freeze, but your light slows him down.', dur: 5, who: '' },
    { text: isTouch ? 'The snow globes! Take them back off the mantel, then tap Globe to throw one. Each one freezes them all for 10 seconds.' : 'The snow globes! Take them back off the mantel (E), then throw one (G). Each one freezes them all for 10 seconds.', dur: 5.5, who: '' }]);
}

/* ---------- per-frame story */
function updateStory(dt) {
  const S = G.story; if (!S) return;
  S.t += dt;
  const n = S.nicky;
  if (n) updateNicky(n, dt);

  if (S.n === 3) { // ---------------- night 4: meet
    if (S.phase === 'waiting') {
      if (S.t > 2.5 && !S.flags.psst) { S.flags.psst = true; say([N('Psst! Hey! Over here!', 3)]); }
      if (S.t > 12 && !S.flags.psst2) { S.flags.psst2 = true; say([N('Over HERE! Follow my voice!', 3)]); }
      const d = Math.hypot(n.x - P.x, n.z - P.z);
      if ((d < 3.2 && !P.hidden) || S.t > 40) {
        S.phase = 'together'; n.mode = 'follow'; S.hp = 100;
        say(S.t > 40 && d >= 3.2 ? [N('Wait up! Don\'t leave me alone in here!', 3), N('I\'m Nicky. I came in on a dare... three nights ago. The door locked behind me.', 4.5), N('Stick with me. I know how the carolers move.', 3.5)]
          : [N('You\'re REAL?! I thought I was the only one stuck in here!', 3.5), N('I\'m Nicky. I came in on a dare... three nights ago. The door locked behind me.', 4.5), N('Stick with me. I know how the carolers move.', 3.5)]);
      }
    } else {
      // keep Nicky safe
      $('nickyWrap').classList.remove('hide');
      if (nickyVulnerable()) {
        const grab = G.monsters.some(m => m.type === 'caroler' && Math.hypot(m.x - n.x, m.z - n.z) < 1.3);
        const near = G.monsters.some(m => m.type === 'caroler' && Math.hypot(m.x - n.x, m.z - n.z) < 4);
        if (grab) { S.hp -= dt * (G.tl ? 45 : 30); S.helpT = (S.helpT || 0) - dt; if (S.helpT <= 0) { S.helpT = 3; sayNow(pick(['HELP! They\'ve got me!', 'Get them off me!', 'Don\'t let them take me!']), 2); } }
        else if (!near) S.hp = Math.min(100, S.hp + dt * 6);
        if (S.hp <= 0) { S.hp = 0; nickyTaken(); return; }
      }
      $('nickyBar').firstElementChild.style.width = S.hp + '%';
      hintsAndWarnings(S, dt, 'caroler', [
      'Listen. When the singing gets louder, walk the other way.',
      'They\'re slow. Just never let them corner you in a room with one door.',
      'The wardrobes saved me more times than I can count. Just don\'t stay in too long.',
      'My flashlight died on the first night. Hang on to your batteries.',
      'When we get out of here, I\'m never eating another candy cane.',
    ], 'They\'re right behind us! Go, go, GO!');
    }
  } else if (S.n === 4) { // ---------------- night 5: vanish
    if (S.phase === 'together') {
      hintsAndWarnings(S, dt, 'grin', [
        'Don\'t leave your light on the whole time. Batteries are hard to find.',
        'Do you smell peppermint? I always smell peppermint before something bad happens.',
        'If a grin gets close, light it up. They hate that.',
        'Thanks for letting me stick with you. Seriously.',
      ], 'Golden grin! Light it up!');
      if (G.time >= 62) {
        S.phase = 'lure';
        say([N('Shh. Did you hear that?', 2.5), N('Someone\'s... humming my name. It sounds like my mom.', 3.5), N('Stay here. I\'ll be right back. I promise!', 3), DO(() => {
          const [c, r] = cellNearPlayer(7, 12); n.mode = 'leave'; n.target = [c, r]; n.path = null; S.leaveT = 0;
        })]);
      }
    } else if (S.phase === 'lure' && n && n.mode === 'leave') {
      S.leaveT += dt;
      const far = Math.hypot(n.x - P.x, n.z - P.z);
      if (S.leaveT > 9 || (far > 9 && !los(P.x, P.z, n.x, n.z))) {
        // he's taken
        G.blackout = 1.6; S.phase = 'gone';
        const s = spatial(n.x, n.z, 40); SFX.kidScream(s || { vol: 0.6, pan: 0 });
        const hat = MODELS.nickyHat(); hat.position.set(n.x, 0.05, n.z); hat.rotation.set(0.3, rnd(0, 6), 1.3); scene.add(hat); S.props.push(hat); S.hat = { x: n.x, z: n.z };
        removeNicky();
        SAY.q = []; SAY.t = 0;
        say([{ text: '', dur: 1.8, who: '' }, YOU('Nicky?!', 2), YOU('NICKY!', 2.5)]);
      }
    } else if (S.phase === 'gone') {
      if (!S.flags.cold && G.time > 100) { S.flags.cold = true; say([{ text: '...so... cold...', dur: 3, who: 'A voice in the walls', italic: true }]); SFX.whisper(); }
      if (S.hat && !S.flags.hat && Math.hypot(P.x - S.hat.x, P.z - S.hat.z) < 1.8) { S.flags.hat = true; say([YOU('Nicky\'s candy-striped hat. It\'s frozen solid.', 3.5)]); }
    }
  } else if (S.n === 5) { // ---------------- night 6: whispers
    S.whisperT -= dt;
    if (S.whisperT <= 0) {
      S.whisperT = rnd(22, 38);
      const lines = ['...it\'s so cold down here...', '...I can hear you walking...', '...they\'re nice to me now...', '...come find me...', '...don\'t leave me again...', '...I\'m getting stronger...'];
      S.wi = (S.wi || 0) % lines.length;
      say([{ text: lines[S.wi++], dur: 3.2, who: 'Nicky (somewhere in the walls)', italic: true }]); SFX.whisper();
    }
  } else if (S.n === 6) { // ---------------- night 7: the trick
    if (S.phase === 'trick') {
      if (S.globeList) for (let i = S.globeList.length - 1; i >= 0; i--) {
        const gl = S.globeList[i]; gl.t += dt; gl.g.position.y = 0.1 + Math.sin(gl.t * 2) * 0.05; gl.g.rotation.y = gl.t * 0.6;
        if (Math.hypot(gl.x - P.x, gl.z - P.z) < 1.1) {
          scene.remove(gl.g); S.globeList.splice(i, 1); S.globes++; SFX.battery(); updateObj();
          const lines = ['One down!', 'Two! One more!', 'That\'s all of them! The mantel is in the room with the fireplace, bottom left. Hurry!'];
          say([N(lines[S.globes - 1], S.globes === 3 ? 4 : 2.2)]);
        }
      }
      // the snowmen are "just decorations"...
      if (!S.flags.deco && G.monsters.some(m => m.type === 'snowman' && Math.hypot(m.x - P.x, m.z - P.z) < 4.5)) {
        S.flags.deco = true; say([N('Those? Just decorations. Don\'t worry about them.', 3.5)]);
      }
      S.hintT -= dt;
      if (S.hintT <= 0 && S.globeList) { S.hintT = rnd(20, 30); say([N(pick(['Hurry! Before the snowmen notice.', 'I can feel one of the globes close by.', 'You\'re doing great. Almost free.', 'Morning\'s so close I can taste it.']), 3)]); }
    } else if (S.phase === 'king') {
      const ob = $('obj'), held = S.held || 0, left = S.mantelGlobes ? S.mantelGlobes.length : 0;
      if (G.globeFreeze > 0) { ob.innerHTML = `❄ Frozen: ${Math.ceil(G.globeFreeze)}s`; ob.classList.remove('hide'); }
      else if (held) { ob.innerHTML = `❄ Snow globes: ${held} (${isTouch ? 'tap Globe' : 'G'} to throw)`; ob.classList.remove('hide'); }
      else if (left) { ob.innerHTML = '❄ Grab the snow globes off the mantel'; ob.classList.remove('hide'); }
      else ob.classList.add('hide');
      $('tGlobe').classList.toggle('hide', !held);
      const k = G.monsters.find(m => m.type === 'frostking');
      if (k && k.state === 'chase' && !S.flags.taunt) { S.flags.taunt = true; S.tauntT = 0; say([{ text: 'There you are! Don\'t you want to play with me forever?', dur: 3.5, who: 'The Snow King' }]); }
      if (S.flags.taunt) { S.tauntT += dt; if (S.tauntT > 30) S.flags.taunt = false; }
    }
  }
}
function nickyVulnerable() { const S = G.story; return S && S.n === 3 && S.phase === 'together' && S.nicky && !P.hidden && G.state === 'play'; }
function nickyTarget(m) {
  if (!nickyVulnerable()) return null;
  const n = G.story.nicky;
  return Math.hypot(n.x - m.x, n.z - m.z) < Math.hypot(P.x - m.x, P.z - m.z) ? n : null;
}
function nickyTaken() {
  const S = G.story; G.state = 'lost'; G.stats.deaths++;
  const n = S.nicky; const s = n ? spatial(n.x, n.z, 40) : null; SFX.kidScream(s || { vol: 0.7, pan: 0 });
  flashRed(0.5); stopNightAudio(); releasePointer();
  if (n) n.g.visible = false;
  setTimeout(() => {
    $('deadTitle').textContent = 'The carolers took Nicky';
    $('gotYou').innerHTML = `They circled him and sang until he went quiet. You were supposed to protect him.<br><br><span style="opacity:.75">Night 4: ${NIGHTS[3].name}${G.tl ? ' (True Love version)' : ''}, ${G.hour === 0 ? 12 : G.hour} AM</span>`;
    G.state = 'dead'; showScreen('dead');
  }, 1300);
}
function hintsAndWarnings(S, dt, threat, hints, warn) {
  S.hintT -= dt; S.warnT -= dt;
  if (S.warnT <= 0 && G.monsters.some(m => m.type === threat && Math.hypot(m.x - P.x, m.z - P.z) < 7)) { S.warnT = 14; sayNow(warn, 2.5); S.hintT = Math.max(S.hintT, 8); return; }
  if (S.hintT <= 0 && !SAY.q.length) { S.hintT = rnd(24, 34); S.hi = (S.hi || 0) % hints.length; say([N(hints[S.hi++], 3.8)]); }
}
function updateNicky(n, dt) {
  n.anim += dt; n.lastX = n.x; n.lastZ = n.z;
  const d = Math.hypot(P.x - n.x, P.z - n.z);
  if (n.mode === 'follow' && P.hidden) { n.g.visible = false; n.x = P.hidden.fx; n.z = P.hidden.fz; n.hid = true; return; }
  if (n.hid) { n.hid = false; n.g.visible = true; const a = P.yaw + Math.PI; n.x = P.x + Math.sin(a) * -1.2; n.z = P.z + Math.cos(a) * -1.2; if (blocked(n.x, n.z, 0.3)) { n.x = P.x; n.z = P.z; } }
  if (n.mode === 'follow') {
    if (d > 15 && !onScreen(n, 0.8)) { // catch up out of sight
      const [c, r] = cellNearPlayer(2, 3);
      const t = { x: wc(c), y: 0, z: wc(r) };
      if (!onScreen(t, 0.8)) { n.x = t.x; n.z = t.z; }
    }
    if (d > 2.3) stepFlow(n, d > 6 ? 4.4 : 3.1, dt);
    else face(n, P.x - n.x, P.z - n.z, dt, 4);
  } else if (n.mode === 'leave') {
    if (!n.path) { const [c0, r0] = navCell(n); n.path = pathTo(c0, r0, n.target[0], n.target[1]); n.pi = 0; }
    if (n.path && n.pi < n.path.length) { const [c, r] = n.path[n.pi]; if (stepToward(n, wc(c), wc(r), 2.6, dt)) n.pi++; }
  } else if (n.mode === 'wait' || n.mode === 'stare') {
    face(n, P.x - n.x, P.z - n.z, dt, 3);
  }
  // animation
  const mv = Math.hypot(n.x - n.lastX, n.z - n.lastZ) / Math.max(dt, 1e-4) > 0.3;
  n.g.position.set(n.x, mv ? Math.abs(Math.sin(n.anim * 9)) * 0.04 : 0, n.z); n.g.rotation.y = n.heading;
  const sw = mv ? Math.sin(n.anim * 9) * 0.6 : 0;
  n.p.ll.rotation.x = sw; n.p.lr.rotation.x = -sw; n.p.al.rotation.x = -sw * 0.7; n.p.ar.rotation.x = n.mode === 'wait' ? -0.4 + Math.sin(n.anim * 5) * 0.6 : sw * 0.7;
  n.p.head.rotation.z = n.mode === 'wait' ? Math.sin(n.anim * 2) * 0.1 : 0;
  if (n.mode === 'stare') { n.p.head.rotation.x = -0.15; n.p.eyeGlow.visible = (G.story.phase === 'reveal'); }
}

/* ================================================================ player */
function updatePlayer(dt) {
  if (P.hidden) {
    P.breath -= dt * 9;
    camera.position.set(P.hidden.cx, EYE, P.hidden.cz);
    camera.rotation.set(P.pitch * 0.3, P.yaw, 0);
    if (P.breath <= 0) { SFX.gasp(); unhide(); P.noise = 9; msg('You gasp for air and stumble out!', 2); }
    P.noise = 0;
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
  let sprint = (keys.ShiftLeft || keys.ShiftRight || touch.run) && len > 0.1 && !wantCrouch && P.stam > 0;
  if (sprint && !cheat.stam) { P.stam -= dt * 22; P.stamWait = 0.9; if (P.stam <= 0) { P.stam = 0; P.stamWait = 2.2; } }
  else { P.stamWait -= dt; if (P.stamWait <= 0) P.stam = Math.min(100, P.stam + dt * 15); }
  const speed = wantCrouch ? 1.5 : sprint ? 5.4 : 3.0;
  const sx = Math.sin(P.yaw), cz = Math.cos(P.yaw);
  const vx = (-sx * fz + cz * fx) * speed, vz = (-cz * fz - sx * fx) * speed;
  const ox = P.x, oz = P.z;
  moveBody(P, vx * dt, vz * dt, PR);
  const moved = Math.hypot(P.x - ox, P.z - oz) / dt;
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
  let inten = lightOn ? 2.4 : 0;
  if (lightOn && P.bat < 18 && Math.random() < 0.12) inten *= rnd(0, 0.5);
  flash.intensity = G.blackout > 0 || G.lightGlitch > 0 ? 0 : inten;
  // camera
  const h = EYE - P.crouch * 0.6 + (P.moving ? Math.sin(P.bob) * 0.05 : 0);
  camera.position.set(P.x, h, P.z);
  const shake = G.danger > 0.6 ? (G.danger - 0.6) * 0.02 : 0;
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
// staying in one spot too long: the house gives you away
function campCheck(dt) {
  if (Math.hypot(P.x - G.campX, P.z - G.campZ) > 4.5) { G.campX = P.x; G.campZ = P.z; G.campT = 0; G.campPulse = 0; return; }
  G.campT += dt;
  if (G.campT < 20 || G.clockFrozen) return;
  G.campPulse -= dt;
  if (G.campPulse > 0) return;
  G.campPulse = 10;
  houseKnows();
}
function houseKnows() {
  G.blackout = Math.max(G.blackout || 0, 1.5);
  SFX.stinger();
  msg(G.campWarned ? 'The house knows where you are...' : 'You stayed in one place too long. The house knows where you are... MOVE!', 3);
  G.campWarned = true;
  G.monsters.forEach(m => {
    if (m.dormant) return;
    const k = m.def.kind;
    if (k === 'chaser' && m.state !== 'stun') { m.state = 'hunt'; m.alertT = 8; }
    else if (k === 'hearer') { const [c0, r0] = navCell(m); m.state = 'hunt'; m.alertT = 8; m.path = pathTo(c0, r0, tc(P.x), tc(P.z)); m.pi = 0; }
  });
}
function nearWardrobe() {
  let best = null, bd = 2.4;
  wardrobes.forEach(w => {
    const fx = w.x + Math.sin(w.face) * C, fz = w.z + Math.cos(w.face) * C;
    const d = Math.hypot(P.x - (w.x + Math.sin(w.face) * 1.3), P.z - (w.z + Math.cos(w.face) * 1.3));
    if (d < bd) { bd = d; best = Object.assign({}, w, { fx, fz }); }
  });
  return best;
}
function hide(w) {
  if (P.breath < 25) { msg('You are too out of breath to hide!', 1.6); return; }
  adaptAdd('hide', 0.22);
  P.hidden = { cx: w.x + Math.sin(w.face) * 0.45, cz: w.z + Math.cos(w.face) * 0.45, fx: w.fx, fz: w.fz, face: w.face };
  P.pitch = 0;
  P.yaw = Math.atan2(Math.sin(w.face + Math.PI), Math.cos(w.face + Math.PI));
  SFX.creak();
  $('hideView').classList.remove('hide'); $('breathWrap').classList.remove('hide');
}
function unhide() {
  if (!P.hidden) return;
  const h = P.hidden; P.hidden = null;
  P.x = h.cx + Math.sin(h.face) * 1.55; P.z = h.cz + Math.cos(h.face) * 1.55;
  if (blocked(P.x, P.z, PR)) { P.x = h.fx; P.z = h.fz; }
  SFX.creak();
  $('hideView').classList.add('hide'); $('breathWrap').classList.add('hide');
}

/* ================================================================ night clock, music box, escape */
function updateClock(dt) {
  if (G.escape || G.clockFrozen) return;
  G.time += dt;
  const h = Math.floor(G.time / HOUR);
  if (h !== G.hour) {
    G.hour = h;
    if (h >= 6) { dawn(); return; }
    SFX.chime(); msg(`${h} AM`, 1.5);
  }
}
function updateMusic(dt) {
  const mu = G.music; if (!mu) return;
  mu.t -= dt; mu.heardNow = false;
  if (mu.phase === 'play' || mu.phase === 'warn') {
    mu.next -= dt;
    if (mu.next <= 0) {
      const [f, d] = MEL[mu.idx % MEL.length]; mu.idx++;
      const slow = mu.phase === 'warn' ? 1.9 : 1;
      boxNote(f * (mu.phase === 'warn' ? 0.94 : 1), 0, 0.09);
      mu.next = d * 0.55 * slow;
    }
    if (mu.phase === 'play' && mu.t <= 0) { mu.phase = 'warn'; mu.t = 1.8 - 0.5 * lvl('freeze'); } // never less than 1.3 s of warning
    else if (mu.phase === 'warn' && mu.t <= 0) { mu.phase = 'silence'; mu.t = rnd(3.2, 4.5); mu.heard = false; mu.grace = 0.25; $('freeze').classList.remove('hide'); }
  } else if (mu.phase === 'silence') {
    mu.grace -= dt;
    if (mu.grace <= 0 && !mu.heard && P.moving && !P.hidden) {
      mu.heard = true; mu.heardNow = true; flashRed(0.3); SFX.shriek(null); msg('THEY SAW YOU MOVE!', 2.5);
    }
    if (mu.t <= 0) { if (!mu.heard) adaptAdd('freeze', 0.2); mu.phase = 'play'; { const l = lvl('freeze'); mu.t = rnd(12 - 6 * l, 20 + 4 * l); /* good freezers get less predictable stops, not less warning */ } mu.idx = 0; $('freeze').classList.add('hide'); }
  }
}
function updateAmbientAudio(dt) {
  if (!AU.ctx) return;
  const now = AU.ctx.currentTime;
  // choir follows the nearest caroler, wail follows the nearest ghost
  const near = type => { let b = null, bd = 1e9; G.monsters.forEach(m => { if (m.type === type) { const d = Math.hypot(m.x - P.x, m.z - P.z); if (d < bd) { bd = d; b = m; } } }); return b; };
  const car = near('caroler'), gh = near('ghost');
  [[car, AU.choir, 0.07], [gh, AU.wail, 0.05]].forEach(([m, node, v]) => {
    if (!node) return;
    const s = m && G.state === 'play' ? spatial(m.x, m.z, 26) : null;
    node.g.gain.setTargetAtTime(s && AU.on ? v * s.vol + (s.vol > 0 ? 0.005 : 0) : 0, now, 0.2);
    if (node.pan && s) node.pan.pan.setTargetAtTime(clamp(s.pan, -1, 1), now, 0.2);
  });
  // drums: nearest soldier drives the beat
  const sol = near('soldier');
  if (sol) {
    G.drumT = (G.drumT || 0) - dt;
    if (G.drumT <= 0) { G.drumBeat = ((G.drumBeat || 0) + 1) % 8; const s = spatial(sol.x, sol.z, 30); if (s) SFX.drum(s, G.drumBeat % 4 === 0); G.drumT = sol.state === 'chase' ? 0.18 : (G.drumBeat % 4 === 3 ? 0.5 : 0.25); }
  }
  // heartbeat
  G.heartT -= dt;
  if (G.danger > 0.25 && G.heartT <= 0) { SFX.heart(G.danger); G.heartT = 1.1 - G.danger * 0.65; }
}
const DAWN_STORY = {
  3: 'Grey morning light leaks through the boarded windows and the carolers fall silent. Nicky slumps against the wall next to you, grinning. <i>"We did it. Same time tomorrow, partner?"</i>',
  4: 'Morning comes, but Nicky doesn\'t. All you have left is his frozen candy-striped hat.<br><br>Somewhere below the floorboards, someone is humming.',
  5: 'The ghosts fade with the dawn. The whispering in the walls doesn\'t.<br><br><i>"...see you tomorrow night..."</i>',
  6: 'At dawn the Snow King and his snowmen slump into grey slush. From deep inside the walls, Nicky laughs. <i>"You can\'t melt a king. See you soon."</i>',
};
function dawn() {
  if (P.hidden) unhide();
  if (G.night !== 11) commitHabits();
  if (G.night === 11) {
    // final night: the door opens and you have to run for it
    G.escape = true; SFX.creak(); SFX.chime();
    grid[frontDoorCell[1]][frontDoorCell[0]] = 'E';
    computeFlow(P.x, P.z);
    exitLight.intensity = 1.6; frontDoor.rotation.y = -1.7;
    msg('6 AM! The FRONT DOOR is OPEN. RUN for it!', 6);
    $('clock').innerHTML = 'RUN!<small>Get to the front door</small>';
    return;
  }
  G.state = 'dawn';
  save.unlocked = Math.max(save.unlocked, G.night + 2); if (!save.done.includes(G.night)) save.done.push(G.night);
  save.tl = save.tl || []; if (G.tl && !save.tl.includes(G.night)) save.tl.push(G.night); writeSave();
  releasePointer();
  stopNightAudio();
  $('dawnTitle').textContent = G.tl ? `💔 You survived the True Love version of the ${ORD[G.night]} night` : `You survived the ${ORD[G.night]} night`;
  $('bTL').classList.toggle('hide', G.tl);
  $('dawnText').innerHTML = DAWN_STORY[G.night] || `Grey morning light leaks through the boarded windows. <b>${NIGHTS[G.night].name}</b> melt back into the candy-striped walls.<br><br>But the house is already humming the next verse...`;
  $('bNext').textContent = `Night ${G.night + 2}: ${NIGHTS[G.night + 1].name}`;
  showScreen('dawn');
}
function win() {
  G.state = 'win'; commitHabits();
  save.unlocked = 12; if (!save.done.includes(11)) save.done.push(11); save.won = true;
  save.tl = save.tl || []; if (G.tl && !save.tl.includes(11)) save.tl.push(11); writeSave();
  $('bWinTL').classList.toggle('hide', G.tl);
  $('winStats').textContent = `All twelve frights survived. Times caught along the way: ${G.stats.deaths}.`;
  startCine();
}
function stopNightAudio() {
  if (!AU.ctx) return; const now = AU.ctx.currentTime;
  AU.choir && AU.choir.g.gain.setTargetAtTime(0, now, 0.1); AU.wail && AU.wail.g.gain.setTargetAtTime(0, now, 0.1);
  AU.drone && AU.drone.gain.setTargetAtTime(0, now, 0.5);
  $('freeze').classList.add('hide');
}


/* ================================================================ the ending: the reindeer stables
 The last door doesn't lead outside. It opens into the North Pole's reindeer stables: you look left
 (Dasher, Dancer, Prancer, Vixen), look right (Comet, Cupid, Donner, Blitzen... and a ninth stall,
 torn open), and when you look back, Rotdolph the Dread-Nosed Reindeer charges. Then a teaser for the
 next game, and the win screen. Space, Esc or a click skips it. */
const STABLE = { x: 400, z: 400 };
const cine = { t: 0, g: null, deer: null, fired: new Set(), shake: 0 };
function plankTex(base, dark) {
  const { c, x } = cv(128, 128); x.fillStyle = base; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 8; i++) { x.fillStyle = dark; x.fillRect(0, i * 16, 128, 2); for (let k = 0; k < 6; k++) { x.globalAlpha = 0.25; x.fillRect(rnd(0, 128), i * 16 + rnd(3, 14), rnd(10, 40), 1); x.globalAlpha = 1; } }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
function strawTex() {
  const { c, x } = cv(128, 128); x.fillStyle = '#4a3418'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 260; i++) { x.strokeStyle = pick(['#a8843a', '#c9a24c', '#7a5a24', '#d8b860']); x.globalAlpha = rnd(0.4, 0.9); x.beginPath(); const a = rnd(0, 6.28), l = rnd(6, 18), px = rnd(0, 128), py = rnd(0, 128); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  x.globalAlpha = 1; const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
function nameplate(text, scratched) {
  const { c, x } = cv(256, 64); x.fillStyle = '#2a1a0e'; x.fillRect(0, 0, 256, 64); x.strokeStyle = '#c9a24c'; x.lineWidth = 4; x.strokeRect(4, 4, 248, 56);
  x.fillStyle = '#e8c46a'; x.font = 'bold 34px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 34);
  if (scratched) { x.strokeStyle = '#120806'; x.lineWidth = 5; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(30 + i * 8, 8); x.lineTo(200 + i * 10, 58); x.stroke(); } x.fillStyle = '#c4142b'; x.globalAlpha = 0.6; x.beginPath(); x.arc(200, 40, 14, 0, 7); x.fill(); }
  return new T.Mesh(new T.PlaneGeometry(1.1, 0.28), new T.MeshLambertMaterial({ map: new T.CanvasTexture(c) }));
}
function reindeerModel() {
  const g = new T.Group(), p = {}, fur = L(0x3a2418), dark = L(0x1c120c), bone = L(0xd8ccb0), ant = L(0x2a1a10);
  const body = M(SPH(0.55, 16, 12), fur, 0, 1.4, 0, g); body.scale.set(0.85, 0.85, 1.9);
  for (let i = 0; i < 26; i++) { const a = rnd(-1.2, 1.2), z = rnd(-0.9, 0.9); const f = M(CONE(0.05, rnd(0.18, 0.35), 4), dark, Math.sin(a) * 0.45, 1.4 + Math.cos(a) * 0.45, z, g); f.rotation.set(rnd(-0.6, 0.6), 0, -a); }
  for (let i = 0; i < 6; i++) M(CONE(0.05, 0.22, 4), bone, 0, 1.92, -0.7 + i * 0.28, g);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const r = M(BOX(0.02, 0.5, 0.05), bone, s * 0.47, 1.32, -0.3 + i * 0.2, g); r.rotation.z = s * 0.25; }
  p.legs = [];
  for (const [lx, lz] of [[-0.3, 0.75], [0.3, 0.75], [-0.3, -0.75], [0.3, -0.75]]) {
    const leg = new T.Group(); leg.position.set(lx, 1.2, lz); g.add(leg);
    M(CYL(0.08, 0.05, 1.2, 6), fur, 0, -0.6, 0, leg); M(BOX(0.13, 0.1, 0.16), L(0x0a0a0a), 0, -1.17, 0.03, leg);
    p.legs.push(leg);
  }
  const neck = M(CYL(0.16, 0.24, 0.9, 8), fur, 0, 1.9, 0.95, g); neck.rotation.x = 0.7;
  const head = p.head = new T.Group(); head.position.set(0, 2.25, 1.35); g.add(head);
  const skull = M(SPH(0.24, 14, 10), fur, 0, 0, 0, head); skull.scale.set(1, 1, 1.7);
  M(BOX(0.26, 0.12, 0.3), bone, 0, -0.04, 0.33, head);
  const jaw = p.jaw = new T.Group(); jaw.position.set(0, -0.12, 0.1); head.add(jaw);
  M(BOX(0.22, 0.06, 0.45), fur, 0, -0.03, 0.2, jaw);
  for (let i = 0; i < 7; i++) { const tz = 0.05 + i * 0.06; for (const s of [-1, 1]) { M(CONE(0.018, 0.08, 4), bone, s * 0.09, 0.03, tz, jaw); const up = M(CONE(0.02, 0.1, 4), bone, s * 0.1, -0.12, 0.2 + i * 0.045, head); up.rotation.x = Math.PI; } }
  const nose = p.nose = M(SPH(0.12, 14, 10), BM(0xff1a2a), 0, -0.02, 0.52, head);
  const glow = p.glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(255,30,40,0.95)'), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); glow.scale.set(1.6, 1.6, 1); nose.add(glow);
  for (const s of [-1, 1]) {
    M(SPH(0.05, 8, 6), BM(0xfff0c0), s * 0.15, 0.08, 0.22, head); M(SPH(0.022, 6, 4), BM(0xff0010), s * 0.165, 0.08, 0.26, head);
    M(CONE(0.06, 0.2, 5), fur, s * 0.2, 0.16, -0.05, head).rotation.z = -s * 1.1;
    // jagged antlers, wrapped in broken Christmas lights
    let x = s * 0.1, y = 0.18, z = -0.05;
    for (let k = 0; k < 4; k++) {
      const len = 0.55 - k * 0.06, a = s * (0.5 + k * 0.15), b = -0.2 - k * 0.1;
      const seg = M(CYL(0.035 - k * 0.006, 0.045 - k * 0.006, len, 5), ant, 0, 0, 0, head);
      const nx = x + Math.sin(a) * len, ny = y + Math.cos(a) * len * 0.9, nz = z + b * len;
      seg.position.set((x + nx) / 2, (y + ny) / 2, (z + nz) / 2); seg.rotation.set(b, 0, -a);
      const tine = M(CONE(0.025, 0.25, 4), ant, nx, ny + 0.08, nz + 0.05, head); tine.rotation.set(0.5, 0, -s * 0.3);
      M(SPH(0.03, 6, 4), BM(pick([0xff3030, 0x30ff60, 0x3070ff, 0xffd040])), nx, ny - 0.03, nz, head);
      x = nx; y = ny; z = nz;
    }
  }
  return { g, p };
}
function buildStable() {
  const g = new T.Group(); g.position.set(STABLE.x, 0, STABLE.z);
  const wallM = new T.MeshLambertMaterial({ map: plankTex('#4a2c1a', '#1e1008') }); wallM.map.repeat.set(4, 1.5);
  const floorM = new T.MeshLambertMaterial({ map: strawTex() }); floorM.map.repeat.set(5, 6);
  const wood = L(0x5a3620), dark = L(0x2a170c);
  const fl = M(new T.PlaneGeometry(14, 18), floorM, 0, 0, -6, g); fl.rotation.x = -Math.PI / 2;
  const ce = M(new T.PlaneGeometry(14, 18), dark, 0, 4.2, -6, g); ce.rotation.x = Math.PI / 2;
  for (const [x, z, ry, w] of [[-6.5, -6, Math.PI / 2, 18], [6.5, -6, -Math.PI / 2, 18], [0, -14, 0, 14], [0, 2.5, Math.PI, 14]]) { const w2 = M(new T.PlaneGeometry(w, 4.2), wallM, x, 2.1, z, g); w2.rotation.y = ry; }
  for (let z = 1; z > -14; z -= 3) M(BOX(13, 0.25, 0.3), dark, 0, 3.9, z, g);
  // stalls: four on the left, four plus the ninth on the right
  const stalls = [[-1, 0.4, 'DASHER'], [-1, -2.2, 'DANCER'], [-1, -4.8, 'PRANCER'], [-1, -7.4, 'VIXEN'], [1, -2.2, 'COMET'], [1, -4.8, 'CUPID'], [1, -7.4, 'DONNER'], [1, -10, 'BLITZEN'], [1, 0.4, 'ROTDOLPH']];
  stalls.forEach(([sd, z, name]) => {
    const ninth = name === 'ROTDOLPH', fx = sd * 3.6;
    for (const dz of [-1.3, 1.3]) M(BOX(2.9, 1.5, 0.12), wood, sd * 5.05, 0.75, z + dz, g);
    const post = M(BOX(0.18, 2.6, 0.18), wood, fx, 1.3, z - 1.3, g);
    const gate = M(BOX(0.1, 1.1, 2.3), wood, fx, 0.6, z, g);
    if (ninth) { gate.position.set(fx - sd * 1.3, 0.08, z + 0.5); gate.rotation.set(0.15, 0.6, sd * Math.PI / 2); }
    else gate.rotation.y = sd * rnd(0.05, 0.4);
    const np = nameplate(name, ninth); np.position.set(fx - sd * 0.08, 1.85, z); np.rotation.y = -sd * Math.PI / 2; g.add(np);
    // a snapped chain on the back wall
    for (let i = 0; i < 5; i++) M(new T.TorusGeometry(0.06, 0.015, 4, 8), L(0x6a6a6a), sd * 6.35, 1.6 - i * 0.12, z + (i % 2) * 0.03, g).rotation.y = i % 2 ? Math.PI / 2 : 0;
    for (let i = 0; i < 4; i++) { const h = M(BOX(rnd(0.6, 1.1), 0.08, rnd(0.6, 1)), L(0xb8943c), sd * rnd(4.2, 5.8), 0.04, z + rnd(-0.8, 0.8), g); h.rotation.y = rnd(0, 3); }
    if (ninth) { // claw marks and blood on the wall of the ninth stall
      for (let i = 0; i < 4; i++) { const cl = M(BOX(0.02, 1.1, 0.05), BM(0x0a0404), sd * 6.4, 1.9, z - 0.4 + i * 0.18, g); cl.rotation.x = 0.35; }
      const bl = M(new T.CircleGeometry(0.5, 12), BM(0x5a0610), sd * 4.8, 0.02, z + 0.2, g); bl.rotation.x = -Math.PI / 2;
    }
  });
  for (let i = 0; i < 4; i++) M(BOX(1.2, 0.7, 0.8), L(0xb8943c), rnd(-1.5, 1.5) > 0 ? 1.6 : -1.6, 0.35, -12.8 + rnd(-0.3, 0.3), g);
  const lanterns = [[-2.4, 2.9, -3], [2.4, 2.9, -8.5], [0, 3.1, -12.5]].map(([x, y, z]) => {
    M(CYL(0.01, 0.01, 1, 4), L(0x222222), x, y + 0.6, z, g); M(BOX(0.2, 0.28, 0.2), dark, x, y, z, g);
    const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(255,170,80,0.8)'), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.set(0.9, 0.9, 1); s.position.set(x, y, z); g.add(s);
    return { x: STABLE.x + x, y, z: STABLE.z + z };
  });
  const deer = reindeerModel(); deer.g.position.set(0, 0, -5); deer.g.visible = false; g.add(deer.g);
  scene.add(g);
  return { g, deer, lanterns };
}
const ease = k => k * k * (3 - 2 * k);
const CINE_YAW = [[0, 0], [2.2, 0], [3.5, 1.15], [5.2, 1.15], [6.9, -1.2], [8.6, -1.2], [9.7, 0]];
function cineYaw(t) {
  for (let i = 1; i < CINE_YAW.length; i++) { const [t0, a] = CINE_YAW[i - 1], [t1, b] = CINE_YAW[i]; if (t <= t1) return a + (b - a) * ease(Math.min(1, Math.max(0, (t - t0) / (t1 - t0)))); }
  return 0;
}
function cineSay(text, who = 'You') { const el = $('cineSay'); el.innerHTML = text ? (who ? `<b>${who}:</b> ` : '') + text : ''; el.classList.toggle('hide', !text); }
function startCine() {
  G.state = 'cine'; releasePointer(); stopNightAudio();
  if (!cine.g) { const b = buildStable(); cine.g = b.g; cine.deer = b.deer; cine.lanterns = b.lanterns; }
  cine.t = 0; cine.hold = false; cine.fired = new Set(); cine.shake = 0; cine.deer.g.visible = false; cine.deer.g.position.set(0, 0, -5); cine.deer.p.head.rotation.x = 0; cine.deer.p.jaw.rotation.x = 0;
  ['hud', 'touch'].forEach(id => $(id).classList.add('hide'));
  $('cine').classList.remove('hide'); $('cineBlack').style.transition = ''; $('cineBlack').style.opacity = 1; cineSay('');
  showScreen(null);
  runFx.lights.forEach((l, i) => { if (i < 3) { const L0 = cine.lanterns[i]; l.position.set(L0.x, L0.y - 0.2, L0.z); l.color.setHex(0xffa860); l.distance = 11; l.intensity = 1.4; } else { l.color.setHex(0xff1020); l.distance = 4.5; l.intensity = 0; } });
}
function updateCine(dt) {
  const t = cine.t += dt, once = (k, at, fn) => { if (t >= at && !cine.fired.has(k)) { cine.fired.add(k); fn(); } };
  $('cineBlack').style.opacity = t < 1 ? 1 - t : t >= 11.2 ? 1 : 0;
  const yaw = cineYaw(t), bob = Math.sin(t * 1.6) * 0.02;
  camera.position.set(STABLE.x + rnd(-1, 1) * cine.shake, 1.6 + bob + rnd(-1, 1) * cine.shake, STABLE.z + 1.2);
  camera.rotation.set(-0.04 + rnd(-1, 1) * cine.shake * 0.5, yaw, rnd(-1, 1) * cine.shake * 0.4);
  flash.intensity = 1.8;
  runFx.lights.forEach((l, i) => { if (i < 3) l.intensity = 1.3 + Math.random() * 0.25; });
  const d = cine.deer, nl = runFx.lights[3];
  once('a', 0.4, () => cineSay('It\'s open. I\'m finally out of-'));
  once('b', 2.0, () => cineSay('...wait. This isn\'t outside.'));
  once('c', 3.6, () => cineSay('Dasher. Dancer. Prancer. Vixen. The stalls are empty. The chains are snapped.'));
  once('d', 7.0, () => { cineSay('Comet. Cupid. Donner. Blitzen... and a ninth stall?'); SFX.jingle({ vol: 0.5, pan: -0.7 }); });
  once('e', 8.6, () => { cineSay('There are only supposed to be eight...'); d.g.visible = true; });
  once('f', 9.9, () => { cineSay(''); tone(55, 1.6, { to: 40, type: 'sawtooth', vol: 0.35, lp: 400 }); noise(1.4, { ft: 'lowpass', f: 250, vol: 0.25 }); });
  // the nose lights up in the dark as you turn back
  if (d.g.visible) { const k = Math.min(1, Math.max(0, (t - 9.2) / 0.6)); nl.position.set(STABLE.x + d.g.position.x, 2.2, STABLE.z + d.g.position.z + 1.8); nl.intensity = k * (0.9 + Math.sin(t * 9) * 0.2); d.p.glow.material.opacity = 0.4 + k * 0.6; d.p.head.rotation.x = Math.sin(t * 2) * 0.06; }
  once('g', 10.7, () => { SFX.scream(); flashRed(0.7); });
  if (t > 10.7 && t < 11.2) { // the charge
    const k = (t - 10.7) / 0.5; d.g.position.z = -5 + ease(k) * 4.3; d.g.position.y = -0.7 * ease(k); d.p.jaw.rotation.x = 0.7 * k; d.p.head.rotation.x = 0.15 * k;
    d.p.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 30 + i * 1.6) * 0.7; }); cine.shake = 0.04 + 0.08 * k;
  }
  once('h', 11.2, () => { $('cineBlack').style.transition = 'none'; $('cineBlack').style.opacity = 1; cine.shake = 0; nl.intensity = 0; });
  if (t > 11.2) $('cineBlack').style.opacity = 1;
  once('i', 12.4, endCine);
}
function endCine() {
  if (G.state !== 'cine') return;
  G.state = 'win'; $('cine').classList.add('hide'); $('cineBlack').style.opacity = 1; cineSay('');
  runFx.lights.forEach(l => { l.intensity = 0; l.distance = 13; });
  showScreen('teaser');
}
function skipCine() { if (G.state === 'cine') endCine(); }

/* ================================================================ jumpscare + death */
function jumpscare(m) {
  G.state = 'jump'; G.stats.deaths++; commitHabits();
  if (P.hidden) unhide();
  const mdl = MODELS[m.type]();
  const g = mdl.g;
  const ht = { frostking: 2.25, petey: 2.0, doll: 1.25, hen: 1.15, caroler: 2.15, grin: 1.55, ghost: 1.6, snowman: 1.85, nutcracker: 1.75, ballerina: 1.55, elf: 0.98, soldier: 1.68 }[m.type] || 1.5;
  g.position.set(0, -ht * 0.9, -1.4); g.rotation.y = Math.PI;
  camera.add(g);
  G.jump = { g, t: 0, m, ht };
  SFX.scream(); flashRed(0.6);
  stopNightAudio();
}
function updateJump(dt) {
  const j = G.jump; j.t += dt;
  const k = Math.min(1, j.t / 0.25);
  j.g.position.z = -1.4 + k * 0.75;
  j.g.position.x = rnd(-0.04, 0.04); j.g.position.y = -j.ht * 0.9 + rnd(-0.04, 0.04);
  const s = 0.9 + k * 0.4; j.g.scale.setScalar(s);
  camera.rotation.z = rnd(-0.05, 0.05);
  if (j.t > 1.4) {
    camera.remove(j.g); G.jump = null; G.state = 'dead';
    releasePointer();
    $('deadTitle').textContent = `${j.m.def.who} got you`;
    const where = G.run && G.run.zone ? `Night 12, the escape run. Room ${G.run.zone} of 12: ${RUN[G.run.zone - 1].name}` : `Night ${G.night + 1}: ${NIGHTS[G.night].name}, ${G.hour === 0 ? 12 : G.hour} AM`;
    $('gotYou').innerHTML = `${j.m.def.death}<br><br><span style="opacity:.75">${where}</span>`;
    $('bRetryRun').classList.toggle('hide', !G.run);
    $('bRetry').textContent = G.run ? 'Start Night 12 Over' : 'Try the Night Again';
    showScreen('dead');
  }
}

/* ================================================================ HUD + screens */
let msgTimer = 0;
function msg(text, dur = 2) { $('msg').textContent = text; $('msg').classList.add('show'); msgTimer = dur; }
function flashRed(a) { const f = $('flash'); f.style.transition = 'none'; f.style.opacity = a; requestAnimationFrame(() => { f.style.transition = 'opacity .8s'; f.style.opacity = 0; }); }
function setHud() {
  $('nightName').innerHTML = `<b>${G.tl ? '💔 ' : ''}${NIGHTS[G.night].name}</b>Night ${G.night + 1} of 12${G.tl ? ' · <span style="color:#ff5a6e">TRUE LOVE VERSION</span>' : ''}`;
}
function updateHud(dt) {
  drawMap(dt);
  if (G.clockFrozen) $('clock').innerHTML = '12:00 AM<small>The clocks have stopped</small>';
  else if (!G.escape) {
    const h = Math.min(5, Math.floor(G.time / HOUR)), mins = Math.floor((G.time % HOUR) / HOUR * 60);
    $('clock').innerHTML = `${h === 0 ? 12 : h}:${String(mins).padStart(2, '0')} AM<small>Survive until 6 AM</small>`;
  }
  $('batBar').firstElementChild.style.width = P.bat + '%';
  $('batBar').firstElementChild.style.background = P.bat < 20 ? '#c4142b' : '';
  $('stamBar').firstElementChild.style.width = P.stam + '%';
  $('breathBar').firstElementChild.style.width = Math.max(0, P.breath) + '%';
  $('danger').style.boxShadow = `inset 0 0 160px ${20 + G.danger * 40}px rgba(196,20,43,${(G.danger * 0.55).toFixed(2)})`;
  msgTimer -= dt; if (msgTimer <= 0) $('msg').classList.remove('show');
  const pr = $('prompt');
  if (canPlaceGlobes()) { pr.textContent = isTouch ? 'Tap Hide to put the snow globes back' : 'E: put the snow globes back on the mantel'; pr.classList.remove('hide'); }
  else if (canTakeGlobes()) { pr.textContent = isTouch ? 'Tap Hide to take the snow globes' : 'E: take the snow globes back'; pr.classList.remove('hide'); }
  else if (P.hidden) { pr.textContent = isTouch ? 'Tap Hide to step out' : 'E: step out'; pr.classList.remove('hide'); }
  else if (nearWardrobe()) { pr.textContent = isTouch ? 'Tap Hide to hide in the wardrobe' : 'E: hide in the wardrobe'; pr.classList.remove('hide'); }
  else pr.classList.add('hide');
}
function showScreen(id) {
  ['title', 'intro', 'pause', 'settings', 'dead', 'dawn', 'win', 'teaser'].forEach(s => $(s).classList.toggle('hide', s !== id));
  if (id && id !== 'pause') { $('hud').classList.add('hide'); $('touch').classList.add('hide'); }
}
function showIntro(n, tl) {
  G.night = n; G.state = 'intro'; G.tl = !!tl;
  $('intro').classList.toggle('tlmode', G.tl);
  $('introNum').textContent = G.tl ? `💔 NIGHT ${n + 1} OF 12 · THE TRUE LOVE VERSION 💔` : `NIGHT ${n + 1} OF 12`;
  $('introName').textContent = NIGHTS[n].name;
  let v = G.tl ? `On the ${ORD[n]} night of Xmas, my <b style="color:#ff3355">TRUE LOVE</b> sent to me:` : `On the ${ORD[n]} night of Xmas, my true love sent to me:`;
  v += `<span class="new">${n === 0 ? NIGHTS[0].line : NIGHTS[n].line}${n === 0 ? '.' : ','}</span>`;
  for (let i = n - 1; i >= 0; i--) v += `<span class="old">${i === 0 ? 'and ' + NIGHTS[0].line + '.' : NIGHTS[i].line + ','}</span>`;
  $('introVerse').innerHTML = v;
  $('introTip').innerHTML = (G.tl ? '<b style="color:#ff5a6e">True Love version:</b> faster creatures, more of them, darker rooms and fewer batteries.<br><br>' : '') + `<b>How to survive:</b> ${NIGHTS[n].tip}<br><br><i>The house learns how you play. Lean on one trick too much and the creatures will learn to beat it.</i>`;
  $('bStartTL').classList.toggle('hide', G.tl || !save.done.includes(n));
  $('bStartNormal').classList.toggle('hide', !G.tl);
  $('bStartRun').classList.toggle('hide', !(n === 11 && save.run12));
  showScreen('intro');
  initAudio(); playVerse(0.06, 0.6);
}
function buildTitle() {
  const gEl = $('nightGrid'); gEl.innerHTML = '';
  NIGHTS.forEach((n, i) => {
    const b = document.createElement('button');
    b.innerHTML = `<b>Night ${i + 1}${(save.tl || []).includes(i) ? ' 💔' : ''}</b>${n.name}` + (save.done.includes(i) ? `<span class="tlnote">${(save.tl || []).includes(i) ? 'True Love beaten!' : '💔 True Love unlocked'}</span>` : '');
    b.disabled = i + 1 > save.unlocked;
    if (save.done.includes(i)) b.classList.add('done');
    b.onclick = () => showIntro(i);
    gEl.appendChild(b);
  });
  $('bCont').disabled = save.unlocked <= 1;
  $('bCont').textContent = save.unlocked > 1 ? `Continue: Night ${Math.min(12, save.unlocked)}` : 'Continue';
}
function toTitle() { storyCleanup(); G.state = 'title'; releasePointer(); stopNightAudio(); buildTitle(); showScreen('title'); }
function pause() {
  if (G.state !== 'play') return;
  G.state = 'pause'; releasePointer(); for (const k in keys) keys[k] = false; $('pauseInfo').textContent = `Night ${G.night + 1}: ${NIGHTS[G.night].name}`;
  showScreen('pause'); $('hud').classList.remove('hide');
  if (AU.ctx) AU.ctx.suspend();
}
function resume() { if (G.state !== 'pause') return; showScreen(null); G.state = 'play'; if (isTouch) $('touch').classList.remove('hide'); if (AU.ctx) AU.ctx.resume(); lockPointer(); }

$('bNew').onclick = () => showIntro(0);
$('bCont').onclick = () => showIntro(Math.min(11, save.unlocked - 1));
$('bStart').onclick = () => startNight(G.night, G.tl);
$('bStartTL').onclick = () => showIntro(G.night, true);
$('bStartNormal').onclick = () => showIntro(G.night, false);
$('bTL').onclick = () => showIntro(G.night, true);
$('bWinTL').onclick = () => showIntro(11, true);
$('bResume').onclick = resume;
$('bQuit').onclick = () => { if (AU.ctx) AU.ctx.resume(); toTitle(); };
$('bRetry').onclick = () => showIntro(G.night, G.tl);
$('bRetryRun').onclick = () => startRun(G.tl);
$('bStartRun').onclick = () => startRun(G.tl);
$('bDeadQuit').onclick = toTitle;
$('bNext').onclick = () => showIntro(G.night + 1);
$('bDawnQuit').onclick = toTitle;
$('bWinTitle').onclick = toTitle;
// the Windows (Steam) app adds a Quit button on the title screen
if (window.desktop && window.desktop.quit) { $('bQuitGame').classList.remove('hide'); $('bQuitGame').onclick = () => window.desktop.quit(); }
$('bTeaserGo').onclick = () => { showScreen('win'); SFX.chime(); };
$('cine').addEventListener('click', skipCine);

/* ---------- settings + cheat codes */
const cheat = { god: false, light: false, stam: false, sens: 1 };
const CODES = {
  CANDYCANE: { key: 'god', icon: '🍬', name: 'Invincible', on: 'Nothing in the house can catch you.' },
  NORTHSTAR: { key: 'light', icon: '🔦', name: 'Unlimited flashlight', on: 'Your flashlight will never run out.' },
  REINDEER: { key: 'stam', icon: '🦌', name: 'Unlimited stamina', on: 'You can run forever.' },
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
  $('godBadge').innerHTML = on.map(c => `${c.icon} ${c.name.toUpperCase()}`).join('<br>');
  $('godBadge').classList.toggle('hide', !on.length);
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
  if (code === 'SLEIGHRIDE') {
    // unlock every night on the title screen
    save.unlocked = 12; writeSave(); buildTitle();
    initAudio(); SFX.battery();
    m.style.color = '#7fe0b8'; m.textContent = setFrom === 'pause' ? 'All 12 nights unlocked! Quit to the title to pick any night.' : 'All 12 nights unlocked! Go back and pick any night.';
    $('sCode').value = ''; return;
  }
  if (c) {
    cheat[c.key] = !cheat[c.key];
    initAudio(); cheat[c.key] ? SFX.battery() : SFX.click();
    m.style.color = '#7fe0b8'; m.textContent = cheat[c.key] ? `Code accepted! ${c.on}` : `${c.name} OFF.`;
  } else { m.style.color = '#ff6070'; m.textContent = 'Nothing happens. The house giggles at you.'; }
  $('sCode').value = ''; showCheats(); updateBadge();
}
function allCheatsOff() { Object.values(CODES).forEach(c => { cheat[c.key] = false; }); showCheats(); updateBadge(); }
$('bCheatsOff').onclick = () => { allCheatsOff(); $('sCodeMsg').style.color = '#7fe0b8'; $('sCodeMsg').textContent = 'All cheats are off.'; };
let resetArm = 0;
$('bResetAll').onclick = () => {
  const m = $('sCodeMsg');
  if (Date.now() - resetArm > 4000) { resetArm = Date.now(); m.style.color = '#ff6070'; m.textContent = 'Are you sure? This relocks every night and erases your progress. Click Reset everything again to confirm.'; $('bResetAll').textContent = 'Yes, reset!'; return; }
  resetArm = 0; $('bResetAll').textContent = 'Reset everything';
  save = { unlocked: 1, done: [], tl: [] }; writeSave(); allCheatsOff(); buildTitle();
  m.style.color = '#7fe0b8'; m.textContent = setFrom === 'pause' ? 'Everything is reset and all cheats are off. Quit to the title to start over.' : 'Everything is reset and all cheats are off. Back to Night 1!';
};
$('bSet').onclick = () => openSettings('title');
$('bPauseSet').onclick = () => openSettings('pause');
$('bSetBack').onclick = closeSettings;
$('sCodeGo').onclick = enterCode;
$('sMap').onclick = () => { const o = ['notl', 'on', 'off']; save.map = o[(o.indexOf(save.map || 'notl') + 1) % 3]; writeSave(); $('sMap').textContent = mapLabel(); };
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
  if (P.hidden) { const base = Math.atan2(Math.sin(P.hidden.face + Math.PI), Math.cos(P.hidden.face + Math.PI)); let d = P.yaw - base; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; P.yaw = base + clamp(d, -0.35, 0.35); }
}
function toggleLight() {
  if (P.bat <= 0) { msg('No battery left!', 1.2); return; }
  P.light = !P.light; SFX.click();
}
function useE() { if (canPlaceGlobes()) placeGlobes(); else if (canTakeGlobes()) takeGlobes(); else useHide(); }
function useHide() { if (P.hidden) unhide(); else { const w = nearWardrobe(); if (w) hide(w); } }
window.addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT') { if (e.code === 'Enter') enterCode(); return; }
  keys[e.code] = true;
  if (G.state === 'cine' && ['Space', 'Escape', 'Enter'].includes(e.code)) { e.preventDefault(); skipCine(); return; }
  if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyM') setSound(!AU.on);
  if (G.state === 'play') {
    if (e.code === 'KeyF') toggleLight();
    if (e.code === 'KeyE' && !e.repeat) useE();
    if (e.code === 'KeyG' && !e.repeat) throwGlobe();
    if (e.code === 'KeyN' && !e.repeat) mapCycle();
    if (e.code === 'Escape' || e.code === 'KeyP') pause();
  } else if (G.state === 'pause' && (e.code === 'KeyP')) resume();
  else if (G.state === 'intro' && (e.code === 'Enter' || e.code === 'Space')) startNight(G.night, G.tl);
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
  $('tGlobe').addEventListener('touchstart', e => { e.preventDefault(); throwGlobe(); });
  $('tRun').addEventListener('touchstart', e => { e.preventDefault(); touch.run = true; });
  $('tRun').addEventListener('touchend', () => { touch.run = false; });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

/* ================================================================ main loop */
let last = performance.now(), titleT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  updateFairy(dt);
  roomLights.forEach(o => {
    if (G.blackout > 0 && G.state === 'play') { o.l.intensity = 0; if (o.bulb) o.bulb.material.color.setHex(o.cur || o.col).multiplyScalar(0.1); return; }
    if (o.fire) { o.l.intensity = o.base * (0.8 + Math.random() * 0.4); return; }
    const lb = o.base * (G.lightMul || 1);
    if (o.flick > 0) { o.flick -= dt; o.l.intensity = Math.random() < 0.5 ? 0.05 : lb; }
    else { o.l.intensity = lb; if (Math.random() < dt * 0.08) o.flick = rnd(0.2, 1.2); }
    if (o.bulb) o.bulb.material.color.setHex(o.cur || o.col).multiplyScalar(o.l.intensity > 0.2 ? 1 : 0.15);
  });
  if (G.state === 'play') {
    G.danger = 0;
    updatePlayer(dt);
    flowT -= dt; if (flowT <= 0) { flowT = 0.25; computeFlow(P.x, P.z); }
    for (const m of G.monsters) { updateMonster(m, dt); if (G.state !== 'play') break; }
    adaptTick(dt);
    G.batteries.forEach(b => { b.t += dt; b.g.position.y = 0.3 + Math.sin(b.t * 2) * 0.06; b.g.rotation.y = b.t; });
    if (G.watcher) { const w = G.watcher; w.t += dt; w.p.head.rotation.y = clamp(Math.atan2(P.x - w.x, P.z - w.z), -1.4, 1.4); w.p.head.rotation.z = Math.sin(w.t) * 0.35; if (Math.random() < dt * 0.05) { const s = spatial(w.x, w.z); if (s) SFX.chirp(s); } }
    if (G.state === 'play') updateRun(dt);
    updateThrown(dt);
    if (G.state === 'play') { updateMusic(dt); updateClock(dt); updateAmbientAudio(dt); updateStory(dt); updateSay(dt); }
    G.kingRage = Math.max(0, (G.kingRage || 0) - dt); G.blackout = Math.max(0, (G.blackout || 0) - dt);
    updateHud(dt);
  } else if (G.state === 'jump') {
    updateJump(dt);
  } else if (G.state === 'cine') {
    if (!cine.hold) updateCine(dt);
  } else if (G.state === 'title' || G.state === 'intro' || G.state === 'dawn' || G.state === 'win') {
    // slow drift through the house behind the menus
    titleT += dt * 0.05;
    const cx = wc(15), cz = wc(8);
    camera.position.set(cx + Math.sin(titleT) * 2, 1.7, cz + Math.cos(titleT) * 2);
    camera.rotation.set(0.05, titleT * 2.2, 0);
    flash.intensity = 0;
  }
  renderer.render(scene, camera);
}

/* ================================================================ boot */
buildHouse();
buildTitle();
showScreen('title');
requestAnimationFrame(frame);
window.FX = { save: () => save, story: () => G.story, placeGlobes: () => placeGlobes(), win: () => win(), skipCine: () => skipCine(), cineAt: t => { cine.hold = true; cine.t = t - 0.02; updateCine(0.02); }, takeGlobes: () => takeGlobes(), revealKing: () => revealKing(), throwGlobe: () => throwGlobe(), sim: (steps, dt = 0.05) => { for (let i = 0; i < steps && G.state === 'play'; i++) { G.danger = 0; flowT -= dt; if (flowT <= 0) { flowT = 0.25; computeFlow(P.x, P.z); } campCheck(dt); updateRun(dt); updateThrown(dt); G.blackout = Math.max(0, (G.blackout || 0) - dt); G.kingRage = Math.max(0, (G.kingRage || 0) - dt); for (const m of G.monsters) updateMonster(m, dt); adaptTick(dt); } }, cam: camera, G, P, NIGHTS, RUN, lvl, adaptAdd, useHide, wardrobes, startRun, enterRun, zoneOf, nav: { pathTo, moveBody, los, WALK, tc, wc }, startNight, showIntro, setTime: t => { G.time = t; }, grid: () => grid, monsters: () => G.monsters };
})();
